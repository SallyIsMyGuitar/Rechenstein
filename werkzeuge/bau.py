"""Bausteine für die vorgerenderten Grafiken von Rechenstein (Blender als Python-Modul: pip install bpy)."""
import math
import random
from pathlib import Path

import bpy
from mathutils import Matrix, Vector, noise


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)


# ---------- Material ----------
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)


TINTE = (44, 24, 16)                # Farbe der Kontur
_mat = {}
winter = False                    # vor dem Bauen setzen: Schnee liegt dann auf allen nach oben zeigenden Flächen
OHNE_SCHNEE = ("boden", "ziegel", "schiefer", "stroh", "brett", "schnee", "glut", "gold", "tuch", "schwamm")


def material(name, a, b=None, rau=.85, metall=0, korn=8, bump=.25, streck=(1, 1, 1)):
    """Zwei Farbtöne, über Rauschen gemischt; das Attribut "ton" hellt einzelne Bauteile auf oder ab."""
    if name in _mat:
        return _mat[name]
    m = _mat[name] = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    p = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    p.inputs["Roughness"].default_value = rau
    p.inputs["Metallic"].default_value = metall
    ko = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = streck
    ns = n.new("ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = korn * .55      # grobes, ruhiges Muster statt feiner Textur
    ns.inputs["Detail"].default_value = 1.5
    rp = n.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = .2, .8
    rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = lin(a), lin(b or a)
    at = n.new("ShaderNodeAttribute")
    at.attribute_name = "ton"
    mx = n.new("ShaderNodeMix")
    mx.data_type, mx.blend_type = "RGBA", "MULTIPLY"
    mx.inputs[0].default_value = 1
    bp = n.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump * .3
    bp.inputs["Distance"].default_value = .05
    l.new(ko.outputs["Object"], mp.inputs[0])
    l.new(mp.outputs[0], ns.inputs["Vector"])
    l.new(ns.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], mx.inputs[6])
    l.new(at.outputs["Color"], mx.inputs[7])
    farbe = mx.outputs[2]
    if winter and not name.startswith(OHNE_SCHNEE):
        farbe = schneedecke(n, l, farbe, ns.outputs[0])
    l.new(farbe, p.inputs["Base Color"])
    l.new(ns.outputs[0], bp.inputs["Height"])
    l.new(bp.outputs[0], p.inputs["Normal"])
    return m


def schneedecke(n, l, farbe, rauschen):
    """Mischt Schnee ein, je flacher die Fläche liegt, mit unregelmäßigem Rand."""
    trenner = n.new("ShaderNodeSeparateXYZ")
    l.new(n.new("ShaderNodeNewGeometry").outputs["Normal"], trenner.inputs[0])
    plus = n.new("ShaderNodeMath")
    plus.operation = "MULTIPLY_ADD"
    plus.inputs[1].default_value, plus.inputs[2].default_value = .7, -.35
    l.new(rauschen, plus.inputs[0])
    summe = n.new("ShaderNodeMath")
    l.new(trenner.outputs[2], summe.inputs[0])
    l.new(plus.outputs[0], summe.inputs[1])
    bereich = n.new("ShaderNodeMapRange")
    bereich.inputs[1].default_value, bereich.inputs[2].default_value = .47, .7
    l.new(summe.outputs[0], bereich.inputs[0])
    decke = n.new("ShaderNodeMix")
    decke.data_type = "RGBA"
    decke.inputs[7].default_value = lin("#eaf4fc")
    l.new(bereich.outputs[0], decke.inputs[0])
    l.new(farbe, decke.inputs[6])
    return decke.outputs[2]


def putz(): return material("putz", "#e6cb92", "#f2dfb2", korn=3)
def balken(): return material("balken", "#4e2c14", "#704322", korn=5, streck=(1, 1, 6))
def brett(): return material("brett", "#8a5629", "#b0763c", korn=5, streck=(1, 1, 5))
def stein(): return material("stein", "#8f8c86", "#bdb7a6", korn=4, bump=.5)
def ziegel(): return material("ziegel", "#a4442a", "#cc6a42", korn=5)
def schiefer(): return material("schiefer", "#35597c", "#5584a8", korn=5)
def stroh(): return material("stroh", "#b98a30", "#dcb452", korn=14, streck=(1, 1, 3))
def eisen(): return material("eisen", "#26282a", "#44474a", rau=.45, metall=.8, korn=12)
def gold(): return material("gold", "#cf7d12", "#ffc23c", rau=.4, metall=.3, korn=4, bump=.1)
def schnee(): return material("schnee", "#d5dde2", "#f2f5f6", korn=9)
def schwamm(): return material("schwamm", "#c9962e", "#ecc658", korn=26, bump=1)
def dunkel(): return material("dunkel", "#14100c", "#1c1611")


