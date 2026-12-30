// Aufgabenvorlagen zum Lernbereich „Drehung“ (Klasse 8, nur WPFG I). Drehsinn: gegen den Uhrzeigersinn ist positiv.
import { ganz, aus, zahl, punkt, vek, pfeil } from "./satz.js";
import { auswahl, bei, einordnen, halb, nichtNull, passend, themaTypen } from "./vorlagen.js";
import { ecken, gitter } from "./zeichnung.js";
import { blatt, minus, plus, polar } from "./skizze.js";

const DREH = { 90: ([x, y]) => [-y || 0, x], "-90": ([x, y]) => [y, -x || 0], 180: ([x, y]) => [-x || 0, -y || 0] };
const um = (Z, w) => (p) => plus(Z, DREH[w](minus(p, Z)));
const gradText = (w) => `${zahl(w)}°`;
const imFeld = (...orte) => orte.flat().every((n) => Math.abs(n) <= 5);
const PKT = (name, i = 0) => punkt(name, `{${i}}`, `{${i + 1}}`), VEK = (i = 0) => vek(`{${i}}`, `{${i + 1}}`);
const VERTAUSCHT = "Du hast x-Koordinate und y-Koordinate vertauscht.";
const REGEL_V = `Drehe ${vek("x", "y")} um 90°: ${vek("−y", "x")}, um −90°: ${vek("y", "−x")}, um 180°: ${vek("−x", "−y")}.`;
const REGEL_Z = `Drehzentrum Z: Bilde ${pfeil("ZP")}, drehe diesen Vektor und setze ihn wieder an Z an.`;
const SINN = "Ein positiver Drehwinkel dreht gegen den Uhrzeigersinn, ein negativer im Uhrzeigersinn.";
const winkel = () => aus([90, -90, 180]);
const punktZ = (n) => [ganz(-n, n), ganz(-n, n)];

// ---------- Holzfäller: Eigenschaften und Drehwinkel ----------
const WAHR = [["Urbild und Bild sind kongruent", 1], ["Winkel und ihre Bildwinkel sind gleich groß", 1], ["Strecken und ihre Bildstrecken sind gleich lang", 1], ["Das Drehzentrum wird auf sich selbst abgebildet", 1], ["P und P′ sind vom Drehzentrum gleich weit entfernt", 1], ["Der Umlaufsinn einer Figur bleibt erhalten", 1], ["Der Kreis um Z durch P geht auch durch P′", 1], ["Bei einer Drehung um 180° ist jede Gerade parallel zu ihrer Bildgeraden", 1]];
const UNWAHR = [["Der Umlaufsinn einer Figur kehrt sich um", "Das gilt bei der Achsenspiegelung. Bei der Drehung bleibt der Umlaufsinn."], ["Jede Gerade ist parallel zu ihrer Bildgeraden", "Das gilt nur bei Drehungen um 180° und 360°."], ["Alle Punkte wandern gleich weit", "Je weiter ein Punkt vom Drehzentrum entfernt ist, desto weiter wandert er."], ["Strecken können länger werden", "Die Drehung ist eine Kongruenzabbildung. Längen bleiben erhalten."], ["Es gibt keinen Fixpunkt", "Das Drehzentrum bleibt fest."], ["Eine Drehung um 90° hat eine Fixgerade durch Z", "Jede Gerade durch Z wird um 90° mitgedreht."], ["P, Z und P′ liegen immer auf einer Geraden", "Das gilt nur bei einer Drehung um 180°."]];
const eigenschaften = {
  1() {
    const wahr = Math.random() < 0.5, r = aus(wahr ? WAHR : UNWAHR), grund = wahr ? "Die Drehung ist eine Kongruenzabbildung. Längen, Winkel und Umlaufsinn bleiben erhalten." : r[1];
    return einordnen({
      variante: wahr ? "wahr" : "falsch", auftrag: "Ist diese Aussage über Drehungen wahr?", frage: `${r[0]}.`, antworten: [["wahr", grund], ["falsch", grund]], richtig: wahr ? 0 : 1,
      tipps: ["Lege ein Blatt über eine Figur, halte es im Drehzentrum fest und drehe in Gedanken.", "Die Drehung ist eine Kongruenzabbildung: Längen, Winkelmaße und Umlaufsinn bleiben erhalten. Nur das Drehzentrum bleibt an seinem Platz.", "„Ein Dreieck und sein Bild haben denselben Flächeninhalt“ ist wahr, denn beide sind kongruent"],
    });
  },
  2() {
    const w = 5 * ganz(4, 67), neg = Math.random() < 0.5;
    if (w === 180) return null;
    return {
      variante: neg ? "negativ" : "positiv", auftrag: "Welche Drehung mit entgegengesetztem Drehsinn führt zum selben Bild?", frage: `Gegeben ist die Drehung um Z mit φ = ${zahl(neg ? -w : w)}°.`, zeilen: ["φ = {0}°"], loesung: [neg ? 360 - w : w - 360],
      fehler: [bei([neg ? w : -w], "Nur das Vorzeichen zu wechseln, macht die Drehung rückgängig."), bei([neg ? w - 360 : 360 - w], "Der Betrag stimmt. Der Drehsinn soll entgegengesetzt sein."), bei([neg ? 180 - w : w - 180], "Eine volle Drehung hat 360°, nicht 180°.")],
      tipps: ["Wie viel fehlt bis zur vollen Drehung?", `${SINN} Beide Drehungen ergänzen sich zu einer vollen Drehung von 360°.`, "φ = 10°: Im Uhrzeigersinn sind es 360° − 10° = 350°, also φ = −350°"],
    };
  },
  3() {
    const a = 5 * ganz(8, 60), b = 5 * ganz(8, 60), s = (a + b) % 360, zurueck = Math.random() < 0.4;
    if (!s || a === b || s === a || s === b || a === 180) return null;
    if (zurueck) return {
      variante: "umkehr", auftrag: "Welche Drehung macht die gegebene rückgängig? Gib einen positiven Drehwinkel an.", frage: `Gegeben ist die Drehung um Z mit φ = ${a}°.`, zeilen: ["φ = {0}°"], loesung: [360 - a],
      fehler: [bei([-a], "Das stimmt als negativer Winkel. Gib den positiven Drehwinkel an."), bei([a], "Dann drehst du noch weiter."), bei([Math.abs(180 - a)], "Eine volle Drehung hat 360°, nicht 180°.")],
      tipps: ["Wie weit musst du noch drehen, bis alles wieder am Anfang steht?", "Beide Drehwinkel ergeben zusammen 360°.", "φ = 10°: 360° − 10° = 350°"],
    };
    return {
      variante: "kette", auftrag: "Durch welche einzelne Drehung lassen sich beide ersetzen? Gib φ zwischen 0° und 360° an.", frage: `Eine Figur wird um Z zuerst mit ${a}° und dann mit ${b}° gedreht.`, zeilen: ["φ = {0}°"], loesung: [s],
      fehler: [a + b > 360 && bei([a + b], "Das ist mehr als eine volle Drehung. Ziehe 360° ab."), bei([Math.abs(a - b)], "Beide Drehungen haben denselben Drehsinn. Addiere die Winkel."), bei([s - 360], "Gib den positiven Drehwinkel an."), bei([(a + b) % 180], "Eine volle Drehung hat 360°, nicht 180°.")].filter(Boolean),
      tipps: ["Um welchen Winkel wurde insgesamt gedreht?", "Bei gleichem Zentrum werden die Drehwinkel addiert. Volle Drehungen von 360° kannst du weglassen.", "350° und 30°: 380° − 360° = 20°"],
    };
  },
};

