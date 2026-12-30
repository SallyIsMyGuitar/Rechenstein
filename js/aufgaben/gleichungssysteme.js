// Aufgabenvorlagen zum Lernbereich „Systeme linearer Gleichungen“ (Klasse 9, WPFG I und II/III, inhaltsgleich).
import { ganz, aus, zahl, bruch, punkt } from "./satz.js";
import { auswahl, bei, einordnen, halb, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { gl, gerade, steigung, wert } from "./funktionen.js";
import { linear, mengeAus, summe } from "./terme.js";
import { gitter } from "./zeichnung.js";

const LOESUNG = `L = ${mengeAus(punkt("", "{0}", "{1}"))}`;
// Die beiden Gleichungen untereinander, verbunden mit „und zugleich“
const system = (a, b) => [`I&emsp;&ensp;${a}`, `II&ensp;∧ ${b}`];
const gx = (a, b, c) => `${summe([a, "x"], [b, "y"])} = ${zahl(c)}`;
const PROBE = "Setze dein Zahlenpaar in beide Gleichungen ein. Beide müssen stimmen.";
const loesen = (x, y, mehr = []) => ({ loesung: [x, y], fehler: [bei([y, x], "Du hast x und y vertauscht."), ...mehr, halb(0, [x, y], "x stimmt. Setze es in eine der Gleichungen ein und berechne y."), halb(1, [x, y], "y stimmt. Setze es in eine der Gleichungen ein und berechne x."), [() => true, PROBE]].map(([f, t]) => [(w) => f(w) && !(w[0] === x && w[1] === y), t]) });
const paar = (n = 9) => [nichtNull(-n, n), nichtNull(-n, n)];

// ---------- Holzfäller: grafisch lösen und Lösbarkeit ----------
const REGEL_ANZ = "Verschiedene Steigungen: genau eine Lösung. Gleiche Steigung und verschiedenes t: keine Lösung. Gleiche Steigung und gleiches t: unendlich viele Lösungen.";
const grafisch = {
  1() {
    const [x, y] = [ganz(-4, 4), ganz(-4, 4)], [m, n] = [steigung([[1, 1], [2, 1], [1, 2], [3, 1]]), steigung([[1, 1], [2, 1], [1, 2], [3, 2]])], [s, t] = [m, n].map((k) => rund(y - wert(k) * x));
    if (Math.abs(wert(m) - wert(n)) < 0.8 || x === y || Math.abs(s) > 5 || Math.abs(t) > 5) return null;
    return {
      auftrag: "Lies die Lösung des Gleichungssystems ab.", daten: [m, n, x, y].join(), bild: gitter({ linien: [gerade(m, s), gerade(n, t, "blau")] }), zeilen: [LOESUNG], ...loesen(x, y, [bei([0, s], "Das ist der Schnittpunkt einer Geraden mit der y-Achse."), bei([0, t], "Das ist der Schnittpunkt einer Geraden mit der y-Achse."), bei([-x, y], "Prüfe das Vorzeichen von x."), bei([x, -y], "Prüfe das Vorzeichen von y.")].filter(([f]) => !f([x, y]))),
      tipps: ["Welcher Punkt liegt auf beiden Geraden?", "Zu jeder Gleichung gehört eine Gerade. Die Koordinaten des Schnittpunkts lösen beide Gleichungen.", `Schnittpunkt S(7|−6): L = ${mengeAus("(7|−6)")}`],
    };
  },
  2() {
    const art = ganz(0, 2), m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [3, 4]]), t = nichtNull(-8, 8), n = art ? m : steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [3, 4]]), s = art === 2 ? t : nichtNull(-8, 8), k = ganz(2, 4);
    if (art === 0 && wert(m) === wert(n) || art === 1 && s === t || art && m[1] !== 1) return null;
    const zwei = art === 2 || art === 1 && Math.random() < 0.5 ? `${k}y = ${linear(rund(k * wert(n)), k * s)}` : gl(n, s);
    const grund = ["Die Steigungen sind verschieden. Die Geraden schneiden sich in einem Punkt.", "Die Steigungen sind gleich, t ist verschieden. Die Geraden sind parallel.", "Löse II nach y auf: Es ist dieselbe Gerade wie in I."][art];
    return einordnen({
      variante: ["eine", "keine", "unendlich"][art], auftrag: "Wie viele Lösungen hat das Gleichungssystem?", zeilen: system(gl(m, t), zwei), antworten: [["genau eine", grund], ["keine", grund], ["unendlich viele", grund]], richtig: art,
      tipps: ["Wie liegen die beiden Geraden zueinander? Löse beide Gleichungen nach y auf.", REGEL_ANZ, "y = 9x + 1 und 2y = 18x + 6: gleiche Steigung 9, aber t = 1 und t = 3, also keine Lösung"],
    });
  },
  3() {
    const m = nichtNull(-6, 6), t = nichtNull(-9, 9), k = ganz(2, 5), b = nichtNull(-9, 9), art = Math.random() < 0.5;
    if (Math.abs(m) < 2 || b === k * t) return null;
    if (art) return {
      variante: "keine", auftrag: "Für welches a hat das Gleichungssystem keine Lösung?", zeilen: [...system(`y = ${linear(m, t)}`, `${k}y = ax ${b < 0 ? "−" : "+"} ${Math.abs(b)}`), "a = {0}"], loesung: [k * m],
      fehler: [bei([m], `Teile zuerst Gleichung II durch ${k}. Dann vergleiche die Steigungen.`), bei([-k * m], "Prüfe das Vorzeichen."), bei([rund(m / k)], "Multipliziere, statt zu teilen."), bei([k * t], "Es kommt auf die Steigung an, nicht auf t.")],
      tipps: ["Wie müssen die Geraden liegen, damit es keine Lösung gibt?", REGEL_ANZ, "y = 7x + 1 und 10y = ax + 3: Steigung a : 10 = 7, also a = 70"],
    };
    return {
      variante: "unendlich", auftrag: "Für welche Zahlen a und b gibt es unendlich viele Lösungen?", zeilen: [...system(`y = ${linear(m, t)}`, `${k}y = ax + b`), "a = {0}, b = {1}"], loesung: [k * m, k * t],
      fehler: [bei([m, t], `In II steht ${k}y. Multipliziere die ganze Gleichung I mit ${k}.`), bei([k * m, t], "Auch t muss multipliziert werden."), bei([m, k * t], "Auch die Steigung muss multipliziert werden."), bei([k * t, k * m], "Du hast a und b vertauscht.")].filter(([f]) => !f([k * m, k * t])),
      tipps: ["Wann beschreiben beide Gleichungen dieselbe Gerade?", `${REGEL_ANZ} Multipliziere Gleichung I passend.`, "y = 7x + 1 und 10y = ax + b: a = 70, b = 10"],
    };
  },
};

