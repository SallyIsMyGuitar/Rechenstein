// Aufgabenvorlagen zum Lernbereich „Quadratische Funktionen und quadratische Gleichungen“ (Klasse 9, nur WPFG I):
// Parabeln, Scheitelpunktsform, Trägergraphen, Lösungsformel, Diskriminante, Parabel und Gerade, Extremwerte.
import { ganz, aus, zahl, klammer, bruch, pfeil, punkt, vek, wurzel as w } from "./satz.js";
import { auswahl, bei, einordnen, halb, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { gerade, kurve } from "./funktionen.js";
import { linear, mengeAus } from "./terme.js";
import { gitter } from "./zeichnung.js";

const X2 = "x<sup>2</sup>", pm = (n) => `${n < 0 ? "−" : "+"} ${zahl(Math.abs(n))}`;
const vor = (a) => (a === 1 ? "" : a === -1 ? "−" : zahl(a));
// ax² + bx + c und a(x − xs)² + ys, Glieder mit 0 fallen weg
const allg = (a, b, c, v = "x") => `${vor(a)}${v}<sup>2</sup>${b ? ` ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : zahl(Math.abs(b))}${v}` : ""}${c ? ` ${pm(c)}` : ""}`;
const scheitelform = (a, xs, ys) => (xs ? `${vor(a)}(x ${pm(-xs)})<sup>2</sup>${ys ? ` ${pm(ys)}` : ""}` : allg(a, 0, ys));
const parabel = (a, xs, ys, klasse = "") => ({ zug: kurve((x) => a * (x - xs) ** 2 + ys), klasse });
const REGEL_S = "y = a(x − x<sub>S</sub>)<sup>2</sup> + y<sub>S</sub> hat den Scheitel S(x<sub>S</sub>|y<sub>S</sub>).", FORMEL = `x<sub>1/2</sub> = ${bruch(`−b ± ${w("b<sup>2</sup> − 4ac")}`, "2a")}`, REGEL_D = "D = b² − 4ac. D &gt; 0: zwei Lösungen, D = 0: eine Lösung, D &lt; 0: keine Lösung.";
const AWERTE = [1, 1, -1, 2, -2, 0.5, -0.5], VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";
// Zwei Lösungen in beliebiger Reihenfolge
const zwei = (a, b, mehr = []) => ({ loesung: [a, b], richtig: (v) => (v[0] === a && v[1] === b) || (v[0] === b && v[1] === a), fehler: [bei([-a, -b], VORZ), bei([-b, -a], VORZ), ...mehr, [(v) => v[0] === v[1], "Die beiden Lösungen sind verschieden."], [(v) => [a, b].includes(v[0]) !== [a, b].includes(v[1]), "Eine Lösung stimmt. Prüfe die andere."]].map(([f, t]) => [(v) => f(v) && !((v[0] === a && v[1] === b) || (v[0] === b && v[1] === a)), t]) });

