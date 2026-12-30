// Aufgabenvorlagen zum Lernbereich „Raumgeometrie“ (Klasse 10, nur WPFG II/III).
// Volumen und Oberfläche von Prisma, Pyramide, Zylinder, Kegel und Kugel, Axialschnitte, zusammengesetzte Körper, funktionale Abhängigkeiten.
import { ganz, aus, zahl, bruch, tief } from "./satz.js";
import { auswahl, bei, rund, themaTypen } from "./vorlagen.js";
import { blatt } from "./skizze.js";
import { asin, atan, gerundet, wurzel } from "./zehn.js";

const PI = Math.PI, cm = (n) => `${zahl(n)}\u202fcm`, halbe = (a, b) => ganz(2 * a, 2 * b) / 2;
const nur = (l, fehler) => fehler.map(([f, h]) => [(w) => !w.every((n, i) => Math.abs(n - l[i]) < 1e-9) && f(w), h]);

// ---------- Axialschnitte ----------
// teile: Funktionen, die in das Blatt zeichnen. Beschriftet wird mit Radius, Höhe und Mantellinie.
function schnitt(art, { r, h, texte = {} }) {
  const rahmen = { zylinder: [[-r, 0], [r, h]], kegel: [[-r, 0], [r, h]], kugel: [[-r, -r], [r, r]] }[art], B = blatt(rahmen, { breite: 300, hoehe: 200, rand: 34 });
  if (art === "zylinder") B.vieleck([[-r, 0], [r, 0], [r, h], [-r, h]]).linie([0, 0], [0, h], "hilfslinie").seite([r, 0], [r, h], texte.h ?? "", [0, h / 2]).seite([0, 0], [r, 0], texte.r ?? "", [0, h]);
  if (art === "kegel") {
    B.vieleck([[-r, 0], [r, 0], [0, h]]).linie([0, 0], [0, h], "hilfslinie").recht([0, 0], [r, 0], [0, h]).seite([0, 0], [r, 0], texte.r ?? "", [0, h]);
    if (texte.h) B.seite([0, 0], [0, h], texte.h, [r, 0]);
    if (texte.s) B.seite([r, 0], [0, h], texte.s, [0, 0]);
    if (texte.gamma) B.winkel([0, h], [-r, 0], [r, 0], texte.gamma, "", 34);
  }
  if (art === "kugel") B.kreis([0, 0], r).linie([0, 0], [r, 0], "ort").punkt([0, 0], "M", [-0.7, -0.7]).seite([0, 0], [r, 0], texte.r ?? "", [0, -r]);
  return B.bild(`Axialschnitt: ${{ zylinder: "Zylinder", kegel: "Kegel", kugel: "Kugel" }[art]}`);
}

// ---------- Holzfäller: Prisma ----------
const REGEL_PR = "Gerades Prisma: V = G · h, M = u · h, O = 2 · G + M. u ist der Umfang der Grundfläche.";
const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
const prisma = {
  1() {
    const art = ganz(0, 1), a = ganz(3, 12), b = ganz(3, 12), h = ganz(4, 15), G = art ? a * b : (a * b) / 2;
    return {
      variante: art ? "G" : "dreieck", auftrag: "Berechne das Volumen des geraden Prismas.", frage: art ? `Grundfläche G = ${G} cm², Höhe h = ${cm(h)}` : `Die Grundfläche ist ein rechtwinkliges Dreieck mit den Katheten ${cm(a)} und ${cm(b)}. Die Höhe des Prismas ist ${cm(h)}.`, zeilen: ["V = {0} cm³"], loesung: [G * h],
      fehler: nur([G * h], [!art && bei([a * b * h], "Das wäre ein Quader. Die Grundfläche ist ein Dreieck."), bei([rund((G * h) / 3)], "Durch 3 wird nur bei Pyramide und Kegel geteilt."), bei([G + h], "Das Volumen ist Grundfläche mal Höhe."), bei([(a + b) * h], "Berechne zuerst den Flächeninhalt der Grundfläche.")].filter(Boolean)),
      tipps: ["Wie groß ist die Grundfläche?", REGEL_PR, "Katheten 20 cm und 30 cm, h = 10 cm: G = 300 cm², V = 3000 cm³"],
    };
  },
  2() {
    const [a, b, c] = aus(TRIPEL), h = ganz(4, 15), G = (a * b) / 2, O = 2 * G + (a + b + c) * h;
    return {
      auftrag: "Berechne den Oberflächeninhalt des geraden Prismas.", frage: `Die Grundfläche ist ein rechtwinkliges Dreieck mit den Seiten ${cm(a)}, ${cm(b)} und ${cm(c)}. Die Höhe des Prismas ist ${cm(h)}.`, zeilen: ["O = {0} cm²"], loesung: [O],
      fehler: nur([O], [bei([(a + b + c) * h], "Das ist der Mantel. Grund- und Deckfläche fehlen noch."), bei([G + (a + b + c) * h], "Es gibt eine Grundfläche und eine Deckfläche."), bei([2 * a * b + (a + b + c) * h], "Der Flächeninhalt des Dreiecks ist die Hälfte des Produkts der Katheten."), bei([G * h], "Das ist das Volumen.")]),
      tipps: ["Aus welchen Flächen besteht das Netz?", REGEL_PR, "Seiten 7 cm, 24 cm, 25 cm, h = 10 cm: O = 2 · 84 + 56 · 10 = 728 cm²"],
    };
  },
  3() {
    const [a, b, c] = aus(TRIPEL), h = ganz(4, 20), G = (a * b) / 2, ausO = Math.random() < 0.5, O = 2 * G + (a + b + c) * h;
    return {
      variante: ausO ? "O" : "V", auftrag: "Berechne die Höhe h des geraden Prismas.", frage: `Die Grundfläche ist ein rechtwinkliges Dreieck mit den Katheten ${cm(a)} und ${cm(b)}. ${ausO ? `Der Oberflächeninhalt beträgt ${zahl(O)} cm².` : `Das Volumen beträgt ${zahl(G * h)} cm³.`}`, zeilen: ["h = {0} cm"], loesung: [h],
      fehler: nur([h], ausO ? [bei([rund((O - G) / (a + b + c))], "Ziehe Grund- und Deckfläche ab, nicht nur eine."), bei([rund(O / (a + b + c))], "Ziehe zuerst Grund- und Deckfläche ab."), bei([rund((O - 2 * G) / (a + b))], "Zum Umfang gehört auch die Hypotenuse.")] : [bei([h / 2], "Die Grundfläche ist ein Dreieck, kein Rechteck."), bei([3 * h], "Durch 3 wird nur bei Pyramide und Kegel geteilt.")]),
      tipps: [ausO ? "Berechne zuerst die Hypotenuse und den Umfang der Grundfläche." : "Wie groß ist die Grundfläche?", `${REGEL_PR} Stelle nach h um.`, "Katheten 7 cm und 24 cm, V = 840 cm³: G = 84 cm², h = 10 cm"],
    };
  },
};

