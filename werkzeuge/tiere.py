"""Die Tiere von Rechenstein, Blick nach +x. phase: Schritt im Laufzyklus, pose: geht, steht, jubel, denkt oder wirft.
nick: So weit hebt das Tier den Kopf. Auf der Karte schaut man von oben, dort hebt es ihn zur Betrachterin und zum Betrachter."""
import math

import bpy                       # muss vor mathutils stehen
from mathutils import Matrix, Vector

from bau import Bau, abdunkeln, aufhellen, ROT, LILA, glatt
from comic import GLANZ, GLUT, OHNE_LINIE

AUGE, PUPILLE = "#ffffff", "#24173a"


class Kopf:
    """Ein Kopf mit eigenem Koordinatensystem, damit Augen, Ohren und Schnauze beim Nicken mitgehen."""

    def __init__(self, b, mitte, nick=0, seite=0):
        self.b, self.m, self.r = b, Vector(mitte), Matrix.Rotation(-nick, 3, "Y") @ Matrix.Rotation(seite, 3, "X")

    def p(self, x, y, z): return self.m + self.r @ Vector((x, y, z))

    def kugel(self, x, y, z, r, ton, n=12, dreh=None, merkmal=0, **mehr):
        self.b.kugel(self.p(x, y, z), r, ton, n, dreh=self.r @ dreh if dreh else self.r, merkmal=merkmal, **mehr)

    def linie(self, punkte, dick, ton=PUPILLE):
        self.b.schlauch([self.p(*q) for q in punkte], [dick] * len(punkte), ton, 6, OHNE_LINIE)

    def augen(self, x, y, z, r, pose, lid=None, zorn=.35, brille=False):
        """Große Augen. lid: Farbe des Augenlids, zorn: Neigung der Brauen nach innen, positiv wirkt frech."""
        for s in (-1, 1):
            if pose == "jubel":                           # zugekniffen vor Freude
                self.linie([(x + r * .5, s * (y + r * .75 * math.cos(w)), z - r * .1 + r * .75 * math.sin(w)) for w in [math.pi * i / 8 for i in range(9)]], r * .2)
                continue
            self.kugel(x, s * y, z, (r * .62, r * .92, r * 1.08), AUGE, 12)
            blick = (.12, .3) if pose == "denkt" else (-.12, -.02)
            self.kugel(x + r * .42, s * (y - r * (.12 if pose != "denkt" else .0)) + (r * .2 if pose == "denkt" else 0), z + r * blick[1], (r * .3, r * .46, r * .56), PUPILLE, 10, merkmal=OHNE_LINIE)
            self.kugel(x + r * .66, s * (y - r * .12) + r * .16, z + r * (blick[1] + .22), (r * .12, r * .16, r * .17), AUGE, 7, merkmal=OHNE_LINIE)
            if lid:                                       # Lid mit schräger Unterkante, eine Braue hochgezogen
                hoch, w = {"denkt": (1.16, -.12), "steht": (1.2, .1) if s > 0 else (.82, zorn * .7)}.get(pose, (.92, zorn * .6) if zorn >= .45 else (1.12, .1) if s > 0 else (.9, .16))
                self.kugel(x - r * .02, s * y, z + r * hoch, (r * .78, r * 1.1, r * .42), lid, 12, Matrix.Rotation(s * w, 3, "X"))


def beine(b, phase, fuss, gross=(.2, .13, .09), y=.19, geht=True, z=0):
    for s in (-1, 1):
        w = phase + (0 if s > 0 else math.pi)
        v, h = (.17 * math.sin(w), max(0, .13 * math.cos(w))) if geht else (.02, 0)
        b.kugel((v + .07, s * y, gross[2] + h + z), gross, fuss, 10)


