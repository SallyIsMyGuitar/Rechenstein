// Aufgabenvorlagen zum Lernbereich „Rechtwinklige Dreiecke“ (Klasse 9, WPFG I und II/III):
// Satz des Pythagoras in Ebene, Raum und Koordinatensystem, dann Sinus, Kosinus und Tangens.
// Nur WPFG I schreibt Streckenlängen auch als Betrag eines Vektors.
import { ganz, aus, mischen, zahl, bruch, punkt, vek, wurzel as w } from "./satz.js";
import { RUNDE, auswahl, bei, einordnen, gerundet, nahe, nichtNull, rund, runden, themaTypen } from "./vorlagen.js";
import { gitter } from "./zeichnung.js";
import { blatt, plus, polar, zwischen } from "./skizze.js";

const TRIPEL = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
// Kathete, Kathete, Hypotenuse, höchstens max
const tripel = (max = 40) => { for (;;) { const t = aus(TRIPEL.slice(0, 4)), k = aus([1, 1, 2, 3, 4, 5, 0.5]); if (t[2] * k <= max) { const [a, b] = mischen(t.slice(0, 2)); return [a, b, t[2]].map((n) => rund(n * k)); } } };
const q = (x) => `${x}<sup>2</sup>`, grad = (x) => (x * Math.PI) / 180, inGrad = (x) => (x * 180) / Math.PI;
const REGEL_P = `Satz des Pythagoras: ${q("Kathete₁")} + ${q("Kathete₂")} = ${q("Hypotenuse")}. Die Hypotenuse liegt dem rechten Winkel gegenüber.`;
const TR = "Der Taschenrechner muss auf Grad (DEG) eingestellt sein.";
// Dreieck ABC, rechter Winkel an der Ecke re, gedreht. seiten: Beschriftung von a, b, c. mass: Beschriftung eines spitzen Winkels
function dreieck({ re = 2, winkel = 38, seiten = [], mass = {}, namen = ["A", "B", "C"], dreh = 0 }) {
  const lang = 5, R = [0, 0], P = polar(dreh, lang * Math.cos(grad(winkel))), Q = polar(dreh + 90, lang * Math.sin(grad(winkel))), orte = [];
  orte[re] = R; orte[(re + 1) % 3] = P; orte[(re + 2) % 3] = Q;
  const B = blatt(orte, { hoehe: 226, quer: 56 });
  for (const [i, t] of Object.entries(mass)) B.winkel(orte[i], orte[(+i + 1) % 3], orte[(+i + 2) % 3], t, "gesucht", 34);
  B.recht(R, P, Q).vieleck(orte);
  orte.forEach((o, i) => { const m = [0, 1].map((k) => (orte[0][k] + orte[1][k] + orte[2][k]) / 3); B.punkt(o, namen[i], [o[0] - m[0], o[1] - m[1]], false); if (seiten[i]) B.seite(orte[(i + 1) % 3], orte[(i + 2) % 3], seiten[i], o); });
  return B.bild(`Dreieck ${namen.join("")} mit rechtem Winkel bei ${namen[re]}${seiten.filter(Boolean).length ? `, Seiten: ${seiten.map((s, i) => s && `${["a", "b", "c"][i]}: ${s}`).filter(Boolean).join(", ")}` : ""}`);
}
const zufallsdreh = () => aus([0, 0, 20, -25, 90, 180, 200, 150]);

// ---------- Holzfäller: Satz des Pythagoras erkennen ----------
const NAMEN = [["a", "b", "c"], ["x", "y", "z"], ["u", "v", "w"], ["r", "s", "t"], ["p", "q", "s"], ["e", "f", "g"], ["k", "m", "n"], ["d", "h", "l"]];
const erkennen = {
  1() {
    const n = mischen(aus(NAMEN)), re = ganz(0, 2), dreh = zufallsdreh(), wk = ganz(28, 60), hyp = Math.random() < 0.6, h = n[re], k = n.filter((_, i) => i !== re);
    if (hyp) return auswahl({
      variante: "hypotenuse", auftrag: "Welche Seite ist die Hypotenuse?", daten: [n, re, dreh].join(), bild: dreieck({ re, dreh, winkel: wk, seiten: n }), richtig: h, falsch: k.map((s) => [s, `Die Seite ${s} liegt am rechten Winkel. Sie ist eine Kathete.`]),
      tipps: ["Wo ist der rechte Winkel?", "Die Hypotenuse liegt dem rechten Winkel gegenüber und ist die längste Seite. Die anderen beiden heißen Katheten.", "Rechter Winkel zwischen den Seiten i und j: Die dritte Seite ist die Hypotenuse"],
    });
    return auswahl({
      variante: "katheten", auftrag: "Welche Seiten sind die Katheten?", daten: [n, re, dreh].join(), bild: dreieck({ re, dreh, winkel: wk, seiten: n }), richtig: [...k].sort().join(" und "), falsch: k.map((s) => [[h, s].sort().join(" und "), `${h} liegt dem rechten Winkel gegenüber. Das ist die Hypotenuse.`]),
      tipps: ["Wo ist der rechte Winkel?", "Die Katheten bilden den rechten Winkel. Die Hypotenuse liegt ihm gegenüber.", "Rechter Winkel zwischen den Seiten i und j: i und j sind die Katheten"],
    });
  },
  2() {
    const n = mischen(aus(NAMEN)), re = ganz(0, 2), dreh = zufallsdreh(), h = n[re], [a, b] = n.filter((_, i) => i !== re).sort(), kath = Math.random() < 0.5;
    return auswahl({
      variante: kath ? "kathete" : "summe", auftrag: "Welche Gleichung stimmt?", daten: [n, re, dreh, kath].join(), bild: dreieck({ re, dreh, winkel: ganz(28, 60), seiten: n }), richtig: kath ? `${q(a)} = ${q(h)} − ${q(b)}` : `${q(a)} + ${q(b)} = ${q(h)}`,
      falsch: kath ? [[`${q(a)} = ${q(h)} + ${q(b)}`, `${a} ist eine Kathete, also kürzer als ${h}. Hier wird subtrahiert.`], [`${q(h)} = ${q(a)} − ${q(b)}`, `${h} ist die Hypotenuse, die längste Seite.`], [`${a} = ${h} − ${b}`, "Der Satz gilt für die Quadrate der Seitenlängen."]] : [[`${q(a)} + ${q(h)} = ${q(b)}`, `${b} ist eine Kathete. Auf der einen Seite steht nur das Quadrat der Hypotenuse.`], [`${q(b)} + ${q(h)} = ${q(a)}`, `${a} ist eine Kathete. Auf der einen Seite steht nur das Quadrat der Hypotenuse.`], [`${a} + ${b} = ${h}`, "Der Satz gilt für die Quadrate der Seitenlängen."]],
      tipps: ["Suche zuerst die Hypotenuse.", REGEL_P, "Katheten i und j, Hypotenuse o: i² + j² = o², also i² = o² − j²"],
    });
  },
  3() {
    const ja = Math.random() < 0.5, [a, b, c0] = tripel(40), c = ja ? c0 : c0 + aus([-1, 1, 0.5, 2]), s = [a, b, c], [k1, k2, h] = [...s].sort((x, y) => x - y);
    if (new Set(s).size < 3 || k1 + k2 <= h || !ja && Math.abs(k1 * k1 + k2 * k2 - h * h) < 1e-6) return null;
    const grund = `Die längste Seite ist ${zahl(h)}. ${zahl(k1)}² + ${zahl(k2)}² = ${zahl(rund(k1 * k1 + k2 * k2))} und ${zahl(h)}² = ${zahl(rund(h * h))}.`;
    return einordnen({
      variante: ja ? "ja" : "nein", auftrag: "Ist das Dreieck mit diesen Seitenlängen rechtwinklig?", zeilen: [mischen(s).map((x) => `${zahl(x)} cm`).join(", ")], antworten: [["rechtwinklig", grund], ["nicht rechtwinklig", grund]], richtig: ja ? 0 : 1,
      tipps: ["Welche Seite müsste die Hypotenuse sein?", "Umkehrung: Gilt für die Seiten a² + b² = c², dann ist das Dreieck rechtwinklig. c ist dabei die längste Seite.", "20, 48, 52: 400 + 2304 = 2704 = 52², also rechtwinklig"],
    });
  },
};

