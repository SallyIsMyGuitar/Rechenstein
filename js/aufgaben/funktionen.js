// Aufgabenvorlagen zum Lernbereich „Funktionen“ (Klasse 8). WPFG I: Geraden y = mx + t, Parallelenscharen, Flächeninhalte.
// Die Geraden y = mx + t nutzt in Klasse 9 auch WPFG II/III (lineare9.js).
// WPFG II/III: Ursprungsgeraden y = mx. Funktionsbegriff, Funktionswerte, Nullstellen und Steigung sind gemeinsam.
import { ganz, aus, mischen, zahl, klammer, bruch, punkt, vek, pfeil, determinante, tief } from "./satz.js";
import { auswahl, bei, einordnen, halb, mit, nichtNull, rund, tabelle, themaTypen } from "./vorlagen.js";
import { linear } from "./terme.js";
import { gitter } from "./zeichnung.js";
import { geradeIm } from "./skizze.js";

const FELD = [-5, 5, -5, 5], drin = (n) => Math.abs(n) <= 5;
// Steigung als gekürzter Bruch [Zähler, Nenner]
export const steigung = (liste = [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [3, 4], [2, 5], [4, 5]]) => { const [z, n] = aus(liste); return [Math.random() < 0.5 ? -z : z, n]; };
export const wert = ([z, n]) => rund(z / n);
export const zeige = ([z, n]) => (n === 1 ? zahl(z) : `${z < 0 ? "−" : ""}${bruch(Math.abs(z), n)}`);
export const mx = ([z, n]) => (n === 1 && Math.abs(z) === 1 ? `${z < 0 ? "−" : ""}x` : `${zeige([z, n])}x`);
export const gl = (m, t = 0) => `y = ${mx(m)}${t ? ` ${t < 0 ? "−" : "+"} ${zahl(Math.abs(t))}` : ""}`;
export const gerade = (m, t = 0, klasse = "") => ({ zug: geradeIm(FELD, [0, t], [1, wert(m)]), klasse });
export const kurve = (f, von = -5, bis = 5) => { const z = []; for (let i = 0; i <= 200; i += 1) { const x = von + ((bis - von) * i) / 200, y = f(x); if (drin(y)) z.push([x, y]); } return z; };
const REGEL_M = `Steigung m = ${bruch("Unterschied in y", "Unterschied in x")} = ${bruch("y<sub>B</sub> − y<sub>A</sub>", "x<sub>B</sub> − x<sub>A</sub>")}. Fällt die Gerade, ist m negativ.`;
const REGEL_ORTHO = "Zwei Geraden sind orthogonal, wenn das Produkt ihrer Steigungen −1 ist: m₁ · m₂ = −1. Kehre den Bruch um und wechsle das Vorzeichen.";
const VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";

