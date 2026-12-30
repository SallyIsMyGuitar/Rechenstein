// Aufgabenvorlagen zu Exponentialfunktionen und Logarithmen (Klasse 10).
// Nur WPFG I: Logarithmensätze, verschobene Graphen, Logarithmusfunktionen und Umkehrfunktionen.
import { ganz, aus, zahl, bruch, hoch, punkt } from "./satz.js";
import { auswahl, bei, einordnen, euro, nichtNull, rund, tabelle, themaTypen } from "./vorlagen.js";
import { gitter } from "./zeichnung.js";
import { faktor, gerundet, kurven, log, pm, verschoben } from "./zehn.js";

const VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";
const lg = (b, x) => Math.log(x) / Math.log(b);
const eg = (k, a, e = "x") => `y = ${k === 1 ? "" : `${zahl(k)} · `}${hoch(zahl(a), e)}`;
const kurz = (n) => Math.abs(n * 1e4 - Math.round(n * 1e4)) < 1e-7 && String(rund(n)).replace(/\D/g, "").length < 8;

// ---------- Holzfäller: Funktionswerte ----------
const REGEL_EXP = "y = k · aˣ: k ist der Anfangswert (x = 0), a der Wachstumsfaktor. Erst potenzieren, dann mit k multiplizieren.";
const funktionswerte = {
  1() {
    const k = aus([1, 1, 2, 3, 5]), a = aus([2, 3, 4, 5, 10]), x = [0, 1, 2, 3];
    if (k === a) return null;
    return {
      auftrag: "Ergänze die Wertetabelle.", zeilen: [eg(k, a), tabelle(["x", ...x], ["y", "{0}", "{1}", "{2}", "{3}"])], loesung: x.map((n) => k * a ** n),
      fehler: [[(w) => w[0] === 0, "a⁰ ist 1, nicht 0."], [(w) => w[2] === k * a * 2, "Beim Potenzieren wird die Basis mit sich selbst multipliziert."], k > 1 && [(w) => w[2] === (k * a) ** 2, "Erst potenzieren, dann mit dem Anfangswert multiplizieren."]].filter(Boolean),
      tipps: ["Womit musst du einen Wert multiplizieren, um den nächsten zu bekommen?", REGEL_EXP, "y = 7 · 6ˣ: x = 0 ergibt 7, x = 1 ergibt 42, x = 2 ergibt 252"],
    };
  },
  2() {
    const k = aus([1, 2, 4, 5, 8, 10, 20, 100]), a = aus([2, 4, 5, 10, 0.5, 0.2, 0.1]), x = ganz(-3, 3), y = rund(k * a ** x);
    if (Math.abs(x) < 2 && a > 0.5 && x > 0 || !kurz(y) || x === 0 && k === 1) return null;
    return {
      auftrag: "Berechne den Funktionswert.", zeilen: [eg(k, a), `x = ${zahl(x)}: y = {0}`], loesung: [y],
      fehler: [bei([rund(k * a ** -x)], "Ein negativer Exponent bedeutet den Kehrwert."), bei([rund(k * a * x)], "Der Exponent ist kein Faktor."), bei([rund(-k * a ** Math.abs(x))], "Ein negativer Exponent macht das Ergebnis nicht negativ."), bei([rund((k * a) ** x)], "Erst potenzieren, dann mit dem Anfangswert multiplizieren."), bei([0], "a⁰ ist 1, nicht 0.")].map(([f, h]) => [(w) => w[0] !== y && f(w), h]),
      tipps: ["Berechne zuerst die Potenz.", `${REGEL_EXP} ${hoch("a", "−n")} = ${bruch(1, hoch("a", "n"))}`, "y = 3 · 20ˣ, x = −1: 3 · 0,05 = 0,15"],
    };
  },
  3() {
    const k = aus([2, 3, 4, 5, 6, 10, 0.5]), a = aus([2, 3, 4, 5, 0.5]), x = a < 1 ? -ganz(1, 5) : ganz(2, a === 2 ? 8 : 4), y = rund(k * a ** x);
    if (Math.random() < 0.5) {
      const b = aus([2, 3, 4, 5, 0.5, 1.5, 0.2]), n = aus([2, 2, 3]), q = rund(k * b ** n);
      if (!kurz(q)) return null;
      return {
        variante: "gleichung", auftrag: "Der Graph zu y = k · aˣ verläuft durch P und Q. Berechne k und a.", zeilen: [`${punkt("P", 0, k)}, ${punkt("Q", n, q)}`, "k = {0}, a = {1}"], loesung: [k, b],
        fehler: [bei([k, rund(q / k)], `k stimmt. Das ist ${hoch("a", n)}. Ziehe noch die Wurzel.`), bei([k, rund(q / k / n)], `k stimmt. Du brauchst die ${n === 2 ? "Quadratwurzel" : "dritte Wurzel"}, nicht den ${n}. Teil.`), bei([b, k], "Du hast k und a vertauscht."), bei([k, null], "k stimmt. Setze nun Q ein und löse nach a auf.")].map(([f, h]) => [(w) => (w[0] !== k || w[1] !== b) && f(w), h]),
        tipps: ["Welche Zahl verrät dir der Punkt auf der y-Achse?", "Der Punkt (0|k) liefert k. Setze dann Q ein und löse nach a auf (a > 0).", "P(0|7), Q(2|700): 700 = 7 · a²; a² = 100; a = 10"],
      };
    }
    return {
      variante: "x", auftrag: "P liegt auf dem Graphen. Bestimme die x-Koordinate.", zeilen: [eg(k, a), punkt("P", "{0}", y)], loesung: [x],
      fehler: [bei([rund(y / k)], `Das ist der Wert der Potenz ${hoch(zahl(a), "x")}. Gesucht ist der Exponent.`), bei([-x], VORZ), bei([rund(y / k / a)], "Zähle, wie oft mit der Basis multipliziert wird.")],
      tipps: ["Teile zuerst durch den Anfangswert.", "Schreibe die Zahl als Potenz mit derselben Basis und vergleiche die Exponenten.", "y = 7 · 10ˣ, y = 70000: 10ˣ = 10000 = 10⁴, also x = 4"],
    };
  },
};