// ---------- Steinbruch: Drehsymmetrie ----------
const REGEL_SYM = "Der kleinste Drehwinkel ist 360° geteilt durch die Anzahl der gleichen Teile. Gehört 180° zu den Drehwinkeln, ist die Figur punktsymmetrisch.";
function rosette(n, art) {
  const B = blatt([[-1, -1], [1, 1]], { breite: 210, hoehe: 210, rand: 14 }), ring = Array.from({ length: n }, (_, i) => 90 + (i * 360) / n);
  if (art === "vieleck") B.vieleck(ring.map((w) => polar(w)));
  if (art === "stern") B.vieleck(ring.flatMap((w) => [polar(w), polar(w + 180 / n, 0.42)]));
  if (art === "rad") B.vieleck(ring.flatMap((w) => [polar(w), polar(w + 26 / n * 2, 0.3)]));
  if (art === "blume") for (const w of ring) B.vieleck([[0, 0], polar(w - 130 / n, 0.62), polar(w), polar(w + 130 / n, 0.62)]);
  return B.punkt([0, 0], "", [0, 0]).bild({ vieleck: `Regelmäßiges Vieleck mit ${n} Ecken`, stern: `Stern mit ${n} Zacken`, rad: `Windrad mit ${n} Flügeln`, blume: `Blüte mit ${n} Blättern` }[art]);
}
const ARTEN = ["vieleck", "stern", "rad", "blume"];
const symmetrie = {
  1() {
    const n = aus([3, 4, 5, 6, 8, 9, 10]), art = aus(ARTEN);
    return {
      variante: art, auftrag: "Bestimme den kleinsten Drehwinkel, bei dem die Figur mit sich zur Deckung kommt.", daten: n + art, bild: rosette(n, art), zeilen: ["φ = {0}°"], loesung: [360 / n],
      fehler: [bei([180 / n], "Eine volle Drehung hat 360°."), bei([n], "Das ist die Anzahl der gleichen Teile. Teile 360° dadurch."), n % 2 === 0 && n > 2 && bei([720 / n], "Es gibt einen kleineren Drehwinkel."), bei([360], "Nach 360° kommt jede Figur zur Deckung. Es gibt einen kleineren Winkel."), bei([180 - 360 / n], "Das ist der Innenwinkel. Gesucht ist der Winkel am Zentrum.")].filter((f) => f && !f[0]([360 / n])),
      tipps: ["Aus wie vielen gleichen Teilen besteht die Figur?", REGEL_SYM, "Figur aus 12 gleichen Teilen: 360° : 12 = 30°"],
    };
  },
  2() {
    const n = ganz(3, 10), art = aus(ARTEN), ja = n % 2 === 0, grund = ja ? `Die Figur hat ${n} gleiche Teile. Nach der Hälfte davon hat man um 180° gedreht.` : `Die Figur hat ${n} gleiche Teile. Bei einer ungeraden Anzahl kommt 180° nicht vor.`;
    if (Math.random() < 0.5) return einordnen({
      variante: ja ? "ja" : "nein", auftrag: "Ist die Figur punktsymmetrisch?", daten: n + art, bild: rosette(n, art), antworten: [["ja", grund], ["nein", grund]], richtig: ja ? 0 : 1,
      tipps: ["Stell die Figur in Gedanken auf den Kopf. Sieht sie gleich aus?", REGEL_SYM, "Bei 14 gleichen Teilen liegt nach 7 Teilen genau 180°: punktsymmetrisch"],
    });
    const P = ["H", "I", "N", "O", "S", "X", "Z"], K = ["A", "B", "C", "D", "E", "F", "G", "J", "K", "L", "M", "P", "Q", "R", "T", "U", "V", "W", "Y"], hin = Math.random() < 0.5;
    return auswahl({
      variante: hin ? "buchstabe" : "keiner", auftrag: hin ? "Welcher Druckbuchstabe ist punktsymmetrisch?" : "Welcher Druckbuchstabe ist nicht punktsymmetrisch?", richtig: aus(hin ? P : K), falsch: (hin ? K : P).map((b) => [b, hin ? `Auf den Kopf gestellt sieht ${b} anders aus.` : `${b} sieht auf den Kopf gestellt genauso aus.`]),
      tipps: ["Drehe das Blatt in Gedanken um 180°. Welcher Buchstabe sieht gleich aus?", "Eine Figur ist punktsymmetrisch, wenn sie bei einer Drehung um 180° mit sich zur Deckung kommt.", "Die Ziffer 8 ist punktsymmetrisch, die Ziffer 3 nicht"],
    });
  },
  3() {
    const n = aus([3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20]), w = 360 / n, art = ganz(0, 2);
    if (art === 0) return {
      variante: "teile", auftrag: "Wie viele Ecken hat das regelmäßige Vieleck?", frage: `Der kleinste Drehwinkel, bei dem es mit sich zur Deckung kommt, ist ${w}°.`, zeilen: ["{0} Ecken"], loesung: [n],
      fehler: [bei([180 / w], "Eine volle Drehung hat 360°."), bei([n - 1], "Die volle Drehung zählt mit: 360° geteilt durch den Drehwinkel."), bei([360 - w], "Dividiere: Wie oft passt der Winkel in 360°?")].filter((f) => !f[0]([n])),
      tipps: ["Wie oft passt der Drehwinkel in eine volle Drehung?", REGEL_SYM, "kleinster Drehwinkel 15°: 360° : 15° = 24 Ecken"],
    };
    if (art === 1) return {
      variante: "anzahl", auftrag: "Bei wie vielen Drehwinkeln zwischen 0° und 360° kommt es mit sich zur Deckung? 0° und 360° zählen nicht mit.", frage: `Gegeben ist ein regelmäßiges Vieleck mit ${n} Ecken.`, zeilen: ["{0} Drehwinkel"], loesung: [n - 1],
      fehler: [bei([n], "360° zählt hier nicht mit."), bei([w], "Das ist der kleinste Drehwinkel. Gefragt ist die Anzahl."), bei([n / 2], "Zähle alle Vielfachen des kleinsten Drehwinkels.")].filter((f) => !f[0]([n - 1])),
      tipps: ["Wie groß ist der kleinste Drehwinkel? Zähle seine Vielfachen.", REGEL_SYM, "24 Ecken: 15°, 30°, …, 345°, das sind 23 Drehwinkel"],
    };
    if (n < 5) return null;
    const k = ganz(2, n - 1), r = w * k;
    return auswahl({
      variante: "welcher", auftrag: "Bei welchem Drehwinkel kommt die Figur ebenfalls mit sich zur Deckung?", frage: `Der kleinste Drehwinkel einer drehsymmetrischen Figur ist ${w}°.`, richtig: `${r}°`, falsch: [r + w / 2, w / 2, r - w / 3, w + 10, r + 5].filter((x) => Number.isInteger(x) && x > 0 && x % w !== 0).map((x) => [`${x}°`, `${x} ist kein Vielfaches von ${w}.`]),
      tipps: ["Drehe mehrmals hintereinander um den kleinsten Drehwinkel.", "Alle Vielfachen des kleinsten Drehwinkels sind auch Drehwinkel der Figur.", "kleinster Drehwinkel 15°: auch 30°, 45°, 60° und so weiter"],
    });
  },
};