def glut():
    m = material("glut", "#ffb347")
    p = next(x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    p.inputs["Emission Color"].default_value = lin("#ff9a35")
    p.inputs["Emission Strength"].default_value = 1.6
    return m


# ---------- Netze ----------
class Bau:
    """Sammelt viele kleine Teile in einem Objekt. Jedes Teil bekommt einen eigenen Helligkeitston."""

    def __init__(self, name, saat=1):
        self.name, self.r = name, random.Random(saat)
        self.v, self.f, self.mi, self.ton, self.mats = [], [], [], [], []

    def teil(self, punkte, flaechen, mat, streu=.12):
        if mat not in self.mats:
            self.mats.append(mat)
        o, t = len(self.v), 1 + self.r.uniform(-streu, streu)
        self.v += [tuple(p) for p in punkte]
        self.ton += [t] * len(punkte)
        for f in flaechen:
            self.f.append([o + i for i in f])
            self.mi.append(self.mats.index(mat))

    def kasten(self, mitte, mass, mat, dreh=None, streu=.12, oben=1.0):
        x, y, z = (s / 2 for s in mass)
        p = [Vector((sx * x * (oben if sz > 0 else 1), sy * y * (oben if sz > 0 else 1), sz * z))
             for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        if dreh:
            p = [dreh @ q for q in p]
        self.teil([q + Vector(mitte) for q in p],
                  [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], mat, streu)

    def balken(self, a, b, dick, mat):
        a, b = Vector(a), Vector(b)
        d = b - a
        self.kasten((a + b) / 2, (dick, dick, d.length), mat, d.to_track_quat("Z", "Y").to_matrix())

    def rohr(self, a, b, r1, r2, mat, n=16, streu=.1):
        a, b = Vector(a), Vector(b)
        q = (b - a).to_track_quat("Z", "Y").to_matrix()
        kr = [(math.cos(i * math.tau / n), math.sin(i * math.tau / n)) for i in range(n)]
        p = [a + q @ Vector((c * r1, s * r1, 0)) for c, s in kr] + [b + q @ Vector((c * r2, s * r2, 0)) for c, s in kr]
        self.teil(p, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
                  + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], mat, streu)

    def kugel(self, m, r, mat, n=12, rausch=0, saat=0):
        p, f = [], []
        for i in range(n + 1):
            for j in range(2 * n):
                t, a = math.pi * i / n, math.pi * j / n
                d = Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)))
                k = 1 + rausch * noise.noise(d * 2.3 + Vector((saat, saat, saat)))
                p.append(Vector(m) + Vector((d.x * r[0], d.y * r[1], d.z * r[2])) * k)
        for i in range(n):
            for j in range(2 * n):
                f.append((i * 2 * n + j, (i + 1) * 2 * n + j, (i + 1) * 2 * n + (j + 1) % (2 * n), i * 2 * n + (j + 1) % (2 * n)))
        self.teil(p, f, mat, .05)

    def netz(self, fase=0.0, glatt=False):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.v, [], self.f)
        for m in self.mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", self.mi)
        if glatt:
            me.polygons.foreach_set("use_smooth", [True] * len(self.f))
        at = me.color_attributes.new("ton", "FLOAT_COLOR", "POINT")
        at.data.foreach_set("color", [x for t in self.ton for x in (t, t, t, 1)])
        me.update()
        self.fase = fase
        return me

    def objekt(self, ort=(0, 0, 0), dreh=0, skal=1, fase=0.0, glatt=False):
        return setze(self.netz(fase, glatt), ort, dreh, skal, fase)


def setze(me, ort, dreh=0, skal=1, fase=0.0):
    o = bpy.data.objects.new(me.name, me)
    o.location, o.rotation_euler, o.scale = ort, (0, 0, dreh), (skal,) * 3
    bpy.context.collection.objects.link(o)
    if fase:
        b = o.modifiers.new("fase", "BEVEL")
        b.width, b.segments, b.limit_method = fase, 2, "ANGLE"
    return o


# ---------- Gebäude ----------
def dach(b, w, d, h0, hoch, mat, reihen=9, spalten=16, ueber=.22):
    """Weniger, dafür dicke Schindeln, First leicht durchgebogen."""
    klein = w < 1
    reihen, spalten, ueber = (3, 4, .1) if klein else (5, 8, .16)
    dick = .05 if klein else .1
    lang, win = math.hypot(d / 2 + ueber, hoch * (1 + ueber / (d / 2))), math.atan2(hoch, d / 2)
    for s in (-1, 1):
        rot = Matrix.Rotation(-s * win, 3, "X")
        for i in range(reihen):
            t = (i + .5) / reihen * lang
            for j in range(spalten + i % 2):
                x = (j + (0 if i % 2 else .5)) / spalten * (w + 2 * ueber) - w / 2 - ueber
                br = (w + 2 * ueber) / spalten * .95 * (.5 if i % 2 and j in (0, spalten) else 1)
                x += br * .5 * ((j == 0) - (j == spalten)) if i % 2 else 0
                durch = 0 if klein else .1 * ((2 * x / w) ** 2 - .4)
                decke = winter and not klein and i < 3 + b.r.choice((-1, 0, 0, 1))
                b.kasten((x, s * t * math.cos(win), h0 + hoch - t * math.sin(win) + (.1 if decke else .06) + durch), (br * (1.06 if decke else 1), lang / reihen * 1.3, dick * (1.7 if decke else 1)), schnee() if decke else mat,
                         rot @ Matrix.Rotation(s * .13 + b.r.uniform(-.03, .03), 3, "X"), .13)
    n = 1 if klein else 6
    for i in range(n):
        q = lambda x: (x, 0, h0 + hoch + .1 + (0 if klein else .1 * ((2 * x / w) ** 2 - .4)))
        L = w + 2 * ueber
        b.balken(q(-L / 2 + i * L / n), q(-L / 2 + (i + 1) * L / n), .1 if klein else .19, schnee() if winter else mat)