def arme(b, pose, phase, ton, hand, schulter=(.04, .3, .8), dick=.095, lang=1.0):
    """Zwei Arme, je nach Pose. Liefert die Orte der Hände (rechts vom Tier, links vom Tier)."""
    x, y, z = schulter
    orte = []
    for s in (-1, 1):
        w = math.sin(phase + (math.pi if s > 0 else 0))
        if pose == "jubel":
            k = [(x, s * y, z), (x + .03, s * (y + .26), z + .14), (x + .06, s * (y + .3), z + .5)]
        elif pose == "steht":                             # Hände in die Hüften
            k = [(x, s * y, z), (x - .02, s * (y + .3), z - .17), (x + .14, s * (y + .06), z - .36)]
        elif pose == "denkt" and s < 0:                   # Hand ans Kinn
            k = [(x, s * y, z), (x + .22, s * (y + .14), z - .2), (x + .44, s * (y - .16), z + .1)]
        elif pose == "wirft" and s > 0:
            k = [(x, s * y, z), (x - .1, s * (y + .24), z + .12), (x - .16, s * (y + .26), z + .46)]
        else:
            k = [(x, s * y, z), (x + .06 + .12 * w, s * (y + .15), z - .2), (x + .14 + .24 * w, s * (y + .1), z - .4)]
        k = [Vector(k[0])] + [Vector(k[0]) + (Vector(q) - Vector(k[0])) * lang for q in k[1:]]
        punkte = glatt(k)
        b.schlauch(punkte, [dick] * len(punkte), ton, 10)
        b.kugel(punkte[-1], dick * 1.3, hand, 9)
        orte.append(punkte[-1])
    return orte


def mund(k, x, z, breit, pose, offen=False):
    if pose == "jubel" or offen:
        k.kugel(x - .03, 0, z - breit * .25, (.06, breit * .62, breit * .5), "#8e2440", 10)
        k.kugel(x - .005, 0, z - breit * .48, (.045, breit * .4, breit * .2), "#ff8b94", 8, merkmal=OHNE_LINIE)
    else:                                                 # schiefes Grinsen
        k.linie([(x + .02 - .5 * abs(t) ** 2 * breit, t * breit, z + breit * (.5 * t * t + .16 * t)) for t in [-1 + i / 5 for i in range(11)]], .018)


def rumpf(b, r=(.31, .36, .42), z=.56, fell="#a85f33", bauch="#f0c48e", stauch=.18):
    with b.gruppe():
        b.kugel((0, 0, z), r, fell, 26, stauch=stauch)
    b.kugel((r[0] * .32, 0, z - .03), (r[0] * .82, r[1] * .74, r[2] * .84), bauch, 26, stauch=stauch, merkmal=OHNE_LINIE)


def wippen(pose, phase): return .035 * abs(math.sin(phase)) if pose in ("geht", "wirft") else 0


def halstuch(b, z, ton, r=.3, x=.02):
    b.profil((x, 0, z - .09), [(r * 1.02, 0), (r * 1.16, .08), (r * .92, .19)], ton, 28, merkmal=0)
    b.teil([(x + r * .85, -.2, z), (x + r * .85, .2, z), (x + r * 1.3, .02, z - .3), (x + r * .6, 0, z)], [(0, 2, 1), (0, 3, 2), (3, 1, 2)], ton, 0)


