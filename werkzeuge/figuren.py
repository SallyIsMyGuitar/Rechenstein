"""Gebäude und Tiere als freigestellte Comicbilder mit Schatten, passend zu karte.py.
Aufruf: python figuren.py teil zielordner [winter]
teil: gebaeude (schreibt auch js/bilder.js), truppen, tiere, figuren (große Tiere für Fenster), beiwerk
Gebäude und Truppen gibt es je Jahreszeit, die Bilder landen dann in zielordner/sommer oder zielordner/winter."""
import json
import math
import re
import sys
from pathlib import Path

import bpy                       # muss vor mathutils stehen
from mathutils import Matrix, Vector
from PIL import Image

import bau
import comic
from bau import *
from karte import EINHEIT, NEIGUNG

FEIN, MAL = 2, 3                 # Bildpunkte je CSS-Pixel und Überabtastung
COS = math.cos(math.radians(NEIGUNG))
ZELLE = (2.5, 2.4, 1.15, .7)                 # Laufbilder: Breite, Höhe, Bodenpunkt von links und unten, in Einheiten
GROESSE = {"gans": .8, "eule": .95, "werfer": .88, "werfer-gerda": .88}


def boden(x0, y0, x1, y1):
    b = Bau("boden")
    b.nr, b.fest = 1, 1
    b.teil([(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], [(0, 1, 2, 3)], "#ffffff", 0)
    b.objekt()


def raster(motive, spalten, zb, zh, links, unten, jahr, fein=FEIN, strich=1.3, **mehr):
    """motive: Liste von Funktionen(ort). Alle stehen in einer Szene und werden danach ausgeschnitten.
    zb, zh: Zellgröße, links, unten: Bodenpunkt darin, alles in Einheiten."""
    zeilen = math.ceil(len(motive) / spalten)
    for i, m in enumerate(motive):
        m(((i % spalten) * zb + links, ((zeilen - 1 - i // spalten) * zh + unten) / COS, 0))
    boden(-9, -9, spalten * zb + 9, zeilen * zh / COS + 9)
    px, s = fein * EINHEIT * MAL, strich * fein * MAL
    b, h = round(spalten * zb * px), round(zh * px)
    aus = Image.new("RGBA", (b // MAL, h // MAL * zeilen))
    for z in range(zeilen):         # Zeile für Zeile, das spart Speicher
        d = comic.rohdaten(b, h, spalten * zb, (spalten * zb / 2, (zeilen - z - .5) * zh / COS, 0), NEIGUNG)
        aus.paste(comic.verkleinern(*comic.zeichnen(d, jahr, s, s * .62, **mehr), MAL), (0, h // MAL * z))
    return aus


def an(ort, dx=0, dy=0, dz=0):
    return ort[0] + dx, ort[1] + dy, ort[2] + dz


# ---------- Gebäude ----------
def stamm(b, a, c, r):
    a, c = Vector(a), Vector(c)
    b.rohr(a, c, r, r, "brett2", 12)
    q = (c - a).normalized()
    for p, s in ((a, -1), (c, 1)):
        b.rohr(p, p + q * s * .02, r * .8, r * .8, "hirn", 12, OHNE_LINIE)
        b.rohr(p, p + q * s * .03, r * .35, r * .35, "brett", 10, OHNE_LINIE)


def stapel(b, x, y, lagen=3, lang=.5, r=.17):
    """Holzstoß, die Schnittflächen zeigen nach vorn."""
    for k in range(lagen):
        for i in range(lagen - k):
            q, z = x + (i - (lagen - k - 1) / 2) * r * 2.05, r + k * r * 1.75
            stamm(b, (q, y - lang, z), (q, y + lang, z), r)


def holzfaeller(ort):
    b = Bau("holzfaeller", 21)
    w, d, h = 1.8, 1.35, 1.4
    for i in range(5):                       # Blockhaus aus dicken Stämmen
        z = .16 + i * .27
        stamm(b, (-w / 2 - .16, -d / 2, z), (w / 2 + .16, -d / 2, z), .14)
        stamm(b, (w / 2, -d / 2 - .16, z + .1), (w / 2, d / 2 + .1, z + .1), .14)
        stamm(b, (-w / 2, -d / 2 - .16, z + .1), (-w / 2, d / 2 + .1, z + .1), .14)
    b.teil([(w / 2 + .04, -d / 2, h), (w / 2 + .04, d / 2, h), (w / 2 + .04, 0, h + .9)], [(0, 1, 2)], "brett", 0)
    schlot(b, -.5, .25, 1.7, 2.85)
    dach(b, w, d, h + .06, 1.1, "dach_gruen")
    tuer(b, (.05, -d / 2 - .12, .04), .56, 1.0, "dach_gelb")
    b.objekt(an(ort, -.3, .45), -.38)
    b = Bau("holzplatz", 5)
    stapel(b, 1.12, -.75)
    b.profil((-1.0, -1.0, 0), [(.36, 0), (.28, .12), (.27, .36)], "brett2", 14, merkmal=0)     # Hackklotz mit Axt
    b.profil((-1.0, -1.0, .36), [(.22, 0), (.22, .02)], "hirn", 14, merkmal=OHNE_LINIE)
    b.balken((-.98, -1.02, .5), (-.34, -1.12, 1.12), .1, "brett")
    r = Matrix.Rotation(-.8, 3, "Y")
    b.teil([Vector((-1.0, -1.03, .52)) + r @ Vector(p) for p in ((-.06, -.05, -.16), (.24, -.05, -.26), (.24, -.05, .3), (-.06, -.05, .16), (-.06, .05, -.16), (.24, .05, -.26), (.24, .05, .3), (-.06, .05, .16))],
           [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], "hellstein", GLANZ)
    b.objekt(ort)


def steinbruch(ort):
    b = Bau("steinbruch", 6)
    for x, y, r, h, s in ((-.75, .85, .95, 1.75, 1), (.35, 1.1, 1.05, 2.3, 2), (1.25, .6, .7, 1.2, 3), (-1.35, .3, .5, .8, 4)):
        q = fels("k", s + 30)
        k = [Vector(v) for v in q.v]
        b.teil([(x + v.x * r * 1.7, y + v.y * r * 1.5, v.z * h * 1.55) for v in k], q.f, "stein" if s % 2 else "hellstein")
    for x, y, z, w in ((-.95, -.8, .17, .1), (-.5, -.85, .17, -.1), (-.72, -.82, .5, .2), (-.02, -.6, .15, .5)):      # Quader
        b.kasten((x, y, z), (.42, .38, .32), "hellstein", drehz(w))
    m = Vector((.95, -.55, 0))                    # Kran
    for dx, dy in ((-.36, -.24), (.36, -.24), (0, .34)):
        b.balken(m + Vector((dx, dy, 0)), m + Vector((0, 0, 1.95)), .13, "brett2")
    b.balken(m + Vector((.45, .1, 1.6)), m + Vector((-1.0, -.2, 2.4)), .15, "brett")
    b.balken(m + Vector((-.92, -.19, 2.3)), m + Vector((-.92, -.19, 1.15)), .045, "dunkel", OHNE_LINIE)
    b.kasten(m + Vector((-.92, -.19, 1.0)), (.46, .4, .36), "dach_blau", drehz(.3))
    b.rohr(m + Vector((-.22, -.12, .7)), m + Vector((.22, -.12, .7)), .2, .2, "dach_rot", 14)
    for i in range(6):                            # Seil auf der Winde
        b.rohr(m + Vector((-.13 + i * .05, -.12, .7)), m + Vector((-.11 + i * .05, -.12, .7)), .215, .215, "putz2", 14, OHNE_LINIE)
    b.objekt(ort)


def feld(ort):
    b = Bau("feld", 9)
    b.kasten((0, 0, .04), (3.0, 2.5, .1), "acker", merkmal=0)
    for j in range(6):                            # Reihen mit gezackten Ähren, in der Mitte ein Gang
        y = .98 - j * .36
        for x0, x1 in (((-1.4, 1.4),) if j < 2 else ((-1.4, -.22), (.34, 1.4))):
            n = round((x1 - x0) / .23)
            p, breit = [], (x1 - x0) / n
            for i in range(n + 1):
                h = b.r.uniform(.3, .4)
                p += [(x0 + i * breit, y - .1, .05), (x0 + i * breit, y - .02, h)]
                if i < n:
                    p += [(x0 + (i + .5) * breit, y - .1, .05), (x0 + (i + .5 + b.r.uniform(-.15, .15)) * breit, y + .05, b.r.uniform(.66, .84))]
            m = len(p) // 2
            b.teil(p, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(m - 1)], "korn" if j % 2 else "#ffb52e", GLUT)
            for i in range(n):
                q = Vector(p[4 * i + 3])
                b.balken(q + Vector((0, -.06, -.12)), q + Vector((0, -.12, -.34)), .04, "#e8952a" if j % 2 else "#dd8420", OHNE_LINIE | GLUT)
                if bau.winter:
                    b.kugel(q + Vector((0, -.02, -.06)), (.1, .09, .09), "schnee", 6)
    e = [(-1.6, -1.32), (1.6, -1.32), (1.6, 1.3), (-1.6, 1.3)]
    for k in range(4):
        a, c = Vector((*e[k], 0)), Vector((*e[(k + 1) % 4], 0))
        n = 4
        for i in range(n):
            p, q = a.lerp(c, i / n), a.lerp(c, (i + 1) / n)
            if not (k == 0 and i == 2):
                for h in (.24, .46):
                    b.balken(p + Vector((0, 0, h)), q + Vector((0, 0, h + b.r.uniform(-.04, .04))), .075, "brett")
            b.kasten(p + Vector((0, 0, .32)), (.15, .15, .7), "brett2", oben=.8)
    v = Vector((.06, -.12, 0))                    # Vogelscheuche
    b.balken(v, v + Vector((0, 0, 1.7)), .09, "balken")
    b.balken(v + Vector((-.58, 0, 1.2)), v + Vector((.58, 0, 1.28)), .08, "balken")
    b.kasten(v + Vector((0, 0, 1.04)), (.5, .3, .56), "dach_blau", oben=.7, merkmal=0)
    for s in (-1, 1):
        b.kasten(v + Vector((s * .36, 0, 1.24)), (.34, .24, .24), "dach_blau", merkmal=0)
        b.kugel(v + Vector((s * .62, 0, 1.25)), (.11, .1, .1), "korn", 7)
    b.kugel(v + Vector((0, 0, 1.62)), (.24, .22, .24), "putz2", 10)
    for s in (-1, 1):
        b.kugel(v + Vector((s * .09, -.2, 1.64)), .04, "dunkel", 6, merkmal=OHNE_LINIE)
    b.profil(v + Vector((0, .1, 1.74)), [(.34, 0), (.33, .05), (.2, .1), (.15, .3), (.04, .38)], "dach_rot", 32, Matrix.Rotation(-.45, 3, "X"))
    b.objekt(ort)


def baeckerei(ort):
    haus("baeckerei", 2.2, 1.45, 1.45, 1.15, "dach_orange", saat=8, schlotx=-.5, mit_tuer=.22).objekt(an(ort, -.3, .4), .3)
    b = Bau("ofen", 7)
    b.profil((1.35, -.55, 0), [(.66, 0), (.66, .3), (.6, .55), (.42, .82), (.14, .95)], "#e8593c", 48)
    b.kasten((1.28, -1.18, .34), (.56, .16, .54), "hellstein", drehz(-.1))
    b.kasten((1.27, -1.27, .32), (.36, .08, .36), "glut2", drehz(-.1), merkmal=GLUT | LICHT)
    b.kasten((1.27, -1.32, .26), (.16, .04, .16), "glut", drehz(-.1), merkmal=GLUT | OHNE_LINIE)
    schlot(b, 1.48, -.38, .7, 1.45)
    # Brezel als Ladenschild auf dem Dach
    o, kipp = Vector((-.35, -.55, 2.72)), Matrix.Rotation(-.55, 3, "X")
    form = [(-.3, -.3), (-.12, -.16), (.1, .1), (.3, .3), (.52, .2), (.5, -.1), (.26, -.36), (0, -.42), (-.26, -.36), (-.5, -.1), (-.52, .2), (-.3, .3), (-.1, .1), (.12, -.16), (.3, -.3)]
    linie = glatt(form)
    n = len(linie)
    b.schlauch([o + kipp @ Vector((q.x, -.07 * math.sin(i / n * math.tau * 1.0), q.y)) for i, q in enumerate(linie)], [.075 + .045 * math.sin(math.pi * i / (n - 1)) for i in range(n)], "#d4752a")
    b.balken(o + Vector((0, .15, -.2)), o + Vector((0, .15, -.9)), .1, "balken")
    b.kasten((-.75, -1.2, .42), (.95, .5, .1), "brett")       # Brottisch
    for x in (-1.12, -.38):
        b.kasten((x, -1.2, .2), (.1, .4, .4), "brett2")
    for i in range(3):
        b.kugel((-1.05 + i * .3, -1.24, .55), (.15, .12, .12), "#e08a35", 8)
    b.objekt(ort)


def wachturm(ort, ton=ROT):
    turm("wachturm", 2.75, .76, ton, 7).objekt(ort)
    b = Bau("lager", 3)
    if bau.winter:                                # Vorrat an Schneebällen
        for x, y, z in ((0, 0, .15), (.3, 0, .15), (.15, .24, .15), (.15, .08, .4)):
            b.kugel((-1.3 + x, -.55 + y, z), .17, "schnee", 9)
    else:                                         # Zuber mit nassen Schwämmen
        b.profil((-1.12, -.55, 0), [(.32, 0), (.4, .4)], "brett", 14)
        b.profil((-1.12, -.55, .4), [(.33, 0), (.33, .02)], "dach_blau", 14)
        for dx, dy, w in ((-.12, .04, .3), (.13, -.05, 1.2)):
            b.kasten((-1.12 + dx, -.55 + dy, .5), (.26, .2, .16), "korn", drehz(w))
    b.profil((1.15, -.5, 0), [(.2, 0), (.26, .25), (.2, .5)], "brett2", 14)
    b.objekt(ort)


def baustelle(ort):
    b = Bau("baustelle", 4)
    for s in (-1, 1):
        b.kasten((0, s * .75, .16), (2.3, .3, .36), "stein")
        b.kasten((s * 1.05, 0, .16), (.3, 1.4, .36), "hellstein")
    for x in (-1.02, 0, 1.02):
        for y in (-.75, .75):
            b.kasten((x, y, .85), (.16, .16, 1.5), "brett")
        b.balken((x, -.85, 1.6), (x, .85, 1.6), .13, "brett2")
    for y in (-.75, .75):
        b.balken((-1.2, y, 1.66), (1.2, y, 1.66), .15, "brett")
    b.balken((-1.0, -.86, .3), (0, -.86, 1.5), .1, "brett2")
    for i in range(5):                            # Leiter
        t = (i + .6) / 5.5
        b.balken((.75, -1.45 + .55 * t, 1.75 * t), (1.15, -1.45 + .55 * t, 1.75 * t), .07, "korn")
    for x in (.75, 1.15):
        b.balken((x, -1.45, 0), (x, -.9, 1.85), .08, "korn")
    b.kasten((.2, .1, 1.76), (.9, .5, .06), "putz", drehz(.2))        # Bauplan
    b.kasten((.2, .1, 1.8), (.5, .06, .02), "dach_blau", drehz(.2), merkmal=OHNE_LINIE)
    stapel(b, -1.0, -1.35, 2, .4, .16)
    b.objekt(ort)


def wohnhaus(i):
    deck, wand = (("dach_blau", "putz"), ("dach_gelb", "#ffe0d0"), ("dach_rot", "#e8f0dc"))[i]
    return lambda ort: haus(f"wohnhaus{i}", 1.95, 1.4, 1.4, 1.1, deck, wand, saat=40 + i, schlotx=(-.5, .5, -.4)[i]).objekt(ort, (.3, -.45, .35)[i])


def ablegen(ziel, name, bilder, px, zelle, bodenpunkt, daten):
    """Schneidet alle Bilder auf denselben Kasten zu und merkt sich Größe und Bodenpunkt in CSS-Pixeln."""
    ks = [b.getbbox() for b in bilder]
    k = (min(q[0] for q in ks), min(q[1] for q in ks), max(q[2] for q in ks), max(q[3] for q in ks))
    w, h = k[2] - k[0], k[3] - k[1]
    aus = Image.new("RGBA", (w * len(bilder), h))
    for i, b in enumerate(bilder):
        aus.paste(b.crop(k), (i * w, 0))
    aus.save(ziel / f"{name}.png")
    fest = bilder[0].getchannel("A").point(lambda a: 255 if a > 245 else 0).getbbox()
    daten[name] = {"b": round(w / FEIN, 1), "h": round(h / FEIN, 1), "x": round((bodenpunkt[0] - k[0]) / FEIN, 1), "y": round((bodenpunkt[1] - k[1]) / FEIN, 1),
                   # Ausschnitt ohne Schatten für die Bauleiste
                   "kern": [round(v / FEIN, 1) for v in (fest[0] - k[0], fest[1] - k[1], fest[2] - fest[0], fest[3] - fest[1])]}


if __name__ == "__main__":
    teil, ziel = sys.argv[1], Path(sys.argv[2])
    WINTER = bau.winter = "winter" in sys.argv
    JAHR = "winter" if WINTER else "sommer"
    if teil in ("gebaeude", "truppen"):
        ziel = ziel / JAHR
    ziel.mkdir(parents=True, exist_ok=True)
    comic.leeren()

if __name__ == "__main__" and teil == "gebaeude":
    ZB, ZH, LINKS, UNTEN = 7, 6, 2.6, 1.7
    namen = ["holzfaeller", "steinbruch", "feld", "baeckerei", "turm", "turm-gerda", "baustelle", "haus-0", "haus-1", "haus-2"]
    motive = [holzfaeller, steinbruch, feld, baeckerei, wachturm, lambda ort: wachturm(ort, LILA), baustelle] + [wohnhaus(i) for i in range(3)]
    motive += [lambda ort, i=i: muehle(winkel=i * math.pi / 16).objekt(ort, -.22) for i in range(8)]
    bild = raster(motive, 6, ZB, ZH, LINKS, UNTEN, JAHR, schnee=.8)
    px, daten = FEIN * EINHEIT, {}
    zelle = lambda i: bild.crop([round(v * px) for v in (i % 6 * ZB, i // 6 * ZH, (i % 6 + 1) * ZB, (i // 6 + 1) * ZH)])
    punkt = (LINKS * px, (ZH - UNTEN) * px)
    # Beide Türme liegen im selben Kasten, damit sie beim Erobern nicht springen.
    for i, n in enumerate(namen):
        ablegen(ziel, n, [zelle(i)], px, (ZB, ZH), punkt, daten)
    assert daten["turm"] == daten.pop("turm-gerda")
    ablegen(ziel, "muehle", [zelle(10 + i) for i in range(8)], px, (ZB, ZH), punkt, daten)
    js = Path(__file__).parent.parent / "js" / "bilder.js"
    alle = json.loads(re.search(r"= ({.*});", js.read_text())[1]) if js.exists() else {}
    alle = {j: alle.get(j, {}) for j in ("sommer", "winter")} | {JAHR: daten}
    js.write_text("// Erzeugt von werkzeuge/figuren.py. b, h: Größe in CSS-Pixeln, x, y: Bodenpunkt im Bild.\nexport const MASSE = " + json.dumps(alle, separators=(",", ":")) + ";\n")

if __name__ == "__main__" and teil in ("tiere", "truppen"):
    import tiere
    # 8 Richtungen (Spalten, ab Osten gegen den Uhrzeigersinn) mal 4 Schritte (Zeilen), siehe ZB und ZH in js/figuren.js
    wurf = "schnee" if WINTER else "schwamm"
    arten = {"biber": tiere.biber, "maulwurf": tiere.maulwurf, "hamster": tiere.hamster, "eule": tiere.eule, "gans": tiere.gans} if teil == "tiere" else {
        "wache": tiere.widder, "wache-gerda": lambda p: tiere.widder(p, ton=LILA),
        "werfer": lambda p: tiere.eichhoernchen(p, wurf=wurf), "werfer-gerda": lambda p: tiere.eichhoernchen(p, ton=LILA, wurf=wurf)}
    nur = [a[4:] for a in sys.argv if a.startswith("nur=")]
    for name, bauen in arten.items():
        if nur and name not in nur:
            continue
        comic.leeren()
        motive = []
        for schritt in range(4):
            netz = bauen(schritt * math.pi / 2).netz()
            motive += [lambda ort, n=netz, r=r: setze(n, ort, r * math.pi / 4, GROESSE.get(name, 1)) for r in range(8)]
        raster(motive, 8, *ZELLE, JAHR, fein=1.75, strich=1.05).save(ziel / f"tier-{name}.png")


def portraet(b, drehung, jahr="sommer", breite=2.3, hoehe=2.35, px=150, strich=2.3):
    """Ein Tier groß und fast auf Augenhöhe, ohne Boden."""
    comic.leeren()
    b.objekt((0, 0, 0), drehung)
    d = comic.rohdaten(round(breite * px * MAL), round(hoehe * px * MAL), breite, (0, 0, .98), 80, sonne=(48, 0, -38))
    return comic.verkleinern(*comic.zeichnen(d, jahr, strich * MAL, strich * .6 * MAL), MAL)


if __name__ == "__main__" and teil == "figuren":
    import tiere
    # Je Tier drei Haltungen nebeneinander: abwartend, jubelnd, nachdenklich
    alle = {"biber": tiere.biber, "maulwurf": tiere.maulwurf, "hamster": tiere.hamster, "eule": tiere.eule,
            "wache": lambda **k: tiere.widder(**k), "werfer": lambda **k: tiere.eichhoernchen(wurf="schwamm", **k)}
    for name, bauen in alle.items():
        bilder = [portraet(bauen(phase=.6, pose=p, nick=.06), -math.pi / 2 + w) for p, w in (("steht", .42), ("jubel", .2), ("denkt", .42))]
        aus = Image.new("RGBA", (sum(b.width for b in bilder), bilder[0].height))
        for i, b in enumerate(bilder):
            aus.paste(b, (i * b.width, 0))
        aus.save(ziel / f"figur-{name}.png")
    for name in ("gerda", "ferdl", "franzi"):
        portraet(tiere.nachbar(name), -math.pi / 2 + .35).save(ziel / f"{name}.png")


# ---------- Rohstoffe, Banner für Ausbauten, Fahne der eigenen Burg ----------
def symbol_holz(ort):
    b = Bau("symbol-holz", 5)
    stapel(b, 0, 0, 2, .55, .3)
    b.objekt(ort, -.6)


def symbol_stein(ort):
    b = Bau("symbol-stein", 6)
    for x, y, z, w, t in ((-.34, 0, .24, .1, "stein"), (.34, .03, .24, -.08, "hellstein"), (0, .02, .7, .25, "hellstein")):
        b.kasten((x, y, z), (.62, .5, .46), t, drehz(w))
    b.objekt(ort, .35)


def symbol_brot(ort):
    b = Bau("symbol-brot", 7)
    b.kugel((0, 0, .3), (.72, .42, .38), "#e0893a", 18)
    for x in (-.32, 0, .32):
        q = [(x + y * .45, y, .3 + .39 * math.sqrt(max(0, 1 - (y / .42) ** 2 - ((x + y * .45) / .72) ** 2))) for y in (-.27, -.2, -.12, -.04, .04, .12)]
        b.schlauch(q, [.03, .06, .07, .07, .06, .03], "#ffdf9e", 8, OHNE_LINIE)
    b.objekt(ort, .3)


def banner(ort):
    b = Bau("banner", 3)
    b.rohr((0, 0, 0), (0, 0, 2.1), .06, .05, "balken", 12)
    b.kugel((0, 0, 2.15), .1, "dach_rot", 9)
    b.rohr((-.08, -.03, 1.95), (.78, -.03, 1.95), .04, .04, "balken", 10)
    b.teil([(.08, -.06, 1.92), (.74, -.06, 1.92), (.74, -.06, 1.0), (.41, -.06, 1.24), (.08, -.06, 1.0)], [(0, 4, 3, 2, 1)], "gold", GLUT)
    stern = [(.41 + math.sin(i * math.pi / 5) * (.23 if i % 2 == 0 else .1), -.08, 1.56 + math.cos(i * math.pi / 5) * (.25 if i % 2 == 0 else .11)) for i in range(10)]
    b.teil(stern, [tuple(range(10))[::-1]], "dach_rot", GLUT)
    b.kasten((0, 0, .08), (.34, .3, .18), "stein")
    b.objekt(ort)


if __name__ == "__main__" and teil == "beiwerk":
    px = FEIN * EINHEIT
    bild = raster([symbol_holz, symbol_stein, symbol_brot], 3, 3, 2.4, 1.3, .7, "sommer", strich=2.1)
    for i, name in enumerate(("holz", "stein", "brot")):
        z = bild.crop((round(i * 3 * px), 0, round((i + 1) * 3 * px), bild.height))
        z.putalpha(z.getchannel("A").point(lambda a: 0 if a < 130 else a))
        z.crop(z.getbbox()).resize([round(v * .8) for v in z.crop(z.getbbox()).size], Image.LANCZOS).save(ziel / f"symbol-{name}.png")
    comic.leeren()
    raster([banner], 1, 3, 2.4, .7, .6, "sommer").save(ziel / "banner.png")
    # Nur die Fahne des Bergfrieds: Nach dem Sieg liegt sie deckungsgleich über Gerdas Fahne auf der Karte.
    comic.leeren()
    b = bergfried(ROT)
    behalten = {f for f in range(len(b.f)) if all(b.v[p][2] > 3.7 and b.farbe[p][:3] == comic.farbe(ROT) for p in b.f[f])}
    b.f, b.weich = [f for i, f in enumerate(b.f) if i in behalten], [w for i, w in enumerate(b.weich) if i in behalten]
    b.objekt((2, 1 / COS, 0))
    d = comic.rohdaten(round(5 * px * MAL), round(6 * px * MAL), 5, (2.5, 3 / COS, 0), NEIGUNG)
    bild = comic.verkleinern(*comic.zeichnen(d, "sommer", 1.3 * FEIN * MAL, .8 * FEIN * MAL), MAL)
    k = bild.getbbox()
    bild.crop(k).save(ziel / "burgfahne.png")
    print("FAHNE für js/feld.js:", {"b": (k[2] - k[0]) / FEIN, "h": (k[3] - k[1]) / FEIN, "x": (2 * px - k[0]) / FEIN, "y": (5 * px - k[1]) / FEIN})