// ---------- Steinbruch: Pyramide ----------
const REGEL_PY = `Pyramide: V = ${bruch(1, 3)} · G · h, O = G + M. Der Mantel besteht aus Dreiecken.`;
const pyramide = {
  1() {
    const q = Math.random() < 0.5, a = ganz(3, 12), b = q ? a : ganz(3, 12), h = ganz(3, 15), V = rund((a * b * h) / 3);
    if (!Number.isInteger(V) || !q && a === b) return null;
    return {
      auftrag: "Berechne das Volumen der Pyramide.", frage: q ? `Die Grundfläche ist ein Quadrat mit der Seitenlänge ${cm(a)}. Die Höhe ist ${cm(h)}.` : `Die Grundfläche ist ein Rechteck mit den Seiten ${cm(a)} und ${cm(b)}. Die Höhe ist ${cm(h)}.`, zeilen: ["V = {0} cm³"], loesung: [V],
      fehler: nur([V], [bei([3 * V], "Das ist das Volumen des Prismas. Die Pyramide füllt nur ein Drittel davon."), bei([rund((a * b * h) / 2)], "Es ist ein Drittel, nicht die Hälfte."), bei([a * b], "Das ist die Grundfläche.")]),
      tipps: ["Wie oft passt die Pyramide in das Prisma mit gleicher Grundfläche und Höhe?", REGEL_PY, "Quadrat mit 20 cm, h = 30 cm: V = 400 · 30 : 3 = 4000 cm³"],
    };
  },
  2() {
    const [k, h, s] = aus([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [8, 15, 17]]), a = 2 * k, O = a * a + 2 * a * s;
    return {
      auftrag: "Berechne den Oberflächeninhalt der Pyramide.", frage: `Die Grundfläche ist ein Quadrat mit der Seitenlänge ${cm(a)}. Die Höhe der Pyramide ist ${cm(h)}, die Spitze liegt über der Mitte.`, zeilen: ["O = {0} cm²"], loesung: [O],
      fehler: nur([O], [bei([a * a + 2 * a * h], "Die Höhe der Seitendreiecke ist nicht die Höhe der Pyramide. Berechne sie mit dem Satz des Pythagoras."), bei([2 * a * s], "Das ist der Mantel. Die Grundfläche fehlt noch."), bei([a * a + 4 * a * s], "Der Flächeninhalt eines Dreiecks ist die Hälfte von Grundseite mal Höhe."), bei([rund((a * a * h) / 3)], "Das ist das Volumen.")]),
      tipps: ["Wie hoch sind die Seitendreiecke? Suche ein rechtwinkliges Dreieck im Inneren.", `${REGEL_PY} Die Höhe eines Seitendreiecks ist die Hypotenuse zu Pyramidenhöhe und halber Grundseite.`, "a = 40 cm, h = 21 cm: Dreieckshöhe √(21² + 20²) = 29 cm; O = 1600 + 4 · 0,5 · 40 · 29 = 3920 cm²"],
    };
  },
  3() {
    const a = ganz(3, 12), h = ganz(3, 18), V = (a * a * h) / 3, hoehe = Math.random() < 0.5;
    if (!Number.isInteger(V) || a === h) return null;
    return {
      variante: hoehe ? "h" : "a", auftrag: hoehe ? "Berechne die Höhe h der Pyramide." : "Berechne die Seitenlänge a der Grundfläche.", frage: `Eine Pyramide mit quadratischer Grundfläche hat das Volumen ${zahl(V)} cm³. ${hoehe ? `Die Grundfläche hat die Seitenlänge ${cm(a)}.` : `Die Höhe ist ${cm(h)}.`}`, zeilen: [hoehe ? "h = {0} cm" : "a = {0} cm"], loesung: [hoehe ? h : a],
      fehler: nur([hoehe ? h : a], hoehe ? [bei([rund(h / 3)], "Das Drittel fehlt: Multipliziere das Volumen zuerst mit 3."), bei([rund((3 * V) / a)], "Teile durch die Grundfläche a², nicht durch a.")] : [bei([a * a], "Das ist die Grundfläche. Ziehe noch die Wurzel."), bei([rund(a * a / 3)], "Das Drittel fehlt: Multipliziere das Volumen zuerst mit 3."), bei([rund(a * a / 2)], "Ziehe die Wurzel, statt zu halbieren.")]),
      tipps: ["Setze alles, was du kennst, in die Volumenformel ein.", `${REGEL_PY} Multipliziere zuerst mit 3 und stelle dann um.`, "V = 4000 cm³, a = 20 cm: h = 3 · 4000 : 400 = 30 cm"],
    };
  },
};