# ---------- Dorfbewohner ----------
def biber(phase=0, pose="geht", nick=.45):
    fell, hell = "#b5622f", "#f7cf98"
    b, h = Bau("biber", 3), wippen(pose, phase)
    beine(b, phase, abdunkeln(fell, .7), geht=pose == "geht")
    rumpf(b, z=.56 + h, fell=fell, bauch=hell)
    schwanz = [(-.25, 0, .22), (-.42, .05 * math.sin(phase), .2), (-.8, .1 * math.sin(phase), .3)]
    b.kugel(Vector(schwanz[1]) + Vector((-.16, 0, .04)), (.36, .25, .055), "#6d4152", 14, dreh=Matrix.Rotation(.3, 3, "Y"))
    for i in (-1, 0, 1):
        q = Vector(schwanz[1]) + Vector((-.16 + i * .14, 0, .1 - i * .045))
        for s in (-1, 1):
            b.balken(q + Vector((-.05, -.12 * s, 0)), q + Vector((.05, .12 * s, 0)), .02, "#4a2a44", OHNE_LINIE)
    haende = arme(b, pose, phase, fell, abdunkeln(fell, .8), (.04, .31, .82 + h))
    halstuch(b, .94 + h, "#ff9d2e", .3)
    k = Kopf(b, (.07, 0, 1.24 + h), nick)
    with b.gruppe():
        k.kugel(0, 0, 0, (.38, .42, .37), fell, 16)
        for s in (-1, 1):
            k.kugel(-.05, s * .34, .27, (.09, .12, .12), fell, 9)
    for s in (-1, 1):
        k.kugel(.0, s * .35, .27, (.05, .075, .075), "#ff9f8a", 7, merkmal=OHNE_LINIE)
        k.kugel(.3, s * .12, -.12, (.15, .16, .13), hell, 11)
    k.b.kasten(k.p(.37, 0, -.3), (.06, .17, .17), "#ffffff", k.r, merkmal=0)
    k.b.kasten(k.p(.405, 0, -.3), (.01, .02, .15), PUPILLE, k.r, merkmal=OHNE_LINIE)
    k.kugel(.43, 0, -.02, (.075, .11, .075), "#3a2440", 9, merkmal=GLANZ)
    k.augen(.27, .155, .13, .135, pose, abdunkeln(fell, .82))
    if pose == "geht":                                    # trägt einen Stamm auf der Schulter
        z = 1.0 + h
        b.rohr((-.55, -.42, z), (.55, -.42, z + .1), .13, .13, "#d08a48", 16, 0)
        for x, dz, s in ((-.55, 0, -1), (.55, .1, 1)):
            b.rohr((x, -.42, z + dz), (x + s * .02, -.42, z + dz), .1, .1, "hirn", 14, OHNE_LINIE)
    return b


def maulwurf(phase=0, pose="geht", nick=.45):
    fell, rosa = "#565a9a", "#ff9fa0"
    b, h = Bau("maulwurf", 3), wippen(pose, phase)
    beine(b, phase, rosa, (.19, .13, .08), geht=pose == "geht")
    rumpf(b, (.34, .39, .42), .54 + h, fell, "#8d90cf")
    haende = arme(b, pose, phase, fell, rosa, (.05, .34, .78 + h), .1)
    for s, q in zip((-1, 1), haende):                     # Grabschaufeln
        b.kugel(q + Vector((.04, 0, -.02)), (.15, .1, .16), rosa, 10)
        for i in (-1, 0, 1):
            b.kugel(q + Vector((.14, i * .055, -.1)), (.05, .025, .06), "#ffffff", 6)
    k = Kopf(b, (.08, 0, 1.12 + h), nick)
    k.kugel(0, 0, 0, (.39, .4, .36), fell, 16)
    k.kugel(.3, 0, -.09, (.22, .19, .15), "#8d90cf", 12)
    k.kugel(.52, 0, -.05, (.1, .12, .1), rosa, 10, merkmal=GLANZ)
    for s in (-1, 1):                                     # runde Brille
        q, v = k.p(.3, s * .165, .1), k.r @ Vector((1, s * .12, .1))
        b.rohr(q, q + v * .07, .165, .165, "gold", 22, 0)
        b.rohr(q + v * .05, q + v * .085, .125, .125, "#e4fbff", 22, 0)
        if pose == "jubel":
            k.linie([(.4, s * .165 + .07 * math.cos(w), .09 + .07 * math.sin(w)) for w in [math.pi * i / 8 for i in range(9)]], .022)
        else:
            k.kugel(.4, s * .15, .11 + (.04 if pose == "denkt" else 0), (.03, .05, .06), PUPILLE, 8, merkmal=OHNE_LINIE)
    mund(k, .42, -.21, .12, pose)
    b.profil(k.p(-.03, 0, .17), [(.44, 0), (.42, .07), (.36, .2), (.2, .31), (.03, .34)], "eisen", 32, k.r, 0)       # Helm mit Kerze
    q = k.p(.27, 0, .42)
    b.rohr(q, q + Vector((0, 0, .17)), .07, .06, "#fff6dd", 12, 0)
    b.kugel(q + Vector((0, 0, .27)), (.06, .06, .11), "glut2", 8, merkmal=GLUT)
    if pose == "geht":                                    # Steinbrocken auf dem Rücken
        b.kasten((-.42, 0, .92 + h), (.36, .5, .42), "hellstein", Matrix.Rotation(.25, 3, "Y") @ Matrix.Rotation(.2, 3, "Z"), merkmal=0)
    return b


