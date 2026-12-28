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

# Kartenmaß: 1 Einheit = 44 CSS-Pixel. Im Westen das eigene Dorf, im Osten Gerdas.
EINHEIT, KB, KH, NEIGUNG = 44, 3100, 1760, 48
X0, X1, Y0, Y1, SCHRITT = -40, 40, -36, 38, .16
SEEN = [(.4, 15, 4, 2.7), (-19.4, -13, 2.9, 2.1), (21, -15.6, 2.6, 1.9)]     # Mitte und Halbachsen
BERGE = [(-28, 25.5, 12, 6.6, 5.2), (.4, -17.4, 4.8, 3.7, 3.7), (25, 25, 10, 6, 5), (34, -8, 3, 4, 3), (-35, -3, 2.6, 3.4, 2.2)]   # dazu die Höhe
S = (-19, 0)
BURG, GERDABURG = (-20, 8.6), (28, 7)
STRASSEN = {
    "mitte": [S, (-13, 1), (-8, -.6), (0, -.8), (7, -1.2), (13, .6), (20, 1.5), (26, 2.5), (28, 5.2)],
    "nord": [S, (-14, 4), (-9.6, 10), (-7.6, 14)],
    "sued": [S, (-16, -5), (-12, -10), (-8.6, -14.6), (-7.4, -18)],
    "fels": [S, (-24, 2), (-27, 8), (-26.6, 13.6)],
    "wald": [S, (-23, -4), (-26, -10), (-25.2, -16)],
    "burg": [S, (-19.4, 3.5), (-20, 7)],
}
# Lichtungen, die Bewuchs und Gelände frei lassen: Art, Ort, Straße und das letzte Stück über die Wiese
PLAETZE = {
    "w1": ("wiese", (-10.4, 3.4), "mitte", 1, [(-10.4, 1.9)]),
    "w2": ("wiese", (-10.6, -4), "mitte", 2, [(-8.2, -3), (-9, -5.6), (-10.6, -5.7)]),
    "w3": ("wiese", (-27, -1.6), "fels", 1, [(-24.6, -1.6), (-25.4, -3.3), (-27, -3.3)]),
    "w4": ("wiese", (-19.5, -5.4), "sued", 1, [(-17, -7), (-19.5, -7.1)]),
    "w5": ("wiese", (-14.4, -13.6), "sued", 2, [(-12.3, -13), (-12.9, -15.2), (-14.4, -15.3)]),
    "w6": ("wiese", (-31, 3.4), "fels", 1, [(-28, 1.4), (-31, 1.6)]),
    "w7": ("wiese", (-29.6, -9.4), "wald", 2, [(-27.6, -11), (-29.6, -11.1)]),
    "h1": ("wald", (-22.3, -18.4), "wald", 3, [(-24, -19.4), (-22.3, -20.1)]),
    "h2": ("wald", (-10.4, -18.6), "sued", 4, [(-8.4, -20), (-10.4, -20.3)]),
    "h3": ("wald", (-9.4, 17), "nord", 3, [(-9.4, 15.2)]),
    "f1": ("fels", (-27, 16.4), "fels", 3, [(-27, 14.6)]),
    "f2": ("fels", (-18.5, 18), "nord", 1, [(-14.4, 9), (-16, 14), (-18.5, 16.2)]),
    "g1": ("grenze", (-4.6, 8.8), "nord", 2, [(-7, 7.6), (-4.6, 7.1)]),
    "g2": ("grenze", (-4.6, 1.6), "mitte", 2, [(-4.6, -.2)]),
    "g3": ("grenze", (-4.8, -9), "sued", 2, [(-8, -10.6), (-4.8, -10.8)]),
}
HAEUSER = [((-15.6, 8), .2), ((-23.6, 5.2), -.25), ((-14.6, -2.4), .3)]   # erscheinen, wenn das Dorf wächst
GERDA = [((22, 5), .3), ((24.6, -2.2), -.2), ((19.4, -2.2), -.1), ((29.6, -1.4), .15), ((32.6, 3), -.2)]
GRENZTUERME = {"k1": (4.8, 8.8), "k2": (4.8, 1.4), "k3": (4.8, -9.2), "k4": (15.6, 9.4), "k5": (14.6, -8.6)}
# Mitte und Halbachsen
WAELDER = [(-31.6, -19.6, 5, 4.4), (-21, -22.6, 4, 1.9), (-11.6, -22.8, 4.6, 2), (-7.6, 23, 6.6, 4.4), (-34, 11, 2.6, 4.6), (-12.4, 13, 1.6, 1.1), (-15.6, -8.6, 1.2, .9),
           (9, 24, 6.4, 5), (12.6, 14.6, 2.4, 1.6), (21, 15, 3, 1.9), (33, 14, 2.4, 3.6), (9.8, -4.8, 2, 1.4), (24.6, -9, 2.8, 2.1), (10.4, -18.6, 4.2, 2.4), (29.6, -19, 5.4, 3.8), (16.6, 4.8, 1.2, .9)]
