// Aufgabenvorlagen zum Lernbereich „Bruchterme und Bruchgleichungen“ (Klasse 8, WPFG I und II/III, inhaltsgleich).
// Kürzen und Multiplizieren von Bruchtermen steht zwar im Buch, aber nicht im Lehrplan und fehlt deshalb hier.
import { ganz, aus, mischen, zahl, bruch } from "./satz.js";
import { auswahl, bei, einordnen, halb, mit, nichtNull, rund, tabelle, themaTypen } from "./vorlagen.js";
import { linear, mengeAus } from "./terme.js";

const ohne = (...n) => `ℚ∖${mengeAus(n.map(zahl).join("; "))}`;
const REGEL_D = "Durch null darf man nicht teilen. Alle Zahlen, für die der Nenner null wird, gehören nicht zur Definitionsmenge D.";
const ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a));

// ---------- Holzfäller: Bruchterme erkennen ----------
const erkennen = {
  1() {
    const a = ganz(2, 9), b = ganz(2, 9), c = nichtNull(-9, 9), v = aus(["x", "a", "y"]), mitV = [bruch(a, v), bruch(b, `${v}${c < 0 ? " − " : " + "}${Math.abs(c)}`), bruch(`${a}${v}`, `${v}${c < 0 ? " + " : " − "}${Math.abs(c)}`), bruch(`${v} + ${b}`, `${a}${v}`)];
    const ohneV = [bruch(v, a), bruch(`${v}${c < 0 ? " − " : " + "}${Math.abs(c)}`, b), `${bruch(1, a)}(${v} + ${b})`, bruch(`${a}${v}`, b)], ja = Math.random() < 0.6;
    if (a === b) return null;
    return auswahl({
      variante: ja ? "ja" : "nein", auftrag: ja ? "Welcher Term ist ein Bruchterm?" : "Welcher Term ist kein Bruchterm?", richtig: aus(ja ? mitV : ohneV),
      falsch: (ja ? ohneV : mitV).map((t) => [t, ja ? "Hier steht die Variable nicht im Nenner." : "Hier steht die Variable im Nenner. Das ist ein Bruchterm."]),
      tipps: ["Wo steht die Variable: im Zähler oder im Nenner?", "Terme mit mindestens einer Variablen im Nenner heißen Bruchterme.", `${bruch(12, "z")} ist ein Bruchterm, ${bruch("z", 12)} ist keiner`],
    });
  },
  2() {
    const n = nichtNull(-9, 9), z = nichtNull(-9, 9), art = ganz(0, 2), x = [n, z, 0][art], wert = (x - z) / (x - n);
    if (n === z || n === -z) return null;
    const grund = [`Für x = ${zahl(x)} wird der Nenner null.`, `Für x = ${zahl(x)} wird der Zähler null, der Nenner aber nicht.`, "Setze ein: Weder Zähler noch Nenner werden null."][art];
    return einordnen({
      auftrag: `Setze x = ${zahl(x)} ein. Was gilt für den Termwert?`, zeilen: [`T(x) = ${bruch(linear(1, -z), linear(1, -n))}`],
      antworten: ["Er ist nicht definiert", "Er ist null", "Er ist definiert und nicht null"].map((t) => [t, grund]), richtig: art === 2 && !wert ? 1 : art,
      tipps: ["Berechne zuerst den Nenner, dann den Zähler.", "Ist der Nenner null, ist der Term nicht definiert. Ist nur der Zähler null, hat der Term den Wert 0.", `${bruch("x − 12", "x + 15")}: Für x = −15 nicht definiert, für x = 12 ist der Termwert 0`],
    });
  },
  3() {
    const d = nichtNull(-9, 9), k = ganz(2, 5), z = ganz(2, 9), T = (n) => bruch(z, n);
    return auswahl({
      auftrag: "Welcher Bruchterm hat diese Definitionsmenge?", zeilen: [`D = ${ohne(d)}`], richtig: T(Math.random() < 0.5 ? linear(k, -k * d) : `${k}(${linear(1, -d)})`),
      falsch: [[T(linear(k, k * d)), "Setze die ausgeschlossene Zahl ein: Dieser Nenner wird dabei nicht null."], [T(linear(1, d)), "Setze die ausgeschlossene Zahl ein: Dieser Nenner wird dabei nicht null."], [T(linear(k, -d)), "Setze die ausgeschlossene Zahl ein. Auch der Koeffizient von x zählt."], [bruch(linear(1, -d), z), "Hier wird der Zähler null. Entscheidend ist der Nenner."]],
      tipps: ["Welcher Nenner wird für die ausgeschlossene Zahl null?", REGEL_D, `D = ${ohne(20)} passt zu ${bruch(7, "3x − 60")}, denn 3 · 20 − 60 = 0`],
    });
  },
};

