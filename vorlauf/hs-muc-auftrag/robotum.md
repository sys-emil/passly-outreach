# Auftrag: RoboTUM (Hochschulen München)

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/hs-muc/robotum.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: https://www.robotum.info
- Hinweis: Hochschulgruppe an Technische Universität München; Events laut Fundlauf: Konferenz; Veranstaltet den Munich Robotics Summit
- Ticketlink (Fundlauf): keiner
- Schon gelesen: nichts
- Nicht lesbar: https://www.robotum.info (leer, lädt per JavaScript)
- Fundlauf-Seite des Teams: https://www.tum.de/community/campusleben/student-clubs-galerie?tx_solr%5Bpage%5D=4
- Kontakte laut Fundlauf: keine
- E-Mails auf der Vereinsseite: keine
- Instagram auf der Vereinsseite: keins
- Preise gefunden: keine

## Funde (Fundstelle, Seite)
- keine

## Ergebnis (vorausgefüllt)
```json
{
  "verein": {
    "name": "RoboTUM",
    "ort": "München",
    "land": "BY",
    "liga": "hs-muc",
    "liga_name": "Hochschulen München",
    "sport": "Hochschule"
  },
  "ergebnis": {
    "website": "https://www.robotum.info",
    "vorverkauf": "unbekannt",
    "anbieter": null,
    "eintritt_frei": null,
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
