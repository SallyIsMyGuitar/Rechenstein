"""Vom 3D-Modell zur Comiczeichnung (Blender als Python-Modul: pip install bpy numpy scipy OpenEXR pillow).

Blender rechnet nur Rohdaten: Farbe, Licht, Richtung und Tiefe jedes Bildpunkts, mit einer einzigen Probe je Punkt
und ohne Rauschen. Gezeichnet wird danach mit numpy: Das Licht zerfällt in feste Stufen mit farbigen Schatten, und wo
Bauteile, Tiefen oder Kanten aneinanderstoßen, entsteht eine Kontur. Gerechnet wird größer als nötig und dann verkleinert,
das glättet die Kanten."""
import math
import os
import tempfile

import bpy
import numpy as np
import OpenEXR
from mathutils import Vector
from PIL import Image
from scipy import ndimage

TINTE = np.array([0x24, 0x17, 0x3a]) / 255          # Konturfarbe, auch in css/basis.css
# Merkmale eines Bauteils: trägt im Winter Schnee, bleibt ohne Schatten, keine Linie innen, Glanzlicht,
# gar keine Linie (Gras, Blumen), leuchtet im Winter in die Umgebung (Fenster, Ofen)
SCHNEE, GLUT, OHNE_LINIE, GLANZ, STILL, LICHT = 1, 2, 4, 8, 16, 32

# Licht, Halbschatten und Schatten als Faktoren auf die Grundfarbe, dazu Farbe und Deckkraft des Schlagschattens
STIMMUNG = {
    "sommer": dict(hell=(1.0, 1.0, .97), halb=(.84, .79, .86), dunkel=(.60, .52, .74), grund=(.60, .66, .74), schlag=((52, 34, 92), .36)),
    "winter": dict(hell=(1.0, .99, .98), halb=(.80, .83, .98), dunkel=(.54, .57, .88), grund=(.60, .66, .95), schlag=((44, 62, 150), .36)),
}
HELL, HALB = .36, .08                                # Grenzen der Lichtstufen


def farbe(h):
    return tuple(int(h[i:i + 2], 16) / 255 for i in (1, 3, 5))


def leeren():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def werkstoff():
    """Ein Material für alles: Farbe und Kennung stehen in den Eckpunkten, das Material reicht sie nur durch."""
    m = bpy.data.materials.get("comic")
    if m:
        return m
    m = bpy.data.materials.new("comic")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    aus, matt = n.new("ShaderNodeOutputMaterial"), n.new("ShaderNodeBsdfDiffuse")
    matt.inputs[0].default_value = (1, 1, 1, 1)
    l.new(matt.outputs[0], aus.inputs[0])
    for name in ("farbe", "kenn"):
        quelle, ziel = n.new("ShaderNodeAttribute"), n.new("ShaderNodeOutputAOV")
        quelle.attribute_name = ziel.aov_name = name
        l.new(quelle.outputs["Color"], ziel.inputs["Color"])
    ding, ziel = n.new("ShaderNodeObjectInfo"), n.new("ShaderNodeOutputAOV")
    ziel.aov_name = "ding"
    l.new(ding.outputs["Random"], ziel.inputs["Value"])
    return m


