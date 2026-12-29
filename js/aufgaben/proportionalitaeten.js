// Aufgabenvorlagen zum Lernbereich „Proportionalitäten“ (Klasse 7, WPFG I und II/III).
// Aufbau einer Vorlage: siehe potenzen.js.
import { ganz, aus, mischen, gleich, zahl, punkt } from "./satz.js";
import { einordnen, euro, glatt, nichtNull, rund, tabelle, themaTypen } from "./vorlagen.js";
import { gitter } from "./zeichnung.js";
import { verlauf } from "./skizze.js";

const REGEL_PRODUKT = "Indirekt proportional: Die Zahlenpaare sind produktgleich, x · y hat immer denselben Wert.";
const REGEL_QUOTIENT = "Direkt proportional: Die Zahlenpaare sind quotientengleich, y : x hat immer denselben Wert.";
const EUROFELD = "{0} €";

// ---------- Holzfäller: Produktgleichheit in Tabellen ----------
const produktgleich = {
  1() {
    const P = aus([24, 30, 36, 40, 48, 60, 72, 84, 90, 96, 120]), x = mischen([2, 3, 4, 5, 6, 8, 10, 12].filter((n) => P % n === 0)).slice(0, 3).sort((a, b) => a - b);
    if (x.length < 3) return null;
    const y = x.map((n) => P / n), i = ganz(0, 2), [bx, by] = [x[(i + 1) % 3], y[(i + 1) % 3]];
    return {
      auftrag: "Die Zuordnung ist indirekt proportional. Berechne den fehlenden Wert.",
      zeilen: [tabelle(["x", ...x], ["y", ...y.map((n, k) => (k === i ? "{0}" : n))])],
      loesung: [y[i]],
      fehler: [
        [(w) => gleich(w[0], rund((by / bx) * x[i])), "Du hast direkt proportional gerechnet. Hier gilt: doppeltes x, halbes y."],
        [(w) => w[0] === P, `${P} ist der Produktwert. Teile ihn noch durch ${x[i]}.`],
        [(w) => w[0] === by - (x[i] - bx) || w[0] === by + (x[i] - bx), "Addieren und subtrahieren hilft hier nicht. Multipliziere x und y eines vollständigen Zahlenpaares."],
      ],
      tipps: ["Was haben die vollständigen Zahlenpaare gemeinsam? Multipliziere x und y.", REGEL_PRODUKT, "(7|6) und (14|?): 7 · 6 = 42, also ? = 42 : 14 = 3"],
    };
  },
  2() {
    const P = aus([6, 9, 12, 15, 18, 24, 30, 36]), x = mischen([0.5, 0.8, 1.2, 1.5, 1.6, 2, 2.4, 2.5, 3, 4, 4.5, 5, 6, 7.5, 8, 10].filter((n) => glatt(P / n, 1))).slice(0, 3).sort((a, b) => a - b), y = x.map((n) => rund(P / n));
    if (x.length < 3 || [...x, ...y].filter((n) => !Number.isInteger(n)).length < 2) return null;
    const i = ganz(0, 2), j = [0, 1, 2].filter((k) => k !== i);
    return {
      auftrag: "Die Zuordnung ist indirekt proportional. Berechne die fehlenden Werte.",
      zeilen: [tabelle(["x", ...x], ["y", ...y.map((n, k) => (k === i ? n : `{${j.indexOf(k)}}`))])],
      loesung: j.map((k) => y[k]),
      fehler: [
        [(w) => j.every((k, n) => gleich(w[n], rund((y[i] / x[i]) * x[k]))), "Du hast direkt proportional gerechnet. Hier bleibt das Produkt x · y gleich."],
        [(w) => w.some((n) => gleich(n, P)) && !y.includes(P), `${zahl(P)} ist der Produktwert. Teile ihn noch durch x.`],
        [(w) => w.some((n, k) => gleich(n, y[j[k]] * 10) || gleich(n, y[j[k]] / 10)), "Die Ziffern stimmen, aber das Komma sitzt an der falschen Stelle."],
      ],
      tipps: ["Welches Zahlenpaar ist vollständig? Berechne daraus den Produktwert.", REGEL_PRODUKT, "(3,5|8) und (0,7|?): 3,5 · 8 = 28, also ? = 28 : 0,7 = 40"],
    };
  },
  3() {
    const P = aus([6, 9, 12, 15, 18, 24, 30, 36]), w4 = mischen([0.5, 0.8, 1.2, 1.5, 1.6, 2.4, 2.5, 4.5, 7.5, 12, 15].filter((n) => glatt(P / n, 1))).slice(0, 3);
    if (w4.length < 3) return null;
    const [a, b, c] = w4, y1 = rund(P / a), y2 = rund(P / b), x3 = rund(P / c);
    if (new Set([a, b, x3]).size < 3) return null;
    return {
      auftrag: "Die Zahlenpaare sind produktgleich. Berechne die fehlenden Werte.",
      zeilen: [tabelle(["x", a, b, "{1}"], ["y", y1, "{0}", c])],
      loesung: [y2, x3],
      fehler: [
        [(w) => gleich(w[0], rund((y1 / a) * b)), "Du hast direkt proportional gerechnet. Hier bleibt das Produkt x · y gleich."],
        [(w) => gleich(w[0], y2) && gleich(w[1], rund(P * c)), "Der erste Wert stimmt. Auch ein fehlendes x bekommst du durch Dividieren: Produktwert durch y."],
        [(w) => gleich(w[0], y2) && !gleich(w[1], x3), "Der erste Wert stimmt. Rechne für x: Produktwert durch y."],
        [(w) => gleich(w[0], P) || gleich(w[1], P), `${zahl(P)} ist der Produktwert. Teile ihn noch durch den bekannten Wert.`],
      ],
      tipps: ["Berechne den Produktwert aus dem vollständigen Zahlenpaar. Welche Rechnung liefert x, welche y?", `${REGEL_PRODUKT} Also y = Produktwert : x und x = Produktwert : y.`, "(3,5|8), (0,7|?), (?|1,4): Produktwert 28. y = 28 : 0,7 = 40 und x = 28 : 1,4 = 20"],
    };
  },
};

