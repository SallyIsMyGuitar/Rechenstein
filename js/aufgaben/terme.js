// Aufgabenvorlagen zum Lernbereich „Terme, Gleichungen und Ungleichungen“ (Klasse 7, WPFG I und II/III).
// Aufbau einer Vorlage: siehe potenzen.js.
import { ganz, aus, mischen, gleich, zahl, klammer, hoch } from "./satz.js";
import { auswahl, einordnen, euro, mit, nichtNull, passend, rund, themaTypen } from "./vorlagen.js";
import { zahlengerade } from "./skizze.js";

const LOESE = "Löse die Gleichung.";
const PROBE = "Mach die Probe: Setze dein Ergebnis in die Gleichung ein.";
const MENGE = "L = {{0}}";
// Glied mit Variable: 1x schreibt man x
export const glied = (k, v = "x") => `${k === 1 ? "" : k === -1 ? "−" : zahl(k)}${v}`;
// Summe aus Gliedern [Zahl, Variable oder ""]
export const summe = (...glieder) => glieder.map(([k, v], i) => {
  const s = v ? glied(Math.abs(k), v) : zahl(Math.abs(k));
  return i ? `${k < 0 ? " − " : " + "}${s}` : `${k < 0 ? "−" : ""}${s}`;
}).join("");
export const linear = (a, b) => summe([a, "x"], ...(b ? [[b, ""]] : []));

// ---------- Holzfäller: Terme zusammenfassen ----------
const REGEL_GLEICHARTIG = "Gleichartige Glieder haben dieselbe Variable mit demselben Exponenten. Nur ihre Koeffizienten werden addiert oder subtrahiert.";
const REGEL_POTENZ = `Ordne: Zahlen zu Zahlen, Variablen zu Variablen. Bei gleicher Basis gilt ${hoch("x", "m")} · ${hoch("x", "n")} = ${hoch("x", "m + n")} und ${hoch("x", "m")} : ${hoch("x", "n")} = ${hoch("x", "m − n")}.`;
// Geschweifte Klammern um eine einzelne Ziffer würden als Eingabefeld gelesen.
export const mengeAus = (inhalt) => `&#123;${inhalt}&#125;`;
const G_OHNE = `G = ℚ∖${mengeAus(0)}`;

const zusammenfassen = {
  1() {
    const v = aus(["x", "a", "y", "b"]), k = [ganz(2, 9), nichtNull(-9, 9), ...(Math.random() < 0.5 ? [nichtNull(-6, 9)] : [])], s = k.reduce((a, b) => a + b, 0);
    if (Math.abs(s) < 2) return null;
    return {
      auftrag: "Fasse zusammen.",
      zeilen: [`${summe(...k.map((n) => [n, v]))} = {0}${v}`],
      loesung: [s],
      fehler: [
        [(w) => w[0] === k.reduce((a, b) => a * b, 1), "Du hast die Koeffizienten multipliziert. Hier werden sie addiert oder subtrahiert."],
        [(w) => w[0] === k.reduce((a, b) => a + Math.abs(b), 0), "Achte auf die Rechenzeichen vor den Gliedern. Ein Minus gehört zum Glied dahinter."],
        [(w) => w[0] === -s, "Der Betrag stimmt. Prüfe das Vorzeichen."],
      ],
      tipps: [`Wie viele ${v} sind es am Anfang, wie viele kommen dazu oder fallen weg?`, REGEL_GLEICHARTIG, "11z − 14z + 5z = (11 − 14 + 5)z = 2z"],
    };
  },
  2() {
    const v = aus(["x", "a", "y"]), a = nichtNull(-9, 9), b = nichtNull(-9, 12), c = nichtNull(-9, 9), d = nichtNull(-9, 12), k = a + c, z = b + d;
    if (Math.abs(k) < 2 || z < 1 || (a > 0 && b > 0 && c > 0 && d > 0)) return null;
    return {
      auftrag: "Fasse gleichartige Glieder zusammen.",
      zeilen: [summe([a, v], [b, ""], [c, v], [d, ""]), `= {0}${v} + {1}`],
      loesung: [k, z],
      fehler: [
        [(w) => w[0] === a + b + c + d, `Zahlen mit ${v} und Zahlen ohne ${v} sind nicht gleichartig. Fasse sie getrennt zusammen.`],
        [(w) => w[0] === a - c || w[1] === b - d, "Ein Rechenzeichen stimmt nicht. Nimm jedes Glied mit dem Zeichen, das davorsteht."],
        [(w) => w[0] === z && w[1] === k, `Du hast die Felder vertauscht. Vor ${v} steht der Koeffizient.`],
        [(w) => w[0] === -k || w[1] === -z, "Der Betrag stimmt. Prüfe das Vorzeichen."],
      ],
      tipps: ["Welche Glieder sind gleichartig?", `${REGEL_GLEICHARTIG} Ordne zuerst und nimm dabei das Vorzeichen mit.`, "13z − 4 − 15z + 21 = 13z − 15z − 4 + 21 = −2z + 17"],
    };
  },
  3() {
    const v = aus(["x", "a", "y"]);
    if (Math.random() < 0.5) {
      const p = ganz(2, 6), q = nichtNull(-6, 6), m = ganz(1, 4), n = ganz(1, 4), drei = Math.random() < 0.5, k = p * q, e = m + n;
      if (Math.abs(q) < 2 || m === n && m === 1 && !drei) return null;
      const zweiter = `${zahl(q)}${n === 1 ? v : hoch(v, n)}`, x = m === 1 ? v : hoch(v, m);
      return {
        variante: "mal",
        auftrag: "Vereinfache so weit wie möglich.",
        zeilen: [`${p}${drei ? " · " : ""}${x} · ${q < 0 ? `(${zweiter})` : zweiter} = {0}${v}<sup>{1}</sup>`],
        loesung: [k, e],
        fehler: [
          [(w) => w[0] === p + q, "Die Koeffizienten werden hier multipliziert, nicht addiert."],
          [(w) => w[0] === -k, "Der Betrag des Koeffizienten stimmt. Prüfe das Vorzeichen."],
          [(w) => w[1] === m * n, `Schreibe die Potenzen als Produkte und zähle die Faktoren ${v}. Die Exponenten werden addiert.`],
          [(w) => (m === 1 || n === 1) && w[1] === e - 1, `${v} ohne Exponent heißt ${v}<sup>1</sup>. Dieser Faktor zählt mit.`],
        ],
        tipps: ["Was wird mit den Zahlen gerechnet, was mit den Potenzen?", REGEL_POTENZ, `7 · z · 3${hoch("z", 5)} = 7 · 3 · ${hoch("z", 1)} · ${hoch("z", 5)} = 21${hoch("z", 6)}`],
      };
    }
    const q = nichtNull(-6, 6), k = ganz(2, 9), n = ganz(1, 3), e = ganz(2, 5), m = n + e, p = q * k;
    if (Math.abs(q) < 2 || p < 0 && Math.random() < 0.5) return null;
    const teiler = `${zahl(q)}${n === 1 ? v : hoch(v, n)}`;
    return {
      variante: "geteilt",
      auftrag: "Vereinfache so weit wie möglich.",
      zeilen: [`<span class="klein">${G_OHNE}</span>`, `${zahl(p)}${hoch(v, m)} : (${teiler}) = {0}${v}<sup>{1}</sup>`],
      loesung: [k, e],
      fehler: [
        [(w) => w[0] === p - q, "Die Koeffizienten werden dividiert, nicht subtrahiert."],
        [(w) => w[0] === -k, "Der Betrag des Koeffizienten stimmt. Minus durch Minus ergibt Plus."],
        [(w) => w[1] === m + n, "Beim Dividieren von Potenzen mit gleicher Basis werden die Exponenten subtrahiert."],
        [(w) => gleich(w[1], m / n), "Die Exponenten werden subtrahiert, nicht dividiert."],
        [(w) => n === 1 && w[1] === m, `${v} ohne Exponent heißt ${v}<sup>1</sup>. Dieser Faktor wird mitgekürzt.`],
      ],
      tipps: ["Schreibe die Division als Bruch. Welche Faktoren lassen sich kürzen?", REGEL_POTENZ, `44${hoch("z", 7)} : (4${hoch("z", 2)}) = (44 : 4) · ${hoch("z", "7 − 2")} = 11${hoch("z", 5)}`],
    };
  },
};

