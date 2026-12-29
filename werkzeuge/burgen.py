"""Die vier Burgen: die eigene aus grauem Stein und je eine für Gerda, Ferdl und Franzi.
Ursprung ist der Bodenpunkt der Burg, das Tor zeigt nach vorn (-y). Grundfläche höchstens 5 mal 3,8 Einheiten, siehe karte.py.
Eine Funktion je Burg, der erste Wert ist die Farbe von Fahnen und Tüchern."""
import math

from mathutils import Matrix, Vector, noise

from bau import *

ROT = "#c62c1c"
drehz = lambda w: Matrix.Rotation(w, 3, "Z")


def tuch(farbe): return material("tuch" + farbe, farbe, farbe, korn=3)
def grau(): return material("mauergrau", "#86868a", "#b9b7b0", korn=4, bump=.5)
def fuge(): return material("fuge", "#5b5852", "#6d6960", korn=6)
def pflaster(): return material("pflaster", "#8b8374", "#a79d89", korn=9)
def feldstein(): return material("feldstein", "#b99f73", "#e0cb9c", korn=4, bump=.5)
def moos(): return material("moosdach", "#3f7a2c", "#6da63c", korn=5)
def efeu(): return material("efeu", "#2c6a24", "#5c9a34", korn=9)
def klinker(): return material("klinker", "#9c4a34", "#c06a48", korn=4, bump=.4)
def kalk(): return material("kalkstein", "#d3cab4", "#eee6d2", korn=4)
def blaudach(): return material("blaudach", "#24528e", "#3c7cc0", korn=5)
def basalt(): return material("basalt", "#565260", "#7d7682", korn=4, bump=.6)
def pfahl(): return material("pfahl", "#6b4020", "#97602f", korn=5, streck=(1, 1, 5))
def hirn(): return material("hirnholz", "#c08e52", "#deb676", korn=9)


# ---------- Bauteile ----------
def fahne(b, x, y, z, farbe, g=1.0, lang=1.1):
    b.balken((x, y, z), (x, y, z + lang * g), .06, balken())
    b.kugel((x, y, z + lang * g), (.06, .06, .06), gold(), 6)
    p, f = [], []
    for i in range(13):
        t = i / 12
        q = .1 * math.sin(t * 7) * t * g
        p += [(x + .03 + t * .85 * g, y + q, z + (lang - .04 - .05 * t) * g), (x + .03 + t * .85 * g, y + q, z + (lang - .5 + .05 * t) * g)]
        if i:
            f.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    b.teil(p, f, tuch(farbe), 0)


def behang(b, x, y, z, farbe, breit=.34, lang=.7):
    """Tuch an der Wand, unten spitz, oben eine Stange."""
    b.balken((x - breit * .62, y, z), (x + breit * .62, y, z), .05, balken())
    q = breit / 2
    b.teil([(x - q, y - .03, z), (x + q, y - .03, z), (x + q, y - .03, z - lang * .8), (x, y - .03, z - lang), (x - q, y - .03, z - lang * .8)], [(4, 3, 2, 1, 0)], tuch(farbe), 0)


def zinnen(b, a, c, z, mat, dick=.24, hoch=.27, abstand=.42):
    a, c = Vector(a), Vector(c)
    n = max(2, round((c - a).length / abstand))
    w = math.atan2(c.y - a.y, c.x - a.x)
    for i in range(n + 1):
        q = a.lerp(c, i / n)
        b.kasten((q.x, q.y, z + hoch / 2), (abstand * .58, dick, hoch), mat, drehz(w), .12)


