"""Spielkarte ohne Gebäude und die Maße dazu.
Aufruf: python karte.py ziel.png [breite] [proben] [winter]   schreibt auch ../js/karte.js
Ohne Argumente werden nur die Maße geschrieben."""
import json
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

import bau
from bau import *

# Kartenmaß: 1 Einheit = 44 CSS-Pixel. Im Westen das eigene Tal, im Osten Gerdas Land.
EINHEIT, KB, KH, NEIGUNG = 44, 3100, 1760, 48
X0, X1, Y0, Y1, SCHRITT = -40, 40, -36, 38, .16
FLUSS = [(2, 42), (1.5, 28), (.2, 20), (-1.2, 13), (-.4, 6), (-1, 0), (-2, -7), (-1, -13), (-2.6, -20), (-1.5, -28), (-1, -42)]
TEICH = (-19, -13, 2.7, 2.1)
S = (-19, 0)
BURG, GERDABURG = (-20, 8.6), (28, 7)
BRUECKEN = [((-3, -1), (1, -1.2)), ((-3, 14.2), (1, 14.2)), ((-3.9, -17), (.1, -17))]
STRASSEN = {
    "mitte": [S, (-13, 1), (-8, -.4), (-3, -1)],
    "nord": [S, (-14, 4), (-10, 9), (-6, 13), (-3, 14.2)],
    "sued": [S, (-16, -5), (-12, -10), (-7, -15), (-3.9, -17)],
    "fels": [S, (-24, 2), (-27, 8), (-26.6, 13.6)],
    "wald": [S, (-23, -4), (-26, -10), (-25.5, -16)],
    "burg": [S, (-19.4, 3.5), (-20, 7)],
    "gerda": [(1, -1.2), (7, -.5), (13, 1), (20, 1.5), (26, 2.5), (28, 5.2)],
    "gerdanord": [(1, 14.2), (6, 13), (11, 8), (13, 1)],
    "gerdasued": [(.1, -17), (6, -14), (11, -7), (13, 1)],
}
# Platz: Art, Ort, Straße und das letzte Stück über die Wiese
PLAETZE = {
    "w1": ("wiese", (-10.4, 3.4), "mitte", 1, [(-10.4, 1.9)]),
    "w2": ("wiese", (-10.6, -4), "mitte", 2, [(-8.2, -3), (-9, -5.6), (-10.6, -5.7)]),
    "w3": ("wiese", (-27, -1.6), "fels", 1, [(-24.6, -1.6), (-25.4, -3.3), (-27, -3.3)]),
    "w4": ("wiese", (-19.5, -5.4), "sued", 1, [(-17, -7), (-19.5, -7.1)]),
    "w5": ("wiese", (-14.4, -13.6), "sued", 2, [(-12.3, -13), (-12.9, -15.2), (-14.4, -15.3)]),
    "w6": ("wiese", (-31, 3.4), "fels", 1, [(-28, 1.4), (-31, 1.6)]),
    "w7": ("wiese", (-29.6, -9.4), "wald", 2, [(-27.6, -11), (-29.6, -11.1)]),
    "h1": ("wald", (-22.3, -19), "wald", 3, [(-24, -19.5), (-22.3, -20.7)]),
    "h2": ("wald", (-9.4, -19), "sued", 3, [(-7.2, -18), (-7.8, -20.6), (-9.4, -20.7)]),
    "h3": ("wald", (-9.2, 17), "nord", 2, [(-8.6, 12), (-9.2, 15.2)]),
    "f1": ("fels", (-27, 16.4), "fels", 3, [(-27, 14.6)]),
    "f2": ("fels", (-18.5, 18.6), "nord", 1, [(-14.4, 9), (-16, 14), (-18.5, 16.8)]),
    "g1": ("grenze", (-5.6, 8.6), "nord", 2, [(-8.2, 7.4), (-5.6, 6.9)]),
    "g2": ("grenze", (-6, 2.4), "mitte", 2, [(-6, .7)]),
    "g3": ("grenze", (-6.8, -10.2), "sued", 2, [(-9.6, -11.6), (-6.8, -12)]),
}
HAEUSER = [((-15.6, 8), .2), ((-23.6, 5.2), -.25), ((-14.6, -2.4), .3)]   # erscheinen, wenn das Dorf wächst
GERDA = [((22, 5), .3), ((24.6, -2.2), -.2), ((19.4, -2.2), -.1), ((30.4, -1.4), .15), ((32.6, 3), -.2)]
GRENZTUERME = {"k1": (4.2, 9.4), "k2": (4.4, 2), "k3": (3.6, -10), "k4": (15.6, 9.4), "k5": (16.4, -7.6)}
# Mitte und Halbachsen
WAELDER = [(-31.5, -22, 7, 5.5), (-12, -26.4, 8, 5), (-8.4, 24, 6.5, 5), (-34, 10.4, 2.6, 4.5), (13, 23, 9, 6.5), (31, 24, 7, 8), (13, -23, 9, 6), (31, -21, 7, 8), (24, -11.5, 3, 2.4), (9.6, -4.2, 1.8, 1.3), (20.4, 13.6, 2.6, 2)]
FELSEN = [(-33, -4, 2, 2.6), (23, 21, 2.2, 1.8), (8, 17.6, 1.6, 1.2), (20, -17, 2, 1.6)]

