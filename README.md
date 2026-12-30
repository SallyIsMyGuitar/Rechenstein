# Rechenstein

Ein Aufbauspiel zum Mathelernen für die Klassen 7 bis 10 der Realschule in Bayern, gemacht für das iPad (Safari, Querformat).
Wer bauen oder Truppen ausbilden will, löst eine Aufgabe. Gewonnen ist die Partie, wenn die Burg des gewählten Nachbardorfs erobert ist.

![Das eigene Dorf im Sommer](doku/spiel.webp)
![Aufgabe zur Trigonometrie in einer Pyramide aus Klasse 10](doku/aufgabe.webp)

## Stand

- Spielbar sind alle Lernbereiche der Klassen 7 bis 10 für die Wahlpflichtfächergruppen I und II/III, zusammen 52, jeweils in drei Schwierigkeitsstufen. Grundlage ist der LehrplanPLUS für die Realschule in Bayern. Aufgabenformate, Fachsprache und Reihenfolge orientieren sich an den eingeführten Schulbüchern, alle Zahlen und Texte sind eigene.
- Je Lernbereich gibt es neun Aufgabentypen: je einen für die sechs Gebäude, zwei für die Truppen und gemischte Aufgaben für Ausbauten.
- Zeichnen mit Zirkel und Geodreieck und frei formulierte Begründungen kann das Spiel nicht prüfen. Dafür gibt es Aufgaben zum Antippen, zum Auswählen von Konstruktionsschritten und Schrägbildern und zum Ergänzen von Beweisen. Das Konstruieren selbst gehört ins Heft.
- Ab Klasse 9 brauchen viele Aufgaben einen Taschenrechner, zum Beispiel für π, Wurzeln, Winkelfunktionen und Logarithmen. Ergebnisse werden meist auf eine Stelle nach dem Komma gerundet, kleine Abweichungen durch Zwischenrunden zählen als richtig. Wo es ohne Taschenrechner gehen soll, steht das in der Aufgabe. Brüche dürfen in Klasse 10 auch ungekürzt eingegeben werden.
- Zur Wahl stehen drei Nachbardörfer mit eigener Farbe und Spielweise, auf derselben Karte und mit denselben Kosten und Kampfregeln:
  - **Gemütliche Gerda** (Grün) lässt es ruhig angehen, gut für die erste Partie.
  - **Fleißiger Ferdl** (Blau) baut schneller und mehr, baut Gebäude aus und bewacht Türme und Burg stärker. Überfälle sind selten.
  - **Freche Franzi** (Orange) überfällt früh und oft, meist mit Eichhörnchen. Ihre Burg ist schwächer bewacht.
- Sommer und Winter haben eigene Karten und Grafiken, aber dieselben Regeln. Der Winter ist im Menü derzeit ausgegraut, weil Felder, Mühle und Brot nicht zum Schnee passen (`gesperrt` in `js/jahreszeit.js`).

Lehrkräfte finden unter `aufgaben.html` alle Aufgabentypen mit Lösungen, Tipps und Hinweisen zu typischen Fehlern, wählbar nach Klasse, Wahlpflichtfächergruppe und Lernbereich.

## Lernbereiche

### Klasse 7

| Lernbereich | WPFG I | WPFG II/III |
| --- | --- | --- |
| Potenzen | 7.1 | 7.1 |
| Parallelverschiebung | 7.2 | 7.2 |
| Dreiecke | 7.3 | nicht in Klasse 7 |
| Raumgeometrie | 7.4 | nicht in Klasse 7 |
| Geometrische Ortslinien und Ortsbereiche | 7.5 | 7.3 |
| Terme, Gleichungen und Ungleichungen | 7.6 | 7.4 |
| Proportionalitäten | 7.7 | 7.5 |
| Auswertung von Daten | 7.8 | 7.6 |

Unterschiede zwischen den Gruppen im selben Lernbereich, sonst sind die Aufgabentypen gleich:
- Parallelverschiebung: Vektoraddition, Fünfecke und Winkelsummen im Vieleck gibt es nur in WPFG I.
- Ortslinien: Tangenten von einem Punkt außerhalb, Schwerpunkt und Verknüpfungen mit ∧ und ∨ gibt es nur in WPFG I. In WPFG II/III kommen dafür Winkel an Sehne und Tangente und Bedingungen mit „und zugleich“.

### Klasse 8