def wand(b, a, c, h, mat, dick=.36, lage=.22, lang=.38, krone=True):
    """Gerade Mauer aus versetzten Steinen."""
    a, c = Vector(a), Vector(c)
    w, L, n = math.atan2(c.y - a.y, c.x - a.x), (c - a).length, round(h / lage)
    b.kasten((*((a + c) / 2), h / 2), (L, dick * .8, h), fuge(), drehz(w), 0)
    for k in range(n):
        m = max(1, round(L / lang))
        for i in range(m + k % 2):
            t0, t1 = max(0, (i - k % 2 * .5) / m), min(1, (i + 1 - k % 2 * .5) / m)
            q = a.lerp(c, (t0 + t1) / 2)
            b.kasten((q.x, q.y, (k + .5) * h / n), (L * (t1 - t0) - .025, dick, h / n - .02), mat, drehz(w), .17)
    if krone:
        b.kasten((*((a + c) / 2), h + .03), (L, dick * 1.25, .08), mat, drehz(w), .05)
        zinnen(b, a, c, h + .06, mat, dick * .75)


def scharte(b, x, y, z, w=0, licht=False, g=1.0):
    """Schießscharte oder leuchtendes Fenster, w: Richtung, in die es zeigt (0 = nach vorn)"""
    b.kasten((x, y, z), ((.2 if licht else .11) * g, .1, (.3 if licht else .4) * g), glut() if licht else dunkel(), drehz(w), 0)
    if licht:
        r = drehz(w)
        for dx, dz, bx, bz in ((0, .19, .32, .07), (0, -.19, .32, .07), (0, 0, .035, .3)):
            b.kasten(Vector((x, y, z)) + r @ Vector((dx * g, -.03, dz * g)), (bx * g, .1, bz * g), balken(), r, 0)


def eckturm(b, x, y, w, d, h, mat, ecke=None, krone=True, lage=.22):
    """Viereckiger Turm. ecke: Material der Eckquader"""
    b.kasten((x, y, h / 2), (w - .08, d - .08, h), fuge(), streu=0)
    n = round(h / lage)
    for k in range(n):
        z, s = (k + .5) * h / n, h / n - .02
        for sx in (-1, 1):
            for sy in (-1, 1):
                gross = k % 2
                b.kasten((x + sx * (w / 2 - (.15 if gross else .1)), y + sy * (d / 2 - (.1 if gross else .15)), z), (.3 if gross else .2, .2 if gross else .3, s), ecke or mat, streu=.14)
        for seite, L in ((0, w), (1, d)):
            rand = (.3 if k % 2 else .2) if seite == 0 else (.2 if k % 2 else .3)
            innen = L - 2 * rand
            m = max(1, round(innen / .34)) + k % 2
            for i in range(m):
                q = -innen / 2 + (i + .5) * innen / m
                for s2 in (-1, 1):
                    ort = (x + q, y + s2 * (d / 2 - .07), z) if seite == 0 else (x + s2 * (w / 2 - .07), y + q, z)
                    b.kasten(ort, (innen / m - .025, .14, s) if seite == 0 else (.14, innen / m - .025, s), mat, streu=.17)
    if krone:                       # auskragender Rand auf kleinen Konsolen
        kr = ecke or mat
        for i in range(round(w / .3)):
            for s in (-1, 1):
                b.kasten((x + (i + .5) * .3 - round(w / .3) * .15, y + s * (d / 2 + .05), h - .1), (.13, .16, .18), kr)
        b.kasten((x, y, h + .06), (w + .26, d + .26, .16), kr, streu=.04)
        b.kasten((x, y, h + .15), (w - .1, d - .1, .04), brett(), streu=0)
        W, D = w / 2 + .03, d / 2 + .03
        for L, quer in ((W, False), (D, True)):      # die Ecksteine gehören zur Vorder- und Rückseite
            m = max(2, round(2 * L / .42))
            for i in range(1 if quer else 0, m if quer else m + 1):
                q = -L + 2 * L * i / m
                for s in (-1, 1):
                    b.kasten((x + s * W, y + q, h + .27) if quer else (x + q, y + s * D, h + .27), (.2, .24, .27) if quer else (.24, .2, .27), kr)