// ---------- Steinbruch: Definitionsmenge ----------
const D1 = "D = ℚ∖{{0}}", D2 = "D = ℚ∖&#123;{0}; {1}&#125;";
const definitionsmenge = {
  1() {
    const n = nichtNull(-15, 15), z = ganz(2, 9), minus = Math.random() < 0.25, a = ganz(1, 9);
    return {
      auftrag: "Bestimme die Definitionsmenge.", zeilen: [bruch(Math.random() < 0.4 ? `${z}x` : z, minus ? `${zahl(n)} − x` : linear(1, -n)), D1], loesung: [n],
      fehler: [bei([-n], "Setze deine Zahl ein: Der Nenner wird nicht null. Prüfe das Vorzeichen."), bei([0], n === a ? "Setze null ein." : "Für x = 0 wird der Nenner nicht null."), bei([z], "Der Zähler spielt für die Definitionsmenge keine Rolle.")],
      tipps: ["Für welche Zahl wird der Nenner null?", REGEL_D, `${bruch(3, "x + 20")}: x + 20 = 0 für x = −20, also D = ${ohne(-20)}`],
    };
  },
  2() {
    const k = nichtNull(-6, 9), n = nichtNull(-12, 12) / aus([1, 1, 2]), c = rund(-k * n), z = ganz(2, 9);
    if (Math.abs(k) < 2 || !Number.isInteger(c)) return null;
    return {
      auftrag: "Bestimme die Definitionsmenge.", zeilen: [bruch(aus([z, `${z}x`, `x + ${z}`]), aus([linear(k, c), Number.isInteger(n) ? `${zahl(k)}(${linear(1, -n)})` : linear(k, c)])), D1], loesung: [n],
      fehler: [bei([-n], "Setze deine Zahl ein: Der Nenner wird nicht null. Prüfe das Vorzeichen."), bei([-c], "Teile noch durch den Koeffizienten von x."), bei([c], "Setze den Nenner gleich null und löse die Gleichung."), bei([-z], "Hier wird der Zähler null. Entscheidend ist der Nenner.")],
      tipps: ["Setze den Nenner gleich null.", REGEL_D, `${bruch(3, "4x − 60")}: 4x − 60 = 0; 4x = 60; x = 15, also D = ${ohne(15)}`],
    };
  },
  3() {
    const a = nichtNull(-9, 9), faktor = Math.random() < 0.4, b = faktor ? 0 : nichtNull(-9, 9), k = ganz(2, 5), z = ganz(2, 9);
    if (a === b || a === -b) return null;
    const nenner = faktor ? aus([`${k}x(${linear(1, -a)})`, `x<sup>2</sup>${a < 0 ? " + " : " − "}${Math.abs(a) === 1 ? "" : Math.abs(a)}x`]) : aus([`(${linear(1, -a)})(${linear(1, -b)})`, `(${linear(1, -a)})(${linear(k, -k * b)})`]);
    return {
      variante: faktor ? "x" : "klammern", auftrag: "Bestimme die Definitionsmenge. Die Reihenfolge ist egal.", zeilen: [bruch(z, nenner), D2], loesung: [a, b],
      richtig: (w) => (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a),
      fehler: [[(w) => w[0] === -a && w[1] === -b && b !== 0 || w[0] === -b && w[1] === -a && b !== 0, "Setze deine Zahlen ein: Der Nenner wird nicht null. Prüfe die Vorzeichen."], [(w) => w[0] === w[1], "Es gibt zwei verschiedene Zahlen."], [(w) => [a, b].includes(w[0]) !== [a, b].includes(w[1]), faktor ? "Eine Zahl stimmt. Ein Produkt ist null, wenn einer der Faktoren null ist, also auch für x = 0." : "Eine Zahl stimmt. Setze beide Klammern einzeln gleich null."]],
      tipps: [faktor ? "Schreibe den Nenner als Produkt. Wann ist ein Produkt null?" : "Wann ist ein Produkt null?", `Ein Produkt ist null, wenn mindestens ein Faktor null ist. ${REGEL_D}`, `${bruch(3, "(x − 20)(x + 11)")}: x = 20 oder x = −11, also D = ${ohne(20, -11)}`],
    };
  },
};