// ---------- Steinbruch: Dreisatz bei indirekter Proportionalität ----------
// [Satz mit Anzahl und Wert, Frage, Einheit, eine Person oder Sache]
const INDIREKT = [
  [(n, t) => `Ein Futtervorrat reicht für ${n === 1 ? "ein Pferd" : `${n} Pferde`} ${t} Tage.`, (m) => `Wie viele Tage reicht er für ${m === 1 ? "ein Pferd" : `${m} Pferde`}?`, "Tage", "Pferd"],
  [(n, t) => `${n === 1 ? "Eine Arbeiterin braucht" : `${n} Arbeiterinnen brauchen`} für ein Dach ${t} Stunden.`, (m) => `Wie lange ${m === 1 ? "braucht eine Arbeiterin" : `brauchen ${m} Arbeiterinnen`} bei gleichem Tempo?`, "Stunden", "Arbeiterin"],
  [(n, t) => `${n === 1 ? "Eine Pumpe leert" : `${n} gleiche Pumpen leeren`} ein Becken in ${t} Minuten.`, (m) => `Wie lange ${m === 1 ? "braucht eine Pumpe" : `brauchen ${m} Pumpen`}?`, "Minuten", "Pumpe"],
  [(n, t) => (n === 1 ? `Die Miete für ein Boot kostet eine Person allein ${t} €.` : `${n} Personen teilen sich die Miete für ein Boot. Jede zahlt ${t} €.`), (m) => (m === 1 ? "Wie viel zahlt eine Person allein?" : `Wie viel zahlt jede bei ${m} Personen?`), "€", "Person"],
];
const REGEL_DREISATZ = "Schließe zuerst auf 1: weniger Teile, also entsprechend mehr (multiplizieren). Schließe dann auf die gesuchte Anzahl: mehr Teile, also weniger (dividieren).";
function dreisatz(n, t, m, muster) {
  const [satz, frage, einheit, was] = muster, e = rund((n * t) / m);
  return {
    auftrag: "Berechne mit dem Dreisatz.",
    frage: `${satz(n, zahl(t))} ${frage(m)}`,
    zeilen: [`{0} ${einheit}`],
    loesung: [e],
    fehler: [
      [(w) => gleich(w[0], rund((t / n) * m)), `Überlege: Führen mehr zu mehr oder zu weniger ${einheit}? Hier ist die Zuordnung indirekt proportional.`],
      [(w) => m !== 1 && gleich(w[0], n * t), `Das ist der Wert für ${was === "Pferd" ? "ein Pferd" : `eine ${was}`}. Teile noch durch ${m}.`],
      [(w) => w[0] === t + (n - m) || w[0] === t - (n - m), "Addieren oder subtrahieren passt hier nicht. Rechne über den Wert für 1."],
    ],
    tipps: [`Mehr oder weniger ${einheit === "€" ? "Geld" : einheit}? Schätze zuerst, in welche Richtung sich der Wert ändert.`, REGEL_DREISATZ, "7 Pferde: 20 Tage. 1 Pferd: 7 · 20 = 140 Tage. 14 Pferde: 140 : 14 = 10 Tage"],
  };
}
const indirekterDreisatz = {
  1() {
    const n = ganz(2, 9), t = ganz(3, 15), muster = aus(INDIREKT);
    return Math.random() < 0.6 ? dreisatz(n, t, 1, muster) : dreisatz(1, n * t, n, muster);
  },
  2() {
    const n = ganz(2, 12), t = ganz(4, 30), m = ganz(2, 15), e = (n * t) / m;
    if (n === m || !Number.isInteger(e) || e > 90 || e < 2) return null;
    return dreisatz(n, t, m, aus(INDIREKT));
  },
  3() {
    const n = ganz(3, 12), t = ganz(10, 40), d = ganz(2, 9), z = nichtNull(-5, 8), m = n + z, rest = n * (t - d), e = rest / m;
    if (m < 2 || !Number.isInteger(e) || e < 3) return null;
    return {
      auftrag: "Berechne, wie viele Tage der Rest noch reicht.",
      frage: `Ein Futtervorrat reicht für ${n} Pferde ${t} Tage. Nach ${d} Tagen ${z > 0 ? (z === 1 ? "kommt ein Pferd dazu" : `kommen ${z} Pferde dazu`) : z === -1 ? "wird ein Pferd verkauft" : `werden ${-z} Pferde verkauft`}.`,
      zeilen: ["{0} Tage"],
      loesung: [e],
      fehler: [
        [(w) => gleich(w[0], (n * t) / m), `Die ersten ${d} Tage sind schon vorbei. Rechne mit dem Vorrat, der dann noch da ist.`],
        [(w) => gleich(w[0], (n * t) / m - d), `Bis dahin fraßen noch ${n} Pferde. Berechne zuerst, wie lange der Rest für ${n} Pferde reichen würde.`],
        [(w) => z > 0 && gleich(w[0], rest / z), "Die bisherigen Pferde fressen auch weiter mit."],
        [(w) => w[0] === t - d, `So lange würde der Rest für ${n} Pferde reichen. Danach sind es aber ${m}.`],
        [(w) => gleich(w[0], ((t - d) / n) * m), "Mehr Pferde brauchen den Vorrat schneller auf. Hier ist die Zuordnung indirekt proportional."],
      ],
      tipps: ["Wie viele Tage würde der Rest für die ursprünglichen Pferde noch reichen? Wie viele Pferde fressen dann?", `Ziehe zuerst die vergangenen Tage ab. ${REGEL_DREISATZ}`, "15 Pferde, 30 Tage, nach 10 Tagen 5 mehr: Rest für 15 Pferde 20 Tage, für 1 Pferd 300 Tage, für 20 Pferde 300 : 20 = 15 Tage"],
    };
  },
};