| Lernbereich | WPFG I | WPFG II/III |
| --- | --- | --- |
| Vierecke, in II/III: Dreiecke und Vierecke | 8.1 | 8.1 |
| Drehung | 8.2 | nicht in Klasse 8 |
| Raumgeometrie | 8.3 | 8.2 |
| Terme, Gleichungen und Ungleichungen, in II/III: Terme und Gleichungen | 8.4 | 8.3 |
| Bruchterme und Bruchgleichungen | 8.5 | 8.4 |
| Funktionen | 8.6 | 8.5 |
| Daten und Zufall | 8.7 | 8.6 |

Unterschiede zwischen den Gruppen. Bruchterme und Daten und Zufall sind gleich:
- Vierecke: WPFG II/III übt zusätzlich Dreiecksungleichung, Kongruenzsätze und Dreieckskonstruktionen. Das ist in WPFG I Stoff der Klasse 7.
- Raumgeometrie: ganz verschieden. WPFG I hat Symmetrie von Körpern, Rotationskörper, Axialschnitte und das räumliche Koordinatensystem, WPFG II/III Schrägbilder, wahre Größe, Stützdreiecke und Neigungswinkel.
- Terme: Ungleichungen gibt es nur in WPFG I, in WPFG II/III stehen dafür Zahlenrätsel. Extremwerte haben beide.
- Funktionen: WPFG I rechnet mit y = mx + t, parallelen und orthogonalen Geraden und Flächeninhalten in Abhängigkeit von x, WPFG II/III mit Ursprungsgeraden y = mx.

### Klasse 9

| Lernbereich | WPFG I | WPFG II/III |
| --- | --- | --- |
| Reelle Zahlen | 9.1 | 9.1 |
| Zentrische Streckung | 9.2 | 9.2 |
| Rechtwinklige Dreiecke | 9.3 | 9.3 |
| Kreis | 9.4 | 9.4 |
| Raumgeometrie | 9.5 | nicht in Klasse 9 |
| Lineare Funktionen | nicht in Klasse 9 | 9.5 |
| Systeme linearer Gleichungen | 9.6 | 9.6 |
| Quadratische Funktionen und quadratische Gleichungen | 9.7 | nicht in Klasse 9 |
| Daten und Zufall | 9.8 | 9.7 |

Unterschiede zwischen den Gruppen. Kreis, Gleichungssysteme und Daten und Zufall sind gleich:
- Reelle Zahlen: Nenner rational machen gibt es nur in WPFG I.
- Zentrische Streckung: WPFG I rechnet mit Vektoren, Schwerpunkt, Teilpunkten und Bildgeraden, WPFG II/III übt dafür Verhältnisgleichungen, Parallelen und das Abbilden von Figuren.
- Rechtwinklige Dreiecke: Der Betrag eines Vektors kommt nur in WPFG I vor. Sinus, Kosinus und Tangens gehören in beiden Gruppen dazu.
- Lineare Funktionen: WPFG II/III holt hier y = mx + t mit parallelen und orthogonalen Geraden nach. In WPFG I ist das Stoff der Klasse 8.

### Klasse 10

| Lernbereich | WPFG I | WPFG II/III |
| --- | --- | --- |
| Trigonometrie | 10.1 | 10.1 |
| Abbildungen | 10.2 | nicht in Klasse 10 |
| Raumgeometrie | nicht in Klasse 10 | 10.2 |
| Potenzen und Potenzfunktionen | 10.3 | nicht in Klasse 10 |
| Exponentialfunktionen, Logarithmen, in I auch Logarithmusfunktionen | 10.4 | 10.3 |
| Quadratische Funktionen und quadratische Gleichungen | nicht in Klasse 10 | 10.4 |
| Daten und Zufall | 10.5 | 10.5 |

Unterschiede zwischen den Gruppen. Daten und Zufall ist gleich:
- Trigonometrie: Einheitskreis, Sinussatz, Kosinussatz und Flächeninhalte üben beide. Nur WPFG I hat Additionstheoreme, trigonometrische Gleichungen, Skalarprodukt, Trägergraphen und Extremwerte mit variablem Winkelmaß. WPFG II/III hat dafür die Sinusfunktion und Sachaufgaben mit Pyramiden.
- Exponentialfunktionen und Logarithmen: Logarithmensätze, Asymptoten und Umkehrfunktionen gibt es nur in WPFG I. WPFG II/III berechnet Zeiten und stellt Gleichungen zu Sachsituationen auf.
- Raumgeometrie und quadratische Funktionen: WPFG II/III holt hier nach, was in WPFG I Stoff der Klasse 9 ist.