def rundturm(b, x, y, r, h, mat, krone=True, bauch=1.0):
    """Runder Turm, bauch über 1: unten breiter"""
    b.rohr((x, y, 0), (x, y, h), r * .94 * bauch, r * .94, fuge(), 20)
    n = max(10, round(r * 20))
    mauerring(b, r * .95 * bauch, r * .95, 0, h, mat, round(h / .21), n, x, y)
    if krone:
        mauerring(b, r * 1.1, r * 1.1, h - .02, h + .2, mat, 1, n, x, y)
        b.rohr((x, y, h), (x, y, h + .1), r, r, brett(), 20)
        m = max(6, round(r * 12))
        for j in range(m):
            a = j * math.tau / m
            b.kasten((x + math.cos(a) * r * 1.12, y + math.sin(a) * r * 1.12, h + .32), (.18, r * 1.12 * math.tau / m * .58, .27), mat, drehz(a), .12)


def kegeldach(b, x, y, z, r, h, mat, schief=(0, 0), wechsel=None):
    """Rundes Spitzdach aus dicken Schindeln. schief: Versatz der Spitze, wechsel: zweites Material für Streifen"""
    n, steil = max(4, round(h / .24)), math.atan2(h, r)
    lang = math.hypot(r, h) / n
    b.rohr((x, y, z), (x + schief[0] * .95, y + schief[1] * .95, z + h * .95), r * .93, .03, mat, 16, 0)
    for i in range(n):
        t = i / n
        q, m = r * (1 - t) + .02, max(6, round((r * (1 - t)) * 16))
        if wechsel:
            m = 16
        for j in range(m):
            a = (j + (0 if wechsel else i % 2 * .5)) * math.tau / m
            b.kasten((x + schief[0] * t + math.cos(a) * q * .97, y + schief[1] * t + math.sin(a) * q * .97, z + t * h + lang * .3), (lang * 1.25, q * math.tau / m * 1.02 + .015, .07),
                     wechsel if wechsel and j // 2 % 2 else mat, drehz(a) @ Matrix.Rotation(steil - .1, 3, "Y"), .12)
    return x + schief[0], y + schief[1], z + h


def zeltdach(b, x, y, z, w, d, h, mat):
    """Vierseitiges Spitzdach aus Schindeln"""
    n = max(4, round(h / .24))
    b.teil([(x - w / 2, y - d / 2, z), (x + w / 2, y - d / 2, z), (x + w / 2, y + d / 2, z), (x - w / 2, y + d / 2, z), (x, y, z + h)],
           [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], mat, 0)
    for s in range(4):
        breit, tief = (w, d) if s % 2 == 0 else (d, w)
        steil, lang, r = math.atan2(h, tief / 2), math.hypot(h, tief / 2) / n, drehz(s * math.pi / 2)
        for i in range(n):
            t = (i + .45) / n
            B = breit * (1 - t) + .06
            m = max(1, round(B / .26))
            for j in range(m):
                q = r @ Vector((-B / 2 + (j + .5) * B / m, -tief / 2 * (1 - t) - .02, 0))
                b.kasten((x + q.x, y + q.y, z + h * t + .02), (B / m - .02, lang * 1.25, .07), mat, r @ Matrix.Rotation(steil - .1, 3, "X"), .12)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.balken((x + sx * w / 2, y + sy * d / 2, z + .04), (x, y, z + h + .04), .09, mat)
    b.kugel((x, y, z + h + .06), (.09, .09, .11), gold(), 8)


def torbogen(b, x, y, breit, hoch, rahmen, gitter=True):
    """Offenes Tor mit Rundbogen, y: vordere Wandfläche. Dunkler Durchgang, Keilsteine, halb hochgezogenes Fallgitter"""
    r, gerade = breit / 2, hoch - breit / 2
    rand = [(x - r, y - .03, .0), (x + r, y - .03, .0)] + [(x + math.cos(a) * r, y - .03, gerade + math.sin(a) * r) for a in [i * math.pi / 10 for i in range(11)]]
    b.teil(rand, [tuple(range(len(rand)))], dunkel(), 0)
    for i in range(9):
        a = (i + .5) * math.pi / 9
        b.kasten((x + math.cos(a) * (r + .08), y - .05, gerade + math.sin(a) * (r + .08)), (.2, .16, (r + .08) * math.pi / 9 * .92), rahmen, Matrix.Rotation(-a, 3, "Y"), .15)
    for s in (-1, 1):
        for k in range(max(1, round(gerade / .22))):
            b.kasten((x + s * (r + .08), y - .05, (k + .5) * .22), (.2, .16, .2), rahmen, streu=.15)
    if gitter:
        for i in range(5):
            q = -r + (i + .5) * breit / 5
            oben = gerade + math.sqrt(max(0, r * r - q * q))
            b.balken((x + q, y - .06, gerade * .75), (x + q, y - .06, oben), .045, eisen())
        for z in (gerade * .95, gerade + r * .45):
            b.balken((x - r * .9, y - .06, z), (x + r * .9, y - .06, z), .04, eisen())


def hof(b, w, d, y, mat):
    b.kasten((0, y, .02), (w, d, .05), mat, streu=0)


# ---------- Eigene Burg: klassisch, grauer Stein, alles mit Zinnen ----------
def burg_eigen(farbe=ROT, saat=2):
    b, g = Bau("burg-eigen", saat), grau()
    hof(b, 4.2, 3.0, .45, pflaster())
    vorn, hinten, X = -.95, 2.0, 2.0
    wand(b, (-X, hinten), (X, hinten), 1.45, g)
    for s in (-1, 1):
        wand(b, (s * X, vorn), (s * X, hinten), 1.25, g)
        wand(b, (s * .5, vorn), (s * X, vorn), 1.1, g)
        rundturm(b, s * X, hinten, .5, 2.3, g)
        rundturm(b, s * X, vorn, .5, 1.75, g)
        scharte(b, s * X, vorn - .5, 1.05)
        scharte(b, s * X, hinten - .5, 1.75)
        scharte(b, s * 1.2, vorn - .17, .62)
    # Torhaus zwischen zwei schlanken Türmen
    eckturm(b, 0, vorn - .05, 1.0, .75, 1.55, g)
    torbogen(b, 0, vorn - .44, .6, .95, g)
    behang(b, 0, vorn - .47, 1.5, farbe, .3, .36)
    # Bergfried und Palas
    eckturm(b, .45, 1.15, 1.35, 1.2, 3.5, g)
    for x, z, l in ((.2, 2.9, True), (.72, 2.9, True), (.45, 2.1, False)):
        scharte(b, x, .52, z, licht=l)
    scharte(b, 1.15, 1.1, 2.7, math.pi / 2)
    eckturm(b, -.85, 1.2, 1.25, .95, 1.95, g)
    for x in (-1.12, -.62):
        scharte(b, x, .7, 1.45, licht=True)
    fahne(b, .45, 1.15, 3.6, farbe, 1.25)
    fahne(b, -X, vorn, 1.8, farbe, .8)
    fahne(b, X, vorn, 1.8, farbe, .8)
    behang(b, .45, .5, 1.78, farbe, .42, .75)
    return b


# ---------- Gerda: rund, gemütlich, heller Feldstein, Moosdächer, Efeu ----------
def burg_gerda(farbe="#2f7d2a", saat=4):
    b, f = Bau("burg-gerda", saat), feldstein()
    hof(b, 3.8, 2.6, .5, pflaster())
    # niedrige Mauer im Bogen
    ecken = [(-.55, -1.05), (-1.35, -.95), (-1.95, -.35), (-2.05, .6), (-1.6, 1.6), (-.6, 2.0), (.6, 2.0), (1.6, 1.6), (2.05, .6), (1.95, -.35), (1.35, -.95), (.55, -1.05)]
    for i, (p, q) in enumerate(zip(ecken, ecken[1:])):
        wand(b, p, q, .8, f, krone=False)
        a, c = Vector((*p, .83 + i % 2 * .02)), Vector((*q, .83 + i % 2 * .02))
        b.kasten((a + c) / 2, ((c - a).length + .1, .5, .12), moos(), drehz(math.atan2(c.y - a.y, c.x - a.x)))
    # dicker Wohnturm: unten Stein, oben Fachwerk, darüber ein tiefes Dach
    x, y = .25, .95
    rundturm(b, x, y, 1.02, 1.75, f, krone=False, bauch=1.08)
    b.rohr((x, y, 1.7), (x, y, 2.8), 1.12, 1.12, putz(), 24, 0)
    for z in (1.74, 2.75):
        b.rohr((x, y, z - .06), (x, y, z + .06), 1.18, 1.18, balken(), 24, 0)
    for i in range(12):
        a = (i + .5) * math.tau / 12
        p = lambda a, z: (x + math.cos(a) * 1.14, y + math.sin(a) * 1.14, z)
        b.balken(p(a, 1.75), p(a, 2.75), .09, balken())
        if i % 3 == 0:
            b.balken(p(a, 1.8), p(a + math.tau / 12, 2.7), .07, balken())
    for a in (-2.09, -1.57, -1.05, -.52):
        scharte(b, x + math.cos(a) * 1.13, y + math.sin(a) * 1.13, 2.2, a + math.pi / 2, True)
    kegeldach(b, x, y, 2.76, 1.3, 1.6, moos(), (.1, 0))
    fahne(b, x + .1, y, 4.26, farbe, 1.05)
    for k in range(5):              # Schornstein
        b.kasten((x - .62, y - .1, 3.2 + k * .17), (.27, .27, .16), f, streu=.2)
    scharte(b, x - .45, y - 1.0, 1.1, -.42, True)
    scharte(b, x + .5, y - .98, 1.1, .47, True)
    # kleiner Turm links, Torhäuschen
    rundturm(b, -1.5, .35, .52, 1.7, f, krone=False, bauch=1.08)
    kegeldach(b, -1.5, .35, 1.65, .74, .95, moos(), (-.05, 0))
    scharte(b, -1.5, -.17, 1.3, licht=True)
    for s in (-1, 1):
        rundturm(b, s * .62, -1.0, .32, 1.15, f, krone=False)
        kegeldach(b, s * .62, -1.0, 1.1, .48, .62, moos())
    wand(b, (-.4, -1.0), (.4, -1.0), 1.0, f, .4, krone=False)
    b.kasten((0, -1.0, 1.06), (.8, .6, .12), moos())
    torbogen(b, 0, -1.2, .52, .82, kalk(), gitter=False)
    behang(b, -1.5, -.2, 1.05, farbe, .3, .5)
    # Efeu und Blumenkästen
    for i in range(70):
        a, z = b.r.uniform(-1.0, -.2), b.r.uniform(.1, 1.55) ** 1.1
        a += .25 * math.sin(z * 3)
        b.kugel((x + math.cos(a) * 1.08, y + math.sin(a) * 1.08, z), (.1, .1, .09), efeu(), 4, .5, i)
    for i in range(34):
        q = Vector((*ecken[1], 0)).lerp(Vector((*ecken[2], 0)), b.r.random())
        b.kugel((q.x - .16, q.y - .16, b.r.uniform(.25, .85)), (.1, .1, .09), efeu(), 4, .5, i)
    blumen = [material("blume" + c, c, c) for c in ("#d8432f", "#f2c230", "#e58ab0")]
    for u in (-1.35, -1.79):        # Kästen unter den mittleren Fenstern
        w = u + math.pi / 2
        b.kasten((x + math.cos(u) * 1.25, y + math.sin(u) * 1.25, 1.86), (.4, .14, .1), brett(), drehz(w))
        for i in range(5):
            v = drehz(w) @ Vector((-.16 + i * .08, 0, 0))
            b.kugel((x + math.cos(u) * 1.27 + v.x, y + math.sin(u) * 1.27 + v.y, 1.96), (.055, .055, .055), blumen[i % 3], 5)
    for i in range(12):
        s = 1 if i % 2 else -1
        q = (s * (1.0 + i * .055), -1.3 + max(0, i - 6) * .05)
        b.kugel((*q, .1), (.11, .11, .1), efeu(), 5, .5, i)
        b.kugel((q[0], q[1] - .05, .2), (.055, .055, .055), blumen[i % 3], 5)
    return b


# ---------- Ferdl: streng gebaut, Klinker mit hellen Eckquadern, blaue Spitzdächer, wird immer weiter ausgebaut ----------
def burg_ferdl(farbe="#1f66b0", saat=6):
    b, k, e, d = Bau("burg-ferdl", saat), klinker(), kalk(), blaudach()
    hof(b, 4.2, 3.0, .45, pflaster())
    vorn, hinten, X = -.9, 2.0, 1.95
    wand(b, (-X, hinten), (X, hinten), 1.6, k, lage=.18, lang=.3)
    for s in (-1, 1):
        wand(b, (s * X, vorn), (s * X, hinten), 1.4, k, lage=.18, lang=.3)
        wand(b, (s * .5, vorn), (s * X, vorn), 1.2, k, lage=.18, lang=.3)
        eckturm(b, s * X, hinten, .9, .9, 2.5, k, e, krone=False, lage=.18)
        b.kasten((s * X, hinten, 2.52), (1.02, 1.02, .12), e)
        zeltdach(b, s * X, hinten, 2.58, 1.14, 1.14, 1.15, d)
        scharte(b, s * X, hinten - .46, 2.1, licht=True)
        scharte(b, s * 1.12, vorn - .17, .66)
    # vorn links fertig, vorn rechts noch im Bau
    eckturm(b, -X, vorn, .9, .9, 1.9, k, e, krone=False, lage=.18)
    b.kasten((-X, vorn, 1.92), (1.02, 1.02, .12), e)
    zeltdach(b, -X, vorn, 1.98, 1.14, 1.14, 1.05, d)
    scharte(b, -X, vorn - .46, 1.45, licht=True)
    eckturm(b, X, vorn, .9, .9, 1.45, k, e, krone=False, lage=.18)
    for i, (dx, dy) in enumerate(((-.33, -.36), (0, -.36), (.33, -.36), (.36, 0), (.36, .3), (-.33, .33))):
        b.kasten((X + dx, vorn + dy, 1.54), (.28, .18, .17), e if i % 2 else k)
    # Gerüst und Kran
    for x in (X - .62, X + .62):
        for y in (vorn - .62, vorn + .55):
            b.balken((x, y, 0), (x, y, 2.05), .07, brett())
    for z in (.95, 1.75):
        b.balken((X - .7, vorn - .62, z), (X + .7, vorn - .62, z), .06, brett())
        b.balken((X + .62, vorn - .7, z), (X + .62, vorn + .6, z), .06, brett())
        b.kasten((X, vorn - .56, z + .05), (1.3, .2, .05), brett())
    b.balken((X - .62, vorn - .64, .1), (X + .62, vorn - .64, .95), .05, brett())
    m = Vector((X + .05, vorn + .15, 1.45))
    b.balken(m, m + Vector((0, 0, 1.3)), .1, balken())
    arm = m + Vector((-.75, -.5, 1.45))
    b.balken(m + Vector((.35, .23, 1.05)), arm, .09, balken())
    b.balken(m + Vector((0, 0, .7)), m + Vector((-.4, -.27, 1.3)), .06, balken())
    b.balken(arm, arm - Vector((0, 0, .75)), .025, dunkel())
    b.kasten(arm - Vector((0, 0, .85)), (.26, .22, .2), e)
    # Torhaus
    eckturm(b, 0, vorn - .05, 1.15, .8, 1.6, k, e, lage=.18)
    torbogen(b, 0, vorn - .47, .62, .98, e)
    behang(b, 0, vorn - .5, 1.56, farbe, .3, .38)
    # Bergfried mit steilem Dach
    eckturm(b, 0, 1.05, 1.5, 1.25, 3.05, k, e, krone=False, lage=.18)
    for z in (1.95, 3.05):
        b.kasten((0, 1.05, z), (1.62, 1.37, .13), e)
    zeltdach(b, 0, 1.05, 3.12, 1.8, 1.55, 1.45, d)
    for x in (-.42, 0, .42):
        scharte(b, x, .41, 2.5, licht=True)
    behang(b, 0, .36, 1.88, farbe, .42, .6)
    fahne(b, 0, 1.05, 4.5, farbe, 1.05, .95)
    fahne(b, -X, vorn, 3.0, farbe, .7)
    return b


# ---------- Franzi: wilde Räuberburg, Palisaden, dunkler Stein, schiefe Türme, gestreifte Zelte ----------
def burg_franzi(farbe="#e8960c", saat=8):
    b, s, p = Bau("burg-franzi", saat), basalt(), pfahl()
    creme = material("tuchcreme", "#f0dfb8", "#f0dfb8", korn=3)
    hof(b, 3.8, 2.7, .5, material("lehm", "#8a6238", "#a87c4a", korn=7))

    def palisade(a, c, h):
        a, c = Vector((*a, 0)), Vector((*c, 0))
        n = round((c - a).length / .2)
        for i in range(n + 1):
            q, k = a.lerp(c, i / n), h + b.r.uniform(-.14, .14)
            o = q + Vector((b.r.uniform(-.04, .04), b.r.uniform(-.04, .04), k))
            b.rohr(q, o, .115, .11, p, 8, .2)
            b.rohr(o, o + Vector((0, 0, .26)), .11, .012, hirn(), 8)
        for z in (.4, h - .25):
            b.balken(a + Vector((0, -.12, z)), c + Vector((0, -.12, z)), .07, balken())
    L, R, H = (-2.0, -.8), (2.0, -.85), 2.0
    palisade((-2.05, H), (2.05, H - .1), 1.35)
    palisade(L, (-2.05, H), 1.2)
    palisade(R, (2.05, H - .1), 1.2)
    palisade((-.55, -1.05), L, 1.05)
    palisade((.55, -1.05), R, 1.05)

    def ausguck(x, y, h, r, schief, hoch):
        """Plattform auf Stelzen mit gestreiftem Zeltdach"""
        dx, dy = schief
        for sx in (-1, 1):
            for sy in (-1, 1):
                b.balken((x + sx * r * .85, y + sy * r * .85, 0), (x + dx + sx * r * .62, y + dy + sy * r * .62, h + .85), .11, p)
        for z0, z1 in ((.25, h * .9), (h * .9, .25)):
            b.balken((x - r * .85, y - r * .85, z0), (x + dx + r * .7, y + dy - r * .7, z1), .07, balken())
            b.balken((x + r * .85, y - r * .85, z0), (x + dx + r * .7, y + dy + r * .7, z1), .07, balken())
        b.kasten((x + dx, y + dy, h), (r * 2.1, r * 2.1, .1), brett())
        for i in range(6):
            q = -r + (i + .5) * r / 3
            for ort in ((x + dx + q, y + dy - r, h + .2), (x + dx + r, y + dy + q, h + .2), (x + dx - r, y + dy + q, h + .2)):
                b.kasten(ort, (.15, .15, .34 + b.r.uniform(-.06, .06)), brett(), streu=.2)
        return kegeldach(b, x + dx, y + dy, h + .8, r * 1.35, hoch, tuch(farbe), (dx * .9, dy), creme)
    ausguck(-1.85, -.65, 1.45, .46, (-.08, 0), .75)
    ausguck(1.8, 1.5, 2.1, .5, (.12, 0), .85)

    # schiefer Bergfried aus dunklem Stein, jede Lage ein Stück versetzt
    x, y, n = -.35, 1.05, 15
    for i in range(n):
        t = i / n
        r, m = .98 - .2 * t + .05 * math.sin(i * 1.9), 13
        cx, cy = x + .3 * math.sin(t * 2.4), y
        b.rohr((cx, cy, i * .18), (cx, cy, i * .18 + .2), r * .92, r * .92, fuge(), 16, 0)
        for j in range(m):
            a = (j + i % 2 * .5) * math.tau / m
            b.kasten((cx + math.cos(a) * r * .95, cy + math.sin(a) * r * .95, i * .18 + .1), (.24, r * math.tau / m * .95, .175), s, drehz(a + b.r.uniform(-.08, .08)), .22)
    x += .3
    for i in range(16):             # hölzerner Wehrgang
        a = i * math.tau / 16
        b.balken((x + math.cos(a) * .75, y + math.sin(a) * .75, 2.3), (x + math.cos(a) * 1.08, y + math.sin(a) * 1.08, 2.7), .07, balken())
        b.kasten((x + math.cos(a) * 1.08, y + math.sin(a) * 1.08, 2.93 + b.r.uniform(-.04, .04)), (.08, .4, .46), brett(), drehz(a), .2)
    b.rohr((x, y, 2.66), (x, y, 2.74), 1.12, 1.12, brett(), 16)
    for i in range(6):
        a = i * math.tau / 6 + .3
        b.balken((x + math.cos(a) * .85, y + math.sin(a) * .85, 2.7), (x + math.cos(a) * .85, y + math.sin(a) * .85, 3.5), .09, p)
    sp = kegeldach(b, x, y, 3.4, 1.22, 1.25, tuch(farbe), (.22, 0), creme)
    fahne(b, sp[0], sp[1], sp[2] - .1, farbe, .95, .95)
    scharte(b, -.32, .2, 1.75, -.2, True)
    scharte(b, .3, .28, 1.95, .35, True)
    scharte(b, -.3, .1, 1.05, -.1, True)
    # Tor: zwei Pfosten, Querbalken mit Tuch
    for q in (-.42, .42):
        b.rohr((q, -1.12, 0), (q * 1.08, -1.12, 1.5), .15, .13, p, 9)
        b.rohr((q * 1.08, -1.12, 1.5), (q * 1.1, -1.12, 1.8), .13, .015, hirn(), 9)
    b.balken((-.75, -1.12, 1.28), (.75, -1.12, 1.36), .15, p)
    b.kasten((0, -1.02, .5), (.72, .04, 1.0), dunkel(), streu=0)
    for i in range(3):              # ein Torflügel steht offen
        b.kasten((-.42 + math.cos(-1.1) * (.08 + i * .13), -1.18 + math.sin(-1.1) * (.08 + i * .13), .46), (.125, .06, .88), brett(), drehz(-1.1), .2)
    behang(b, 0, -1.22, 1.3, farbe, .5, .42)
    # Schleuder im Hof und Felsbrocken am Fuß der Palisade
    v = Vector((1.05, -.2, 0))
    for q in (-.22, .22):
        b.balken(v + Vector((q, -.3, .1)), v + Vector((q, .4, .1)), .09, brett())
        b.balken(v + Vector((q, -.1, .1)), v + Vector((q, .05, 1.15)), .08, brett())
    b.balken(v + Vector((-.25, .05, 1.1)), v + Vector((.25, .05, 1.1)), .07, balken())
    b.balken(v + Vector((0, -.35, .55)), v + Vector((0, .35, 1.7)), .08, balken())
    b.kugel(v + Vector((0, .36, 1.78)), (.16, .16, .14), schwamm(), 7)
    for q, r, z in (((-1.35, -1.15), .24, 1), ((1.25, -1.2), .27, 2), ((1.62, -1.12), .19, 3), ((-2.3, .5), .28, 4), ((2.3, .3), .25, 5), ((-1.02, -1.2), .15, 6)):
        b.kugel((*q, r * .4), (r, r * .85, r * .9), s, 5, .7, z)
    return b


BURGEN = {"eigen": burg_eigen, "gerda": burg_gerda, "ferdl": burg_ferdl, "franzi": burg_franzi}
