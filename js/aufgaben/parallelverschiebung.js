// Aufgabenvorlagen zum Lernbereich „Parallelverschiebung“ (Klasse 7, WPFG I und II/III).
// Aufbau einer Vorlage: siehe potenzen.js. Dazu kommen:
//   bild      Zeichnung als SVG (zeichnung.js)
//   daten     Zahlen der Zeichnung als Text, damit gleiche Aufgaben erkannt werden
//   tippen    true: Der Punkt aus den Feldern 0 und 1 lässt sich im Gitter setzen
import { ganz, aus, mischen, gleich, zahl, bruch, punkt, vek, pfeil, determinante, angabe } from "./satz.js";
import { gitter, ecken, parallelen, figur } from "./zeichnung.js";

const V = pfeil("v"), pf = (i) => punkt.bind(null, i);
const PKT = (name, i) => punkt(name, `{${i}}`, `{${i + 1}}`);
const VEKFELD = (i) => vek(`{${i}}`, `{${i + 1}}`);
const ABB = (name) => `<span class="abbildung"><small>${name}</small>⟼</span>`;
const halbe = (a, b) => ganz(a * 2, b * 2) / 2;
const nichtNull = (a, b, f = ganz) => { let n; do n = f(a, b); while (n === 0); return n; };
const plus = ([a, b], [c, d]) => [a + c, b + d], minus = ([a, b], [c, d]) => [a - c, b - d];
const det = ([ax, ay], [bx, by]) => ax * by - ay * bx;
// Manche Zahlen passen nicht, dann liefert eine Vorlage null. Hier wird gewürfelt, bis es passt, damit keine Aufgabenart zu selten kommt.
const passend = (vorlage) => { let a; do a = vorlage(); while (!a); return a; };
const paar = (w, i, [x, y]) => gleich(w[i], x) && gleich(w[i + 1], y);
const imBereich = (orte, n = 5) => orte.flat().every((k) => Math.abs(k) <= n);
const VERTAUSCHT = "Du hast x-Koordinate und y-Koordinate vertauscht. Zuerst kommt x (waagrecht), dann y (senkrecht).";

// ---------- Holzfäller: Vektorkoordinaten ----------
const SPITZE_FUSS = `Spitze minus Fuß: ${pfeil("AA'")} = ${vek("x' − x", "y' − y")} für A(x|y) und A'(x'|y').`;

