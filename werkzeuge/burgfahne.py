"""Schneidet die rote Fahne der eigenen Burg aus der fertigen Karte aus. Nach dem Sieg liegt sie über der
grünen Fahne auf Gerdas Burg, beide Burgen sind baugleich. Aufruf nach uebernehmen.py: python burgfahne.py"""
import json
import re
from pathlib import Path

from PIL import Image, ImageFilter

WURZEL = Path(__file__).parent.parent
KARTE = json.loads(re.search(r"KARTE = ({.*});", (WURZEL / "js" / "karte.js").read_text())[1])
FEIN = 1.5                                   # Bildpunkte je CSS-Pixel
DX, DY, B, H = -8, -166, 64, 40              # Ausschnitt in CSS-Pixeln, gemessen ab der Burg

for jahr in ("sommer", "winter"):
    karte = Image.open(WURZEL / "grafik" / jahr / "karte-0.webp").convert("RGB")
    x, y = KARTE["burg"][0] + DX, KARTE["burg"][1] + DY
    stueck = karte.crop([round(v * FEIN) for v in (x, y, x + B, y + H)])
    maske = Image.new("L", stueck.size)
    maske.putdata([255 if r > 62 and r > 1.9 * g and r > 1.9 * b else 0 for r, g, b in stueck.get_flattened_data()])
    maske = maske.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))
    stueck.putalpha(maske)
    stueck.save(WURZEL / "grafik" / jahr / "burgfahne.webp", quality=88, method=4)