Nicht enthalten sind mehrteilige Aufgaben im Stil der Abschlussprüfung, bei denen ein Ergebnis in die nächste Teilaufgabe eingeht.

## Lokal starten

```
python3 -m http.server
```

Im Projektordner aufrufen, danach `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht,
weil Browser JavaScript-Module nur über HTTP laden.

Das Spiel ist eine statische Seite: kein Build-Schritt, keine Bibliotheken, keine externen Dienste, alle Pfade relativ.

## Regeln zum Lernen

- **Kein Zeitdruck beim Rechnen:** Während einer Aufgabe steht das Spiel still. Das Nachbardorf handelt nach den Zügen der Spielerin oder des Spielers, nicht nach der Uhr. Beide Seiten beginnen nur mit ihrer Burg und denselben Vorräten.
- **Tipps in drei Stufen:** Denkanstoß, Regel, vorgerechnetes Beispiel. Nach dem dritten Tipp folgt dieselbe Art Aufgabe mit neuen Zahlen.
- **Meisterbrief:** Nach drei Lösungen mit höchstens Tipp 1 ist ein Aufgabentyp frei. Beim Auswählen zählt nur der erste Versuch. Gebäude lassen sich danach in dieser Partie ohne Aufgabe bauen. Bei Truppen sind je Einheitentyp drei Ausbildungen frei, dann kommt eine Wiederholungsaufgabe.
- **Aufgaben für Rohstoffe** bringen nach Wahl 8 Holz, 6 Stein oder 4 Brot. Danach sind 35 Sekunden Pause. Selten bearbeitete und fehlerhaft gelöste Aufgabentypen kommen bevorzugt dran.
- **Kein Durchprobieren:** Bei Wiederholungen und Aufgaben für Rohstoffe gibt es nach einer falschen Auswahl neue Zahlen.
- **Lernstand:** Er zählt je Aufgabentyp gelöste Aufgaben, richtige Antworten beim ersten Versuch, Korrekturen und Tippstufen. Er steht nur im Spielstand im Browser, enthält nichts zur Person und wird mit der Partie gelöscht.
- **Truppen:** Gemischte Trupps sind am stärksten. Widder dämpfen Würfe mit dem Topfhelm, Eichhörnchen treffen schlecht, wenn ein gegnerischer Widder vor ihnen steht, und ein gemischter Trupp trifft bis zu 40 % öfter. Für das Nachbardorf gilt dasselbe.
- **Sieg:** Jeder eroberte Turm nimmt der Burg eine Wache und bringt beim ersten Mal Beute. Die Burg lässt sich auch direkt angreifen, eine Mindestzahl an Aufgaben gibt es nicht. Mit dem Sieg endet die Partie, der Spielstand wird gelöscht.
- **Richtwerte:** 20 bis 25 Minuten und 20 bis 30 Aufgaben bei etwa 45 Sekunden je Aufgabe. Frühere automatische Partien mit gemischten Trupps dauerten 22 bis 30 Minuten mit 20 bis 26 Aufgaben, bei 30 Sekunden je Aufgabe 18 bis 22 Minuten.

### Wo die Werte stehen

| Was | Datei | Namen |
| --- | --- | --- |
| Startvorrat, Baukosten, Ausbaukosten | `js/wirtschaft.js` | `START`, `KOSTEN`, `AUSBAUKOSTEN` |
| Spieltempo: Sekunden je Rohstoff | `js/wirtschaft.js` | `DAUER`, `BURG`, `VERSORGT` |
| Meisterbrief, freie Ausbildungen, Lohn und Pause | `js/wirtschaft.js` | `MEISTER`, `FREIE_EINHEITEN`, `BONUS`, `BONUSPAUSE` |
| Kosten und Stärke der Truppen | `js/truppen.js` | `ARTEN`, `GEMISCHT` |
| Tempo, Bauplan, Überfälle und Burgwache je Nachbardorf | `js/nachbarn.js` | `NACHBARN` |
| Beute, Regeln für alle Nachbardörfer | `js/gerda.js` | `BEUTE`, `ANFANG`, `MUEDE_AB` |
| Beste Standorte und Ertrag | `js/bauland.js` | `STANDORT` |

## Aufbau des Projekts

**Seiten:** `index.html` (Menü), `spiel.html` (Partie), `aufgaben.html` (Übersicht für Lehrkräfte)

**Lernen**
- `js/lehrplan.js`: Lernbereiche laut LehrplanPLUS, `fertig: true` macht ein Thema spielbar
- `js/aufgaben/themen.js`: ordnet jeder Klasse und jedem Lernbereich Aufgabentypen und Stufentexte zu; neue Themen hier eintragen
- Aufgabenvorlagen je Lernbereich in `js/aufgaben/`. Der Aufbau einer Vorlage steht am Anfang von `potenzen.js`:
  - Klasse 7: `potenzen.js`, `parallelverschiebung.js`, `dreiecke.js`, `raumgeometrie.js`, `ortslinien.js`, `terme.js`, `proportionalitaeten.js`, `daten.js`
  - Klasse 8: `vierecke.js`, `drehung.js`, `koerper8.js` (Raumgeometrie), `terme8.js`, `bruchterme.js`, `funktionen.js`, `zufall.js`. WPFG II/III nutzt für Dreiecke und Schrägbilder auch Typen aus `dreiecke.js` und `raumgeometrie.js`
  - Klasse 9: `wurzeln.js` (Reelle Zahlen), `streckung.js`, `rechtwinklig.js`, `kreis.js`, `koerper9.js` (Raumgeometrie), `lineare9.js`, `gleichungssysteme.js`, `quadratisch.js`, `zufall9.js`. `lineare9.js` und `zufall9.js` nutzen auch Bausteine aus `funktionen.js` und `zufall.js`
- Gerundete Ergebnisse: `gerundet` in `vorlagen.js` setzt Lösung und `toleranz`, `nahe` prüft typische Fehler mit demselben Spielraum
  - Klasse 10: `trigonometrie.js`, `abbildungen.js`, `raum10.js` (Raumgeometrie), `potenzen10.js`, `exponential.js`, `quadratisch10.js`, `zufall10.js`. Gemeinsame Bausteine wie Winkelfunktionen in Grad, gerundete Ergebnisse, Brüche und Funktionsgraphen stehen in `zehn.js`
- Hinweise zu Fehlern dürfen nie auch auf die richtige Lösung zutreffen, sonst verwirft `stellen.js` jede Aufgabe
- `js/aufgaben/vorlagen.js`: gemeinsame Bausteine wie Auswahlaufgaben, Wertetabellen und das Zusammensetzen der neun Aufgabentypen
- `js/aufgaben/stellen.js` erzeugt und prüft Aufgaben, `satz.js` setzt Zahlen, Potenzen, Wurzeln, Brüche, Vektoren und Streckenlängen. In Vorlagen genügt `[AB] = 6 cm`, `mitLaengen` macht daraus die Schreibweise mit Längenstrich
- `js/aufgaben/zeichnung.js` zeichnet Koordinatensysteme und Winkel als SVG, `skizze.js` Zahlengeraden, Diagramme, Kreise und Kreisbögen, Dreiecke und Körper
- `js/aufgabe.js`: Aufgabenfenster mit Tastenfeld, Tipps und Prüfung
- `js/lernstand.js`: Lernstatistik, Auswahl der Übungsaufgaben, Empfehlung
- `js/uebersicht.js`: Seite für Lehrkräfte

**Spielregeln**
- `js/wirtschaft.js`, `js/truppen.js`, `js/gerda.js`: siehe Tabelle oben
- `js/nachbarn.js`: Gerda, Ferdl und Franzi mit Texten und Spielweise. Im übrigen Code steht „gerda“ für das gewählte Nachbardorf
- `js/gerdadorf.js`: seine Wirtschaft und Bauen, mit denselben Kosten und Erträgen wie im eigenen Dorf
- `js/gebiet.js`: Einfluss beider Dörfer; `js/bauland.js`: wo gebaut werden darf; `js/wege.js`: Wege um Wasser, Berge und Häuser
- `js/gebaeude.js`: Gebäude mit Texten und Rauchstellen; `js/jahreszeit.js`: Sommer und Winter

**Darstellung und Bedienung**
- `js/menue.js`: Menü; `js/spiel.js`: Karte, Bauen, Fenster, Dorfleben; `js/feld.js`: Truppen und Türme
- `js/ansicht.js`: Verschieben und Zoomen; `js/platzieren.js`: Farbflächen und Vorschau beim Bauen
- `js/figuren.js`: laufende Tiere; `js/wetter.js`: Flocken und Wolkenschatten; `js/funken.js`: Sterne bei Erfolgen
- `js/einfuehrung.js`: Einführung beim ersten Spielstart, danach über „Einführung“ im Menü und „?“ im Spiel
- `js/start.js`, `js/bildquelle.js`: Ladebildschirm; `js/speicher.js`: Speichern im Browser (localStorage)
- `css/basis.css` gilt überall, dazu je Seite `menue.css`, `spiel.css`, `uebersicht.css` und für die Einführung `einfuehrung.css`

**Erzeugte Dateien, nicht von Hand ändern:** `js/karte.js`, `js/gelaende.js`, `js/bilder.js`, `js/dateien.js` und alles in `grafik/`

**Nicht für das Spiel nötig:** `werkzeuge/` (Skripte für Grafik und Version), `doku/` (Bilder dieser Seite)

## Gestaltungsstil

Klassisches Aufbauspiel mit eigener 3D-Grafik, leicht comicartig: satte Farben, kräftige Formen, feine dunkle Kontur. Mittelalter, Holz und Pergament, aber nicht düster.

| Farbe | Wert | Verwendung |
| --- | --- | --- |
| Eiche | `#3f2510` | Hintergrund, Rahmen |
| Pergament | `#f1dfb4` | Aufgaben und Texte |
| Tinte | `#21170d` | Schrift auf Pergament und Stein |
| Gold | `#f5c04a` | Überschriften, Auswahl, Meisterbrief |
| Siegelrot | `#bf3222` | Fehler, erste Siegel am Meisterbrief |
| Hell | `#fff1d0` | Schrift auf Holz |

