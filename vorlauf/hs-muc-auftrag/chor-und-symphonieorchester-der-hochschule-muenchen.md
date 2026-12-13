# Auftrag: Chor und Symphonieorchester der Hochschule München (Hochschulen München)

Regeln: anleitung/recherche.md. Datei schreiben nach ergebnisse/hs-muc/chor-und-symphonieorchester-der-hochschule-muenchen.json.
Höchstens vier WebFetch-Abrufe, keine Websuche nach der Website (außer die Homepage fehlt unten). Nur mit WebFetch gelesene
Seiten in ergebnis.quellen und meta.quellen_belegt (gleiche Liste); meta.schritte = deine Abrufe.
Vorausgefüllte Felder stammen aus dem Vorlauf: behalten, wenn du sie bestätigst, sonst
korrigieren; „TODO" ersetzen. vorverkauf ist der Vorschlag des Vorlaufs, prüfe ihn.

## Startpunkte
- Homepage: https://www.hm.edu/musik
- Hinweis: Ensemble an Hochschule München; Events laut Fundlauf: Konzert; Gemeinsames Semesterabschlusskonzert, z. B. Herkulessaal oder Große Aula der LMU (Flyer 2024, kein Eintrittspreis genannt, aktueller Termin offen). Angebot der Fakultät 13, Verkauf könnte über die Hochschule laufen
- Ticketlink (Fundlauf): keiner
- Schon gelesen: https://gs.hm.edu/studium_generale_aw/kultur_geschichte_und_musik/musik/musik.de.html, https://gs.hm.edu/studium_generale_aw/kultur_geschichte_und_musik/musik/konzerte.de.html
- Fundlauf-Seite des Teams: https://mediapool.hm.edu/media/fk13/fk13_lokal/2023_studium_generale___aw/aw/musik_3/Flyer_Musikensembles_Sommer_2024.pdf
- Kontakte laut Fundlauf: keine
- E-Mails auf der Vereinsseite: matthias.stoffels@hm.edu, bastian.pusch@hm.edu, sek-fk13@hm.edu
- Instagram auf der Vereinsseite: hochschulemuenchen
- Preise gefunden: keine

## Funde (Fundstelle, Seite)
- abendkasse: „t mehr möglich. Restkarten können am Konzertabend ab 17:15 Uhr an der Abendkasse erworben werden. Die Abholung bereits vorbestellter Karten ist ebenfa“ (https://gs.hm.edu/studium_generale_aw/kultur_geschichte_und_musik/musik/konzerte.de.html)
- von_hand: „Aula Ludwig-Maximilians-Universität Konzerteinlass: 18:30 Uhr Online-Vorbestellungen sind leider nicht mehr möglich. Restkarten können am Konzertaben“ (https://gs.hm.edu/studium_generale_aw/kultur_geschichte_und_musik/musik/konzerte.de.html)

## Ergebnis (vorausgefüllt)
```json
{
  "verein": {
    "name": "Chor und Symphonieorchester der Hochschule München",
    "ort": "München",
    "land": "BY",
    "liga": "hs-muc",
    "liga_name": "Hochschulen München",
    "sport": "Hochschule"
  },
  "ergebnis": {
    "website": "https://www.hm.edu/musik",
    "vorverkauf": "keiner",
    "anbieter": null,
    "eintritt_frei": null,
    "ticketpreis_eur": null,
    "halle": null,
    "kapazitaet": null,
    "instagram": "hochschulemuenchen",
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