// ---------- Feld: Zuordnungen erkennen ----------
const ARTEN = ["direkt proportional", "indirekt proportional", "keines von beiden"];
const SACHVERHALTE = [
  [0, "Anzahl gleicher Brötchen → Preis", "Doppelt so viele Brötchen kosten doppelt so viel."], [0, "Gefahrene Strecke bei gleichbleibendem Tempo → Fahrzeit", "Für die doppelte Strecke braucht man doppelt so lang."],
  [0, "Menge Benzin in Litern → Preis an der Zapfsäule", "Doppelte Menge, doppelter Preis."], [0, "Seitenlänge eines Quadrats → Umfang", "Verdoppelt sich die Seite, verdoppelt sich der Umfang."],
  [0, "Arbeitszeit bei festem Stundenlohn → Lohn", "Doppelte Zeit, doppelter Lohn."], [0, "Anzahl gleich schwerer Ziegel → Gesamtgewicht", "Doppelt so viele Ziegel wiegen doppelt so viel."],
  [1, "Anzahl der Personen, die sich einen festen Betrag teilen → Betrag je Person", "Doppelt so viele Personen, halber Betrag."], [1, "Durchschnittsgeschwindigkeit → Fahrzeit für eine feste Strecke", "Doppelt so schnell, halbe Zeit."],
  [1, "Breite eines Rechtecks mit festem Flächeninhalt → Länge", "Doppelte Breite, halbe Länge. Das Produkt bleibt gleich."], [1, "Anzahl gleich fleißiger Arbeiter → Dauer der Arbeit", "Doppelt so viele Arbeiter, halbe Zeit."],
  [1, "Anzahl der Tiere → Tage, die ein fester Futtervorrat reicht", "Doppelt so viele Tiere, halb so viele Tage."], [1, "Schrittlänge → Anzahl der Schritte für eine feste Strecke", "Doppelt so lange Schritte, halb so viele."],
  [2, "Alter eines Menschen → Körpergröße", "Mit doppeltem Alter ist man nicht doppelt so groß."], [2, "Strecke im Taxi mit Grundpreis → Fahrpreis", "Wegen des Grundpreises kostet die doppelte Strecke nicht doppelt so viel."],
  [2, "Seitenlänge eines Quadrats → Flächeninhalt", "Bei doppelter Seite ist der Flächeninhalt viermal so groß."], [2, "Brenndauer einer Kerze → Höhe der Kerze", "Die Höhe nimmt gleichmäßig ab, halbiert sich aber nicht bei doppelter Zeit."],
  [2, "Spieldauer eines Fußballspiels → Anzahl der Tore", "Zwischen Zeit und Toren gibt es keinen festen Zusammenhang."], [2, "Uhrzeit → Temperatur", "Zu doppelter Uhrzeit gehört nicht die doppelte oder halbe Temperatur."],
];
const PRUEFE = "Je mehr, desto mehr? Prüfe, ob sich beim Verdoppeln auch der andere Wert verdoppelt. Je mehr, desto weniger? Prüfe, ob er sich halbiert.";

function wertetabelle(art) {
  if (art === 0) {
    const k = aus([1.5, 2.5, 3, 4, 0.5, 7, 1.2]), x = mischen([2, 3, 4, 5, 6, 8, 10]).slice(0, 3).sort((a, b) => a - b);
    return [x, x.map((n) => rund(n * k))];
  }
  if (art === 1) {
    const P = aus([24, 36, 48, 60, 72, 18]), x = mischen([2, 3, 4, 5, 6, 8, 12].filter((n) => glatt(P / n, 1))).slice(0, 3).sort((a, b) => a - b);
    return [x, x.map((n) => rund(P / n))];
  }
  const [x, y] = wertetabelle(ganz(0, 1)), i = ganz(1, 2), z = [...y];
  z[i] = rund(z[i] + aus([1, 1.5, 2, -0.5]));
  return z[i] <= 0 || gleich(z[0] * x[0], z[i] * x[i]) || gleich(z[0] / x[0], z[i] / x[i]) ? wertetabelle(2) : [x, z];
}

const zuordnungen = {
  1() {
    const [art, text, grund] = aus(SACHVERHALTE);
    return einordnen({
      auftrag: "Welche Art von Zuordnung ist das?",
      frage: `${text}.`,
      antworten: ARTEN.map((a) => [a, grund]), richtig: art,
      tipps: ["Was passiert mit dem zweiten Wert, wenn du den ersten verdoppelst?", PRUEFE, "Anzahl der Eimer → Wassermenge: doppelt so viele Eimer, doppelt so viel Wasser, also direkt proportional"],
    });
  },
  2() {
    const art = ganz(0, 2), [x, y] = wertetabelle(art), liste = (f) => x.map((n, i) => zahl(f(n, y[i]))).join(", ");
    const q = x.every((n, i) => glatt(y[i] / n, 2)) ? `y : x ergibt ${liste((a, b) => rund(b / a))}` : "Die Quotienten y : x sind verschieden", p = `x · y ergibt ${liste((a, b) => rund(a * b))}`;
    return {
      ...einordnen({
        auftrag: "Prüfe die Wertetabelle. Welche Aussage stimmt?",
        antworten: [["direkt proportional, da quotientengleich", `${q}.`], ["indirekt proportional, da produktgleich", `${p}.`], ["weder direkt noch indirekt proportional", `Rechne nach: ${art === 0 ? q : p}.`]], richtig: art,
        tipps: ["Wird y größer oder kleiner, wenn x wächst? Was musst du dann prüfen?", `${REGEL_QUOTIENT} ${REGEL_PRODUKT} Es müssen alle Zahlenpaare passen.`, "(7|3), (14|6), (21|8): 3 : 7 = 6 : 14, aber 8 : 21 ist anders. Die Zuordnung ist nicht proportional"],
      }),
      zeilen: [tabelle(["x", ...x], ["y", ...y])],
    };
  },
  3() {
    const art = ganz(0, 2), a = ganz(2, 9), k = ganz(2, 3);
    let text, gruende;
    if (art === 0) {
      const p = ganz(2, 9);
      text = `${a} kg Äpfel kosten ${euro(a * p)}, ${k * a} kg kosten ${euro(k * a * p)}, ${(k + 1) * a} kg kosten ${euro((k + 1) * a * p)}.`;
      gruende = ["", `Die Produkte sind verschieden: ${a} · ${a * p} ist nicht ${k * a} · ${k * a * p}.`, `Der Preis je Kilogramm ist immer ${euro(p)}.`];
    } else if (art === 1) {
      const t = ganz(2, 9) * k * (k + 1);
      text = `${a} Leute brauchen ${t} Stunden, ${k * a} Leute ${t / k} Stunden, ${(k + 1) * a} Leute ${t / (k + 1)} Stunden.`;
      gruende = ["Mehr Leute brauchen weniger Zeit. Die Quotienten sind verschieden.", "", `Rechne nach: ${a} · ${t} = ${k * a} · ${t / k} = ${(k + 1) * a} · ${t / (k + 1)}.`];
    } else {
      const g = ganz(3, 9), p = ganz(1, 4);
      text = `Im Taxi kosten ${a} km ${euro(g + p * a)}, ${k * a} km ${euro(g + p * k * a)} und ${(k + 1) * a} km ${euro(g + p * (k + 1) * a)}.`;
      gruende = [`Die ${k}-fache Strecke müsste dann ${euro(k * (g + p * a))} kosten. Hier steckt ein Grundpreis im Preis.`, "Die Produkte werden immer größer. Mehr Kilometer kosten auch mehr.", ""];
    }
    return einordnen({
      auftrag: "Welche Begründung stimmt?",
      frage: text,
      antworten: [["direkt proportional, weil alle Zahlenpaare quotientengleich sind", gruende[0]], ["indirekt proportional, weil alle Zahlenpaare produktgleich sind", gruende[1]],
        ["nicht proportional, weil weder Quotient noch Produkt gleich bleibt", gruende[2]]], richtig: art,
      tipps: ["Schreibe die Zahlenpaare in eine Tabelle. Wächst der zweite Wert oder fällt er?", `${REGEL_QUOTIENT} ${REGEL_PRODUKT}`, "11 km kosten 27 €, 22 km kosten 49 €: 27 : 11 und 49 : 22 sind verschieden, die Produkte auch. Also nicht proportional"],
    });
  },
};