- **Dörfer:** Das eigene Dorf trägt Rot, Gerdas Dorf Grün, Ferdls Blau, Franzis Orange.
- **Burgen:** Die eigene ist klassisch aus grauem Stein mit Zinnen. Gerda wohnt in runden Feldsteintürmen mit Moosdächern und Efeu, Ferdl in einer strengen Klinkerburg mit blauen Spitzdächern und Baugerüst, Franzi in einer Räuberburg mit Palisaden und gestreiften Zeltdächern. Nach dem Sieg wehen dort rote Fahnen.
- **Schriften:** Grenze Gotisch (600) für Überschriften und Knöpfe, Alegreya Sans (500, 700, 800) für Texte und Mathematik.
- **Formen:** wenige dicke Schindeln, hohe Wände, leuchtende Fenster. Tiere sind im Verhältnis zu den Häusern groß und haben deutliche Augen.
- **Kontur:** feine Linie in Dunkelbraun um alles, was sich vom Hintergrund abhebt (`konturieren` in `werkzeuge/bau.py`).
- **Jahreszeiten:** Sommer mit warmem Licht und sattem Grün, Winter mit hellem Schnee, blauen Schatten und Dachfarben, die unter dem Schnee hervorschauen.
- **Bewegung:** meist nur über `transform` und `opacity`. Ausnahme ist die Mühle, sie wechselt zwischen acht Bildern. Bei „Bewegung reduzieren“ entfallen Zierbewegungen.

