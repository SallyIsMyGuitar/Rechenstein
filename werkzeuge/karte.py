"""Spielkarte ohne Gebäude und die Maße dazu.
Aufruf: python karte.py ziel.png [breite] [proben]   schreibt auch ../js/karte.js"""
import json
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector, noise

from bau import *

# Kartenmaß: 1 Einheit = 44 CSS-Pixel, Karte 2200 x 1240 CSS-Pixel
EINHEIT, KB, KH, NEIGUNG = 44, 2200, 1240, 48
FLUSS = [(10, 28), (8.8, 18), (7.2, 12), (7.8, 6), (6.7, 0), (5.9, -5), (6.6, -10), (5.2, -16), (6, -30)]
S = (-9, .3)
PLAETZE = {
    "w1": ("wiese", (-5, 3.6), [S, (-6.5, 1.6), (-5, 1.7)]),
    "w2": ("wiese", (-4.2, -2.3), [S, (-6.6, -.6), (-6.2, -2.8), (-5.2, -4.2)]),
    "w3": ("wiese", (-14.2, -1.2), [S, (-11.5, -.9), (-12.1, -2.9), (-14, -3.2)]),
    "w4": ("wiese", (-10.4, -5.8), [S, (-9.3, -2.8), (-8.5, -5), (-8.6, -7.6)]),
    "w5": ("wiese", (-4.6, -7.4), [S, (-6.6, -.6), (-6.2, -2.8), (-5.2, -4.2), (-2.6, -6), (-2.7, -9.2)]),
    "w6": ("wiese", (-15.7, 3.8), [S, (-12.5, .5), (-15.5, 1.8)]),
    "w7": ("wiese", (-19.2, -2.9), [S, (-11.5, -.9), (-12.1, -2.9), (-14, -3.2), (-16.5, -4.4), (-19, -4.9)]),
    "h1": ("wald", (-17.2, -9), [S, (-11.5, -.9), (-12.1, -2.9), (-14, -3.2), (-14.6, -7), (-15, -10.6)]),
    "h2": ("wald", (-9.2, -12.6), [S, (-9.3, -2.8), (-8.5, -5), (-8.6, -7.6), (-7, -10.5), (-7.2, -14.3)]),
    "h3": ("wald", (-3.4, 12.2), [S, (-6.5, 1.6), (-5, 1.7), (-2.6, 3), (-2.1, 7.5), (-3, 10.2)]),
    "f1": ("fels", (-17.6, 9), [S, (-12.5, .5), (-15.5, 1.8), (-18.4, 4), (-17.6, 7)]),
    "f2": ("fels", (-12.4, 12.4), [S, (-12.5, .5), (-13.4, 4), (-13, 8), (-12.4, 10.3)]),
    "g1": ("grenze", (2.9, 8.6), [S, (-6.5, 1.6), (-5, 1.7), (-2.6, 3), (-2.1, 7.5), (.2, 6.3), (2.6, 6.8)]),
    "g2": ("grenze", (1.6, 2.3), [S, (-6.5, 1.6), (-5, 1.7), (-2.4, .9), (1.4, .4)]),
    "g3": ("grenze", (1.6, -8.8), [S, (-6.6, -.6), (-6.2, -2.8), (-5.2, -4.2), (-2.6, -6), (-2.7, -9.2), (-.2, -11), (1.6, -10.7)]),
}
HAEUSER = [((-11.3, 3.3), .2), ((-7.3, -4.9), -.25), ((-5.9, 7.2), .3)]   # erscheinen, wenn das Dorf wächst
GERDA = [((16.2, -2.2), .3), ((20.2, .2), -.2), ((14.2, 3.4), -.1), ((19.6, -5.4), .15)]
BURG, GERDABURG = (-9.6, 7.4), (18.6, 6.2)
BRUECKE = [(4.6, -.9), (8.6, -1.1)]
NEBENWEGE = [[(1.4, .4), (4.6, -.9)], [(8.6, -1.1), (13, -.6), (17.8, 1.6), (18.6, 4.4)], [(17.8, 1.6), (18, -3.4)], [S, (-9.4, 3), (-9.6, 5.8)]]

FL = glatt(FLUSS)
WG = [glatt(w) for _, _, w in PLAETZE.values()] + [glatt(w) for w in NEBENWEGE]
FLACH = [p for _, p, _ in PLAETZE.values()] + [p for p, _ in HAEUSER + GERDA] + [BURG, GERDABURG]