def haus(name, w=2.4, d=1.8, h=1.15, hoch=1.15, deck=None, schlot=True, saat=1, tor=False):
    w, h, hoch = w * 1.04, h * 1.42, hoch * 1.02       # leicht überhöht, damit unter dem Dach die Wand zu sehen ist
    b = Bau(name, saat)
    pu, ba, st = putz(), balken(), stein()
    n = int(w / .3)
    for y in (-d / 2, d / 2):
        for i in range(n):
            b.kasten((-w / 2 + (i + .5) * w / n, y, .1), (w / n * .95, .16, .36 + b.r.uniform(-.04, .04)), st, streu=.2)
    for x in (-w / 2, w / 2):
        for i in range(int(d / .3)):
            b.kasten((x, -d / 2 + (i + .5) * .3, .1), (.16, .28, .36 + b.r.uniform(-.04, .04)), st, streu=.2)
    b.kasten((0, 0, h / 2 + .1), (w, d, h), pu, streu=.03)
    top = h + .1
    b.teil([(-w / 2, -d / 2, top), (-w / 2, d / 2, top), (-w / 2, 0, top + hoch), (w / 2, -d / 2, top), (w / 2, d / 2, top), (w / 2, 0, top + hoch)],
           [(0, 2, 1), (3, 4, 5), (0, 3, 5, 2), (1, 2, 5, 4)], pu, .03)
    k = .1
    for sy in (-1, 1):
        y = sy * d / 2
        for z in (.3, top * .62, top):
            b.balken((-w / 2, y, z), (w / 2, y, z), k, ba)
        for i in range(5):
            x = -w / 2 + i * w / 4
            b.balken((x, y, .25), (x, y, top), k, ba)
        b.balken((-w / 2, y, .3), (-w / 4, y, top * .62), k * .8, ba)
        b.balken((w / 2, y, .3), (w / 4, y, top * .62), k * .8, ba)
    for sx in (-1, 1):
        x = sx * w / 2
        for z in (.3, top * .62, top):
            b.balken((x, -d / 2, z), (x, d / 2, z), k, ba)
        for i in range(4):
            y = -d / 2 + i * d / 3
            b.balken((x, y, .25), (x, y, top + hoch * (1 - abs(y) / (d / 2))), k, ba)
        for s in (-1, 1):
            b.balken((x, s * d / 2, top), (x, 0, top + hoch), k, ba)
            b.balken((x, s * d / 2, .3), (x, s * d / 6, top * .62), k * .8, ba)
            b.balken((x, s * d / 4, top + hoch / 2), (x, -s * .05, top + .05), k * .7, ba)
    # Tür und Fenster an der Vorderseite (-y) und am Giebel (+x)
    b.kasten((w * .125, -d / 2 - .05, .52), (.75 if tor else .42, .08, .8), brett())
    b.kasten((w * .125, -d / 2 - .1, .95), (.9 if tor else .56, .06, .09), ba)
    b.kasten((w * .125, -d / 2 - .16, .1), (.6, .3, .14), st)
    for x in (-w * .13, w * .375):
        b.kasten((x, -d / 2 - .06, 1.0), (.38, .11, .44), ba, streu=0)
        for sx in (-1, 1):
            for sz in (-1, 1):
                b.kasten((x + sx * .08, -d / 2 - .12, 1.0 + sz * .1), (.125, .04, .16), glut(), streu=0)
    for y in (-d / 6 - .12, d / 6 + .1):
        b.kasten((w / 2 + .03, y, .9), (.06, .24, .26), glut())
    b.kasten((w / 2 + .03, 0, top + hoch * .36), (.06, .2, .24), dunkel())
    dach(b, w, d, top, hoch, deck or ziegel())
    if schlot:
        for i in range(9):
            for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                b.kasten((-w * .27 + sx * .1, .36 + sy * .1, top + hoch * .3 + i * .13), (.19, .19, .12), st, streu=.25)
    return b


def mauerring(b, r1, r2, z0, z1, mat, lagen, steine, x=0, y=0):
    for i in range(lagen):
        t = (i + .5) / lagen
        r, z = r1 + (r2 - r1) * t, z0 + (z1 - z0) * t
        for j in range(steine):
            a = (j + (i % 2) * .5) * math.tau / steine
            b.kasten((x + math.cos(a) * r, y + math.sin(a) * r, z), (.2, r * math.tau / steine * .96, (z1 - z0) / lagen * .95),
                     mat, Matrix.Rotation(a, 3, "Z"), .22)


def turm(name, hoehe=3.4, r=.85, fahne="#c62c1c", saat=2, dachform=False):
    b = Bau(name, saat)
    st = stein()
    b.rohr((0, 0, 0), (0, 0, hoehe), r * 1.05, r * .92, dunkel(), 20)
    mauerring(b, r * 1.12, r * .96, 0, hoehe, st, int(hoehe / .2), 20)
    mauerring(b, r * 1.14, r * 1.14, hoehe - .05, hoehe + .25, st, 2, 20)
    b.rohr((0, 0, hoehe), (0, 0, hoehe + .12), r, r, brett(), 20)
    for j in range(10):
        a = j * math.tau / 10
        b.kasten((math.cos(a) * r * 1.14, math.sin(a) * r * 1.14, hoehe + .42), (.2, .4, .36), st, Matrix.Rotation(a, 3, "Z"), .2)
    for a, z in ((-1.9, 1.3), (-.9, 2.1), (-1.6, 2.7), (.1, 1.5)):
        if z < hoehe:
            b.kasten((math.cos(a) * r * 1.09, math.sin(a) * r * 1.09, z), (.16, .13, .42), dunkel(), Matrix.Rotation(a, 3, "Z"))
    b.kasten((0, -r * 1.1, .42), (.5, .22, .86), brett())
    b.kasten((0, -r * 1.13, .9), (.66, .26, .12), st)
    if dachform:
        for i in range(10):
            z, q = hoehe + .75 + i * .16, r * 1.3 * (1 - i / 10)
            for j in range(max(6, 22 - 2 * i)):
                a = (j + (i % 2) * .5) * math.tau / max(6, 22 - 2 * i)
                b.kasten((math.cos(a) * q, math.sin(a) * q, z), (.3, q * math.tau / max(6, 22 - 2 * i), .05), schiefer(),
                         Matrix.Rotation(a, 3, "Z") @ Matrix.Rotation(.9, 3, "Y"), .2)
        for j in range(6):
            a = j * math.tau / 6
            b.balken((math.cos(a) * r * .95, math.sin(a) * r * .95, hoehe), (math.cos(a) * r * .95, math.sin(a) * r * .95, hoehe + .85), .1, balken())
        spitze = hoehe + 2.3
    else:
        spitze = hoehe
    b.balken((0, 0, spitze), (0, 0, spitze + 1.3), .05, balken())
    tuch = material("tuch" + fahne, fahne, fahne, korn=3)
    p, f = [], []
    for i in range(13):
        x = i / 12
        y = .1 * math.sin(x * 7) * x
        p += [(.03 + x * .95, y, spitze + 1.27 - .05 * x), (.03 + x * .95, y, spitze + .77 + .05 * x)]
        if i:
            f.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
    b.teil(p, f, tuch, 0)
    return b


