"""Tafeln, Knöpfe, Wappen und Schriftzug des Menüs.
Aufruf: python bedienung.py teil zielordner schrift.ttf   (teil: tafel, knoepfe, wappen, titel)"""
import math
import sys

import bpy
from mathutils import Matrix, Vector

from bau import *

teil, ziel, schrift = sys.argv[1:4]
OBEN = dict(neigung=0, frei=True, proben=48)


def neu():
    leeren()
    _leere_materialien()
    licht(5.6, (42, 0, -40), ("#dfe6ee", 1.2), 4)


def _leere_materialien():
    import bau
    bau._mat.clear()


def text(inhalt, groesse, mat, ort, tiefe=.05, fase=.018):
    c = bpy.data.curves.new("text", "FONT")
    c.body, c.size, c.extrude, c.bevel_depth, c.bevel_resolution = inhalt, groesse, tiefe, fase, 3
    c.font = bpy.data.fonts.load(schrift)
    c.align_x, c.align_y = "CENTER", "CENTER"
    o = bpy.data.objects.new("text", c)
    bpy.context.collection.objects.link(o)
    o.location = ort
    # "ton" gibt es nur an Netzen, daher umwandeln
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    weiss(me, mat)
    return setze(me, ort)


def weiss(me, mat):
    me.materials.clear()
    me.materials.append(mat)
    me.color_attributes.new("ton", "FLOAT_COLOR", "POINT").data.foreach_set("color", [1.0] * (4 * len(me.vertices)))