// ---------- Feld: Punktspiegelung ----------
const REGEL_P = `Punktspiegelung an Z = Drehung um Z mit 180°. Z ist die Mitte von [PP′], also P′ = 2 · Z − P, getrennt für x und y.`;
const bildpunkt = (Z, w, name = "P") => {
  const f = um(Z, w), P = passend(() => { const p = punktZ(5), q = f(p); return imFeld(q) && q[0] !== q[1] && p[0] !== p[1] && Math.abs(p[0] - Z[0]) + Math.abs(p[1] - Z[1]) > 2 ? p : null; });
  return [P, f(P), name];
};
const zeichne = (Z, P, tippen = "P′") => gitter({ strecken: [[Z, P]], punkte: [{ name: "Z", ort: Z, weg: minus(Z, P) }, { name: "P", ort: P, weg: minus(P, Z) }], tippen });
const spiegelung = {
  1() {
    const Z = Math.random() < 0.5 ? [0, 0] : punktZ(1), [P, Q] = bildpunkt(Z, 180);
    return {
      auftrag: "Spiegle P am Punkt Z. Tippe den Bildpunkt P′ an.", daten: [Z, P].join(), tippen: true, bild: zeichne(Z, P), zeilen: [PKT("P′")], loesung: Q,
      fehler: [bei([Q[1], Q[0]], VERTAUSCHT), bei(P, "Das ist P selbst."), bei([Q[0], P[1]], "Das ist eine Spiegelung an einer senkrechten Achse. Hier wird an einem Punkt gespiegelt."), bei([P[0], Q[1]], "Das ist eine Spiegelung an einer waagrechten Achse. Hier wird an einem Punkt gespiegelt.")].filter((f) => !f[0](Q)),
      tipps: ["Gehe von P nach Z und dann genauso weit weiter.", REGEL_P, "Von P nach Z 7 nach rechts und 2 nach unten: Von Z aus noch einmal 7 nach rechts und 2 nach unten"],
    };
  },
  2() {
    const Z = punktZ(3), [P, Q] = bildpunkt(Z, 180);
    if (!Z[0] && !Z[1]) return null;
    return {
      auftrag: "Spiegle P am Punkt Z. Tippe den Bildpunkt P′ an.", daten: [Z, P].join(), tippen: true, bild: gitter({ tippen: "P′" }), zeilen: [`${punkt("P", ...P)}, ${punkt("Z", ...Z)}`, PKT("P′")], loesung: Q,
      fehler: [bei([Q[1], Q[0]], VERTAUSCHT), bei([-P[0], -P[1]], "Du hast am Ursprung gespiegelt. Das Zentrum ist Z."), bei([(P[0] + Z[0]) / 2, (P[1] + Z[1]) / 2], "Das ist die Mitte von [PZ]. Gesucht ist der Punkt jenseits von Z.")].filter((f) => !f[0](Q)),
      tipps: ["Wie kommst du von P nach Z?", REGEL_P, "P(10|20), Z(12|15): P′(2 · 12 − 10|2 · 15 − 20) = P′(14|10)"],
    };
  },
  3() {
    const P = punktZ(12), Z = punktZ(8), Q = minus(plus(Z, Z), P), art = ganz(0, 1);
    if (P[0] === Z[0] || P[1] === Z[1] || Q[0] === Q[1]) return null;
    if (art) {
      if (Z[0] === Z[1]) return null;
      return {
        variante: "zentrum", auftrag: "P′ ist das Bild von P bei einer Punktspiegelung. Berechne das Zentrum Z.", zeilen: [`${punkt("P", ...P)}, ${punkt("P′", ...Q)}`, PKT("Z")], loesung: Z,
        fehler: [bei([Z[1], Z[0]], VERTAUSCHT), bei([2 * Z[0], 2 * Z[1]], "Teile die Summe der Koordinaten noch durch 2."), bei([(Q[0] - P[0]) / 2, (Q[1] - P[1]) / 2], "Für die Mitte werden die Koordinaten addiert, nicht subtrahiert.")],
        tipps: ["Wo liegt Z auf der Strecke [PP′]?", "Z ist der Mittelpunkt von [PP′]: Addiere die Koordinaten und teile durch 2.", "P(10|20), P′(14|10): Z(12|15)"],
      };
    }
    return {
      variante: "bild", auftrag: "Spiegle P am Punkt Z. Berechne P′.", zeilen: [`${punkt("P", ...P)}, ${punkt("Z", ...Z)}`, PKT("P′")], loesung: Q,
      fehler: [bei([Q[1], Q[0]], VERTAUSCHT), bei([-P[0], -P[1]], "Du hast am Ursprung gespiegelt. Das Zentrum ist Z."), bei(minus(Z, P), "Das ist der Vektor von P nach Z. Setze ihn noch an Z an."), halb(0, Q, "Die x-Koordinate stimmt. Prüfe die y-Koordinate."), halb(1, Q, "Die y-Koordinate stimmt. Prüfe die x-Koordinate.")],
      tipps: ["Wie kommst du von P nach Z? Gehe denselben Weg weiter.", REGEL_P, "P(10|20), Z(12|15): P′(2 · 12 − 10|2 · 15 − 20) = P′(14|10)"],
    };
  },
};

