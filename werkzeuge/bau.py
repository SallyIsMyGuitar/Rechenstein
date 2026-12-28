"""Bausteine und Modelle für die Grafiken von Rechenstein: Netze, Gebäude und Natur. Tiere stehen in tiere.py,
das Zeichnen im Comicstil in comic.py. 1 Einheit sind 44 CSS-Pixel auf der Karte, vorne ist -y."""
import math
import random

import bpy
from mathutils import Matrix, Vector, noise

from comic import GLANZ, GLUT, LICHT, OHNE_LINIE, SCHNEE, STILL, farbe, werkstoff

winter = False                    # vor dem Bauen setzen: Dächer und Bäume tragen dann Schnee

# Farbwelt. Jedes Gebäude hat ein eigenes Dach, damit man es auf einen Blick erkennt.
F = dict(
    putz="#ffeec9", putz2="#f6d9a6", balken="#8a4a2c", brett="#d08a48", brett2="#b86f38", hirn="#f5c97e", stein="#aeb4cf", stein2="#8d93b8",
    hellstein="#d5d8e6", dunkel="#3a2448", glut="#ffd34a", glut2="#ff9a2e", eisen="#5b6388", gold="#ffc531", schnee="#f4f8ff",
    dach_rot="#f0563c", dach_orange="#ff8f2b", dach_blau="#2f9fd0", dach_gruen="#3fa06a", dach_lila="#8a63d2", dach_gelb="#f3b63a", korn="#ffc93c", korn2="#f0a52a",
    acker="#a5613a", segel="#fff6dd", tanne="#1f8f68", tanne2="#17775c", laub="#5fbf3d", laub2="#43a43c", laub3="#8ccb3a",
)
ROT, LILA = "#ee3f34", "#8b4be0"    # die Farben der beiden Dörfer: eigenes und Gerdas