// ---------- Holzfäller: Funktion oder nicht ----------
const REGEL_F = "Eine Funktion ordnet jedem x-Wert genau einen y-Wert zu. Verschiedene x-Werte dürfen denselben y-Wert haben.";
const jaNein = (ja, grund, rest) => einordnen({ antworten: [["Funktion", grund], ["keine Funktion", grund]], richtig: ja ? 0 : 1, ...rest });
const ZUORDNUNG = [
  [1, "Jedem Kind der Klasse wird seine Schuhgröße zugeordnet.", "Jedes Kind hat genau eine Schuhgröße."], [0, "Jeder Schuhgröße werden die Kinder zugeordnet, die sie haben.", "Mehrere Kinder können dieselbe Schuhgröße haben."],
  [1, "Jeder Zahl wird ihr Quadrat zugeordnet.", "Jede Zahl hat genau ein Quadrat."], [0, "Jeder positiven Zahl werden alle Zahlen zugeordnet, deren Quadrat sie ist.", "Zu 9 gehören zum Beispiel 3 und −3."],
  [1, "Jedem Buch der Bücherei wird seine Seitenzahl zugeordnet.", "Jedes Buch hat genau eine Seitenzahl."], [0, "Jeder Seitenzahl werden die Bücher mit so vielen Seiten zugeordnet.", "Mehrere Bücher können gleich viele Seiten haben."],
  [1, "Jeder Uhrzeit eines Tages wird die Temperatur am Rathaus zugeordnet.", "Zu jeder Uhrzeit gibt es genau eine Temperatur."], [0, "Jeder Temperatur werden die Uhrzeiten zugeordnet, zu denen sie gemessen wurde.", "Dieselbe Temperatur kann morgens und abends auftreten."],
  [1, "Jedem Quadrat mit der Seitenlänge x wird sein Umfang zugeordnet.", "Zu jeder Seitenlänge gehört genau ein Umfang."], [0, "Jedem Flächeninhalt werden die Umfänge der Rechtecke mit diesem Flächeninhalt zugeordnet.", "Rechtecke mit gleichem Flächeninhalt können verschiedene Umfänge haben."],
  [1, "Jedem Auto wird sein Kennzeichen zugeordnet.", "Jedes Auto hat genau ein Kennzeichen."], [0, "Jeder natürlichen Zahl werden ihre Teiler zugeordnet.", "Fast jede Zahl hat mehrere Teiler."],
  [1, "Jedem Paket wird sein Porto zugeordnet.", "Jedes Paket hat genau ein Porto."], [0, "Jedem Porto werden die Pakete zugeordnet, für die es gilt.", "Viele Pakete kosten gleich viel Porto."],
];
const TIPP_F = ["Gibt es einen x-Wert, zu dem mehrere y-Werte gehören?", REGEL_F];
const funktion = {
  1() {
    const ja = Math.random() < 0.5, x = mischen([-3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 4).sort((a, b) => a - b), y = x.map(() => ganz(-4, 9)), i = ganz(0, 2);
    if (ja) y[i + 1] = y[i]; else { x[i + 1] = x[i]; if (y[i] === y[i + 1]) return null; }
    return jaNein(ja, ja ? `Jeder x-Wert kommt nur einmal vor. Dass ${zahl(y[i])} bei zwei y-Werten steht, ist erlaubt.` : `Zu x = ${zahl(x[i])} gehören zwei verschiedene y-Werte.`, {
      variante: ja ? "ja" : "nein", auftrag: "Gehört die Wertetabelle zu einer Funktion?", zeilen: [tabelle(["x", ...x], ["y", ...y])],
      tipps: [...TIPP_F, "(20|7), (21|7), (22|9): Funktion. (20|7), (20|8): keine Funktion, denn zu 20 gehören zwei Werte"],
    });
  },
  2() {
    const a = ganz(-2, 2), b = ganz(-3, 1), art = aus(["gerade", "parabel", "senkrecht", "kreis", "liegend", "waagrecht"]), r = ganz(2, 3);
    const m = steigung(), bild = { gerade: () => gerade(m, b), parabel: () => ({ zug: kurve((x) => 0.5 * (x - a) ** 2 + b) }), senkrecht: () => ({ zug: [[a, -5], [a, 5]] }), waagrecht: () => ({ zug: [[-5, b], [5, b]] }), liegend: () => ({ zug: kurve((y) => 0.5 * (y - a) ** 2 + b).map(([y, x]) => [x, y]) }) }[art];
    const ja = ["gerade", "parabel", "waagrecht"].includes(art);
    return jaNein(ja, ja ? "Jede Parallele zur y-Achse trifft den Graphen höchstens einmal." : "Es gibt Parallelen zur y-Achse, die den Graphen mehrmals treffen. Zu diesem x-Wert gehören mehrere y-Werte.", {
      variante: art, auftrag: "Ist das der Graph einer Funktion?", daten: [art, a, b, r, m].join(), bild: gitter(bild ? { linien: [bild()] } : { kreise: [{ m: [a, b], r: Math.min(r, 5 - Math.abs(a), 5 - Math.abs(b)) }] }),
      tipps: ["Denk dir eine Parallele zur y-Achse und verschiebe sie über den Graphen.", `${REGEL_F} Am Graphen heißt das: Jede Parallele zur y-Achse trifft ihn höchstens einmal.`, "Ein Dreieck als Linie: Eine Senkrechte durch das Innere trifft es zweimal, also keine Funktion"],
    });
  },
  3() {
    const ja = Math.random() < 0.5, [a, b] = [ZUORDNUNG.filter((z) => z[0]), ZUORDNUNG.filter((z) => !z[0])], [wahr, falsch] = ja ? [a, b] : [b, a];
    return auswahl({
      variante: ja ? "ja" : "nein", auftrag: ja ? "Welche Zuordnung ist eine Funktion?" : "Welche Zuordnung ist keine Funktion?", richtig: aus(wahr)[1], falsch: falsch.map((z) => [z[1], z[2]]), hoechstens: 2,
      tipps: ["Was wird wem zugeordnet? Kann es dabei mehrere Ergebnisse geben?", REGEL_F, "Jedem Land seine Hauptstadt: Funktion. Jedem Land seine Flüsse: keine Funktion"],
    });
  },
};

// ---------- Steinbruch: Funktionswerte ----------
const funktionswerte = {
  1() {
    const m = nichtNull(-6, 6), t = nichtNull(-9, 9), x = nichtNull(-6, 8), y = m * x + t;
    if (Math.abs(m) < 2 || !y) return null;
    return {
      auftrag: "Berechne den Funktionswert.", zeilen: [`f(x) = ${linear(m, t)}`, `f(${zahl(x)}) = {0}`], loesung: [y],
      fehler: [bei([m * x - t], `Prüfe das Rechenzeichen vor der ${Math.abs(t)}.`), bei([-m * x + t], "Achte beim Multiplizieren auf das Vorzeichen."), bei([m + x + t], `${zahl(m)}x bedeutet ${zahl(m)} · x.`), bei([m * (x + t)], "Punkt vor Strich: Erst multiplizieren, dann addieren."), bei([-y], VORZ)],
      tipps: ["Welche Zahl setzt du für x ein?", "f(2) ist der Funktionswert an der Stelle x = 2. Setze die Zahl in den Funktionsterm ein.", "f(x) = 7x − 10: f(20) = 7 · 20 − 10 = 130"],
    };
  },
  2() {
    const art = ganz(0, 2), a = nichtNull(-5, 5), xs = mischen([-4, -3, -2, -1, 1, 2, 3, 4]).slice(0, 3).sort((p, q) => p - q);
    const [f, term] = [[(x) => x * x + a, `x<sup>2</sup> ${a < 0 ? "−" : "+"} ${Math.abs(a)}`], [(x) => x * (x - a), `x(${linear(1, -a)})`], [(x) => rund(x / 2 + a), `0,5x ${a < 0 ? "−" : "+"} ${Math.abs(a)}`]][art], y = xs.map((x) => f(x) || 0);
    return {
      variante: ["quadrat", "produkt", "linear"][art], auftrag: "Ergänze die Wertetabelle.", zeilen: [`f(x) = ${term}`, tabelle(["x", ...xs], ["f(x)", "{0}", "{1}", "{2}"])], loesung: y,
      fehler: [art === 0 && bei(xs.map((x) => -x * x * (x < 0 ? 1 : -1) + a), "Das Quadrat einer negativen Zahl ist positiv."), art === 0 && bei(xs.map((x) => 2 * x + a), "x² bedeutet x · x, nicht 2 · x."), art === 1 && bei(xs.map((x) => x + x - a), "Vor der Klammer wird multipliziert."), art === 1 && bei(xs.map((x) => x * x - a), "Jeder Teil der Klammer wird mit x multipliziert."), art === 2 && bei(xs.map((x) => 5 * x + a), "0,5x ist die Hälfte von x.")].filter(Boolean),
      tipps: ["Setze die Zahlen der ersten Zeile nacheinander für x ein.", "Setze negative Zahlen in Klammern ein. (−3)² = (−3) · (−3) = 9", "f(x) = x² − 10: f(−9) = (−9)² − 10 = 81 − 10 = 71"],
    };
  },
  3() {
    const m = nichtNull(-6, 6), t = nichtNull(-9, 9), x = nichtNull(-7, 9), y = m * x + t;
    if (Math.abs(m) < 2 || !y || x === y) return null;
    return {
      auftrag: "Für welche Belegung von x ergibt sich dieser Funktionswert?", zeilen: [`f(x) = ${linear(m, t)}`, `f(x) = ${zahl(y)} für x = {0}`], loesung: [x],
      fehler: [bei([m * y + t], "Du hast den Funktionswert für x eingesetzt. Gesucht ist hier x."), bei([rund((y + t) / m)], "Beim Umformen stimmt ein Rechenzeichen nicht."), bei([m * x], "So groß ist der Teil mit x. Teile noch durch den Koeffizienten."), bei([-x], VORZ)],
      tipps: ["Ist x gegeben oder der Funktionswert?", "Setze den Funktionsterm gleich dem gegebenen Wert und löse die Gleichung nach x auf.", "f(x) = 7x − 10, f(x) = 130: 7x − 10 = 130; 7x = 140; x = 20"],
    };
  },
};

// ---------- Feld: Nullstellen ----------
const REGEL_N = "Eine Nullstelle ist ein x-Wert mit dem Funktionswert 0. Dort trifft der Graph die x-Achse. Setze den Funktionsterm gleich null.";
export const nullstellen = {
  1() {
    const m = steigung([[1, 1], [2, 1], [1, 2], [3, 2]]), x0 = nichtNull(-4, 4), t = rund(-wert(m) * x0);
    if (!Number.isInteger(t) || !drin(t) || t === x0) return null;
    return {
      auftrag: "Lies die Nullstelle der Funktion ab.", daten: [m, t].join(), bild: gitter({ linien: [gerade(m, t)] }), zeilen: ["x = {0}"], loesung: [x0],
      fehler: [bei([t], "Hier schneidet der Graph die y-Achse. Die Nullstelle liegt auf der x-Achse."), bei([-x0], VORZ), bei([0], "Der Funktionswert ist 0. Gefragt ist der x-Wert dazu.")],
      tipps: ["Wo hat der Graph die y-Koordinate 0?", REGEL_N, "Schneidet der Graph die x-Achse im Punkt (7|0), ist 7 die Nullstelle"],
    };
  },
  2() {
    const m = nichtNull(-6, 8), x0 = nichtNull(-12, 12) / aus([1, 1, 2]), t = -m * x0;
    if (Math.abs(m) < 2 || !Number.isInteger(t)) return null;
    return {
      auftrag: "Berechne die Nullstelle der Funktion.", zeilen: [`f(x) = ${linear(m, t)}`, "x = {0}"], loesung: [x0],
      fehler: [bei([-x0], VORZ), bei([t], "Das ist der Funktionswert für x = 0. Gesucht ist x mit f(x) = 0."), bei([-t], "Teile noch durch den Koeffizienten von x."), bei([-t - m], "Teile durch den Koeffizienten von x, statt zu subtrahieren.")],
      tipps: ["Welchen Funktionswert hat die Nullstelle?", REGEL_N, "f(x) = 3x − 60: 3x − 60 = 0; 3x = 60; x = 20"],
    };
  },
  3() {
    const a = nichtNull(-9, 9), art = ganz(0, 1), b = art ? 0 : nichtNull(-9, 9), k = ganz(2, 4);
    if (a === b || a === -b) return null;
    return {
      variante: art ? "x" : "klammern", auftrag: "Bestimme beide Nullstellen. Die Reihenfolge ist egal.", zeilen: [`f(x) = ${art ? aus([`x(${linear(1, -a)})`, `${k}x(${linear(1, -a)})`, `x<sup>2</sup> ${a < 0 ? "+" : "−"} ${Math.abs(a) === 1 ? "" : Math.abs(a)}x`]) : `(${linear(1, -a)})(${linear(1, -b)})`}`, "x = {0} oder x = {1}"], loesung: [a, b],
      richtig: (w) => (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a),
      fehler: [[(w) => b !== 0 && [w[0], w[1]].sort().join() === [-a, -b].sort().join(), "Setze deine Zahlen ein: Die Klammern werden nicht null. Prüfe die Vorzeichen."], [(w) => w[0] === w[1], "Es gibt zwei verschiedene Nullstellen."], [(w) => [a, b].includes(w[0]) !== [a, b].includes(w[1]), art ? "Eine Nullstelle stimmt. Prüfe auch den Faktor x allein." : "Eine Nullstelle stimmt. Setze beide Klammern einzeln gleich null."]],
      tipps: [art ? "Welche Faktoren hat das Produkt?" : "Wann ist ein Produkt null?", "Ein Produkt ist null, wenn mindestens ein Faktor null ist. Setze jeden Faktor einzeln gleich null.", "f(x) = (x − 20)(x + 11): x = 20 oder x = −11"],
    };
  },
};

// ---------- Mühle: Steigung ----------
export const steigungen = {
  1() {
    const m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [3, 4], [4, 5], [5, 2]]), [z, n] = m, x = ganz(-5, 5 - n), y = ganz(-5, 5);
    if (!drin(y + z)) return null;
    const A = [x, y], C = [x + n, y + z], t = y - (z / n) * x;
    return {
      auftrag: "Bestimme die Steigung m der Geraden.", daten: [m, A].join(), bild: gitter({ linien: [gerade(m, t)], strecken: [[A, [x + n, y]], [[x + n, y], C]], punkte: [{ name: "A", ort: A, weg: [-0.7, z > 0 ? 0.7 : -0.7] }, { name: "B", ort: C, weg: [0.7, z > 0 ? -0.7 : 0.7] }] }), zeilen: ["m = {0}"], loesung: [wert(m)],
      fehler: [bei([-wert(m)], z < 0 ? "Die Gerade fällt von links nach rechts. Das Vorzeichen stimmt nicht." : "Die Gerade steigt von links nach rechts. Das Vorzeichen stimmt nicht."), bei([rund(n / z)], "Du hast vertauscht: Der Unterschied in y steht im Zähler."), bei([Math.abs(rund(n / z))], "Du hast vertauscht: Der Unterschied in y steht im Zähler."), bei([z], "Teile noch durch den Unterschied in x.")],
      tipps: ["Gehe von A nach B: Wie weit nach rechts, wie weit nach oben oder unten?", REGEL_M, "5 nach rechts und 7 nach unten: m = −7 : 5 = −1,4"],
    };
  },
  2() {
    const [z, n] = steigung([[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [5, 2], [1, 4], [3, 4], [2, 5], [3, 5]]), k = ganz(1, 3), dx = n * k, dy = z * k, xa = ganz(-7, 6), ya = ganz(-7, 6), xb = xa + dx, yb = ya + dy, m = rund(z / n);
    if (dx < 2 && k === 1 && n === 1 || Math.abs(yb) > 12 || xb > 12) return null;
    return {
      auftrag: "Berechne die Steigung m der Geraden AB.", zeilen: [`${punkt("A", xa, ya)}, ${punkt("B", xb, yb)}`, "m = {0}"], loesung: [m],
      fehler: [bei([-m], VORZ), bei([rund(dx / dy)], "Du hast vertauscht: Der Unterschied in y steht im Zähler."), bei([dy], "Teile noch durch den Unterschied in x."), xa !== -xb && bei([rund((yb + ya) / (xb + xa))], "Es werden Unterschiede gebildet: Subtrahiere die Koordinaten.")].filter(Boolean),
      tipps: ["Wie ändert sich x von A nach B, wie ändert sich y?", REGEL_M, "A(10|20), B(15|48): m = (48 − 20) : (15 − 10) = 28 : 5 = 5,6"],
    };
  },
  3() {
    const p = aus([2, 4, 5, 6, 8, 10, 12, 15, 18, 20, 25]), l = aus([50, 100, 150, 200, 250, 300, 400, 500]), h = rund((p * l) / 100), art = ganz(0, 2), [was, wort] = aus([["Eine Straße", "steigt"], ["Ein Radweg", "steigt"], ["Eine Skipiste", "fällt"], ["Ein Wanderweg", "steigt"]]);
    if (h === p || h === l) return null;
    return [{
      frage: `${was} hat ${wort === "steigt" ? "eine Steigung" : "ein Gefälle"} von ${p} %. Welcher Höhenunterschied entsteht auf ${l} m waagrechter Strecke?`, zeilen: ["{0} m"], loesung: [h], auftrag: "Berechne den Höhenunterschied (in m).",
      fehler: [bei([rund(l / p)], "Berechne den Prozentwert: waagrechte Strecke mal Steigung."), bei([p * l], "Prozent heißt Hundertstel. Teile noch durch 100."), bei([rund(h * 10)], "Prüfe das Komma. Prozent heißt Hundertstel."), bei([rund(h / 10)], "Prüfe das Komma. Prozent heißt Hundertstel.")],
    }, {
      frage: `${was} ${wort} auf ${l} m waagrechter Strecke um ${zahl(h)} m.`, zeilen: ["{0} %"], loesung: [p], auftrag: `Berechne ${wort === "steigt" ? "die Steigung" : "das Gefälle"} in Prozent.`,
      fehler: [bei([rund(p / 100)], "Das ist die Steigung m. Schreibe sie noch in Prozent."), bei([rund((l / h))], "Du hast vertauscht: Der Höhenunterschied steht im Zähler."), bei([rund((l / h) * 100)], "Du hast vertauscht: Der Höhenunterschied steht im Zähler.")],
    }, {
      frage: `${was} hat ${wort === "steigt" ? "eine Steigung" : "ein Gefälle"} von ${p} %. Der Höhenunterschied beträgt ${zahl(h)} m.`, zeilen: ["{0} m"], loesung: [l], auftrag: "Berechne die waagrechte Strecke (in m).",
      fehler: [bei([rund((h * p) / 100)], "Der Höhenunterschied ist schon der Prozentwert. Gesucht ist der Grundwert."), bei([rund(h / p)], "Das entspricht 1 %. Rechne auf 100 % hoch."), bei([h * p], "Teile durch die Steigung, statt zu multiplizieren.")],
    }].map((a, i) => ({ variante: ["hoehe", "prozent", "strecke"][i], ...a, tipps: ["Was bedeuten 7 % auf 100 m waagrechter Strecke?", `Steigung = ${bruch("Höhenunterschied", "waagrechte Strecke")}. 7 % bedeutet 7 m Höhenunterschied auf 100 m.`, ["7 % auf 600 m: 600 · 0,07 = 42 m", "42 m auf 600 m: 42 : 600 = 0,07 = 7 %", "42 m bei 7 %: 42 : 0,07 = 600 m"][i]] }))[art];
  },
};

