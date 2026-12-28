"""Hintergrund des Menüs: das Tal in Schrägansicht. Aufruf: python tal.py ziel.png [breite] [proben]"""
import math
import random
import sys

import bpy
from mathutils import Vector, noise

from bau import *

ziel = sys.argv[1]
breite = int(sys.argv[2]) if len(sys.argv) > 2 else 800
proben = int(sys.argv[3]) if len(sys.argv) > 3 else 24
leeren()
zufall = random.Random(11)

# ---------- Gelände ----------
FLUSS = [(-36, 1), (-27, -2.5), (-18, -5.5), (-9, -4.2), (-3, -5.2), (2.5, -4.4), (6.5, -1.5), (9.5, 2), (16, 4), (26, 3)]
WEGE = [[(-5.5, -24), (-3.6, -14), (-3.0, -8), (-1.6, -4.8), (-.6, -1.6), (.2, .4), (1.6, 2.6), (2.2, 5.2)],
        [(-34, 3.5), (-22, 1.0), (-12, 1.4), (-6, 1.2), (-2.6, .2), (.1, .1), (3.2, .3), (4.6, 1.6)]]


def glatt(p):
    q = []
    for i in range(len(p) - 1):
        a, b, c, d = (Vector(p[max(0, min(len(p) - 1, i + k))]) for k in (-1, 0, 1, 2))
        for s in range(12):
            t = s / 12
            q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return q + [Vector(p[-1])]


FL, WG = glatt(FLUSS), [glatt(w) for w in WEGE]
PLAETZE = [(-2.6, 2.3), (1.9, -1.7), (4.4, .1), (-4.6, -1.1), (2.4, 6.2), (-.4, 4.4)]


def nah(kurve, x, y):
    best = 1e9
    for a, b in zip(kurve, kurve[1:]):
        dx, dy = b.x - a.x, b.y - a.y
        t = max(0, min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy + 1e-9)))
        best = min(best, math.hypot(x - a.x - t * dx, y - a.y - t * dy))
    return best


