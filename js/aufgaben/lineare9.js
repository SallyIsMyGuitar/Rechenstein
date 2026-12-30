// Aufgabenvorlagen zum Lernbereich „Lineare Funktionen“ (Klasse 9, nur WPFG II/III).
// WPFG I behandelt Geraden y = mx + t schon in Klasse 8, die Vorlagen dafür stehen in funktionen.js.
import { ganz, aus, zahl, klammer, bruch, punkt } from "./satz.js";
import { auswahl, bei, einordnen, halb, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { aufstellenI, geradenI, gl, lageI, sachI, steigung, steigungen, wert } from "./funktionen.js";
import { linear, summe } from "./terme.js";
import { gitter } from "./zeichnung.js";

const VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";
const REGEL_MT = "In y = mx + t ist m die Steigung und t der y-Achsenabschnitt.";

// ---------- Steinbruch: Punkte und Schnittpunkte mit den Achsen ----------
const punkte = {
  1() {
    const m = nichtNull(-5, 5), t = nichtNull(-9, 9), x = nichtNull(-6, 6), ja = Math.random() < 0.5, y = m * x + t, z = ja ? y : aus([-m * x + t, m * x - t, y + 1, y - 2, m * x]), g = `${zahl(m)} · ${klammer(x)} ${t < 0 ? "−" : "+"} ${Math.abs(t)} = ${zahl(y)}`;
    if (!ja && z === y) return null;
    return einordnen({
      variante: ja ? "ja" : "nein", auftrag: "Liegt der Punkt P auf der Geraden g?", zeilen: [`g: y = ${linear(m, t)}, ${punkt("P", x, z)}`], antworten: [["P liegt auf g", g], ["P liegt nicht auf g", g]], richtig: ja ? 0 : 1,
      tipps: ["Setze die x-Koordinate von P in die Gleichung ein.", "P liegt auf g, wenn seine Koordinaten die Gleichung erfüllen.", "y = 7x − 20, P(10|50): 7 · 10 − 20 = 50, P liegt auf g"],
    });
  },
  2() {
    const m = aus([2, 3, 4, 5, -2, -3, -4, -5, 0.5, -0.5, 1.5, -1.5]), x0 = nichtNull(-8, 8), t = rund(-m * x0);
    if (x0 === t || !Number.isInteger(t)) return null;
    return {
      auftrag: "Berechne die Schnittpunkte der Geraden mit den Achsen.", zeilen: [`g: y = ${linear(m, t)}`, `mit der x-Achse: ${punkt("N", "{0}", "0")}`, `mit der y-Achse: ${punkt("T", "0", "{1}")}`], loesung: [x0, t],
      fehler: [bei([t, x0], "Du hast die Schnittpunkte vertauscht."), bei([-x0, null], "Prüfe das Vorzeichen beim Umformen."), halb(0, [x0, t], "Die Nullstelle stimmt. Für die y-Achse setzt du x = 0 ein."), halb(1, [x0, t], "Der Schnittpunkt mit der y-Achse stimmt. Für die x-Achse setzt du y = 0 ein.")],
      tipps: ["Welche Koordinate ist auf der x-Achse immer 0?", "Schnittpunkt mit der x-Achse: y = 0 setzen und nach x auflösen (Nullstelle). Mit der y-Achse: x = 0 setzen, das ergibt t.", "y = 7x − 140: 0 = 7x − 140; x = 20, also N(20|0) und T(0|−140)"],
    };
  },
  3() {
    const x0 = nichtNull(-9, 9), t = nichtNull(-9, 9), m = rund(-t / x0), A = Math.abs(x0 * t) / 2;
    if (!Number.isInteger(m * 4) || Math.abs(x0) < 2 || Math.abs(t) < 2) return null;
    return {
      auftrag: "Die Gerade g und die beiden Achsen begrenzen ein Dreieck. Berechne seinen Flächeninhalt (in FE).", zeilen: [`g: y = ${linear(m, t)}`, "A = {0} FE"], loesung: [A],
      fehler: [bei([2 * A], "Das Dreieck ist halb so groß wie das Rechteck: A = ½ · g · h"), bei([-A], "Ein Flächeninhalt ist nicht negativ. Rechne mit den Längen."), bei([rund(Math.abs(m * t) / 2)], "Die zweite Seite ist die Nullstelle, nicht die Steigung.")].filter(([f]) => !f([A])),
      tipps: ["Wo schneidet g die Achsen?", "Die Achsenabschnitte sind die Katheten eines rechtwinkligen Dreiecks: A = ½ · Kathete · Kathete", "y = −2x + 40: Schnittpunkte (20|0) und (0|40), A = ½ · 20 · 40 = 400"],
    };
  },
};

// ---------- Feld: Steigung ----------
const steigen = {
  ...steigungen,
  3() {
    const m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [2, 5]]), v = wert(m), k = nichtNull(-3, 3), xa = ganz(-6, 6), ya = ganz(-8, 8), xb = xa + k * m[1], yb = rund(ya + v * k * m[1]), y = Math.random() < 0.5;
    if (Math.abs(yb) > 15 || !xa && !ya) return null;
    const l = y ? yb : xb;
    return {
      variante: y ? "y" : "x", auftrag: "Berechne die fehlende Koordinate. Die Gerade AB hat die Steigung m.", zeilen: [`m = ${m[1] === 1 ? zahl(m[0]) : `${m[0] < 0 ? "−" : ""}${bruch(Math.abs(m[0]), m[1])}`}, ${punkt("A", xa, ya)}`, y ? punkt("B", xb, "{0}") : punkt("B", "{0}", yb)], loesung: [l],
      fehler: (y ? [bei([rund(v * k * m[1])], "So groß ist der Unterschied in y. Addiere noch die y-Koordinate von A."), bei([rund(ya - v * k * m[1])], "Prüfe das Vorzeichen des Unterschieds."), bei([rund(v * xb)], "Die Gerade verläuft nicht durch den Ursprung. Rechne von A aus.")] : [bei([k * m[1]], "So groß ist der Unterschied in x. Addiere noch die x-Koordinate von A."), bei([xa - k * m[1]], "Prüfe das Vorzeichen des Unterschieds."), bei([rund(xa + (yb - ya) * v)], "Teile den Unterschied in y durch m.")]).filter(([f]) => !f([l])),
      tipps: ["Wie groß ist der bekannte Unterschied der Koordinaten?", `m = ${bruch("y<sub>B</sub> − y<sub>A</sub>", "x<sub>B</sub> − x<sub>A</sub>")}. Setze alles Bekannte ein und löse auf.`, "m = 7, A(10|50), B(12|y): 7 = (y − 50) : 2; y = 64"],
    };
  },
};