FELSEN = [(-30.4, -5.6, 1.1, .9), (8.6, 4.8, 1, .7), (17.6, -13, 1.3, 1), (6.4, 18.4, 1.2, .9), (-3.4, -13.6, 1.3, .8)]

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


def kueste(x):
    """Südlich dieser Linie liegt das Meer."""
    return -26.6 + 3.4 * np.exp(-((x - 19) / 5) ** 2) - 1.4 * np.exp(-((x + 4) / 4) ** 2) + .9 * np.sin(x * .33 + 1) + .5 * np.sin(x * .9)


def ellipse(e, x, y):
    """Abstand zum Rand in Einheiten, innen negativ."""
    return (np.hypot((x - e[0]) / e[2], (y - e[1]) / e[3]) - 1) * min(e[2], e[3])


punktfeld = lambda orte: np.min([np.hypot(X - a, Y - b) for a, b in orte], axis=0)
UFER = .3 * rausch(.8, .8, 6) + .12 * rausch(2.2, 2.2, 6)
MEER = Y - kueste(X) + UFER                     # Abstand zum Wasser, im Wasser negativ
DF = np.minimum(MEER, np.min([ellipse(e, X, Y) for e in SEEN], axis=0) + UFER) + 1.2
DW = np.min([nahfeld(k, X, Y) for k in WG.values()], axis=0)
BERG = np.min([ellipse(b, X, Y) for b in BERGE], axis=0) + .7 * rausch(.35, .35, 1) + .25 * rausch(1.1, 1.1, 2)
HOCH = (.5 * rausch(.14, .14, 3) + .1 * rausch(.7, .7, 7)) * weich(1.9, 3.4, punktfeld(FLACH)) * .55
GRAT = 1 - np.abs(rausch(.42, .42, 11)) * 1.5 - .5 * np.abs(rausch(1.1, 1.1, 12))     # scharfe Grate und Rinnen
MASSIV = np.max([b[4] * weich(0, .85, 1 - np.hypot((X - b[0]) / b[2], (Y - b[1]) / b[3])) for b in BERGE], axis=0)
MASSIV *= 1 - weich(-1.2, .2, BERG)
HOCH += MASSIV * (.35 + .8 * GRAT)
HOCH -= 1.15 * (1 - weich(.75, 1.9, DF))


def ablesen(feld, x, y):
    i, j = (x - X0) / SCHRITT, (y - Y0) / SCHRITT
    a, b = min(max(int(i), 0), len(XS) - 2), min(max(int(j), 0), len(YS) - 2)
    s, t = i - a, j - b
    return float((feld[a, b] * (1 - s) + feld[a + 1, b] * s) * (1 - t) + (feld[a, b + 1] * (1 - s) + feld[a + 1, b + 1] * s) * t)


hoehe = lambda x, y: ablesen(HOCH, x, y)
am_berg = lambda x, y: ablesen(BERG, x, y)


def projektion(x, y, z=0):
    n = math.radians(NEIGUNG)
    return [round(KB / 2 + x * EINHEIT, 1), round(KH / 2 - (y * math.cos(n) + z * math.sin(n)) * EINHEIT, 1)]


def masse_schreiben():
    auf = lambda p: projektion(*p, hoehe(*p))
    daten = {
        "breite": KB, "hoehe": KH, "dorfplatz": auf(S), "gerdaburg": auf((GERDABURG[0], GERDABURG[1] - 1.8)),
        "burg": auf(BURG), "gerda": auf(GERDABURG),
        "grenztuerme": {k: auf(p) for k, p in GRENZTUERME.items()},
        "haeuser": [auf(p) for p, _ in HAEUSER],
    }
    text = "// Erzeugt von werkzeuge/karte.py, nicht von Hand ändern. Maße in CSS-Pixeln.\nexport const KARTE = " + json.dumps(daten, separators=(",", ":")) + ";\n"
    (Path(__file__).parent.parent / "js" / "karte.js").write_text(text)
    gelaende_schreiben()