// ---------- WPFG I, Bäckerei: Geraden y = mx + t ----------
const REGEL_MT = "In y = mx + t ist m die Steigung und t der y-Achsenabschnitt: Die Gerade schneidet die y-Achse in (0|t).";
export const geradenI = {
  1() {
    const m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4]]), t = nichtNull(-4, 4), v = wert(m);
    if (v === t || !drin(t + m[0])) return null;
    return {
      auftrag: "Lies m und t der Geraden mit y = mx + t ab.", daten: [m, t].join(), bild: gitter({ linien: [gerade(m, t)] }), zeilen: ["m = {0}", "t = {1}"], loesung: [v, t],
      fehler: [bei([t, v], "Du hast m und t vertauscht."), bei([-v, t], "t stimmt. Steigt oder fällt die Gerade?"), bei([rund(m[1] / m[0]), t], "t stimmt. Bei der Steigung steht der Unterschied in y im Zähler."), halb(1, [v, t], "t stimmt. Zeichne für m ein Steigungsdreieck von (0|t) aus."), halb(0, [v, t], "m stimmt. t liest du dort ab, wo die Gerade die y-Achse schneidet.")],
      tipps: ["Wo schneidet die Gerade die y-Achse?", `${REGEL_MT} m bestimmst du mit einem Steigungsdreieck.`, "Schnittpunkt (0|6), dann 1 nach rechts und 5 nach unten: m = −5, t = 6"],
    };
  },
  2() {
    if (Math.random() < 0.3) {
      const a = nichtNull(-4, 4), quer = Math.random() < 0.5;
      return auswahl({
        variante: "parallel", auftrag: "Welche Gleichung gehört zur Geraden?", daten: [quer, a].join(), bild: gitter({ linien: [{ zug: quer ? [[-5, a], [5, a]] : [[a, -5], [a, 5]] }] }), richtig: `${quer ? "y" : "x"} = ${zahl(a)}`,
        falsch: [[`${quer ? "x" : "y"} = ${zahl(a)}`, quer ? "Alle Punkte haben dieselbe y-Koordinate, nicht dieselbe x-Koordinate." : "Alle Punkte haben dieselbe x-Koordinate, nicht dieselbe y-Koordinate."], [`${quer ? "y" : "x"} = ${zahl(-a)}`, VORZ], [`y = ${linear(a, 0)}`, "Diese Gerade verläuft schräg durch den Ursprung."]],
        tipps: ["Welche Koordinate ist bei allen Punkten der Geraden gleich?", "Parallele zur x-Achse: y = t. Parallele zur y-Achse: x = a. Sie ist kein Graph einer Funktion.", "Gerade durch (7|1) und (7|2): x = 7"],
      });
    }
    const m = steigung([[2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [3, 4]]), t = nichtNull(-4, 4), [z, n] = m;
    return auswahl({
      variante: "schraeg", auftrag: "Welche Gleichung gehört zur Geraden?", daten: [m, t].join(), bild: gitter({ linien: [gerade(m, t)] }), richtig: gl(m, t),
      falsch: [[gl([-z, n], t), "Steigt oder fällt die Gerade? Prüfe das Vorzeichen von m."], [gl(m, -t), "Prüfe, wo die Gerade die y-Achse schneidet."], [gl(z < 0 ? [-n, -z] : [n, z], t), "Bei der Steigung steht der Unterschied in y im Zähler."]],
      tipps: ["Lies zuerst den Schnittpunkt mit der y-Achse ab.", REGEL_MT, `Schnittpunkt (0|6), 5 nach rechts und 7 nach unten: y = −${bruch(7, 5)}x + 6`],
    });
  },
  3() {
    const m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [3, 4]]), t = ganz(-4, 4), x = nichtNull(-1, 1) * m[1] * ganz(1, 3), y = rund(wert(m) * x + t);
    if (!drin(x) || !drin(y) || !t || y === t) return null;
    return {
      auftrag: `Tippe den Punkt P der Geraden an, der die x-Koordinate ${zahl(x)} hat.`, daten: [m, t, x].join(), tippen: true, bild: gitter({ tippen: "P" }), zeilen: [`g mit ${gl(m, t)}`, punkt("P", "{0}", "{1}")], loesung: [x, y],
      fehler: [bei([y, x], "Du hast die Koordinaten vertauscht."), bei([x, rund(-wert(m) * x + t)], "Prüfe das Vorzeichen der Steigung."), bei([x, rund(wert(m) * x - t)], "Prüfe den y-Achsenabschnitt."), bei([x, rund(wert(m) * x)], "Der y-Achsenabschnitt fehlt noch."), halb(0, [x, y], "Die x-Koordinate stimmt. Setze sie in die Gleichung ein.")],
      tipps: ["Setze die x-Koordinate in die Gleichung ein.", `${REGEL_MT} Von dort gehst du mit dem Steigungsdreieck weiter.`, "y = 2x − 7, x = 6: y = 2 · 6 − 7 = 5, also P(6|5)"],
    };
  },
};

