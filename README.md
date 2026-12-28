# Rechenstein

Mittelalterliches Aufbauspiel zum Mathelernen für die Realschule in Bayern.
Zielgerät ist das iPad (Safari, Querformat).

Stand: Meilenstein 5, der Prototyp ist vollständig (Menü, Karte und Bauen, Aufgaben und Tipps, Wirtschaft, Gegner).
Spielbar ist Klasse 7, Potenzen, gegen die Gemütliche Gerda.

## Aufbau

- `index.html`: Menü
- `js/lehrplan.js`: Lernbereiche laut LehrplanPLUS, `fertig: true` macht ein Thema spielbar
- `js/menue.js`: Menülogik
- `spiel.html`, `js/spiel.js`: Karte, Bauen, Abreißen, Leben im Dorf
- `js/aufgabe.js`: Aufgabenfenster mit Tastenfeld, Tippleiter und Prüfung
- `js/aufgaben/potenzen.js`: Aufgabenvorlagen, eine Datei je Lernbereich; `stellen.js` erzeugt und prüft, `satz.js` setzt Zahlen, Potenzen und Brüche
- `aufgaben.html`: Übersicht aller Aufgabentypen mit Lösungen, Tipps und Fehlerhinweisen für Lehrkräfte
- `js/ansicht.js`: Verschieben und Zoomen, `js/figuren.js`: laufende Tiere
- `js/wirtschaft.js`: Kosten, Produktion, Ausbauten; hier wird das Spieltempo eingestellt
- `js/grenze.js`: Regeln für Gerda, Wachen und Schneeballschlacht, hier wird die Stärke des Gegners eingestellt; `js/grenzland.js` stellt sie dar
- `js/gebaeude.js`: Gebäude und Platzarten
- `js/karte.js`, `js/bilder.js`: Maße, erzeugt von `werkzeuge/karte.py` und `werkzeuge/figuren.py`
- `js/speicher.js`: Speichern im Browser (localStorage)
- `css/basis.css` (gemeinsam), `css/menue.css`, `css/spiel.css`, `grafik/`, `schrift/`: Gestaltung, eigene Grafiken, Schriften (SIL Open Font License)
- `werkzeuge/`: Python-Skripte für die 3D-Grafiken (Blender-Modul `bpy`), für den Betrieb nicht nötig

Kein Build-Schritt, keine Bibliotheken, keine externen Dienste, alle Pfade relativ.

## Lokal starten

```
python3 -m http.server
```

Danach `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht,
weil Browser JavaScript-Module nur über HTTP laden.