// ---------- Steinbruch: Seiten berechnen ----------
const fehlerHyp = (a, b, f = bei) => [f([rund(a + b)], "Du hast die Längen addiert. Der Satz gilt für die Quadrate."), f([rund(a * a + b * b)], "Das ist das Quadrat der Hypotenuse. Ziehe noch die Wurzel."), f([Math.sqrt(Math.abs(a * a - b * b))], "Gesucht ist die Hypotenuse. Die Quadrate werden addiert.")];
const fehlerKat = (h, b, f = bei) => [f([rund(h - b)], "Du hast die Längen subtrahiert. Der Satz gilt für die Quadrate."), f([rund(h * h - b * b)], "Das ist das Quadrat der Kathete. Ziehe noch die Wurzel."), f([Math.sqrt(h * h + b * b)], "Gesucht ist eine Kathete. Sie ist kürzer als die Hypotenuse: Subtrahiere die Quadrate.")];
const seiten = {
  1() {
    const [a, b, c] = tripel(30), re = ganz(0, 2), dreh = aus([0, 20, -25, 180]), s = []; s[re] = "x"; s[(re + 1) % 3] = `${zahl(a)} cm`; s[(re + 2) % 3] = `${zahl(b)} cm`;
    return {
      auftrag: "Berechne die Länge der Hypotenuse x.", daten: [a, b, re, dreh].join(), bild: dreieck({ re, dreh, winkel: inGrad(Math.atan(a / b)), seiten: s }), zeilen: ["x = {0} cm"], loesung: [c], fehler: fehlerHyp(a, b),
      tipps: ["Wo ist der rechte Winkel, welche Seite ist gesucht?", REGEL_P, `Katheten 20 cm und 48 cm: x = ${w("400 + 2304")} cm = ${w(2704)} cm = 52 cm`],
    };
  },
  2() {
    const [a, b, c] = tripel(50), re = ganz(0, 2), dreh = aus([0, 20, -25, 180]), s = []; s[re] = `${zahl(c)} cm`; s[(re + 1) % 3] = "x"; s[(re + 2) % 3] = `${zahl(b)} cm`;
    return {
      auftrag: "Berechne die Länge der Kathete x.", daten: [a, b, re, dreh].join(), bild: dreieck({ re, dreh, winkel: inGrad(Math.atan(a / b)), seiten: s }), zeilen: ["x = {0} cm"], loesung: [a], fehler: fehlerKat(c, b),
      tipps: ["Ist die gesuchte Seite die Hypotenuse oder eine Kathete?", REGEL_P, `Hypotenuse 52 cm, Kathete 20 cm: x = ${w("2704 − 400")} cm = ${w(2304)} cm = 48 cm`],
    };
  },
  3() {
    const n = aus([["α", 0], ["β", 1], ["γ", 2]]), re = n[1], S = "abc", hyp = S[re], [k1, k2] = [0, 1, 2].filter((i) => i !== re).map((i) => S[i]), x = ganz(20, 95) / 10, y = ganz(20, 95) / 10, sucheH = Math.random() < 0.45, h = Math.max(x, y), k = Math.min(x, y);
    if (h - k < 1) return null;
    const l = sucheH ? Math.hypot(x, y) : Math.sqrt(h * h - k * k);
    return {
      variante: sucheH ? "hypotenuse" : "kathete", auftrag: `Im Dreieck ABC gilt ${n[0]} = 90°. Berechne die fehlende Seite. ${RUNDE}`, zeilen: sucheH ? [`${k1} = ${zahl(x)} cm, ${k2} = ${zahl(y)} cm`, `${hyp} ≈ {0} cm`] : [`${hyp} = ${zahl(h)} cm, ${k1} = ${zahl(k)} cm`, `${k2} ≈ {0} cm`], ...gerundet([l]),
      fehler: sucheH ? fehlerHyp(x, y, nahe) : fehlerKat(h, k, nahe),
      tipps: ["Mache eine Skizze. Welche Seite liegt dem rechten Winkel gegenüber?", `${REGEL_P} a liegt gegenüber von A, b von B und c von C.`, `β = 90°, a = 10 cm, c = 11 cm: b = ${w("100 + 121")} cm ≈ 14,9 cm`],
    };
  },
};

