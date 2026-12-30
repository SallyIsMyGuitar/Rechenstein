// Aufgabenvorlagen zum Lernbereich „Daten und Zufall“ (Klasse 10, WPFG I und II/III, inhaltsgleich).
// Mehrstufige Zufallsexperimente mit Baumdiagramm und Pfadregeln. Brüche dürfen ungekürzt eingegeben werden.
import { ganz, aus, mischen, zahl, bruch } from "./satz.js";
import { auswahl, bei, einordnen, rund, themaTypen } from "./vorlagen.js";
import { r1, schrift, svg } from "./zeichnung.js";
import { alsBruch, BRUCHFELD, gerundet, kuerzen } from "./zehn.js";

const REGEL_M = "Multiplikationsregel: Die Wahrscheinlichkeiten entlang eines Pfades werden multipliziert.";
const REGEL_A = "Additionsregel: Gehören mehrere Pfade zu einem Ereignis, werden ihre Wahrscheinlichkeiten addiert.";
const REGEL_G = "Gegenereignis: P(mindestens eins) = 1 − P(keins)";
const nur = (z, n, fehler) => fehler.filter((f) => f && f[1] !== 0 && f[0] * n !== z * f[1]);
const mitBruch = (z, n, irrtum, rest) => alsBruch({ zeilen: [`P(E) = ${BRUCHFELD}`], ...rest, z, n, irrtum: nur(z, n, irrtum) });
const kugeln = (r, b) => `In einem Gefäß liegen ${r} rote und ${b} blaue Kugeln.`;
const ZIEHEN = { true: "Die erste Kugel wird wieder zurückgelegt.", false: "Die erste Kugel wird nicht zurückgelegt." };
const F = ["rot", "blau"];

// Baumdiagramm mit zwei Stufen zu je zwei Ästen. p: Beschriftung der sechs Äste (oben, unten, dann die zweite Stufe)
function pfadbaum(p, namen = F, zweite = namen) {
  const h = 230, X = [18, 140, 268], Y1 = [62, 168], Y2 = [30, 94, 136, 200], teile = [], feld = (x, y, t) => `<rect class="baumfeld" x="${x - 26}" y="${y - 12}" width="52" height="24" rx="5"/>${schrift(x, y + 5, t, "skala gross")}`;
  const ast = (x, y, u, v, t, oben) => `<path class="gerade" d="M${x} ${y}L${u} ${v}"/>${schrift((x + u) / 2, (y + v) / 2 + (oben ? -7 : 17), t, "skala gross")}`;
  Y1.forEach((y, i) => { teile.push(ast(X[0], 115, X[1] - 26, y, p[i], i === 0)); [0, 1].forEach((j) => teile.push(ast(X[1] + 26, y, X[2] - 26, Y2[2 * i + j], p[2 + 2 * i + j], j === 0))); });
  Y1.forEach((y, i) => { teile.push(feld(X[1], y, namen[i])); [0, 1].forEach((j) => teile.push(feld(X[2], Y2[2 * i + j], zweite[j]))); });
  return svg(310, h, "winkelbild", `Baumdiagramm mit zwei Stufen, Äste: ${p.join(", ")}`, teile.join("") + `<circle class="punkt" cx="${r1(X[0])}" cy="115" r="4"/>`);
}
const q = (z, n) => `${z}/${n}`;
// Äste beim Ziehen aus r roten und b blauen Kugeln
const aeste = (r, b, mit) => { const n = r + b, m = mit ? n : n - 1; return [[r, n], [b, n], [mit ? r : r - 1, m], [b, m], [r, m], [mit ? b : b - 1, m]]; };

