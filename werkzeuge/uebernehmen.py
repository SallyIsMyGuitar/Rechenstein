"""Verkleinert die gerenderten PNG-Dateien und legt sie in grafik/ ab. Aufruf: python uebernehmen.py ordner
Bilder je Jahreszeit liegen in ordner/sommer und ordner/winter, Hintergründe heißen karte-sommer.png, tal-sommer.png usw."""
import sys
from pathlib import Path

from PIL import Image

von, nach = Path(sys.argv[1]), Path(__file__).parent.parent / "grafik"
SPALTEN, ZEILEN = 3, 2             # Kacheln der Karte, siehe js/spiel.js

for jahr in ("", "sommer", "winter"):
    (nach / jahr).mkdir(exist_ok=True)
    for datei in (von / jahr).glob("*.png"):
        if not datei.stem.startswith(("tal", "karte", "raster")):
            Image.open(datei).save(nach / jahr / f"{datei.stem}.webp", quality=88, method=4)
for jahr in ("sommer", "winter"):
    if (von / f"tal-{jahr}.png").exists():
        Image.open(von / f"tal-{jahr}.png").convert("RGB").save(nach / jahr / "tal.jpg", quality=84, progressive=True)
    if (von / f"karte-{jahr}.png").exists():
        karte = Image.open(von / f"karte-{jahr}.png").convert("RGB")
        b, h = karte.width // SPALTEN, karte.height // ZEILEN
        for i in range(SPALTEN * ZEILEN):
            x, y = i % SPALTEN * b, i // SPALTEN * h
            karte.crop((x, y, x + b, y + h)).save(nach / jahr / f"karte-{i}.jpg", quality=82, progressive=True)
symbol = Image.new("RGB", (180, 180), "#2a1b0f")
schild = Image.open(von / "klasse-7.png")
schild.thumbnail((150, 168))
symbol.paste(schild, ((180 - schild.width) // 2, (180 - schild.height) // 2), schild)
symbol.save(nach / "symbol-180.png")