def hoehe(x, y, df=None):
    df = nah(FL, x, y) if df is None else df
    h = .5 * noise.noise(Vector((x * .14, y * .14, 3))) + .1 * noise.noise(Vector((x * .7, y * .7, 7)))
    h *= stufe(1.9, 3.4, min(math.hypot(x - a, y - b) for a, b in FLACH)) * .7
    kante = 11.2 + (x + 17.6) * .66 + .8 * noise.noise(Vector((x * .5, 1, 1)))
    h += 3.1 * stufe(kante, kante + 1.1, y) * stufe(-7.5, -9.5, x) * (.85 + .4 * noise.noise(Vector((x * .5, y * .5, 1))))
    h += 1.4 * stufe(12, 20, y) * stufe(-8, -2, x) * stufe(2, 6, df)
    return h - 1.15 * (1 - stufe(.75, 1.9, df))


def projektion(x, y, z=0):
    n = math.radians(NEIGUNG)
    return [round(KB / 2 + x * EINHEIT, 1), round(KH / 2 - (y * math.cos(n) + z * math.sin(n)) * EINHEIT, 1)]


def masse_schreiben():
    auf = lambda p: projektion(*p, hoehe(*p))
    daten = {
        "breite": KB, "hoehe": KH, "dorfplatz": auf(S),
        "plaetze": [{"id": k, "art": a, "ort": auf(p), "weg": [auf((q.x, q.y)) for q in glatt(w)[::4]]} for k, (a, p, w) in PLAETZE.items()],
        "haeuser": [auf(p) for p, _ in HAEUSER],
    }
    text = "// Erzeugt von werkzeuge/karte.py, nicht von Hand ändern. Maße in CSS-Pixeln.\nexport const KARTE = " + json.dumps(daten, separators=(",", ":")) + ";\n"
    (Path(__file__).parent.parent / "js" / "karte.js").write_text(text)