// ---------- WPFG I, Turm: Geradengleichung aufstellen ----------
export const aufstellenI = {
  1() {
    const m = steigung([[2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [3, 4], [2, 5]]), x = nichtNull(-3, 3) * m[1], y = ganz(-9, 9), t = rund(y - wert(m) * x);
    if (!t || Math.abs(t) > 20) return null;
    return {
      auftrag: "Berechne t. Die Gerade g hat die Steigung m und verläuft durch P.", zeilen: [`m = ${zeige(m)}, ${punkt("P", x, y)}`, "g: y = mx + t", "t = {0}"], loesung: [t],
      fehler: [bei([rund(y + wert(m) * x)], "Beim Umformen stimmt ein Rechenzeichen nicht: t = y − m · x."), bei([rund(x - wert(m) * y)], "Du hast die Koordinaten von P vertauscht."), bei([-t], VORZ), bei([y], "Das ist die y-Koordinate von P. t gehört zu x = 0.")],
      tipps: ["Setze alles Bekannte in y = mx + t ein.", "Der Punkt P liegt auf g. Setze seine Koordinaten für x und y ein und löse nach t auf.", "m = 7, P(10|50): 50 = 7 · 10 + t; t = −20"],
    };
  },
  2() {
    const m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [2, 5]]), t = nichtNull(-8, 8), x1 = ganz(-3, 2) * m[1], x2 = x1 + ganz(1, 3) * m[1], v = wert(m), [y1, y2] = [x1, x2].map((x) => rund(v * x + t));
    if (!x1 || !x2 || x2 - x1 < 2 || Math.abs(y1) > 12 || Math.abs(y2) > 12) return null;
    return {
      auftrag: "Bestimme die Gleichung der Geraden AB.", zeilen: [`${punkt("A", x1, y1)}, ${punkt("B", x2, y2)}`, "y = mx + t", "m = {0}, t = {1}"], loesung: [v, t],
      fehler: [bei([t, v], "Du hast m und t vertauscht."), bei([rund(1 / v), null], "Bei der Steigung steht der Unterschied in y im Zähler."), bei([-v, null], "Prüfe das Vorzeichen der Steigung."), halb(0, [v, t], "m stimmt. Setze jetzt einen der Punkte ein und berechne t."), halb(1, [v, t], "t stimmt. Prüfe die Steigung.")],
      tipps: ["Berechne zuerst die Steigung.", `${REGEL_M} Danach einen Punkt in y = mx + t einsetzen und t berechnen.`, "A(10|50), B(12|64): m = 14 : 2 = 7; 50 = 7 · 10 + t; t = −20"],
    };
  },
  3() {
    const m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4]]), t = nichtNull(-9, 9), [a, b, c] = mischen([-4, -3, -2, -1, 1, 2, 3, 4, 5, 6]).slice(0, 3).map((k) => k * m[1]), v = wert(m), f = (x) => rund(v * x + t), hin = Math.random() < 0.6;
    if ([a, b, c].some((x) => Math.abs(x) > 14 || Math.abs(f(x)) > 20) || c === f(c)) return null;
    return {
      variante: hin ? "y" : "x", auftrag: "Der Punkt C liegt auf der Geraden AB. Berechne die fehlende Koordinate.", zeilen: [`${punkt("A", a, f(a))}, ${punkt("B", b, f(b))}`, hin ? punkt("C", c, "{0}") : punkt("C", "{0}", f(c))], loesung: [hin ? f(c) : c],
      fehler: hin ? [bei([rund(v * c)], "Der y-Achsenabschnitt t fehlt noch."), bei([rund(v * c - t)], "Prüfe das Vorzeichen von t."), bei([rund(-v * c + t)], "Prüfe das Vorzeichen der Steigung."), bei([-f(c)], VORZ)] : [bei([f(f(c))], "Gegeben ist hier y. Löse die Gleichung nach x auf."), bei([rund((f(c) + t) / v)], "Beim Umformen stimmt ein Rechenzeichen nicht."), bei([-c], VORZ)],
      tipps: ["Bestimme zuerst die Gleichung der Geraden AB.", "Berechne m und t aus A und B. Setze dann die bekannte Koordinate von C ein.", "A(10|50), B(12|64): y = 7x − 20. C(20|y): y = 7 · 20 − 20 = 120"],
    };
  },
};