class Bau:
    """Sammelt Teile in einem Objekt. Zwischen Teilen verschiedener Gruppen zeichnet comic.py eine Kontur,
    innerhalb einer Gruppe nur an Kanten und Tiefensprüngen."""

    def __init__(self, name, saat=1):
        self.name, self.r = name, random.Random(saat)
        self.v, self.f, self.farbe, self.kenn, self.weich, self.nr, self.fest = [], [], [], [], [], 10, None

    def gruppe(self):
        """Alle Teile im with-Block gehören zusammen."""
        bau = self

        class Block:
            def __enter__(self):
                self.vorher = bau.fest
                bau.nr += 1
                bau.fest = bau.nr

            def __exit__(self, *_):
                bau.fest = self.vorher
        return Block()

    def teil(self, punkte, flaechen, ton, merkmal=SCHNEE, weich=False):
        o = len(self.v)
        if self.fest is None:
            self.nr += 1
        c, k = farbe(F.get(ton, ton)), self.fest or self.nr
        self.v += [tuple(p) for p in punkte]
        self.farbe += [(*c, 1)] * len(punkte)
        self.kenn += [(k, merkmal, 0, 1)] * len(punkte)
        self.f += [[o + i for i in f] for f in flaechen]
        self.weich += [weich] * len(flaechen)

    def kasten(self, mitte, mass, ton, dreh=None, oben=1.0, merkmal=SCHNEE):
        x, y, z = (s / 2 for s in mass)
        p = [Vector((sx * x * (oben if sz > 0 else 1), sy * y * (oben if sz > 0 else 1), sz * z))
             for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        if dreh:
            p = [dreh @ q for q in p]
        self.teil([q + Vector(mitte) for q in p], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], ton, merkmal)

    def balken(self, a, b, dick, ton, merkmal=SCHNEE):
        a, b = Vector(a), Vector(b)
        self.kasten((a + b) / 2, (dick, dick, (b - a).length), ton, (b - a).to_track_quat("Z", "Y").to_matrix(), merkmal=merkmal)

    def rohr(self, a, b, r1, r2, ton, n=28, merkmal=SCHNEE):
        a, b = Vector(a), Vector(b)
        self.profil(a, [(r1, 0), (r2, (b - a).length)], ton, n, (b - a).to_track_quat("Z", "Y").to_matrix(), merkmal)

    def profil(self, ort, linie, ton, n=24, dreh=None, merkmal=SCHNEE, eckig=False):
        """Drehkörper aus (Radius, Höhe) von unten nach oben, mit Deckeln."""
        ort, dreh = Vector(ort), dreh or Matrix.Identity(3)
        p = [ort + dreh @ Vector((math.cos(i * math.tau / n) * r, math.sin(i * math.tau / n) * r, z)) for r, z in linie for i in range(n)]
        m = len(linie)
        f = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(m - 1) for i in range(n)]
        if self.fest is None:
            self.nr += 1
        vorher, self.fest = self.fest, self.fest or self.nr
        self.teil(p, f, ton, merkmal, not eckig)
        self.teil(p[:n], [tuple(range(n))[::-1]], ton, merkmal)
        self.teil(p[-n:], [tuple(range(n))], ton, merkmal)
        self.fest = vorher

    def kugel(self, m, r, ton, n=14, beule=0, saat=0, dreh=None, merkmal=0, stauch=0):
        """Ellipsoid. beule: unregelmäßige Form, stauch: unten breiter als oben (wie ein Tropfen)."""
        r = (r,) * 3 if isinstance(r, (int, float)) else r
        p, f = [], []
        for i in range(n + 1):
            for j in range(2 * n):
                t, a = math.pi * i / n, math.pi * j / n
                d = Vector((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t)))
                k = 1 + beule * noise.noise(d * 1.7 + Vector((saat, saat, saat)))
                w = 1 - stauch * d.z
                q = Vector((d.x * r[0] * w, d.y * r[1] * w, d.z * r[2])) * k
                p.append(Vector(m) + (dreh @ q if dreh else q))
        for i in range(n):
            for j in range(2 * n):
                f.append((i * 2 * n + j, (i + 1) * 2 * n + j, (i + 1) * 2 * n + (j + 1) % (2 * n), i * 2 * n + (j + 1) % (2 * n)))
        self.teil(p, f, ton, merkmal, True)

    def schlauch(self, punkte, radien, ton, n=12, merkmal=0):
        """Runder Schlauch entlang einer Punktfolge, Enden rund."""
        punkte = [Vector(p) for p in punkte]
        ringe = []
        for i, (p, r) in enumerate(zip(punkte, radien)):
            t = (punkte[min(i + 1, len(punkte) - 1)] - punkte[max(i - 1, 0)]).normalized()
            q = t.to_track_quat("Z", "Y").to_matrix()
            ringe.append([p + q @ Vector((math.cos(j * math.tau / n) * r, math.sin(j * math.tau / n) * r, 0)) for j in range(n)])
        m = len(ringe)
        if self.fest is None:
            self.nr += 1
        vorher, self.fest = self.fest, self.fest or self.nr
        self.teil([p for r in ringe for p in r], [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(m - 1) for j in range(n)], ton, merkmal, True)
        for p, r in ((punkte[0], radien[0]), (punkte[-1], radien[-1])):
            self.kugel(p, r, ton, 7, merkmal=merkmal)
        self.fest = vorher

    def netz(self):
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.v, [], self.f)
        me.materials.append(werkstoff())
        me.polygons.foreach_set("use_smooth", self.weich)
        for name, werte in (("farbe", self.farbe), ("kenn", self.kenn)):
            me.color_attributes.new(name, "FLOAT_COLOR", "POINT").data.foreach_set("color", [x for w in werte for x in w])
        me.update()
        return me

    def objekt(self, ort=(0, 0, 0), dreh=0, skal=1):
        return setze(self.netz(), ort, dreh, skal)


def setze(me, ort, dreh=0, skal=1):
    o = bpy.data.objects.new(me.name, me)
    o.location, o.rotation_euler = ort, (0, 0, dreh)
    o.scale = (skal,) * 3 if isinstance(skal, (int, float)) else skal
    bpy.context.collection.objects.link(o)
    return o


def drehz(w): return Matrix.Rotation(w, 3, "Z")