// ---------- Feld: Zylinder ----------
const REGEL_ZY = "Zylinder: V = r² · π · h, M = 2 · r · π · h, O = 2 · r · π · (r + h)";
const zylinder = {
  1() {
    const r = halbe(2, 9), h = halbe(3, 15), d = Math.random() < 0.35, V = r * r * PI * h;
    return gerundet({
      auftrag: "Berechne das Volumen des Zylinders.", daten: [r, h, d].join(), bild: schnitt("zylinder", { r, h }), zeilen: [d ? `d = ${cm(2 * r)}, h = ${cm(h)}` : `r = ${cm(r)}, h = ${cm(h)}`, "V = {0} cm³"], werte: [V],
      irrtum: [[4 * V, "Du hast den Durchmesser statt des Radius eingesetzt."], [2 * r * PI * h, "Das ist der Mantel. Das Volumen ist Grundfläche mal Höhe."], [r * r * h, "Der Faktor π fehlt."], [V / 3, "Durch 3 wird nur bei Pyramide und Kegel geteilt."], [r * PI * h, "Der Radius wird quadriert."]],
      tipps: ["Welche Form hat die Grundfläche?", REGEL_ZY, "r = 10 cm, h = 20 cm: V = 100 · π · 20 ≈ 6283,2 cm³"],
    });
  },
  2() {
    const r = halbe(2, 9), h = halbe(3, 15), art = Math.random() < 0.5, M = 2 * r * PI * h, O = M + 2 * r * r * PI;
    return { variante: art ? "O" : "M", ...gerundet({
      auftrag: `Berechne den Inhalt der ${art ? "Oberfläche" : "Mantelfläche"} des Zylinders.`, zeilen: [`r = ${cm(r)}, h = ${cm(h)}`, `${art ? "O" : "M"} = {0} cm²`], werte: [art ? O : M],
      irrtum: art ? [[M, "Das ist nur der Mantel. Grund- und Deckfläche fehlen."], [M + r * r * PI, "Der Zylinder hat eine Grundfläche und eine Deckfläche."], [r * r * PI * h, "Das ist das Volumen."]] : [[M / 2, "Der Umfang eines Kreises ist 2 · r · π."], [r * r * PI * h, "Das ist das Volumen."], [O, "Das ist die ganze Oberfläche. Gefragt ist nur der Mantel."]],
      tipps: ["Welche Form hat der Mantel, wenn man ihn abrollt?", REGEL_ZY, "r = 10 cm, h = 20 cm: M = 2 · 10 · π · 20 ≈ 1256,6 cm²; O ≈ 1885,0 cm²"],
    }) };
  },
  3() {
    const art = ganz(0, 2), r = halbe(2, 9), h = halbe(4, 15);
    if (art === 0) { const V = ganz(20, 200) * 10, x = Math.sqrt(V / (PI * h)); return { variante: "r", ...gerundet({ auftrag: "Berechne den Radius des Zylinders.", zeilen: [`V = ${zahl(V)} cm³, h = ${cm(h)}`, "r = {0} cm"], werte: [x], irrtum: [[x * x, "Das ist r². Ziehe noch die Wurzel."], [2 * x, "Das ist der Durchmesser."], [V / (2 * PI * h), "In der Volumenformel steht r², nicht 2r."]], tipps: ["Stelle die Volumenformel nach r² um.", `${REGEL_ZY}. r = ${wurzel(bruch("V", "π · h"))}`, "V = 6283 cm³, h = 20 cm: r² ≈ 100, r ≈ 10,0 cm"] }) }; }
    if (art === 1) { const M = ganz(8, 60) * 10, x = M / (2 * PI * r); return { variante: "h", ...gerundet({ auftrag: "Berechne die Höhe des Zylinders.", zeilen: [`M = ${zahl(M)} cm², r = ${cm(r)}`, "h = {0} cm"], werte: [x], irrtum: [[2 * x, "Der Umfang ist 2 · r · π. Der Faktor 2 fehlt."], [M / (r * r * PI), "M ist der Mantel, nicht das Volumen."]], tipps: ["Der Mantel ist ein Rechteck. Wie lang sind seine Seiten?", `${REGEL_ZY}. h = ${bruch("M", "2 · r · π")}`, "M = 1257 cm², r = 10 cm: h = 1257 : 62,83 ≈ 20,0 cm"] }) }; }
    const [stoff, rho] = aus([["Kupfer", 8.9], ["Eisen", 7.8], ["Aluminium", 2.7], ["Glas", 2.5]]), x = r * r * PI * h * rho;
    return { variante: "masse", ...gerundet({ auftrag: `Berechne die Masse des Zylinders aus ${stoff} (in g).`, stellen: 0, frage: `r = ${cm(r)}, h = ${cm(h)}. 1 cm³ ${stoff} wiegt ${zahl(rho)} g.`, zeilen: ["m = {0} g"], werte: [x], irrtum: [[x / rho, "Das ist das Volumen. Multipliziere noch mit der Dichte."], [x / rho / rho, "Multipliziere mit der Dichte, statt zu teilen."], [4 * x, "Du hast den Durchmesser statt des Radius eingesetzt."]], tipps: ["Berechne zuerst das Volumen.", `${REGEL_ZY}. Masse = Volumen · Dichte`, "V = 1000 cm³, 7 g je cm³: m = 7000 g"] }) };
  },
};