// ---------- Holzfäller: y = ax² ----------
const REGEL_A = "a heißt Öffnungsfaktor. a &gt; 0: nach oben geöffnet, a &lt; 0: nach unten geöffnet. Ist |a| &gt; 1, ist die Parabel schmaler als die Normalparabel, bei |a| &lt; 1 breiter.";
const einfach = {
  1() {
    const a = aus([1, -1, 2, -2, 0.5, -0.5, 0.25, -0.25, 3, -3, 1.5, -1.5]), bild = Math.random() < 0.6;
    if (bild) return auswahl({
      variante: "bild", auftrag: "Welche Gleichung gehört zur Parabel?", daten: String(a), bild: gitter({ linien: [parabel(a, 0, 0)] }), richtig: `y = ${allg(a, 0, 0)}`,
      falsch: [[`y = ${allg(-a, 0, 0)}`, "Prüfe, ob die Parabel nach oben oder nach unten geöffnet ist."], [`y = ${allg(rund(a * 2), 0, 0)}`, "Lies den y-Wert zu x = 1 oder x = 2 ab und setze ihn ein."], [`y = ${allg(rund(a / 2), 0, 0)}`, "Lies den y-Wert zu x = 1 oder x = 2 ab und setze ihn ein."]],
      tipps: ["Welcher y-Wert gehört zu x = 1?", `Bei y = a${X2} gehört zu x = 1 genau der Wert a. ${REGEL_A}`, "Verläuft die Parabel durch (1|5), ist y = 5x²"],
    });
    const b = rund(a * aus([1, 1, 1.5, 0.75]) * 1.2), t = (n) => `${n > 0 ? "nach oben" : "nach unten"} geöffnet, ${Math.abs(n) > 1 ? "schmaler als" : Math.abs(n) < 1 ? "breiter als" : "so breit wie"} die Normalparabel`;
    return auswahl({
      variante: "form", auftrag: "Wie sieht die Parabel aus?", zeilen: [`y = ${allg(b, 0, 0)}`], richtig: t(b),
      falsch: [[t(-b), "Das Vorzeichen von a legt fest, wohin die Parabel geöffnet ist."], [t(b / Math.abs(b) / Math.abs(b)), "Vergleiche den Betrag von a mit 1."], [t(-1 / b), "Prüfe Vorzeichen und Betrag von a."]],
      tipps: ["Achte auf Vorzeichen und Betrag der Zahl vor x².", REGEL_A, "y = −5x²: nach unten geöffnet und schmaler"],
    });
  },
  2() {
    const a = aus([2, 3, -2, -3, 0.5, -0.5, 0.25, -0.25, 1.5, -1.5, 4, 0.2, -0.4]), x = nichtNull(-6, 6), y = rund(a * x * x), hin = Math.random() < 0.6;
    if (Math.abs(x) < 2 || Math.abs(y) > 60) return null;
    return {
      variante: hin ? "a" : "y", auftrag: hin ? "Berechne a. Die Parabel verläuft durch P." : "Der Punkt P liegt auf der Parabel. Berechne seine y-Koordinate.", zeilen: hin ? [`y = a${X2}, ${punkt("P", x, y)}`, "a = {0}"] : [`y = ${allg(a, 0, 0)}`, punkt("P", x, "{0}")], loesung: [hin ? a : y],
      fehler: hin ? [bei([rund(y / x)], "x wird quadriert: Teile durch x²."), bei([rund(y / (2 * x))], "x² bedeutet x · x, nicht 2 · x."), bei([-a], "Das Quadrat einer Zahl ist nie negativ. Prüfe das Vorzeichen.")] : [bei([rund((a * x) ** 2)], "Quadriere nur x. Multipliziere danach mit a."), bei([rund(2 * a * x)], "x² bedeutet x · x, nicht 2 · x."), bei([-y], "Das Quadrat einer Zahl ist nie negativ. Prüfe das Vorzeichen.")],
      tipps: ["Setze die Koordinaten von P in die Gleichung ein.", `Aus y = a${X2} folgt a = ${bruch("y", X2)}.`, "P(10|70): 70 = a · 100, a = 0,7. P(−10|y), y = 0,7x²: y = 70"],
    };
  },
  3() {
    const a = aus(AWERTE), u = nichtNull(-7, 7), v = nichtNull(-8, 8);
    if (Math.random() < 0.45) {
      const k = aus([2, -2, 0.5, -0.5, -1, 4]), Z = [ganz(-4, 4), ganz(-4, 4)], [x, y] = [u, v].map((s, i) => rund(Z[i] + k * (s - Z[i]))), b = rund(a / k), ist = (w) => w[0] === b && w[1] === x && w[2] === y;
      if (!Number.isInteger(x * 2) || !Number.isInteger(y * 2) || !Number.isInteger(b * 8) || x === y) return null;
      return {
        variante: "streckung", auftrag: "Die Parabel p wird zentrisch gestreckt. Bestimme die Gleichung y = a(x − d)² + e der Bildparabel p′.", zeilen: [`p: y = ${scheitelform(a, u, v)}`, `${punkt("Z", ...Z)}, k = ${zahl(k)}`, "a = {0}, d = {1}, e = {2}"], loesung: [b, x, y],
        fehler: [bei([a, x, y], "Der Scheitel stimmt. Der Öffnungsfaktor ändert sich beim Strecken: Teile a durch k."), bei([rund(a * k), x, y], "Der Scheitel stimmt. Der Öffnungsfaktor wird durch k geteilt, nicht mit k multipliziert."), bei([null, rund(k * u), rund(k * v)], "Strecke den Scheitel von Z aus, nicht vom Ursprung."), bei([b, null, null], "Der Öffnungsfaktor stimmt. Strecke jetzt den Scheitel von Z aus."), bei([null, x, y], "Der Scheitel stimmt. Prüfe den Öffnungsfaktor.")].map(([f, t]) => [(w) => f(w) && !ist(w), t]),
        tipps: ["Wohin wird der Scheitel abgebildet?", `Der Bildpunkt S′ ist der neue Scheitel: ${pfeil("ZS′")} = k · ${pfeil("ZS")}. Der Öffnungsfaktor wird durch k geteilt. Das liefert auch das Parameterverfahren.`, "y = 3(x − 10)² + 20, Z(0|0), k = 3: S′(30|60), y = (x − 30)² + 60"],
      };
    }
    return auswahl({
      auftrag: "Welche Gleichung hat die verschobene Parabel?", zeilen: [`y = ${allg(a, 0, 0)}, verschoben mit ${vek(u, v)}`], richtig: `y = ${scheitelform(a, u, v)}`,
      falsch: [[`y = ${scheitelform(a, -u, v)}`, "Setze den neuen Scheitel ein: In der Klammer muss für ihn 0 herauskommen."], [`y = ${scheitelform(a, u, -v)}`, "Die zweite Koordinate des Vektors verschiebt nach oben oder unten."], [`y = ${scheitelform(-a, u, v)}`, "Beim Verschieben ändert sich a nicht."], [`y = ${scheitelform(a, v, u)}`, "Du hast die Koordinaten des Vektors vertauscht."]],
      tipps: ["Wohin wandert der Scheitel (0|0)?", `${REGEL_S} Beim Verschieben bleibt a gleich.`, `y = 3x² mit ${vek(10, -9)}: y = 3(x − 10)² − 9`],
    });
  },
};