// ---------- Holzfäller: Multiplikationsregel ----------
const pfad = {
  1() {
    const r = ganz(2, 7), b = ganz(2, 7), n = r + b, [i, j] = [ganz(0, 1), ganz(0, 1)], k = [r, b];
    if (r === b) return null;
    return mitBruch(k[i] * k[j], n * n, [[k[i] + k[j], n, "Entlang eines Pfades wird multipliziert, nicht addiert."], [k[i], n, "Das ist nur die erste Ziehung."], [k[i] * k[j], n, "Auch die Nenner werden multipliziert."], [k[i] * k[j], n * (n - 1), "Die Kugel wird zurückgelegt. Der Nenner bleibt gleich."]], {
      variante: `${i}${j}`, auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `${kugeln(r, b)} Es wird zweimal gezogen. ${ZIEHEN.true} E: erst ${F[i]}, dann ${F[j]}`, daten: [r, b, i, j].join(), bild: pfadbaum(aeste(r, b, true).map((a) => q(...a))),
      tipps: ["Suche den passenden Pfad im Baumdiagramm.", REGEL_M, `${bruch(3, 10)} und ${bruch(7, 10)}: P = ${bruch(21, 100)}`],
    });
  },
  2() {
    const n = aus([4, 5, 6, 8, 10]), g = ganz(1, n - 1), m = aus([2, 3]), [z, t] = aus([[1, `${m === 2 ? "zweimal" : "dreimal"} Gewinn`], [0, `${m === 2 ? "zweimal" : "dreimal"} kein Gewinn`]]), k = z ? g : n - g;
    if (2 * g === n) return null;
    return mitBruch(k ** m, n ** m, [[k * m, n, "Entlang eines Pfades wird multipliziert, nicht addiert."], [k, n, "Das gilt für eine einzelne Drehung."], [(n - k) ** m, n ** m, "Das ist die Wahrscheinlichkeit für das jeweils andere Feld."], [k ** m, n, "Auch der Nenner wird potenziert."]], {
      variante: `${z}${m}`, auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `Ein Glücksrad hat ${n} gleich große Felder, ${g} davon ${g === 1 ? "ist ein Gewinnfeld" : "sind Gewinnfelder"}. Es wird ${m === 2 ? "zweimal" : "dreimal"} gedreht. E: ${t}`,
      tipps: ["Wie groß ist die Wahrscheinlichkeit bei einer Drehung?", REGEL_M, `7 von 20 Feldern, zweimal Gewinn: ${bruch(7, 20)} · ${bruch(7, 20)} = ${bruch(49, 400)}`],
    });
  },
  3() {
    const [text, p, w] = aus([["Eine Maschine arbeitet in drei Schritten. Schritt 1 gelingt mit {a} %, Schritt 2 mit {b} %, Schritt 3 mit {c} %.", [80, 85, 90, 95, 98], "Alle drei Schritte gelingen."], ["Beim Biathlon trifft Lena im ersten Stand mit {a} %, im zweiten mit {b} %, im dritten mit {c} %.", [60, 70, 75, 80, 90], "Lena trifft dreimal."], ["Drei Ampeln zeigen unabhängig voneinander Grün: die erste mit {a} %, die zweite mit {b} %, die dritte mit {c} %.", [40, 50, 60, 70, 75], "Alle drei zeigen Grün."]]), [a, b, c] = [aus(p), aus(p), aus(p)], l = (a * b * c) / 1e4;
    return gerundet({
      auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", frage: `${text.replace("{a}", a).replace("{b}", b).replace("{c}", c)} E: ${w}`, zeilen: ["P(E) = {0} %"], werte: [l],
      irrtum: [[(a + b + c) / 3, "Der Mittelwert hilft hier nicht. Multipliziere entlang des Pfades."], [100 - l, "Das ist die Wahrscheinlichkeit des Gegenereignisses."], [(a * b) / 100, "Der dritte Schritt fehlt noch."], [l / 100, "Schreibe das Ergebnis noch in Prozent."]],
      tipps: ["Welcher Pfad gehört zu E? Schreibe die Prozentsätze als Dezimalzahlen.", REGEL_M, "30 %, 20 % und 10 %: 0,3 · 0,2 · 0,1 = 0,006 = 0,6 %"],
    });
  },
};