// ---------- Mühle: Vektoren drehen ----------
const BEISPIEL = { 90: `${vek(10, 20)} um 90°: ${vek(-20, 10)}`, "-90": `${vek(10, 20)} um −90°: ${vek(20, -10)}`, 180: `${vek(10, 20)} um 180°: ${vek(-10, -20)}` };
const vektorFehler = (v, w) => {
  const l = DREH[w](v), alle = { 90: "Das ist die Drehung um 90°, also gegen den Uhrzeigersinn.", "-90": "Das ist die Drehung um −90°, also im Uhrzeigersinn.", 180: "Das ist die Drehung um 180°." };
  return [...[90, -90, 180].filter((x) => x !== w).map((x) => bei(DREH[x](v), alle[x])), w !== 180 && bei([v[1], v[0]], "Die Koordinaten sind vertauscht. Ein Vorzeichen muss noch wechseln."), bei(v, "Das ist der ursprüngliche Vektor.")].filter((f) => f && !f[0](l));
};
const vektoren = {
  1() {
    const v = [nichtNull(-9, 9), nichtNull(-9, 9)], w = winkel(), l = DREH[w](v);
    if (Math.abs(v[0]) === Math.abs(v[1])) return null;
    return {
      variante: String(w), auftrag: `Drehe den Vektor um φ = ${gradText(w)}.`, zeilen: [`${pfeil("v")} = ${vek(...v)}, φ = ${gradText(w)}`, `${pfeil("v′")} = ${VEK()}`], loesung: l, fehler: vektorFehler(v, w),
      tipps: ["Skizziere den Pfeil und drehe ihn. In welchen Quadranten zeigt er danach?", REGEL_V, BEISPIEL[w]],
    };
  },
  2() {
    const v = [nichtNull(-9, 9), nichtNull(-9, 9)], w = winkel();
    if (Math.abs(v[0]) === Math.abs(v[1])) return null;
    const l = DREH[w](v);
    if (Math.random() < 0.4) return auswahl({
      variante: "winkel", auftrag: "Um welchen Winkel wurde der Vektor gedreht?", zeilen: [`${vek(...v)} → ${vek(...l)}`], richtig: gradText(w), falsch: [90, -90, 180].filter((x) => x !== w).map((x) => [gradText(x), `Bei einer Drehung um ${gradText(x)} ergibt sich ${vek(...DREH[x](v))}.`]),
      tipps: ["Skizziere beide Pfeile vom selben Punkt aus.", `${REGEL_V} ${SINN}`, `${vek(10, 20)} → ${vek(20, -10)}: Drehung um −90°`],
    });
    const zurueck = DREH[w === 180 ? 180 : -w](v);
    return {
      variante: "urbild", auftrag: `Der gedrehte Vektor ist bekannt. Bestimme den ursprünglichen Vektor. Gedreht wurde um φ = ${gradText(w)}.`, zeilen: [`${pfeil("v′")} = ${vek(...v)}, φ = ${gradText(w)}`, `${pfeil("v")} = ${VEK()}`], loesung: zurueck,
      fehler: [w !== 180 && bei(l, "Du hast weitergedreht. Drehe zurück, also mit entgegengesetztem Drehsinn."), w !== 180 && bei([v[1], v[0]], "Die Koordinaten sind vertauscht. Ein Vorzeichen muss noch wechseln."), bei(v, "Das ist der gedrehte Vektor.")].filter(Boolean),
      tipps: ["Mit welcher Drehung machst du die gegebene rückgängig?", `Drehe mit entgegengesetztem Drehsinn zurück. ${REGEL_V}`, `Nach der Drehung um 90° ${vek(-20, 10)}: Zurück mit −90° ergibt ${vek(10, 20)}`],
    };
  },
  3() {
    const A = punktZ(9), B = punktZ(9), v = minus(B, A), w = winkel(), l = DREH[w](v);
    if (!v[0] || !v[1] || Math.abs(v[0]) === Math.abs(v[1]) || Math.abs(v[0]) + Math.abs(v[1]) > 18) return null;
    return {
      variante: String(w), auftrag: `Berechne den Vektor von A nach B und drehe ihn um φ = ${gradText(w)}.`, zeilen: [`${punkt("A", ...A)}, ${punkt("B", ...B)}, φ = ${gradText(w)}`, `${pfeil("AB")} = ${VEK()}`, `gedreht: ${VEK(2)}`], loesung: [...v, ...l],
      fehler: [bei([-v[0], -v[1], null, null], "Spitze minus Fuß: Ziehe die Koordinaten von A ab."), ...vektorFehler(v, w).map(([f, h]) => [(x) => x[0] === v[0] && x[1] === v[1] && f(x.slice(2)), h])],
      tipps: [`Berechne zuerst ${pfeil("AB")}: Spitze minus Fuß.`, REGEL_V, `A(1|2), B(11|22): ${pfeil("AB")} = ${vek(10, 20)}; ${BEISPIEL[w]}`],
    };
  },
};

