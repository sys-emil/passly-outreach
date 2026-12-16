# Fundlauf: Workshop-Anbieter in einer Region finden

Wie bei den Hochschulen gibt es keine fertige Liste. Der Fundlauf baut sie. Ob und wie jemand
Plätze verkauft, klärt danach die Recherche (`recherche.md`, Abschnitt „Workshop-Anbieter“).

## Wen wir suchen

Kleine Anbieter, die **selbst** Workshops mit festem Termin, begrenzten Plätzen und Bezahlung
geben: Ateliers, Werkstätten, Läden, Kochschulen, Einzelpersonen mit eigenem Namen.

| `art` | Beispiele |
|---|---|
| Keramik | Töpfern, Drehscheibe, Keramik bemalen |
| Floristik | Kränze, Sträuße, Gestecke, Terrarien |
| Druck und Papier | Siebdruck, Linol, Letterpress, Kalligrafie, Buchbinden |
| Malen und Zeichnen | Aquarell, Aktzeichnen, Paint and Wine, Illustration |
| Textil | Nähen, Stricken, Weben, Sticken, Färben |
| Schmuck und Metall | Goldschmieden, Trauringe, Schmieden |
| Holz und Leder | Schreinern, Schnitzen, Polstern, Lederarbeiten |
| Essen und Trinken | Kochen, Backen, Barista, Wein, Käse, Brauen |
| Kosmetik und Kerzen | Seife, Naturkosmetik, Kerzen, Parfüm |
| Foto und Medien | Fotografie, Dunkelkammer |

**Nicht aufnehmen:** Yoga, Fitness, Tanz- und Musikschulen (Abos, Studio-Software), Volkshochschulen
und städtische Träger, Ketten, reine Firmenevents und Teambuilding, Coaching, IT- und
Business-Seminare, reine Online-Kurse, Vermittlungsplattformen selbst (die Anbieter darauf schon),
Anbieter ohne Workshop in den letzten zwölf Monaten, Anbieter außerhalb der Region.

## Wo suchen

1. Magazinlisten: Mit Vergnügen, in münchen, 1000things, Geheimtipp, SZ, Prinz, muenchen.de.
2. Marktplätze: Wer dort steht, ist Anbieter; dann die **eigene** Website suchen.
3. Gezielte Suche je Handwerk: „<Handwerk> Workshop München Anmeldung per Mail“,
   „<Handwerk> Kurs <Vorort>“. Vororte und Umland ausdrücklich mitnehmen, dort fehlt der Vorverkauf öfter.
4. `npm run workshops-osm` (ohne Modell) findet Läden aus OpenStreetMap; Treffer sortiert ein Haiku-Agent.

Lieber 20 echte Anbieter mit eigener Website als 60 vage. Höchstens etwa 25 Suchen und Abrufe je Agent.

## Ausgabe

JSON-Datei `{"eintraege": [...]}` am genannten Ort, je Eintrag:

```json
{
  "name": "Atelier Beispiel",
  "web": "https://… (eigene Website, sonst null)",
  "ort": "München",
  "land": "BY",
  "art": "Keramik",
  "eventarten": ["Töpferkurs", "Drehscheiben-Schnupperkurs"],
  "hinweis": "Was die gelesene Seite über Termine, Preis und Anmeldung sagt",
  "quelle": "https://… (die gelesene Seite, auf der der Anbieter steht)"
}
```

`quelle` ist immer eine mit WebFetch gelesene Seite. Nichts aus dem Gedächtnis ergänzen: Ein
Anbieter, dessen Website nicht lädt, kommt mit diesem Hinweis hinein, ohne erfundene Angaben.
Gibt es nur Instagram, `web` auf `null` und den Handle in `hinweis`.