// ---------- Steinbruch: ohne Zurücklegen ----------
const ohne = {
  1() {
    const r = ganz(2, 7), b = ganz(2, 7), i = ganz(0, 1), j = ganz(0, 1), k = [r, b], n = r + b, z2 = i === j ? k[j] - 1 : k[j];
    return mitBruch(z2, n - 1, [[k[j], n, "Eine Kugel fehlt schon. Der Nenner wird um 1 kleiner."], [k[j], n - 1, "Eine Kugel dieser Farbe liegt nicht mehr im Gefäß."], [z2, n, "Es sind insgesamt nur noch weniger Kugeln im Gefäß."], [k[j] - 1, n - 1, "Von dieser Farbe wurde noch keine Kugel gezogen."]], {
      auftrag: `Die erste Kugel war ${F[i]}. Wie groß ist die Wahrscheinlichkeit, dass die zweite ${F[j]} ist?`, variante: i === j ? "gleich" : "anders", frage: `${kugeln(r, b)} ${ZIEHEN.false}`, zeilen: [`P = ${BRUCHFELD}`],
      tipps: ["Wie viele Kugeln liegen noch im Gefäß, wie viele davon passen?", "Ohne Zurücklegen sinkt die Gesamtzahl um 1. Bei der gezogenen Farbe sinkt auch deren Anzahl um 1.", `11 rote, 9 blaue, erst rot: P(rot) = ${bruch(10, 19)}, P(blau) = ${bruch(9, 19)}`],
    });
  },
  2() {
    const r = ganz(2, 7), b = ganz(2, 7), i = ganz(0, 1), j = ganz(0, 1), k = [r, b], n = r + b, z2 = i === j ? k[j] - 1 : k[j], p = aeste(r, b, false);
    return mitBruch(k[i] * z2, n * (n - 1), [[k[i] * k[j], n * n, "Das gilt mit Zurücklegen. Hier fehlt beim zweiten Zug eine Kugel."], [k[i] * k[j], n * (n - 1), "Beim zweiten Zug fehlt schon eine Kugel dieser Farbe."], [k[i] * z2, n * n, "Beim zweiten Zug ist auch die Gesamtzahl kleiner."], [k[i], n, "Das ist nur die erste Ziehung."]], {
      variante: `${i}${j}`, auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `${kugeln(r, b)} Es wird zweimal gezogen. ${ZIEHEN.false} E: erst ${F[i]}, dann ${F[j]}`, daten: [r, b, i, j].join(), bild: pfadbaum(p.map((a, m) => (m < 2 ? q(...a) : "?"))),
      tipps: ["Wie viele Kugeln sind beim zweiten Zug noch da?", `${REGEL_M} Ohne Zurücklegen ändern sich beim zweiten Zug die Anzahlen.`, `11 rote, 9 blaue, zweimal rot: ${bruch(11, 20)} · ${bruch(10, 19)} = ${bruch(110, 380)}`],
    });
  },
  3() {
    if (Math.random() < 0.35) {
      const n = ganz(5, 10), z = ganz(2, 3), N = n * (n - 1) * (z === 3 ? n - 2 : 1);
      return mitBruch(z === 3 ? 6 : 2, N, [[1, N, "Die Reihenfolge ist egal. Beim ersten Zug passen mehrere Kugeln."], [z ** z, n ** z, "Gezogene Kugeln kommen nicht zurück. Zähler und Nenner werden kleiner."], [z, n, "Das gilt nur für den ersten Zug."]], {
        variante: "lotto", auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `Bei einem kleinen Lotto liegen ${n} Kugeln mit den Zahlen 1 bis ${n} im Gefäß. ${z === 2 ? "Zwei" : "Drei"} davon werden ohne Zurücklegen gezogen. Mia hat ${z === 2 ? "zwei" : "drei"} Zahlen angekreuzt. E: Alle angekreuzten Zahlen werden gezogen.`,
        tipps: ["Wie viele passende Kugeln gibt es beim ersten Zug, wie viele beim zweiten?", `${REGEL_M} Zähler und Nenner werden bei jedem Zug um 1 kleiner.`, `4 aus 20: ${bruch(4, 20)} · ${bruch(3, 19)} · ${bruch(2, 18)} · ${bruch(1, 17)}`],
      });
    }
    const n = aus([10, 12, 15, 20, 25, 30]), k = ganz(3, Math.min(8, n - 3)), [t, was, ja, nein] = aus([["In einer Schachtel liegen {n} Lampen, {k} davon sind defekt.", "Lampen", "Alle drei sind defekt.", "Keine der drei ist defekt."], ["In einer Lostrommel sind {n} Lose, {k} davon sind Gewinne.", "Lose", "Alle drei gewinnen.", "Alle drei sind Nieten."], ["Von {n} Kindern einer Klasse haben {k} einen Hund.", "Kinder", "Alle drei haben einen Hund.", "Keines der drei hat einen Hund."]]), gut = Math.random() < 0.5, x = gut ? k : n - k, l = (100 * x * (x - 1) * (x - 2)) / (n * (n - 1) * (n - 2));
    if (l < 0.3) return null;
    return { variante: gut ? "ja" : "nein", ...gerundet({
      auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", frage: `${t.replace("{n}", n).replace("{k}", k)} Drei ${was} werden zufällig ausgewählt. E: ${gut ? ja : nein}`, zeilen: ["P(E) = {0} %"], werte: [l],
      irrtum: [[100 * (x / n) ** 3, "Das gilt mit Zurücklegen. Hier werden Zähler und Nenner jedes Mal um 1 kleiner."], [(100 * (n - x) * (n - x - 1) * (n - x - 2)) / (n * (n - 1) * (n - 2)), "Prüfe, nach welcher Gruppe gefragt ist."], [100 - l, "Das ist die Wahrscheinlichkeit des Gegenereignisses."], [(100 * x * (x - 1)) / (n * (n - 1)), "Es werden drei ausgewählt, nicht zwei."]],
      tipps: ["Wird etwas zurückgelegt? Wie ändern sich die Anzahlen?", `${REGEL_M} Zähler und Nenner werden bei jedem Zug um 1 kleiner.`, "10 von 40, dreimal: 10/40 · 9/39 · 8/38 ≈ 0,012 = 1,2 %"],
    }) };
  },
};

