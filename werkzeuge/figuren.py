"""Gebäude und Tiere als freigestellte Bilder mit Schatten, passend zu karte.py.
Aufruf: python figuren.py teil zielordner [proben] [winter]   (teil: gebaeude, ausschneiden, burgen, tiere, beiwerk, truppen, gegner, portraets)
Gebäude, Burgen, Truppen und Gegner gibt es je Jahreszeit, die Bilder landen dann in zielordner/sommer oder zielordner/winter.
Alle Motive stehen in einem Raster in derselben Szene und werden danach ausgeschnitten."""
import json
import math
import re
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from PIL import Image, ImageChops

import bau
from bau import *
from burgen import BURGEN, ROT
from karte import EINHEIT, NEIGUNG

teil, ziel = sys.argv[1], Path(sys.argv[2])
proben = int(sys.argv[3]) if len(sys.argv) > 3 else 32
WINTER = "winter" in sys.argv
if teil in ("gebaeude", "ausschneiden", "burgen", "truppen", "gegner"):
    ziel = ziel / ("winter" if WINTER else "sommer")
    ziel.mkdir(parents=True, exist_ok=True)
FEIN = 1.5                       # Bildpunkte je CSS-Pixel
ZB, ZH, LINKS, UNTEN = 8, 7, 3.2, 1.9   # Zelle und Lage des Bodenpunkts darin, in Einheiten
COS = math.cos(math.radians(NEIGUNG))


def raster(motive, spalten, zb, zh, links, unten, datei):
    """motive: Liste von Funktionen(ort). Gibt das fertige Bild und die Zellgröße in Bildpunkten zurück."""
    zeilen = math.ceil(len(motive) / spalten)
    for i, m in enumerate(motive):
        x = (i % spalten) * zb + links
        s = (zeilen - 1 - i // spalten) * zh + unten
        m((x, s / COS, 0))
    b = Bau("boden")
    b.teil([(-9, -9, 0), (spalten * zb + 9, -9, 0), (spalten * zb + 9, zeilen * zh / COS + 9, 0), (-9, zeilen * zh / COS + 9, 0)],
           [(0, 1, 2, 3)], material("fang", "#dfe6ec" if WINTER else "#86ae32"), 0)
    b.objekt().is_shadow_catcher = True
    tageslicht()
    px = FEIN * EINHEIT
    rendern(str(datei), round(spalten * zb * px), round(zeilen * zh * px), max(spalten * zb, zeilen * zh),
            blick=(spalten * zb / 2, zeilen * zh / 2 / COS, 0), neigung=NEIGUNG, proben=proben, frei=True, kontur=.72)
    bild = Image.open(datei).convert("RGBA")
    if WINTER:                      # Schatten auf Schnee sind blau, nicht grau
        blau_faerben(bild)
        bild.save(datei)
    return bild


def blau_faerben(bild):
    r, g, b, a = bild.split()
    schatten = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v < 14 else 0)
    schatten = ImageChops.multiply(schatten, a.point(lambda v: 255 if v < 235 else 0))
    bild.paste(Image.merge("RGBA", [Image.new("L", bild.size, v) for v in (28, 52, 104)] + [a]), (0, 0), schatten)


def ohne_hauch(bild, ab=14):
    """Entfernt den Hauch von Umgebungsschatten, damit keine Ränder zu sehen sind und die Bilder klein bleiben."""
    bild.putalpha(bild.getchannel("A").point(lambda a: 0 if a < ab else round((a - ab) * 255 / (255 - ab))))


def ohne_schatten(bild):
    bild.putalpha(bild.getchannel("A").point(lambda a: 0 if a < 200 else round((a - 200) * 255 / 55)))
    return bild


def an(ort, dx=0, dy=0, dz=0):
    return ort[0] + dx, ort[1] + dy, ort[2] + dz