def hamster(phase=0, pose="geht", nick=.45):
    fell, hell = "#ffa63d", "#fff4dc"
    b, h = Bau("hamster", 3), wippen(pose, phase)
    beine(b, phase, "#ff9fa0", (.18, .12, .08), geht=pose == "geht")
    rumpf(b, (.35, .4, .42), .54 + h, fell, hell)
    b.kasten((.385, 0, .48 + h), (.06, .44, .44), "#ffffff", Matrix.Rotation(-.12, 3, "Y"), merkmal=0)       # Schürze
    b.kasten((.415, 0, .43 + h), (.02, .22, .14), "dach_blau", Matrix.Rotation(-.12, 3, "Y"), merkmal=OHNE_LINIE)
    arme(b, pose, phase, fell, "#ff9fa0", (.05, .34, .78 + h), .09)
    k = Kopf(b, (.05, 0, 1.14 + h), nick)
    with b.gruppe():
        k.kugel(0, 0, 0, (.39, .44, .36), fell, 16)
        for s in (-1, 1):
            k.kugel(-.08, s * .31, .32, (.07, .13, .15), fell, 9)
    for s in (-1, 1):
        k.kugel(-.03, s * .31, .33, (.045, .085, .1), "#ff9fa0", 7, merkmal=OHNE_LINIE)
        k.kugel(.2, s * .24, -.13, (.2, .21, .18), hell, 11)          # volle Backen
    k.kugel(.32, 0, -.06, (.12, .12, .1), hell, 9, merkmal=OHNE_LINIE)
    k.kugel(.44, 0, -.01, (.045, .065, .045), "#e2506a", 8)
    b.kasten(k.p(.41, 0, -.17), (.04, .09, .08), "#ffffff", k.r, merkmal=0)
    k.augen(.28, .16, .13, .13, pose, abdunkeln(fell, .86), .3)
    b.profil(k.p(-.05, 0, .25), [(.27, 0), (.28, .12), (.38, .2), (.4, .32), (.33, .44), (.15, .51), (.02, .52)], "#ffffff", 28, k.r, 0)     # Bäckermütze
    if pose == "geht":                                    # Mehlsack
        with b.gruppe():
            b.kugel((-.42, 0, .86 + h), (.28, .36, .36), "#f0d3a0", 13, .12, 3)
            b.kugel((-.36, 0, 1.2 + h), (.12, .14, .1), "#f0d3a0", 8)
        b.rohr((-.38, 0, 1.11 + h), (-.37, 0, 1.16 + h), .13, .13, "#c96a26", 12, 0)
    return b


def gans(phase=0, pose="geht", nick=.1):
    b, h = Bau("gans", 3), wippen(pose, phase)
    for s in (-1, 1):
        w = phase + (0 if s > 0 else math.pi)
        v, hh = .13 * math.sin(w), max(0, .1 * math.cos(w))
        b.rohr((.0, s * .11, .3), (v, s * .11, .06 + hh), .035, .035, "#ff8a24", 8, 0)
        b.kugel((v + .06, s * .11, .04 + hh), (.13, .1, .035), "#ff8a24", 8)
    weg = .04 * math.sin(phase * 2)
    with b.gruppe():
        b.kugel((0, 0, .45 + h), (.4, .29, .27), "#ffffff", 16)
        b.kugel((-.36, 0, .56 + h), (.2, .14, .1), "#ffffff", 9, dreh=Matrix.Rotation(.5, 3, "Y"))
        hals = glatt([(.24, 0, .5 + h), (.4, 0, .72 + h), (.36 + weg, 0, .98 + h), (.42 + weg, 0, 1.16 + h)])
        b.schlauch(hals, [.14 - .05 * i / len(hals) for i in range(len(hals))], "#ffffff")
        b.kugel((.44 + weg, 0, 1.2 + h), (.17, .15, .15), "#ffffff", 12)
    for s in (-1, 1):
        b.kugel((-.04, s * .25, .5 + h), (.29, .07, .17), "#dfe6fb", 11, dreh=Matrix.Rotation(.2, 3, "Y"))
    b.rohr((.38 + weg * .6, 0, .8 + h), (.37 + weg * .8, 0, .9 + h), .16, .15, "dach_blau", 20, 0)       # Schal
    k = Kopf(b, (.44 + weg, 0, 1.2 + h), nick)
    b.rohr(k.p(.12, 0, -.02), k.p(.36, 0, -.05), .075, .035, "#ff8a24", 12, 0)
    for s in (-1, 1):
        k.kugel(.09, s * .085, .06, (.045, .045, .055), PUPILLE, 8, merkmal=GLANZ)
        k.linie([(.05, s * .13, .15), (.15, s * .06, .12)], .02)
    return b


