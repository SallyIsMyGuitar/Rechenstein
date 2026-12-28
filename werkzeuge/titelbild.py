"""Hintergrund des Menüs: das Tal im Comicstil. Aufruf: python titelbild.py ordner [winter] [breite=900]"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree

import bau
import comic
from bau import *
from comic import farbe

WINTER = bau.winter = "winter" in sys.argv
JAHR = "winter" if WINTER else "sommer"
BREITE = next((int(a[7:]) for a in sys.argv if a.startswith("breite=")), 1900)
SEITEN, MAL, WEITE, NEIGUNG = 1.4, 2, 24, 76            # Seitenverhältnis, Überabtastung, Breite des Ausschnitts, Blickwinkel
zufall = random.Random(4)
comic.leeren()

FARBEN = {
    "sommer": dict(wiese=("#a8e257", "#8ed24b", "#74bf45", "#5dac4a"), weg="#f7d694", rand="#dfae65", himmel=("#36c3ea", "#6fdcf0", "#c4f3ee"), strahl="#59d0ee", wolke="#ffffff", schatten="#c5e9f7", sonne="#ffe45c"),
    "winter": dict(wiese=("#f4f9ff", "#dbeaff", "#c3d9fb", "#a9c4f5"), weg="#cfc6e6", rand="#a9a3d4", himmel=("#4f6fe0", "#86a6f6", "#ffd9c2"), strahl="#6182ea", wolke="#f4f3ff", schatten="#c9cdf8", sonne="#fff3c4"),
}[JAHR]


def hoehe(x, y):
    """Sanfte Hügel, nach hinten ansteigend"""
    return .05 * y + .55 * math.sin(x * .33 + 1.1) * math.exp(-((y - 6) / 9) ** 2) + 1.5 * math.exp(-((x - 7.6) / 2.6) ** 2 - ((y - 15) / 3.4) ** 2) + .8 * math.exp(-((x + 5) / 4) ** 2 - ((y - 13) / 4) ** 2)


WEG = [np.array(glatt(p)) for p in ([(1.2, -34), (1.8, -18), (2.6, -6), (4.6, -.6), (5.0, 2.6), (6.2, 6.0), (7.4, 9.0), (7.6, 12.6)], [(4.9, 2.4), (2.0, 3.6), (-2.5, 3.4), (-8, 5), (-16, 5)])]
n = 160
xs, ys = np.linspace(-17, 17, n), np.linspace(-46, 32, n)
punkte = [(x, y, hoehe(x, y)) for x in xs for y in ys]
k = np.arange(n * n).reshape(n, n)
me = bpy.data.meshes.new("boden")
me.from_pydata(punkte, [], np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4).tolist())
me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
me.color_attributes.new("kenn", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.tile([1.0, 0, 0, 1], n * n))
me.materials.append(comic.werkstoff())
setze(me, (0, 0, 0))
auf = lambda x, y, d=0: (x, y, hoehe(x, y) + d)

# Dorf, Mühle und Burg stehen rechts, links liegt im Menü die Tafel.
bergfried(ROT).objekt(auf(7.6, 14.6), 0, 1.05)
for s in (-1, 1):
    turm(f"eck{s}", 1.7, .62, ROT, 5 + s).objekt(auf(7.6 + s * 2.5, 14.9, -.5), 0, 1.05)
    b = Bau(f"mauer{s}", 7)
    b.kasten((0, 0, .7), (1.9, .4, 1.9), "stein")
    for i in range(3):
        b.kasten((-.6 + i * .6, 0, 1.8), (.34, .46, .4), "hellstein")
    b.objekt(auf(7.6 + s * 1.55, 14.9, -.4))
haus("h1", deck="dach_rot", saat=1).objekt(auf(2.5, 6.6), -.3, 1.05)
haus("h2", deck="dach_blau", saat=2, schlotx=.5).objekt(auf(9.4, 7.6), .25, 1.05)
haus("h3", deck="dach_gelb", saat=3).objekt(auf(5.0, 9.4), -.2, .95)
haus("h4", deck="dach_rot", saat=4).objekt(auf(-2.4, 7.4), .2, 1)
muehle(winkel=.42).objekt(auf(.2, 11.2), -.2, 1.15)
muehle("muehle2", .9).objekt(auf(-8.4, 11), -.1, 1.1)

berge = [gipfel(f"g{i}", i + 1, t).netz() for i, t in enumerate(("stein", "hellstein", "#a9a6d6"))]
for i in range(26):
    x = -17 + i * 1.36
    gross = zufall.uniform(1.6, 2.6)
    setze(berge[i % 3], (x, 27 + (i % 2) * 1.5, 0), zufall.uniform(0, 6), (gross, gross, gross * zufall.uniform(1.5, 2.3)))
tannen = [tanne(f"t{i}", i).netz() for i in range(3)]
laub = [laubbaum(f"l{i}", i + 20, t).netz() for i, t in enumerate(("#a9d6f5", "#bfe4f2", "#c9cbf5") if WINTER else ("laub", "laub2", "laub3"))]
belegt = [(7.6, 14.6, 4.2), (2.5, 6.6, 1.9), (9.4, 7.6, 1.9), (5, 9.4, 1.7), (-2.4, 7.4, 1.9), (.2, 11.2, 1.8), (-8.4, 11, 1.8)]
for x, y, art, g in [(zufall.uniform(-15, 14), zufall.uniform(-30, 24), zufall.random(), zufall.uniform(1.2, 1.7)) for _ in range(420)]:
    if min(np.hypot(w[:, 0] - x, w[:, 1] - y).min() for w in WEG) < 1.2 or any(math.hypot(x - a, y - b) < r for a, b, r in belegt):
        continue
    if y < 17 and x > -1 and (y < 5 or zufall.random() < .8):
        continue
    if any(math.hypot(x - a, y - b) < 1.2 for a, b, r in belegt if r == 1):
        continue
    belegt.append((x, y, 1))
    setze(zufall.choice(tannen if art < .55 or y > 17 else laub), auf(x, y, -.05), zufall.uniform(0, 6), g)
for x, y, g in ((10.6, .4, 1.1), (-.6, -1.4, .9), (10.9, 4.4, .8)):
    setze(fels(f"f{x}", int(g * 9), "hellstein").netz(), auf(x, y), 1, g)


def boden(d, wo):
    p = d["ort"][wo]
    f = np.empty((len(p), 3), np.float32)
    welle = p[:, 1] * .42 + .9 * np.sin(p[:, 0] * .42) + .35 * np.sin(p[:, 0] * 1.1 + p[:, 1] * .7)
    f[:] = np.array([farbe(x) for x in FARBEN["wiese"]])[np.floor(welle).astype(int) % 2 + (p[:, 1] > 16) + (p[:, 1] > 21)]
    abstand = naechster(p)
    abstand += .08 * np.sin(p[:, 0] * 3.1) + .05 * np.sin(p[:, 1] * .8)
    f[abstand < .72] = farbe(FARBEN["rand"])
    f[abstand < .58] = farbe(FARBEN["weg"])
    return f


def naechster(p):
    """Abstand zum nächsten Weg"""
    dicht = np.concatenate([np.stack([np.interp(np.linspace(0, len(w) - 1, 900), range(len(w)), w[:, i]) for i in (0, 1)], 1) for w in WEG])
    return cKDTree(dicht).query(p[:, :2])[0]


def himmel(b, h):
    """Farbbänder, Sonnenstrahlen und Wolken aus Kreisen"""
    y, x = np.mgrid[0:h, 0:b].astype(np.float32) / b
    bild = np.empty((h, b, 3), np.float32)
    bild[:] = farbe(FARBEN["himmel"][0])
    mx, my = .74, .2
    w = np.arctan2(y - my, x - mx)
    bild[np.sin(w * 11) > 0] = farbe(FARBEN["strahl"])
    bild[y > .235 + .01 * np.sin(x * 14)] = farbe(FARBEN["himmel"][1])
    bild[y > .30 + .012 * np.sin(x * 11 + 2)] = farbe(FARBEN["himmel"][2])
    maske = np.zeros((h, b), bool)
    unten = np.zeros((h, b), bool)
    for cx, cy, g in ((.55, .235, 1), (.93, .26, 1.2), (.30, .16, 1.1), (.08, .24, 1.0)):
        for dx, dy, q in ((-.055, 0, .022), (-.02, -.016, .032), (.022, -.006, .027), (.055, .003, .018)):
            kreis = (np.hypot(x - cx - dx * g, y - cy - dy * g) < q * g) & (y < cy + .012 * g)
            maske |= kreis
            unten |= kreis & (np.hypot(x - cx - dx * g + .006, y - cy - dy * g + .01) > q * g * .98)
    kante = ndimage.binary_dilation(maske, iterations=max(2, b // 700)) & ~maske
    bild[maske], bild[unten & maske], bild[kante] = farbe(FARBEN["wolke"]), farbe(FARBEN["schatten"]), comic.TINTE
    return bild


b, h = BREITE * MAL, round(BREITE * MAL / SEITEN)
d = comic.rohdaten(b, h, WEITE, (0, 0, 4.1), NEIGUNG, sonne=(40, 0, -55))
px = BREITE / 1180
bild, _ = comic.zeichnen(d, JAHR, 1.7 * px * MAL, 1 * px * MAL, schnee=.75, boden=boden)
leer = (d["flaeche"] == 0) & (bild.sum(-1) < .001)
bild[leer] = himmel(b, h)[leer]
comic.verkleinern(bild, np.ones((h, b), np.float32), MAL).save(Path(sys.argv[1]) / f"titelbild-{JAHR}.png")