// ---------- Mühle: Kegel ----------
const REGEL_KE = `Kegel: V = ${bruch(1, 3)} · r² · π · h, M = r · π · s, O = r · π · (r + s), s² = r² + h². Mittelpunktswinkel des Mantels: α = ${bruch("r", "s")} · 360°`;
const kegel = {
  1() {
    const r = halbe(2, 9), h = halbe(3, 15), V = (r * r * PI * h) / 3;
    return gerundet({
      auftrag: "Berechne das Volumen des Kegels.", daten: [r, h].join(), bild: schnitt("kegel", { r, h, texte: { r: "r", h: "h" } }), zeilen: [`r = ${cm(r)}, h = ${cm(h)}`, "V = {0} cm³"], werte: [V],
      irrtum: [[3 * V, "Das ist der Zylinder. Der Kegel füllt nur ein Drittel davon."], [(r * PI * h) / 3, "Der Radius wird quadriert."], [(r * r * h) / 3, "Der Faktor π fehlt."], [V * 1.5, "Es ist ein Drittel, nicht die Hälfte."]],
      tipps: ["Vergleiche mit einem Zylinder mit gleicher Grundfläche und Höhe.", REGEL_KE, "r = 10 cm, h = 30 cm: V = 100 · π · 30 : 3 ≈ 3141,6 cm³"],
    });
  },
  2() {
    const r = halbe(2, 9), h = halbe(3, 15), s = Math.hypot(r, h), art = Math.random() < 0.5, M = r * PI * s;
    return { variante: art ? "O" : "M", ...gerundet({
      auftrag: `Berechne den Inhalt der ${art ? "Oberfläche" : "Mantelfläche"} des Kegels.`, daten: [r, h, art].join(), bild: schnitt("kegel", { r, h, texte: { r: "r", h: "h", s: "s" } }), zeilen: [`r = ${cm(r)}, h = ${cm(h)}`, `${art ? "O" : "M"} = {0} cm²`], werte: [art ? M + r * r * PI : M],
      irrtum: [[r * PI * h + (art ? r * r * PI : 0), "In der Formel steht die Mantellinie s, nicht die Höhe h."], [art ? M : M + r * r * PI, art ? "Die Grundfläche fehlt noch." : "Gefragt ist nur der Mantel."], [s, "Das ist erst die Mantellinie."]],
      tipps: ["Berechne zuerst die Mantellinie s.", REGEL_KE, "r = 20 cm, h = 21 cm: s = 29 cm; M = 20 · π · 29 ≈ 1822,1 cm²"],
    }) };
  },
  3() {
    const r = halbe(2, 9), art = ganz(0, 2);
    if (art === 2) { const h = halbe(3, 15), V = ganz(5, 90) * 10, x = Math.sqrt((3 * V) / (PI * h)); return { variante: "r", ...gerundet({ auftrag: "Berechne den Radius der Grundfläche des Kegels.", zeilen: [`V = ${zahl(V)} cm³, h = ${cm(h)}`, "r = {0} cm"], werte: [x], irrtum: [[Math.sqrt(V / (PI * h)), "Das Drittel fehlt: Multipliziere das Volumen zuerst mit 3."], [x * x, "Das ist r². Ziehe noch die Wurzel."], [2 * x, "Das ist der Durchmesser."]], tipps: ["Setze V und h in die Volumenformel ein und stelle nach r² um.", `${REGEL_KE}. r = ${wurzel(bruch("3 · V", "π · h"))}`, "V = 3142 cm³, h = 30 cm: r² ≈ 100, r ≈ 10,0 cm"] }) }; }
    if (art === 0) { const s = halbe(r + 1, 18), a = (r / s) * 360; return { variante: "mantel", ...gerundet({ auftrag: "Der Mantel des Kegels wird abgerollt. Berechne das Maß α des Mittelpunktswinkels.", zeilen: [`r = ${cm(r)}, s = ${cm(s)}`, "α = {0}°"], werte: [a], irrtum: [[(s / r) * 360, "Du hast r und s vertauscht."], [a / 2, "Der Vollwinkel hat 360°."], [2 * asin(r / s), "Das ist der Öffnungswinkel des Kegels, nicht der Winkel des Kreissektors."]], tipps: ["Der Bogen des Sektors ist so lang wie der Umfang der Grundfläche.", REGEL_KE, "r = 10 cm, s = 40 cm: α = 0,25 · 360° = 90°"] }) }; }
    const h = halbe(3, 15), g = 2 * atan(r / h);
    return { variante: "oeffnung", ...gerundet({ auftrag: "Berechne das Maß γ des Öffnungswinkels.", daten: [r, h].join(), bild: schnitt("kegel", { r, h, texte: { r: "r", gamma: "γ" } }), zeilen: [`r = ${cm(r)}, h = ${cm(h)}`, "γ = {0}°"], werte: [g], irrtum: [[g / 2, "Das ist der halbe Öffnungswinkel. Verdopple ihn."], [2 * atan(h / r), "Gegenkathete zum halben Öffnungswinkel ist r, Ankathete ist h."], [2 * asin(Math.min(1, r / h)), "Im rechtwinkligen Dreieck ist h eine Kathete. Nutze den Tangens."]], tipps: ["Die Höhe halbiert den Öffnungswinkel. Welches rechtwinklige Dreieck entsteht?", `tan ${bruch("γ", 2)} = ${bruch("r", "h")}`, "r = 20 cm, h = 20 cm: halber Winkel 45°, γ = 90°"] }) };
  },
};