// ---------- Feld: Additionsregel ----------
const addieren = {
  1() {
    const a = aus([10, 20, 30, 40, 60, 70, 80]), b = aus([10, 20, 30, 40, 60, 70, 80]), c = aus([10, 20, 30, 40, 60, 70, 90]), l = rund((a * b + (100 - a) * c) / 100), p = [a, 100 - a, b, 100 - b, c, 100 - c].map((n) => `${n} %`);
    if (b === c) return null;
    return {
      auftrag: "Berechne die Wahrscheinlichkeit, dass auf der zweiten Stufe A eintritt, in Prozent.", daten: [a, b, c].join(), bild: pfadbaum(p, ["X", "Y"], ["A", "B"]), zeilen: ["P(A) = {0} %"], loesung: [l],
      fehler: [bei([rund((a * b) / 100)], "Es gibt zwei Pfade, die auf A enden. Einer fehlt noch."), bei([rund(((100 - a) * c) / 100)], "Es gibt zwei Pfade, die auf A enden. Einer fehlt noch."), bei([b + c], "Multipliziere zuerst entlang jedes Pfades."), bei([rund((b + c) / 2)], "Die Äste der ersten Stufe sind verschieden wahrscheinlich."), bei([rund(100 - l)], "Das ist die Wahrscheinlichkeit von B.")].filter(([f]) => !f([l])),
      tipps: ["Welche Pfade enden auf A?", `${REGEL_M} ${REGEL_A}`, "50 % und 4 %, dann 50 % und 8 %: 0,02 + 0,04 = 6 %"],
    };
  },
  2() {
    const r = ganz(2, 7), b = ganz(2, 7), mit = Math.random() < 0.5, n = r + b, N = n * (mit ? n : n - 1), z = 2 * r * b;
    return mitBruch(z, N, [[r * b, N, "Es gibt zwei Pfade: rot–blau und blau–rot."], [z, n * (mit ? n - 1 : n), mit ? "Die Kugel wird zurückgelegt. Der Nenner bleibt gleich." : "Ohne Zurücklegen wird der Nenner beim zweiten Zug kleiner."], [N - z, N, "Das ist die Wahrscheinlichkeit für zwei gleiche Farben."]], {
      variante: mit ? "mit" : "ohne", auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `${kugeln(r, b)} Es wird zweimal gezogen. ${ZIEHEN[mit]} E: Eine Kugel ist rot, eine ist blau.`,
      tipps: ["Die Reihenfolge ist nicht vorgegeben. Welche Pfade gehören zu E?", `${REGEL_M} ${REGEL_A}`, `11 rote, 9 blaue, mit Zurücklegen: ${bruch(99, 400)} + ${bruch(99, 400)} = ${bruch(198, 400)}`],
    });
  },
  3() {
    const r = ganz(2, 6), b = ganz(2, 6), g = ganz(1, 5), mit = Math.random() < 0.4, n = r + b + g, t = (k) => k * (mit ? k : k - 1), N = n * (mit ? n : n - 1), gl = t(r) + t(b) + t(g), gleich = Math.random() < 0.55, z = gleich ? gl : N - gl;
    return mitBruch(z, N, [[N - z, N, gleich ? "Das gilt für zwei verschiedene Farben." : "Das gilt für zwei gleiche Farben."], [t(r) + t(b), N, "Vergiss die gelben Kugeln nicht."], [t(r), N, "Das gilt nur für zweimal rot."], [r * r + b * b + g * g, n * n, "Das gilt mit Zurücklegen."], [r * (r - 1) + b * (b - 1) + g * (g - 1), n * (n - 1), "Das gilt ohne Zurücklegen."]], {
      variante: `${gleich}${mit}`, auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `In einem Gefäß liegen ${r} rote, ${b} blaue und ${g} gelbe Kugeln. Es wird zweimal gezogen. ${ZIEHEN[mit]} E: Beide Kugeln haben ${gleich ? "dieselbe Farbe" : "verschiedene Farben"}.`,
      tipps: [gleich ? "Welche drei Pfade gehören zu E?" : "Berechne zuerst das Gegenereignis: zwei gleiche Farben.", `${REGEL_M} ${REGEL_A}`, "10 rote, 9 blaue, 1 gelbe, mit Zurücklegen: (100 + 81 + 1) : 400 = 182/400 für dieselbe Farbe"],
    });
  },
};

// ---------- Mühle: Gegenereignis ----------
const GEGEN = [["mindestens eine Sechs", "keine Sechs"], ["keine rote Kugel", "mindestens eine rote Kugel"], ["alle drei Lose gewinnen", "mindestens ein Los ist eine Niete"], ["höchstens ein Treffer", "mindestens zwei Treffer"], ["mindestens zwei Treffer", "höchstens ein Treffer"], ["beide Kugeln haben dieselbe Farbe", "die Kugeln haben verschiedene Farben"], ["es fällt nur Zahl", "mindestens einmal fällt Wappen"], ["genau ein Gewinn bei zwei Losen", "kein Gewinn oder zwei Gewinne"]];
const gegenereignis = {
  1() {
    const [e, g] = aus(GEGEN), x = mischen(GEGEN.filter((l) => l[0] !== e && l[1] !== g && l[0] !== g).map((l) => l[1])).slice(0, 2);
    const nah = { "keine Sechs": "genau eine Sechs", "mindestens eine rote Kugel": "nur rote Kugeln", "mindestens ein Los ist eine Niete": "alle drei Lose sind Nieten", "mindestens zwei Treffer": "genau zwei Treffer", "höchstens ein Treffer": "kein Treffer", "die Kugeln haben verschiedene Farben": "beide Kugeln sind rot", "mindestens einmal fällt Wappen": "es fällt nur Wappen", "kein Gewinn oder zwei Gewinne": "zwei Gewinne" }[g];
    return auswahl({
      auftrag: "Welches ist das Gegenereignis?", frage: `E: ${e}`, richtig: g, falsch: [[nah, "Es fehlen Ergebnisse. Das Gegenereignis enthält alles, was nicht zu E gehört."], [x[0], "Dieses Ereignis passt nicht zu E. Achte auf die Wörter im Text."], [e, "Das ist E selbst."]],
      tipps: ["Welche Ergebnisse gehören nicht zu E?", "Ereignis und Gegenereignis ergeben zusammen alle Ergebnisse. P(E) + P(Gegenereignis) = 1", "E: „alle Lampen leuchten“. Gegenereignis: „mindestens eine Lampe leuchtet nicht“"],
    });
  },
  2() {
    const [n, k, t] = aus([[6, 1, "Ein Würfel wird zweimal geworfen. E: mindestens eine Sechs"], [2, 1, "Eine Münze wird dreimal geworfen. E: mindestens einmal Zahl"], [6, 2, "Ein Würfel wird zweimal geworfen. E: mindestens eine Zahl größer als 4"], ...[4, 5, 8, 10].map((m) => { const g = ganz(1, m - 1); return [m, g, `Ein Glücksrad hat ${m} gleich große Felder, davon ${g} mit Gewinn. Es wird zweimal gedreht. E: mindestens ein Gewinn`]; })]), m = n === 2 ? 3 : 2, z = n ** m - (n - k) ** m;
    return mitBruch(z, n ** m, [[(n - k) ** m, n ** m, "Das ist das Gegenereignis. Subtrahiere es noch von 1."], [m * k, n, "Einfach addieren geht nicht: Mehrere Erfolge werden sonst doppelt gezählt."], [k ** m, n ** m, "Das gilt nur, wenn es jedes Mal klappt."], [m * k * (n - k) ** (m - 1), n ** m, "Das gilt für genau einmal. Mindestens einmal umfasst mehr."]], {
      auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: t, tipps: ["Was ist das Gegenereignis zu „mindestens eins“?", `${REGEL_G}. ${REGEL_M}`, `Drei von zehn Feldern gewinnen, zweimal drehen: 1 − ${bruch(49, 100)} = ${bruch(51, 100)}`],
    });
  },
  3() {
    const p = aus([5, 8, 10, 12, 15, 20, 25, 30]), n = ganz(3, 6), l = 100 * (1 - (1 - p / 100) ** n), [t, e] = aus([["{p} % der Gäste bestellen ohne Fleisch. {n} Bestellungen werden zufällig ausgewählt.", "Mindestens eine ist ohne Fleisch."], ["{p} % aller Lose gewinnen. Mia kauft {n} Lose aus einer sehr großen Trommel.", "Mindestens ein Los gewinnt."], ["An einem Tag regnet es mit {p} % Wahrscheinlichkeit. Der Ausflug dauert {n} Tage.", "Es regnet an mindestens einem Tag."]]);
    return gerundet({
      auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", frage: `${t.replace("{p}", p).replace("{n}", n)} E: ${e}`, zeilen: ["P(E) = {0} %"], werte: [l],
      irrtum: [[100 - l, "Das ist das Gegenereignis. Subtrahiere es noch von 100 %."], [p * n, "Einfach addieren geht nicht: Mehrere Erfolge werden sonst doppelt gezählt."], [100 * (p / 100) ** n, "Das gilt nur, wenn es jedes Mal eintritt."], [100 * (1 - (p / 100) ** n), "Beim Gegenereignis tritt es kein einziges Mal ein. Nutze die Gegenwahrscheinlichkeit."]],
      tipps: ["Was ist das Gegenereignis zu „mindestens eins“?", `${REGEL_G}. ${REGEL_M}`, "50 %, 7 Versuche: 1 − 0,5⁷ ≈ 0,992 = 99,2 %"],
    });
  },
};