// ---------- Steinbruch: Gleichsetzungsverfahren ----------
const T_GL = "Setze die beiden Terme für y gleich. Löse nach x auf und setze x in eine der Gleichungen ein.";
const gleichsetzen = {
  1() {
    const [x, y] = paar(8), m = nichtNull(-5, 6), n = nichtNull(-5, 6), s = y - m * x, t = y - n * x;
    if (Math.abs(m - n) < 2 || x === y || !s || !t || Math.abs(s) > 30 || Math.abs(t) > 30) return null;
    return {
      auftrag: "Löse mit dem Gleichsetzungsverfahren.", zeilen: [...system(`y = ${linear(m, s)}`, `y = ${linear(n, t)}`), LOESUNG], ...loesen(x, y, [bei([-x, null], "Prüfe die Vorzeichen beim Umformen.")]),
      tipps: ["Beide Terme sind gleich y. Was folgt daraus?", T_GL, "y = 7x − 50 und y = 3x − 10: 7x − 50 = 3x − 10; 4x = 40; x = 10; y = 20"],
    };
  },
  2() {
    const [x, y] = paar(8), m = nichtNull(-5, 5), k = ganz(2, 4), n = nichtNull(-6, 6), s = y - m * x, t = k * y - n * x;
    if (k * m === n || x === y || !s || !t || Math.abs(t) > 40 || Math.abs(s) > 40) return null;
    return {
      auftrag: "Löse mit dem Gleichsetzungsverfahren.", zeilen: [...system(`y = ${linear(m, s)}`, `${k}y = ${linear(n, t)}`), LOESUNG], ...loesen(x, y, [bei([rund((t - s) / (m - n)), null], `Links steht einmal y und einmal ${k}y. Multipliziere Gleichung I zuerst mit ${k}.`)].filter(([f]) => m !== n && !f([x, y]))),
      tipps: ["Links muss in beiden Gleichungen dasselbe stehen.", `Multipliziere Gleichung I passend. ${T_GL}`, "y = 2x + 1 und 5y = 4x + 65: 10x + 5 = 4x + 65; x = 10; y = 21"],
    };
  },
  3() {
    const [x, y] = paar(7), a = nichtNull(-6, 6), b = ganz(2, 5), c = nichtNull(-6, 6), d = ganz(2, 5), e = a * x + b * y, f = c * x - d * y;
    if (a * -d === c * b || x === y || !e || !f || Math.abs(a) < 2) return null;
    return {
      auftrag: "Forme um und löse das Gleichungssystem.", zeilen: [...system(`${b}y = ${linear(-a, e)}`, `${d}y = ${linear(c, -f)}`), LOESUNG], ...loesen(x, y),
      tipps: ["Bringe beide Gleichungen auf dasselbe Vielfache von y.", `Multipliziere mit dem kleinsten gemeinsamen Vielfachen der Faktoren vor y. ${T_GL}`, "2y = 3x − 10 und 3y = x + 20: 6y = 9x − 30 und 6y = 2x + 40; 7x = 70; x = 10; y = 10"],
    };
  },
};