# ---------- Bauteile ----------
def dach(b, w, d, h0, hoch, ton, ueber=.22, bahnen=4, schwung=.3, spalten=6):
    """Geschwungenes Satteldach mit First entlang x: unten flacher, der First hängt etwas durch. Dazu Reihen von Schindeln
    als dunklere Kanten und im Winter eine dicke Schneedecke, unter der die Traufe hervorschaut."""
    halb, lang = d / 2 + ueber, w / 2 + ueber

    def punkt(u, t, s, plus=0):                          # u: -1 bis 1 entlang x, t: 0 First bis 1 Traufe
        y = s * halb * t
        z = h0 - .16 + (hoch + .16) * ((1 - t) + schwung * (t * t - t)) + .1 * u * u * (1 - .4 * t)
        return Vector((u * lang * (1 + .05 * (1 - t)), y, z + plus))

    def flaeche(t0, t1, dicke, heb, ton, merkmal=0, rand=None):
        n = 14
        with b.gruppe():
            for s in (-1, 1):
                oben, unten = [], []
                for i in range(n + 1):
                    u = -1 + 2 * i / n
                    r = rand(u, s) if rand else 0
                    oben.append(punkt(u, t0, s, heb))
                    unten.append(punkt(u, min(1.02, t1 + r), s, heb + dicke))
                p = oben + unten + [q - Vector((0, 0, dicke + .05)) for q in unten]
                m = n + 1
                f = []
                for i in range(n):
                    v = [(i, i + 1, m + i + 1, m + i), (m + i, m + i + 1, 2 * m + i + 1, 2 * m + i)]
                    f += v if s < 0 else [q[::-1] for q in v]
                b.teil(p, f, ton, merkmal)
                for e in (0, n):                          # Stirnseiten
                    b.teil([p[e], p[m + e], p[2 * m + e], p[e] - Vector((0, 0, .1))], [(0, 1, 2, 3)], ton, merkmal)
    for i in range(bahnen - 1, -1, -1):
        t0, t1 = i / bahnen, (i + 1) / bahnen
        flaeche(max(0, t0 - .02), t1, .07, .02, ton if i % 2 == 0 else abdunkeln(ton, .93))
        if not (winter and i < bahnen - 2):
            for k in range(1, spalten + 1):               # einzelne Schindeln, versetzt
                u = -1 + 2 * (k - (.5 if i % 2 else 0)) / spalten
                if abs(u) > .96 or b.r.random() < .35:
                    continue
                q, r = punkt(u, t1 - .02, -1, .105), punkt(u, t0 + .06, -1, .085)
                b.balken(q, r, .035, abdunkeln(ton, .7), OHNE_LINIE)
    if winter:
        flaeche(0, .74, .13, .06, "schnee", 0, lambda u, s: .13 * math.sin(u * 7 + s) + .05 * math.sin(u * 17))
    else:
        with b.gruppe():
            for i in range(9):
                u0, u1 = -1 + 2 * i / 9, -1 + 2 * (i + 1) / 9
                b.balken(punkt(u0, 0, 1, .06), punkt(u1, 0, 1, .06), .17, aufhellen(ton, .18))


def abdunkeln(ton, k):
    c = farbe(F.get(ton, ton))
    return "#" + "".join(f"{round(255 * x * (k if i < 2 else k ** .7)):02x}" for i, x in enumerate(c))


def aufhellen(ton, k):
    return "#" + "".join(f"{round(255 * (x + (1 - x) * k)):02x}" for x in farbe(F.get(ton, ton)))


def fenster(b, ort, b0=.3, h0=.34, dreh=0):
    """Leuchtendes Fenster mit Rahmen, Blick nach -y."""
    r, o = drehz(dreh), Vector(ort)
    b.kasten(o, (b0 + .13, .07, h0 + .13), "balken", r, merkmal=0)
    b.kasten(o + r @ Vector((0, -.04, 0)), (b0, .04, h0), "glut", r, merkmal=GLUT | OHNE_LINIE | LICHT)
    b.kasten(o + r @ Vector((0, -.07, 0)), (.045, .03, h0), "balken", r, merkmal=OHNE_LINIE)
    b.kasten(o + r @ Vector((0, -.07, 0)), (b0, .03, .045), "balken", r, merkmal=OHNE_LINIE)
    b.kasten(o + r @ Vector((0, -.08, -h0 / 2 - .08)), (b0 + .2, .14, .07), "brett", r)