// ---------- Feld: Termwerte ----------
const termwerte = {
  1() {
    const n = nichtNull(-6, 9), x = nichtNull(-6, 12), t = nichtNull(-9, 9), z = t * (x + n);
    if (x + n === 0 || z < 2 || z > 60 || Math.abs(x + n) < 2) return null;
    return {
      auftrag: "Berechne den Termwert.", zeilen: [`T(x) = ${bruch(z, linear(1, n))}`, `T(${zahl(x)}) = {0}`], loesung: [t],
      fehler: [bei([-t], "Der Betrag stimmt. Prüfe das Vorzeichen."), bei([rund(z / x + n)], "Berechne zuerst den ganzen Nenner. Der Bruchstrich wirkt wie eine Klammer."), bei([rund(z / (x - n))], "Prüfe das Rechenzeichen im Nenner."), bei([x + n], "Das ist der Nenner. Teile noch den Zähler durch ihn.")],
      tipps: ["Welche Zahl steht nach dem Einsetzen im Nenner?", "Setze die Zahl für x ein, berechne Zähler und Nenner getrennt und teile dann.", `T(x) = ${bruch(75, "x − 5")}: T(20) = ${bruch(75, 15)} = 5`],
    };
  },
  2() {
    const a = ganz(2, 6), b = nichtNull(-9, 9), c = nichtNull(-6, 6), x = nichtNull(-9, 9), n = x + c, z = a * x + b, t = rund(z / n);
    if (!n || Math.abs(n) < 2 || !z || !Number.isInteger(2 * t) || z === n) return null;
    return {
      auftrag: "Berechne den Termwert.", zeilen: [`T(x) = ${bruch(linear(a, b), linear(1, c))}`, `T(${zahl(x)}) = {0}`], loesung: [t],
      fehler: [bei([-t], "Der Betrag stimmt. Prüfe die Vorzeichen in Zähler und Nenner."), bei([rund(n / z)], "Zähler und Nenner sind vertauscht."), bei([z], "Teile noch durch den Nenner."), bei([rund((a * x - b) / n)], "Prüfe das Vorzeichen im Zähler."), bei([rund((a + x + b) / n)], `${a}x bedeutet ${a} · x.`)],
      tipps: ["Berechne Zähler und Nenner einzeln.", "Setze negative Zahlen in Klammern ein. Der Bruchstrich wirkt wie eine Klammer.", `T(x) = ${bruch("7x + 10", "x − 5")}: T(−10) = ${bruch("−60", "−15")} = 4`],
    };
  },
  3() {
    const A = aus([12, 18, 24, 30, 36, 48, 60]), p = ganz(1, 3), xs = mischen([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x > p && Number.isInteger((2 * A) / (x - p)))).slice(0, 3).sort((a, b) => a - b), b = xs.map((x) => A / (x - p));
    if (xs.length < 3) return null;
    return {
      auftrag: "Berechne die Länge der zweiten Seite b (in cm).", frage: `Alle Rechtecke haben den Flächeninhalt ${A} cm². Die Seite a ist (x − ${p}) cm lang.`, zeilen: [`<span class="klein">b = ${bruch(A, `x − ${p}`)} cm</span>`, tabelle(["x", ...xs], ["b", "{0}", "{1}", "{2}"])], loesung: b, daten: [A, p, xs].join(),
      fehler: [bei(xs.map((x) => rund(A / x)), `Die Seite a ist nicht x cm lang, sondern (x − ${p}) cm.`), bei(xs.map((x) => rund(A / (x + p))), "Prüfe das Rechenzeichen im Nenner."), bei(xs.map((x) => x - p), "Das ist die Seite a. Teile den Flächeninhalt durch sie."), bei(xs.map((x) => A * (x - p)), "Flächeninhalt = a · b, also b = Flächeninhalt : a.")],
      tipps: ["Wie lang ist a für die erste Belegung von x?", `Flächeninhalt = a · b, also b = Flächeninhalt : a. Für x = ${p} gäbe es kein Rechteck, der Nenner wäre null.`, "200 cm², a = (x − 5) cm, x = 25: a = 20 cm, b = 200 : 20 = 10 cm"],
    };
  },
};