// ---------- Bäckerei: Bildpunkte zeichnen ----------
const zeichenFehler = (Z, P, w) => {
  const Q = um(Z, w)(P);
  return [bei([Q[1], Q[0]], VERTAUSCHT), ...[90, -90, 180].filter((x) => x !== w).map((x) => bei(um(Z, x)(P), x === 180 ? "Das ist eine Drehung um 180°." : w === 180 ? "Das ist nur eine Vierteldrehung." : `Falscher Drehsinn. ${SINN}`)), (Z[0] || Z[1]) && bei(DREH[w](P), "Du hast um den Ursprung gedreht. Das Drehzentrum ist Z.")].filter((f) => f && !f[0](Q));
};
const zeichnen = (w, Z, mitBild = true) => {
  const [P, Q] = bildpunkt(Z, w);
  return {
    variante: String(w), auftrag: `Drehe P um Z mit φ = ${gradText(w)}. Tippe den Bildpunkt P′ an.`, daten: [Z, P, w].join(), tippen: true, bild: mitBild ? zeichne(Z, P) : gitter({ tippen: "P′" }), zeilen: [...(mitBild ? [] : [`${punkt("P", ...P)}, ${punkt("Z", ...Z)}`]), PKT("P′")], loesung: Q, fehler: zeichenFehler(Z, P, w),
    tipps: ["Wie viele Kästchen liegt P waagrecht und senkrecht von Z entfernt?", `${SINN} Bei 90° wird aus „a nach rechts“ ein „a nach oben“.`, "P liegt 7 rechts und 2 über Z, φ = 90°: P′ liegt 7 über und 2 links von Z"],
  };
};
const punkteDrehen = { 1: () => zeichnen(aus([90, 90, -90]), [0, 0]), 2: () => zeichnen(aus([90, -90]), punktZ(2)), 3: () => { const Z = punktZ(3); return Z[0] || Z[1] ? zeichnen(winkel(), Z, false) : null; } };