// ---------- Feld: Strecken in ebenen Figuren ----------
function rechteckbild(a, b, texte) { const O = [[0, 0], [a, 0], [a, b], [0, b]], m = [a / 2, b / 2]; return blatt(O, { hoehe: 210, quer: 56 }).vieleck(O).linie(O[0], O[2], "blau").recht(O[1], O[0], O[2]).seite(O[0], O[1], texte[0], m).seite(O[1], O[2], texte[1], m).text(zwischen(O[0], O[2], 0.45), texte[2], "mass", [-12, -10]).bild(`Rechteck mit Diagonale, Beschriftung: ${texte.join(", ")}`); }
function gleichschenklig(g, h, texte) { const O = [[0, 0], [g, 0], [g / 2, h]], m = [g / 2, h / 3]; return blatt(O, { hoehe: 226, quer: 56 }).vieleck(O).linie([g / 2, 0], O[2], "blau").recht([g / 2, 0], O[1], O[2]).seite(O[0], O[1], texte[0], m).seite(O[1], O[2], texte[1], m).text([g / 2, h * 0.45], texte[2], "mass", [-14, 0]).striche(O[0], O[2]).striche(O[1], O[2]).bild(`Gleichschenkliges Dreieck, Basis ${texte[0]}, Schenkel ${texte[1]}, Höhe ${texte[2]}`); }
const figuren = {
  1() {
    const [a, b, c] = tripel(45), i = ganz(0, 2), l = [a, b, c], t = l.map((n, j) => (j === i ? "x" : `${zahl(n)} cm`));
    if (i === 1 && Math.random() < 0.5) return null;
    return {
      variante: i === 2 ? "diagonale" : "seite", auftrag: i === 2 ? "Berechne die Länge der Diagonale." : "Berechne die fehlende Seite des Rechtecks.", daten: [a, b, i].join(), bild: rechteckbild(Math.max(a, b * 0.6), Math.max(b, a * 0.6), t), zeilen: ["x = {0} cm"], loesung: [l[i]],
      fehler: i === 2 ? fehlerHyp(a, b) : fehlerKat(c, l[1 - i]),
      tipps: ["Die Diagonale zerlegt das Rechteck in zwei rechtwinklige Dreiecke. Welche Seite ist die Hypotenuse?", REGEL_P, "Seiten 20 cm und 48 cm: Diagonale 52 cm"],
    };
  },
  2() {
    const [a, h, s] = tripel(30), raute = Math.random() < 0.4;
    if (raute) return {
      variante: "raute", auftrag: "Berechne die Seitenlänge der Raute.", frage: `Die Diagonalen der Raute sind ${zahl(2 * a)} cm und ${zahl(2 * h)} cm lang.`, zeilen: ["a = {0} cm"], loesung: [s],
      fehler: [bei([2 * s], "Die Diagonalen halbieren sich. Rechne mit den halben Längen."), bei([rund(a + h)], "Der Satz gilt für die Quadrate der Längen."), bei([rund(s * s)], "Ziehe noch die Wurzel.")],
      tipps: ["Wie schneiden sich die Diagonalen einer Raute?", `Sie halbieren sich und stehen senkrecht aufeinander. Es entstehen vier rechtwinklige Dreiecke mit den halben Diagonalen als Katheten.`, `Diagonalen 40 cm und 96 cm: a = ${w("20² + 48²")} cm = 52 cm`],
    };
    const art = ganz(0, 2), t = [`${zahl(2 * a)} cm`, `${zahl(s)} cm`, `${zahl(h)} cm`]; t[art] = "x";
    return {
      variante: ["basis", "schenkel", "hoehe"][art], auftrag: `Berechne die Länge ${["der Basis", "eines Schenkels", "der Höhe"][art]} des gleichschenkligen Dreiecks.`, daten: [a, h, art].join(), bild: gleichschenklig(2 * a, Math.min(h, 4 * a), t), zeilen: ["x = {0} cm"], loesung: [[2 * a, s, h][art]],
      fehler: [art === 0 && bei([a], "Das ist erst die halbe Basis."), art === 1 && bei([runden(Math.hypot(2 * a, h), 8)], "Die Höhe halbiert die Basis. Rechne mit der halben Basis."), art === 2 && s > 2 * a && bei([runden(Math.sqrt(Math.abs(s * s - 4 * a * a)), 8)], "Die Höhe halbiert die Basis. Rechne mit der halben Basis."), art === 2 && bei([rund(s - a)], "Der Satz gilt für die Quadrate der Längen.")].filter(Boolean),
      tipps: ["Die Höhe zerlegt das Dreieck in zwei gleiche rechtwinklige Dreiecke. Welche Seiten haben sie?", "Die Höhe halbiert die Basis. Rechne mit dem Satz des Pythagoras in einer Hälfte.", `Basis 40 cm, Höhe 48 cm: Schenkel ${w("20² + 48²")} cm = 52 cm`],
    };
  },
  3() {
    const a = ganz(3, 20), art = ganz(0, 3), W3 = Math.sqrt(3), W2 = Math.sqrt(2);
    const [frage, f, name, l, tipp, bsp, e] = [
      ["Ein Quadrat hat die Seitenlänge {a} cm.", "Berechne die Länge der Diagonale.", "e", a * W2, `Im Quadrat gilt e = a${w(2)}.`, `a = 100 cm: e = 100${w(2)} cm ≈ 141,4 cm`, "cm"],
      ["Ein gleichseitiges Dreieck hat die Seitenlänge {a} cm.", "Berechne die Höhe.", "h", (a / 2) * W3, `Im gleichseitigen Dreieck gilt h = ${bruch("a", 2)}${w(3)}.`, `a = 100 cm: h = 50${w(3)} cm ≈ 86,6 cm`, "cm"],
      ["Ein gleichseitiges Dreieck hat die Seitenlänge {a} cm.", "Berechne den Flächeninhalt.", "A", ((a * a) / 4) * W3, `Im gleichseitigen Dreieck gilt A = ${bruch("a²", 4)}${w(3)}.`, `a = 100 cm: A = 2500${w(3)} cm² ≈ 4330,1 cm²`, "cm²"],
      ["Die Diagonale eines Quadrats ist {a} cm lang.", "Berechne die Seitenlänge.", "a", a / W2, `Aus e = a${w(2)} folgt a = e : ${w(2)}.`, `e = 100 cm: a = 100 cm : ${w(2)} ≈ 70,7 cm`, "cm"],
    ][art];
    return {
      variante: String(art), auftrag: `${f} ${RUNDE}`, frage: frage.replace("{a}", a), zeilen: [`${name} ≈ {0} ${e}`], ...gerundet([l]),
      fehler: [[nahe([2 * a], "Die Quadrate werden addiert, nicht die Seiten."), nahe([a * a * 2], "Ziehe noch die Wurzel.")], [nahe([Math.hypot(a, a / 2)], "a ist die Hypotenuse. Subtrahiere die Quadrate."), nahe([a * W3], "Rechne mit der halben Seite.")], [nahe([(a / 2) * W3], "Das ist die Höhe. Berechne damit noch den Flächeninhalt."), nahe([((a * a) / 2) * W3], "Halbiere noch: A = ½ · g · h")], [nahe([a * W2], "Gegeben ist die Diagonale, nicht die Seite."), nahe([a / 2], "Die Diagonale ist nicht doppelt so lang wie die Seite.")]][art],
      tipps: ["Zeichne die Figur und suche darin ein rechtwinkliges Dreieck.", `Rechne mit dem Satz des Pythagoras oder mit der Formel: ${tipp}`, bsp],
    };
  },
};