// ---------- Bäckerei: Kugel ----------
const REGEL_KU = `Kugel: V = ${bruch(4, 3)} · r³ · π, O = 4 · r² · π`;
const kugel = {
  1() {
    const r = halbe(1.5, 9), art = Math.random() < 0.5, V = (4 / 3) * r ** 3 * PI, O = 4 * r * r * PI;
    return { variante: art ? "V" : "O", ...gerundet({
      auftrag: `Berechne ${art ? "das Volumen" : "den Oberflächeninhalt"} der Kugel.`, daten: [r, art].join(), bild: schnitt("kugel", { r, texte: { r: "r" } }), zeilen: [`r = ${cm(r)}`, `${art ? "V" : "O"} = {0} ${art ? "cm³" : "cm²"}`], werte: [art ? V : O],
      irrtum: art ? [[O, "Das ist der Oberflächeninhalt."], [4 * r ** 3 * PI, "Teile noch durch 3."], [(4 / 3) * r * r * PI, "Der Radius steht hoch 3."], [8 * V, "Du hast den Durchmesser statt des Radius eingesetzt."]] : [[V, "Das ist das Volumen."], [r * r * PI, "Das ist nur ein Kreis. Die Oberfläche ist viermal so groß."], [4 * O, "Du hast den Durchmesser statt des Radius eingesetzt."]],
      tipps: ["Welche Formel gehört zum Volumen, welche zur Oberfläche?", REGEL_KU, "r = 10 cm: V ≈ 4188,8 cm³ und O ≈ 1256,6 cm²"],
    }) };
  },
  2() {
    const art = Math.random() < 0.5, x = ganz(5, 90) * 10, r = art ? Math.cbrt((3 * x) / (4 * PI)) : Math.sqrt(x / (4 * PI));
    return { variante: art ? "V" : "O", ...gerundet({
      auftrag: "Berechne den Radius der Kugel.", zeilen: [`${art ? "V" : "O"} = ${zahl(x)} ${art ? "cm³" : "cm²"}`, "r = {0} cm"], werte: [r],
      irrtum: art ? [[r ** 3, "Das ist r³. Ziehe noch die dritte Wurzel."], [Math.sqrt(r ** 3), "Du brauchst die dritte Wurzel, nicht die Quadratwurzel."], [2 * r, "Das ist der Durchmesser."]] : [[r * r, "Das ist r². Ziehe noch die Wurzel."], [2 * r, "Das ist der Durchmesser. Prüfe den Faktor 4."]],
      tipps: ["Stelle die passende Formel nach r um.", `${REGEL_KU}. ${art ? "Umgestellt: r³ = 3V : (4π)" : "Umgestellt: r² = O : (4π)"}`, art ? "V = 4189 cm³: r³ ≈ 1000, r ≈ 10,0 cm" : "O = 1257 cm²: r² ≈ 100, r ≈ 10,0 cm"],
    }) };
  },
  3() {
    if (Math.random() < 0.5) {
      const R = ganz(2, 8), k = ganz(2, 5), n = k ** 3;
      return { variante: "umgiessen", auftrag: "Wie viele kleine Kugeln entstehen?", frage: `Eine Metallkugel mit dem Radius ${cm(R * k)} wird eingeschmolzen. Daraus werden Kugeln mit dem Radius ${cm(R)} gegossen.`, zeilen: ["{0} Kugeln"], loesung: [n], fehler: nur([n], [bei([k], "Vergleiche die Volumen, nicht die Radien."), bei([k * k], "Das ist das Verhältnis der Oberflächen. Beim Volumen steht der Radius hoch 3."), bei([3 * k], "Hoch 3 heißt dreimal mit sich selbst multiplizieren.")]), tipps: ["Mit welchem Faktor ändert sich das Volumen, wenn der Radius kleiner wird?", `${REGEL_KU} Teile das große Volumen durch das kleine. π und ${bruch(4, 3)} kürzen sich.`, "Radius 10 cm zu Radius 1 cm: 10³ = 1000 Kugeln"] };
    }
    const ra = ganz(4, 12), d = aus([0.2, 0.3, 0.5, 0.8, 1]), ri = ra - d, V = (4 / 3) * PI * (ra ** 3 - ri ** 3);
    return { variante: "hohl", ...gerundet({
      auftrag: "Wie viel Material wird für die Hohlkugel gebraucht?", frage: `Der Außenradius beträgt ${cm(ra)}, die Wand ist ${cm(d)} dick.`, zeilen: ["V = {0} cm³"], werte: [V],
      irrtum: [[(4 / 3) * PI * d ** 3, "Subtrahiere die Volumen, nicht die Radien."], [(4 / 3) * PI * ra ** 3, "Das ist die volle Kugel. Der Hohlraum muss noch weg."], [(4 / 3) * PI * ri ** 3, "Das ist der Hohlraum."]],
      tipps: ["Wie groß ist der Innenradius?", `${REGEL_KU}. Material = Kugel außen − Kugel innen`, "10 cm außen, 9 cm innen: V = 4188,8 − 3053,6 = 1135,2 cm³"],
    }) };
  },
};