// ---------- Turm: Bildpunkte berechnen ----------
const rechnen = {
  1() {
    const P = [nichtNull(-15, 15), nichtNull(-15, 15)], w = winkel(), Q = DREH[w](P);
    if (Math.abs(P[0]) === Math.abs(P[1])) return null;
    return {
      variante: String(w), auftrag: `Drehe P um den Ursprung O(0|0) mit φ = ${gradText(w)}. Berechne P′.`, zeilen: [`${punkt("P", ...P)}, φ = ${gradText(w)}`, PKT("P′")], loesung: Q, fehler: vektorFehler(P, w),
      tipps: ["Drehst du um O, haben Punkt und Ortspfeil dieselben Koordinaten.", REGEL_V, `P(10|20), φ = ${gradText(w)}: P′(${DREH[w]([10, 20]).map(zahl).join("|")})`],
    };
  },
  2() {
    const P = punktZ(12), Z = punktZ(8), w = winkel(), Q = um(Z, w)(P), v = minus(P, Z), d = DREH[w](v);
    if (!v[0] || !v[1] || Math.abs(v[0]) === Math.abs(v[1]) || !Z[0] && !Z[1] || Q[0] === Q[1] || Q.some((n) => Math.abs(n) > 20)) return null;
    return {
      variante: String(w), auftrag: `Drehe P um Z mit φ = ${gradText(w)}. Berechne P′.`, zeilen: [`${punkt("P", ...P)}, ${punkt("Z", ...Z)}, φ = ${gradText(w)}`, PKT("P′")], loesung: Q,
      fehler: [...zeichenFehler(Z, P, w), bei(d, "Das ist der gedrehte Vektor. Setze ihn noch an Z an."), bei(plus(P, d), "Setze den gedrehten Vektor an Z an, nicht an P.")].filter((f) => !f[0](Q)),
      tipps: [`Berechne zuerst ${pfeil("ZP")}.`, `${REGEL_Z} ${REGEL_V}`, `P(11|22), Z(1|2), φ = 90°: ${pfeil("ZP")} = ${vek(10, 20)}, gedreht ${vek(-20, 10)}, P′(1 − 20|2 + 10) = P′(−19|12)`],
    };
  },
  3() {
    const Q = punktZ(12), Z = punktZ(8), w = aus([90, -90]), P = um(Z, -w)(Q), v = minus(Q, Z);
    if (!v[0] || !v[1] || Math.abs(v[0]) === Math.abs(v[1]) || P[0] === P[1] || P.some((n) => Math.abs(n) > 20)) return null;
    return {
      variante: "urpunkt", auftrag: `P′ ist das Bild von P bei der Drehung um Z mit φ = ${gradText(w)}. Berechne P.`, zeilen: [`${punkt("P′", ...Q)}, ${punkt("Z", ...Z)}, φ = ${gradText(w)}`, PKT("P")], loesung: P,
      fehler: [bei([P[1], P[0]], VERTAUSCHT), bei(um(Z, w)(Q), "Du hast weitergedreht. Drehe mit entgegengesetztem Drehsinn zurück."), bei(DREH[-w](v), "Das ist der gedrehte Vektor. Setze ihn noch an Z an."), bei(DREH[-w](Q), "Du hast um den Ursprung gedreht. Das Drehzentrum ist Z.")].filter((f) => !f[0](P)),
      tipps: ["Mit welcher Drehung kommst du von P′ zurück zu P?", `Drehe mit entgegengesetztem Drehsinn. ${REGEL_Z}`, `P′(−19|12), Z(1|2), φ = 90°: ${pfeil("ZP′")} = ${vek(-20, 10)}, zurückgedreht ${vek(10, 20)}, P(11|22)`],
    };
  },
};