// ---------- Steinbruch: Scheitelpunktsform ----------
const scheitel = {
  1() {
    const a = aus([...AWERTE, 3, -3, 0.25]), xs = nichtNull(-9, 9), ys = nichtNull(-9, 9);
    if (xs === ys) return null;
    return {
      auftrag: "Gib den Scheitel der Parabel an.", zeilen: [`y = ${scheitelform(a, xs, ys)}`, punkt("S", "{0}", "{1}")], loesung: [xs, ys],
      fehler: [bei([-xs, ys], "In der Klammer steht x − x_S. Prüfe das Vorzeichen.".replace("x_S", "xₛ")), bei([xs, -ys], "Die y-Koordinate steht hinter der Klammer mit ihrem Vorzeichen."), bei([ys, xs], "Du hast die Koordinaten vertauscht."), bei([a, null], "a gibt Öffnung und Form an, nicht den Scheitel.")].filter(([f]) => !f([xs, ys])),
      tipps: ["Für welches x wird die Klammer null?", REGEL_S, "y = 7(x + 20)² − 11: S(−20|−11)"],
    };
  },
  2() {
    const a = aus(AWERTE), xs = nichtNull(-3, 3), ys = nichtNull(-4, 4), art = ganz(0, 3);
    if (xs === ys) return null;
    if (art === 3) return auswahl({
      variante: "symmetrie", auftrag: "Welche Gleichung hat die Symmetrieachse der Parabel?", zeilen: [`y = ${scheitelform(a, xs, ys)}`], richtig: `x = ${zahl(xs)}`,
      falsch: [[`x = ${zahl(-xs)}`, "In der Klammer steht x minus die x-Koordinate des Scheitels. Prüfe das Vorzeichen."], [`y = ${zahl(ys)}`, "Die Symmetrieachse ist parallel zur y-Achse. Ihre Gleichung beginnt mit x."], [`x = ${zahl(ys)}`, "Die x-Koordinate des Scheitels ist entscheidend."]],
      tipps: ["Durch welchen Punkt verläuft die Symmetrieachse?", `${REGEL_S} Die Symmetrieachse verläuft durch den Scheitel und ist parallel zur y-Achse.`, "y = 5(x − 7)² + 20: Symmetrieachse x = 7"],
    });
    if (art === 0) return auswahl({
      variante: "wertemenge", auftrag: "Welche Wertemenge hat die Funktion?", zeilen: [`y = ${scheitelform(a, xs, ys)}, D = ℝ`], richtig: `W = ${mengeAus(`y | y ${a > 0 ? "≥" : "≤"} ${zahl(ys)}`)}`,
      falsch: [[`W = ${mengeAus(`y | y ${a > 0 ? "≤" : "≥"} ${zahl(ys)}`)}`, "Ist die Parabel nach oben oder nach unten geöffnet?"], [`W = ${mengeAus(`y | y ${a > 0 ? "≥" : "≤"} ${zahl(xs)}`)}`, "Die y-Koordinate des Scheitels ist entscheidend."], [`W = ${mengeAus(`y | y ${a > 0 ? "≥" : "≤"} ${zahl(-ys)}`)}`, "Prüfe das Vorzeichen."], ["W = ℝ", "Die Parabel hat einen höchsten oder tiefsten Punkt."]],
      tipps: ["Ist der Scheitel der höchste oder der tiefste Punkt?", `${REGEL_S} Nach oben geöffnet: W enthält alle y ab y<sub>S</sub> aufwärts.`, `y = 5(x − 7)² + 20: W = ${mengeAus("y | y ≥ 20")}`],
    });
    if (art === 1) return {
      variante: "ablesen", auftrag: `Lies den Scheitel ab und ergänze die Gleichung y = a(x − d)² + e.`, daten: [a, xs, ys].join(), bild: gitter({ linien: [parabel(a, xs, ys)] }), zeilen: ["a = {0}, d = {1}, e = {2}"], loesung: [a, xs, ys],
      fehler: [bei([-a, xs, ys], "Der Scheitel stimmt. Ist die Parabel nach oben oder nach unten geöffnet?"), bei([a, -xs, ys], "In der Klammer steht minus d. d ist die x-Koordinate des Scheitels."), bei([a, ys, xs], "Du hast die Koordinaten des Scheitels vertauscht."), bei([null, xs, ys], "Der Scheitel stimmt. Gehe von ihm 1 nach rechts: Wie weit geht es nach oben oder unten? Das ist a.")].map(([f, t]) => [(v) => f(v) && !(v[0] === a && v[1] === xs && v[2] === ys), t]),
      tipps: ["Suche zuerst den Scheitel.", "d und e sind die Koordinaten des Scheitels. a ist der Höhenunterschied, wenn du vom Scheitel 1 nach rechts gehst.", "Scheitel (6|−7), 1 nach rechts und 5 nach oben: a = 5, d = 6, e = −7"],
    };
    return auswahl({
      variante: "zuordnen", auftrag: "Welche Gleichung gehört zur Parabel?", daten: [a, xs, ys].join(), bild: gitter({ linien: [parabel(a, xs, ys)] }), richtig: `y = ${scheitelform(a, xs, ys)}`,
      falsch: [[`y = ${scheitelform(a, -xs, ys)}`, "In der Klammer muss für die x-Koordinate des Scheitels 0 herauskommen."], [`y = ${scheitelform(-a, xs, ys)}`, "Prüfe, wohin die Parabel geöffnet ist."], [`y = ${scheitelform(a, xs, -ys)}`, "Prüfe die y-Koordinate des Scheitels."]],
      tipps: ["Lies zuerst den Scheitel ab.", `${REGEL_S} ${REGEL_A}`, "S(6|−7), nach unten geöffnet, normale Form: y = −(x − 6)² − 7"],
    });
  },
  3() {
    const k = nichtNull(-4, 4), t = nichtNull(-8, 8), a = aus([1, -1, 2, 0.5]), q = Math.random() < 0.4, m = nichtNull(-5, 5);
    if (q) { const c = nichtNull(-9, 9);
      return auswahl({
        variante: "ergaenzen", auftrag: "Auf welchem Trägergraphen liegen die Scheitel der Parabelschar?", zeilen: [`p(k): y = ${X2} − 2kx ${pm(c)}`], richtig: `y = −${X2} ${pm(c)}`,
        falsch: [[`y = ${X2} ${pm(c)}`, "Beim quadratischen Ergänzen wird k² wieder abgezogen."], [`y = −2x ${pm(c)}`, "Bestimme zuerst den Scheitel in Abhängigkeit von k."], [`y = −${X2} ${pm(-c)}`, "Prüfe das Vorzeichen des letzten Glieds."]],
        tipps: ["Bringe die Gleichung zuerst auf Scheitelpunktsform.", "Der Scheitel hängt von k ab. Setze x = x<sub>S</sub> nach k aufgelöst in y<sub>S</sub> ein.", "y = x² − 2kx + 20 = (x − k)² − k² + 20: S(k|−k² + 20), also y = −x² + 20"],
      }); }
    if (Math.abs(m) < 2 || !k) return null;
    return {
      variante: "gerade", auftrag: "Die Scheitel der Parabelschar liegen auf einer Geraden y = mx + t. Bestimme m und t.", zeilen: [`p(k): y = ${vor(a)}(x ${k > 0 ? "−" : "+"} ${Math.abs(k) === 1 ? "" : Math.abs(k)}k)<sup>2</sup> ${m * k > 0 ? "+" : "−"} ${Math.abs(m * k) === 1 ? "" : Math.abs(m * k)}k ${pm(t)}`, "m = {0}, t = {1}"], loesung: [m, t],
      fehler: [bei([m * k, t], "Das ist der Faktor vor k. Drücke k zuerst durch x aus."), bei([-m, t], "Prüfe das Vorzeichen der x-Koordinate des Scheitels."), bei([t, m], "Du hast m und t vertauscht."), halb(1, [m, t], "t stimmt. Löse x = x-Koordinate des Scheitels nach k auf."), halb(0, [m, t], "m stimmt. Prüfe t.")].filter(([f]) => !f([m, t])),
      tipps: ["Gib den Scheitel in Abhängigkeit von k an.", "Setze x = x<sub>S</sub> und löse nach k auf. Setze k dann in y = y<sub>S</sub> ein.", "S(10k|70k − 1): k = 0,1x, also y = 7x − 1"],
    };
  },
};