def tuer(b, ort, b0=.5, h0=.85, ton="brett", dreh=0):
    r, o = drehz(dreh), Vector(ort)
    n = 10
    form = [(-b0 / 2, 0), (b0 / 2, 0)] + [(math.cos(math.pi * i / n) * b0 / 2, h0 - b0 / 2 + math.sin(math.pi * i / n) * b0 / 2) for i in range(n + 1)]
    for mal, tief, f, mk in ((1.28, .05, "balken", 0), (1, .1, ton, 0)):
        q = [(x * mal, z * (1 + (mal - 1) * .4)) for x, z in form]
        p = [o + r @ Vector((x, -tief, z)) for x, z in q] + [o + r @ Vector((x, .1, z)) for x, z in q]
        m = len(q)
        b.teil(p, [tuple(range(m))] + [(i, m + i, m + (i + 1) % m, (i + 1) % m) for i in range(m)], f, mk)
    b.kugel(o + r @ Vector((b0 * .28, -.13, h0 * .45)), .045, "gold", 6)


def schlot(b, x, y, z0, z1, ton="stein"):
    b.kasten((x, y, (z0 + z1) / 2), (.34, .34, z1 - z0), ton, oben=.92)
    b.kasten((x, y, z1 + .05), (.46, .46, .14), abdunkeln(ton, .85))