// ---------- Turm: zusammengesetzte Körper ----------
function koerperbild(art, r, h, k) {
  const B = blatt(art === "stift" ? [[-r, 0], [r, h + k]] : [[-r, -r], [r, k]], { breite: 300, hoehe: 230, rand: 36 }), S = "umriss";
  if (art === "stift") B.linie([-r, 0], [r, 0], S).linie([-r, 0], [-r, h], S).linie([r, 0], [r, h], S).linie([-r, h], [0, h + k], S).linie([r, h], [0, h + k], S).linie([-r, h], [r, h], "verdeckt").seite([r, 0], [r, h], "h₁", [0, h / 2]).seite([0, 0], [r, 0], "r", [0, h]).linie([0, 0], [0, h + k], "hilfslinie").seite([0, h], [0, h + k], "h₂", [r, h]);
  if (art === "eis") {
    for (let i = 0; i < 24; i += 1) { const p = (j) => [r * Math.cos((j * PI) / 24), -r * Math.sin((j * PI) / 24)]; B.linie(p(i), p(i + 1), S); }
    B.linie([-r, 0], [0, k], S).linie([r, 0], [0, k], S).linie([-r, 0], [r, 0], "verdeckt").linie([0, 0], [0, k], "hilfslinie").seite([0, 0], [r, 0], "r", [0, k]).seite([0, 0], [0, k], "h", [r, 0]);
  }
  return B.bild(art === "eis" ? "Axialschnitt: Halbkugel mit aufgesetztem Kegel" : "Axialschnitt: Zylinder mit aufgesetztem Kegel");
}
const zusammengesetzt = {
  1() {
    const r = ganz(2, 6), h = ganz(4, 12), k = ganz(2, 8), Z = r * r * PI * h, K = (r * r * PI * k) / 3;
    return gerundet({
      auftrag: "Der Körper besteht aus einem Zylinder und einem Kegel. Berechne sein Volumen.", daten: [r, h, k].join(), bild: koerperbild("stift", r, h, k), zeilen: [`r = ${cm(r)}, ${tief("h", 1)} = ${cm(h)}, ${tief("h", 2)} = ${cm(k)}`, "V = {0} cm³"], werte: [Z + K],
      irrtum: [[Z, "Das ist nur der Zylinder."], [K, "Das ist nur der Kegel."], [Z + 3 * K, "Beim Kegel fehlt der Faktor ein Drittel."], [Z - K, "Der Kegel sitzt oben auf. Addiere."]],
      tipps: ["Zerlege den Körper. Welche Maße gehören zu welchem Teil?", `V = r² · π · h<sub>1</sub> + ${bruch(1, 3)} · r² · π · h<sub>2</sub>`, "r = 10 cm, Zylinder 20 cm, Kegel 30 cm: V = 6283,2 + 3141,6 = 9424,8 cm³"],
    });
  },
  2() {
    const r = ganz(2, 7), k = ganz(5, 14), H = (2 / 3) * r ** 3 * PI, K = (r * r * PI * k) / 3;
    return gerundet({
      auftrag: "Der Körper besteht aus einer Halbkugel und einem Kegel. Berechne sein Volumen.", daten: [r, k].join(), bild: koerperbild("eis", r, 0, k), zeilen: [`r = ${cm(r)}, h = ${cm(k)}`, "V = {0} cm³"], werte: [H + K],
      irrtum: [[2 * H + K, "Es ist nur eine halbe Kugel."], [H, "Das ist nur die Halbkugel."], [K, "Das ist nur der Kegel."], [H + 3 * K, "Beim Kegel fehlt der Faktor ein Drittel."]],
      tipps: ["Zerlege den Körper. Wie groß ist die halbe Kugel?", `V = ${bruch(2, 3)} · r³ · π + ${bruch(1, 3)} · r² · π · h`, "r = 10 cm, h = 30 cm: V = 2094,4 + 3141,6 = 5236,0 cm³"],
    });
  },
  3() {
    const r = ganz(3, 8), h = ganz(6, 14), art = Math.random() < 0.5;
    if (art) {
      const s = Math.hypot(r, h), O = r * PI * s + 2 * r * r * PI;
      return { variante: "O", ...gerundet({
        auftrag: "Der Körper besteht aus einer Halbkugel und einem Kegel. Berechne seinen Oberflächeninhalt.", daten: [r, h].join(), bild: koerperbild("eis", r, 0, h), zeilen: [`r = ${cm(r)}, h = ${cm(h)}`, "O = {0} cm²"], werte: [O],
        irrtum: [[O + r * r * PI, "Die Kreisfläche im Inneren gehört nicht zur Oberfläche."], [O + 2 * r * r * PI, "Es ist nur eine halbe Kugel, und die Kreisfläche liegt innen."], [r * PI * h + 2 * r * r * PI, "Für den Kegelmantel brauchst du die Mantellinie s, nicht die Höhe."]],
        tipps: ["Welche Flächen kann man von außen berühren?", `O = Kegelmantel + halbe Kugeloberfläche = r · π · s + 2 · r² · π mit s = ${wurzel("r² + h²")}`, "r = 20 cm, h = 21 cm: s = 29 cm; O = 1822,1 + 2513,3 = 4335,4 cm²"],
      }) };
    }
    const Z = r * r * PI * h, K = Z / 3, V = Z - K;
    return { variante: "rest", ...gerundet({
      auftrag: "Aus einem Zylinder wird ein Kegel mit gleicher Grundfläche und Höhe herausgebohrt. Berechne das Volumen des Restkörpers.", zeilen: [`r = ${cm(r)}, h = ${cm(h)}`, "V = {0} cm³"], werte: [V],
      irrtum: [[Z, "Das ist der volle Zylinder."], [K, "Das ist der Kegel. Gefragt ist der Rest."], [Z + K, "Der Kegel wird entfernt, also subtrahiert."]],
      tipps: ["Welcher Anteil des Zylinders bleibt übrig?", `V = r² · π · h − ${bruch(1, 3)} · r² · π · h = ${bruch(2, 3)} · r² · π · h`, "r = 10 cm, h = 30 cm: V = 9424,8 − 3141,6 = 6283,2 cm³"],
    }) };
  },
};