// ---------- Feld: quadratisch ergänzen ----------
const REGEL_E = `${X2} + px ergänzt du mit dem Quadrat der Hälfte von p und ziehst es gleich wieder ab.`;
const ergaenzen = {
  1() {
    const d = nichtNull(-9, 9), e = nichtNull(-15, 15), c = d * d + e;
    if (!c || Math.abs(d) < 2 && Math.random() < 0.5) return null;
    return {
      auftrag: "Bestimme den Scheitel durch quadratisches Ergänzen.", zeilen: [`y = ${allg(1, -2 * d, c)}`, punkt("S", "{0}", "{1}")], loesung: [d, e],
      fehler: [bei([-d, e], "Prüfe das Vorzeichen der x-Koordinate."), bei([null, c], `Beim Ergänzen wird ${d * d} dazugezählt und wieder abgezogen.`), bei([d, c + d * d], "Das ergänzte Quadrat muss wieder abgezogen werden."), bei([-2 * d, null], "Halbiere den Faktor vor x."), bei([2 * d, null], "Halbiere den Faktor vor x."), halb(0, [d, e], "Die x-Koordinate stimmt. Prüfe die y-Koordinate.")].filter(([f]) => !f([d, e])),
      tipps: ["Welche Zahl ergänzt die ersten beiden Glieder zu einem Quadrat?", `${REGEL_E} ${REGEL_S}`, "y = x² − 40x + 390 = (x − 20)² − 400 + 390: S(20|−10)"],
    };
  },
  2() {
    const a = aus([2, -1, -2, 3, 0.5, -0.5]), d = nichtNull(-6, 6), e = nichtNull(-12, 12), b = rund(-2 * a * d), c = rund(a * d * d + e);
    if (!c || !Number.isInteger(c * 2)) return null;
    return {
      auftrag: "Bestimme den Scheitel.", zeilen: [`y = ${allg(a, b, c)}`, punkt("S", "{0}", "{1}")], loesung: [d, e],
      fehler: [bei([-d, e], "Prüfe das Vorzeichen der x-Koordinate."), bei([d, rund(c - d * d)], "Multipliziere das abgezogene Quadrat noch mit dem Faktor vor der Klammer."), bei([d, rund(c + a * d * d)], "Das ergänzte Quadrat muss wieder abgezogen werden."), bei([rund(-b / 2), null], "Klammere zuerst den Faktor vor x² aus."), halb(0, [d, e], "Die x-Koordinate stimmt. Setze sie zur Kontrolle in die Gleichung ein.")].filter(([f]) => !f([d, e])),
      tipps: ["Klammere zuerst den Faktor vor x² aus.", `${REGEL_E} Kurz: x<sub>S</sub> = −${bruch("b", "2a")}, y<sub>S</sub> durch Einsetzen.`, "y = 4x² − 80x + 390 = 4(x − 10)² − 400 + 390: S(10|−10)"],
    };
  },
  3() {
    const a = aus([2, -1, -2, 3, 0.5, -0.5, -3]), d = nichtNull(-6, 6), e = nichtNull(-12, 12), b = rund(-2 * a * d), c = rund(a * d * d + e);
    if (!Number.isInteger(c * 2) || b === c) return null;
    return {
      auftrag: "Schreibe in der allgemeinen Form y = ax² + bx + c.", zeilen: [`y = ${scheitelform(a, d, e)}`, "a = {0}, b = {1}, c = {2}"], loesung: [a, b, c],
      fehler: [bei([a, null, rund(d * d + e)], "Auch das Quadrat in der Klammer wird mit a multipliziert."), bei([a, 0, c], "Verwende die binomische Formel: Das mittlere Glied fehlt."), bei([a, -b, c], "Prüfe das Vorzeichen von b."), bei([a, rund(b / a), null], "Multipliziere auch das mittlere Glied mit a."), bei([a, rund(b / 2), null], "In der binomischen Formel steht 2 · x · Zahl."), bei([a, b, null], "a und b stimmen. Prüfe c.")].map(([f, t]) => [(v) => f(v) && !(v[0] === a && v[1] === b && v[2] === c), t]),
      tipps: ["Löse zuerst die Klammer mit einer binomischen Formel auf.", "Multipliziere danach jedes Glied mit a und fasse zusammen.", "y = 4(x − 10)² + 7 = 4(x² − 20x + 100) + 7 = 4x² − 80x + 407"],
    };
  },
};