Farben der Oberfläche stehen als Variablen in `css/basis.css`, die der Grafiken in `werkzeuge/bau.py`, `karte.py` und `bedienung.py`.

## Grafiken neu erzeugen

Blender läuft als Python-Modul, eine eigene Installation ist nicht nötig. Erprobt mit Python 3.13.

```
pip install bpy numpy scipy pillow fonttools brotli
cd werkzeuge
mkdir -p ../../bilder
python karte.py ../../bilder/karte-sommer.png 4650 14          # Karte, für den Winter karte-winter.png und am Ende "winter"
python tal.py ../../bilder/tal-sommer.png 2048 20              # Hintergrund des Menüs, ebenso mit "winter"
python figuren.py gebaeude ../../bilder 32                     # ebenso mit "winter", schreibt js/bilder.js
python figuren.py burgen ../../bilder 32                       # alle vier Burgen, ebenso mit "winter", ergänzt js/bilder.js
python figuren.py truppen ../../bilder 32                      # eigene Truppen, ebenso mit "winter"
python figuren.py gegner ../../bilder 32                       # Truppen und Türme der Nachbardörfer, ebenso mit "winter", nach gebaeude
                                                               # einzelne Dörfer: Namen anhängen, zum Beispiel "ferdl"
python figuren.py tiere ../../bilder 32
python figuren.py portraets ../../bilder 48                    # große Tiere für Aufgaben, Einführung und Ladebildschirm
python figuren.py beiwerk ../../bilder 48                      # Symbole und Banner
python bedienung.py tafel ../../bilder schrift.ttf             # ebenso knoepfe, wappen, titel
python uebernehmen.py ../../bilder                             # verkleinert alles, legt es in grafik/ ab, schreibt js/dateien.js
```

