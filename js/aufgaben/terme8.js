// Aufgabenvorlagen zu „Terme, Gleichungen und Ungleichungen“ (Klasse 8, WPFG I) und „Terme und Gleichungen“ (Klasse 8, WPFG II/III).
// Ungleichungen gehören nur in die WPFG I, dort ersetzen sie die Zahlenrätsel. Aufbau einer Vorlage: siehe potenzen.js.
import { ganz, aus, mischen, zahl, hoch, tief } from "./satz.js";
import { auswahl, bei, einordnen, halb, mit, nichtNull, passend, rund, themaTypen } from "./vorlagen.js";
import { zahlengerade } from "./skizze.js";
import { summe, linear, mengeAus } from "./terme.js";

const X2 = hoch("x", 2);
const vorne = (k) => (k < 0 ? " − " : " + ");
// a·x² + b·x + c, Glieder mit 0 entfallen
const quadrat = (a, b, c, v = "x") => summe(...[[a, hoch(v, 2)], [b, v], [c, ""]].filter(([k]) => k));
// (x + a), auch mit Koeffizient
const kl = (a, k = 1) => `(${linear(k, a)})`;
const MENGE = "L = {{0}}";

// ---------- Holzfäller: Terme vereinfachen ----------
const REGEL_GLEICHARTIG = "Gleichartige Glieder haben dieselben Variablen mit denselben Exponenten. Nur sie lassen sich zusammenfassen.";
const REGEL_KLAMMER = "Plusklammer: Die Klammer fällt weg, alle Zeichen bleiben. Minusklammer: Die Klammer fällt weg, alle Plus- und Minuszeichen darin drehen sich um.";
const vereinfachen = {
  1() {
    const [u, v] = aus([["ab", "b"], [X2, "x"], [`${hoch("a", 2)}b`, "ab"], ["xy", hoch("y", 2)]]), a = ganz(2, 9), b = nichtNull(-9, 9), c = nichtNull(-9, 9), d = ganz(2, 12), p = a + c, q = b + d;
    if (p < 2 || q < 2 || p === q) return null;
    return {
      auftrag: "Fasse gleichartige Glieder zusammen.", zeilen: [summe([a, u], [b, v], [c, u], [d, v]), `= {0}${u} + {1}${v}`], loesung: [p, q],
      fehler: [bei([q, p], "Du hast die Felder vertauscht."), bei([a + b, null], `${u} und ${v} sind nicht gleichartig.`), bei([a - c, null], "Nimm jedes Glied mit dem Zeichen, das davorsteht."), bei([null, d - b], "Nimm jedes Glied mit dem Zeichen, das davorsteht."), bei([p + q, null], `${u} und ${v} sind nicht gleichartig. Fasse sie getrennt zusammen.`)],
      tipps: ["Welche Glieder haben genau dieselben Variablen mit denselben Exponenten?", REGEL_GLEICHARTIG, `21cd + 15d − 6cd + 13d = 21cd − 6cd + 15d + 13d = 15cd + 28d`],
    };
  },
  2() {
    const a = ganz(2, 12), b = nichtNull(-9, 9), c = ganz(1, 9), d = nichtNull(-12, 12), minus = Math.random() < 0.7, s = minus ? -1 : 1, p = a + s * c, q = b + s * d;
    if (Math.abs(p) < 2 || q < 2) return null;
    return {
      auftrag: "Löse die Klammer auf und fasse zusammen.", zeilen: [`${summe([a, "x"], [b, "y"])} ${minus ? "−" : "+"} (${summe([c, "x"], [d, "y"])})`, "= {0}x + {1}y"], loesung: [p, q],
      fehler: [bei([p, b - s * d], minus ? "Vor der Klammer steht ein Minus. Es ändert auch das Zeichen des zweiten Glieds." : "Vor der Klammer steht ein Plus. Die Zeichen in der Klammer bleiben."), bei([a - s * c, null], "Prüfe das Zeichen vor der Klammer."), bei([q, p], "Du hast die Felder vertauscht.")],
      tipps: ["Welches Zeichen steht vor der Klammer?", REGEL_KLAMMER, "20x + 15y − (14x − 13y) = 20x + 15y − 14x + 13y = 6x + 28y"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const a = ganz(2, 9), b = nichtNull(-6, 6), m = ganz(1, 3), n = ganz(1, 3), r = ganz(1, 4), s = ganz(1, 4), h = (v, e) => (e === 1 ? v : hoch(v, e));
      if (Math.abs(b) < 2 || m + r === n + s) return null;
      const zweiter = `${zahl(b)}${h("a", r)}${h("b", s)}`;
      return {
        variante: "produkt", auftrag: "Vereinfache so weit wie möglich.", zeilen: [`${a}${h("a", m)}${h("b", n)} · ${b < 0 ? `(${zweiter})` : zweiter}`, "= {0}a<sup>{1}</sup>b<sup>{2}</sup>"], loesung: [a * b, m + r, n + s],
        fehler: [bei([a + b, null, null], "Die Koeffizienten werden multipliziert, nicht addiert."), bei([-a * b, null, null], "Der Betrag des Koeffizienten stimmt. Prüfe das Vorzeichen."), bei([null, m * r, null], "Bei gleicher Basis werden die Exponenten addiert."), bei([null, null, n * s], "Bei gleicher Basis werden die Exponenten addiert."), bei([null, n + s, m + r], "Du hast die Exponenten vertauscht.")],
        tipps: ["Ordne: Zahlen zu Zahlen, a zu a, b zu b.", `Bei gleicher Basis gilt ${hoch("a", "m")} · ${hoch("a", "n")} = ${hoch("a", "m + n")}. Ohne Exponent steht der Exponent 1.`, `11${hoch("x", 5)}y · 3x${hoch("y", 6)} = 33${hoch("x", 6)}${hoch("y", 7)}`],
      };
    }
    const a = ganz(2, 9), b = ganz(2, 9), c = ganz(2, 9), d = nichtNull(-9, 9), p = a + c, q = d - b;
    return {
      variante: "klammern", auftrag: "Löse die Klammern von innen nach außen auf und fasse zusammen.", zeilen: [`${a}x − [${b} − (${linear(c, d)})] = ax + b`, "a = {0}, b = {1}"], loesung: [p, q],
      fehler: [bei([a - c, null], "Vor 2 Klammern steht ein Minus. Das Glied mit x erhält deshalb am Ende ein Plus."), bei([p, -q], "a stimmt. Prüfe die Zeichen der Zahlen ohne Variable."), bei([p, b + d], "a stimmt. Die Zahl vorne in der eckigen Klammer wird abgezogen."), bei([p, -b - d], "a stimmt. Die letzte Zahl dreht ihr Zeichen zweimal um.")],
      tipps: ["Beginne mit der runden Klammer. Welches Zeichen steht davor?", REGEL_KLAMMER, "20x − [15 − (11x − 12)] = 20x − [15 − 11x + 12] = 20x − 15 + 11x − 12 = 31x − 27"],
    };
  },
};

// ---------- Steinbruch: Summenterme multiplizieren ----------
const REGEL_MAL = "Jedes Glied der ersten Klammer wird mit jedem Glied der zweiten multipliziert: (a + b)(c + d) = ac + ad + bc + bd.";
const multiplizieren = {
  1() {
    const k = nichtNull(-6, 9), a = ganz(2, 9), b = nichtNull(-9, 9), x = Math.random() < 0.4;
    if (Math.abs(k) < 2) return null;
    const vor = `${zahl(k)}${x ? "x" : ""}`;
    return {
      variante: x ? "x" : "zahl", auftrag: "Multipliziere aus und gib die Koeffizienten an.", zeilen: [`${vor}(${linear(a, b)}) = ${x ? `a${X2} + bx` : "ax + b"}`, "a = {0}, b = {1}"], loesung: [k * a, k * b],
      fehler: [bei([k * a, b], "Der Faktor vor der Klammer gehört zu beiden Gliedern."), bei([k * a, -k * b], "a stimmt. Prüfe das Vorzeichen von b."), bei([k + a, null], "Zwischen Faktor und Klammer steht ein Malpunkt, den man weglässt."), bei([-k * a, null], "Prüfe das Vorzeichen von a.")],
      tipps: ["Womit wird der Faktor vor der Klammer multipliziert?", "Verteilungsgesetz: a(b + c) = ab + ac. Der Faktor multipliziert jedes Glied in der Klammer.", "−11(3x − 12) = −33x + 132, also a = −33 und b = 132"],
    };
  },
  2() {
    const a = nichtNull(-9, 9), b = nichtNull(-9, 9);
    if (a === b || a === -b) return null;
    return {
      auftrag: "Multipliziere die Klammern aus und gib b und c an.", zeilen: [`${kl(a)}${kl(b)} = ${X2} + bx + c`, "b = {0}, c = {1}"], loesung: [a + b, a * b],
      fehler: [bei([a * b, a + b], "Du hast b und c vertauscht."), bei([a + b, -a * b], "b stimmt. Prüfe das Vorzeichen von c."), bei([-a - b, null], "Prüfe das Vorzeichen von b."), bei([Math.abs(a) + Math.abs(b), null], "Nimm jede Zahl mit ihrem Vorzeichen."), bei([null, a + b], "c ist das Produkt der beiden Zahlen."), bei([0, null], "Es fehlen die beiden mittleren Produkte.")],
      tipps: ["Vier Produkte entstehen. Welche davon enthalten x?", REGEL_MAL, `(x + 11)(x − 20) = ${X2} − 20x + 11x − 220 = ${X2} − 9x − 220`],
    };
  },
  3() {
    const a = ganz(2, 6), b = nichtNull(-7, 7), c = ganz(1, 5), d = nichtNull(-7, 7), m = a * d + b * c;
    if (!m || (a === c && Math.abs(b) === Math.abs(d))) return null;
    return {
      auftrag: "Multipliziere aus, fasse zusammen und gib a, b und c an.", zeilen: [`${kl(b, a)}${kl(d, c)} = a${X2} + bx + c`, "a = {0}, b = {1}, c = {2}"], loesung: [a * c, m, b * d],
      fehler: [bei([a * c, a * d, b * d], "Das Produkt aus der zweiten und dritten Zahl fehlt: Auch das hintere Glied der ersten Klammer wird mit x multipliziert."), bei([a * c, b * c, b * d], "Ein Produkt fehlt: Das vordere Glied wird auch mit der letzten Zahl multipliziert."), bei([a * c, a * d - b * c, null], "Prüfe die Zeichen der beiden mittleren Produkte."), bei([a * c, -m, null], "Prüfe das Vorzeichen von b."), bei([a * c, m, -b * d], "a und b stimmen. Prüfe das Vorzeichen von c."), bei([a + c, null, null], "Die Koeffizienten vor x werden multipliziert.")],
      tipps: ["Schreibe alle vier Produkte auf, bevor du zusammenfasst.", REGEL_MAL, `(8x − 11)(7x + 10) = 56${X2} + 80x − 77x − 110 = 56${X2} + 3x − 110`],
    };
  },
};

// ---------- Feld: binomische Formeln ----------
const [A2, B2] = [hoch("a", 2), hoch("b", 2)];
const REGEL_BINOM = `${hoch("(a + b)", 2)} = ${A2} + 2ab + ${B2}, ${hoch("(a − b)", 2)} = ${A2} − 2ab + ${B2}, (a + b)(a − b) = ${A2} − ${B2}`;
const binom = {
  1() {
    const n = ganz(2, 12), art = ganz(0, 2), z = art ? "−" : "+";
    if (art === 2) return {
      variante: "dritte", auftrag: "Wende eine binomische Formel an.", zeilen: [`(x + ${n})(x − ${n}) = ${X2} − {0}`], loesung: [n * n],
      fehler: [bei([2 * n], `${n} wird quadriert, nicht verdoppelt.`), bei([n], `${n} wird noch quadriert.`), bei([-n * n], "Das Minus steht schon da.")],
      tipps: ["Welche binomische Formel passt?", REGEL_BINOM, `(x + 20)(x − 20) = ${X2} − 400`],
    };
    return {
      variante: art ? "zweite" : "erste", auftrag: "Wende eine binomische Formel an.", zeilen: [`${hoch(`(x ${z} ${n})`, 2)} = ${X2} ${z} {0}x + {1}`], loesung: [2 * n, n * n],
      fehler: [bei([n, null], "Im mittleren Glied steht das doppelte Produkt 2ab."), bei([n * n, 2 * n], "Du hast die beiden Glieder vertauscht."), bei([2 * n, 2 * n], `Das letzte Glied ist ${n} · ${n}.`), bei([-2 * n, null], "Das Minus steht schon da."), bei([0, null], "Das mittlere Glied 2ab fehlt.")],
      tipps: ["Welche binomische Formel passt? Was ist a, was ist b?", REGEL_BINOM, `${hoch("(x + 20)", 2)} = ${X2} + 2 · 20 · x + 400 = ${X2} + 40x + 400`],
    };
  },
  2() {
    if (Math.random() < 0.25) {
      const m = 10 * ganz(2, 9), k = ganz(1, 3);
      return {
        variante: "kopf", auftrag: "Rechne im Kopf mit der dritten binomischen Formel.", zeilen: [`${m + k} · ${m - k} = ${m}<sup>2</sup> − {0}<sup>2</sup>`, "= {1}"], loesung: [k, m * m - k * k],
        fehler: [bei([k, m * m + k * k], "In der dritten Formel wird das zweite Quadrat abgezogen."), bei([k, m * m], `Ziehe noch ${k}² ab.`), bei([k, m * m - k], `${k} wird noch quadriert.`), bei([k * k, null], "Im ersten Feld steht die Zahl, die noch quadriert wird.")],
        tipps: ["Welche Zahl liegt genau in der Mitte?", "(a + b)(a − b) = a² − b²", "107 · 93 = 100² − 7² = 10 000 − 49 = 9951"],
      };
    }
    const p = ganz(2, 6), q = ganz(2, 7), art = ganz(0, 2), z = art ? "−" : "+", Y2 = hoch("y", 2);
    if (p === q) return null;
    if (art === 2) return {
      variante: "dritte", auftrag: "Wende eine binomische Formel an.", zeilen: [`(${p}x + ${q}y)(${p}x − ${q}y)`, `= {0}${X2} − {1}${Y2}`], loesung: [p * p, q * q],
      fehler: [bei([p, q], "Auch die Koeffizienten werden quadriert."), bei([2 * p, null], "Quadrieren heißt: mit sich selbst multiplizieren, nicht verdoppeln."), bei([p * p, 2 * q], "Quadrieren heißt: mit sich selbst multiplizieren, nicht verdoppeln."), bei([p * p, -q * q], "Das Minus steht schon da.")],
      tipps: ["Was ist hier a, was ist b?", `(a + b)(a − b) = ${A2} − ${B2}. Quadriere das ganze Glied, auch den Koeffizienten.`, `(8x + 11y)(8x − 11y) = 64${X2} − 121${Y2}`],
    };
    return {
      variante: art ? "zweite" : "erste", auftrag: "Wende eine binomische Formel an.", zeilen: [hoch(`(${p}x ${z} ${q}y)`, 2), `= {0}${X2} ${z} {1}xy + {2}${Y2}`], loesung: [p * p, 2 * p * q, q * q],
      fehler: [bei([p * p, p * q, q * q], "Im mittleren Glied steht das doppelte Produkt 2ab."), bei([p, null, null], "Auch der Koeffizient wird quadriert."), bei([p * p, -2 * p * q, null], "Das Minus steht schon da."), bei([2 * p, null, null], "Quadrieren heißt: mit sich selbst multiplizieren, nicht verdoppeln."), bei([p * p, null, q], "Auch der letzte Koeffizient wird quadriert.")],
      tipps: ["Was ist hier a, was ist b?", REGEL_BINOM, `${hoch("(8x + 11y)", 2)} = 64${X2} + 2 · 8 · 11 · xy + 121${Y2} = 64${X2} + 176xy + 121${Y2}`],
    };
  },
  3() {
    const minus = Math.random() < 0.5, z = minus ? "−" : "+";
    if (Math.random() < 0.5) {
      const n = ganz(2, 20) / (Math.random() < 0.3 ? 2 : 1);
      return {
        variante: "ergaenzen", auftrag: "Ergänze so, dass eine binomische Formel entsteht.", zeilen: [`${X2} ${z} ${zahl(2 * n)}x + {0} = <span class="ganz">(x ${z} {1})<sup>2</sup></span>`], loesung: [rund(n * n), n],
        fehler: [bei([null, 2 * n], "In der Klammer steht nur der halbe Koeffizient von x."), bei([2 * n, n], "Das zweite Feld stimmt. Im ersten steht sein Quadrat."), bei([n, n], "Das zweite Feld stimmt. Quadriere es für das erste."), bei([rund(4 * n * n), null], "Halbiere den Koeffizienten von x, bevor du quadrierst."), bei([null, -n], "Das Minus steht schon da.")],
        tipps: ["Der Koeffizient von x ist 2b. Wie groß ist b?", "Halbiere den Koeffizienten von x und quadriere das Ergebnis.", `${X2} + 50x + 625 = ${hoch("(x + 25)", 2)}, denn 50 : 2 = 25 und 25 · 25 = 625`],
      };
    }
    const p = ganz(2, 7), q = ganz(2, 9);
    if (p === q) return null;
    return {
      variante: "platzhalter", auftrag: "Bestimme die fehlenden Zahlen.", zeilen: [`{0}${X2} ${z} ${2 * p * q}x + ${q * q}`, `= <span class="ganz">({1}x ${z} ${q})<sup>2</sup></span>`], loesung: [p * p, p],
      fehler: [bei([p, p], "Das zweite Feld stimmt. Im ersten steht sein Quadrat."), bei([null, 2 * p], "Im mittleren Glied steckt der Faktor 2: 2ab."), bei([p, p * p], "Du hast die Felder vertauscht."), bei([2 * p, p], "Quadrieren heißt: mit sich selbst multiplizieren.")],
      tipps: ["Was ist b? Das mittlere Glied ist 2ab.", REGEL_BINOM, `Mitte 220x, b = 11: 2 · a · 11 = 220x, also a = 10x und ${A2} = 100${X2}`],
    };
  },
};

// ---------- Mühle: Faktorisieren ----------
const ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a));
const faktorisieren = {
  1() {
    const k = ganz(2, 9), a = ganz(1, 9), b = nichtNull(-9, 9);
    if (ggt(a, b) > 1 || a === 1 && Math.abs(b) === 1) return null;
    return {
      auftrag: `Klammere ${k} aus.`, zeilen: [`${linear(k * a, k * b)}`, `= ${k}({0}x ${vorne(b).trim()} {1})`], loesung: [a, Math.abs(b)],
      fehler: [bei([a, Math.abs(k * b)], "Auch das zweite Glied wird durch den ausgeklammerten Faktor geteilt."), bei([k * a, null], "Teile das erste Glied durch den Faktor vor der Klammer."), bei([k * a - k, null], "Beim Ausklammern wird geteilt, nicht subtrahiert."), bei([a, -Math.abs(b)], "Das Zeichen steht schon da.")],
      tipps: ["Womit musst du den Faktor multiplizieren, um das erste Glied zu erhalten?", "Ausklammern ist die Umkehrung des Ausmultiplizierens: ab + ac = a(b + c). Teile jedes Glied durch den Faktor.", "Klammere 11 aus: 33x − 121 = 11(3x − 11)"],
    };
  },
  2() {
    const k = ganz(2, 8), a = ganz(2, 7), b = nichtNull(-9, 9);
    if (ggt(a, b) > 1 || Math.abs(b) === 1) return null;
    const teil = [2, 3, 5, 7].find((t) => k % t === 0 && t < k);
    return {
      auftrag: "Klammere so viel wie möglich aus.", zeilen: [summe([k * a, X2], [k * b, "x"]), `= {0}x({1}x ${vorne(b).trim()} {2})`], loesung: [k, a, Math.abs(b)],
      fehler: [bei([1, null, null], "Auch eine Zahl lässt sich ausklammern: der größte gemeinsame Teiler."), ...(teil ? [bei([k / teil, a * teil, Math.abs(b) * teil], "Das ist richtig umgeformt. In der Klammer haben beide Zahlen aber noch einen gemeinsamen Teiler.")] : []), bei([k, k * a, null], "Teile auch das erste Glied durch die ausgeklammerte Zahl."), bei([k, a, Math.abs(k * b)], "Teile auch das zweite Glied durch die ausgeklammerte Zahl.")],
      tipps: ["Durch welche Zahl sind beide Koeffizienten teilbar? Welche Variable steckt in beiden Gliedern?", "Klammere den größten gemeinsamen Teiler der Zahlen und die höchste gemeinsame Potenz der Variablen aus.", `44${X2} − 99x = 11x(4x − 9)`],
    };
  },
  3() {
    const k = aus([1, 2, 3, 4, 5]), n = ganz(2, 10), art = ganz(0, 2), z = art === 1 ? "−" : "+";
    if (art === 2) return {
      variante: "dritte", auftrag: "Zerlege in Faktoren. Klammere zuerst aus, falls möglich.", zeilen: [`${quadrat(k, 0, -k * n * n)} = {0}(x + {1})(x − {1})`.replace("(x − {1})", "(x − {2})")], loesung: [k, n, n],
      fehler: [bei([k, n * n, null], "Ziehe noch die Wurzel in Gedanken: Welche Zahl mal sich selbst ergibt diesen Wert?"), bei([k, k * n * n, null], "Klammere den Faktor auch aus dem zweiten Glied aus."), bei([k, n, -n], "Das Minus steht schon da."), bei([k * k, null, null], "Vor der Klammer steht der Faktor, den du ausgeklammert hast.")],
      tipps: ["Ist ein gemeinsamer Faktor da? Ist nichts auszuklammern, trage vorne 1 ein.", `${A2} − ${B2} = (a + b)(a − b)`, `7${X2} − 847 = 7(${X2} − 121) = 7(x + 11)(x − 11)`],
    };
    return {
      variante: art ? "zweite" : "erste", auftrag: "Zerlege in Faktoren. Klammere zuerst aus, falls möglich.", zeilen: [quadrat(k, (art ? -2 : 2) * k * n, k * n * n), `= {0}(x ${z} {1})<sup>2</sup>`], loesung: [k, n],
      fehler: [bei([k, n * n], "In der Klammer steht b, nicht b²."), bei([k, 2 * n], "In der Klammer steht nur die Hälfte: Das mittlere Glied ist 2ab."), bei([k, 2 * k * n], "Klammere zuerst aus allen Gliedern aus."), bei([k, -n], "Das Minus steht schon da.")],
      tipps: ["Ist ein gemeinsamer Faktor da? Ist nichts auszuklammern, trage vorne 1 ein.", REGEL_BINOM, `7${X2} + 154x + 847 = 7(${X2} + 22x + 121) = 7${hoch("(x + 11)", 2)}`],
    };
  },
};