// ---------- Steinbruch: Logarithmus im Kopf ----------
const REGEL_LOG = `x = ${log("a", "b")} ist die Zahl, mit der man a potenzieren muss, um b zu erhalten: ${hoch("a", "x")} = b.`;
const PASST = [[2, 7], [3, 5], [4, 4], [5, 4], [6, 3], [10, 5], [7, 2], [8, 2], [9, 2]];
const logarithmus = {
  1() {
    const [a, m] = aus(PASST), n = ganz(1, m), b = a ** n;
    if (n === 1 && Math.random() < 0.8) return null;
    return {
      auftrag: "Berechne den Logarithmus im Kopf.", zeilen: [`${log(a, b)} = {0}`], loesung: [n],
      fehler: [bei([rund(b / a)], `Gesucht ist der Exponent: ${hoch(a, "x")} = ${zahl(b)}`), bei([n - 1], "Ein Faktor fehlt. Prüfe durch Potenzieren."), bei([n + 1], "Ein Faktor ist zu viel. Prüfe durch Potenzieren.")].map(([f, h]) => [(w) => w[0] !== n && f(w), h]),
      tipps: [`Mit welcher Zahl musst du ${a} potenzieren, um ${zahl(b)} zu erhalten?`, REGEL_LOG, `${log(11, 121)} = 2, denn 11² = 121`],
    };
  },
  2() {
    const art = ganz(0, 2), [a, m] = aus(PASST), n = ganz(1, Math.min(m, 4)), [t, l] = [[log(a, bruch(1, a ** n)), -n], [a === 2 || a === 5 || a === 10 || a === 4 ? log(rund(1 / a), a ** n) : null, -n], [m >= 2 && a ** 2 <= 100 ? log(a * a, a) : null, 0.5]][art];
    if (!t) return null;
    return {
      variante: ["bruch", "basis", "wurzel"][art], auftrag: "Berechne den Logarithmus im Kopf.", zeilen: [`${t} = {0}`], loesung: [l],
      fehler: [bei([-l], "Prüfe das Vorzeichen: Ein negativer Exponent bedeutet den Kehrwert."), art === 2 && bei([2], "Du hast Basis und Numerus vertauscht."), art === 2 && bei([a], "Gesucht ist der Exponent."), art < 2 && bei([rund(1 / n)], "Gesucht ist ein negativer Exponent, kein Bruch.")].filter(Boolean),
      tipps: ["Wandle in eine Exponentialgleichung um.", `${REGEL_LOG} Kehrwert: Exponent −1. Quadratwurzel: Exponent 0,5.`, `${log(11, bruch(1, 121))} = −2 und ${log(121, 11)} = 0,5`],
    };
  },
  3() {
    const [a, m] = aus(PASST), n = ganz(-2, m), b = rund(a ** n), basis = Math.random() < 0.5;
    if (!n || n === 1 || !kurz(b) || Math.abs(a ** n - b) > 1e-12) return null;
    return basis ? {
      variante: "basis", auftrag: "Bestimme die Basis.", zeilen: [`${log("x", b)} = ${zahl(n)}`, "x = {0}"], loesung: [a],
      fehler: [bei([rund(b / n)], `Es gilt ${hoch("x", n)} = ${zahl(b)}. Ziehe die Wurzel, statt zu teilen.`), bei([rund(1 / a)], "Prüfe das Vorzeichen des Exponenten."), bei([-a], "Die Basis eines Logarithmus ist immer positiv.")],
      tipps: ["Wandle in eine Potenzgleichung um.", REGEL_LOG, `${log("x", 1331)} = 3: x³ = 1331, also x = 11`],
    } : {
      variante: "numerus", auftrag: "Bestimme x.", zeilen: [`${log(a, "x")} = ${zahl(n)}`, "x = {0}"], loesung: [b],
      fehler: [bei([a * n], "Der Logarithmus ist ein Exponent, kein Faktor."), bei([rund(a ** -n)], "Prüfe das Vorzeichen des Exponenten."), bei([n ** a], "Die Basis des Logarithmus ist auch die Basis der Potenz.")].map(([f, h]) => [(w) => w[0] !== b && f(w), h]),
      tipps: ["Wandle in eine Potenz um.", REGEL_LOG, `${log(11, "x")} = 2: x = 11² = 121`],
    };
  },
};