// ---------- Mühle: Parabelgleichung aufstellen ----------
const aufstellen = {
  1() {
    const a = aus([1, 1, -1, 2]), b = nichtNull(-6, 6), c = nichtNull(-9, 9), x = nichtNull(-4, 4), y = a * x * x + b * x + c;
    return {
      auftrag: "Berechne c. Die Parabel verläuft durch P.", zeilen: [`y = ${allg(a, b, 0)} + c, ${punkt("P", x, y)}`, "c = {0}"], loesung: [c],
      fehler: [bei([y], "Das ist die y-Koordinate von P. Setze auch x ein."), bei([-c], VORZ), bei([y + a * x * x - b * x], "Beim Umformen stimmt ein Rechenzeichen nicht."), bei([y + a * x * x + b * x], "Beim Umformen stimmt ein Rechenzeichen nicht.")],
      tipps: ["Setze die Koordinaten von P ein.", "Ersetze x und y durch die Koordinaten und löse nach c auf. Negative Zahlen in Klammern setzen.", "y = x² − 7x + c, P(10|50): 50 = 100 − 70 + c; c = 20"],
    };
  },
  2() {
    const a = aus([2, -2, 0.5, -0.5, 3, -1, 1.5, -3, 0.25]), xs = nichtNull(-6, 6), ys = nichtNull(-9, 9), k = nichtNull(-4, 4), x = xs + k, y = rund(a * k * k + ys);
    if (Math.abs(k) < 2 && Math.random() < 0.7 || Math.abs(y) > 50) return null;
    return {
      auftrag: "Berechne a. Die Parabel hat den Scheitel S und verläuft durch P.", zeilen: [`${punkt("S", xs, ys)}, ${punkt("P", x, y)}`, `y = a(x − x<sub>S</sub>)<sup>2</sup> + y<sub>S</sub>`, "a = {0}"], loesung: [a],
      fehler: [bei([rund((y - ys) / k)], "Die Klammer wird quadriert."), bei([rund((y + ys) / (k * k))], "Subtrahiere die y-Koordinate des Scheitels."), bei([-a], VORZ), bei([rund(y / (k * k))], "Bringe zuerst die y-Koordinate des Scheitels auf die andere Seite."), x + xs !== 0 && bei([rund((y - ys) / (x + xs) ** 2)], "In der Klammer wird die x-Koordinate des Scheitels subtrahiert.")].filter((f) => f && !f[0]([a])),
      tipps: ["Setze Scheitel und Punkt in die Scheitelpunktsform ein.", REGEL_S, "S(10|20), P(20|720): 720 = a · 10² + 20; a = 7"],
    };
  },
  3() {
    const a = aus([1, -1, 2, 0.5, -0.5]), b = nichtNull(-6, 6), c = ganz(-9, 9), [p, q] = [nichtNull(-5, 5), nichtNull(-5, 5)], f = (x) => rund(a * x * x + b * x + c);
    if (p === q || b === c || !Number.isInteger(f(p)) || !Number.isInteger(f(q))) return null;
    return {
      auftrag: "Die Parabel verläuft durch P und Q. Bestimme b und c.", zeilen: [`y = ${vor(a)}${X2} + bx + c`, `${punkt("P", p, f(p))}, ${punkt("Q", q, f(q))}`, "b = {0}, c = {1}"], loesung: [b, c],
      fehler: [bei([c, b], "Du hast b und c vertauscht."), bei([-b, null], "Prüfe die Vorzeichen beim Umformen."), halb(0, [b, c], "b stimmt. Setze es in eine der Gleichungen ein."), halb(1, [b, c], "c stimmt. Setze es in eine der Gleichungen ein."), [(v) => rund(a * p * p + v[0] * p + v[1]) === f(p), "Durch P verläuft die Parabel. Prüfe auch Q."], [(v) => rund(a * q * q + v[0] * q + v[1]) === f(q), "Durch Q verläuft die Parabel. Prüfe auch P."]].map(([g, t]) => [(v) => g(v) && !(v[0] === b && v[1] === c), t]),
      tipps: ["Setze beide Punkte ein. Du erhältst ein Gleichungssystem mit b und c.", "Löse beide Gleichungen nach c auf und setze gleich, oder subtrahiere die Gleichungen.", "y = x² + bx + c, P(10|50), Q(20|250): −50 = 10b + c, −150 = 20b + c; b = −10, c = 50"],
    };
  },
};

// ---------- Bäckerei: quadratische Gleichungen ----------
const gleichungen = {
  1() {
    const n = ganz(1, 15), k = ganz(1, 5), art = ganz(0, 2), p = nichtNull(-9, 9);
    if (art === 1) return {
      variante: "null", auftrag: "Bestimme beide Lösungen. Die Reihenfolge ist egal.", zeilen: [`${allg(k, k * p, 0)} = 0`, "x = {0} oder x = {1}"], ...zwei(0, -p, [bei([0, p], "Setze die Klammer gleich null und achte auf das Vorzeichen."), bei([p, 0], "Setze die Klammer gleich null und achte auf das Vorzeichen.")]),
      tipps: ["Welcher Faktor kommt in beiden Gliedern vor?", "Klammere x aus. Ein Produkt ist null, wenn mindestens ein Faktor null ist.", "2x² − 40x = 0: 2x(x − 20) = 0; x = 0 oder x = 20"],
    };
    const d = art ? nichtNull(-6, 6) : 0;
    return {
      variante: art ? "klammer" : "rein", auftrag: "Bestimme beide Lösungen. Die Reihenfolge ist egal.", zeilen: [art ? `(x ${pm(-d)})<sup>2</sup> = ${n * n}` : `${allg(k, 0, -k * n * n)} = 0`, "x = {0} oder x = {1}"], ...zwei(d + n, d - n, [bei([n, -n], "Das ist der Wert der Klammer. Löse noch nach x auf.")].filter(() => art)),
      tipps: ["Welche Zahlen ergeben quadriert denselben Wert?", `Zu ${X2} = c mit c &gt; 0 gehören zwei Lösungen: ${w("c")} und −${w("c")}.`, art ? "(x − 5)² = 400: x − 5 = 20 oder x − 5 = −20; x = 25 oder x = −15" : "2x² − 800 = 0: x² = 400; x = 20 oder x = −20"],
    };
  },
  2() {
    const [p, q] = [nichtNull(-9, 9), nichtNull(-9, 9)], b = -(p + q), c = p * q;
    if (p === q || !b) return null;
    return {
      auftrag: "Löse mit der Lösungsformel. Die Reihenfolge ist egal.", zeilen: [`${allg(1, b, c)} = 0`, "x = {0} oder x = {1}"], ...zwei(p, q, [bei([2 * p, 2 * q], "Teile noch durch 2a."), bei([2 * q, 2 * p], "Teile noch durch 2a.")]),
      tipps: ["Lies zuerst a, b und c ab.", FORMEL, `x² − 30x + 200 = 0: ${w("900 − 800")} = 10; x = (30 ± 10) : 2; x = 20 oder x = 10`],
    };
  },
  3() {
    const a = aus([2, 3, -1, -2, 0.5, 4]), p = nichtNull(-14, 14) / 2, q = nichtNull(-8, 8), b = rund(-a * (p + q)), c = rund(a * p * q), r = nichtNull(-6, 6), s = nichtNull(-9, 9);
    if (p === q || ![b, c].every(Number.isInteger) || !b || b === r || c === s) return null;
    return {
      auftrag: "Bestimme beide Lösungen. Die Reihenfolge ist egal.", zeilen: [`${allg(a, rund(b + r), rund(c + s))} = ${linear(r, s)}`, "x = {0} oder x = {1}"], ...zwei(p, q, [bei([rund(p * a), rund(q * a)], "Im Nenner der Lösungsformel steht 2a, nicht nur 2."), bei([rund(q * a), rund(p * a)], "Im Nenner der Lösungsformel steht 2a, nicht nur 2.")]),
      tipps: ["Bringe die Gleichung zuerst auf die Form ax² + bx + c = 0.", FORMEL, "3x² − 80x + 610 = 10x + 10: 3x² − 90x + 600 = 0; x = (90 ± 30) : 6; x = 20 oder x = 10"],
    };
  },
};

