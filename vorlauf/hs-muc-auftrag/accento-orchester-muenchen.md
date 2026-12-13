# Auftrag: Accento Orchester München (Hochschulen München)

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/hs-muc/accento-orchester-muenchen.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: https://accento-muenchen.de/
- Hinweis: Ensemble an Technische Universität München; Events laut Fundlauf: Semesterkonzert; Zwei Konzerte je Semester
- Ticketlink (Fundlauf): keiner
- Schon gelesen: https://accento-muenchen.de/, https://accento-muenchen.de/konzerte/winterkonzert-2027/, https://accento-muenchen.de/konzerte/
- Fundlauf-Seite des Teams: https://www.tum.de/community/campusleben/student-clubs-galerie
- Kontakte laut Fundlauf: keine
- E-Mails auf der Vereinsseite: keine
- Instagram auf der Vereinsseite: keins
- Preise gefunden: keine

## Funde (Fundstelle, Seite)
- eintritt_frei: „ur) V. Tábor VI. Blaník Auf einen Blick Dauer ca. 90 Minuten Pause Ja Eintritt frei, Spende erbeten Musikalische Leitung Torbjørn H. Arnesen Zum Programm“ (https://accento-muenchen.de/konzerte/winterkonzert-2027/)

## Ergebnis (vorausgefüllt)
```json
{
  "verein": {
    "name": "Accento Orchester München",
    "ort": "München",
    "land": "BY",
    "liga": "hs-muc",
    "liga_name": "Hochschulen München",
    "sport": "Hochschule"
  },
  "ergebnis": {
    "website": "https://accento-muenchen.de/",
    "vorverkauf": "eintritt_frei",
    "anbieter": null,
    "eintritt_frei": true,
    "ticketpreis_eur": null,
    "halle": null,
    "kapazitaet": null,
    "instagram": null,
    "ansprechperson": null,
    "naechstes_heimspiel": null,
    "beobachtung": "TODO",
    "quellen": [],
    "sicherheit": "TODO"
  },
  "meta": {
    "recherchiert_am": "2026-12-13",
    "modell": "claude-opus-5-5 (Claude Code Sitzung, mit Vorlauf)",
    "schritte": 0,
    "quellen_belegt": [],
    "quellen_nur_suchtreffer": [],
    "quellen_nicht_nachvollziehbar": [],
    "notiz": "TODO",
    "kosten_usd": 0
  }
}
```