// ---------- Feld: Exponentialgleichungen ----------
const REGEL_EG = `Bringe die Potenz allein auf eine Seite. Aus ${hoch("a", "x")} = b folgt x = ${log("a", "b")}.`;
const gleichungen = (gruppe) => ({
  1() {
    const a = aus([2, 3, 4, 5, 6, 7, 1.5, 0.5, 0.4]), b = aus([ganz(3, 99), ganz(3, 99) / 10]), x = lg(a, b);
    if (Math.abs(x) < 0.3 || Math.abs(x - Math.round(x)) < 0.01) return null;
    return gerundet({
      auftrag: "Löse die Exponentialgleichung.", stellen: 2, zeilen: [`${hoch(zahl(a), "x")} = ${zahl(b)}`, "x = {0}"], werte: [x],
      irrtum: [[1 / x, "Du hast Basis und Numerus vertauscht."], [b / a, "Die Variable steht im Exponenten. Dividieren hilft hier nicht."], [Math.log10(b), "Beachte die Basis des Logarithmus."]],
      tipps: ["Die Variable steht im Exponenten. Welche Rechenart hilft?", REGEL_EG, `11ˣ = 50: x = ${log(11, 50)} ≈ 1,63`],
    });
  },
  2() {
    const a = aus([2, 3, 4, 5, 6, 1.4, 1.2, 0.8, 0.5]), k = aus([2, 3, 4, 5, 6, 8, 10, 1.5, 0.5]), b = ganz(3, 60), x = lg(a, b / k);
    if (Math.abs(x) < 0.3 || Math.abs(x) > 40 || Math.abs(x - Math.round(x)) < 0.01) return null;
    return gerundet({
      auftrag: "Löse die Exponentialgleichung.", stellen: 2, zeilen: [`${zahl(k)} · ${hoch(zahl(a), "x")} = ${b}`, "x = {0}"], werte: [x],
      irrtum: [[lg(k * a, b), "Der Exponent gehört nur zur Basis. Teile zuerst durch den Faktor davor."], [lg(a, b), `Teile zuerst beide Seiten durch ${zahl(k)}.`], [1 / x, "Du hast Basis und Numerus vertauscht."], [lg(a, b - k), `Der Faktor ${zahl(k)} wird durch Dividieren beseitigt, nicht durch Subtrahieren.`]],
      tipps: ["Was stört noch vor der Potenz?", REGEL_EG, `7 · 11ˣ = 350: 11ˣ = 50; x = ${log(11, 50)} ≈ 1,63`],
    });
  },
  3() {
    if (gruppe === "I") {
      const a = aus([2, 3, 4, 5]), k = aus([2, 3, 4, 5, 0.5]), c = nichtNull(-4, 4), d = nichtNull(-12, 12), b = ganz(3, 90), x = lg(a, (b - d) / k) + c;
      if (!(b - d > 0) || b === d + k || Math.abs(x - Math.round(x)) < 0.01 || Math.abs(x) < 0.2) return null;
      return gerundet({
        auftrag: "Löse die Exponentialgleichung.", stellen: 2, zeilen: [`${zahl(k)} · ${hoch(a, `x${pm(-c)}`)}${pm(d)} = ${b}`, "x = {0}"], werte: [x],
        irrtum: [[x - c, "Das ist der Wert des ganzen Exponenten. Löse noch nach x auf."], [x - 2 * c, "Beim Auflösen nach x stimmt das Rechenzeichen nicht."], [lg(a, (b + d) / k) + c, "Beim ersten Umformungsschritt stimmt das Rechenzeichen nicht."], [lg(a, b / k - d) + c, "Bringe zuerst die Zahl ohne Potenz auf die andere Seite, teile dann."]],
        tipps: ["Bringe zuerst die Potenz allein auf eine Seite.", `${REGEL_EG} Zum Schluss löst du den Exponenten nach x auf.`, `7 · ${hoch(11, "x − 6")} + 20 = 370: ${hoch(11, "x − 6")} = 50; x − 6 ≈ 1,63; x ≈ 7,63`],
      });
    }
    const a = aus([0.95, 0.9, 0.85, 0.8, 1.02, 1.03, 1.05, 1.08]), k = ganz(2, 40) * 50, z = aus(a < 1 ? [0.25, 0.4, 0.5, 0.6, 0.75] : [1.25, 1.5, 2, 3]), b = rund(k * z), x = lg(a, z);
    if (!Number.isInteger(b)) return null;
    return gerundet({
      auftrag: "Löse die Exponentialgleichung.", zeilen: [`${zahl(b)} = ${zahl(k)} · ${hoch(zahl(a), "x")}`, "x = {0}"], werte: [x],
      irrtum: [[-x, "Du hast den Quotienten umgekehrt. Teile durch den Faktor vor der Potenz."], [lg(a, b), `Teile zuerst beide Seiten durch ${zahl(k)}.`], [1 / x, "Du hast Basis und Numerus vertauscht."]],
      tipps: ["Bringe die Potenz allein auf eine Seite.", REGEL_EG, `700 = 2800 · ${hoch("0,7", "x")}: ${hoch("0,7", "x")} = 0,25; x = ${log(0.7, 0.25)} ≈ 3,9`],
    });
  },
});

// ---------- Mühle: Wachstumsfaktor ----------
const REGEL_WF = `Zunahme um p %: a = 1 + ${bruch("p", 100)}. Abnahme um p %: a = 1 − ${bruch("p", 100)}.`;
const wachstumsfaktor = {
  1() {
    const p = aus([ganz(2, 60), ganz(2, 95) / 10]), auf = Math.random() < 0.5, l = rund(auf ? 1 + p / 100 : 1 - p / 100);
    return {
      variante: auf ? "zunahme" : "abnahme", auftrag: "Gib den Wachstumsfaktor a an.", frage: `Ein Wert nimmt jedes Jahr um ${zahl(p)} % ${auf ? "zu" : "ab"}.`, zeilen: ["a = {0}"], loesung: [l],
      fehler: [bei([rund(p / 100)], auf ? "Das ist nur der Zuwachs. Der bisherige Wert bleibt erhalten." : "Das ist nur der Teil, der wegfällt. Wie viel bleibt übrig?"), bei([rund(2 - l)], auf ? "Der Wert nimmt zu. Der Faktor ist größer als 1." : "Der Wert nimmt ab. Der Faktor ist kleiner als 1."), bei([rund(auf ? 1 + p / 10 : 1 - p / 10)], "Prüfe das Komma. Prozent heißt Hundertstel."), bei([rund(100 + (auf ? p : -p))], "Teile noch durch 100.")],
      tipps: ["Wie viel Prozent des alten Werts sind nach einem Jahr da?", REGEL_WF, "Zunahme um 70 %: a = 1,7. Abnahme um 70 %: a = 0,3"],
    };
  },
  2() {
    const p = aus([ganz(2, 45), ganz(2, 95) / 10]), auf = Math.random() < 0.5, a = rund(auf ? 1 + p / 100 : 1 - p / 100), k = ganz(3, 90) * 10;
    return {
      variante: auf ? "zunahme" : "abnahme", auftrag: `Lies den Anfangswert und die ${auf ? "Zunahme" : "Abnahme"} in Prozent je Jahr ab.`, frage: "x: Zeit in Jahren", zeilen: [eg(k, a), `Anfangswert {0}, ${auf ? "Zunahme" : "Abnahme"} um {1} %`], loesung: [k, p],
      fehler: [bei([k, rund(a * 100)], auf ? "Der Anfangswert stimmt. In den Prozent stecken noch die 100 % des alten Werts." : "Der Anfangswert stimmt. So viel Prozent bleiben übrig, gefragt ist die Abnahme."), bei([k, rund(p / 100)], "Der Anfangswert stimmt. Schreibe die Änderung noch in Prozent."), bei([k, rund(p * 10)], "Prüfe das Komma bei der Prozentangabe."), bei([k, rund(p / 10)], "Prüfe das Komma bei der Prozentangabe."), bei([rund(k * a), null], "Das ist der Wert nach einem Jahr. Der Anfangswert gehört zu x = 0.")],
      tipps: ["Wie weit ist der Faktor von 1 entfernt?", `${REGEL_WF} Der Anfangswert ist der Faktor vor der Potenz.`, `y = 7 · ${hoch("0,3", "x")}: Anfangswert 7, Abnahme um 70 %`],
    };
  },
  3() {
    const p = aus([5, 10, 15, 20, 25, 30, 40, 50]), auf = Math.random() < 0.5, a = auf ? 1 + p / 100 : 1 - p / 100, k = aus([400, 800, 1000, 2000, 4000, 8000, 10000, 20000]), e = rund(k * a * a), was = aus(auf ? ["Zahl der Abonnements", "Zahl der Mitglieder eines neuen Vereins", "Fläche einer Algenschicht (in m²)"] : ["Wert einer Maschine (in Euro)", "Zahl der Brutpaare", "Wert eines Autos (in Euro)"]);
    if (!Number.isInteger(e)) return null;
    return {
      variante: auf ? "zunahme" : "abnahme", auftrag: `Berechne die jährliche ${auf ? "Zunahme" : "Abnahme"} in Prozent.`, frage: `${was}: anfangs ${zahl(k)}, nach zwei Jahren ${zahl(e)}. Die prozentuale Änderung war in beiden Jahren gleich.`, zeilen: ["{0} %"], loesung: [p],
      fehler: [bei([rund(Math.abs(e / k - 1) * 100)], "Das ist die Änderung in zwei Jahren zusammen."), bei([rund(Math.abs(e / k - 1) * 50)], "Halbieren reicht nicht: Im zweiten Jahr ändert sich ein anderer Grundwert."), bei([rund(a * 100)], "Das ist der Wachstumsfaktor in Prozent. Gefragt ist die Änderung."), bei([rund(a)], "Das ist der Wachstumsfaktor. Gefragt ist die Änderung in Prozent.")],
      tipps: ["Mit welchem Faktor wurde in zwei Jahren insgesamt multipliziert?", `${zahl(e)} = ${zahl(k)} · a². Löse nach a auf. ${REGEL_WF}`, "von 1000 auf 2890: a² = 2,89; a = 1,7; Zunahme 70 %"],
    };
  },
};