# ---------- Gebäude ----------
def stapel(b, x, y, lagen=3, lang=.6):
    hirn = material("hirnholz", "#a97f4d", "#c79c66", korn=9)
    for r in range(lagen):
        for i in range(lagen + 1 - r):
            q, z = y + i * .23 + r * .115, .11 + r * .19
            b.rohr((x - lang, q, z), (x + lang, q, z), .11, .11, balken(), 9)
            for s in (-1, 1):
                b.rohr((x + s * lang, q, z), (x + s * (lang + .012), q, z), .09, .09, hirn, 9)


def holzfaeller(ort):
    haus("holzfaeller", 1.9, 1.5, .95, 1.05, brett(), saat=21).objekt(an(ort, -.25, .35), .12)
    b = Bau("holzplatz", 5)
    stapel(b, .75, -1.15)
    b.rohr((-.75, -1.05, 0), (-.75, -1.05, .28), .19, .17, balken(), 11)
    b.rohr((-.75, -1.05, .28), (-.75, -1.05, .29), .16, .16, material("hirnholz", ""), 11)
    b.balken((-.75, -1.05, .3), (-.42, -1.1, .72), .05, brett())
    b.kasten((-.74, -1.05, .36), (.06, .2, .14), eisen())
    for x, y in ((-1.4, -.7), (-1.25, -1.2)):
        b.rohr((x, y, 0), (x, y, .14), .13, .11, balken(), 9)
    b.objekt(ort)


