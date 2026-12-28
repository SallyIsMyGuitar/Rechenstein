// Aufgabenvorlagen zum Lernbereich „Potenzen“ (Klasse 7, WPFG I und II/III).
//
// Eine Vorlage liefert:
//   auftrag     Arbeitsauftrag mit eindeutigem Operator
//   frage       Sachtext (optional)
//   zeilen      Gleichungen als HTML, {0}, {1} ... sind Eingabefelder
//   loesung     richtige Zahlen in der Reihenfolge der Felder
//   wahl        statt Feldern: Antworten [{ html, fehler }], die richtige hat keinen fehler
//   richtig     eigene Prüfung, wenn mehrere Schreibweisen stimmen (optional)
//   fehler      typische Fehler als [Bedingung, Hinweis], der erste Treffer zählt
//   tipps       [Denkanstoß, Regel, vorgerechnetes Beispiel]
//   variante    Aufgabenart innerhalb der Stufe, bleibt nach Tipp 3 gleich
import { ganz, aus, mischen, gleich, zahl, klammer, hoch, bruch, inKlammern, zehner } from "./satz.js";

const VEREINFACHE = "Vereinfache.";
const MIT_WERT = "Vereinfache und berechne den Potenzwert.";
const SO_WEIT = "Vereinfache so weit wie möglich.";
const NORM = "Schreibe in Normdarstellung.";

const feldHoch = (basis, i) => `${basis}<sup>{${i}}</sup>`;
const BRUCHFELD = (i) => bruch(`{${i}}`, `{${i + 1}}`);
const NORMFELD = "{0} · 10<sup>{1}</sup>";

// Stimmen zwei Potenzen mit natürlichen Zahlen überein? 4³ ist genauso richtig wie 2⁶.
function gleichePotenz(b1, e1, b2, e2) {
  if ([b1, e1, b2, e2].some((x) => !Number.isInteger(x) || x < 1) || b1 > 1e6 || e1 > 60) return false;
  return BigInt(b1) ** BigInt(e1) === BigInt(b2) ** BigInt(e2);
}
const bruchGleich = (z, n, z2, n2) => n !== 0 && gleich(z * n2, z2 * n);

// ---------- Holzfäller: gleiche Basis multiplizieren ----------
const REGEL_MAL = `Bei gleicher Basis addierst du die Exponenten: ${hoch("a", "m")} · ${hoch("a", "n")} = ${hoch("a", "m + n")}.`;

const malnehmen = {
  1() {
    const b = ganz(2, 9), m = ganz(2, 6), n = ganz(2, 6);
    return {
      auftrag: VEREINFACHE,
      zeilen: [`${hoch(b, m)} · ${hoch(b, n)} = ${feldHoch("{0}", 1)}`],
      loesung: [b, m + n],
      richtig: (w) => gleichePotenz(w[0], w[1], b, m + n),
      fehler: [
        [(w) => w[0] === b * b, `Die Basis bleibt gleich. Schreibe beide Potenzen als Produkt: Jeder einzelne Faktor ist ${b}.`],
        [(w) => w[1] === m * n, `Schreibe beide Potenzen als Produkt und zähle, wie oft der Faktor ${b} vorkommt.`],
        [(w) => w[0] === b && w[1] === Math.abs(m - n), "Du hast die Exponenten subtrahiert. Hier wird aber multipliziert: Es kommen Faktoren dazu."],
      ],
      tipps: ["Was haben beide Potenzen gemeinsam? Was passiert mit der Anzahl der Faktoren?", REGEL_MAL,
        `${hoch(7, 3)} · ${hoch(7, 5)} = ${hoch(7, "3 + 5")} = ${hoch(7, 8)}`],
    };
  },
  2() {
    const b = aus([-2, -2, -3, -3, -10, 2, 3, 5, 10]), m = ganz(2, 7), n = aus([-4, -3, -2, 2, 3, 4]), s = m + n;
    if (s < 2 || s > { 2: 6, 3: 4, 5: 3, 10: 5 }[Math.abs(b)]) return null;
    const wert = b ** s, umgekehrt = Math.random() < 0.4;
    const [e1, e2] = umgekehrt ? [n, m] : [m, n];
    return {
      auftrag: MIT_WERT,
      zeilen: [`${hoch(b, e1)} · ${hoch(b, e2)} = ${feldHoch(klammer(b), 0)} = {1}`],
      loesung: [s, wert],
      fehler: [
        [(w) => w[0] === m * n, "Du hast die Exponenten multipliziert. Bei einem Produkt gleicher Basen zählst du die Faktoren zusammen."],
        [(w) => n < 0 && w[0] === m - n, `Achte auf das Vorzeichen: ${e1} + (${e2}) rechnen, nicht ${m} + ${-n}.`.replaceAll("-", "−")],
        [(w) => b < 0 && w[1] === -wert, `Prüfe das Vorzeichen: Ist die Anzahl der negativen Faktoren gerade oder ungerade?`],
        [(w) => w[1] === b * s, `${hoch(b, s)} heißt nicht ${klammer(b)} · ${s}. Schreibe die Potenz als Produkt aus ${s} gleichen Faktoren.`],
      ],
      tipps: ["Fasse zuerst zu einer Potenz zusammen. Überlege dann, welches Vorzeichen der Wert hat.",
        `${REGEL_MAL} Ist die Basis negativ, gilt: gerader Exponent, positiver Wert; ungerader Exponent, negativer Wert.`,
        `${hoch(-4, 5)} · ${hoch(-4, -2)} = ${hoch(-4, "5 + (−2)")} = ${hoch(-4, 3)} = −64`],
    };
  },
  3() {
    const v = aus(["a", "b", "x", "y"]), p = ganz(2, 9), q = ganz(2, 9) * aus([1, -1]), minusVorn = q > 0 && Math.random() < 0.5;
    const m = ganz(2, 7), n = aus([-5, -4, -3, -2, 2, 3, 4, 5]), k = (minusVorn ? -p : p) * q, s = m + n;
    if (s === 0 || s === 1) return null;
    const zweiter = `${zahl(q)}${hoch(v, n)}`;
    return {
      auftrag: SO_WEIT,
      zeilen: [`${minusVorn ? "−" : ""}${p}${hoch(v, m)} · ${q < 0 ? `(${zweiter})` : zweiter} = {0}${feldHoch(v, 1)}`],
      loesung: [k, s],
      fehler: [
        [(w) => w[0] === -k, "Der Betrag der Vorzahl stimmt. Prüfe das Vorzeichen: minus mal plus."],
        [(w) => w[0] === (minusVorn ? -p : p) + q, "Die Vorzahlen werden multipliziert, nicht addiert."],
        [(w) => w[1] === m * n, `Die Exponenten werden addiert. Zähle, wie oft der Faktor ${v} vorkommt.`],
        [(w) => n < 0 && w[1] === m - n, "Der zweite Exponent ist negativ. Beim Addieren wird der neue Exponent dadurch kleiner."],
      ],
      tipps: ["Trenne die Aufgabe: Was wird aus den Vorzahlen, was aus den Potenzen?",
        `Multipliziere die Vorzahlen miteinander. ${REGEL_MAL}`,
        `3c<sup>4</sup> · (−5c<sup>−2</sup>) = 3 · (−5) · c<sup>4 + (−2)</sup> = −15c<sup>2</sup>`],
    };
  },
};

// ---------- Steinbruch: gleiche Basis dividieren ----------
const REGEL_GETEILT = `Bei gleicher Basis subtrahierst du die Exponenten: ${hoch("a", "m")} : ${hoch("a", "n")} = ${hoch("a", "m − n")}.`;