// ---------- Mühle: Strecken im Koordinatensystem ----------
const REGEL_AB = `${"[AB]"} = ${w("(x<sub>B</sub> − x<sub>A</sub>)<sup>2</sup> + (y<sub>B</sub> − y<sub>A</sub>)<sup>2</sup>")}`.replace("[AB]", '<span class="ganz"><i class="strich">|</i><span class="ueber">AB</span><i class="strich">|</i></span>');
const koordinaten = (gruppe) => ({
  1() {
    const [dx, dy] = mischen(aus([[3, 4], [6, 8], [4, 3], [8, 6]])).map((n) => n * aus([1, -1])), A = [ganz(-5, 5), ganz(-4, 4)], B = plus(A, [dx, dy]), l = Math.hypot(dx, dy);
    if (Math.abs(B[0]) > 5 || Math.abs(B[1]) > 4) return null;
    return {
      auftrag: "Berechne die Länge der Strecke AB in Längeneinheiten.", daten: [A, B].join(), bild: gitter({ bereich: [-5, 5, -4, 4], figuren: [{ ecken: [A, B], offen: true }], strecken: [[A, [B[0], A[1]]], [[B[0], A[1]], B]], punkte: [{ name: "A", ort: A, weg: [-dx, -dy] }, { name: "B", ort: B, weg: [dx, dy] }] }), zeilen: ["[AB]: {0} LE"], loesung: [l],
      fehler: [bei([Math.abs(dx) + Math.abs(dy)], "Das ist der Weg entlang der Kästchen. Gesucht ist die direkte Strecke."), bei([l * l], "Ziehe noch die Wurzel.")],
      tipps: ["Die gestrichelten Linien sind die Katheten. Wie lang sind sie?", REGEL_P, `20 LE nach rechts und 48 LE nach oben: ${w("400 + 2304")} LE = 52 LE`],
    };
  },
  2() {
    const A = [ganz(-8, 8), ganz(-8, 8)], v = [nichtNull(-9, 9), nichtNull(-9, 9)], B = plus(A, v), l = Math.hypot(...v), vektor = gruppe === "I" && Math.random() < 0.4;
    if (Math.abs(v[0]) === Math.abs(v[1])) return null;
    if (vektor) return {
      variante: "vektor", auftrag: `Berechne den Betrag des Vektors. ${RUNDE}`, zeilen: [`<span class="mit-pfeil">v</span> = ${vek(...v)}`, `<span class="ganz"><i class="strich">|</i><span class="mit-pfeil">v</span><i class="strich">|</i></span> ≈ {0} LE`], ...gerundet([l]),
      fehler: [nahe([Math.abs(v[0] + v[1])], "Quadriere die Koordinaten zuerst."), nahe([Math.abs(v[0]) + Math.abs(v[1])], "Quadriere die Koordinaten zuerst und ziehe am Ende die Wurzel."), nahe([Math.sqrt(Math.abs(v[0] ** 2 - v[1] ** 2))], "Beide Quadrate sind positiv und werden addiert.")],
      tipps: ["Die Koordinaten sind die Katheten eines rechtwinkligen Dreiecks.", `Betrag eines Vektors: ${w(`${q("v<sub>x</sub>")} + ${q("v<sub>y</sub>")}`)}`, `${vek(-10, 11)}: ${w("100 + 121")} ≈ 14,9`],
    };
    return {
      variante: "punkte", auftrag: `Berechne die Länge der Strecke AB. ${RUNDE}`, zeilen: [`${punkt("A", ...A)}, ${punkt("B", ...B)}`, "[AB] ≈ {0} LE".replace("[AB]", '<span class="ganz"><i class="strich">|</i><span class="ueber">AB</span><i class="strich">|</i></span>')], ...gerundet([l]),
      fehler: [nahe([Math.abs(v[0]) + Math.abs(v[1])], "Quadriere die Unterschiede zuerst und ziehe am Ende die Wurzel."), nahe([Math.hypot(A[0] + B[0], A[1] + B[1])], "Subtrahiere die Koordinaten, statt sie zu addieren. Achte auf Minus und Minus."), nahe([Math.sqrt(Math.abs(v[0] ** 2 - v[1] ** 2))], "Beide Quadrate sind positiv und werden addiert.")],
      tipps: ["Wie weit ist es von A nach B in x-Richtung und in y-Richtung?", REGEL_AB, `A(10|20), B(20|31): ${w("10² + 11²")} LE = ${w(221)} LE ≈ 14,9 LE`],
    };
  },
  3() {
    // Punkte Pn auf einer Geraden, Abstand zum Ursprung: d² = ax² + bx + c
    const m = aus([1, -1, 2, -2, 3, -3, 0.5, -0.5]), x0 = nichtNull(-4, 4), a = 1 + m * m, t = rund((-x0 * a) / m), b = 2 * m * t, c = t * t, d = Math.sqrt(a * x0 * x0 + b * x0 + c);
    if (!Number.isInteger(t) || Math.abs(t) > 20) return null;
    const term = `${zahl(a)}x<sup>2</sup> ${b < 0 ? "−" : "+"} ${zahl(Math.abs(b))}x + ${zahl(c)}`, y = `${Math.abs(m) === 1 ? (m < 0 ? "−" : "") : zahl(m)}x ${t < 0 ? "−" : "+"} ${Math.abs(t)}`;
    return {
      auftrag: `Für welches x ist die Strecke OP<sub>n</sub> am kürzesten? Wie lang ist sie dann? ${RUNDE}`, frage: `Die Punkte P<sub>n</sub>(x|${y}) liegen auf einer Geraden, O ist der Ursprung. Ihre Entfernung von O ist ${w(term)} LE.`, zeilen: ["x = {0}, kürzeste Länge ≈ {1} LE"], loesung: [x0, runden(d)], toleranz: [0.001, 0.1001],
      fehler: [bei([-x0, null], "Prüfe das Vorzeichen bei der quadratischen Ergänzung."), nahe([x0, d * d], "x stimmt. Ziehe aus dem kleinsten Radikanden noch die Wurzel."), bei([rund(-b / a), null], "Halbiere bei der quadratischen Ergänzung den Koeffizienten von x."), [(v) => Math.abs(v[0] - x0) < 0.001, "x stimmt. Setze x in den Wurzelterm ein."]].map(([f, h], i) => [(v) => !(Math.abs(v[0] - x0) < 0.001 && Math.abs(v[1] - d) < 0.1) && f(v), h]),
      tipps: ["Die Wurzel ist am kleinsten, wenn der Radikand am kleinsten ist.", "Bestimme den kleinsten Wert des quadratischen Terms mit der quadratischen Ergänzung. Ziehe am Ende die Wurzel.", `${w("x² − 20x + 121")} = ${w("(x − 10)² + 21")}: Minimum ${w(21)} ≈ 4,6 für x = 10`],
    };
  },
});

