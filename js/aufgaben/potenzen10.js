// Aufgabenvorlagen zum Lernbereich „Potenzen und Potenzfunktionen“ (Klasse 10, nur WPFG I).
// Rationale Exponenten, Wurzeln, Potenzgleichungen, Graphen zu y = a(x + b)^c + d und Umkehrfunktionen.
import { ganz, aus, mischen, zahl, bruch, hoch, punkt, vek, pfeil, inKlammern, klammer } from "./satz.js";
import { auswahl, bei, einordnen, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { gitter } from "./zeichnung.js";
import { alsBruch, beliebig, bruchText, BRUCHFELD, faktor, kuerzen, kurven, pm, verschoben, wurzel } from "./zehn.js";

const VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";
const BER = [-5, 5, -5, 5];
const potenz = (z, n = 1, basis = "x") => { const [a, b] = kuerzen(z, n); return a === b ? basis : hoch(basis, bruchText(a, b)); };

// ---------- Holzfäller: Potenzwerte ----------
const REGEL_RAT = `${hoch("a", bruch("m", "n"))} = ${wurzel(hoch("a", "m"), "n")} = (${wurzel("a", "n")})<sup>m</sup>. Ein negativer Exponent bedeutet den Kehrwert.`;
const BASEN = [[2, [2, 3, 4, 5, 6]], [3, [2, 3, 4]], [4, [2, 3]], [5, [2, 3]], [10, [2, 3, 4]]];
const werte = {
  1() {
    const [w, l] = aus([...BASEN, [6, [2]], [7, [2]], [9, [2]]]), n = aus(l), a = w ** n;
    return {
      auftrag: "Berechne im Kopf.", zeilen: [`${hoch(a, bruch(1, n))} = {0}`], loesung: [w],
      fehler: [bei([rund(a / n)], `Hoch ${bruch(1, n)} heißt ${n === 2 ? "Quadratwurzel" : `${n}-te Wurzel`}, nicht geteilt durch ${n}.`), bei([a ** n], "Das ist die Umkehrung. Gesucht ist die Wurzel."), n > 2 && w ** (n / 2) % 1 === 0 && bei([w ** (n / 2)], `Das ist die Quadratwurzel. Gesucht ist die ${n}-te Wurzel.`)].filter(Boolean),
      tipps: [`Welche Zahl ergibt hoch ${n} genau ${zahl(a)}?`, REGEL_RAT, `${hoch(343, bruch(1, 3))} = 7, denn 7³ = 343`],
    };
  },
  2() {
    const [w, l] = aus(BASEN), n = aus(l), m = ganz(2, 5), a = w ** n;
    if (kuerzen(m, n)[1] !== n || w ** m > 3200) return null;
    return {
      auftrag: "Berechne ohne Taschenrechner.", zeilen: [`${hoch(a, bruch(m, n))} = {0}`], loesung: [w ** m],
      fehler: [bei([w], `Das ist erst die ${n}-te Wurzel. Potenziere noch mit ${m}.`), bei([rund((a * m) / n)], "Der Exponent ist kein Faktor."), bei([w * m], `Potenziere mit ${m}, statt zu multiplizieren.`), bei([a ** m], `Ziehe noch die ${n}-te Wurzel.`)],
      tipps: ["Was bedeutet der Nenner des Exponenten, was der Zähler?", `${REGEL_RAT} Ziehe zuerst die Wurzel, dann bleiben die Zahlen klein.`, `${hoch(343, bruch(2, 3))} = 7² = 49`],
    };
  },
  3() {
    const [w, l] = aus([[2, [2, 3, 4, 5]], [4, [2, 3]], [5, [2, 3]], [10, [2, 3]]]), n = aus(l), m = ganz(1, 4), a = w ** n, v = rund(w ** -m);
    if (kuerzen(m, n)[1] !== n || w ** m > 1000 || String(v).length > 8) return null;
    const kehr = Math.random() < 0.35;
    return {
      variante: kehr ? "bruch" : "negativ", auftrag: "Berechne ohne Taschenrechner.", zeilen: [`${kehr ? `${inKlammern(1, a)}<sup>${`−${bruch(m, n)}`}</sup>` : hoch(a, `−${bruch(m, n)}`)} = {0}`], loesung: [kehr ? w ** m : v],
      fehler: [bei([kehr ? v : w ** m], "Prüfe, was das Minus im Exponenten bewirkt: Es bedeutet den Kehrwert."), bei([-(w ** m)], "Ein negativer Exponent macht das Ergebnis nicht negativ."), bei([-v], "Ein negativer Exponent macht das Ergebnis nicht negativ."), bei([rund(1 / w)], `Potenziere noch mit ${m}.`)].map(([f, h]) => [(x) => x[0] !== (kehr ? w ** m : v) && f(x), h]),
      tipps: ["Bilde zuerst den Kehrwert, dann ist der Exponent positiv.", REGEL_RAT, `${hoch(400, `−${bruch(1, 2)}`)} = 1 : 20 = 0,05`],
    };
  },
};

// ---------- Steinbruch: Wurzel und Potenz ----------
const schreibweisen = {
  1() {
    const n = ganz(3, 9), m = ganz(1, 8), b = aus(["x", "a", "y"]);
    if (kuerzen(m, n)[1] !== n) return null;
    return alsBruch({
      auftrag: "Schreibe die Wurzel als Potenz. Ergänze den Exponenten.", zeilen: [`${wurzel(m === 1 ? b : hoch(b, m), n)} = ${hoch(b, BRUCHFELD)}`], z: m, n, irrtum: [[n, m, "Du hast vertauscht: Der Wurzelexponent steht im Nenner."], [m - n, 1, "Der Exponent ist ein Bruch, keine Differenz."]].filter((f) => f[0] * n !== m * f[1]),
      tipps: ["Wohin gehört der Wurzelexponent: Zähler oder Nenner?", REGEL_RAT, `${wurzel(hoch("x", 11), 12)} = ${hoch("x", bruch(11, 12))}`],
    });
  },
  2() {
    const n = ganz(2, 7), m = ganz(1, 7), b = aus(["x", "a", "y"]), W = (p, q, neg) => (neg ? bruch(1, wurzel(p === 1 ? b : hoch(b, p), q)) : wurzel(p === 1 ? b : hoch(b, p), q)), P = (p, q, neg) => hoch(b, `${neg ? "−" : ""}${bruch(p, q)}`);
    if (m === n || m === 1 || kuerzen(m, n)[1] !== n) return null;
    const hin = Math.random() < 0.5, F = hin ? P : W;
    return auswahl({
      variante: hin ? "potenz" : "wurzel", auftrag: hin ? "Welche Potenz ist gleich?" : "Welcher Wurzelterm ist gleich?", zeilen: [hin ? W(m, n, true) : P(m, n, true)], richtig: F(m, n, true),
      falsch: [[F(m, n, false), "Der Kehrwert gehört zum negativen Exponenten."], [F(n, m, true), "Du hast Wurzelexponent und Exponent vertauscht."], [hin ? hoch(b, `−${m * n}`) : bruch(1, hoch(wurzel(b, m), n)), hin ? "Teile die Exponenten, statt zu multiplizieren." : "Der Nenner des Exponenten ist der Wurzelexponent."]],
      tipps: ["Was bedeutet das Minus im Exponenten? Was bedeutet der Nenner?", REGEL_RAT, `${hoch("x", `−${bruch(11, 12)}`)} = ${bruch(1, wurzel(hoch("x", 11), 12))}`],
    });
  },
  3() {
    const a = ganz(2, 5), b = ganz(2, 5), art = ganz(0, 2), v = aus(["x", "a", "y"]);
    if (a === b) return null;
    const [t, z, n, i] = [[wurzel(wurzel(v, b), a), 1, a * b, [1, a + b, "Bei einer Wurzel aus einer Wurzel werden die Exponenten multipliziert."]], [`${wurzel(v, a)} · ${wurzel(v, b)}`, a + b, a * b, [1, a * b, "Beim Multiplizieren von Potenzen werden die Exponenten addiert."]], [`${v} · ${wurzel(v, a)}`, a + 1, a, [1, a, `Vergiss den Faktor ${v} nicht: ${v} = ${v}<sup>1</sup>`]]][art];
    return alsBruch({
      variante: ["doppelt", "produkt", "faktor"][art], auftrag: "Schreibe als eine Potenz. Ergänze den Exponenten.", zeilen: [`${t} = ${hoch(v, BRUCHFELD)}`], z, n, irrtum: [i, art === 1 ? [2, a + b, "Brüche werden mit dem Hauptnenner addiert."] : [n, z, "Zähler und Nenner sind vertauscht."]].filter((f) => f[0] * n !== z * f[1]),
      tipps: ["Schreibe zuerst jede Wurzel als Potenz.", `${REGEL_RAT} Beim Multiplizieren werden die Exponenten addiert, beim Potenzieren multipliziert.`, `${wurzel("x", 6)} · ${wurzel("x", 7)} = ${hoch("x", `${bruch(1, 6)} + ${bruch(1, 7)}`)} = ${hoch("x", bruch(13, 42))}`],
    });
  },
};

// ---------- Feld: Potenzgesetze ----------
const REGEL_PG = `${hoch("a", "r")} · ${hoch("a", "s")} = ${hoch("a", "r + s")}, ${hoch("a", "r")} : ${hoch("a", "s")} = ${hoch("a", "r − s")}, (${hoch("a", "r")})<sup>s</sup> = ${hoch("a", "r · s")}`;
const gesetze = {
  1() {
    const r = nichtNull(-9, 9), s = nichtNull(-9, 9), mal = Math.random() < 0.5, l = mal ? r + s : r - s, v = aus(["x", "a", "b"]);
    if (!l || r === s || r === 1 || s === 1) return null;
    return {
      variante: mal ? "mal" : "durch", auftrag: "Fasse zu einer Potenz zusammen.", zeilen: [`${hoch(v, r)} ${mal ? "·" : ":"} ${hoch(v, s)} = ${hoch(v, "{0}")}`], loesung: [l],
      fehler: [bei([mal ? r - s : r + s], mal ? "Beim Multiplizieren werden die Exponenten addiert." : "Beim Dividieren werden die Exponenten subtrahiert."), bei([r * s], "Exponenten werden nur beim Potenzieren einer Potenz multipliziert."), bei([-l], VORZ)],
      tipps: ["Welches Potenzgesetz passt bei gleicher Basis?", REGEL_PG, `${hoch("x", -12)} · ${hoch("x", 20)} = ${hoch("x", 8)}`],
    };
  },
  2() {
    const r = nichtNull(-14, 14) / 4, s = nichtNull(-14, 14) / 4, art = ganz(0, 1), l = art ? r - s : r + s, v = aus(["x", "a", "b"]);
    if (!l || r === s || Number.isInteger(r) && Number.isInteger(s) || r === 1 || s === 1) return null;
    return {
      variante: art ? "durch" : "mal", auftrag: "Fasse zu einer Potenz zusammen.", zeilen: [`${hoch(v, r)} ${art ? ":" : "·"} ${hoch(v, s)} = ${hoch(v, "{0}")}`], loesung: [l],
      fehler: [bei([art ? r + s : r - s], art ? "Beim Dividieren werden die Exponenten subtrahiert." : "Beim Multiplizieren werden die Exponenten addiert."), bei([rund(r * s)], "Exponenten werden nur beim Potenzieren einer Potenz multipliziert."), bei([-l], VORZ)],
      tipps: ["Die Potenzgesetze gelten auch für Dezimalzahlen im Exponenten.", REGEL_PG, `${hoch("x", 4.5)} : ${hoch("x", -0.7)} = ${hoch("x", 5.2)}`],
    };
  },
  3() {
    const a = nichtNull(-6, 6), b = nichtNull(-6, 6), n = aus([2, 4, 5]), k = aus([2, 3, 4, 6]), l = rund((a / n) * k + b), v = aus(["x", "a", "b"]);
    if (k === n || !l || a % n === 0 || !Number.isInteger(rund(l * 100)) || Math.abs(b) < 2) return null;
    return {
      auftrag: "Fasse zu einer Potenz zusammen.", zeilen: [`(${hoch(v, a / n)})<sup>${k}</sup> · ${hoch(v, b)} = ${hoch(v, "{0}")}`], loesung: [l],
      fehler: [bei([rund(a / n + k + b)], "Beim Potenzieren einer Potenz werden die Exponenten multipliziert."), bei([rund((a / n) * k * b)], "Im zweiten Schritt wird multipliziert. Dabei werden die Exponenten addiert."), bei([rund((a / n) * k)], `Der Faktor ${v}<sup>${zahl(b)}</sup> fehlt noch.`), bei([-l], VORZ)],
      tipps: ["Löse zuerst die Klammer auf.", REGEL_PG, `(${hoch("x", 0.7)})<sup>10</sup> · ${hoch("x", -9)} = ${hoch("x", 7)} · ${hoch("x", -9)} = ${hoch("x", -2)}`],
    };
  },
};

// ---------- Mühle: Potenzgleichungen ----------
const REGEL_GL = "xⁿ = a: Bei ungeradem n gibt es genau eine Lösung. Bei geradem n und a > 0 gibt es zwei Lösungen, bei a < 0 keine.";
const gleichungen = {
  1() {
    const n = aus([3, 3, 5]), x = n === 3 ? nichtNull(-10, 10) : nichtNull(-4, 4), a = x ** n;
    if (Math.abs(x) === 1) return null;
    return {
      auftrag: "Löse die Gleichung (G = ℝ).", zeilen: [`${hoch("x", n)} = ${zahl(a)}`, "x = {0}"], loesung: [x],
      fehler: [bei([-x], "Setze deine Zahl ein: Bei ungeradem Exponenten bleibt das Vorzeichen erhalten."), bei([rund(a / n)], `Gesucht ist die ${n}-te Wurzel, nicht der ${n}-te Teil.`)],
      tipps: [`Welche Zahl ergibt hoch ${n} genau ${zahl(a)}?`, REGEL_GL, "x³ = −1331: x = −11"],
    };
  },
  2() {
    const n = aus([2, 4, 6]), x = n === 2 ? ganz(2, 15) : n === 4 ? ganz(2, 7) : ganz(2, 4), a = x ** n;
    if (Math.random() < 0.3) {
      const m = aus([3, 4, 5, 6, 7, 8]), b = nichtNull(-60, 60), anz = m % 2 ? 1 : b > 0 ? 2 : 0, grund = m % 2 ? "Der Exponent ist ungerade: Es gibt genau eine Lösung." : b > 0 ? "Der Exponent ist gerade und die rechte Seite positiv: Mit x ist auch −x eine Lösung." : "Der Exponent ist gerade: Der Potenzwert ist nie negativ.";
      return einordnen({ variante: "anzahl", auftrag: "Wie viele Lösungen hat die Gleichung (G = ℝ)?", zeilen: [`${hoch("x", m)} = ${zahl(b)}`], antworten: ["keine", "genau eine", "zwei"].map((t) => [t, grund]), richtig: anz, tipps: ["Ist der Exponent gerade oder ungerade?", REGEL_GL, "x¹⁰ = −70: keine Lösung, denn x¹⁰ ist nie negativ"] });
    }
    return {
      variante: "loesen", auftrag: "Bestimme beide Lösungen (G = ℝ). Die Reihenfolge ist egal.", zeilen: [`${hoch("x", n)} = ${zahl(a)}`, "x = {0} oder x = {1}"], loesung: [-x, x], richtig: beliebig([-x, x]),
      fehler: [[(w) => w[0] === w[1] && Math.abs(w[0]) === x, "Es gibt zwei verschiedene Lösungen. Denk an das Vorzeichen."], [(w) => w.some((v) => Math.abs(v) === rund(a / n)), `Gesucht ist die ${n}-te Wurzel, nicht der ${n}-te Teil.`]],
      tipps: ["Bei geradem Exponenten gibt es eine zweite Lösung. Welche?", REGEL_GL, "x⁴ = 10000: x = 10 oder x = −10"],
    };
  },
  3() {
    if (Math.random() < 0.4) {
      const [w, l] = aus([[2, [2, 3, 4]], [3, [2, 3]], [4, [2, 3]], [5, [2]], [10, [2]]]), m = aus(l), n = ganz(2, 5), x = w ** m, r = w ** n;
      if (kuerzen(n, m)[1] !== m || r > 1100 || r === x) return null;
      return {
        variante: "rational", auftrag: "Löse die Gleichung (G = ℝ⁺).", zeilen: [`${hoch("x", bruch(n, m))} = ${zahl(r)}`, "x = {0}"], loesung: [x],
        fehler: [bei([w], `Potenziere noch mit ${m}.`), bei([rund((r * m) / n)], "Der Exponent ist kein Faktor. Potenziere mit dem Kehrbruch."), bei([rund(r ** (n / m))], "Potenziere mit dem Kehrbruch des Exponenten.")].map(([f, h]) => [(v) => v[0] !== x && f(v), h]),
        tipps: ["Mit welchem Exponenten musst du beide Seiten potenzieren, damit links nur x steht?", `Potenziere beide Seiten mit dem Kehrbruch ${bruch("n", "m")} des Exponenten ${bruch("m", "n")}.`, `${hoch("x", bruch(2, 3))} = 49: x = ${hoch(49, bruch(3, 2))} = 7³ = 343`],
      };
    }
    const x = nichtNull(-6, 6), k = aus([-3, -2, 2, 3, 4, 5, 0.5]), d = nichtNull(-20, 20), r = k * x ** 3 + d;
    if (Math.abs(x) < 2) return null;
    return {
      variante: "umformen", auftrag: "Löse die Gleichung (G = ℝ).", zeilen: [`${faktor(k)}${hoch("x", 3)}${pm(d)} = ${zahl(r)}`, "x = {0}"], loesung: [x],
      fehler: [bei([-x], VORZ), bei([x ** 3], "Das ist x³. Ziehe noch die dritte Wurzel."), bei([k * x ** 3], "Dividiere noch durch den Koeffizienten und ziehe die dritte Wurzel.")],
      tipps: ["Bringe zuerst x³ allein auf eine Seite.", "Erst die Zahl ohne x auf die andere Seite bringen, dann dividieren, zuletzt die Wurzel ziehen.", "2x³ + 338 = 1024: 2x³ = 686; x³ = 343; x = 7"],
    };
  },
};

// ---------- Bäckerei: Graphen von Potenzfunktionen ----------
const f = (n, k = 1, c = 0, d = 0) => (x) => k * (x - c) ** n + d;
const gl = (n, k = 1, c = 0, d = 0) => `y = ${faktor(k)}${n === 1 ? verschoben(c, k !== 1) : hoch(verschoben(c), Number.isInteger(n) ? n : bruchText(...{ 0.5: [1, 2], "-0.5": [-1, 2] }[n]))}${pm(d)}`;
const REGEL_POT = "y = xⁿ: Für gerades n ist der Graph symmetrisch zur y-Achse, für ungerades n punktsymmetrisch zum Ursprung. Ist n positiv, ist er eine Parabel durch O, ist n negativ, eine Hyperbel mit den Achsen als Asymptoten.";
const GRUND = { 2: "Bei n = 2 verläuft die Parabel durch (−1|1) und (1|1).", 3: "Bei n = 3 verläuft der Graph durch (−1|−1), O und (1|1).", "-1": "Bei n = −1 gibt es zwei Äste im I. und III. Quadranten.", "-2": "Bei n = −2 liegen beide Äste oberhalb der x-Achse.", 0.5: "Bei n = 0,5 beginnt der Graph im Ursprung, x ist nie negativ." };
const AUSSAGE = [["Der Graph ist symmetrisch zur y-Achse.", (n) => n % 2 === 0], ["Der Graph ist punktsymmetrisch zum Ursprung.", (n) => n % 2 !== 0], ["Der Graph verläuft durch den Ursprung.", (n) => n > 0], ["Die Koordinatenachsen sind Asymptoten.", (n) => n < 0], ["Die Wertemenge ist ℝ.", (n) => n > 0 && n % 2 !== 0], ["Alle Funktionswerte sind positiv.", (n) => n < 0 && n % 2 === 0]];
const graphen = {
  1() {
    const l = [2, 3, -1, -2, 0.5], n = aus(l);
    return auswahl({
      auftrag: "Welche Gleichung gehört zum Graphen?", daten: String(n), bild: gitter({ linien: kurven(f(n), BER) }), richtig: gl(n), falsch: l.filter((m) => m !== n).map((m) => [gl(m), GRUND[m]]),
      tipps: ["In welchen Quadranten verläuft der Graph? Geht er durch den Ursprung?", REGEL_POT, "Zwei Äste im I. und III. Quadranten, keine Punkte auf den Achsen: ungerader negativer Exponent, zum Beispiel y = x⁻³"],
    });
  },
  2() {
    const n = aus([2, 3, -1, -2]), k = aus([-3, -2, -1, -0.5, 0.5, 2, 3]), m = { 2: 3, 3: 2, "-1": -2, "-2": -1 }[n];
    return auswahl({
      auftrag: "Welche Gleichung gehört zum Graphen?", daten: [n, k].join(), bild: gitter({ linien: kurven(f(n, k), BER) }), richtig: gl(n, k),
      falsch: [[gl(n, -k), "Der Faktor hat das andere Vorzeichen: Prüfe den y-Wert für x = 1."], [gl(m, k), GRUND[m].replace("Bei", "Ohne Faktor gilt: Bei")], [gl(n, Math.abs(k) === 1 ? 3 * k : 1 / k === rund(1 / k) ? 1 / k : -k), "Lies den y-Wert für x = 1 ab. Er ist gleich dem Faktor."]],
      tipps: ["Lies den y-Wert an der Stelle x = 1 ab.", `${REGEL_POT} Bei y = k · xⁿ liegt der Punkt (1|k) auf dem Graphen.`, "Parabel durch (1|−4) und (−1|−4): y = −4x²"],
    });
  },
  3() {
    const n = aus([-6, -5, -4, -3, -2, -1, 2, 3, 4, 5, 6, 7]), w = AUSSAGE.filter((a) => a[1](n)), x = AUSSAGE.filter((a) => !a[1](n));
    return auswahl({
      auftrag: "Welche Aussage stimmt?", zeilen: [gl(n)], richtig: aus(w)[0], falsch: mischen(x).map((a) => [a[0], `Der Exponent ${zahl(n)} ist ${n % 2 ? "ungerade" : "gerade"} und ${n > 0 ? "positiv" : "negativ"}. Skizziere den Graphen.`]),
      tipps: ["Ist der Exponent gerade oder ungerade, positiv oder negativ?", REGEL_POT, "y = x⁸: gerade und positiv, also Parabel, symmetrisch zur y-Achse, W = [0; ∞["],
    });
  },
};

// ---------- Turm: verschobene Graphen ----------
const REGEL_V = `Wird der Graph zu y = k · ${hoch("x", "n")} mit ${pfeil("v")} = ${vek("c", "d")} verschoben, entsteht y = k · ${hoch("(x − c)", "n")} + d. Eine Hyperbel hat dann die Asymptoten x = c und y = d.`;
const verschiebung = {
  1() {
    const n = aus([2, 3, 4, -1, -2, -3]), k = aus([1, 1, 2, 0.5, -1]), c = nichtNull(-8, 8), d = nichtNull(-8, 8);
    if (c === d) return null;
    return {
      auftrag: `Mit welchem Vektor wurde der Graph zu ${gl(n, k)} verschoben?`, zeilen: [gl(n, k, c, d), `${pfeil("v")} = ${vek("{0}", "{1}")}`], loesung: [c, d],
      fehler: [bei([-c, d], "In der Klammer steht x − c. Prüfe das Vorzeichen der x-Koordinate."), bei([d, c], "Du hast die Koordinaten vertauscht."), bei([-c, -d], "Prüfe die Vorzeichen: y = k · (x − c)ⁿ + d"), bei([c, -d], "Die x-Koordinate stimmt. Prüfe das Vorzeichen der y-Koordinate.")],
      tipps: ["Für welches x wird die Klammer null?", REGEL_V, `y = (x + 20)³ − 11: ${pfeil("v")} = ${vek(-20, -11)}`],
    };
  },
  2() {
    const n = aus([-1, -2, -3, -4]), k = aus([1, 2, -1, 3, 0.5]), c = nichtNull(-9, 9), d = nichtNull(-9, 9);
    if (c === d) return null;
    return {
      auftrag: "Gib die Gleichungen der Asymptoten an.", zeilen: [gl(n, k, c, d), "x = {0} und y = {1}"], loesung: [c, d],
      fehler: [bei([-c, d], "Für welches x wird die Klammer null? Prüfe das Vorzeichen."), bei([d, c], "Du hast die beiden Asymptoten vertauscht."), bei([0, 0], "Das gilt nur für den unverschobenen Graphen."), bei([-c, -d], "Prüfe beide Vorzeichen.")],
      tipps: ["Welcher x-Wert ist verboten? Welchem y-Wert nähert sich der Graph für große x?", REGEL_V, "y = (x + 20)⁻² − 11: x = −20 und y = −11"],
    };
  },
  3() {
    const n = aus([2, 3, -1, -2, 0.5]), k = aus([1, -1]), c = nichtNull(-3, 3), d = nichtNull(-3, 3);
    if (n === 0.5 && c > 2) return null;
    return auswahl({
      auftrag: "Welche Gleichung gehört zum Graphen?", daten: [n, k, c, d].join(), bild: gitter({ linien: kurven(f(n, k, c, d), BER) }), richtig: gl(n, k, c, d),
      falsch: [[gl(n, k, -c, d), "Prüfe die Verschiebung in x-Richtung: In der Klammer steht x − c."], [gl(n, k, c, -d), "Prüfe die Verschiebung in y-Richtung."], [gl(n, -k, c, d), "Prüfe das Vorzeichen des Faktors. Ist der Graph gespiegelt?"]],
      tipps: ["Wo liegt der Scheitel, der Startpunkt oder der Schnittpunkt der Asymptoten?", REGEL_V, "Parabel mit dem Scheitel (−7|6), nach unten geöffnet: y = −(x + 7)² + 6"],
    });
  },
};

// ---------- Nahkampf: Umkehrfunktion ----------
const REGEL_U = `Für ${hoch("f", "−1")} werden x und y vertauscht. Danach wird nach y aufgelöst. Die Graphen sind symmetrisch zur Geraden y = x.`;
const umkehr = {
  1() {
    const x = nichtNull(-9, 9), y = nichtNull(-9, 9), hin = Math.random() < 0.6;
    if (Math.abs(x) === Math.abs(y)) return null;
    const [a, b] = hin ? [["P", "f"], ["P'", hoch("f", "−1")]] : [["P'", hoch("f", "−1")], ["P", "f"]];
    return {
      variante: hin ? "hin" : "her", auftrag: `${a[0]} liegt auf dem Graphen zu ${a[1]}. Gib den zugehörigen Punkt ${b[0]} auf dem Graphen zu ${b[1]} an.`, zeilen: [punkt(a[0], x, y), punkt(b[0], "{0}", "{1}")], loesung: [y, x],
      fehler: [bei([x, y], "Das ist derselbe Punkt. Bei der Umkehrfunktion tauschen x und y die Rollen."), bei([-x, y], "Gespiegelt wird an der Geraden y = x, nicht an der y-Achse."), bei([x, -y], "Gespiegelt wird an der Geraden y = x, nicht an der x-Achse."), bei([-y, -x], "Vertausche nur die Koordinaten, die Vorzeichen bleiben.")],
      tipps: ["Was passiert mit den Koordinaten beim Spiegeln an der Geraden y = x?", REGEL_U, `P(20|−13) auf f: P'(−13|20) auf ${hoch("f", "−1")}`],
    };
  },
  2() {
    const d = nichtNull(-9, 9), n = aus([2, 3, 4, 5]), W = (t, e = "") => `y = ${wurzel(t, n)}${e}`, art = Math.random() < 0.5, t = (v) => `x${pm(v)}`;
    return auswahl({
      variante: art ? "aussen" : "innen", auftrag: "Wie lautet die Gleichung der Umkehrfunktion?", frage: `Es gilt x > ${art ? 0 : zahl(-d)}.`, zeilen: [art ? `f: y = ${hoch("x", n)}${pm(d)}` : `f: y = ${hoch(`(x${pm(d)})`, n)}`], richtig: art ? W(t(-d)) : W("x", pm(-d)),
      falsch: [[art ? W(t(d)) : W("x", pm(d)), "Beim Umstellen wechselt das Rechenzeichen."], [art ? W("x", pm(-d)) : W(t(-d)), "Löse schrittweise nach y auf: Was steht zuletzt noch bei y?"], [art ? `y = ${hoch("x", -n)}${pm(-d)}` : `y = ${hoch(`(x${pm(d)})`, -n)}`, `Das Umkehren von „hoch ${n}“ ist die ${n}-te Wurzel, nicht der Kehrwert.`]],
      tipps: ["Vertausche x und y. Löse dann nach y auf.", REGEL_U, `y = x⁶ + 20: x = y⁶ + 20; y = ${wurzel("x − 20", 6)}`],
    });
  },
  3() {
    const k = aus([2, 4, 5]), c = nichtNull(-6, 6), d = nichtNull(-6, 6), n = aus([-1, 3]);
    if (c === d || c === -d) return null;
    const w = (p, q, m) => (n === 3 ? `y = ${wurzel(`${m ? zahl(rund(1 / k)) : k}(x${pm(-p)})`, 3)}${pm(q)}` : `y = ${m ? k : zahl(rund(1 / k))} · ${hoch(`(x${pm(-p)})`, -1)}${pm(q)}`);
    return auswahl({
      variante: n === 3 ? "wurzel" : "hyperbel", auftrag: "Wie lautet die Gleichung der Umkehrfunktion?", zeilen: [`f: ${gl(n, k, c, d)}`], richtig: w(d, c, true), falsch: [[w(c, d, true), "Vertausche x und y: Aus d wird die Verschiebung in x-Richtung."], [w(-d, -c, true), "Beim Umstellen wechseln die Rechenzeichen."], [w(d, c, false), `Prüfe, was mit dem Faktor ${k} beim Umstellen passiert.`]],
      tipps: ["Vertausche x und y. Welche Zahl bringst du zuerst auf die andere Seite?", REGEL_U, `y = 10(x − 7)³ + 8: x − 8 = 10(y − 7)³; y = ${wurzel("0,1(x − 8)", 3)} + 7`],
    });
  },
};

// ---------- Fernkampf: Gleichungen bestimmen und anwenden ----------
const anwenden = {
  1() {
    const n = aus([2, 3, 4, -1, -2]), k = aus([-4, -3, -2, 2, 3, 4, 5, 0.5, 1.5, -0.5]), x = n < 0 ? aus([-2, 2, 4, 5, -4, 0.5]) : nichtNull(-4, 4), y = rund(k * x ** n);
    if (Math.abs(x) === 1 || Math.abs(y * 1000 - Math.round(y * 1000)) > 1e-6) return null;
    return {
      auftrag: "P liegt auf dem Graphen. Berechne den Faktor k.", zeilen: [`y = k · ${hoch("x", n)}, ${punkt("P", x, y)}`, "k = {0}"], loesung: [k],
      fehler: [bei([rund(y / x)], `Dividiere durch ${hoch(x, n)}, nicht durch ${klammer(x)}.`), bei([-k], "Prüfe das Vorzeichen der Potenz."), bei([rund(y * x ** n)], "Löse nach k auf: Du musst dividieren.")],
      tipps: ["Setze die Koordinaten von P in die Gleichung ein.", "Punkt einsetzen und nach k auflösen: k = y : xⁿ", "y = k · x³, P(10|7000): 7000 = k · 1000, also k = 7"],
    };
  },
  2() {
    const n = aus([2, 3, -1, -2]), k = aus([-3, -2, 2, 3, 4, 0.5]), c = nichtNull(-5, 5), d = nichtNull(-9, 9), x = c + (n < 0 ? aus([-4, -2, -1, 1, 2, 4]) : nichtNull(-3, 3)), y = rund(k * (x - c) ** n + d);
    if (Math.abs(y * 1000 - Math.round(y * 1000)) > 1e-6 || y === d || x === 0) return null;
    return {
      auftrag: "Berechne die y-Koordinate des Punktes P auf dem Graphen.", zeilen: [gl(n, k, c, d), punkt("P", x, "{0}")], loesung: [y],
      fehler: [bei([rund(k * (x + c) ** n + d)], "Setze x in die Klammer ein und achte auf das Rechenzeichen."), bei([rund((k * (x - c)) ** n + d)], "Erst potenzieren, dann mit dem Faktor multiplizieren."), bei([rund(-k * (x - c) ** n + d)], "Prüfe das Vorzeichen der Potenz."), bei([rund(k * (x - c) ** n)], "Die Zahl hinter der Klammer fehlt noch.")].map(([g, h]) => [(w) => Number.isFinite(w[0]) && g(w), h]),
      tipps: ["Berechne zuerst die Klammer.", "Reihenfolge: Klammer, Potenz, Faktor, Summe.", "y = 2(x − 10)³ + 5, x = 14: 2 · 4³ + 5 = 133"],
    };
  },
  3() {
    const [text, n] = aus([["Die Leistung eines Windrads wächst mit der dritten Potenz der Windgeschwindigkeit.", 3], ["Der Luftwiderstand eines Fahrrads wächst mit dem Quadrat der Geschwindigkeit.", 2], ["Der Bremsweg eines Autos wächst mit dem Quadrat der Geschwindigkeit.", 2], ["Das Volumen einer Kugel wächst mit der dritten Potenz ihres Radius.", 3], ["Die Beleuchtungsstärke einer Lampe nimmt mit dem Quadrat der Entfernung ab: y = k · x⁻².", -2]]), k = aus(n === -2 ? [2, 4, 5, 10] : [2, 3, 4, 1.5, 0.5]), was = { "Die L": "die Windgeschwindigkeit", "Der L": "die Geschwindigkeit", "Der B": "die Geschwindigkeit", "Das V": "der Radius", "Die B": "die Entfernung" }[text.slice(0, 5)], wer = { "Die L": "die Leistung", "Der L": "der Luftwiderstand", "Der B": "der Bremsweg", "Das V": "das Volumen", "Die B": "die Beleuchtungsstärke" }[text.slice(0, 5)], l = rund(k ** n);
    return {
      auftrag: `Mit welchem Faktor ändert sich ${wer}?`, frage: `${text} Nun wird ${was} mit dem Faktor ${zahl(k)} multipliziert.`, zeilen: ["Faktor: {0}"], loesung: [l],
      fehler: [bei([k], "Der Faktor wirkt nicht linear. Er wird mitpotenziert."), bei([rund(k * n)], "Potenziere den Faktor, statt ihn zu multiplizieren."), bei([rund(k ** -n)], "Prüfe das Vorzeichen des Exponenten: Wird der Wert größer oder kleiner?"), bei([rund(k ** (n === 3 ? 2 : 3))], "Prüfe, mit welchem Exponenten der Zusammenhang beschrieben ist.")],
      tipps: ["Ersetze in der Gleichung x durch das neue Vielfache von x.", "Aus y = k · xⁿ wird k · (f · x)ⁿ = fⁿ · k · xⁿ. Der Wert ändert sich mit dem Faktor fⁿ.", "Dritte Potenz, Faktor 10: Der Wert wird 10³ = 1000-mal so groß"],
    };
  },
};

const TYPEN = themaTypen({ holzfaeller: ["Potenzen mit rationalen Exponenten", werte], steinbruch: ["Wurzeln als Potenzen", schreibweisen], feld: ["Potenzgesetze", gesetze], muehle: ["Potenzgleichungen", gleichungen], baeckerei: ["Graphen von Potenzfunktionen", graphen], turm: ["Verschobene Graphen", verschiebung], wache: ["Umkehrfunktion", umkehr], werfer: ["Gleichungen bestimmen und anwenden", anwenden] });
export const typenFuer = () => TYPEN;