const teilen = {
  1() {
    const b = ganz(2, 9), n = ganz(2, 6), d = ganz(2, 5), m = n + d;
    return {
      auftrag: VEREINFACHE,
      zeilen: [`${hoch(b, m)} : ${hoch(b, n)} = ${feldHoch("{0}", 1)}`],
      loesung: [b, d],
      richtig: (w) => gleichePotenz(w[0], w[1], b, d),
      fehler: [
        [(w) => w[0] === 1, `Die Basis bleibt gleich. Kürze die Faktoren ${b} einzeln: Welche bleiben übrig?`],
        [(w) => w[1] === m / n, `Du hast die Exponenten dividiert. Schreibe die Potenzen als Bruch und kürze: Wie viele Faktoren ${b} bleiben übrig?`],
        [(w) => w[1] === m + n, "Du hast die Exponenten addiert. Beim Dividieren fallen aber Faktoren weg."],
      ],
      tipps: ["Stell dir die Aufgabe als Bruch vor. Wie viele gleiche Faktoren kannst du kürzen?", REGEL_GETEILT,
        `${hoch(4, 9)} : ${hoch(4, 3)} = ${hoch(4, "9 − 3")} = ${hoch(4, 6)}`],
    };
  },
  2() {
    const b = aus([2, 3, 4, 5, 10]), m = ganz(2, 6);
    if (Math.random() < 0.15) {
      return {
        variante: "null",
        auftrag: MIT_WERT,
        zeilen: [`${hoch(b, m)} : ${hoch(b, m)} = ${feldHoch(b, 0)} = {1}`],
        loesung: [0, 1],
        fehler: [
          [(w) => w[0] === 1, `Wenn du die Exponenten dividierst, passt das nicht: Rechne ${m} − ${m}.`],
          [(w) => w[1] === 0, `Wie oft passt ${hoch(b, m)} in ${hoch(b, m)}?`],
          [(w) => w[1] === b, `Eine Zahl geteilt durch sich selbst: Welchen Wert hat das?`],
        ],
        tipps: ["Du teilst eine Zahl durch sich selbst. Welcher Wert kommt heraus?",
          `${REGEL_GETEILT} Für jede Basis ungleich 0 gilt: ${hoch("a", 0)} = 1.`,
          `${hoch(8, 4)} : ${hoch(8, 4)} = ${hoch(8, "4 − 4")} = ${hoch(8, 0)} = 1`],
      };
    }
    const d = ganz(1, { 2: 5, 3: 4, 4: 3, 5: 3, 10: 3 }[b]), n = m + d, wert = b ** d;
    return {
      variante: "negativ",
      auftrag: MIT_WERT,
      zeilen: [`${hoch(b, m)} : ${hoch(b, n)} = ${feldHoch(b, 0)} = ${BRUCHFELD(1)}`],
      loesung: [-d, 1, wert],
      richtig: (w) => w[0] === -d && bruchGleich(w[1], w[2], 1, wert),
      fehler: [
        [(w) => w[0] === d, `Du rechnest ${m} − ${n}, nicht ${n} − ${m}. Welches Vorzeichen hat der Exponent?`],
        [(w) => w[0] === m + n, "Du hast die Exponenten addiert. Beim Dividieren wird subtrahiert."],
        [(w) => w[1] * w[2] < 0, "Das Minus im Exponenten macht den Wert nicht negativ. Es führt zum Kehrwert."],
        [(w) => bruchGleich(w[1], w[2], wert, 1), `${hoch(b, -d)} ist der Kehrwert von ${hoch(b, d)}. Vertausche Zähler und Nenner.`],
        [(w) => bruchGleich(w[1], w[2], 1, b * d), `Im Nenner steht ${hoch(b, d)}. Das ist nicht ${b} · ${d}.`],
      ],
      tipps: ["Im zweiten Term stecken mehr Faktoren als im ersten. Was heißt das für den neuen Exponenten?",
        `${REGEL_GETEILT} Ein negativer Exponent führt zum Kehrwert: ${hoch("a", "−n")} = ${bruch("1", hoch("a", "n"))}.`,
        `${hoch(6, 3)} : ${hoch(6, 5)} = ${hoch(6, "3 − 5")} = ${hoch(6, -2)} = ${bruch("1", hoch(6, 2))} = ${bruch(1, 36)}`],
    };
  },
  3() {
    const v = aus(["a", "b", "x", "y"]), k = ganz(2, 9) * aus([1, -1]), q = ganz(2, 9) * aus([1, 1, -1]), p = k * q;
    const m = ganz(2, 8), n = aus([-4, -3, -2, 2, 3, 4, 5]), d = m - n;
    if (d === 0 || d === 1) return null;
    return {
      variante: n < 0 ? "negativ" : "positiv",
      auftrag: SO_WEIT,
      zeilen: [`${zahl(p)}${hoch(v, m)} : (${zahl(q)}${hoch(v, n)}) = {0}${feldHoch(v, 1)}`],
      loesung: [k, d],
      fehler: [
        [(w) => w[0] === -k, "Der Betrag der Vorzahl stimmt. Prüfe die Vorzeichen beim Dividieren."],
        [(w) => w[0] === p - q, "Die Vorzahlen werden dividiert. Nur die Exponenten werden subtrahiert."],
        [(w) => n < 0 && w[1] === m + n, `Du ziehst einen negativen Exponenten ab: Rechne ${m} − (${zahl(n)}).`],
        [(w) => w[1] === m + n, "Du hast die Exponenten addiert. Beim Dividieren wird subtrahiert."],
        [(w) => w[1] === m / n, "Du hast die Exponenten dividiert. Sie werden subtrahiert."],
        [(w) => w[1] === -d, `Achte auf die Reihenfolge: Rechne ${m} − ${klammer(n)}.`],
      ],
      tipps: ["Trenne die Aufgabe: Dividiere zuerst die Vorzahlen, dann die Potenzen.",
        `Dividiere die Vorzahlen. ${REGEL_GETEILT}`,
        n < 0
          ? `−20c<sup>3</sup> : (4c<sup>−2</sup>) = (−20 : 4) · c<sup>3 − (−2)</sup> = −5c<sup>5</sup>`
          : `−20c<sup>9</sup> : (4c<sup>3</sup>) = (−20 : 4) · c<sup>9 − 3</sup> = −5c<sup>6</sup>`],
    };
  },
};

// ---------- Feld: negative Exponenten und Vorzeichen ----------
const REGEL_NEGATIV = `Ein negativer Exponent führt zum Kehrwert: ${hoch("a", "−n")} = ${bruch("1", hoch("a", "n"))}.`;
const MINUS_IM_EXPONENTEN = "Das Minus im Exponenten macht den Wert nicht negativ. Es führt zum Kehrwert.";