// ---------- Bäckerei: Extremwerte ----------
const [TMIN, TMAX] = [tief("T", "min"), tief("T", "max")];
const REGEL_EXTREM = `T(x) = a${hoch("(x − m)", 2)} + n: Für a &gt; 0 gilt ${TMIN} = n für x = m, für a &lt; 0 gilt ${TMAX} = n für x = m.`;
const REGEL_ERGAENZUNG = "Quadratische Ergänzung: Halbiere den Koeffizienten von x, quadriere ihn, addiere das Quadrat und ziehe es gleich wieder ab.";
const scheitel = (a, m, n) => `${a === 1 ? "" : a === -1 ? "−" : zahl(a)}${m ? hoch(`(${linear(1, -m)})`, 2) : X2}${n ? vorne(n) + zahl(Math.abs(n)) : ""}`;
const extremwerte = {
  1() {
    const a = aus([1, 2, 3, 0.5, -1, -2, -3, -0.5]), m = nichtNull(-9, 9), n = nichtNull(-12, 12), T = (min, w, x) => `<span class="ganz">${min ? TMIN : TMAX} = ${zahl(w)}</span> für x = ${zahl(x)}`;
    if (m === n) return null;
    return auswahl({
      auftrag: "Lies den Extremwert ab.", zeilen: [`T(x) = ${scheitel(a, m, n)}`], richtig: T(a > 0, n, m),
      falsch: [[T(a > 0, n, -m), "Prüfe das Vorzeichen von x: Für welche Belegung wird die Klammer null?"], [T(a < 0, n, m), a > 0 ? "Vor der Klammer steht ein positiver Faktor. Das Quadrat kann den Termwert nur vergrößern." : "Vor der Klammer steht ein negativer Faktor. Das Quadrat kann den Termwert nur verkleinern."], [T(a > 0, m, n), "Extremwert und Belegung von x sind vertauscht."]],
      tipps: ["Für welche Belegung von x hat die Klammer den Wert null?", REGEL_EXTREM, `T(x) = −7${hoch("(x + 15)", 2)} + 20: ${TMAX} = 20 für x = −15`],
    });
  },
  2() {
    const h = Math.random() < 0.3 ? nichtNull(-9, 9) / 2 : nichtNull(-9, 9), c = nichtNull(-15, 30), n = rund(c - h * h);
    return {
      auftrag: "Bestimme den Extremwert durch quadratische Ergänzung.", zeilen: [`T(x) = ${quadrat(1, -2 * h, c)}`, `${TMIN} = {0} für x = {1}`], loesung: [n, h],
      fehler: [bei([n, -h], "Der Extremwert stimmt. Prüfe das Vorzeichen von x: Die Klammer muss null werden."), bei([c, null], "Nach der Ergänzung musst du das Quadrat wieder abziehen."), bei([rund(c + h * h), null], "Das ergänzte Quadrat wird wieder abgezogen, nicht addiert."), bei([h, n], "Du hast Extremwert und Belegung vertauscht."), bei([null, 2 * h], "Halbiere den Koeffizienten von x."), bei([rund(c - 4 * h * h), null], "Halbiere den Koeffizienten von x, bevor du quadrierst.")],
      tipps: ["Welche Zahl fehlt, damit aus den ersten beiden Gliedern eine binomische Formel wird?", REGEL_ERGAENZUNG, `${X2} − 24x + 100 = ${X2} − 24x + 144 − 144 + 100 = ${hoch("(x − 12)", 2)} − 44. ${TMIN} = −44 für x = 12`],
    };
  },
  3() {
    const a = aus([2, 3, 4, -1, -2, -3, -4, 0.5, -0.5]), m = nichtNull(-6, 6), n = nichtNull(-20, 40), b = -2 * a * m, c = rund(a * m * m + n), T = a > 0 ? TMIN : TMAX;
    if (!c || !Number.isInteger(c)) return null;
    return {
      auftrag: "Bestimme den Extremwert durch quadratische Ergänzung.", zeilen: [`T(x) = ${quadrat(a, b, c)}`, `${T} = {0} für x = {1}`], loesung: [n, m],
      fehler: [bei([n, -m], "Der Extremwert stimmt. Prüfe das Vorzeichen von x."), bei([m, n], "Du hast Extremwert und Belegung vertauscht."), bei([rund(n / a), null], "Löse die eckige Klammer auf: Der ausgeklammerte Faktor gehört auch zum letzten Glied."), bei([rund(c - m * m), null], "Das abgezogene Quadrat steht in der eckigen Klammer und wird mit dem Faktor multipliziert."), bei([null, 2 * m], "Halbiere den Koeffizienten von x."), bei([c, null], "Nach der Ergänzung musst du das Quadrat wieder abziehen.")],
      tipps: [`Klammere zuerst den Faktor vor ${X2} aus.`, `${REGEL_ERGAENZUNG} Danach löst du die eckige Klammer auf.`, `6${X2} − 120x + 700 = 6[${X2} − 20x + 100 − 100] + 700 = 6${hoch("(x − 10)", 2)} − 600 + 700. ${TMIN} = 100 für x = 10`],
    };
  },
};