def haus(name, w=2.1, d=1.45, h=1.45, hoch=1.15, deck="dach_rot", wand="putz", saat=1, schlotx=-.55, mit_tuer=.32, fach=True):
    """Fachwerkhaus: die Wände werden nach oben breiter, das Dach ist groß und geschwungen."""
    b = Bau(name, saat)
    k = .9                                                # Fuß schmaler als die Traufe
    b.kasten((0, 0, .12), (w * k + .2, d * k + .2, .28), "stein")
    with b.gruppe():
        p = [(sx * w / 2 * (k if z < .5 else 1), sy * d / 2 * (k if z < .5 else 1), z) for z in (.2, h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        b.teil(p, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], wand, 0)
        for sx in (-1, 1):
            b.teil([(sx * w / 2, -d / 2, h), (sx * w / 2, d / 2, h), (sx * w / 2, 0, h + hoch * .8)], [(0, 1, 2) if sx > 0 else (0, 2, 1)], wand, 0)
    if fach:
        q = lambda x, z: (x * (k + (1 - k) * (z - .2) / (h - .2)), -d / 2 * (k + (1 - k) * (z - .2) / (h - .2)) - .02, z)
        with b.gruppe():
            for x in (-w / 2 + .06, w / 2 - .06, -.02):
                b.balken(q(x, .22), q(x, h), .13, "balken", 0)
            b.balken(q(-w / 2, h - .08), q(w / 2, h - .08), .13, "balken", 0)
        for sx in (1,):
            with b.gruppe():
                x = sx * (w / 2 + .02)
                b.balken((x, -d / 2, h), (x, d / 2, h), .13, "balken", 0)
                b.balken((x, 0, h), (x, 0, h + hoch * .7), .12, "balken", 0)
                b.balken((x * k, 0, .25), (x, 0, h), .12, "balken", 0)
    if schlotx is not None:
        schlot(b, w * schlotx * .6, .22, h + hoch * .3, h + hoch + .42)
    dach(b, w, d, h, hoch, deck)
    y = -d / 2 * (k + .05)
    if mit_tuer is not None:
        tuer(b, (w * mit_tuer - .1, y - .02, .2), .54, .98, "dach_blau" if deck != "dach_blau" else "dach_rot")
        fenster(b, (-w * .23, y - .04, .86), .42, .44)
    fenster(b, (w / 2 + .02, -d * .2, .86), .34, .42, math.pi / 2)
    b.kasten((w / 2 + .06, 0, h + hoch * .32), (.05, .26, .3), "dunkel", merkmal=0)
    return b


def quader(b, r, z0, z1, n, ton="hellstein", saat=0, x=0, y=0, r2=None):
    """Einzelne sichtbare Mauersteine auf einer runden Wand statt einer ganzen Textur."""
    q = random.Random(saat)
    for _ in range(n):
        a, z = q.uniform(-2.9, .3), q.uniform(z0, z1)
        t = (z - z0) / (z1 - z0)
        rr = r + ((r2 or r) - r) * t
        b.kasten((x + math.cos(a) * rr, y + math.sin(a) * rr, z), (.05, q.choice((.2, .26, .32)), .13), ton, drehz(a), merkmal=OHNE_LINIE)


def fahne(b, ort, ton, hoch=1.25, lang=1.05, breit=.62, winkel=0):
    o, r = Vector(ort), drehz(winkel)
    b.rohr(o, o + Vector((0, 0, hoch)), .05, .045, "balken", 8)
    b.kugel(o + Vector((0, 0, hoch + .04)), .09, "gold", 8)
    n, p, f = 14, [], []
    for i in range(n + 1):
        x = i / n
        y, z = .13 * math.sin(x * 7.5) * (.25 + x), .06 * math.sin(x * 6 + .5)
        ein = .24 * max(0, x - .72) / .28                 # Schwalbenschwanz
        for t in (0, .5, 1):
            p.append(o + r @ Vector((.05 + (x * lang if t != .5 else x * lang * (1 - .26 * (x > .72) * (x - .72) / .28)), y, hoch - .06 - breit * t + z)))
        if i:
            k = 3 * i
            f += [(k - 3, k - 2, k + 1, k), (k - 2, k - 1, k + 2, k + 1)]
    b.teil(p, f, ton, GLUT, True)


def turm(name, hoehe=2.7, r=.78, ton=ROT, saat=2, burg=False):
    """Wehrturm mit ausladender Krone, Stoffbahn und Fahne in der Farbe des Dorfs."""
    b = Bau(name, saat)
    b.profil((0, 0, 0), [(r * 1.22, 0), (r * 1.06, .25), (r * .92, hoehe * .72), (r * 1.0, hoehe * .86)], "stein", 48, merkmal=0)
    quader(b, r * 1.08, .3, hoehe * .72, 13 if not burg else 20, "hellstein", saat, r2=r * .93)
    quader(b, r * 1.08, .3, hoehe * .72, 7 if not burg else 10, "stein2", saat + 9, r2=r * .93)
    b.profil((0, 0, hoehe * .8), [(r * .98, 0), (r * 1.34, hoehe * .13), (r * 1.34, hoehe * .13 + .3)], "hellstein", 48, merkmal=0)
    top = hoehe * .93 + .3
    b.profil((0, 0, top - .14), [(r * 1.12, 0), (r * 1.12, .15)], "brett", 24)
    zinnen = 9
    for j in range(zinnen):
        a = j * math.tau / zinnen - math.pi / 2
        b.kasten((math.cos(a) * r * 1.23, math.sin(a) * r * 1.23, top + .17), (.24, r * .56, .42), "hellstein", drehz(a))
    tuer(b, (0, -r * 1.12, .02), .5, .82)
    for a, z in ((-2.35, hoehe * .5), (-.72, hoehe * .42)):
        rr = r * 1.0
        b.kasten((math.cos(a) * rr, math.sin(a) * rr, z), (.1, .17, .44), "dunkel", drehz(a), merkmal=0)
    # Stoffbahn mit Zacken
    z1, z0, br = hoehe * .8, hoehe * .8 - .82, .27
    p = [(-br, -r * 1.0, z1), (br, -r * 1.0, z1), (br, -r * 1.08, z0), (0, -r * 1.1, z0 - .2), (-br, -r * 1.08, z0)]
    b.teil(p, [(0, 4, 3, 2, 1)], ton, GLUT)
    b.kasten((0, -r * 1.12, (z0 + z1) / 2 - .02), (.2, .03, .2), "gold", Matrix.Rotation(math.pi / 4, 3, "Y"), merkmal=OHNE_LINIE)
    fahne(b, (0, .1, top), ton, 1.5 if not burg else 1.7, 1.15, .7)
    return b


def bergfried(ton):
    return turm("bergfried", 3.5, .98, ton, 2, burg=True)


def muehle(name="muehle", winkel=.42):
    b = Bau(name, 5)
    b.profil((0, 0, 0), [(1.02, 0), (.98, .5)], "stein", 48)
    b.profil((0, 0, .5), [(.86, 0), (.6, 1.95)], "putz", 48, merkmal=0)
    b.profil((0, 0, 2.38), [(.68, 0), (.7, .12)], "balken", 48, merkmal=0)
    b.profil((0, 0, 2.5), [(.86, -.06), (.74, .16), (.42, .62), (.13, .98), (.03, 1.12)], "dach_rot", 48, merkmal=0)
    if winter:
        b.profil((0, 0, 2.62), [(.74, .05), (.7, .16), (.42, .6), (.14, .96), (.02, 1.14)], "schnee", 48, merkmal=0)
    b.kugel((0, 0, 3.68), .1, "gold", 8)
    tuer(b, (0, -.96, .02), .48, .85, "dach_blau")
    fenster(b, (.34, -.68, 1.45), .26, .32, .45)
    nabe = Vector((0, -1.06, 2.5))
    b.rohr((0, -.4, 2.5), nabe, .15, .13, "balken", 12)
    for i in range(4):
        rot = Matrix.Rotation(i * math.pi / 2 + winkel, 3, "Y")
        q = lambda x, z, y=0: nabe + rot @ Vector((x, y, z))
        b.balken(q(0, 0), q(0, 1.95), .12, "balken", 0)
        with b.gruppe():
            b.teil([q(.05, .42, .02), q(.56, .42, .02), q(.5, 1.92, .02), q(.05, 1.92, .02)], [(0, 1, 2, 3)], "segel", 0)
        for z in (.8, 1.17, 1.54):
            b.balken(q(.05, z), q(.54 - z * .02, z), .045, "brett2", OHNE_LINIE)
    b.kugel(nabe + Vector((0, -.05, 0)), .17, "gold", 9)
    return b


# ---------- Natur ----------
def tanne(name, saat):
    """Drei gezackte Etagen, im Winter mit Schneehauben."""
    b = Bau(name, saat)
    b.rohr((0, 0, 0), (0, 0, .5), .13, .11, "balken", 8, 0)
    dreh = b.r.uniform(0, 6)
    for z, r, h in ((.38, .74, .9), (.88, .6, .82), (1.36, .44, .86)):
        n = 9

        def etage(r, z, h, ton, zack):
            p = [(0, 0, z + h)]
            for i in range(2 * n):
                a, q = i * math.pi / n + dreh, r * (1 if i % 2 else zack)
                p.append((math.cos(a) * q, math.sin(a) * q, z - (.1 if i % 2 else 0)))
            b.teil(p + [(0, 0, z + .12)], [(0, i + 1, (i + 1) % (2 * n) + 1) for i in range(2 * n)] + [(2 * n + 1, (i + 1) % (2 * n) + 1, i + 1) for i in range(2 * n)], ton, 0, True)
        etage(r, z, h, "tanne" if z != .88 else "tanne2", .78)
        if winter:
            etage(r * .82, z + .13, h - .06, "schnee", .72)
    return b


def laubbaum(name, saat, ton="laub"):
    """Krone aus wenigen großen Ballen. Im Winter trägt sie Raureif und Schnee."""
    b = Bau(name, saat)
    b.schlauch([(0, 0, 0), (.02, 0, .4), (0, 0, .8)], [.16, .11, .12], "balken", 8)
    ballen = [(0, 0, 1.42, .6)] + [(math.cos(a) * .42, math.sin(a) * .42, b.r.uniform(1.0, 1.2), b.r.uniform(.38, .46)) for a in (b.r.random() + i * math.tau / 5 for i in range(5))]
    with b.gruppe():
        for i, (x, y, z, q) in enumerate(ballen):
            b.kugel((x, y, z), (q, q, q * .9), ton, 10, .25, saat + i)
    if winter:
        with b.gruppe():
            for i, (x, y, z, q) in enumerate(ballen):
                b.kugel((x, y + q * .12, z + q * .34), (q * .86, q * .82, q * .66), "schnee", 9, .3, saat + i)
    return b


def fels(name, saat, ton="stein"):
    """Kantiger Brocken."""
    b = Bau(name, saat)
    n, ringe = 7, ((.52, 0), (.56, .22), (.36, .5), (.12, .62))
    p = [Vector((math.cos((j + b.r.uniform(-.25, .25)) * math.tau / n) * r * b.r.uniform(.82, 1.15), math.sin(j * math.tau / n) * r * .85, z * b.r.uniform(.85, 1.15))) for r, z in ringe for j in range(n)]
    f = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(3) for j in range(n)]
    b.teil(p, f + [tuple(range(3 * n, 4 * n))], ton)
    return b