def stufe(a, b, x):
    t = max(0, min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def hoehe(x, y, df=None):
    df = nah(FL, x, y) if df is None else df
    h = .55 * noise.noise(Vector((x * .16, y * .16, 3))) + .12 * noise.noise(Vector((x * .7, y * .7, 7)))
    h *= stufe(2, 8, math.hypot(x, y - .5)) * .9 + .1
    h += 2.6 * stufe(4.5, 9.5, y + .25 * x) * stufe(-13, -3, x) * (.8 + .5 * noise.noise(Vector((x * .3, y * .3, 1))))
    h += 1.5 * stufe(6, 12, -x + .3 * y)
    return h - 1.15 * (1 - stufe(.75, 1.9, df))


N, G = 340, 26
punkte, farben, flaechen = [], [], []
gras1, gras2, gras3 = (Vector(lin(c)[:3]) for c in ("#4a5e26", "#6f7f35", "#8a8a43"))
erde, sand, felsf = (Vector(lin(c)[:3]) for c in ("#8a6b43", "#a48f62", "#7d776a"))
for i in range(N + 1):
    for j in range(N + 1):
        x, y = -G - 6 + 2 * G * i / N, -G + 3 + 2 * G * j / N
        df = nah(FL, x, y)
        z = hoehe(x, y, df)
        steil = abs(hoehe(x + .15, y, df) - z) + abs(hoehe(x, y + .15, df) - z) if y > 3 else 0
        a = .5 + .5 * noise.noise(Vector((x * .5, y * .5, 0))) + .3 * noise.noise(Vector((x * 2.7, y * 2.7, 4)))
        f = gras1.lerp(gras2, max(0, min(1, a))).lerp(gras3, max(0, noise.noise(Vector((x * .23, y * .23, 9)))))
        w = min(nah(k, x, y) for k in WG) + .25 * noise.noise(Vector((x * 1.9, y * 1.9, 2)))
        f = f.lerp(erde, 1 - stufe(.28, .62, w))
        hof = min(math.hypot(x - a, y - b) for a, b in PLAETZE) + .5 * noise.noise(Vector((x * 1.3, y * 1.3, 5)))
        f = f.lerp(erde, .75 * (1 - stufe(1.2, 2.0, hof)))
        f = f.lerp(sand, 1 - stufe(.95, 1.5, df + .3 * noise.noise(Vector((x * 1.4, y * 1.4, 8)))))
        f = f.lerp(felsf, stufe(.13, .2, steil))
        punkte.append((x, y, z))
        farben += [*f, 1]
        if i and j:
            k = i * (N + 1) + j
            flaechen.append((k - N - 2, k - 1, k, k - N - 1))
me = bpy.data.meshes.new("boden")
me.from_pydata(punkte, [], flaechen)
me.polygons.foreach_set("use_smooth", [True] * len(flaechen))
me.color_attributes.new("ton", "FLOAT_COLOR", "POINT").data.foreach_set("color", farben)
me.materials.append(material("boden", "#d2d2d2", "#ffffff", korn=9, bump=.9))
setze(me, (0, 0, 0))

wasser = bpy.data.materials.new("wasser")
wasser.use_nodes = True
p = next(x for x in wasser.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
p.inputs["Base Color"].default_value = lin("#24505a")
p.inputs["Roughness"].default_value = .12
wn, wb = wasser.node_tree.nodes.new("ShaderNodeTexNoise"), wasser.node_tree.nodes.new("ShaderNodeBump")
wn.inputs["Scale"].default_value = 55
wb.inputs["Strength"].default_value = .25
wasser.node_tree.links.new(wn.outputs[0], wb.inputs["Height"])
wasser.node_tree.links.new(wb.outputs[0], p.inputs["Normal"])
b = Bau("wasser")
b.teil([(-G - 6, -G + 3, -.62), (G - 6, -G + 3, -.62), (G - 6, G + 3, -.62), (-G - 6, G + 3, -.62)], [(0, 1, 2, 3)], wasser)
b.objekt()

# ---------- Dorf ----------
auf = lambda x, y, d=0: (x, y, hoehe(x, y) + d)
haus("wohnhaus", saat=3).objekt(auf(-2.6, 2.3), .35)
haus("baeckerei", 2.7, 1.9, deck=schiefer(), saat=8, tor=True).objekt(auf(1.9, -1.7), -.3)
haus("kate", 1.9, 1.5, .95, 1.1, deck=stroh(), saat=5).objekt(auf(-4.6, -1.1), .5)
haus("scheune", 2.2, 1.7, 1.1, 1.1, saat=12, tor=True).objekt(auf(-.4, 4.4), -.15)
muehle().objekt(auf(4.6, .3), -.35)
turm("bergfried", 3.5, .95, "#8e2a1f", dachform=False).objekt(auf(2.4, 6.2))
turm("wachturm", 2.2, .62, "#1f4a73", 7).objekt(auf(9.4, 6.6))

# Mauer am Bergfried
b = Bau("mauer", 4)
for a, c in (((3.3, 6.2), (6.6, 6.6)), ((1.5, 6.3), (-1.6, 7.2))):
    a, c = Vector((*a, 0)), Vector((*c, 0))
    n = int((c - a).length / .3)
    w = math.atan2(c.y - a.y, c.x - a.x)
    for i in range(n):
        q = a.lerp(c, (i + .5) / n)
        z = hoehe(q.x, q.y)
        for k in range(6):
            b.kasten((q.x + (k % 2) * .1, q.y, z + k * .22 - .1), (.29, .42, .21), stein(), Matrix.Rotation(w, 3, "Z"), .22)
        if i % 2:
            b.kasten((q.x, q.y - .1, z + 1.32), (.3, .2, .24), stein(), Matrix.Rotation(w, 3, "Z"), .2)
b.objekt()

# Brücke
b = Bau("bruecke", 6)
a, c = Vector((-2.55, -6.5, .1)), Vector((-1.2, -3.55, .1))
q = (c - a).normalized().cross(Vector((0, 0, 1)))
for i in range(19):
    m = a.lerp(c, i / 18) + Vector((0, 0, .28 * math.sin(math.pi * i / 18)))
    b.balken(m - q * .55, m + q * .55, .15, brett())
    if i % 3 == 0:
        for s in (-1, 1):
            b.balken(m + q * s * .5 - Vector((0, 0, .9)), m + q * s * .5 + Vector((0, 0, .5)), .09, balken())
            if i < 18:
                m2 = a.lerp(c, (i + 3) / 18) + Vector((0, 0, .28 * math.sin(math.pi * (i + 3) / 18)))
                b.balken(m + q * s * .5 + Vector((0, 0, .45)), m2 + q * s * .5 + Vector((0, 0, .45)), .06, balken())
b.objekt()

# Kornfeld mit Zaun
b = Bau("feld", 9)
korn = material("korn", "#9a7424", "#cda247", korn=6)
for i in range(26):
    for j in range(44):
        x, y = 3.2 + i * .11 + zufall.uniform(-.03, .03), -8.6 + j * .062 + i * .02
        if nah(FL, x, y) < 1.5:
            continue
        z, h = hoehe(x, y), zufall.uniform(.26, .4)
        b.kasten((x, y, z + h / 2), (.045, .03, h), korn, Matrix.Rotation(zufall.uniform(-.2, .2), 3, "Y"), .3)
b.objekt()

# Holzstapel, Fässer, Zäune, Baumstümpfe
b = Bau("lager", 10)
hirn = material("hirnholz", "#a97f4d", "#c79c66", korn=9)
ox, oy = -6.4, -2.6
for r in range(4):
    for i in range(5 - r):
        y, z = oy + i * .27 + r * .135, hoehe(ox, oy) + .14 + r * .23
        b.rohr((ox - .75, y, z), (ox + .75, y, z), .13, .13, balken(), 10)
        for s in (-1, 1):
            b.rohr((ox + s * .75, y, z), (ox + s * .765, y, z), .11, .11, hirn, 10)
for x, y in ((3.55, -1.9), (3.8, -2.25), (.35, -2.5), (-1.0, 3.4), (-1.2, 1.2)):
    z = hoehe(x, y)
    b.rohr((x, y, z), (x, y, z + .22), .15, .18, brett(), 12)
    b.rohr((x, y, z + .22), (x, y, z + .44), .18, .15, brett(), 12)
    for h in (.08, .34):
        b.rohr((x, y, z + h), (x, y, z + h + .04), .185, .185, eisen(), 12)
for zug in (((-4.6, 3.6), (-4.2, 1.5)), ((-1.0, -2.9), (-3.7, -2.4)), ((-6.1, .2), (-5.9, -1.6))):
    a, c = Vector((*zug[0], 0)), Vector((*zug[1], 0))
    n = int((c - a).length / .42)
    for i in range(n + 1):
        q = a.lerp(c, i / n)
        z = hoehe(q.x, q.y)
        b.balken((q.x, q.y, z - .1), (q.x, q.y, z + .46), .07, brett())
        if i < n:
            q2 = a.lerp(c, (i + 1) / n)
            for h in (.2, .38):
                b.balken((q.x, q.y, z + h), (q2.x, q2.y, hoehe(q2.x, q2.y) + h), .045, brett())
b.objekt()

# Brunnen auf dem Platz
b = Bau("brunnen", 13)
mauerring(b, .36, .36, 0, .42, stein(), 3, 12)
b.rohr((0, 0, .02), (0, 0, .2), .3, .3, dunkel(), 14)
for s in (-1, 1):
    b.balken((s * .34, 0, .2), (s * .34, 0, 1.0), .07, balken())
b.balken((-.4, 0, .85), (.4, 0, .85), .07, balken())
dach(b, .8, .6, .95, .3, brett(), 3, 6, .08)
b.objekt(auf(.15, .85), .3)

# ---------- Wald, Felsen, Gras ----------
tannen = [tanne(f"tanne{i}", i).netz() for i in range(4)]
laub = [laubbaum(f"laub{i}", i + 20, *f).netz() for i, f in enumerate([("#2f4a1c", "#587530"), ("#3a5220", "#6c8236"), ("#4a5522", "#7a7d35")])]
steine = [fels(f"fels{i}", i + 1).netz() for i in range(4)]
belegt = PLAETZE + [(9.4, 6.6), (4.6, -7.2), (3.6, -7.6), (5.6, -6.6), (4.8, -5.6), (-6.4, -2.6), (.15, .85), (4.6, .3)]


def frei(x, y, abstand):
    return (min(math.hypot(x - a, y - b) for a, b in belegt) > abstand and nah(FL, x, y) > 1.45
            and min(nah(w, x, y) for w in WG) > .75)


gesetzt = []
for _ in range(17000):
    x, y = zufall.uniform(-31, 14), zufall.uniform(-22, 26)
    dicht = noise.noise(Vector((x * .2, y * .2, 12))) + .055 * (math.hypot(x - .5, y - .5) - 7)
    if dicht < zufall.uniform(0, .45) or not frei(x, y, 2.3) or any(math.hypot(x - a, y - b) < .62 for a, b in gesetzt):
        continue
    if 1.0 < x < 11 and 2.4 < y < 6.4 and zufall.random() < .9:
        continue
    gesetzt.append((x, y))
    nadelwald = noise.noise(Vector((x * .13, y * .13, 20))) + .05 * y > .05
    setze(zufall.choice(tannen if nadelwald else laub), auf(x, y, -.05), zufall.uniform(0, 6.3), zufall.uniform(.75, 1.2))
for x, y, s in ((-.9, -.9, .85), (4.0, 3.0, .95), (-5.7, 2.6, 1.05), (6.4, 2.9, .9), (.6, 2.9, .8), (3.8, -3.0, .7)):
    setze(laub[int(s * 20) % 3], auf(x, y, -.05), x, s)
for _ in range(330):
    x, y = zufall.uniform(-16, 17), zufall.uniform(-12, 15)
    d = nah(FL, x, y)
    if .8 < d < 1.6 or (y > 5 and frei(x, y, 1.6) and zufall.random() < .3):
        setze(zufall.choice(steine), auf(x, y, -.05), zufall.uniform(0, 6), zufall.uniform(.12, .5))
halm = Bau("gras", 15)
gm = material("halm", "#4b6126", "#7b8a3c", korn=3)
for _ in range(16):
    x, y, a, h = halm.r.gauss(0, .06), halm.r.gauss(0, .06), halm.r.uniform(0, 6.3), halm.r.uniform(.08, .2)
    halm.teil([(x, y, 0), (x + .02 * math.cos(a), y + .02 * math.sin(a), 0), (x + .06 * math.sin(a), y + .06 * math.cos(a), h)], [(0, 1, 2)], gm, .3)
halm = halm.netz()
for _ in range(5200):
    x, y = zufall.uniform(-16, 15), zufall.uniform(-10, 13)
    if frei(x, y, 1.3):
        setze(halm, auf(x, y), zufall.uniform(0, 6), zufall.uniform(.7, 1.5))

g = gans()
g = g.netz(glatt=True)
for x, y, a in ((-.5, .1, -2.2), (.3, -.15, -2.7), (-1.0, -.35, -1.4), (-.2, -.75, 2.8)):
    setze(g, auf(x, y), a, 1.0)

# Rauch
for (x, y, z), s in (((-3.35, 2.4, 3.1), 1), ((1.2, -1.15, 3.1), 2)):
    r = bpy.data.materials.new("rauch")
    r.use_nodes = True
    nt = r.node_tree
    nt.nodes.clear()
    aus, vol, em = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeBsdfTransparent"), nt.nodes.new("ShaderNodeBsdfDiffuse")
    mi = nt.nodes.new("ShaderNodeMixShader")
    em.inputs[0].default_value = lin("#d8d3c8")
    mi.inputs[0].default_value = .1
    for q, i in ((vol, 1), (em, 2)):
        nt.links.new(q.outputs[0], mi.inputs[i])
    nt.links.new(mi.outputs[0], aus.inputs[0])
    b = Bau("rauch", s)
    for i in range(10):
        q = .1 + i * .035
        b.kugel((x + i * .13 + b.r.uniform(-.05, .05), y + i * .04, z + i * .2), (q, q, q * .85), r, 7, .5, i)
    b.objekt(glatt=True)

licht(4.3, himmel=("#a9bccd", 1.0))
# Der Dorfplatz liegt bei etwa drei Vierteln der Breite, denn links steht im Menü die Tafel.
rendern(ziel, breite, int(breite * .72), 36, blick=(-9.6, -1.3, 0), neigung=48, proben=proben)