def muehle(name="muehle", winkel=.42):
    b = Bau(name, 5)
    mauerring(b, .95, .82, 0, 1.0, stein(), 5, 18)
    b.rohr((0, 0, 0), (0, 0, 2.6), .92, .62, putz(), 8, .02)
    for i in range(8):
        a = (i + .0) * math.tau / 8
        b.balken((math.cos(a) * .86, math.sin(a) * .86, 1), (math.cos(a) * .63, math.sin(a) * .63, 2.6), .07, balken())
    for i in range(8):
        z, q = 2.6 + i * .13, .86 * (1 - i / 8.5)
        for j in range(16 - i):
            a = (j + (i % 2) * .5) * math.tau / (16 - i)
            b.kasten((math.cos(a) * q, math.sin(a) * q, z), (.28, q * math.tau / (16 - i), .05), schiefer(),
                     Matrix.Rotation(a, 3, "Z") @ Matrix.Rotation(.85, 3, "Y"), .2)
    if winter:
        b.rohr((0, 0, 2.98), (0, 0, 3.78), .66, .03, schnee(), 14)
    b.kasten((0, -.93, .42), (.44, .16, .84), brett())
    b.kasten((.3, -.72, 1.7), (.22, .12, .26), glut())
    nabe = Vector((0, -1.05, 2.5))
    b.rohr((0, -.4, 2.5), nabe, .1, .1, balken(), 8)
    tuch = material("segel", "#b9a47c", "#d6c6a2", korn=5)
    for i in range(4):
        rot = Matrix.Rotation(i * math.pi / 2 + winkel, 3, "Y")
        b.balken(nabe, nabe + rot @ Vector((0, 0, 1.85)), .08, balken())
        for k in range(8):
            z = .45 + k * .19
            b.balken(nabe + rot @ Vector((0, 0, z)), nabe + rot @ Vector((.42, 0, z)), .035, brett())
        b.balken(nabe + rot @ Vector((.42, 0, .45)), nabe + rot @ Vector((.42, 0, 1.8)), .035, brett())
        b.kasten(nabe + rot @ Vector((.21, .03, 1.12)), (.4, .015, 1.33), tuch, rot)
    return b


# ---------- Natur ----------
def tanne(name, saat):
    b = Bau(name, saat)
    b.rohr((0, 0, 0), (0, 0, .5), .13, .1, balken(), 7)
    nadel = material("nadel", "#236c38", "#459448", korn=5, bump=.5)
    for i in range(5):
        z, q, n = .4 + i * .38, .78 * (1 - i / 5.6), 11 - i
        v = b.r.random()
        for j in range(n):
            a, c = (j + v) * math.tau / n, math.pi / n * 1.08
            q2 = q * b.r.uniform(.92, 1.08)
            p = lambda w, r, h: (math.cos(w) * r, math.sin(w) * r, h)
            b.teil([(0, 0, z + .62), p(a - c, q2 * .82, z + .04), p(a, q2 * 1.1, z - .1), p(a + c, q2 * .82, z + .04)], [(0, 1, 2), (0, 2, 3)], nadel, .14)
    return b


def laubbaum(name, saat):
    b = Bau(name, saat)
    b.rohr((0, 0, 0), (.05, 0, .85), .17, .1, balken(), 8)
    farben = [("#2f7022", "#4f9a2c"), ("#3f7f22", "#6bab30"), ("#6b8f22", "#9dbb38")][saat % 3]
    for k, (x, y, z, q) in enumerate([(0, 0, 1.45, .56), (.42, -.12, 1.15, .42), (-.42, -.1, 1.12, .43), (.05, -.38, 1.02, .4), (-.05, .4, 1.15, .42), (.15, .05, 1.85, .36)]):
        laub = material(f"laub{saat % 3}", *farben, korn=5, bump=.5)
        b.kugel((x, y, z), (q, q, q * .85), laub, 9, .22, saat + k)
        for _ in range(46):
            d = Vector((b.r.gauss(0, 1), b.r.gauss(0, 1), b.r.gauss(.3, 1))).normalized()
            m = Vector((x, y, z)) + Vector((d.x, d.y, d.z * .85)) * q
            t, g = d.orthogonal().normalized(), .12
            t.rotate(Matrix.Rotation(b.r.uniform(0, 6.3), 3, d))
            u = d.cross(t)
            b.teil([m - t * g, m - u * g * .7, m + d * .05 + t * g, m + u * g * .7], [(0, 1, 2, 3)], laub, .16)
    return b


def kahlbaum(name, saat):
    """Laubbaum im Winter."""
    b = Bau(name, saat)

    def ast(von, richtung, lang, dick, tiefe):
        bis = von + richtung * lang
        b.rohr(von, bis, dick, dick * .62, balken(), 6)
        if tiefe:
            for i in range(3 if tiefe > 1 else 4):
                d = Vector((b.r.gauss(0, .6), b.r.gauss(0, .6), b.r.uniform(.25, .8))) + richtung * .7
                ast(von.lerp(bis, b.r.uniform(.55, 1)), d.normalized(), lang * b.r.uniform(.55, .8), dick * .58, tiefe - 1)
    ast(Vector((0, 0, 0)), Vector((.04, 0, 1)), .75, .11, 4)
    return b


def fels(name, saat):
    b = Bau(name, saat)
    b.kugel((0, 0, .1), (.5, .42, .4), stein(), 7, 1.1, saat * 3.7)
    return b


def gans(name="gans", phase=0.0):
    b = Bau(name, 3)
    fe = material("feder", "#cfcbc0", "#efece4", korn=9)
    sn = material("schnabel", "#b8651a", "#cf7d25", korn=5)
    b.kugel((0, 0, .34), (.27, .16, .16), fe, 12)
    b.kugel((-.24, 0, .4), (.13, .07, .05), fe, 8)
    b.kugel((.01, -.12, .36), (.2, .05, .11), fe, 8)
    b.kugel((.01, .12, .36), (.2, .05, .11), fe, 8)
    n = .02 * math.sin(phase * 2)
    hals = [(.19, 0, .38), (.25 + n, 0, .5), (.25 + n, 0, .62), (.29 + n, 0, .7)]
    for p, q in zip(hals, hals[1:]):
        b.rohr(p, q, .062, .055, fe, 10, .01)
        b.kugel(q, (.056,) * 3, fe, 6)
    b.kugel((.31 + n, 0, .71), (.075, .055, .055), fe, 8)
    b.rohr((.36 + n, 0, .7), (.46 + n, 0, .68), .032, .012, sn, 8)
    for s in (-1, 1):
        y, v = s * .06, .07 * math.sin(phase + (0 if s > 0 else math.pi))
        h = max(0, .04 * math.cos(phase + (0 if s > 0 else math.pi)))
        b.kugel((.335 + n, y * .8, .73), (.011,) * 3, dunkel(), 5)
        b.rohr((.02, y, .22), (.03 + v, y, .02 + h), .016, .016, sn, 6)
        b.kasten((.07 + v, y, .01 + h), (.13, .08, .02), sn)
    return b