// ---------- Bäckerei: Wachstum und Abnahme berechnen ----------
const wachstum = {
  1() {
    const k = ganz(2, 40) * 500, p = aus([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]), n = ganz(3, 15), e = k * (1 + p / 100) ** n;
    return gerundet({
      auftrag: `Wie hoch ist das Kapital nach ${n} Jahren (in Euro)?`, stellen: 2, frage: `${euro(k)} werden mit ${zahl(p)} % im Jahr verzinst. Die Zinsen bleiben auf dem Konto.`, zeilen: ["{0} Euro"], werte: [e],
      irrtum: [[k * (1 + (p * n) / 100), "Ab dem zweiten Jahr werden auch die Zinsen verzinst."], [k * (1 + p / 10) ** n, "Prüfe das Komma im Wachstumsfaktor."], [k * (1 - p / 100) ** n, "Das Kapital wächst. Der Faktor ist größer als 1."], [e - k, "Das sind nur die Zinsen."], [k * (1 + p / 100) ** (n - 1), "Ein Jahr fehlt noch."]],
      tipps: ["Mit welchem Faktor wächst das Kapital in einem Jahr?", `Kapital nach n Jahren = Anfangskapital · ${hoch("a", "n")}. ${REGEL_WF}`, `100 Euro, 7 %, 2 Jahre: 100 · 1,07² = 114,49 Euro`],
    });
  },
  2() {
    const h = Math.random() < 0.45;
    if (h) {
      const T = aus([3, 5, 6, 8, 12, 15, 30]), n = ganz(2, 5), m = aus([12, 16, 20, 24, 40, 48, 64, 80, 160]), l = m / 2 ** n, e = aus(["Stunden", "Tagen", "Jahren"]);
      return {
        variante: "halbwert", auftrag: `Wie viel ist nach ${T * n} ${e} noch vorhanden (in mg)?`, frage: `Ein radioaktiver Stoff hat eine Halbwertszeit von ${T} ${e}. Zu Beginn sind es ${m} mg.`, zeilen: ["{0} mg"], loesung: [l],
        fehler: [bei([rund(m / (2 * n))], "In jeder Halbwertszeit halbiert sich der jeweils vorhandene Rest."), bei([m / 2], "Das gilt nach einer Halbwertszeit. Es vergehen mehrere."), bei([m - l], "Diese Menge ist schon zerfallen."), bei([l * 2], "Eine Halbwertszeit fehlt noch.")],
        tipps: ["Wie viele Halbwertszeiten vergehen?", `m = m₀ · ${hoch("0,5", "n")}. n ist die Zahl der Halbwertszeiten: ${bruch("t", "T")}`, "T = 7 Tage, 21 Tage, 320 mg: drei Halbierungen, 40 mg"],
      };
    }
    const k = ganz(8, 60) * 500, p = aus([3, 4, 5, 6, 8, 10, 12, 15]), n = ganz(2, 9), e = k * (1 - p / 100) ** n;
    return { variante: "abnahme", ...gerundet({
      auftrag: `Wie viel ist die Maschine nach ${n} Jahren noch wert (in Euro)?`, stellen: 0, frage: `Eine Maschine kostet neu ${euro(k)}. Sie verliert jedes Jahr ${p} % ihres Werts.`, zeilen: ["{0} Euro"], werte: [e],
      irrtum: [[k * (1 - (p * n) / 100), "Der Verlust bezieht sich jedes Jahr auf den Restwert, nicht auf den Neupreis."], [k * (1 + p / 100) ** n, "Der Wert nimmt ab. Der Faktor ist kleiner als 1."], [k - e, "Das ist der gesamte Wertverlust."], [k * (p / 100) ** n, `Es bleiben ${100 - p} % übrig, nicht ${p} %.`]],
      tipps: ["Wie viel Prozent des Werts bleiben nach einem Jahr übrig?", `Restwert = Neupreis · ${hoch("a", "n")}. ${REGEL_WF}`, "1000 Euro, 70 % Verlust, 2 Jahre: 1000 · 0,3² = 90 Euro"],
    }) };
  },
  3() {
    const k = ganz(16, 60) * 500, p = aus([20, 22, 24, 25, 30]), q = aus([5, 6, 8, 10, 12]), n = ganz(3, 8), e = k * (1 - p / 100) * (1 - q / 100) ** (n - 1);
    return gerundet({
      auftrag: `Wie viel ist das Auto nach ${n} Jahren noch wert (in Euro)?`, stellen: 0, frage: `Ein Auto kostet neu ${euro(k)}. Im ersten Jahr verliert es ${p} % an Wert, in jedem weiteren Jahr ${q} %.`, zeilen: ["{0} Euro"], werte: [e],
      irrtum: [[k * (1 - p / 100) * (1 - q / 100) ** n, `Der kleinere Verlust gilt nur ${n - 1} Jahre lang.`], [k * (1 - (p + q * (n - 1)) / 100), "Prozentsätze mit verschiedenen Grundwerten darf man nicht addieren."], [k * (1 - q / 100) ** n, "Im ersten Jahr gilt ein anderer Prozentsatz."], [k * (1 - p / 100) ** n, `Ab dem zweiten Jahr gelten ${q} %.`]],
      tipps: ["Rechne das erste Jahr getrennt. Wie viele Jahre bleiben dann?", `Wert = Neupreis · erster Faktor · ${hoch("zweiter Faktor", "n − 1")}. ${REGEL_WF}`, "1000 Euro, erst 50 %, dann 10 %, 3 Jahre: 1000 · 0,5 · 0,9² = 405 Euro"],
    });
  },
};