def karte_rendern(ziel, breite, proben):
    leeren()
    zufall = random.Random(5)
    auf = lambda x, y, d=0: (x, y, hoehe(x, y) + d)
    # Gelände
    NX, NY, X0, X1, Y0, Y1 = 400, 370, -28, 28, -25, 27
    gras1, gras2, gras3 = (Vector(lin(c)[:3]) for c in ("#4a5e26", "#6f7f35", "#8a8a43"))
    erde, sand, felsf = (Vector(lin(c)[:3]) for c in ("#8a6b43", "#a48f62", "#7d776a"))
    punkte, farben, flaechen = [], [], []
    for i in range(NX + 1):
        for j in range(NY + 1):
            x, y = X0 + (X1 - X0) * i / NX, Y0 + (Y1 - Y0) * j / NY
            df = nah(FL, x, y)
            z = hoehe(x, y, df)
            a = .5 + .5 * noise.noise(Vector((x * .5, y * .5, 0))) + .3 * noise.noise(Vector((x * 2.7, y * 2.7, 4)))
            f = gras1.lerp(gras2, max(0, min(1, a))).lerp(gras3, max(0, noise.noise(Vector((x * .23, y * .23, 9)))))
            w = min(nah(k, x, y) for k in WG) + .22 * noise.noise(Vector((x * 1.9, y * 1.9, 2)))
            f = f.lerp(erde, .9 * (1 - stufe(.2, .5, w)))
            hof = min(math.hypot(x - p, y - q) for p, q in FLACH + [S]) + .5 * noise.noise(Vector((x * 1.3, y * 1.3, 5)))
            f = f.lerp(erde, .65 * (1 - stufe(1.2, 2.0, hof)))
            f = f.lerp(sand, 1 - stufe(.95, 1.5, df + .3 * noise.noise(Vector((x * 1.4, y * 1.4, 8)))))
            if x < -6 and y > 7:
                steil = abs(hoehe(x + .15, y, df) - z) + abs(hoehe(x, y + .15, df) - z)
                f = f.lerp(felsf, stufe(.1, .2, steil))
            punkte.append((x, y, z))
            farben += [*f, 1]
            if i and j:
                k = i * (NY + 1) + j
                flaechen.append((k - NY - 2, k - 1, k, k - NY - 1))
    me = bpy.data.meshes.new("boden")
    me.from_pydata(punkte, [], flaechen)
    me.polygons.foreach_set("use_smooth", [True] * len(flaechen))
    me.color_attributes.new("ton", "FLOAT_COLOR", "POINT").data.foreach_set("color", farben)
    me.materials.append(material("boden", "#d2d2d2", "#ffffff", korn=9, bump=.9))
    setze(me, (0, 0, 0))
    wasserflaeche([(X0, Y0, -.62), (X1, Y0, -.62), (X1, Y1, -.62), (X0, Y1, -.62)])

    # Burgen und Gerdas Dorf
    def burg(ort, fahne, saat):
        x, y = ort
        turm("bergfried", 3.5, .95, fahne, saat).objekt(auf(x, y))
        b = Bau("mauer", saat)
        for s in (-1, 1):
            for i in range(9):
                q = Vector((x + s * (1.05 + i * .3), y + .1 + .02 * i))
                z = hoehe(q.x, q.y)
                for k in range(6):
                    b.kasten((q.x + (k % 2) * .1, q.y, z + k * .22 - .1), (.29, .42, .21), stein(), streu=.22)
                if i % 2:
                    b.kasten((q.x, q.y - .1, z + 1.32), (.3, .2, .24), stein(), streu=.2)
        b.objekt()
    burg(BURG, "#8e2a1f", 2)
    burg(GERDABURG, "#4b5a2a", 4)
    decks = [stroh(), schiefer(), ziegel(), stroh()]
    for i, ((x, y), w) in enumerate(GERDA):
        haus(f"gerda{i}", 2.2, 1.7, 1.05, 1.1, decks[i], saat=30 + i).objekt(auf(x, y), w)
    brunnen(auf(-9.4, 1.4))
    bruecke(Vector((*BRUECKE[0], .1)), Vector((*BRUECKE[1], .1)))

    # Bewuchs
    tannen = [tanne(f"tanne{i}", i).netz() for i in range(4)]
    laub = [laubbaum(f"laub{i}", i + 20, *f).netz() for i, f in enumerate([("#2f4a1c", "#587530"), ("#3a5220", "#6c8236"), ("#4a5522", "#7a7d35")])]
    steine = [fels(f"fels{i}", i + 1).netz() for i in range(4)]
    bplaetze = [p for _, p, _ in PLAETZE.values()]

    def frei(x, y, abstand, weg=.8):
        if min(math.hypot(x - a, y - b) for a, b in FLACH) < abstand or nah(FL, x, y) < 1.5 or min(nah(w, x, y) for w in WG) < weg:
            return False
        # Bäume direkt vor einem Bauplatz würden im Spiel hinter dem Gebäude verschwinden
        return not any(abs(x - a) < 2.1 and -4.2 < y - b < 0 for a, b in bplaetze + [p for p, _ in HAEUSER])

    gesetzt = []
    for _ in range(26000):
        x, y = zufall.uniform(-27, 27), zufall.uniform(-24, 26)
        rand = max(abs(x) - 19.5, (abs(y + .5) - 13.5))
        dicht = .75 * noise.noise(Vector((x * .17, y * .17, 12))) + .2 * rand
        wald = min(math.hypot(x - a, y - b) for (art, (a, b), _) in PLAETZE.values() if art == "wald")
        dicht += .8 * (1 - stufe(2.5, 6, wald)) + (.35 if x < -20.5 or x > 23 else 0)
        if x < -8.5 and -1.6 < y - (11.2 + (x + 17.6) * .66) < 1.6:
            continue
        if math.hypot(x + 9, y) < 8:
            dicht -= .5
        if dicht < zufall.uniform(.12, .5) or not frei(x, y, 2.5) or any(abs(x - a) < .7 and math.hypot(x - a, y - b) < .7 for a, b in gesetzt):
            continue
        gesetzt.append((x, y))
        nadel = noise.noise(Vector((x * .11, y * .11, 20))) + .045 * y > .05
        setze(zufall.choice(tannen if nadel else laub), auf(x, y, -.05), zufall.uniform(0, 6.3), zufall.uniform(.75, 1.2))
    for _ in range(420):   # Büsche und einzelne Jungbäume auf der Wiese
        x, y = zufall.uniform(-21, 23), zufall.uniform(-14, 14)
        if noise.noise(Vector((x * .45, y * .45, 30))) > .12 and frei(x, y, 2.4):
            setze(zufall.choice(laub), auf(x, y, -.12), zufall.uniform(0, 6), zufall.uniform(.22, .42))
    for _ in range(900):
        x, y = zufall.uniform(-25, 25), zufall.uniform(-20, 20)
        d = nah(FL, x, y)
        fels_nah = x < -9 and abs(y - (11.4 + (x + 17.6) * .66)) < 2 and frei(x, y, 1.9)
        if .8 < d < 1.6 or fels_nah or (zufall.random() < .04 and frei(x, y, 2)):
            setze(zufall.choice(steine), auf(x, y, -.05), zufall.uniform(0, 6), zufall.uniform(.15, .9 if fels_nah else .45))
    halm = grasbueschel()
    for _ in range(9000):
        x, y = zufall.uniform(-25, 25), zufall.uniform(-20, 20)
        if frei(x, y, 1.7, .5):
            setze(halm, auf(x, y), zufall.uniform(0, 6), zufall.uniform(.7, 1.4))
    licht(4.3, himmel=("#a9bccd", 1.0))
    rendern(ziel, breite, round(breite * KH / KB), KB / EINHEIT, neigung=NEIGUNG, proben=proben)


if __name__ == "__main__":
    masse_schreiben()
    if len(sys.argv) > 1:
        karte_rendern(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1100, int(sys.argv[3]) if len(sys.argv) > 3 else 12)