// ---------- Nahkampf: Rotation, Netze und Cavalieri ----------
const DREHUNG = [["ein Rechteck um eine Seite", "Zylinder"], ["ein Rechteck um eine Mittelparallele", "Zylinder"], ["ein rechtwinkliges Dreieck um eine Kathete", "Kegel"], ["ein gleichschenkliges Dreieck um seine Symmetrieachse", "Kegel"], ["ein Halbkreis um seinen Durchmesser", "Kugel"], ["ein Kreis um einen Durchmesser", "Kugel"], ["ein rechtwinkliges Dreieck um die Hypotenuse", "Doppelkegel"], ["eine Raute um eine Diagonale", "Doppelkegel"]];
const VERGLEICH = [
  ["Prisma und Pyramide mit gleicher Grundfläche und Höhe", "Das Prisma hat das dreifache Volumen.", ["Das Prisma hat das doppelte Volumen.", "Beide haben dasselbe Volumen."]],
  ["Zylinder und Kegel mit gleicher Grundfläche und Höhe", "Der Zylinder hat das dreifache Volumen.", ["Der Zylinder hat das doppelte Volumen.", "Beide haben dasselbe Volumen."]],
  ["Halbkugel und Zylinder mit gleichem Radius, Zylinderhöhe gleich Radius", "Die Halbkugel füllt zwei Drittel des Zylinders.", ["Die Halbkugel füllt die Hälfte des Zylinders.", "Die Halbkugel füllt ein Drittel des Zylinders."]],
  ["Halbkugel und Kegel mit gleichem Radius, Kegelhöhe gleich Radius", "Die Halbkugel hat das doppelte Volumen.", ["Die Halbkugel hat das dreifache Volumen.", "Beide haben dasselbe Volumen."]],
  ["gerades und schiefes Prisma mit gleicher Grundfläche und Höhe", "Beide haben dasselbe Volumen.", ["Das schiefe Prisma hat das kleinere Volumen.", "Das schiefe Prisma hat das größere Volumen."]],
  ["zwei Pyramiden mit gleich großer Grundfläche und gleicher Höhe, aber verschiedener Lage der Spitze", "Beide haben dasselbe Volumen.", ["Die Pyramide mit der Spitze über der Mitte ist größer.", "Die schiefe Pyramide ist größer."]],
  ["Kugel und Zylinder, der sie genau umschließt", "Die Kugel füllt zwei Drittel des Zylinders.", ["Die Kugel füllt drei Viertel des Zylinders.", "Die Kugel füllt die Hälfte des Zylinders."]],
];
const REGEL_CAV = "Prinzip von Cavalieri: Körper mit gleicher Höhe, die in jeder Höhe gleich große Schnittflächen haben, haben gleiches Volumen.";
const koerperwissen = {
  1() {
    const [t, k] = aus(DREHUNG), alle = ["Zylinder", "Kegel", "Kugel", "Doppelkegel"];
    return auswahl({ auftrag: "Welcher Körper entsteht bei der Drehung?", frage: `Es rotiert ${t}.`, richtig: k, falsch: alle.filter((x) => x !== k).map((x) => [x, { Zylinder: "Ein Zylinder entsteht aus einem Rechteck.", Kegel: "Ein Kegel hat eine Spitze und eine Grundfläche.", Kugel: "Eine Kugel entsteht aus einem Halbkreis.", Doppelkegel: "Ein Doppelkegel hat zwei Spitzen auf der Achse." }[x]]), tipps: ["Stell dir die Figur an einem Stab vor, der sich schnell dreht.", "Der Axialschnitt enthält die Achse. Er besteht aus der Figur und ihrem Spiegelbild.", "Ein Trapez um die Seite, die auf beiden Grundseiten senkrecht steht: Kegelstumpf"] });
  },
  2() {
    const [t, r, f] = aus(VERGLEICH);
    return auswahl({
      auftrag: "Welche Aussage zum Volumen stimmt?", frage: t, richtig: r, falsch: [...f.map((x) => [x, "Schreibe beide Volumenformeln auf und kürze gemeinsame Faktoren."]), ["Ein Vergleich ist nur mit Zahlen möglich.", "Die Maße stimmen überein. Der Vergleich geht mit den Formeln."]],
      tipps: ["Schreibe beide Volumenformeln auf.", `${REGEL_CAV} Pyramide und Kegel: V = ${bruch(1, 3)} · G · h. Halbkugel: V = ${bruch(2, 3)} · r³ · π`, "Zwei Zylinder mit gleicher Höhe, einer mit doppelter Grundfläche: Er hat das doppelte Volumen"],
    });
  },
  3() {
    const a = ganz(3, 15) * 2, art = ganz(0, 2), [p, t] = [[(PI / 6) * 100, `Aus einem Würfel mit der Kantenlänge ${cm(a)} wird eine möglichst große Kugel gedrechselt.`], [(PI / 4) * 100, `Aus einem Würfel mit der Kantenlänge ${cm(a)} wird ein möglichst großer Zylinder gedrechselt.`], [(PI / 12) * 100, `Aus einem Würfel mit der Kantenlänge ${cm(a)} wird ein möglichst großer Kegel gedrechselt.`]][art];
    return { variante: ["kugel", "zylinder", "kegel"][art], ...gerundet({
      auftrag: "Wie viel Prozent des Würfels sind Abfall?", frage: t, zeilen: ["{0} %"], werte: [100 - p],
      irrtum: [[p, "Das ist der Anteil des neuen Körpers. Gefragt ist der Abfall."], [100 - p * 3, "Vergiss beim Kegel den Faktor ein Drittel nicht."], [Math.abs(100 - 8 * p), "Der Radius ist nur die halbe Kantenlänge."]],
      tipps: ["Wie groß ist der Radius, wie groß die Höhe des neuen Körpers?", "Der Radius ist die halbe Kantenlänge. Berechne beide Volumen und den Unterschied in Prozent des Würfels.", "Würfel 2 dm, Quader 2 dm mal 2 dm mal 1 dm: 4 von 8 dm³, also 50 % Abfall"],
    }) };
  },
};