// ---------- Steinbruch: Termwerte ----------
const T = (term) => `T(x) = ${term}`;
const termwert = {
  1() {
    const a = ganz(2, 9), b = nichtNull(-9, 12), x = ganz(2, 9), r = a * x + b;
    if (r < 0) return null;
    return {
      auftrag: "Berechne den Termwert.",
      zeilen: [T(linear(a, b)), `T(${x}) = {0}`],
      loesung: [r],
      fehler: [
        [(w) => w[0] === a + x + b, `${a}x bedeutet ${a} · x. Zwischen Zahl und Variable steht ein Malpunkt, den man weglässt.`],
        [(w) => w[0] === Number(`${a}${x}`) + b, `${a}x heißt nicht ${a}${x}, sondern ${a} · ${x}.`],
        [(w) => w[0] === a * (x + b), "Punkt vor Strich: Multipliziere zuerst, dann kommt die zweite Zahl dazu."],
        [(w) => w[0] === a * x - b, "Prüfe das Rechenzeichen vor der letzten Zahl."],
      ],
      tipps: ["Welche Zahl kommt an die Stelle von x?", "Ersetze x durch die Zahl und rechne Punkt vor Strich.", "T(x) = 12x − 5 für x = 3: T(3) = 12 · 3 − 5 = 31"],
    };
  },
  2() {
    const a = aus([2, 3, 4, 5, -2, -3]), b = nichtNull(-9, 9), x = ganz(-6, -2), r = a * x * x + b;
    return {
      auftrag: "Berechne den Termwert.",
      zeilen: [T(summe([a, hoch("x", 2)], [b, ""])), `T(${zahl(x)}) = {0}`],
      loesung: [r],
      fehler: [
        [(w) => w[0] === -a * x * x + b, `${hoch(x, 2)} = ${klammer(x)} · ${klammer(x)} ist positiv.`],
        [(w) => w[0] === a * x * 2 + b, `${hoch(x, 2)} heißt ${klammer(x)} · ${klammer(x)}, nicht ${klammer(x)} · 2.`],
        [(w) => w[0] === (a * x) ** 2 + b, "Der Exponent gehört nur zum x, nicht zum Koeffizienten. Potenziere zuerst, dann multipliziere."],
        [(w) => w[0] === a * x * x - b, "Prüfe das Rechenzeichen vor der letzten Zahl."],
      ],
      tipps: ["Welches Vorzeichen hat das Quadrat einer negativen Zahl?", "Setze die negative Zahl in Klammern ein. Reihenfolge: Potenz, dann Punkt, dann Strich.",
        `T(x) = 2${hoch("x", 2)} − 11 für x = −7: 2 · ${hoch(-7, 2)} − 11 = 2 · 49 − 11 = 87`],
    };
  },
  3() {
    const a = nichtNull(-8, 9), b = nichtNull(-12, 12), x = nichtNull(-9, 9), c = a * x + b;
    if (Math.abs(a) < 2 || Math.abs(x) < 2) return null;
    return {
      auftrag: `Für welche Zahl x hat der Term den Wert ${zahl(c)}?`,
      zeilen: [T(linear(a, b)), "x = {0}"],
      loesung: [x],
      fehler: [
        [(w) => w[0] === a * c + b, `Du hast ${zahl(c)} für x eingesetzt. ${zahl(c)} ist aber der Termwert, x ist gesucht.`],
        [(w) => gleich(w[0], (c + b) / a), "Beim Umformen hat ein Vorzeichen nicht gewechselt. Hebe die Zahl ohne x auf beiden Seiten mit der Gegenrechnung auf."],
        [(w) => w[0] === c - b, "Jetzt musst du noch durch den Koeffizienten von x dividieren."],
        [(w) => w[0] === -x, "Der Betrag stimmt. Prüfe das Vorzeichen."],
      ],
      tipps: ["Was ist gegeben: die Zahl für x oder der Termwert?", "Setze den Term gleich dem Termwert und löse die Gleichung.", "T(x) = 11x − 6 soll 49 sein: 11x − 6 = 49, also 11x = 55 und x = 5"],
    };
  },
};

// ---------- Feld: Gleichungen ax + b = c ----------
const REGEL_AEQU = "Forme auf beiden Seiten gleich um: erst die Zahl ohne x aufheben (Strichrechnung), dann durch den Koeffizienten von x dividieren.";
function gleichung(a, b, x, tipp) {
  const c = rund(a * x + b);
  return {
    auftrag: LOESE,
    zeilen: [`${linear(a, b)} = ${zahl(c)}`, MENGE],
    loesung: [x],
    fehler: [
      [(w) => gleich(w[0], (c + b) / a), `Um ${b < 0 ? "−" : "+"} ${zahl(Math.abs(b))} aufzuheben, brauchst du die Gegenrechnung: ${b < 0 ? "+" : "−"} ${zahl(Math.abs(b))} auf beiden Seiten.`],
      [(w) => gleich(w[0], rund(c - b)), `Das ist erst der Wert von ${glied(a)}. Dividiere noch durch ${klammer(a)}.`],
      [(w) => gleich(w[0], rund((c - b) * a)), "Du hast multipliziert. Dividiere durch den Koeffizienten von x."],
      [(w) => gleich(w[0], rund(c - b - a)), `Zwischen ${zahl(a)} und x steht ein Malpunkt. Die Gegenrechnung ist Dividieren, nicht Subtrahieren.`],
      [(w) => gleich(w[0], -x), "Der Betrag stimmt. Prüfe das Vorzeichen."],
    ],
    tipps: ["Was wurde mit x gerechnet? Mach es in umgekehrter Reihenfolge rückgängig.", `${REGEL_AEQU} ${PROBE}`, tipp],
  };
}
const gleichungen = {
  1: () => gleichung(ganz(2, 9), nichtNull(-15, 15), ganz(2, 12), "11x − 8 = 58; + 8 ergibt 11x = 66; : 11 ergibt x = 6; L = {6}"),
  2() {
    const x = nichtNull(-9, 9);
    return Math.abs(x) < 2 ? null : gleichung(-ganz(2, 9), nichtNull(-15, 15), x, "−11x + 4 = 37; − 4 ergibt −11x = 33; : (−11) ergibt x = −3; L = {−3}");
  },
  3() {
    const a = aus([0.5, 1.5, 2.5, 0.2, 0.4, 1.2, -0.5, -1.5, -0.4]), b = nichtNull(-60, 60) / 10, x = nichtNull(-12, 12);
    return Math.abs(x) < 2 || Number.isInteger(b) ? null : gleichung(a, b, x, "0,3x − 1,4 = 1,9; + 1,4 ergibt 0,3x = 3,3; : 0,3 ergibt x = 11; L = {11}");
  },
};