// ---------- Feld: Einsetzungsverfahren ----------
const T_EIN = "Ersetze y in der anderen Gleichung durch den Term. Setze ihn in Klammern.";
const einsetzen = {
  1() {
    const [x, y] = paar(8), m = nichtNull(-4, 4), a = nichtNull(-5, 7), s = y - m * x, c = a * x + y;
    if (a + m === 0 || x === y || !s || Math.abs(s) > 25) return null;
    return {
      auftrag: "Löse mit dem Einsetzungsverfahren.", zeilen: [...system(`y = ${linear(m, s)}`, gx(a, 1, c)), LOESUNG], ...loesen(x, y),
      tipps: ["In Gleichung I steht schon, was y ist.", T_EIN, "y = 2x − 5 und 3x + y = 45: 3x + 2x − 5 = 45; 5x = 50; x = 10; y = 15"],
    };
  },
  2() {
    const [x, y] = paar(8), m = nichtNull(-4, 4), a = nichtNull(-6, 7), b = nichtNull(-5, 5), s = y - m * x, c = a * x + b * y;
    if (a + b * m === 0 || Math.abs(b) < 2 || x === y || !s || Math.abs(s) > 20) return null;
    const falsch = a + b * m ? rund((c - s) / (a + b * m)) : null;
    return {
      auftrag: "Löse mit dem Einsetzungsverfahren.", zeilen: [...system(`y = ${linear(m, s)}`, gx(a, b, c)), LOESUNG], ...loesen(x, y, [bei([falsch, null], `Setze den Term in Klammern: ${zahl(b)} · (${linear(m, s)}). Auch der zweite Summand wird multipliziert.`)].filter(([f]) => !f([x, y]))),
      tipps: ["Was steht für y in Gleichung II?", `${T_EIN} Der Faktor vor y gilt für die ganze Klammer.`, "y = x − 6 und 4x + 5y = 60: 4x + 5(x − 6) = 60; 9x = 90; x = 10; y = 4"],
    };
  },
  3() {
    const [x, y] = paar(8), a = aus([1, -1]), b = nichtNull(-5, 5), c = nichtNull(-6, 6), d = nichtNull(-5, 5), e = a * x + b * y, f = c * x + d * y;
    if (Math.abs(b) < 2 || a * d === b * c || x === y || !e || !f || Math.abs(c) < 2) return null;
    return {
      auftrag: "Löse eine Gleichung nach einer Variablen auf und setze ein.", zeilen: [...system(gx(a, b, e), gx(c, d, f)), LOESUNG], ...loesen(x, y),
      tipps: ["Welche Variable steht ohne Faktor da?", "Löse Gleichung I nach x auf und setze den Term in Klammern in Gleichung II ein.", "x + 2y = 30 und 3x + y = 40: x = 30 − 2y; 3(30 − 2y) + y = 40; y = 10; x = 10"],
    };
  },
};

