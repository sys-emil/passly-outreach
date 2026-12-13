# Auftrag: UniKult e.V. (Hochschulen München)

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/hs-muc/unikult-e-v.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: https://www.unikult.lmu.de/
- Hinweis: Hochschulgruppe an Ludwig-Maximilians-Universität München; Events laut Fundlauf: Ball, Party, Sommerfest, Konzert, Kultur; Bezahlt. Uni-Ball am 16.01.2027 mit Ticketverkauf (Start laut Startseite 13.12.2026, 20 Uhr), eigener Ticketshop tickets.unikult.lmu.de; dazu Uni-Sommerfest, Semesteropening, Uni-Kunst, U.Kino. Größter studentischer Veranstalter der Funde, hat schon ein Ticketsystem. Mail laut Uni-Kunst-Seite: info@uni-kult.de (Seite wirkt veraltet).
- Ticketlink (Fundlauf): keiner
- Schon gelesen: https://www.unikult.lmu.de/, https://www.unikult.lmu.de/ticketshop/, https://www.unikult.lmu.de/uni-ball/, https://www.unikult.lmu.de/veranstaltungen/, https://www.unikult.lmu.de/agbs-des-ticketshops/
- Fundlauf-Seite des Teams: https://www.unikult.lmu.de/
- Kontakte laut Fundlauf: keine
- E-Mails auf der Vereinsseite: dresscode@uni-kult.de, info@uni-kult.de
- Instagram auf der Vereinsseite: keins
- Preise gefunden: 10 € („ticket für das lmu-semesteropening 10 €“)

## Funde (Fundstelle, Seite)
- abendkasse: „ssen Tickets bei Weitergabe umgeschrieben werden. Zum Ticketshop Eine Abendkasse wird es nicht geben. Dresscode Am Uni-Ball ist eine gehobene Abendgar“ (https://www.unikult.lmu.de/uni-ball/)
- bar: „ket auf ein Normales Ticket umschreiben und den Aufpreis am Ballabend bargeldlos am Eingang bezahlen . Ein Normales Ticket kann nicht in ein Ermäßi“ (https://www.unikult.lmu.de/uni-ball/)

## Ergebnis (vorausgefüllt)
```json
{
  "verein": {
    "name": "UniKult e.V.",
    "ort": "München",
    "land": "BY",
    "liga": "hs-muc",
    "liga_name": "Hochschulen München",
    "sport": "Hochschule"
  },
  "ergebnis": {
    "website": "https://www.unikult.lmu.de/",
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