// ---------- Mühle: Verhältnisgleichungen ----------
const L = "L = {{0}}";
const REGEL_KREUZ = `Aus ${bruch("a", "b")} = ${bruch("c", "d")} folgt durch Multiplizieren mit beiden Nennern a · d = c · b („über Kreuz“).`;
const verhaeltnis = {
  1() {
    const p = ganz(1, 9), q = ganz(2, 9), k = ganz(2, 12), links = Math.random() < 0.5, x = p * k, n = q * k;
    if (ggt(p, q) > 1) return null;
    return {
      auftrag: "Bestimme die Lösungsmenge der Verhältnisgleichung.", zeilen: [links ? `${bruch("x", n)} = ${bruch(p, q)}` : `${bruch(p, q)} = ${bruch("x", n)}`, L], loesung: [x],
      fehler: [bei([n - q + p], "Bei gleichen Verhältnissen wird mit derselben Zahl multipliziert, nicht addiert."), bei([rund((n * q) / p)], "Du hast mit dem falschen Bruch gerechnet. Multipliziere beide Seiten mit dem Nenner unter x."), bei([k], "Das ist der Faktor, mit dem erweitert wurde. Multipliziere noch den Zähler."), bei([n * p], "Teile noch durch den anderen Nenner.")],
      tipps: ["Womit musst du beide Seiten multiplizieren, damit x allein steht?", "Multipliziere beide Seiten mit dem Nenner unter x.", `${bruch(11, 15)} = ${bruch("x", 300)} | · 300; x = ${bruch("11 · 300", 15)} = 220`],
    };
  },
  2() {
    const q = ganz(2, 9), p = ganz(2, 12), k = ganz(2, 9), art = Math.random() < 0.5, n = q * k, w = p * k;
    if (ggt(p, q) > 1) return null;
    if (art) {
      const c = nichtNull(-12, 12), x = w - c;
      return {
        variante: "summe", auftrag: "Bestimme die Lösungsmenge der Verhältnisgleichung.", zeilen: [`${bruch(p, q)} = ${bruch(linear(1, c), n)}`, L], loesung: [x],
        fehler: [bei([w], "So groß ist der ganze Zähler. Löse noch nach x auf."), bei([w + c], "Beim letzten Schritt stimmt das Rechenzeichen nicht."), bei([-x], "Der Betrag stimmt. Prüfe das Vorzeichen.")],
        tipps: ["Wie groß muss der ganze Zähler rechts sein?", "Multipliziere beide Seiten mit dem Nenner unter x. Löse dann die lineare Gleichung.", `${bruch(11, 15)} = ${bruch("x + 20", 150)}; x + 20 = 110; x = 90`],
      };
    }
    const m = ganz(2, 5), x = rund(w / m);
    if (!Number.isInteger(2 * x)) return null;
    return {
      variante: "faktor", auftrag: "Bestimme die Lösungsmenge der Verhältnisgleichung.", zeilen: [`${bruch(p, q)} = ${bruch(`${m}x`, n)}`, L], loesung: [x],
      fehler: [bei([w], `So groß ist ${m}x. Teile noch durch ${m}.`), bei([w * m], `Teile durch ${m}, statt zu multiplizieren.`), bei([w - m], `${m}x bedeutet ${m} · x. Teile durch ${m}.`)],
      tipps: ["Wie groß muss der ganze Zähler rechts sein?", "Multipliziere beide Seiten mit dem Nenner unter x. Löse dann die lineare Gleichung.", `${bruch(11, 15)} = ${bruch("10x", 150)}; 10x = 110; x = 11`],
    };
  },
  3() {
    const a = nichtNull(-9, 9), b = ganz(2, 9), c = nichtNull(-9, 9), d = ganz(2, 9), z = a * d - c * b, k = b - d, x = z / k;
    if (!k || !Number.isInteger(x) || !x || Math.abs(x) > 40 || x + a === 0 || a === c) return null;
    return {
      auftrag: "Bestimme die Lösungsmenge der Gleichung.", zeilen: [`${bruch(linear(1, a), b)} = ${bruch(linear(1, c), d)}`, L], loesung: [x],
      fehler: [bei([-x], "Der Betrag stimmt. Prüfe das Vorzeichen."), bei([rund((a - c) / k)], "Multipliziere den ganzen Zähler. Setze dafür eine Klammer."), bei([rund((a * b - c * d) / (d - b))], "Multipliziere über Kreuz: jeden Zähler mit dem Nenner der anderen Seite.")],
      tipps: ["Multipliziere mit beiden Nennern. Welche Klammern brauchst du?", REGEL_KREUZ, `${bruch("x + 10", 12)} = ${bruch("x − 5", 11)}; 11(x + 10) = 12(x − 5); 11x + 110 = 12x − 60; x = 170`],
    };
  },
};