// ---------- Turm: Gleichungen ----------
const PROBE = "Mach die Probe: Setze dein Ergebnis in beide Seiten der Gleichung ein.";
const gleichungen = {
  1() {
    const a = ganz(2, 12), c = nichtNull(-6, 11), x = nichtNull(-9, 12), b = nichtNull(-20, 20), d = (a - c) * x + b;
    if (Math.abs(a - c) < 2 || !d || Math.abs(d) > 60) return null;
    return {
      auftrag: "Löse die Gleichung.", zeilen: [`${linear(a, b)} = ${linear(c, d)}`, MENGE], loesung: [x],
      fehler: [bei([-x], `Der Betrag stimmt. ${PROBE}`), bei([rund((d + b) / (a - c))], "Beim Umstellen der Zahlen stimmt ein Zeichen nicht."), bei([rund((d - b) / (a + c))], "Beim Zusammenfassen der Glieder mit x stimmt ein Zeichen nicht."), bei([d - b], "Teile noch durch den Koeffizienten von x.")],
      tipps: ["Bringe alle Glieder mit x auf eine Seite und alle Zahlen auf die andere.", "Du darfst auf beiden Seiten dasselbe addieren oder subtrahieren und beide Seiten durch dieselbe Zahl (nicht 0) teilen.", "20x − 13 = 6x + 197; 14x = 210; x = 15"],
    };
  },
  2() {
    const a = ganz(2, 6), b = ganz(1, 5), c = nichtNull(-7, 7), d = ganz(2, 7), e = nichtNull(-7, 7), x = nichtNull(-8, 10), k = a * b - d, r = k * x + a * c - d * e;
    if (Math.abs(k) < 2) return null;
    return {
      auftrag: "Löse die Gleichung.", zeilen: [`${a}(${linear(b, c)}) − ${d}(${linear(1, e)}) = ${zahl(r)}`, MENGE], loesung: [x],
      fehler: [bei([-x], `Der Betrag stimmt. ${PROBE}`), bei([rund((r - a * c - d * e) / k)], "Vor der zweiten Klammer steht ein Minus. Es ändert auch das Zeichen der Zahl darin."), bei([rund((r - c + e) / k)], "Der Faktor vor der Klammer gehört zu beiden Gliedern."), bei([rund((r - a * c + d * e) / (a * b + d))], "Das Glied mit x in der zweiten Klammer wird abgezogen.")],
      tipps: ["Multipliziere zuerst beide Klammern aus.", "Ausmultiplizieren, zusammenfassen, dann nach x auflösen. Ein Minus vor dem Faktor gilt für die ganze Klammer.", "8(2x − 9) − 10(x + 11) = −110; 16x − 72 − 10x − 110 = −110; 6x = 72; x = 12"],
    };
  },
  3() {
    if (Math.random() < 0.25) {
      const a = ganz(2, 7), b = nichtNull(-7, 7), art = ganz(0, 2), r = art === 0 ? b * b : art === 1 ? b * b + nichtNull(-6, 6) : b * b;
      const rechts = art === 2 ? summe([1, X2], [2 * b + a, "x"], [r, ""]) : summe([1, X2], [2 * b, "x"], [r, ""]);
      const grund = ["Links entsteht genau der rechte Term. Jede Zahl ist Lösung.", "Links und rechts bleiben verschiedene Zahlen übrig. Keine Zahl ist Lösung.", "Nach dem Umformen bleibt ein Glied mit x übrig, also gibt es genau eine Lösung."][art];
      return einordnen({
        variante: "loesbarkeit", auftrag: "Multipliziere aus. Wie viele Lösungen hat die Gleichung in ℚ?", zeilen: [`${hoch(kl(b), 2)} = ${rechts}`],
        antworten: ["L = ℚ", "keine, L = ∅", "genau eine"].map((t) => [t, grund]), richtig: art,
        tipps: ["Wende links eine binomische Formel an und vergleiche beide Seiten.", "Entsteht eine wahre Aussage wie 5 = 5, ist die Gleichung allgemeingültig. Entsteht eine falsche wie 5 = 7, gibt es keine Lösung.", `${hoch("(x + 10)", 2)} = ${X2} + 20x + 90: Übrig bleibt 100 = 90. Das ist falsch, also L = ∅`],
      });
    }
    const x = nichtNull(-8, 9), a = nichtNull(-9, 9), b = nichtNull(-9, 9), c = nichtNull(-9, 9), art = Math.random() < 0.5;
    // (x + a)(x + b) = x² + c x + r   oder   (x + a)² = (x + b)(x + c) + r
    const k = art ? a + b - c : 2 * a - b - c, r = art ? k * x + a * b : k * x + a * a - b * c;
    if (Math.abs(k) < 2 || !r || Math.abs(r) > 99 || (art ? a === b || a === -b : b === c)) return null;
    return {
      variante: art ? "produkt" : "binom", auftrag: "Löse die Gleichung.", zeilen: [art ? `${kl(a)}${kl(b)} = ${quadrat(1, c, r)}` : `${hoch(kl(a), 2)} = ${kl(b)}${kl(c)}${vorne(r)}${Math.abs(r)}`, MENGE], loesung: [x],
      fehler: [bei([-x], `Der Betrag stimmt. ${PROBE}`), ...(art ? [bei([rund(r / k)], "Das Produkt der beiden Zahlen in den Klammern fehlt.")] : [bei([rund((b * c + r - a * a) / (-b - c))], "Das mittlere Glied 2ab der binomischen Formel fehlt."), bei([rund((b * c + r - a * a) / (a - b - c))], "Im mittleren Glied der binomischen Formel steht das doppelte Produkt.")])],
      tipps: [`Multipliziere auf beiden Seiten aus. Was passiert mit ${X2}?`, `${REGEL_MAL} ${hoch("(a ± b)", 2)} = ${A2} ± 2ab + ${B2}. ${X2} fällt auf beiden Seiten weg.`, `(x + 10)(x − 12) = ${X2} + 3x − 175; ${X2} − 2x − 120 = ${X2} + 3x − 175; −5x = −55; x = 11`],
    };
  },
};