// ---------- Mühle: Graphen ----------
const GRAPHEN = [
  [0, (s) => (x) => x * s, "Ursprungsgerade", [0.6, 0.8, 1, 1.4, 2, 0.4]],
  [1, (s) => (x) => (x > 0.02 ? s / x : 9), "Hyperbelast", [0.06, 0.09, 0.12, 0.16, 0.2, 0.04]],
  [2, (s) => (x) => 0.9 - x * s, "fallende Gerade", [0.4, 0.6, 0.8]],
  [2, (s) => (x) => 0.2 + x * s, "Gerade, die nicht durch den Ursprung geht", [0.3, 0.5, 0.75]],
  [2, (s) => () => s, "waagrechte Gerade", [0.3, 0.5, 0.7]],
  [2, (s) => (x) => x * x * s, "Kurve durch den Ursprung", [1, 0.7, 1.6]],
];
const HYPERBEL = "Bei einer indirekt proportionalen Zuordnung liegen alle Punkte auf einem Hyperbelast. Er kommt den Achsen immer näher, berührt sie aber nie.";
const PAARE = { 6: [1, 2, 3, 6], 8: [1, 2, 4, 8], 12: [2, 3, 4, 6], 10: [2, 5], 14: [2, 7], 16: [2, 4, 8], 18: [3, 6], 4: [1, 2, 4], 20: [4, 5], 24: [3, 4, 6, 8] };
function hyperbel(P) {
  const zug = [];
  for (let x = P / 8.6; x <= 8.6; x *= 1.04) zug.push([x, P / x]);
  return zug;
}
const graphen = {
  1() {
    const [art, f, name, werte] = aus([GRAPHEN[0], GRAPHEN[1], ...GRAPHEN]), s = aus(werte);
    const grund = [`Das ist eine Ursprungsgerade: Verdoppelt sich x, verdoppelt sich auch y.`, `Das ist ein Hyperbelast: Verdoppelt sich x, halbiert sich y.`, `Das ist eine ${name}. Bei direkter Proportionalität entsteht eine Ursprungsgerade, bei indirekter ein Hyperbelast.`][art];
    return einordnen({
      auftrag: "Zu welcher Art von Zuordnung gehört der Graph?",
      bild: verlauf(f(s), "Graph einer Zuordnung"), daten: `${name}${s}`,
      antworten: ARTEN.map((a) => [a, grund]), richtig: art,
      tipps: ["Steigt oder fällt der Graph? Geht er durch den Ursprung? Ist er gerade?", `Direkt proportional: Ursprungsgerade. ${HYPERBEL}`, "Eine Gerade, die bei y = 2 beginnt und steigt, gehört zu keiner Proportionalität: Bei x = 0 müsste y = 0 sein"],
    });
  },
  2() {
    const P = Number(aus(Object.keys(PAARE))), x = aus(PAARE[P]), y = P / x, nachY = Math.random() < 0.5, [ax] = PAARE[P].filter((n) => n !== x);
    if (x === y) return null;
    return {
      auftrag: `Tippe im Gitter auf den Punkt des Hyperbelasts mit ${nachY ? `y = ${y}` : `x = ${x}`}.`,
      bild: gitter({ bereich: [-1, 9, -1, 9], linien: [{ zug: hyperbel(P) }], tippen: "P", name: `Hyperbelast durch (${ax}|${P / ax})` }),
      daten: [P, x, nachY].join(), tippen: true,
      zeilen: [punkt("P", "{0}", "{1}")],
      loesung: [x, y],
      fehler: [
        [(w) => w[0] === y && w[1] === x, `Du hast x und y vertauscht. Gesucht ist der Punkt mit ${nachY ? `y = ${y}, also auf dieser Höhe` : `x = ${x}, also so weit rechts`}.`],
        [(w) => (nachY ? w[1] === y : w[0] === x) && w[0] * w[1] !== P, "Eine Koordinate stimmt. Der Punkt muss aber genau auf der Kurve liegen."],
        [(w) => w[0] * w[1] === P, `Der Punkt liegt auf der Kurve. Gesucht ist aber der mit ${nachY ? `y = ${y}` : `x = ${x}`}.`],
      ].map(([f, h]) => [(w) => !(w[0] === x && w[1] === y) && f(w), h]),
      tipps: [nachY ? "Gehe auf der y-Achse zum gegebenen Wert und dann waagrecht bis zur Kurve." : "Gehe auf der x-Achse zum gegebenen Wert und dann senkrecht bis zur Kurve.", `Alle Punkte der Kurve sind produktgleich: x · y hat immer denselben Wert.`,
        "Hyperbelast durch (7|3): Der Punkt mit x = 21 hat y = 21 : 21 = 1"],
    };
  },
  3() {
    const P = aus([12, 18, 24, 30, 36, 48, 60]), a = aus([2, 3, 4, 5, 6, 8].filter((n) => P % n === 0)), w = aus([0.5, 0.8, 1.2, 1.5, 2.4, 2.5, 4.5, 7.5].filter((n) => glatt(P / n, 1))), suchX = Math.random() < 0.5, e = rund(P / w);
    if (P / a === a) return null;
    return {
      auftrag: "Beide Punkte liegen auf demselben Hyperbelast. Berechne die fehlende Koordinate.",
      zeilen: [punkt("A", a, P / a), suchX ? punkt("B", "{0}", w) : punkt("B", w, "{0}")],
      loesung: [e],
      fehler: [
        [(v) => v[0] === P, "Das ist der Produktwert. Teile ihn noch durch die bekannte Koordinate von B."],
        [(v) => gleich(v[0], rund(suchX ? (w * a) / (P / a) : (w * (P / a)) / a)), "Du hast mit gleichen Quotienten gerechnet. Auf dem Hyperbelast sind die Punkte produktgleich."],
        [(v) => gleich(v[0], rund(P * w)), "Der Produktwert wird dividiert, nicht multipliziert."],
        [(v) => gleich(v[0], e * 10) || gleich(v[0], e / 10), "Die Ziffern stimmen, aber das Komma sitzt falsch."],
      ],
      tipps: ["Was haben alle Punkte auf einem Hyperbelast gemeinsam?", `${REGEL_PRODUKT} Berechne den Produktwert aus A.`, `${punkt("A", 7, 6)}, ${punkt("B", 3.5, "?")}: 7 · 6 = 42; 42 : 3,5 = 12`],
    };
  },
};