// ---------- Mühle: erst zusammenfassen, dann lösen ----------
const REGEL_ERST = `Fasse zuerst jede Seite für sich zusammen. ${REGEL_AEQU}`;
function sonderfall() {
  const a = ganz(2, 9), b = nichtNull(-9, 9), art = aus(["leer", "alle", "null"]), d = nichtNull(-9, 9), k = ganz(2, 6);
  if (d === b) return null;
  const links = art === "null" ? summe([a + k, "x"], [b, ""], [-a, "x"]) : summe([a, "x"], [b, ""], [-a, "x"]), rechts = art === "leer" ? d : b;
  const hinweis = { leer: `Zusammengefasst steht da ${zahl(b)} = ${zahl(d)}. Das stimmt für keine Zahl.`, alle: `Zusammengefasst steht da ${zahl(b)} = ${zahl(b)}. Das stimmt für jede Zahl.`,
    null: `Zusammengefasst steht da ${linear(k, b)} = ${zahl(b)}. Also ist ${k}x = 0.` }[art];
  const antworten = ["L = { }", "L = G", "L = {0}", `L = {${zahl(rechts)}}`].map((html) => [html, hinweis]);
  return {
    ...einordnen({ antworten, richtig: { leer: 0, alle: 1, null: 2 }[art], variante: "sonderfall",
      auftrag: "Bestimme die Lösungsmenge.",
      tipps: ["Was bleibt übrig, wenn du die linke Seite zusammenfasst?", "Falsche Aussage: keine Zahl passt, L = { }. Wahre Aussage: jede Zahl passt, L = G. Bleibt x übrig, löse wie gewohnt.",
        "12x + 1 − 12x = 5 wird zu 1 = 5, falsch, also L = { }. 12x + 1 − 12x = 1 wird zu 1 = 1, wahr, also L = G. 12x + 1 = 1 wird zu 12x = 0, also L = {0}"] }),
    zeilen: [`${links} = ${zahl(rechts)}`, `<span class="klein">G = ℚ</span>`],
  };
}
function fleck() {
  const a = nichtNull(-7, 9), x = nichtNull(-8, 8), b = nichtNull(-15, 20), c = a * x + b;
  if (Math.abs(a) < 2 || Math.abs(x) < 2 || b < 2) return null;
  return {
    variante: "fleck",
    auftrag: "Auf der Gleichung ist ein Tintenfleck. Welche Zahl steht darunter?",
    zeilen: [`${glied(a)} + <span class="leer"></span> = ${zahl(c)}`, `<span class="klein">L = ${mengeAus(zahl(x))}</span>`, `<span class="leer"></span> = {0}`],
    loesung: [b],
    fehler: [
      [(w) => w[0] === c + a * x, `${glied(a)} hat für x = ${zahl(x)} den Wert ${zahl(a * x)}. Welche Zahl musst du dazu addieren, um ${zahl(c)} zu erhalten?`],
      [(w) => w[0] === c - a - x, `${glied(a)} bedeutet ${zahl(a)} · x. Multipliziere zuerst.`],
      [(w) => w[0] === a * x, `Das ist der Wert von ${glied(a)}. Wie viel fehlt noch bis ${zahl(c)}?`],
    ],
    tipps: ["Die Lösung ist bekannt. Was passiert, wenn du sie einsetzt?", "Setze die Lösung für x ein. Dann bleibt nur die fehlende Zahl unbekannt.", "11x + ? = 40 mit L = {3}: 33 + ? = 40, also steht dort 7"],
  };
}
function langeGleichung() {
  const a = ganz(2, 9), c = aus([0.5, 1.5, 2.5, -0.5, -1.5]), b = nichtNull(-9, 9), d = nichtNull(-9, 9), x = nichtNull(-8, 8), k = a - c, r = rund(k * x + b + d);
  if (b + d === 0 || Math.abs(x) < 2 || b === d) return null;
  return {
    variante: "lang",
    auftrag: LOESE,
    zeilen: [`${summe([a, "x"], [b, ""], [-c, "x"], [d, ""])} = ${zahl(r)}`, MENGE],
    loesung: [x],
    fehler: [
      [(w) => gleich(w[0], (r - b - d) / (a + c)), "Prüfe das Zusammenfassen der x-Glieder. Das Rechenzeichen vor dem zweiten Glied gehört dazu."],
      [(w) => gleich(w[0], (r + b + d) / k), "Beim Aufheben der Zahl ohne x brauchst du die Gegenrechnung."],
      [(w) => gleich(w[0], r - b - d), "Dividiere noch durch den Koeffizienten von x."],
      [(w) => gleich(w[0], -x), "Der Betrag stimmt. Prüfe das Vorzeichen."],
    ],
    tipps: ["Welche Glieder auf der linken Seite sind gleichartig?", `${REGEL_ERST} ${PROBE}`, "12x + 3 − 1,5x − 8 = 16 wird zu 10,5x − 5 = 16, also 10,5x = 21 und x = 2"],
  };
}
const zusammengesetzt = {
  1() {
    const a = ganz(3, 12), c = nichtNull(-8, 8), x = ganz(2, 9), k = a + c;
    if (k < 2) return null;
    return {
      auftrag: LOESE,
      zeilen: [`${summe([a, "x"], [c, "x"])} = ${k * x}`, MENGE],
      loesung: [x],
      fehler: [
        [(w) => gleich(w[0], (k * x) / (a - c)), "Prüfe beim Zusammenfassen das Rechenzeichen zwischen den beiden x-Gliedern."],
        [(w) => w[0] === k * x - k, `Zusammengefasst steht da ${k}x = ${k * x}. Zwischen ${k} und x steht ein Malpunkt: Dividiere.`],
        [(w) => gleich(w[0], (k * x) / a), "Du hast nur das erste Glied beachtet. Fasse zuerst zusammen."],
      ],
      tipps: ["Wie oft kommt x auf der linken Seite insgesamt vor?", `${REGEL_ERST} ${PROBE}`, "17x − 4x = 39; 13x = 39; x = 3; L = {3}"],
    };
  },
  2() {
    const a = ganz(3, 12), b = nichtNull(-12, 12), c = nichtNull(-9, 9), x = nichtNull(-9, 9), k = a + c, r = k * x + b, beide = Math.random() < 0.5, t = ganz(2, 9);
    if (Math.abs(k) < 2 || Math.abs(x) < 2) return null;
    return {
      auftrag: LOESE,
      zeilen: [`${summe([a, "x"], [b, ""], [c, "x"])} = ${beide ? summe([r - t, ""], [t, ""]) : zahl(r)}`, MENGE],
      loesung: [x],
      fehler: [
        [(w) => gleich(w[0], (r - b) / (a - c)), "Prüfe beim Zusammenfassen das Rechenzeichen vor dem zweiten x-Glied."],
        [(w) => gleich(w[0], (r + b) / k), "Beim Aufheben der Zahl ohne x brauchst du die Gegenrechnung."],
        [(w) => w[0] === r - b, `Das ist erst der Wert von ${glied(k)}. Dividiere noch durch ${klammer(k)}.`],
        [(w) => gleich(w[0], r / (a + b + c)), "Glieder mit x und Zahlen ohne x sind nicht gleichartig. Fasse sie getrennt zusammen."],
        [(w) => w[0] === -x, "Der Betrag stimmt. Prüfe das Vorzeichen."],
      ],
      tipps: ["Was lässt sich auf jeder Seite zusammenfassen?", `${REGEL_ERST} ${PROBE}`, "14x + 5 − 3x = 30 + 8 wird zu 11x + 5 = 38, also 11x = 33 und x = 3"],
    };
  },
  3: () => passend(aus([sonderfall, fleck, langeGleichung])),
};