# ---------- Gelände und Kleinteile ----------
def wasserflaeche(ecken, durch=1):
    wasser = bpy.data.materials.new("wasser")
    wasser.use_nodes = True
    p = next(x for x in wasser.node_tree.nodes if x.type == "BSDF_PRINCIPLED")
    p.inputs["Base Color"].default_value = lin("#2f7fae" if winter else "#1f7f93")
    p.inputs["Roughness"].default_value = .12
    p.inputs["Alpha"].default_value = durch
    wn, wb = wasser.node_tree.nodes.new("ShaderNodeTexNoise"), wasser.node_tree.nodes.new("ShaderNodeBump")
    wn.inputs["Scale"].default_value = 55
    wb.inputs["Strength"].default_value = .25
    wasser.node_tree.links.new(wn.outputs[0], wb.inputs["Height"])
    wasser.node_tree.links.new(wb.outputs[0], p.inputs["Normal"])
    b = Bau("wasser")
    b.teil(ecken, [(0, 1, 2, 3)], wasser)
    b.objekt()


def bruecke(a, c):
    b = Bau("bruecke", 6)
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


def brunnen(ort):
    b = Bau("brunnen", 13)
    mauerring(b, .36, .36, 0, .42, stein(), 3, 12)
    b.rohr((0, 0, .02), (0, 0, .2), .3, .3, dunkel(), 14)
    for s in (-1, 1):
        b.balken((s * .34, 0, .2), (s * .34, 0, 1.0), .07, balken())
    b.balken((-.4, 0, .85), (.4, 0, .85), .07, balken())
    dach(b, .8, .6, .95, .3, brett(), 3, 6, .08)
    b.objekt(ort, .3)


def grasbueschel():
    halm = Bau("gras", 15)
    gm = material("halm", "#4f8a24", "#8fbc3c", korn=3)
    for _ in range(16):
        x, y, a, h = halm.r.gauss(0, .06), halm.r.gauss(0, .06), halm.r.uniform(0, 6.3), halm.r.uniform(.08, .2)
        halm.teil([(x, y, 0), (x + .02 * math.cos(a), y + .02 * math.sin(a), 0), (x + .06 * math.sin(a), y + .06 * math.cos(a), h)], [(0, 1, 2)], gm, .3)
    return halm.netz()


# ---------- Tiere, Blick nach +x, phase = Schritt im Laufzyklus ----------
def auge(b, m, seite, g=1):
    b.kugel(m, (.045 * g, .042 * g, .05 * g), material("augweiss", "#ffffff"), 8)
    b.kugel(m + Vector((.03, seite * .006, .004)) * g, (.024 * g, .026 * g, .031 * g), dunkel(), 7)


def vierbeiner(name, fell, bauch, phase, gross=(.36, .2, .2), z=.27, kopf=(.36, 0, .36), kr=.15, pfote=None):
    b = Bau(name, 3)
    b.kugel((0, 0, z), (gross[0], gross[1] * 1.12, gross[2] * 1.1), fell, 12, .05, 2)
    b.kugel((.04, 0, z - .06), (gross[0] * .8, gross[1] * .95, gross[2] * .8), bauch, 10)
    b.kugel(kopf, (kr * 1.25, kr * 1.15, kr * 1.12), fell, 12, .04, 4)
    for i, (x, y) in enumerate(((.2, .13), (.2, -.13), (-.2, -.14), (-.2, .14))):
        p = phase + (0 if i % 2 == 0 else math.pi)
        v, h = .08 * math.sin(p), max(0, .06 * math.cos(p))
        b.rohr((x, y, z - .04), (x + v, y, .05 + h), .07, .055, fell, 8, .02)
        b.kugel((x + v + .03, y, .035 + h), (.08, .06, .042), pfote or fell, 6)
    for s in (-1, 1):
        auge(b, Vector((kopf[0] + kr * .82, s * kr * .58, kopf[2] + kr * .52)), s)
    return b


def biber(phase):
    f = material("biberfell", "#6b3c1a", "#96592a", korn=16, bump=.7)
    b = vierbeiner("biber", f, material("biberbauch", "#b07c48", "#c8935a", korn=16), phase)
    b.kugel((.5, 0, .32), (.07, .09, .06), material("biberbauch", ""), 8)
    b.kugel((.57, 0, .345), (.025, .035, .022), dunkel(), 6)
    b.kasten((.55, 0, .27), (.02, .05, .06), material("zahn", "#d8c08a"))
    for s in (-1, 1):
        b.kugel((.31, s * .12, .47), (.035, .03, .04), f, 6)
    b.kugel((-.52, .03 * math.sin(phase), .15), (.24, .14, .03), material("schwanz", "#2c211a", "#40322a", korn=30, bump=.9), 10)
    b.rohr((-.28, -.02, .55), (.24, .02, .55), .085, .085, balken(), 10)
    for x in (-.285, .235):
        b.rohr((x, 0, .55), (x + .012, 0, .55), .07, .07, material("hirnholz", "#a97f4d", "#c79c66", korn=9), 10)
    return b


def maulwurf(phase):
    f = material("maulwurffell", "#34344e", "#51517a", korn=18, bump=.6)
    rosa = material("rosa", "#e08d80", "#f0a99a", korn=8)
    b = vierbeiner("maulwurf", f, f, phase, (.34, .22, .2), .24, (.34, 0, .27), .14, rosa)
    b.rohr((.44, 0, .27), (.55, 0, .25), .05, .025, rosa, 8)
    for s in (-1, 1):
        v = .09 * math.sin(phase + (0 if s > 0 else math.pi))
        b.kugel((.3 + v, s * .24, .06), (.11, .08, .035), rosa, 8)
    b.kasten((-.06, 0, .52), (.34, .28, .2), stein(), Matrix.Rotation(.2, 3, "Z"), .1)
    return b