// ---------- Bäckerei: vermehrter und verminderter Grundwert ----------
const WAREN = ["Ein Fahrrad", "Ein Rucksack", "Eine Jacke", "Ein Zelt", "Ein Tretroller", "Ein Lederball", "Ein Kopfhörer", "Eine Eintrittskarte für das ganze Jahr"];
const REGEL_GRUND = "Der alte Wert ist der Grundwert und entspricht 100 %. Um p % vermehrt sind es (100 + p) %, um p % vermindert (100 − p) %.";
const grundwert = {
  1() {
    const p = aus([5, 10, 15, 20, 25, 30, 40]), G = aus([20, 40, 50, 60, 80, 120, 160, 200, 240, 300, 350, 420]), auf = Math.random() < 0.5, d = rund((G * p) / 100), e = auf ? G + d : G - d;
    return {
      auftrag: "Berechne den neuen Preis.",
      frage: `${aus(WAREN)} kostet ${euro(G)}. Der Preis wird um ${p} % ${auf ? "erhöht" : "gesenkt"}.`,
      zeilen: [EUROFELD],
      loesung: [e],
      fehler: [
        [(w) => gleich(w[0], d), `Das ist die Änderung. ${auf ? "Addiere sie zum" : "Ziehe sie vom"} alten Preis ${auf ? "" : "ab"}.`.replace(" .", ".")],
        [(w) => gleich(w[0], auf ? G - d : G + d), `Der Preis wird ${auf ? "erhöht, also größer" : "gesenkt, also kleiner"}.`],
        [(w) => gleich(w[0], auf ? G + p : G - p), `${p} % sind nicht ${p} €. Berechne ${p} % von ${euro(G)}.`],
      ],
      tipps: ["Wie viel Prozent des alten Preises sind der neue Preis?", REGEL_GRUND, "700 € um 15 % gesenkt: 100 % − 15 % = 85 %; 0,85 · 700 € = 595 €"],
    };
  },
  2() {
    const p = aus([5, 10, 15, 20, 25, 30, 40, 60]), G = aus([20, 30, 40, 60, 80, 90, 120, 150, 180, 240, 250, 320]), auf = Math.random() < 0.5, f = 100 + (auf ? p : -p), e = rund((G * f) / 100);
    return {
      variante: auf ? "vermehrt" : "vermindert",
      auftrag: "Berechne den alten Preis.",
      frage: `${aus(WAREN)} kostet nach einer Preis${auf ? "erhöhung" : "senkung"} um ${p} % jetzt ${euro(e)}.`,
      zeilen: [EUROFELD],
      loesung: [G],
      fehler: [
        [(w) => gleich(w[0], Math.round(e * (100 + (auf ? -p : p))) / 100), `Du hast ${p} % vom neuen Preis genommen. Die Prozente beziehen sich aber auf den alten Preis.`],
        [(w) => gleich(w[0], Math.round(e * f) / 100), `Der neue Preis ist schon verändert. Er entspricht ${f} %, gesucht sind 100 %.`],
        [(w) => gleich(w[0], auf ? e - p : e + p), `${p} % sind nicht ${p} €.`],
      ],
      tipps: ["Wie viel Prozent entsprechen dem neuen Preis? Gesucht sind 100 %.", `${REGEL_GRUND} Rechne mit dem Dreisatz über 1 %.`, `Nach 30 % Erhöhung 910 €: 130 % ≙ 910 €; 1 % ≙ 7 €; 100 % ≙ 700 €`],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const p = aus([10, 20, 25, 50]), q = aus([10, 20, 25, 50]), G = aus([80, 120, 160, 200, 240, 300, 400, 500]), a = rund((G * (100 + p)) / 100), e = rund((a * (100 - q)) / 100);
      return {
        variante: "zweimal",
        auftrag: "Berechne den Preis am Ende.",
        frage: `${aus(WAREN)} kostet ${euro(G)}. Der Preis steigt um ${p} % und wird später um ${q} % gesenkt.`,
        zeilen: [EUROFELD],
        loesung: [e],
        fehler: [
          [(w) => gleich(w[0], rund((G * (100 + p - q)) / 100)), "Du hast die Prozentsätze verrechnet. Die zweite Änderung bezieht sich aber auf den schon erhöhten Preis."],
          [(w) => gleich(w[0], a), "Das ist der Preis nach der Erhöhung. Es fehlt noch die Senkung."],
          [(w) => gleich(w[0], a - q), `${q} % sind nicht ${q} €.`],
          [(w) => gleich(w[0], rund((a * (100 + q)) / 100)), "Beim zweiten Mal wird der Preis gesenkt."],
        ],
        tipps: ["Auf welchen Preis bezieht sich die zweite Änderung?", `${REGEL_GRUND} Rechne in zwei Schritten, der Zwischenpreis ist der neue Grundwert.`, "700 € erst um 10 % erhöht: 770 €. Dann um 10 % gesenkt: 0,9 · 770 € = 693 €"],
      };
    }
    const p = aus([5, 10, 12, 15, 20, 24, 25, 30, 35, 40]), G = aus([25, 40, 50, 60, 75, 80, 120, 150, 200, 250, 400]), auf = Math.random() < 0.5, e = rund((G * (auf ? 100 + p : 100 - p)) / 100);
    return {
      variante: "satz",
      auftrag: `Um wie viel Prozent ist der Preis ${auf ? "gestiegen" : "gesunken"}?`,
      frage: `${aus(WAREN)} kostete bisher ${euro(G)}, jetzt sind es ${euro(e)}.`,
      zeilen: ["{0} %"],
      loesung: [p],
      fehler: [
        [(w) => gleich(w[0], rund(Math.abs(e - G))), `Das ist die Änderung in Euro. Wie viel Prozent von ${euro(G)} sind das?`],
        [(w) => gleich(w[0], auf ? 100 + p : 100 - p), "So viel Prozent des alten Preises sind der neue Preis. Gefragt ist nur die Änderung."],
        [(w) => Math.abs(w[0] - (Math.abs(e - G) / e) * 100) < 0.6, "Du hast durch den neuen Preis geteilt. Der Grundwert ist der alte Preis."],
      ],
      tipps: ["Wie groß ist die Änderung in Euro, und womit vergleichst du sie?", "Teile die Änderung durch den alten Preis (Grundwert) und schreibe das Ergebnis in Prozent.", "Von 700 € auf 763 €: 63 € : 700 € = 0,09 = 9 %"],
    };
  },
};