// ---------- Bäckerei: Verhältnisse im Alltag ----------
const MISCHUNG = [["Haferflocken und Nüsse", "Haferflocken", "Nüsse", "g", 10], ["Sirup und Wasser", "Sirup", "Wasser", "ml", 20], ["Kies und Zement", "Kies", "Zement", "kg", 2], ["Pfefferminze und Kamille", "Pfefferminze", "Kamille", "g", 5], ["Apfelsaft und Mineralwasser", "Apfelsaft", "Mineralwasser", "ml", 50]];
const alltag = {
  1() {
    const [t, u, v, e, s] = aus(MISCHUNG), p = ganz(1, 7), q = ganz(2, 9), k = ganz(2, 9) * s, hin = Math.random() < 0.6;
    if (p === q || ggt(p, q) > 1) return null;
    const [geg, ges, a, b] = hin ? [u, v, p, q] : [v, u, q, p];
    return {
      auftrag: `Wie viel ${{ g: "Gramm", ml: "Milliliter", kg: "Kilogramm" }[e]} ${ges} braucht man?`, frage: `${t} werden im Verhältnis ${p} : ${q} gemischt. Es sind ${mit(a * k, e)} ${geg} da.`, zeilen: [`{0} ${e}`], loesung: [b * k],
      fehler: [bei([rund((a * k * a) / b)], "Du hast das Verhältnis umgedreht."), bei([a * k + b - a], "Verhältnisse rechnest du mit Multiplizieren und Dividieren, nicht mit Addieren."), bei([k], "So groß ist ein Teil. Multipliziere noch."), bei([rund((a * k * b) / (a + b))], "Die gegebene Menge ist nur eine Zutat, nicht die ganze Mischung.")],
      tipps: ["Welche Zahl im Verhältnis gehört zur gegebenen Menge?", `Stelle eine Verhältnisgleichung auf: ${bruch("gesucht", "gegeben")} = ${bruch("Teile gesucht", "Teile gegeben")}`, `Verhältnis 11 : 13, erste Zutat 220 g: ${bruch("x", 220)} = ${bruch(13, 11)}; x = 260`],
    };
  },
  2() {
    const p = ganz(1, 7), q = ganz(2, 9), k = ganz(2, 9), s = (p + q) * k;
    if (p === q || ggt(p, q) > 1 || s < 12) return null;
    const [was, eins, zwei] = aus([["In einer Kiste liegen {s} Äpfel und Birnen", "Äpfel", "Birnen"], ["In einem Chor singen {s} Kinder und Erwachsene", "Kinder", "Erwachsene"], ["In einem Gehege leben {s} Schafe und Ziegen", "Schafe", "Ziegen"], ["In einem Sack sind {s} rote und blaue Kugeln", "rote Kugeln", "blaue Kugeln"]]);
    return {
      auftrag: "Berechne beide Anzahlen.", frage: `${was.replace("{s}", s)}. Es gilt: ${eins} : ${zwei} = ${p} : ${q}.`, zeilen: [`${eins}: {0}`, `${zwei}: {1}`], loesung: [p * k, q * k],
      fehler: [bei([q * k, p * k], "Du hast die beiden Anzahlen vertauscht."), bei([rund((s * p) / q), null], "Die Gesamtzahl besteht aus beiden Teilen zusammen."), [(w) => w[0] + w[1] !== s, `Zusammen müssen es ${s} sein.`], bei([null, null], "Prüfe, ob das Verhältnis passt.")].slice(0, 3),
      tipps: [`Aus wie vielen gleichen Teilen besteht die Gesamtzahl?`, `Nenne die erste Anzahl x, dann ist die zweite Gesamtzahl − x. Es gilt ${bruch("x", "Gesamtzahl − x")} = Verhältnis.`, `240 im Verhältnis 11 : 13: 24 Teile, ein Teil ist 10. Also 110 und 130`],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const m = aus([40, 50, 60, 80, 100, 120, 200]), f = aus([40, 50, 80, 100, 150, 200]), k = ganz(4, 20), x = rund((m * f) / k);
      if (!Number.isInteger(x) || k >= m || k >= f || x < m + f) return null;
      return {
        variante: "fische", auftrag: "Wie viele Fische leben schätzungsweise im Teich?", frage: `In einem Teich werden ${m} Fische gefangen, markiert und wieder ausgesetzt. Später werden ${f} Fische gefangen, davon sind ${k} markiert.`, zeilen: ["ungefähr {0} Fische"], loesung: [x],
        fehler: [bei([rund((f * k) / m)], "Vergleiche: markierte zu allen Fischen, im Fang und im Teich."), bei([m + f - k], "Es leben auch Fische im Teich, die nie gefangen wurden."), bei([m * f], "Teile noch durch die markierten Fische im Fang."), bei([rund((m * k) / f)], "Im Teich leben mehr Fische, als markiert wurden.")],
        tipps: ["Welcher Anteil der gefangenen Fische ist markiert? Im Teich ist er etwa gleich.", `${bruch("markierte im Fang", "alle im Fang")} = ${bruch("markierte im Teich", "x")}`, `300 markiert, im Fang 30 von 500: ${bruch(30, 500)} = ${bruch(300, "x")}; x = 5000`],
      };
    }
    const [was, m] = aus([["Eine Modelleisenbahn der Spur H0", 87], ["Ein Modellauto", 43], ["Ein Schiffsmodell", 200], ["Ein Hausmodell", 50], ["Ein Flugzeugmodell", 72]]), c = ganz(3, 30), hin = Math.random() < 0.6, echt = rund((c * m) / 100);
    return {
      variante: "modell", auftrag: hin ? "Wie lang ist das Original (in m)?" : "Wie lang ist das Modell (in cm)?", frage: `${was} ist im Maßstab 1 : ${m} gebaut. ${hin ? `Ein Teil ist im Modell ${c} cm lang.` : `Ein Teil ist in Wirklichkeit ${zahl(echt)} m lang.`}`, zeilen: [hin ? "{0} m" : "{0} cm"], loesung: [hin ? echt : c],
      fehler: hin ? [bei([c * m], "Das sind cm. Rechne noch in m um."), bei([rund(c / m)], "Das Original ist größer als das Modell."), bei([rund((c * m) / 10)], "1 m sind 100 cm.")] : [bei([rund(c / 100)], "Das sind m. Rechne noch in cm um."), bei([rund(echt * m)], "Das Modell ist kleiner als das Original."), bei([echt], "Beachte den Maßstab.")],
      tipps: ["Was bedeutet 1 cm im Modell in Wirklichkeit?", `${bruch("Modell", "Original")} = ${bruch(1, "Maßstabszahl")}. Beide Längen brauchen dieselbe Einheit.`, `1 : 400, Modell 50 cm: ${bruch(50, "x")} = ${bruch(1, 400)}; x = 20 000 cm = 200 m`],
    };
  },
};

