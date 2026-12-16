// Vorlauf: Stufe 0 und 1 der Recherche, ohne Modell und ohne Tokens.
//
//   npm run vorlauf -- --liga vbl-frauen-sued            nur ansehen (schreibt vorlauf/<liga>.json)
//   npm run vorlauf -- --liga vbl-frauen-sued --schreibe  dazu Ergebnisse für Vereine anlegen,
//                                                         die das Skript allein klären kann
//
// Stufe 0: Die VBL-Mannschaftsseite der Staffel nennt für jedes Team offiziellen Namen,
//          Homepage, Ticketlink, Halle und Ansprechpersonen. Ein Abruf statt zehn Suchen.
// Stufe 1: Homepage, Ticketlink und die Ticket-/Eintrittsseiten des Vereins abrufen und
//          nach Anbieter-Adressen, „Abendkasse", „Dauerkarte", Preisen, Instagram und
//          E-Mail durchsuchen. Ein erkannter Anbieter heißt: fertig, kein Modell nötig.
//
// Was übrig bleibt (nur Abendkasse, von Hand, keine Angabe, unklar), recherchiert danach
// eine Claude-Code-Sitzung mit den Startpunkten aus vorlauf/<liga>.json (CLAUDE.md).

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const VBL = 'https://www.volleyball-bundesliga.de';
const VBL_PFAD = {
  'vbl-pro': '2_bundesliga_frauen/2_bundesliga_frauen_pro',
  'vbl-frauen-sued': '2_bundesliga_frauen/2_bundesliga_frauen_sued',
  'vbl-frauen-nord': '2_bundesliga_frauen/2_bundesliga_frauen_nord',
  'vbl-maenner-sued': '2_bundesliga_maenner/2_bundesliga_maenner_sued',
  'vbl-maenner-nord': '2_bundesliga_maenner/2_bundesliga_maenner_nord',
};