// ---------- Fernkampf: funktionale Abhängigkeiten ----------
const abhaengig = {
  1() {
    const [t, e] = aus([["der Radius einer Kugel|das Volumen", 3], ["der Radius einer Kugel|der Oberflächeninhalt", 2], ["der Radius eines Zylinders (Höhe bleibt gleich)|das Volumen", 2], ["die Höhe eines Kegels (Radius bleibt gleich)|das Volumen", 1], ["der Radius eines Kegels (Höhe bleibt gleich)|das Volumen", 2], ["jede Kante einer Pyramide|das Volumen", 3], ["jede Kante eines Prismas|der Oberflächeninhalt", 2]]), k = aus([2, 3, 4, 5, 10, 0.5]), [was, wer] = t.split("|"), l = rund(k ** e);
    return {
      auftrag: `Mit welchem Faktor ändert sich ${wer}?`, frage: `Es wird ${was} mit dem Faktor ${zahl(k)} multipliziert.`, zeilen: ["Faktor: {0}"], loesung: [l],
      fehler: nur([l], [bei([k], "Prüfe in der Formel, mit welchem Exponenten die Länge vorkommt."), bei([rund(k ** 2)], e === 3 ? "Alle drei Längen ändern sich, also hoch 3." : "Nur eine Länge ändert sich."), bei([rund(k ** 3)], "So ändert sich ein Volumen, wenn alle Längen wachsen."), bei([rund(k * e)], "Potenziere den Faktor, statt ihn zu multiplizieren.")]),
      tipps: ["Schreibe die Formel auf. Wie oft kommt die geänderte Länge als Faktor vor?", "Kommt die Länge mit dem Exponenten n vor, ändert sich das Ergebnis mit dem Faktor hoch n.", "Kantenlänge eines Würfels mal 6: Das Volumen wird 6³ = 216-mal so groß"],
    };
  },
  2() {
    const r = aus([2, 4, 5, 6, 8, 10]), h = aus([4, 5, 6, 8, 10, 12, 15, 20]), x = ganz(1, r - 1), m = rund(h / r), y = rund(h - m * x);
    if (!Number.isInteger(rund(m * 100)) || r === h) return null;
    const B = blatt([[-r, 0], [r, h]], { breite: 300, hoehe: 220, rand: 36 }).vieleck([[-r, 0], [r, 0], [0, h]]).vieleck([[-x, 0], [x, 0], [x, y], [-x, y]], "toenung").linie([-x, 0], [-x, y], "umriss").linie([x, 0], [x, y], "umriss").linie([-x, y], [x, y], "umriss").linie([0, 0], [0, h], "hilfslinie").bild("Axialschnitt: Zylinder im Kegel");
    return {
      auftrag: `Einem Kegel wird ein Zylinder mit dem Radius x cm einbeschrieben. Stelle die Zylinderhöhe h(x) auf und berechne sie für x = ${x}.`, frage: `Kegel: Radius ${cm(r)}, Höhe ${cm(h)}`, daten: [r, h, x].join(), bild: B, zeilen: [`h(x) = ({0} · x + ${h}) cm`, `h(${x}) = {1} cm`], loesung: [-m, y],
      fehler: nur([-m, y], [bei([m, null], "Je größer x, desto niedriger der Zylinder. Der Faktor ist negativ."), bei([rund(-r / h), null], "Du hast Höhe und Radius vertauscht."), bei([-m, null], "Der Faktor stimmt. Setze x ein.")]),
      tipps: ["Wie hoch ist der Zylinder für x = 0, wie hoch, wenn x gleich dem Kegelradius ist?", `Strahlensatz: ${bruch("Kegelhöhe − h(x)", "Kegelhöhe")} = ${bruch("x", "Kegelradius")}. Löse nach h(x) auf.`, "Radius 20 cm, Höhe 60 cm: h(x) = (−3x + 60) cm, h(7) = 39 cm"],
    };
  },
  3() {
    const a = ganz(3, 9), n = a + 2 * ganz(1, 4), s = (n - a) / 2, art = Math.random() < 0.5;
    if (art) {
      // Rechteckige Grundfläche: eine Seite um x länger, die andere um x kürzer, Höhe bleibt
      const h = aus([3, 6, 9, 12]), V = (h / 3) * (a + s) ** 2;
      return {
        variante: "maximum", auftrag: "Für welchen Wert von x ist das Volumen am größten? Gib auch das größte Volumen an.", frage: `Eine Pyramide hat die Höhe ${cm(h)} und als Grundfläche ein Rechteck, ${cm(n)} lang und ${cm(a)} breit. Die Länge wird um x cm verkürzt, die Breite um x cm verlängert.`, zeilen: ["x = {0}", "V<sub>max</sub> = {1} cm³"], loesung: [s, V],
        fehler: nur([s, V], [bei([2 * s, null], "Beide Seiten ändern sich um x. Bei welchem x sind sie gleich lang?"), bei([s, 3 * V], "x stimmt. Beim Volumen fehlt der Faktor ein Drittel."), bei([s, null], "x stimmt. Setze es in die Volumenformel ein.")]),
        tipps: ["Stelle das Volumen als Term mit x auf. Welche Art von Term entsteht?", `V(x) = ${bruch(1, 3)} · (${n} − x)(${a} + x) · ${h}. Der Scheitel der Parabel liefert das Maximum.`, "Länge 40 cm, Breite 20 cm, Höhe 30 cm: x = 10, V<sub>max</sub> = 900 · 30 : 3 = 9000 cm³"],
      };
    }
    const r = ganz(2, 7), h = ganz(r + 2, 14), x = ganz(1, Math.min(5, h - 1)), V = (r + x) ** 2 * (h - x);
    return {
      variante: "einsetzen", auftrag: `Berechne das Volumen für x = ${x} als Vielfaches von π.`, frage: `Ein Zylinder hat den Radius ${cm(r)} und die Höhe ${cm(h)}. Der Radius wird um x cm verlängert, die Höhe um x cm verkürzt.`, zeilen: [`V(${x}) = {0} · π cm³`], loesung: [V],
      fehler: nur([V], [bei([(r * r + x * x) * (h - x)], "Quadriere die ganze Klammer (r + x), nicht jeden Teil einzeln."), bei([(r + x) ** 2 * h], "Auch die Höhe ändert sich."), bei([(r + x) ** 2 * (h + x)], "Die Höhe wird kürzer, nicht länger."), bei([r * r * h], "Das ist der ursprüngliche Zylinder."), bei([(r + x) * (h - x)], "Der Radius wird quadriert.")]),
      tipps: ["Wie groß sind Radius und Höhe nach der Änderung?", `V(x) = (${r} + x)² · π · (${h} − x)`, "Radius 10 cm, Höhe 20 cm, x = 10: V = 20² · π · 10 = 4000π cm³"],
    };
  },
};

const TYPEN = themaTypen({ holzfaeller: ["Prisma", prisma], steinbruch: ["Pyramide", pyramide], feld: ["Zylinder", zylinder], muehle: ["Kegel", kegel], baeckerei: ["Kugel", kugel], turm: ["Zusammengesetzte Körper", zusammengesetzt], wache: ["Rotation und Volumenvergleich", koerperwissen], werfer: ["Funktionale Abhängigkeiten", abhaengig] });
export const typenFuer = () => TYPEN;
