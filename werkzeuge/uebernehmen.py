"""Verkleinert die gerenderten PNG-Dateien, legt sie in grafik/ ab und schreibt js/dateien.js für den Ladebildschirm.
Aufruf: python uebernehmen.py ordner
Bilder je Jahreszeit liegen in ordner/sommer und ordner/winter, große Bilder heißen karte-sommer.png, titelbild-sommer.png usw."""
import json
import sys
from pathlib import Path

from PIL import Image

HIER = Path(__file__).parent.parent
von, nach = Path(sys.argv[1]), HIER / "grafik"
SPALTEN, ZEILEN = 3, 2             # Kacheln der Karte, siehe js/spiel.js
GUETE = {"karte": 70, "titelbild": 78, "bild": 80}
NUR_MENUE = ("titelbild", "ferdl", "franzi", "titel", "lader", "symbol-180")
JAHRE = ("sommer", "winter")


def ablegen(bild, ziel, guete, **mehr):
    ziel.parent.mkdir(exist_ok=True)
    bild.save(ziel, quality=guete, method=6, **mehr)


for jahr in ("", *JAHRE):
    for datei in (von / jahr).glob("*.png"):
        if not datei.stem.startswith(("titelbild", "karte", "probe")):
            ablegen(Image.open(datei), nach / jahr / f"{datei.stem}.webp", GUETE["bild"], alpha_quality=90)
for jahr in JAHRE:
    if (von / f"titelbild-{jahr}.png").exists():
        ablegen(Image.open(von / f"titelbild-{jahr}.png").convert("RGB"), nach / jahr / "titelbild.webp", GUETE["titelbild"])
    if (von / f"karte-{jahr}.png").exists():
        karte = Image.open(von / f"karte-{jahr}.png").convert("RGB")
        b, h = karte.width // SPALTEN, karte.height // ZEILEN
        for i in range(SPALTEN * ZEILEN):
            x, y = i % SPALTEN * b, i // SPALTEN * h
            ablegen(karte.crop((x, y, x + b, y + h)), nach / jahr / f"karte-{i}.webp", GUETE["karte"])

# Der Biber für Ladebildschirm und Symbol: nur die jubelnde Haltung
haltungen = Image.open(von / "figur-biber.png")
b = haltungen.width // 3
biber = haltungen.crop((b, 0, 2 * b, haltungen.height))
ablegen(biber, nach / "lader.webp", GUETE["bild"])
symbol = Image.new("RGB", (180, 180), "#ffc531")
kopf = biber.crop((round(b * .2), 0, round(b * .8), round(b * .6))).resize((190, 190), Image.LANCZOS)
symbol.paste(kopf, (-5, 12), kopf)
symbol.quantize(64).save(nach / "symbol-180.png")

# Was eine Partie zum Start braucht, mit der Größe in Bytes. SCHRIFTEN: Kurzform für document.fonts.load
groessen = lambda ordner: {p.relative_to(HIER).as_posix(): p.stat().st_size for p in sorted(ordner.glob("*.webp")) if p.stem not in NUR_MENUE}
dateien = {"gemeinsam": groessen(nach)} | {j: groessen(nach / j) for j in JAHRE}
schriften = {}
for p in sorted((HIER / "schrift").glob("*.woff2")):
    name, _, staerke, _ = p.stem.split("-")
    schriften[f'{staerke} 20px "{name.capitalize()}"'] = p.stat().st_size
(HIER / "js" / "dateien.js").write_text(
    "// Erzeugt von werkzeuge/uebernehmen.py: alles, was der Ladebildschirm vor einer Partie holt, mit der Größe in Bytes.\n"
    f"export const DATEIEN = {json.dumps(dateien, indent=1)};\nexport const SCHRIFTEN = {json.dumps(schriften, indent=1)};\n", encoding="utf-8")
for name, liste in dateien.items():
    print(f"{name}: {sum(liste.values()) / 1e6:.2f} MB in {len(liste)} Dateien")