// ---------- Bäckerei: besondere Geraden ----------
const REGEL_B = "Parallele zur x-Achse: y = t, Steigung 0. Parallele zur y-Achse: x = a. Sie hat keine Steigung und ist kein Graph einer Funktion.";
const besondere = {
  1() {
    const a = nichtNull(-4, 4), quer = Math.random() < 0.5, e = quer ? "y" : "x", o = quer ? "x" : "y";
    return auswahl({
      variante: quer ? "x" : "y", auftrag: "Welche Gleichung hat die Gerade?", daten: `${quer}${a}`, bild: gitter({ linien: [{ zug: quer ? [[-5, a], [5, a]] : [[a, -5], [a, 5]] }] }), richtig: `${e} = ${zahl(a)}`,
      falsch: [[`${o} = ${zahl(a)}`, quer ? "Alle Punkte haben dieselbe y-Koordinate." : "Alle Punkte haben dieselbe x-Koordinate."], [`${e} = ${zahl(-a)}`, VORZ], [`y = ${linear(a, 0)}`, "Diese Gerade verläuft schräg durch den Ursprung."]],
      tipps: ["Welche Koordinate ist bei allen Punkten der Geraden gleich?", REGEL_B, "Gerade durch (7|1) und (7|2): x = 7"],
    });
  },
  2() {
    const x = nichtNull(-9, 9), y = nichtNull(-9, 9), quer = Math.random() < 0.5;
    if (Math.abs(x) === Math.abs(y)) return null;
    const [e, l, o, f] = quer ? ["y", y, "x", x] : ["x", x, "y", y];
    return auswahl({
      variante: quer ? "x" : "y", auftrag: `Welche Gerade verläuft durch P und ist parallel zur ${quer ? "x" : "y"}-Achse?`, zeilen: [punkt("P", x, y)], richtig: `${e} = ${zahl(l)}`,
      falsch: [[`${o} = ${zahl(f)}`, `Diese Gerade verläuft durch P, ist aber parallel zur ${quer ? "y" : "x"}-Achse.`], [`${e} = ${zahl(f)}`, "Du hast die Koordinaten von P vertauscht."], [`${e} = ${zahl(-l)}`, VORZ], [`y = ${linear(x, y)}`, "Diese Gerade verläuft schräg."]],
      tipps: ["Skizziere den Punkt und die Gerade. Welche Koordinate bleibt gleich?", REGEL_B, "P(20|30): y = 30 ist parallel zur x-Achse, x = 20 parallel zur y-Achse"],
    });
  },
  3() {
    const [a, b, c, d] = [nichtNull(-6, 6), nichtNull(-6, 6), nichtNull(-6, 6), nichtNull(-6, 6)], recht = Math.random() < 0.5;
    if (a === b || c === d) return null;
    if (recht) return {
      variante: "flaeche", auftrag: "Die vier Geraden begrenzen ein Rechteck. Berechne seinen Flächeninhalt (in FE).", zeilen: [`x = ${zahl(a)}, x = ${zahl(b)}, y = ${zahl(c)}, y = ${zahl(d)}`, "A = {0} FE"], loesung: [Math.abs((a - b) * (c - d))],
      fehler: [bei([Math.abs((a + b) * (c + d))], "Die Seitenlängen sind die Abstände der Geraden. Achte auf negative Zahlen."), bei([2 * (Math.abs(a - b) + Math.abs(c - d))], "Das ist der Umfang."), bei([-Math.abs((a - b) * (c - d))], "Ein Flächeninhalt ist nicht negativ.")].filter(([f]) => !f([Math.abs((a - b) * (c - d))])),
      tipps: ["Wie weit sind die parallelen Geraden voneinander entfernt?", "Der Abstand von x = a und x = b ist der Unterschied der beiden Zahlen.", "x = −10, x = 20, y = 5, y = 15: 30 · 10 = 300 FE"],
    };
    const m = nichtNull(-4, 4), t = nichtNull(-8, 8), y = m * a + t;
    if (a === y) return null;
    return {
      variante: "schnitt", auftrag: "Berechne den Schnittpunkt S der beiden Geraden.", zeilen: [`g: y = ${linear(m, t)}, h: x = ${zahl(a)}`, punkt("S", "{0}", "{1}")], loesung: [a, y],
      fehler: [bei([y, a], "Du hast die Koordinaten vertauscht."), bei([a, t], "t gehört zu x = 0. Setze die x-Koordinate ein."), halb(0, [a, y], "Die x-Koordinate stimmt. Setze sie in die Gleichung von g ein.")],
      tipps: ["Was weißt du über alle Punkte auf h?", "Auf h ist die x-Koordinate immer gleich. Setze sie in die Gleichung von g ein.", "g: y = 7x − 20, h: x = 10: S(10|50)"],
    };
  },
};