// ---------- Bäckerei: Baumdiagramm lesen ----------
const lesen = {
  1() {
    const a = ganz(1, 9) * 10, b = ganz(1, 19) * 5, c = ganz(1, 19) * 5, l = [a, 100 - a, b, 100 - b, c, 100 - c], i = ganz(0, 5), p = l.map((n, k) => (k === i ? "?" : `${n} %`));
    if (l[i] === 50) return null;
    return {
      variante: i < 2 ? "erste" : "zweite", auftrag: "Welche Wahrscheinlichkeit gehört an den Ast mit dem Fragezeichen?", daten: [...l, i].join(), bild: pfadbaum(p, ["X", "Y"], ["A", "B"]), zeilen: ["{0} %"], loesung: [l[i]],
      fehler: [bei([l[i ^ 1]], "Das ist der andere Ast. Beide zusammen ergeben 100 %."), bei([rund(l[i] / 100)], "Schreibe die Wahrscheinlichkeit in Prozent.")],
      tipps: ["Welche Äste gehen von derselben Verzweigung aus?", "Die Wahrscheinlichkeiten aller Äste an einer Verzweigung ergeben zusammen 1, also 100 %.", "Ein Ast hat 3 %, der andere 97 %"],
    };
  },
  2() {
    const a = aus([20, 25, 40, 50, 60, 75, 80]), b = aus([10, 20, 25, 30, 40, 60, 70, 80, 90]), l = rund((a * b) / 100);
    if (a === b || l === b) return null;
    return {
      auftrag: "Der oberste Pfad hat die angegebene Wahrscheinlichkeit. Berechne den fehlenden Ast.", daten: [a, b].join(), bild: pfadbaum([`${a} %`, `${100 - a} %`, "?", "", "", ""], ["X", "Y"], ["A", "B"]), zeilen: [`P(X und A) = ${zahl(l)} %`, "? = {0} %"], loesung: [b],
      fehler: [bei([rund((a * l) / 100)], "Die Pfadwahrscheinlichkeit ist schon das Produkt. Teile durch den ersten Ast."), bei([100 - b], "Das ist der Ast darunter."), bei([rund(l * 100 / b)], "Das ist der erste Ast."), bei([rund(b / 100)], "Schreibe die Wahrscheinlichkeit in Prozent."), bei([Math.abs(a - l)], "Teile, statt zu subtrahieren.")].filter(([f]) => !f([b])),
      tipps: ["Wie entsteht die Wahrscheinlichkeit eines Pfades?", `${REGEL_M} Rechne rückwärts: Pfad geteilt durch ersten Ast.`, "Erster Ast 30 %, Pfad 1,5 %: 0,015 : 0,3 = 0,05 = 5 %"],
    };
  },
  3() {
    const r = ganz(2, 6), b = ganz(2, 6), mit = Math.random() < 0.5, p = aeste(r, b, mit).map((x) => q(...x)), grund = mit ? "Bei beiden Zügen bleiben die Nenner gleich. Es wird also zurückgelegt." : "Beim zweiten Zug ist der Nenner um 1 kleiner. Es wird also nicht zurückgelegt.";
    if (Math.random() < 0.5) return einordnen({ variante: "art", auftrag: "Welches Experiment zeigt das Baumdiagramm?", daten: [r, b, mit].join(), bild: pfadbaum(p), antworten: [["Ziehen mit Zurücklegen", grund], ["Ziehen ohne Zurücklegen", grund]], richtig: mit ? 0 : 1, tipps: ["Vergleiche die Nenner der ersten und der zweiten Stufe.", "Mit Zurücklegen bleiben alle Wahrscheinlichkeiten gleich. Ohne Zurücklegen wird die Gesamtzahl kleiner.", "Erst 11/20, dann 10/19: ohne Zurücklegen"] });
    const n = r + b, N = n * (mit ? n : n - 1), z = r * (mit ? r : r - 1) + b * (mit ? b : b - 1);
    return mitBruch(z, N, [[r * (mit ? r : r - 1), N, "Auch blau–blau gehört zu E."], [b * (mit ? b : b - 1), N, "Auch rot–rot gehört zu E."], [N - z, N, "Das gilt für zwei verschiedene Farben."]], { variante: "gleich", auftrag: "Berechne aus dem Baumdiagramm die Wahrscheinlichkeit für zwei gleiche Farben als Bruch.", daten: [r, b, mit].join(), bild: pfadbaum(p), tipps: ["Welche Pfade gehören zum Ereignis?", `${REGEL_M} ${REGEL_A}`, "11/20 · 10/19 + 9/20 · 8/19 = 182/380"] });
  },
};