// Adresse im Link → Anbieter. Reihenfolge zählt: spezifisch vor allgemein.
const ANBIETER = [
  [/vereinsticket\.de/, 'Vereinsticket'],
  [/vivenu\.(com|de)/, 'vivenu'],
  [/eventim-light\.com/, 'Eventim Light'],
  [/eventimsports\.de|eventim\.de|ticket-onlineshop\.com/, 'Eventim'],
  [/reservix\.(de|net)|adticket\.de/, 'Reservix'],
  [/ticket\.io\b/, 'ticket.io'],
  // Beide gehören Leomedia; der Name muss in der Adresse stehen, sonst findet pruefe.mjs ihn nicht.
  [/ticketleo\.com/, 'ticketleo'],
  [/leoticket\.de/, 'leoticket'],
  [/eventfrog\.(de|ch|com)/, 'Eventfrog'],
  [/ticketino\.com/, 'Ticketino'],
  [/eventbrite\.(de|com)/, 'Eventbrite'],
  [/pretix\.eu/, 'pretix'],
  [/tixforgigs\.com/, 'tixforgigs'],
  [/ticket-regional\.de/, 'Ticket Regional'],
  [/tickettoaster\.de/, 'TicketToaster'],
  [/tickettune\.(com|de)/, 'tickettune'],
  [/online-ticket\.de/, 'online-ticket.de'],
  [/ditix\.(shop|de)/, 'ditix'],
  // Im American Football verbreitet (GFL 2026: Berlin, Hildesheim, München, Pforzheim, Saarland).
  [/vbotickets\.com/, 'VBO Tickets'],
  [/vibe-shop\.io|vibe\.io|get-vibe\.de|egocentric\.systems/, 'vibe'],
  // Gefunden in Volleyball Nord 2026-11-15 (BBSC Berlin als iframe, Grün-Weiß Eimsbüttel als Link).
  [/eventix\.(io|nl)/, 'Eventix'],
  [/murphies\.de/, 'murphies'],
  // Im Handball verbreitet (HBL-Klubs).
  [/ticketpay\.(de|net)/, 'ticketpay'],
  // Gefunden in der Handball-3.-Liga 2026-11-15.
  [/etix\.com/, 'Etix'],
  [/diginights\.com/, 'diginights'],
  [/tickets\.snec\.de/, 'snec'],
  [/comfortticket\.de/, 'ComfortTicket'],
  [/snapticket\.de/, 'snapticket'],
  [/tickethome\.at/, 'tickethome'],
  [/muenchenticket\.(?:de|net)/, 'München Ticket'],
  [/rausgegangen\.de\/(?:tickets|events)|t\.rausgegangen\.de/, 'rausgegangen.de'],
  [/(?:^|\/\/|\.)ra\.co\/events/, 'Resident Advisor'],
  [/dice\.fm/, 'DICE'],
  [/yesticket\.org/, 'yesticket'],
  [/kulturkurier\.de/, 'Kulturkurier'],
  [/oeticket\.com/, 'oeticket'],
  [/ntry\.(?:at|com)/, 'ntry'],
  [/eventjet\.(?:at|com)/, 'eventjet'],
  [/\.regy\.me\//, 'regy.me'],
  [/tickets\.rodrigue\.de/, 'Rodrigue'],
  [/nono-events\.de/, 'nono events'],
  [/pass-consulting\.com/, 'PassShop (pass consulting)'],
  [/solingen-live\.de/, 'solingen-live.de'],
  // Hochschul-Veranstalter (seit 2026-12-13): Anmeldetools für Workshops und Networking.
  [/(?:^|\/\/)lu\.ma\//, 'Luma'],
  [/buytickets\.at|tickettailor\.com/, 'Ticket Tailor'],
  [/(?:^|\/\/)ti\.to\//, 'Tito'],
  // Workshop-Anbieter (seit 2026-12-15): Marktplätze und Buchungstools.
  [/gokonfetti\.com/, 'konfetti (gokonfetti)'],
  [/concepthub\.(?:de|com)/, 'ConceptHub'],
  [/miomente\.de/, 'Miomente'],
  [/eversports\.(?:de|com|io)/, 'Eversports'],
  [/bookingkit\.(?:de|net|com)/, 'bookingkit'],
  [/regiondo\.(?:de|com|net)/, 'Regiondo'],
  [/bookeo\.com/, 'Bookeo'],
  [/simplybook\.(?:it|me)/, 'SimplyBook'],
  [/yolawo\.de/, 'Yolawo'],
  [/getpassly\.de/, 'Passly'],
];
// Shop-Baukästen: nur ein Hinweis für das Modell, kein Befund. Ein Laden kann Ware online verkaufen
// und Workshops trotzdem nur per Mail vergeben; genau das ist hier die Lücke.
const TECHNIK = [
  [/woocommerce/i, 'WooCommerce'], [/cdn\.shopify\.com|myshopify/i, 'Shopify'], [/wix-bookings|bookings\.wix|\/book-online|\/service-page\//i, 'Wix Bookings'],
  [/squarespace/i, 'Squarespace'], [/calendly\.com/i, 'Calendly'], [/acuityscheduling/i, 'Acuity'], [/ecwid/i, 'Ecwid'], [/jimdo/i, 'Jimdo'],
];
const STICHWORT = /anmeld|buchen|buchung|termin|teilnehm|überweis|bezahl|kursgebühr|€|euro|warenkorb|ausgebucht|gutschein|telefonisch/g;

const SIGNALE = {
  nur_abendkasse: /(nur|ausschlie(?:ß|ss)lich)[^.!?]{0,50}(abendkasse|tageskasse)/,
  abendkasse: /abendkasse|tageskasse/,
  vorverkauf: /vorverkauf/,
  von_hand: /(karten|tickets?)[^.!?]{0,80}(per|via|unter|an)\s+(e-?mail|mail|telefon)|reservier|vorbestell/,
  // „Kinder bis 12 Jahre freier Eintritt" ist kein freier Eintritt (SV Lohhof, 2026-11-13).
  eintritt_frei: /(?<!(?:kinder|jugend\w*|schüler\w*|jahre?n?|mitglieder\w*|begleit\w*)[^.€]{0,30})(?:eintritt\s+(?:ist\s+)?frei|freier eintritt|eintritt kostenlos|(?:benötigst|brauchst|braucht|benötigt) (?:du |ihr )?kein(?:e)? tickets?)/,
  dauerkarte: /dauerkarte|saisonkarte/,
  bar: /nur bar|barzahlung|bargeld/,
};
// Anmeldung über ein Formular statt einen Shop (seit 2026-12-13, Hochschulen): zählt als „manuell“.
const FORMULAR = /docs\.google\.com\/forms|forms\.gle\/|typeform\.com|tally\.so\/|forms\.office\.com|nuudel|terminplaner|dudle/i;

const args = parseArgs(process.argv.slice(2));
const ligaId = args.liga ?? 'vbl-pro';
const vereineJson = JSON.parse(await fs.readFile(path.join(HERE, 'vereine.json'), 'utf8'));
const liga = vereineJson.ligen[ligaId];
// Hochschul-Veranstalter nennen ihre Ticketseiten anders als Vereine (Events, Termine, Anmeldung).
const HOCHSCHULE = liga?.sport === 'Hochschule';
// Workshop-Anbieter (seit 2026-12-15): Ateliers, Werkstätten, Läden mit Kursen.
const WORKSHOP = liga?.sport === 'Workshop';
const SEITEN = WORKSHOP ? /workshop|kurs|seminar|termin|anmeld|buch(?:en|ung)|tasting|verkostung|event|veranstaltung/i
  : HOCHSCHULE ? /ticket|karten|eintritt|event|veranstaltung|termine|programm|anmeld|party|ball\b/i
  : /ticket|karten|eintritt|heimspiel|zuschauer|spieltag|preise/i;
// Quelle der Teamliste: in vereine.json je Liga („quelle"), sonst VBL über VBL_PFAD.
const QUELLE = liga?.quelle ?? (VBL_PFAD[ligaId] ? { typ: 'vbl', pfad: VBL_PFAD[ligaId] } : null);
if (!liga || !QUELLE) {
  console.error(`Liga ${ligaId} unbekannt oder ohne Quelle. Bekannt: ${Object.keys(vereineJson.ligen).join(', ')}`);
  process.exit(1);
}
QUELLE.name ??= { vbl: 'VBL', gfl: 'GFL', '2bbl': '2. Basketball-Bundesliga', wikipedia: 'Wikipedia', namen: 'Verband' }[QUELLE.typ] ?? QUELLE.typ.toUpperCase();
const heute = new Date().toISOString().slice(0, 10);
let abrufe = 0;

// ---------------------------------------------------------------------------
// Stufe 0: Teamliste aus der Verbandsquelle

let listeUrl;
let teams;
try {
  teams = QUELLE.typ === 'gfl' ? await stufe0Gfl(QUELLE)
    : QUELLE.typ === '2bbl' ? await stufe0Basketball(QUELLE)
    : QUELLE.typ === 'wikipedia' ? await stufe0Wikipedia(QUELLE)
    : QUELLE.typ === 'namen' ? await stufe0Namen(QUELLE)
    : QUELLE.typ === 'dbb' ? await stufe0Dbb(QUELLE)
    : QUELLE.typ === 'wikiliste' ? await stufe0WikiListe(QUELLE)
    : QUELLE.typ === 'datei' ? await stufe0Datei(QUELLE)
    : await stufe0Vbl(QUELLE);
} catch {
  process.exit(2);
}

// VBL: Mannschaftsseite (Homepage, Ticketlink), Spielhallen, Kontaktansicht je Team.
async function stufe0Vbl(q) {

  listeUrl = `${VBL}/cms/home/${q.pfad}/mannschaften.xhtml`;
  const liste = await holen(listeUrl);
  if (!liste.ok) {
    console.error(`VBL-Seite nicht abrufbar (${liste.grund}): ${listeUrl}`);
    throw new Error('quelle');
  }
  const teams = [];
  for (const block of liste.roh.split('samsCmsComponentBlock samsCmsTeamListComponentBlock').slice(1)) {
    const name = text(block.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '');
    const teamId = block.match(/teamId=(\d+)/)?.[1];
    if (!name || !teamId) continue;
    const link = (wort) => block.match(new RegExp(`href="(https?://[^"]+)"[^>]*>\\s*${wort}`))?.[1]?.replace(/&amp;/g, '&') ?? null;
    teams.push({
      verband_name: name, team_id: teamId, homepage: link('Homepage'), ticketlink: link('Tickets'),
      // Die Teamansicht enthält nur die Links dieses Teams: Beleg für Homepage und Ticketlink.
      verband_team_url: `${VBL}/cms/home/${q.pfad}/mannschaften.xhtml?c.teamId=${teamId}&c.view=teamMain`,
    });
  }
  if (teams.length === 0) {
    console.error('Keine Teams auf der VBL-Seite gefunden; hat sich der Aufbau geändert?');
    throw new Error('quelle');
  }

  const hallen = await holen(`${VBL}/cms/home/${q.pfad}/spielhallen.xhtml`);
  const hallenText = hallen.ok ? hallen.text : '';
  const namenSortiert = teams.map((t) => t.verband_name).sort((a, b) => b.length - a.length);
  for (const t of teams) {
    // Abschnitt vom Teamnamen bis zum nächsten Teamnamen; jede Halle endet mit „Further information".
    const i = hallenText.indexOf(`${t.verband_name} `, hallenText.indexOf('Spielhallen |'));
    if (i < 0) continue;
    let ende = hallenText.length;
    for (const n of namenSortiert) {
      const j = hallenText.indexOf(n, i + t.verband_name.length);
      if (j > 0 && j < ende && n !== t.verband_name) ende = j;
    }
    t.hallen = hallenText.slice(i + t.verband_name.length, ende).split(/further information|weitere informationen/i).map((s) => s.trim()).filter((s) => s.length > 5 && s.length < 160);
  }

  for (const t of teams) {
    const url = `${VBL}/cms/home/${q.pfad}/mannschaften.xhtml?c.teamId=${t.team_id}&c.view=contact`;
    const k = await holen(url);
    t.verband_kontakt_url = url;
    if (!k.ok) continue;
    // Deutsch („Ansprechpartner … Kontakt Jobs") oder Englisch („Contact persons … Contact Jobs").
    const abschnitt = k.text.match(/(?:contact persons|ansprechpartner)\s([\s\S]*?)(?:kontakt jobs|contact jobs|impressum)/i)?.[1] ?? '';
    t.verband_kontakte = [...abschnitt.matchAll(/(\S*verantwortliche?r?|\S*manager\S*|trainer\S*|vorsitzende?r?|abteilungsleite\S*)\s+([^,]+?),\s+(\S+)(?:\s+e-mail:\s*([\w.+-]+@[\w-]+(?:\.[\w-]+)+))?/gi)]
      .map((m) => ({ rolle: m[1], name: `${m[3]} ${m[2]}`, email: m[4] ?? null }));
    t.verband_emails = [...new Set(k.roh.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [])].filter((e) => !/volleyball-bundesliga|sams|example/.test(e));
  }
  return teams;
}

// 2. Basketball-Bundesliga (ProA/ProB): /teams/?league=ProB nennt je Team Name und /kader/<id>;
// die Kaderseite gliedert sich in h5-Abschnitte: Anschrift (mit Homepage), Verantwortlicher,
// Sporthalle (mit Gesamtkapazität), Infos (Ticket-Hotline, Link „Ticket-Webseite").
async function stufe0Basketball(q) {
  listeUrl = q.url;
  const liste = await holen(listeUrl);
  if (!liste.ok) {
    console.error(`Basketball-Seite nicht abrufbar (${liste.grund}): ${listeUrl}`);
    throw new Error('quelle');
  }
  const basis = new URL(listeUrl).origin;
  const paare = [...liste.roh.matchAll(/<h6 class="av-special-heading-tag[^"]*"[^>]*>([\s\S]*?)<\/h6>[\s\S]*?\/kader\/(\d+)/g)];
  const teams = [];
  for (const [, nameHtml, id] of paare) {
    const url = `${basis}/kader/${id}`;
    const t = { verband_name: text(nameHtml), team_id: id, homepage: null, ticketlink: null, verband_team_url: url, verband_kontakt_url: url, verband_kontakte: [], verband_emails: [] };
    teams.push(t);
    const s = await holen(url);
    if (!s.ok) { t.verband_hinweis = `Kaderseite nicht lesbar (${s.grund})`; continue; }
    const abschnitte = {};
    for (const m of s.roh.matchAll(/<h5 class="av-special-heading-tag"[^>]*>([\s\S]*?)<\/h5>([\s\S]*?)(?=<h5 class="av-special-heading-tag"|<footer|$)/g)) {
      abschnitte[text(m[1]).toLowerCase()] = { roh: m[2].slice(0, 3000), text: text(m[2].slice(0, 3000)) };
    }
    const links = (a) => [...(a?.roh ?? '').matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => [m[1], text(m[2])]).filter(([h]) => !/pics2|api\.2basketball/.test(h));
    const an = abschnitte['anschrift'];
    t.homepage = links(an)[0]?.[0] ?? null;
    const plz = an?.text.match(/\b(\d{5}) ([A-ZÄÖÜ][\wäöüß.-]+(?: [A-ZÄÖÜ(][\wäöüß.()-]+)?)/);
    if (plz) { t.plz = plz[1]; t.ort = plz[2].replace(/ (Tel|Fax|Mail).*$/, ''); }
    t.ticketlink = links(abschnitte['infos']).find(([, txt]) => /ticket/i.test(txt))?.[0] ?? null;
    const hotline = abschnitte['infos']?.text.match(/Ticket-Hotline:\s*([\d\s/+()-]{6,})/)?.[1]?.trim();
    if (hotline) t.ticket_hotline = hotline;
    const halle = abschnitte['sporthalle']?.text;
    if (halle) {
      t.hallen = [halle.split(/Gesamtkapazität/i)[0].trim().slice(0, 140)];
      const kap = halle.match(/Gesamtkapazität:\s*([\d.]+)/i)?.[1];
      if (kap) t.kapazitaet = Number(kap.replace(/\./g, ''));
    }
    for (const [rolle, a] of Object.entries(abschnitte)) {
      if (!/verantwortlich|geschäftsführ|manager|ticket|presse|fanbeauftrag/.test(rolle)) continue;
      const mail = a.text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0] ?? null;
      const name = a.text.split(/ Mail:| Tel:| E-Mail/)[0].trim().slice(0, 60);
      if (name) t.verband_kontakte.push({ rolle: rolle.replace(/^./, (c) => c.toUpperCase()), name, email: mail });
    }
    t.verband_emails = [...new Set(s.roh.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g) ?? [])].filter((e) => !/2basketballbundesliga|example|sentry/.test(e));
  }
  if (teams.length === 0) {
    console.error('Keine Teams auf der Basketball-Seite gefunden; hat sich der Aufbau geändert?');
    throw new Error('quelle');
  }
  return teams;
}

// Wikipedia (Handball): Saisonartikel mit {{Handballtabelle/Zeile|…|Verein=[[Artikel|Name]]}},
// optional nur der Abschnitt „staffel“. Website und Ort je Verein aus Wikidata (P856, P159, P281).
// Fehlt die Website dort, sucht das Modell sie.
async function stufe0Wikipedia(q) {
  const api = 'https://de.wikipedia.org/w/api.php?format=json&formatversion=2&';
  listeUrl = `https://de.wikipedia.org/wiki/${q.seite}`;
  const seite = await holen(`${api}action=parse&prop=wikitext&page=${q.seite}`);
  if (!seite.ok) {
    console.error(`Wikipedia nicht abrufbar (${seite.grund}): ${listeUrl}`);
    throw new Error('quelle');
  }
  let wt = JSON.parse(seite.roh).parse?.wikitext ?? '';
  if (q.staffel) {
    // Abschnitt beliebiger Ebene („== Staffel Nord ==“ im Fußball, „=== Staffel Nord-Ost ===“ im Handball);
    // er endet an der nächsten Überschrift derselben oder einer höheren Ebene.
    const m = wt.match(new RegExp(`\\n(=+) *${q.staffel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} *=+ *\\n`));
    if (!m) { console.error(`Abschnitt „${q.staffel}“ fehlt in ${listeUrl}`); throw new Error('quelle'); }
    const rest = wt.slice(m.index + m[0].length);
    const ende = rest.search(new RegExp(`\\n={1,${m[1].length}}[^=]`));
    wt = ende < 0 ? rest : rest.slice(0, ende);
  } else {
    wt = wt.slice(Math.max(0, wt.search(/(?:Hand|Fuß)balltabelle\/Zeile/)));
  }
  // format: 'liste' (seit 2026-11-16, Eishockey): Teilnehmer als Aufzählung „* [[Artikel|Name]]“
  // im Staffelabschnitt statt als Tabellenzeilen.
  const zeilen = q.format === 'liste'
    ? [...wt.matchAll(/(?:^|\n)[ \t]*(?:\|[ \t]*liste[ \t]*=[ \t]*)?\*[ \t]*\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)]
    : [...wt.matchAll(/(?:Hand|Fuß)balltabelle\/Zeile[^\n]*?Verein= *\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)];
  const teams = zeilen.map(([, artikel, name]) => ({
    verband_name: (name ?? artikel).trim(), team_id: artikel.trim(), homepage: null, ticketlink: null,
    verband_team_url: `https://de.wikipedia.org/wiki/${encodeURIComponent(artikel.trim().replace(/ /g, '_'))}`,
    verband_kontakt_url: listeUrl, verband_kontakte: [], verband_emails: [],
  }));
  if (teams.length === 0) {
    console.error('Keine Hand- oder Fußballtabelle auf der Wikipedia-Seite gefunden; hat sich der Aufbau geändert?');
    throw new Error('quelle');
  }
  await wikiAufloesen(teams, api);
  return teams;
}

// Website und Ort je Team aus Wikidata (P856, P159, P281), Rückfall Infobox „Website =“.
// team_id ist der Wikipedia-Artikel (ohne #Abschnitt zählt der Artikel).
async function wikiAufloesen(teams, api) {
  // Artikel (ohne #Abschnitt) → Wikidata-ID, Weiterleitungen aufgelöst
  const titel = [...new Set(teams.map((t) => t.team_id.split('#')[0]))];
  const qid = {};
  for (let i = 0; i < titel.length; i += 40) {
    const r = await holen(`${api}action=query&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=${encodeURIComponent(titel.slice(i, i + 40).join('|'))}`);
    if (!r.ok) continue;
    const j = JSON.parse(r.roh).query ?? {};
    const um = Object.fromEntries([...(j.normalized ?? []), ...(j.redirects ?? [])].map((x) => [x.to, x.from]));
    for (const pg of j.pages ?? []) {
      let t = pg.title; const kette = [t];
      while (um[t]) { t = um[t]; kette.push(t); }
      for (const k of kette) if (pg.pageprops?.wikibase_item) qid[k] = pg.pageprops.wikibase_item;
    }
  }
  const ids = [...new Set(Object.values(qid))];
  const ent = {};
  for (let i = 0; i < ids.length; i += 40) {
    const r = await holen(`https://www.wikidata.org/w/api.php?format=json&action=wbgetentities&props=claims&ids=${ids.slice(i, i + 40).join('|')}`);
    if (r.ok) Object.assign(ent, JSON.parse(r.roh).entities ?? {});
  }
  const wert = (e, p) => e?.claims?.[p]?.find((c) => c.rank !== 'deprecated')?.mainsnak?.datavalue?.value;
  const orte = new Set();
  for (const t of teams) {
    const e = ent[qid[t.team_id.split('#')[0]]];
    t.homepage = wert(e, 'P856') ?? null;
    t.plz = wert(e, 'P281') ?? null;
    t.ort_qid = wert(e, 'P159')?.id ?? null;
    if (t.ort_qid) orte.add(t.ort_qid);
  }
  // Rückfall: Infobox „Website =“ im Vereinsartikel (bei TG Nürtingen, HSG Freiburg u. a. fehlt P856).
  for (const t of teams.filter((x) => !x.homepage)) {
    const r = await holen(`${api}action=parse&prop=wikitext&redirects=1&page=${encodeURIComponent(t.team_id.split('#')[0])}`);
    const a = r.ok ? JSON.parse(r.roh).parse?.wikitext ?? '' : '';
    t.homepage = a.match(/\|\s*(?:Website|Homepage|Webseite)\s*=\s*\[?(https?:\/\/[^\s\]|]+)/)?.[1] ?? null;
    if (!t.homepage) t.verband_hinweis = 'keine Website in Wikidata und Infobox';
  }
  const ortIds = [...orte];
  for (let i = 0; i < ortIds.length; i += 40) {
    const r = await holen(`https://www.wikidata.org/w/api.php?format=json&action=wbgetentities&props=labels|claims&languages=de&ids=${ortIds.slice(i, i + 40).join('|')}`);
    if (!r.ok) continue;
    const es = JSON.parse(r.roh).entities ?? {};
    for (const t of teams) {
      const o = es[t.ort_qid];
      if (!o) continue;
      t.ort = o.labels?.de?.value ?? null;
      t.plz ??= String(wert(o, 'P281') ?? '').match(/\d{5}/)?.[0] ?? null;
    }
  }
}

// Nur Vereinsnamen (z. B. Ringer-Bundesliga, Tabelle auf ringen.de): je Name die Wikipedia-Suche,
// erster Treffer wird der Artikel. Unsicher bei Allerweltsnamen, deshalb steht die Zuordnung im Hinweis.
// Basketball-Bund (seit 2026-11-16, 1. Regionalligen): Tabelle per REST
// (basketball-bund.net/rest/competition/table/id/<ligaId>), nur Teamnamen; Homepages
// danach wie beim Typ „namen“ über die Wikipedia-Suche und „homepages“ von Hand.
async function stufe0Dbb(q) {
  const url = `https://www.basketball-bund.net/rest/competition/table/id/${q.ligaId}`;
  const r = await holen(url);
  const eintraege = r.ok ? JSON.parse(r.roh).data?.tabelle?.entries ?? [] : [];
  if (eintraege.length === 0) { console.error(`Basketball-Bund: keine Tabelle für Liga ${q.ligaId}`); throw new Error('quelle'); }
  const namen = eintraege.filter((e) => !e.team.verzicht).map((e) => e.team.teamname.trim());
  return stufe0Namen({ url: `https://www.basketball-bund.net/static/#/liga/${q.ligaId}`, suche: q.suche ?? 'Basketball', namen, homepages: q.homepages });
}

// Wikipedia-Listenartikel (seit 2026-11-16, Kultur): Abschnitte „abschnitte“ einer Seite,
// je Eintrag eine Aufzählungszeile („* [[Artikel|Name]] …“ oder „* Name (…“) oder eine
// Tabellenzeile (erste Zelle Name, Spalte mit [http…] als Homepage). Einträge ohne
// Artikel behalten homepage null; „ohne“ schließt Namen aus (Dubletten zwischen Listen).
async function stufe0WikiListe(q) {
  const api = 'https://de.wikipedia.org/w/api.php?format=json&formatversion=2&';
  listeUrl = `https://de.wikipedia.org/wiki/${q.seite}`;
  const seite = await holen(`${api}action=parse&prop=wikitext&page=${q.seite}`);
  if (!seite.ok) { console.error(`Wikipedia nicht abrufbar (${seite.grund}): ${listeUrl}`); throw new Error('quelle'); }
  const wt = JSON.parse(seite.roh).parse?.wikitext ?? '';
  const abschnitt = (name) => {
    const m = wt.match(new RegExp(`\\n(=+) *(?:\\[\\[)?${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\]\\])? *=+ *\\n`));
    if (!m) { console.error(`Abschnitt „${name}“ fehlt in ${listeUrl}`); throw new Error('quelle'); }
    const rest = wt.slice(m.index + m[0].length);
    const ende = rest.search(new RegExp(`\\n={1,${m[1].length}}[^=]`));
    return ende < 0 ? rest : rest.slice(0, ende);
  };
  const sauber = (x) => x.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '').replace(/\{\{[^}]*\}\}/g, '').replace(/''+/g, '').replace(/&nbsp;/g, ' ').replace(/[„“"]/g, '').trim();
  const eintraege = [];
  for (const name of q.abschnitte) {
    const text = abschnitt(name);
    if (q.format === 'tabelle') {
      for (const zeile of text.split(/\n\|-[^\n]*/).slice(1)) {
        const zellen = zeile.split(/\n\|/).map((z) => z.trim()).filter(Boolean);
        if (!zellen.length || /^!/.test(zellen[0])) continue;
        // zeilenFilter (seit 2026-11-20, AlpsHL): nur Zeilen, deren Wikitext passt, z. B. „AUT“.
        if (q.zeilenFilter && !new RegExp(q.zeilenFilter).test(zeile)) continue;
        const link = zellen[0].match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
        const web = zeile.match(/\[(https?:\/\/[^\s\]]+)/)?.[1] ?? null;
        eintraege.push({ name: sauber(link ? (link[2] ?? link[1]) : zellen[0]), artikel: link?.[1] ?? null, web });
      }
    } else {
      for (const zeile of text.split('\n').filter((z) => /^\*/.test(z))) {
        const z = zeile.replace(/^\*\s*/, '');
        // Link am Anfang, sonst der erste Link in den ersten Wörtern („Marionettentheater [[Kleines Spiel]]“).
        const link = z.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/) ?? z.match(/^[^\[(,]{0,40}\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
        const extern = z.match(/^\[(https?:\/\/\S+) ([^\]]+)\]/);
        const name = link ? (link[2] ?? link[1]) : extern ? extern[2] : sauber(z.split(/\s+\(|,|\s\)/)[0]);
        eintraege.push({ name: sauber(name), artikel: link?.[1] ?? null, web: extern?.[1] ?? null });
      }
    }
  }
  const ohne = new Set(q.ohne ?? []);
  const gesehen = new Set();
  const teams = eintraege.filter((e) => e.name && !ohne.has(e.name) && !gesehen.has(e.name) && gesehen.add(e.name)).map((e) => ({
    verband_name: e.name, team_id: e.artikel ?? e.name, homepage: null, ticketlink: null, _web: e.web, _artikel: !!e.artikel,
    verband_team_url: e.artikel ? `https://de.wikipedia.org/wiki/${encodeURIComponent(e.artikel.replace(/ /g, '_'))}` : listeUrl,
    verband_kontakt_url: listeUrl, verband_kontakte: [], verband_emails: [],
  }));
  await wikiAufloesen(teams.filter((t) => t._artikel), api);
  for (const t of teams) { if (t._web) t.homepage = t._web; delete t._web; delete t._artikel; }
  for (const [n, h] of Object.entries(q.homepages ?? {})) { const t = teams.find((x) => x.verband_name === n); if (t) t.homepage = h; }
  return teams;
}

// Teamliste aus einer Datei im Repo (seit 2026-11-16, Laienbühnen Umland): [{name, web, ort,
// land, quelle}], zusammengestellt aus mehreren Quellen; „quelle“ je Eintrag belegt die Herkunft.
// Hochschulen (seit 2026-12-13) ergänzen je Eintrag hochschule, art und eventarten aus dem Fundlauf;
// sie landen als Hinweis im Kurzauftrag, damit das Modell weiß, welche Events gemeint sind.
async function stufe0Datei(q) {
  const liste = JSON.parse(await fs.readFile(path.join(HERE, q.datei), 'utf8'));
  listeUrl = q.url ?? q.datei;
  return liste.eintraege.map((e) => ({ verband_name: e.name, team_id: e.name, homepage: e.web ?? null, ticketlink: null,
    ort: e.ort ?? null, land: e.land ?? null, land_fest: !!e.land,
    verband_hinweis: e.hochschule ? `${e.art ?? 'Veranstalter'} an ${e.hochschule}; Events laut Fundlauf: ${(e.eventarten ?? []).join(', ') || 'unbekannt'}${e.hinweis ? `; ${e.hinweis}` : ''}` : e.hinweis ?? null,
    verband_team_url: e.quelle ?? listeUrl, verband_kontakt_url: e.quelle ?? listeUrl, verband_kontakte: [], verband_emails: [] }));
}

async function stufe0Namen(q) {
  const api = 'https://de.wikipedia.org/w/api.php?format=json&formatversion=2&';
  listeUrl = q.url;
  const teams = [];
  for (const name of q.namen) {
    const r = await holen(`${api}action=query&list=search&srlimit=1&srsearch=${encodeURIComponent(`${name} ${q.suche ?? ''}`.trim())}`);
    const treffer = r.ok ? JSON.parse(r.roh).query?.search?.[0]?.title : null;
    // Nur wenn mindestens zwei Wörter des Namens im Titel stehen (sonst Ort, Person oder Liga, Ringen 2026-11-15).
    const worte = name.toLowerCase().split(/[\s/]+/).filter((w) => w.length > 2);
    const titel = treffer && worte.filter((w) => treffer.toLowerCase().includes(w)).length >= Math.min(2, worte.length) ? treffer : null;
    teams.push({ verband_name: name, team_id: titel ?? name, homepage: null, ticketlink: null,
      verband_team_url: titel ? `https://de.wikipedia.org/wiki/${encodeURIComponent(titel.replace(/ /g, '_'))}` : q.url,
      verband_kontakt_url: q.url, verband_kontakte: [], verband_emails: [],
      verband_hinweis: titel ? `Wikipedia-Artikel per Suche: ${titel}` : 'kein Wikipedia-Artikel gefunden' });
  }
  await wikiAufloesen(teams.filter((t) => t.verband_hinweis.startsWith('Wikipedia')), api);
  // Von Hand belegte Homepages (vereine.json „homepages“) gehen vor.
  for (const [n, h] of Object.entries(q.homepages ?? {})) { const t = teams.find((x) => x.verband_name === n); if (t) t.homepage = h; }
  return teams;
}

// GFL/GFL2: Übersicht /teams/ verlinkt je Team eine Seite mit den Knöpfen „Tickets" und
// „Zur Vereinsseite" und dem Block „Kontaktdaten" (Adresse, E-Mail, Spielort).
async function stufe0Gfl(q) {
  listeUrl = q.url;
  const liste = await holen(listeUrl);
  if (!liste.ok) {
    console.error(`GFL-Seite nicht abrufbar (${liste.grund}): ${listeUrl}`);
    throw new Error('quelle');
  }
  const urls = [...new Set(liste.roh.match(/https:\/\/gfl\.info\/(?:gfl2\/)?teams\/[a-z0-9-]+\//g) ?? [])];
  const teams = [];
  for (const url of urls) {
    const s = await holen(url);
    const t = { verband_name: null, team_id: url.split('/teams/')[1].replace(/\/$/, ''), homepage: null, ticketlink: null, verband_team_url: url, verband_kontakt_url: url, verband_kontakte: [], verband_emails: [] };
    // Seiten, die auf einen alten Artikel umleiten, liefern nichts: Homepage sucht dann das Modell.
    if (!s.ok || s.url.replace(/\/$/, '') !== url.replace(/\/$/, '')) {
      t.verband_name = t.team_id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
      t.verband_hinweis = 'GFL-Teamseite leitet um oder fehlt';
      teams.push(t);
      continue;
    }
    t.verband_name = text(s.roh.match(/<title>([^<|–-]+)/)?.[1] ?? '').trim() || t.team_id;
    for (const m of s.roh.matchAll(/<a class="elementor-button[^"]*" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const knopf = text(m[2]);
      if (/^tickets$/i.test(knopf)) t.ticketlink = m[1];
      if (/vereinsseite/i.test(knopf)) t.homepage = m[1];
    }
    const block = s.text.match(/Kontaktdaten Adresse (.*?) (?:Team News|Teams? |News |$)/)?.[1] ?? '';
    const spielort = block.match(/Spielort (.*)$/)?.[1]?.trim();
    const adresse = block.replace(/Spielort .*$/, '');
    const plz = [...adresse.matchAll(/\b(\d{5}) ([A-ZÄÖÜ][\wäöüß.-]+(?: [A-ZÄÖÜ(][\wäöüß.()-]+)?)/g)].pop();
    if (plz) { t.plz = plz[1]; t.ort = plz[2]; }
    if (spielort) t.hallen = [spielort.replace(/\s*(Telefon|E-Mail).*$/, '')];
    const mail = block.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0];
    if (mail) t.verband_kontakte.push({ rolle: 'Vereinskontakt', name: adresse.split(/ \d| Postfach| c\/o/)[0].trim().slice(0, 80), email: mail });
    t.verband_emails = mail ? [mail] : [];
    teams.push(t);
  }
  if (teams.length === 0) {
    console.error('Keine Teams auf der GFL-Seite gefunden; hat sich der Aufbau geändert?');
    throw new Error('quelle');
  }
  return teams;
}

// ---------------------------------------------------------------------------
// Zuordnung VBL-Name → Verein aus vereine.json (Sponsornamen weichen ab: „Pink Crew München" = DJK SB München-Ost)

const FUELL = new Set(['volleys', 'volley', 'volleyball', 'tv', 'sv', 'sc', 'tsv', 'tg', 'vc', 'ssc', 'djk', 'sb', 'sg', 'ev', 'e', 'v', 'fc', 'usc', 'vfl', 'ii', 'team']);
const woerter = (s) => s.toLowerCase().replace(/[^a-zäöüß0-9]+/g, ' ').split(' ').filter((w) => w.length > 1 && !FUELL.has(w));
// Ligen ohne Vereinsliste in vereine.json übernehmen die Teams der Quelle; Land aus der PLZ.
if (liga.vereine.length === 0) {
  for (const t of teams) { t.verein = t.verband_name; t.land = t.land ?? landAusPlz(t.plz); t.land_aus_plz = !t.land_fest; }
}
const offen = new Set(liga.vereine.filter((v) => !v.pilot).map((v) => v.name));
const pilot = liga.vereine.filter((v) => v.pilot).map((v) => v.name);
for (const t of teams) {
  let best = null, bestPunkte = 0;
  if (t.verein) continue;
  for (const v of liga.vereine) {
    if (!offen.has(v.name) && !pilot.includes(v.name)) continue;
    const a = new Set(woerter(t.verband_name));
    const b = woerter(`${v.name} ${v.ort}`);
    let p = b.filter((w) => a.has(w)).length;
    // Namen ohne verwertbares Wort („L.E. Volleys") über den ganzen Namen vergleichen.
    const kurz = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (kurz(t.verband_name) === kurz(v.name)) p += 10;
    if (/\bII\b/.test(t.verband_name) !== /\bII\b/.test(v.name)) p -= 0.5;
    if (p > bestPunkte) { best = v; bestPunkte = p; }
  }
  if (best) {
    t.verein = best.name; t.ort = best.ort; t.land = best.land; t.pilot = !!best.pilot;
    offen.delete(best.name);
  }
}

// Zweitteams und Nachwuchs-/Stützpunktteams verkaufen fast nie selbst: nicht recherchieren.
for (const t of teams) {
  const n = `${t.verband_name} ${t.verein ?? ''}`;
  t.typ = /\bII\b|\bIII\b|\b[23]\b/.test(n) ? 'zweitteam'
    : /\bBSP\b|\bVCO\b|\bBBA\b|stützpunkt|akademie|academy|internat|youngstars|junior/i.test(n) ? 'nachwuchs'
    : 'verein';
  // „Barista Academy“ und „Kunstlabor 2“ sind Anbieter, keine Zweitteams.
  if (WORKSHOP) t.typ = 'verein';
  if (t.pilot) t.typ = 'pilot';
}

// ---------------------------------------------------------------------------
// Stufe 1: Vereinsseiten lesen

for (const t of teams) {
  t.gelesen = [];
  t.nicht_lesbar = [];
  t.funde = {};
  t.instagram = [];
  t.emails = [];
  t.preise = [];
  t.anbieter = null;
  if (t.typ !== 'verein') continue;

  const vblAnb = anbieterAus(t.ticketlink);
  if (vblAnb) t.anbieter = { name: vblAnb, beleg: t.ticketlink, wie: `${QUELLE.name}-Ticketlink` };

  const seiten = [t.homepage];
  // Die Workshop-Seite aus dem Fundlauf zuerst lesen, sie ist der beste Startpunkt.
  if (WORKSHOP && t.homepage && t.verband_team_url !== t.homepage) {
    try { if (new URL(t.verband_team_url).host.replace(/^www\./, '') === new URL(t.homepage).host.replace(/^www\./, '')) seiten.push(t.verband_team_url); } catch {}
  }
  if (t.ticketlink && !vblAnb) seiten.push(t.ticketlink);
  const gesehen = new Set();
  for (let i = 0; i < seiten.length && t.gelesen.length < 6; i++) {
    const url = seiten[i];
    if (!url || gesehen.has(url)) continue;
    gesehen.add(url);
    const s = await holen(url);
    if (!s.ok) { t.nicht_lesbar.push(`${url} (${s.grund})`); continue; }
    t.gelesen.push(s.url);
    auswerten(t, s);
    // Von der Startseite (und der Ticketseite) aus die Seiten zu Tickets/Eintritt mitnehmen.
    if (i <= 1) {
      const host = new URL(s.url).host.replace(/^www\./, '');
      for (const [href, txt] of links(s.roh, s.url)) {
        if (seiten.length >= 7) break;
        const h = new URL(href).host.replace(/^www\./, '');
        if (h === host && SEITEN.test(`${href} ${txt}`) && !/\.(pdf|jpe?g|png)$/i.test(href) && !(HOCHSCHULE && /sitzung|beschl|ordnung|wahl|gremi|protokoll/i.test(`${href} ${txt}`))) seiten.push(href);
      }
    }
  }
  t.gelesen = [...new Set(t.gelesen)];
  t.instagram = [...new Set(t.instagram)];
  t.emails = [...new Set(t.emails)];
}

// ---------------------------------------------------------------------------
// Vorschlag je Team

for (const t of teams) {
  t.vorschlag = vorschlag(t);
  // „Eintritt frei“ geht immer ans Modell: Der Satz stand in der Handball-3.-Liga zweimal woanders
  // (Leistung der Dauerkarte bei Rodgau, Vereinsfest bei Erlangen-Bruck; 2026-11-15).
  // Workshops immer: ein Marktplatz-Link beweist nicht, dass auch die eigenen Termine online buchbar sind.
  t.braucht_modell = WORKSHOP || t.typ === 'verein' && ['keiner', 'manuell', 'keine_angabe', 'unbekannt', 'eintritt_frei'].includes(t.vorschlag);
}

await fs.mkdir(path.join(HERE, 'vorlauf'), { recursive: true });
const ausgabe = { liga: ligaId, stand: heute, quelle: listeUrl, abrufe, teams };
await fs.writeFile(path.join(HERE, 'vorlauf', `${ligaId}.json`), JSON.stringify(ausgabe, null, 2) + '\n');

// ---------------------------------------------------------------------------
// Ausgabe und (mit --schreibe) Ergebnisse für Vereine, die ohne Modell klar sind

const inDir = path.join(HERE, 'ergebnisse', ligaId);
await fs.mkdir(inDir, { recursive: true });
let geschrieben = 0;
console.log(`\n${liga.name}: ${teams.length} Teams, ${abrufe} Abrufe, 0 Tokens\n`);
for (const t of teams) {
  const slug = t.verein ? slugOf(t.verein) : null;
  const vorhanden = slug ? await fs.readFile(path.join(inDir, `${slug}.json`), 'utf8').then(JSON.parse).catch(() => null) : null;
  const bisher = vorhanden ? ` | bisher: ${vorhanden.ergebnis.vorverkauf}` : '';
  const ziel = t.typ !== 'verein' ? `übersprungen (${t.typ})` : t.braucht_modell ? `→ Modell (${t.vorschlag})` : `fertig: ${t.vorschlag}${t.anbieter ? ` (${t.anbieter.name})` : ''}`;
  console.log(`  ${(t.verein ?? `?? ${t.verband_name}`).padEnd(34)} ${ziel}${bisher}`);
  if (args.schreibe && t.typ === 'verein' && !t.braucht_modell && slug && (!vorhanden || args.neu)) {
    await fs.writeFile(path.join(inDir, `${slug}.json`), JSON.stringify(ergebnisAus(t), null, 2) + '\n');
    geschrieben++;
  }
}
// Kurzaufträge für die Modell-Stufe: nur was dieser eine Verein braucht (statt CLAUDE.md,
// Schema, Vorlage und der ganzen Vorlauf-Datei; das waren rund 20.000 Tokens pro Agent).
const auftragDir = path.join(HERE, 'vorlauf', `${ligaId}-auftrag`);
await fs.rm(auftragDir, { recursive: true, force: true });
await fs.mkdir(auftragDir, { recursive: true });
for (const t of teams.filter((x) => x.braucht_modell && x.verein)) {
  await fs.writeFile(path.join(auftragDir, `${slugOf(t.verein)}.md`), auftrag(t));
}
const unzugeordnet = [...offen];
if (unzugeordnet.length) console.log(`\n  Nicht in der Quelle gefunden: ${unzugeordnet.join(', ')}`);
const modell = teams.filter((t) => t.braucht_modell);
console.log(`\n  → vorlauf/${ligaId}.json`);
console.log(`  ${teams.filter((t) => t.typ === 'verein' && !t.braucht_modell).length} ohne Modell geklärt, ${modell.length} brauchen das Modell, ${teams.filter((t) => t.typ !== 'verein').length} übersprungen`);
if (args.schreibe) console.log(`  ${geschrieben} Ergebnisse geschrieben (vorhandene bleiben, außer mit --neu)`);

// ---------------------------------------------------------------------------

function anbieterAus(url) {
  if (!url) return null;
  for (const [re, name] of ANBIETER) if (re.test(url.toLowerCase())) return name;
  return null;
}

// Textfenster um Anmeldung, Preis und Termin: das Modell muss die Seite dann oft nicht mehr abrufen.
function auszug(s) {
  const fenster = [];
  for (const m of s.klein.matchAll(STICHWORT)) {
    const a = Math.max(0, m.index - 130), b = Math.min(s.text.length, m.index + 170);
    const letztes = fenster.at(-1);
    if (letztes && a <= letztes[1]) letztes[1] = b; else fenster.push([a, b]);
  }
  return fenster.map(([a, b]) => s.text.slice(a, b)).join(' […] ').slice(0, 2600);
}

function auswerten(t, s) {
  const roh = s.roh;
  if (WORKSHOP) {
    const x = auszug(s);
    if (x) (t.auszuege ??= []).push({ url: s.url, text: x });
    t.technik = [...new Set([...(t.technik ?? []), ...TECHNIK.filter(([re]) => re.test(roh)).map(([, n]) => n)])];
  }
  // Wix Events: Ticketverkauf im Baukasten der Vereinsseite, ohne fremde Adresse (TSV Grafing, 2026-11-13).
  if (!t.anbieter && /wix-?events|events\.wix/i.test(roh) && /event-details/i.test(roh) && /ticket/i.test(roh)) {
    t.anbieter = { name: 'Wix Events', beleg: s.url, wie: `Wix-Events-Shop auf ${s.url}` };
  }
  // Shops werden oft per Skript oder iframe eingebunden (leoticket: backend.leoticket.de/…/bridge.js).
  for (const u of roh.match(/(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^"'\s<>)]*/gi) ?? []) {
    const a = anbieterAus(u);
    if (a && a !== 'Passly' && !t.anbieter) t.anbieter = { name: a, beleg: s.url, wie: `eingebunden auf ${s.url}` };
  }
  for (const [href] of links(roh, s.url)) {
    const a = anbieterAus(href);
    if (a && a !== 'Passly' && !t.anbieter) t.anbieter = { name: a, beleg: s.url, wie: `Link auf ${s.url}` };
    const ig = href.match(/instagram\.com\/([A-Za-z0-9_.]{2,30})\/?(?:[?#]|$)/i)?.[1];
    if (ig && !/^(p|reel|reels|explore|stories|accounts|sharer|share)$/i.test(ig)) t.instagram.push(ig.toLowerCase());
    if (FORMULAR.test(href) && !t.funde.formular) t.funde.formular = { url: s.url, stelle: `Anmeldeformular verlinkt: ${href.slice(0, 120)}` };
    const mail = href.match(/^mailto:([^?]+)/i)?.[1];
    if (mail) t.emails.push(decodeURIComponent(mail).trim().toLowerCase());
  }
  for (const m of s.text.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/g) ?? []) if (!/\.(png|jpe?g|gif|webp|svg)$|sentry|wixpress|example/.test(m)) t.emails.push(m);
  for (const [name, re] of Object.entries(SIGNALE)) {
    const m = s.klein.match(re);
    if (m && !t.funde[name]) t.funde[name] = { url: s.url, stelle: s.text.slice(Math.max(0, m.index - 70), m.index + m[0].length + 70).trim() };
  }
  for (const m of s.klein.matchAll(/(?:erwachsen\w*|eintritt|tageskarte|vollzahler|normal|ticket\w*)[^€\d]{0,30}(?<![a-zäöüß])(\d{1,2}(?:[,.]\d{2})?)\s*(?:€|euro)/g)) {
    if (t.preise.length < 5) t.preise.push({ eur: Number(m[1].replace(',', '.')), url: s.url, stelle: m[0].slice(0, 90) });
  }
}

function vorschlag(t) {
  if (t.typ !== 'verein') return null;
  if (t.anbieter) return 'anbieter';
  if (t.funde.nur_abendkasse) return 'keiner';
  if (t.funde.eintritt_frei) return 'eintritt_frei';
  if (t.funde.abendkasse && !t.funde.vorverkauf) return 'keiner';
  if (t.funde.von_hand && /karte|ticket/i.test(t.funde.von_hand.stelle)) return 'manuell';
  if (t.funde.formular) return 'manuell';
  if (t.gelesen.length) return 'keine_angabe';
  return 'unbekannt';
}

function ergebnisAus(t) {
  const anbieterBeleg = t.anbieter?.wie?.endsWith('-Ticketlink') ? t.verband_team_url : t.anbieter?.beleg;
  // Die Startseite trägt meist den Instagram-Link; ohne sie ist der Handle unbelegt.
  const quellen = [...new Set([anbieterBeleg, t.funde.eintritt_frei?.url, t.instagram.length === 1 ? t.gelesen[0] : null, t.verband_kontakt_url].filter(Boolean))];
  const kontakt = (t.verband_kontakte ?? []).find((k) => k.email);
  // Nur ein eindeutiger Einzelpreis: „ab 33 €" im Shop ist meist ein Paket (Dresden Monarchs, 2026-11-13).
  const einzel = t.preise.filter((p) => /erwachsen|tageskarte|einzel|vollzahler/i.test(p.stelle) && !/\bab\s*\d/i.test(p.stelle));
  const preis = einzel.length && einzel.every((p) => p.eur === einzel[0].eur) ? einzel[0] : null;
  if (preis) quellen.push(preis.url);
  const beobachtung = t.vorschlag === 'anbieter' && t.anbieter
    ? `Verkauft Tickets online über ${t.anbieter.name} (${t.anbieter.wie}: ${t.anbieter.beleg}).`
    : t.funde.eintritt_frei ? `Laut Vereinsseite Eintritt frei: „${t.funde.eintritt_frei.stelle}“.` : '';
  return {
    verein: { name: t.verein, ort: t.ort, land: t.land, liga: ligaId, liga_name: liga.name, sport: liga.sport },
    ergebnis: {
      website: t.homepage,
      vorverkauf: t.vorschlag,
      anbieter: t.anbieter?.name ?? null,
      eintritt_frei: t.vorschlag === 'eintritt_frei' ? true : null,
      ticketpreis_eur: preis?.eur ?? null,
      halle: t.hallen?.[0] ?? null,
      kapazitaet: t.kapazitaet ?? null,
      instagram: t.instagram.length === 1 ? t.instagram[0] : null,
      ansprechperson: kontakt ? { name: kontakt.name, rolle: `${kontakt.rolle} (laut ${QUELLE.name})`, kontakt: kontakt.email } : null,
      naechstes_heimspiel: null,
      beobachtung,
      quellen: [...new Set(quellen)],
      sicherheit: t.anbieter ? 'hoch' : 'mittel',
    },
    meta: {
      recherchiert_am: heute,
      modell: 'vorlauf.mjs (ohne Modell)',
      schritte: t.gelesen.length + 1,
      quellen_belegt: [...new Set(quellen)],
      quellen_nur_suchtreffer: [],
      quellen_nicht_nachvollziehbar: [],
      notiz: `Ohne Modell geklärt. ${QUELLE.name}-Name „${t.verband_name}“. ${t.instagram.length > 1 ? `Mehrere Instagram-Konten verlinkt: ${t.instagram.join(', ')}. ` : ''}Gelesen: ${t.gelesen.join(', ') || 'nichts'}.`,
      kosten_usd: 0,
    },
  };
}

function auftrag(t) {
  const vor = ergebnisAus({ ...t, vorschlag: t.vorschlag, anbieter: t.anbieter ?? null, funde: t.funde });
  vor.ergebnis.vorverkauf = t.vorschlag;
  vor.ergebnis.beobachtung = 'TODO';
  vor.ergebnis.quellen = [];
  vor.ergebnis.sicherheit = 'TODO';
  vor.meta.modell = 'claude-opus-5-5 (Claude Code Sitzung, mit Vorlauf)';
  vor.meta.schritte = 0;
  vor.meta.quellen_belegt = [];
  vor.meta.notiz = 'TODO';
  const funde = Object.entries(t.funde).map(([k, v]) => `- ${k}: „${v.stelle}“ (${v.url})`).join('\n') || '- keine';
  return `# Auftrag: ${t.verein} (${liga.name})

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/${ligaId}/${slugOf(t.verein)}.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: ${t.homepage ?? 'keine'}${t.verband_hinweis ? `\n- Hinweis: ${t.verband_hinweis}` : ''}
- Ticketlink (${QUELLE.name}): ${t.ticketlink ?? 'keiner'}${t.ticket_hotline ? `\n- Ticket-Hotline laut ${QUELLE.name}: ${t.ticket_hotline}` : ''}${t.kapazitaet ? `\n- Kapazität laut ${QUELLE.name}: ${t.kapazitaet}` : ''}
- Schon gelesen: ${t.gelesen.join(', ') || 'nichts'}${t.nicht_lesbar.length ? `\n- Nicht lesbar: ${t.nicht_lesbar.join(', ')}` : ''}
- ${QUELLE.name}-Seite des Teams: ${t.verband_kontakt_url}
- Kontakte laut ${QUELLE.name}: ${(t.verband_kontakte ?? []).map((k) => `${k.rolle} ${k.name}${k.email ? ` <${k.email}>` : ''}`).join('; ') || 'keine'}
- E-Mails auf der Vereinsseite: ${t.emails.join(', ') || 'keine'}
- Instagram auf der Vereinsseite: ${t.instagram.join(', ') || 'keins'}
- Preise gefunden: ${t.preise.map((p) => `${p.eur} € („${p.stelle}“)`).join('; ') || 'keine'}

${t.technik?.length ? `- Shop-Technik auf der Seite (nur Hinweis, verkauft vielleicht nur Ware): ${t.technik.join(', ')}\n` : ''}
## Funde (Fundstelle, Seite)
${funde}
${t.auszuege?.length ? `\n## Auszüge der schon gelesenen Seiten (zählen als gelesen)\n${t.auszuege.map((x) => `### ${x.url}\n${x.text}`).join('\n\n')}\n` : ''}
## Ergebnis (vorausgefüllt)
\`\`\`json
${JSON.stringify(vor, null, 2)}
\`\`\`
`;
}

function links(roh, basis) {
  const out = [];
  for (const m of roh.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,200}?)<\/a>/gi)) {
    try { out.push([new URL(m[1].replace(/&amp;/g, '&'), basis).href, text(m[2]).toLowerCase()]); } catch {}
  }
  return out;
}

function text(html) {
  return html
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&euro;|&#8364;/g, '€').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;|&#039;/g, "'").replace(/&auml;/g, 'ä').replace(/&ouml;/g, 'ö').replace(/&uuml;/g, 'ü').replace(/&szlig;/g, 'ß')
    .replace(/\s+/g, ' ').trim();
}

async function holen(url, versuch = 0) {
  abrufe++;
  // Wikimedia drosselt Serien von Anfragen mit 429: bis zu dreimal warten (5, 15, 45 s) und neu versuchen.
  if (versuch === 0 && /wiki(pedia|data)\.org\//.test(url)) {
    for (let i = 0; i < 4; i++) {
      const r = await holen(url, 1);
      if (r.grund !== 'HTTP 429' || i === 3) return r;
      await new Promise((ok) => setTimeout(ok, 5000 * 3 ** i));
    }
  }
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      // Wikimedia drosselt Browser-Kennungen von Skripten (429) und verlangt eine eigene.
      headers: { 'user-agent': /wiki(pedia|data)\.org\//.test(url) ? 'passly-outreach/1.0 (Vereinsrecherche; Skript)' : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128 Safari/537.36', 'accept-language': 'de-DE,de;q=0.9' },
    });
    if (!res.ok) return { ok: false, grund: `HTTP ${res.status}` };
    const roh = await res.text();
    const t = text(roh);
    if (t.length < 300) return { ok: false, grund: 'leer, lädt per JavaScript' };
    // text: Originalschreibung für Zitate, klein: für die Suche (gleiche Länge, gleiche Stellen)
    return { ok: true, url: res.url, roh, text: t, klein: t.toLowerCase() };
  } catch (e) {
    return { ok: false, grund: e.cause?.code ?? e.name };
  }
}

// Bundesland aus den ersten zwei PLZ-Ziffern. Näherung: an Grenzen (63, 68, 89, 19, 21, 27) kann sie danebenliegen.
function landAusPlz(plz) {
  if (!plz) return null;
  const z = Number(plz.slice(0, 2)), d = Number(plz.slice(0, 3));
  if (z === 63 && d >= 637) return 'BY';
  if (z === 89 && d >= 892 && d <= 893) return 'BY';
  if (z === 88 && d === 881) return 'BY';
  const tab = [[1, 2, 'SN'], [3, 3, 'BB'], [4, 4, 'SN'], [6, 6, 'ST'], [7, 7, 'TH'], [8, 9, 'SN'], [10, 13, 'BE'], [14, 16, 'BB'], [17, 19, 'MV'], [20, 20, 'HH'], [21, 21, 'NI'], [22, 22, 'HH'], [23, 25, 'SH'], [26, 27, 'NI'], [28, 28, 'HB'], [29, 31, 'NI'], [32, 33, 'NW'], [34, 36, 'HE'], [37, 38, 'NI'], [39, 39, 'ST'], [40, 48, 'NW'], [49, 49, 'NI'], [50, 53, 'NW'], [54, 56, 'RP'], [57, 59, 'NW'], [60, 65, 'HE'], [66, 66, 'SL'], [67, 67, 'RP'], [68, 79, 'BW'], [80, 87, 'BY'], [88, 89, 'BW'], [90, 97, 'BY'], [98, 99, 'TH']];
  return tab.find(([a, b]) => z >= a && z <= b)?.[2] ?? null;
}

function slugOf(name) {
  return name.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) continue;
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) { out[a.slice(2)] = next; i++; } else out[a.slice(2)] = true;
  }
  return out;
}