// ---------- Turm: Wachstumsarten und Graphen ----------
const ARTEN = ["linear", "quadratisch", "exponentiell"];
const REGEL_ART = "Linear: immer derselbe Summand. Exponentiell: immer derselbe Faktor. Quadratisch: Die Zuwächse nehmen selbst gleichmäßig zu.";
const ARTTEXT = [["Ein Becken wird jede Minute um 8 Liter voller.", 0], ["Eine Kerze wird jede Stunde 2 cm kürzer.", 0], ["Ein Taxi kostet 4 Euro Grundpreis und 2,50 Euro je Kilometer.", 0], ["Eva spart jeden Monat 15 Euro.", 0], ["Eine Zahl von Bakterien verdoppelt sich jede Stunde.", 2], ["Ein Kapital wird jedes Jahr mit 3 % verzinst.", 2], ["Ein Auto verliert jedes Jahr 12 % seines Werts.", 2], ["In jeder Woche kennen dreimal so viele Leute ein Gerücht.", 2], ["Der Flächeninhalt eines Quadrats hängt von der Seitenlänge x ab.", 1], ["Der Oberflächeninhalt eines Würfels hängt von der Kantenlänge x ab.", 1], ["Der Bremsweg eines Autos vervierfacht sich, wenn sich die Geschwindigkeit verdoppelt.", 1]];
const artWahl = (i, grund, rest) => einordnen({ antworten: ARTEN.map((a) => [a, grund]), richtig: i, ...rest });
const BER = [-5, 5, -2, 8];
const arten = {
  1() {
    const i = ganz(0, 2), a = ganz(2, 4), b = ganz(1, 9), y = [0, 1, 2, 3, 4].map((x) => [a * x + b, x * x + b, b * a ** x][i]), d = y.slice(1).map((n, k) => n - y[k]);
    return artWahl(i, [`Es kommt immer ${d[0]} dazu.`, `Die Zuwächse sind ${d.join(", ")}. Sie steigen gleichmäßig.`, `Jeder Wert ist das ${a}-Fache des vorherigen.`][i], {
      variante: ARTEN[i], auftrag: "Welche Art von Wachstum zeigt die Tabelle?", zeilen: [tabelle(["x", 0, 1, 2, 3, 4], ["y", ...y])], tipps: ["Vergleiche benachbarte y-Werte: Differenz oder Quotient?", REGEL_ART, "10, 60, 360: immer mal 6, also exponentiell"],
    });
  },
  2() {
    const [t, i] = aus(ARTTEXT);
    return artWahl(i, ["Je Schritt ändert sich der Wert immer um denselben Betrag.", "Die Größe hängt vom Quadrat von x ab.", "Je Schritt ändert sich der Wert immer um denselben Faktor."][i], {
      variante: ARTEN[i], auftrag: "Welcher Zusammenhang liegt vor?", frage: t, tipps: ["Kommt je Schritt derselbe Betrag dazu oder derselbe Faktor?", REGEL_ART, "„Jeden Tag halbiert sich die Menge“: immer mal 0,5, also exponentiell"],
    });
  },
  3() {
    const k = aus([1, 2, 3, 4]), a = aus([2, 3, 1.5, 0.5, 0.25]), m = aus([2, 3, 1.5, 0.5].filter((n) => n !== a && n !== rund(1 / a)));
    if (k === a || k === rund(1 / a)) return null;
    return auswahl({
      auftrag: "Welche Gleichung gehört zum Graphen?", daten: [k, a].join(), bild: gitter({ bereich: BER, linien: kurven((x) => k * a ** x, BER) }), richtig: eg(k, a),
      falsch: [[eg(k, rund(1 / a)), a > 1 ? "Der Graph steigt. Die Basis ist größer als 1." : "Der Graph fällt. Die Basis ist kleiner als 1."], [eg(k, m), "Der Schnittpunkt mit der y-Achse passt. Prüfe den y-Wert für x = 1 oder x = −1."], [eg(k === 1 ? 2 : 1, a), "Lies den Schnittpunkt mit der y-Achse ab. Er liefert k."]],
      tipps: ["Wo schneidet der Graph die y-Achse? Steigt oder fällt er?", REGEL_EXP, "Durch (0|5) und (1|20): k = 5, a = 4, also y = 5 · 4ˣ"],
    });
  },
};