// ---------- Turm: Mehrwertsteuer ----------
const REGEL_STEUER = "Der Nettopreis (ohne Steuer) entspricht 100 %. Der Bruttopreis (mit Steuer) entspricht bei 19 % Mehrwertsteuer 119 %, bei 7 % sind es 107 %.";
const steuer = {
  1() {
    const s = aus([19, 19, 7]), n = aus([20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 150, 200, 300]), m = rund((n * s) / 100);
    return {
      auftrag: "Berechne den Bruttopreis.",
      frage: `Eine Rechnung lautet auf ${euro(n)} netto. Dazu kommen ${s} % Mehrwertsteuer.`,
      zeilen: [EUROFELD],
      loesung: [n + m],
      fehler: [
        [(w) => gleich(w[0], m), "Das ist nur die Mehrwertsteuer. Addiere sie zum Nettopreis."],
        [(w) => gleich(w[0], n - m), "Brutto heißt mit Steuer. Der Preis wird größer."],
        [(w) => gleich(w[0], n + s), `${s} % sind nicht ${s} €.`],
      ],
      tipps: ["Ist brutto mehr oder weniger als netto?", REGEL_STEUER, "Netto 700 €, 19 %: 1,19 · 700 € = 833 €"],
    };
  },
  2() {
    const s = aus([19, 19, 7]), n = aus([10, 20, 30, 40, 50, 60, 70, 80, 90, 110, 120, 150, 200, 250, 300, 400]), b = rund((n * (100 + s)) / 100);
    return {
      auftrag: "Berechne den Nettopreis.",
      frage: `Ein Einkauf kostet ${euro(b)} brutto. Darin sind ${s} % Mehrwertsteuer enthalten.`,
      zeilen: [EUROFELD],
      loesung: [n],
      fehler: [
        [(w) => Math.abs(w[0] - (b * (100 - s)) / 100) < 0.006, `Du hast ${s} % vom Bruttopreis abgezogen. Die Steuer wird aber vom Nettopreis berechnet.`],
        [(w) => Math.abs(w[0] - (b * (100 + s)) / 100) < 0.006, "Du hast die Steuer noch einmal dazugerechnet. Netto ist der Preis ohne Steuer."],
        [(w) => gleich(w[0], rund(b - n)), "Das ist die enthaltene Mehrwertsteuer. Gefragt ist der Nettopreis."],
      ],
      tipps: ["Wie viel Prozent entspricht der Bruttopreis?", `${REGEL_STEUER} Rechne mit dem Dreisatz auf 100 % zurück.`, "Brutto 833 €, 19 %: 119 % ≙ 833 €; 1 % ≙ 7 €; 100 % ≙ 700 €"],
    };
  },
  3() {
    if (Math.random() < 0.6) {
      const s = aus([19, 19, 7]), n = aus([10, 20, 30, 40, 50, 60, 80, 90, 110, 120, 150, 160, 250, 350]), m = rund((n * s) / 100), b = n + m;
      return {
        variante: "enthalten",
        auftrag: "Berechne, wie viel Euro Mehrwertsteuer enthalten sind.",
        frage: `Auf dem Kassenzettel stehen ${euro(b)} brutto, der Steuersatz beträgt ${s} %.`,
        zeilen: [EUROFELD],
        loesung: [m],
        fehler: [
          [(w) => Math.abs(w[0] - (b * s) / 100) < 0.006, `Du hast ${s} % vom Bruttopreis berechnet. Der Bruttopreis entspricht aber ${100 + s} %.`],
          [(w) => gleich(w[0], n), "Das ist der Nettopreis. Die Steuer ist der Unterschied zum Bruttopreis."],
        ],
        tipps: ["Wie viel Prozent entspricht der Bruttopreis, wie viel die Steuer?", `${REGEL_STEUER} Berechne zuerst 1 %.`, "Brutto 833 €, 19 %: 119 % ≙ 833 €; 1 % ≙ 7 €; 19 % ≙ 133 €"],
      };
    }
    const s = aus([15, 18, 20, 21, 22, 23, 24, 25]), n = aus([20, 40, 50, 60, 80, 120, 150, 200]), b = rund((n * (100 + s)) / 100);
    return {
      variante: "steuersatz",
      auftrag: "Berechne den Mehrwertsteuersatz.",
      frage: `In einem anderen Land kostet eine Lampe ${euro(n)} netto und ${euro(b)} brutto.`,
      zeilen: ["{0} %"],
      loesung: [s],
      fehler: [
        [(w) => gleich(w[0], rund(b - n)), `Das ist die Steuer in Euro. Wie viel Prozent des Nettopreises sind das?`],
        [(w) => Math.abs(w[0] - ((b - n) / b) * 100) < 0.6, "Du hast durch den Bruttopreis geteilt. Der Grundwert ist der Nettopreis."],
        [(w) => gleich(w[0], 100 + s), "So viel Prozent sind netto und Steuer zusammen. Gefragt ist nur der Steuersatz."],
      ],
      tipps: ["Wie viel Euro beträgt die Steuer? Womit vergleichst du sie?", "Steuer durch Nettopreis ergibt den Steuersatz.", "Netto 700 €, brutto 812 €: 112 € : 700 € = 0,16 = 16 %"],
    };
  },
};

