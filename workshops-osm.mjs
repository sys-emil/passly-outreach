// Workshop-Anbieter finden, Weg 1: OpenStreetMap statt Suchmaschine, ohne Modell.
//
//   npm run workshops-osm                 Werkstätten, Ateliers und Läden in München und Umland
//
// Holt alle Betriebe mit Website, bei denen Workshops plausibel sind (Keramik, Floristik, Stoffe,
// Schmuck, Wein, Kochschule …), liest Startseite und bis zu zwei Workshop-Unterseiten und behält,
// wer Workshops oder Kurse nennt. Findet kleine Läden, die keine Magazinliste führt.
// Ausgabe: katalog/fund/workshops-osm.json. Ein Treffer heißt nur „das Wort steht auf der Seite“;
// wer wirklich Workshops anbietet, entscheidet danach der Sortierlauf (anleitung/workshop-fund.md).
// Daten: © OpenStreetMap-Mitwirkende (ODbL).

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ZIEL = path.join(HERE, 'katalog', 'fund', 'workshops-osm.json');
const WEB = '[~"^(website|contact:website|url)$"~"."]';
const KREISE = 'München|Dachau|Freising|Erding|Ebersberg|Starnberg|Fürstenfeldbruck|Bad Tölz-Wolfratshausen|Miesbach|Weilheim-Schongau|Landsberg am Lech';
const ABFRAGE = `[out:json][timeout:120];
area["boundary"="administrative"]["admin_level"="6"]["name"~"^(München|Landkreis (${KREISE}))$"]->.a;
(
nwr(area.a)["craft"~"pottery|ceramic|jeweller|goldsmith|dressmaker|tailor|basket_maker|bookbinder|printer|printmaker|carpenter|cabinet_maker|leather|shoemaker|glassblower|blacksmith|sculptor|photographer|brewery|distillery|confectionery|upholsterer|engraver|weaver|atelier|handicraft"]${WEB};
nwr(area.a)["shop"~"^(florist|pottery|craft|art|fabric|sewing|wool|haberdashery|jewelry|candles|coffee|tea|wine|chocolate|confectionery|garden_centre|cosmetics|herbalist|stationery|kitchen|houseware|interior_decoration|gift|photo|cheese|spices)$"]${WEB};
nwr(area.a)["amenity"~"^(cooking_school|arts_centre|studio|workshop|training|hackerspace)$"]${WEB};
nwr(area.a)["tourism"="gallery"]${WEB};
);
out tags center;`;

const WORT = /workshop|(?<![a-zäöüß])(?:töpfer|keramik|näh|strick|häkel|koch|back|floristik|mal|zeichen|druck|goldschmiede|schmuck|foto|barista|grill|brau|schnupper|kreativ|schweiß|schnitz)?kurse?(?![a-zäöüß])|verkostung|tasting/i;
const KETTE = /ikea|hornbach|dehner|wmf|nespresso|tchibo|depot|butlers|rossmann|douglas|pandora|swarovski|christ\.de|fielmann|obi\.de|kustermann-|jacques|vinzenzmurr|idee-shop|idee-creativ|buttinette|lush|rituals|bialetti/i;

// Der öffentliche Server ist öfter überlastet (502/504): mit Pausen neu versuchen, dann aufgeben.
let res;
const SERVER = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass-api.de/api/interpreter'];
for (const [i, url] of SERVER.entries()) {
  await new Promise((ok) => setTimeout(ok, i * 10000));
  res = await fetch(url, { signal: AbortSignal.timeout(150000), method: 'POST', body: new URLSearchParams({ data: ABFRAGE }), headers: { 'user-agent': 'outreach-osm/1.0' } }).catch(() => null);
  if (res?.ok) break;
}
if (!res?.ok) { console.error(`Overpass antwortet nicht (${res?.status ?? 'Netz'}); später noch einmal versuchen.`); process.exit(2); }
const elemente = (await res.json()).elements;

