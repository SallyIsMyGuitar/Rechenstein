"""Setzt vor jedem Deploy die Versionsnummer, die unten im Hauptmenü steht. Aufruf: python werkzeuge/version.py
Der erste Deploy eines Tages heißt JJJJ.MM.TT, die weiteren JJJJ.MM.TT-a, JJJJ.MM.TT-b und so weiter.
Dieselbe Nummer hängt als ?v=… an allen Skripten und Stilen. So lädt der Browser nach einem Deploy keine Mischung aus alten und neuen Dateien.
Gezählt wird ab der Version auf origin/main, mehrfaches Aufrufen vor einem Deploy schadet also nicht."""
import json
import re
import subprocess
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

WURZEL = Path(__file__).parent.parent
SEITEN = ("index.html", "spiel.html", "aufgaben.html")
MUSTER = re.compile(r'(<p class="version">Version )(\d{4}\.\d\d\.\d\d)(?:-([a-z]))?(</p>)')


def naechste(online, heute):
    """online: (Datum, Buchstabe oder None) der veröffentlichten Version oder None"""
    if not online or online[0] != heute:
        return heute
    if online[1] == "z":
        raise SystemExit("Mehr als 27 Deploys an einem Tag sieht die Zählung nicht vor.")
    return f"{heute}-{chr(ord(online[1]) + 1) if online[1] else 'a'}"


def adressen_setzen(nummer):
    """Schreibt in jede Seite eine Importliste und hängt die Version an Skripte und Stile. Die Importliste gilt auch für die import-Zeilen in js/."""
    module = sorted(p.relative_to(WURZEL).as_posix() for p in (WURZEL / "js").rglob("*.js"))
    liste = json.dumps({"imports": {f"./{m}": f"./{m}?v={nummer}" for m in module}}, separators=(",", ":"))
    for name in SEITEN:
        seite = WURZEL / name
        text = re.sub(r'\n  <script type="importmap">.*?</script>', "", seite.read_text(encoding="utf-8"), flags=re.S)
        text = re.sub(r'((?:href|src)="(?:js|css)/[^"?]+)(?:\?v=[^"]*)?"', rf'\g<1>?v={nummer}"', text)
        # Die Liste muss vor allen Skripten stehen.
        text, n = re.subn(r"(\n  <title>.*?</title>)", lambda t: f'{t[1]}\n  <script type="importmap">{liste}</script>', text, count=1)
        if n != 1:
            raise SystemExit(f"In {name} fehlt die Titelzeile.")
        seite.write_text(text, encoding="utf-8")


if __name__ == "__main__":
    subprocess.run(["git", "fetch", "-q", "origin", "main"], cwd=WURZEL, check=True)
    alt = subprocess.run(["git", "show", "origin/main:index.html"], cwd=WURZEL, check=True, capture_output=True, text=True).stdout
    treffer = MUSTER.search(alt)
    nummer = naechste(treffer and treffer.group(2, 3), datetime.now(ZoneInfo("Europe/Berlin")).strftime("%Y.%m.%d"))
    seite = WURZEL / "index.html"
    text, n = MUSTER.subn(rf"\g<1>{nummer}\g<4>", seite.read_text(encoding="utf-8"))
    if n != 1:
        raise SystemExit("Die Versionszeile in index.html fehlt.")
    seite.write_text(text, encoding="utf-8")
    adressen_setzen(nummer)
    print(nummer)
