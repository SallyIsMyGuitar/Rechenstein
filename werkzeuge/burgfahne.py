"""Schneidet die rote Fahne der eigenen Burg aus der fertigen Karte aus. Nach dem Sieg liegt sie über der
grünen Fahne auf Gerdas Burg, beide Burgen sind baugleich.
Umgefärbt liegt sie von Anfang an auf der Burg, wenn dort Ferdl oder Franzi wohnt. Aufruf nach uebernehmen.py: python burgfahne.py"""
import json
import re
from pathlib import Path

from PIL import Image, ImageFilter

WURZEL = Path(__file__).parent.parent
KARTE = json.loads(re.search(r"KARTE = ({.*});", (WURZEL / "js" / "karte.js").read_text())[1])
FEIN = 1.5                                   # Bildpunkte je CSS-Pixel
DX, DY, B, H = -8, -166, 64, 40              # Ausschnitt in CSS-Pixeln, gemessen ab der Burg
FARBEN = {"ferdl": (28, 104, 186), "franzi": (232, 152, 40)}   # wie auf den Türmen aus figuren.py

for jahr in ("sommer", "winter"):
    karte = Image.open(WURZEL / "grafik" / jahr / "karte-0.webp").convert("RGB")
    x, y = KARTE["burg"][0] + DX, KARTE["burg"][1] + DY
    stueck = karte.crop([round(v * FEIN) for v in (x, y, x + B, y + H)])
    maske = Image.new("L", stueck.size)
    maske.putdata([255 if r > 62 and r > 1.9 * g and r > 1.9 * b else 0 for r, g, b in stueck.get_flattened_data()])
    maske = maske.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.6))
    stueck.putalpha(maske)
    stueck.save(WURZEL / "grafik" / jahr / "burgfahne.webp", quality=88, method=4)
    # Die Falten bleiben: Jeder Punkt ist so viel heller oder dunkler als die Zielfarbe wie vorher als das mittlere Rot.
    rot = [p[0] for p in stueck.get_flattened_data() if p[3] > 200]
    mittel = sum(rot) / len(rot)
    for name, farbe in FARBEN.items():
        neu = stueck.copy()
        neu.putdata([(*(min(255, round(f * min(1.25, max(.55, r / mittel)))) for f in farbe), a) for r, _, _, a in stueck.get_flattened_data()])
        neu.save(WURZEL / "grafik" / jahr / f"burgfahne-{name}.webp", quality=88, method=4)