function vektorAusPunkten(p, q, name) {
  const v = minus(q, p), [x1, y1] = p, [x2, y2] = q;
  return {
    auftrag: `Berechne die Koordinaten des Pfeils von ${name} nach ${name}'.`,
    zeilen: [angabe(pf(name)(x1, y1), pf(`${name}'`)(x2, y2)), `${pfeil(`${name}${name}'`)} = ${VEKFELD(0)}`],
    loesung: v,
    fehler: [
      [(w) => paar(w, 0, [-v[0], -v[1]]), "Du hast Fuß minus Spitze gerechnet. Der Pfeil zeigt so in die Gegenrichtung."],
      [(w) => paar(w, 0, [v[1], v[0]]), VERTAUSCHT],
      [(w) => paar(w, 0, plus(p, q)), "Du hast die Koordinaten addiert. Gesucht ist der Unterschied zwischen Spitze und Fuß."],
      [(w) => (x1 < 0 && gleich(w[0], x2 + x1)) || (y1 < 0 && gleich(w[1], y2 + y1)), "Eine Koordinate des Fußpunkts ist negativ. Beim Abziehen wird aus Minus und Minus ein Plus."],
    ],
    tipps: ["Wo beginnt der Pfeil, wo endet er? Wie ändern sich x und y vom Fuß zur Spitze?", SPITZE_FUSS,
      `${pf("B")(-7, 12)}, ${pf("B'")(8, 9)}: ${pfeil("BB'")} = ${vek("8 − (−7)", "9 − 12")} = ${vek(15, -3)}`],
  };
}

const vektoren = {
  1() {
    const p = [ganz(-4, 4), ganz(-4, 4)], v = [nichtNull(-6, 6), nichtNull(-6, 6)], q = plus(p, v);
    if (!imBereich([q], 4) || Math.abs(v[0]) + Math.abs(v[1]) < 3) return null;
    return {
      auftrag: "Lies die Koordinaten des Vektors ab.",
      bild: gitter({ pfeile: [{ von: p, nach: q }], punkte: [{ name: "A", ort: p, weg: [-v[0], -v[1]] }, { name: "A'", ort: q, weg: v }] }),
      daten: [p, q].join(),
      zeilen: [`${pfeil("AA'")} = ${VEKFELD(0)}`],
      loesung: v,
      fehler: [
        [(w) => paar(w, 0, [-v[0], -v[1]]), "Du bist von der Spitze zum Fuß gegangen. Beginne bei A und gehe zu A'."],
        [(w) => paar(w, 0, [v[1], v[0]]), VERTAUSCHT],
        [(w) => paar(w, 0, q), "Das sind die Koordinaten des Punktes A'. Gesucht ist der Weg von A nach A'."],
        [(w) => !paar(w, 0, v) && paar(w.map(Math.abs), 0, v.map(Math.abs)), "Die Längen stimmen. Prüfe die Vorzeichen: Nach links und nach unten wird es negativ."],
      ],
      tipps: ["Gehe vom Fuß A zur Spitze A': Wie weit nach rechts oder links, wie weit nach oben oder unten?",
        "Oben steht die x-Koordinate: nach rechts positiv, nach links negativ. Unten steht die y-Koordinate: nach oben positiv, nach unten negativ.",
        `7 nach rechts und 8 nach unten: ${vek(7, -8)}`],
    };
  },
  2() {
    const p = [ganz(-9, 9), ganz(-9, 9)], q = [ganz(-9, 9), ganz(-9, 9)], v = minus(q, p);
    return v[0] && v[1] ? vektorAusPunkten(p, q, aus(["A", "B", "P"])) : null;
  },
  3() {
    const p = [halbe(-15, 15), halbe(-15, 15)], q = [halbe(-15, 15), halbe(-15, 15)], v = minus(q, p);
    if (!v[0] || !v[1] || [...p, ...q].filter((n) => !Number.isInteger(n)).length < 2 || p.every((n) => n >= 0)) return null;
    return vektorAusPunkten(p, q, aus(["C", "P", "R"]));
  },
};

// ---------- Steinbruch: Bildpunkt und Urpunkt ----------
const REGEL_BILD = `Bildpunkt: Addiere zu den Koordinaten des Urpunkts die Koordinaten des Vektors. Urpunkt: Addiere zum Bildpunkt den Gegenvektor.`;
const REGEL_GEGEN = `Der Gegenvektor hat entgegengesetzte Vorzeichen: Zu ${vek("v<sub>x</sub>", "v<sub>y</sub>")} gehört ${vek("−v<sub>x</sub>", "−v<sub>y</sub>")}.`;

const bildpunkt = {
  1() {
    const p = [ganz(-4, 4), ganz(-4, 4)], v = [nichtNull(-6, 6), nichtNull(-6, 6)], q = plus(p, v);
    if (!imBereich([q]) || (!p[0] && !p[1])) return null;
    return {
      auftrag: "Verschiebe den Punkt A mit dem Vektor. Tippe im Gitter auf den Bildpunkt A'.",
      bild: gitter({ punkte: [{ name: "A", ort: p }], tippen: "A'" }),
      daten: p.join(),
      tippen: true,
      zeilen: [`${V} = ${vek(...v)}`, PKT("A'", 0)],
      loesung: q,
      fehler: [
        [(w) => paar(w, 0, minus(p, v)), "Du bist in die Gegenrichtung gegangen. Nach rechts und oben ist positiv, nach links und unten negativ."],
        [(w) => paar(w, 0, v), "Du hast den Vektor vom Ursprung aus abgetragen. Beginne beim Punkt A."],
        [(w) => paar(w, 0, plus(p, [v[1], v[0]])), "Du hast die Koordinaten des Vektors vertauscht. Oben steht der Weg in x-Richtung, unten der in y-Richtung."],
        [(w) => paar(w, 0, [p[0] - v[0], q[1]]) || paar(w, 0, [q[0], p[1] - v[1]]), "Eine Richtung stimmt schon. Prüfe das Vorzeichen der anderen Koordinate."],
      ],
      tipps: ["Beginne bei A. Was sagt dir die obere Zahl des Vektors, was die untere?",
        "Oben: Weg nach rechts (+) oder links (−). Unten: Weg nach oben (+) oder unten (−).",
        `${pf("B")(1, 9)} mit ${vek(7, -2)}: 7 nach rechts, 2 nach unten, also ${pf("B'")(8, 7)}`],
    };
  },
  2() {
    const v = [nichtNull(-9, 9), nichtNull(-9, 9)], b = [ganz(-9, 9), ganz(-9, 9)], u = minus(b, v), g = [-v[0], -v[1]];
    return {
      auftrag: "Gib den Gegenvektor an und berechne damit den Urpunkt B.",
      zeilen: [angabe(`${V} = ${vek(...v)}`, `B ${ABB(V)} ${pf("B'")(...b)}`), `Gegenvektor: ${VEKFELD(0)}`, PKT("B", 2)],
      loesung: [...g, ...u],
      fehler: [
        [(w) => paar(w, 0, v), "Das ist der Vektor selbst. Der Gegenvektor macht die Verschiebung rückgängig."],
        [(w) => paar(w, 0, [v[0], -v[1]]) || paar(w, 0, [-v[0], v[1]]), "Beim Gegenvektor ändern sich beide Vorzeichen."],
        [(w) => paar(w, 0, [-v[1], -v[0]]), VERTAUSCHT],
        [(w) => paar(w, 2, plus(b, v)), "Du hast B' noch einmal mit dem Vektor verschoben. Zurück zum Urpunkt geht es mit dem Gegenvektor."],
      ],
      tipps: ["Kennst du den Punkt vor oder nach der Verschiebung? Wie kommst du zurück?", `${REGEL_GEGEN} Addiere ihn zum Bildpunkt.`,
        `${V} = ${vek(11, -4)}, ${pf("C'")(3, 2)}: Gegenvektor ${vek(-11, 4)}, also C(3 + (−11)|2 + 4) = ${pf("C")(-8, 6)}`],
    };
  },
  3() {
    const [a, b, c] = [0, 1, 2].map(() => [halbe(-6, 6), halbe(-6, 6)]), v = [nichtNull(-6, 6, halbe), nichtNull(-6, 6, halbe)], a2 = plus(a, v);
    if (Math.abs(det(minus(b, a), minus(c, a))) < 6 || v.every(Number.isInteger)) return null;
    const b2 = plus(b, v), c2 = plus(c, v);
    return {
      auftrag: "Das Dreieck ABC wird durch Parallelverschiebung auf das Dreieck A'B'C' abgebildet. Berechne die fehlenden Bildpunkte.",
      zeilen: [angabe(pf("A")(...a), pf("B")(...b), pf("C")(...c), pf("A'")(...a2)), PKT("B'", 0), PKT("C'", 2)],
      loesung: [...b2, ...c2],
      fehler: [
        [(w) => paar(w, 0, minus(b, v)) || paar(w, 2, minus(c, v)), "Du hast in die Gegenrichtung verschoben. Der Vektor führt von A nach A': Spitze minus Fuß."],
        [(w) => paar(w, 0, c2) && paar(w, 2, b2), "Du hast B' und C' vertauscht."],
        [(w) => paar(w, 0, v), "Das ist der Verschiebungsvektor. Addiere ihn noch zu den Koordinaten von B."],
      ],
      tipps: ["Ein Punkt und sein Bildpunkt sind bekannt. Was verraten sie über die Verschiebung?",
        `Berechne zuerst ${pfeil("AA'")} (Spitze minus Fuß). Addiere diesen Vektor zu B und zu C.`,
        `${pf("A")(10, 2)}, ${pf("A'")(7.5, 9)}: ${V} = ${vek(-2.5, 7)}. Aus ${pf("B")(12, 1)} wird B'(12 + (−2,5)|1 + 7) = ${pf("B'")(9.5, 8)}`],
    };
  },
};

// ---------- Feld, WPFG I: Vektoren addieren ----------
const REGEL_SUMME = `Addiere die x-Koordinaten und die y-Koordinaten: ${vek("a<sub>x</sub>", "a<sub>y</sub>")} ⊕ ${vek("b<sub>x</sub>", "b<sub>y</sub>")} = ${vek("a<sub>x</sub> + b<sub>x</sub>", "a<sub>y</sub> + b<sub>y</sub>")}.`;

const addieren = {
  1() {
    const a = [nichtNull(-9, 9), nichtNull(-9, 9)], b = [nichtNull(-9, 9), nichtNull(-9, 9)], s = plus(a, b);
    return {
      auftrag: "Addiere die Vektoren.",
      zeilen: [`${vek(...a)} ⊕ ${vek(...b)} = ${VEKFELD(0)}`],
      loesung: s,
      fehler: [
        [(w) => paar(w, 0, minus(a, b)), "Du hast subtrahiert. Das Zeichen ⊕ steht für die Addition von Vektoren."],
        [(w) => paar(w, 0, [a[0] + a[1], b[0] + b[1]]), "Du hast innerhalb der Vektoren gerechnet. Addiere oben mit oben und unten mit unten."],
        [(w) => paar(w, 0, [a[0] * b[0], a[1] * b[1]]), "Du hast multipliziert. Hier werden die Koordinaten addiert."],
        [(w) => paar(w, 0, [s[1], s[0]]), VERTAUSCHT],
      ],
      tipps: ["Welcher Weg ergibt sich insgesamt in x-Richtung, welcher in y-Richtung?", REGEL_SUMME,
        `${vek(12, -5)} ⊕ ${vek(-4, 11)} = ${vek("12 + (−4)", "−5 + 11")} = ${vek(8, 6)}`],
    };
  },
  2() {
    const p = [ganz(-6, 6), ganz(-6, 6)], a = [nichtNull(-8, 8), nichtNull(-8, 8)], b = [nichtNull(-8, 8), nichtNull(-8, 8)], s = plus(a, b), q = plus(p, s);
    if (!s[0] || !s[1]) return null;
    return {
      auftrag: "A wird zuerst mit dem ersten, dann mit dem zweiten Vektor verschoben. Ersetze beides durch eine Verschiebung und berechne A'.",
      zeilen: [angabe(pf("A")(...p), `${pfeil("v<sub>1</sub>")} = ${vek(...a)}`, `${pfeil("v<sub>2</sub>")} = ${vek(...b)}`), `${V} = ${VEKFELD(0)}`, PKT("A'", 2)],
      loesung: [...s, ...q],
      fehler: [
        [(w) => paar(w, 0, minus(a, b)) || paar(w, 0, minus(b, a)), "Du hast die Vektoren subtrahiert. Nacheinander verschieben heißt addieren."],
        [(w) => paar(w, 0, q), "Das ist schon der Bildpunkt. Gesucht ist zuerst der Summenvektor, noch ohne den Punkt A."],
        [(w) => paar(w, 2, plus(p, a)) || paar(w, 2, plus(p, b)), "Das ist nur eine der beiden Verschiebungen. Verschiebe A mit dem Summenvektor."],
        [(w) => paar(w, 2, minus(p, s)), "Du hast in die Gegenrichtung verschoben. Addiere den Summenvektor zu A."],
      ],
      tipps: ["Welche einzelne Verschiebung führt direkt von A nach A'?", `${REGEL_SUMME} Verschiebe A mit diesem Summenvektor.`,
        `${vek(9, 2)} ⊕ ${vek(-3, -10)} = ${vek(6, -8)}. Aus ${pf("B")(1, 11)} wird ${pf("B'")(7, 3)}`],
    };
  },
  3() {
    const a = [nichtNull(-9, 9, halbe), nichtNull(-9, 9, halbe)], v = [nichtNull(-9, 9, halbe), nichtNull(-9, 9, halbe)], s = plus(a, v), vorn = Math.random() < 0.5;
    if ([...a, ...s].filter((n) => !Number.isInteger(n)).length < 2) return null;
    return {
      auftrag: "Bestimme den fehlenden Vektor.",
      zeilen: [vorn ? `${VEKFELD(0)} ⊕ ${vek(...a)} = ${vek(...s)}` : `${vek(...a)} ⊕ ${VEKFELD(0)} = ${vek(...s)}`],
      loesung: v,
      fehler: [
        [(w) => paar(w, 0, plus(s, a)), "Du hast den bekannten Vektor zum Summenvektor addiert. Prüfe: Bekannter Vektor plus gesuchter Vektor muss den Summenvektor ergeben."],
        [(w) => paar(w, 0, minus(a, s)), "Alle Vorzeichen sind umgekehrt. Rechne Summenvektor minus bekannter Vektor."],
        [(w) => paar(w, 0, [v[1], v[0]]), VERTAUSCHT],
      ],
      tipps: ["Was musst du zur bekannten Koordinate addieren, damit die Koordinate des Summenvektors herauskommt?",
        "Rechne oben und unten getrennt: Koordinate des Summenvektors minus Koordinate des bekannten Vektors.",
        `${vek(12, -1.5)} ⊕ ${vek("?", "?")} = ${vek(10.5, 11)}: ${vek("10,5 − 12", "11 − (−1,5)")} = ${vek(-1.5, 12.5)}`],
    };
  },
};

// ---------- Feld, WPFG II/III: Gegenvektor und Umkehrabbildung ----------
const gegenvektor = {
  1() {
    const mitBild = Math.random() < 0.8, v = [ganz(-9, 9), ganz(-9, 9)];    // Bilder passen oft nicht ins Gitter
    if (v[0] === 0 || v[1] === 0) return null;
    const p = [ganz(-4, 4), ganz(-4, 4)], q = plus(p, v);
    if (mitBild && !imBereich([q], 4)) return null;
    return {
      variante: mitBild ? "bild" : "zahl",
      auftrag: mitBild ? "Gib die Koordinaten des Gegenvektors zum eingezeichneten Vektor an." : "Gib den Gegenvektor an.",
      ...(mitBild && { bild: gitter({ pfeile: [{ von: p, nach: q, name: "v" }] }), daten: [p, q].join() }),
      zeilen: [...(mitBild ? [] : [`${V} = ${vek(...v)}`]), `Gegenvektor: ${VEKFELD(0)}`],
      loesung: [-v[0], -v[1]],
      fehler: [
        [(w) => paar(w, 0, v), "Das ist der Vektor selbst. Der Gegenvektor zeigt in die entgegengesetzte Richtung."],
        [(w) => paar(w, 0, [v[0], -v[1]]) || paar(w, 0, [-v[0], v[1]]), "Beim Gegenvektor ändern sich beide Vorzeichen."],
        [(w) => paar(w, 0, [v[1], v[0]]) || paar(w, 0, [-v[1], -v[0]]), "Die Koordinaten behalten ihren Platz. Nur die Vorzeichen ändern sich."],
      ],
      tipps: ["Wie kommst du genau denselben Weg zurück?", REGEL_GEGEN, `Zu ${vek(12, -11)} gehört der Gegenvektor ${vek(-12, 11)}`],
    };
  },
  2() {
    const p = [ganz(-9, 9), ganz(-9, 9)], q = [ganz(-9, 9), ganz(-9, 9)], v = minus(q, p), g = [-v[0], -v[1]];
    if (!v[0] || !v[1]) return null;
    return {
      auftrag: "Berechne die Koordinaten des Vektors und gib den Gegenvektor an.",
      zeilen: [angabe(`${pf("P")(...p)} ${ABB(V)} ${pf("P'")(...q)}`), `${V} = ${VEKFELD(0)}`, `Gegenvektor: ${VEKFELD(2)}`],
      loesung: [...v, ...g],
      fehler: [
        [(w) => paar(w, 0, g) && paar(w, 2, v), "Du hast Vektor und Gegenvektor vertauscht. Der Vektor führt von P nach P'."],
        [(w) => paar(w, 0, g), "Du hast Fuß minus Spitze gerechnet. Rechne Spitze minus Fuß."],
        [(w) => (p[0] < 0 && gleich(w[0], q[0] + p[0])) || (p[1] < 0 && gleich(w[1], q[1] + p[1])), "Eine Koordinate von P ist negativ. Beim Abziehen wird aus Minus und Minus ein Plus."],
        [(w) => paar(w, 0, v) && !paar(w, 2, g), "Der Vektor stimmt. Beim Gegenvektor ändern sich beide Vorzeichen."],
      ],
      tipps: ["In welche Richtung führt der Vektor, in welche der Gegenvektor?", `${SPITZE_FUSS} ${REGEL_GEGEN}`,
        `${pf("Q")(-10, 3)}, ${pf("Q'")(1, -4)}: ${V} = ${vek("1 − (−10)", "−4 − 3")} = ${vek(11, -7)}, Gegenvektor ${vek(-11, 7)}`],
    };
  },
  3() {
    const a = [halbe(-6, 6), halbe(-6, 6)], v = [nichtNull(-7, 7), nichtNull(-7, 7)], c = [halbe(-6, 6), halbe(-6, 6)], a2 = plus(a, v), c2 = plus(c, v), g = [-v[0], -v[1]];
    if ([...a, ...c].every(Number.isInteger) || (a[0] === c[0] && a[1] === c[1])) return null;
    return {
      auftrag: "Das Dreieck ABC wurde auf das Dreieck A'B'C' verschoben. Mache die Verschiebung rückgängig und berechne den Urpunkt C.",
      zeilen: [angabe(pf("A")(...a), pf("A'")(...a2), pf("C'")(...c2)), `Gegenvektor: ${VEKFELD(0)}`, PKT("C", 2)],
      loesung: [...g, ...c],
      fehler: [
        [(w) => paar(w, 0, v), "Das ist der Vektor von A nach A'. Der Gegenvektor führt von A' nach A."],
        [(w) => paar(w, 2, plus(c2, v)), "Du hast C' noch einmal weiter verschoben. Zurück geht es mit dem Gegenvektor."],
        [(w) => paar(w, 0, g) && !paar(w, 2, c), "Der Gegenvektor stimmt. Addiere ihn zu den Koordinaten von C'."],
      ],
      tipps: ["Welcher Pfeil führt vom Bildpunkt A' zurück zum Urpunkt A?", "Der Gegenvektor ist der Vektor von A' nach A. Addiere ihn zu C'.",
        `${pf("A")(10, 1)}, ${pf("A'")(2, 4)}: Gegenvektor ${vek("10 − 2", "1 − 4")} = ${vek(8, -3)}. Aus ${pf("C'")(-1.5, 9)} wird ${pf("C")(6.5, 6)}`],
    };
  },
};

// ---------- Mühle: Parallelogramme ----------
const REGEL_PARALLELOGRAMM = `Im Parallelogramm ABCD gehören ${pfeil("AB")} und ${pfeil("DC")} zum selben Vektor, ebenso ${pfeil("BC")} und ${pfeil("AD")}.`;
const zufallsParallelogramm = (n) => {
  const a = [ganz(-n, n), ganz(-n, n)], b = [ganz(-n, n), ganz(-n, n)], c = [ganz(-n, n), ganz(-n, n)], d = minus(plus(a, c), b);
  return imBereich([d], n) && det(minus(b, a), minus(c, b)) >= 6 ? [a, b, c, d] : null;
};

const parallelogramm = {
  1() {
    const orte = zufallsParallelogramm(4);
    if (!orte) return null;
    const [a, b, c, d] = orte;
    return {
      auftrag: "Ergänze zum Parallelogramm ABCD. Gib die Koordinaten von D an.",
      bild: gitter({ figuren: [{ ecken: [a, b, c], offen: true, klasse: "offen" }], punkte: ecken("ABC", [a, b, c]) }),
      daten: orte.join(),
      zeilen: [PKT("D", 0)],
      loesung: d,
      fehler: [
        [(w) => paar(w, 0, minus(plus(a, b), c)) || paar(w, 0, minus(plus(b, c), a)), "Das gibt auch ein Parallelogramm, aber die Eckpunkte stehen in falscher Reihenfolge. D liegt zwischen C und A."],
        [(w) => paar(w, 0, [d[1], d[0]]), VERTAUSCHT],
      ],
      tipps: ["Welche Seiten sind im Parallelogramm parallel und gleich lang?", `${REGEL_PARALLELOGRAMM} Verschiebe also A so, wie es von B nach C geht.`,
        `Geht es von B nach C 1 nach links und 7 nach oben, dann liegt D von ${pf("A")(9, 2)} aus bei ${pf("D")(8, 9)}`],
    };
  },
  2() {
    const orte = zufallsParallelogramm(9);
    if (!orte) return null;
    const f = aus([1, 2, 3, 3]), [vor, gegen, nach] = [3, 2, 1].map((k) => orte[(f + k) % 4]), namen = [..."ABCD"], N = (k) => namen[(f + k) % 4];
    return {
      variante: namen[f],
      auftrag: `Die Punkte sind Eckpunkte des Parallelogramms ABCD. Berechne die Koordinaten von ${namen[f]}.`,
      zeilen: [angabe(...namen.map((n, i) => (i === f ? null : pf(n)(...orte[i]))).filter(Boolean)), PKT(namen[f], 0)],
      loesung: orte[f],
      fehler: [
        [(w) => paar(w, 0, minus(plus(vor, gegen), nach)) || paar(w, 0, minus(plus(nach, gegen), vor)), "Achte auf die Reihenfolge der Eckpunkte: A, B, C, D gegen den Uhrzeigersinn. Eine Skizze hilft."],
        [(w) => paar(w, 0, minus(gegen, vor)) || paar(w, 0, minus(gegen, nach)), `Das sind die Koordinaten eines Vektors. Addiere sie noch zu einem Eckpunkt.`],
      ],
      tipps: ["Zeichne eine Skizze. Welche Seiten sind parallel und gleich lang?",
        `${REGEL_PARALLELOGRAMM} Verschiebe ${N(3)} so, wie es von ${N(2)} nach ${N(1)} geht.`,
        `Gegeben ${pf("A")(10, 1)}, ${pf("B")(15, 3)}, ${pf("C")(12, 8)}: ${pfeil("BC")} = ${vek(-3, 5)}, also ist D(10 + (−3)|1 + 5) = ${pf("D")(7, 6)}`],
    };
  },
  3() {
    const a = [halbe(-6, 6), halbe(-6, 6)], u = [nichtNull(-7, 7, halbe), nichtNull(-7, 7, halbe)], v = [nichtNull(-7, 7, halbe), nichtNull(-7, 7, halbe)];
    if (det(u, v) < 6 || [...a, ...u, ...v].filter((n) => !Number.isInteger(n)).length < 2) return null;
    const c = plus(plus(a, u), v), d = plus(a, v);
    return {
      auftrag: "Berechne die Koordinaten der Eckpunkte C und D des Parallelogramms ABCD.",
      zeilen: [angabe(pf("A")(...a), `${pfeil("AB")} = ${vek(...u)}`, `${pfeil("BC")} = ${vek(...v)}`), PKT("C", 0), PKT("D", 2)],
      loesung: [...c, ...d],
      fehler: [
        [(w) => paar(w, 0, plus(a, u)), "Das ist der Eckpunkt B. Von dort geht es noch mit dem zweiten Vektor weiter zu C."],
        [(w) => paar(w, 0, d), "Du bist von A aus gestartet. Der zweite Vektor beginnt bei B."],
        [(w) => paar(w, 0, c) && paar(w, 2, minus(a, v)), "C stimmt. Der Pfeil von A nach D zeigt in dieselbe Richtung wie der von B nach C."],
        [(w) => paar(w, 0, c) && !paar(w, 2, d), "C stimmt. Welcher Vektor führt von A nach D?"],
      ],
      tipps: ["Zeichne eine Skizze. Auf welchem Weg kommst du von A nach C, auf welchem nach D?",
        `Verschiebe A mit ${pfeil("AB")} auf B und B mit ${pfeil("BC")} auf C. Weil ${pfeil("AD")} = ${pfeil("BC")} gilt, kommst du von A direkt zu D.`,
        `${pf("A")(10, 1.5)}, ${pfeil("AB")} = ${vek(8, 1)}, ${pfeil("BC")} = ${vek(-2, 6)}: ${pf("B")(18, 2.5)}, ${pf("C")(16, 8.5)}, ${pf("D")(8, 7.5)}`],
    };
  },
};

// ---------- Bäckerei: Mittelpunkt einer Strecke ----------
const REGEL_MITTE = `Addiere die Koordinaten der Endpunkte und teile durch 2: M(${bruch("x<sub>A</sub> + x<sub>B</sub>", 2)}<i class="strich">|</i>${bruch("y<sub>A</sub> + y<sub>B</sub>", 2)}).`;

function mitteAus(a, b, [n1, n2], tipp3) {
  const m = plus(a, b).map((n) => n / 2);
  return {
    auftrag: `Berechne die Koordinaten des Mittelpunkts M der Strecke ${n1}${n2}.`,
    zeilen: [angabe(pf(n1)(...a), pf(n2)(...b)), PKT("M", 0)],
    loesung: m,
    fehler: [
      [(w) => paar(w, 0, plus(a, b)), "Du hast addiert, aber noch nicht durch 2 geteilt."],
      [(w) => paar(w, 0, minus(b, a).map((n) => n / 2)) || paar(w, 0, minus(a, b).map((n) => n / 2)), "Du hast subtrahiert. Für den Mittelpunkt werden die Koordinaten addiert und dann halbiert."],
      [(w) => paar(w, 0, [m[1], m[0]]), VERTAUSCHT],
      [(w) => gleich(w[0], m[0]) !== gleich(w[1], m[1]) && paar(w.map(Math.abs), 0, m.map(Math.abs)), "Eine Koordinate hat das falsche Vorzeichen. Achte beim Addieren auf negative Zahlen."],
    ],
    tipps: ["Welche Zahl liegt genau in der Mitte zwischen den beiden x-Koordinaten?", REGEL_MITTE, tipp3],
  };
}

const mittelpunkt = {
  1() {
    const a = [ganz(-9, 9), ganz(-9, 9)], b = [ganz(-9, 9), ganz(-9, 9)], s = plus(a, b);
    if (s.some((n) => n % 2) || a[0] === b[0] || a[1] === b[1] || !s[0]) return null;
    return mitteAus(a, b, "AB", `${pf("C")(-12, 3)}, ${pf("D")(2, 11)}: M((−12 + 2) : 2|(3 + 11) : 2) = ${pf("M")(-5, 7)}`);
  },
  2() {
    const a = [halbe(-9, 9), halbe(-9, 9)], b = [halbe(-9, 9), halbe(-9, 9)], s = plus(a, b);
    if ([...a, ...b].filter((n) => !Number.isInteger(n)).length < 2 || a[0] === b[0] || a[1] === b[1] || !s[0] || !s[1]) return null;
    return mitteAus(a, b, aus(["AB", "PQ", "CD"]), `${pf("R")(-12.5, 10)}, ${pf("S")(3, 4)}: M((−12,5 + 3) : 2|(10 + 4) : 2) = ${pf("M")(-4.75, 7)}`);
  },
  3() {
    const a = [ganz(-9, 9), ganz(-9, 9)], m = [halbe(-7, 7), halbe(-7, 7)], b = minus([2 * m[0], 2 * m[1]], a);
    if (m.every(Number.isInteger) || a[0] === m[0] || a[1] === m[1] || !imBereich([b], 15)) return null;
    return {
      auftrag: "M ist der Mittelpunkt der Strecke AB. Berechne die Koordinaten von B.",
      zeilen: [angabe(pf("A")(...a), pf("M")(...m)), PKT("B", 0)],
      loesung: b,
      fehler: [
        [(w) => paar(w, 0, plus(a, m).map((n) => n / 2)), "Du hast den Mittelpunkt von A und M berechnet. M liegt aber in der Mitte, gesucht ist der andere Endpunkt."],
        [(w) => paar(w, 0, minus(m, a)), "Das ist der Vektor von A nach M. Addiere ihn noch zu M."],
        [(w) => paar(w, 0, minus([2 * a[0], 2 * a[1]], m)), "Du bist von M aus über A hinausgegangen. B liegt auf der anderen Seite von M."],
      ],
      tipps: ["M liegt genau in der Mitte. Welcher Weg führt von A nach M, und wie geht es weiter?",
        `Setze in die Mittelpunktsformel ein: x<sub>M</sub> = ${bruch("x<sub>A</sub> + x<sub>B</sub>", 2)}. Oder verschiebe M noch einmal mit ${pfeil("AM")}.`,
        `${pf("A")(10, -3)}, ${pf("M")(6.5, 1)}: 6,5 = (10 + x) : 2, also x = 13 − 10 = 3. 1 = (−3 + y) : 2, also y = 2 + 3 = 5. ${pf("B")(3, 5)}`],
    };
  },
};

// ---------- Turm: Flächeninhalt mit Determinanten ----------
const DET = determinante("a<sub>x</sub>", "b<sub>x</sub>", "a<sub>y</sub>", "b<sub>y</sub>");
const REGEL_DET = `${DET} = a<sub>x</sub> · b<sub>y</sub> − a<sub>y</sub> · b<sub>x</sub>. Beim Parallelogramm ist das der Flächeninhalt, beim Dreieck die Hälfte davon.`;
const HALB = bruch(1, 2);

// Zufälliges konvexes Vieleck gegen den Uhrzeigersinn
function vieleck(n) {
  const start = ganz(0, 359), orte = Array.from({ length: n }, (_, i) => {
    const w = ((start + (360 / n) * i + ganz(-14, 14)) * Math.PI) / 180, r = ganz(32, 50) / 10;
    return [Math.round(Math.cos(w) * r), Math.round(Math.sin(w) * r)];
  });
  const konvex = orte.every((p, i) => det(minus(orte[(i + 1) % n], p), minus(orte[(i + 2) % n], orte[(i + 1) % n])) > 0);
  return konvex && imBereich(orte, 4) ? orte : null;
}

function zerlegen(n) {
  const orte = vieleck(n);
  if (!orte) return null;
  const namen = "ABCDE".slice(0, n), [a, ...rest] = orte;
  const teile = rest.slice(1).map((p, i) => det(minus(rest[i], a), minus(p, a)) / 2), summe = teile.reduce((x, y) => x + y, 0);
  if (new Set(teile).size < teile.length) return null;
  return {
    variante: `ecken${n}`,
    auftrag: `Das ${n === 4 ? "Viereck" : "Fünfeck"} ${namen} ist in Dreiecke zerlegt. Berechne die Flächeninhalte mithilfe von Determinanten.`,
    bild: gitter({ figuren: [{ ecken: orte }], strecken: rest.slice(1, -1).map((p) => [a, p]), punkte: ecken(namen, orte) }),
    daten: orte.join(),
    zeilen: [...teile.map((_, i) => `<span class="klein">A<sub>${namen[0]}${namen[i + 1]}${namen[i + 2]}</sub> = {${i}} FE</span>`), `<span class="klein">A<sub>${namen}</sub> = {${teile.length}} FE</span>`],
    loesung: [...teile, summe],
    fehler: [
      [(w) => teile.some((t, i) => gleich(w[i], 2 * t)), `Du hast den Flächeninhalt des Parallelogramms berechnet. Beim Dreieck kommt noch der Faktor ${HALB} dazu.`],
      [(w) => teile.some((t, i) => gleich(w[i], -t)), "Ein Flächeninhalt ist nie negativ. Tausche die Reihenfolge der Pfeile: gegen den Uhrzeigersinn."],
      [(w) => teile.every((t, i) => gleich(w[i], t)) && !gleich(w.at(-1), summe), "Die Dreiecke stimmen. Addiere ihre Flächeninhalte noch einmal."],
    ],
    tipps: [`Alle Dreiecke haben den Eckpunkt A gemeinsam. Welche zwei Pfeile von A aus spannen jeweils ein Dreieck auf?`,
      `${REGEL_DET} Addiere am Ende die Flächeninhalte aller Dreiecke.`,
      `Pfeile ${vek(6, 1)} und ${vek(2, 7)}: A = ${HALB} · (6 · 7 − 1 · 2) FE = 20 FE. Pfeile ${vek(2, 7)} und ${vek(-3, 6)}: A = ${HALB} · (2 · 6 − 7 · (−3)) FE = 16,5 FE. Zusammen 36,5 FE`],
  };
}

const flaeche = {
  1() {
    const a = [nichtNull(-7, 7), ganz(-7, 7)], b = [ganz(-7, 7), nichtNull(-7, 7)], d = det(a, b);
    if (d < 5 || d > 60 || !a[1] || !b[0]) return null;
    return {
      auftrag: "Die Pfeile AB und AD spannen das Parallelogramm ABCD auf. Berechne seinen Flächeninhalt.",
      zeilen: [angabe(`${pfeil("AB")} = ${vek(...a)}`, `${pfeil("AD")} = ${vek(...b)}`), `A = ${determinante(a[0], b[0], a[1], b[1])} FE = {0} FE`],
      loesung: [d],
      fehler: [
        [(w) => w[0] === -d, "Ein Flächeninhalt ist nie negativ. Beginne beim Multiplizieren links oben."],
        [(w) => gleich(w[0], d / 2), `Der Faktor ${HALB} gehört zum Dreieck. Hier ist das ganze Parallelogramm gesucht.`],
        [(w) => w[0] === a[0] * b[1] + a[1] * b[0], "Du hast die beiden Produkte addiert. Bei der Determinante wird das zweite vom ersten abgezogen."],
        [(w) => Math.abs(w[0]) === Math.abs(a[0] * a[1] - b[0] * b[1]) || Math.abs(w[0]) === Math.abs(a[0] * b[0] - a[1] * b[1]), "Multipliziere über Kreuz: links oben mit rechts unten, links unten mit rechts oben."],
      ],
      tipps: ["In welcher Reihenfolge werden die vier Zahlen der Determinante multipliziert?", `Multipliziere über Kreuz und subtrahiere: ${DET} = a<sub>x</sub> · b<sub>y</sub> − a<sub>y</sub> · b<sub>x</sub>.`,
        `${determinante(8, -3, 2, 9)} = 8 · 9 − 2 · (−3) = 72 + 6 = 78`],
    };
  },
  2() {
    const orte = [0, 1, 2].map(() => [ganz(-4, 4), ganz(-4, 4)]), [a, b, c] = orte, u = minus(b, a), v = minus(c, a), d = det(u, v);
    if (d < 6 || [...u, ...v].filter((n) => !n).length) return null;
    return {
      auftrag: "Berechne den Flächeninhalt des Dreiecks ABC mithilfe einer Determinante.",
      bild: gitter({ figuren: [{ ecken: orte }], pfeile: [{ von: a, nach: b }, { von: a, nach: c }], punkte: ecken("ABC", orte) }),
      daten: orte.join(),
      zeilen: [`<span class="klein">${pfeil("AB")} = ${VEKFELD(0)}</span>`, `<span class="klein">${pfeil("AC")} = ${VEKFELD(2)}</span>`, `<span class="klein">A = {4} FE</span>`],
      loesung: [...u, ...v, d / 2],
      fehler: [
        [(w) => paar(w, 0, [-u[0], -u[1]]) || paar(w, 2, [-v[0], -v[1]]), "Ein Pfeil zeigt in die Gegenrichtung. Beide Pfeile beginnen bei A: Spitze minus Fuß."],
        [(w) => paar(w, 0, v) && paar(w, 2, u), "Du hast die beiden Pfeile vertauscht."],
        [(w) => gleich(w[4], d), `Das ist der Flächeninhalt des Parallelogramms. Beim Dreieck kommt noch der Faktor ${HALB} dazu.`],
        [(w) => gleich(w[4], -d / 2), "Ein Flächeninhalt ist nie negativ. Tausche die Reihenfolge in der Determinante: gegen den Uhrzeigersinn."],
        [(w) => gleich(Math.abs(w[4]), Math.abs(u[0] * v[1] + u[1] * v[0]) / 2), "Du hast die beiden Produkte addiert. Bei der Determinante wird subtrahiert."],
      ],
      tipps: ["Welche zwei Pfeile mit dem Fußpunkt A spannen das Dreieck auf?", `A = ${HALB} · ${DET} FE mit ${pfeil("a")} = ${pfeil("AB")} und ${pfeil("b")} = ${pfeil("AC")}. ${DET} = a<sub>x</sub> · b<sub>y</sub> − a<sub>y</sub> · b<sub>x</sub>.`,
        `${pfeil("AB")} = ${vek(9, 1)}, ${pfeil("AC")} = ${vek(-2, 8)}: A = ${HALB} · (9 · 8 − 1 · (−2)) FE = ${HALB} · 74 FE = 37 FE`],
    };
  },
};
const flaecheI = { ...flaeche, 3: () => zerlegen(aus([4, 5])) }, flaecheII = { ...flaeche, 3: () => zerlegen(4) };

// ---------- Nahkampf: Winkel an parallelen Geraden ----------
// Lage 0 bis 3 an jeder Kreuzung, siehe parallelen() in zeichnung.js. Kreuzung 0 liegt oben.
const ARTEN = {
  Stufenwinkel: { lagen: [[0, 0], [1, 1], [2, 2], [3, 3]], gleich: true },
  Wechselwinkel: { lagen: [[2, 0], [3, 1]], gleich: true },
  Ergänzungswinkel: { lagen: [[2, 1], [3, 0]], gleich: false },
};
const REGEL_WINKEL = "An parallelen Geraden haben Stufenwinkel (F-Winkel) und Wechselwinkel (Z-Winkel) gleiches Maß. Ergänzungswinkel (E-Winkel) ergeben zusammen 180°.";
const BUCHSTABEN = ["α", "β", "γ", "δ", "ε", "φ"];
const massVon = (theta, lage) => (lage % 2 ? 180 - theta : theta);
const schraeg = () => { let w; do w = ganz(38, 142); while (Math.abs(w - 90) < 8); return w; };
const winkelbild = (theta, winkel) => ({
  bild: parallelen({ mass: theta, drehung: ganz(-9, 9), winkel }),
  daten: [theta, ...winkel.map((w) => `${w.kreuzung}${w.lage}${w.text}`)].join(),
});
const PARALLEL = angabe("g ∥ h");
const beispielWinkel = {
  Stufenwinkel: "Stufenwinkel zu 23° an parallelen Geraden: ebenfalls 23°",
  Wechselwinkel: "Wechselwinkel zu 157° an parallelen Geraden: ebenfalls 157°",
  Ergänzungswinkel: "Ergänzungswinkel zu 157° an parallelen Geraden: 180° − 157° = 23°",
};

const parallelwinkel = {
  1() {
    const theta = schraeg(), art = aus(Object.keys(ARTEN)), [oben, unten] = aus(ARTEN[art].lagen), name = aus(BUCHSTABEN), tausch = Math.random() < 0.5;
    const gegeben = massVon(theta, tausch ? unten : oben), gesucht = massVon(theta, tausch ? oben : unten);
    return {
      variante: art,
      auftrag: `Bestimme das Maß des Winkels ${name}.`,
      ...winkelbild(theta, [{ kreuzung: 0, lage: oben, text: tausch ? name : `${gegeben}°`, klasse: tausch ? "gesucht" : "" },
        { kreuzung: 1, lage: unten, text: tausch ? `${gegeben}°` : name, klasse: tausch ? "" : "gesucht" }]),
      zeilen: [PARALLEL, `${name} = {0}°`],
      loesung: [gesucht],
      fehler: [
        [(w) => w[0] === 180 - gesucht, ARTEN[art].gleich ? `Das ist ein ${art}. An parallelen Geraden hat er gleiches Maß.` : "Das sind Ergänzungswinkel. Sie liegen auf derselben Seite zwischen den Parallelen und ergeben zusammen 180°."],
        [(w) => w[0] === 360 - gegeben, "Hier geht es nicht um den Vollwinkel. Suche ein F, ein Z oder ein E in der Zeichnung."],
      ],
      tipps: ["Findest du in der Zeichnung ein F, ein Z oder ein E?", REGEL_WINKEL, beispielWinkel[art]],
    };
  },
  2() {
    const theta = schraeg(), name = aus(BUCHSTABEN);
    if (Math.random() < 0.5) {
      const art = aus(Object.keys(ARTEN)), [oben, unten] = aus(ARTEN[art].lagen), x = massVon(theta, oben), y = 180 - x, gleichesMass = ARTEN[art].gleich;
      const antwort = (wert, grund, fehler) => ({ html: `${name} = ${wert}°, da ${grund}`, ...(fehler && { fehler }) });
      const andere = art === "Stufenwinkel" ? "Wechselwinkel" : "Stufenwinkel";
      const lageText = { Stufenwinkel: "Beide Winkel liegen an ihrer Kreuzung an der gleichen Stelle.", Wechselwinkel: "Die Winkel liegen zwischen den Parallelen auf verschiedenen Seiten.", Ergänzungswinkel: "Die Winkel liegen zwischen den Parallelen auf derselben Seite." }[art];
      return {
        variante: "begruendung",
        auftrag: `Bestimme das Maß von ${name}. Wähle die Antwort mit der richtigen Begründung.`,
        ...winkelbild(theta, [{ kreuzung: 0, lage: oben, text: `${x}°` }, { kreuzung: 1, lage: unten, text: name, klasse: "gesucht" }]),
        zeilen: [PARALLEL],
        wahl: mischen(gleichesMass ? [
          antwort(x, art),
          antwort(x, andere, `Das Maß stimmt, die Begründung nicht. ${lageText}`),
          antwort(y, "Ergänzungswinkel", `Ergänzungswinkel liegen zwischen den Parallelen auf derselben Seite. Das ist hier nicht so.`),
          antwort(y, art, `Die Winkelart stimmt. Aber ${art} an parallelen Geraden haben gleiches Maß.`),
        ] : [
          antwort(y, art),
          antwort(x, "Stufenwinkel", `Stufenwinkel liegen an der gleichen Stelle der Kreuzung. ${lageText}`),
          antwort(x, "Wechselwinkel", `Wechselwinkel liegen auf verschiedenen Seiten der schneidenden Geraden. ${lageText}`),
          antwort(x, art, "Die Winkelart stimmt. Ergänzungswinkel ergeben aber zusammen 180°."),
        ]),
        fehler: [],
        tipps: ["Beschreibe die Lage: Liegen die Winkel auf derselben Seite der schneidenden Geraden? Liegen beide zwischen den Parallelen?", REGEL_WINKEL, beispielWinkel[art]],
      };
    }
    const [eins, zwei] = aus([["α", "β"], ["γ", "δ"], ["ε", "φ"]]), oben = ganz(0, 3), daneben = (oben + ganz(1, 3)) % 4, unten = ganz(0, 3);
    if (unten === oben) return null;    // sonst reicht für den zweiten Winkel ein einziger Schritt
    const x = massVon(theta, oben), a = massVon(theta, daneben), b = massVon(theta, unten), scheitel = (oben + 2) % 4 === daneben;
    return {
      variante: "schritte",
      auftrag: `Bestimme die Maße der Winkel ${eins} und ${zwei}.`,
      ...winkelbild(theta, [{ kreuzung: 0, lage: oben, text: `${x}°` }, { kreuzung: 0, lage: daneben, text: eins, klasse: "gesucht" }, { kreuzung: 1, lage: unten, text: zwei, klasse: "gesucht" }]),
      zeilen: [PARALLEL, `${eins} = {0}°`, `${zwei} = {1}°`],
      loesung: [a, b],
      fehler: [
        [(w) => w[0] === 180 - a, scheitel ? `Der gegebene Winkel und ${eins} sind Scheitelwinkel. Sie haben gleiches Maß.` : `Der gegebene Winkel und ${eins} sind Nebenwinkel. Sie ergeben zusammen 180°.`],
        [(w) => w[0] === a && w[1] === 180 - b, `${eins} stimmt. Suche für ${zwei} einen Stufenwinkel an der oberen Kreuzung und vergleiche.`],
      ],
      tipps: [`Beginne an der oberen Kreuzung. Wie liegen der gegebene Winkel und ${eins} zueinander?`,
        `Scheitelwinkel haben gleiches Maß, Nebenwinkel ergeben zusammen 180°. ${REGEL_WINKEL}`,
        "Gegeben 157°: Der Nebenwinkel misst 180° − 157° = 23°. Der Stufenwinkel zum Nebenwinkel misst dann ebenfalls 23°"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const [k, m] = aus([[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 7], [4, 5], [3, 7], [2, 1], [3, 1], [5, 1], [3, 2], [5, 4], [7, 3]]), a = 180 / (k + m);
      const [oben, unten] = aus(ARTEN.Ergänzungswinkel.lagen), theta = oben === 2 ? k * a : 180 - k * a, name = aus(["α", "β", "φ"]), T = (n) => (n === 1 ? name : `${n}${name}`);
      const gross = Math.max(k, m);
      if (theta < 28 || theta > 152) return null;
      return {
        variante: "term",
        auftrag: `Berechne ${name} und das Maß des größeren Winkels.`,
        ...winkelbild(theta, [{ kreuzung: 0, lage: oben, text: T(k) }, { kreuzung: 1, lage: unten, text: T(m) }]),
        zeilen: [PARALLEL, `${name} = {0}°`, `${T(gross)} = {1}°`],
        loesung: [a, gross * a],
        fehler: [
          [(w) => gleich(w[0], 360 / (k + m)), "Du hast mit 360° gerechnet. Ergänzungswinkel ergeben zusammen 180°."],
          [(w) => k !== m && gleich(w[0], 180 / Math.abs(k - m)), `Die Winkel werden addiert: ${T(k)} + ${T(m)} = 180°.`],
          [(w) => gleich(w[0], a) && !gleich(w[1], gross * a), `${name} stimmt. Setze den Wert in ${T(gross)} ein.`],
          [(w) => gleich(w[0], 90), "Die Winkel sind nicht gleich groß. Zusammen ergeben sie 180°."],
        ],
        tipps: ["Welche Winkelart ist das, und welche Gleichung gilt für die beiden Winkel?", `Ergänzungswinkel an parallelen Geraden ergeben zusammen 180°. Stelle damit eine Gleichung für ${name} auf.`,
          "8γ + γ = 180°, also 9γ = 180° und γ = 20°. Der größere Winkel misst 8 · 20° = 160°"],
      };
    }
    const theta = ganz(40, 140), art = aus(Object.keys(ARTEN)), [oben, unten] = aus(ARTEN[art].lagen), parallel = Math.random() < 0.5;
    const nach = aus([0, 0.5]), x = massVon(theta, oben) + nach, soll = ARTEN[art].gleich ? x : 180 - x, y = parallel ? soll : soll + aus([-2, -1, 1, 2]);
    if (Math.abs(theta - 90) < 6) return null;
    const erfuellt = ARTEN[art].gleich ? `die ${art} gleiches Maß haben` : "die Ergänzungswinkel zusammen 180° ergeben";
    const verletzt = ARTEN[art].gleich ? `die ${art} nicht gleiches Maß haben` : "die Ergänzungswinkel zusammen nicht 180° ergeben";
    const falscheRegel = ARTEN[art].gleich ? ["g ∦ h, da die Winkel zusammen nicht 180° ergeben", `Auf 180° kommt es bei Ergänzungswinkeln an. Hier siehst du ${art}.`]
      : ["g ∦ h, da die Winkel nicht gleiches Maß haben", "Gleiches Maß brauchen Stufen- und Wechselwinkel. Hier siehst du Ergänzungswinkel."];
    const nachrechnen = ARTEN[art].gleich ? `Vergleiche genau: ${zahl(x)}° und ${zahl(y)}°.` : `Rechne nach: ${zahl(x)}° + ${zahl(y)}° = ${zahl(x + y)}°.`;
    if (!ARTEN[art].gleich && x === y) return null;
    if (ARTEN[art].gleich && gleich(x + y, 180)) return null;
    return {
      variante: "parallel",
      auftrag: "Sind die Geraden g und h parallel? Wähle die richtige Begründung. Die Skizze ist nicht maßstabsgetreu.",
      ...winkelbild(theta, [{ kreuzung: 0, lage: oben, text: `${zahl(x)}°` }, { kreuzung: 1, lage: unten, text: `${zahl(y)}°` }]),
      zeilen: [],
      wahl: mischen([
        { html: `g ∥ h, da ${erfuellt}`, ...(!parallel && { fehler: nachrechnen }) },
        { html: `g ∦ h, da ${verletzt}`, ...(parallel && { fehler: nachrechnen }) },
        { html: falscheRegel[0], fehler: falscheRegel[1] },
        { html: "g ∥ h, da man es an der Skizze sieht", fehler: "Eine Skizze ist keine Begründung. Verwende die Winkelmaße." },
      ]),
      fehler: [],
      tipps: ["Welche Winkelart ist markiert? Was müsste für die Maße gelten, wenn g und h parallel wären?",
        "Umgekehrt gilt: Haben Stufenwinkel oder Wechselwinkel gleiches Maß oder ergeben Ergänzungswinkel zusammen 180°, dann sind die Geraden parallel. Sonst nicht.",
        ARTEN[art].gleich ? `${art} mit 23° und 24° haben nicht gleiches Maß. Also sind die Geraden nicht parallel` : "Ergänzungswinkel mit 23° und 156° ergeben zusammen 179°. Also sind die Geraden nicht parallel"],
    };
  },
};

// ---------- Fernkampf: Winkel in Figuren ----------
const SUMME3 = "Im Dreieck ergeben die Maße der Innenwinkel zusammen 180°: α + β + γ = 180°.";
const SUMME4 = "Im Viereck ergeben die Maße der Innenwinkel zusammen 360°: α + β + γ + δ = 360°.";
const AUSSEN = "Außenwinkelsatz: Ein Außenwinkel ist so groß wie die beiden nicht anliegenden Innenwinkel zusammen, γ' = α + β.";
const GRIECHISCH = ["α", "β", "γ", "δ"];
const wort = { 5: "Fünfeck", 6: "Sechseck", 7: "Siebeneck", 8: "Achteck", 9: "Neuneck", 10: "Zehneck", 12: "Zwölfeck", 15: "15-Eck", 18: "18-Eck", 20: "20-Eck" };

function viereckTerm() {
  const k = aus([2, 3, 4]), d = ganz(28, 80), c = k * d, rest = 360 - c - d, a = ganz(60, 125), b = rest - a;
  if (c > 145 || b < 50 || b > 140 || a === b) return null;
  return {
    variante: "viereck",
    auftrag: `Im Viereck ABCD ist γ ${{ 2: "doppelt", 3: "dreimal", 4: "viermal" }[k]} so groß wie δ. Berechne γ und δ.`,
    bild: figur({ winkel: [a, b, c, d], texte: [`${a}°`, `${b}°`, "γ", "δ"], klassen: ["", "", "gesucht", "gesucht"] }),
    daten: [a, b, c, d].join(),
    zeilen: ["γ = {0}°", "δ = {1}°"],
    loesung: [c, d],
    fehler: [
      [(w) => w[0] === d && w[1] === c, "Du hast γ und δ vertauscht. Welcher der beiden Winkel ist größer?"],
      [(w) => gleich(w[0], rest / 2) && gleich(w[1], rest / 2), `Zusammen stimmt es. γ ist aber ${k}-mal so groß wie δ.`],
      [(w) => gleich(w[1], rest / k), `γ und δ sind zusammen ${k + 1}-mal so groß wie δ, nicht ${k}-mal.`],
      [(w) => a + b < 180 && gleich(w[0] + w[1], 180 - a - b), "Du hast mit 180° gerechnet. Im Viereck beträgt die Summe 360°."],
      [(w) => gleich(w[0] + w[1], rest) && !gleich(w[0], c), `Die Summe stimmt. Prüfe, ob γ genau ${k}-mal so groß ist wie δ.`],
    ],
    tipps: ["Wie viel Grad bleiben für γ und δ zusammen übrig?", `${SUMME4} Setze für γ den Term ${k}δ ein.`,
      "α = 100°, β = 60°, γ = 7δ: 7δ + δ = 200°, also 8δ = 200°, δ = 25° und γ = 175°"],
  };
}

function vieleckSumme() {
  const n = aus([5, 6, 8, 9, 10, 12, 15, 18, 20]), s = (n - 2) * 180;
  if (Math.random() < 0.5) {
    return {
      variante: "ecken",
      auftrag: "Bestimme die Anzahl der Ecken.",
      frage: `Die Maße der Innenwinkel eines Vielecks ergeben zusammen ${zahl(s)}°.`,
      zeilen: ["n = {0}"],
      loesung: [n],
      fehler: [
        [(w) => w[0] === n - 2, "Das ist die Anzahl der Dreiecke. Ein Vieleck hat zwei Ecken mehr als Dreiecke in der Zerlegung."],
        [(w) => gleich(w[0], s / 360), "Du hast durch 360° geteilt. Jedes Dreieck der Zerlegung trägt 180° bei."],
      ],
      tipps: ["In wie viele Dreiecke lässt sich das Vieleck von einer Ecke aus zerlegen?", "Winkelsumme im Vieleck mit n Ecken: (n − 2) · 180°.", "(n − 2) · 180° = 900°, also n − 2 = 900 : 180 = 5 und n = 7"],
    };
  }
  return {
    variante: "regelmaessig",
    auftrag: "Berechne die Summe der Innenwinkelmaße und das Maß eines Innenwinkels.",
    frage: `Ein regelmäßiges ${wort[n]} hat ${n} gleich große Innenwinkel.`,
    zeilen: ["Summe: {0}°", "Ein Innenwinkel: {1}°"],
    loesung: [s, s / n],
    fehler: [
      [(w) => w[0] === n * 180, `Ein Vieleck mit ${n} Ecken lässt sich von einer Ecke aus in ${n - 2} Dreiecke zerlegen, nicht in ${n}.`],
      [(w) => w[0] === 360, "360° gilt für das Viereck. Zerlege dieses Vieleck in Dreiecke."],
      [(w) => w[0] === s && gleich(w[1], s / (n - 2)), `Teile die Summe durch die Anzahl der Winkel. Das sind ${n}.`],
    ],
    tipps: ["In wie viele Dreiecke lässt sich das Vieleck von einer Ecke aus zerlegen?", "Winkelsumme im Vieleck mit n Ecken: (n − 2) · 180°. Im regelmäßigen Vieleck sind alle n Winkel gleich groß.",
      "24-Eck: (24 − 2) · 180° = 3960°, ein Innenwinkel misst 3960° : 24 = 165°"],
  };
}

function winkelsatzBegruenden() {
  const art = aus(["aussen", "viereck", "vieleck"]);
  if (art === "aussen") {
    const a = ganz(38, 75), b = ganz(38, 75);
    return {
      variante: "beweis",
      auftrag: "Warum gilt im Dreieck γ' = α + β? Wähle die richtige Begründung.",
      bild: figur({ winkel: [a, b, 180 - a - b], texte: ["α", "β", "γ"], aussen: { text: "γ'", klasse: "gesucht" } }),
      daten: `aussen${a},${b}`,
      zeilen: [],
      wahl: mischen([
        { html: "γ + γ' = 180° und γ + α + β = 180°" },
        { html: "γ' ist Wechselwinkel zu α und zu β", fehler: "Ein Winkel kann nicht zugleich zu zwei verschieden großen Winkeln Wechselwinkel sein." },
        { html: "γ' ist immer ein stumpfer Winkel", fehler: "Das stimmt nicht immer und erklärt die Summe nicht. Ist γ stumpf, dann ist γ' spitz." },
        { html: "γ + γ' = 360° und α + β = 180°", fehler: "γ und γ' sind Nebenwinkel. Zusammen ergeben sie 180°." },
      ]),
      fehler: [],
      tipps: ["Was weißt du über γ und γ' zusammen, was über α, β und γ zusammen?", `γ und γ' sind Nebenwinkel. ${SUMME3}`, "γ = 70°: γ' = 180° − 70° = 110°, und auch α + β = 180° − 70° = 110°"],
    };
  }
  const n = art === "viereck" ? 4 : aus([5, 6, 7, 8, 9, 10]), name = n === 4 ? "Viereck" : wort[n];
  return {
    variante: "beweis",
    auftrag: `Warum beträgt die Summe der Innenwinkelmaße im ${name} ${zahl((n - 2) * 180)}°? Wähle die richtige Begründung.`,
    zeilen: [],
    wahl: mischen([
      { html: `Von einer Ecke aus entstehen ${n - 2} Dreiecke mit je 180°` },
      { html: `Jede der ${n} Ecken hat ${zahl(((n - 2) * 180) / n)}°`, fehler: "Das gilt nur, wenn alle Winkel gleich groß sind. Die Winkelsumme gilt aber für jedes solche Vieleck." },
      { html: `Es gibt ${n} Seiten, also ${n} Dreiecke mit je 180°`, fehler: `${n} · 180° = ${zahl(n * 180)}°. Zähle die Dreiecke, die von einer Ecke aus entstehen.` },
      { html: `Je zwei Winkel ergeben zusammen 180°`, fehler: "Das gilt nur in besonderen Figuren und erklärt die Winkelsumme nicht." },
    ]),
    fehler: [],
    tipps: ["Zeichne von einer Ecke aus alle Diagonalen. Welche Figuren entstehen?", `${SUMME3} Zerlege das Vieleck in Dreiecke.`, "Elfeck: 11 − 2 = 9 Dreiecke, also 9 · 180° = 1620°"],
  };
}

const figurenwinkel = {
  1() {
    const a = ganz(28, 110), b = ganz(28, 110), c = 180 - a - b, w = [a, b, c], f = ganz(0, 2), [p, q] = w.filter((_, i) => i !== f);
    if (c < 28 || new Set(w).size < 3) return null;
    return {
      auftrag: `Berechne das Maß des Winkels ${GRIECHISCH[f]}.`,
      bild: figur({ winkel: w, texte: w.map((n, i) => (i === f ? GRIECHISCH[i] : `${n}°`)), klassen: w.map((_, i) => (i === f ? "gesucht" : "")) }),
      daten: w.join(),
      zeilen: [`${GRIECHISCH[f]} = {0}°`],
      loesung: [w[f]],
      fehler: [
        [(x) => x[0] === p + q, "Du hast die beiden Winkel addiert. Ziehe die Summe noch von 180° ab."],
        [(x) => x[0] === 360 - p - q, "360° gilt für das Viereck. Im Dreieck beträgt die Summe 180°."],
        [(x) => x[0] === 180 - p || x[0] === 180 - q, "Du hast nur einen der beiden Winkel abgezogen."],
        [(x) => x[0] === 90 - p || x[0] === 90 - q, "Mit 90° kannst du nur im rechtwinkligen Dreieck rechnen."],
      ],
      tipps: ["Was weißt du über die drei Innenwinkel eines Dreiecks zusammen?", SUMME3, "α = 25°, β = 15°: γ = 180° − 25° − 15° = 140°"],
    };
  },
  2() {
    if (Math.random() < 0.6) {
      const a = ganz(32, 88), b = ganz(32, 88), c = 180 - a - b, sucheAussen = Math.random() < 0.35;
      if (c < 35 || a === b || Math.abs(c - 90) < 3) return null;
      const e = a + b;
      return {
        variante: "aussen",
        auftrag: sucheAussen ? "Berechne das Maß des Außenwinkels γ'." : "Berechne das Maß des Winkels β.",
        bild: figur({ winkel: [a, b, c], texte: [`${a}°`, sucheAussen ? `${b}°` : "β", null], klassen: ["", sucheAussen ? "" : "gesucht"], aussen: { text: sucheAussen ? "γ'" : `${e}°`, klasse: sucheAussen ? "gesucht" : "" } }),
        daten: [a, b, sucheAussen].join(),
        zeilen: [sucheAussen ? "γ' = {0}°" : "β = {0}°"],
        loesung: [sucheAussen ? e : b],
        fehler: sucheAussen ? [
          [(w) => w[0] === c, "Das ist der Innenwinkel γ. Der Außenwinkel liegt daneben."],
          [(w) => w[0] === 360 - c, "Außenwinkel und Innenwinkel sind Nebenwinkel. Zusammen ergeben sie 180°."],
        ] : [
          [(w) => w[0] === 180 - a - e, `${e}° ist ein Außenwinkel. Er zählt nicht zu den Innenwinkeln.`],
          [(w) => w[0] === c, "Das ist der Innenwinkel γ. Rechne noch einen Schritt weiter."],
          [(w) => w[0] === 180 - a, "Du hast nur α abgezogen. Welche Rolle spielt der Außenwinkel?"],
          [(w) => w[0] === e + a, "Du hast addiert. Der Außenwinkel ist schon die Summe von α und β."],
        ],
        tipps: ["Welcher Winkel liegt außerhalb des Dreiecks? Wie hängt er mit den Innenwinkeln zusammen?", AUSSEN,
          sucheAussen ? "α = 25°, β = 95°: γ' = 25° + 95° = 120°" : "γ' = 120°, α = 25°: β = 120° − 25° = 95°"],
      };
    }
    const basis = ganz(32, 74), spitze = 180 - 2 * basis, sucheBasis = Math.random() < 0.5;
    if (basis === spitze) return null;
    return {
      variante: "gleichschenklig",
      auftrag: `Das Dreieck ABC ist gleichschenklig mit der Basis AB. Berechne ${sucheBasis ? "α" : "γ"}.`,
      bild: figur({ winkel: [basis, basis, spitze], texte: [sucheBasis ? "α" : `${basis}°`, null, sucheBasis ? `${spitze}°` : "γ"], klassen: [sucheBasis ? "gesucht" : "", "", sucheBasis ? "" : "gesucht"], gleich: true }),
      daten: [basis, sucheBasis].join(),
      zeilen: [sucheBasis ? "α = {0}°" : "γ = {0}°"],
      loesung: [sucheBasis ? basis : spitze],
      fehler: sucheBasis ? [
        [(w) => w[0] === 180 - spitze, "Das sind beide Basiswinkel zusammen. Teile noch durch 2."],
        [(w) => w[0] === spitze, "Gleich groß sind die beiden Winkel an der Basis, also α und β."],
        [(w) => w[0] === 180 - 2 * spitze, "Der gegebene Winkel liegt an der Spitze. Er kommt nur einmal vor."],
      ] : [
        [(w) => w[0] === 180 - basis, "Es gibt zwei Basiswinkel. Ziehe beide von 180° ab."],
        [(w) => w[0] === basis, "Gleich groß sind die beiden Winkel an der Basis, also α und β."],
        [(w) => gleich(w[0], (180 - basis) / 2), "Der gegebene Winkel ist ein Basiswinkel. β ist genauso groß."],
      ],
      tipps: ["Welche beiden Winkel sind im gleichschenkligen Dreieck gleich groß?", `Die Basiswinkel haben gleiches Maß: α = β. ${SUMME3}`,
        sucheBasis ? "γ = 130°: α = (180° − 130°) : 2 = 25°" : "α = 25°: γ = 180° − 2 · 25° = 130°"],
    };
  },
};
const figurenwinkelI = { ...figurenwinkel, 3: () => aus([viereckTerm, vieleckSumme, vieleckSumme, winkelsatzBegruenden].map((f) => () => passend(f)))() };
const figurenwinkelII = { ...figurenwinkel, 3: viereckTerm };

// ---------- Ausbauten: Vermischte Übungen ----------
const RICHTIG = {
  1: ["Eine Strecke und ihre Bildstrecke sind gleich lang.", "Ein Winkel und sein Bildwinkel haben gleiches Maß.", "Eine Gerade und ihre Bildgerade sind parallel.", "Figur und Bildfigur haben den gleichen Flächeninhalt.", "Alle Verschiebungspfeile sind parallel, gleich lang und gleich gerichtet."],
  2: ["Es gibt keinen Fixpunkt.", "Geraden in Verschiebungsrichtung sind Fixgeraden.", "Figur und Bildfigur haben den gleichen Umlaufsinn.", "Zu jedem Bildpunkt gibt es genau einen Urpunkt.", "Ein Kreis wird auf einen Kreis mit gleichem Radius abgebildet."],
};
const FALSCH = {
  1: [["Die Bildfigur ist größer als die Figur.", "Die Parallelverschiebung ist eine Kongruenzabbildung. Größe und Form bleiben gleich."],
    ["Die Bildfigur ist gegenüber der Figur gedreht.", "Beim Verschieben wird nicht gedreht. Jede Gerade bleibt parallel zu ihrer Bildgeraden."],
    ["Jeder Punkt wird unterschiedlich weit verschoben.", "Alle Punkte werden gleich weit in dieselbe Richtung verschoben."],
    ["Eine Gerade und ihre Bildgerade stehen senkrecht aufeinander.", "Gerade und Bildgerade sind parallel."],
    ["Die Winkelmaße verdoppeln sich.", "Die Parallelverschiebung ist winkeltreu. Alle Maße bleiben gleich."]],
  2: [["Es gibt genau einen Fixpunkt.", "Jeder Punkt wird verschoben. Kein Punkt bleibt an seinem Platz."],
    ["Alle Geraden sind Fixgeraden.", "Nur Geraden in Verschiebungsrichtung werden auf sich selbst abgebildet."],
    ["Der Umlaufsinn kehrt sich um.", "Das passiert bei der Achsenspiegelung. Beim Verschieben bleibt der Umlaufsinn gleich."],
    ["Auf einer Fixgeraden liegen nur Fixpunkte.", "Die Gerade bleibt als Ganzes gleich, aber ihre Punkte rutschen auf ihr weiter."],
    ["Zwei Urpunkte können denselben Bildpunkt haben.", "Verschiedene Punkte bleiben verschieden, weil alle gleich verschoben werden."]],
};
const eigenschaften = (stufe) => () => ({
  variante: "eigenschaften",
  auftrag: "Welche Aussage stimmt bei einer Parallelverschiebung?",
  zeilen: [],
  wahl: mischen([{ html: aus(RICHTIG[stufe]) }, ...mischen(FALSCH[stufe]).slice(0, 3).map(([html, fehler]) => ({ html, fehler }))]),
  fehler: [],
  tipps: stufe === 1 ? ["Stell dir vor, du schiebst eine Schablone, ohne sie zu drehen. Was ändert sich, was bleibt gleich?",
    "Die Parallelverschiebung ist längentreu, winkeltreu, kreistreu und geradentreu. Sie ist eine Kongruenzabbildung.", "Ein Rechteck mit 4 cm und 7 cm hat nach dem Verschieben wieder die Seitenlängen 4 cm und 7 cm."]
    : ["Was passiert mit einem einzelnen Punkt, was mit einer Geraden als Ganzes?",
      "Fixpunkte werden auf sich selbst abgebildet, Fixgeraden ebenso als ganze Gerade. Ur- und Bildfigur haben denselben Umlaufsinn.", `Bei ${vek(3, 0)} wird die x-Achse auf sich selbst abgebildet. Jeder ihrer Punkte rutscht aber um 3 nach rechts.`],
});

function gleicherVektor() {
  const v = [nichtNull(-3, 3), nichtNull(-3, 3)];
  if (Math.abs(v[0]) === Math.abs(v[1])) return null;
  const arten = mischen([
    [v, null], [[-v[0], -v[1]], "Dieser Pfeil ist parallel und gleich lang, zeigt aber in die Gegenrichtung."],
    [[v[1], v[0]], "Dieser Pfeil hat eine andere Richtung. Vergleiche die Wege in x-Richtung und in y-Richtung."],
    [aus([[v[0], -v[1]], [-v[0], v[1]]]), "Dieser Pfeil ist gleich lang, aber nicht parallel."],
  ]);
  const pfeile = [], belegt = [];
  for (const w of [v, ...arten.map((a) => a[0])]) {
    const von = [ganz(-5, 5), ganz(-5, 5)], nach = plus(von, w), mitte = plus(von, nach).map((n) => n / 2);
    if (!imBereich([nach]) || belegt.some((b) => Math.hypot(b[0] - mitte[0], b[1] - mitte[1]) < 3.1)) return null;
    belegt.push(mitte);
    pfeile.push({ von, nach });
  }
  const namen = ["v", "a", "b", "c", "d"];
  pfeile.forEach((p, i) => Object.assign(p, { name: namen[i], klasse: i ? "neben" : "" }));
  return {
    variante: "vertreter",
    auftrag: "Welcher Pfeil gehört zum selben Vektor wie der rote Pfeil v?",
    bild: gitter({ pfeile }),
    daten: pfeile.map((p) => [p.von, p.nach].join()).join(),
    zeilen: [],
    wahl: arten.map(([, fehler], i) => ({ html: pfeil(namen[i + 1]), ...(fehler && { fehler }) })),
    fehler: [],
    tipps: ["Worin müssen zwei Pfeile übereinstimmen, damit sie zum selben Vektor gehören?", "Pfeile desselben Vektors sind parallel, gleich lang und gleich gerichtet. Ihre Koordinaten stimmen überein.",
      `Ein Pfeil von (0|0) nach (7|1) und ein Pfeil von (2|3) nach (9|4) haben beide die Koordinaten ${vek(7, 1)}.`],
  };
}

function abbildungPruefen() {
  const [a, b, c] = [0, 1, 2].map(() => [ganz(-7, 7), ganz(-7, 7)]), v = [nichtNull(-6, 6), nichtNull(-6, 6)], falsch = aus([null, 1, 2]);
  if (Math.abs(det(minus(b, a), minus(c, a))) < 8) return null;
  const bilder = [a, b, c].map((p, i) => (i === falsch ? plus(plus(p, v), aus([[1, 0], [0, 1], [-1, 0], [0, -1]])) : plus(p, v)));
  const vektor = (i) => vek(...minus(bilder[i], [a, b, c][i])), N = "ABC", name = (i) => pfeil(`${N[i]}${N[i]}'`);
  const nein = (i) => ({ html: `Nein, ${name(i)} passt nicht zu den anderen`, ...(falsch !== i && { fehler: `Rechne nach: ${name(0)} = ${vektor(0)} und ${name(i)} = ${vektor(i)}.` }) });
  return {
    variante: "pruefen",
    auftrag: "Ist das Dreieck A'B'C' durch Parallelverschiebung aus dem Dreieck ABC entstanden?",
    zeilen: [angabe(...[a, b, c].map((p, i) => pf(N[i])(...p))), angabe(...bilder.map((p, i) => pf(`${N[i]}'`)(...p)))],
    wahl: mischen([
      { html: "Ja, alle drei Pfeile haben gleiche Koordinaten", ...(falsch !== null && { fehler: `Vergleiche ${name(0)} = ${vektor(0)} und ${name(falsch ?? 1)} = ${vektor(falsch ?? 1)}.` }) }, nein(1), nein(2),
      { html: "Das lässt sich ohne Zeichnung nicht entscheiden", fehler: `Du kannst es berechnen: Vergleiche die Koordinaten von ${name(0)}, ${name(1)} und ${name(2)}.` },
    ]),
    fehler: [],
    tipps: ["Was gilt bei einer Parallelverschiebung für die Pfeile von jedem Eckpunkt zu seinem Bildpunkt?", `Berechne ${name(0)}, ${name(1)} und ${name(2)} mit Spitze minus Fuß. Nur wenn alle drei übereinstimmen, ist es eine Parallelverschiebung.`,
      `${pfeil("PP'")} = ${vek(8, 9)}, ${pfeil("QQ'")} = ${vek(8, 9)}, ${pfeil("RR'")} = ${vek(8, 10)}: keine Parallelverschiebung, weil der dritte Pfeil abweicht.`],
  };
}

function schiebenUndFlaeche() {
  const [a, b, c] = [0, 1, 2].map(() => [ganz(-7, 7), ganz(-7, 7)]), v = [nichtNull(-6, 6), nichtNull(-6, 6)], a2 = plus(a, v), c2 = plus(c, v), d = det(minus(b, a), minus(c, a));
  if (d < 8 || d > 90) return null;
  return {
    variante: "flaeche",
    auftrag: "Das Dreieck ABC wird durch Parallelverschiebung auf A'B'C' abgebildet. Berechne den Urpunkt C und den Flächeninhalt des Dreiecks ABC.",
    zeilen: [angabe(pf("A")(...a), pf("B")(...b), pf("A'")(...a2), pf("C'")(...c2)), PKT("C", 0), "A = {2} FE"],
    loesung: [...c, d / 2],
    fehler: [
      [(w) => paar(w, 0, plus(c2, v)), "Du hast C' noch einmal weiter verschoben. Zurück zum Urpunkt geht es mit dem Gegenvektor."],
      [(w) => paar(w, 0, c) && gleich(w[2], d), `C stimmt. Beim Dreieck kommt vor die Determinante der Faktor ${HALB}.`],
      [(w) => paar(w, 0, c) && gleich(w[2], -d / 2), "C stimmt. Ein Flächeninhalt ist nie negativ, tausche die Reihenfolge der Pfeile."],
      [(w) => paar(w, 0, c) && !gleich(w[2], d / 2), `C stimmt. Berechne jetzt ${pfeil("AB")} und ${pfeil("AC")} und daraus die Determinante.`],
    ],
    tipps: ["Welcher Vektor bringt A' zurück nach A? Was macht er mit C'?", `Addiere den Gegenvektor zu C'. Danach gilt: A = ${HALB} · ${DET} FE mit ${pfeil("a")} = ${pfeil("AB")} und ${pfeil("b")} = ${pfeil("AC")}.`,
      `${pf("A")(8, 0)}, ${pf("B")(12, 1)}, ${pf("A'")(10, 5)}, ${pf("C'")(11, 9)}: Gegenvektor ${vek(-2, -5)}, ${pf("C")(9, 4)}. A = ${HALB} · (4 · 4 − 1 · 1) FE = 7,5 FE`],
  };
}

// Mischt eigene Aufgabenarten mit denen der übrigen Typen
const EIGENE = { 1: [eigenschaften(1)], 2: [eigenschaften(2), gleicherVektor], 3: [eigenschaften(2), abbildungPruefen, schiebenUndFlaeche] };
const vermischt = (typen) => Object.fromEntries([1, 2, 3].map((stufe) => [stufe, () => {
  if (Math.random() < [0, 0.4, 0.45, 0.6][stufe]) return passend(aus(EIGENE[stufe]));
  const [name, typ] = aus(Object.entries(typen)), a = passend(typ.stufen[stufe]);
  return { ...a, variante: `${name}-${a.variante ?? ""}` };
}]));

const typen = (gruppe) => {
  const eins = gruppe === "I", einzeln = {
    holzfaeller: { titel: "Vektorkoordinaten", stufen: vektoren },
    steinbruch: { titel: "Bildpunkt und Urpunkt", stufen: bildpunkt },
    feld: eins ? { titel: "Vektoren addieren", stufen: addieren } : { titel: "Gegenvektor und Umkehrabbildung", stufen: gegenvektor },
    muehle: { titel: "Parallelogramme", stufen: parallelogramm },
    baeckerei: { titel: "Mittelpunkt einer Strecke", stufen: mittelpunkt },
    turm: { titel: "Flächeninhalt mit Determinanten", stufen: eins ? flaecheI : flaecheII },
    wache: { titel: "Winkel an parallelen Geraden", stufen: parallelwinkel },
    werfer: { titel: "Winkel in Figuren", stufen: eins ? figurenwinkelI : figurenwinkelII },
  };
  return { ...einzeln, ausbau: { titel: "Vermischte Übungen", gemischt: true, stufen: vermischt(einzeln) } };
};
const FERTIG = { I: typen("I"), "II/III": typen("II/III") };
export const typenFuer = (gruppe) => FERTIG[gruppe] ?? FERTIG.I;