def rohdaten(breite, hoehe, massstab, blick=(0, 0, 0), neigung=48, drehung=0, sonne=(33, 0, -50), versatz=(0, 0)):
    """Rendert die Szene und liefert die Rohdaten als Felder. massstab: Breite des Ausschnitts in Einheiten,
    versatz: Verschiebung des Ausschnitts in Bildbreiten, für Kacheln."""
    sc = bpy.context.scene
    for o in [o for o in sc.objects if o.type in ("CAMERA", "LIGHT")]:
        bpy.data.objects.remove(o)
    k = bpy.data.objects.new("kamera", bpy.data.cameras.new("kamera"))
    k.data.type, k.data.ortho_scale, k.data.clip_end, k.data.sensor_fit = "ORTHO", massstab, 400, "HORIZONTAL"
    k.data.shift_x, k.data.shift_y = versatz
    k.rotation_euler = (math.radians(neigung), 0, math.radians(drehung))
    k.location = Vector(blick) + k.rotation_euler.to_matrix() @ Vector((0, 0, 120))
    sc.collection.objects.link(k)
    sc.camera = k
    s = bpy.data.objects.new("sonne", bpy.data.lights.new("sonne", "SUN"))
    s.data.energy, s.data.angle = math.pi, 0
    s.rotation_euler = [math.radians(x) for x in sonne]
    sc.collection.objects.link(s)
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.samples, c.use_denoising, c.use_adaptive_sampling, c.max_bounces = 1, False, False, 0
    c.pixel_filter_type, c.filter_width = "BOX", .01
    v = sc.view_layers[0]
    v.use_pass_z = v.use_pass_normal = v.use_pass_position = v.use_pass_diffuse_direct = True
    if not len(v.aovs):
        for name, art in (("farbe", "COLOR"), ("kenn", "COLOR"), ("ding", "VALUE")):
            a = v.aovs.add()
            a.name, a.type = name, art
    r = sc.render
    r.resolution_x, r.resolution_y, r.film_transparent = breite, hoehe, True
    r.image_settings.media_type = "MULTI_LAYER_IMAGE"
    r.image_settings.file_format, r.image_settings.color_depth, r.image_settings.exr_codec = "OPEN_EXR_MULTILAYER", "32", "NONE"
    datei = os.path.join(tempfile.mkdtemp(), "roh.exr")
    r.filepath = datei
    bpy.ops.render.render(write_still=True)
    with OpenEXR.File(datei, separate_channels=True) as f:
        kan = {name.split(".", 1)[1]: k for teil in f.parts for name, k in teil.channels.items()}

        def hol(name, teile):
            felder = [np.array(kan[f"{name}.{t}"].pixels, dtype=np.float32) for t in teile]
            return felder[0] if len(felder) == 1 else np.stack(felder, -1)
        d = dict(farbe=hol("farbe", "RGB"), kenn=hol("kenn", "RG"), licht=hol("Diffuse Direct", "R"), normal=hol("Normal", "XYZ"),
                 ort=hol("Position", "XYZ"), ding=hol("ding", "X"), tiefe=hol("Depth", "Z"))
    os.remove(datei)
    d["tiefe"][d["tiefe"] > 1e4] = 500
    d["flaeche"] = np.rint(d["kenn"][..., 0]).astype(np.int32)       # 0: nichts, 1: Boden, sonst Gruppe + 10
    d["merkmal"] = np.rint(d["kenn"][..., 1]).astype(np.int32)
    d["punkt"] = massstab / breite                                    # Einheiten je Bildpunkt
    return d


def dicker(maske, breite):
    """Verbreitert eine ein Punkt breite Linie auf die Strichstärke breite (Bildpunkte)."""
    if breite <= 1:
        return maske
    return ndimage.distance_transform_edt(~maske) <= breite / 2


def nachbarn(feld, gleich):
    """Maske der Punkte, deren rechter oder unterer Nachbar nach gleich(a, b) anders ist."""
    m = np.zeros(feld.shape[:2], bool)
    m[:, :-1] |= gleich(feld[:, :-1], feld[:, 1:])
    m[:-1] |= gleich(feld[:-1], feld[1:])
    return m