// ---------- Turm: Bruchgleichungen ----------
const bruchgleichungen = {
  1() {
    const q = ganz(1, 9), p = ganz(2, 9), k = nichtNull(-6, 9), a = p * k, x = q * k;
    if (Math.abs(k) < 2 || ggt(p, q) > 1) return null;
    return {
      auftrag: "Löse die Bruchgleichung.", zeilen: [`${bruch(a, "x")} = ${q === 1 ? p : bruch(p, q)}`, `<span class="klein">D = ${ohne(0)}</span>`, L], loesung: [x],
      fehler: [bei([rund((a * p) / q)], "Multipliziere über Kreuz. Du hast mit dem falschen Bruch multipliziert."), bei([a * q], `Teile noch durch ${p}.`), bei([-x], "Der Betrag stimmt. Prüfe das Vorzeichen."), bei([rund(p / a)], "Du hast durch die falsche Zahl geteilt.")],
      tipps: ["Womit musst du multiplizieren, damit x nicht mehr im Nenner steht?", REGEL_KREUZ, `${bruch(120, "x")} = ${bruch(12, 11)}; 120 · 11 = 12x; x = 110`],
    };
  },
  2() {
    const b = nichtNull(-9, 9), n = nichtNull(-8, 9), q = ganz(1, 5), p = nichtNull(-6, 9), a = (p * n) / q, x = n - b;
    if (!Number.isInteger(a) || Math.abs(a) < 2 || !x || ggt(p, q) > 1 || Math.abs(n) < 2) return null;
    return {
      auftrag: "Löse die Bruchgleichung.", zeilen: [`${bruch(a, linear(1, b))} = ${q === 1 ? zahl(p) : bruch(p, q)}`, `<span class="klein">D = ${ohne(-b)}</span>`, L], loesung: [x],
      fehler: [bei([n], "So groß muss der ganze Nenner sein. Löse noch nach x auf."), bei([n + b], "Beim letzten Schritt stimmt das Rechenzeichen nicht."), bei([-x], "Der Betrag stimmt. Prüfe das Vorzeichen."), bei([rund((a * q - b) / p)], "Multipliziere den ganzen Nenner. Setze dafür eine Klammer.")],
      tipps: ["Womit musst du multiplizieren, damit x nicht mehr im Nenner steht?", "Multipliziere beide Seiten mit dem ganzen Nenner. Setze ihn dabei in Klammern.", `${bruch(60, "x + 11")} = 3; 60 = 3(x + 11); 60 = 3x + 33; x = 9`],
    };
  },
  3() {
    const a = nichtNull(-6, 9), b = nichtNull(-9, 9), c = nichtNull(-6, 9), d = Math.random() < 0.4 ? 0 : nichtNull(-9, 9), k = a - c, z = c * b - a * d, x = z / k;
    if (!k || b === d || !Number.isInteger(x) || !x || Math.abs(x) > 40 || x + b === 0 || x + d === 0 || Math.abs(a) < 2 || Math.abs(c) < 2) return null;
    return {
      auftrag: "Löse die Bruchgleichung.", zeilen: [`${bruch(a, linear(1, b))} = ${bruch(c, d ? linear(1, d) : "x")}`, `<span class="klein">D = ${ohne(-b, -d || 0)}</span>`, L], loesung: [x],
      fehler: [bei([-x], "Der Betrag stimmt. Prüfe das Vorzeichen."), bei([rund((b - d) / k)], "Der Zähler wird mit dem ganzen Nenner multipliziert. Setze eine Klammer."), bei([rund((c * d - a * b) / k)], "Multipliziere über Kreuz: jeden Zähler mit dem Nenner der anderen Seite."), bei([-b], "Diese Zahl gehört nicht zur Definitionsmenge."), bei([-d || 0], "Diese Zahl gehört nicht zur Definitionsmenge.")],
      tipps: ["Multipliziere mit beiden Nennern. Welche Klammern brauchst du?", REGEL_KREUZ, `${bruch(12, "x + 5")} = ${bruch(11, "x − 10")}; 12(x − 10) = 11(x + 5); 12x − 120 = 11x + 55; x = 175`],
    };
  },
};