// ---------- Turm: Würfel und Glücksräder ----------
const zahlen = (n) => Array.from({ length: n }, (_, i) => i + 1);
const EREIGNISSE = [["Beide Zahlen sind gleich.", (a, b) => a === b], ["Die Summe ist {s}.", (a, b, s) => a + b === s], ["Beide Zahlen sind gerade.", (a, b) => a % 2 + b % 2 === 0], ["Die erste Zahl ist größer als die zweite.", (a, b) => a > b], ["Das Produkt der Zahlen ist ungerade.", (a, b) => a * b % 2 === 1], ["Mindestens eine Zahl ist eine 1.", (a, b) => a === 1 || b === 1], ["Die Summe ist größer als {s}.", (a, b, s) => a + b > s]];
function zweiZahlen(m, n, frage) {
  const s = ganz(4, m + n - 2), [t, f] = aus(EREIGNISSE), alle = zahlen(m).flatMap((a) => zahlen(n).map((b) => [a, b])), z = alle.filter(([a, b]) => f(a, b, s)).length, N = m * n;
  if (!z || z === N) return null;
  return mitBruch(z, N, [[N - z, N, "Das ist die Wahrscheinlichkeit des Gegenereignisses."], [z, m + n, "Die Zahl der Ergebnisse ist ein Produkt, keine Summe."], [Math.ceil(z / 2), N, "Achte auf die Reihenfolge: (1|3) und (3|1) sind verschiedene Ergebnisse."], [1, N, "Es passt mehr als ein Ergebnis."]], {
    auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `${frage} E: ${t.replace("{s}", s)}`, tipps: ["Wie viele Zahlenpaare gibt es insgesamt? Wie viele passen?", "Alle Zahlenpaare sind gleich wahrscheinlich. P(E) = passende Paare : alle Paare", "Zwei Würfel, Augensumme 2: nur (1|1), also P = 1/36"],
  });
}
const wuerfel = {
  1: () => { const n = aus([3, 4, 5, 6]); return zweiZahlen(n, n, n === 6 ? "Ein Würfel wird zweimal geworfen." : `Ein Glücksrad mit den Zahlen 1 bis ${n} auf gleich großen Feldern wird zweimal gedreht.`); },
  2: () => { const m = ganz(3, 6), n = ganz(4, 10); return m === n ? null : zweiZahlen(m, n, `Zwei Glücksräder haben gleich große Felder, das erste mit den Zahlen 1 bis ${m}, das zweite mit 1 bis ${n}. Beide werden gedreht.`); },
  3() {
    const m = ganz(3, 8), n = ganz(3, 10), a = ganz(1, m - 1), b = ganz(1, n - 1), art = ganz(0, 1), z = art ? a * (n - b) + (m - a) * b : m * n - (m - a) * (n - b), N = m * n;
    if (m === n) return null;
    return mitBruch(z, N, [[a * b, N, "Das gilt, wenn beide Räder gewinnen."], [a * n + b * m, N, "Der Fall, dass beide gewinnen, ist doppelt gezählt."], [N - z, N, "Das ist die Wahrscheinlichkeit des Gegenereignisses."], [art ? N - (m - a) * (n - b) : a * (n - b) + (m - a) * b, N, art ? "Hier ist auch der Fall enthalten, dass beide gewinnen." : "Hier fehlt der Fall, dass beide gewinnen."]], {
      variante: art ? "genau" : "mindestens", auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `Rad 1 hat ${m} gleich große Felder, davon ${a} mit Gewinn. Rad 2 hat ${n} gleich große Felder, davon ${b} mit Gewinn. Beide werden gedreht. E: ${art ? "Genau ein Rad gewinnt." : "Mindestens ein Rad gewinnt."}`,
      tipps: [art ? "Welche zwei Pfade gehören zu „genau ein Gewinn“?" : "Wie lautet das Gegenereignis?", `${REGEL_M} ${art ? REGEL_A : REGEL_G}`, art ? "1 von 20 und 1 von 10: (1 · 9 + 19 · 1) : 200 = 28/200" : "1 von 20 und 1 von 10: 1 − (19 · 9) : 200 = 29/200"],
    });
  },
};