// ---------- Bäckerei: Sachaufgaben mit Gleichungen ----------
const FACH = { 2: "Doppelte", 3: "Dreifache", 4: "Vierfache", 5: "Fünffache", 6: "Sechsfache", 7: "Siebenfache", 8: "Achtfache" };
const REGEL_SACH = "Lege fest, wofür x steht. Übersetze den Text Schritt für Schritt in eine Gleichung, löse sie und prüfe am Text.";
const raetsel = (k, b, c) => `Das ${FACH[k]} einer Zahl, ${b < 0 ? "vermindert" : "vermehrt"} um ${Math.abs(b)}, ergibt ${zahl(c)}.`;

function raetselAlsGleichung() {
  const k = ganz(2, 8), b = nichtNull(-12, 12), x = ganz(3, 12), c = k * x + b, n = Math.abs(b), op = b < 0 ? "−" : "+", gegen = b < 0 ? "+" : "−";
  if (n < 2 || n === k || c < 1) return null;
  return auswahl({
    variante: "aufstellen",
    auftrag: "Welche Gleichung passt zum Zahlenrätsel?",
    frage: raetsel(k, b, c),
    richtig: `${k}x ${op} ${n} = ${c}`,
    falsch: [[`${k}x ${gegen} ${n} = ${c}`, `„${b < 0 ? "Vermindert" : "Vermehrt"}“ heißt ${b < 0 ? "subtrahieren" : "addieren"}.`],
      [`x + ${k} ${op} ${n} = ${c}`, `„Das ${FACH[k]}“ heißt ${k} · x, nicht x + ${k}.`],
      [`${k} · (x ${op} ${n}) = ${c}`, `Zuerst wird die Zahl mit ${k} multipliziert. Erst danach kommt die ${n} ins Spiel.`],
      [`${n}x ${op} ${k} = ${c}`, `Der Faktor ist ${k}, denn es geht um das ${FACH[k]} der Zahl.`]],
    tipps: ["Nenne die gesuchte Zahl x. Wie schreibst du das Vielfache davon?", "Vielfaches: Koeffizient vor x. Vermehrt um: plus. Vermindert um: minus. Ergibt: Gleichheitszeichen.", "Das Neunfache einer Zahl, vermindert um 4, ergibt 50: 9x − 4 = 50"],
  });
}
function raetselLoesen() {
  const k = ganz(2, 8), b = nichtNull(-12, 12), x = ganz(3, 12), c = k * x + b;
  if (Math.abs(b) < 2 || c < 1) return null;
  return {
    variante: "raetsel",
    auftrag: "Berechne die gesuchte Zahl.",
    frage: raetsel(k, b, c),
    zeilen: ["Zahl: {0}"],
    loesung: [x],
    fehler: [
      [(w) => gleich(w[0], (c + b) / k), `Mach „${b < 0 ? "vermindert" : "vermehrt"} um ${Math.abs(b)}“ mit der Gegenrechnung rückgängig.`],
      [(w) => w[0] === c - b, `Das ist das ${FACH[k]} der Zahl. Dividiere noch durch ${k}.`],
      [(w) => w[0] === c * k + b, `${c} ist das Ergebnis, nicht die gesuchte Zahl.`],
    ],
    tipps: ["Welche Gleichung beschreibt den Text, wenn die Zahl x heißt?", REGEL_SACH, "Das Neunfache einer Zahl, vermindert um 4, ergibt 50: 9x − 4 = 50; 9x = 54; x = 6"],
  };
}
function schenkel() {
  const basis = ganz(3, 15), s = ganz(4, 18), u = 2 * s + basis;
  if (2 * s <= basis || s === basis) return null;
  return {
    variante: "dreieck",
    auftrag: "Berechne die Länge eines Schenkels mit einer Gleichung.",
    frage: `Ein gleichschenkliges Dreieck hat ${mit(u, "cm")} Umfang. Die Basis ist ${mit(basis, "cm")} lang.`,
    zeilen: ["Schenkel: {0} cm"],
    loesung: [s],
    fehler: [
      [(w) => w[0] === u - basis, "Das sind beide Schenkel zusammen. Teile noch durch 2."],
      [(w) => gleich(w[0], u - 2 * basis), "Die Basis gibt es nur einmal, die Schenkel zweimal."],
      [(w) => gleich(w[0], u / 3), "Durch 3 teilen darfst du nur beim gleichseitigen Dreieck."],
      [(w) => gleich(w[0], (u + basis) / 2), "Die Basis wird vom Umfang abgezogen."],
    ],
    tipps: ["Aus welchen drei Seiten setzt sich der Umfang zusammen?", "Nenne den Schenkel x. Dann gilt für den Umfang: 2x + Basis = Umfang.", "Umfang 52 cm, Basis 12 cm: 2x + 12 = 52; 2x = 40; x = 20. Ein Schenkel ist 20 cm lang"],
  };
}
function rechteckSeite() {
  const b = ganz(3, 14), d = ganz(2, 9), u = 4 * b + 2 * d;
  return {
    variante: "rechteck",
    auftrag: "Berechne die Breite des Rechtecks mit einer Gleichung.",
    frage: `Ein rechteckiges Beet ist ${mit(d, "m")} länger als breit. Der Zaun rundherum ist ${mit(u, "m")} lang.`,
    zeilen: ["Breite: {0} m"],
    loesung: [b],
    fehler: [
      [(w) => w[0] === b + d, "Das ist die Länge. Gefragt ist die Breite, sie ist kürzer."],
      [(w) => gleich(w[0], (u - d) / 4), `Im Umfang kommt die Länge zweimal vor, also auch zweimal ${mit(d, "m")}.`],
      [(w) => gleich(w[0], (u - d) / 2), "Du hast nur eine Länge und eine Breite gerechnet. Der Umfang besteht aus vier Seiten."],
      [(w) => gleich(w[0], u / 4), "Ein Viertel des Umfangs wäre die Seite eines Quadrats. Hier sind die Seiten verschieden lang."],
    ],
    tipps: ["Nenne die Breite x. Wie lautet dann der Term für die Länge?", "Breite x, Länge x plus Unterschied. Der Umfang ist zweimal die Breite und zweimal die Länge.", "10 m länger als breit, Umfang 68 m: 2x + 2 · (x + 10) = 4x + 20 = 68; 4x = 48; x = 12"],
  };
}
function fuhrwerk() {
  const g = ganz(3, 9), k = aus([1.5, 2, 2.5, 3]), x = ganz(4, 20), c = g + k * x;
  if (k * x === c - k || g === k) return null;
  return {
    variante: "fahrt",
    auftrag: "Berechne die Länge der Strecke mit einer Gleichung.",
    frage: `Eine Fahrt mit dem Taxi kostet ${euro(g)} Grundpreis und ${euro(k)} je Kilometer. Lena bezahlt ${euro(c)}.`,
    zeilen: ["Strecke: {0} km"],
    loesung: [x],
    fehler: [
      [(w) => gleich(w[0], c / k), "Der Grundpreis ist im Betrag schon enthalten. Ziehe ihn zuerst ab."],
      [(w) => gleich(w[0], c - g), `Das ist der Preis nur für die Kilometer. Teile noch durch ${euro(k)}.`],
      [(w) => gleich(w[0], (c + g) / k), "Der Grundpreis muss abgezogen werden, nicht addiert."],
      [(w) => gleich(w[0], rund(c / (g + k))), "Der Grundpreis fällt nur einmal an, nicht bei jedem Kilometer."],
    ],
    tipps: ["Welcher Teil des Preises ist fest, welcher hängt von der Strecke ab?", "Nenne die Strecke x (in km). Dann gilt: Preis je km · x + Grundpreis = Gesamtpreis.", "10 € Grundpreis, 4 € je km, Preis 58 €: 4x + 10 = 58; 4x = 48; x = 12. Die Strecke ist 12 km lang"],
  };
}
function aufeinander() {
  const n = ganz(8, 60), s = 3 * n + 3;
  return {
    variante: "folge",
    auftrag: "Berechne die drei Zahlen.",
    frage: `Drei aufeinanderfolgende natürliche Zahlen haben die Summe ${s}.`,
    zeilen: ["{0}; {1}; {2}"],
    loesung: [n, n + 1, n + 2],
    fehler: [
      [(w) => w[0] === n + 1 && w[1] === n + 2, "Du hast mit der mittleren Zahl begonnen. Gib zuerst die kleinste an."],
      [(w) => w[0] !== n && w[0] + w[1] + w[2] === s, "Die Summe stimmt, aber die Zahlen folgen nicht direkt aufeinander."],
      [(w) => w[0] !== n && w[1] === w[0] + 1 && w[2] === w[0] + 2, "Die Zahlen folgen aufeinander, aber die Summe passt noch nicht."],
    ],
    tipps: ["Die kleinste Zahl heißt x. Wie heißen die beiden nächsten?", "x + (x + 1) + (x + 2) = 3x + 3. Setze das gleich der Summe.", "Summe 300: 3x + 3 = 300; 3x = 297; x = 99. Die Zahlen sind 99, 100 und 101"],
  };
}
function alter() {
  const [a, b] = mischen(["Mia", "Ben", "Lena", "Jonas", "Emma", "Paul", "Nele", "Max"]), k = ganz(2, 4), j = ganz(6, 14), plusJ = ganz(2, 9), s = j + k * j + j + plusJ, c = "Tim";
  return {
    variante: "teilen",
    auftrag: "Berechne, wie viele Äpfel jedes Kind gesammelt hat.",
    frage: `${b} hat ${{ 2: "doppelt", 3: "dreimal", 4: "viermal" }[k]} so viele Äpfel wie ${a}, ${c} hat ${plusJ} mehr als ${a}. Zusammen sind es ${s}.`,
    zeilen: [`<span class="klein">${a}: {0}</span>`, `<span class="klein">${b}: {1}</span>`, `<span class="klein">${c}: {2}</span>`],
    loesung: [j, k * j, j + plusJ],
    fehler: [
      [(w) => gleich(w[0], s / (k + 2)), `Ziehe zuerst die ${plusJ} Äpfel ab, die ${c} mehr hat.`],
      [(w) => gleich(w[0], (s - plusJ) / (k + 1)), `Zähle die x-Glieder genau: ${a} x, ${b} ${k}x und ${c} noch einmal x.`],
      [(w) => w[0] === j && w[1] !== k * j || w[0] === j && w[2] !== j + plusJ, `${a} stimmt. Berechne daraus die beiden anderen.`],
      [(w) => w[0] !== j && w[0] + w[1] + w[2] === s, "Die Summe stimmt, aber die Verhältnisse im Text sind noch nicht erfüllt."],
    ],
    tipps: [`Alle vergleichen sich mit ${a}. Nenne diese Anzahl x.`, "Schreibe für jedes Kind einen Term mit x. Die Summe der drei Terme ist die Gesamtzahl.", "Einer x, einer 5x, einer x + 3, zusammen 143: 7x + 3 = 143; 7x = 140; x = 20. Also 20, 100 und 23"],
  };
}
const sachgleichungen = { 1: () => passend(aus([raetselAlsGleichung, raetselLoesen])), 2: () => passend(aus([schenkel, rechteckSeite, fuhrwerk])), 3: () => passend(aus([aufeinander, alter])) };