// ---------- Nahkampf, WPFG I: Ungleichungen ----------
const REGEL_UNGLEICHUNG = "Du darfst umformen wie bei Gleichungen. Multiplizierst oder dividierst du aber mit einer negativen Zahl, dreht sich das Ungleichheitszeichen um.";
const ZEICHEN = { "<": "&lt;", ">": "&gt;", "≤": "≤", "≥": "≥" }, UM = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
const menge = (z, g) => `L = ${mengeAus(`x | x ${ZEICHEN[z]} ${zahl(g)}`)}`;
const TIPP_UNGLEICHUNG = `5 − 3x ${ZEICHEN["<"]} 65; −3x ${ZEICHEN["<"]} 60 | : (−3); x ${ZEICHEN[">"]} −20`;
const mengenwahl = (z, g, dreht) => ({ richtig: menge(z, g), falsch: [[menge(UM[z], g), dreht ? "Du hast durch eine negative Zahl geteilt. Dabei dreht sich das Zeichen um." : "Das Zeichen dreht sich hier nicht um. Prüfe mit einer Zahl aus deiner Lösungsmenge."], ...(g ? [[menge(z, -g), "Prüfe das Vorzeichen der Grenze."], [menge(UM[z], -g), "Prüfe das Vorzeichen der Grenze und die Richtung."]] : [[menge(z, 1), "Prüfe die Grenze."], [menge(UM[z], 1), "Prüfe die Grenze."]])] });
const ungleichungen = {
  1() {
    const a = ganz(2, 9), c = nichtNull(-6, 9), g = nichtNull(-6, 6), b = nichtNull(-15, 15), z = aus(Object.keys(ZEICHEN)), k = a - c, d = k * g + b, e = k < 0 ? UM[z] : z;
    if (Math.abs(k) < 2 || !d) return null;
    const strahl = (zz, n) => zahlengerade({ von: -7, bis: 7, ["<≤".includes(zz) ? "rechts" : "links"]: { wert: n, drin: "≤≥".includes(zz) } });
    const auftrag = "Bestimme die Lösungsmenge in ℚ.", zeilen = [`${linear(a, b)} ${ZEICHEN[z]} ${linear(c, d)}`], tipps = ["Bringe alle Glieder mit x auf eine Seite und die Zahlen auf die andere.", REGEL_UNGLEICHUNG, TIPP_UNGLEICHUNG];
    if (Math.random() < 0.35) return auswahl({
      variante: "gerade", auftrag: "Welche Zahlengerade zeigt die Lösungsmenge in ℚ?", zeilen, richtig: strahl(e, g), tipps,
      falsch: [[strahl(UM[e], g), k < 0 ? "Beim Teilen durch eine negative Zahl dreht sich das Zeichen um." : "Prüfe die Richtung mit einer Probezahl."], [strahl({ "<": "≤", ">": "≥", "≤": "<", "≥": ">" }[e], g), "Prüfe, ob die Grenze dazugehört: ausgefüllter Punkt bei ≤ und ≥."], [strahl(e, -g), "Prüfe das Vorzeichen der Grenze."]],
    });
    return auswahl({ variante: "menge", auftrag, zeilen, ...mengenwahl(e, g, k < 0), tipps });
  },
  2() {
    const a = ganz(2, 6), b = nichtNull(-6, 6), c = ganz(2, 9), g = nichtNull(-9, 9), z = aus(Object.keys(ZEICHEN)), k = a - c, d = k * g + a * b, e = k < 0 ? UM[z] : z;
    if (Math.abs(k) < 2 || !d) return null;
    const zeile = `${a}${kl(b)} ${ZEICHEN[z]} ${linear(c, d)}`, tipps = ["Multipliziere zuerst die Klammer aus.", REGEL_UNGLEICHUNG, `10(x − 2) ${ZEICHEN[">"]} 15x − 95; 10x − 20 ${ZEICHEN[">"]} 15x − 95; −5x ${ZEICHEN[">"]} −75; x ${ZEICHEN["<"]} 15`];
    if (Math.random() < 0.5) return auswahl({ variante: "menge", auftrag: "Bestimme die Lösungsmenge in ℚ.", zeilen: [zeile], ...mengenwahl(e, g, k < 0), tipps });
    const gross = "<≤".includes(e), n = e === "<" ? g - 1 : e === ">" ? g + 1 : g;
    return {
      variante: "ganz", auftrag: `Bestimme die ${gross ? "größte" : "kleinste"} ganze Zahl, die die Ungleichung erfüllt.`, zeilen: [zeile, "x = {0}"], loesung: [n],
      fehler: [bei([g], "Diese Zahl ist die Grenze, sie gehört aber nicht zur Lösungsmenge."), bei([gross ? g + 1 : g - 1], "Setze deine Zahl ein: Die Ungleichung ist nicht erfüllt."), bei([gross ? g - 1 : g + 1], "Die Grenze selbst gehört zur Lösungsmenge."), bei([-n], "Der Betrag stimmt. Prüfe das Vorzeichen.")],
      tipps: [...tipps.slice(0, 2), `${tipps[2]}. Die größte ganze Zahl ist 14`],
    };
  },
  3() {
    const a = nichtNull(-8, 8), b = nichtNull(-8, 8), c = nichtNull(-8, 8), g = nichtNull(-9, 9), z = aus(Object.keys(ZEICHEN)), art = Math.random() < 0.5, k = art ? 2 * a - b : a + b - c, r = art ? k * g + a * a : k * g + a * b, e = k < 0 ? UM[z] : z;
    if (Math.abs(k) < 2 || !r || (!art && Math.abs(a) === Math.abs(b))) return null;
    return auswahl({
      variante: art ? "binom" : "produkt", auftrag: "Bestimme die Lösungsmenge in ℚ.", zeilen: [`${art ? hoch(kl(a), 2) : kl(a) + kl(b)} ${ZEICHEN[z]} ${quadrat(1, art ? b : c, r)}`], ...mengenwahl(e, g, k < 0),
      tipps: [`Multipliziere links aus. ${X2} fällt dann auf beiden Seiten weg.`, REGEL_UNGLEICHUNG, `${hoch("(x + 10)", 2)} ${ZEICHEN["<"]} ${X2} + 25x + 160; 20x + 100 ${ZEICHEN["<"]} 25x + 160; −5x ${ZEICHEN["<"]} 60; x ${ZEICHEN[">"]} −12`],
    });
  },
};

