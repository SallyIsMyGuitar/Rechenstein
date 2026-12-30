// Aufgabenvorlagen zum Lernbereich „Raumgeometrie“ (Klasse 9, nur WPFG I):
// Netze, Satz des Cavalieri, Oberfläche und Volumen der Körper, funktionale Abhängigkeiten.
import { ganz, aus, zahl, bruch, wurzel as w } from "./satz.js";
import { RUNDE, auswahl, bei, gerundet, halb, nahe, rund, themaTypen } from "./vorlagen.js";
import { blatt, bogen, plus, zwischen } from "./skizze.js";

const PI = Math.PI, frei = (l, fehler) => fehler.filter((f) => f && !f[0]([l]));
const G = "G", M = "M", V = "V", O = "O", q = (x) => `${x}<sup>2</sup>`, drittel = bruch(1, 3);
const TRIPEL = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [4, 3, 5], [8, 6, 10], [12, 5, 13], [15, 8, 17], [12, 9, 15], [7, 24, 25], [15, 20, 25], [20, 21, 29], [21, 20, 29], [16, 12, 20], [10, 24, 26]];

// ---------- Zeichnungen ----------
const F = 0.32; // Kreise im Schrägbild als Ellipsen
function zylinderbild(r, h, texte, flaech = "toenung") {
  const m = [0, 0], o = [0, h];
  return blatt([[-r, -r * F], [r, h + r * F]], { hoehe: 220, rand: 30 }).vieleck([...bogen(m, r, 180, 360, F), ...bogen(o, r, 0, 180, F)], flaech).zug(bogen(m, r, 0, 180, F), "verdeckt").zug(bogen(m, r, 180, 360, F)).zug(bogen(o, r, 0, 360, F)).linie([-r, 0], [-r, h]).linie([r, 0], [r, h]).linie(o, [r, h], "rot").punkt(o).text([r / 2, h], texte[0], "mass", [0, -11]).seite([r, 0], [r, h], texte[1], o, "mass", 8).bild(`Zylinder, Radius ${texte[0]}, Höhe ${texte[1]}`);
}
function kegelbild(r, h, texte) {
  const m = [0, 0], S = [0, h], B = blatt([[-r, -r * F], [r, h]], { hoehe: 226, rand: 30 }).vieleck([...bogen(m, r, 180, 360, F), S], "toenung").zug(bogen(m, r, 0, 180, F), "verdeckt").zug(bogen(m, r, 180, 360, F)).linie([-r, 0], S).linie([r, 0], S).punkt(S, "S", [0, 1]).punkt(m);
  if (texte[0]) B.linie(m, [r, 0], "rot").text([r / 2, 0], texte[0], "mass", [0, 13]);
  if (texte[1]) B.linie(m, S, "blau").text([0, h * 0.4], texte[1], "mass", [-20, 0]);
  if (texte[2]) B.seite([r, 0], S, texte[2], [-r, 0]);
  return B.bild(`Kegel${texte.map((t, i) => t && `, ${["Radius", "Höhe", "Mantellinie"][i]} ${t}`).filter(Boolean).join("")}`);
}
const kugelbild = (text, d) => blatt(bogen([0, 0], 2), { hoehe: 196, rand: 12 }).vieleck(bogen([0, 0], 2), "toenung").kreis([0, 0], 2, "umriss").zug(bogen([0, 0], 2, 0, 180, F), "verdeckt").zug(bogen([0, 0], 2, 180, 360, F)).linie(d ? [-2, 0] : [0, 0], [2, 0], "rot").punkt([0, 0]).text([d ? 0 : 1, 0], text, "mass", [0, -12]).bild(`Kugel, ${d ? "Durchmesser" : "Radius"} ${text}`);
// Schrägbild: Tiefe unter 45° halb so lang
const S = (x, y, z) => plus([x, z], [y * 0.36, y * 0.36]);
function quader(a, b, c, texte) {
  const u = [S(0, 0, 0), S(a, 0, 0), S(a, b, 0), S(0, b, 0)], o = [S(0, 0, c), S(a, 0, c), S(a, b, c), S(0, b, c)];
  return blatt([...u, ...o], { hoehe: 220, rand: 32 }).vieleck([u[0], u[1], u[2], o[2], o[3], o[0]], "toenung").linie(u[0], u[1]).linie(u[1], u[2]).linie(u[2], u[3], "verdeckt").linie(u[3], u[0], "verdeckt").linie(u[3], o[3], "verdeckt").linie(u[0], o[0]).linie(u[1], o[1]).linie(u[2], o[2]).vieleck(o).seite(u[0], u[1], texte[0], o[0]).seite(u[1], u[2], texte[1], u[0]).seite(u[0], o[0], texte[2], u[1], "mass", 8).bild(`Quader mit den Kanten ${texte.join(", ")}`);
}
function pyramide(a, h, texte) {
  const u = [S(0, 0, 0), S(a, 0, 0), S(a, a, 0), S(0, a, 0)], m = S(a / 2, a / 2, 0), sp = S(a / 2, a / 2, h), k = S(a, a / 2, 0);
  const B = blatt([...u, sp], { hoehe: 230, rand: 32 }).vieleck([u[0], u[1], u[2], sp], "toenung").linie(u[0], u[1]).linie(u[1], u[2]).linie(u[2], u[3], "verdeckt").linie(u[3], u[0], "verdeckt").linie(u[3], sp, "verdeckt").linie(u[0], sp).linie(u[1], sp).linie(u[2], sp).punkt(sp, "S", [0, 1]).punkt(m, "M", [-1, 0]).seite(u[0], u[1], texte[0], sp);
  if (texte[1]) B.linie(m, sp, "blau").text(zwischen(m, sp, 0.45), texte[1], "mass", [-20, 0]);
  if (texte[2]) B.linie(k, sp, "rot").text(zwischen(k, sp, 0.4), texte[2], "mass", [24, 0]);
  return B.bild(`Quadratische Pyramide, Grundkante ${texte[0]}${texte[1] ? `, Höhe ${texte[1]}` : ""}${texte[2] ? `, Höhe der Seitenfläche ${texte[2]}` : ""}`);
}
const einh = () => aus(["cm", "cm", "dm", "m"]);