// ---------- Turm: Diskriminante und Wurzelgleichungen ----------
const wurzelgl = () => {
  const x = ganz(-3, 20), k = ganz(1, 9), d = k * k - x;
  // √(x + d) = x − e mit einer echten und einer Scheinlösung
  const e = x - k, s = 2 * e + 1 - x;
  if (s === x || !d || !e || s + d < 0) return null;
  return {
    variante: "wurzel", auftrag: "Löse die Gleichung. Nur eine Zahl besteht die Probe.", zeilen: [`${w(linear(1, d))} = ${linear(1, -e)}`, "x = {0}"], loesung: [x],
    fehler: [bei([s], "Beim Quadrieren kam diese Zahl dazu. Setze sie ein: Die rechte Seite wird negativ."), bei([k], "Das ist der Wert der Wurzel. Gesucht ist x."), bei([-x], "Mach die Probe in der Ausgangsgleichung.")].filter(([f]) => !f([x])),
    tipps: ["Wie wird man die Wurzel los?", "Quadriere beide Seiten und löse die quadratische Gleichung. Mach dann die Probe, denn beim Quadrieren können falsche Lösungen dazukommen.", `${w("x + 5")} = x − 25: quadriert x² − 51x + 620 = 0; x = 31 oder x = 20. Probe: nur 31 passt`],
  };
};
const diskriminante = {
  1() {
    const a = aus([1, 1, 2, -1, 3]), b = nichtNull(-8, 8), c = nichtNull(-6, 6), D = b * b - 4 * a * c;
    if (D === 0) return null;
    return {
      auftrag: "Berechne die Diskriminante D.", zeilen: [`${allg(a, b, c)} = 0`, "D = {0}"], loesung: [D],
      fehler: [bei([b * b + 4 * a * c], "Es wird 4ac subtrahiert. Achte auf die Vorzeichen von a und c."), bei([-b * b - 4 * a * c], "Das Quadrat einer negativen Zahl ist positiv."), bei([2 * b - 4 * a * c], "b² bedeutet b · b."), bei([b * b - a * c], "Der Faktor 4 fehlt."), a !== 1 && bei([b * b - 4 * c], "Setze auch a ein.")].filter((f) => f && !f[0]([D])),
      tipps: ["Lies a, b und c mit ihren Vorzeichen ab.", REGEL_D, "x² − 20x + 7 = 0: D = 400 − 28 = 372"],
    };
  },
  2() {
    const ziel = ganz(0, 2), a = aus([1, 1, 2, -1, 4]), b = nichtNull(-8, 8), c = nichtNull(-9, 9), D = b * b - 4 * a * c, art = D > 0 ? 0 : D === 0 ? 1 : 2;
    if (art !== ziel) return null;
    const g = `D = ${b < 0 ? `(${zahl(b)})` : b}² − 4 · ${klammer(a)} · ${klammer(c)} = ${zahl(D)}`;
    return einordnen({
      variante: String(art), auftrag: "Wie viele Lösungen hat die Gleichung?", zeilen: [`${allg(a, b, c)} = 0`], antworten: [["zwei", g], ["eine", g], ["keine", g]], richtig: art,
      tipps: ["Du musst die Gleichung nicht lösen. Welcher Teil der Lösungsformel entscheidet?", REGEL_D, "x² + 10x + 50 = 0: D = 100 − 200 = −100, also keine Lösung"],
    });
  },
  3() {
    if (Math.random() < 0.5) return wurzelgl();
    const n = ganz(1, 9), a = aus([1, 1, 4, 9]), b = nichtNull(-9, 9) * 2, art = Math.random() < 0.5;
    if (art) { const c = (b * b) / (4 * a); if (!Number.isInteger(c)) return null;
      return {
        variante: "c", auftrag: "Für welches c hat die Gleichung genau eine Lösung?", zeilen: [`${allg(a, b, 0)} + c = 0`, "c = {0}"], loesung: [c],
        fehler: [bei([-c], VORZ), bei([b * b], "Löse b² − 4ac = 0 nach c auf."), bei([rund((b * b) / a)], "Teile noch durch 4."), bei([rund((b * b) / 4)], "Setze auch a ein.")].filter(([f]) => !f([c])),
        tipps: ["Welchen Wert muss die Diskriminante haben?", REGEL_D, "x² − 40x + c = 0: 1600 − 4c = 0; c = 400"],
      }; }
    return {
      variante: "b", auftrag: "Für welche Werte von b hat die Gleichung genau eine Lösung? Die Reihenfolge ist egal.", zeilen: [`${allg(a, 0, 0)} + bx + ${n * n} = 0`, "b = {0} oder b = {1}"], ...(() => { const l = 2 * Math.sqrt(a) * n, z = zwei(l, -l, [bei([n, -n], "Löse b² − 4ac = 0 nach b auf."), bei([rund(l * l), null], "Das ist b². Ziehe noch die Wurzel.")]); return z; })(),
      tipps: ["Welchen Wert muss die Diskriminante haben?", `${REGEL_D} Achtung: b² = Zahl hat zwei Lösungen.`, "x² + bx + 400 = 0: b² − 1600 = 0; b = 40 oder b = −40"],
    };
  },
};

