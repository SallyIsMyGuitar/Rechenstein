// Aufgabenvorlagen zum Lernbereich „Quadratische Funktionen und quadratische Gleichungen“ (Klasse 10, nur WPFG II/III).
import { ganz, aus, zahl, punkt, vek, pfeil, bruch, klammer } from "./satz.js";
import { auswahl, bei, einordnen, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { linear, summe } from "./terme.js";
import { gitter } from "./zeichnung.js";
import { beliebig, faktor, kurven, pm, verschoben } from "./zehn.js";

const VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";
const X2 = "x²", BER = [-5, 5, -5, 5];
const allg = (a, b, c) => summe(...[[a, X2], [b, "x"], [c, ""]].filter(([k]) => k));
const spf = (a, c, d) => `y = ${faktor(a)}${verschoben(c)}²${pm(d)}`;
const FAKTOREN = [1, -1, 2, -2, 0.5, -0.5, 3, -3, 1.5, -1.5, 0.25, -0.25];
const parabel = (a, c = 0, d = 0) => kurven((x) => a * (x - c) ** 2 + d, BER);
const gleich = (w, l) => w.every((n, i) => Math.abs(n - l[i]) < 1e-9);
const nur = (l, fehler) => fehler.filter(Boolean).map(([f, h]) => [(w) => !gleich(w, l) && f(w), h]);

// ---------- Holzfäller: Parabeln mit y = ax² ----------
const REGEL_AX = "y = ax² mit dem Scheitel O. a > 0: nach oben offen, Minimum. a < 0: nach unten offen, Maximum. |a| > 1: gestreckt (schmal), |a| < 1: gestaucht (breit).";
const oeffnung = {
  1() {
    const a = aus([0.1, 0.2, 0.25, 0.4, 0.5, 0.75, 1.5, 2, 2.5, 3, 5, 7.5].flatMap((n) => [n, -n])), o = a > 0, s = Math.abs(a) > 1;
    const t = (oben, schmal) => `nach ${oben ? "oben" : "unten"} geöffnet, ${schmal ? "gestreckt" : "gestaucht"}, ${oben ? "Minimum" : "Maximum"}`;
    return auswahl({
      auftrag: "Welche Beschreibung passt zur Parabel?", zeilen: [`y = ${faktor(a)}x²`], richtig: t(o, s),
      falsch: [[t(!o, s), "Das Vorzeichen von a bestimmt, wohin sich die Parabel öffnet."], [t(o, !s), "Vergleiche den Betrag von a mit 1."], [t(!o, !s), "Prüfe Vorzeichen und Betrag von a."]],
      tipps: ["Ist a positiv oder negativ? Ist der Betrag größer oder kleiner als 1?", REGEL_AX, "y = −8x²: nach unten geöffnet, gestreckt, Maximum"],
    });
  },
  2() {
    const a = aus(FAKTOREN), x = nichtNull(-8, 8), y = rund(a * x * x);
    if (Math.abs(x) === 1 || Math.abs(y) > 150) return null;
    return {
      auftrag: "P liegt auf der Parabel mit y = ax². Berechne den Öffnungsfaktor a.", zeilen: [punkt("P", x, y), "a = {0}"], loesung: [a],
      fehler: nur([a], [bei([-a], "Das Quadrat von x ist immer positiv. Prüfe das Vorzeichen."), bei([rund(y / x)], "Dividiere durch x², nicht durch x."), bei([rund((x * x) / y)], "Du hast vertauscht: Rechne y : x²."), bei([rund(y / (2 * x))], "x² bedeutet x · x, nicht 2 · x.")]),
      tipps: ["Setze die Koordinaten von P in die Gleichung ein.", "Aus y = ax² folgt a = y : x².", "P(−10|70): 70 = a · 100, also a = 0,7"],
    };
  },
  3() {
    const a = aus(FAKTOREN), x = ganz(2, 9), y = rund(a * x * x), seite = Math.random() < 0.5 ? 1 : -1, wo = seite < 0 ? "links" : "rechts";
    return {
      auftrag: `P liegt auf der Parabel ${wo} von der y-Achse. Berechne die x-Koordinate.`, zeilen: [`y = ${faktor(a)}x²`, punkt("P", "{0}", y)], loesung: [seite * x],
      fehler: nur([seite * x], [bei([-seite * x], `Der Punkt liegt ${wo} von der y-Achse. Prüfe das Vorzeichen.`), [(w) => Math.abs(w[0]) === x * x, "Das ist x². Ziehe noch die Wurzel."], bei([rund(a * y * y)], "Hier ist y gegeben, nicht x.")]),
      tipps: ["Setze die y-Koordinate ein und löse nach x auf.", "Teile durch a und ziehe die Wurzel. Zu jedem x² > 0 gehören zwei Werte.", "y = 7x², y = 700: x² = 100; x = 10 oder x = −10"],
    };
  },
};

// ---------- Steinbruch: Scheitelpunktsform ----------
const menge = (o, d) => `W = &#123;y | y ${o ? "≥" : "≤"} ${d}&#125;`;
const REGEL_SP = `y = a(x − x<sub>S</sub>)² + y<sub>S</sub> hat den Scheitel S(x<sub>S</sub>|y<sub>S</sub>) und die Symmetrieachse x = x<sub>S</sub>. a > 0: ${menge(true, "y<sub>S</sub>")}, a < 0: ${menge(false, "y<sub>S</sub>")}.`;
const scheitelform = {
  1() {
    const a = aus(FAKTOREN), c = nichtNull(-9, 9), d = nichtNull(-9, 9);
    if (Math.abs(c) === Math.abs(d)) return null;
    return {
      auftrag: "Lies den Scheitelpunkt ab.", zeilen: [spf(a, c, d), punkt("S", "{0}", "{1}")], loesung: [c, d],
      fehler: nur([c, d], [bei([-c, d], "In der Klammer steht x − x<sub>S</sub>. Prüfe das Vorzeichen der x-Koordinate."), bei([d, c], "Du hast die Koordinaten vertauscht."), bei([c, -d], "Die x-Koordinate stimmt. Prüfe das Vorzeichen der y-Koordinate."), bei([-c, -d], "Prüfe beide Vorzeichen."), bei([a, d], "a ist der Öffnungsfaktor. Die x-Koordinate steht in der Klammer.")]),
      tipps: ["Für welches x wird die Klammer null?", REGEL_SP, "y = 7(x + 20)² − 11: S(−20|−11)"],
    };
  },
  2() {
    const a = aus([1, -1, 2, -2, 0.5, -0.5]), c = nichtNull(-3, 3), d = nichtNull(-4, 4), o = a > 0;
    if (Math.random() < 0.4) {
      if (c === d) return null;
      const t = (x, w) => `x = ${zahl(x)}, ${w}`;
      return auswahl({
        variante: "eigenschaften", auftrag: "Wie lauten Symmetrieachse und Wertemenge?", zeilen: [spf(a, c, d)], richtig: t(c, menge(o, zahl(d))),
        falsch: [[t(-c, menge(o, zahl(d))), "Prüfe das Vorzeichen in der Klammer."], [t(c, menge(!o, zahl(d))), "Ist die Parabel nach oben oder nach unten geöffnet?"], [t(d, menge(o, zahl(c))), "Die Symmetrieachse gehört zur x-Koordinate des Scheitels."]],
        tipps: ["Lies zuerst den Scheitel ab. Wohin öffnet sich die Parabel?", REGEL_SP, "y = −7(x − 20)² + 11: x = 20, y ≤ 11"],
      });
    }
    return auswahl({
      variante: "graph", auftrag: "Welche Gleichung gehört zur Parabel?", daten: [a, c, d].join(), bild: gitter({ linien: parabel(a, c, d) }), richtig: spf(a, c, d),
      falsch: [[spf(a, -c, d), "Prüfe die x-Koordinate des Scheitels: In der Klammer steht x − x<sub>S</sub>."], [spf(-a, c, d), "Wohin öffnet sich die Parabel?"], [spf(a, c, -d), "Prüfe die y-Koordinate des Scheitels."], [spf(Math.abs(a) === 1 ? 2 * a : rund(1 / a), c, d), "Gehe vom Scheitel 1 nach rechts. Wie weit geht es nach oben oder unten?"]],
      tipps: ["Lies zuerst den Scheitel ab.", `${REGEL_SP} Gehst du vom Scheitel 1 nach rechts, ändert sich y um a.`, "S(−6|7), 1 nach rechts und 4 nach unten: y = −4(x + 6)² + 7"],
    });
  },
  3() {
    const a = aus(FAKTOREN), c = ganz(-6, 6), d = nichtNull(-6, 6), u = nichtNull(-6, 6), v = nichtNull(-6, 6), l = [c + u, d + v];
    if (!l[0] || !l[1] || Math.abs(l[0]) === Math.abs(l[1])) return null;
    return {
      auftrag: `Die Parabel p wird mit dem Vektor ${pfeil("v")} verschoben. Gib den Scheitel S' der Bildparabel an.`, zeilen: [`p: ${spf(a, c, d)}`, `${pfeil("v")} = ${vek(u, v)}`, punkt("S'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei([-c + u, l[1]], "Prüfe die x-Koordinate des ursprünglichen Scheitels."), bei([c - u, d - v], "Der Vektor wird addiert, nicht subtrahiert."), bei([-l[0], l[1]], "Gefragt ist der Punkt, nicht die Zahl in der Klammer."), bei([u, v], "Das sind die Koordinaten des Vektors. Addiere sie zum Scheitel."), bei([c, d], "Das ist noch der alte Scheitel.")]),
      tipps: ["Lies zuerst den Scheitel von p ab.", "Addiere die Koordinaten des Vektors zu den Koordinaten des Scheitels. Der Öffnungsfaktor bleibt gleich.", `y = (x − 20)² + 7, ${pfeil("v")} = ${vek(-9, 8)}: S(20|7), S'(11|15)`],
    };
  },
};

// ---------- Feld: Scheitel aus der allgemeinen Form ----------
const REGEL_SF = `y = ax² + bx + c: x<sub>S</sub> = −${bruch("b", "2a")} und y<sub>S</sub> = c − ${bruch("b²", "4a")}`;
const TIPP_S = "y = 2x² − 40x + 207: x<sub>S</sub> = 40 : 4 = 10, y<sub>S</sub> = 207 − 1600 : 8 = 7, also S(10|7)";
function scheitelAufgabe(a, s, t) {
  const b = rund(-2 * a * s), c = rund(a * s * s + t);
  if (Math.abs(c) > 99 || !Number.isInteger(rund(c * 10)) || s === t) return null;
  return {
    auftrag: "Berechne den Scheitelpunkt der Parabel.", zeilen: [`y = ${allg(a, b, c)}`, punkt("S", "{0}", "{1}")], loesung: [s, t],
    fehler: nur([s, t], [bei([-s, t], "y<sub>S</sub> stimmt. Prüfe das Vorzeichen von x<sub>S</sub>."), bei([-s, null], "Prüfe das Vorzeichen: x<sub>S</sub> = −b : (2a)"), bei([2 * s, null], "Teile durch 2a, nicht nur durch a."), a !== 1 && bei([rund(s * a), null], "Teile durch 2a, nicht nur durch 2."), bei([s, c], "x<sub>S</sub> stimmt. c ist nur der Schnittpunkt mit der y-Achse."), bei([s, null], "x<sub>S</sub> stimmt. Setze den Wert in die Gleichung ein.")]),
    tipps: ["Welche Werte haben a, b und c?", REGEL_SF, TIPP_S],
  };
}
const scheitel = {
  1: () => scheitelAufgabe(1, nichtNull(-6, 6), ganz(-9, 9)),
  2: () => scheitelAufgabe(aus([-1, 2, -2, 3, 0.5, -0.5]), nichtNull(-5, 5), ganz(-9, 9)),
  3() {
    const a = aus([-1, 2, -2, -3, 0.5, -0.5, 0.25, 1]), s = nichtNull(-12, 12) / 2, t = ganz(-18, 18) / 2, b = rund(-2 * a * s), c = rund(a * s * s + t), max = a < 0;
    if (Math.abs(c) > 99 || !Number.isInteger(rund(c * 100)) || !t || s === t) return null;
    return {
      auftrag: `Berechne ${max ? "das Maximum" : "das Minimum"} des Terms und den zugehörigen Wert von x.`, zeilen: [`T(x) = ${allg(a, b, c)}`, `T<sub>${max ? "max" : "min"}</sub> = {0} für x = {1}`], loesung: [t, s],
      fehler: nur([t, s], [bei([s, t], "Du hast Extremwert und x vertauscht."), bei([t, -s], "Der Extremwert stimmt. Prüfe das Vorzeichen von x."), bei([c, 0], "Das ist der Wert für x = 0, nicht der Extremwert."), bei([null, s], "x stimmt. Setze den Wert in den Term ein.")]),
      tipps: ["Der Graph des Terms ist eine Parabel. Welcher Punkt gehört zum Extremwert?", `${REGEL_SF}. y<sub>S</sub> ist der Extremwert, x<sub>S</sub> die zugehörige Belegung.`, "T(x) = −x² + 40x − 393: x = 20, T<sub>max</sub> = −393 + 400 = 7"],
    };
  },
};

// ---------- Mühle: Formen umwandeln ----------
const REGEL_UM = "(x − s)² = x² − 2 · s · x + s². Multipliziere danach mit a und fasse die Zahlen zusammen.";
function ausmultiplizieren(a) {
  const s = nichtNull(-9, 9), t = nichtNull(-12, 12), b = rund(-2 * a * s), c = rund(a * s * s + t);
  if (!c) return null;
  return {
    auftrag: "Wandle in die allgemeine Form y = ax² + bx + c um.", zeilen: [spf(a, s, t), "b = {0}, c = {1}"], loesung: [b, c],
    fehler: nur([b, c], [bei([0, null], "Das mittlere Glied der binomischen Formel fehlt."), bei([-b, c], "c stimmt. Prüfe das Vorzeichen von b."), bei([rund(b / 2), null], "Das mittlere Glied ist das doppelte Produkt."), a !== 1 && bei([-2 * s, null], "Multipliziere die ganze Klammer mit dem Öffnungsfaktor."), bei([b, rund(a * s * s)], "b stimmt. Die Zahl hinter der Klammer fehlt noch."), a !== 1 && bei([b, s * s + t], "b stimmt. Multipliziere auch das Quadrat der Zahl mit dem Öffnungsfaktor."), bei([b, rund(-a * s * s + t)], "b stimmt. Prüfe das Vorzeichen beim Quadrat der Zahl.")]),
    tipps: ["Welche binomische Formel steckt in der Klammer?", REGEL_UM, "y = 2(x − 10)² + 7 = 2(x² − 20x + 100) + 7 = 2x² − 40x + 207"],
  };
}
const umwandeln = {
  1: () => ausmultiplizieren(1),
  2: () => ausmultiplizieren(aus([-1, 2, -2, 3, -3, 0.5, -0.5, 4])),
  3() {
    const a = aus([2, -1, -2, 3, 0.5, 1, 4]), s = nichtNull(-7, 7), t = nichtNull(-9, 9), b = rund(-2 * a * s), c = rund(a * s * s + t), S = Math.abs(s);
    if (Math.abs(c) > 99 || !Number.isInteger(rund(c * 10)) || !c) return null;
    return {
      auftrag: "Bestimme die Scheitelpunktsform mit quadratischer Ergänzung.", zeilen: [`y = ${allg(a, b, c)}`, `y = ${faktor(a)}(x ${s < 0 ? "+" : "−"} {0})² + {1}`], loesung: [S, t],
      fehler: nur([S, t], [bei([2 * S, null], "In der Klammer steht nur der halbe Faktor von x."), bei([Math.abs(b), null], "Klammere zuerst den Faktor vor x² aus und halbiere dann."), bei([S, c], "Die Klammer stimmt. Die Ergänzung muss wieder ausgeglichen werden."), bei([S, rund(c - s * s)], "Die Klammer stimmt. Multipliziere die Ergänzung noch mit dem Öffnungsfaktor."), bei([S, -t], "Die Klammer stimmt. Prüfe das Vorzeichen der letzten Zahl."), bei([-S, null], "Das Rechenzeichen in der Klammer steht schon da.")]),
      tipps: ["Klammere zuerst den Faktor vor x² aus.", "Halbiere den Faktor von x, quadriere und ergänze. Ziehe die Ergänzung gleich wieder ab, damit der Term gleich bleibt.", "y = 2x² − 40x + 207 = 2[x² − 20x + 10² − 10²] + 207 = 2(x − 10)² + 7"],
    };
  },
};

// ---------- Bäckerei: Parabelgleichungen bestimmen ----------
const bestimmen = {
  1() {
    const a = aus(FAKTOREN), s = nichtNull(-9, 9), t = nichtNull(-9, 9), art = ganz(0, 1);
    if (Math.abs(s) === Math.abs(t)) return null;
    return auswahl({
      variante: art ? "menge" : "scheitel", auftrag: "Welche Gleichung hat die Parabel?", frage: art ? `Öffnungsfaktor a = ${zahl(a)}, Symmetrieachse x = ${zahl(s)}, ${menge(a > 0, zahl(t))}` : `Öffnungsfaktor a = ${zahl(a)}, Scheitel ${punkt("S", s, t)}`, richtig: spf(a, s, t),
      falsch: [[spf(a, -s, t), "In der Klammer steht x − x<sub>S</sub>. Prüfe das Vorzeichen."], [spf(a, t, s), "Du hast die Koordinaten des Scheitels vertauscht."], [spf(-a, s, t), "Prüfe das Vorzeichen des Öffnungsfaktors."], [spf(a, s, -t), "Prüfe das Vorzeichen der y-Koordinate."]],
      tipps: ["Setze a und die Koordinaten des Scheitels in die Scheitelpunktsform ein.", REGEL_SP, "a = −7, S(−20|11): y = −7(x + 20)² + 11"],
    });
  },
  2() {
    const a = aus(FAKTOREN), s = nichtNull(-6, 6), t = nichtNull(-9, 9), dx = nichtNull(-4, 4), x = s + dx, y = rund(a * dx * dx + t);
    if ((Math.abs(dx) === 1 && Math.random() < 0.7) || Math.abs(y) > 60) return null;
    return {
      auftrag: "Die Parabel hat den Scheitel S und verläuft durch P. Berechne den Öffnungsfaktor a.", zeilen: [`${punkt("S", s, t)}, ${punkt("P", x, y)}`, "a = {0}"], loesung: [a],
      fehler: nur([a], [bei([-a], VORZ), bei([rund((y - t) / dx)], "Die Klammer wird quadriert. Teile durch das Quadrat."), bei([rund(y / (dx * dx))], "Subtrahiere zuerst y<sub>S</sub>."), bei([rund((y + t) / (dx * dx))], "Beim Umstellen wechselt das Rechenzeichen von y<sub>S</sub>."), x + s !== 0 && bei([rund((y - t) / (x + s) ** 2)], "In der Klammer steht x − x<sub>S</sub>. Prüfe das Vorzeichen.")]),
      tipps: ["Setze beide Punkte in die Scheitelpunktsform ein.", "y<sub>P</sub> = a(x<sub>P</sub> − x<sub>S</sub>)² + y<sub>S</sub>. Löse nach a auf.", "S(10|7), P(20|707): 707 = a · 10² + 7; a = 7"],
    };
  },
  3() {
    const a = aus([1, -1, 2, -2, 0.5, -0.5, 1.5]), b = nichtNull(-8, 8), c = nichtNull(-9, 9), x1 = nichtNull(-4, 4), x2 = nichtNull(-4, 4), f = (x) => rund(a * x * x + b * x + c);
    if (x1 === x2 || Math.abs(f(x1)) > 60 || Math.abs(f(x2)) > 60) return null;
    return {
      auftrag: "Die Parabel mit y = ax² + bx + c verläuft durch P und Q. Berechne b und c.", zeilen: [`a = ${zahl(a)}, ${punkt("P", x1, f(x1))}, ${punkt("Q", x2, f(x2))}`, "b = {0}, c = {1}"], loesung: [b, c],
      fehler: nur([b, c], [bei([c, b], "Du hast b und c vertauscht."), bei([-b, null], "Prüfe das Vorzeichen von b."), bei([b, null], "b stimmt. Setze es in eine der Gleichungen ein."), bei([rund((f(x2) - f(x1)) / (x2 - x1)), null], "Das ist die Steigung der Geraden PQ. Berücksichtige auch ax².")]),
      tipps: ["Setze a und beide Punkte ein. Du bekommst zwei lineare Gleichungen.", "Subtrahiere die beiden Gleichungen, dann fällt c weg. Löse nach b auf und setze ein.", "a = 1, P(1|10), Q(2|20): 10 = 1 + b + c und 20 = 4 + 2b + c; b = 7, c = 2"],
    };
  },
};

// ---------- Turm: quadratische Gleichungen ----------
const REGEL_LF = `ax² + bx + c = 0: x<sub>1,2</sub> = ${bruch("−b ± √D", "2a")} mit D = b² − 4ac`;
const zweiFehler = (l, mehr = []) => [[beliebig(l.map((n) => -n)), "Beide Vorzeichen stimmen nicht. Setze deine Zahlen zur Probe ein."], ...mehr, [(w) => w[0] === w[1], "Es gibt zwei verschiedene Lösungen."], [(w) => l.includes(w[0]) !== l.includes(w[1]), "Eine Lösung stimmt. Prüfe die andere durch Einsetzen."]].map(([f, h]) => [(w) => !beliebig(l)(w) && f(w), h]);
const zweiAufgabe = (l, zeile, rest) => ({ auftrag: "Löse die Gleichung (G = ℝ). Die Reihenfolge ist egal.", zeilen: [zeile, "x = {0} oder x = {1}"], loesung: l, richtig: beliebig(l), ...rest });
const loesen = {
  1() {
    const art = ganz(0, 2), p = nichtNull(-9, 9), q = nichtNull(-9, 9), k = aus([1, 2, 3, -1]);
    if (art === 0) {
      const n = ganz(2, 12);
      return zweiAufgabe([-n, n], `${faktor(k)}x²${pm(-k * n * n)} = 0`, {
        variante: "rein", fehler: [[(w) => w[0] === w[1] && Math.abs(w[0]) === n, "Es gibt zwei Lösungen: Auch das Quadrat der Gegenzahl passt."], [(w) => w.some((v) => Math.abs(v) === n * n), "Ziehe noch die Wurzel."]],
        tipps: ["Bringe die Zahl auf die andere Seite.", "x² = a hat für a > 0 die Lösungen √a und −√a.", "7x² − 2800 = 0: x² = 400; x = 20 oder x = −20"],
      });
    }
    if (Math.abs(p) === Math.abs(q)) return null;
    const produkt = art === 1, l = produkt ? [p, q] : [0, p];
    return zweiAufgabe(l, produkt ? `${verschoben(p)}${verschoben(q)} = 0` : `${allg(k, -k * p, 0)} = 0`, {
      variante: produkt ? "produkt" : "ausklammern", fehler: zweiFehler(l),
      tipps: [produkt ? "Wann ist ein Produkt null?" : "Welcher Faktor steckt in beiden Gliedern?", "Ein Produkt ist null, wenn mindestens ein Faktor null ist.", "x² − 20x = 0: x(x − 20) = 0; x = 0 oder x = 20"],
    });
  },
  2() {
    const p = nichtNull(-9, 9), q = nichtNull(-9, 9);
    if (Math.abs(p) === Math.abs(q)) return null;
    return zweiAufgabe([p, q], `${allg(1, -(p + q), p * q)} = 0`, { fehler: zweiFehler([p, q], [[beliebig([2 * p, 2 * q]), "Teile noch durch 2a."]]), tipps: ["Welche Werte haben a, b und c?", REGEL_LF, "x² − 30x + 200 = 0: D = 900 − 800 = 100; x = (30 ± 10) : 2; x = 20 oder x = 10"] });
  },
  3() {
    const a = aus([2, 3, 4, -1, -2, 0.5, 5]), p = nichtNull(-16, 16) / 2, q = nichtNull(-16, 16) / 2, b = rund(-a * (p + q)), c = rund(a * p * q);
    if (Math.abs(p) === Math.abs(q) || !Number.isInteger(b) || !Number.isInteger(c) || Math.abs(c) > 99) return null;
    const m = nichtNull(-9, 9), n = nichtNull(-9, 9), um = Math.random() < 0.6 && b !== -m && c !== -n;
    return zweiAufgabe([p, q], um ? `${allg(a, b + m, c + n)} = ${linear(m, n)}` : `${allg(a, b, c)} = 0`, {
      variante: um ? "umformen" : "formel", fehler: zweiFehler([p, q], [[beliebig([rund(p * a), rund(q * a)]), "Teile durch 2a, nicht nur durch 2."]]),
      tipps: [um ? "Bringe zuerst alles auf eine Seite." : "Welche Werte haben a, b und c?", REGEL_LF, "2x² − 60x + 410 = 10: 2x² − 60x + 400 = 0; D = 3600 − 3200 = 400; x = (60 ± 20) : 4; x = 20 oder x = 10"],
    });
  },
};

// ---------- Nahkampf: Diskriminante ----------
const REGEL_D = "D = b² − 4ac. D > 0: zwei Lösungen, D = 0: eine Lösung, D < 0: keine Lösung.";
const diskriminante = {
  1() {
    const a = aus([1, 1, 2, 3, -1, -2, 0.5]), b = nichtNull(-9, 9), c = nichtNull(-9, 9), D = rund(b * b - 4 * a * c);
    return {
      auftrag: "Berechne die Diskriminante D.", zeilen: [`${allg(a, b, c)} = 0`, "D = {0}"], loesung: [D],
      fehler: nur([D], [bei([rund(b * b + 4 * a * c)], "Prüfe das Vorzeichen von 4ac."), bei([rund(-b * b - 4 * a * c)], "Das Quadrat von b ist immer positiv."), bei([rund(2 * b - 4 * a * c)], "b² bedeutet b · b, nicht 2 · b."), a !== 1 && bei([b * b - 4 * c], "Der Faktor a fehlt.")]),
      tipps: ["Lies a, b und c mit ihren Vorzeichen ab.", REGEL_D, "2x² − 10x + 3 = 0: D = (−10)² − 4 · 2 · 3 = 76"],
    };
  },
  2() {
    const i = ganz(0, 2), a = aus([1, 1, 2, -1, 3, 0.5]), b = nichtNull(-8, 8), c = i === 1 ? (b * b) / (4 * a) : nichtNull(-9, 9), D = rund(b * b - 4 * a * c);
    if ([D < 0, D === 0, D > 0].indexOf(true) !== i || !Number.isInteger(c * 100)) return null;
    const grund = `D = ${b * b} − 4 · ${klammer(a)} · ${klammer(c)} = ${zahl(D)}`;
    return einordnen({ variante: String(i), auftrag: "Wie viele Lösungen hat die Gleichung (G = ℝ)?", zeilen: [`${allg(a, b, c)} = 0`], antworten: ["keine", "genau eine", "zwei"].map((t) => [t, grund]), richtig: i, tipps: ["Welcher Term entscheidet über die Anzahl der Lösungen?", REGEL_D, "x² − 20x + 100 = 0: D = 400 − 400 = 0, also genau eine Lösung"] });
  },
  3() {
    const a = aus([1, 2, 3, -1, -2, 0.5, 4]), b = nichtNull(-12, 12), p = (b * b) / (4 * a);
    if (!Number.isInteger(p * 100) || Math.abs(p) > 99) return null;
    return {
      auftrag: "Für welche Belegung von p hat die Gleichung genau eine Lösung?", zeilen: [`${summe([a, X2], [b, "x"])} + p = 0`, "p = {0}"], loesung: [p],
      fehler: nur([p], [bei([-p], VORZ), bei([b * b], "Setze D = 0 und löse nach p auf: b² = 4 · a · p"), a !== 1 && bei([rund((b * b) / 4)], "Der Faktor a fehlt: b² = 4 · a · p"), bei([rund(b / (4 * a))], "b wird quadriert.")]),
      tipps: ["Welchen Wert muss die Diskriminante haben?", `${REGEL_D} Setze D = 0 und löse nach p auf.`, "x² + 20x + p = 0: 400 − 4p = 0; p = 100"],
    };
  },
};

// ---------- Fernkampf: Nullstellen, Schnittpunkte, Anwendungen ----------
const anwenden = {
  1() {
    const a = aus([1, -1, 0.5, -0.5]), p = ganz(-4, 3), q = ganz(p + 1, 4), t = -a * ((q - p) / 2) ** 2;
    if (Math.abs(t) > 4.6 || Math.abs(t) < 0.4 || (p === -q && Math.random() < 0.6)) return null;
    return {
      auftrag: "Lies die Nullstellen der Funktion ab. Die Reihenfolge ist egal.", daten: [a, p, q].join(), bild: gitter({ linien: parabel(a, (p + q) / 2, t) }), zeilen: ["x = {0} und x = {1}"], loesung: [p, q], richtig: beliebig([p, q]),
      fehler: [[(w) => w[0] === w[1], "Die Parabel schneidet die x-Achse zweimal."], [beliebig([-p, -q]), "Prüfe die Vorzeichen auf der x-Achse."], [(w) => w.includes(p) || w.includes(q), "Eine Nullstelle stimmt schon."]].map(([f, h]) => [(w) => !beliebig([p, q])(w) && f(w), h]),
      tipps: ["Wo hat der Graph die y-Koordinate 0?", "Nullstellen sind die x-Koordinaten der Schnittpunkte mit der x-Achse.", "Schnittpunkte (−7|0) und (6|0): Nullstellen −7 und 6"],
    };
  },
  2() {
    const a = aus([1, 1, -1, 2, 0.5]), p = nichtNull(-6, 6), q = nichtNull(-6, 6), m = nichtNull(-4, 4), t = nichtNull(-9, 9), b = rund(-a * (p + q) + m), c = rund(a * p * q + t), par = Math.random() < 0.35, a2 = par ? aus([1, -1, 2]) : 0;
    if (Math.abs(p) === Math.abs(q) || !Number.isInteger(b) || !Number.isInteger(c) || !b || !c || a + a2 === 0) return null;
    return {
      variante: par ? "parabel" : "gerade", auftrag: `Berechne die x-Koordinaten der Schnittpunkte von p und ${par ? "q" : "g"}. Die Reihenfolge ist egal.`, zeilen: [`p: y = ${allg(rund(a + a2), b, c)}`, par ? `q: y = ${allg(a2, m, t)}` : `g: y = ${linear(m, t)}`, "x = {0} und x = {1}"], loesung: [p, q], richtig: beliebig([p, q]), fehler: zweiFehler([p, q]),
      tipps: ["Was gilt für die y-Werte in einem Schnittpunkt?", `Setze die Funktionsterme gleich, bringe alles auf eine Seite und löse mit der Lösungsformel. ${REGEL_LF}`, "x² − 29x + 205 = x + 5: x² − 30x + 200 = 0; x = 10 oder x = 20"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const l = ganz(1, 5), A = ganz(4, 12), B = A + 2 * l, F = (A + l) ** 2;
      return {
        variante: "flaeche", auftrag: "Für welchen Wert von x ist der Flächeninhalt am größten? Gib auch den größten Flächeninhalt an.", frage: `Ein Rechteck ist ${B} cm lang und ${A} cm breit. Die lange Seite wird um x cm verkürzt, die kurze um x cm verlängert.`, zeilen: ["x = {0}", "A<sub>max</sub> = {1} cm²"], loesung: [l, F],
        fehler: nur([l, F], [bei([2 * l, null], "Das ist der ganze Unterschied der Seiten. Beide Seiten ändern sich um x."), bei([l, null], `x stimmt. Setze ein: A(x) = (${B} − x)(${A} + x)`), bei([0, A * B], "Das ist das ursprüngliche Rechteck. Es geht noch größer."), bei([-l, null], "Prüfe, welche Seite länger wird.")]),
        tipps: ["Stelle den Flächeninhalt als Term mit x auf.", `A(x) = (${B} − x)(${A} + x). ${REGEL_SF}`, "40 cm und 20 cm: A(x) = −x² + 20x + 800; x = 10, A<sub>max</sub> = 900 cm²"],
      };
    }
    const w = ganz(2, 9) * 2, h = ganz(2, 12), a = rund((-4 * h) / (w * w));
    if (Math.abs(a * 1000 - Math.round(a * 1000)) > 1e-9 || Math.abs((4 * h) / (w * w) + a) > 1e-9 || h === w) return null;
    return {
      variante: "bogen", auftrag: "Bestimme den Öffnungsfaktor a der Parabel.", frage: `Ein parabelförmiger Torbogen ist am Boden ${w} m breit und in der Mitte ${h} m hoch. Der Ursprung liegt am Boden in der Mitte unter dem höchsten Punkt.`, zeilen: [`y = ax² + ${h}`, "a = {0}"], loesung: [a],
      fehler: nur([a], [bei([-a], "Der Bogen ist nach unten geöffnet."), bei([rund(-h / (w * w))], "Der Fußpunkt liegt nur die halbe Breite von der Mitte entfernt."), bei([rund((-2 * h) / w)], "Die x-Koordinate des Fußpunkts wird quadriert.")]),
      tipps: ["Welche Koordinaten hat ein Fußpunkt des Bogens?", "Der Fußpunkt (halbe Breite|0) liegt auf der Parabel. Setze ihn ein und löse nach a auf.", "20 m breit, 30 m hoch: 0 = a · 10² + 30; a = −0,3"],
    };
  },
};

const TYPEN = themaTypen({ holzfaeller: ["Parabeln mit y = ax²", oeffnung], steinbruch: ["Scheitelpunktsform", scheitelform], feld: ["Scheitel und Extremwert berechnen", scheitel], muehle: ["Parabelgleichungen umformen", umwandeln], baeckerei: ["Parabelgleichungen bestimmen", bestimmen], turm: ["Quadratische Gleichungen", loesen], wache: ["Diskriminante", diskriminante], werfer: ["Nullstellen, Schnittpunkte, Anwendungen", anwenden] });
export const typenFuer = () => TYPEN;