def platte(umriss, z0, z1, mat, fase=.04, ort=(0, 0, 0)):
    """Extrudierter Umriss, Punkte gegen den Uhrzeigersinn."""
    n = len(umriss)
    me = bpy.data.meshes.new("platte")
    me.from_pydata([(x, y, z0) for x, y in umriss] + [(x, y, z1) for x, y in umriss], [],
                   [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
    weiss(me, mat)
    o = setze(me, ort)
    if fase:
        b = o.modifiers.new("fase", "BEVEL")
        b.width, b.segments, b.angle_limit = fase, 3, math.radians(40)
    return o


def niete(b, x, y, z, r=.05):
    b.kugel((x, y, z), (r, r, r * .7), eisen(), 8)


if teil == "tafel":
    # 12 x 9 Einheiten, Rahmen 0,6 breit; wird im Browser als neunteiliger Rahmen gestreckt
    neu()
    W, H, R = 12, 9, .6
    b = Bau("tafel", 3)
    dunkelholz = material("dunkelholz", "#7a4a22", "#a5692f", korn=3, streck=(.35, 5, 1), bump=.6)
    hochkant = material("hochkant", "#7a4a22", "#a5692f", korn=3, streck=(5, .35, 1), bump=.6)
    fuell = material("fuellung", "#3f2510", "#523116", korn=3, streck=(.35, 5, 1), bump=.5)
    b.kasten((0, 0, -.02), (W - .2, H - .2, .1), material("fuge", "#2c1809"))
    for i in range(9):
        b.kasten((0, -H / 2 + (i + .5), 0), (W - .2, .97, .1), fuell, streu=.12)
    for s in (-1, 1):
        b.kasten((0, s * (H / 2 - R / 2), .16), (W, R, .3), dunkelholz, streu=.05)
        b.kasten((s * (W / 2 - R / 2), 0, .18), (R, H, .3), hochkant, streu=.05)
        b.kasten((0, s * (H / 2 - R - .05), .12), (W - 2 * R, .1, .16), gold(), streu=0)
        b.kasten((s * (W / 2 - R - .05), 0, .12), (.1, H - 2 * R, .16), gold(), streu=0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * W / 2, sy * H / 2
            b.kasten((x - sx * .5, y - sy * .3, .36), (1.04, .64, .06), eisen())
            b.kasten((x - sx * .3, y - sy * .5, .36), (.64, 1.04, .061), eisen())
            for u, v in ((.17, .17), (.17, .82), (.82, .17), (.45, .45), (.82, .45), (.45, .82)):
                niete(b, x - sx * u, y - sy * v, .4)
    b.objekt(fase=.03)
    rendern(f"{ziel}/tafel.png", 1440, 1080, W, **OBEN)

if teil == "knoepfe":
    # Je 6 x 1,6 Einheiten
    for name, farben in {"stein": ("#b9ad92", "#d6cbb0"), "gewaehlt": ("#de8a12", "#f4b02a"), "rot": ("#8f1c10", "#b62c19"), "grau": ("#7d776a", "#969080")}.items():
        neu()
        W, H = 6, 1.6
        e = .16
        um = [(-W / 2 + e, -H / 2), (W / 2 - e, -H / 2), (W / 2, -H / 2 + e), (W / 2, H / 2 - e), (W / 2 - e, H / 2), (-W / 2 + e, H / 2), (-W / 2, H / 2 - e), (-W / 2, -H / 2 + e)]
        m = material("k" + name, *farben, korn=7, bump=.45, rau=.7)
        platte(um, 0, .3, material("rand" + name, "#4e2f16", "#6a4422", korn=5), .05)
        platte([(x * .972, y * .9) for x, y in um], .1, .42, m, .09)
        rendern(f"{ziel}/knopf-{name}.png", 720, 192, W, **OBEN)

SCHILD = [(-1, 1.15)] + [(-1 + 2 * i / 8, 1.15) for i in range(1, 8)] + [(1, 1.15), (1, .1)]
SCHILD += [(math.cos(a) * 1, .1 - math.sin(a) * 1.35) for a in [math.pi / 2 * i / 12 for i in range(1, 12)]]
SCHILD += [(0, -1.3)] + [(-x, y) for x, y in reversed(SCHILD[9:-0 or None][1:]) if y < .1 and x > 0] + [(-1, .1)]
SCHILD = [(x * (1 if y > 0 else 1 - .12 * min(1, -y) ** 2), y) for x, y in SCHILD][::-1]
mal = lambda p, k, dy=0: [(x * k, y * k + dy) for x, y in p]
gespiegelt = lambda p: p + [(-x, y) for x, y in reversed(p) if x > 1e-6]


def schild(farbe, farbe2, spaltung):
    platte(SCHILD, 0, .2, eisen(), .06)
    platte(mal(SCHILD, .93, -.005), .1, .27, gold(), .04)
    platte(mal(SCHILD, .85, -.01), .1, .3, material("f" + farbe, farbe, farbe, korn=4, rau=.5, bump=.12), .03)
    k = mal(SCHILD, .85, -.01)
    f2 = material("g" + farbe2, farbe2, farbe2, korn=4, rau=.5, bump=.12)
    if spaltung == "pfahl":
        rechts = [(max(x, 0), y) for x, y in k]
        sauber = [p for i, p in enumerate(rechts) if p != rechts[i - 1] and not (p[0] == 0 and rechts[i - 1][0] == 0 and rechts[(i + 1) % len(rechts)][0] == 0)]
        platte(sauber, .1, .315, f2, 0)


if teil == "wappen":
    for klasse, f, g in ((7, "#c62c1c", "#a01f12"), (8, "#2468ae", "#184c86"), (9, "#7a3c98", "#5c2a76"), (10, "#2f8a44", "#216b32")):
        neu()
        schild(f, g, "pfahl")
        text(str(klasse), 2.5 if klasse < 10 else 2.05, gold(), (0, .2, .36))
        rendern(f"{ziel}/klasse-{klasse}.png", 300, 360, 2.6, blick=(0, -.07, 0), **OBEN)
    kessel = gespiegelt([(0, -.62), (.12, -.62), (.3, -.56), (.38, -.74), (.48, -.7), (.44, -.46), (.56, -.24), (.56, .0), (.48, .16), (.62, .2), (.62, .32), (0, .32)])
    buegel = [(math.cos(a) * q, .32 + math.sin(a) * q * .9) for q, w in ((.56, 1), (.45, -1)) for a in [math.pi * i / 14 for i in range(15)][::w]]
    hammer = [(-.09, -.8), (.09, -.8), (.09, .22), (.5, .22), (.56, .3), (.56, .58), (.5, .66), (-.4, .66), (-.66, .46), (-.66, .38), (-.4, .22), (-.09, .22)]
    fuchs = gespiegelt([(0, -.78), (.16, -.6), (.3, -.3), (.62, -.02), (.6, .3), (.66, .78), (.3, .5), (0, .42)])
    for name, f, g, form in (("gerda", "#2f7d2a", "#22641f", kessel), ("ferdl", "#2f74a0", "#215a80", hammer), ("franzi", "#cf6f1c", "#ab5612", fuchs)):
        neu()
        schild(f, g, "pfahl")
        platte(form, .3, .46, gold(), .05)
        if name == "gerda":
            platte(buegel, .3, .42, gold(), .03)
            platte([(-.5, .1), (.5, .1), (.5, .15), (-.5, .15)], .4, .485, dunkel(), 0)
        if name == "franzi":
            for s in (-1, 1):
                platte([(s * .34, .12), (s * .14, .0), (s * .3, .0)][::s], .4, .485, dunkel(), 0)
            platte([(-.07, -.62), (0, -.72), (.07, -.62)], .4, .485, dunkel(), 0)
        rendern(f"{ziel}/{name}.png", 300, 360, 2.6, blick=(0, -.07, 0), **OBEN)

if teil == "titel":
    neu()
    text("Rechenstein", 2, material("goldtext", "#df8812", "#ffc53a", rau=.4, metall=.25, korn=2, bump=.15), (0, 0, .3), .09, .035)
    text("Rechenstein", 2, material("rand", "#1d120a", "#2a1b10"), (0, 0, .08), .1, .11)
    rendern(f"{ziel}/titel.png", 1300, 300, 9.4, **OBEN)