// ---------- Nahkampf: Umformen und Lösungsmenge ----------
const umformen = {
  1() {
    const [a, b, c] = [ganz(2, 9), ganz(2, 9), ganz(2, 9)];
    if (new Set([a, b, c]).size < 3) return null;
    return auswahl({
      auftrag: "Multipliziere über Kreuz. Welche Gleichung entsteht?", zeilen: [`${bruch(a, "x")} = ${bruch(b, c)}`], richtig: `${a * c} = ${b}x`,
      falsch: [[`${a * b} = ${c}x`, "Du hast die beiden Zähler multipliziert. Über Kreuz heißt: Zähler mal Nenner der anderen Seite."], [`${b * c} = ${a}x`, "x steht unter der ersten Zahl. Es wird mit dem Zähler der anderen Seite multipliziert."], [`${a + c} = ${b}x`, "Es wird multipliziert, nicht addiert."], [`${a * c} = ${b} + x`, "Auch rechts wird multipliziert."]],
      tipps: ["Womit wird der linke Zähler multipliziert, womit der rechte?", REGEL_KREUZ, `${bruch(11, "x")} = ${bruch(12, 13)}; 11 · 13 = 12 · x; 143 = 12x`],
    });
  },
  2() {
    const a = ganz(2, 9), b = nichtNull(-9, 9), c = ganz(2, 9), d = nichtNull(-9, 9);
    if (a === c || b === d) return null;
    const G = (p, q, r, s) => `${p}(${linear(1, q)}) = ${r}(${linear(1, s)})`;
    return auswahl({
      auftrag: "Welche Gleichung ohne Brüche entsteht?", zeilen: [`${bruch(a, linear(1, b))} = ${bruch(c, linear(1, d))}`], richtig: G(a, d, c, b),
      falsch: [[G(a, b, c, d), "Jeder Zähler wird mit dem Nenner der anderen Seite multipliziert, nicht mit dem eigenen."], [`${a}x${d < 0 ? " − " : " + "}${Math.abs(d)} = ${c}x${b < 0 ? " − " : " + "}${Math.abs(b)}`, "Der Zähler wird mit dem ganzen Nenner multipliziert. Dafür brauchst du Klammern."], [G(c, d, a, b), "Die Zähler sind vertauscht."]],
      tipps: ["Womit wird der linke Zähler multipliziert?", REGEL_KREUZ, `${bruch(11, "x + 12")} = ${bruch(13, "x − 14")}; 11(x − 14) = 13(x + 12)`],
    });
  },
  3() {
    const a = nichtNull(-9, 9), b = nichtNull(-9, 9), leer = Math.random() < 0.45, x = leer ? -b : nichtNull(-9, 9), c = x + a;
    if (a === b || !c || (!leer && (x === -b || x === b))) return null;
    const M = (n) => `L = ${mengeAus(zahl(n))}`, falsch = leer ? [[M(x), `Für x = ${zahl(x)} wird der Nenner null. Diese Zahl gehört nicht zur Definitionsmenge.`], [M(-x), "Prüfe das Vorzeichen und die Definitionsmenge."], ["L = ℚ", "Setze eine Zahl ein, zum Beispiel x = 0 oder x = 1."]]
      : [["L = ∅", `Die Lösung ${zahl(x)} gehört zur Definitionsmenge. Mach die Probe.`], [M(-b), `Für x = ${zahl(-b)} wird der Nenner null. Diese Zahl gehört nicht zur Definitionsmenge.`], [M(c + a), "Beim Auflösen nach x stimmt ein Rechenzeichen nicht."]];
    return auswahl({
      variante: leer ? "leer" : "eine", auftrag: "Bestimme die Lösungsmenge. Achte auf die Definitionsmenge.", zeilen: [`${bruch(linear(1, a), linear(1, b))} = ${bruch(c, linear(1, b))}`], richtig: leer ? "L = ∅" : M(x), falsch,
      tipps: ["Welche Zahl darfst du nicht einsetzen?", "Bestimme zuerst D. Löse dann die Gleichung und prüfe, ob die Lösung zu D gehört.", `${bruch("x + 10", "x − 20")} = ${bruch(30, "x − 20")}: x + 10 = 30, also x = 20. Für 20 wird der Nenner null, also L = ∅`],
    });
  },
};