// ---------- Turm: Ungleichungen lösen ----------
const ZEICHEN = ["<", "≤", ">", "≥"], KEHR = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }, AENDERN = { "<": "≤", "≤": "<", ">": "≥", "≥": ">" };
const erfuellt = (z, a, b) => ({ "<": a < b, "≤": a <= b, ">": a > b, "≥": a >= b })[z];
const REGEL_UNGL = "Löse zuerst die zugehörige Gleichung, sie liefert die Grenze. Prüfe dann mit einer Zahl links und einer Zahl rechts der Grenze, welche Seite passt.";
const REGEL_NEGATIV = "Beim Multiplizieren oder Dividieren mit einer negativen Zahl kehrt sich das Ungleichheitszeichen um.";
const ungl = (a, b, z, c) => `${linear(a, b)} ${z} ${zahl(c)}`;

function ungleichungWaehlen(a, b, g, z, tipp) {
  const c = rund(a * g + b), l = a < 0 ? KEHR[z] : z, falscheGrenze = rund((c + b) / a);
  const test = rund(g + ({ "<": 1, "≤": 1 }[l] ?? -1));    // liegt außerhalb der Lösungsmenge
  return auswahl({
    auftrag: "Löse die Ungleichung.",
    richtig: `x ${l} ${zahl(g)}`,
    falsch: [[`x ${KEHR[l]} ${zahl(g)}`, a < 0 ? `Du hast durch eine negative Zahl dividiert. ${REGEL_NEGATIV}` : `Setze ${zahl(test)} ein: Die Ungleichung stimmt dann nicht. Die andere Seite der Grenze ist richtig.`],
      [`x ${AENDERN[l]} ${zahl(g)}`, `Setze die Grenze ${zahl(g)} ein: ${zahl(c)} ${z} ${zahl(c)} ist ${erfuellt(z, c, c) ? "wahr, sie gehört also dazu" : "falsch, sie gehört also nicht dazu"}.`],
      ...(Number.isInteger(falscheGrenze * 100) ? [[`x ${l} ${zahl(falscheGrenze)}`, "Die Grenze stimmt nicht. Hebe die Zahl ohne x mit der Gegenrechnung auf."]] : [[`x ${l} ${zahl(rund(c - b))}`, "Dividiere noch durch den Koeffizienten von x."]])],
    zeilen: [ungl(a, b, z, c), '<span class="klein">G = ℚ</span>'],
    tipps: ["Wo liegt die Grenze, und auf welcher Seite davon sind die Lösungen?", a < 0 ? `${REGEL_UNGL} ${REGEL_NEGATIV}` : REGEL_UNGL, tipp],
  });
}
const ungleichungen = {
  1() {
    const b = nichtNull(-12, 12), g = nichtNull(-9, 12), z = aus(ZEICHEN), a = aus([1, 1, 2, 3, 4, 5]), c = a * g + (a === 1 ? b : 0);
    return {
      variante: a === 1 ? "strich" : "punkt",
      auftrag: "Löse die Ungleichung. Bestimme die Grenze.",
      zeilen: [a === 1 ? ungl(1, b, z, c) : `${a}x ${z} ${zahl(c)}`, `x ${z} {0}`],
      loesung: [g],
      fehler: a === 1 ? [
        [(w) => w[0] === c + b, `Rechne auf beiden Seiten ${b < 0 ? "+" : "−"} ${Math.abs(b)}, dann steht x allein.`],
        [(w) => w[0] === c, `Rechts muss ebenfalls ${b < 0 ? "+" : "−"} ${Math.abs(b)} gerechnet werden.`],
      ] : [
        [(w) => w[0] === c * a, "Du hast multipliziert. Dividiere beide Seiten durch den Koeffizienten von x."],
        [(w) => w[0] === c - a, `Zwischen ${a} und x steht ein Malpunkt. Die Gegenrechnung ist Dividieren.`],
      ],
      tipps: ["Welche Zahl für x macht beide Seiten genau gleich groß?", REGEL_UNGL, "x + 13 < 20: Aus x + 13 = 20 folgt die Grenze 7. Probe mit 6: 19 < 20 ist wahr, also x < 7"],
    };
  },
  2: () => ungleichungWaehlen(ganz(2, 8), nichtNull(-12, 12), nichtNull(-6, 9), aus(ZEICHEN), "11x − 4 ≥ 29: Grenze aus 11x = 33 ist 3. Probe mit 4: 40 ≥ 29 ist wahr, also x ≥ 3"),
  3() {
    const a = aus([-2, -3, -4, -5, -6, -0.5, -1.5, -2.5]), g = nichtNull(-8, 8);
    return ungleichungWaehlen(a, nichtNull(-12, 12), g, aus(ZEICHEN), "−11x + 4 < 37: −11x < 33; : (−11), das Zeichen kehrt sich um: x > −3. Probe mit 0: 4 < 37 ist wahr");
  },
};