def zeichnen(d, jahr, strich=2.6, feinstrich=1.5, tiefensprung=.16, knick=.62, schnee=None, boden=None, tinte=TINTE):
    """Macht aus den Rohdaten ein Bild mit den Werten 0 bis 1 und eine Deckkraft. strich: Kontur in Rohbildpunkten."""
    st = STIMMUNG[jahr]
    fl, mk = d["flaeche"], d["merkmal"]
    leer, amboden = fl == 0, fl == 1
    ding = fl > 1
    f = d["farbe"].copy()
    if boden is not None:                                             # Farbe des Geländes, Punkt für Punkt berechnet
        f[amboden] = boden(d, amboden)
    weiss = np.zeros(fl.shape, bool)
    if jahr == "winter" and schnee:
        weiss = ding & ((mk & SCHNEE) > 0) & (d["normal"][..., 2] > schnee)
        f[weiss] = farbe("#f4f8ff")
    # Lichtstufen
    li = d["licht"]
    stufe = np.where(li > HELL, 2, np.where(li > HALB, 1, 0))
    faktor = np.array([st["dunkel"], st["halb"], st["hell"]], np.float32)[stufe]
    faktor[amboden] = np.where(li[amboden][:, None] > .05, st["hell"], st["grund"])
    faktor[(mk & GLUT) > 0] = 1
    bild = f * faktor
    glanz = ((mk & GLANZ) > 0) & (li > .93)
    bild[glanz] = bild[glanz] * .45 + .55
    # Konturen
    teil = fl * 2 + weiss
    ohne = (mk & OHNE_LINIE) > 0
    ohne = ohne | np.roll(ohne, -1, 0) | np.roll(ohne, -1, 1)
    z = d["tiefe"]
    aussen = nachbarn(ding, lambda a, b: a != b)
    still = (mk & STILL) > 0
    still = still | np.roll(still, -1, 0) | np.roll(still, -1, 1)
    aussen &= ~still
    ganz = ~still & nachbarn(d["ding"], lambda a, b: np.abs(a - b) > 1e-6) & (ding | np.roll(ding, -1, 0) | np.roll(ding, -1, 1))
    grenze = nachbarn(fl, lambda a, b: a != b) & ~(ohne & ~aussen) & ~still
    schneerand = nachbarn(teil, lambda a, b: a != b) & ~grenze
    # Zweite Ableitung der Tiefe: Sprünge ja, gleichmäßig geneigte Flächen nein
    z2 = np.zeros(z.shape, np.float32)
    z2[:, 1:-1] = np.abs(z[:, 2:] - 2 * z[:, 1:-1] + z[:, :-2])
    z2[1:-1] = np.maximum(z2[1:-1], np.abs(z[2:] - 2 * z[1:-1] + z[:-2]))
    sprung = (z2 > tiefensprung) & ding & ~ohne & ~still
    n = d["normal"]
    falte = np.zeros(z.shape, bool)
    falte[:, :-1] |= (n[:, 1:] * n[:, :-1]).sum(-1) < knick
    falte[:-1] |= (n[1:] * n[:-1]).sum(-1) < knick
    falte &= ding & ~ohne & ~weiss & ~still
    dick, fein = dicker(aussen | ganz, strich), dicker(sprung | grenze, strich * .72)
    zart = dicker(falte | schneerand, feinstrich) & ~dick & ~fein
    bild[zart] = bild[zart] * .42 + tinte * .22
    bild[dick | fein] = tinte
    schein = np.zeros(fl.shape, np.int8)
    if jahr == "winter" and ((mk & LICHT) > 0).any():                 # warmer Lichtschein in zwei Stufen
        weit = ndimage.distance_transform_edt((mk & LICHT) == 0)
        schein = (weit < strich * 9).astype(np.int8) + (weit < strich * 4.5)
        schein[(mk & LICHT) > 0] = 0
        an = (schein > 0) & (ding | (boden is not None)) & ~(dick | fein)
        bild[an] += (np.array((255, 196, 84)) / 255 - bild[an]) * (.2 * schein[an])[:, None]
    alpha = np.ones(fl.shape, np.float32)
    if boden is None:
        alpha = (ding | dick | fein).astype(np.float32)
        farbig, kraft = st["schlag"]
        schatten = amboden & (li < .05) & (alpha == 0)
        bild[schatten], alpha[schatten] = np.array(farbig) / 255, kraft
        an = (schein > 0) & amboden & ~(dick | fein)
        bild[an], alpha[an] = np.array((255, 205, 96)) / 255, .24 * schein[an]
    return np.clip(bild, 0, 1), alpha


def verkleinern(bild, alpha, mal):
    """Mittelt mal × mal Punkte, bei freigestellten Bildern nach Deckkraft gewichtet."""
    h, b = alpha.shape[0] // mal, alpha.shape[1] // mal
    kasten = lambda a: a[:h * mal, :b * mal].reshape(h, mal, b, mal, *a.shape[2:]).mean((1, 3))
    a = kasten(alpha)
    f = kasten(bild * alpha[..., None]) / np.maximum(a, 1e-4)[..., None]
    if (alpha == 1).all():
        return Image.fromarray(np.rint(np.clip(f, 0, 1) * 255).astype(np.uint8))
    return Image.fromarray(np.rint(np.clip(np.dstack([f, a]), 0, 1) * 255).astype(np.uint8), "RGBA")