// ---------- Bäckerei: Strecken im Raum ----------
const RAUM = { P: (x, y, z) => [x + y * 0.42, z + y * 0.36] };
function quaderbild(a, b, c, texte, diag) {
  const p = RAUM.P, E = [p(0, 0, 0), p(a, 0, 0), p(a, b, 0), p(0, b, 0), p(0, 0, c), p(a, 0, c), p(a, b, c), p(0, b, c)], m = p(a / 2, b / 2, c / 2);
  const B = blatt(E, { hoehe: 226, quer: 56 });
  for (const [i, j] of [[0, 3], [3, 2], [3, 7]]) B.linie(E[i], E[j], "verdeckt");
  if (diag === "grund") B.linie(E[0], E[2], "blau"); else if (diag === "raum") B.linie(E[0], E[2], "hilfslinie").linie(E[0], E[6], "rot"); else B.linie(E[0], E[5], "blau");
  B.zug([E[0], E[1], E[5], E[4], E[0]]).zug([E[1], E[2], E[6], E[5]]).zug([E[4], E[7], E[6]]);
  return B.seite(E[0], E[1], texte[0], m).seite(E[1], E[2], texte[1], m).seite(E[2], E[6], texte[2], m).bild(`Schrägbild eines Quaders mit den Kanten ${texte.join(", ")} und eingezeichneter Diagonale`);
}
function pyramidenbild(texte) {
  const p = RAUM.P, a = 4, h = 4.4, A = [[0, 0], [a, 0], [a, a], [0, a]].map(([x, y]) => p(x, y, 0)), M = p(a / 2, a / 2, 0), S = p(a / 2, a / 2, h), N = p(a, a / 2, 0);
  const B = blatt([...A, S], { hoehe: 236, quer: 56 });
  B.linie(A[0], A[3], "verdeckt").linie(A[3], A[2], "verdeckt").linie(A[3], S, "verdeckt").linie(M, S, "rot").linie(M, N, "hilfslinie").linie(N, S, "blau");
  B.zug([A[0], A[1], A[2]]).zug([A[0], S, A[1]]).zug([S, A[2]]);
  return B.seite(A[0], A[1], texte.a, S).text(zwischen(M, S, 0.4), texte.h, "mass", [-14, 0]).text(zwischen(N, S, 0.45), texte.hs, "mass", [16, -2]).punkt(S, "S", [0, 1], false).bild(`Schrägbild einer Pyramide mit quadratischer Grundfläche, Grundkante ${texte.a}, Höhe ${texte.h}, Höhe einer Seitenfläche ${texte.hs}`);
}
const raum = {
  1() {
    const [a, b, d] = tripel(30), c = ganz(3, 12), vorne = Math.random() < 0.5, k = vorne ? [a, c, b] : [a, b, c];
    if (new Set(k).size < 3) return null;
    return {
      variante: vorne ? "vorne" : "unten", auftrag: `Berechne die Länge der blauen Diagonale.`, daten: k.join() + vorne, bild: quaderbild(4.4, vorne ? 3 : 4.5, vorne ? 3.2 : 2.6, k.map((n) => `${zahl(n)} cm`), vorne ? "front" : "grund"), zeilen: ["d = {0} cm"], loesung: [d],
      fehler: [...fehlerHyp(a, b), bei([runden(Math.hypot(a, b, c), 8)], "Das ist die Raumdiagonale. Die blaue Strecke liegt in einer Fläche.")],
      tipps: ["In welchem Rechteck liegt die Diagonale? Welche Kanten gehören dazu?", REGEL_P, "Rechteck 20 cm × 48 cm: Diagonale 52 cm"],
    };
  },
  2() {
    const [a, b, c, d] = aus([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 5, 14, 15], [2, 10, 11, 15], [1, 12, 12, 17], [8, 9, 12, 17]]), k = aus([1, 1, 2, 3]), l = mischen([a, b, c]).map((n) => n * k);
    if (d * k > 40) return null;
    return {
      auftrag: "Berechne die Länge der roten Raumdiagonale des Quaders.", daten: l.join(), bild: quaderbild(4.4, 4, 2.8, l.map((n) => `${n} cm`), "raum"), zeilen: ["d = {0} cm"], loesung: [d * k],
      fehler: [bei([l[0] + l[1] + l[2]], "Der Satz gilt für die Quadrate der Längen."), bei([d * d * k * k], "Ziehe noch die Wurzel."), nahe([Math.hypot(l[0], l[1])], "Das ist die Diagonale der Grundfläche. Rechne mit ihr und der Höhe weiter.")],
      tipps: ["Berechne zuerst die Diagonale der Grundfläche (gestrichelt).", `Raumdiagonale des Quaders: d = ${w("a² + b² + c²")}`, `10 cm, 20 cm, 20 cm: d = ${w("100 + 400 + 400")} cm = 30 cm`],
    };
  },
  3() {
    if (Math.random() < 0.35) {
      const a = ganz(3, 20), hin = Math.random() < 0.6;
      return {
        variante: hin ? "wuerfel" : "kante", auftrag: `${hin ? "Berechne die Länge der Raumdiagonale." : "Berechne die Kantenlänge."} ${RUNDE}`, frage: hin ? `Ein Würfel hat die Kantenlänge ${a} cm.` : `Die Raumdiagonale eines Würfels ist ${a} cm lang.`, zeilen: [`${hin ? "d" : "a"} ≈ {0} cm`], ...gerundet([hin ? a * Math.sqrt(3) : a / Math.sqrt(3)]),
        fehler: [nahe([hin ? a * Math.sqrt(2) : a / Math.sqrt(2)], "Das gilt für die Flächendiagonale. Die Raumdiagonale geht quer durch den Würfel."), nahe([hin ? 3 * a : a / 3], "Der Satz gilt für die Quadrate der Längen."), nahe([hin ? a / Math.sqrt(3) : a * Math.sqrt(3)], "Welche Länge ist gegeben, Kante oder Raumdiagonale?")],
        tipps: ["Aus welchen drei Kanten setzt sich die Raumdiagonale zusammen?", `Im Würfel gilt d = ${w("a² + a² + a²")} = a${w(3)}.`, `a = 100 cm: d = 100${w(3)} cm ≈ 173,2 cm`],
      };
    }
    const a = ganz(4, 16), h = ganz(4, 16), art = Math.random() < 0.5, hs = Math.hypot(a / 2, h), s = Math.hypot(a / 2, a / 2, h);
    return {
      variante: art ? "seitenhoehe" : "seitenkante", auftrag: `Berechne ${art ? "die Höhe h<sub>s</sub> einer Seitenfläche" : "die Länge s einer Seitenkante"} der Pyramide. ${RUNDE}`, frage: "Die Grundfläche ist ein Quadrat, die Spitze liegt senkrecht über der Mitte.", daten: [a, h, art].join(), bild: pyramidenbild({ a: `${a} cm`, h: `${h} cm`, hs: "hₛ" }), zeilen: [`${art ? "h<sub>s</sub>" : "s"} ≈ {0} cm`], ...gerundet([art ? hs : s]),
      fehler: [nahe([Math.hypot(a, h)], "Von der Mitte bis zur Seite ist es nur die halbe Grundkante."), nahe([art ? s : hs], art ? "Das ist die Länge der Seitenkante." : "Das ist die Höhe der Seitenfläche. Die Seitenkante geht von der Ecke zur Spitze."), !art && nahe([Math.hypot(a * Math.sqrt(2), h)], "Rechne mit der halben Diagonale der Grundfläche.")].filter(Boolean),
      tipps: [art ? "Welches rechtwinklige Dreieck enthält die Höhe h und die gesuchte Strecke?" : "Wie weit ist eine Ecke der Grundfläche von ihrer Mitte entfernt?", art ? "Katheten sind die Höhe h und die halbe Grundkante." : "Katheten sind die Höhe h und die halbe Diagonale der Grundfläche.", art ? `a = 40 cm, h = 48 cm: h<sub>s</sub> = ${w("20² + 48²")} cm = 52 cm` : `a = 40 cm, h = 48 cm: s = ${w("20² + 20² + 48²")} cm ≈ 55,7 cm`],
    };
  },
};