// ---------- Holzfäller: Prisma ----------
const PR = `${V} = ${G} · h`, PO = `${O} = 2 · ${G} + ${M}, ${M} = u<sub>G</sub> · h`;
const prisma = {
  1() {
    const g = ganz(6, 60), h = ganz(3, 20), e = einh(), um = Math.random() < 0.4;
    if (um) return {
      variante: "V→h", auftrag: "Berechne die Höhe des Prismas.", zeilen: [`${G} = ${g} ${e}², ${V} = ${zahl(g * h)} ${e}³`, `h = {0} ${e}`], loesung: [h],
      fehler: [bei([g * g * h], "Teile das Volumen durch die Grundfläche."), bei([3 * h], "Der Faktor 3 gehört zur Pyramide.")],
      tipps: ["Stelle die Volumenformel um.", `${PR}, also h = ${V} : ${G}`, "G = 100 cm², V = 2500 cm³: h = 25 cm"],
    };
    return {
      variante: "V", auftrag: "Berechne das Volumen des Prismas.", zeilen: [`${G} = ${g} ${e}², h = ${h} ${e}`, `${V} = {0} ${e}³`], loesung: [g * h],
      fehler: [bei([g + h], "Grundfläche und Höhe werden multipliziert."), bei([rund((g * h) / 3)], "Der Faktor ⅓ gehört zur Pyramide.")],
      tipps: ["Was gibt G an, was gibt h an?", PR, "G = 100 cm², h = 25 cm: V = 2500 cm³"],
    };
  },
  2() {
    const [a, b, c] = aus(TRIPEL), h = ganz(3, 20), obf = Math.random() < 0.55, l = obf ? a * b + (a + b + c) * h : (a * b * h) / 2;
    return {
      variante: obf ? "O" : "V", auftrag: `Berechne ${obf ? "den Oberflächeninhalt" : "das Volumen"} des Prismas.`, frage: `Die Grundfläche ist ein rechtwinkliges Dreieck mit den Katheten ${a} cm und ${b} cm.`, zeilen: [`Höhe des Prismas: ${h} cm`, `${obf ? `${O} = {0} cm²` : `${V} = {0} cm³`}`], loesung: [l],
      fehler: frei(l, obf ? [bei([(a * b) / 2 + (a + b + c) * h], "Es gibt zwei Grundflächen."), bei([(a + b + c) * h], "Das ist der Mantel. Addiere noch die beiden Grundflächen."), bei([a * b + (a + b) * h], "Der Mantel hat drei Rechtecke. Berechne auch die Hypotenuse."), bei([2 * a * b + (a + b + c) * h], "Die Grundfläche ist ein Dreieck: G = ½ · Kathete · Kathete")] : [bei([a * b * h], "Die Grundfläche ist ein Dreieck: G = ½ · Kathete · Kathete"), bei([rund((a * b * h) / 6)], "Der Faktor ⅓ gehört zur Pyramide.")]),
      tipps: [obf ? "Welche Flächen begrenzen das Prisma? Berechne zuerst die fehlende Dreiecksseite." : "Berechne zuerst die Grundfläche.", obf ? PO : `${PR} mit ${G} = ${bruch(1, 2)} · Kathete · Kathete`, obf ? "Katheten 30 cm und 40 cm, h = 10 cm: Hypotenuse 50 cm, O = 1200 cm² + 1200 cm² = 2400 cm²" : "Katheten 30 cm und 40 cm, h = 10 cm: V = 600 cm² · 10 cm = 6000 cm³"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const oben = ganz(3, 9), unten = ganz(1, oben - 1), t = ganz(1, 4), lang = 5 * ganz(4, 30), l = ((oben + unten) / 2) * t * lang;
      return {
        variante: "graben", auftrag: "Wie viele Kubikmeter Erde werden ausgehoben?", frage: `Ein Graben ist ${lang} m lang und ${t} m tief. Sein Querschnitt ist ein Trapez, oben ${oben} m und unten ${unten} m breit.`, zeilen: [`${V} = {0} m³`], loesung: [l],
        fehler: frei(l, [bei([2 * l], "Beim Trapez wird die Summe der parallelen Seiten halbiert."), bei([oben * t * lang], "Der Graben wird nach unten schmaler."), bei([rund(l / lang)], "Das ist der Querschnitt. Multipliziere noch mit der Länge.")]),
        tipps: ["Der Graben ist ein liegendes Prisma. Was ist seine Grundfläche?", `${PR} mit ${G} = ${bruch("a + c", 2)} · h<sub>Trapez</sub>`, "oben 12 m, unten 8 m, 5 m tief, 100 m lang: V = 50 m² · 100 m = 5000 m³"],
      };
    }
    const a = ganz(2, 14), h = ganz(3, 20), g = (a * a * Math.sqrt(3)) / 4, sechs = Math.random() < 0.5, G1 = sechs ? 6 * g : g, um = (sechs ? 6 : 3) * a, obf = Math.random() < 0.5, l = obf ? 2 * G1 + um * h : G1 * h;
    return {
      variante: `${sechs}${obf}`, auftrag: `Berechne ${obf ? "den Oberflächeninhalt" : "das Volumen"} des Prismas. ${RUNDE}`, frage: `Die Grundfläche ist ein ${sechs ? "regelmäßiges Sechseck" : "gleichseitiges Dreieck"} mit der Seitenlänge ${a} cm.`, zeilen: [`Höhe des Prismas: ${h} cm`, obf ? `${O} ≈ {0} cm²` : `${V} ≈ {0} cm³`], ...gerundet([l]),
      fehler: frei(l, [obf && nahe([G1 + um * h], "Es gibt zwei Grundflächen."), obf && nahe([um * h], "Addiere noch die beiden Grundflächen."), !obf && nahe([G1], "Das ist die Grundfläche. Multipliziere noch mit der Höhe."), sechs && nahe([obf ? 2 * g + um * h : g * h], "Das Sechseck besteht aus sechs gleichseitigen Dreiecken.")]),
      tipps: [sechs ? "Zerlege das Sechseck in gleichseitige Dreiecke." : "Berechne zuerst die Grundfläche.", `Gleichseitiges Dreieck: A = ${bruch(q("a"), 4)} · ${w(3)}. ${obf ? PO : PR}`, "a = 20 cm: Dreieck ≈ 173,2 cm², Sechseck ≈ 1039,2 cm²"],
    };
  },
};

// ---------- Steinbruch: Netze und Satz des Cavalieri ----------
const netze = {
  1() {
    const N = [["Zylinder", "ein Rechteck und zwei gleich große Kreise"], ["Kegel", "ein Kreissektor und ein Kreis"], ["quadratische Pyramide", "ein Quadrat und vier gleichschenklige Dreiecke"], ["dreiseitiges Prisma", "zwei Dreiecke und drei Rechtecke"], ["Tetraeder", "vier gleichseitige Dreiecke"], ["Würfel", "sechs Quadrate"], ["dreiseitige Pyramide", "vier Dreiecke"], ["sechsseitiges Prisma", "zwei Sechsecke und sechs Rechtecke"], ["fünfseitige Pyramide", "ein Fünfeck und fünf Dreiecke"]], i = ganz(0, 8), hin = Math.random() < 0.5, zwei = (j) => [i, j].sort().join() === "4,6";
    return auswahl({
      variante: hin ? "netz" : "koerper", auftrag: hin ? "Aus welchen Flächen besteht das Netz?" : "Zu welchem Körper gehört das Netz?", zeilen: [hin ? N[i][0] : N[i][1]], richtig: N[i][hin ? 1 : 0], falsch: N.filter((_, j) => j !== i && !zwei(j)).map((n) => [n[hin ? 1 : 0], hin ? `Das ist das Netz für: ${n[0]}.` : `${n[0]}: ${n[1]}.`]),
      tipps: ["Stell dir vor, du schneidest den Körper auf und klappst alle Flächen in eine Ebene.", "Prismen und Zylinder haben zwei gleiche Grundflächen. Pyramiden und Kegel haben eine Grundfläche und eine Spitze.", "Quader: sechs Rechtecke"],
    });
  },
  2() {
    if (Math.random() < 0.5) {
      const r = ganz(2, 20), h = ganz(3, 25), l = 2 * r * PI;
      return {
        variante: "zylindernetz", auftrag: `Der Mantel eines Zylinders wird abgewickelt. Wie lang sind die Seiten des Rechtecks? ${RUNDE}`, zeilen: [`r = ${r} cm, h = ${h} cm`, "Seite am Kreis: {0} cm", "andere Seite: {1} cm"], ...gerundet([l, h]),
        fehler: [nahe([h, l], "Du hast die Felder vertauscht."), nahe([l / 2, null], "Der Umfang ist 2 · r · π."), nahe([2 * r, null], "Die Seite liegt am ganzen Kreis an, nicht am Durchmesser."), halb(1, [l, h], "Die Höhe stimmt. Die andere Seite ist so lang wie der Umfang der Grundfläche.")].map(([f, t]) => [(x) => f(x) && !(Math.abs(x[0] - l) < 0.15 && x[1] === h), t]),
        tipps: ["Welche Linie des Kreises liegt am Rechteck an?", "Die eine Seite ist so lang wie der Umfang 2 · r · π, die andere so lang wie die Höhe.", "r = 100 cm, h = 50 cm: 628,3 cm und 50 cm"],
      };
    }
    const s = ganz(4, 24), r = ganz(1, s - 1), al = (r / s) * 360;
    return {
      variante: "kegelnetz", auftrag: `Der Mantel eines Kegels wird abgewickelt. Wie groß ist der Mittelpunktswinkel α? ${RUNDE}`, zeilen: [`r = ${r} cm, s = ${s} cm`, "α ≈ {0}°"], ...gerundet([al]),
      fehler: frei(al, [nahe([(r / s) * 180], "Der ganze Kreis hat 360°."), nahe([(s / r) * 360], "Teile r durch s, nicht umgekehrt."), bei([rund(r / s)], "Das ist der Anteil am Kreis. Multipliziere noch mit 360°.")]),
      tipps: ["Der Bogen des Sektors ist so lang wie der Umfang der Grundfläche.", `${bruch("α", "360°")} = ${bruch("r", "s")}`, "r = 30 cm, s = 120 cm: α = 0,25 · 360° = 90°"],
    };
  },
  3() {
    if (Math.random() < 0.45) return auswahl({
      variante: "aussage", auftrag: "Welche Aussage zum Satz des Cavalieri ist richtig?", richtig: aus(["Zwei Körper mit gleich großen Grundflächen und gleicher Höhe haben dasselbe Volumen, wenn auch alle Schnittflächen in gleicher Höhe gleich groß sind.", "Verschiebt man die Münzen eines Stapels seitlich, bleibt das Volumen gleich.", "Ein schiefes und ein gerades Prisma mit gleicher Grundfläche und gleicher Höhe haben dasselbe Volumen."]),
      falsch: [["Zwei Körper mit gleicher Höhe haben immer dasselbe Volumen.", "Auch die Schnittflächen müssen in jeder Höhe gleich groß sein."], ["Körper mit gleichem Volumen haben immer dieselbe Oberfläche.", "Beim schiefen Körper ändert sich die Oberfläche, das Volumen nicht."], ["Ein schiefer Zylinder hat ein kleineres Volumen als ein gerader mit gleicher Grundfläche und Höhe.", "Alle Schnittflächen sind gleich groß, also ist auch das Volumen gleich."], ["Es genügt, wenn die Grundflächen gleich groß sind.", "Höhe und alle Schnittflächen müssen auch übereinstimmen."]], hoechstens: 2,
      tipps: ["Denk an einen Stapel Papier, der zur Seite geschoben wird.", "Satz des Cavalieri: gleiche Höhe und in jeder Höhe gleich große Schnittflächen bedeuten gleiches Volumen.", "Schiefer Papierstapel: gleich viele Blätter, gleiches Volumen"],
    });
    const a = ganz(3, 15), b = ganz(3, 15), h = ganz(4, 20), k = h + ganz(1, 5), l = a * b * h;
    return {
      variante: "schief", auftrag: "Berechne das Volumen des schiefen Prismas.", frage: `Die Grundfläche ist ein Rechteck mit den Seiten ${a} cm und ${b} cm. Die Seitenkante ist ${k} cm lang. Die Höhe über der Grundfläche beträgt ${h} cm.`, zeilen: [`${V} = {0} cm³`], loesung: [l],
      fehler: [bei([a * b * k], "Es zählt die Höhe senkrecht zur Grundfläche, nicht die Länge der schrägen Kante."), bei([rund(l / 3)], "Der Faktor ⅓ gehört zur Pyramide.")],
      tipps: ["Vergleiche mit einem geraden Prisma mit derselben Grundfläche und Höhe.", `Nach dem Satz des Cavalieri gilt auch hier ${PR}. h ist der Abstand der beiden Grundflächen.`, "Grundfläche 20 cm mal 30 cm, h = 10 cm: V = 6000 cm³"],
    };
  },
};

// ---------- Feld: Pyramide ----------
const PV = `${V} = ${drittel} · ${G} · h`;
const pyramiden = {
  1() {
    const g = 3 * ganz(2, 30), h = ganz(3, 20), e = einh();
    return {
      auftrag: "Berechne das Volumen der Pyramide.", zeilen: [`${G} = ${g} ${e}², h = ${h} ${e}`, `${V} = {0} ${e}³`], loesung: [(g * h) / 3],
      fehler: [bei([g * h], "Das ist das Volumen eines Prismas. Bei der Pyramide kommt der Faktor ⅓ dazu."), bei([(g * h) / 2], "Der Faktor ist ⅓, nicht ½.")],
      tipps: ["Vergleiche mit einem Prisma mit gleicher Grundfläche und Höhe.", PV, "G = 300 cm², h = 50 cm: V = 5000 cm³"],
    };
  },
  2() {
    const [x, h, ha] = aus(TRIPEL), a = 2 * x, art = ganz(0, 2), l = [(a * a * h) / 3, 2 * a * ha, a * a + 2 * a * ha][art];
    if (Math.abs(l - Math.round(l)) > 1e-9) return null;
    const t = art ? [`${a} cm`, null, `${ha} cm`] : [`${a} cm`, `${h} cm`, null];
    return {
      variante: "VMO"[art], auftrag: ["Berechne das Volumen der quadratischen Pyramide.", "Berechne den Inhalt der Mantelfläche der quadratischen Pyramide.", "Berechne den Oberflächeninhalt der quadratischen Pyramide."][art], daten: [a, h].join(), bild: pyramide(a, Math.min(h, 2 * a), t), zeilen: [[`${V} = {0} cm³`, `${M} = {0} cm²`, `${O} = {0} cm²`][art]], loesung: [l],
      fehler: frei(l, art ? [bei([4 * a * ha + (art > 1 ? a * a : 0)], "Die Seitenflächen sind Dreiecke: A = ½ · a · Höhe"), art > 1 && bei([2 * a * ha], "Das ist der Mantel. Addiere noch die Grundfläche."), art === 1 && bei([a * a + 2 * a * ha], "Das ist die ganze Oberfläche. Zum Mantel gehört die Grundfläche nicht."), bei([(a * ha) / 2 + (art > 1 ? a * a : 0)], "Es gibt vier Seitenflächen.")] : [bei([a * a * h], "Bei der Pyramide kommt der Faktor ⅓ dazu."), bei([rund((a * h) / 3)], "Die Grundfläche ist das Quadrat a².")]),
      tipps: [art ? "Wie viele Dreiecke hat der Mantel?" : "Berechne zuerst die Grundfläche.", art ? `${M} = 4 · ${bruch(1, 2)} · a · h<sub>a</sub>${art > 1 ? `, ${O} = ${G} + ${M}` : ""}` : PV, art ? "a = 100 cm, Höhe der Seitenfläche 70 cm: M = 14\u202f000 cm², O = 24\u202f000 cm²" : "a = 30 cm, h = 50 cm: V = 15\u202f000 cm³"],
    };
  },
  3() {
    const [x, h, ha] = aus(TRIPEL), a = 2 * x, art = ganz(0, 2);
    if (art === 2) {
      const l = 3 * ganz(2, 15), g = ganz(4, 14);
      return {
        variante: "h", auftrag: "Berechne die Höhe der quadratischen Pyramide.", zeilen: [`a = ${g} cm, ${V} = ${zahl((g * g * l) / 3)} cm³`, "h = {0} cm"], loesung: [l],
        fehler: [bei([l / 3], "Multipliziere das Volumen zuerst mit 3."), bei([rund((g * l) / 1)], "Teile durch a², nicht durch a.")],
        tipps: ["Stelle die Volumenformel nach h um.", `${PV}, also h = ${bruch(`3 · ${V}`, G)}`, "a = 100 cm, V = 200\u202f000 cm³: h = 60 cm"],
      };
    }
    const l = art ? (a * a * h) / 3 : a * a + 2 * a * ha;
    return {
      variante: art ? "ha→V" : "h→O", auftrag: `Berechne ${art ? "das Volumen" : "den Oberflächeninhalt"} der quadratischen Pyramide.`, daten: [a, h].join(), bild: pyramide(a, Math.min(h, 2 * a), art ? [`${a} cm`, "h", `${ha} cm`] : [`${a} cm`, `${h} cm`, "hₐ"]), zeilen: [art ? `${V} ≈ {0} cm³` : `${O} = {0} cm²`], ...gerundet([l]),
      fehler: frei(l, art ? [nahe([(a * a * ha) / 3], "Du brauchst die Höhe der Pyramide, nicht die Höhe der Seitenfläche."), nahe([a * a * h], "Bei der Pyramide kommt der Faktor ⅓ dazu.")] : [nahe([a * a + 2 * a * h], "Du brauchst die Höhe der Seitenfläche, nicht die Höhe der Pyramide."), nahe([2 * a * ha], "Addiere noch die Grundfläche."), nahe([a * a + 2 * a * Math.hypot(a, h)], "Die Kathete ist die halbe Grundkante.")]),
      tipps: ["Suche ein rechtwinkliges Dreieck aus Höhe, halber Grundkante und Höhe der Seitenfläche.", `${q("h<sub>a</sub>")} = ${q("h")} + (${bruch("a", 2)})<sup>2</sup>. ${art ? PV : `${O} = ${q("a")} + 2 · a · h<sub>a</sub>`}`, "a = 180 cm, h = 120 cm: 120² + 90² = 22\u202f500, Höhe der Seitenfläche 150 cm"],
    };
  },
};

// ---------- Mühle: Zylinder ----------
const ZV = `${V} = r<sup>2</sup> · π · h`, ZM = `${M} = 2 · r · π · h`, ZO = `${O} = 2 · r<sup>2</sup> · π + 2 · r · π · h`;
const zylinder = {
  1() {
    const r = ganz(2, 9), h = ganz(3, 15), mantel = Math.random() < 0.5, l = mantel ? 2 * r * h : r * r * h;
    return {
      variante: mantel ? "M" : "V", auftrag: `Berechne ${mantel ? "den Inhalt der Mantelfläche" : "das Volumen"} als Vielfaches von π.`, daten: [r, h].join(), bild: zylinderbild(r, Math.min(h, 3 * r), [`${r} cm`, `${h} cm`]), zeilen: [mantel ? `${M} = {0} · π cm²` : `${V} = {0} · π cm³`], loesung: [l],
      fehler: frei(l, [bei([mantel ? r * r * h : 2 * r * h], mantel ? "Das gehört zum Volumen. Der Mantel ist ein Rechteck: Umfang mal Höhe" : "Das gehört zum Mantel. Für das Volumen brauchst du die Grundfläche r² · π."), mantel && bei([r * h], "Der Umfang ist 2 · r · π.")]),
      tipps: [mantel ? "Welche Form hat der abgewickelte Mantel?" : "Volumen ist Grundfläche mal Höhe. Welche Form hat die Grundfläche?", mantel ? ZM : ZV, mantel ? "r = 10 cm, h = 20 cm: M = 400π cm²" : "r = 10 cm, h = 20 cm: V = 2000π cm³"],
    };
  },
  2() {
    const r = ganz(10, 90) / 10, h = ganz(20, 200) / 10, obf = Math.random() < 0.55, l = (obf ? 2 * r * r + 2 * r * h : r * r * h) * PI;
    return {
      variante: obf ? "O" : "V", auftrag: `Berechne ${obf ? "den Oberflächeninhalt" : "das Volumen"} des Zylinders. ${RUNDE}`, zeilen: [`r = ${zahl(r)} cm, h = ${zahl(h)} cm`, obf ? `${O} ≈ {0} cm²` : `${V} ≈ {0} cm³`], ...gerundet([l]),
      fehler: frei(l, obf ? [nahe([2 * r * h * PI], "Das ist der Mantel. Addiere noch die beiden Kreise."), nahe([(r * r + 2 * r * h) * PI], "Ein Zylinder hat zwei Grundflächen."), nahe([r * r * h * PI], "Das ist das Volumen.")] : [nahe([2 * r * h * PI], "Das ist die Mantelfläche."), nahe([l / 3], "Der Faktor ⅓ gehört zum Kegel."), nahe([l / PI], "Multipliziere noch mit π.")]),
      tipps: [obf ? "Welche drei Flächen begrenzen den Zylinder?" : "Berechne zuerst die Grundfläche.", obf ? ZO : ZV, obf ? "r = 10 cm, h = 20 cm: O = 200π cm² + 400π cm² ≈ 1885,0 cm²" : "r = 10 cm, h = 20 cm: V = 2000π cm³ ≈ 6283,2 cm³"],
    };
  },
  3() {
    if (Math.random() < 0.4) {
      const d = 2 * ganz(3, 12), ltr = aus([0.5, 1, 2, 3, 5, 10]), l = (ltr * 1000) / ((d / 2) ** 2 * PI);
      if (l < 1 || l > 80) return null;
      return {
        variante: "fuellhoehe", auftrag: `Wie hoch steht das Wasser? ${RUNDE}`, frage: `In ein zylinderförmiges Gefäß mit dem Durchmesser ${d} cm werden ${zahl(ltr)} Liter Wasser gegossen.`, zeilen: ["h ≈ {0} cm"], ...gerundet([l]),
        fehler: frei(l, [nahe([l / 4], "Gegeben ist der Durchmesser. Halbiere ihn zuerst."), nahe([l / 1000], "1 Liter = 1000 cm³"), nahe([l / 10], "1 Liter = 1000 cm³")]),
        tipps: ["Rechne Liter in Kubikzentimeter um.", `1 l = 1000 cm³. Aus ${ZV} folgt h = ${bruch(V, "r<sup>2</sup> · π")}.`, "d = 40 cm, 20 l: h = 20\u202f000 : (400 · π) cm ≈ 15,9 cm"],
      };
    }
    const r = ganz(2, 12), h = ganz(2, 20), art = Math.random() < 0.5, v = art ? r * r * h : 2 * r * h, was = Math.random() < 0.5, l = was ? r : h;
    if (r === h) return null;
    return {
      variante: `${art ? "V" : "M"}${was ? "r" : "h"}`, auftrag: `Berechne ${was ? "den Radius" : "die Höhe"} des Zylinders.`, zeilen: [`${was ? `h = ${h}` : `r = ${r}`} cm, ${art ? V : M} = ${zahl(v)} · π cm${art ? "³" : "²"}`, `${was ? "r" : "h"} = {0} cm`], loesung: [l],
      fehler: frei(l, [bei([art && was ? r * r : 2 * l], art && was ? "Das ist r². Ziehe noch die Wurzel." : "Prüfe den Faktor 2 in der Formel."), art && !was && bei([rund(v / r)], "Teile durch r², nicht nur durch r.")]),
      tipps: ["Setze ein und kürze π.", `${art ? ZV : ZM}. Löse nach ${was ? "r" : "h"} auf.`, art ? "V = 20\u202f000π cm³, r = 100 cm: h = 2 cm" : "M = 2000π cm², r = 50 cm: h = 20 cm"],
    };
  },
};

// ---------- Bäckerei: Kegel ----------
const KV = `${V} = ${drittel} · r<sup>2</sup> · π · h`, KM = `${M} = r · π · s`, KO = `${O} = r<sup>2</sup> · π + r · π · s`, KS = `${q("s")} = ${q("r")} + ${q("h")}`;
const kegel = {
  1() {
    const [r, h, s] = aus(TRIPEL), art = ganz(0, 2), l = [(r * r * h) / 3, r * s, s][art], z = Math.min(h, 2.4 * r);
    if (Math.abs(l - Math.round(l)) > 1e-9) return null;
    return {
      variante: "VMs"[art], auftrag: ["Berechne das Volumen als Vielfaches von π.", "Berechne den Inhalt der Mantelfläche als Vielfaches von π.", "Berechne die Länge der Mantellinie s."][art], daten: [r, h].join(), bild: kegelbild(r, z, art === 1 ? [`${r} cm`, null, `${s} cm`] : [`${r} cm`, `${h} cm`, art ? "s" : null]), zeilen: [[`${V} = {0} · π cm³`, `${M} = {0} · π cm²`, "s = {0} cm"][art]], loesung: [l],
      fehler: frei(l, [[bei([r * r * h], "Beim Kegel kommt der Faktor ⅓ dazu."), bei([rund((r * h) / 3)], "Der Radius wird quadriert.")], [bei([2 * r * s], "Das wäre ein Zylinder. Beim Kegel gilt M = r · π · s."), bei([r * r + r * s], "Das ist die ganze Oberfläche.")], [bei([r + h], "Rechne mit dem Satz des Pythagoras."), bei([s * s], "Ziehe noch die Wurzel.")]][art]),
      tipps: [["Vergleiche mit einem Zylinder mit gleicher Grundfläche und Höhe.", "Der abgewickelte Mantel ist ein Kreissektor mit dem Radius s.", "Radius, Höhe und Mantellinie bilden ein rechtwinkliges Dreieck."][art], [KV, KM, KS][art], ["r = 30 cm, h = 40 cm: V = 12\u202f000π cm³", "r = 30 cm, s = 50 cm: M = 1500π cm²", "r = 30 cm, h = 40 cm: s = 50 cm"][art]],
    };
  },
  2() {
    const r = ganz(10, 90) / 10, h = ganz(20, 150) / 10, s = Math.hypot(r, h), obf = Math.random() < 0.55, l = obf ? r * PI * (r + s) : (r * r * PI * h) / 3;
    return {
      variante: obf ? "O" : "V", auftrag: `Berechne ${obf ? "den Oberflächeninhalt" : "das Volumen"} des Kegels. ${RUNDE}`, zeilen: [`r = ${zahl(r)} cm, h = ${zahl(h)} cm`, obf ? `${O} ≈ {0} cm²` : `${V} ≈ {0} cm³`], ...gerundet([l]),
      fehler: frei(l, obf ? [nahe([r * PI * s], "Das ist der Mantel. Addiere noch die Grundfläche."), nahe([r * PI * (r + h)], "Für den Mantel brauchst du die Mantellinie s, nicht die Höhe."), nahe([2 * r * PI * (r + s)], "Der Kegel hat nur eine Grundfläche, und der Mantel ist r · π · s.")] : [nahe([3 * l], "Beim Kegel kommt der Faktor ⅓ dazu."), nahe([(r * r * PI * s) / 3], "Rechne mit der Höhe, nicht mit der Mantellinie.")]),
      tipps: [obf ? "Berechne zuerst die Mantellinie s." : "Berechne zuerst die Grundfläche.", obf ? `${KS}. ${KO}` : KV, obf ? "r = 30 cm, h = 40 cm: s = 50 cm, O = 2400π cm² ≈ 7539,8 cm²" : "r = 30 cm, h = 40 cm: V = 12\u202f000π cm³ ≈ 37\u202f699,1 cm³"],
    };
  },
  3() {
    const [r, h, s] = aus(TRIPEL), art = ganz(0, 2);
    if (art === 0) return {
      variante: "M→V", auftrag: `Berechne das Volumen des Kegels. ${RUNDE}`, zeilen: [`r = ${r} cm, ${M} = ${zahl(r * s)} · π cm²`, `${V} ≈ {0} cm³`], ...gerundet([(r * r * PI * h) / 3]),
      fehler: frei((r * r * PI * h) / 3, [nahe([(r * r * PI * s) / 3], "Das ist mit der Mantellinie gerechnet. Bestimme erst die Höhe."), nahe([r * r * PI * h], "Beim Kegel kommt der Faktor ⅓ dazu."), nahe([(r * r * h) / 3], "Multipliziere noch mit π.")]),
      tipps: ["Bestimme zuerst die Mantellinie s, dann die Höhe h.", `${KM}, ${KS}, ${KV}`, "r = 30 cm, M = 1500π cm²: s = 50 cm, h = 40 cm"],
    };
    if (art === 1) { const al = aus([60, 72, 90, 120, 144, 180, 216, 240, 270, 288]), S1 = ganz(5, 30), l = (al / 360) * S1; if (Math.abs(l * 10 - Math.round(l * 10)) > 1e-9) return null;
      return {
        variante: "sektor", auftrag: "Berechne den Radius der Grundfläche.", frage: `Ein Kreissektor mit dem Radius ${S1} cm und dem Mittelpunktswinkel ${al}° wird zum Mantel eines Kegels gebogen.`, zeilen: ["r = {0} cm"], loesung: [rund(l)],
        fehler: frei(l, [bei([S1], "Der Radius des Sektors wird zur Mantellinie s."), bei([rund(2 * l)], "Das ist der Durchmesser. Halbiere noch.")]),
        tipps: ["Der Radius des Sektors ist die Mantellinie des Kegels.", `${bruch("r", "s")} = ${bruch("α", "360°")}`, "s = 100 cm, α = 36°: r = 10 cm"],
      }; }
    const v = (r * r * h) / 3; if (Math.abs(v - Math.round(v)) > 1e-9) return null;
    return {
      variante: "V→s", auftrag: "Berechne Höhe und Mantellinie des Kegels.", zeilen: [`r = ${r} cm, ${V} = ${zahl(v)} · π cm³`, "h = {0} cm, s = {1} cm"], loesung: [h, s],
      fehler: [bei([rund(h / 3), null], "Multipliziere das Volumen mit 3, bevor du durch r² teilst."), bei([s, h], "Du hast die Felder vertauscht."), halb(0, [h, s], "Die Höhe stimmt. Für s gilt der Satz des Pythagoras.")],
      tipps: ["Stelle zuerst die Volumenformel nach h um.", `${KV}, dann ${KS}`, "r = 30 cm, V = 12\u202f000π cm³: h = 40 cm, s = 50 cm"],
    };
  },
};

// ---------- Turm: Kugel ----------
const GV = `${V} = ${bruch(4, 3)} · r<sup>3</sup> · π`, GO = `${O} = 4 · r<sup>2</sup> · π`;
const kugel = {
  1() {
    const obf = Math.random() < 0.6, r = obf ? ganz(2, 15) : 3 * ganz(1, 5), d = Math.random() < 0.4, l = obf ? 4 * r * r : (4 * r ** 3) / 3;
    return {
      variante: `${obf ? "O" : "V"}${d ? "d" : ""}`, auftrag: `Berechne ${obf ? "den Oberflächeninhalt" : "das Volumen"} der Kugel als Vielfaches von π.`, daten: [r, d].join(), bild: kugelbild(`${d ? 2 * r : r} cm`, d), zeilen: [obf ? `${O} = {0} · π cm²` : `${V} = {0} · π cm³`], loesung: [l],
      fehler: frei(l, [d && bei([l * (obf ? 4 : 8)], "Gegeben ist der Durchmesser. Halbiere ihn zuerst."), obf ? bei([r * r], "Das ist nur ein Kreis. Die Kugeloberfläche ist viermal so groß.") : bei([r ** 3], "Der Faktor ⁴⁄₃ fehlt."), !obf && bei([4 * r * r], "Das ist der Oberflächeninhalt."), !obf && bei([4 * r ** 3], "Teile noch durch 3.")]),
      tipps: ["Wie groß ist der Radius?", obf ? GO : GV, obf ? "r = 50 cm: O = 10\u202f000π cm²" : "r = 30 cm: V = 36\u202f000π cm³"],
    };
  },
  2() {
    const obf = Math.random() < 0.5, r = ganz(10, 100) / 10, d = Math.random() < 0.4, l = obf ? 4 * r * r * PI : (4 / 3) * r ** 3 * PI;
    return {
      variante: `${obf ? "O" : "V"}${d ? "d" : ""}`, auftrag: `Berechne ${obf ? "den Oberflächeninhalt" : "das Volumen"} der Kugel. ${RUNDE}`, zeilen: [`${d ? "d" : "r"} = ${zahl(rund(d ? 2 * r : r))} cm`, obf ? `${O} ≈ {0} cm²` : `${V} ≈ {0} cm³`], ...gerundet([l]),
      fehler: frei(l, [d && nahe([l * (obf ? 4 : 8)], "Gegeben ist der Durchmesser. Halbiere ihn zuerst."), nahe([obf ? r * r * PI : r ** 3 * PI], obf ? "Der Faktor 4 fehlt." : "Der Faktor ⁴⁄₃ fehlt."), nahe([obf ? (4 / 3) * r ** 3 * PI : 4 * r * r * PI], obf ? "Das ist das Volumen." : "Das ist der Oberflächeninhalt.")]),
      tipps: ["Ist der Radius oder der Durchmesser gegeben?", obf ? GO : GV, obf ? "r = 30 cm: O = 3600π cm² ≈ 11\u202f309,7 cm²" : "r = 30 cm: V = 36\u202f000π cm³ ≈ 113\u202f097,3 cm³"],
    };
  },
  3() {
    const art = ganz(0, 2);
    if (art === 0) { const r = ganz(2, 15);
      return {
        variante: "O→r", auftrag: "Berechne den Radius der Kugel.", zeilen: [`${O} = ${zahl(4 * r * r)} · π cm²`, "r = {0} cm"], loesung: [r],
        fehler: [bei([2 * r], "Teile zuerst durch 4 und ziehe dann die Wurzel."), bei([r * r], "Das ist r². Ziehe noch die Wurzel.")],
        tipps: ["Setze ein und kürze π.", `Aus ${GO} folgt ${q("r")} = ${bruch(O, "4 · π")}.`, "O = 10\u202f000π cm²: r² = 2500 cm², r = 50 cm"],
      }; }
    if (art === 1) { const a = 2 * ganz(2, 15), p = 100 - (PI / 6) * 100, V1 = a ** 3 * (1 - PI / 6);
      return {
        variante: "wuerfel", auftrag: `Wie viele Kubikzentimeter Holz fallen als Abfall an? ${RUNDE}`, frage: `Aus einem Holzwürfel mit der Kantenlänge ${a} cm wird die größtmögliche Kugel gedreht.`, zeilen: ["{0} cm³"], ...gerundet([V1]),
        fehler: frei(V1, [nahe([(a ** 3 * PI) / 6], "Das ist das Volumen der Kugel. Gesucht ist der Rest des Würfels."), nahe([a ** 3 * ((4 / 3) * PI - 1)], "Der Radius ist nur die halbe Kantenlänge."), nahe([p], "Das ist der Abfall in Prozent.")]),
        tipps: ["Wie groß ist der Radius der größten Kugel im Würfel?", `V<sub>Abfall</sub> = V<sub>Würfel</sub> − V<sub>Kugel</sub>, ${GV}`, "Kante 100 cm, r = 50 cm: 1\u202f000\u202f000 cm³ − 523\u202f598,8 cm³"],
      }; }
    const k = ganz(2, 6), kl = ganz(1, 6);
    return {
      variante: "schmelzen", auftrag: "Wie viele kleine Kugeln entstehen?", frage: `Eine Metallkugel mit dem Radius ${k * kl} cm wird eingeschmolzen. Daraus werden Kugeln mit dem Radius ${kl} cm gegossen.`, zeilen: ["{0} Kugeln"], loesung: [k ** 3],
      fehler: [bei([k], "Vergleiche die Volumen, nicht die Radien."), bei([k * k], "In das Volumen geht der Radius mit der dritten Potenz ein.")],
      tipps: ["Das Gesamtvolumen bleibt gleich.", `${GV}. Beim Teilen kürzen sich ⁴⁄₃ und π.`, "Radius 100 cm und 10 cm: 10³ = 1000 Kugeln"],
    };
  },
};

// ---------- Nahkampf: zusammengesetzte Körper ----------
function zusammenbild(art, r, h) {
  const m = [0, 0], o = [0, h], oben = { kegel: [[r, h], [0, h + 1.2 * r], [-r, h]], kugel: bogen(o, r, 0, 180), tank: bogen(o, r, 0, 180) }[art], unten = art === "tank" ? bogen(m, r, 180, 360) : bogen(m, r, 180, 360, F);
  const B = blatt([...oben, ...unten], { hoehe: 236, rand: 26 }).vieleck([...unten, ...oben], "toenung").linie([-r, 0], [-r, h]).linie([r, 0], [r, h]).zug(unten).zug(oben).zug(bogen(o, r, 180, 360, F)).zug(bogen(o, r, 0, 180, F), "verdeckt").zug(bogen(m, r, 0, 180, F), "verdeckt");
  if (art === "tank") B.zug(bogen(m, r, 180, 360, F));
  return B.linie(o, [r, h], "rot").punkt(o).bild({ kegel: "Zylinder mit aufgesetztem Kegel", kugel: "Zylinder mit aufgesetzter Halbkugel", tank: "Zylinder mit zwei Halbkugeln an den Enden" }[art]);
}
const zusammengesetzt = {
  1() {
    const a = 10 * ganz(5, 60), b = 10 * ganz(2, 40), minus = Math.random() < 0.5 && a > b, N = minus ? aus([["Aus einem Würfel wird ein Zylinder herausgebohrt.", "Würfel", "Zylinder"], ["Aus einem Zylinder wird ein Kegel herausgedreht.", "Zylinder", "Kegel"], ["Aus einem Quader wird eine Pyramide herausgefräst.", "Quader", "Pyramide"]]) : aus([["Auf einem Zylinder sitzt ein Kegel.", "Zylinder", "Kegel"], ["Auf einem Würfel steht eine Pyramide.", "Würfel", "Pyramide"], ["Auf einem Zylinder sitzt eine Halbkugel.", "Zylinder", "Halbkugel"]]), l = minus ? a - b : a + b;
    return {
      variante: minus ? "minus" : "plus", auftrag: "Berechne das Volumen des Körpers.", frage: N[0], zeilen: [`V<sub>${N[1]}</sub> = ${a} cm³, V<sub>${N[2]}</sub> = ${b} cm³`, `${V} = {0} cm³`], loesung: [l],
      fehler: [bei([minus ? a + b : Math.abs(a - b)], minus ? "Es wird Material weggenommen. Subtrahiere." : "Es kommt ein Teil dazu. Addiere.")],
      tipps: ["Kommt ein Teil dazu oder wird einer weggenommen?", "Volumen zusammengesetzter Körper werden addiert, herausgeschnittene Teile subtrahiert.", "1000 cm³ mit einem Loch von 150 cm³: 850 cm³"],
    };
  },
  2() {
    const art = aus(["kegel", "kugel", "tank"]), r = ganz(2, 9), h = ganz(4, 20), k = ganz(3, 15), zyl = r * r * h, zu = { kegel: (r * r * k) / 3, kugel: (2 / 3) * r ** 3, tank: (4 / 3) * r ** 3 }[art], l = (zyl + zu) * PI, name = { kegel: `Kegel mit ${k} cm Höhe`, kugel: "Halbkugel", tank: "zwei Halbkugeln" }[art];
    return {
      variante: art, auftrag: `Berechne das Volumen des Körpers. ${RUNDE}`, daten: [art, r, h, k].join(), frage: `Zylinder mit r = ${r} cm und h = ${h} cm, dazu ${name}.`, bild: zusammenbild(art, r, Math.min(h, 3 * r)), zeilen: [`${V} ≈ {0} cm³`], ...gerundet([l]),
      fehler: frei(l, [nahe([zyl * PI], "Das ist nur der Zylinder."), nahe([zu * PI], "Addiere noch den Zylinder."), art === "kegel" ? nahe([(zyl + r * r * k) * PI], "Beim Kegel kommt der Faktor ⅓ dazu.") : nahe([(zyl + zu * (art === "kugel" ? 2 : 0.5)) * PI], art === "kugel" ? "Es ist nur eine halbe Kugel." : "Zwei Halbkugeln ergeben eine ganze Kugel.")]),
      tipps: ["In welche Körper lässt er sich zerlegen?", `${ZV}. ${art === "kegel" ? KV : `Ganze Kugel: ${GV}`}`, art === "kegel" ? "Zylinder 2000π cm³, Kegel 300π cm³: 2300π cm³" : "r = 30 cm, Zylinder 45\u202f000π cm³: eine Halbkugel hat 18\u202f000π cm³"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const art = aus(["kegel", "kugel", "tank"]), [r, k, s] = aus(TRIPEL.slice(0, 11)), h = ganz(4, 20), l = { kegel: r * r + 2 * r * h + r * s, kugel: r * r + 2 * r * h + 2 * r * r, tank: 2 * r * h + 4 * r * r }[art] * PI, deckel = (art === "tank" ? 2 : 1) * r * r * PI;
      return {
        variante: art, auftrag: `Berechne den Oberflächeninhalt des Körpers. ${RUNDE}`, daten: [art, r, h].join(), frage: `Zylinder mit r = ${r} cm und h = ${h} cm, dazu ${art === "kegel" ? `Kegel mit ${k} cm Höhe` : art === "kugel" ? "Halbkugel" : "zwei Halbkugeln"}.`, bild: zusammenbild(art, r, Math.min(h, 3 * r)), zeilen: [`${O} ≈ {0} cm²`], ...gerundet([l]),
        fehler: frei(l, [nahe([l + deckel], "Die Fläche, an der die Körper zusammenstoßen, gehört nicht zur Oberfläche."), nahe([l + 2 * deckel], "Die Flächen, an denen die Körper zusammenstoßen, gehören nicht zur Oberfläche."), nahe([l - r * r * PI], art === "tank" ? "Zwei Halbkugeln haben zusammen 4 · r² · π." : "Unten gibt es noch die Grundfläche des Zylinders."), art === "kegel" && nahe([(r * r + 2 * r * h + r * k) * PI], "Für den Kegelmantel brauchst du die Mantellinie s.")]),
        tipps: ["Welche Flächen kannst du von außen berühren?", `${ZM}. ${art === "kegel" ? `${KM} mit ${KS}` : `Halbkugel: 2 · r<sup>2</sup> · π`}`, art === "kegel" ? "r = 30 cm, Kegelhöhe 40 cm: s = 50 cm, Kegelmantel 1500π cm²" : "r = 100 cm: Halbkugel 20\u202f000π cm²"],
      };
    }
    const [stoff, rho] = aus([["Aluminium", 2.7], ["Stahl", 7.9], ["Kupfer", 8.9], ["Messing", 8.4], ["Beton", 2.4]]), ra = ganz(3, 9), ri = ganz(1, ra - 1), h = ganz(5, 30), v = (ra * ra - ri * ri) * PI * h, l = v * rho;
    if (l > 90000) return null;
    return {
      variante: "rohr", auftrag: `Berechne die Masse in Kilogramm. ${RUNDE}`, frage: `Ein Rohr aus ${stoff} ist ${h} cm lang. Außenradius ${ra} cm, Innenradius ${ri} cm. 1 cm³ ${stoff} wiegt ${zahl(rho)} g.`, zeilen: ["m ≈ {0} kg"], ...gerundet([l / 1000]),
      fehler: frei(l / 1000, [nahe([l], "Das sind Gramm. Rechne in Kilogramm um."), nahe([(ra * ra * PI * h * rho) / 1000], "Das Rohr ist innen hohl. Ziehe den inneren Zylinder ab."), nahe([((ra - ri) ** 2 * PI * h * rho) / 1000], "Quadriere beide Radien einzeln.")]),
      tipps: ["Berechne zuerst das Volumen des Hohlzylinders.", `${V} = (r<sub>a</sub><sup>2</sup> − r<sub>i</sub><sup>2</sup>) · π · h. Masse = Volumen · Dichte`, "2000 cm³ mit 5 g je cm³: 10\u202f000 g = 10 kg"],
    };
  },
};

// ---------- Fernkampf: funktionale Abhängigkeiten ----------
const vor = (k, x = "x") => (Math.abs(k) === 1 ? x : `${zahl(Math.abs(k))}${x}`);
const abhaengig = {
  1() {
    const a = ganz(6, 14), h = ganz(3, 10), x = ganz(1, Math.min(5, a - 2)), k = ganz(1, 3), pris = Math.random() < 0.5;
    if (pris) { const l = (a - x) * (a - x) * (h + k * x);
      return {
        variante: "quader", auftrag: `Berechne das Volumen für x = ${x}.`, daten: [a, h, x, k].join(), frage: `Ein quadratisches Prisma hat die Grundkante ${a} cm und die Höhe ${h} cm. Die Grundkante wird um x cm verkürzt, die Höhe um ${vor(k)} cm verlängert.`, zeilen: [`${V}(${x}) = {0} cm³`], loesung: [l],
        fehler: frei(l, [bei([a * a * h], "Das ist das Volumen vor der Änderung."), bei([(a - x) * a * (h + k * x)], "Beide Seiten der Grundfläche werden kürzer."), bei([(a - x) ** 2 * h], "Auch die Höhe ändert sich.")]),
        tipps: ["Wie lang sind die Kanten nach der Änderung?", `${V}(x) = (a − x)<sup>2</sup> · (h + …)`, "Kante 30 cm, Höhe 20 cm, x = 10, Höhe um x länger: V = 20² · 30 cm³ = 12\u202f000 cm³"],
      }; }
    const l = (a - x) * 2 * (h + k * x);
    return {
      variante: "mantel", auftrag: `Berechne den Mantel für x = ${x} als Vielfaches von π.`, daten: [a, h, x, k].join(), frage: `Ein Zylinder hat den Radius ${a} cm und die Höhe ${h} cm. Der Radius wird um x cm verkürzt, die Höhe um ${vor(k)} cm verlängert.`, zeilen: [`${M}(${x}) = {0} · π cm²`], loesung: [l],
      fehler: frei(l, [bei([2 * a * h], "Das ist der Mantel vor der Änderung."), bei([l / 2], "Der Umfang ist 2 · r · π."), bei([2 * (a - x) * h], "Auch die Höhe ändert sich.")]),
      tipps: ["Wie groß sind Radius und Höhe nach der Änderung?", ZM, "r = 30 cm, h = 20 cm, x = 10, Höhe um x länger: M = 2 · 20 · 30 · π cm² = 1200π cm²"],
    };
  },
  2() {
    const a = ganz(3, 12), h = ganz(2, 12), k = ganz(1, 4), zyl = Math.random() < 0.4, f = zyl ? 2 : 4, p = f * a * h, m = f * (a * k - h), n = f * k;
    if (Math.abs(m) < 2) return null;
    const T = (x2, x1, x0) => `(${zahl(x2)}x<sup>2</sup> ${x1 < 0 ? "−" : "+"} ${zahl(Math.abs(x1))}x + ${zahl(x0)})${zyl ? " · π" : ""} cm²`;
    return auswahl({
      variante: zyl ? "zylinder" : "prisma", auftrag: "Welcher Term gibt den Mantel in Abhängigkeit von x an?", daten: [a, h, k].join(), frage: zyl ? `Zylinder: Der Radius ${a} cm wird um x cm verkürzt, die Höhe ${h} cm um ${vor(k)} cm verlängert.` : `Quadratisches Prisma: Die Grundkante ${a} cm wird um x cm verkürzt, die Höhe ${h} cm um ${vor(k)} cm verlängert.`,
      richtig: T(-n, m, p), falsch: [[T(n, m, p), `Beim Ausmultiplizieren gilt: −x · ${vor(k)} = −${zahl(k)}x²`.replace("−1x²", "−x²")], [T(-n, -m, p), "Prüfe das Vorzeichen beim Glied mit x."], [T(-n, f * (a * k + h), p), `Aus −x · ${h} entsteht ein negatives Glied.`], [T(-n / f, m / f, p / f), zyl ? "Der Umfang ist 2 · r · π." : "Der Mantel hat vier Seitenflächen."]].filter(([t]) => !t.includes("−1x") && !t.includes("(1x")),
      tipps: ["Schreibe zuerst Umfang und Höhe mit x auf.", `${zyl ? "M(x) = 2 · (r − x) · π · (h + …)" : "M(x) = 4 · (a − x) · (h + …)"}. Multipliziere dann aus.`, "4 · (20 − x) · (30 + x) = −4x² − 40x + 2400"],
    });
  },
  3() {
    if (Math.random() < 0.55) {
      const c = aus([2, 4, 4]), k = aus([1, 1, 2]), xs = ganz(1, 6), a = 2 * xs + ganz(1, 8), h = k * (a - 2 * xs), max = c * k * (a - xs) ** 2, zyl = c === 2;
      if (h < 1) return null;
      return {
        variante: "maximum", auftrag: `Für welches x ist der Mantel am größten? Wie groß ist er dann?`, daten: [c, k, xs, a].join(), frage: `Ein ${zyl ? "Zylinder hat den Radius" : "quadratisches Prisma hat die Grundkante"} ${a} cm und die Höhe ${h} cm. ${zyl ? "Der Radius" : "Die Grundkante"} wird um x cm verkürzt, die Höhe um ${vor(k)} cm verlängert.`, zeilen: ["x = {0}", `${M}<sub>max</sub> = {1}${zyl ? " · π" : ""} cm²`], loesung: [xs, max],
        fehler: [bei([-xs, null], "Prüfe das Vorzeichen beim quadratischen Ergänzen."), bei([2 * xs, null], "Beim quadratischen Ergänzen wird der Faktor vor x halbiert."), bei([max, xs], "Du hast die Felder vertauscht."), bei([xs, c * a * h], "Das ist der Mantel für x = 0. Setze dein x ein."), halb(0, [xs, max], "x stimmt. Setze es in M(x) ein.")],
        tipps: ["Stelle M(x) auf. Der Graph ist eine nach unten geöffnete Parabel.", "Ergänze quadratisch. Der Scheitel gibt x und den größten Wert an.", "M(x) = −4x² + 80x + 2000 = −4(x − 10)² + 2400: größter Wert 2400 für x = 10"],
      };
    }
    // Zylinder im Kegel: Strahlensatz
    const k = ganz(2, 5), r = ganz(2, 8), R = r + ganz(1, 5), h = k * (R - r);
    return {
      variante: "einbeschrieben", auftrag: "Wie hoch ist der Zylinder?", daten: [k, r, R].join(), bild: (() => { const H = 1.6, t = r / R, hz = H * (1 - t); return blatt([[-1, 0], [1, 0], [0, H]], { hoehe: 220 }).vieleck([[-1, 0], [1, 0], [0, H]]).vieleck([[-t, 0], [t, 0], [t, hz], [-t, hz]], "toenung").vieleck([[-t, 0], [t, 0], [t, hz], [-t, hz]]).linie([0, 0], [0, H], "blau").bild("Achsenschnitt eines Kegels mit einbeschriebenem Zylinder"); })(), frage: `In einen Kegel mit dem Radius ${R} cm und der Höhe ${k * R} cm ist ein Zylinder mit dem Radius ${r} cm einbeschrieben.`, zeilen: ["h = {0} cm"], loesung: [h],
      fehler: frei(h, [bei([k * r], "Das ist die Höhe des kleinen Kegels über dem Zylinder."), bei([k * R - r], "Verwende den Strahlensatz im Achsenschnitt.")]),
      tipps: ["Betrachte im Achsenschnitt den ganzen Kegel und den kleinen Kegel über dem Zylinder.", `${bruch("h<sub>oben</sub>", "h<sub>Kegel</sub>")} = ${bruch("r<sub>Zylinder</sub>", "r<sub>Kegel</sub>")}, dann h = h<sub>Kegel</sub> − h<sub>oben</sub>`, "Kegel r = 30 cm, h = 60 cm, Zylinder r = 10 cm: oben 20 cm, also h = 40 cm"],
    };
  },
};

const THEMA = themaTypen({ holzfaeller: ["Prisma", prisma], steinbruch: ["Netze und Satz des Cavalieri", netze], feld: ["Pyramide", pyramiden], muehle: ["Zylinder", zylinder], baeckerei: ["Kegel", kegel], turm: ["Kugel", kugel], wache: ["Zusammengesetzte Körper", zusammengesetzt], werfer: ["Funktionale Abhängigkeiten", abhaengig] });
export const typenFuer = () => THEMA;