const negativ = {
  1() {
    const b = ganz(2, 9), n = ganz(2, 7);
    return {
      auftrag: "Schreibe mit positivem Exponenten.",
      zeilen: [`${hoch(b, -n)} = ${bruch("{0}", feldHoch("{1}", 2))}`],
      loesung: [1, b, n],
      richtig: (w) => w[0] === 1 && gleichePotenz(w[1], w[2], b, n),
      fehler: [
        [(w) => w[0] < 0 || w[1] < 0, MINUS_IM_EXPONENTEN],
        [(w) => w[2] === -n, "Mit dem Kehrwert wechselt der Exponent sein Vorzeichen. Im Nenner steht er positiv."],
        [(w) => w[0] === b, `Der Zähler ist 1, denn ${hoch(b, -n)} ist der Kehrwert von ${hoch(b, n)}.`],
        [(w) => w[1] === n && w[2] === b, "Basis und Exponent sind vertauscht."],
      ],
      tipps: [`Setze die Reihe fort: ${hoch(b, 2)}, ${hoch(b, 1)}, ${hoch(b, 0)}, ${hoch(b, -1)}. Durch welche Zahl teilst du bei jedem Schritt?`,
        REGEL_NEGATIV, `${hoch(12, -5)} = ${bruch("1", hoch(12, 5))}`],
    };
  },
  2() {
    if (Math.random() < 0.35) {
      const b = aus([2, 3, 4, 5, 6, 7, 8, 9, 10]), n = ganz(2, b === 2 ? 6 : b < 6 ? 3 : 2), wert = b ** n;
      return {
        variante: "zahl",
        auftrag: "Berechne den Potenzwert.",
        zeilen: [`${hoch(b, -n)} = ${BRUCHFELD(0)}`],
        loesung: [1, wert],
        richtig: (w) => bruchGleich(w[0], w[1], 1, wert),
        fehler: [
          [(w) => w[0] * w[1] < 0, MINUS_IM_EXPONENTEN],
          [(w) => bruchGleich(w[0], w[1], wert, 1), `${wert} ist der Wert von ${hoch(b, n)}. Gesucht ist der Kehrwert davon.`],
          [(w) => bruchGleich(w[0], w[1], 1, b * n), `${hoch(b, n)} heißt nicht ${b} · ${n}. Schreibe die Potenz als Produkt.`],
        ],
        tipps: ["Ist der Wert größer oder kleiner als 1? Überlege, was das Minus im Exponenten bedeutet.", REGEL_NEGATIV,
          `${hoch(11, -2)} = ${bruch("1", hoch(11, 2))} = ${bruch(1, 121)}`],
      };
    }
    const [p, q] = aus([[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [5, 3], [4, 5], [5, 4], [5, 6], [6, 5], [2, 7], [7, 2], [3, 7], [7, 3], [3, 10], [7, 10]]);
    const n = Math.max(p, q) > 6 ? 2 : ganz(1, 3), z = q ** n, u = p ** n;
    return {
      variante: "bruch",
      auftrag: "Berechne den Potenzwert.",
      zeilen: [`${inKlammern(p, q)}<sup>${zahl(-n)}</sup> = ${BRUCHFELD(0)}`],
      loesung: [z, u],
      richtig: (w) => bruchGleich(w[0], w[1], z, u),
      fehler: [
        [(w) => w[0] * w[1] < 0, MINUS_IM_EXPONENTEN],
        [(w) => bruchGleich(w[0], w[1], u, z), "Der Kehrwert fehlt noch. Der negative Exponent vertauscht Zähler und Nenner."],
        [(w) => n > 1 && (bruchGleich(w[0], w[1], q, p) || bruchGleich(w[0], w[1], q * n, p * n)), `Den Kehrwert hast du gebildet. Potenziere jetzt Zähler und Nenner mit ${n}.`],
        [(w) => (w[0] === z && w[1] === p) || (w[0] === q && w[1] === u), "Der Exponent gilt für den ganzen Bruch, also für Zähler und Nenner."],
      ],
      tipps: ["Was passiert mit einem Bruch, wenn du seinen Kehrwert bildest?",
        `Bilde den Kehrwert und schreibe den Exponenten positiv: ${inKlammern("a", "b")}<sup>−n</sup> = ${inKlammern("b", "a")}<sup>n</sup>.`,
        `${inKlammern(2, 9)}<sup>−2</sup> = ${inKlammern(9, 2)}<sup>2</sup> = ${bruch(81, 4)}`],
    };
  },
  3() {
    const b = ganz(2, 10), n = b > 5 ? 2 : b === 2 ? ganz(2, 5) : ganz(2, 3), wert = b ** n, v = n % 2 ? -1 : 1;
    const ohne = `−${hoch(b, -n)}`, mit = hoch(-b, -n);
    return {
      auftrag: "Berechne beide Potenzwerte.",
      zeilen: [`${ohne} = ${BRUCHFELD(0)}`, `${mit} = ${BRUCHFELD(2)}`],
      loesung: [-1, wert, v, wert],
      richtig: (w) => bruchGleich(w[0], w[1], -1, wert) && bruchGleich(w[2], w[3], v, wert),
      fehler: [
        [(w) => bruchGleich(Math.abs(w[0]), Math.abs(w[1]), wert, 1) || bruchGleich(Math.abs(w[2]), Math.abs(w[3]), wert, 1),
          "Der negative Exponent führt zum Kehrwert. Vertausche Zähler und Nenner."],
        [(w) => w[0] * w[1] > 0, `Erste Zeile: Ohne Klammer gehört das Minus nicht zur Basis. Es bleibt vor dem Ergebnis stehen.`],
        [(w) => w[2] * w[3] * v < 0, `Zweite Zeile: Mit Klammer ist die Basis ${zahl(-b)}. Der Exponent ist ${v > 0 ? "gerade" : "ungerade"}. Welches Vorzeichen hat das Produkt?`],
        [(w) => Math.abs(w[1]) === b * n || Math.abs(w[3]) === b * n, `${hoch(b, n)} heißt nicht ${b} · ${n}. Schreibe die Potenz als Produkt.`],
      ],
      tipps: ["Worauf bezieht sich der Exponent: nur auf die Zahl oder auch auf das Minus davor?",
        `Der Exponent gehört nur zu dem, was direkt vor ihm steht. In ${mit} ist das die ganze Klammer. ${REGEL_NEGATIV}`,
        n % 2
          ? `−${hoch(6, -3)} = −${bruch("1", hoch(6, 3))} = ${bruch(-1, 216)} und ${hoch(-6, -3)} = ${bruch("1", hoch(-6, 3))} = ${bruch(-1, 216)}`
          : `−${hoch(12, -2)} = −${bruch("1", hoch(12, 2))} = ${bruch(-1, 144)} und ${hoch(-12, -2)} = ${bruch("1", hoch(-12, 2))} = ${bruch(1, 144)}`],
      variante: v > 0 ? "gerade" : "ungerade",
    };
  },
};

// ---------- Mühle: Potenzen potenzieren ----------
const REGEL_HOCH = `Beim Potenzieren einer Potenz multiplizierst du die Exponenten: (${hoch("a", "m")})<sup>n</sup> = ${hoch("a", "m · n")}.`;

const potenzieren = {
  1() {
    const b = ganz(2, 9), m = ganz(2, 6), n = ganz(2, 5);
    return {
      auftrag: VEREINFACHE,
      zeilen: [`(${hoch(b, m)})<sup>${n}</sup> = ${feldHoch("{0}", 1)}`],
      loesung: [b, m * n],
      richtig: (w) => gleichePotenz(w[0], w[1], b, m * n),
      fehler: [
        [(w) => w[1] === m + n, `(${hoch(b, m)})<sup>${n}</sup> heißt: Der Faktor ${hoch(b, m)} kommt ${n}-mal vor. Wie viele Faktoren ${b} sind das?`],
        [(w) => w[1] === m ** n, `Du hast die Exponenten potenziert. Schreibe ${hoch(b, m)} als Produkt ${n}-mal auf und zähle.`],
        [(w) => w[0] === b * n || w[0] === b ** n, "Die Basis bleibt gleich. Nur der Exponent ändert sich."],
      ],
      tipps: ["Schreibe die äußere Potenz als Produkt. Wie oft kommt die Klammer vor?", REGEL_HOCH,
        `(${hoch(11, 4)})<sup>3</sup> = ${hoch(11, "4 · 3")} = ${hoch(11, 12)}`],
    };
  },
  2() {
    const b = aus([2, 3, 4, 5, 10]), [m, n] = aus([[-1, 2], [2, -1], [-1, 3], [3, -1], [-2, 2], [2, -2], [-1, -2], [-2, -1], [-1, -3], [-2, -2], [-3, -1]]);
    const e = m * n, wert = b ** Math.abs(e);
    if (wert > 1000 && b !== 10) return null;
    const fertig = {
      auftrag: MIT_WERT,
      variante: e < 0 ? "bruch" : "ganz",
      tipps: [m < 0 && n < 0 ? "Beide Exponenten sind negativ. Welches Vorzeichen hat dann der neue Exponent?" : "Bestimme zuerst den neuen Exponenten. Achte dabei auf sein Vorzeichen.",
        e < 0 ? `${REGEL_HOCH} ${REGEL_NEGATIV}` : `${REGEL_HOCH} Minus mal minus ergibt plus.`,
        e < 0 ? `(${hoch(7, -1)})<sup>2</sup> = ${hoch(7, "−1 · 2")} = ${hoch(7, -2)} = ${bruch("1", hoch(7, 2))} = ${bruch(1, 49)}`
          : `(${hoch(7, -1)})<sup>−2</sup> = ${hoch(7, "−1 · (−2)")} = ${hoch(7, 2)} = 49`],
    };
    const term = `(${hoch(b, m)})<sup>${zahl(n)}</sup> = ${feldHoch(b, 0)}`;
    const gemeinsam = [
      [(w) => w[0] === m + n, "Du hast die Exponenten addiert. Bei einer Potenz von einer Potenz werden sie multipliziert."],
      [(w) => w[0] === -e, `Prüfe das Vorzeichen: Rechne ${zahl(m)} · ${klammer(n)}.`],
    ];
    if (e > 0) {
      return { ...fertig, zeilen: [`${term} = {1}`], loesung: [e, wert], fehler: [...gemeinsam,
        [(w) => w[1] === -wert, `Der Exponent ${e} ist positiv und die Basis auch. Kann der Wert dann negativ sein?`],
        [(w) => w[1] === b * e, `${hoch(b, e)} heißt nicht ${b} · ${e}. Schreibe die Potenz als Produkt.`]] };
    }
    return { ...fertig, zeilen: [`${term} = ${BRUCHFELD(1)}`], loesung: [e, 1, wert],
      richtig: (w) => w[0] === e && bruchGleich(w[1], w[2], 1, wert),
      fehler: [...gemeinsam,
        [(w) => w[1] * w[2] < 0, MINUS_IM_EXPONENTEN],
        [(w) => bruchGleich(w[1], w[2], wert, 1), `${hoch(b, e)} ist der Kehrwert von ${hoch(b, -e)}. Vertausche Zähler und Nenner.`],
        [(w) => bruchGleich(w[1], w[2], 1, b * -e), `${hoch(b, -e)} heißt nicht ${b} · ${-e}. Schreibe die Potenz als Produkt.`]] };
  },
  3() {
    const v = aus(["a", "b", "x", "y"]), x = aus([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]), n = aus([-5, -4, -3, -2, 2, 3, 4, 5]), e = x * n;
    if (x > 0 && n > 0) return null;
    const innen = Math.random() < 0.6;
    return {
      variante: innen ? "innen" : "aussen",
      auftrag: "Ersetze den Platzhalter.",
      zeilen: [innen ? `(${feldHoch(v, 0)})<sup>${zahl(n)}</sup> = ${hoch(v, e)}` : `(${hoch(v, n)})<sup>{0}</sup> = ${hoch(v, e)}`],
      loesung: [x],
      fehler: [
        [(w) => w[0] === e - n, "Du hast addiert gerechnet. Bei einer Potenz von einer Potenz werden die Exponenten multipliziert."],
        [(w) => w[0] === -x, `Der Betrag stimmt. Prüfe das Vorzeichen: Das Produkt der Exponenten muss ${zahl(e)} sein.`],
        [(w) => w[0] === e * n, `Du suchst einen Faktor: ▢ · ${klammer(n)} = ${zahl(e)}. Dafür musst du dividieren.`.replace("▢", '<span class="leer"></span>')],
      ],
      tipps: ["Welche Rechnung verbindet die beiden Exponenten auf der linken Seite?",
        `${REGEL_HOCH} Teile also den Exponenten rechts durch den bekannten Exponenten links.`,
        innen ? `(${hoch("c", "?")})<sup>−7</sup> = ${hoch("c", 14)}: 14 : (−7) = −2, also (${hoch("c", -2)})<sup>−7</sup> = ${hoch("c", 14)}`
          : `(${hoch("c", -7)})<sup>?</sup> = ${hoch("c", 14)}: 14 : (−7) = −2, also (${hoch("c", -7)})<sup>−2</sup> = ${hoch("c", 14)}`],
    };
  },
};

// ---------- Bäckerei: gleiche Exponenten ----------
const REGEL_BASIS_MAL = `Bei gleichen Exponenten multiplizierst du die Basen: ${hoch("a", "n")} · ${hoch("b", "n")} = (a · b)<sup>n</sup>.`;
const REGEL_BASIS_GETEILT = `Bei gleichen Exponenten dividierst du die Basen: ${hoch("a", "n")} : ${hoch("b", "n")} = (a : b)<sup>n</sup>.`;

const gleicheExponenten = {
  1() {
    const [x, y, max] = aus([[2, 5, 5], [2, 5, 5], [4, 25, 3], [20, 5, 3], [2, 50, 3], [4, 5, 3], [2, 15, 3], [6, 5, 3], [2, 3, 3], [2, 4, 3], [3, 4, 2], [2, 10, 3]]);
    const [a, b] = mischen([x, y]), n = ganz(2, max), p = a * b, wert = p ** n;
    return {
      auftrag: MIT_WERT,
      zeilen: [`${hoch(a, n)} · ${hoch(b, n)} = ${feldHoch("{0}", 1)} = {2}`],
      loesung: [p, n, wert],
      richtig: (w) => gleichePotenz(w[0], w[1], p, n) && w[2] === wert,
      fehler: [
        [(w) => w[1] === 2 * n || w[1] === n * n, `Es entstehen ${n} Paare aus ${a} · ${b}. Wie oft kommt der Faktor ${p} also vor?`],
        [(w) => w[0] === a + b, "Die Basen werden multipliziert, nicht addiert."],
        [(w) => w[2] === p * n, `${hoch(p, n)} heißt nicht ${p} · ${n}. Schreibe die Potenz als Produkt.`],
      ],
      tipps: [`Ordne die Faktoren zu Paaren aus ${a} und ${b}. Welche Zahl ergibt jedes Paar?`, REGEL_BASIS_MAL,
        `${hoch(8, 2)} · ${hoch(5, 2)} = (8 · 5)<sup>2</sup> = ${hoch(40, 2)} = 1600`],
    };
  },
  2() {
    const b = aus([0.5, 1.5, 2.5, 1.2, 3.5, 6, 12, 15]), q = aus([2, 3, 4, 5, 10]), a = Math.round(b * q * 10) / 10;
    const n = ganz(2, q > 5 ? 4 : q > 3 ? 3 : 4), wert = q ** n;
    return {
      auftrag: MIT_WERT,
      zeilen: [`${hoch(a, n)} : ${hoch(b, n)} = ${feldHoch("{0}", 1)} = {2}`],
      loesung: [q, n, wert],
      richtig: (w) => gleichePotenz(w[0], w[1], q, n) && w[2] === wert,
      fehler: [
        [(w) => w[1] === 0 || w[1] === 1, "Hier sind die Exponenten gleich, nicht die Basen. Der gemeinsame Exponent bleibt stehen."],
        [(w) => gleich(w[0], a - b), "Die Basen werden dividiert, nicht subtrahiert."],
        [(w) => gleich(w[0], a * b), "Du hast die Basen multipliziert. Hier wird dividiert."],
        [(w) => w[2] === q * n, `${hoch(q, n)} heißt nicht ${q} · ${n}. Schreibe die Potenz als Produkt.`],
      ],
      tipps: ["Was ist hier gleich: die Basen oder die Exponenten?", REGEL_BASIS_GETEILT,
        `${hoch(5.6, 2)} : ${hoch(0.8, 2)} = (5,6 : 0,8)<sup>2</sup> = ${hoch(7, 2)} = 49`],
    };
  },
  3() {
    const q = aus([2, 2, 3, 4, 5, 10]), k = ganz(2, 5), n = ganz(2, q === 2 ? 5 : q === 4 || q === 5 ? 3 : 4), a = q * k, wert = (-q) ** n;
    const mal = Math.random() < 0.65;
    return {
      variante: mal ? "mal" : "geteilt",
      auftrag: MIT_WERT,
      zeilen: [`${hoch(-a, n)} ${mal ? `· ${inKlammern(1, k)}<sup>${n}</sup>` : `: ${hoch(k, n)}`} = ({0})<sup>{1}</sup> = {2}`],
      loesung: [-q, n, wert],
      richtig: (w) => Number.isInteger(w[0]) && Number.isInteger(w[1]) && w[0] ** w[1] === wert && w[2] === wert,
      fehler: [
        [(w) => n % 2 && w[0] === q, "Der Betrag der Basis stimmt. Prüfe ihr Vorzeichen."],
        [(w) => w[1] === 2 * n, "Der gemeinsame Exponent bleibt. Nur die Basen werden verrechnet."],
        [(w) => Math.abs(w[0]) === a * k, mal ? `Mal ${bruch(1, k)} bedeutet geteilt durch ${k}.` : "Du hast die Basen multipliziert. Hier wird dividiert."],
        [(w) => w[2] === -wert, `Prüfe das Vorzeichen: Der Exponent ${n} ist ${n % 2 ? "ungerade" : "gerade"}.`],
        [(w) => Math.abs(w[2]) === q * n, `${hoch(-q, n)} heißt nicht ${klammer(-q)} · ${n}. Schreibe die Potenz als Produkt.`],
      ],
      tipps: ["Berechne nicht die einzelnen Potenzen. Verrechne zuerst die beiden Basen.",
        `${mal ? REGEL_BASIS_MAL : REGEL_BASIS_GETEILT} Achte auf das Vorzeichen der neuen Basis.`,
        mal ? `${hoch(-42, 2)} · ${inKlammern(1, 6)}<sup>2</sup> = (−42 · ${bruch(1, 6)})<sup>2</sup> = ${hoch(-7, 2)} = 49`
          : `${hoch(-42, 2)} : ${hoch(6, 2)} = (−42 : 6)<sup>2</sup> = ${hoch(-7, 2)} = 49`],
    };
  },
};

// ---------- Turm: Normdarstellung ----------
const REGEL_NORM = "In der Normdarstellung steht vor dem Komma genau eine Ziffer ungleich 0. Der Exponent gibt an, um wie viele Stellen das Komma wandert.";
const wertGleich = (w, m, e) => Math.abs(w[1]) < 60 && gleich(w[0] * 10 ** w[1], m * 10 ** e);
const nichtNorm = (m, e) => [(w) => !gleich(w[0], m) && wertGleich(w, m, e), "Der Wert stimmt. Für die Normdarstellung muss vor dem Komma genau eine Ziffer ungleich 0 stehen."];
const mantisse = () => aus([ganz(2, 9), ganz(11, 99) / 10, ganz(11, 99) / 10, ganz(101, 999) / 100]);

const norm = {
  1() {
    const m = mantisse(), e = ganz(3, 8), n = Math.round(m * 10 ** e), nullen = String(n).match(/0*$/)[0].length;
    if (m === 1) return null;
    return {
      auftrag: NORM,
      zeilen: [`${zahl(n)} = ${NORMFELD}`],
      loesung: [m, e],
      fehler: [
        nichtNorm(m, e),
        [(w) => w[0] === m && w[1] === -e, "Ist die Zahl größer oder kleiner als 1? Prüfe das Vorzeichen des Exponenten."],
        ...(nullen !== e ? [[(w) => w[0] === m && w[1] === nullen, "Zähle nicht die Nullen, sondern die Stellen, um die das Komma wandert."]] : []),
        [(w) => w[0] === m && Math.abs(w[1] - e) === 1, "Fast. Zähle noch einmal genau, um wie viele Stellen das Komma wandert."],
      ],
      tipps: ["Wo muss das Komma stehen, damit genau eine Ziffer davor steht?", REGEL_NORM,
        `${zahl(670000)} = 6,7 · ${zahl(100000)} = ${zehner(6.7, 5)}`],
    };
  },
  2() {
    if (Math.random() < 0.5) {
      // Das Komma steht noch an der falschen Stelle.
      const m = mantisse(), s = aus([-2, -1, 1, 2]), k = ganz(2, 8) * aus([1, -1, -1]), e = k + s, vorn = Math.round(m * 10 ** (s + 4)) / 1e4;
      if (e === 0) return null;
      return {
        variante: "umformen",
        auftrag: NORM,
        zeilen: [`${zehner(vorn, k)} = ${NORMFELD}`],
        loesung: [m, e],
        fehler: [
          nichtNorm(m, e),
          [(w) => w[0] === m && w[1] === k - s, `Es gilt ${zahl(vorn)} = ${zehner(m, s)}. Verrechne diese Zehnerpotenz mit ${hoch("10", k)}: Rechne ${zahl(s)} + ${klammer(k)}.`],
          [(w) => w[0] === m && w[1] === k, `Das Komma hast du verschoben. Jetzt muss sich auch der Exponent ändern: ${zahl(vorn)} = ${zehner(m, s)}.`],
          [(w) => w[0] === m && w[1] === -e, "Prüfe das Vorzeichen des Exponenten."],
        ],
        tipps: ["Schreibe zuerst nur die Zahl vor der Zehnerpotenz in Normdarstellung.",
          `${REGEL_NORM} ${REGEL_MAL}`,
          s > 0 ? `${zehner(83, -7)} = 8,3 · ${hoch("10", 1)} · ${hoch("10", -7)} = ${zehner(8.3, -6)}`
            : `${zehner(0.083, -7)} = 8,3 · ${hoch("10", -2)} · ${hoch("10", -7)} = ${zehner(8.3, -9)}`],
      };
    }
    const m = mantisse(), e = -ganz(3, 7);
    const ziffern = String(m).replace(".", "");
    return {
      variante: "klein",
      auftrag: NORM,
      zeilen: [`0,${"0".repeat(-e - 1)}${ziffern} = ${NORMFELD}`],
      loesung: [m, e],
      fehler: [
        nichtNorm(m, e),
        [(w) => w[0] === m && w[1] === -e, "Ist die Zahl größer oder kleiner als 1? Was heißt das für den Exponenten?"],
        [(w) => w[0] === m && w[1] === e + 1, "Zähle nicht nur die Nullen nach dem Komma. Das Komma wandert bis hinter die erste Ziffer ungleich 0."],
        [(w) => w[0] === m && w[1] === e - 1, "Fast. Zähle noch einmal genau, um wie viele Stellen das Komma wandert."],
      ],
      tipps: ["Ist die Zahl größer oder kleiner als 1? Welches Vorzeichen hat dann der Exponent?",
        `${REGEL_NORM} Bei Zahlen zwischen 0 und 1 ist der Exponent negativ.`,
        `0,0084 = 8,4 : 1000 = ${zehner(8.4, -3)}`],
    };
  },
  3() {
    const mal = Math.random() < 0.6, p = ganz(2, 9), q = ganz(2, 9), m = ganz(2, 9) * aus([1, -1]), n = ganz(2, 9) * aus([1, -1]);
    const roh = mal ? p * q : p / q, eRoh = mal ? m + n : m - n;
    if (p === q || !Number.isInteger(roh * 10)) return null;
    // Beim Dividieren sind Aufgaben mit und ohne Verschieben des Kommas dabei, beim Multiplizieren meist mit.
    if (mal && roh < 10 && Math.random() < 0.7) return null;
    const schub = roh >= 10 ? 1 : roh < 1 ? -1 : 0, z = Math.round(roh * 10 ** -schub * 100) / 100, e = eRoh + schub;
    if (e === 0 || Math.abs(e) > 14) return null;
    return {
      variante: mal ? "mal" : "geteilt",
      auftrag: "Berechne. Gib das Ergebnis in Normdarstellung an.",
      zeilen: [`(${zehner(p, m)}) ${mal ? "·" : ":"} (${zehner(q, n)}) = ${NORMFELD}`],
      loesung: [z, e],
      fehler: [
        nichtNorm(z, e),
        ...(schub ? [[(w) => w[0] === z && w[1] === eRoh, `Der Exponent passt noch nicht: ${zahl(roh)} = ${zehner(z, schub)}. Verrechne diese Zehnerpotenz mit.`]] : []),
        [(w) => w[1] === m * n || w[1] === m * n + schub, `Zehnerpotenzen haben die gleiche Basis. Die Exponenten werden ${mal ? "addiert" : "subtrahiert"}.`],
        [(w) => w[1] === (mal ? m - n : m + n) + schub || w[1] === (mal ? m - n : m + n), mal ? "Beim Multiplizieren werden die Exponenten addiert. Achte auf die Vorzeichen." : `Beim Dividieren werden die Exponenten subtrahiert: Rechne ${zahl(m)} − ${klammer(n)}.`],
      ],
      tipps: ["Verrechne zuerst die Zahlen vor den Zehnerpotenzen, dann die Zehnerpotenzen.",
        `${mal ? REGEL_MAL : REGEL_GETEILT} Bringe das Ergebnis danach in Normdarstellung.`,
        mal ? `(${zehner(7, 6)}) · (${zehner(8, -2)}) = ${zehner(56, 4)} = 5,6 · 10 · ${hoch("10", 4)} = ${zehner(5.6, 5)}`
          : `(${zehner(3, 6)}) : (${zehner(6, -2)}) = 0,5 · ${hoch("10", "6 − (−2)")} = 0,5 · ${hoch("10", 8)} = ${zehner(5, 7)}`],
    };
  },
};

// ---------- Wache: Größen und Vorsilben ----------
const VORSILBEN = {
  E: ["Exa", 18], P: ["Peta", 15], T: ["Tera", 12], G: ["Giga", 9], M: ["Mega", 6], k: ["Kilo", 3],
  m: ["Milli", -3], "µ": ["Mikro", -6], n: ["Nano", -9], p: ["Piko", -12], f: ["Femto", -15], a: ["Atto", -18],
};
const EINHEITEN = { m: "Metern", g: "Gramm", s: "Sekunden", W: "Watt", B: "Byte", Hz: "Hertz" };
const nachExponent = (e) => Object.values(VORSILBEN).find((v) => v[1] === e);

// verschiebung: um so viel weicht der Exponent durch die Normdarstellung von der Vorsilbe ab.
function vorsilbenFehler(vs, m, verschiebung) {
  const [name, e] = VORSILBEN[vs];
  const andere = (w) => (w[1] - verschiebung === e ? undefined : nachExponent(w[1] - verschiebung));
  return [
    [(w) => w[1] === -e + verschiebung || w[1] === -(e + verschiebung), `Prüfe das Vorzeichen des Exponenten: Macht ${name} die Einheit größer oder kleiner?`],
    [(w) => w[0] === m && andere(w), (w) => `Du hast mit ${andere(w)[0]} gerechnet. ${name} steht für ${hoch("10", e)}.`],
  ];
}
const tabelle = (liste) => liste.map((s) => `${VORSILBEN[s][0]} (${s}) ${hoch("10", VORSILBEN[s][1])}`).join(", ");

function groesse(paare, norm, liste) {
  const [vs, einheit] = aus(paare), [name, e] = VORSILBEN[vs];
  const c = norm ? aus([ganz(11, 99), ganz(11, 99) * 10, ganz(2, 9) * 100]) : ganz(2, 9);
  const v = c >= 100 ? 2 : c >= 10 ? 1 : 0, m = c / 10 ** v;
  return {
    auftrag: norm ? `Gib in ${EINHEITEN[einheit]} in Normdarstellung an.` : `Gib in ${EINHEITEN[einheit]} an.`,
    zeilen: [`${zahl(c)} ${vs}${einheit} = ${NORMFELD} ${einheit}`],
    loesung: [m, e + v],
    richtig: norm ? undefined : (w) => wertGleich(w, m, e),
    fehler: [
      ...(norm ? [nichtNorm(m, e + v), [(w) => w[0] === m && w[1] === e, `Die Vorsilbe stimmt. Aber ${zahl(c)} = ${zehner(m, v)}. Verrechne auch diese Zehnerpotenz.`],
        [(w) => w[0] === m && w[1] === e - v, `${zahl(c)} = ${zehner(m, v)}. Der Exponent wird dadurch größer, nicht kleiner.`]] : []),
      ...vorsilbenFehler(vs, m, v),
    ],
    tipps: [`Ist 1 ${vs}${einheit} mehr oder weniger als 1 ${einheit}?`,
      `Vorsilben stehen für Zehnerpotenzen: ${tabelle(liste)}.`,
      norm ? (e < 0 ? `250 mg = 250 · ${hoch("10", -3)} g = 2,5 · ${hoch("10", 2)} · ${hoch("10", -3)} g = ${zehner(2.5, -1)} g`
        : `250 kW = 250 · ${hoch("10", 3)} W = 2,5 · ${hoch("10", 2)} · ${hoch("10", 3)} W = ${zehner(2.5, 5)} W`)
        : (e < 0 ? `12 ms = ${zehner(12, -3)} s, denn Milli steht für ${hoch("10", -3)}.` : `12 kW = ${zehner(12, 3)} W, denn Kilo steht für ${hoch("10", 3)}.`)],
    variante: e < 0 ? "klein" : "gross",
  };
}

const STUFE1 = ["m", "k", "M", "G"], STUFE2 = ["n", "µ", ...STUFE1, "T"], STUFE3 = Object.keys(VORSILBEN).reverse();

const sachaufgaben = [
  () => {
    const l = aus([2, 4, 5]), [text, e] = aus([["1 mm", -3], ["1 cm", -2], ["1 m", 0]]);
    return { frage: `Ein Bakterium ist ${l} µm lang. Wie viele solcher Bakterien ergeben aneinandergereiht eine Strecke von ${text}?`,
      links: "Anzahl", teiler: true, p: 1, m: e, q: l, n: -6, einheit: "",
      rechnung: `1 · ${hoch("10", e)} m : (${zehner(l, -6)} m)`,
      beispiel: `Viren mit 0,1 µm = ${hoch("10", -7)} m auf 1 dm = ${hoch("10", -1)} m: ${hoch("10", -1)} : ${hoch("10", -7)} = ${hoch("10", 6)}` };
  },
  () => {
    const g = aus([2, 4, 5]), t = aus([1, 2, 4, 8].filter((x) => x !== g));
    return { frage: `Ein Foto braucht ${g} MB Speicher. Wie viele solcher Fotos passen auf eine Festplatte mit ${t} TB?`,
      links: "Anzahl", teiler: true, p: t, m: 12, q: g, n: 6, einheit: "",
      rechnung: `${zehner(t, 12)} B : (${zehner(g, 6)} B)`,
      beispiel: `Lieder mit 3 MB auf 6 GB: (${zehner(6, 9)}) : (${zehner(3, 6)}) = ${zehner(2, 3)}` };
  },
  () => {
    const t = aus([2, 3, 4, 5, 6, 8]), [vs, e] = aus([["ns", -9], ["µs", -6], ["ms", -3]]);
    return { frage: `Licht legt in einer Sekunde rund ${zehner(3, 8)} m zurück. Welche Strecke schafft es in ${t} ${vs}?`,
      links: "Strecke", teiler: false, p: 3, m: 8, q: t, n: e, einheit: " m",
      rechnung: `${zehner(3, 8)} · ${zehner(t, e)} m`,
      beispiel: `In 7 s: ${zehner(3, 8)} · 7 m = 21 · ${hoch("10", 8)} m = ${zehner(2.1, 9)} m` };
  },
];

const vorsilben = {
  1: () => groesse([["k", "m"], ["m", "m"], ["k", "g"], ["m", "g"], ["m", "s"], ["k", "W"], ["M", "W"], ["G", "W"], ["M", "B"], ["G", "B"], ["M", "Hz"], ["G", "Hz"]], false, STUFE1),
  2: () => groesse([["µ", "m"], ["µ", "m"], ["n", "m"], ["µ", "g"], ["µ", "s"], ["n", "s"], ["T", "W"], ["G", "B"], ["m", "m"], ["M", "W"]], true, STUFE2),
  3() {
    if (Math.random() < 0.35) return groesse([["p", "m"], ["f", "m"], ["f", "s"], ["a", "s"], ["p", "s"], ["P", "B"], ["E", "B"], ["P", "W"]], true, STUFE3);
    const nr = ganz(0, sachaufgaben.length - 1), s = sachaufgaben[nr]();
    const roh = s.teiler ? s.p / s.q : s.p * s.q, eRoh = s.teiler ? s.m - s.n : s.m + s.n;
    const schub = roh >= 10 ? 1 : roh < 1 ? -1 : 0, z = Math.round(roh * 10 ** -schub * 100) / 100, e = eRoh + schub;
    if (e === 0) return null;
    return {
      variante: `sach${nr}`,
      auftrag: "Berechne. Gib das Ergebnis in Normdarstellung an.",
      frage: s.frage,
      zeilen: [`${s.links} = ${NORMFELD}${s.einheit}`],
      loesung: [z, e],
      fehler: [
        nichtNorm(z, e),
        ...(schub ? [[(w) => w[0] === z && w[1] === eRoh, `Der Exponent passt noch nicht: ${zahl(roh)} = ${zehner(z, schub)}. Verrechne diese Zehnerpotenz mit.`]] : []),
        [(w) => w[1] === -e, "Prüfe das Vorzeichen des Exponenten: Ist dein Ergebnis im Vergleich zum Text sinnvoll?"],
        [(w) => w[0] === z && Math.abs(w[1] - e) % 3 === 0, "Eine Vorsilbe passt nicht. Schreibe zuerst alle Größen ohne Vorsilbe als Zehnerpotenz."],
      ],
      tipps: ["Schreibe zuerst alle Größen in derselben Einheit ohne Vorsilbe. Welche Rechenart brauchst du dann?",
        `Ansatz: ${s.rechnung}. ${s.teiler ? REGEL_GETEILT : REGEL_MAL}`, s.beispiel],
    };
  },
};

// ---------- Fernkampf: Potenzwerte vergleichen ----------
const VERGLEICHE = "Vergleiche. Setze <, > oder = ein.";
// links, rechts: [Term, Wert]. hinweis steht bei beiden falschen Zeichen, falle nur bei dem Zeichen, das zum typischen Fehler gehört.
function vergleich([termL, wertL], [termR, wertR], { hinweis, falle, ...rest }) {
  const zeichen = (l, r) => (gleich(l, r) ? "=" : l < r ? "&lt;" : "&gt;"), richtig = zeichen(wertL, wertR);
  return {
    auftrag: VERGLEICHE,
    zeilen: [`${termL} <span class="luecke">?</span> ${termR}`],
    wahl: ["&lt;", "=", "&gt;"].map((html) => ({ html, ...(html !== richtig && { fehler: falle && html === zeichen(...falle.werte) ? falle.text : hinweis }) })),
    fehler: [],
    ...rest,
  };
}

const vergleichen = {
  1() {
    const a = ganz(2, 10), m = ganz(2, 5), tausch = Math.random() < 0.7;
    const [b, n] = tausch ? [m, a] : [ganz(2, 10), ganz(2, 5)], l = a ** m, r = b ** n;
    if ((a === b && m === n) || l > 1024 || r > 1024) return null;
    return vergleich([hoch(a, m), l], [hoch(b, n), r], {
      hinweis: "Schreibe beide Potenzen als Produkt und berechne die Werte.",
      falle: { werte: [a * m, b * n], text: `${hoch(a, m)} heißt nicht ${a} · ${m}. Der Exponent zählt die gleichen Faktoren.` },
      tipps: ["Was bedeutet der Exponent? Schätze nicht, rechne beide Werte aus.",
        `Der Exponent gibt an, wie oft die Basis als Faktor vorkommt: ${hoch("a", 3)} = a · a · a.`,
        `${hoch(3, 6)} = 729 und ${hoch(6, 3)} = 216, also ${hoch(3, 6)} &gt; ${hoch(6, 3)}`],
    });
  },
  2() {
    const b = ganz(2, 10);
    if (Math.random() < 0.55) {
      const n = ganz(2, b > 5 ? 3 : 5), mit = [hoch(-b, n), (-b) ** n], ohne = [`−${hoch(b, n)}`, -(b ** n)];
      if (b ** n > 1000) return null;
      return vergleich(...(Math.random() < 0.5 ? [mit, ohne] : [ohne, mit]), {
        variante: n % 2 ? "ungerade" : "gerade",
        hinweis: `Achte auf die Klammer: In ${mit[0]} ist die Basis ${zahl(-b)}, in ${ohne[0]} ist sie ${b}. Zähle bei der Klammer die Minuszeichen im Produkt.`,
        tipps: ["Worauf bezieht sich der Exponent: nur auf die Zahl oder auch auf das Minus davor?",
          "Mit Klammer gehört das Minus zur Basis: Bei geradem Exponenten ist der Potenzwert positiv, bei ungeradem negativ. Ohne Klammer bleibt das Minus vor dem Ergebnis stehen.",
          n % 2 ? `${hoch(-11, 3)} = −1331 und −${hoch(11, 3)} = −1331, also ${hoch(-11, 3)} = −${hoch(11, 3)}`
            : `${hoch(-12, 2)} = 144 und −${hoch(12, 2)} = −144, also ${hoch(-12, 2)} &gt; −${hoch(12, 2)}`],
      });
    }
    const basis = Math.random() < 0.5, c = basis ? b : ganz(2, 10), m = ganz(1, 4), n = basis ? ganz(1, 4) : m;
    if ((b === c && m === n) || b ** m > 1000 || c ** n > 1000) return null;
    return vergleich([hoch(b, -m), b ** -m], [hoch(c, -n), c ** -n], {
      variante: "kehrwert",
      hinweis: "Schreibe beide Potenzen als Bruch. Welcher Bruch ist größer?",
      falle: { werte: [b ** m, c ** n], text: "Du vergleichst die Nenner. Je größer der Nenner bei gleichem Zähler, desto kleiner ist der Bruch." },
      tipps: ["Ein negativer Exponent führt zum Kehrwert. Wie sehen beide Potenzen als Bruch aus?",
        `${hoch("a", "−n")} = ${bruch(1, hoch("a", "n"))}. Bei gleichem Zähler ist der Bruch mit dem kleineren Nenner größer.`,
        `${hoch(12, -2)} = ${bruch(1, 144)} und ${hoch(12, -1)} = ${bruch(1, 12)}, also ${hoch(12, -2)} &lt; ${hoch(12, -1)}`],
    });
  },
  3() {
    const m = ganz(11, 99) / 10, e = aus([-1, 1]) * ganz(3, 8);
    if (Number.isInteger(m)) return null;
    if (Math.random() < 0.3) {
      // Gleicher Wert, einmal nicht in Normdarstellung
      const s = aus([-1, 1]), anders = Math.round(m * 10 ** (2 + s)) / 100, paar = [[zehner(m, e), m * 10 ** e], [zehner(anders, e - s), m * 10 ** e]];
      return vergleich(...(Math.random() < 0.5 ? paar : paar.reverse()), {
        variante: "umgeformt",
        hinweis: "Bringe beide Zahlen in Normdarstellung, bevor du vergleichst.",
        tipps: ["Stehen beide Zahlen in Normdarstellung?",
          "Wandert das Komma um eine Stelle nach links, wird der Exponent um 1 größer. Wandert es nach rechts, wird er um 1 kleiner.",
          `${zehner(47, 5)} = ${zehner(4.7, 6)}`],
      });
    }
    const m2 = ganz(11, 99) / 10, e2 = e + aus([-1, 0, 1, 1, -1]);
    if (Number.isInteger(m2) || m === m2 || (e !== e2 && (m < m2) === (e < e2))) return null;    // die größere Zahl vorn soll in die Irre führen
    return vergleich([zehner(m, e), m * 10 ** e], [zehner(m2, e2), m2 * 10 ** e2], {
      variante: e === e2 ? "gleich" : "norm",
      hinweis: e === e2 ? "Die Zehnerpotenzen sind gleich. Dann entscheidet die Zahl davor." : "Vergleiche zuerst die Exponenten der Zehnerpotenzen.",
      ...(e !== e2 && { falle: { werte: [m, m2], text: e < 0 ? `Die Zehnerpotenz entscheidet, nicht die Zahl davor. Welcher Exponent ist größer: ${zahl(e)} oder ${zahl(e2)}?` : "Die Zehnerpotenz entscheidet, nicht die Zahl davor." } }),
      tipps: ["Beide Zahlen stehen in Normdarstellung. Worauf schaust du zuerst?",
        "In der Normdarstellung ist die Zahl mit dem größeren Exponenten größer. Nur bei gleichem Exponenten entscheidet die Zahl davor.",
        e === e2 ? `${zehner(1.05, 9)} &lt; ${zehner(1.5, 9)}, denn die Exponenten sind gleich und 1,05 &lt; 1,5.`
          : e < 0 ? `${zehner(9.25, -12)} &lt; ${zehner(1.05, -10)}, denn −12 &lt; −10.` : `${zehner(9.25, 10)} &lt; ${zehner(1.05, 12)}, denn 10 &lt; 12.`],
    });
  },
};

// ---------- Ausbauten: vermischte Übungen ----------
// Jede Stufe hat mehrere Aufgabenarten, damit sich beim Ausbauen nicht ständig dasselbe Schema wiederholt.
const DEZIMAL = { 0.5: 2, 0.2: 5, 0.1: 10, 0.25: 4, 0.05: 20, 0.04: 25, 0.02: 50 };
const BRUECHE = [[2, 3], [3, 2], [2, 5], [5, 2], [3, 4], [4, 3], [3, 5], [5, 3], [4, 5], [5, 4]];

const vermischtLeicht = [
  () => {
    const b = ganz(2, 9), n = ganz(3, 4), kette = (x, k, z = " · ") => Array(k).fill(x).join(z);
    if (b === n || (b === 2 && n === 4)) return null;   // 2⁴ = 4 · 4
    return {
      variante: "term",
      auftrag: "Finde den wertgleichen Term.",
      zeilen: [`${hoch(b, n)} = ?`],
      wahl: mischen([
        { html: kette(b, n) },
        { html: `${b} · ${n}`, fehler: `Der Exponent zählt die Faktoren. ${hoch(b, n)} heißt nicht ${b} · ${n}.` },
        { html: kette(n, b > 5 ? 5 : b), fehler: `Basis und Exponent sind vertauscht. Welche Zahl wird hier mit sich selbst multipliziert?` },
        { html: kette(b, n, " + "), fehler: "Eine Potenz ist ein Produkt aus gleichen Faktoren, keine Summe." },
      ]),
      fehler: [],
      tipps: ["Was zählt der Exponent?", `Die Basis ist der Faktor, der Exponent gibt an, wie oft er vorkommt: ${hoch("a", 3)} = a · a · a.`,
        `${hoch(12, 3)} = 12 · 12 · 12`],
    };
  },
  () => {
    const b = ganz(2, 9), m = ganz(2, 6), n = ganz(2, 6), k = ganz(2, 5), s = m + n - k;
    if (s < 2) return null;
    return {
      variante: "kette",
      auftrag: VEREINFACHE,
      zeilen: [`${hoch(b, m)} · ${hoch(b, n)} : ${hoch(b, k)} = ${feldHoch("{0}", 1)}`],
      loesung: [b, s],
      richtig: (w) => gleichePotenz(w[0], w[1], b, s),
      fehler: [
        [(w) => w[1] === m + n + k, "Du hast alle Exponenten addiert. Beim Dividieren fallen Faktoren weg."],
        [(w) => w[1] === m * n - k, "Beim Multiplizieren werden die Exponenten addiert, nicht multipliziert."],
        [(w) => w[1] === m + n, `Der erste Schritt stimmt. Teile jetzt noch durch ${hoch(b, k)}.`],
        [(w) => w[0] !== b, "Die Basis bleibt gleich. Nur der Exponent ändert sich."],
      ],
      tipps: ["Rechne von links nach rechts. Wie viele gleiche Faktoren kommen dazu, wie viele fallen weg?", `${REGEL_MAL} ${REGEL_GETEILT}`,
        `${hoch(11, 5)} · ${hoch(11, 4)} : ${hoch(11, 7)} = ${hoch(11, "5 + 4 − 7")} = ${hoch(11, 2)}`],
    };
  },
  () => {
    const b = ganz(2, 9), m = ganz(2, 6), x = ganz(2, 6), mal = Math.random() < 0.5, s = m + x;
    if (m === x) return null;
    return {
      variante: "platz",
      auftrag: "Ersetze den Platzhalter.",
      zeilen: [mal ? `${hoch(b, m)} · ${feldHoch(b, 0)} = ${hoch(b, s)}` : `${hoch(b, s)} : ${feldHoch(b, 0)} = ${hoch(b, m)}`],
      loesung: [x],
      fehler: [
        [(w) => w[0] === s + m, mal ? `Setze ein und prüfe: Ergibt ${m} + ${s + m} wirklich ${s}?` : `Setze ein und prüfe: Ergibt ${s} − ${s + m} wirklich ${m}?`],
        [(w) => w[0] === s / m, `Die Exponenten werden ${mal ? "addiert, nicht multipliziert" : "subtrahiert, nicht dividiert"}.`],
      ],
      tipps: ["Vergleiche nur die Exponenten. Welche Gleichung ergibt sich?", mal ? REGEL_MAL : REGEL_GETEILT,
        mal ? `${hoch(11, 3)} · ${hoch(11, "?")} = ${hoch(11, 12)}: 3 + ? = 12, also ist der Platzhalter 9.`
          : `${hoch(11, 12)} : ${hoch(11, "?")} = ${hoch(11, 3)}: 12 − ? = 3, also ist der Platzhalter 9.`],
    };
  },
];

const vermischtMittel = [
  () => {
    const b = ganz(2, 9), m = ganz(2, 7), x = aus([-5, -4, -3, -2, 2, 3, 4, 5]), mal = Math.random() < 0.6, s = mal ? m + x : m - x;
    if (s === 0 || s === 1 || (x > 0 && s > 0)) return null;   // ohne Minus wäre die Aufgabe zu leicht
    return {
      variante: "platz",
      auftrag: "Ersetze den Platzhalter.",
      zeilen: [`${hoch(b, m)} ${mal ? "·" : ":"} ${feldHoch(b, 0)} = ${hoch(b, s)}`],
      loesung: [x],
      fehler: [
        [(w) => w[0] === -x, `Der Betrag stimmt. Setze ein und prüfe: Wird aus ${m} so wirklich ${zahl(s)}?`],
        [(w) => w[0] === s + m, mal ? `Du suchst die Zahl, die du zu ${m} addierst, um ${zahl(s)} zu erhalten.` : `Du suchst die Zahl, die du von ${m} subtrahierst, um ${zahl(s)} zu erhalten.`],
        [(w) => w[0] === s / m || w[0] === m / s, `Die Exponenten werden ${mal ? "addiert" : "subtrahiert"}, nicht ${mal ? "multipliziert" : "dividiert"}.`],
      ],
      tipps: ["Vergleiche nur die Exponenten. Welche Gleichung ergibt sich?", mal ? REGEL_MAL : REGEL_GETEILT,
        mal ? `${hoch(11, 8)} · ${hoch(11, "?")} = ${hoch(11, 2)}: 8 + ? = 2, also ist der Platzhalter −6.`
          : `${hoch(11, 2)} : ${hoch(11, "?")} = ${hoch(11, 8)}: 2 − ? = 8, also ist der Platzhalter −6.`],
    };
  },
  () => {
    const b = aus([2, 2, 3, 5, 10]), m = aus([-3, -2, -1, 2, 3]), n = ganz(2, 3), k = aus([-7, -5, -4, -3, 2, 3, 4, 5, 7]), s = m * n + k, wert = b ** Math.abs(s);
    if (s > -2 || wert > 1000 || (m > 0 && k > 0)) return null;
    return {
      variante: "kette",
      auftrag: MIT_WERT,
      zeilen: [`(${hoch(b, m)})<sup>${n}</sup> · ${hoch(b, k)} = ${feldHoch(b, 0)} = ${BRUCHFELD(1)}`],
      loesung: [s, 1, wert],
      richtig: (w) => w[0] === s && bruchGleich(w[1], w[2], 1, wert),
      fehler: [
        [(w) => w[0] === m + n + k, `(${hoch(b, m)})<sup>${n}</sup> ist eine Potenz von einer Potenz. Hier werden die Exponenten multipliziert.`],
        [(w) => w[0] === m * n * k, "Zwei Schritte, zwei Regeln: beim Potenzieren multiplizieren, beim Malnehmen gleicher Basen addieren."],
        [(w) => w[0] === -s || w[0] === m * n - k, `Achte auf die Vorzeichen: Rechne ${zahl(m * n)} + ${klammer(k)}.`],
        [(w) => w[1] * w[2] < 0, MINUS_IM_EXPONENTEN],
        [(w) => bruchGleich(w[1], w[2], wert, 1), `${hoch(b, s)} ist der Kehrwert von ${hoch(b, -s)}. Vertausche Zähler und Nenner.`],
        [(w) => bruchGleich(w[1], w[2], 1, b * -s), `${hoch(b, -s)} heißt nicht ${b} · ${-s}. Schreibe die Potenz als Produkt.`],
      ],
      tipps: ["Löse zuerst die Klammer auf. Welche Regel gilt dort, welche danach?", `${REGEL_HOCH} ${REGEL_MAL}`,
        `(${hoch(7, -3)})<sup>2</sup> · ${hoch(7, 4)} = ${hoch(7, -6)} · ${hoch(7, 4)} = ${hoch(7, "−6 + 4")} = ${hoch(7, -2)} = ${bruch(1, 49)}`],
    };
  },
  () => {
    const [p, q] = aus(BRUECHE), m = ganz(2, 7), n = -ganz(2, 7), s = m + n, k = Math.abs(s);
    if (k < 2 || k > 3) return null;
    const z = s > 0 ? p ** k : q ** k, u = s > 0 ? q ** k : p ** k, basis = inKlammern(p, q);
    return {
      variante: "bruch",
      auftrag: MIT_WERT,
      zeilen: [`${basis}<sup>${m}</sup> · ${basis}<sup>${zahl(n)}</sup> = ${feldHoch(basis, 0)} = ${BRUCHFELD(1)}`],
      loesung: [s, z, u],
      richtig: (w) => w[0] === s && bruchGleich(w[1], w[2], z, u),
      fehler: [
        [(w) => w[0] === m * n, "Du hast die Exponenten multipliziert. Bei einem Produkt gleicher Basen werden sie addiert."],
        [(w) => w[0] === m - n || w[0] === -s, `Achte auf das Vorzeichen: Rechne ${m} + (${zahl(n)}).`],
        [(w) => w[1] * w[2] < 0, MINUS_IM_EXPONENTEN],
        [(w) => bruchGleich(w[1], w[2], u, z), s < 0 ? "Der Exponent ist negativ. Er vertauscht Zähler und Nenner." : "Der Exponent ist positiv. Zähler und Nenner bleiben, wo sie sind."],
        [(w) => bruchGleich(w[1], w[2], z, s > 0 ? q : p) || bruchGleich(w[1], w[2], s > 0 ? p : q, u), "Der Exponent gilt für den ganzen Bruch, also für Zähler und Nenner."],
      ],
      tipps: ["Beide Potenzen haben dieselbe Basis, auch wenn sie ein Bruch ist. Was machst du mit den Exponenten?",
        `${REGEL_MAL} Bei negativem Exponenten bildest du den Kehrwert: ${inKlammern("a", "b")}<sup>−n</sup> = ${inKlammern("b", "a")}<sup>n</sup>.`,
        s < 0 ? `${inKlammern(2, 9)}<sup>4</sup> · ${inKlammern(2, 9)}<sup>−6</sup> = ${inKlammern(2, 9)}<sup>−2</sup> = ${inKlammern(9, 2)}<sup>2</sup> = ${bruch(81, 4)}`
          : `${inKlammern(2, 9)}<sup>6</sup> · ${inKlammern(2, 9)}<sup>−4</sup> = ${inKlammern(2, 9)}<sup>2</sup> = ${bruch(4, 81)}`],
    };
  },
  () => {
    const d = Number(aus(Object.keys(DEZIMAL))), k = DEZIMAL[d], n = ganz(2, k === 2 ? 6 : k === 10 ? 5 : k < 6 ? 4 : 2), wert = k ** n;
    return {
      variante: "dezimal",
      auftrag: "Berechne den Potenzwert.",
      zeilen: [`${hoch(d, -n)} = {0}`],
      loesung: [wert],
      fehler: [
        [(w) => w[0] < 0, MINUS_IM_EXPONENTEN],
        [(w) => gleich(w[0], d ** n), `Das ist der Wert von ${hoch(d, n)}. Der negative Exponent führt zum Kehrwert.`],
        [(w) => w[0] === k, `Der Kehrwert von ${zahl(d)} ist ${k}. Potenziere ihn noch mit ${n}.`],
        [(w) => w[0] === k * n, `${hoch(k, n)} heißt nicht ${k} · ${n}. Schreibe die Potenz als Produkt.`],
      ],
      tipps: [`Schreibe ${zahl(d)} als Bruch. Was macht der negative Exponent daraus?`,
        `Bilde den Kehrwert und schreibe den Exponenten positiv: ${inKlammern(1, "a")}<sup>−n</sup> = ${hoch("a", "n")}.`,
        `${hoch(0.125, -2)} = ${inKlammern(1, 8)}<sup>−2</sup> = ${hoch(8, 2)} = 64`],
    };
  },
  () => {
    const p = ganz(2, 4), q = ganz(2, 4), m = ganz(2, 9) * aus([1, -1]), n = ganz(2, 9) * aus([1, -1]), z = p * q, e = m + n;
    if (z > 9 || e === 0 || (m > 0 && n > 0)) return null;
    return {
      variante: "norm",
      auftrag: "Berechne. Gib das Ergebnis in Normdarstellung an.",
      zeilen: [`(${zehner(p, m)}) · (${zehner(q, n)}) = ${NORMFELD}`],
      loesung: [z, e],
      fehler: [
        nichtNorm(z, e),
        [(w) => w[0] === p + q && p + q !== z, "Die Zahlen vor den Zehnerpotenzen werden multipliziert, nicht addiert."],
        [(w) => w[1] === m * n, "Die Zehnerpotenzen haben die gleiche Basis. Beim Multiplizieren werden die Exponenten addiert."],
        [(w) => w[1] === m - n || w[1] === -e, `Achte auf die Vorzeichen: Rechne ${zahl(m)} + ${klammer(n)}.`],
      ],
      tipps: ["Ordne um: Verrechne zuerst die Zahlen, dann die Zehnerpotenzen.", REGEL_MAL,
        `(${zehner(1.5, 12)}) · (${zehner(6, -15)}) = 9 · ${hoch("10", "12 + (−15)")} = ${zehner(9, -3)}`],
    };
  },
];

const vermischtSchwer = [
  () => {
    const b = aus([2, 3, 4, 5, 10]), d = ganz(2, b === 2 ? 5 : b === 10 ? 3 : 2), n = ganz(2, 5), m = n + d, c = ganz(2, 9), plus = Math.random() < 0.6;
    const p = b ** d, wert = plus ? p + c * c : p - c * c;
    if (b === c || (!plus && wert <= 0)) return null;
    return {
      variante: plus ? "plus" : "minus",
      auftrag: "Berechne.",
      zeilen: [`${hoch(b, m)} : ${hoch(b, n)} ${plus ? "+" : "−"} ${hoch(c, 2)} = {0}`],
      loesung: [wert],
      fehler: [
        [(w) => w[0] === (plus ? b * d + c * c : b * d - c * c), `${hoch(b, d)} heißt nicht ${b} · ${d}. Schreibe die Potenz als Produkt.`],
        [(w) => c !== 2 && w[0] === (plus ? p + 2 * c : p - 2 * c), `${hoch(c, 2)} heißt ${c} · ${c}, nicht ${c} · 2.`],
        [(w) => w[0] === p, `Der erste Teil stimmt. Jetzt fehlt noch ${hoch(c, 2)}.`],
        [(w) => w[0] === (plus ? (p + c) ** 2 : (p - c) ** 2), "Potenziere zuerst, danach kommt die Strichrechnung."],
      ],
      tipps: ["In welcher Reihenfolge rechnest du? Wo hilft dir ein Potenzgesetz?",
        `Erst Potenzen, dann Punkt vor Strich. ${REGEL_GETEILT}`,
        plus ? `${hoch(6, 9)} : ${hoch(6, 7)} + ${hoch(11, 2)} = ${hoch(6, 2)} + ${hoch(11, 2)} = 36 + 121 = 157`
          : `${hoch(12, 9)} : ${hoch(12, 7)} − ${hoch(11, 2)} = ${hoch(12, 2)} − ${hoch(11, 2)} = 144 − 121 = 23`],
    };
  },
  () => {
    const v = aus(["a", "b", "x", "y"]), k = ganz(2, 9) * aus([1, 1, -1]), m = aus([-4, -3, -2, 2, 3, 4]), n = aus([-9, -7, -5, -4, -3, 3, 4, 5, 7, 9]), s = 2 * m + n;
    if (s === 0 || s === 1 || (m > 0 && n > 0)) return null;
    return {
      variante: "variable",
      auftrag: SO_WEIT,
      zeilen: [`(${zahl(k)}${hoch(v, m)})<sup>2</sup> · ${hoch(v, n)} = {0}${feldHoch(v, 1)}`],
      loesung: [k * k, s],
      fehler: [
        [(w) => w[0] === k || w[0] === 2 * k, `Das Quadrat gilt für die ganze Klammer, auch für die Vorzahl: Rechne ${klammer(k)} · ${klammer(k)}.`],
        [(w) => w[0] === -k * k, "Minus mal minus ergibt plus."],
        [(w) => w[1] === m + 2 + n, `Beim Potenzieren einer Potenz multiplizierst du die Exponenten: Rechne zuerst ${zahl(m)} · 2.`],
        [(w) => w[1] === m + n, "Das Quadrat gilt für die ganze Klammer, also auch für die Potenz."],
        [(w) => w[1] === 2 * m - n || w[1] === -s, `Achte auf die Vorzeichen: Rechne ${zahl(2 * m)} + ${klammer(n)}.`],
      ],
      tipps: ["Löse zuerst die Klammer auf. Wofür gilt das Quadrat?", `${REGEL_HOCH} ${REGEL_MAL}`,
        `(−11${hoch("c", -6)})<sup>2</sup> · ${hoch("c", 8)} = 121${hoch("c", -12)} · ${hoch("c", 8)} = 121${hoch("c", -4)}`],
    };
  },
  () => {
    const b = aus([2, 2, 3, 4, 5, 10]), m = ganz(1, 2), n = m + ganz(1, b === 2 ? 3 : 1), plus = Math.random() < 0.6, u = b ** n, z = b ** (n - m) + (plus ? 1 : -1);
    if (z === 1 && m === 1 && n === 2) return null;
    return {
      variante: "summe",
      auftrag: "Berechne.",
      zeilen: [`${hoch(b, -m)} ${plus ? "+" : "−"} ${hoch(b, -n)} = ${BRUCHFELD(0)}`],
      loesung: [z, u],
      richtig: (w) => bruchGleich(w[0], w[1], z, u),
      fehler: [
        [(w) => plus && bruchGleich(w[0], w[1], 1, b ** (m + n)), "Die Exponenten darfst du nur beim Multiplizieren addieren. Hier steht eine Summe."],
        [(w) => plus && bruchGleich(w[0], w[1], 2, b ** m + b ** n), "Zähler und Nenner werden nicht einzeln addiert. Bringe beide Brüche auf den gleichen Nenner."],
        [(w) => bruchGleich(w[0], w[1], -z, u), MINUS_IM_EXPONENTEN],
        [(w) => w[1] === u && w[0] === (plus ? 2 : 0), `Erweitere ${bruch(1, b ** m)} zuerst auf den Nenner ${u}.`],
      ],
      tipps: ["Hier hilft kein Potenzgesetz. Schreibe beide Potenzen als Bruch.", `${REGEL_NEGATIV} Bringe die Brüche dann auf den gleichen Nenner.`,
        plus ? `${hoch(6, -1)} + ${hoch(6, -2)} = ${bruch(1, 6)} + ${bruch(1, 36)} = ${bruch(6, 36)} + ${bruch(1, 36)} = ${bruch(7, 36)}`
          : `${hoch(6, -1)} − ${hoch(6, -2)} = ${bruch(1, 6)} − ${bruch(1, 36)} = ${bruch(6, 36)} − ${bruch(1, 36)} = ${bruch(5, 36)}`],
    };
  },
  () => {
    const p = ganz(4, 9), m = ganz(2, 7) * aus([1, -1, -1]), z = p * p / 10, e = 2 * m + 1;
    return {
      variante: "normhoch",
      auftrag: "Berechne. Gib das Ergebnis in Normdarstellung an.",
      zeilen: [`(${zehner(p, m)})<sup>2</sup> = ${NORMFELD}`],
      loesung: [z, e],
      fehler: [
        nichtNorm(z, e),
        [(w) => w[0] === z && w[1] === 2 * m, `Der Exponent passt noch nicht: ${p * p} = ${zehner(z, 1)}. Verrechne diese Zehnerpotenz mit.`],
        [(w) => w[1] === m + 2 || w[1] === m + 3, `Beim Potenzieren einer Potenz werden die Exponenten multipliziert: Rechne ${zahl(m)} · 2.`],
        [(w) => gleich(w[0], 2 * p) || gleich(w[0], p / 5) || w[0] === p, `Das Quadrat gilt für die ganze Klammer: Rechne auch ${p} · ${p}.`],
        [(w) => w[0] === z && w[1] === -e, "Prüfe das Vorzeichen des Exponenten."],
      ],
      tipps: ["Wofür gilt das Quadrat? Potenziere beide Teile der Klammer.", `${REGEL_HOCH} Bringe das Ergebnis danach in Normdarstellung.`,
        `(${zehner(12, -8)})<sup>2</sup> = 144 · ${hoch("10", -16)} = ${zehner(1.44, -14)}`],
    };
  },
];

const vermischt = { 1: () => aus(vermischtLeicht)(), 2: () => aus(vermischtMittel)(), 3: () => aus(vermischtSchwer)() };

export const TYPEN = {
  holzfaeller: { titel: "Gleiche Basis multiplizieren", stufen: malnehmen },
  steinbruch: { titel: "Gleiche Basis dividieren", stufen: teilen },
  feld: { titel: "Negative Exponenten", stufen: negativ },
  muehle: { titel: "Potenzen potenzieren", stufen: potenzieren },
  baeckerei: { titel: "Gleiche Exponenten", stufen: gleicheExponenten },
  turm: { titel: "Normdarstellung", stufen: norm },
  wache: { titel: "Größen und Vorsilben", stufen: vorsilben },
  werfer: { titel: "Potenzwerte vergleichen", stufen: vergleichen },
  ausbau: { titel: "Vermischte Übungen", gemischt: true, stufen: vermischt },
};