// ---------- Turm: Sinus, Kosinus, Tangens ----------
const REGEL_T = `sin = ${bruch("Gegenkathete", "Hypotenuse")}, cos = ${bruch("Ankathete", "Hypotenuse")}, tan = ${bruch("Gegenkathete", "Ankathete")}`;
const quotienten = {
  1() {
    const n = mischen(aus(NAMEN)), re = ganz(0, 2), dreh = zufallsdreh(), bez = aus(["α", "β", "φ", "ε", "δ"]), sp = (re + aus([1, 2])) % 3, geg = n[sp], hyp = n[re], an = n[3 - re - sp], f = ganz(0, 2), F = ["sin", "cos", "tan"], Q = [[geg, hyp], [an, hyp], [geg, an]], name = ["Sinus", "Kosinus", "Tangens"];
    return auswahl({
      variante: F[f], auftrag: `Welcher Quotient ist ${F[f]} ${bez}?`, daten: [n, re, dreh, sp, f].join(), bild: dreieck({ re, dreh, winkel: ganz(32, 58), seiten: n, mass: { [sp]: bez } }), richtig: bruch(...Q[f]),
      falsch: [...[0, 1, 2].filter((i) => i !== f).map((i) => [bruch(...Q[i]), `Das ist der ${name[i]} von ${bez}.`]), [bruch(Q[f][1], Q[f][0]), "Zähler und Nenner sind vertauscht."], [bruch(an, geg), "Die Gegenkathete liegt dem markierten Winkel gegenüber."]],
      tipps: ["Suche die Hypotenuse. Welche Kathete liegt dem markierten Winkel gegenüber?", REGEL_T, "Gegenkathete i, Ankathete j, Hypotenuse o: sin = i : o, cos = j : o, tan = i : j"],
    });
  },
  2() {
    const [a, b, c] = tripel(50), f = ganz(0, 2), F = ["sin", "cos", "tan"], v = [a / c, b / c, a / b], bez = aus(["α", "β", "φ"]), l = v[f];
    if (Math.abs(l * 1000 - Math.round(l * 1000)) > 1e-9) return null;
    return {
      variante: F[f], auftrag: `Berechne ${F[f]} ${bez} als Dezimalzahl.`, daten: [a, b, f].join(), bild: dreieck({ re: 2, winkel: Math.min(66, Math.max(26, inGrad(Math.atan(a / b)))), seiten: [`${zahl(a)} cm`, `${zahl(b)} cm`, `${zahl(c)} cm`], mass: { 0: bez } }), zeilen: [`${F[f]} ${bez} = {0}`], loesung: [rund(l)],
      fehler: [0, 1, 2].filter((i) => i !== f).map((i) => nahe([v[i]], `Das ist ${F[i]} ${bez}. Prüfe, welche Seiten du brauchst.`, 3)).concat([nahe([1 / l], "Zähler und Nenner sind vertauscht.", 3), nahe([b / a], "Prüfe, welche Kathete dem Winkel gegenüberliegt.", 3)]).filter(([g]) => !g([l])),
      tipps: ["Welche Seite liegt dem Winkel gegenüber, welche liegt an?", REGEL_T, "Gegenkathete 20 cm, Hypotenuse 50 cm: sin = 0,4"],
    };
  },
  3() {
    const f = ganz(0, 2), F = ["sin", "cos", "tan"], v = f === 2 ? ganz(2, 40) / 10 : ganz(5, 95) / 100, l = inGrad([Math.asin, Math.acos, Math.atan][f](v)), art = Math.random() < 0.7;
    if (!art) {
      const x = ganz(10, 80), g = 90 - x;
      return {
        variante: "komplement", auftrag: "Für welchen spitzen Winkel gilt die Gleichung?", zeilen: [`${f === 1 ? "cos" : "sin"} ${x}° = ${f === 1 ? "sin" : "cos"} φ`, "φ = {0}°"], loesung: [g],
        fehler: [bei([x], `Nur bei 45° sind Sinus und Kosinus desselben Winkels gleich.`), bei([180 - x], "Die beiden spitzen Winkel im rechtwinkligen Dreieck ergeben zusammen 90°.")],
        tipps: ["Die Gegenkathete des einen spitzen Winkels ist die Ankathete des anderen.", "sin α = cos (90° − α)", "sin 5° = cos 85°"],
      };
    }
    return {
      variante: F[f], auftrag: `Berechne den spitzen Winkel mit dem Taschenrechner. ${RUNDE}`, zeilen: [`${F[f]} φ = ${zahl(v)}`, "φ ≈ {0}°"], ...gerundet([l]),
      fehler: [nahe([[Math.sin, Math.cos, Math.tan][f](grad(v))], "Gegeben ist der Wert, gesucht der Winkel. Nutze die Umkehrtaste."), nahe([90 - l], "Prüfe die Taste: Hast du Sinus und Kosinus verwechselt?"), nahe([grad(l)], TR)],
      tipps: ["Ist der Winkel gegeben oder der Wert?", `Mit der Umkehrtaste (${F[f]}⁻¹) erhältst du aus dem Wert den Winkel. ${TR}`, "sin φ = 0,5: φ = 30°"],
    };
  },
};

