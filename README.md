# Rechenstein

Mittelalterliches Aufbauspiel zum Mathelernen für die Realschule in Bayern.
Zielgerät ist das iPad (Safari, Querformat).

Stand: Meilenstein 1 (Menü). Es folgen Karte und Bauen, Aufgaben und Tipps, Wirtschaft, Gegner.

## Aufbau

- `index.html`: Menü
- `js/lehrplan.js`: Lernbereiche laut LehrplanPLUS, `fertig: true` macht ein Thema spielbar
- `js/menue.js`: Menülogik
- `js/speicher.js`: Speichern im Browser (localStorage)
- `css/menue.css`, `grafik/`, `schrift/`: Gestaltung, eigene Grafiken, Schriften (SIL Open Font License)
- `werkzeuge/`: Python-Skripte für die 3D-Grafiken (Blender-Modul `bpy`), für den Betrieb nicht nötig

Kein Build-Schritt, keine Bibliotheken, keine externen Dienste, alle Pfade relativ.

## Lokal starten

```
python3 -m http.server
```

Danach `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht nicht,
weil Browser JavaScript-Module nur über HTTP laden.