// ---------- Mühle: Additionsverfahren ----------
const T_ADD = "Beim Addieren der Gleichungen soll eine Variable wegfallen. Ihre Faktoren müssen Gegenzahlen sein.";
const addieren = {
  1() {
    const [x, y] = paar(9), a = nichtNull(-6, 7), b = nichtNull(-5, 5), c = nichtNull(-6, 7), wegX = Math.random() < 0.3;
    if (a + c === 0 || x === y) return null;
    const [A, B, C, D] = wegX ? [b, a, -b, c] : [a, b, c, -b];
    return {
      auftrag: "Löse mit dem Additionsverfahren.", zeilen: [...system(gx(A, B, A * x + B * y), gx(C, D, C * x + D * y)), LOESUNG], ...loesen(x, y),
      tipps: ["Welche Variable fällt weg, wenn du die Gleichungen addierst?", T_ADD, "3x + 2y = 50 und 4x − 2y = 20: 7x = 70; x = 10; y = 10"],
    };
  },
  2() {
    const [x, y] = paar(8), k = ganz(2, 4), b = nichtNull(-3, 3), a = nichtNull(-6, 6), c = nichtNull(-6, 6), d = -k * b, D = a * d - b * c;
    if (!D || x === y || Math.abs(d) < 2) return null;
    return {
      auftrag: "Löse mit dem Additionsverfahren.", zeilen: [...system(gx(a, b, a * x + b * y), gx(c, d, c * x + d * y)), LOESUNG], ...loesen(x, y, [bei([rund(((a + c) * x + (b + d) * y) / (a + c || 1)), null], `Multipliziere zuerst Gleichung I mit ${k}, damit y wegfällt.`)].filter(([f]) => !f([x, y]))),
      tipps: ["Mit welcher Zahl musst du Gleichung I multiplizieren?", `${T_ADD} Multipliziere jedes Glied der Gleichung, auch die rechte Seite.`, "2x + y = 30 und 3x − 5y = −20: I mal 5: 10x + 5y = 150; 13x = 130; x = 10; y = 10"],
    };
  },
  3() {
    const [x, y] = paar(8), a = nichtNull(-7, 7), c = nichtNull(-7, 7), [b, d] = aus([[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3]]).map((n) => n * aus([1, -1]));
    if (a * d === b * c || x === y || [a, c].some((n) => Math.abs(n) < 2) || Math.abs(a) === Math.abs(c)) return null;
    return {
      auftrag: "Löse mit dem Additionsverfahren.", zeilen: [...system(gx(a, b, a * x + b * y), gx(c, d, c * x + d * y)), LOESUNG], ...loesen(x, y),
      tipps: ["Mit welchen Zahlen musst du beide Gleichungen multiplizieren, damit y wegfällt?", `${T_ADD} Hier müssen beide Gleichungen multipliziert werden.`, "2x + 3y = 50 und 3x − 2y = 10: I mal 2 und II mal 3: 13x = 130; x = 10; y = 10"],
    };
  },
};