def hamster(phase):
    f = material("hamsterfell", "#c4741f", "#e39a3c", korn=16, bump=.6)
    w = material("hamsterbauch", "#eedcb4", "#fbefd0", korn=16)
    b = vierbeiner("hamster", f, w, phase, (.32, .22, .21), .27, (.31, 0, .36), .16, w)
    for s in (-1, 1):
        b.kugel((.36, s * .11, .31), (.09, .07, .07), w, 8)
        b.kugel((.26, s * .12, .49), (.03, .045, .05), material("rosa", "#e08d80", "#f0a99a", korn=8), 6)
    b.kugel((.5, 0, .36), (.022, .03, .02), material("rosa", ""), 6)
    sack = material("sack", "#b39a6a", "#cdb789", korn=14)
    b.kugel((-.08, 0, .56), (.23, .17, .14), sack, 10, .25, 3)
    b.kugel((.14, 0, .6), (.06, .06, .05), sack, 6)
    return b


def schale(b, m, r, x0, x1, bogen, mat, nx=10, nw=22):
    """Decke, die sich über ein Ellipsoid legt: x0 bis x1 entlang x, bogen im Bogenmaß beiderseits von oben."""
    p, f = [], []
    for i in range(nx + 1):
        x = x0 + (x1 - x0) * i / nx
        q = math.sqrt(max(0, 1 - (x / r[0]) ** 2))
        for j in range(nw + 1):
            w = -bogen + 2 * bogen * j / nw
            k = 1 + .05 * abs(w / bogen) ** 3 * math.cos(i * 2.1)      # Falten am Saum
            p.append((m[0] + x, m[1] + math.sin(w) * q * r[1] * k, m[2] + math.cos(w) * q * r[2]))
    for i in range(nx):
        for j in range(nw):
            o = i * (nw + 1) + j
            f.append((o, o + nw + 1, o + nw + 2, o + 1))
    b.teil(p, f, mat, 0)


def widder(phase, farbe="#c62c1c"):
    """Nahkampf: Widder mit gesenktem Kopf und schweren Hörnern. Die Farbe der Decke kennzeichnet das Dorf."""
    wolle = material("wolle", "#8b806b", "#bdb199", korn=20, bump=1)
    kopf, horn = material("widderkopf", "#2f2620", "#4a3c31", korn=14, bump=.5), material("horn", "#8a7049", "#c0a474", korn=12, bump=.5)
    tuch, saum = material("wachtuch" + farbe, farbe, farbe, korn=8), material("saum", "#c9a24a", "#e0bd68", korn=6)
    b = Bau("widder", 3)
    m, r = (-.05, 0, .47), (.4, .24, .235)
    b.kugel(m, r, wolle, 14, .08, 2)
    for i in range(150):                 # Locken im Vlies
        d = Vector((b.r.gauss(0, 1), b.r.gauss(0, 1), b.r.gauss(0, 1))).normalized()
        g = b.r.uniform(.045, .065)
        b.kugel([m[k] + d[k] * r[k] * .97 for k in range(3)], (g, g, g * .8), wolle, 4)
    for i in range(26):                  # Halskrause
        w = i * 2.4
        b.kugel((.28 + .05 * math.sin(i), math.cos(w) * .13, .52 + math.sin(w) * .13), (.075,) * 3, wolle, 5)
    b.kugel((-.46, 0, .46), (.06, .05, .1), wolle, 6)
    for i, (x, y) in enumerate(((.17, .13), (.17, -.13), (-.27, -.13), (-.27, .13))):
        p = phase + (0 if i % 2 == 0 else math.pi)
        v, h = .1 * math.sin(p), max(0, .07 * math.cos(p))
        b.rohr((x, y, .4), (x + v * .4, y, .22 + h * .5), .065, .042, kopf, 8, .02)
        b.rohr((x + v * .4, y, .22 + h * .5), (x + v, y, .05 + h), .04, .036, kopf, 8, .02)
        b.rohr((x + v + .01, y, h), (x + v + .01, y, .07 + h), .052, .042, dunkel(), 8, .02)
    nick = .015 * math.sin(phase * 2)
    k = Vector((.43, 0, .56 + nick))
    b.kugel(k, (.13, .105, .12), kopf, 10)
    b.rohr(k + Vector((.03, 0, -.01)), k + Vector((.17, 0, -.13)), .095, .06, kopf, 12, .02)
    b.kugel(k + Vector((.175, 0, -.135)), (.06, .058, .055), kopf, 8)
    b.kugel(k + Vector((-.03, 0, .1)), (.09, .08, .05), wolle, 6)
    for s in (-1, 1):
        auge(b, k + Vector((.085, s * .08, .045)), s, .85)
        b.kugel(k + Vector((.215, s * .025, -.12)), (.012,) * 3, dunkel(), 5)
        punkte = []
        for i in range(15):              # Schnecke: nach hinten, unten und wieder nach vorn
            t = i / 14
            w, q = 1.25 + t * 5.0, .155 * (1 - .42 * t)
            punkte.append((k + Vector((-.06 + math.cos(w) * q, s * (.07 + .15 * t ** .8), -.03 + math.sin(w) * q)), .062 * (1 - .72 * t) + .004))
        for (p, d), (p2, d2) in zip(punkte, punkte[1:]):
            b.rohr(p, p2, d * 1.08, d2, horn, 10, .12)
    r2 = (r[0] * 1.17, r[1] * 1.2, r[2] * 1.2)
    schale(b, m, (r2[0] * .995, r2[1] * .99, r2[2] * .99), -.27, .18, 1.75, saum)
    schale(b, m, (r2[0] * 1.01, r2[1] * 1.02, r2[2] * 1.02), -.245, .155, 1.62, tuch)
    return b