// ---------- Nahkampf: Parabel und Gerade ----------
const lage = {
  1() {
    const a = aus([1, -1, 0.5, -0.5]), xs = ganz(-2, 2), ys = ganz(-4, 4), [p, q] = [ganz(-5, 5), ganz(-5, 5)], f = (x) => rund(a * (x - xs) ** 2 + ys), m = rund((f(q) - f(p)) / (q - p)), t = rund(f(p) - m * p);
    if (p >= q || [p, q].some((x) => !Number.isInteger(f(x)) || Math.abs(f(x)) > 5) || !Number.isInteger(m * 2) || Math.abs(m) > 3) return null;
    return {
      auftrag: "Lies die x-Koordinaten der beiden Schnittpunkte ab. Die Reihenfolge ist egal.", daten: [a, xs, ys, p, q].join(), bild: gitter({ linien: [parabel(a, xs, ys), gerade(Number.isInteger(m) ? [m, 1] : [2 * m, 2], t, "blau")] }), zeilen: ["x = {0} oder x = {1}"], ...zwei(p, q, [bei([f(p), f(q)], "Gefragt sind die x-Koordinaten."), bei([f(q), f(p)], "Gefragt sind die x-Koordinaten.")]),
      tipps: ["Welche Punkte liegen auf beiden Graphen?", "Die x-Koordinaten der Schnittpunkte sind die Lösungen der Gleichung Parabelterm = Geradenterm.", "Schnittpunkte (−6|1) und (7|14): x = −6 oder x = 7"],
    };
  },
  2() {
    const [p, q] = [nichtNull(-7, 7), nichtNull(-7, 7)], a = aus([1, 1, -1, 2, -2]), m = nichtNull(-4, 4), t = ganz(-8, 8), b = -a * (p + q) + m, c = a * p * q + t;
    if (p >= q || !b || !c) return null;
    return {
      auftrag: "Berechne die x-Koordinaten der Schnittpunkte. Die Reihenfolge ist egal.", zeilen: [`p: y = ${allg(a, b, c)}`, `g: y = ${linear(m, t)}`, "x = {0} oder x = {1}"], ...zwei(p, q),
      tipps: ["Was gilt für die y-Koordinaten in einem Schnittpunkt?", `Setze die Terme gleich und bringe alles auf eine Seite. ${FORMEL}`, "x² − 28x + 205 = 2x + 5: x² − 30x + 200 = 0; x = 20 oder x = 10"],
    };
  },
  3() {
    const a = aus([1, 1, -1, 2, 0.5]), xb = nichtNull(-6, 6), m = nichtNull(-6, 6), b = rund(m - 2 * a * xb), c = nichtNull(-9, 9), t = rund(c - a * xb * xb), yb = rund(m * xb + t);
    if (!b || !Number.isInteger(t) || !t || xb === t) return null;
    const punktweg = Math.random() < 0.4;
    return {
      variante: punktweg ? "beruehrpunkt" : "t", auftrag: punktweg ? "Die Gerade g ist Tangente an p. Berechne den Berührpunkt B." : "Für welches t ist die Gerade der Schar Tangente an p?", zeilen: punktweg ? [`p: y = ${allg(a, b, c)}`, `g: y = ${linear(m, t)}`, punkt("B", "{0}", "{1}")] : [`p: y = ${allg(a, b, c)}`, `g(t): y = ${linear(m, 0)} + t`, "t = {0}"], loesung: punktweg ? [xb, yb] : [t],
      fehler: (punktweg ? [bei([yb, xb], "Du hast die Koordinaten vertauscht."), bei([-xb, null], "Prüfe das Vorzeichen in der Lösungsformel."), halb(0, [xb, yb], "Die x-Koordinate stimmt. Setze sie in die Geradengleichung ein.")] : [bei([-t], VORZ), bei([c], "Setze die Diskriminante gleich null und löse nach t auf."), bei([rund(c + a * xb * xb)], "Beim Umformen stimmt ein Vorzeichen nicht."), bei([xb], "Das ist die x-Koordinate des Berührpunkts.")]).filter(([f]) => !f(punktweg ? [xb, yb] : [t])),
      tipps: ["Wie viele gemeinsame Punkte haben Tangente und Parabel?", "Setze die Terme gleich und bringe alles auf eine Seite. Bei einer Tangente ist die Diskriminante D = 0.", "p: y = x² − 13x + 7, g(t): y = 7x + t: x² − 20x + 7 − t = 0; 400 − 4(7 − t) = 0; t = −93, B(10|−23)"],
    };
  },
};