// ---------- Bäckerei: Probe, Verfahren, Umformen ----------
const waehlen = {
  1() {
    const [x, y] = paar(6), a = nichtNull(-5, 5), b = nichtNull(-5, 5), c = nichtNull(-5, 5), d = nichtNull(-5, 5), e = a * x + b * y, f = c * x + d * y;
    if (a * d === b * c || x === y) return null;
    const p = (u, v) => punkt("", u, v), I = (u, v) => a * u + b * v === e, II = (u, v) => c * u + d * v === f, kand = [[y, x], [-x, y], [x, -y], [x + b, y - a], [x + d, y - c], [x + 1, y]].filter(([u, v]) => !(I(u, v) && II(u, v)));
    return auswahl({
      auftrag: "Welches Zahlenpaar löst das Gleichungssystem?", zeilen: system(gx(a, b, e), gx(c, d, f)), richtig: p(x, y), falsch: kand.map(([u, v]) => [p(u, v), I(u, v) ? "Dieses Paar erfüllt nur Gleichung I." : II(u, v) ? "Dieses Paar erfüllt nur Gleichung II." : `Gleichung I ergibt damit ${zahl(a * u + b * v)}, nicht ${zahl(e)}.`]),
      tipps: ["Setze die Zahlenpaare nacheinander ein.", "Ein Zahlenpaar (x|y) ist nur dann Lösung, wenn es beide Gleichungen erfüllt.", "(20|10) in x + y = 30 und x − y = 10: 30 = 30 und 10 = 10, also Lösung"],
    });
  },
  2() {
    const art = ganz(0, 2), m = nichtNull(-6, 6), n = nichtNull(-6, 6), s = nichtNull(-9, 9), t = nichtNull(-9, 9), b = ganz(2, 7), a = nichtNull(-6, 6), c = nichtNull(-6, 6);
    if (m === n || a === -c || a + b * m === 0 || Math.abs(m) < 2 || Math.abs(n) < 2) return null;
    const S = [system(`y = ${linear(m, s)}`, `y = ${linear(n, t)}`), system(`y = ${linear(m, s)}`, gx(a, b, t)), system(gx(a, b, s), gx(c, -b, t))][art], grund = ["Beide Gleichungen sind schon nach y aufgelöst.", "Eine Gleichung ist nach y aufgelöst, die andere nicht.", `Die Faktoren vor y sind Gegenzahlen: ${b} und −${b}.`][art];
    return einordnen({
      variante: String(art), auftrag: "Welches Verfahren führt hier am schnellsten zum Ziel?", zeilen: S, antworten: [["Gleichsetzungsverfahren", grund], ["Einsetzungsverfahren", grund], ["Additionsverfahren", grund]], richtig: art,
      tipps: ["Sind die Gleichungen schon nach einer Variablen aufgelöst?", "Beide nach y aufgelöst: gleichsetzen. Eine nach y aufgelöst: einsetzen. Gegenzahlen als Faktoren: addieren.", "x = 3y und x + 4y = 70: Einsetzungsverfahren"],
    });
  },
  3() {
    const [x, y] = paar(7), a = ganz(2, 5), p = nichtNull(-5, 5), b = nichtNull(-6, 6), c = nichtNull(-5, 6), d = ganz(2, 5), q = nichtNull(-5, 5), e = a * (x + p) + b * y, f = c * x - d * (y + q);
    if (a * -d === b * c || x === y || Math.abs(c) < 2) return null;
    return {
      auftrag: "Löse die Klammern auf und löse das Gleichungssystem.", zeilen: [...system(`${a}(${linear(1, p)}) ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}y = ${zahl(e)}`, `${summe([c, "x"])} − ${d}(${summe([1, "y"], [q, ""])}) = ${zahl(f)}`), LOESUNG], ...loesen(x, y),
      tipps: ["Bringe beide Gleichungen zuerst auf die Form ax + by = c.", "Löse die Klammern auf. Bei einem Minus vor der Klammer wechseln alle Vorzeichen. Wähle dann ein Verfahren.", "x − 9(y − 2) = −62 wird zu x − 9y + 18 = −62, also x − 9y = −80"],
    };
  },
};

