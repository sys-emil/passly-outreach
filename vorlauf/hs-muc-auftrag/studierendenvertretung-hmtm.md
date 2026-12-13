# Auftrag: Studierendenvertretung HMTM (Hochschulen München)

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/hs-muc/studierendenvertretung-hmtm.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: https://hmtm.de/mitbestimmen/
- Hinweis: Studierendenvertretung an Hochschule für Musik und Theater München; Events laut Fundlauf: Konzert, Party, Sommerfest; Bezahlt. 58. Faschingskonzerte vom 06. bis 09.02.2027 (laut Seite seit über 40 Jahren von der Studierendenvertretung), 22 bis 44 €, ermäßigt 15 bis 35 €, VIP-Zuschlag 40 €, Vorverkauf über München Ticket ab 13.01.2027. Dazu Semestereröffnungsparty, Faschingsparty, Sommerfest (ohne Preisangabe). Die Konzerte stehen auf hmtm.de, ob die Vertretung oder die Hochschule die Einnahmen hat, ist offen. studierendenvertretung@hmtm.de
- Ticketlink (Fundlauf): keiner
- Schon gelesen: https://hmtm.de/mitbestimmen/, https://hmtm.de/wichtige-termine/, https://hmtm.de/ensembles-und-choere/ensemble-oktopus/termin-archiv/, https://hmtm.de/veranstaltungen/
- Fundlauf-Seite des Teams: https://hmtm.de/mitbestimmen/
- Kontakte laut Fundlauf: keine
- E-Mails auf der Vereinsseite: studierendenvertretung@hmtm.de, studiendekanat@hmtm.de, stipendien@hmtm.de
- Instagram auf der Vereinsseite: hmtm_offiziell
- Preise gefunden: keine

## Funde (Fundstelle, Seite)
- abendkasse: „tung Öffnungszeiten Jobs Presse Kontakt Intern Suche: Achtung: An den Abendkassen sind ab sofort nur noch bargeldlose Zahlungen möglich. mehr Home > V“ (https://hmtm.de/veranstaltungen/)
- bar: „akt Intern Suche: Achtung: An den Abendkassen sind ab sofort nur noch bargeldlose Zahlungen möglich. mehr Home > Veranstaltungen Datum Veranstaltun“ (https://hmtm.de/veranstaltungen/)

## Ergebnis (vorausgefüllt)
```json
{
  "verein": {
    "name": "Studierendenvertretung HMTM",
    "ort": "München",
    "land": "BY",
    "liga": "hs-muc",
    "liga_name": "Hochschulen München",
    "sport": "Hochschule"
  },
  "ergebnis": {
    "website": "https://hmtm.de/mitbestimmen/",
    "vorverkauf": "keiner",
    "anbieter": null,
    "eintritt_frei": null,
    "ticketpreis_eur": null,
    "halle": null,
    "kapazitaet": null,
    "instagram": "hmtm_offiziell",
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