// ---------- WPFG I, Nahkampf: Logarithmensätze ----------
const REGEL_LS = `${log("a", "(u · v)")} = ${log("a", "u")} + ${log("a", "v")}, ${log("a", "(u : v)")} = ${log("a", "u")} − ${log("a", "v")}, ${log("a", hoch("u", "k"))} = k · ${log("a", "u")}`;
const saetze = {
  1() {
    const [a, m] = aus([[2, 6], [3, 4], [4, 3], [5, 3], [6, 3], [10, 3], [12, 2]]), n = ganz(1, m), p = a ** n, teiler = Array.from({ length: Math.min(p, 200) }, (_, i) => i + 1).filter((t) => t > 1 && p % t === 0 && t < p), u = aus(teiler.length ? teiler : [0]), v = p / u;
    if (!u || [u, v].some((t) => Number.isInteger(rund(lg(a, t))))) return null;
    return {
      auftrag: "Fasse zusammen und berechne ohne Taschenrechner.", zeilen: [`${log(a, u)} + ${log(a, v)} = {0}`], loesung: [n],
      fehler: [bei([p], `Das ist das Produkt. Berechne noch ${log(a, p)}.`), bei([rund(p / a)], `Gesucht ist der Exponent: ${hoch(a, "x")} = ${zahl(p)}`), bei([u + v], "Beim Addieren von Logarithmen werden die Numeri multipliziert.")].map(([f, h]) => [(w) => w[0] !== n && f(w), h]),
      tipps: ["Lässt sich die Summe als ein einziger Logarithmus schreiben?", REGEL_LS, `${log(14, 7)} + ${log(14, 28)} = ${log(14, 196)} = 2`],
    };
  },
  2() {
    const [a, m] = aus([[2, 5], [3, 4], [4, 3], [5, 3], [6, 2], [10, 3]]), n = ganz(1, m), v = ganz(2, 12), u = a ** n * v;
    if (Number.isInteger(rund(lg(a, v))) || u > 2000) return null;
    if (Math.random() < 0.4) {
      const k = ganz(2, 4), c = aus([2, 3, 5, 7]);
      if (c === a || c === 2 && a === 4) return null;
      return {
        variante: "faktor", auftrag: "Ergänze den Faktor.", zeilen: [`${log(a, c ** k)} = {0} · ${log(a, c)}`], loesung: [k],
        fehler: [bei([c ** (k - 1)], "Schreibe den Numerus als Potenz. Der Exponent wird zum Faktor."), bei([c], "Gesucht ist der Exponent, nicht die Basis der Potenz.")].map(([f, h]) => [(w) => w[0] !== k && f(w), h]),
        tipps: ["Schreibe den Numerus links als Potenz des Numerus rechts.", REGEL_LS, `${log(3, 1331)} = ${log(3, "11³")} = 3 · ${log(3, 11)}`],
      };
    }
    return {
      variante: "differenz", auftrag: "Fasse zusammen und berechne ohne Taschenrechner.", zeilen: [`${log(a, u)} − ${log(a, v)} = {0}`], loesung: [n],
      fehler: [bei([a ** n], `Das ist der Quotient. Berechne noch ${log(a, a ** n)}.`), bei([u - v], "Beim Subtrahieren von Logarithmen werden die Numeri dividiert.")].map(([f, h]) => [(w) => w[0] !== n && f(w), h]),
      tipps: ["Lässt sich die Differenz als ein einziger Logarithmus schreiben?", REGEL_LS, `${log(7, 98)} − ${log(7, 2)} = ${log(7, 49)} = 2`],
    };
  },
  3() {
    const p = ganz(2, 5), q = ganz(2, 5), a = aus([2, 3, 5, "a"]), L = (t) => log(a, t), teil = Math.random() < 0.5, z = teil ? "−" : "+";
    if (p === q) return null;
    const wahr = `${p} · ${L("x")} ${z} ${q} · ${L("y")}`, t = L(teil ? `(${hoch("x", p)} : ${hoch("y", q)})` : `(${hoch("x", p)} · ${hoch("y", q)})`), hin = Math.random() < 0.5;
    return auswahl(hin ? {
      variante: "zerlegen", auftrag: "Zerlege mit den Logarithmensätzen (x, y > 0).", zeilen: [t], richtig: wahr, falsch: [[`${p} · ${L("x")} ${teil ? "+" : "−"} ${q} · ${L("y")}`, teil ? "Ein Quotient wird zur Differenz." : "Ein Produkt wird zur Summe."], [`${p} · ${L("x")} ${teil ? ":" : "·"} ${q} · ${L("y")}`, "Aus Punktrechnung im Numerus wird Strichrechnung bei den Logarithmen."], [`${p * q} · (${L("x")} ${z} ${L("y")})`, "Jeder Exponent gehört nur zu seiner Variablen."]],
      tipps: ["Zerlege zuerst das Produkt oder den Quotienten, dann die Potenzen.", REGEL_LS, `${log("a", "(x⁷ · y)")} = 7 · ${log("a", "x")} + ${log("a", "y")}`],
    } : {
      variante: "fassen", auftrag: "Fasse zu einem Logarithmus zusammen (x, y > 0).", zeilen: [wahr], richtig: t, falsch: [[L(teil ? `(${hoch("x", p)} · ${hoch("y", q)})` : `(${hoch("x", p)} : ${hoch("y", q)})`), teil ? "Eine Differenz wird zum Quotienten." : "Eine Summe wird zum Produkt."], [L(teil ? `(${hoch("x", p)} − ${hoch("y", q)})` : `(${hoch("x", p)} + ${hoch("y", q)})`), "Der Logarithmus einer Summe lässt sich nicht so zerlegen."], [L(teil ? `(${p}x : ${q}y)` : `(${p}x · ${q}y)`), "Ein Faktor vor dem Logarithmus wird zum Exponenten."]],
      tipps: ["Was wird aus den Faktoren vor den Logarithmen?", REGEL_LS, `7 · ${log("a", "x")} + ${log("a", "y")} = ${log("a", "(x⁷ · y)")}`],
    });
  },
};