// ---------- Nahkampf: Zinsrechnung ----------
const REGEL_ZINS = "Zinsrechnung ist Prozentrechnung: Kapital K (Grundwert, 100 %), Zinssatz p % (Prozentsatz), Zinsen Z (Prozentwert) für ein Jahr.";
const NAMEN = ["Frau Huber", "Herr Wagner", "Emma", "Jonas", "Frau Kaya", "Herr Lang", "Nele"];
const zinsen = {
  1() {
    const K = ganz(2, 40) * 100, p = aus([1, 2, 3, 4, 5, 1.5, 2.5, 0.5]), Z = rund((K * p) / 100);
    return {
      auftrag: "Berechne die Zinsen für ein Jahr.",
      frage: `${aus(NAMEN)} legt ${euro(K)} zu einem Zinssatz von ${zahl(p)} % an.`,
      zeilen: ["Z = {0} €"],
      loesung: [Z],
      fehler: [
        [(w) => gleich(w[0], K + Z), "Das ist das Guthaben nach einem Jahr. Gefragt sind nur die Zinsen."],
        [(w) => gleich(w[0], Z * 10) || gleich(w[0], Z / 10), "Die Ziffern stimmen, aber die Größenordnung nicht. 1 % ist ein Hundertstel."],
        [(w) => gleich(w[0], rund(K / p)), `${zahl(p)} % von K heißt: K · ${zahl(rund(p / 100))}.`],
      ],
      tipps: ["Wie viel ist 1 % des Kapitals?", REGEL_ZINS, "K = 7000 €, 3 %: 1 % ≙ 70 €; 3 % ≙ 210 €. Die Zinsen betragen 210 €"],
    };
  },
  2() {
    const K = ganz(2, 40) * 100, p = aus([1, 2, 3, 4, 5, 6, 1.5, 2.5, 0.5]), Z = rund((K * p) / 100), satz = Math.random() < 0.5;
    return {
      variante: satz ? "satz" : "kapital",
      auftrag: satz ? "Berechne den Zinssatz." : "Berechne das Kapital.",
      frage: satz ? `${aus(NAMEN)} bekommt für ${euro(K)} in einem Jahr ${euro(Z)} Zinsen.` : `${aus(NAMEN)} bekommt bei einem Zinssatz von ${zahl(p)} % in einem Jahr ${euro(Z)} Zinsen.`,
      zeilen: [satz ? "p % = {0} %" : "K = {0} €"],
      loesung: [satz ? p : K],
      fehler: satz ? [
        [(w) => gleich(w[0], rund(p / 100)), "Das ist die Dezimalzahl. Schreibe sie noch in Prozent."],
        [(w) => gleich(w[0], rund(K / Z)), "Du hast Kapital durch Zinsen geteilt. Es ist umgekehrt: Zinsen durch Kapital."],
        [(w) => gleich(w[0], p * 10), "Das Komma sitzt falsch. Berechne zuerst 1 % des Kapitals."],
      ] : [
        [(w) => Math.abs(w[0] - (Z * p) / 100) < 0.006, "Du hast Prozente der Zinsen berechnet. Die Zinsen sind der Prozentwert, das Kapital ist der Grundwert."],
        [(w) => gleich(w[0], rund(Z / p)), "Das ist 1 % des Kapitals. Gesucht sind 100 %."],
        [(w) => gleich(w[0], Z * 100), `Z entspricht ${zahl(p)} %, nicht 1 %. Teile zuerst durch ${zahl(p)}.`],
      ],
      tipps: [satz ? "Wie viel ist 1 % des Kapitals? Wie oft passt das in die Zinsen?" : "Wie viel Euro entsprechen 1 %?", REGEL_ZINS,
        satz ? "K = 7000 €, Z = 245 €: 1 % ≙ 70 €; 245 : 70 = 3,5. Der Zinssatz beträgt 3,5 %" : "3,5 % ≙ 245 €; 1 % ≙ 70 €; 100 % ≙ 7000 €. Das Kapital beträgt 7000 €"],
    };
  },
  3() {
    const art = aus(["monate", "monate", "tage", "rueck"]), K = ganz(2, 40) * 100, p = aus([1, 2, 3, 4, 5, 6, 1.5, 2.5, 4.5, 8, 10]), J = rund((K * p) / 100);
    if (art === "tage") {
      const t = aus([73, 146, 219, 292]), Z = rund((J * t) / 365);
      return !glatt(Z) ? null : {
        variante: art,
        auftrag: "Berechne die Zinsen für diese Zeit (1 Jahr = 365 Tage).",
        frage: `Ein Konto ist ${t} Tage lang um ${euro(K)} überzogen. Der Zinssatz beträgt ${zahl(p)} % im Jahr.`,
        zeilen: ["Z = {0} €"], loesung: [Z],
        fehler: [[(w) => gleich(w[0], J), `Das sind die Zinsen für ein ganzes Jahr. Es geht nur um ${t} Tage.`], [(w) => gleich(w[0], rund(J / t)), `Teile die Jahreszinsen durch 365 und nimm sie dann mal ${t}.`],
          [(w) => Math.abs(w[0] - (J * t) / 360) < 0.01, "Hier wird mit 365 Tagen gerechnet."]],
        tipps: ["Wie hoch wären die Zinsen für ein ganzes Jahr?", `${REGEL_ZINS} Für einen Teil des Jahres: Jahreszinsen : 365 · Anzahl der Tage.`, "K = 7300 €, 5 %, 10 Tage: Jahreszinsen 365 €; 365 € : 365 · 10 = 10 €"],
      };
    }
    const m = aus([2, 3, 4, 5, 6, 8, 9, 10]), Z = rund((J * m) / 12);
    if (!glatt(Z)) return null;
    if (art === "monate") return {
      variante: art,
      auftrag: `Berechne die Zinsen für ${m} Monate.`,
      frage: `${aus(NAMEN)} legt ${euro(K)} zu einem Zinssatz von ${zahl(p)} % im Jahr an.`,
      zeilen: ["Z = {0} €"], loesung: [Z],
      fehler: [
        [(w) => gleich(w[0], J), `Das sind die Zinsen für ein ganzes Jahr. Es geht nur um ${m} Monate.`],
        [(w) => gleich(w[0], rund(J * m)), "Der Zinssatz gilt für ein Jahr, nicht für einen Monat."],
        [(w) => gleich(w[0], rund(J / m)), `Teile die Jahreszinsen durch 12 und nimm sie dann mal ${m}.`],
      ],
      tipps: ["Wie hoch wären die Zinsen für ein ganzes Jahr? Welcher Teil davon passt zur Zeit?", `${REGEL_ZINS} Für Monate: Jahreszinsen : 12 · Anzahl der Monate.`, "K = 7000 €, 3 %, 7 Monate: Jahreszinsen 210 €; 210 € : 12 · 7 = 122,50 €"],
    };
    if (m === 12) return null;
    return {
      variante: art,
      auftrag: "Berechne den Zinssatz für ein Jahr.",
      frage: `${aus(NAMEN)} leiht sich ${euro(K)} und zahlt nach ${m} Monaten ${euro(rund(K + Z))} zurück.`,
      zeilen: ["p % = {0} %"], loesung: [p],
      fehler: [
        [(w) => gleich(w[0], rund((p * m) / 12)), `Das ist der Prozentsatz für ${m} Monate. Der Zinssatz gilt immer für ein Jahr.`],
        [(w) => gleich(w[0], Z), "Das sind die Zinsen in Euro. Wie viel Prozent des Kapitals sind das im Jahr?"],
        [(w) => gleich(w[0], 100 + p), "Gefragt ist nur der Zinssatz, ohne das geliehene Kapital."],
      ],
      tipps: ["Wie viele Euro Zinsen stecken im zurückgezahlten Betrag?", "Berechne zuerst die Zinsen, dann die Zinsen für ein ganzes Jahr, dann den Anteil am Kapital.", "7000 € geliehen, nach 3 Monaten 7070 €: 70 € in 3 Monaten, 280 € im Jahr; 280 : 7000 = 0,04 = 4 %"],
    };
  },
};

