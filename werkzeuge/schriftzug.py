"""Zeichnet den Schriftzug grafik/titel.svg aus den Umrissen der Schrift Kavoon. Aufruf: python schriftzug.py
Braucht fonttools und brotli. Das Spiel lädt nur die fertige Datei, die Schrift selbst liegt allein für dieses Skript hier."""
import math
from pathlib import Path

from fontTools.misc.transform import Transform
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HIER = Path(__file__).parent
TINTE = "#24173a"
HOEHER = {"R": 1.12}

schrift = TTFont(HIER / "schrift" / "kavoon-latin-400-normal.woff2")
glyphen, zuordnung = schrift.getGlyphSet(), schrift.getBestCmap()
wort, x, pfade = "Rechenstein", 0, []
breiten = [glyphen[zuordnung[ord(z)]].width * HOEHER.get(z, 1) * .94 for z in wort]
gesamt = sum(breiten)
for i, z in enumerate(wort):
    g, k = zuordnung[ord(z)], HOEHER.get(z, 1)
    t = (x + breiten[i] / 2) / gesamt * 2 - 1          # -1 links, 1 rechts
    hoch = 520 * (1 - t * t) + (60 if i % 2 else -40)  # Bogen, dazu hüpfen die Buchstaben
    dreh = math.radians(-t * 7 + (2.5 if i % 2 else -2.5))
    stift = SVGPathPen(glyphen, ntos=lambda v: f"{v:.0f}")
    m = Transform().translate(x + breiten[i] / 2, -hoch).rotate(-dreh).scale(k, -k).translate(-glyphen[g].width / 2, 0)
    glyphen[g].draw(TransformPen(stift, m))
    pfade.append((stift.getCommands(), "#ff6a4d" if i >= 6 else "#ffc531"))
    x += breiten[i]

alle = " ".join(p for p, _ in pfade)
rand = 300
kasten = (-rand, -2420, gesamt + 2 * rand, 2860)
zeilen = [
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{" ".join(f"{v:.0f}" for v in kasten)}">',
    # dicker Tintenrand mit Kante nach unten, darauf ein weißer Saum, dann die Buchstaben
    f'<g stroke-linejoin="round" stroke-linecap="round"><path d="{alle}" transform="translate(0 150)" fill="{TINTE}" stroke="{TINTE}" stroke-width="330"/>',
    f'<path d="{alle}" fill="{TINTE}" stroke="{TINTE}" stroke-width="330"/><path d="{alle}" fill="#fff" stroke="#fff" stroke-width="200"/>',
]
for p, f in pfade:
    zeilen.append(f'<path d="{p}" fill="{TINTE}" stroke="{TINTE}" stroke-width="90"/><path d="{p}" fill="{f}"/>')
zeilen.append("</g></svg>")
(HIER.parent / "grafik" / "titel.svg").write_text("".join(zeilen), encoding="utf-8")