- Die Zahl am Ende ist die Zahl der Proben: wenige für einen schnellen Versuch, mehr für ein sauberes Bild. Bei `karte.py` und `tal.py` steht davor die Breite in Bildpunkten.
- `uebernehmen.py` braucht mindestens `klasse-7.png` im Ordner und übernimmt sonst, was dort liegt.
- `bedienung.py` braucht Grenze Gotisch als TTF. Aus der Datei im Repo entsteht sie mit
  `python -c "from fontTools.ttLib import TTFont; f = TTFont('../schrift/grenze-gotisch-latin-600-normal.woff2'); f.flavor = None; f.save('schrift.ttf')"`.
- `bau.py` enthält Bauteile, Häuser, Bäume und Tiere, dazu Licht, Kontur und das Aufhellen des Schnees.
- `burgen.py` enthält je Burg eine Funktion. Grundfläche, Bauverbot und Bewuchs rundum legt `im_burghof` in `karte.py` fest.
- `python karte.py` ohne weitere Angaben schreibt nur `js/karte.js` und `js/gelaende.js`, also Orte, Wege und Bauland. Wer dort etwas ändert, ändert das Spiel und muss Positionen und Tippflächen prüfen.

## Ladebildschirm

- `js/start.js` holt vor jeder Partie alle Grafiken der gewählten Jahreszeit, die gemeinsamen Grafiken und die Schriften. Welche das sind und wie groß, steht in `js/dateien.js`.
- Der Balken zählt die wirklich angekommenen Bytes der Grafiken. Schriften zählen, sobald sie geladen sind.
- Aus dem Cache geht es sofort weiter, eine künstliche Wartezeit gibt es nicht.
- Bricht eine Verbindung ab, wird die Grafik einmal neu angefragt. Fehlt eine Datei ganz, startet das Spiel ohne sie. Kommt 10 Sekunden lang nichts mehr an (`STILLSTAND`), startet es ebenfalls.
- Startet das Spiel wegen unpassender Dateien nicht, holt es sie einmal frisch vom Server und lädt neu. Erst wenn auch das scheitert, erscheint die Fehlermeldung.
- Wer Grafiken oder Schriften austauscht, ruft danach `uebernehmen.py` auf, sonst stimmen die Größen nicht.

Datenmenge ohne Komprimierung durch den Server: Menü rund 0,8 MB im Sommer und 1,0 MB im Winter, Start einer Partie rund 2,6 und 2,9 MB.

## Veröffentlichen

GitHub Pages zeigt den Stand von `main`: https://sallyismyguitar.github.io/Rechenstein/

1. Vor dem Merge nach `main` die Versionsnummer setzen: `python werkzeuge/version.py`. Sie steht unten im Hauptmenü.
   Form: JJJJ.MM.TT, bei weiteren Veröffentlichungen am selben Tag JJJJ.MM.TT-a, -b, -c.
   Das Skript hängt die Nummer auch als `?v=…` an alle Skripte und Stile, die Grafiken übernehmen sie von dort. So mischt der Browser nach einem Deploy keine alten und neuen Dateien. Neue Dateien in `js/` kommen dabei von selbst dazu.
2. Änderung committen und mergen.
3. Prüfen, ob die neue Nummer auf der Seite erscheint.

## Lizenzen der Schriften

Alle Schriften stehen unter der SIL Open Font License 1.1 und liegen im Repo, nichts wird von fremden Servern geladen.

- Alegreya Sans: `schrift/LIZENZ-Alegreya-Sans.txt`
- Grenze Gotisch, auch im Schriftzug: `schrift/LIZENZ-Grenze-Gotisch.txt`