def steinbruch(ort):
    b = Bau("steinbruch", 6)
    st = stein()
    for x, y, r, h in ((-.7, .95, .75, 1.25), (.15, 1.15, .8, 1.6), (.95, .9, .62, 1.0), (-1.25, .5, .45, .6), (1.4, .45, .36, .45)):
        n = max(3, int(h / .3))
        for k in range(n):
            q = 1 - k / n * .45
            b.kasten((x + b.r.uniform(-.07, .07), y + b.r.uniform(-.05, .05), (k + .5) * h / n), (r * 1.7 * q, r * 1.3 * q, h / n * 1.08), st,
                     Matrix.Rotation(b.r.uniform(-.35, .35), 3, "Z"), .16)
    for i in range(11):
        b.kasten((-.95 + (i % 4) * .36 + b.r.uniform(-.04, .04), -1.0 + (i // 4) * .1, .13 + (i // 4) * .24), (.33, .28, .23), st, Matrix.Rotation(b.r.uniform(-.1, .1), 3, "Z"), .2)
    for i in range(14):
        b.kasten((b.r.uniform(-.4, 1.4), b.r.uniform(-.7, .1), .06), (.14, .12, .12), st, Matrix.Rotation(b.r.uniform(0, 3), 3, "Z"), .2)
    # Hebekran
    m = Vector((.95, -.5, 0))
    for dx, dy in ((-.3, -.22), (.3, -.22), (0, .3)):
        b.balken(m + Vector((dx, dy, 0)), m + Vector((0, 0, 1.75)), .09, balken())
    b.balken(m + Vector((.35, .1, 1.45)), m + Vector((-.95, -.2, 2.0)), .1, brett())
    b.balken(m + Vector((-.9, -.19, 1.95)), m + Vector((-.9, -.19, .85)), .025, dunkel())
    b.kasten(m + Vector((-.9, -.19, .72)), (.32, .28, .26), st)
    b.rohr(m + Vector((-.16, -.05, .55)), m + Vector((.16, -.05, .55)), .13, .13, brett(), 10)
    b.objekt(ort, fase=.02)


def feld(ort):
    b = Bau("feld", 9)
    korn = material("korn", "#c08a1e", "#efc044", korn=6)
    b.kasten((0, 0, .01), (2.9, 2.5, .03), material("acker", "#75491f", "#92602c", korn=8), streu=0)
    for i in range(27):
        for j in range(17):
            x, y, h = -1.35 + i * .104 + b.r.uniform(-.03, .03), -1.12 + j * .14 + b.r.uniform(-.02, .02), b.r.uniform(.34, .5)
            if abs(x - .05) < .16:
                continue
            w = Matrix.Rotation(b.r.uniform(-.2, .2), 3, "Y")
            b.kasten((x, y, h / 2), (.035, .03, h), korn, w, .28)
            b.kasten((x + h * .1, y, h), (.06, .055, .13), korn, w, .28)
    e = [(-1.55, -1.35), (1.55, -1.35), (1.55, 1.35), (-1.55, 1.35)]
    for k in range(4):
        a, c = Vector((*e[k], 0)), Vector((*e[(k + 1) % 4], 0))
        n = 6 if k % 2 == 0 else 5
        for i in range(n):
            p, q = a.lerp(c, i / n), a.lerp(c, (i + 1) / n)
            b.balken(p, p + Vector((0, 0, .5)), .075, brett())
            if k == 0 and i == 3:
                continue
            for h in (.2, .4):
                b.balken(p + Vector((0, 0, h)), q + Vector((0, 0, h)), .045, brett())
    v = Vector((.05, .35, 0))      # Vogelscheuche
    b.balken(v, v + Vector((0, 0, 1.25)), .06, balken())
    b.balken(v + Vector((-.4, 0, .9)), v + Vector((.4, 0, .9)), .05, balken())
    b.kasten(v + Vector((0, 0, .78)), (.42, .2, .42), material("kittel", "#8a3524", "#a84a30", korn=9), oben=.75)
    b.kugel(v + Vector((0, 0, 1.22)), (.13, .13, .14), stroh(), 8)
    b.rohr(v + Vector((0, 0, 1.3)), v + Vector((0, 0, 1.33)), .24, .24, balken(), 12)
    b.rohr(v + Vector((0, 0, 1.33)), v + Vector((0, 0, 1.52)), .13, .07, balken(), 10)
    b.objekt(ort)


def baeckerei(ort):
    haus("baeckerei", 2.3, 1.65, 1.05, 1.15, schiefer(), saat=8, tor=True).objekt(an(ort, -.25, .3), -.1)
    b = Bau("ofen", 7)
    for i in range(5):              # Kuppelofen
        z, q = i * .15, .5 * math.cos(i / 5 * 1.35)
        n = 14 - i * 2
        for j in range(n):
            a = (j + i % 2 * .5) * math.tau / n
            b.kasten((1.3 + math.cos(a) * q, -.55 + math.sin(a) * q, z + .1), (.17, q * math.tau / n * .95, .16), ziegel(), Matrix.Rotation(a, 3, "Z"), .2)
    b.kugel((1.3, -.55, .1), (.46, .46, .62), ziegel(), 10)
    b.kasten((1.3, -1.02, .22), (.26, .14, .26), glut())
    b.kasten((1.3, -1.04, .38), (.38, .16, .07), stein())
    b.rohr((1.42, -.4, .5), (1.42, -.4, 1.05), .1, .09, stein(), 10)
    b.kasten((-.55, -1.12, .38), (.85, .4, .06), brett())   # Brottisch
    for x in (-.9, -.2):
        for y in (-1.27, -.97):
            b.balken((x, y, 0), (x, y, .37), .05, balken())
    laib = material("brot", "#a5682a", "#c98d44", korn=12)
    for i in range(6):
        b.kugel((-.85 + (i % 3) * .29, -1.2 + (i // 3) * .17, .46), (.12, .075, .065), laib, 8)
    b.objekt(ort)


def wachturm(ort, fahne="#c62c1c"):
    turm("wachturm", 2.9, .72, fahne, 7).objekt(ort)
    b = Bau("lager", 3)
    for x, y in ((1.05, -.5), (1.3, -.2)):
        b.rohr((x, y, 0), (x, y, .4), .16, .16, brett(), 11)
        b.rohr((x, y, .1), (x, y, .14), .17, .17, eisen(), 11)
    if not WINTER:                  # Zuber mit nassen Schwämmen
        b.rohr((-.95, -.5, 0), (-.95, -.5, .3), .26, .3, brett(), 14)
        b.rohr((-.95, -.5, .2), (-.95, -.5, .24), .3, .3, eisen(), 14)
        b.rohr((-.95, -.5, .3), (-.95, -.5, .31), .26, .26, material("nass", "#2f6070", rau=.1), 14)
        for dx, dy, w in ((-.1, .02, .3), (.1, -.06, 1.2), (.03, .12, 2)):
            b.kasten((-.95 + dx, -.5 + dy, .36), (.2, .15, .12), schwamm(), Matrix.Rotation(w, 3, "Z"), .05)
    for i in range(7 if WINTER else 0):   # Vorrat an Schneebällen
        b.kugel((-1.05 + (i % 3) * .2 + (.1 if i > 5 else 0), -.55 + (i // 3 % 2) * .19, .1 + (.16 if i > 5 else 0)), (.11,) * 3, schnee(), 8)
    b.objekt(ort)


def baustelle(ort):
    b = Bau("baustelle", 4)
    for i in range(9):
        for s in (-1, 1):
            b.kasten((-1 + i * .25, s * .75, .09), (.24, .18, .2), stein(), streu=.2)
    for i in range(6):
        for s in (-1, 1):
            b.kasten((s * 1.05, -.62 + i * .25, .09), (.18, .24, .2), stein(), streu=.2)
    for x in (-1, 0, 1):
        for y in (-.75, .75):
            b.balken((x, y, .1), (x, y, 1.35), .1, brett())
        b.balken((x, -.75, 1.3), (x, .75, 1.3), .08, brett())
    for y in (-.75, .75):
        b.balken((-1, y, 1.32), (1, y, 1.32), .09, brett())
        b.balken((-1, y, .3), (0, y, 1.2), .06, brett())
    b.balken((1.5, -1.0, 0), (1.12, -.75, 1.4), .06, balken())
    b.balken((1.72, -.85, 0), (1.3, -.62, 1.4), .06, balken())
    for i in range(6):
        t = (i + .5) / 6
        b.balken((1.5 - .38 * t, -1 + .25 * t, 1.4 * t), (1.72 - .42 * t, -.85 + .23 * t, 1.4 * t), .045, balken())
    stapel(b, -.9, -1.5, 2, .5)
    b.objekt(ort)


def wohnhaus(i):
    deck = (ziegel, stroh, schiefer)[i]
    return lambda ort: haus(f"wohnhaus{i}", 2.1, 1.6, 1.0, 1.1, deck(), saat=40 + i).objekt(ort, (.2, -.25, .3)[i])


def masse_schreiben(daten):
    """Ergänzt js/bilder.js. Die Maße gelten für beide Jahreszeiten getrennt."""
    js = Path(__file__).parent.parent / "js" / "bilder.js"
    alle = json.loads(re.search(r"= ({.*});", js.read_text())[1]) if js.exists() else {}
    alle = {j: alle.get(j, {}) for j in ("sommer", "winter")}
    alle[ziel.name] |= daten
    js.write_text("// Erzeugt von werkzeuge/figuren.py. b, h: Größe in CSS-Pixeln, x, y: Bodenpunkt im Bild.\nexport const MASSE = " + json.dumps(alle, separators=(",", ":")) + ";\n")


if teil == "burgen":                # die eigene und je Nachbardorf zwei: mit seiner Fahne und nach dem Sieg mit der roten
    namen = ["burg-eigen"] + [f"burg-{n}{sieg}" for n in BURGEN if n != "eigen" for sieg in ("", "-sieg")]
    leeren()
    bau.winter = WINTER
    motive = [lambda ort, n=n: BURGEN[n.split("-")[1]](*[ROT] * n.endswith("-sieg")).objekt(ort) for n in namen]
    bb, bh, links, unten, px, daten = 11, 9, 3.2, 1.9, FEIN * EINHEIT, {}
    bild = raster(motive, 4, bb, bh, links, unten, ziel / "raster-burgen.png")
    ohne_hauch(bild)
    if WINTER:
        bild = schnee_aufhellen(bild)
    for i, name in enumerate(namen):
        x, y = round(i % 4 * bb * px), round(i // 4 * bh * px)
        z = bild.crop((x, y, x + round(bb * px), y + round(bh * px)))
        k = z.getchannel("A").point(lambda a: 255 if a > 12 else 0).getbbox()
        z.crop(k).save(ziel / f"{name}.png")
        daten[name] = {"b": round((k[2] - k[0]) / FEIN, 1), "h": round((k[3] - k[1]) / FEIN, 1), "x": round((links * px - k[0]) / FEIN, 1), "y": round(((bh - unten) * px - k[1]) / FEIN, 1)}
    masse_schreiben(daten)

if teil in ("gebaeude", "ausschneiden"):
    namen = ["holzfaeller", "steinbruch", "feld", "baeckerei", "turm", "baustelle", "haus-0", "haus-1", "haus-2"] + [f"muehle-{i}" for i in range(8)]
    motive = [holzfaeller, steinbruch, feld, baeckerei, wachturm, baustelle] + [wohnhaus(i) for i in range(3)]
    motive += [lambda ort, i=i: muehle(winkel=i * math.pi / 16).objekt(ort, -.25) for i in range(8)]
    datei = ziel / "raster-gebaeude.png"
    if teil == "gebaeude":
        leeren()
        bau.winter = WINTER
        raster(motive, 6, ZB, ZH, LINKS, UNTEN, datei)
    bild = Image.open(datei).convert("RGBA")
    px, daten = FEIN * EINHEIT, {}
    ohne_hauch(bild)
    if WINTER:
        bild = schnee_aufhellen(bild)

    def zelle(i):
        x, y = i % 6 * ZB * px, i // 6 * ZH * px
        aus = Image.new("RGBA", (round(ZB * px), round(ZH * px)))
        innen = (50, 110, 500, 435)
        aus.paste(bild.crop([round(v) for v in (x + innen[0], y + innen[1], x + innen[2], y + innen[3])]), innen[:2])
        return aus

    def kasten(b, grenze=12):
        return b.getchannel("A").point(lambda a: 255 if a > grenze else 0).getbbox()

    def ablegen(name, bilder):
        ks = [kasten(b) for b in bilder]
        k = (min(q[0] for q in ks), min(q[1] for q in ks), max(q[2] for q in ks), max(q[3] for q in ks))
        w, h = k[2] - k[0], k[3] - k[1]
        aus = Image.new("RGBA", (w * len(bilder), h))
        for i, b in enumerate(bilder):
            aus.paste(b.crop(k), (i * w, 0))
        aus.save(ziel / f"{name}.png")
        fest = kasten(bilder[0], 245)
        if not name.startswith(("haus", "baustelle")):      # für die Bauleiste: ohne Schatten
            ohne_schatten(bilder[0].crop(fest)).save(ziel / f"{name}-karte.png")
        daten[name] = {"b": round(w / FEIN, 1), "h": round(h / FEIN, 1), "x": round((LINKS * px - k[0]) / FEIN, 1), "y": round(((ZH - UNTEN) * px - k[1]) / FEIN, 1),
                       # Ausschnitt ohne Schatten, so groß ist auch das Bild für die Bauleiste
                       "kern": [round(v / FEIN, 1) for v in (fest[0] - k[0], fest[1] - k[1], fest[2] - fest[0], fest[3] - fest[1])]}

    for i, n in enumerate(namen[:9]):
        ablegen(n, [zelle(i)])
    ablegen("muehle", [zelle(9 + i) for i in range(8)])
    masse_schreiben(daten)

DOERFER = {"gerda": "#2f7d2a", "ferdl": "#1f66b0", "franzi": "#e8960c"}    # Farben der Nachbardörfer, siehe js/nachbarn.js
DOERFER = {n: f for n, f in DOERFER.items() if n in sys.argv} or DOERFER    # Namen im Aufruf wählen einzelne Dörfer aus
ZELLE = 2.6, 2.2, 1.25, .85        # Breite, Höhe, Bodenpunkt von links und unten, siehe js/figuren.js
WURF = "schnee" if WINTER else "schwamm"
arten = {"tiere": (("biber", biber), ("maulwurf", maulwurf), ("hamster", hamster), ("eule", eule), ("gans", lambda p: gans(phase=p))),
         "truppen": (("wache", widder), ("werfer", lambda p: eichhoernchen(p, wurf=WURF))),
         "gegner": [(f"{art}-{n}", bauen) for n, f in DOERFER.items()
                    for art, bauen in (("wache", lambda p, f=f: widder(p, f)), ("werfer", lambda p, f=f: eichhoernchen(p, f, WURF)))]}


def weich_auslaufen(bild, von, auf, spalten=8, rand=20):
    """Schneidet Zellen der Breite von auf die Breite auf (in Einheiten) und blendet Schatten am rechten Rand aus."""
    alt, neu = round(von * FEIN * EINHEIT), round(auf * FEIN * EINHEIT)
    aus = Image.new("RGBA", (spalten * neu, bild.height))
    blende = Image.new("L", (neu, 1))
    blende.putdata([min(255, round((neu - 1 - x) / rand * 255)) for x in range(neu)])
    blende = blende.resize((neu, bild.height))
    for i in range(spalten):
        z = bild.crop((i * alt, 0, i * alt + neu, bild.height))
        a = z.getchannel("A")
        z.putalpha(Image.composite(a, ImageChops.multiply(a, blende), a.point(lambda v: 255 if v > 200 else 0)))   # das Tier selbst bleibt
        aus.paste(z, (i * neu, 0))
    return aus


if teil in arten:
    # 8 Richtungen (Spalten, ab Osten gegen den Uhrzeigersinn) mal 4 Schritte (Zeilen), Zelle siehe ZELLE
    for name, bauen in arten[teil]:
        leeren()
        bau._mat.clear()
        motive = []
        for schritt in range(4):
            netz = bauen(schritt * math.pi / 2).netz(glatt=True)
            hoch = 1.4 if name == "eule" else 1.3 if name.startswith("werfer") else 1.45 if name.startswith("wache") else 1.6
            motive += [lambda ort, n=netz, r=r, h=hoch: setze(n, ort, r * math.pi / 4, h) for r in range(8)]
        datei = ziel / f"tier-{name}.png"
        # Lange Schatten: mit Abstand rendern, Zellen zuschneiden, Schatten rechts weich auslaufen lassen
        bild = weich_auslaufen(raster(motive, 8, 3.6, *ZELLE[1:], datei), 3.6, ZELLE[0])
        ohne_hauch(bild, 40)
        bild.save(datei)


# ---------- Rohstoffsymbole und Banner für Ausbauten ----------
def symbol_holz(ort):
    b = Bau("symbol-holz", 5)
    stapel(b, 0, -.25, 2, .52)
    b.objekt(ort, -.35)


def symbol_stein(ort):
    b = Bau("symbol-stein", 6)
    for x, y, z, w in ((-.27, 0, .17, .1), (.27, .03, .17, -.08), (0, .02, .5, .2)):
        b.kasten((x, y, z), (.5, .42, .32), stein(), Matrix.Rotation(w, 3, "Z"), .15)
    b.objekt(ort, .15, fase=.03)


def symbol_brot(ort):
    b = Bau("symbol-brot", 7)
    laib, schnitt = material("brot", "#a5682a", "#c98d44", korn=12), material("krume", "#dcbc82", "#ecd6a6", korn=9)
    b.kugel((0, 0, .22), (.56, .32, .27), laib, 14)
    for x in (-.26, 0, .26):
        oben = lambda q, y: .23 + .27 * math.sqrt(max(0, 1 - (y / .32) ** 2 - (q / .56) ** 2))
        ys = [-.24 + k * .06 for k in range(6)]
        for y, y2 in zip(ys, ys[1:]):
            b.balken((x + y * .3, y, oben(x, y)), (x + y2 * .3, y2, oben(x, y2)), .06, schnitt)
    b.objekt(ort, .3)


def banner(ort):
    b = Bau("banner", 3)
    tuch = material("tuch", "#a87a1e", "#dcae48", korn=9, bump=.1)
    b.rohr((0, 0, 0), (0, 0, 2.0), .045, .035, balken(), 9)
    b.kugel((0, 0, 2.05), (.07, .07, .08), gold(), 9)
    b.rohr((-.06, -.02, 1.88), (.62, -.02, 1.88), .025, .025, balken(), 8)
    for i in range(6):              # Stoffbahn in Falten, unten spitz
        x, z = .07 + i * .1, .95 + abs(i - 2.5) * .09
        b.kasten((x, -.03 + .03 * math.sin(i * 1.9), (1.86 + z) / 2), (.104, .02, 1.86 - z), tuch, Matrix.Rotation(.25 * math.cos(i * 1.9), 3, "Z"), .05)
    for z in (1.42, 1.58):          # Winkel als Zeichen des Ausbaus
        for s in (-1, 1):
            b.balken((.32 + s * .2, -.085, z - .1), (.32, -.085, z + .04), .045, material("rot", "#7d2418", "#97301f"))
    for i in range(6):
        w = i * math.tau / 6
        b.kasten((math.cos(w) * .12, math.sin(w) * .12, .06), (.13, .11, .12), stein(), Matrix.Rotation(w, 3, "Z"), .2)
    b.objekt(ort)


if teil == "beiwerk":
    leeren()
    bild = raster([symbol_holz, symbol_stein, symbol_brot, banner], 4, 3, 2.4, .7, .6, ziel / "raster-beiwerk.png")
    px = FEIN * EINHEIT
    bild.putalpha(bild.getchannel("A").point(lambda a: 0 if a < 14 else a))
    for i, name in enumerate(("symbol-holz", "symbol-stein", "symbol-brot", "banner")):
        z = bild.crop((round(i * 3 * px), 0, round((i + 1) * 3 * px), bild.height))
        if name != "banner":        # Symbole ohne Schatten eng zuschneiden, Banner behält die Zelle
            z.putalpha(z.getchannel("A").point(lambda a: 0 if a < 200 else a))
            z = z.crop(z.getbbox())
        z.save(ziel / f"{name}.png")

if teil == "gegner":                # Türme der Nachbardörfer, deckungsgleich mit turm.webp
    text = (Path(__file__).parent.parent / "js" / "bilder.js").read_text()
    m = json.loads(text[text.index("{"):text.rindex("}") + 1])[ziel.name]["turm"]
    px = FEIN * EINHEIT
    for name, fahne in DOERFER.items():
        leeren()
        bau._mat.clear()
        bau.winter = WINTER
        bild = raster([lambda ort: wachturm(ort, fahne)], 1, ZB, ZH, LINKS, UNTEN, ziel / "raster-gegner.png")
        ohne_hauch(bild)
        if WINTER:
            bild = schnee_aufhellen(bild)
        x, y = round(LINKS * px - m["x"] * FEIN), round((ZH - UNTEN) * px - m["y"] * FEIN)
        bild = bild.crop((x, y, x + round(m["b"] * FEIN), y + round(m["h"] * FEIN)))
        bild.save(ziel / f"turm-{name}.png")
        x, y, b, h = (round(v * FEIN) for v in m["kern"])
        ohne_schatten(bild.crop((x, y, x + b, y + h))).save(ziel / f"turm-{name}-karte.png")

if teil == "portraets":             # große Tiere für Aufgabenfenster und Ladebildschirm, ohne Schatten
    for name, bauen, hoch in (("biber", biber, 1.75), ("maulwurf", maulwurf, 1.75), ("hamster", hamster, 1.75), ("eule", lambda p: eule(.35), 1.75), ("wache", widder, 1.5), ("werfer", eichhoernchen, 1.6)):
        leeren()
        bau._mat.clear()
        setze(bauen(.6).netz(glatt=True), (0, 0, 0), -.75, hoch)
        licht(4.2, (50, 0, -30), ("#c4d6ee", 1.3))
        datei = ziel / f"figur-{name}.png"
        rendern(str(datei), 420, 420, 2.9, blick=(0, 0, .72), neigung=66, proben=proben, frei=True, kontur=.8)
        bild = Image.open(datei)
        bild.crop(bild.getbbox()).save(datei)
