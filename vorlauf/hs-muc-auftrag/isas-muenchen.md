# Auftrag: ISAS München (Hochschulen München)

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/hs-muc/isas-muenchen.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: https://www.isas-muenchen.de/
- Hinweis: Hochschulgruppe an Technische Universität München; Events laut Fundlauf: Turnier, Erstiwoche, Networking; Turniere, Pubquizze, Erstsemester-Events, Ausflüge
- Ticketlink (Fundlauf): keiner
- Schon gelesen: https://www.isas-muenchen.de/, https://www.isas-muenchen.de/2020/11/17/robot-revolution-will-they-replace-us/, https://www.isas-muenchen.de/2020/02/25/isas-reise-und-events-2020/, https://www.isas-muenchen.de/events/
- Fundlauf-Seite des Teams: https://www.tum.de/community/campusleben/student-clubs-galerie?tx_solr%5Bpage%5D=2
- Kontakte laut Fundlauf: keine
- E-Mails auf der Vereinsseite: reise@isas-muenchen.de, huettenwochenende@isas-muenchen.de, watten@isas-muenchen.de, info@isas-muenchen.de
- Instagram auf der Vereinsseite: isasmuenchen
- Preise gefunden: keine

## Funde (Fundstelle, Seite)
- eintritt_frei: „rz eines jeden Törggelen-Freunds höherschlagen! Jeder ist willkommen, Eintritt ist frei! Außerdem gibt es für alle ERSTSEMESTER, die neu in München sind, ein“ (https://www.isas-muenchen.de/)

## Ergebnis (vorausgefüllt)
```json
{
  "verein": {
    "name": "ISAS München",
    "ort": "München",
    "land": "BY",
    "liga": "hs-muc",
    "liga_name": "Hochschulen München",
    "sport": "Hochschule"
  },
  "ergebnis": {
    "website": "https://www.isas-muenchen.de/",
    "vorverkauf": "eintritt_frei",
    "anbieter": null,
    "eintritt_frei": true,
    "ticketpreis_eur": null,
    "halle": null,
    "kapazitaet": null,
    "instagram": "isasmuenchen",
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