def eichhoernchen(phase, farbe="#c62c1c", wurf="schnee"):
    """Fernkampf: aufgerichtetes Eichhörnchen mit erhobenem Geschoss (wurf: "schnee" oder "schwamm").
    Halstuch und Tasche kennzeichnen das Dorf."""
    fell = material("hoernchenfell", "#5a2e17", "#8a4d27", korn=16, bump=.7)
    rute = material("hoernchenrute", "#4a2412", "#7c4322", korn=24, bump=1)
    hell = material("hoernchenbauch", "#cfc4ae", "#ebe3d0", korn=16)
    tuch, saum = material("wachtuch" + farbe, farbe, farbe, korn=8), material("saum", "#c9a24a", "#e0bd68", korn=6)
    b = Bau("eichhoernchen", 3)
    b.kugel((-.02, 0, .33), (.18, .17, .24), fell, 12, .06, 2)
    b.kugel((.03, 0, .5), (.14, .145, .17), fell, 12)
    b.kugel((.06, 0, .36), (.145, .12, .22), hell, 12)
    for s in (-1, 1):
        p = phase + (0 if s > 0 else math.pi)
        v, h = .09 * math.sin(p), max(0, .07 * math.cos(p))
        b.kugel((v * .5 - .01, s * .14, .21 + h * .5), (.15, .075, .14), fell, 10)      # Keulen
        b.kugel((v + .08, s * .14, .035 + h), (.125, .045, .035), fell, 8)
    b.rohr((.05, .13, .55), (.03, .29, .66), .05, .04, fell, 8, .01)            # Wurfarm
    b.rohr((.03, .29, .66), (-.02, .33, .82), .042, .036, fell, 8, .01)
    b.rohr((.06, -.13, .54), (.17, -.19, .45), .05, .038, fell, 8, .01)
    b.kugel((.19, -.19, .45), (.04, .035, .035), hell, 6)
    schwung = .05 * math.sin(phase)
    linie = glatt([(-.12, 0, .14), (-.28, schwung * .4, .15), (-.38, schwung * .7, .34), (-.34, schwung, .57), (-.28, schwung, .75), (-.36, schwung, .87), (-.46, schwung, .82)])
    for i, p in enumerate(linie):                                                # buschige Rute
        t = i / (len(linie) - 1)
        q = .06 + .085 * math.sin(math.pi * min(1, t * 1.02)) ** .7
        b.kugel(p, (q * .85, q, q * .85), rute, 7, .25, i)
        for _ in range(12):
            d = Vector((b.r.gauss(0, 1), b.r.gauss(0, 1), b.r.gauss(.3, 1))).normalized()
            b.rohr(p + d * q * .7, p + d * q * 1.12 + Vector((0, 0, .03)), .03, .004, rute, 5, .2)
    for q, dick, mat in ((.028, .152, saum), (.018, .16, tuch)):                  # Band um die Rute, auch von hinten zu sehen
        mitte, achse = linie[30], (linie[31] - linie[29]).normalized()
        b.rohr(mitte - achse * q * 1.8, mitte + achse * q * 1.8, dick, dick, mat, 18, .01)
    k = Vector((.09, 0, .76))
    b.kugel(k, (.155, .135, .135), fell, 12)
    b.kugel(k + Vector((.12, 0, -.045)), (.095, .075, .065), fell, 8)
    b.kugel(k + Vector((.09, 0, -.085)), (.085, .06, .045), hell, 8)
    b.kugel(k + Vector((.212, 0, -.03)), (.02, .024, .018), dunkel(), 6)
    for s in (-1, 1):
        auge(b, k + Vector((.105, s * .08, .045)), s, .95)
        b.rohr(k + Vector((-.03, s * .08, .09)), k + Vector((-.05, s * .115, .23)), .045, .018, fell, 8)
        b.rohr(k + Vector((-.05, s * .115, .21)), k + Vector((-.075, s * .135, .33)), .022, .002, rute, 6)   # Ohrpinsel
    # Halstuch, vorn und hinten als Zipfel, dazu die Tasche mit Vorrat
    b.rohr((.04, 0, .55), (.06, 0, .67), .2, .125, tuch, 18, .01)
    b.rohr((.038, 0, .535), (.04, 0, .555), .207, .203, saum, 18, .01)
    b.teil([(.19, -.13, .57), (.19, .13, .57), (.235, 0, .34), (.16, 0, .56)], [(0, 2, 1), (0, 3, 2), (3, 1, 2)], tuch, 0)
    b.kugel((-.01, -.235, .3), (.14, .075, .11), tuch, 10)
    b.kugel((-.01, -.235, .37), (.145, .08, .025), saum, 10)
    for ort in ((-.05, .34, .9), (.07, -.24, .41), (-.09, -.23, .42)):
        if wurf == "schnee":
            b.kugel(ort, (.09,) * 3, schnee(), 8)
        else:
            b.kasten(ort, (.17, .13, .11), schwamm(), Matrix.Rotation(.4, 3, "Z"), .05)
    return b


def eule(phase):
    f = material("eulenfeder", "#5b4630", "#86694a", korn=14, bump=.7)
    h = material("eulenbauch", "#b39c78", "#d3c09c", korn=18)
    b = Bau("eule", 3)
    b.kugel((0, 0, .5), (.24, .15, .15), f, 10)
    b.kugel((.05, 0, .46), (.19, .13, .12), h, 8)
    b.kugel((.25, 0, .58), (.13, .14, .13), f, 10)
    b.kasten((-.3, 0, .5), (.22, .2, .03), f)
    for s in (-1, 1):
        b.kugel((.35, s * .055, .6), (.03, .06, .06), h, 8)
        auge(b, Vector((.375, s * .058, .61)), 0, .9)
        w = .75 * math.sin(phase)
        for i in range(7):
            q = .13 + i * .085
            b.kasten((.03 - i * .022, s * (.1 + q * math.cos(w)), .55 + q * math.sin(w)), (.3 - i * .025, .1, .025), f,
                     Matrix.Rotation(s * w, 3, "X"), .2)
    b.rohr((.38, 0, .575), (.41, 0, .545), .022, .006, material("schnabel", "#b8651a", "#cf7d25", korn=5), 6)
    return b


# ---------- Kurven ----------
def glatt(p):
    q = []
    for i in range(len(p) - 1):
        a, b, c, d = (Vector(p[max(0, min(len(p) - 1, i + k))]) for k in (-1, 0, 1, 2))
        for s in range(12):
            t = s / 12
            q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return q + [Vector(p[-1])]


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


# ---------- Rendern ----------
def tageslicht():
    """Sonne und Himmel für Karte, Gebäude und Tiere."""
    licht(6.6 if winter else 5.2, himmel=("#a9c6f2" if winter else "#a8c6ee", 1.25), weich=1.2)