// ---------- Nahkampf: Drehwinkel und Drehzentrum ----------
const FIGUR = [[0, 0], [3, 0], [3, 1], [1, 1]];
const bestimmen = {
  1() {
    const w = winkel(), o = [ganz(1, 2), ganz(0, 2)], f = FIGUR.map((p) => plus(p, o)), g = f.map(DREH[w]);
    if (!imFeld(...f)) return null;
    const wort = { 90: "90° (gegen den Uhrzeigersinn)", "-90": "−90° (im Uhrzeigersinn)", 180: "180°" };
    return auswahl({
      auftrag: "Die blaue Figur wurde um O gedreht. Um welchen Winkel?", daten: [w, o].join(), bild: gitter({ figuren: [{ ecken: f, klasse: "blau" }, { ecken: g, klasse: "rot" }], punkte: [{ name: "P", ort: f[1], weg: [0.7, -0.7] }, { name: "P′", ort: g[1], weg: DREH[w]([0.7, -0.7]) }] }), richtig: wort[w], falsch: [90, -90, 180].filter((x) => x !== w).map((x) => [wort[x], "Verbinde O mit P und O mit P′. Miss den Winkel von OP nach OP′ mit Drehsinn."]),
      tipps: ["Verbinde O mit P und mit P′. Wie groß ist der Winkel dazwischen?", SINN, "P rechts von O, P′ genau über O: Drehung um 90°"],
    });
  },
  2() {
    const w = winkel(), Z = punktZ(2), [P, Q] = bildpunkt(Z, w);
    return auswahl({
      auftrag: "P wurde um Z auf P′ gedreht. Um welchen Winkel?", zeilen: [`${punkt("Z", ...Z)}, ${punkt("P", ...P)}, ${punkt("P′", ...Q)}`], richtig: gradText(w), falsch: [90, -90, 180].filter((x) => x !== w).map((x) => [gradText(x), `Vergleiche ${pfeil("ZP")} = ${vek(...minus(P, Z))} mit ${pfeil("ZP′")} = ${vek(...minus(Q, Z))}.`]),
      tipps: [`Berechne ${pfeil("ZP")} und ${pfeil("ZP′")}.`, REGEL_V, `${pfeil("ZP")} = ${vek(10, 20)}, ${pfeil("ZP′")} = ${vek(-20, 10)}: Drehung um 90°`],
    });
  },
  3() {
    const w = aus([90, -90]), Z = punktZ(3), [P, Q] = bildpunkt(Z, w);
    if (Z[0] === Z[1] || (P[0] + Q[0]) % 2 || (P[1] + Q[1]) % 2 && Math.random() < 0.2) return null;
    return {
      variante: String(w), auftrag: `P′ ist das Bild von P bei einer Drehung um φ = ${gradText(w)}. Tippe das Drehzentrum Z an.`, daten: [P, Q, w].join(), tippen: true, bild: gitter({ strecken: [[P, Q]], punkte: ecken(["P", "P′"], [P, Q]), tippen: "Z" }), zeilen: [PKT("Z")], loesung: Z,
      fehler: [bei([Z[1], Z[0]], VERTAUSCHT), bei([(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], "Das ist die Mitte von [PP′]. Das wäre das Zentrum einer Punktspiegelung."), bei(minus(plus(P, Q), Z), `Der Abstand stimmt, aber der Drehsinn nicht. ${SINN}`)].filter((f) => !f[0](Z)),
      tipps: ["Z ist von P und P′ gleich weit entfernt. Auf welcher Linie liegt es?", "Z liegt auf der Mittelsenkrechten von [PP′]. Das Dreieck ZPP′ ist gleichschenklig und bei Z rechtwinklig.", "P(17|10), P′(10|17), φ = 90°: Z(10|10), denn von Z aus liegt P 7 rechts und P′ 7 oben"],
    };
  },
};

// ---------- Fernkampf: Figuren durch Drehung ergänzen ----------
const REGEL_Q = `Im Quadrat ABCD entsteht ${pfeil("AD")} aus ${pfeil("AB")} durch eine Drehung um 90°.`;
const figuren = {
  1() {
    const [A, B] = [punktZ(9), punktZ(9)], v = minus(B, A), D = plus(A, DREH[90](v));
    if (!v[0] || !v[1] || Math.abs(v[0]) === Math.abs(v[1]) || Math.abs(v[0]) + Math.abs(v[1]) > 12 || D[0] === D[1]) return null;
    return {
      auftrag: "ABCD ist ein Quadrat, beschriftet gegen den Uhrzeigersinn. Berechne D.", zeilen: [`${punkt("A", ...A)}, ${punkt("B", ...B)}`, PKT("D")], loesung: D,
      fehler: [bei([D[1], D[0]], VERTAUSCHT), bei(plus(A, DREH[-90](v)), "Dieses Quadrat wäre im Uhrzeigersinn beschriftet."), bei(plus(B, DREH[90](v)), "Das ist C. Setze den gedrehten Vektor an A an."), bei(DREH[90](v), "Das ist der gedrehte Vektor. Setze ihn noch an A an.")].filter((f) => !f[0](D)),
      tipps: [`Welcher Vektor führt von A nach D? Er ist so lang wie ${pfeil("AB")}.`, `${REGEL_Q} ${REGEL_V}`, `A(1|2), B(11|22): ${pfeil("AB")} = ${vek(10, 20)}, gedreht ${vek(-20, 10)}, D(−19|12)`],
    };
  },
  2() {
    const [A, B] = [punktZ(9), punktZ(9)], v = minus(B, A), d = DREH[90](v), D = plus(A, d), C = plus(B, d), l = [...C, ...D];
    if (!v[0] || !v[1] || Math.abs(v[0]) === Math.abs(v[1]) || Math.abs(v[0]) + Math.abs(v[1]) > 12) return null;
    return {
      auftrag: "ABCD ist ein Quadrat, beschriftet gegen den Uhrzeigersinn. Berechne C und D.", zeilen: [`${punkt("A", ...A)}, ${punkt("B", ...B)}`, PKT("C"), PKT("D", 2)], loesung: l,
      fehler: [bei([...D, ...C], "Du hast C und D vertauscht."), bei([...minus(B, d), ...minus(A, d)], "Dieses Quadrat wäre im Uhrzeigersinn beschriftet."), [(w) => w[0] === C[0] && w[1] === C[1] && (w[2] !== D[0] || w[3] !== D[1]), "C stimmt. Setze denselben gedrehten Vektor an A an."], [(w) => w[2] === D[0] && w[3] === D[1] && (w[0] !== C[0] || w[1] !== C[1]), "D stimmt. Setze denselben gedrehten Vektor an B an."]],
      tipps: [`Drehe ${pfeil("AB")} um 90°. An welche Punkte setzt du ihn an?`, `${REGEL_Q} ${pfeil("BC")} ist derselbe Vektor.`, `A(1|2), B(11|22): gedreht ${vek(-20, 10)}, C(−9|32), D(−19|12)`],
    };
  },
  3() {
    const M = punktZ(6), u = [nichtNull(-6, 6), nichtNull(-6, 6)], A = minus(M, u), C = plus(M, u), h = DREH[90](u), D = plus(M, h), B = minus(M, h), l = [...B, ...D];
    if (Math.abs(u[0]) === Math.abs(u[1])) return null;
    return {
      auftrag: "[AC] ist Diagonale des Quadrats ABCD, beschriftet gegen den Uhrzeigersinn. Berechne B und D.", zeilen: [`${punkt("A", ...A)}, ${punkt("C", ...C)}`, PKT("B"), PKT("D", 2)], loesung: l,
      fehler: [bei([...D, ...B], "Du hast B und D vertauscht. Beschriftet wird gegen den Uhrzeigersinn."), [(w) => w[0] === B[0] && w[1] === B[1] && (w[2] !== D[0] || w[3] !== D[1]), "B stimmt. D liegt B gegenüber, der Mittelpunkt liegt dazwischen."], [(w) => w[2] === D[0] && w[3] === D[1] && (w[0] !== B[0] || w[1] !== B[1]), "D stimmt. B liegt D gegenüber, der Mittelpunkt liegt dazwischen."], bei([null, null, ...plus(A, DREH[90](minus(C, A)))], "[AC] ist eine Diagonale, keine Seite. Beginne beim Mittelpunkt M.")],
      tipps: ["Berechne zuerst den Mittelpunkt M der Diagonale [AC].", `Drehe ${pfeil("MC")} um 90°: Das ergibt ${pfeil("MD")}. ${REGEL_V}`, `A(0|0), C(20|40): M(10|20), ${pfeil("MC")} = ${vek(10, 20)}, gedreht ${vek(-20, 10)}: D(−10|30), B(30|10)`],
    };
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Eigenschaften der Drehung", eigenschaften],
  steinbruch: ["Drehsymmetrische Figuren", symmetrie],
  feld: ["Punktspiegelung", spiegelung],
  muehle: ["Vektoren drehen", vektoren],
  baeckerei: ["Punkte drehen", punkteDrehen],
  turm: ["Bildpunkte berechnen", rechnen],
  wache: ["Drehwinkel und Drehzentrum", bestimmen],
  werfer: ["Quadrate durch Drehung", figuren],
});
export const typenFuer = () => TYPEN;