// ---------- Nahkampf: Seiten und Winkel berechnen ----------
const berechnen = {
  1() {
    const wk = ganz(20, 70), s = ganz(3, 20), [f, geg, ges, l, formel] = aus([["sin", "hyp", "geg", s * Math.sin(grad(wk)), "Gegenkathete = Hypotenuse · sin α"], ["cos", "hyp", "an", s * Math.cos(grad(wk)), "Ankathete = Hypotenuse · cos α"], ["tan", "an", "geg", s * Math.tan(grad(wk)), "Gegenkathete = Ankathete · tan α"]]), t = { geg: "", an: "", hyp: "" }; t[geg] = `${s} cm`; t[ges] = "x";
    return {
      variante: f, auftrag: `Berechne die Seite x. ${RUNDE}`, daten: [wk, s, f].join(), bild: dreieck({ re: 2, winkel: Math.min(62, Math.max(28, wk)), seiten: [t.geg, t.an, t.hyp], mass: { 0: `${wk}°` } }), zeilen: ["x ≈ {0} cm"], ...gerundet([l]),
      fehler: [["sin", Math.sin], ["cos", Math.cos], ["tan", Math.tan]].filter(([n]) => n !== f).map(([n, g]) => nahe([s * g(grad(wk))], `Du hast mit ${n} gerechnet. Prüfe, welche Seiten zum Winkel gehören.`)).concat([nahe([s / { sin: Math.sin, cos: Math.cos, tan: Math.tan }[f](grad(wk))], "Beim Umformen: Hier wird multipliziert.")]),
      tipps: ["Benenne die gegebene und die gesuchte Seite vom Winkel aus.", `${REGEL_T}. Hier hilft: ${formel}. ${TR}`, { sin: "Hypotenuse 100 cm, α = 10°: x = 100 cm · sin 10° ≈ 17,4 cm", cos: "Hypotenuse 100 cm, α = 10°: x = 100 cm · cos 10° ≈ 98,5 cm", tan: "Ankathete 100 cm, α = 10°: x = 100 cm · tan 10° ≈ 17,6 cm" }[f]],
    };
  },
  2() {
    const a = ganz(20, 120) / 10, b = ganz(20, 120) / 10, f = ganz(0, 2), F = ["sin", "cos", "tan"], [k, h] = [Math.min(a, b), Math.max(a, b)], l = f === 0 ? inGrad(Math.asin(k / h)) : f === 1 ? inGrad(Math.acos(k / h)) : inGrad(Math.atan(a / b));
    if (l < 15 || l > 75 || h - k < 0.8) return null;
    const t = f === 0 ? [k, "", h] : f === 1 ? ["", k, h] : [a, b, ""];
    return {
      variante: F[f], auftrag: `Berechne den Winkel α. ${RUNDE}`, daten: [a, b, f].join(), bild: dreieck({ re: 2, winkel: Math.min(62, Math.max(28, l)), seiten: t.map((n) => (n === "" ? "" : `${zahl(n)} cm`)), mass: { 0: "α" } }), zeilen: ["α ≈ {0}°"], ...gerundet([l]),
      fehler: [nahe([90 - l], "Das ist der andere spitze Winkel. Prüfe, welche Seite α gegenüberliegt."), nahe([inGrad(Math.atan(k / h))], "Du hast mit tan gerechnet. Eine der Seiten ist aber die Hypotenuse."), nahe([grad(l)], TR), f === 2 && nahe([inGrad(Math.asin(Math.min(1, k / h)))], "Beide gegebenen Seiten sind Katheten. Nutze den Tangens.")].filter((x) => x && !x[0]([l])),
      tipps: ["Welche beiden Seiten kennst du, vom Winkel α aus gesehen?", `${REGEL_T}. Den Winkel liefert die Umkehrtaste, zum Beispiel tan⁻¹. ${TR}`, "Gegenkathete 10 cm, Hypotenuse 20 cm: sin α = 0,5, α = 30°"],
    };
  },
  3() {
    const art = ganz(0, 2), wk = ganz(25, 65), s = ganz(4, 18), S = Math.sin(grad(wk)), C = Math.cos(grad(wk)), T = Math.tan(grad(wk));
    const A = [
      { v: "gleichschenklig", frage: `Ein gleichschenkliges Dreieck hat ${s} cm lange Schenkel. Die Basiswinkel messen ${wk}°.`, auftrag: "Berechne die Länge der Basis.", zeile: "Basis ≈ {0} cm", l: 2 * s * C, fehler: [nahe([s * C], "Das ist die halbe Basis. Verdopple noch."), nahe([2 * s * S], "Das ist die doppelte Höhe. Die halbe Basis ist die Ankathete des Basiswinkels.")], tipps: ["Zeichne die Höhe auf die Basis ein.", "Die Höhe zerlegt das Dreieck in zwei gleiche rechtwinklige Dreiecke. Die halbe Basis ist Ankathete des Basiswinkels.", "Schenkel 100 cm, Basiswinkel 10°: Basis = 2 · 100 cm · cos 10° ≈ 197,0 cm"] },
      { v: "hypotenuse", frage: `In einem rechtwinkligen Dreieck ist die Gegenkathete des Winkels α = ${wk}° ${s} cm lang.`, auftrag: "Berechne die Länge der Hypotenuse.", zeile: "Hypotenuse ≈ {0} cm", l: s / S, fehler: [nahe([s * S], "Die Hypotenuse ist länger als die Kathete. Stelle sin α = Gegenkathete : Hypotenuse um."), nahe([s / C], "Gegeben ist die Gegenkathete. Nutze den Sinus."), nahe([s / T], "Das ist die Ankathete.")], tipps: ["Welche Funktion verbindet Gegenkathete und Hypotenuse?", `${REGEL_T}. Stelle nach der Hypotenuse um.`, "Gegenkathete 100 cm, α = 10°: Hypotenuse = 100 cm : sin 10° ≈ 575,9 cm"] },
      { v: "flaeche", frage: `Ein rechtwinkliges Dreieck hat eine ${s} cm lange Kathete. Der Winkel zwischen ihr und der Hypotenuse misst ${wk}°.`, auftrag: "Berechne den Flächeninhalt.", zeile: "A ≈ {0} cm²", l: (s * s * T) / 2, fehler: [nahe([s * s * T], "Halbiere noch: Ein rechtwinkliges Dreieck ist ein halbes Rechteck."), nahe([s * T], "Das ist die andere Kathete. Berechne damit den Flächeninhalt."), nahe([(s * s * S) / 2], "Die andere Kathete berechnest du mit dem Tangens.")], tipps: ["Welche zwei Längen brauchst du für den Flächeninhalt?", `Die andere Kathete ist die Gegenkathete des Winkels: s · tan α. Dann gilt A = ${bruch(1, 2)} · Kathete₁ · Kathete₂.`, "Kathete 100 cm, Winkel 10°: andere Kathete ≈ 17,63 cm, A ≈ 881,6 cm²"] },
    ][art];
    return { variante: A.v, auftrag: `${A.auftrag} ${RUNDE}`, frage: A.frage, zeilen: [A.zeile], ...gerundet([A.l]), fehler: A.fehler.filter(([g]) => !g([A.l])), tipps: A.tipps };
  },
};