// ---------- WPFG I, Fernkampf: verschobene Graphen und Umkehrfunktion ----------
const REGEL_VE = `y = k · ${hoch("a", "x − c")} + d hat die Asymptote y = d. y = k · ${log("a", "(x − c)")} + d hat die Asymptote x = c und ist nur für x > c definiert (k > 0, a > 1).`;
const efkt = (k, a, c, d) => `y = ${faktor(k, " · ")}${hoch(zahl(a), verschoben(c, false))}${pm(d)}`;
const lfkt = (k, a, c, d) => `y = ${faktor(k, " · ")}${log(a, c ? `(${verschoben(c, false)})` : "x")}${pm(d)}`;
const funktionen = {
  1() {
    const e = Math.random() < 0.5, k = aus([1, 2, 3, 0.5]), a = aus([2, 3, 4, 5, 1.5]), c = nichtNull(-9, 9), d = nichtNull(-9, 9), l = e ? d : c;
    if (Math.abs(c) === Math.abs(d)) return null;
    return {
      variante: e ? "exp" : "log", auftrag: "Gib die Gleichung der Asymptote an.", zeilen: [(e ? efkt : lfkt)(k, a, c, d), `${e ? "y" : "x"} = {0}`], loesung: [l],
      fehler: [bei([-l], VORZ), bei([e ? c : d], e ? "Die Asymptote ist waagrecht. Welchem y-Wert nähert sich der Graph?" : "Die Asymptote ist senkrecht. Für welches x wird die Klammer null?"), bei([0], "Das gilt nur für den unverschobenen Graphen.")],
      tipps: [e ? "Welchem Wert nähert sich y, wenn die Potenz fast 0 ist?" : "Für welche x ist der Logarithmus definiert? Wo liegt die Grenze?", REGEL_VE, `y = ${hoch(7, "x + 20")} − 11: y = −11. y = ${log(7, "(x + 20)")} − 11: x = −20`],
    };
  },
  2() {
    const e = Math.random() < 0.5, k = aus([1, 2, 3]), a = aus([2, 3, 4, 5]), c = nichtNull(-9, 9), d = nichtNull(-9, 9), I = (n) => `]${zahl(n)}; ∞[`, R = "ℝ", s = (D, W) => `D = ${D}, W = ${W}`;
    if (Math.abs(c) === Math.abs(d)) return null;
    return auswahl({
      variante: e ? "exp" : "log", auftrag: "Welche Definitions- und Wertemenge hat die Funktion?", zeilen: [(e ? efkt : lfkt)(k, a, c, d)], richtig: e ? s(R, I(d)) : s(I(c), R),
      falsch: [[e ? s(I(c), R) : s(R, I(d)), e ? "In den Exponenten darf man jede Zahl einsetzen." : "Der Numerus muss positiv sein."], [e ? s(R, I(-d)) : s(I(-c), R), "Prüfe das Vorzeichen der Grenze."], [e ? s(R, I(c)) : s(I(d), R), e ? "Die Zahl im Exponenten verschiebt nur nach links oder rechts." : "Die Zahl am Ende verschiebt nur nach oben oder unten."], [s(R, R), e ? "Die Potenz ist immer positiv." : "Der Numerus muss positiv sein."]],
      tipps: ["Was darfst du für x einsetzen? Welche y-Werte kommen heraus?", REGEL_VE, `y = ${hoch(7, "x + 20")} − 11: D = ℝ, W = ]−11; ∞[`],
    });
  },
  3() {
    const e = Math.random() < 0.6, a = aus([2, 3, 4, 5, 1.5]), c = nichtNull(-6, 6), d = nichtNull(-6, 6), F = e ? lfkt : efkt, G = e ? efkt : lfkt;
    if (Math.abs(c) === Math.abs(d)) return null;
    return auswahl({
      variante: e ? "exp" : "log", auftrag: "Wie lautet die Gleichung der Umkehrfunktion?", zeilen: [`f: ${G(1, a, c, d)}`], richtig: F(1, a, d, c), falsch: [[F(1, a, c, d), "Vertausche x und y. Die Verschiebungen tauschen dabei die Rollen."], [F(1, a, -d, -c), "Beim Umstellen wechseln die Rechenzeichen."], [G(1, a, d, c), e ? "Die Umkehrung einer Exponentialfunktion ist eine Logarithmusfunktion." : "Die Umkehrung einer Logarithmusfunktion ist eine Exponentialfunktion."]],
      tipps: ["Vertausche x und y und löse nach y auf.", `Umkehren: x und y vertauschen. Aus x = ${hoch("a", "y")} folgt y = ${log("a", "x")} und umgekehrt.`, `y = ${hoch(7, "x − 8")} + 9: x − 9 = ${hoch(7, "y − 8")}; y = ${log(7, "(x − 9)")} + 8`],
    });
  },
};

// ---------- WPFG II/III, Nahkampf: Zeit berechnen ----------
const zeit = {
  1() {
    const v = aus([2, 3]), n = ganz(2, v === 2 ? 6 : 4), T = aus([1, 2, 3, 4, 5, 6]), k = ganz(2, 9) * 10, e = k * v ** n;
    if (n * T === n && Math.random() < 0.7) return null;
    return {
      auftrag: `Nach wie vielen Stunden sind es ${zahl(e)} Bakterien?`, frage: `Am Anfang sind es ${k} Bakterien. Ihre Zahl ${v === 2 ? "verdoppelt" : "verdreifacht"} sich ${T === 1 ? "jede Stunde" : `alle ${T} Stunden`}.`, zeilen: ["{0} Stunden"], loesung: [n * T],
      fehler: [T > 1 && bei([n], `So oft ${v === 2 ? "verdoppelt" : "verdreifacht"} sich die Zahl. Jeder Schritt dauert ${T} Stunden.`), bei([rund((e / k) * T)], "Das wäre lineares Wachstum. Zähle die Schritte."), bei([rund((e / k / v) * T)], "Zähle, wie oft mit dem Faktor multipliziert wird.")].filter(Boolean).map(([f, h]) => [(w) => w[0] !== n * T && f(w), h]),
      tipps: ["Mit welchem Faktor ist die Zahl insgesamt gewachsen?", `Teile durch den Anfangswert und schreibe das Ergebnis als Potenz von ${v}. Der Exponent zählt die Schritte.`, "von 7 auf 7000, alle 9 Stunden mal 10: Faktor 1000 = 10³, also 27 Stunden"],
    };
  },
  2() {
    const auf = Math.random() < 0.5, p = aus(auf ? [1.5, 2, 3, 4, 5, 8] : [3, 4, 5, 6, 8, 10, 12]), a = 1 + (auf ? p : -p) / 100, k = ganz(3, 40) * 100, z = aus(auf ? [1.25, 1.5, 2] : [0.4, 0.5, 0.6, 0.75]), e = rund(k * z), x = lg(a, z);
    return { variante: auf ? "zunahme" : "abnahme", ...gerundet({
      auftrag: `Nach wie vielen Jahren sind es ${zahl(e)}?`, frage: auf ? `Ein Ort hat ${zahl(k)} Einwohner. Die Zahl wächst jedes Jahr um ${zahl(p)} %.` : `Eine Tierart hat noch ${zahl(k)} Brutpaare. Die Zahl nimmt jedes Jahr um ${zahl(p)} % ab.`, zeilen: ["{0} Jahre"], werte: [x],
      irrtum: [[Math.abs(z - 1) * 100 / p, "Das wäre eine lineare Änderung. Der Grundwert ändert sich aber jedes Jahr."], [Math.abs(lg(2 - a, z)), auf ? "Bei einer Zunahme ist der Faktor größer als 1." : "Bei einer Abnahme ist der Faktor kleiner als 1."], [-x, "Du hast den Quotienten umgekehrt."]],
      tipps: ["Stelle die Gleichung y = k · aˣ auf. Welche Größe fehlt?", `${REGEL_WF} ${REGEL_EG}`, `von 100 auf 300 bei 20 %: 3 = ${hoch("1,2", "x")}; x = ${log(1.2, 3)} ≈ 6,0`],
    }) };
  },
  3() {
    const T = aus([3, 5, 6, 8, 12, 15, 30]), p = aus([5, 10, 15, 20, 30, 35, 40, 60, 70, 80]), t = T * lg(0.5, p / 100), e = aus(["Stunden", "Tagen", "Jahren"]);
    return gerundet({
      auftrag: `Nach wie vielen ${e} sind noch ${p} % vorhanden?`, frage: `Ein radioaktiver Stoff hat eine Halbwertszeit von ${T} ${e}.`, zeilen: [`t = {0} ${e}`], werte: [t],
      irrtum: [[t / T, "Das ist die Zahl der Halbwertszeiten. Multipliziere noch mit der Halbwertszeit."], [T * lg(0.5, 1 - p / 100), "Es sind noch so viel Prozent vorhanden, nicht zerfallen."], [(1 - p / 100) * 2 * T, "Der Stoff zerfällt nicht gleichmäßig. In jeder Halbwertszeit halbiert sich der Rest."]],
      tipps: ["Wie viele Halbwertszeiten vergehen ungefähr?", `${hoch("0,5", bruch("t", "T"))} = Anteil, der noch vorhanden ist. Berechne den Exponenten mit dem Logarithmus.`, `T = 10, noch 25 %: ${hoch("0,5", bruch("t", 10))} = 0,25; t : 10 = 2; t = 20`],
    });
  },
};