// ---------- Nahkampf: Sachaufgaben in Prozent ----------
const SACH = [["{p} % der Kinder einer Schule fahren mit dem Rad. Von ihnen tragen {q} % einen Helm.", "Ein Kind wird zufällig ausgewählt. E: Es fährt Rad und trägt einen Helm."], ["{p} % der Gäste einer Hütte sind Wanderer. Davon bleiben {q} % über Nacht.", "Ein Gast wird zufällig befragt. E: Er ist Wanderer und bleibt über Nacht."], ["{p} % der Pumpen kommen von Werk A. Davon stammen {q} % aus der Nachtschicht.", "Eine Pumpe wird zufällig geprüft. E: Sie kommt aus der Nachtschicht von Werk A."]];
const sach = {
  1() {
    const p = ganz(4, 18) * 5, x = ganz(2, 18) * 5, [t, e] = aus(SACH), l = rund((p * x) / 100);
    if (p === x) return null;
    return {
      auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", frage: `${t.replace("{p}", p).replace("{q}", x)} ${e}`, zeilen: ["P(E) = {0} %"], loesung: [l],
      fehler: [bei([p + x], "Entlang eines Pfades wird multipliziert, nicht addiert."), bei([x], "Dieser Anteil gilt nur innerhalb der ersten Gruppe."), bei([rund(l / 100)], "Schreibe das Ergebnis noch in Prozent."), bei([rund(l * 100)], "Rechne mit Dezimalzahlen: Prozent heißt Hundertstel.")].filter(([f]) => !f([l])),
      tipps: ["Zeichne ein Baumdiagramm mit zwei Stufen.", REGEL_M, "3 % und davon 50 %: 0,03 · 0,5 = 0,015 = 1,5 %"],
    };
  },
  2() {
    const p = ganz(4, 16) * 5, a = ganz(1, 9), b = ganz(1, 9), l = (p * a + (100 - p) * b) / 100, [t, e] = aus([["Werk A liefert {p} % aller Lampen, Werk B den Rest. Bei A sind {a} % defekt, bei B {b} %.", "Eine zufällig gewählte Lampe ist defekt."], ["{p} % der Fahrräder eines Verleihs sind neu, der Rest ist alt. Eine Panne haben {a} % der neuen und {b} % der alten.", "Ein zufällig gewähltes Rad hat eine Panne."]]);
    if (a === b) return null;
    return gerundet({
      auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", stellen: 2, frage: `${t.replace("{p}", p).replace("{a}", a).replace("{b}", b)} E: ${e}`, zeilen: ["P(E) = {0} %"], werte: [l],
      irrtum: [[(a + b) / 2, "Die Gruppen sind verschieden groß. Berücksichtige ihre Anteile."], [a + b, "Multipliziere zuerst entlang jedes Pfades."], [(p * a) / 100, "Der zweite Pfad fehlt noch."], [((100 - p) * a + p * b) / 100, "Du hast die Gruppen vertauscht."]],
      tipps: ["Welche zwei Pfade führen zu E?", `${REGEL_M} ${REGEL_A}`, "50 % mit 10 %, 50 % mit 20 %: 0,05 + 0,1 = 0,15 = 15 %"],
    });
  },
  3() {
    const p = aus([10, 20, 30, 40, 60, 70, 80, 90]), l = 3 * (p / 100) ** 2 * (1 - p / 100) * 100, eins = Math.random() < 0.5, e = eins ? 3 * (p / 100) * (1 - p / 100) ** 2 * 100 : l, [t, einmal, zweimal] = aus([[`Paul trifft beim Freiwurf mit ${p} % Wahrscheinlichkeit. Er wirft dreimal.`, "Er trifft genau einmal.", "Er trifft genau zweimal."], [`Ein Samen keimt mit ${p} % Wahrscheinlichkeit. Drei Samen werden gesät.`, "Genau einer keimt.", "Genau zwei keimen."]]);
    return { variante: eins ? "eins" : "zwei", ...gerundet({
      auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", frage: `${t} E: ${eins ? einmal : zweimal}`, zeilen: ["P(E) = {0} %"], werte: [e],
      irrtum: [[e / 3, "Das ist nur ein Pfad. Wie viele Pfade gehören zu E?"], [(p / 100) ** (eins ? 1 : 2) * 100, "Auch die übrigen Versuche gehören zum Pfad."], [eins ? l : 3 * (p / 100) * (1 - p / 100) ** 2 * 100, "Prüfe, wie oft es gelingen soll."]],
      tipps: ["An welcher Stelle kann der einzelne andere Versuch stehen?", `${REGEL_M} Es gibt drei gleich wahrscheinliche Pfade. ${REGEL_A}`, "50 %, genau einmal: 3 · 0,5³ = 0,375 = 37,5 %"],
    }) };
  },
};

