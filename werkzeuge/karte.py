"""Spielkarte ohne Gebäude und die Maße dazu.
Aufruf: python karte.py                                    schreibt js/karte.js und js/gelaende.js
        python karte.py zielordner [winter]                zeichnet karte-sommer.png oder karte-winter.png
        python karte.py zielordner [winter] probe=x,y,b,h  zeichnet nur einen Ausschnitt (CSS-Pixel)"""
import json
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector, noise
from PIL import Image
from scipy import ndimage

import bau
import comic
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
GERDA = [((22, 5), .3), ((24.6, -2.2), -.2), ((19.4, -2.2), -.1), ((29.6, -1.4), .15), ((32.6, 3), -.2)]     # ebenso in Gerdas Dorf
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
        "gerdahaeuser": [auf(p) for p, _ in GERDA],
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


# ---------- Zeichnen ----------
FEIN, MAL = 1.5, 2                 # Bildpunkte je CSS-Pixel und Überabtastung
SPALTEN, ZEILEN = 3, 2             # Kacheln, siehe js/spiel.js
WIESE = {
    "sommer": dict(gras=("#93d64c", "#a8e257", "#80c943"), weg="#f7d694", wegrand="#dfae65", strand="#ffe6a6", nass="#eec07a", schaum="#ffffff",
                   wasser=("#66d6ea", "#36b8e2", "#2198d6"), welle="#b9f1f8", fels="#b9b5d2", felsrand="#9a94bd"),
    "winter": dict(gras=("#cbdefc", "#e2eeff", "#b1ccf7"), weg="#cfc6e6", wegrand="#a9a3d4", strand="#f8fbff", nass="#b9dcf8", schaum="#ffffff",
                   wasser=("#8fe3f7", "#4fbfee", "#2f97de"), welle="#e4fbff", fels="#b7bfe4", felsrand="#949ccc"),
}
RAU = {name: rausch(*z) for name, z in {"gross": (.2, .2, 30), "mittel": (.55, .55, 31), "fein": (1.9, 1.9, 2), "welle": (.5, 2.6, 33), "luecke": (.8, .8, 34)}.items()}
DHOF = punktfeld(HOEFE)
FLACHLAND = HOCH - MASSIV * (.35 + .8 * GRAT)          # Die Berge stehen als eigene Gipfel auf der Karte.


def gelaendefarbe(jahr):
    """Farbflächen mit klaren Rändern, für jeden Bildpunkt aus den Geländefeldern bestimmt."""
    w = {k: [farbe(x) for x in v] if isinstance(v, tuple) else farbe(v) for k, v in WIESE[jahr].items()}

    def boden(d, wo):
        p = d["ort"][wo]
        ij = np.stack([(p[:, 0] - X0) / SCHRITT, (p[:, 1] - Y0) / SCHRITT])
        q = lambda feld: ndimage.map_coordinates(feld, ij, order=2, mode="nearest")
        gross, mittel, fein, welle, luecke = (q(RAU[k]) for k in ("gross", "mittel", "fein", "welle", "luecke"))
        wasser, weg, hof, berg = q(DF), q(DW), q(DHOF), q(BERG)
        f = np.empty((len(p), 3), np.float32)
        f[:] = w["gras"][0]
        g = gross + .35 * mittel
        f[g > .16] = w["gras"][1]
        f[g < -.2] = w["gras"][2]
        s = np.minimum(weg + .16 * mittel + .05 * fein, .42 + (hof + .35 * mittel - 1.45))
        f[s < .56] = w["wegrand"]
        f[s < .46] = w["weg"]
        f[(s < .3) & (fein > .3)] = w["wegrand"]
        u = wasser + .12 * fein
        f[u < 1.95] = w["strand"]
        f[u < 1.5] = w["nass"]
        f[u < 1.32] = w["schaum"]
        f[u < 1.2] = w["wasser"][0]
        f[(u < 1.0) & (u > .93)] = w["schaum"]
        f[u < .62] = w["wasser"][1]
        f[u < -.35] = w["wasser"][2]
        f[(u < .5) & (np.abs(welle) < .035) & (luecke > .12)] = w["welle"]
        f[berg + .2 * mittel < .1] = w["felsrand"]
        f[berg + .2 * mittel < -.05] = w["fels"]
        return f
    return boden