const betriebe = new Map();
for (const el of elemente) {
  const t = el.tags;
  let web = (t.website ?? t['contact:website'] ?? t.url).split(';')[0].trim();
  if (!/^https?:/.test(web)) web = `https://${web}`;
  let host;
  try { host = new URL(web).host.replace(/^www\./, ''); } catch { continue; }
  if (!t.name || KETTE.test(`${host} ${t.name}`) || /facebook|instagram|google\./.test(host) || betriebe.has(host)) continue;
  betriebe.set(host, {
    name: t.name, web, host, ort: t['addr:city'] ?? null,
    adresse: t['addr:street'] ? `${t['addr:street']} ${t['addr:housenumber'] ?? ''}, ${t['addr:postcode'] ?? ''} ${t['addr:city'] ?? ''}`.replace(/\s+/g, ' ').trim() : null,
    art: ['craft', 'shop', 'amenity', 'tourism'].filter((k) => t[k]).map((k) => `${k}=${t[k]}`).join(', '),
    quelle: `https://www.openstreetmap.org/${el.type}/${el.id}`,
  });
}
const liste = [...betriebe.values()];
console.log(`${elemente.length} Einträge, ${liste.length} verschiedene Websites`);

const treffer = [];
// Zwei Durchgänge: Bei zwölf Abrufen zugleich laufen viele kleine Seiten in die Zeitgrenze
// (388 von 1680 am 2026-12-15); die zweite Runde versucht sie langsamer noch einmal.
let warteschlange = liste, gescheitert = [];
async function arbeiter() {
  for (let b = warteschlange.shift(); b; b = warteschlange.shift()) {
    const start = await holen(b.web);
    if (!start) { gescheitert.push(b); continue; }
    const seiten = [start];
    const ziele = [];
    for (const m of start.roh.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)) {
      if (!WORT.test(`${decode(m[1])} ${text(m[2])}`)) continue;
      try { const u = new URL(m[1].replace(/&amp;/g, '&'), start.url); if (/^https?:$/.test(u.protocol) && !/\.(pdf|jpe?g|png)$/i.test(u.pathname)) ziele.push(u.href); } catch {}
    }
    for (const u of [...new Set(ziele)].filter((u) => u !== start.url).slice(0, 2)) { const s = await holen(u); if (s) seiten.push(s); }
    const stellen = [];
    for (const s of seiten) {
      const m = s.text.match(WORT);
      if (m) stellen.push({ url: s.url, stelle: s.text.slice(Math.max(0, m.index - 120), m.index + 260) });
    }
    if (stellen.length || ziele.length) {
      const { host, ...rest } = b;
      treffer.push({ ...rest, workshop_links: [...new Set(ziele)].slice(0, 4), stellen: stellen.slice(-2) });
    }
  }
}
const betriebeGesamt = liste.length;
await Promise.all(Array.from({ length: 10 }, arbeiter));
console.log(`Runde 1: ${treffer.length} Treffer, ${gescheitert.length} nicht lesbar`);
warteschlange = gescheitert; gescheitert = [];
await Promise.all(Array.from({ length: 5 }, arbeiter));
const nichtLesbar = gescheitert.length;
treffer.sort((a, b) => a.name.localeCompare(b.name, 'de'));
await fs.writeFile(ZIEL, JSON.stringify({ stand: new Date().toISOString().slice(0, 10), quelle: 'OpenStreetMap (ODbL), Overpass', betriebe: betriebeGesamt, nicht_lesbar: nichtLesbar, treffer }, null, 2) + '\n');
console.log(`${treffer.length} nennen Workshops oder Kurse, ${nichtLesbar} Seiten nicht lesbar → katalog/fund/workshops-osm.json`);

function decode(s) { try { return decodeURIComponent(s); } catch { return s; } }
function text(html) {
  return html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&auml;/g, 'ä').replace(/&ouml;/g, 'ö').replace(/&uuml;/g, 'ü').replace(/&szlig;/g, 'ß')
    .replace(/\s+/g, ' ').trim();
}
async function holen(url) {
  try {
    const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128 Safari/537.36', 'accept-language': 'de-DE,de;q=0.9' } });
    if (!r.ok || !/html/.test(r.headers.get('content-type') ?? '')) return null;
    const roh = (await r.text()).slice(0, 1_500_000);
    return { url: r.url, roh, text: text(roh) };
  } catch { return null; }
}