// ---------- Nahkampf: Gleichungen umformen und Aussagen prüfen ----------
const umformen = {
  1() {
    const W = ["Alle Geraden y = 3x + t sind zueinander parallel.", "Alle Geraden y = mx + 2 verlaufen durch den Punkt (0|2).", "Die Gerade y = 4 ist parallel zur x-Achse.", "Die Gerade x = 4 ist kein Graph einer Funktion.", "Ist m negativ, fällt die Gerade.", "Die Gerade y = 5x verläuft durch den Ursprung.", "Der Graph einer linearen Funktion ist eine Gerade."], F = [["Je größer t ist, desto steiler ist die Gerade.", "t verschiebt die Gerade nur. Für die Steilheit ist m zuständig."], ["Die Geraden y = 2x + 1 und y = −2x + 1 sind parallel.", "Parallele Geraden haben dieselbe Steigung."], ["Die Gerade y = 3x − 5 schneidet die y-Achse bei 5.", "Der Schnittpunkt ist (0|−5)."], ["Jede Gerade ist der Graph einer Funktion.", "Parallelen zur y-Achse sind keine Graphen einer Funktion."], ["Die Gerade y = 4 hat die Steigung 4.", "Sie ist parallel zur x-Achse, also ist die Steigung 0."], ["Die Nullstelle von y = 2x + 6 ist 6.", "Für die Nullstelle gilt y = 0, also x = −3."]];
    return auswahl({ auftrag: "Welche Aussage über Geraden ist wahr?", richtig: aus(W), falsch: F, hoechstens: 2, tipps: ["Mach dir zu jeder Aussage eine Skizze.", `${REGEL_MT} ${REGEL_B}`, "„Die Gerade y = −x fällt von links nach rechts“ ist wahr"] });
  },
  2() {
    const b = aus([1, 2, 3, 4, 5]), m = nichtNull(-5, 5), t = nichtNull(-7, 7), a = -m * b, c = t * b, null0 = Math.random() < 0.5;
    if (m === t || Math.abs(a) > 20) return null;
    return {
      variante: null0 ? "null" : "c", auftrag: "Bringe die Gleichung auf die Normalform y = mx + t.", zeilen: [null0 ? `${summe([a, "x"], [b, "y"], [-c, ""])} = 0` : `${summe([a, "x"], [b, "y"])} = ${zahl(c)}`, "m = {0}, t = {1}"], loesung: [m, t],
      fehler: [bei([-m, t], "Wechselt x die Seite, wechselt das Vorzeichen."), bei([m, -t], "Prüfe das Vorzeichen von t."), bei([t, m], "Du hast m und t vertauscht."), b > 1 && bei([m * b, t * b], "Teile noch durch den Faktor vor y."), b > 1 && bei([m, t * b], "Teile jedes Glied durch den Faktor vor y."), halb(0, [m, t], "m stimmt. Prüfe t."), halb(1, [m, t], "t stimmt. Prüfe m.")].filter((f) => f && !f[0]([m, t])),
      tipps: ["Bringe zuerst das Glied mit y allein auf eine Seite.", "Teile danach jedes Glied durch den Faktor vor y.", "−70x + 10y − 200 = 0: 10y = 70x + 200; y = 7x + 20"],
    };
  },
  3() {
    const m = nichtNull(-5, 5), x = nichtNull(-5, 5), t = nichtNull(-8, 8), y = m * x + t, q = ganz(-6, 6);
    if (Math.random() < 0.5) {
      if (Math.abs(m) < 2 || m === t) return null;
      return {
        variante: "buendel", auftrag: "Für welches m verläuft die Gerade durch P?", zeilen: [`g(m): y = mx ${t < 0 ? "−" : "+"} ${Math.abs(t)}, ${punkt("P", x, y)}`, "m = {0}"], loesung: [m],
        fehler: [bei([-m], VORZ), bei([rund((y + t) / x)], "Beim Umformen stimmt ein Rechenzeichen nicht."), bei([rund(y / x)], "Berücksichtige auch t."), bei([y - t], "Teile noch durch die x-Koordinate.")].filter(([f]) => !f([m])),
        tipps: ["Was haben alle Geraden des Büschels gemeinsam?", "Alle Geraden verlaufen durch (0|t). Setze P ein und löse nach m auf.", "y = mx − 20, P(10|50): 50 = 10m − 20; m = 7"],
      };
    }
    if (q === y) return null;
    const v = [2, 3, 4][ganz(0, 2)], c = v * t;
    return einordnen({
      variante: "lage", auftrag: "Wie liegen die beiden Geraden zueinander?", zeilen: (() => { const art = Math.abs(q) % 3, k = Math.abs(m) > 1 ? m : m * 2; return [`g: ${gl([k, 1], t)}`, art === 0 ? `h: ${summe([-v * k, "x"], [v, "y"])} = ${zahl(c + v)}` : art === 1 ? `h: ${summe([k > 0 ? 1 : -1, "x"], [Math.abs(k), "y"])} = ${zahl(c)}` : `h: ${summe([v * k, "x"], [v, "y"])} = ${zahl(c)}`]; })(),
      antworten: [["parallel", "Löse h nach y auf und vergleiche die Steigungen: Sie sind gleich."], ["orthogonal", "Löse h nach y auf: Das Produkt der Steigungen ist −1."], ["weder noch", "Löse h nach y auf: Die Steigungen haben verschiedene Vorzeichen, aber gleichen Betrag."]].map(([a, g], i, l) => [a, l[Math.abs(q) % 3][1]]), richtig: Math.abs(q) % 3,
      tipps: ["Löse die Gleichung von h nach y auf.", "Parallel: gleiche Steigung. Orthogonal: Das Produkt der Steigungen ist −1.", "g: y = 7x, h: −14x + 2y = 6: h: y = 7x + 3, also parallel"],
    });
  },
};

const THEMA = themaTypen({ holzfaeller: ["Geraden y = mx + t", geradenI], steinbruch: ["Punkte und Achsenschnittpunkte", punkte], feld: ["Steigung", steigen], muehle: ["Geradengleichungen aufstellen", aufstellenI], baeckerei: ["Parallelen zu den Achsen", besondere], turm: ["Parallele und orthogonale Geraden", lageI], wache: ["Gleichungen umformen und Aussagen prüfen", umformen], werfer: ["Sachaufgaben und Flächeninhalte", sachI] });
export const typenFuer = () => THEMA;