def szene():
    comic.leeren()
    zufall, jahr = random.Random(6), "winter" if bau.winter else "sommer"
    flach = lambda x, y: ablesen(FLACHLAND, x, y)
    auf = lambda x, y, d=0: (x, y, flach(x, y) + d)
    nx, ny = X.shape
    me = bpy.data.meshes.new("boden")
    k = np.arange(nx * ny).reshape(nx, ny)
    flaechen = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4)
    me.from_pydata(np.stack([X, Y, FLACHLAND], -1).reshape(-1, 3).tolist(), [], flaechen.tolist())
    me.polygons.foreach_set("use_smooth", [True] * len(flaechen))
    me.color_attributes.new("kenn", "FLOAT_COLOR", "POINT").data.foreach_set("color", np.tile([1.0, 0, 0, 1], nx * ny))
    me.materials.append(comic.werkstoff())
    setze(me, (0, 0, 0))

    for ort, ton, saat in ((BURG, ROT, 2), (GERDABURG, LILA, 4)):
        bergfried(ton).objekt(auf(*ort))
        mauer(ort, flach, saat)
    brunnen(auf(S[0] - .4, S[1] + 1.2))

    # Berge aus einzelnen Gipfeln, in der Mitte am höchsten
    gipfelnetze = [gipfel(f"gipfel{i}", i + 1, t).netz() for i, t in enumerate(("stein", "hellstein", "stein", "#bdb8d8"))]
    for mx, my, a, c, h in BERGE:
        gesetzt = []
        for _ in range(900):
            w, q = zufall.uniform(0, math.tau), math.sqrt(zufall.random())
            x, y = mx + math.cos(w) * q * a, my + math.sin(w) * q * c
            hoch = h * (1 - .72 * q * q) * zufall.uniform(.8, 1.15)
            r = .5 + hoch * .36
            if am_berg(x, y) > -r * .45 or any(math.hypot(x - u, y - v) < (r + s) * .52 for u, v, s in gesetzt):
                continue
            gesetzt.append((x, y, r))
            setze(zufall.choice(gipfelnetze), auf(x, y, -.1), zufall.uniform(0, 6.3), (r * 1.25, r * 1.25, hoch * 1.05))

    tannen = [tanne(f"tanne{i}", i).netz() for i in range(4)]
    kronen = ("#7fc3e6", "#8fd3dc", "#a9a6ea") if bau.winter else ("laub", "laub2", "laub3")
    laub = [laubbaum(f"laub{i}", i + 20, t).netz() for i, t in enumerate(kronen)]
    steine = [fels(f"fels{i}", i + 1, ("stein", "hellstein")[i % 2]).netz() for i in range(4)]
    baeume, felsen, buesche, halme = bewuchs()
    gesetzt = {}
    for x, y, nadel, w, g, n in baeume:                 # Große Kronen verdecken einander, dicht gedrängte Bäume entfallen.
        art, g = tannen if nadel else laub, g * 1.38
        zelle = (round(x / 1.2), round(y / 1.2))
        if any(math.hypot(x - u, y - v) < .98 for i in (-1, 0, 1) for j in (-1, 0, 1) for u, v in gesetzt.get((zelle[0] + i, zelle[1] + j), ())):
            continue
        gesetzt.setdefault(zelle, []).append((x, y))
        setze(art[n % len(art)], auf(x, y, -.05), w, g)
    for x, y, g in buesche:
        setze(zufall.choice(laub), auf(x, y, -.32 * g), zufall.uniform(0, 6), g * 1.15)
    for x, y, g in felsen:
        setze(zufall.choice(steine), auf(x, y, -.05), zufall.uniform(0, 6), g * 1.15)

    # Grasbüschel und Blumen, im Winter Schneewehen
    netze = []
    for i in range(4):
        b = Bau(f"halm{i}", i)
        if bau.winter:
            b.teil([(-.3, 0, .01), (-.14, -.02, .1), (.05, -.02, .13), (.3, 0, .02), (.04, -.02, .07), (-.13, -.02, .04)], [(0, 1, 2, 3, 4, 5)[::-1]], "#a9c8f4", GLUT | STILL)
        else:
            for dx, h, k in ((-.1, .2, -.09), (0, .3, .0), (.1, .2, .09)):
                b.teil([(dx - .035, 0, 0), (dx + .035, 0, 0), (dx + k, 0, h)], [(0, 1, 2)], "#5fae36", GLUT | STILL)
        netze.append(b.netz())
    blumen = []
    for i, t in enumerate(("#ffffff", "#ffd94a", "#ff8fb2", "#8f7bf0")):
        b = Bau(f"blume{i}", i)
        for dx, dy in ((0, 0), (.24, .1), (.1, -.16)):
            b.kugel((dx, dy, .1), (.075, .075, .05), t, 6, merkmal=GLUT | STILL)
        blumen.append(b.netz())
    for i, (x, y) in enumerate(halme[::20 if bau.winter else 15]):
        setze(netze[i % 4], auf(x, y), 0, zufall.uniform(.9, 1.4))
    if not bau.winter:
        for x, y in halme[3::46]:
            setze(zufall.choice(blumen), auf(x, y), zufall.uniform(0, 6), zufall.uniform(.8, 1.2))
    return jahr


def ausschnitt(jahr, x, y, b, h, rand=16):
    """Zeichnet ein Stück der Karte, Lage und Größe in CSS-Pixeln."""
    px = FEIN * MAL
    r = rand / px
    n = math.cos(math.radians(NEIGUNG))
    mitte = ((x + b / 2 - KB / 2) / EINHEIT, (KH / 2 - y - h / 2) / EINHEIT / n, 0)
    d = comic.rohdaten(round((b + 2 * r) * px), round((h + 2 * r) * px), (b + 2 * r) / EINHEIT, mitte, NEIGUNG)
    bild, alpha = comic.zeichnen(d, jahr, 1.3 * px, .8 * px, schnee=.8, boden=gelaendefarbe(jahr))
    return comic.verkleinern(bild[rand:-rand, rand:-rand], alpha[rand:-rand, rand:-rand], MAL)


if __name__ == "__main__":
    if len(sys.argv) == 1:
        masse_schreiben()
    else:
        bau.winter = "winter" in sys.argv
        ziel = Path(sys.argv[1])
        ziel.mkdir(parents=True, exist_ok=True)
        jahr = szene()
        probe = next((a[6:] for a in sys.argv if a.startswith("probe=")), None)       # probe=x,y,b,h: nur ein Ausschnitt zum Ansehen
        if probe:
            ausschnitt(jahr, *map(int, probe.split(","))).save(ziel / f"probe-{jahr}.png")
        else:
            b, h = KB / SPALTEN, KH / ZEILEN
            aus = Image.new("RGB", (round(KB * FEIN), round(KH * FEIN)))
            for i in range(SPALTEN * ZEILEN):
                x, y = i % SPALTEN * b, i // SPALTEN * h
                aus.paste(ausschnitt(jahr, x, y, b, h), (round(x * FEIN), round(y * FEIN)))
            aus.save(ziel / f"karte-{jahr}.png")