FL = glatt(FLUSS)
WG = {k: glatt(w) for k, w in STRASSEN.items()}
FLACH = [p for _, p, *_ in PLAETZE.values()] + [p for p, _ in HAEUSER + GERDA] + [BURG, GERDABURG, S] + list(GRENZTUERME.values())
HOEFE = [p for p, _ in HAEUSER + GERDA] + [BURG, GERDABURG, S] + list(GRENZTUERME.values())


# ---------- Gelände als Felder ----------
def nahfeld(kurve, x, y):
    best = np.full(x.shape, 1e9)
    for a, b in zip(kurve, kurve[1:]):
        dx, dy = b[0] - a[0], b[1] - a[1]
        t = np.clip(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy + 1e-9), 0, 1)
        best = np.minimum(best, np.hypot(x - a[0] - t * dx, y - a[1] - t * dy))
    return best


def weich(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


XS, YS = np.arange(X0, X1 + .01, SCHRITT), np.arange(Y0, Y1 + .01, SCHRITT)
X, Y = np.meshgrid(XS, YS, indexing="ij")


def rausch(fx, fy, z):
    return np.array([[noise.noise((x * fx, y * fy, z)) for y in YS] for x in XS])


def ellipse(e, x, y):
    """Abstand zum Rand in Einheiten, innen negativ."""
    return (np.hypot((x - e[0]) / e[2], (y - e[1]) / e[3]) - 1) * min(e[2], e[3])


punktfeld = lambda orte: np.min([np.hypot(X - a, Y - b) for a, b in orte], axis=0)
TEICHRAND = ellipse(TEICH, X, Y) + .25 * rausch(.8, .8, 6)
DF = np.minimum(nahfeld(FL, X, Y), np.maximum(TEICHRAND + 1.2, 0))
DW = np.min([nahfeld(k, X, Y) for k in WG.values()], axis=0)
KANTE = 18.8 + (X + 26) * .33 + .8 * np.array([noise.noise((x * .5, 1, 1)) for x in XS])[:, None]
HOCH = (.5 * rausch(.14, .14, 3) + .1 * rausch(.7, .7, 7)) * weich(1.9, 3.4, punktfeld(FLACH)) * .55
HOCH += 3.3 * weich(KANTE, KANTE + .8, Y) * weich(-13.4, -15.4, X) * (.95 + .12 * rausch(.4, .4, 1))
HOCH += 1.4 * weich(20, 32, Y) * weich(-12, -4, X) * weich(2, 6, DF)
HOCH -= 1.15 * (1 - weich(.75, 1.9, DF))


def ablesen(feld, x, y):
    i, j = (x - X0) / SCHRITT, (y - Y0) / SCHRITT
    a, b = min(max(int(i), 0), len(XS) - 2), min(max(int(j), 0), len(YS) - 2)
    s, t = i - a, j - b
    return float((feld[a, b] * (1 - s) + feld[a + 1, b] * s) * (1 - t) + (feld[a, b + 1] * (1 - s) + feld[a + 1, b + 1] * s) * t)


hoehe = lambda x, y: ablesen(HOCH, x, y)


def projektion(x, y, z=0):
    n = math.radians(NEIGUNG)
    return [round(KB / 2 + x * EINHEIT, 1), round(KH / 2 - (y * math.cos(n) + z * math.sin(n)) * EINHEIT, 1)]


def weg(platz):
    _, _, strasse, bis, rest = PLAETZE[platz]
    return glatt(STRASSEN[strasse][:bis + 1] + rest)


def masse_schreiben():
    auf = lambda p: projektion(*p, hoehe(*p))
    linie = lambda k: [auf((q[0], q[1])) for q in k[::4]]
    daten = {
        "breite": KB, "hoehe": KH, "dorfplatz": auf(S), "gerdaburg": auf((GERDABURG[0], GERDABURG[1] - 1.8)),
        "bruecken": [[projektion(*p, .15) for p in b] for b in BRUECKEN],
        "grenztuerme": {k: auf(p) for k, p in GRENZTUERME.items()},
        "plaetze": [{"id": k, "art": p[0], "ort": auf(p[1]), "weg": linie(weg(k))} for k, p in PLAETZE.items()],
        "haeuser": [auf(p) for p, _ in HAEUSER],
    }
    text = "// Erzeugt von werkzeuge/karte.py, nicht von Hand ändern. Maße in CSS-Pixeln.\nexport const KARTE = " + json.dumps(daten, separators=(",", ":")) + ";\n"
    (Path(__file__).parent.parent / "js" / "karte.js").write_text(text)


# ---------- Bewuchs ----------
def bewuchs():
    """Orte von Bäumen und Felsen. Außerhalb der Wälder bleibt die Wiese frei, damit dort gebaut werden kann."""
    zufall = random.Random(5)
    vorne = [p for _, p, *_ in PLAETZE.values()] + [p for p, _ in HAEUSER] + list(GRENZTUERME.values())

    def frei(x, y, abstand, w=.8):
        if min(math.hypot(x - a, y - b) for a, b in FLACH) < abstand or ablesen(DF, x, y) < 1.6 or ablesen(DW, x, y) < w:
            return False
        # Bäume direkt vor einem Bauplatz würden im Spiel hinter dem Gebäude verschwinden
        return not any(abs(x - a) < 2.1 and -4.2 < y - b < 0 for a, b in vorne)

    baeume, zellen = [], set()
    for _ in range(60000):
        x, y = zufall.uniform(-39, 39), zufall.uniform(-34, 36)
        rand = max(abs(x) - 34, abs(y + .5) - 29)
        d = min(float(ellipse(w, x, y)) for w in WAELDER) + .9 * noise.noise((x * .5, y * .5, 12))
        if max(-d, rand) < zufall.uniform(-.15, .5) or abs(y - ablesen(KANTE, x, y)) < 1.6 and x < -13:
            continue
        zelle = (round(x / .72), round(y / .72))
        if zelle in zellen or not frei(x, y, 2.5):
            continue
        zellen.add(zelle)
        nadel = noise.noise((x * .11, y * .11, 20)) + .02 * y > .02
        baeume.append((x, y, nadel, zufall.uniform(0, 6.3), zufall.uniform(.75, 1.2), zufall.randrange(12)))
    felsen = []
    for _ in range(9000):
        x, y = zufall.uniform(-38, 38), zufall.uniform(-33, 34)
        am_hang = x < -13.5 and abs(y - ablesen(KANTE, x, y) - .3) < 1.1
        gruppe = min(float(ellipse(f, x, y)) for f in FELSEN) < 0
        ufer = .9 < ablesen(DF, x, y) < 1.6 and ablesen(DW, x, y) > 1
        if ufer and zufall.random() < .5:
            felsen.append((x, y, zufall.uniform(.15, .45)))
        elif (am_hang or gruppe) and frei(x, y, 1.9):
            felsen.append((x, y, zufall.uniform(.3, 1.7 if gruppe else 1.5)))
    buesche = []
    for _ in range(900):               # nur am Waldrand
        x, y = zufall.uniform(-36, 36), zufall.uniform(-31, 32)
        if 0 < min(float(ellipse(w, x, y)) for w in WAELDER) < 1.3 and frei(x, y, 2.4):
            buesche.append((x, y, zufall.uniform(.22, .42)))
    halme = [(x, y) for x, y in ((zufall.uniform(-37, 37), zufall.uniform(-32, 33)) for _ in range(20000)) if frei(x, y, 1.2, .5)]
    return baeume, felsen, buesche, halme


def karte_rendern(ziel, breite, proben):
    leeren()
    zufall = random.Random(6)
    auf = lambda x, y, d=0: (x, y, hoehe(x, y) + d)
    ton = lambda *c: [np.array(lin(h)[:3]) for h in c]
    if bau.winter:
        gras1, gras2, gras3, erde, sand, felsf = ton("#c9d4de", "#e2e9ee", "#cfd3cf", "#8f8171", "#b3bfc6", "#7f8184")
    else:
        gras1, gras2, gras3, erde, sand, felsf = ton("#4a5e26", "#6f7f35", "#8a8a43", "#8a6b43", "#a48f62", "#8b887e")
    f = np.broadcast_to(gras1, (*X.shape, 3))
    misch = lambda f, c, t: f + (c - f) * np.clip(t, 0, 1)[..., None]
    f = misch(f, gras2, .5 + .5 * rausch(.5, .5, 0) + .3 * rausch(2.7, 2.7, 4))
    f = misch(f, gras3, rausch(.23, .23, 9))
    f = misch(f, erde, .9 * (1 - weich(.2, .5, DW + .22 * rausch(1.9, 1.9, 2))))
    f = misch(f, erde, .65 * (1 - weich(1.2, 2.0, punktfeld(HOEFE) + .5 * rausch(1.3, 1.3, 5))))
    f = misch(f, sand, 1 - weich(.95, 1.5, DF + .3 * rausch(1.4, 1.4, 8)))
    gx, gy = np.gradient(HOCH, SCHRITT)
    f = misch(f, felsf, weich(.7, 1.3, np.abs(gx) + np.abs(gy)) * (Y > 13) * (X < -12))
    nx, ny = X.shape
    me = bpy.data.meshes.new("boden")
    k = np.arange(nx * ny).reshape(nx, ny)
    flaechen = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4)
    me.from_pydata(np.stack([X, Y, HOCH], -1).reshape(-1, 3).tolist(), [], flaechen.tolist())
    me.polygons.foreach_set("use_smooth", [True] * len(flaechen))
    me.color_attributes.new("ton", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.dstack([f, np.ones(X.shape)]).ravel().tolist())
    me.materials.append(material("boden", "#d2d2d2", "#ffffff", korn=9, bump=.4 if bau.winter else .9))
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
    decks = [stroh(), schiefer(), ziegel(), stroh(), schiefer()]
    for i, ((x, y), w) in enumerate(GERDA):
        haus(f"gerda{i}", 2.2, 1.7, 1.05, 1.1, decks[i], saat=30 + i).objekt(auf(x, y), w)
    brunnen(auf(S[0] - .4, S[1] + 1.2))
    for a, c in BRUECKEN:
        bruecke(Vector((*a, .1)), Vector((*c, .1)))

    tannen = [tanne(f"tanne{i}", i).netz() for i in range(4)]
    if bau.winter:
        laub = [kahlbaum(f"kahl{i}", i + 20).netz() for i in range(4)]
    else:
        laub = [laubbaum(f"laub{i}", i + 20, *c).netz() for i, c in enumerate([("#2f4a1c", "#587530"), ("#3a5220", "#6c8236"), ("#4a5522", "#7a7d35")])]
    steine = [fels(f"fels{i}", i + 1).netz() for i in range(4)]
    baeume, felsen, buesche, halme = bewuchs()
    for x, y, nadel, w, g, n in baeume:
        art = tannen if nadel else laub
        setze(art[n % len(art)], auf(x, y, -.05), w, g)
    for x, y, g in buesche:
        setze(zufall.choice(laub), auf(x, y, -.12), zufall.uniform(0, 6), g)
    for x, y, g in felsen:
        setze(zufall.choice(steine), auf(x, y, -.05), zufall.uniform(0, 6), g)
    halm = grasbueschel()
    for x, y in halme[::4 if bau.winter else 1]:
        setze(halm, auf(x, y), zufall.uniform(0, 6), zufall.uniform(.7, 1.4))
    licht(3.3 if bau.winter else 4.3, himmel=("#b4c4d8" if bau.winter else "#a9bccd", 1.0))
    rendern(ziel, breite, round(breite * KH / KB), KB / EINHEIT, neigung=NEIGUNG, proben=proben)


if __name__ == "__main__":
    masse_schreiben()
    bau.winter = "winter" in sys.argv
    if len(sys.argv) > 1:
        karte_rendern(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1100, int(sys.argv[3]) if len(sys.argv) > 3 else 12)