def eule(phase=0, pose="fliegt", nick=.35):
    fell, hell = "#3d8fb8", "#ffe2a8"
    b = Bau("eule", 3)
    fliegt = pose == "fliegt"
    b.kugel((0, 0, .62), (.29, .32, .36), fell, 15, stauch=.12)
    b.kugel((.1, 0, .58), (.22, .25, .3), hell, 13, stauch=.12)
    for z in (.48, .62):                                  # Federmuster
        for y in (-.12, 0, .12):
            b.kugel((.31 - abs(y) * .4, y + (.06 if z == .62 else 0) - .03, z), (.02, .035, .025), "#e2a94f", 6, merkmal=OHNE_LINIE)
    w = .6 * math.sin(phase) + .2 if fliegt else {"jubel": 1.0, "denkt": -.95}.get(pose, -1.1)
    for s in (-1, 1):
        for i in range(4):                                # Flügel aus vier großen Federn
            q, l = .28 + i * .02, .78 - i * .13
            ende = Vector((-.12 - i * .13, s * (q + l * math.cos(w)), .74 + l * math.sin(w)))
            p = glatt([(.04 - i * .09, s * .24, .76), ((.02 - i * .1), s * (.26 + l * .5 * math.cos(w * .8)), .78 + l * .5 * math.sin(w * .8)), ende])
            n = len(p)
            b.schlauch(p, [.06 + .065 * math.sin(math.pi * min(1, .15 + .8 * j / n)) for j in range(n)], fell if i % 2 == 0 else abdunkeln(fell, .82), 8)
        b.kugel((.08, s * .12, .25), (.1, .07, .06), "#ff8a24", 8)
    b.kugel((-.34, 0, .5), (.2, .16, .06), abdunkeln(fell, .82), 9)
    if fliegt:                                            # Bauplan in den Krallen
        b.rohr((.12, -.36, .2), (.12, .36, .2), .085, .085, "#fff6dd", 14, 0)
        b.rohr((.12, -.05, .2), (.12, .05, .2), .095, .095, "dach_rot", 14, 0)
    k = Kopf(b, (.07, 0, 1.08), nick)
    with b.gruppe():
        k.kugel(0, 0, 0, (.35, .41, .33), fell, 16)
        for s in (-1, 1):                                 # Federohren
            b.rohr(k.p(-.02, s * .24, .2), k.p(-.06, s * .42, .48), .13, .01, fell, 14, 0)
    for s in (-1, 1):
        q, v = k.p(.2, s * .175, .04), k.r @ Vector((1, s * .2, .05))
        b.rohr(q, q + v * .1, .2, .19, hell, 24, 0)
        if pose == "jubel":
            k.linie([(.34, s * .175 + .09 * math.cos(w2), .02 + .09 * math.sin(w2)) for w2 in [math.pi * i / 8 for i in range(9)]], .026)
            continue
        b.rohr(q + v * .1, q + v * .13, .135, .13, "gold", 22, 0)
        k.kugel(.345, s * .165, .05 + (.04 if pose == "denkt" else 0), (.03, .075, .085), PUPILLE, 9, merkmal=OHNE_LINIE)
        k.kugel(.375, s * .165 + .03, .09, (.015, .025, .025), AUGE, 6, merkmal=OHNE_LINIE)
        k.kugel(.24, s * .2, .24, (.12, .2, .06), abdunkeln(fell, .7), 9, Matrix.Rotation(s * .35, 3, "X"))
    b.rohr(k.p(.3, 0, -.03), k.p(.42, 0, -.17), .075, .012, "#ff8a24", 12, 0)
    return b