// ---------- Fernkampf: Sachaufgaben ----------
const sach = {
  1() {
    const n = ganz(3, 15), t = ganz(2, 12), b = Math.random() < 0.4 ? 0 : nichtNull(-9, 9), x = n - b, a = n * t;
    if (x < 1 || t === n) return null;
    return {
      auftrag: "Stelle eine Bruchgleichung auf und bestimme die Zahl.", frage: b ? `Dividiert man ${a} durch die um ${Math.abs(b)} ${b > 0 ? "vermehrte" : "verminderte"} Zahl, erhält man ${t}.` : `Dividiert man ${a} durch eine Zahl, erhält man ${t}.`, zeilen: ["Die Zahl heißt {0}."], loesung: [x],
      fehler: [bei([n], `Das ist die schon ${b > 0 ? "vermehrte" : "verminderte"} Zahl.`), bei([n + b], "Beim letzten Schritt stimmt das Rechenzeichen nicht."), bei([a * t], "Dividiere, statt zu multiplizieren.")].filter((_, i) => b || i === 2),
      tipps: ["Nenne die Zahl x. Was steht im Nenner?", "Dividieren durch einen Term schreibst du als Bruch. Der Teiler steht im Nenner.", `800 durch die um 10 vermehrte Zahl ergibt 40: ${bruch(800, "x + 10")} = 40; x + 10 = 20; x = 10`],
    };
  },
  2() {
    const [wer, von, bis] = aus([["Jana wandert", 3, 6], ["Ein Ruderboot fährt", 5, 12], ["Tim fährt mit dem Rad", 10, 20]]), v = ganz(von, bis), d = ganz(1, Math.ceil(von / 2)), t = ganz(2, 6) / (Math.random() < 0.4 ? 2 : 1), s1 = v * t, s2 = (v + d) * t;
    if (!Number.isInteger(s1 * 2) || !Number.isInteger(s2 * 2)) return null;
    return {
      auftrag: "Berechne die kleinere Geschwindigkeit x (in km/h).", frage: `${wer} ${zahl(s1)} km mit x km/h. In derselben Zeit wären es mit einer um ${d} km/h größeren Geschwindigkeit ${zahl(s2)} km.`, zeilen: [`${bruch(zahl(s1), "x")} = ${bruch(zahl(s2), `x + ${d}`)}`, "x = {0}"], loesung: [v],
      fehler: [bei([v + d], "Das ist die größere Geschwindigkeit."), bei([-v], "Prüfe die Vorzeichen beim Umformen."), bei([rund(d / (s2 - s1))], `Multipliziere ${zahl(s1)} mit dem ganzen Nenner x + ${d}. Setze eine Klammer.`), bei([t], "So viele Stunden dauert es. Gefragt ist die Geschwindigkeit.")],
      tipps: ["Zeit = Weg : Geschwindigkeit. Was ist auf beiden Seiten gleich?", "Multipliziere über Kreuz und setze die Klammer um den Nenner mit der Summe.", `${bruch(200, "x")} = ${bruch(300, "x + 10")}; 200(x + 10) = 300x; 2000 = 100x; x = 20`],
    };
  },
  3() {
    const z = ganz(1, 12), n = ganz(2, 15), x = nichtNull(-15, 20), plus = x > 0, zz = z + x, nn = n + x, g = nn ? ggt(zz, nn) : 1;
    if (z === n || ggt(z, n) > 1 || nn < 2 || zz < 1 || g < 2 || Math.abs(nn / g) > 12 || zz === nn) return null;
    const [p, q] = [zz / g, nn / g], k = Math.abs(x);
    return {
      auftrag: "Stelle eine Bruchgleichung auf und bestimme die Zahl.", frage: `${plus ? "Addiert man zum Zähler und zum Nenner" : "Subtrahiert man vom Zähler und vom Nenner"} dieselbe Zahl, erhält man ${q === 1 ? p : `den Bruch rechts`}.`, zeilen: [`${bruch(z, n)} → ${q === 1 ? p : bruch(p, q)}`, "Die Zahl heißt {0}."], loesung: [k],
      fehler: [bei([-k], plus ? "Prüfe die Vorzeichen beim Umformen." : "Die Zahl wird subtrahiert. Sie selbst ist positiv."), bei([Math.abs(p - z)], "Der neue Bruch ist gekürzt. Vergleiche nicht nur die Zähler."), bei([Math.abs(q - n)], "Der neue Bruch ist gekürzt. Vergleiche nicht nur die Nenner.")],
      tipps: ["Nenne die Zahl x. Wie heißen der neue Zähler und der neue Nenner?", `${bruch(plus ? "Zähler + x" : "Zähler − x", plus ? "Nenner + x" : "Nenner − x")} = neuer Bruch. Multipliziere über Kreuz.`, `${bruch(1, 26)} → ${bruch(1, 2)} durch Addieren: ${bruch("1 + x", "26 + x")} = ${bruch(1, 2)}; 2 + 2x = 26 + x; x = 24`],
    };
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Bruchterme erkennen", erkennen],
  steinbruch: ["Definitionsmenge", definitionsmenge],
  feld: ["Werte von Bruchtermen", termwerte],
  muehle: ["Verhältnisgleichungen", verhaeltnis],
  baeckerei: ["Verhältnisse im Alltag", alltag],
  turm: ["Bruchgleichungen", bruchgleichungen],
  wache: ["Umformen und Lösungsmenge", umformen],
  werfer: ["Sachaufgaben mit Bruchgleichungen", sach],
});
export const typenFuer = () => TYPEN;