// ---------- Nahkampf: Lösungsmengen darstellen ----------
const REGEL_INTERVALL = "Zeigt die eckige Klammer zur Zahl hin, gehört die Grenze dazu (≤ oder ≥). Zeigt sie von der Zahl weg, gehört sie nicht dazu (< oder >).";
const menge = (bed) => `{x | ${bed}}`;
const intervall = (a, aDrin, b, bDrin) => `${a === null ? "]−∞" : `${aDrin ? "[" : "]"}${zahl(a)}`}; ${b === null ? "∞[" : `${zahl(b)}${bDrin ? "]" : "["}`}`;
const kette = (a, aDrin, b, bDrin) => `${zahl(a)} ${aDrin ? "≤" : "<"} x ${bDrin ? "≤" : "<"} ${zahl(b)}`;

function amStrahl() {
  const g = ganz(-4, 4), z = aus(ZEICHEN), kleiner = "<≤".includes(z), drin = "≤≥".includes(z), grenze = { wert: g, drin };
  return auswahl({
    auftrag: "Welche Ungleichung ist auf der Zahlengeraden dargestellt?",
    bild: zahlengerade({ von: -6, bis: 6, [kleiner ? "rechts" : "links"]: grenze }), daten: `${g}${z}`,
    richtig: `x ${z} ${zahl(g)}`,
    falsch: [[`x ${KEHR[z]} ${zahl(g)}`, `Markiert ist der Teil ${kleiner ? "links" : "rechts"} von ${zahl(g)}. Dort sind die Zahlen ${kleiner ? "kleiner" : "größer"}.`],
      [`x ${AENDERN[z]} ${zahl(g)}`, `Der Kreis bei ${zahl(g)} ist ${drin ? "ausgefüllt, die Zahl gehört also dazu" : "leer, die Zahl gehört also nicht dazu"}.`],
      [`x ${AENDERN[KEHR[z]]} ${zahl(g)}`, "Prüfe zuerst, welche Seite markiert ist, dann den Kreis an der Grenze."]],
    tipps: ["Sind die markierten Zahlen kleiner oder größer als die Grenze?", "Voller Kreis: Die Grenze gehört dazu (≤ oder ≥). Leerer Kreis: Sie gehört nicht dazu (< oder >).", "Markiert ist alles rechts von 8, der Kreis ist leer: x > 8"],
  });
}
function schreibweise() {
  const a = ganz(-8, 3), b = a + ganz(3, 8), [p, q] = [Math.random() < 0.5, Math.random() < 0.5], zuMenge = Math.random() < 0.5;
  const f = zuMenge ? (...x) => menge(kette(...x)) : intervall, hin = "Vergleiche die Klammern mit den Zeichen genau.";
  const klammern = (d, e) => [f(a, d, b, e), `${hin} ${zuMenge ? `Bei ${zahl(d === p ? b : a)} stimmt das Zeichen nicht.` : `Bei ${zahl(d === p ? b : a)} stimmt die Klammer nicht.`}`];
  return auswahl({
    variante: zuMenge ? "menge" : "intervall",
    auftrag: zuMenge ? "Welche Mengenschreibweise passt zum Intervall?" : "Welches Intervall passt zur Lösungsmenge?",
    zeilen: [`L = ${zuMenge ? intervall(a, p, b, q) : menge(kette(a, p, b, q))}`],
    richtig: f(a, p, b, q),
    falsch: [klammern(!p, q), klammern(p, !q), klammern(!p, !q)],
    tipps: ["Welche der beiden Grenzen gehört zur Menge, welche nicht?", REGEL_INTERVALL, "]10; 14] enthält 14, aber nicht 10: {x | 10 < x ≤ 14}"],
  });
}
function halboffen() {
  const a = ganz(2, 6), g = nichtNull(-7, 7), b = nichtNull(-9, 9), z = aus(ZEICHEN), kleiner = "<≤".includes(z), drin = "≤≥".includes(z);
  const art = (k, d) => (k ? intervall(null, false, g, d) : intervall(g, d, null, false));
  return auswahl({
    variante: "loesen",
    auftrag: "Löse die Ungleichung und wähle die Lösungsmenge.",
    zeilen: [ungl(a, b, z, a * g + b)],
    richtig: art(kleiner, drin),
    falsch: [[art(!kleiner, drin), `Die Lösung ist x ${z} ${zahl(g)}. Das sind die Zahlen ${kleiner ? "links" : "rechts"} von ${zahl(g)}.`],
      [art(kleiner, !drin), `Die Lösung ist x ${z} ${zahl(g)}. ${zahl(g)} gehört ${drin ? "" : "nicht "}dazu.`],
      [art(!kleiner, !drin), `Die Lösung ist x ${z} ${zahl(g)}. Prüfe Richtung und Klammer.`]],
    tipps: ["Löse zuerst die Ungleichung. In welche Richtung geht es ohne Ende weiter?", `${REGEL_INTERVALL} Bei ∞ und −∞ zeigt die Klammer immer nach außen.`, "9x + 1 ≥ 100 hat die Lösung x ≥ 11, also L = [11; ∞["],
  });
}
function zaehlen() {
  const a = ganz(-7, 1), b = a + ganz(3, 9), p = Math.random() < 0.5, q = Math.random() < 0.5, n = b - a - 1 + p + q;
  return {
    variante: "zaehlen",
    auftrag: "Wie viele ganze Zahlen gehören zur Lösungsmenge?",
    zeilen: [Math.random() < 0.5 ? kette(a, p, b, q) : intervall(a, p, b, q), '<span class="klein">G = ℤ</span>', "Anzahl: {0}"],
    loesung: [n],
    fehler: [
      [(w) => w[0] === b - a - 1 && (p || q), "Du hast eine Grenze ausgelassen, die dazugehört."],
      [(w) => w[0] === b - a + 1 && !(p && q), "Du hast eine Grenze mitgezählt, die nicht dazugehört."],
      [(w) => w[0] === n - 1 && a < 0, "Eine Zahl fehlt noch. Hast du die 0 mitgezählt?"],
      [(w) => w[0] === b - a, "Der Abstand der Grenzen ist nicht die Anzahl. Schreibe alle passenden Zahlen auf."],
    ],
    tipps: ["Schreibe die Zahlen der Reihe nach auf. Welche ist die erste, welche die letzte?", REGEL_INTERVALL, "−2 < x ≤ 1 erfüllen −1, 0 und 1. Das sind 3 ganze Zahlen"],
  };
}
function groessteZahl() {
  const a = ganz(3, 8), b = nichtNull(-9, 9), k = ganz(-5, 9), rest = ganz(1, a - 1), c = a * k + b + rest, z = aus(["<", "≤"]);
  return {
    variante: "groesste",
    auftrag: "Bestimme die größte ganze Zahl, die die Ungleichung erfüllt.",
    zeilen: [ungl(a, b, z, c), "x = {0}"],
    loesung: [k],
    fehler: [
      [(w) => w[0] === k + 1, `Setze ${zahl(k + 1)} ein: ${zahl(a * (k + 1) + b)} ${z} ${zahl(c)} ist falsch. Du musst die nächstkleinere ganze Zahl nehmen.`],
      [(w) => w[0] === k - 1, `${zahl(k - 1)} erfüllt die Ungleichung, aber es gibt noch eine größere Zahl.`],
      [(w) => w[0] === c - b, "Dividiere noch durch den Koeffizienten von x."],
    ],
    tipps: ["Wo liegt die Grenze? Sie ist hier keine ganze Zahl.", "Löse die Ungleichung und suche die nächste ganze Zahl, die noch links der Grenze liegt. Mach die Probe.", "9x + 2 < 50: 9x < 48. Für x = 5 ist 45 < 48 wahr, für x = 6 ist 54 < 48 falsch. Also x = 5"],
  };
}
const loesungsmengen = { 1: amStrahl, 2: () => passend(aus([schreibweise, schreibweise, halboffen])), 3: () => passend(aus([zaehlen, groessteZahl])) };