// ---------- Fernkampf: Extremwerte und Sachaufgaben ----------
const sach = {
  1() {
    const a = aus([1, 2, -1, -2, 3, -3, 0.5, -0.5]), xs = nichtNull(-9, 12), ys = nichtNull(-20, 60), art = Math.random() < 0.5;
    if (xs === ys) return null;
    const g = `Der Faktor vor der Klammer ist ${a > 0 ? "positiv" : "negativ"}, die Parabel ist nach ${a > 0 ? "oben" : "unten"} geöffnet.`;
    if (art) return {
      variante: "wert", auftrag: `Gib den ${a > 0 ? "kleinsten" : "größten"} Wert des Terms und das zugehörige x an.`, zeilen: [`T(x) = ${scheitelform(a, xs, ys)}`, `T<sub>${a > 0 ? "min" : "max"}</sub> = {0} für x = {1}`], loesung: [ys, xs],
      fehler: [bei([xs, ys], "Du hast die Felder vertauscht. Der Extremwert steht hinter der Klammer."), bei([ys, -xs], "Für welches x wird die Klammer null? Prüfe das Vorzeichen."), halb(0, [ys, xs], "Der Extremwert stimmt. Für welches x wird die Klammer null?")].filter(([f]) => !f([ys, xs])),
      tipps: ["Wann ist das Quadrat am kleinsten?", "Das Quadrat ist nie negativ. Sein kleinster Wert ist 0, dann bleibt die Zahl hinter der Klammer übrig.", "T(x) = 7(x − 20)² + 90: kleinster Wert 90 für x = 20"],
    };
    return einordnen({
      variante: "art", auftrag: "Hat der Term ein Minimum oder ein Maximum?", zeilen: [`T(x) = ${scheitelform(a, xs, ys)}`], antworten: [["Minimum", g], ["Maximum", g]], richtig: a > 0 ? 0 : 1,
      tipps: ["Ist die Zahl vor der Klammer positiv oder negativ?", "Positiver Faktor: nach oben geöffnet, Minimum. Negativer Faktor: nach unten geöffnet, Maximum.", "T(x) = −7(x − 20)² + 90 hat ein Maximum"],
    });
  },
  2() {
    const art = ganz(0, 2), a = ganz(3, 20), d = ganz(1, 12), b = a + d;
    if (art === 0) return {
      variante: "rechteck", auftrag: "Berechne die Seitenlängen des Rechtecks.", frage: `Ein Rechteck hat den Flächeninhalt ${a * b} cm². Die Länge ist um ${d} cm größer als die Breite.`, zeilen: ["Breite: {0} cm", "Länge: {1} cm"], loesung: [a, b],
      fehler: [bei([b, a], "Du hast Länge und Breite vertauscht."), bei([-b, null], "Eine Länge kann nicht negativ sein. Nimm die andere Lösung."), halb(0, [a, b], `Die Breite stimmt. Die Länge ist um ${d} cm größer.`)],
      tipps: ["Nenne die Breite x. Wie lang ist dann die Länge?", `x · (x + Unterschied) = Flächeninhalt. ${FORMEL}`, "A = 2400 cm², 20 cm Unterschied: x² + 20x − 2400 = 0; x = 40 (−60 entfällt)"],
    };
    if (art === 1) return {
      variante: "zahlen", auftrag: "Bestimme die beiden positiven Zahlen.", frage: `Die Summe zweier Zahlen ist ${a + b}, ihr Produkt ist ${a * b}. Die Reihenfolge ist egal.`, zeilen: ["{0} und {1}"], ...zwei(a, b, [[(v) => v[0] + v[1] === a + b, "Die Summe stimmt. Prüfe das Produkt."], [(v) => v[0] * v[1] === a * b, "Das Produkt stimmt. Prüfe die Summe."]]),
      tipps: ["Nenne eine Zahl x. Wie heißt dann die andere?", "x · (Summe − x) = Produkt. Bringe die Gleichung auf die Form ax² + bx + c = 0.", "Summe 100, Produkt 2400: x² − 100x + 2400 = 0; 40 und 60"],
    };
    const xs = ganz(2, 9), w1 = 2 * xs, k = aus([0.5, 1, 0.25, 0.2]), ys = rund(k * xs * xs);
    if (!Number.isInteger(ys * 10) || ys === xs) return null;
    return {
      variante: "flug", auftrag: "Wie weit fliegt der Ball? Wie hoch steigt er?", frage: "Die Flugbahn eines Balls ist eine Parabel. x: Entfernung in m, y: Höhe in m. Er startet bei x = 0 am Boden.", zeilen: [`y = ${allg(-k, w1 * k, 0)}`, "Weite: {0} m", "größte Höhe: {1} m"], loesung: [w1, ys],
      fehler: [bei([xs, ys], "Bei dieser Entfernung ist der Ball am höchsten. Wo landet er?"), bei([ys, w1], "Du hast die Felder vertauscht."), halb(0, [w1, ys], "Die Weite stimmt. Der höchste Punkt liegt genau in der Mitte."), halb(1, [w1, ys], "Die Höhe stimmt. Beim Landen ist y = 0.")],
      tipps: ["Wo hat die Parabel die Höhe 0?", "Weite: Setze y = 0 und klammere x aus. Größte Höhe: y-Koordinate des Scheitels.", "y = −0,1x² + 4x: Weite 40 m, Scheitel bei x = 20, Höhe 40 m"],
    };
  },
  3() {
    const art = Math.random() < 0.5, k = aus([1, 1, 2]);
    if (art) { const l = 4 * ganz(3, 25), x = l / 4;
      return {
        variante: "zaun", auftrag: "Welche Maße hat das Gehege mit dem größten Flächeninhalt?", frage: `Ein rechteckiges Gehege wird an einer Mauer gebaut. Für die anderen drei Seiten gibt es ${l} m Zaun.`, zeilen: ["Seite senkrecht zur Mauer: {0} m", "Seite entlang der Mauer: {1} m", "Flächeninhalt: {2} m²"], loesung: [x, 2 * x, 2 * x * x],
        fehler: [bei([rund(l / 3), null, null], "Alle drei Seiten gleich lang ergibt nicht den größten Flächeninhalt."), bei([2 * x, x, null], "Du hast die Seiten vertauscht."), bei([x, null, 2 * x * x], "Die Länge entlang der Mauer ist Zaunlänge minus zwei Seiten."), bei([x, 2 * x, null], "Die Seiten stimmen. Multipliziere sie.")].map(([f, t]) => [(v) => f(v) && !(v[0] === x && v[1] === 2 * x && v[2] === 2 * x * x), t]),
        tipps: ["Nenne die Seite senkrecht zur Mauer x. Wie lang ist die Seite an der Mauer?", "A(x) = x · (Zaun − 2x). Ergänze quadratisch. Der Scheitel gibt x und den größten Flächeninhalt an.", "200 m Zaun: A(x) = −2x² + 200x = −2(x − 50)² + 5000; 50 m, 100 m, 5000 m²"],
      }; }
    const a = ganz(8, 24), xs = ganz(1, Math.floor(a / 2) - 2), b = k * (a - 2 * xs), max = k * (a - xs) ** 2;
    return {
      variante: "seiten", auftrag: "Für welches x ist der Flächeninhalt am größten? Wie groß ist er dann?", frage: `Ein Rechteck ist ${a} cm lang und ${b} cm breit. Die Länge wird um x cm verkürzt, die Breite um ${k === 1 ? "" : k}x cm verlängert.`, zeilen: ["x = {0}", "A<sub>max</sub> = {1} cm²"], loesung: [xs, max],
      fehler: [bei([-xs, null], "Prüfe das Vorzeichen beim quadratischen Ergänzen."), bei([2 * xs, null], "Beim quadratischen Ergänzen wird der Faktor vor x halbiert."), bei([xs, a * b], "Das ist der Flächeninhalt für x = 0."), bei([max, xs], "Du hast die Felder vertauscht."), halb(0, [xs, max], "x stimmt. Setze es in A(x) ein.")].filter(([f]) => !f([xs, max])),
      tipps: ["Stelle den Flächeninhalt als Term mit x auf.", "A(x) = (Länge − x)(Breite + …). Multipliziere aus und ergänze quadratisch.", "(60 − x)(20 + x) = −x² + 40x + 1200 = −(x − 20)² + 1600: x = 20, 1600 cm²"],
    };
  },
};

const THEMA = themaTypen({ holzfaeller: ["Parabeln y = ax² und ihre Bilder", einfach], steinbruch: ["Scheitelpunktsform und Parabelscharen", scheitel], feld: ["Quadratisch ergänzen", ergaenzen], muehle: ["Parabelgleichungen aufstellen", aufstellen], baeckerei: ["Quadratische Gleichungen lösen", gleichungen], turm: ["Diskriminante und Wurzelgleichungen", diskriminante], wache: ["Parabel und Gerade", lage], werfer: ["Extremwerte und Sachaufgaben", sach] });
export const typenFuer = () => THEMA;