def gipfel(name, saat, ton="stein"):
    """Kantiger Berggipfel mit Radius 1 und Höhe 1, oben mit gezackter Schneehaube."""
    b = Bau(name, saat)
    n = 8
    w = [(j + b.r.uniform(-.22, .22)) * math.tau / n for j in range(n)]
    grat = [b.r.uniform(.82, 1.18) if j % 2 else b.r.uniform(.6, .8) for j in range(n)]
    ringe = [(1.0, 0), (.66, .36), (.34, .7), (.0, 1.0)]
    q = [[Vector((math.cos(a) * r * g + .06 * b.r.uniform(-1, 1) * (0 < z < 1), math.sin(a) * r * g, z + (.05 * b.r.uniform(-1, 1) if 0 < z < 1 else 0))) for a, g in zip(w, grat)] for r, z in ringe]
    p = [x for r in q for x in r]
    b.teil(p, [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(3) for j in range(n)], ton, 0)
    haube = [Vector((0, 0, 1.03))] + [(q[1][j].lerp(q[2][j], (.35 if j % 2 else .85) if winter else (.8 if j % 2 else 1.0)) if j % 2 or winter else q[2][j]) * 1.03 for j in range(n)]
    mitte = [q[2][j] * 1.045 for j in range(n)]
    b.teil([haube[0]] + mitte + haube[1:], [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [(1 + j, 1 + n + j, 1 + n + (j + 1) % n, 1 + (j + 1) % n) for j in range(n)], "schnee", 0)
    return b


def brunnen(ort):
    b = Bau("brunnen", 13)
    b.profil((0, 0, 0), [(.46, 0), (.5, .4), (.38, .42), (.36, .2)], "hellstein", 16)
    for s in (-1, 1):
        b.balken((s * .42, 0, .2), (s * .42, 0, 1.15), .1, "balken")
    b.balken((-.42, 0, .92), (.42, 0, .92), .08, "brett")
    b.kasten((.05, -.05, .6), (.2, .2, .22), "brett2", oben=1.2)
    dach(b, .8, .6, 1.1, .5, "dach_blau", .16, 2, .2, 3)
    b.objekt(ort, .25, 1.1)


def mauer(ort, hoehe, saat):
    """Zwei Mauerstücke neben dem Bergfried."""
    x, y = ort
    b = Bau("mauer", saat)
    for s in (-1, 1):
        z = min(hoehe(x + s * (1.3 + i * .5), y) for i in range(5))
        b.kasten((x + s * 2.3, y + .1, z + .5), (2.5, .5, 1.3), "stein")
        for i in range(5):
            b.kasten((x + s * (1.32 + i * .52), y + .06, z + 1.3), (.32, .58, .36), "hellstein")
        q = random.Random(saat + s)
        for _ in range(8):
            b.kasten((x + s * q.uniform(1.3, 3.3), y - .16, z + q.uniform(.05, .95)), (q.choice((.24, .34)), .04, .14), q.choice(("hellstein", "stein2")), merkmal=OHNE_LINIE)
        b.profil((x + s * 3.6, y + .1, z - .3), [(.5, 0), (.44, 1.6), (.56, 1.75), (.56, 1.95)], "stein", 16)
        b.profil((x + s * 3.6, y + .1, z + 1.62), [(.72, 0), (.4, .45), (.03, 1.0)], "schnee" if winter else "dach_blau", 16, merkmal=0)
    b.objekt()


# ---------- Kurven ----------
def glatt(p):
    q = []
    for i in range(len(p) - 1):
        a, b, c, d = (Vector(p[max(0, min(len(p) - 1, i + k))]) for k in (-1, 0, 1, 2))
        for s in range(12):
            t = s / 12
            q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return q + [Vector(p[-1])]