// ---------- Fernkampf: höchstens, mindestens, weniger als, mehr als ----------
const WOERTER = [
  ["höchstens", "≤", "heißt: genau so viele oder weniger."], ["mindestens", "≥", "heißt: genau so viele oder mehr."],
  ["weniger als", "<", "heißt: Die Zahl selbst gehört nicht dazu."], ["mehr als", ">", "heißt: Die Zahl selbst gehört nicht dazu."],
];
const SITUATIONEN = [
  ["In das Boot dürfen", "Personen"], ["Auf dem Karren liegen", "Säcke"], ["Im Korb sind", "Eier"], ["Für das Spiel braucht man", "Karten"],
  ["Zur Burgführung kommen", "Gäste"], ["Im Regal stehen", "Bücher"], ["Der Bus hat", "Sitzplätze"], ["In der Kiste liegen", "Nägel"],
];
const REGEL_WORTE = "höchstens: ≤, mindestens: ≥, weniger als: <, mehr als: >";
const sachungleichungen = {
  1() {
    const [wort, z, sinn] = aus(WOERTER), [anfang, was] = aus(SITUATIONEN), n = ganz(4, 60);
    return einordnen({
      auftrag: `Welche Ungleichung passt? x ist die Anzahl.`,
      frage: `${anfang} ${wort} ${n} ${was}.`,
      antworten: ZEICHEN.map((s) => [`x ${s} ${n}`, `„${wort[0].toUpperCase()}${wort.slice(1)}“ ${sinn}`]),
      richtig: ZEICHEN.indexOf(z),
      tipps: [`Darf es genau ${n} sein? Darf es eine Zahl darüber oder darunter sein?`, REGEL_WORTE, "Höchstens 70 heißt: 70 ist erlaubt, 71 nicht. Also x ≤ 70"],
    });
  },
  2() {
    if (Math.random() < 0.5) {
      const g = ganz(4, 15), k = ganz(2, 6), n = ganz(4, 12), rest = ganz(0, k - 1), h = g + k * n + rest;
      return {
        variante: "hoechstens",
        auftrag: "Berechne mit einer Ungleichung, wie viele Fahrten höchstens möglich sind.",
        frage: `Auf dem Jahrmarkt kostet der Eintritt ${euro(g)} und jede Fahrt ${euro(k)}. Emma will höchstens ${euro(h)} ausgeben.`,
        zeilen: ["Höchstens {0} Fahrten"],
        loesung: [n],
        fehler: [
          [(w) => w[0] === Math.floor(h / k), "Vom Geld geht zuerst der Eintritt weg."],
          [(w) => w[0] === n + 1, `${n + 1} Fahrten kosten mit Eintritt ${euro(g + k * (n + 1))}. Das ist zu viel.`],
          [(w) => w[0] === Math.floor(h / (g + k)), "Der Eintritt wird nur einmal bezahlt, nicht bei jeder Fahrt."],
          [(w) => w[0] === h - g, `Das ist das Geld für die Fahrten. Teile noch durch ${euro(k)}.`],
        ],
        tipps: ["Welcher Term beschreibt die Kosten für x Fahrten samt Eintritt?", "Preis je Fahrt · x + Eintritt ≤ Höchstbetrag. Geht es nicht auf, zählt die nächstkleinere ganze Zahl.", "20 € Eintritt, 7 € je Fahrt, höchstens 60 €: 7x + 20 ≤ 60; 7x ≤ 40. Für x = 5 passt es (35), für x = 6 nicht (42). Also 5 Fahrten"],
      };
    }
    const a = ganz(10, 60), k = ganz(4, 12), n = ganz(4, 12), rest = ganz(0, k - 1), z = a + k * n - rest;
    return {
      variante: "mindestens",
      auftrag: "Berechne mit einer Ungleichung, nach wie vielen Wochen das Geld reicht.",
      frage: `Paul hat ${euro(a)} gespart und legt jede Woche ${euro(k)} dazu. Er braucht mindestens ${euro(z)}.`,
      zeilen: ["Nach {0} Wochen"],
      loesung: [n],
      fehler: [
        [(w) => w[0] === n - 1, `Nach ${n - 1} Wochen sind es erst ${euro(a + k * (n - 1))}. Das reicht noch nicht.`],
        [(w) => w[0] === Math.ceil(z / k), "Paul hat am Anfang schon Geld. Ziehe es zuerst ab."],
        [(w) => w[0] === Math.ceil((z + a) / k), "Das Geld vom Anfang wird abgezogen, nicht addiert."],
        [(w) => w[0] === z - a, `So viel fehlt noch. Teile durch ${euro(k)} je Woche.`],
      ],
      tipps: ["Wie viel Geld hat Paul nach x Wochen? Schreibe einen Term.", "Betrag je Woche · x + Anfangsbetrag ≥ Ziel. Geht es nicht auf, zählt die nächstgrößere ganze Zahl.", "25 € am Anfang, 15 € je Woche, Ziel mindestens 90 €: 15x + 25 ≥ 90; 15x ≥ 65. Für x = 4 reicht es nicht (60), für x = 5 schon (75)"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const s = ganz(3, 12), g = ganz(4, 20), u = 2 * (s + g), z = aus(["weniger als", "höchstens"]), zeichen = z === "höchstens" ? "≤" : "<";
      if (s === g) return null;
      return {
        variante: "rechteck",
        auftrag: "Bestimme die Grenze für die andere Seitenlänge x (in cm).",
        frage: `Eine Seite eines Rechtecks ist ${mit(s, "cm")} lang. Der Umfang soll ${z} ${mit(u, "cm")} betragen.`,
        zeilen: [`x ${zeichen} {0}`],
        loesung: [g],
        fehler: [
          [(w) => w[0] === u - s, `Im Umfang kommt jede Seite zweimal vor, auch die mit ${mit(s, "cm")}.`],
          [(w) => w[0] === u - 2 * s, "Das ist die Grenze für zwei Seiten zusammen. Teile noch durch 2."],
          [(w) => gleich(w[0], (u - s) / 2), `Die Seite mit ${mit(s, "cm")} kommt zweimal vor.`],
          [(w) => gleich(w[0], u / s), "So rechnest du beim Flächeninhalt. Hier geht es um den Umfang."],
        ],
        tipps: ["Wie lautet der Term für den Umfang mit der unbekannten Seite x?", "Umfang: 2x + 2 · (bekannte Seite). Stelle damit eine Ungleichung auf und löse sie.", "Seite 15 cm, Umfang weniger als 80 cm: 2x + 30 < 80; 2x < 50; x < 25"],
      };
    }
    const n = ganz(9, 40), rest = ganz(1, 2), s = 3 * n + 3 + rest;
    return {
      variante: "folge",
      auftrag: "Bestimme die größtmögliche Zahl für die kleinste der drei Zahlen.",
      frage: `Drei aufeinanderfolgende natürliche Zahlen haben zusammen höchstens die Summe ${s}.`,
      zeilen: ["Kleinste Zahl: {0}"],
      loesung: [n],
      fehler: [
        [(w) => w[0] === n + 1, `${n + 1}, ${n + 2} und ${n + 3} ergeben ${3 * n + 6}. Das ist zu viel.`],
        [(w) => w[0] === n + 2, "Das ist die größte der drei Zahlen. Gefragt ist die kleinste."],
        [(w) => w[0] === n - 1, "Es geht noch eine Zahl größer. Prüfe die Summe."],
      ],
      tipps: ["Nenne die kleinste Zahl x. Wie heißen die beiden anderen, und wie groß ist die Summe?", "x + (x + 1) + (x + 2) = 3x + 3. Diese Summe darf höchstens so groß sein wie angegeben.", "Summe höchstens 200: 3x + 3 ≤ 200; 3x ≤ 197. Für x = 65 passt es (195), für x = 66 nicht (198). Also 65"],
    };
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Terme zusammenfassen", zusammenfassen],
  steinbruch: ["Termwerte", termwert],
  feld: ["Gleichungen lösen", gleichungen],
  muehle: ["Gleichungen mit Zusammenfassen", zusammengesetzt],
  baeckerei: ["Sachaufgaben mit Gleichungen", sachgleichungen],
  turm: ["Ungleichungen lösen", ungleichungen],
  wache: ["Lösungsmengen darstellen", loesungsmengen],
  werfer: ["Sachaufgaben mit Ungleichungen", sachungleichungen],
});
export const typenFuer = () => TYPEN;
