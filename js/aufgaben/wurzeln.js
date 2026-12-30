// Aufgabenvorlagen zum Lernbereich „Reelle Zahlen“ (Klasse 9). Beide Gruppen rechnen mit Quadratwurzeln und Wurzeltermen,
// nur WPFG I macht Nenner rational.
import { ganz, aus, mischen, zahl, bruch, hoch, wurzel as w } from "./satz.js";
import { auswahl, bei, einordnen, halb, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { linear, mengeAus } from "./terme.js";

const tief1 = "x<sub>1</sub>", tief2 = "x<sub>2</sub>";
const quadrat = (n) => Number.isInteger(Math.sqrt(n));
const quadratfrei = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
const mal = (k, n) => (k === 1 ? w(n) : `${zahl(k)}${w(n)}`);
const L = (...l) => (l.length ? `L = ${mengeAus(l.join("; "))}` : "L = ∅");

// ---------- Holzfäller: Quadratwurzeln ----------
const REGEL_W = `${w("a")} ist die nichtnegative Zahl, deren Quadrat a ergibt. a heißt Radikand.`;
const quadratwurzeln = {
  1() {
    const n = ganz(2, 20), r = n * n;
    return {
      auftrag: "Berechne die Quadratwurzel.", zeilen: [`${w(r)} = {0}`], loesung: [n],
      fehler: [bei([rund(r / 2)], "Die Quadratwurzel ist nicht die Hälfte. Welche Zahl ergibt mit sich selbst multipliziert den Radikanden?"), bei([-n], "Eine Quadratwurzel ist nie negativ."), bei([r * r], "Du hast quadriert. Gesucht ist die umgekehrte Rechnung.")],
      tipps: ["Welche Zahl musst du quadrieren, um den Radikanden zu erhalten?", REGEL_W, `${w(900)} = 30, denn 30 · 30 = 900`],
    };
  },
  2() {
    const n = ganz(2, 19), art = ganz(0, 2);
    if (n % 10 === 0) return null;
    if (art === 2) {
      const m = ganz(2, 12);
      if (m === n || n % m === 0 || m % n === 0) return null;
      return {
        variante: "bruch", auftrag: "Berechne die Quadratwurzel. Gib einen Bruch an, ohne zu kürzen.", zeilen: [`${w(bruch(n * n, m * m))} = ${bruch("{0}", "{1}")}`], loesung: [n, m], richtig: (v) => v[1] !== 0 && Math.abs(v[0] * m - v[1] * n) < 1e-9 && v[0] / v[1] > 0,
        fehler: [bei([m, n], "Zähler und Nenner sind vertauscht."), halb(0, [n, m], "Der Zähler stimmt. Ziehe auch aus dem Nenner die Wurzel."), halb(1, [n, m], "Der Nenner stimmt. Ziehe auch aus dem Zähler die Wurzel.")],
        tipps: ["Suche für Zähler und Nenner einzeln eine passende Zahl.", `${w(bruch("a", "b"))} = ${bruch(w("a"), w("b"))}: Ziehe die Wurzel aus dem Zähler und aus dem Nenner.`, `${w(bruch(900, 441))} = ${bruch(30, 21)}`],
      };
    }
    const k = art ? 10 : aus([0.1, 0.01]), x = rund(n * k), r = rund(x * x);
    if (k === 0.01 && n > 15) return null;
    return {
      variante: art ? "gross" : "dezimal", auftrag: "Berechne ohne Taschenrechner.", zeilen: [`${w(r)} = {0}`], loesung: [x],
      fehler: [bei([rund(x * 10)], "Prüfe das Komma: Quadriere dein Ergebnis zur Probe."), bei([rund(x / 10)], "Prüfe das Komma: Quadriere dein Ergebnis zur Probe."), bei([rund(r / 2)], "Die Quadratwurzel ist nicht die Hälfte.")],
      tipps: ["Welche bekannte Quadratzahl steckt in den Ziffern?", art ? "Zerlege in eine Quadratzahl und 100. Beim Wurzelziehen wird aus 100 die 10." : "Beim Quadrieren verdoppelt sich die Zahl der Nachkommastellen. Beim Wurzelziehen halbiert sie sich.", art ? `${w(44100)} = 210, denn 210 · 210 = 44\u202f100` : `${w("4,41")} = 2,1, denn 2,1 · 2,1 = 4,41`],
    };
  },
  3() {
    const art = ganz(0, 2), a = ganz(3, 12), b = ganz(3, 12);
    if (art === 0) {
      const [x, y, z] = aus([[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]]), minus = Math.random() < 0.4, [p, q, l] = minus ? [z, x, y] : [x, y, z];
      return {
        variante: "summe", auftrag: "Berechne den Wert des Terms.", zeilen: [`${w(`${p * p} ${minus ? "−" : "+"} ${q * q}`)} = {0}`], loesung: [l],
        fehler: [bei([minus ? p - q : p + q], "Aus einer Summe oder Differenz darfst du nicht gliedweise die Wurzel ziehen. Berechne zuerst den Radikanden."), bei([l * l], "Das ist der Radikand. Ziehe noch die Wurzel.")],
        tipps: ["Was steht unter der Wurzel? Berechne das zuerst.", "Das Wurzelzeichen wirkt wie eine Klammer: Erst den Radikanden ausrechnen, dann die Wurzel ziehen.", `${w("400 + 441")} = ${w(841)} = 29`],
      };
    }
    if (art === 1) return a === b ? null : {
      variante: "kette", auftrag: "Berechne den Wert des Terms.", zeilen: [`${w(a * a)} − ${w(b * b)} · ${w(4)} = {0}`], loesung: [a - 2 * b],
      fehler: [bei([(a - b) * 2], "Punkt vor Strich: Erst multiplizieren, dann subtrahieren."), bei([a - 4 * b], `${w(4)} ist 2, nicht 4.`), bei([2 * b - a], "Prüfe das Vorzeichen.")],
      tipps: ["Berechne zuerst jede Wurzel einzeln.", "Wurzeln zuerst, dann Punkt vor Strich.", `${w(900)} − ${w(400)} · ${w(441)} = 30 − 20 · 21 = −390`],
    };
    return a === b ? null : {
      variante: "quadrat", auftrag: "Berechne den Wert des Terms.", zeilen: [`(${w(a)})<sup>2</sup> + ${w(`(−${b})<sup>2</sup>`)} = {0}`], loesung: [a + b],
      fehler: [bei([a - b], `Das Quadrat von −${b} ist positiv, und die Wurzel daraus ist es auch.`), bei([a * a + b], "Wurzelziehen und Quadrieren heben sich auf."), bei([a + b * b], "Ziehe auch aus dem zweiten Radikanden die Wurzel.")],
      tipps: ["Was bleibt übrig, wenn du eine Wurzel quadrierst?", `(${w("a")})<sup>2</sup> = a für a ≥ 0. ${w("a<sup>2</sup>")} = |a|, das Ergebnis ist nie negativ.`, `(${w(20)})<sup>2</sup> + ${w("(−30)<sup>2</sup>")} = 20 + 30 = 50`],
    };
  },
};

// ---------- Steinbruch: Abschätzen ----------
const abschaetzen = {
  1() {
    const r = ganz(3, 220), n = Math.floor(Math.sqrt(r));
    if (quadrat(r)) return null;
    return {
      auftrag: "Zwischen welchen benachbarten natürlichen Zahlen liegt die Wurzel?", zeilen: [`{0} &lt; ${w(r)} &lt; {1}`], loesung: [n, n + 1],
      fehler: [bei([n + 1, n], "Die kleinere Zahl steht links."), bei([n * n, (n + 1) ** 2], "Das sind die benachbarten Quadratzahlen. Ziehe noch die Wurzeln."), halb(0, [n, n + 1], "Die linke Zahl stimmt. Benachbart ist die nächste natürliche Zahl."), halb(1, [n, n + 1], "Die rechte Zahl stimmt. Benachbart ist die natürliche Zahl davor.")],
      tipps: ["Zwischen welchen Quadratzahlen liegt der Radikand?", "Suche die nächstkleinere und die nächstgrößere Quadratzahl. Ihre Wurzeln sind die gesuchten Zahlen.", `400 &lt; 410 &lt; 441, also 20 &lt; ${w(410)} &lt; 21`],
    };
  },
  2() {
    const r = ganz(2, 99), n = Math.floor(Math.sqrt(r) * 10) / 10;
    if (quadrat(r)) return null;
    return {
      auftrag: "Grenze die Wurzel auf Zehntel genau ein.", zeilen: [`{0} &lt; ${w(r)} &lt; {1}`], loesung: [n, rund(n + 0.1)],
      fehler: [bei([rund(n + 0.1), n], "Die kleinere Zahl steht links."), bei([Math.floor(n), Math.floor(n) + 1], "Die ganzen Zahlen stimmen. Grenze jetzt auf Zehntel genau ein."), halb(0, [n, rund(n + 0.1)], "Die linke Zahl stimmt. Die rechte ist um ein Zehntel größer."), halb(1, [n, rund(n + 0.1)], "Die rechte Zahl stimmt. Die linke ist um ein Zehntel kleiner.")],
      tipps: ["Zwischen welchen ganzen Zahlen liegt die Wurzel? Probiere dann Zehntel.", "Quadriere Zahlen mit einer Nachkommastelle, bis der Radikand dazwischenliegt.", `10,4<sup>2</sup> = 108,16 und 10,5<sup>2</sup> = 110,25, also 10,4 &lt; ${w(110)} &lt; 10,5`],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const x = aus([2, 4, 5, 8, 10]), r = ganz(x * x - x + 1, x * x + 2 * x), y = rund((x + r / x) / 2);
      if (r < 2 || quadrat(r) || !Number.isInteger(rund(y * 1000))) return null;
      return {
        variante: "heron", auftrag: `Nähere ${w(r)} mit dem Heronverfahren an. Berechne den nächsten Näherungswert.`, frage: `Startwert: ${tief1} = ${x}`, zeilen: [`${tief2} = ${bruch(1, 2)} · (${tief1} + ${bruch(r, tief1)}) = {0}`], loesung: [y],
        fehler: [bei([rund(x + r / x)], "Halbiere die Summe noch."), bei([rund(r / x)], "Das ist die zweite Rechteckseite. Bilde den Mittelwert mit dem Startwert."), bei([rund(x + r / x / 2)], "Halbiere die ganze Summe, nicht nur den zweiten Summanden.")],
        tipps: ["Setze den Startwert in den Term ein.", "Ein Rechteck hat den Flächeninhalt des Radikanden und eine Seite x₁. Der Mittelwert beider Seiten liegt näher an der Wurzel.", `${w(410)}, x₁ = 20: ½ · (20 + 410 : 20) = ½ · (20 + 20,5) = 20,25`],
      };
    }
    const a = ganz(2, 9), k = [a * a + ganz(1, 2 * a), (a + 1) ** 2 + ganz(1, 6)], t = [[w(k[0]), Math.sqrt(k[0])], [w(k[1]), Math.sqrt(k[1])], [zahl(a + 0.5), a + 0.5], [mal(2, 5), 2 * Math.sqrt(5)]];
    const gross = Math.random() < 0.5, s = [...t].sort((p, q) => (gross ? q[1] - p[1] : p[1] - q[1]));
    if (Math.abs(s[0][1] - s[1][1]) < 0.12) return null;
    return auswahl({
      variante: "vergleich", auftrag: `Welche Zahl ist am ${gross ? "größten" : "kleinsten"}?`, richtig: s[0][0], falsch: s.slice(1).map(([h]) => [h, "Vergleiche die Quadrate der Zahlen."]),
      tipps: ["Wie lassen sich Wurzeln ohne Taschenrechner vergleichen?", "Bei positiven Zahlen gehört zum größeren Quadrat die größere Zahl. Quadriere jede Zahl.", `${w(410)} und 20,5: 410 &lt; 420,25, also ist 20,5 größer`],
    });
  },
};


// ---------- Feld: Gleichungen x² = a ----------
const REGEL_X = `${hoch("x", 2)} = a hat für a &gt; 0 die beiden Lösungen ${w("a")} und −${w("a")}, für a = 0 nur die Lösung 0 und für a &lt; 0 keine Lösung.`;
const paar = (n, extra = []) => ({
  loesung: [-n, n], richtig: (v) => (v[0] === -n && v[1] === n) || (v[0] === n && v[1] === -n),
  fehler: [[(v) => v[0] === v[1] && Math.abs(v[0]) === n, "Es gibt zwei verschiedene Lösungen, denn auch das Quadrat einer negativen Zahl ist positiv."], [(v) => [n, -n].includes(v[0]) !== [n, -n].includes(v[1]), "Eine Lösung stimmt. Die andere ist ihre Gegenzahl."], ...extra],
});
const gleichungen = {
  1() {
    const n = ganz(2, 20) / aus([1, 1, 1, 10]), r = rund(n * n);
    return {
      auftrag: "Bestimme beide Lösungen (G = ℝ). Die Reihenfolge ist egal.", zeilen: [`${hoch("x", 2)} = ${zahl(r)}`, "x = {0} oder x = {1}"], ...paar(n, [[(v) => Math.abs(v[0]) === rund(r / 2), "Teile nicht durch 2. Ziehe die Wurzel."]]),
      tipps: ["Welche Zahlen ergeben quadriert die rechte Seite?", REGEL_X, `${hoch("x", 2)} = 900: ${L("−30", "30")}`],
    };
  },
  2() {
    const art = ganz(0, 3), a = ganz(2, 15), G = "G = ℝ", x2 = hoch("x", 2);
    const [gl, richtig] = [[`${x2} = ${a * a}`, L(-a, a)], [`${x2} = −${a * a}`, L()], [`${x2} + ${a} = ${a}`, L(0)], [`${x2} = ${quadratfrei[a % 10]}`, L(`−${w(quadratfrei[a % 10])}`, w(quadratfrei[a % 10]))]][art];
    const nf = quadratfrei[a % 10];
    return auswahl({
      variante: String(art), auftrag: `Welche Lösungsmenge gehört zur Gleichung? (${G})`, zeilen: [gl], richtig: richtig.replaceAll("-", "−"),
      falsch: [[[L(a), L(-a, a).replace("-", "−"), L(a), L(w(nf))][art], ["Auch die Gegenzahl löst die Gleichung.", "Das Quadrat einer reellen Zahl ist nie negativ.", "Löse zuerst nach x² auf.", "Auch die Gegenzahl löst die Gleichung."][art]],
        [[L(), L(`−${a}`), L(), L()][art], ["Es gibt Zahlen, deren Quadrat so groß ist.", "Setze ein: Das Quadrat einer negativen Zahl ist positiv.", "Setze x = 0 ein.", "Die Lösungen sind keine rationalen Zahlen, aber reelle."][art]],
        [[L(`−${zahl(a * a / 2)}`, zahl(a * a / 2)), L(a), L(`−${w(a)}`, w(a)), L(`−${zahl(nf / 2)}`, zahl(nf / 2))][art], ["Ziehe die Wurzel, statt zu halbieren.", "Das Quadrat einer reellen Zahl ist nie negativ.", "Löse zuerst nach x² auf.", "Ziehe die Wurzel, statt zu halbieren."][art]]],
      tipps: ["Ist die rechte Seite bei x² positiv, null oder negativ?", REGEL_X, `${x2} = 900: ${L("−30", "30")}, ${x2} = −900: ${L()}`],
    });
  },
  3() {
    const n = ganz(2, 12), k = ganz(2, 6), t = nichtNull(-20, 20), c = k * n * n + t, m = Math.random() < 0.5 ? ganz(1, k - 1) : 0;
    return {
      variante: m ? "beide" : "eine", auftrag: "Bestimme beide Lösungen (G = ℝ). Die Reihenfolge ist egal.", zeilen: [`${k + m}${hoch("x", 2)} ${t < 0 ? "−" : "+"} ${Math.abs(t)} = ${m ? `${m === 1 ? "" : m}${hoch("x", 2)} ${c < 0 ? "−" : "+"} ${Math.abs(c)}` : zahl(c)}`, "x = {0} oder x = {1}"], ...paar(n, [[(v) => Math.abs(v[0]) === n * n, "So groß ist x². Ziehe noch die Wurzel."]]),
      tipps: ["Bringe alle Glieder mit x² auf eine Seite und alle Zahlen auf die andere.", `Löse nach ${hoch("x", 2)} auf und ziehe dann die Wurzel. Denk an beide Lösungen.`, `2${hoch("x", 2)} − 100 = 700: ${hoch("x", 2)} = 400; ${L("−20", "20")}`],
    };
  },
};

// ---------- Mühle: Zahlenmengen ----------
const REGEL_ZM = "ℕ: natürliche Zahlen, ℤ: ganze Zahlen, ℚ: alle Brüche, also endliche und periodische Dezimalzahlen. Irrationale Zahlen haben unendlich viele Nachkommastellen ohne Periode. ℝ enthält alle.";
const zahlenmengen = {
  1() {
    const ir = Math.random() < 0.5, n = ganz(2, 12), a = ganz(2, 90), nf = (r) => { const q = Math.sqrt(r); return !Number.isInteger(q); };
    const [z, grund] = ir ? aus([[w(nf(a) ? a : a + 1), "Der Radikand ist keine Quadratzahl. Die Wurzel ist irrational."], [`${n} + ${w(3)}`, `${w(3)} ist irrational. Eine ganze Zahl dazu ändert daran nichts.`], [`${n}π`, "π ist irrational, ein ganzzahliges Vielfaches davon auch."]])
      : aus([[w(n * n), `Der Radikand ist eine Quadratzahl: ${w(n * n)} = ${n}.`], [`${ganz(1, 9)},${ganz(1, 9)}<span class="ueber">${ganz(1, 9)}</span>`, "Periodische Dezimalzahlen lassen sich als Bruch schreiben. Sie sind rational."], [w(zahl(rund((n / 10) ** 2))), `Die Wurzel ist ${zahl(n / 10)}, also eine rationale Zahl.`], [`−${bruch(n, 13)}`, "Jeder Bruch aus ganzen Zahlen ist rational."]]);
    return einordnen({
      variante: ir ? "irrational" : "rational", auftrag: "Ist die Zahl rational oder irrational?", zeilen: [z], antworten: [["rational", grund], ["irrational", grund]], richtig: ir ? 1 : 0,
      tipps: ["Kannst du die Zahl als Bruch schreiben?", REGEL_ZM, `${w(900)} = 30 ist rational, ${w(901)} ist irrational`],
    });
  },
  2() {
    const i = ganz(0, 3), n = ganz(2, 15), nf = aus(quadratfrei), z = [[w(n * n), `(${w(nf)})<sup>2</sup>`, `${bruch(6 * n, 3)}`], [`−${w(n * n)}`, `−${bruch(4 * n, 2)}`, `${n} − ${w((n + 3) ** 2)}`], [bruch(n, 17), w(zahl(rund((n % 9 + 1) ** 2 / 100))), `−${w(bruch(4, 9))}`], [w(nf), `−${w(nf)}`, `${w(nf)} + ${n}`, "2π"]][i];
    const grund = ["Der Wert ist eine natürliche Zahl.", "Der Wert ist eine negative ganze Zahl.", "Der Wert ist ein Bruch, aber keine ganze Zahl.", "Der Wert ist irrational."][i];
    return einordnen({
      variante: String(i), auftrag: "In welcher Zahlenmenge liegt die Zahl? Wähle die kleinste passende.", zeilen: [aus(z)], antworten: ["ℕ", "ℤ", "ℚ", "ℝ"].map((m) => [m, grund]), richtig: i,
      tipps: ["Vereinfache die Zahl zuerst, wenn es geht.", REGEL_ZM, `${w(900)} = 30 liegt in ℕ, −${w(900)} in ℤ, ${bruch(30, 7)} in ℚ, ${w(901)} in ℝ`],
    });
  },
  3() {
    const W = [["Jede natürliche Zahl ist auch eine reelle Zahl.", ""], [`${w(2)} ist eine reelle Zahl, aber keine rationale.`, ""], ["Das Produkt zweier irrationaler Zahlen kann rational sein.", ""], ["Jede periodische Dezimalzahl ist rational.", ""], ["Es gibt eine Quadratwurzel, die kleiner ist als ihr Quadrat.", ""], [`${w("a<sup>2</sup>")} = |a| gilt für jede reelle Zahl a.`, ""]].map((p) => p[0]);
    const F = [["Jede Quadratwurzel ist irrational.", "Gegenbeispiel: √9 = 3"], [`${w("a + b")} = ${w("a")} + ${w("b")} gilt immer.`, "Gegenbeispiel: √(9 + 16) = 5, aber 3 + 4 = 7"], ["Jede reelle Zahl ist rational.", "Gegenbeispiel: √2 ist reell, aber irrational."], [`${w("a<sup>2</sup>")} = a gilt für jede reelle Zahl a.`, "Gegenbeispiel: Für a = −3 ist √9 = 3 und nicht −3."], ["Die Summe zweier irrationaler Zahlen ist immer irrational.", "Gegenbeispiel: √2 + (−√2) = 0"], ["Zu jeder reellen Zahl gibt es eine reelle Quadratwurzel.", "Aus negativen Zahlen gibt es keine reelle Quadratwurzel."], ["Eine Quadratwurzel ist immer kleiner als ihr Radikand.", "Gegenbeispiel: √0,25 = 0,5"], ["3,14 ist genau der Wert von π.", "3,14 ist nur ein Näherungswert. π ist irrational."]];
    return auswahl({ auftrag: "Welche Aussage ist wahr?", richtig: aus(W), falsch: F, hoechstens: 2, tipps: ["Suche zu jeder Aussage ein Gegenbeispiel.", REGEL_ZM, "„Jede ganze Zahl ist eine natürliche Zahl“ ist falsch, denn −30 ist ganz, aber nicht natürlich"] });
  },
};

// ---------- Bäckerei: Definitionsbereich ----------
const REGEL_D = "Der Radikand darf nicht negativ sein. Setze den Radikanden ≥ 0 und löse die Ungleichung.";
const radikand = {
  1() {
    const a = nichtNull(-9, 9), x = ganz(-12, 12), v = x + a, ja = v >= 0, grund = `Der Radikand ist ${zahl(v)}.${ja ? " Er ist nicht negativ." : " Aus negativen Zahlen gibt es keine reelle Wurzel."}`;
    if (Math.abs(v) > 9) return null;
    return einordnen({
      variante: ja ? "ja" : "nein", auftrag: `Ist der Term für x = ${zahl(x)} definiert (G = ℝ)?`, zeilen: [w(linear(1, a))], antworten: [["definiert", grund], ["nicht definiert", grund]], richtig: ja ? 0 : 1,
      tipps: ["Setze die Zahl ein. Was steht dann unter der Wurzel?", "Eine Wurzel ist nur definiert, wenn der Radikand nicht negativ ist. Null ist erlaubt.", `${w("x − 30")}: für x = 40 definiert, für x = 20 nicht, denn 20 − 30 = −10`],
    });
  },
  2() {
    const a = ganz(1, 6), g = nichtNull(-9, 9) / aus([1, 1, 2]), b = -a * g;
    if (!Number.isInteger(b)) return null;
    return {
      auftrag: "Für welche x ist der Wurzelterm definiert?", zeilen: [w(linear(a, b)), "x ≥ {0}"], loesung: [g],
      fehler: [bei([-g], "Prüfe das Vorzeichen beim Umformen."), bei([b], "Setze den ganzen Radikanden ≥ 0 und löse nach x auf."), a !== 1 && bei([-b], "Teile noch durch den Koeffizienten von x."), bei([0], "Nicht x, sondern der ganze Radikand muss mindestens 0 sein.")].filter(Boolean),
      tipps: ["Wann ist eine Wurzel definiert?", REGEL_D, `${w("2x − 60")}: 2x − 60 ≥ 0; x ≥ 30`],
    };
  },
  3() {
    const a = ganz(2, 6), g = nichtNull(-6, 6), b = a * g, art = Math.random() < 0.75, z = zahl;
    if (!art) return auswahl({
      variante: "immer", auftrag: "Welcher Term ist für alle x ∈ ℝ definiert?", richtig: w(`${hoch("x", 2)} + ${a}`), falsch: [[w(`${hoch("x", 2)} − ${a}`), "Setze x = 0 ein: Der Radikand wird negativ."], [w(`−${hoch("x", 2)}`), "Für x = 1 ist der Radikand negativ."], [w(linear(1, a)), `Setze x = −${a + 1} ein: Der Radikand wird negativ.`]],
      tipps: ["Welcher Radikand kann nie negativ werden?", `Es gilt ${hoch("x", 2)} ≥ 0 für jede reelle Zahl x.`, `${w(`${hoch("x", 2)} + 30`)}: Der Radikand ist immer mindestens 30`],
    });
    return auswahl({
      variante: "minus", auftrag: "Für welche x ist der Wurzelterm definiert?", zeilen: [w(`${zahl(b)} − ${a}x`)], richtig: `x ≤ ${z(g)}`,
      falsch: [[`x ≥ ${z(g)}`, "Beim Teilen durch eine negative Zahl dreht sich das Ungleichheitszeichen um."], [`x ≤ ${z(-g)}`, "Prüfe das Vorzeichen der Grenze."], [`x ≥ ${z(-g)}`, "Prüfe Vorzeichen und Ungleichheitszeichen."], [`x &lt; ${z(g)}`, "Der Radikand darf auch 0 sein."]],
      tipps: ["Stelle zum Radikanden eine Ungleichung auf.", `${REGEL_D} Beim Teilen durch eine negative Zahl dreht sich das Zeichen um.`, `${w("100 − 5x")}: −5x ≥ −100; x ≤ 20`],
    });
  },
};

// ---------- Turm: Produkte und Quotienten ----------
const REGEL_P = `${w("a")} · ${w("b")} = ${w("a · b")} und ${w("a")} : ${w("b")} = ${w("a : b")}`;
const produkte = {
  1() {
    const [a, b] = mischen(aus([[2, 8], [2, 18], [3, 12], [2, 32], [3, 27], [5, 20], [2, 50], [4, 9], [5, 45], [6, 24], [3, 48], [8, 18], [7, 28], [12, 27], [5, 80], [10, 40]])), n = Math.sqrt(a * b);
    return {
      auftrag: "Berechne ohne Taschenrechner.", zeilen: [`${w(a)} · ${w(b)} = {0}`], loesung: [n],
      fehler: [bei([a * b], "Das ist der Radikand. Ziehe noch die Wurzel."), bei([rund(a * b / 2)], "Ziehe aus dem Produkt die Wurzel, statt zu halbieren."), bei([a + b], "Multipliziere die Radikanden.")],
      tipps: ["Fasse beide Wurzeln zu einer zusammen.", REGEL_P, `${w(20)} · ${w(45)} = ${w(900)} = 30`],
    };
  },
  2() {
    const q = ganz(2, 9), b = aus([2, 3, 5, 6, 7]), a = q * q * b, teil = Math.random() < 0.5;
    if (teil) {
      const [m, n] = [ganz(2, 9), ganz(2, 12)];
      return m === n ? null : {
        variante: "zerlegen", auftrag: "Zerlege den Radikanden und berechne.", zeilen: [`${w(`${m * m} · ${n * n}`)} = {0}`], loesung: [m * n],
        fehler: [bei([m + n], "Das Rechenzeichen bleibt ein Mal: Multipliziere die Wurzeln."), bei([m * m * n * n], "Ziehe aus beiden Faktoren die Wurzel.")],
        tipps: ["Aus welchen Faktoren kannst du einzeln die Wurzel ziehen?", REGEL_P, `${w("400 · 900")} = 20 · 30 = 600`],
      };
    }
    return {
      variante: "quotient", auftrag: "Berechne ohne Taschenrechner.", zeilen: [`${w(a)} : ${w(b)} = {0}`], loesung: [q],
      fehler: [bei([q * q], "Das ist der Radikand. Ziehe noch die Wurzel."), bei([a - b], "Dividiere die Radikanden.")],
      tipps: ["Fasse beide Wurzeln zu einer zusammen.", REGEL_P, `${w(1800)} : ${w(2)} = ${w(900)} = 30`],
    };
  },
  3() {
    const [a, b] = mischen(aus([[2, 8], [2, 18], [3, 12], [5, 20], [3, 27], [2, 32], [6, 24]])), p = ganz(2, 6), q = ganz(2, 6), n = Math.sqrt(a * b);
    if (Math.random() < 0.4) {
      const r = aus(quadratfrei.slice(0, 7)), v = p * q * r;
      return {
        variante: "gleich", auftrag: "Berechne den Wert des Terms.", zeilen: [`${mal(p, r)} · ${mal(q, r)} = {0}`], loesung: [v],
        fehler: [bei([p * q], `${w(r)} · ${w(r)} = ${r} fehlt noch.`), bei([p * q * r * r], `${w(r)} · ${w(r)} ist ${r}, nicht ${r * r}.`), bei([(p + q) * r], "Die Faktoren vor den Wurzeln werden multipliziert.")],
        tipps: ["Ordne: Zahlen zu Zahlen, Wurzeln zu Wurzeln.", `${w("a")} · ${w("a")} = a`, `10${w(3)} · 20${w(3)} = 200 · 3 = 600`],
      };
    }
    return {
      variante: "faktor", auftrag: "Berechne den Wert des Terms.", zeilen: [`${mal(p, a)} · ${mal(q, b)} = {0}`], loesung: [p * q * n],
      fehler: [bei([n], "Multipliziere auch die Faktoren vor den Wurzeln."), bei([p * q * a * b], "Ziehe aus dem Produkt der Radikanden noch die Wurzel."), bei([(p + q) * n], "Die Faktoren vor den Wurzeln werden multipliziert."), bei([p * q], "Der Wert der Wurzeln fehlt noch.")],
      tipps: ["Ordne: Zahlen zu Zahlen, Wurzeln zu Wurzeln.", REGEL_P, `10${w(20)} · 3${w(45)} = 30 · ${w(900)} = 900`],
    };
  },
};

// ---------- Nahkampf: teilweise Wurzel ziehen ----------
const REGEL_R = "Zerlege den Radikanden in eine möglichst große Quadratzahl und einen Rest. Aus der Quadratzahl ziehst du die Wurzel, der Rest bleibt stehen.";
const radizieren = {
  1() {
    const k = ganz(2, 9), n = aus([2, 3, 5, 6, 7]);
    return {
      auftrag: "Ziehe teilweise die Wurzel.", zeilen: [`${w(k * k * n)} = ${w(`${k * k} · ${n}`)} = {0} · ${w(n)}`], loesung: [k],
      fehler: [bei([k * k], `Ziehe aus ${k * k} noch die Wurzel.`), bei([rund(k * k / 2)], "Ziehe die Wurzel, statt zu halbieren.")],
      tipps: ["Aus welchem Faktor kannst du die Wurzel ziehen?", REGEL_R, `${w(1100)} = ${w("100 · 11")} = 10${w(11)}`],
    };
  },
  2() {
    const k = ganz(2, 10), n = aus([2, 3, 5, 6, 7, 10]), hin = Math.random() < 0.6;
    return hin ? {
      variante: "hinaus", auftrag: "Ziehe so weit wie möglich die Wurzel.", zeilen: [`${w(k * k * n)} = {0} · ${w("{1}")}`], loesung: [k, n],
      fehler: [bei([n, k], "Vertauscht: Die Wurzel aus der Quadratzahl steht vorne."), bei([k * k, n], "Ziehe aus der Quadratzahl noch die Wurzel."), [(v) => v[0] > 0 && v[0] < k && Math.abs(v[0] * v[0] * v[1] - k * k * n) < 1e-9, "Die Umformung stimmt. Im Radikanden steckt aber noch eine Quadratzahl."]],
      tipps: ["Durch welche Quadratzahlen (4, 9, 16, 25, …) ist der Radikand teilbar?", REGEL_R, `${w(4400)} = ${w("400 · 11")} = 20${w(11)}`],
    } : {
      variante: "hinein", auftrag: "Schreibe unter eine Wurzel.", zeilen: [`${mal(k, n)} = ${w("{0}")}`], loesung: [k * k * n],
      fehler: [bei([k * n], `Quadriere die ${k}, bevor du sie unter die Wurzel ziehst.`), bei([(k * n) ** 2], `Nur die ${k} wird quadriert.`), bei([k * k + n], "Unter der Wurzel wird multipliziert.")],
      tipps: ["Als Wurzel welcher Zahl kannst du den Faktor vor der Wurzel schreiben?", `a${w("b")} = ${w("a<sup>2</sup> · b")}`, `20${w(11)} = ${w("400 · 11")} = ${w(4400)}`],
    };
  },
  3() {
    const n = aus([2, 3, 5, 6, 7]), [a, b] = [ganz(2, 9), ganz(1, 7)], s = Math.random() < 0.5 ? 1 : -1, c = Math.random() < 0.4 ? ganz(2, 4) : 1, e = a * c + s * b;
    if (a === b || !e) return null;
    return {
      auftrag: "Fasse so weit wie möglich zusammen.", zeilen: [`${mal(c, a * a * n)} ${s < 0 ? "−" : "+"} ${w(b * b * n)} = {0} · ${w(n)}`], loesung: [e],
      fehler: [bei([a * a * c + s * b * b], "Ziehe aus den Quadratzahlen noch die Wurzel."), bei([-e], "Prüfe das Vorzeichen."), bei([a * c - s * b], "Prüfe das Rechenzeichen zwischen den Wurzeln."), c > 1 && bei([a + s * b], "Der Faktor vor der ersten Wurzel fehlt."), bei([a * c * b], "Die Wurzeln werden addiert oder subtrahiert, nicht multipliziert.")].filter(Boolean),
      tipps: ["Ziehe zuerst aus beiden Radikanden teilweise die Wurzel.", `Nur Vielfache derselben Wurzel lassen sich zusammenfassen: a${w("n")} + b${w("n")} = (a + b)${w("n")}`, `${w(1100)} + ${w(4400)} = 10${w(11)} + 20${w(11)} = 30${w(11)}`],
    };
  },
};

// ---------- WPFG I, Fernkampf: Nenner rational machen ----------
const REGEL_N = `Erweitere den Bruch mit der Wurzel, die im Nenner steht. Dann gilt ${w("a")} · ${w("a")} = a.`;
const nenner = {
  1() {
    const n = aus([2, 3, 5, 6, 7]), k = ganz(2, 9);
    return {
      auftrag: "Mache den Nenner rational und kürze.", zeilen: [`${bruch(k * n, w(n))} = {0} · ${w(n)}`], loesung: [k],
      fehler: [bei([k * n], `Kürze noch mit ${n}.`), bei([rund(k * n * n)], "Der erweiterte Nenner steht unter dem Bruchstrich. Teile durch ihn.")],
      tipps: ["Womit musst du erweitern, damit die Wurzel im Nenner verschwindet?", REGEL_N, `${bruch(110, w(11))} = ${bruch(`110 · ${w(11)}`, 11)} = 10${w(11)}`],
    };
  },
  2() {
    const n = aus([2, 3, 5, 6, 7, 10]), z = ganz(1, 9), k = Math.random() < 0.5 ? ganz(2, 5) : 1, g = (a, b) => (b ? g(b, a % b) : a), t = g(z, k * n), l = [z / t, (k * n) / t];
    if (l[1] === 1) return null;
    return {
      auftrag: "Mache den Nenner rational. Kürze so weit wie möglich.", zeilen: [`${bruch(z, mal(k, n))} = ${bruch(`{0} · ${w(n)}`, "{1}")}`], loesung: l,
      fehler: [[(v) => v[1] !== 0 && Math.abs(v[0] * l[1] - v[1] * l[0]) < 1e-9 && v[0] !== l[0], "Der Bruch stimmt. Kürze ihn noch vollständig."], k > 1 && bei([z, n], `Der Faktor ${k} im Nenner fehlt.`), bei([z, k * n * n], `${w(n)} · ${w(n)} = ${n}`), halb(0, l, "Der Zähler stimmt. Prüfe den Nenner."), halb(1, l, "Der Nenner stimmt. Prüfe den Zähler.")].filter(Boolean),
      tipps: ["Womit musst du erweitern, damit die Wurzel im Nenner verschwindet?", REGEL_N, `${bruch(3, `2${w(11)}`)} = ${bruch(`3 · ${w(11)}`, "2 · 11")} = ${bruch(`3${w(11)}`, 22)}`],
    };
  },
  3() {
    const a = ganz(2, 6), n = aus([2, 3, 5, 6, 7]), d = a * a - n, k = ganz(1, 5), s = Math.random() < 0.5 ? 1 : -1;
    if (Math.abs(d) < 1 || d < 0) return null;
    return {
      auftrag: "Mache den Nenner mit der dritten binomischen Formel rational.", zeilen: [`${bruch(k * d, `${a} ${s > 0 ? "+" : "−"} ${w(n)}`)} = {0} + {1} · ${w(n)}`], loesung: [k * a, -s * k],
      fehler: [bei([k * a, s * k], "Erweitere mit dem anderen Vorzeichen, sonst bleibt die Wurzel im Nenner stehen."), bei([k * d * a, -s * k * d], `Kürze noch mit dem Nenner ${d}.`), halb(0, [k * a, -s * k], "Die erste Zahl stimmt. Prüfe den Faktor vor der Wurzel und sein Vorzeichen."), halb(1, [k * a, -s * k], "Der Faktor vor der Wurzel stimmt. Prüfe die erste Zahl.")],
      tipps: ["Mit welcher Klammer entsteht im Nenner a² − b²?", `(a + ${w("b")})(a − ${w("b")}) = ${hoch("a", 2)} − b. Erweitere mit der passenden Klammer.`, `${bruch(89, `10 + ${w(11)}`)} = ${bruch(`89 · (10 − ${w(11)})`, "100 − 11")} = 10 − ${w(11)}`],
    };
  },
};

// ---------- WPFG II/III, Fernkampf: Wurzeln in Geometrie und Termen ----------
const anwenden = {
  1() {
    const n = ganz(5, 20), [was, e] = aus([["Eine quadratische Terrasse ist {A} m² groß.", "m"], ["Ein quadratisches Beet hat den Flächeninhalt {A} m².", "m"], ["Eine quadratische Fliese hat den Flächeninhalt {A} cm².", "cm"], ["Ein quadratischer Bauplatz ist {A} m² groß.", "m"]]), umfang = Math.random() < 0.4;
    return {
      variante: umfang ? "umfang" : "seite", auftrag: umfang ? "Berechne den Umfang." : "Berechne die Seitenlänge.", frage: was.replace("{A}", n * n), zeilen: [`{0} ${e}`], loesung: [umfang ? 4 * n : n],
      fehler: [bei([rund(n * n / 4)], "Du hast durch 4 geteilt. Gegeben ist der Flächeninhalt, nicht der Umfang."), umfang && bei([n], "Das ist die Seitenlänge. Berechne noch den Umfang."), !umfang && bei([rund(n * n / 2)], "Ziehe die Wurzel, statt zu halbieren."), umfang && bei([4 * n * n], "Berechne zuerst die Seitenlänge.")].filter(Boolean),
      tipps: ["Wie hängen Seitenlänge und Flächeninhalt eines Quadrats zusammen?", `Aus A = ${hoch("a", 2)} folgt a = ${w("A")}.`, `A = 900 m²: a = ${w(900)} m = 30 m, u = 120 m`],
    };
  },
  2() {
    const n = aus([2, 3, 5, 6, 7]), [p, q] = [ganz(2, 5), ganz(2, 5)], a = p * p * n, b = q * q * n, s = Math.random() < 0.6 ? 1 : -1, e = n * (p + s * q);
    if (p === q || e <= 0) return null;
    return {
      auftrag: "Multipliziere aus und berechne.", zeilen: [`${w(n)} · (${w(a)} ${s < 0 ? "−" : "+"} ${w(b)}) = {0}`], loesung: [e],
      fehler: [bei([p + s * q], `Aus ${w(n)} · ${w(a)} wird ${w(n * a)}. Multipliziere die Radikanden.`), bei([n * (p - s * q)], "Prüfe das Rechenzeichen in der Klammer."), bei([n * p], "Multipliziere auch das zweite Glied der Klammer.")],
      tipps: ["Multipliziere die Wurzel vor der Klammer mit jedem Glied.", `Distributivgesetz: ${w("a")} · (${w("b")} + ${w("c")}) = ${w("a · b")} + ${w("a · c")}`, `${w(10)} · (${w(40)} + ${w(90)}) = ${w(400)} + ${w(900)} = 50`],
    };
  },
  3() {
    const n = aus([4, 9, 16, 25]), a = ganz(3, 12), art = Math.random() < 0.5, k = Math.sqrt(n);
    if (art) return {
      variante: "vielfach", auftrag: "Berechne die Seitenlänge des großen Quadrats.", frage: `Ein Quadrat hat die Seitenlänge ${a} cm. Ein zweites Quadrat hat den ${n}-fachen Flächeninhalt.`, zeilen: ["{0} cm"], loesung: [a * k],
      fehler: [bei([a * n], "Der Flächeninhalt wächst mit dem Quadrat der Seitenlänge."), bei([a * a * n], "Das ist der Flächeninhalt. Ziehe noch die Wurzel."), bei([a + k], "Die Seitenlänge wird vervielfacht, nicht um eine Zahl verlängert.")],
      tipps: ["Wie groß sind die beiden Flächeninhalte?", `Beim ${n}-fachen Flächeninhalt ist die Seite ${w(n)}-mal so lang.`, `Seite 20 cm, 100-facher Flächeninhalt: 20 · ${w(100)} = 200 cm`],
    };
    const z = aus([[2, 8], [3, 12], [2, 18], [3, 27], [5, 20], [4, 9], [4, 25], [9, 16], [2, 32]]), s = Math.sqrt(z[0] * z[1]);
    return {
      variante: "rechteck", auftrag: "Berechne die Seitenlänge des Quadrats.", frage: `Ein Rechteck ist ${z[1] * 2} cm lang und ${z[0] * 2} cm breit. Ein Quadrat hat denselben Flächeninhalt.`, zeilen: ["{0} cm"], loesung: [2 * s],
      fehler: [bei([z[0] + z[1]], "Das ist der Mittelwert der Seiten. Das Quadrat hat denselben Flächeninhalt, nicht denselben Umfang."), bei([4 * z[0] * z[1]], "Das ist der Flächeninhalt. Ziehe noch die Wurzel.")],
      tipps: ["Berechne zuerst den Flächeninhalt des Rechtecks.", `Für das Quadrat gilt ${hoch("a", 2)} = A, also a = ${w("A")}.`, `Rechteck 45 cm × 20 cm: A = 900 cm², a = ${w(900)} cm = 30 cm`],
    };
  },
};

const GEMEINSAM = { holzfaeller: ["Quadratwurzeln", quadratwurzeln], steinbruch: ["Wurzeln abschätzen", abschaetzen], feld: ["Gleichungen x² = a", gleichungen], muehle: ["Rational oder irrational?", zahlenmengen], baeckerei: ["Definitionsbereich von Wurzeltermen", radikand], turm: ["Produkte und Quotienten von Wurzeln", produkte], wache: ["Teilweise Wurzel ziehen", radizieren] };
const TYPEN = {
  I: themaTypen({ ...GEMEINSAM, werfer: ["Nenner rational machen", nenner] }),
  "II/III": themaTypen({ ...GEMEINSAM, werfer: ["Wurzeln anwenden", anwenden] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
