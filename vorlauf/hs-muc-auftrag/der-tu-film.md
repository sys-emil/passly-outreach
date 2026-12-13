# Auftrag: der tu film (Hochschulen München)

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/hs-muc/der-tu-film.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: https://www.tu-film.de/
- Hinweis: Hochschulgruppe an Technische Universität München; Events laut Fundlauf: Kultur; Studentisches Kino, Vorführungen dienstags und donnerstags
- Ticketlink (Fundlauf): keiner
- Schon gelesen: https://www.tu-film.de/, https://www.tu-film.de/program/ws2026/, https://www.tu-film.de/pages/tickets/
- Fundlauf-Seite des Teams: https://www.sv.tum.de/sv/hochschulgruppen/
- Kontakte laut Fundlauf: keine
- E-Mails auf der Vereinsseite: tu-film@tu-film.de
- Instagram auf der Vereinsseite: keins
- Preise gefunden: keine

## Funde (Fundstelle, Seite)
- abendkasse: „ausverkauft sind, haben wir immer noch ein Kontingent für euch an der Abendkasse (Ausnahme: Feuerzangenbowle). Ein Blick auf das Programm lohnt sich!“ (https://www.tu-film.de/pages/tickets/)

## Ergebnis (vorausgefüllt)
```json
{
  "verein": {
    "name": "der tu film",
    "ort": "München",
    "land": "BY",
    "liga": "hs-muc",
    "liga_name": "Hochschulen München",
    "sport": "Hochschule"
  },
  "ergebnis": {
    "website": "https://www.tu-film.de/",
    "vorverkauf": "keiner",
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
