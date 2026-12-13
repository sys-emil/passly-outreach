# Fundlauf: Veranstalter an einer Hochschule finden

Vor der normalen Recherche (Stufe 0) gibt es bei Hochschulen keine fertige Liste wie die
Mannschaftsliste eines Verbands. Der Fundlauf baut sie: je Hochschule eine Liste der
**Veranstalter**, die dort Events machen. Die eigentliche Ticketrecherche je Veranstalter
läuft danach wie bei Vereinen (Vorlauf, `recherche.md`, Prüfen, Bewerten).

## Wen wir suchen

Passly verkauft an den, der das Event veranstaltet und das Geld oder die Anmeldungen
einsammelt. An Hochschulen sind das fast nie die Hochschule selbst (Verwaltung, Pressestelle:
Vergaberecht, lange Wege), sondern:

| `art` | Typische Events |
|---|---|
| Studierendenvertretung | Semesterpartys, Sommerfest, Erstiwoche, Kulturprogramm |
| Fachschaft | Fachschaftspartys, Erstifahrt, Absolventenfeier, Grillfest |
| Hochschulgruppe | Kultur, Tanz, Debatte, Konferenzen, Workshops, Networking, Bälle |
| Ensemble | Semesterkonzerte, Theateraufführungen (Chor, Orchester, Bigband, Uni-Theater) |
| Studierendenwerk | Kulturprogramm, Partys im Wohnheim, Kurse |
| Career/Gründung | Firmenkontaktmessen, Pitch-Abende, Gründer-Stammtisch, Workshops |
| Alumni | Jahrestreffen, Galas, Networking |
| Hochschulsport | Turniere, Sportlerball, Kurse mit Anmeldung |

Alle Eventarten zählen: Kultur, Feiern, Workshops, Networking, Konferenzen, Bälle, Sport.
Bezahlte Events wiegen mehr (dort verdient Passly), Gratis-Events mit Anmeldung sind
trotzdem Kandidaten (gebührenfrei für sie, Einstieg zu den bezahlten Events).

**Nicht aufnehmen:** Lehrstühle und Institute (Vorlesungen, Kolloquien), politische
Hochschulgruppen ohne eigene Events, Gruppen ohne eigene Website oder Instagram, Gruppen
ohne Lebenszeichen im laufenden oder letzten Semester, die Verwaltung selbst, Dubletten
(dieselbe Gruppe unter zwei Namen; eine Fachschaft, die nur über den AStA verkauft).

## Wo suchen (in dieser Reihenfolge)

1. Verzeichnis der Hochschulgruppen oder studentischen Initiativen (Studierendenvertretung
   oder Hochschule, oft „Hochschulgruppen“, „Initiativen“, „Engagement“, „Student Clubs“).
2. Seite der Studierendenvertretung: Referate (Kultur, Veranstaltungen), Liste der Fachschaften.
3. Veranstaltungskalender der Hochschule und der Studierendenvertretung: wer taucht als
   Veranstalter auf?
4. Studierendenwerk (Kultur, Wohnheime), Career Service, Gründerzentrum, Alumni.

Höchstens etwa zwölf Abrufe je Hochschule. Ein Verzeichnis mit 200 Gruppen nicht einzeln
abklappern: nur Gruppen aufnehmen, deren Beschreibung Events nennt (Party, Konzert, Ball,
Konferenz, Workshop, Messe, Vortragsabend mit Anmeldung, Aufführung, Turnier). Lieber 25
klare Veranstalter als 150 vage.

## Ausgabe

Einträge an `katalog/hochschulen-<region>.json` anhängen (Format wie
`katalog/laienbuehnen-region-muenchen.json`, vom Vorlauf-Adapter `typ: datei` gelesen):

```json
{
  "name": "Fachschaft Maschinenbau TUM",
  "web": "https://…",
  "ort": "Garching",
  "land": "BY",
  "hochschule": "Technische Universität München",
  "art": "Fachschaft",
  "eventarten": ["Party", "Erstifahrt", "Absolventenfeier"],
  "hinweis": "Maschinenbauparty im Wintersemester laut Startseite",
  "quelle": "https://… (die Seite, auf der die Gruppe gefunden wurde)"
}
```

- `name` eindeutig über alle Hochschulen: den Kurznamen der Hochschule anhängen, wenn der
  Name allein mehrdeutig ist („Fachschaft Physik“ gibt es überall).
- `web` die eigene Seite der Gruppe; nur Instagram vorhanden: `null` und den Handle in
  `hinweis`. `quelle` ist immer eine mit WebFetch gelesene Seite.
- `eventarten` nur, was eine gelesene Seite belegt; Wörter aus der Tabelle oben.

Danach in `katalog/hochschulen.json` bei der Hochschule `status` auf `"gefunden"`, `stand`
auf das Datum und `veranstalter` auf die Anzahl setzen, und im Abschluss nennen: wie viele
Veranstalter, wie viele davon mit bezahlten Events, welche Verzeichnisse es gab.
