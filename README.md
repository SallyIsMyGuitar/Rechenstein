# Rechenstein

Mittelalterliches Aufbauspiel zum Mathelernen für die Realschule in Bayern.
Zielgerät ist das iPad (Safari, Querformat).

Stand: Meilenstein 9. Gewonnen ist die Partie mit der Eroberung von Gerdas Burg.
Spielbar ist Klasse 7, Potenzen, gegen die Gemütliche Gerda.

## Aufbau

- `index.html`: Menü
- `js/lehrplan.js`: Lernbereiche laut LehrplanPLUS, `fertig: true` macht ein Thema spielbar
- `js/menue.js`: Menülogik
- `spiel.html`, `js/spiel.js`: Karte, Bauen, Abreißen, Leben im Dorf
- `js/aufgabe.js`: Aufgabenfenster mit Tastenfeld, Tippleiter und Prüfung
- `js/lernstand.js`: Lernstatistik, Auswahl der Übungsaufgaben und Übungsempfehlung
- `js/aufgaben/potenzen.js`: Aufgabenvorlagen, eine Datei je Lernbereich; `stellen.js` erzeugt und prüft, `satz.js` setzt Zahlen, Potenzen und Brüche
- `aufgaben.html`: Übersicht aller Aufgabentypen mit Lösungen, Tipps und Fehlerhinweisen für Lehrkräfte
- `js/ansicht.js`: Verschieben und Zoomen, `js/figuren.js`: laufende Tiere
- `js/wirtschaft.js`: Kosten, Produktion, Ausbauten; hier wird das Spieltempo eingestellt
- `js/truppen.js`: Regeln für Bewegung, Nahkampf (Widder), Fernkampf (Eichhörnchen) und das Einnehmen von Türmen; hier stehen Kosten und Stärke der Truppen
- `js/gerda.js`: Gerdas Turmplätze, ihr Bauplan und ihr Tempo, hier wird die Stärke des Gegners eingestellt
- `js/gerdadorf.js`: Gerdas Wirtschaft und Bauen, mit denselben Vorräten, Kosten und Erträgen wie im eigenen Dorf
- `js/feld.js`: Darstellung und Steuerung der Truppen
- `js/einfuehrung.js`, `css/einfuehrung.css`: Einführung beim ersten Spielstart, danach über „Einführung“ im Menü und „?“ im Spiel
- `js/jahreszeit.js`: Sommer mit Wasserschlacht, Winter mit Schneeballschlacht; Vorauswahl nach Datum
- `js/gebiet.js`: Einfluss beider Dörfer, der ohne feste Grenze ineinander übergeht
- `js/bauland.js`: wo gebaut werden darf und welchen Ertrag ein Ort bringt; `js/platzieren.js`: Farbanzeige und Vorschau; `js/wege.js`: Wege um Wasser, Berge und Häuser
- `js/gebaeude.js`: Gebäude und ihre besten Standorte
- `js/karte.js`, `js/gelaende.js`, `js/bilder.js`: Maße und Gelände, erzeugt von `werkzeuge/karte.py` und `werkzeuge/figuren.py`
- `js/speicher.js`: Speichern im Browser (localStorage)
- `css/basis.css` (gemeinsam), `css/menue.css`, `css/spiel.css`, `grafik/` (Karte, Gebäude und Truppen je Jahreszeit in `sommer/` und `winter/`), `schrift/`: Gestaltung, eigene Grafiken, Schriften (SIL Open Font License)
- `werkzeuge/`: Python-Skripte für die 3D-Grafiken (Blender-Modul `bpy`), für den Betrieb nicht nötig

## Regeln zum Lernen

- Beide Seiten beginnen nur mit ihrer Burg und denselben Vorräten. Gerda handelt nach den Zügen der Spielerin oder des Spielers, nicht nach der Uhr. Langes Rechnen bringt ihr keinen Vorsprung.
- Nach drei Lösungen mit höchstens Tipp 1 ist ein Aufgabentyp frei (Meisterbrief, `MEISTER`). Bei Truppen sind danach je Einheitentyp drei Ausbildungen frei, dann kommt eine Wiederholungsaufgabe (`FREIE_EINHEITEN` in `js/wirtschaft.js`).
- Aufgaben für Rohstoffe bringen je nach Wahl 8 Holz, 6 Stein oder 4 Brot. Danach ist 35 Sekunden Pause (`BONUS`, `BONUSPAUSE` in `js/wirtschaft.js`). Selten bearbeitete und fehlerhaft gelöste Aufgabentypen kommen bevorzugt dran.
- Bei Wiederholungen und Aufgaben für Rohstoffe gibt es nach einer falschen Auswahl neue Zahlen, damit Durchprobieren nichts bringt.
- Der Lernstand zählt je Aufgabentyp gelöste Aufgaben, richtige Antworten beim ersten Versuch, Korrekturen und Tippstufen. Er steht nur im Spielstand im Browser, enthält nichts zur Person und wird mit der Partie gelöscht.
- Gemischte Trupps sind am stärksten: Widder dämpfen Würfe mit dem Topfhelm, Eichhörnchen treffen schlecht, wenn ein gegnerischer Widder vor ihnen steht, und ein gemischter Trupp trifft bis zu 40 % öfter (`helm`, `bedraengt`, `GEMISCHT` in `js/truppen.js`). Für Gerda gilt dasselbe.
- Jeder eroberte Turm nimmt der Burg eine Wache und bringt beim ersten Mal Beute (`BEUTE`, `BURGWACHE` in `js/gerda.js`). Die Burg lässt sich auch direkt angreifen. Eine Mindestzahl an Aufgaben gibt es nicht.
- Mit der Eroberung von Gerdas Burg endet die Partie. Der Spielstand wird dabei gelöscht.
- Richtwerte: 20 bis 25 Minuten und 20 bis 30 Aufgaben bei etwa 45 Sekunden je Aufgabe. Automatische Partien mit gemischten Trupps lagen bei 22 bis 30 Minuten und 20 bis 26 Aufgaben, bei 30 Sekunden je Aufgabe bei 18 bis 22 Minuten.

Kein Build-Schritt, keine Bibliotheken, keine externen Dienste, alle Pfade relativ.

## Veröffentlichen

Vor jedem Merge nach main `python werkzeuge/version.py` aufrufen. Das Skript setzt die Versionsnummer,
die unten im Hauptmenü steht: JJJJ.MM.TT, bei weiteren Deploys am selben Tag JJJJ.MM.TT-a, -b, -c.

## Lokal starten

```
python3 -m http.server
```

Danach `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht,
weil Browser JavaScript-Module nur über HTTP laden.