# ---------- Truppen ----------
def widder(phase=0, pose="geht", ton=ROT, nick=.35):
    """Nahkampf: breiter Widder mit Topfhelm, mächtigen Hörnern und rundem Schild in der Farbe des Dorfs."""
    wolle, haut, horn = "#fff3dc", "#6a4a63", "#ffbf47"
    b, h = Bau("widder", 3), wippen(pose, phase)
    beine(b, phase, "#4a2d44", (.17, .13, .1), .2, pose == "geht")
    with b.gruppe():                                      # Wolle aus Ballen
        b.kugel((0, 0, .62 + h), (.4, .45, .42), wolle, 14)
        for i in range(16):
            w, z = i * 2.4, -.72 + 1.3 * i / 15
            q = math.sqrt(max(0, 1 - z * z))
            b.kugel((math.cos(w) * q * .36, math.sin(w) * q * .42, .62 + h + z * .36), .17, wolle, 8)
    # Waffenrock vorn und hinten
    for s in (-1, 1):
        r = Matrix.Rotation(s * .1, 3, "Y")
        b.kasten((s * .5, 0, .55 + h), (.07, .5, .56), ton, r, merkmal=0)
        b.kasten((s * .545, 0, .58 + h), (.02, .2, .2), "gold", r @ Matrix.Rotation(math.pi / 4, 3, "X"), merkmal=OHNE_LINIE)
    haende = arme(b, pose, phase, wolle, haut, (.08, .42, .84 + h), .12)
    q = haende[1] + Vector((.06, .07, .02))               # Schild
    if pose != "jubel":
        v = Vector((.45, .9, .12)).normalized()
        b.rohr(q, q + v * .07, .33, .33, "gold", 28, 0)
        b.rohr(q + v * .06, q + v * .1, .26, .26, ton, 28, 0)
        b.kugel(q + v * .11, .09, "hellstein", 9, merkmal=GLANZ)
    k = Kopf(b, (.16, 0, 1.24 + h), nick)
    with b.gruppe():
        k.kugel(0, 0, 0, (.32, .31, .32), haut, 15)
    k.kugel(.2, 0, -.18, (.25, .18, .2), "#94708a", 14)
    for s in (-1, 1):                                     # hängende Ohren
        k.kugel(.06, s * .37, -.1, (.07, .17, .08), haut, 9, Matrix.Rotation(-s * .5, 3, "X"))
    for y, z in ((-.13, .25), (.02, .28), (.15, .24)):    # Wollschopf unter dem Helm
        k.kugel(.22, y, z - .03, (.11, .11, .09), wolle, 8)
    k.kugel(.4, 0, -.08, (.06, .1, .055), "#4a2d44", 9, merkmal=GLANZ)
    k.linie([(.445, 0, -.12), (.44, 0, -.2)], .014)
    mund(k, .42, -.24, .09, pose)
    k.augen(.24, .13, .06, .115, pose, abdunkeln(haut, .8), .5)
    for s in (-1, 1):                                     # Hornschnecke
        p, r = [], []
        for i in range(26):
            t = i / 25
            w, q = 1.5 + t * 5.4, .3 * (1 - .55 * t)
            p.append(k.p(-.1 + math.cos(w) * q, s * (.27 + .24 * t ** .7), .02 + math.sin(w) * q))
            r.append(.125 * (1 - .8 * t) + .012)
        b.schlauch(p, r, horn, 12)
        for i in range(3, 22, 4):                         # Rillen
            v = (p[i + 1] - p[i - 1]).normalized()
            b.rohr(p[i] - v * .012, p[i] + v * .012, r[i] * 1.06, r[i] * 1.06, "#c97f1c", 12, OHNE_LINIE)
    b.profil(k.p(-.04, 0, .17), [(.3, 0), (.32, .04), (.29, .08), (.27, .32), (.22, .36)], "eisen", 32, k.r, 0)       # Topf als Helm
    b.schlauch([k.p(-.04 + .0, -.27, .33), k.p(-.04, -.42, .36), k.p(-.04, -.42, .24), k.p(-.04, -.28, .22)], [.03] * 4, "gold", 8)
    b.schlauch([k.p(-.04 + .0, .27, .33), k.p(-.04, .42, .36), k.p(-.04, .42, .24), k.p(-.04, .28, .22)], [.03] * 4, "gold", 8)
    return b