# ---------- Bewuchs ----------
def bewuchs():
    """Orte von Bäumen und Felsen. Außerhalb der Wälder bleibt die Wiese frei, damit dort gebaut werden kann."""
    zufall = random.Random(5)
    vorne = [p for _, p, *_ in PLAETZE.values()] + [p for p, _ in HAEUSER] + list(GRENZTUERME.values())

    def frei(x, y, abstand, w=.8):
        if min(math.hypot(x - a, y - b) for a, b in FLACH) < abstand or ablesen(DF, x, y) < 2 or ablesen(DW, x, y) < w or am_berg(x, y) < .1:
            return False
        # Bäume direkt vor einem Bauplatz würden im Spiel hinter dem Gebäude verschwinden
        return not any(abs(x - a) < 2.1 and -4.2 < y - b < 0 for a, b in vorne)

    baeume, zellen = [], set()
    for _ in range(60000):
        x, y = zufall.uniform(-39, 39), zufall.uniform(-34, 36)
        rand = max(abs(x) - 34, abs(y + .5) - 30)
        d = min(float(ellipse(w, x, y)) for w in WAELDER) + .9 * noise.noise((x * .5, y * .5, 12))
        if max(-d, rand) < zufall.uniform(-.15, .5):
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
        am_hang = -.9 < am_berg(x, y) < .5
        gruppe = min(float(ellipse(f, x, y)) for f in FELSEN) < 0
        ufer = .9 < ablesen(DF, x, y) < 1.6 and ablesen(DW, x, y) > 1
        if ufer and zufall.random() < .5:
            felsen.append((x, y, zufall.uniform(.15, .45)))
        elif am_hang and ablesen(DW, x, y) > 1 and min(math.hypot(x - a, y - b) for a, b in FLACH) > 1.9 and zufall.random() < .45:
            felsen.append((x, y, zufall.uniform(.25, 1.1)))
        elif gruppe and frei(x, y, 1.9):
            felsen.append((x, y, zufall.uniform(.5, 1.7)))
    buesche = []
    for _ in range(900):               # nur am Waldrand
        x, y = zufall.uniform(-36, 36), zufall.uniform(-31, 32)
        if 0 < min(float(ellipse(w, x, y)) for w in WAELDER) < 1.3 and frei(x, y, 2.4):
            buesche.append((x, y, zufall.uniform(.22, .42)))
    halme = [(x, y) for x, y in ((zufall.uniform(-37, 37), zufall.uniform(-30, 33)) for _ in range(20000)) if frei(x, y, 1.2, .5)]
    return baeume, felsen, buesche, halme


# ---------- Gelände für das Spiel ----------
ZELLE = 20                         # CSS-Pixel


def gelaende_schreiben():
    """Teilt die Karte in Zellen: Was ist begehbar, wo darf gebaut werden, wie weit ist es zu Wald, Fels und Wasser?"""
    spalten, zeilen = KB // ZELLE, KH // ZELLE
    px, py = np.meshgrid((np.arange(spalten) + .5) * ZELLE, (np.arange(zeilen) + .5) * ZELLE)
    ab = np.vectorize(ablesen, excluded=[0])
    n = math.radians(NEIGUNG)
    x, y = (px - KB / 2) / EINHEIT, (KH / 2 - py) / EINHEIT / math.cos(n)
    flach = y.copy()
    for _ in range(4):               # die Höhe verschiebt den Bodenpunkt im Bild
        y = flach - ab(HOCH, x, y) * math.tan(n)
    wasser, berg, weg, hoch = (ab(f, x, y) for f in (DF, BERG, DW, HOCH))
    baeume, felsen, _, _ = bewuchs()
    bx, by = np.array([b[:2] for b in baeume]).T
    dx, dy = bx - x[..., None], by - y[..., None]
    zum_baum = np.sort(np.hypot(dx, dy), axis=-1)
    davor = ((np.abs(dx) < 1.8) & (dy < 0) & (dy > -3.4)).any(-1)          # Bäume, die das Gebäude verdecken müssten
    fx, fy = np.array([f[:2] for f in felsen if f[2] > .45]).T
    zum_stein = np.hypot(fx - x[..., None], fy - y[..., None]).min(-1)
    # Einzelne Felsen und kleine Gehölze geben weniger her als ein Gebirge oder ein großer Wald.
    zum_fels = np.minimum(berg, 4 + np.min([ellipse(e, x, y) for e in FELSEN], axis=0))
    # Hinter einem Berg wäre das Gebäude nicht zu sehen.
    verdeckt = np.max([ab(HOCH, x, y - k) - hoch - k * .9 for k in np.arange(1, 8, .5)], axis=0) > 0
    zum_hof = np.min([np.hypot(x - a, y - b) for a, b in HOEFE if (a, b) != S], axis=0)
    # Auch der Bergfried verdeckt, was hinter ihm steht.
    verdeckt |= np.any([(np.abs(x - a) < 3) & (y > b) & (y < b + 5.2) for a, b in (BURG, GERDABURG)], axis=0)
    zum_brunnen = np.hypot(x - S[0], y - S[1])
    boden = np.full(x.shape, 2)                                            # 2 Wiese ohne Bauland
    boden[zum_baum[..., 0] < .8] = 1                                       # 1 Wald, nur langsam zu durchqueren
    boden[weg < .5] = 4                                                    # 4 Straße
    boden[(wasser < 1.4) | (berg < .1) | (zum_hof < 1.1)] = 0              # 0 unpassierbar
    bauland = (wasser > 2.5) & (berg > 1.2) & (zum_baum[..., 0] > 1.7) & ~davor & (zum_stein > 1.5) & (weg > 1.05) & ~verdeckt \
        & (zum_hof > 3) & (zum_brunnen > 2.6) & (px > 80) & (px < KB - 80) & (py > 130) & (py < KH - 60)
    boden[bauland] = 3                                                     # 3 Bauland
    zeichen = "0123456789abcdefghijklmnopqrstuvwxyz"
    fern = lambda d: "".join(zeichen[int(min(35, max(0, round(v * 2))))] for v in d.ravel())   # halbe Einheiten
    daten = {
        "zelle": ZELLE, "spalten": spalten, "zeilen": zeilen, "einheit": EINHEIT, "tiefe": round(math.cos(n), 3),
        "boden": "".join(str(v) for v in boden.ravel()),
        "wald": fern(zum_baum[..., 40]), "fels": fern(zum_fels), "wasser": fern(wasser - 1.2),
    }
    text = "// Erzeugt von werkzeuge/karte.py, nicht von Hand ändern. Zellen zeilenweise ab links oben, Abstände in halben Einheiten.\nexport const GELAENDE = " + json.dumps(daten, separators=(",", ":")) + ";\n"
    (Path(__file__).parent.parent / "js" / "gelaende.js").write_text(text)