// ---------- Zahlenrätsel ----------
const FACH = { 2: "Doppelte", 3: "Dreifache", 4: "Vierfache", 5: "Fünffache", 6: "Sechsfache", 7: "Siebenfache", 8: "Achtfache", 9: "Neunfache", 10: "Zehnfache", 12: "Zwölffache" };
const fach = () => Number(aus(Object.keys(FACH))), um = (b) => (b < 0 ? `vermindert um ${-b}` : `vermehrt um ${b}`);
const TIPP_RAETSEL = "Nenne die gesuchte Zahl x und übersetze Stück für Stück: das Fünffache einer Zahl: 5x; vermehrt um: +; vermindert um: −; ist genauso groß wie: =.";
const raetsel = {
  1() {
    const a = fach(), c = fach(), b = nichtNull(-24, 24), d = nichtNull(-24, 24);
    if (a <= c || Math.abs(b) === Math.abs(d)) return null;
    const G = (p, q, r, s) => `${linear(p, q)} = ${linear(r, s)}`;
    return auswahl({
      auftrag: "Welche Gleichung passt zum Zahlenrätsel?", frage: `Das ${FACH[a]} einer Zahl, ${um(b)}, ist genauso groß wie das ${FACH[c]} der Zahl, ${um(d)}.`, richtig: G(a, b, c, d),
      falsch: [[G(a, -b, c, -d), "Vermehrt heißt plus, vermindert heißt minus."], [G(a, d, c, b), "Die beiden Zahlen ohne x stehen auf der falschen Seite."], [G(c, b, a, d), "Die Vielfachen stehen auf der falschen Seite."], [G(a, b, c, -d), "Prüfe das letzte Zeichen."]],
      tipps: ["Zerlege den Text in kurze Stücke. Wo steht das Gleichheitszeichen?", TIPP_RAETSEL, "Das Elffache einer Zahl, vermindert um 30, ist genauso groß wie das Dreizehnfache der Zahl: 11x − 30 = 13x"],
    });
  },
  2() {
    const a = fach(), c = fach(), x = ganz(2, 15), b = nichtNull(-30, 30), d = (a - c) * x + b;
    if (a <= c || !d || Math.abs(d) > 60) return null;
    return {
      auftrag: "Stelle eine Gleichung auf und bestimme die Zahl.", frage: `Das ${FACH[a]} einer Zahl, ${um(b)}, ist genauso groß wie das ${FACH[c]} der Zahl, ${um(d)}.`, zeilen: ["Die Zahl heißt {0}."], loesung: [x],
      fehler: [bei([-x], "Prüfe die Vorzeichen in deiner Gleichung."), bei([rund((d + b) / (a - c))], "Beim Umstellen der Zahlen stimmt ein Zeichen nicht."), bei([rund((d - b) / (a + c))], "Subtrahiere die Glieder mit x, addiere sie nicht.")],
      tipps: ["Nenne die Zahl x. Wie heißen die beiden Seiten der Gleichung?", TIPP_RAETSEL, "Das Zwanzigfache einer Zahl, vermindert um 40, ist genauso groß wie das Fünfzehnfache, vermehrt um 60: 20x − 40 = 15x + 60; x = 20"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const n = ganz(3, 5), k = ganz(5, 40), s = n * k + (n * (n - 1)) / 2;
      return {
        variante: "folge", auftrag: "Bestimme die kleinste und die größte der Zahlen.", frage: `Die Summe von ${["", "", "", "drei", "vier", "fünf"][n]} aufeinanderfolgenden ganzen Zahlen ist ${s}.`, zeilen: ["kleinste: {0}, größte: {1}"], loesung: [k, k + n - 1],
        fehler: [bei([k, k + n], `Von der ersten bis zur ${["", "", "", "dritten", "vierten", "fünften"][n]} Zahl sind es nur ${n - 1} Schritte.`), bei([k + n - 1, k], "Du hast kleinste und größte Zahl vertauscht."), halb(0, [k, k + n - 1], "Die kleinste Zahl stimmt.")],
        tipps: ["Nenne die kleinste Zahl x. Wie heißen die nächsten?", "Aufeinanderfolgende ganze Zahlen: x, x + 1, x + 2 und so weiter. Ihre Summe ist bekannt.", "Sechs Zahlen mit der Summe 315: 6x + 15 = 315; x = 50. Die größte ist 55"],
      };
    }
    const a = ganz(2, 6), b = nichtNull(-9, 9), c = ganz(2, 6), d = nichtNull(-9, 9), x = ganz(2, 15), r = a * (x + b) - c * (x + d);
    if (a <= c || !r || x + b < 1) return null;
    return {
      variante: "klammer", auftrag: "Stelle eine Gleichung auf und bestimme die Zahl.", frage: `Multipliziert man die Summe aus einer Zahl und ${b < 0 ? `(${zahl(b)})` : b} mit ${a}, erhält man dasselbe, wie wenn man das ${FACH[c]} der Zahl ${r + c * d < 0 ? `um ${-(r + c * d)} vermindert` : `um ${r + c * d} vermehrt`}.`, zeilen: ["Die Zahl heißt {0}."], loesung: [x],
      fehler: [bei([-x], "Prüfe die Vorzeichen in deiner Gleichung."), bei([rund((r + c * d - b) / (a - c))], "Erst wird die Summe gebildet, dann multipliziert. Du brauchst eine Klammer.")],
      tipps: ["Nenne die Zahl x. Was wird zuerst gerechnet, was danach?", `${TIPP_RAETSEL} Die Summe steht in einer Klammer.`, "Summe aus x und 10, multipliziert mit 8, ist dasselbe wie das Dreifache, vermehrt um 180: 8(x + 10) = 3x + 180; x = 20"],
    };
  },
};

// ---------- Fernkampf: Sachaufgaben ----------
const NAMEN = ["Mia", "Lena", "Sofia", "Klara", "Paul", "Tim"];
const alter = () => {
  const n = aus(NAMEN), k = ganz(2, 4), t = ganz(2, 12), kind = ganz(6, 14), aelter = k * (kind + t) - t, u = aelter - kind;
  if (aelter < 25 || aelter > 60) return null;
  return {
    variante: "alter", auftrag: `Wie alt ist ${n} heute?`, frage: `${n}s Vater ist ${u} Jahre älter als ${n}. In ${t} Jahren ist er ${{ 2: "doppelt", 3: "dreimal", 4: "viermal" }[k]} so alt wie ${n} dann.`, zeilen: [`${n} ist {0} Jahre alt.`], loesung: [kind],
    fehler: [bei([kind + t], `So alt ist ${n} erst in ${t} Jahren.`), bei([aelter], `So alt ist der Vater heute.`), bei([rund(u / (k - 1))], `So alt ist ${n} erst in ${t} Jahren. Beide werden älter.`)],
    tipps: ["Nenne das Alter heute x. Wie alt sind beide später?", "Lege eine Tabelle an: Spalten heute und später, Zeilen für beide Personen. Dann stelle die Gleichung für später auf.", "Tante 40 Jahre älter, in 5 Jahren fünfmal so alt: x + 40 + 5 = 5(x + 5); x + 45 = 5x + 25; x = 5"],
  };
};
const umfang = () => {
  const x = ganz(4, 25), p = ganz(2, 14), k = ganz(2, 3), art = Math.random() < 0.5, l = art ? x + p : k * x, u = 2 * (x + l);
  return {
    variante: "umfang", auftrag: "Berechne Breite und Länge des Rechtecks.", frage: `Ein rechteckiges Beet ist ${art ? `${p} m länger als breit` : `${k === 2 ? "doppelt" : "dreimal"} so lang wie breit`}. Sein Umfang beträgt ${u} m.`, zeilen: ["Breite: {0} m", "Länge: {1} m"], loesung: [x, l],
    fehler: [bei([l, x], "Du hast Breite und Länge vertauscht."), bei([art ? rund((u - p) / 2) : rund(u / (k + 1)), null], "Zum Umfang gehören zwei Breiten und zwei Längen."), halb(0, [x, l], "Die Breite stimmt. Prüfe die Länge.")],
    tipps: ["Nenne die Breite x. Wie heißt dann die Länge?", "Umfang = 2 · Breite + 2 · Länge", "40 m länger als breit, Umfang 200 m: 2x + 2(x + 40) = 200; 4x = 120; x = 30. Länge 70 m"],
  };
};
const bewegung = () => {
  const einholen = Math.random() < 0.55, v = ganz(12, 40) / 10, w = ganz(6, 30) / 10, t = ganz(2, 12), s = rund(t * (einholen ? v - w : v + w));
  if (einholen && v - w < 0.4) return null;
  return {
    variante: einholen ? "einholen" : "entgegen", auftrag: `Nach wie vielen Minuten ${einholen ? "holt der ICE den Güterzug ein" : "begegnen sich die Züge"}?`,
    frage: einholen ? `Ein ICE fährt durch den Bahnhof und legt ${mit(v, "km")} in einer Minute zurück. Ein Güterzug ist auf dem Nachbargleis schon ${mit(s, "km")} weiter und schafft ${mit(w, "km")} in einer Minute.` : `Ein ICE fährt durch den Bahnhof und legt ${mit(v, "km")} in einer Minute zurück. Ein Güterzug ist noch ${mit(s, "km")} entfernt und kommt ihm mit ${mit(w, "km")} in einer Minute entgegen.`,
    zeilen: ["Nach {0} Minuten"], loesung: [t],
    fehler: [bei([rund(s / v)], "Auch der Güterzug bewegt sich."), bei([rund(s / (einholen ? v + w : v - w))], einholen ? "Beide fahren in dieselbe Richtung. Der Güterzug fährt also voraus." : "Beide fahren aufeinander zu. Der Abstand schrumpft um beide Strecken."), bei([rund(s / w)], "Auch der ICE bewegt sich.")],
    tipps: ["Wie weit ist jeder Zug nach x Minuten vom Bahnhof entfernt?", "Lege eine Tabelle an: Entfernung vom Bahnhof nach 0, 1, 2 und x Minuten. Beim Treffen sind beide Entfernungen gleich.", "ICE 5 km, Güterzug 3 km je Minute, Vorsprung 40 km: 5x = 40 + 3x; x = 20"],
  };
};
const rechteck = () => {
  const x = ganz(4, 15), p = ganz(2, 8), q = ganz(1, 4), mehr = (x + p) * (x - q) - x * x;
  if (p <= q || x <= q + 1 || mehr <= 0) return null;
  return {
    variante: "rechteck", auftrag: "Wie lang war eine Seite des Quadrats?", frage: `Bei einem Quadrat wird eine Seite um ${p} cm verlängert, die andere um ${q} cm verkürzt. Das Rechteck hat einen um ${mehr} cm² größeren Flächeninhalt.`, zeilen: ["Seitenlänge: {0} cm"], loesung: [x],
    fehler: [bei([rund(mehr / (p - q))], "Beim Ausmultiplizieren fehlt das Produkt der beiden Änderungen."), bei([x + p], "Das ist die neue, längere Seite."), bei([x - q], "Das ist die neue, kürzere Seite.")],
    tipps: ["Nenne die Quadratseite x. Wie lang sind die neuen Seiten?", `Neue Fläche = alte Fläche + Unterschied: (x + …)(x − …) = ${X2} + …. ${X2} fällt weg.`, `Um 10 cm verlängert, um 5 cm verkürzt, 50 cm² mehr: ${X2} + 5x − 50 = ${X2} + 50; 5x = 100; x = 20`],
  };
};
const zaun = () => {
  const wand = Math.random() < 0.5, x = wand ? ganz(3, 15) : ganz(3, 20), u = 4 * x;
  return {
    variante: wand ? "wand" : "frei", auftrag: "Für welche Seitenlänge x wird der Flächeninhalt am größten? Wie groß ist er?", frage: wand ? `Ein rechteckiges Gehege grenzt mit einer Seite an eine Mauer. Für die anderen drei Seiten sind ${u} m Zaun da. Die beiden Seiten senkrecht zur Mauer sind je x m lang.` : `Mit ${u} m Seil soll ein rechteckiger Platz abgesteckt werden. Eine Seite ist x m lang.`,
    zeilen: ["x = {0}", "größter Inhalt: {1} m²"], loesung: [x, wand ? 2 * x * x : x * x],
    fehler: [bei([wand ? rund(u / 3) : 2 * x, null], wand ? "Ein Quadrat ist hier nicht am größten, denn die Mauer ersetzt eine Seite." : "Beide Seiten zusammen sind nur halb so lang wie das Seil."), bei([x, wand ? x * x : 2 * x * x], `x stimmt. Die andere Seite ist ${wand ? 2 * x : x} m lang.`), halb(0, [x, wand ? 2 * x * x : x * x], "x stimmt. Setze es in den Term für den Flächeninhalt ein.")],
    tipps: ["Wie lang ist die andere Seite, wenn eine Seite x m lang ist?", `Stelle den Flächeninhalt als Term auf: A(x) = x · (andere Seite). Bestimme das Maximum durch quadratische Ergänzung.`, wand ? `100 m Zaun: A(x) = x(100 − 2x) = −2${hoch("(x − 25)", 2)} + 1250, also x = 25 und 1250 m²` : `100 m Seil: A(x) = x(50 − x) = −${hoch("(x − 25)", 2)} + 625, also x = 25 und 625 m²`],
  };
};
const aendern = () => {
  // Seite a wird um x verlängert, Seite b um k·x verkürzt: A(x) = (a + x)(b − kx)
  const k = aus([0.5, 1, 2]), a = ganz(2, 10), b = ganz(3, 20), m = rund((b - k * a) / (2 * k)), A = rund((a + m) * (b - k * m));
  if (m < 1 || !Number.isInteger(2 * m) || !Number.isInteger(A * 100) || a === b) return null;
  return {
    variante: "aendern", auftrag: "Für welche Belegung von x ist der Flächeninhalt am größten? Wie groß ist er?", frage: `Ein Rechteck hat die Seitenlängen ${a} cm und ${b} cm. Die Seite mit ${a} cm wird um x cm verlängert, die andere zugleich um ${k === 1 ? "" : `${zahl(k)}`}x cm verkürzt.`,
    zeilen: [`<span class="klein">A(x) = (${a} + x)(${b} − ${k === 1 ? "" : zahl(k)}x) cm²</span>`, "x = {0}", "größter Inhalt: {1} cm²"], loesung: [m, A],
    fehler: [bei([-m, null], "Prüfe das Vorzeichen von x."), halb(0, [m, A], "x stimmt. Setze es in A(x) ein."), bei([rund(2 * m), null], "Halbiere den Koeffizienten von x bei der quadratischen Ergänzung.")],
    tipps: ["Multipliziere den Term aus und ergänze quadratisch.", REGEL_EXTREM, `Seiten 20 cm und 60 cm: A(x) = (20 + x)(60 − x) = −${X2} + 40x + 1200 = −${hoch("(x − 20)", 2)} + 1600. Also x = 20 und 1600 cm²`],
  };
};
const sachaufgaben = (raetselDazu) => ({
  1: () => (raetselDazu && Math.random() < 0.4 ? raetsel[ganz(1, 2)]() : aus([alter, umfang])()),
  2: () => aus([bewegung, rechteck])(),
  3: () => aus([zaun, aendern])(),
});

const GEMEINSAM = {
  holzfaeller: ["Terme vereinfachen", vereinfachen],
  steinbruch: ["Summenterme multiplizieren", multiplizieren],
  feld: ["Binomische Formeln", binom],
  muehle: ["Faktorisieren", faktorisieren],
  baeckerei: ["Extremwerte quadratischer Terme", extremwerte],
  turm: ["Lineare Gleichungen", gleichungen],
};
const TYPEN = {
  "I": themaTypen({ ...GEMEINSAM, wache: ["Lineare Ungleichungen", ungleichungen], werfer: ["Text- und Sachaufgaben", sachaufgaben(true)] }),
  "II/III": themaTypen({ ...GEMEINSAM, wache: ["Zahlenrätsel", raetsel], werfer: ["Sachaufgaben", sachaufgaben(false)] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