// ---------- Fernkampf: erwarten und zurückrechnen ----------
const rueckwaerts = {
  1() {
    const [z, n, t] = aus([[1, 36, "Zwei Würfel werden geworfen. Erwartet wird ein Sechserpasch."], [1, 4, "Zwei Münzen werden geworfen. Erwartet wird zweimal Zahl."], [1, 2, "Zwei Münzen werden geworfen. Erwartet werden zwei verschiedene Seiten."], [1, 6, "Zwei Würfel werden geworfen. Erwartet wird ein Pasch."], [1, 8, "Drei Münzen werden geworfen. Erwartet wird dreimal Zahl."], [1, 9, "Ein Rad mit den Feldern A, B und C wird zweimal gedreht. Erwartet wird zweimal A."]]), m = n * aus([10, 20, 25, 30, 50]), l = (m * z) / n;
    if (l === n) return null;
    return {
      auftrag: "Wie oft ist das Ereignis ungefähr zu erwarten?", frage: `${t} Der Versuch wird ${zahl(m)}-mal durchgeführt.`, zeilen: ["ungefähr {0}-mal"], loesung: [l],
      fehler: [bei([m - l], "So oft ist das Gegenereignis zu erwarten."), bei([rund(m / 6)], "Das Experiment hat zwei Stufen. Multipliziere die Wahrscheinlichkeiten."), bei([m / 2], "Das Experiment hat mehrere Stufen. Multipliziere die Wahrscheinlichkeiten."), bei([rund(m / 3)], "Das Experiment hat zwei Stufen. Multipliziere die Wahrscheinlichkeiten."), bei([2 * l], "Prüfe die Wahrscheinlichkeit mit einem Baumdiagramm.")].filter(([f]) => !f([l])),
      tipps: ["Wie groß ist die Wahrscheinlichkeit bei einem Versuch?", "Erwartete Anzahl = Anzahl der Versuche · Wahrscheinlichkeit", `P = ${bruch(1, 25)}, 1000 Versuche: ungefähr 40-mal`],
    };
  },
  2() {
    const n = ganz(5, 14), r = ganz(2, n - 2), b = n - r, z = r * r;
    if (kuerzen(r, n)[0] !== r || r === b) return null;
    return {
      auftrag: "Wie viele rote und wie viele blaue Kugeln können es sein? Gib die kleinste Möglichkeit an.", frage: "In einem Gefäß liegen rote und blaue Kugeln. Es wird zweimal gezogen, die erste Kugel wird zurückgelegt.", zeilen: [`P(rot; rot) = ${bruch(z, n * n)}`, "{0} rote und {1} blaue"], loesung: [r, b],
      fehler: [bei([b, r], "Du hast die Farben vertauscht."), bei([r, n], "Das ist die Gesamtzahl. Ziehe die roten Kugeln ab."), bei([z, n * n - z], "Das ist das Produkt zweier Züge. Ziehe aus Zähler und Nenner die Wurzel."), bei([r, null], "Die Zahl der roten Kugeln stimmt.")].map(([f, h]) => [(w) => (w[0] !== r || w[1] !== b) && f(w), h]),
      tipps: ["Bei beiden Zügen ist die Wahrscheinlichkeit für Rot gleich groß. Welche Zahl ergibt mit sich selbst multipliziert den Bruch?", `${REGEL_M} Mit Zurücklegen: P(rot; rot) = P(rot)²`, `${bruch(9, 400)}: P(rot) = ${bruch(3, 20)}, also 3 rote und 17 blaue`],
    };
  },
  3() {
    const p = aus([5, 10, 15, 20, 25, 30, 40, 50]), z = aus([50, 60, 75, 80, 90, 95, 99]), x = Math.log(1 - z / 100) / Math.log(1 - p / 100), n = Math.ceil(x - 1e-9), [t, w] = aus([[`Bei einem Glücksrad gewinnt jede Drehung mit ${p} % Wahrscheinlichkeit.`, "Drehungen"], [`${p} % der Lose einer sehr großen Trommel gewinnen.`, "Lose"]]);
    if (n < 2 || Math.abs(x - Math.round(x)) < 0.02 && x > n - 0.5) return null;
    return {
      auftrag: `Wie viele ${w} braucht man mindestens?`, frage: `${t} Die Wahrscheinlichkeit für mindestens einen Gewinn soll größer als ${z} % sein.`, zeilen: [`{0} ${w}`], loesung: [n],
      fehler: [bei([n - 1], `Setze ein: 1 − ${zahl(rund(1 - p / 100))} hoch ${n - 1} ist noch zu klein.`), bei([n + 1], "Es reicht schon eine Zahl kleiner."), bei([Math.ceil(z / p)], "Die Wahrscheinlichkeiten lassen sich hier nicht addieren."), [(v) => !Number.isInteger(v[0]), "Gesucht ist eine ganze Zahl."]].filter(([f]) => !f([n])),
      tipps: ["Arbeite mit dem Gegenereignis: kein Gewinn.", `${REGEL_G}. Probiere, für welches n die Wahrscheinlichkeit für „keins“ klein genug ist, oder nutze den Logarithmus.`, "70 % Gewinn, mehr als 95 %: 1 − 0,3² = 0,91; 1 − 0,3³ = 0,973; also 3"],
    };
  },
};

const TYPEN = themaTypen({ holzfaeller: ["Multiplikationsregel", pfad], steinbruch: ["Ziehen ohne Zurücklegen", ohne], feld: ["Additionsregel", addieren], muehle: ["Gegenereignis", gegenereignis], baeckerei: ["Baumdiagramme lesen", lesen], turm: ["Würfel und Glücksräder", wuerfel], wache: ["Sachaufgaben mit Prozent", sach], werfer: ["Erwartete Häufigkeit und Rückschlüsse", rueckwaerts] });
export const typenFuer = () => TYPEN;