def karte_rendern(ziel, breite, proben):
    leeren()
    zufall = random.Random(6)
    auf = lambda x, y, d=0: (x, y, hoehe(x, y) + d)
    ton = lambda *c: [np.array(lin(h)[:3]) for h in c]
    if bau.winter:
        gras1, gras2, gras3, erde, sand, felsf, felsd, tief = ton("#c9d4de", "#e2e9ee", "#cfd3cf", "#8f8171", "#b9c3c8", "#77797c", "#55585d", "#20405a")
    else:
        gras1, gras2, gras3, erde, sand, felsf, felsd, tief = ton("#4a5e26", "#6f7f35", "#8a8a43", "#8a6b43", "#b9a271", "#9c9582", "#5a5348", "#17414f")
    f = np.broadcast_to(gras1, (*X.shape, 3))
    misch = lambda f, c, t: f + (c - f) * np.clip(t, 0, 1)[..., None]
    f = misch(f, gras2, .5 + .5 * rausch(.5, .5, 0) + .3 * rausch(2.7, 2.7, 4))
    f = misch(f, gras3, rausch(.23, .23, 9))
    f = misch(f, erde, .7 * (1 - weich(.12, .5, DW + .22 * rausch(1.9, 1.9, 2))))
    f = misch(f, erde, .65 * (1 - weich(1.2, 2.0, punktfeld(HOEFE) + .5 * rausch(1.3, 1.3, 5))))
    f = misch(f, sand, 1 - weich(1.1, np.where(MEER < 4, 2.6, 1.8), DF + .3 * rausch(1.4, 1.4, 8)))
    f = misch(f, tief, 1 - weich(-1.6, .7, DF))
    gx, gy = np.gradient(HOCH, SCHRITT)
    steil = np.abs(gx) + np.abs(gy)
    fels_t = misch(np.broadcast_to(felsf, f.shape), felsd, .15 + .75 * weich(.7, 2, steil) + .7 * rausch(.9, 2.6, 13))
    if bau.winter:                  # Schnee bleibt nur auf flacheren Stellen liegen
        fels_t = misch(fels_t, gras2, 1 - weich(.7, 1.5, steil + .5 * rausch(1.6, 1.6, 14)))
    f = misch(f, fels_t, 1 - weich(-.7, -.1, BERG + .3 * rausch(1.6, 1.6, 15)))
    nx, ny = X.shape
    me = bpy.data.meshes.new("boden")
    k = np.arange(nx * ny).reshape(nx, ny)
    flaechen = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4)
    me.from_pydata(np.stack([X, Y, HOCH], -1).reshape(-1, 3).tolist(), [], flaechen.tolist())
    me.polygons.foreach_set("use_smooth", [True] * len(flaechen))
    me.color_attributes.new("ton", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.dstack([f, np.ones(X.shape)]).ravel().tolist())
    me.materials.append(material("boden", "#d2d2d2", "#ffffff", korn=9, bump=.4 if bau.winter else .9))
    setze(me, (0, 0, 0))
    wasserflaeche([(X0, Y0, -.62), (X1, Y0, -.62), (X1, Y1, -.62), (X0, Y1, -.62)], .72)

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