// ---------- WPFG I, Nahkampf: parallel und orthogonal ----------
const kehr = ([z, n]) => (z < 0 ? [n, -z] : [-n, z]);
export const lageI = {
  1() {
    const m = steigung([[2, 1], [3, 1], [1, 2], [2, 3], [3, 2], [3, 4], [4, 5]]), [z, n] = m, t = nichtNull(-8, 8), s = [1, 2, 3].map(() => nichtNull(-8, 8)), ortho = Math.random() < 0.5, k = kehr(m), plusK = [-k[0], k[1]];
    if (s[0] === t) return null;
    return auswahl({
      variante: ortho ? "orthogonal" : "parallel", auftrag: ortho ? "Welche Gerade ist orthogonal zu g?" : "Welche Gerade ist parallel zu g?", zeilen: [`g: ${gl(m, t)}`], richtig: gl(ortho ? k : m, s[0]),
      falsch: [[gl(ortho ? m : k, s[1] === t ? -t : s[1]), ortho ? "Gleiche Steigung heißt parallel." : "Hier ist das Produkt der Steigungen −1. Diese Gerade ist orthogonal."], [gl([-z, n], ortho ? t : t), ortho ? "Nur das Vorzeichen zu wechseln, reicht nicht. Du brauchst auch den Kehrbruch." : "Die eine Gerade steigt, die andere fällt. Sie sind nicht parallel."], [gl(plusK, s[2]), ortho ? "Der Kehrbruch stimmt, das Vorzeichen noch nicht." : "Parallele Geraden haben dieselbe Steigung, nicht den Kehrbruch."]],
      tipps: ["Worauf kommt es an: auf m oder auf t?", ortho ? REGEL_ORTHO : "Parallele Geraden haben die gleiche Steigung m. t darf verschieden sein.", ortho ? `m₁ = −${bruch(5, 7)}: m₂ = ${bruch(7, 5)}, denn −${bruch(5, 7)} · ${bruch(7, 5)} = −1` : "y = 7x + 1 und y = 7x − 20 sind parallel"],
    });
  },
  2() {
    const schar = Math.random() < 0.4;
    if (schar) {
      const m = nichtNull(-5, 5), x = nichtNull(-6, 6), y = ganz(-9, 9), t = y - m * x;
      if (!t || Math.abs(m) < 2) return null;
      return {
        variante: "schar", auftrag: "Für welches t verläuft die Gerade der Parallelenschar durch P?", zeilen: [`g(t): y = ${linear(m, 0)} + t`, punkt("P", x, y), "t = {0}"], loesung: [t],
        fehler: [bei([y + m * x], "Beim Umformen stimmt ein Rechenzeichen nicht: t = y − m · x."), bei([x - m * y], "Du hast die Koordinaten von P vertauscht."), bei([-t], VORZ), bei([y], "Das ist die y-Koordinate von P. Setze beide Koordinaten ein.")],
        tipps: ["Was haben alle Geraden der Schar gemeinsam?", "Alle Geraden haben dieselbe Steigung. Setze die Koordinaten von P ein und löse nach t auf.", "y = 7x + t, P(10|50): 50 = 70 + t; t = −20"],
      };
    }
    const [z, n] = steigung([[2, 1], [4, 1], [5, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [4, 5], [5, 4], [5, 2], [1, 1]]), l = rund(-n / z), t = nichtNull(-9, 9);
    return {
      variante: "ortho", auftrag: "Welche Steigung hat eine zu g orthogonale Gerade h?", zeilen: [`g: ${gl([z, n], t)}`, "Steigung von h: {0}"], loesung: [l],
      fehler: [bei([-l], "Der Kehrbruch stimmt. Das Vorzeichen muss wechseln."), bei([rund(-z / n)], "Wechsle nicht nur das Vorzeichen, sondern bilde auch den Kehrbruch."), bei([rund(z / n)], "Gleiche Steigung heißt parallel."), bei([t], "Der y-Achsenabschnitt spielt hier keine Rolle.")],
      tipps: ["Welche Zahl ergibt mit der Steigung von g das Produkt −1?", REGEL_ORTHO, `g: y = ${bruch(1, 20)}x: Steigung von h ist −20, denn ${bruch(1, 20)} · (−20) = −1`],
    };
  },
  3() {
    const g = steigung([[1, 1], [2, 1], [4, 1], [1, 2], [1, 4], [1, 3], [2, 5]]), ortho = Math.random() < 0.6, h = ortho ? kehr(g) : g, s = nichtNull(-8, 8), x = nichtNull(-3, 3) * h[1], y = ganz(-8, 8), v = wert(h), t = rund(y - v * x);
    if (h[1] === 3 || !t || t === s || Math.abs(t) > 25 || Math.abs(x) > 10 || t === v) return null;
    return {
      variante: ortho ? "orthogonal" : "parallel", auftrag: `Bestimme die Gleichung y = mx + t der ${ortho ? "Orthogonalen" : "Parallelen"} zu g durch P.`, zeilen: [`g: ${gl(g, s)}, ${punkt("P", x, y)}`, "m = {0}, t = {1}"], loesung: [v, t],
      fehler: [bei([t, v], "Du hast m und t vertauscht."), ortho && bei([wert(g), null], "Das wäre eine Parallele zu g."), ortho && bei([-v, null], "Das Produkt der Steigungen muss −1 sein. Prüfe das Vorzeichen."), !ortho && bei([rund(-1 / wert(g)), null], "Das wäre eine Orthogonale zu g."), bei([v, s], "m stimmt. t gehört zu g, nicht zur gesuchten Geraden. Setze P ein."), halb(0, [v, t], "m stimmt. Setze jetzt P ein und berechne t.")].filter(Boolean),
      tipps: ["Welche Steigung hat die gesuchte Gerade?", ortho ? `${REGEL_ORTHO} Setze dann P ein.` : "Parallele Geraden haben die gleiche Steigung. Setze dann P in y = mx + t ein.", ortho ? "g: y = 0,1x + 3, P(2|7): m = −10; 7 = −10 · 2 + t; t = 27" : "g: y = 7x + 3, P(10|50): m = 7; 50 = 70 + t; t = −20"],
    };
  },
};

// ---------- WPFG I, Fernkampf: Sachaufgaben und Flächeninhalte ----------
const VORGANG = [["Eine Kerze ist {t} cm hoch und wird jede Stunde {m} cm kürzer.", "cm", "Stunden", -1, [8, 24], [1, 1.5, 2, 2.5]], ["In einer Tonne sind {t} Liter Wasser. Jede Minute fließen {m} Liter ab.", "Liter", "Minuten", -1, [60, 180], [4, 5, 6, 8, 12]], ["Ein Fahrradverleih verlangt {t} Euro Grundgebühr und {m} Euro je Stunde.", "Euro", "Stunden", 1, [3, 12], [2, 2.5, 3, 4]], ["In einem Becken steht das Wasser {t} cm hoch. Es steigt jede Stunde um {m} cm.", "cm", "Stunden", 1, [10, 60], [3, 4, 6, 8]], ["Ein Baum ist {t} cm hoch und wächst jedes Jahr {m} cm.", "cm", "Jahre", 1, [40, 150], [15, 20, 25, 30]]];
export const sachI = {
  1() {
    const [text, e, zeit, s, [von, bis], ms] = aus(VORGANG), t = ganz(von, bis), m = aus(ms), x = ganz(2, 9), y = rund(t + s * m * x);
    if (y <= 0) return null;
    const wem = { Stunden: "Stunden", Minuten: "Minuten", Jahre: "Jahren" }[zeit];
    return {
      auftrag: `Wie viel ${e} sind es nach ${x} ${wem}?`, frage: text.replace("{t}", t).replace("{m}", zahl(m)), zeilen: [`{0} ${e}`], loesung: [y],
      fehler: [bei([rund(t - s * m * x)], s < 0 ? "Die Menge nimmt ab, nicht zu." : "Die Menge nimmt zu, nicht ab."), bei([rund(m * x)], "Der Anfangswert fehlt noch."), bei([rund(t + s * m)], `Das gilt nach einem Schritt. Es sind ${x} ${zeit}.`), bei([rund(t * x + s * m)], "Der Anfangswert zählt nur einmal. Mit der Zeit multiplizierst du die Änderung.")],
      tipps: ["Was gilt am Anfang, was ändert sich in jedem Schritt?", "y = mx + t: t ist der Anfangswert, m die Änderung je Schritt. Bei Abnahme ist m negativ.", "Anfang 200, jede Stunde 10 weniger: y = −10x + 200. Nach 11 Stunden: 90"],
    };
  },
  2() {
    const [text, e, zeit, s, [von, bis], ms] = aus(VORGANG), m = aus(ms), x = ganz(3, 15), leer = s < 0 && Math.random() < 0.5, y = leer ? 0 : ganz(von, bis * 2), t = rund(y - s * m * x);
    if (!Number.isInteger(t) || t < von || t > bis) return null;
    return {
      variante: leer ? "leer" : "wert", auftrag: leer ? `Nach wie vielen ${zeit === "Jahre" ? "Jahren" : zeit} sind es 0 ${e}?` : `Nach wie vielen ${zeit === "Jahre" ? "Jahren" : zeit} sind es ${y} ${e}?`, frage: text.replace("{t}", t).replace("{m}", zahl(m)), zeilen: [`x = {0}`], loesung: [x],
      fehler: [!leer && bei([rund((y + t) / m)], "Beim Umformen stimmt ein Rechenzeichen nicht."), bei([rund(y / m)], "Der Anfangswert fehlt in deiner Gleichung."), bei([Math.abs(y - t)], "So groß ist die ganze Änderung. Teile noch durch die Änderung je Schritt."), bei([-x], "Die Zeit ist positiv. Prüfe die Vorzeichen.")].filter(Boolean),
      tipps: ["Stelle eine Funktionsgleichung y = mx + t auf. Welcher Wert ist bekannt, x oder y?", "t ist der Anfangswert, m die Änderung je Schritt. Setze y ein und löse nach x auf.", "y = −10x + 200, y = 90: −10x = −110; x = 11"],
    };
  },
  3() {
    const b = [ganz(3, 8), ganz(-2, 3)], m = steigung([[1, 1], [2, 1], [1, 2]]), v = wert(m), t = ganz(2, 9), p = rund((b[0] * v - b[1]) / 2), q = rund((b[0] * t) / 2), rest = Math.random() < 0.4;
    if (!p || p === q || !Number.isInteger(2 * p) || !Number.isInteger(2 * q)) return null;
    // Nur Belegungen zulassen, bei denen C oberhalb von AB liegt
    const xs = [1, 2, 3, 4, 5].filter((x) => p * x + q > 0), x = aus(xs), A = rund(p * x + q);
    if (xs.length < 3) return null;
    const kopf = [`${punkt("A", 0, 0)}, ${punkt("B", b[0], b[1])}, C<sub>n</sub> auf g: ${gl(m, t)}`, `<span class="klein">${pfeil("AB")} = ${vek(b[0], b[1])}, ${pfeil("AC<sub>n</sub>")} = ${vek("x", `${mx(m)} + ${t}`)}</span>`];
    const tipps = ["Schreibe die beiden Pfeile als Spalten in eine Determinante.", "A = ½ · Determinante. Rechne: links oben mal rechts unten minus links unten mal rechts oben.", `Pfeile ${vek(10, 0)} und ${vek("x", "x + 20")}: A(x) = ½ · (10(x + 20) − 0 · x) = 5x + 100`];
    if (rest) return {
      variante: "wert", auftrag: "Berechne den Flächeninhalt des Dreiecks für die angegebene Belegung von x (in FE).", zeilen: [...kopf, `x = ${x}: A = {0} FE`], loesung: [A],
      fehler: [bei([2 * A], "Das ist der Flächeninhalt des Parallelogramms. Halbiere noch."), bei([-A], "Ein Flächeninhalt ist positiv. Prüfe die Reihenfolge der Pfeile."), bei([rund((b[0] * (v * x + t) + b[1] * x) / 2)], "Bei der Determinante wird das zweite Produkt subtrahiert."), bei([rund((b[0] * x - b[1] * (v * x + t)) / 2)], "Multipliziere über Kreuz: links oben mal rechts unten.")], tipps,
    };
    return {
      variante: "term", auftrag: "Stelle den Flächeninhalt der Dreiecke in Abhängigkeit von x dar: A(x) = (ax + b) FE", zeilen: [...kopf, "a = {0}, b = {1}"], loesung: [p, q],
      fehler: [bei([2 * p, 2 * q], "Das ist der Flächeninhalt der Parallelogramme. Halbiere noch."), bei([q, p], "Du hast a und b vertauscht."), bei([-p, -q], "Prüfe die Reihenfolge in der Determinante."), bei([rund((b[0] * v + b[1]) / 2), q], "Bei der Determinante wird das zweite Produkt subtrahiert."), halb(1, [p, q], "b stimmt. Fasse die Glieder mit x zusammen."), halb(0, [p, q], "a stimmt. Prüfe das Glied ohne x.")], tipps,
    };
  },
};

// ---------- WPFG II/III, Bäckerei: Ursprungsgeraden ----------
const REGEL_U = "Der Graph zu y = mx ist eine Gerade durch den Ursprung O(0|0) mit der Steigung m. Bei m > 0 steigt sie, bei m < 0 fällt sie.";
const ursprung = {
  1() {
    const m = steigung([[2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [3, 4], [2, 5], [4, 5]]), [z, n] = m;
    return auswahl({
      auftrag: "Welche Gleichung gehört zur Ursprungsgeraden?", daten: String(m), bild: gitter({ linien: [gerade(m)] }), richtig: gl(m),
      falsch: [[gl([-z, n]), "Steigt oder fällt die Gerade? Prüfe das Vorzeichen von m."], [gl(z < 0 ? [-n, -z] : [n, z]), "Bei der Steigung steht der Unterschied in y im Zähler."], [`y = ${mx([Math.sign(z), 1])} ${z < 0 ? "−" : "+"} ${zeige([Math.abs(z), n])}`, "Diese Gerade verläuft nicht durch den Ursprung."]],
      tipps: ["Suche vom Ursprung aus einen Punkt der Geraden auf dem Gitter.", `${REGEL_U} ${REGEL_M}`, `Vom Ursprung 5 nach rechts und 7 nach unten: y = −${bruch(7, 5)}x`],
    });
  },
  2() {
    const m = steigung([[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 4], [3, 4], [2, 5], [4, 5]]), x = nichtNull(-1, 1) * m[1] * ganz(1, 4), y = rund(wert(m) * x);
    if (!drin(x) || !drin(y)) return null;
    return {
      auftrag: `Tippe den Punkt P der Geraden an, der die x-Koordinate ${zahl(x)} hat.`, daten: [m, x].join(), tippen: true, bild: gitter({ tippen: "P" }), zeilen: [`g mit ${gl(m)}`, punkt("P", "{0}", "{1}")], loesung: [x, y],
      fehler: [bei([y, x], "Du hast die Koordinaten vertauscht."), bei([x, -y], "Prüfe das Vorzeichen von y."), halb(0, [x, y], "Die x-Koordinate stimmt. Setze sie in die Gleichung ein.")],
      tipps: ["Setze die x-Koordinate in die Gleichung ein.", REGEL_U, `y = −${bruch(1, 3)}x, x = 6: y = −${bruch(1, 3)} · 6 = −2, also P(6|−2)`],
    };
  },
  3() {
    const liste = mischen([[1, 4], [1, 2], [3, 4], [3, 2], [2, 1], [3, 1], [4, 1], [2, 5]]).slice(0, 4).map(([z, n]) => [Math.random() < 0.5 ? -z : z, n]), art = ganz(0, 2), betrag = (m) => Math.abs(wert(m));
    if (!liste.some((m) => m[0] < 0) || !liste.some((m) => m[0] > 0)) return null;
    const sortiert = [...liste].sort((a, b) => betrag(b) - betrag(a)), einzig = liste.filter((m) => m[0] < 0);
    if (art === 2 && einzig.length !== 1) return null;
    const ziel = [sortiert[0], sortiert[3], einzig[0]][art];
    return auswahl({
      variante: ["steil", "flach", "faellt"][art], auftrag: ["Welche Ursprungsgerade verläuft am steilsten?", "Welche Ursprungsgerade verläuft am flachsten?", "Welche Ursprungsgerade fällt?"][art], richtig: gl(ziel),
      falsch: liste.filter((m) => m !== ziel).map((m) => [gl(m), art === 2 ? "Die Steigung ist positiv, also steigt diese Gerade." : `Vergleiche die Beträge der Steigungen. Das Vorzeichen sagt nur, ob die Gerade steigt oder fällt.`]),
      tipps: ["Lies die Steigung aus jeder Gleichung ab.", "Je größer der Betrag von m, desto steiler die Gerade. Bei m > 0 steigt sie, bei m < 0 fällt sie.", `y = −10x ist steiler als y = 7x. y = ${bruch(1, 9)}x ist flacher als beide`],
    });
  },
};

// ---------- WPFG II/III, Turm: Punkte und Ursprungsgeraden ----------
const punkteU = {
  1() {
    const [z, n] = steigung([[2, 1], [3, 1], [4, 1], [5, 1], [1, 2], [3, 2], [5, 2], [1, 4], [3, 4], [2, 5], [3, 5]]), k = nichtNull(-4, 4), x = n * k, y = z * k, m = rund(z / n);
    if (Math.abs(x) < 2) return null;
    return {
      auftrag: "Die Ursprungsgerade g verläuft durch P. Berechne die Steigung m.", zeilen: [`${punkt("P", x, y)}, g: y = mx`, "m = {0}"], loesung: [m],
      fehler: [bei([-m], VORZ), bei([rund(x / y)], "Du hast vertauscht: Rechne y : x."), bei([y - x], "m ist ein Quotient: Rechne y : x."), bei([x * y], "Setze P ein und teile durch x.")],
      tipps: ["Setze die Koordinaten von P in y = mx ein.", `Aus y = mx folgt m = ${bruch("y", "x")}.`, "P(20|−28): −28 = m · 20; m = −28 : 20 = −1,4"],
    };
  },
  2() {
    const m = steigung([[2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [1, 4], [3, 4], [2, 5]]), x = nichtNull(-5, 5) * m[1], y = rund(wert(m) * x), hin = Math.random() < 0.5;
    return {
      variante: hin ? "y" : "x", auftrag: "Der Punkt P liegt auf g. Berechne die fehlende Koordinate.", zeilen: [`g: ${gl(m)}`, hin ? punkt("P", x, "{0}") : punkt("P", "{0}", y)], loesung: [hin ? y : x],
      fehler: hin ? [bei([-y], VORZ), bei([rund(x / wert(m))], "Multipliziere x mit der Steigung, statt zu teilen."), bei([rund(x + wert(m))], "mx bedeutet m · x.")] : [bei([-x], VORZ), bei([rund(y * wert(m))], "Gegeben ist y. Teile durch die Steigung."), bei([rund(y - wert(m))], "Teile durch die Steigung, statt zu subtrahieren.")],
      tipps: ["Welche Koordinate ist gegeben, x oder y?", "Setze die bekannte Koordinate in die Gleichung ein und berechne die andere.", hin ? "y = 7x, P(20|y): y = 7 · 20 = 140" : "y = 7x, P(x|140): 140 = 7x; x = 20"],
    };
  },
  3() {
    const m = steigung([[2, 1], [3, 1], [1, 2], [3, 2], [5, 2], [1, 4], [3, 4], [2, 5], [2, 3], [4, 3]]), [a, b] = mischen([-5, -4, -3, -2, 2, 3, 4, 5, 6]).map((k) => k * m[1]), f = (x) => (x * m[0]) / m[1], hin = Math.random() < 0.6;
    return {
      variante: hin ? "y" : "x", auftrag: "P und Q liegen auf derselben Ursprungsgeraden. Berechne die fehlende Koordinate.", zeilen: [punkt("P", a, f(a)), hin ? punkt("Q", b, "{0}") : punkt("Q", "{0}", f(b))], loesung: [hin ? f(b) : b],
      fehler: hin ? [bei([-f(b)], VORZ), bei([f(a) + b - a], "Die Koordinaten ändern sich im gleichen Verhältnis, nicht um den gleichen Betrag."), bei([rund((b * m[1]) / m[0])], "Bei der Steigung steht y im Zähler.")] : [bei([-b], VORZ), bei([a + f(b) - f(a)], "Die Koordinaten ändern sich im gleichen Verhältnis, nicht um den gleichen Betrag."), bei([rund(f(f(b)))], "Gegeben ist y. Teile durch die Steigung.")],
      tipps: ["Berechne zuerst die Steigung aus P.", `m = ${bruch("y", "x")} ist für alle Punkte der Geraden gleich, außer für O.`, "P(10|70), Q(20|y): m = 7; y = 7 · 20 = 140"],
    };
  },
};

// ---------- WPFG II/III, Nahkampf: orthogonale Ursprungsgeraden ----------
const orthoU = {
  1() {
    const m = steigung([[2, 1], [3, 1], [4, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 3]]), [z, n] = m, k = kehr(m);
    return auswahl({
      auftrag: "Welche Ursprungsgerade ist orthogonal zu g?", zeilen: [`g: ${gl(m)}`], richtig: gl(k), falsch: [[gl([-k[0], k[1]]), "Der Kehrbruch stimmt, das Vorzeichen noch nicht."], [gl([-z, n]), "Nur das Vorzeichen zu wechseln, reicht nicht. Du brauchst auch den Kehrbruch."]],
      tipps: ["Welches Produkt ergeben die Steigungen orthogonaler Geraden?", REGEL_ORTHO, `m₁ = −${bruch(5, 7)}: m₂ = ${bruch(7, 5)}, denn −${bruch(5, 7)} · ${bruch(7, 5)} = −1`],
    });
  },
  2() {
    const [z, n] = steigung([[2, 1], [4, 1], [5, 1], [10, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [4, 5], [5, 4], [5, 2], [5, 8], [1, 8]]), l = rund(-n / z);
    return {
      auftrag: "g₁ und g₂ sind orthogonale Ursprungsgeraden. Berechne die Steigung von g₂.", zeilen: [`${tief("g", 1)}: ${n > 1 && Math.random() < 0.4 && n !== 3 ? `y = ${zahl(rund(z / n))}x` : gl([z, n])}`, `${tief("m", 2)} = {0}`], loesung: [l],
      fehler: [bei([-l], "Der Kehrbruch stimmt. Das Vorzeichen muss wechseln."), bei([rund(-z / n)], "Wechsle nicht nur das Vorzeichen, sondern bilde auch den Kehrbruch."), bei([rund(z / n)], "Gleiche Steigung heißt gleiche Gerade."), bei([rund(-1 - z / n)], "Das Produkt der Steigungen ist −1, nicht die Summe.")],
      tipps: ["Welche Zahl ergibt mit der Steigung von g₁ das Produkt −1?", REGEL_ORTHO, `y = ${bruch(1, 20)}x: m₂ = −20, denn ${bruch(1, 20)} · (−20) = −1`],
    };
  },
  3() {
    const a = nichtNull(-6, 6), b = nichtNull(-6, 6), k = nichtNull(-3, 3), x = -b * k, y = a * k;
    if (Math.abs(a) === Math.abs(b) || Math.abs(x) > 15 || Math.abs(y) > 15 || Math.abs(k) === 1 && Math.random() < 0.7) return null;
    return {
      auftrag: "Die Ursprungsgeraden OP und OQ sind orthogonal. Berechne die fehlende Koordinate.", zeilen: [punkt("P", a, b), punkt("Q", x, "{0}")], loesung: [y],
      fehler: [bei([-y], VORZ), bei([rund((b / a) * x)], "Dann läge Q auf der Geraden OP. Die Geraden sollen orthogonal sein."), bei([rund((-b / a) * x)], "Bilde auch den Kehrbruch der Steigung.")],
      tipps: ["Welche Steigung hat OP? Welche muss dann OQ haben?", REGEL_ORTHO, "P(10|20): m₁ = 2, also m₂ = −0,5. Q(8|y): y = −0,5 · 8 = −4"],
    };
  },
};

// ---------- WPFG II/III, Fernkampf: Sachaufgaben ----------
const PROP = [["{x} Kilogramm Äpfel kosten {y} Euro.", "Kilogramm", "Euro", [2, 2.5, 3, 3.5]], ["Eine Quelle liefert in {x} Minuten {y} Liter Wasser.", "Minuten", "Liter", [6, 8, 12, 15]], ["Ein Radfahrer fährt in {x} Stunden {y} Kilometer.", "Stunden", "Kilometer", [14, 16, 18, 22]], ["{x} Meter Seil wiegen {y} Kilogramm.", "Meter", "Kilogramm", [0.2, 0.4, 0.5, 0.8]]];
const sachU = {
  1() {
    const [text, ex, ey, ms] = aus(PROP), m = aus(ms), x = ganz(2, 9), y = rund(m * x);
    if (m === x) return null;
    return {
      auftrag: "Bestimme die Steigung m der Funktion mit y = mx.", frage: `${text.replace("{x}", x).replace("{y}", zahl(y))} x: Anzahl der ${ex}, y: Anzahl der ${ey}`, zeilen: ["m = {0}"], loesung: [m],
      fehler: [bei([rund(x / y)], "Du hast vertauscht: Rechne y : x."), bei([rund(x * y)], "Teile y durch x, statt zu multiplizieren."), bei([rund(y - x)], "m ist ein Quotient: Rechne y : x.")],
      tipps: ["Welcher y-Wert gehört zu x = 1?", `m gibt an, wie viel zu einer Einheit gehört: m = ${bruch("y", "x")}`, "20 Hefte kosten 14 Euro: m = 14 : 20 = 0,7"],
    };
  },
  2() {
    const m = aus([[1, 1], [2, 1], [3, 1], [3, 2], [5, 2], [4, 1], [5, 1], [3, 4], [5, 4], [1, 2]]), [wer, was] = aus([["Eine Wandergruppe geht gleichmäßig. x: Zeit in Stunden, y: Weg in Kilometern", "Wie viele Kilometer sind es in 6 Stunden?"], ["Ein Becken füllt sich gleichmäßig. x: Zeit in Stunden, y: Wasserhöhe in Dezimetern", "Wie viele Dezimeter sind es nach 6 Stunden?"], ["Käse vom Markt. x: Gewicht in 100 Gramm, y: Preis in Euro", "Wie viel Euro kosten 600 Gramm?"]]), y = rund(wert(m) * 6);
    return {
      auftrag: was, frage: `${wer}.`, daten: String(m), bild: gitter({ bereich: [0, 5, 0, 5], linien: [{ zug: geradeIm([0, 5, 0, 5], [0, 0], [1, wert(m)]) }] }), zeilen: ["{0}"], loesung: [y],
      fehler: [bei([wert(m)], "Das ist der Wert für x = 1. Multipliziere noch mit 6."), bei([rund(6 / wert(m))], "Du hast x und y vertauscht."), bei([rund(wert(m) * 5)], "Das ist der Wert für x = 5. Gefragt ist x = 6.")],
      tipps: ["Suche einen Punkt des Graphen, der genau auf dem Gitter liegt.", "Bestimme die Steigung m am Graphen und rechne mit y = mx.", "Punkt (5|7): m = 1,4; für x = 20 ist y = 1,4 · 20 = 28"],
    };
  },
  3() {
    const [a, b] = mischen([12, 14, 15, 16, 18, 20, 22, 24, 25]), x = ganz(2, 8) / 2, d = rund(Math.abs(a - b) * x), hin = Math.random() < 0.5;
    if (Math.abs(a - b) < 2 || Math.abs(a - b) === d) return null;
    return {
      variante: hin ? "abstand" : "zeit", auftrag: hin ? `Wie viele Kilometer liegen nach ${zahl(x)} Stunden zwischen den beiden?` : `Nach wie vielen Stunden liegen ${zahl(d)} km zwischen den beiden?`, frage: `Mia und Paul starten gleichzeitig am selben Ort in dieselbe Richtung. Für Mias Weg gilt y = ${a}x, für Pauls Weg y = ${b}x (x in Stunden, y in km).`, zeilen: [hin ? "{0} km" : "{0} Stunden"], loesung: [hin ? d : x],
      fehler: hin ? [bei([rund((a + b) * x)], "Beide fahren in dieselbe Richtung. Subtrahiere die Wege."), bei([Math.abs(a - b)], "Das ist der Abstand nach einer Stunde."), bei([rund(Math.max(a, b) * x)], "Das ist der Weg von einer Person. Ziehe den anderen Weg ab.")] : [bei([rund(d * Math.abs(a - b))], "Teile durch den Abstand nach einer Stunde."), bei([rund(d / (a + b))], "Beide fahren in dieselbe Richtung. Subtrahiere die Steigungen."), bei([Math.abs(a - b)], "Das ist der Abstand nach einer Stunde.")],
      tipps: ["Wie groß ist der Abstand nach einer Stunde?", "Der Abstand wächst gleichmäßig. Auch er ist eine Funktion mit y = mx. m ist der Unterschied der beiden Steigungen.", "y = 40x und y = 30x: Abstand 10x. Nach 7 Stunden 70 km"],
    };
  },
};

const GEMEINSAM = { holzfaeller: ["Funktion oder nicht?", funktion], steinbruch: ["Funktionswerte", funktionswerte], feld: ["Nullstellen", nullstellen], muehle: ["Steigung", steigungen] };
const TYPEN = {
  I: themaTypen({ ...GEMEINSAM, baeckerei: ["Geraden y = mx + t", geradenI], turm: ["Geradengleichungen aufstellen", aufstellenI], wache: ["Parallele und orthogonale Geraden", lageI], werfer: ["Sachaufgaben und Flächeninhalte", sachI] }),
  "II/III": themaTypen({ ...GEMEINSAM, baeckerei: ["Ursprungsgeraden y = mx", ursprung], turm: ["Punkte auf Ursprungsgeraden", punkteU], wache: ["Orthogonale Ursprungsgeraden", orthoU], werfer: ["Sachaufgaben mit y = mx", sachU] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