// ---------- Turm: Zahlenrätsel ----------
const raetsel = {
  1() {
    const x = ganz(8, 60), y = ganz(2, x - 2), s = x + y, d = x - y;
    if (s === x || d === y) return null;
    return {
      auftrag: "Wie heißen die beiden Zahlen?", frage: `Die Summe zweier Zahlen ist ${s}, ihre Differenz ist ${d}.`, zeilen: ["größere Zahl: {0}", "kleinere Zahl: {1}"], ...loesen(x, y, [bei([s, d], "Das sind Summe und Differenz. Gesucht sind die Zahlen selbst."), bei([2 * x, null], "Teile noch durch 2.")]),
      tipps: ["Nenne die Zahlen x und y und schreibe zwei Gleichungen auf.", "I x + y = Summe, II x − y = Differenz. Addiere die Gleichungen.", "Summe 200, Differenz 40: 2x = 240; x = 120; y = 80"],
    };
  },
  2() {
    const x = ganz(3, 30), y = ganz(3, 30), a = ganz(2, 5), b = ganz(2, 5), e = a * x + b * y, f = x - y;
    if (Math.abs(f) < 2) return null;
    const W = { 2: "Doppelte", 3: "Dreifache", 4: "Vierfache", 5: "Fünffache" };
    return {
      auftrag: "Wie heißen die beiden Zahlen?", frage: `Addiert man das ${W[a]} der ersten Zahl und das ${W[b]} der zweiten Zahl, erhält man ${e}. Die erste Zahl ist um ${Math.abs(f)} ${f > 0 ? "größer" : "kleiner"} als die zweite.`, zeilen: ["erste Zahl: {0}", "zweite Zahl: {1}"], ...loesen(x, y),
      tipps: ["Schreibe jeden Satz als Gleichung mit x und y.", "„Um 9 größer als y“ heißt x = y + 9. Setze diesen Term in die andere Gleichung ein.", "6x + 7y = 1360, x = y + 10: 6(y + 10) + 7y = 1360; y = 100; x = 110"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const z = ganz(1, 9), e = ganz(0, 9), d = 9 * (e - z);
      if (z === e) return null;
      return {
        variante: "ziffern", auftrag: "Wie heißt die zweistellige Zahl?", frage: `Die Quersumme einer zweistelligen Zahl ist ${z + e}. Vertauscht man die Ziffern, wird die Zahl um ${Math.abs(d)} ${d > 0 ? "größer" : "kleiner"}.`, zeilen: ["{0}"], loesung: [10 * z + e],
        fehler: [bei([10 * e + z], "Das ist die Zahl nach dem Vertauschen."), bei([z + e], "Das ist die Quersumme.")],
        tipps: ["Nenne die Zehnerziffer x und die Einerziffer y.", "Die Zahl ist 10x + y, nach dem Vertauschen 10y + x. Die Quersumme ist x + y.", "Quersumme 9, um 27 größer: x + y = 9, 9y − 9x = 27; y = 6, x = 3; Zahl 36"],
      };
    }
    const kind = ganz(6, 18), j = ganz(3, 12), k = aus([2, 3, 4]), alt = k * (kind + j) - j;
    if (alt - kind < 20 || alt > 65) return null;
    return {
      variante: "alter", auftrag: "Wie alt sind die beiden heute?", frage: `Ein Vater und seine Tochter sind heute zusammen ${alt + kind} Jahre alt. In ${j} Jahren ist der Vater ${{ 2: "doppelt", 3: "dreimal", 4: "viermal" }[k]} so alt wie die Tochter.`, zeilen: ["Vater: {0} Jahre", "Tochter: {1} Jahre"], ...loesen(alt, kind, [bei([alt + j, kind + j], `Das ist das Alter in ${j} Jahren.`)]),
      tipps: [`Wie alt sind beide in ${j} Jahren?`, "I x + y = Summe heute, II x + Jahre = Vielfaches · (y + Jahre). Beide werden älter.", "Zusammen 80, in 20 Jahren doppelt so alt: x + 20 = 2(y + 20); x = 60, y = 20"],
    };
  },
};

// ---------- Nahkampf: Geometrie ----------
const geometrie = {
  1() {
    const a = ganz(5, 30), b = ganz(2, a - 1), u = 2 * (a + b);
    return {
      auftrag: "Berechne die Seitenlängen des Rechtecks.", frage: `Ein Rechteck hat den Umfang ${u} cm. Die Länge ist um ${a - b} cm größer als die Breite.`, zeilen: ["Länge: {0} cm", "Breite: {1} cm"], ...loesen(a, b, [bei([rund((u + a - b) / 2), null], "Der Umfang enthält jede Seite zweimal.")]),
      tipps: ["Welche zwei Gleichungen gelten für Länge x und Breite y?", "I 2x + 2y = Umfang, II x = y + Unterschied", "u = 200 cm, Unterschied 20 cm: x + y = 100, x − y = 20; x = 60, y = 40"],
    };
  },
  2() {
    const basis = ganz(20, 100), al = (180 - basis) / 2, b2 = ganz(4, 24), s = ganz(Math.ceil(b2 / 2) + 1, 30), w = Math.random() < 0.5;
    if (w) {
      if (!Number.isInteger(al) || al === basis) return null;
      const d = Math.abs(al - basis);
      return {
        variante: "winkel", auftrag: "Berechne die Winkel des gleichschenkligen Dreiecks.", frage: `Jeder Basiswinkel ist um ${d}° ${al > basis ? "größer" : "kleiner"} als der Winkel an der Spitze.`, zeilen: ["Basiswinkel: {0}°", "Winkel an der Spitze: {1}°"], ...loesen(al, basis, [bei([rund((180 + al - basis) / 2), null], "Es gibt zwei Basiswinkel.")]),
        tipps: ["Wie groß ist die Winkelsumme im Dreieck?", "I 2x + y = 180° mit dem Basiswinkel x, II beschreibt den Unterschied von x und y.", "Basiswinkel um 15° größer als y: 2(y + 15) + y = 180; y = 50, x = 65"],
      };
    }
    if (s === b2) return null;
    return {
      variante: "dreieck", auftrag: "Berechne die Seitenlängen des gleichschenkligen Dreiecks.", frage: `Der Umfang beträgt ${2 * s + b2} cm. Ein Schenkel ist um ${Math.abs(s - b2)} cm ${s > b2 ? "länger" : "kürzer"} als die Basis.`, zeilen: ["Schenkel: {0} cm", "Basis: {1} cm"], ...loesen(s, b2, [bei([rund((2 * s + b2 + s - b2) / 2), null], "Es gibt zwei Schenkel.")].filter(([f]) => !f([s, b2]))),
      tipps: ["Wie viele gleich lange Seiten hat das Dreieck?", "I 2x + y = Umfang, II beschreibt den Unterschied von Schenkel x und Basis y.", "u = 160 cm, Schenkel 20 cm länger: 2(y + 20) + y = 160; y = 40, x = 60"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const a = ganz(6, 20), b = ganz(4, 15), p = ganz(1, 4), q = ganz(1, 3), d = (a + p) * (b - q) - a * b;
      if (!d || a === b) return null;
      return {
        variante: "flaeche", auftrag: "Berechne die Seitenlängen des Rechtecks.", frage: `Ein Rechteck hat den Umfang ${2 * (a + b)} cm. Verlängert man die Länge um ${p} cm und verkürzt die Breite um ${q} cm, wird der Flächeninhalt um ${Math.abs(d)} cm² ${d > 0 ? "größer" : "kleiner"}.`, zeilen: ["Länge: {0} cm", "Breite: {1} cm"], ...loesen(a, b),
        tipps: ["Nenne die Seiten x und y. Wie groß ist der neue Flächeninhalt?", "I 2x + 2y = Umfang, II (x + …)(y − …) = xy ± Änderung. Beim Ausmultiplizieren fällt xy weg.", "(x + 5)(y − 5) = xy + 25 wird zu −5x + 5y = 50"],
      };
    }
    const [x, y] = [ganz(-6, 6), ganz(-6, 6)], m = nichtNull(-4, 4), n = nichtNull(-4, 4), a = m, b = n, s = y - m * x, t = y - n * x, x1 = x + ganz(1, 3), x2 = x - ganz(1, 3);
    if (Math.abs(m - n) < 2 || x === y || !x1 || !x2) return null;
    return {
      variante: "schnitt", auftrag: "Berechne den Schnittpunkt S der Geraden AB mit der Geraden g.", zeilen: [`${punkt("A", x1, a * x1 + s)}, ${punkt("B", x2, a * x2 + s)}`, `g: y = ${linear(b, t)}`, punkt("S", "{0}", "{1}")], ...loesen(x, y),
      tipps: ["Welche Gleichung hat die Gerade AB?", "Berechne zuerst Steigung und t der Geraden AB. Setze dann die beiden Terme für y gleich.", "AB: y = 7x − 50, g: y = 3x − 10: 4x = 40; S(10|20)"],
    };
  },
};

// ---------- Fernkampf: Sachaufgaben ----------
const sach = {
  1() {
    const [was, a, b, von, e] = aus([["Für ein Konzert werden {n} Karten verkauft. Erwachsene zahlen {p} €, Jugendliche {q} €. Die Einnahmen betragen {s} €.", "Erwachsene", "Jugendliche", [8, 15], [4, 7]], ["In einem Korb liegen {n} Früchte. Eine Ananas kostet {p} €, ein Apfel {q} €. Zusammen kosten sie {s} €.", "Ananas", "Äpfel", [3, 4], [1, 2]], ["In einer Jugendherberge gibt es {n} Zimmer, teils mit {p} und teils mit {q} Betten. Zusammen sind es {s} Betten.", "große Zimmer", "kleine Zimmer", [5, 8], [2, 4]], ["Auf einem Parkplatz stehen {n} Fahrzeuge: Autos mit {p} Rädern und Motorräder mit {q} Rädern. Zusammen haben sie {s} Räder.", "Autos", "Motorräder", [4, 4], [2, 2]]]), p = ganz(...von), q = ganz(...e), x = ganz(4, 40), y = ganz(4, 40), n = x + y, s = p * x + q * y;
    if (x === y) return null;
    return {
      auftrag: "Wie viele sind es jeweils?", frage: was.replace("{n}", n).replace("{p}", p).replace("{q}", q).replace("{s}", s), zeilen: [`${a}: {0}`, `${b}: {1}`], ...loesen(x, y),
      tipps: ["Welche Gleichung gilt für die Anzahl, welche für die zweite Angabe?", "I x + y = Gesamtzahl, II Wert₁ · x + Wert₂ · y = Summe", "100 Karten zu 20 € und 10 €, 1700 €: 20x + 10(100 − x) = 1700; x = 70, y = 30"],
    };
  },
  2() {
    const [A, B, e] = aus([["Tarif A", "Tarif B", "Stunden"], ["Verleih A", "Verleih B", "Tage"], ["Druckerei A", "Druckerei B", "Plakate"]]), x = ganz(4, 25), m = ganz(2, 9), n = ganz(1, m - 1), s = ganz(1, 20), t = s + (m - n) * x, y = m * x + s;
    return {
      auftrag: `Bei wie vielen ${e === "Tage" ? "Tagen" : e} kosten beide gleich viel? Wie viel ist das?`, frage: `${A} kostet ${s} € Grundpreis und ${m} € je ${{ Stunden: "Stunde", Tage: "Tag", Plakate: "Plakat" }[e]}. ${B} kostet ${t} € Grundpreis und ${n} € je ${{ Stunden: "Stunde", Tage: "Tag", Plakate: "Plakat" }[e]}.`, zeilen: [`${e}: {0}`, "Preis: {1} €"], ...loesen(x, y, [bei([rund((t + s) / (m - n)), null], "Beim Umformen stimmt ein Rechenzeichen nicht.")].filter(([f]) => !f([x, y]))),
      tipps: ["Schreibe für jedes Angebot eine Gleichung y = mx + t auf.", "t ist der Grundpreis, m der Preis je Einheit. Setze die beiden Terme gleich.", "y = 12x + 50 und y = 10x + 110: 2x = 60; x = 30, y = 410"],
    };
  },
  3() {
    const art = ganz(0, 1);
    if (art === 0) {
      const c1 = 5 * ganz(1, 6), c2 = 5 * ganz(8, 16), x = ganz(1, 12), y = ganz(1, 12), c = rund((c1 * x + c2 * y) / (x + y)), n = x + y;
      if (!Number.isInteger(c) || x === y) return null;
      return {
        variante: "mischung", auftrag: "Wie viele Liter braucht man von jeder Sorte?", frage: `Saft mit ${c1} % und Saft mit ${c2} % Fruchtgehalt werden gemischt. Es sollen ${n} Liter mit ${c} % entstehen.`, zeilen: [`${c1} %: {0} Liter`, `${c2} %: {1} Liter`], ...loesen(x, y),
        tipps: ["Wie viele Liter reine Frucht enthält die fertige Mischung?", `I x + y = Gesamtmenge, II ${bruch("p₁", 100)} · x + ${bruch("p₂", 100)} · y = ${bruch("p", 100)} · Gesamtmenge`, "20 % und 70 % zu 100 l mit 50 %: 0,2x + 0,7y = 50; x = 40, y = 60"],
      };
    }
    const v = 10 * ganz(5, 8), w = v + 10 * ganz(1, 5), vor = aus([0.5, 1, 1.5, 2]), x = rund((v * vor) / (w - v)), y = rund(w * x);
    if (Math.abs(x * 2 - Math.round(x * 2)) > 1e-9 || x > 8) return null;
    return {
      variante: "einholen", auftrag: "Nach welcher Zeit holt das Auto den Lastwagen ein? Welche Strecke ist es dann gefahren?", frage: `Ein Lastwagen fährt mit ${v} km/h. ${zahl(vor)} ${vor === 1 ? "Stunde" : "Stunden"} später startet am selben Ort ein Auto mit ${w} km/h.`, zeilen: ["Fahrzeit des Autos: {0} h", "Strecke: {1} km"], ...loesen(x, y, [bei([rund(x + vor), null], "So lange ist der Lastwagen unterwegs. Gefragt ist die Zeit des Autos."), bei([rund((v * vor) / (w + v)), null], "Beide fahren in dieselbe Richtung.")]),
      tipps: ["Wie weit ist der Lastwagen schon, wenn das Auto startet?", "x: Fahrzeit des Autos. Auto: y = v₂ · x, Lastwagen: y = v₁ · x + Vorsprung", "Lastwagen 40 km/h, 3 h Vorsprung, Auto 60 km/h: 60x = 40x + 120; x = 6, y = 360"],
    };
  },
};

const THEMA = themaTypen({ holzfaeller: ["Grafisch lösen und Anzahl der Lösungen", grafisch], steinbruch: ["Gleichsetzungsverfahren", gleichsetzen], feld: ["Einsetzungsverfahren", einsetzen], muehle: ["Additionsverfahren", addieren], baeckerei: ["Probe, Verfahren und Klammern", waehlen], turm: ["Zahlenrätsel", raetsel], wache: ["Gleichungssysteme in der Geometrie", geometrie], werfer: ["Sachaufgaben", sach] });
export const typenFuer = () => THEMA;