def eichhoernchen(phase=0, pose="wirft", ton=ROT, wurf="schnee", nick=.4):
    """Fernkampf: Eichhörnchen mit riesiger Rute, Stirnband und Wurfgeschoss (wurf: "schnee" oder "schwamm")."""
    fell, hell = "#f2662b", "#ffe9c9"
    b, h = Bau("eichhoernchen", 3), wippen(pose, phase)
    beine(b, phase, abdunkeln(fell, .75), (.21, .11, .08), .16, pose in ("geht", "wirft"))
    rumpf(b, (.26, .29, .38), .52 + h, fell, hell)
    s = .07 * math.sin(phase)
    p = glatt([(-.18, 0, .3 + h), (-.46, s * .4, .22), (-.74, s, .5), (-.7, s * 1.4, .92), (-.52, s * 1.6, 1.24), (-.62, s * 1.8, 1.52), (-.86, s * 1.8, 1.5)])
    n = len(p)
    with b.gruppe():
        b.schlauch(p, [.09 + .23 * math.sin(math.pi * min(1, (i / (n - 1)) ** .85 * 1.0)) ** .8 for i in range(n)], fell, 16)
    b.kugel(p[-1] + Vector((.02, 0, -.02)), (.15, .16, .15), hell, 10)
    haende = arme(b, pose, phase, fell, abdunkeln(fell, .75), (.03, .25, .8 + h), .075, 1.05)
    halstuch(b, .87 + h, ton, .24)
    if wurf:
        for q in ([haende[1] + Vector((.0, .02, .17))] if pose in ("wirft", "geht") else [haende[1] + Vector((0, .02, .17)), haende[0] + Vector((0, -.02, .17))] if pose == "jubel" else []):
            if wurf == "schnee":
                b.kugel(q, .17, "#ffffff", 11)
            else:
                b.kasten(q, (.32, .24, .2), "korn", Matrix.Rotation(.5, 3, "Z") @ Matrix.Rotation(.3, 3, "X"), merkmal=0)
    k = Kopf(b, (.07, 0, 1.13 + h), nick)
    with b.gruppe():
        k.kugel(0, 0, 0, (.33, .35, .31), fell, 16)
        for t in (-1, 1):
            b.rohr(k.p(-.06, t * .19, .18), k.p(-.12, t * .27, .5), .12, .035, fell, 14, 0)
    for t in (-1, 1):
        b.rohr(k.p(-.115, t * .265, .46), k.p(-.16, t * .31, .64), .05, .006, abdunkeln(fell, .6), 10, 0)          # Ohrpinsel
        k.kugel(.23, t * .11, -.12, (.14, .15, .12), hell, 11)
    k.kugel(.36, 0, -.04, (.055, .075, .055), "#3a2440", 8, merkmal=GLANZ)
    b.kasten(k.p(.32, 0, -.23), (.04, .09, .08), "#ffffff", k.r, merkmal=0)
    k.augen(.24, .135, .08, .12, pose, abdunkeln(fell, .84), .45)
    b.profil(k.p(-.03, 0, .13), [(.345, 0), (.335, .09)], ton, 36, k.r, 0)                # Stirnband mit Knoten
    for t in (-1, 1):
        b.teil([k.p(-.34, 0, .18), k.p(-.56, t * .16, .26), k.p(-.6, t * .1, .1)], [(0, 1, 2) if t > 0 else (0, 2, 1)], ton, 0)
    return b