// ---------- Fernkampf: direkt oder indirekt? ----------
const DIREKT = [
  [(n, w) => `${n} gleiche Brote kosten ${euro(w)}.`, (m) => `Wie viel kosten ${m} Brote?`, "€"],
  [(n, w) => `Ein Wagen fährt in ${n} Stunden gleichmäßig ${zahl(w)} km.`, (m) => `Wie weit kommt er in ${m} Stunden?`, "km"],
  [(n, w) => `${n} gleiche Säcke wiegen ${zahl(w)} kg.`, (m) => `Wie viel wiegen ${m} Säcke?`, "kg"],
];
function direkt(n, m, k) {
  const [satz, frage, einheit] = aus(DIREKT), w1 = rund(n * k), e = rund(m * k);
  return {
    variante: "direkt",
    auftrag: "Berechne. Überlege zuerst, welche Art von Zuordnung vorliegt.",
    frage: `${satz(n, w1)} ${frage(m)}`,
    zeilen: [`{0} ${einheit}`],
    loesung: [e],
    fehler: [
      [(w) => Math.abs(w[0] - (w1 * n) / m) < 0.006, "Du hast indirekt proportional gerechnet. Hier gilt aber: je mehr, desto mehr."],
      [(w) => gleich(w[0], k), `Das ist der Wert für 1. Multipliziere noch mit ${m}.`],
      [(w) => gleich(w[0], w1 + m - n), "Addieren passt hier nicht. Rechne über den Wert für 1."],
      [(w) => gleich(w[0], w1 * m), `Teile zuerst durch ${n}, dann hast du den Wert für 1.`],
    ],
    tipps: ["Je mehr, desto mehr oder je mehr, desto weniger?", `${REGEL_QUOTIENT} Schließe durch Dividieren auf 1 und durch Multiplizieren auf die gesuchte Anzahl.`, "7 Brote kosten 21 €. 1 Brot: 3 €. 11 Brote: 11 · 3 € = 33 €"],
  };
}
const unterscheiden = {
  1() {
    const n = ganz(2, 8), m = ganz(2, 12);
    return n === m ? null : direkt(n, m, aus([1.5, 2, 2.5, 3, 3.5, 4, 5, 6]));
  },
  2() {
    const n = ganz(3, 12), m = ganz(2, 15);
    if (n === m) return null;
    if (Math.random() < 0.4) return direkt(n, m, aus([1.2, 1.5, 2.5, 3.2, 4.5, 6, 7.5]));
    const t = ganz(4, 30), e = (n * t) / m;
    if (!Number.isInteger(e) || e < 2 || e > 90) return null;
    return { ...dreisatz(n, t, m, aus(INDIREKT)), variante: "indirekt", auftrag: "Berechne. Überlege zuerst, welche Art von Zuordnung vorliegt." };
  },
  3() {
    const [alt, neu] = aus([[500, 400], [300, 240], [250, 200], [1000, 800], [400, 250], [600, 500], [150, 120], [200, 160], [750, 500], [300, 200], [480, 400], [360, 300], [330, 300], [440, 400]]), teile = alt / 100;
    const je = aus([0.4, 0.6, 0.8, 1, 1.2, 1.5, 2]), preis = rund(je * teile), p = rund((alt / neu - 1) * 100);
    if (!glatt(preis) || !Number.isInteger(p) || !glatt(preis / (neu / 100), 2)) return null;
    return {
      auftrag: "Um wie viel Prozent ist der Preis für 100 g gestiegen?",
      frage: `In einer Packung Müsli sind nur noch ${neu} g statt ${alt} g. Die Packung kostet weiterhin ${euro(preis)}.`,
      zeilen: ["{0} %"],
      loesung: [p],
      fehler: [
        [(w) => Math.abs(w[0] - (1 - neu / alt) * 100) < 0.6, "Um so viel ist der Inhalt kleiner geworden. Vergleiche die Preise für 100 g vorher und nachher."],
        [(w) => gleich(w[0], alt - neu), "Das ist der Unterschied in Gramm. Berechne die Preise für 100 g."],
        [(w) => w[0] === 0, "Der Preis der Packung ist gleich, aber es ist weniger drin. Vergleiche den Preis für 100 g."],
        [(w) => gleich(w[0], 100 + p), "Gefragt ist nur die Steigerung, also ohne die ursprünglichen 100 %."],
      ],
      tipps: ["Wie viel kosten 100 g vorher und wie viel nachher?", "Berechne beide Preise für 100 g. Teile dann die Steigerung durch den alten Preis für 100 g.", "Statt 700 g nur noch 350 g für 7 €: vorher 7 € : 7 = 1 € für 100 g, nachher 7 € : 3,5 = 2 €. Steigerung: 1 € von 1 € sind 100 %"],
    };
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Produktgleiche Zahlenpaare", produktgleich],
  steinbruch: ["Dreisatz, indirekt proportional", indirekterDreisatz],
  feld: ["Zuordnungen erkennen", zuordnungen],
  muehle: ["Graphen und Hyperbelast", graphen],
  baeckerei: ["Vermehrter und verminderter Grundwert", grundwert],
  turm: ["Mehrwertsteuer", steuer],
  wache: ["Zinsrechnung", zinsen],
  werfer: ["Direkt oder indirekt?", unterscheiden],
});
export const typenFuer = () => TYPEN;