def licht(sonne=3.6, winkel=(50, 0, -38), himmel=("#9db4c9", .75), weich=2.5):
    s = bpy.data.objects.new("sonne", bpy.data.lights.new("sonne", "SUN"))
    s.data.energy, s.data.color, s.data.angle = sonne, (1, .9, .72), math.radians(weich)
    s.rotation_euler = [math.radians(x) for x in winkel]
    bpy.context.collection.objects.link(s)
    w = bpy.context.scene.world = bpy.data.worlds.new("himmel")
    w.use_nodes = True
    bg = next(x for x in w.node_tree.nodes if x.type == "BACKGROUND")
    bg.inputs[0].default_value, bg.inputs[1].default_value = lin(himmel[0]), himmel[1]


def rendern(pfad, breite, hoehe, massstab, blick=(0, 0, 0), neigung=52, drehung=0, proben=48, frei=False, kontur=0, ansicht="AgX", schauen="AgX - Punchy"):
    sc = bpy.context.scene
    k = bpy.data.objects.new("kamera", bpy.data.cameras.new("kamera"))
    k.data.type, k.data.ortho_scale, k.data.clip_end = "ORTHO", massstab, 300
    k.rotation_euler = (math.radians(neigung), 0, math.radians(drehung))
    k.location = Vector(blick) + k.rotation_euler.to_matrix() @ Vector((0, 0, 80))
    bpy.context.collection.objects.link(k)
    sc.camera = k
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.samples, c.use_denoising, c.max_bounces, c.use_adaptive_sampling = proben, True, 4, True
    sc.render.resolution_x, sc.render.resolution_y = breite, hoehe
    sc.render.film_transparent = frei
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if frei else "RGB"
    sc.view_settings.view_transform, sc.view_settings.look = ansicht, schauen
    sc.render.filepath = pfad
    bpy.ops.render.render(write_still=True)
    if kontur:
        konturieren(pfad, kontur)


# ---------- Kontur ----------
def konturieren(pfad, staerke):
    """Zeichnet um alles, was sich von seinem Hintergrund abhebt, eine feine dunkle Linie. staerke: Deckkraft.
    Dafür entsteht ein zweites Bild, das nur die Entfernung zur Kamera enthält, in doppelter Auflösung."""
    import numpy as np
    from PIL import Image, ImageEnhance
    from scipy.ndimage import gaussian_filter
    sc = bpy.context.scene
    b, h, je = sc.render.resolution_x, sc.render.resolution_y, 2 * max(sc.render.resolution_x, sc.render.resolution_y) / sc.camera.data.ortho_scale
    m = bpy.data.materials.new("entfernung")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    kam, spanne, glut_, aus = (n.new("ShaderNode" + x) for x in ("CameraData", "MapRange", "Emission", "OutputMaterial"))
    spanne.inputs[1].default_value, spanne.inputs[2].default_value = 40, 120
    l.new(kam.outputs["View Z Depth"], spanne.inputs[0])
    l.new(spanne.outputs[0], glut_.inputs[0])
    l.new(glut_.outputs[0], aus.inputs[0])
    for o in sc.objects:
        o.is_shadow_catcher = False
        o.hide_render = o.name.startswith("rauch")
    bpy.context.view_layer.material_override = m
    c = sc.cycles
    c.samples, c.use_denoising, c.pixel_filter_type, c.filter_width = 1, False, "BOX", .01
    sc.render.resolution_x, sc.render.resolution_y, sc.render.film_transparent = 2 * b, 2 * h, False
    sc.view_settings.view_transform, sc.view_settings.look = "Raw", "None"
    e = sc.render.image_settings
    e.file_format, e.color_mode, e.color_depth = "PNG", "BW", "16"
    sc.render.filepath = tief = str(pfad)[:-4] + "-tiefe.png"
    bpy.ops.render.render(write_still=True)
    t, k = np.asarray(Image.open(tief)).astype(np.float32) / 65535 * 80, 0
    for achse in (0, 1):               # Die Linie liegt außen: auf dem Bildpunkt, der weiter weg ist als sein Nachbar
        for d in (-3, 3):
            k = np.maximum(k, t - np.roll(t, d, achse))
    k[:4] = k[-4:] = 0
    k[:, :4] = k[:, -4:] = 0
    linie = np.clip((k - 3.6 / je - .12) / .3, 0, 1)
    linie = gaussian_filter(linie, .7).reshape(h, 2, b, 2).mean((1, 3))[..., None] * staerke
    bild = Image.open(pfad)
    rgb = np.asarray(ImageEnhance.Color(bild.convert("RGB")).enhance(1.12)).astype(np.float32)
    if bild.mode == "RGBA":
        alt = np.asarray(bild.getchannel("A")).astype(np.float32)[..., None] / 255
        neu = linie + alt * (1 - linie)
        rgb = (np.array(TINTE) * linie + rgb * alt * (1 - linie)) / np.maximum(neu, 1e-4)
        rgb = np.concatenate([rgb, neu * 255], -1)
    else:
        rgb = rgb * (1 - linie) + np.array(TINTE) * linie
    Image.fromarray(rgb.clip(0, 255).astype("uint8")).save(pfad)
    Path(tief).unlink()


def schnee_aufhellen(bild):
    """Schnee kommt mittelgrau aus der Kamera. Hebt helle, farblose Töne an und lässt sie leicht ins Blaue gehen, Farben und Schatten bleiben."""
    import numpy as np
    from PIL import Image
    alles = np.asarray(bild).astype(np.float32)
    v = alles[..., :3]
    hell = v @ np.array([.3, .59, .11], np.float32)
    grau = np.clip(1.5 - (v.max(-1) - v.min(-1)) / 40, 0, 1)[..., None]
    neu = np.interp(hell, [0, 80, 130, 188, 225, 255], [0, 80, 140, 226, 246, 255])
    ziel = v * (neu / np.maximum(hell, 1))[..., None] + np.clip((hell - 130) / 60, 0, 1)[..., None] * np.array([-5, 0, 7])
    v = np.clip(v + (ziel - v) * grau, 0, 255)
    return Image.fromarray(np.concatenate([v, alles[..., 3:]], -1).astype(np.uint8), bild.mode)
