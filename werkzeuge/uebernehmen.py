"""Verkleinert die gerenderten PNG-Dateien und legt sie in grafik/ ab. Aufruf: python uebernehmen.py ordner"""
import sys
from pathlib import Path

from PIL import Image

von, nach = Path(sys.argv[1]), Path(__file__).parent.parent / "grafik"
for datei in von.glob("*.png"):
    if datei.stem.startswith(("tal", "karte", "raster")):
        continue
    Image.open(datei).save(nach / f"{datei.stem}.webp", quality=88, method=4)
if (von / "tal.png").exists():
    tal = Image.open(von / "tal.png").convert("RGB")
    tal.save(nach / "tal.jpg", quality=84, progressive=True)
if (von / "karte.png").exists():
    Image.open(von / "karte.png").convert("RGB").save(nach / "karte.jpg", quality=82, progressive=True)
symbol = Image.new("RGB", (180, 180), "#2a1b0f")
schild = Image.open(von / "klasse-7.png")
schild.thumbnail((150, 168))
symbol.paste(schild, ((180 - schild.width) // 2, (180 - schild.height) // 2), schild)
symbol.save(nach / "symbol-180.png")