# ---------- Nachbarn, nur als große Figuren ----------
def nachbar(art, pose="steht", nick=.0):
    fell, hell, tuch = {"gerda": ("#9a6242", "#e9bd8a", LILA), "ferdl": ("#6f7691", "#ffffff", "#2f9fd0"), "franzi": ("#f27a24", "#fff3df", "#35b08a")}[art]
    b = Bau(art, 3)
    beine(b, 0, abdunkeln(fell, .6), geht=False)
    rumpf(b, (.4, .47, .47) if art == "gerda" else (.31, .35, .42), .58, fell, hell)
    haende = arme(b, pose, 0, fell, abdunkeln(fell, .75), (.05, .4 if art == "gerda" else .31, .86), .12 if art == "gerda" else .095)
    halstuch(b, 1.0, tuch, .34 if art == "gerda" else .28)
    k = Kopf(b, (.08, 0, 1.38 if art == "gerda" else 1.28), nick)
    if art == "gerda":                                    # gemütliche Bärin mit Kochhaube und Kelle
        with b.gruppe():
            k.kugel(0, 0, 0, (.42, .48, .4), fell, 16)
            for s in (-1, 1):
                k.kugel(-.05, s * .37, .32, (.09, .15, .15), fell, 9)
        for s in (-1, 1):
            k.kugel(0, s * .37, .32, (.05, .09, .09), hell, 7, merkmal=OHNE_LINIE)
        k.kugel(.32, 0, -.12, (.2, .23, .17), hell, 12)
        k.kugel(.5, 0, -.03, (.07, .11, .075), "#3a2440", 9, merkmal=GLANZ)
        mund(k, .5, -.18, .1, pose)
        k.augen(.32, .17, .1, .12, pose, abdunkeln(fell, .82), .0)
        k.kugel(-.08, 0, .5, (.2, .24, .19), abdunkeln(fell, .7), 10)                     # Dutt
        q = haende[0]
        b.balken(q + Vector((.06, 0, -.35)), q + Vector((.1, -.08, .75)), .07, "brett")
        b.kugel(q + Vector((.12, -.09, .86)), (.15, .15, .1), "hellstein", 10, merkmal=GLANZ)
    elif art == "ferdl":                                  # Dachs mit Hammer
        with b.gruppe():
            k.kugel(0, 0, 0, (.37, .39, .34), hell, 16)
            k.kugel(.3, 0, -.1, (.22, .16, .13), hell, 11)
        for s in (-1, 1):
            k.kugel(.12, s * .16, .05, (.36, .085, .27), "#3b3558", 14, Matrix.Rotation(-s * .2, 3, "Z"))
            k.kugel(-.08, s * .33, .24, (.08, .1, .11), "#3b3558", 8)
        k.kugel(.5, 0, -.07, (.065, .085, .06), "#3a2440", 9, merkmal=GLANZ)
        mund(k, .45, -.2, .09, pose)
        k.augen(.31, .165, .1, .11, pose, "#5b5480", .3)
        q = haende[0]
        b.balken(q + Vector((.05, 0, -.4)), q + Vector((.05, -.06, .62)), .08, "brett")
        b.kasten(q + Vector((.05, -.06, .7)), (.24, .5, .26), "eisen", merkmal=0)
    else:                                                 # freche Füchsin mit Feder am Hut
        with b.gruppe():
            k.kugel(0, 0, 0, (.35, .39, .33), fell, 16)
            for s in (-1, 1):
                b.rohr(k.p(-.04, s * .22, .16), k.p(-.08, s * .38, .62), .16, .01, fell, 16, 0)
        for s in (-1, 1):
            b.rohr(k.p(.03, s * .25, .22), k.p(-.02, s * .36, .5), .08, .01, "#3a2440", 12, OHNE_LINIE)
            k.kugel(.16, s * .22, -.14, (.2, .18, .15), hell, 11)
        b.rohr(k.p(.22, 0, -.1), k.p(.56, 0, -.14), .16, .05, fell, 18, 0)
        k.kugel(.58, 0, -.12, (.06, .07, .055), "#3a2440", 8, merkmal=GLANZ)
        mund(k, .42, -.24, .1, pose)
        k.augen(.28, .16, .1, .115, pose, abdunkeln(fell, .82), .55)
        p = glatt([(-.2, 0, .3), (-.5, -.2, .3), (-.72, -.45, .62), (-.66, -.6, 1.05)])
        b.schlauch(p, [.09 + .17 * math.sin(math.pi * i / (len(p) - 1)) for i in range(len(p))], fell, 14)
        b.kugel(p[-1], (.12, .12, .2), hell, 9)
    return b