// ---------- Fernkampf: Sachaufgaben ----------
const sach = {
  1() {
    const art = ganz(0, 2), [a, h, l] = tripel(art ? 26 : 10), F = [[`Eine ${zahl(l)} m lange Leiter lehnt an der Mauer. Unten steht sie ${zahl(a)} m von der Mauer entfernt.`, "Wie hoch reicht die Leiter?", h, "k"], [`Ein Mast ist ${zahl(h)} m hoch. Ein Seil führt von der Spitze zu einem Haken, der ${zahl(a)} m vom Fuß des Mastes entfernt im Boden steckt.`, "Wie lang ist das Seil?", l, "h"], [`Ein Boot fährt ${zahl(a)} km nach Osten und dann ${zahl(h)} km nach Norden.`, "Wie weit ist es vom Start entfernt?", l, "h"]][art];
    if (art < 2 && a > h) return null;
    return {
      variante: String(art), auftrag: F[1], frage: F[0], zeilen: [`{0} ${art === 2 ? "km" : "m"}`], loesung: [F[2]], fehler: F[3] === "k" ? fehlerKat(l, a) : fehlerHyp(a, h),
      tipps: ["Mache eine Skizze. Wo ist der rechte Winkel?", REGEL_P, F[3] === "k" ? "Leiter 5,2 m, Abstand 2 m: Höhe 4,8 m" : "Katheten 20 m und 48 m: Hypotenuse 52 m"],
    };
  },
  2() {
    if (Math.random() < 0.5) {
      const p = ganz(4, 32), l = inGrad(Math.atan(p / 100));
      return {
        variante: "steigung", auftrag: `Berechne den Steigungswinkel der Straße. ${RUNDE}`, frage: `Das Schild am Straßenrand zeigt ${p} % Steigung.`, zeilen: ["α ≈ {0}°"], ...gerundet([l]),
        fehler: [bei([p], "Prozent und Grad sind verschiedene Maße. Nutze den Tangens."), nahe([Math.tan(grad(p))], "Gegeben ist der Tangens, gesucht der Winkel. Nutze die Umkehrtaste."), nahe([90 - l], "Prüfe, welche Seite dem Steigungswinkel gegenüberliegt."), bei([rund(p * 0.9)], "100 % Steigung sind 45°, nicht 90°.")].filter(([g]) => !g([l])),
        tipps: ["Was bedeutet die Prozentangabe für 100 m waagrechte Strecke?", `Steigung = tan α = ${bruch("Höhenunterschied", "waagrechte Strecke")}`, "100 % Steigung: tan α = 1, α = 45°"],
      };
    }
    const h = ganz(4, 18) / 10, wk = ganz(4, 12), l = h / Math.sin(grad(wk));
    return {
      variante: "rampe", auftrag: `Wie lang ist die Rampe? ${RUNDE}`, frage: `Eine Rampe überwindet ${zahl(h)} m Höhe. Ihr Steigungswinkel beträgt ${wk}°.`, zeilen: ["{0} m"], ...gerundet([l]),
      fehler: [nahe([h * Math.sin(grad(wk))], "Die Rampe ist länger als die Höhe. Stelle die Gleichung nach der Hypotenuse um."), nahe([h / Math.cos(grad(wk))], "Die Höhe liegt dem Winkel gegenüber. Nutze den Sinus.")],
      tipps: ["Die Rampe ist die Hypotenuse. Welche Seite ist die Höhe?", `sin α = ${bruch("Höhe", "Länge der Rampe")}. ${TR}`, "Höhe 2 m, Winkel 20°: 2 m : sin 20° ≈ 5,8 m"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const e = ganz(15, 80), wk = ganz(20, 60), auge = aus([1.5, 1.6, 1.7]), l = e * Math.tan(grad(wk)) + auge;
      return {
        variante: "turm", auftrag: `Wie hoch ist der Turm? ${RUNDE}`, frage: `Tim steht ${e} m vor einem Turm und sieht die Spitze unter einem Höhenwinkel von ${wk}°. Seine Augenhöhe ist ${zahl(auge)} m.`, zeilen: ["{0} m"], ...gerundet([l]),
        fehler: [nahe([l - auge], "Die Augenhöhe fehlt noch."), nahe([e * Math.sin(grad(wk)) + auge], "Die Entfernung ist die Ankathete. Nutze den Tangens."), nahe([e / Math.tan(grad(wk)) + auge], "Die Höhe liegt dem Winkel gegenüber: Multipliziere mit dem Tangens.")].filter(([g]) => !g([l])),
        tipps: ["Mache eine Skizze. Wo beginnt der Höhenwinkel, am Boden oder am Auge?", `tan α = ${bruch("Höhe über dem Auge", "Entfernung")}. Am Ende kommt die Augenhöhe dazu. ${TR}`, "100 m, 10°, Augenhöhe 1,8 m: 100 m · tan 10° + 1,8 m ≈ 19,4 m"],
      };
    }
    const h = ganz(20, 60), a = ganz(25, 45), b = ganz(a + 10, 75), x = h / Math.tan(grad(a)), y = h / Math.tan(grad(b)), l = x - y;
    return {
      variante: "fluss", auftrag: `Wie breit ist der Fluss? ${RUNDE}`, frage: `Mia steht auf einem ${h} m hohen Turm am Fluss. Das nahe Ufer sieht sie unter dem Tiefenwinkel ${b}°, das ferne Ufer unter ${a}°. Beide Winkel sind zur Waagrechten gemessen.`, zeilen: ["{0} m"], ...gerundet([l]),
      fehler: [nahe([x], "Das ist die Entfernung zum fernen Ufer. Ziehe die Entfernung zum nahen Ufer ab."), nahe([y], "Das ist die Entfernung zum nahen Ufer."), nahe([h * (Math.tan(grad(b)) - Math.tan(grad(a)))], "Die Höhe ist die Gegenkathete. Teile sie durch den Tangens."), nahe([h / Math.tan(grad(b - a))], "Rechne mit beiden Winkeln einzeln.")].filter(([g]) => !g([l])),
      tipps: ["Wie weit sind das nahe und das ferne Ufer vom Fuß des Turms entfernt?", `Der Tiefenwinkel kommt unten am Ufer wieder vor. Es gilt: Entfernung = ${bruch("h", "tan α")}. Bilde dann den Unterschied.`, "h = 100 m, 80° und 20°: 100 m : tan 20° − 100 m : tan 80° ≈ 274,7 m − 17,6 m = 257,1 m"],
    };
  },
};

const typen = (g) => themaTypen({ holzfaeller: ["Satz des Pythagoras erkennen", erkennen], steinbruch: ["Seiten im rechtwinkligen Dreieck", seiten], feld: ["Strecken in ebenen Figuren", figuren], muehle: ["Strecken im Koordinatensystem", koordinaten(g)], baeckerei: ["Strecken im Raum", raum], turm: ["Sinus, Kosinus und Tangens", quotienten], wache: ["Seiten und Winkel berechnen", berechnen], werfer: ["Leitern, Rampen und Türme", sach] });
const TYPEN = { I: typen("I"), "II/III": typen("II/III") };
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