// ---------- WPFG II/III, Fernkampf: Gleichungen aufstellen ----------
const aufstellen = {
  1() {
    const auf = Math.random() < 0.5, p = aus(auf ? [2, 3, 4, 5, 6, 7, 8] : [2, 3, 4, 5, 6, 8, 12, 15, 20, 25]), k = ganz(2, 60) * 50, a = rund(1 + (auf ? p : -p) / 100), was = aus(auf ? ["Ein Kapital von {k} Euro wächst jedes Jahr um {p} %.", "Ein Ort mit {k} Einwohnern wächst jedes Jahr um {p} %.", "Ein Wald mit {k} m³ Holz wächst jedes Jahr um {p} %."] : ["Ein Akku hat {k} Wh. Er verliert jedes Jahr {p} % seiner Kapazität.", "Ein Fahrrad für {k} Euro verliert jedes Jahr {p} % an Wert.", "Von {k} Litern verdunsten jede Woche {p} % des Rests."]);
    return auswahl({
      variante: auf ? "zunahme" : "abnahme", auftrag: "Welche Gleichung passt?", frage: was.replace("{k}", zahl(k)).replace("{p}", p), richtig: eg(k, a),
      falsch: [[eg(k, rund(2 - a)), auf ? "Bei einer Zunahme ist der Faktor größer als 1." : "Bei einer Abnahme ist der Faktor kleiner als 1."], [eg(k, rund(p / 100)), "Das ist nur die Änderung. Wie viel Prozent sind nach einem Schritt da?"], [`y = ${zahl(k)} ${auf ? "+" : "−"} ${zahl(rund((k * p) / 100))} · x`, "Das wäre lineares Wachstum mit immer gleichem Betrag."]],
      tipps: ["Ist die Änderung ein fester Betrag oder ein fester Prozentsatz?", `${REGEL_EXP} ${REGEL_WF}`, `90 Euro, jedes Jahr 70 % weniger: y = 90 · ${hoch("0,3", "x")}`],
    });
  },
  2() {
    const k = aus([2, 4, 5, 8, 10, 20, 40, 100, 200]), a = aus([0.5, 0.2, 0.8, 0.9, 1.1, 1.2, 1.5, 2, 3, 4]), y = [0, 1, 2].map((x) => rund(k * a ** x));
    if (!y.every(kurz) || k === a) return null;
    return {
      auftrag: "Die Tabelle gehört zu y = k · aˣ. Bestimme k und a.", zeilen: [tabelle(["x", 0, 1, 2], ["y", ...y]), "k = {0}, a = {1}"], loesung: [k, a],
      fehler: [bei([k, rund(1 / a)], "k stimmt. Teile einen Wert durch den vorherigen, nicht umgekehrt."), bei([k, rund(y[1] - y[0])], "k stimmt. a ist ein Faktor, keine Differenz."), bei([a, k], "Du hast k und a vertauscht."), bei([y[1], null], "k ist der Wert für x = 0."), bei([k, null], "k stimmt. a ist der Quotient benachbarter Werte.")].map(([f, h]) => [(w) => (w[0] !== k || w[1] !== a) && f(w), h]),
      tipps: ["Welcher Wert gehört zu x = 0? Mit welchem Faktor geht es weiter?", REGEL_EXP, "7; 42; 252: k = 7 und a = 42 : 7 = 6"],
    };
  },
  3() {
    const h = aus([1, 1.2, 1.5, 1.6, 2, 2.4, 2.5]), p = aus([60, 65, 70, 75, 80, 85]), z = aus([10, 20, 25, 30, 40, 50]), x = lg(p / 100, z / 100), n = Math.ceil(x);
    if (Math.abs(x - Math.round(x)) < 0.04 || n < 2) return null;
    return {
      auftrag: `Nach dem wievielten Bodenkontakt springt der Ball erstmals weniger als ${z} % der Anfangshöhe hoch?`, frage: `Ein Ball fällt aus ${zahl(h)} m Höhe. Nach jedem Bodenkontakt erreicht er noch ${p} % der vorherigen Höhe.`, zeilen: ["Nach dem {0}. Bodenkontakt"], loesung: [n],
      fehler: [bei([n - 1], "Setze deine Zahl ein: Der Ball springt noch zu hoch."), bei([n + 1], "Der Ball war schon beim Kontakt davor niedrig genug."), [(w) => !Number.isInteger(w[0]), "Gesucht ist eine ganze Zahl. Runde passend."]],
      tipps: ["Stelle eine Gleichung für den Anteil der Höhe nach x Bodenkontakten auf.", `Löse ${hoch(zahl(p / 100), "x")} = ${zahl(z / 100)} mit dem Logarithmus und runde auf die nächste ganze Zahl auf.`, `90 % und Grenze 60 %: x = ${log(0.9, 0.6)} ≈ 4,8, also nach dem 5. Kontakt`],
    };
  },
};

const gemeinsam = (g) => ({ holzfaeller: ["Exponentialfunktionen: Werte und Gleichung", funktionswerte], steinbruch: ["Logarithmus im Kopf", logarithmus], feld: ["Exponentialgleichungen", gleichungen(g)], muehle: ["Wachstumsfaktor und Prozent", wachstumsfaktor], baeckerei: ["Wachstum und Abnahme", wachstum], turm: ["Wachstumsarten und Graphen", arten] });
const TYPEN = {
  I: themaTypen({ ...gemeinsam("I"), wache: ["Logarithmensätze", saetze], werfer: ["Asymptoten und Umkehrfunktion", funktionen] }),
  "II/III": themaTypen({ ...gemeinsam("II/III"), wache: ["Zeit mit dem Logarithmus berechnen", zeit], werfer: ["Gleichungen aufstellen", aufstellen] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
