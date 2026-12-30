// Aufgabenvorlagen zum Lernbereich „Daten und Zufall“ (Klasse 9, WPFG I und II/III, inhaltsgleich):
// Ereignisse als Mengen, Laplace-Wahrscheinlichkeit, empirisches Gesetz der großen Zahlen.
import { ganz, aus, mischen, zahl, bruch } from "./satz.js";
import { RUNDE, auswahl, bei, einordnen, gerundet, nahe, rund, tabelle, themaTypen } from "./vorlagen.js";
import { EREIGNIS, GERAET, menge, rad, zahlen } from "./zufall.js";

const ggt = (a, b) => (b ? ggt(b, a % b) : a);
const OMEGA = "Ω", LAPLACE = `P(E) = ${bruch("Anzahl der günstigen Ergebnisse", "Anzahl aller möglichen Ergebnisse")}. Das gilt nur, wenn alle Ergebnisse gleich wahrscheinlich sind.`;
// Wahrscheinlichkeit als Bruch: Jeder wertgleiche Bruch gilt.
const FELD = bruch("{0}", "{1}");
const alsBruch = (z, n, mehr = []) => ({ zeilen: [`P(E) = ${FELD}`], loesung: [z / ggt(z, n), n / ggt(z, n)], richtig: (v) => v[1] > 0 && v[0] >= 0 && Math.abs(v[0] * n - v[1] * z) < 1e-9, fehler: [[(v) => v[1] > 0 && v[0] * n === v[1] * (n - z), "Das ist die Wahrscheinlichkeit des Gegenereignisses."], [(v) => v[1] > 0 && v[0] * (n - z) === v[1] * z, "Im Nenner stehen alle möglichen Ergebnisse, auch die günstigen."], [(v) => v[0] > v[1], "Eine Wahrscheinlichkeit ist höchstens 1. Hast du Zähler und Nenner vertauscht?"], ...mehr].map(([f, t]) => [(v) => f(v) && !(v[1] > 0 && Math.abs(v[0] * n - v[1] * z) < 1e-9), t]) });

// ---------- Holzfäller: Ergebnisraum und Ereignis ----------
const ereignisse = {
  1() {
    const R = [["Ein Würfel wird einmal geworfen.", 6, menge(zahlen(6))], ["Eine Münze wird einmal geworfen.", 2, menge(["W", "Z"])], ["Zwei Münzen werden nacheinander geworfen.", 4, menge(["WW", "WZ", "ZW", "ZZ"])], ["Aus Losen mit den Nummern 1 bis 5 wird eines gezogen.", 5, menge(zahlen(5))], ["Ein Glücksrad mit den gleich großen Feldern A, B, C wird gedreht.", 3, menge(["A", "B", "C"])], ["Ein Würfel mit acht Flächen und den Zahlen 1 bis 8 wird geworfen.", 8, menge(zahlen(8))], ["Aus den Buchstaben des Wortes TOR wird einer gezogen.", 3, menge(["T", "O", "R"])], ["Eine Münze und danach ein Würfel mit den Zahlen 1 bis 3 werden geworfen.", 6, menge(["W1", "W2", "W3", "Z1", "Z2", "Z3"])]], i = ganz(0, 7), [frage, , r] = R[i];
    return auswahl({
      auftrag: `Welche Menge ist der Ergebnisraum ${OMEGA}?`, frage, richtig: r,
      falsch: [...R.filter((x) => x[2] !== r).map((x) => [x[2], `Dieser Ergebnisraum gehört zu: ${x[0]}`]), [menge([R[i][1]]), "Das ist nur die Anzahl der Ergebnisse. Gesucht sind die Ergebnisse selbst."]],
      tipps: ["Was kann alles herauskommen?", `Der Ergebnisraum ${OMEGA} ist die Menge aller möglichen Ergebnisse.`, `Los aus den Nummern 11 bis 13: ${OMEGA} = ${menge([11, 12, 13])}`],
    });
  },
  2() {
    const [n, frage] = aus(GERAET), [text, f] = aus(EREIGNIS), k = ganz(2, n - 2), m = zahlen(n).filter((x) => f(x, k)), g = zahlen(n).filter((x) => !f(x, k)), gegen = Math.random() < 0.6;
    if (m.length < 1 || g.length < 1 || m.length > 8 || g.length > 8 || m.join() === g.join()) return null;
    const [r, o] = gegen ? [g, m] : [m, g];
    return auswahl({
      variante: gegen ? "gegen" : "e", auftrag: gegen ? "Welche Menge gehört zum Gegenereignis von E?" : "Welche Menge gehört zum Ereignis E?", frage: `${frage} E: ${text.replace("{k}", k)}.`, richtig: menge(r),
      falsch: [[menge(o), gegen ? "Das ist E selbst. Zum Gegenereignis gehören alle anderen Ergebnisse." : "Das ist das Gegenereignis."], [menge(r.slice(0, -1)), "Ein Ergebnis fehlt. Prüfe jede Zahl einzeln."], [menge([...r, aus(o)].sort((a, b) => a - b)), "Ein Ergebnis gehört nicht dazu. Prüfe jede Zahl einzeln."]],
      tipps: ["Prüfe jede mögliche Zahl einzeln.", `Das Gegenereignis enthält alle Ergebnisse aus ${OMEGA}, die nicht zu E gehören.`, `${OMEGA} = Zahlen 1 bis 20, E: größer als 3. Gegenereignis: ${menge([1, 2, 3])}`],
    });
  },
  3() {
    const [n, frage] = aus(GERAET), k = ganz(2, n - 1), S = [`Die Zahl ist kleiner als ${n + 1}`, "Die Zahl ist gerade oder ungerade", `Die Zahl ist höchstens ${n}`], U = [`Die Zahl ist größer als ${n}`, "Die Zahl ist gerade und zugleich ungerade", `Die Zahl ist durch ${n + 1} teilbar`], E = [`Die Zahl ist ${k}`, `Die Zahl ist größer als ${n - 1}`, "Die Zahl ist kleiner als 2"], art = ganz(0, 2), g = ["Alle Ergebnisse gehören dazu: P(E) = 1.", "Kein Ergebnis gehört dazu: P(E) = 0.", "Genau ein Ergebnis gehört dazu. Das ist ein Elementarereignis."][art];
    return einordnen({
      variante: String(art), auftrag: "Welche Art von Ereignis ist E?", frage: `${frage} E: ${aus([S, U, E][art])}.`, antworten: [["sicheres Ereignis", g], ["unmögliches Ereignis", g], ["Elementarereignis", g]], richtig: art,
      tipps: ["Wie viele Ergebnisse gehören zu E?", `Sicher: E = ${OMEGA}. Unmöglich: E = ∅. Elementarereignis: E enthält genau ein Ergebnis.`, "Zahlen 1 bis 20: „größer als 30“ ist unmöglich, „die Zahl ist 15“ ist ein Elementarereignis"],
    });
  },
};

// ---------- Steinbruch: Laplace-Experiment? ----------
const LJ = [["Ein Würfel mit gleichen Seitenflächen wird geworfen. Die Augenzahl wird notiert.", 1], ["Aus sechs gleichen Zetteln mit verschiedenen Namen wird blind einer gezogen.", 1], ["Ein Glücksrad mit acht gleich großen Feldern und acht verschiedenen Zahlen wird gedreht.", 1], ["Eine Münze wird geworfen.", 1], ["Aus einem gut gemischten Kartenspiel wird eine Karte gezogen.", 1], ["Aus einem Beutel mit je einer roten, blauen und gelben Kugel wird blind gezogen.", 1],
  ["Ein Reißnagel wird geworfen: Kopf oder Seite.", 0], ["Ein Legostein wird geworfen. Es wird notiert, auf welcher Fläche er landet.", 0], ["Ein Glücksrad hat ein großes rotes und ein kleines blaues Feld.", 0], ["Zwei Würfel werden geworfen. Die Augensumme wird notiert.", 0], ["Aus einem Beutel mit drei roten Kugeln und einer blauen wird blind gezogen. Die Farbe wird notiert.", 0], ["Ein Basketballspieler wirft auf den Korb: Treffer oder kein Treffer.", 0]];
const laplace = {
  1() {
    const [frage, ja] = aus(LJ), g = ja ? "Alle Ergebnisse sind gleich wahrscheinlich." : "Die Ergebnisse sind nicht alle gleich wahrscheinlich.";
    return einordnen({ variante: ja ? "ja" : "nein", auftrag: "Ist das ein Laplace-Experiment?", frage, antworten: [["Laplace-Experiment", g], ["kein Laplace-Experiment", g]], richtig: ja ? 0 : 1, tipps: ["Hat jedes Ergebnis die gleiche Chance?", "Bei einem Laplace-Experiment sind alle Ergebnisse gleich wahrscheinlich.", "Los aus gleichen Losen ziehen: ja. Einen Knopf werfen: nein"] });
  },
  2() {
    const [n, frage] = aus(GERAET), [text, f] = aus(EREIGNIS), k = ganz(2, n - 2), z = zahlen(n).filter((x) => f(x, k)).length;
    if (!z || z === n) return null;
    return { auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `${frage} E: ${text.replace("{k}", k)}.`, ...alsBruch(z, n, [[(v) => v[1] === n && Math.abs(v[0] - z) === 1, "Der Nenner stimmt. Zähle die günstigen Ergebnisse noch einmal."]]), tipps: ["Wie viele Ergebnisse sind günstig, wie viele sind möglich?", LAPLACE, `Zahlen 1 bis 20, E: durch 7 teilbar: P(E) = ${bruch(2, 20)} = ${bruch(1, 10)}`] };
  },
  3() {
    const K = [["ein Ass", 4], ["eine Herzkarte", 8], ["eine rote Karte", 16], ["ein König oder eine Dame", 8], ["der Kreuzbube", 1], ["eine Karte mit einer Zahl", 16], ["kein Ass", 28], ["eine Pikkarte mit einer Zahl", 4], ["ein roter König", 2], ["keine Herzkarte", 24], ["ein Ass oder eine Herzkarte", 11], ["ein Bube oder eine Pikkarte", 11], ["ein Bild (Bube, Dame, König)", 12], ["ein schwarzes Bild (Bube, Dame, König)", 6], ["eine Sieben oder eine Acht", 8], ["eine Karokarte, aber kein Bild", 5], ["weder ein Ass noch ein König", 24]], [e, z] = aus(K);
    return { auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `Ein Kartenspiel hat 32 Karten: Kreuz, Pik, Herz und Karo, jeweils 7, 8, 9, 10, Bube, Dame, König, Ass. Gezogen wird ${e}.`, ...alsBruch(z, 32, z === 11 ? [[(v) => v[0] * 32 === 12 * v[1], "Eine Karte hast du doppelt gezählt."]] : []), tipps: ["Wie viele der 32 Karten sind günstig?", `${LAPLACE} Herz und Karo sind rot, Kreuz und Pik schwarz.`, `Eine Neun: 4 von 32 Karten, P(E) = ${bruch(4, 32)} = ${bruch(1, 8)}`] };
  },
};

// ---------- Feld: Kugeln und Glücksräder ----------
const FARBEN = ["rot", "blau", "gelb"];
const kugeln = {
  1() {
    const n = aus([4, 5, 6, 8, 10]), z = ganz(1, n - 1), rest = n - z, f = mischen([...Array(z).fill("A"), ...Array.from({ length: rest }, (_, i) => (i % 2 ? "B" : "C"))]);
    return { auftrag: "Alle Felder sind gleich groß. Mit welcher Wahrscheinlichkeit bleibt das Rad auf A stehen?", daten: f.join(""), bild: rad(f), ...alsBruch(z, n), tipps: ["Wie viele Felder tragen ein A, wie viele Felder gibt es insgesamt?", LAPLACE, `2 von 20 Feldern: P(E) = ${bruch(2, 20)} = ${bruch(1, 10)}`] };
  },
  2() {
    const c = [ganz(1, 9), ganz(1, 9), ganz(1, 9)], n = c.reduce((a, b) => a + b, 0), i = ganz(0, 2), nicht = Math.random() < 0.4, z = nicht ? n - c[i] : c[i], p = rund((z / n) * 100);
    if (!Number.isInteger(p) || p === z) return null;
    return {
      variante: nicht ? "nicht" : "farbe", auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", frage: `In einem Beutel liegen ${c.map((x, j) => `${x} ${x === 1 ? `${FARBEN[j]}e Kugel` : `${FARBEN[j]}e Kugeln`}`).join(", ")}. Es wird blind gezogen. Die Kugel ist ${nicht ? "nicht " : ""}${FARBEN[i]}.`, zeilen: ["P(E) = {0} %"], loesung: [p],
      fehler: [bei([100 - p], "Das ist die Wahrscheinlichkeit des Gegenereignisses."), bei([rund(z / n)], "Dein Wert stimmt als Dezimalzahl. Schreibe ihn noch in Prozent."), bei([z], "Das ist die Anzahl der günstigen Kugeln. Teile durch alle Kugeln.")].filter(([f]) => !f([p])),
      tipps: ["Wie viele Kugeln sind es insgesamt, wie viele sind günstig?", LAPLACE, "7 von 100 Kugeln: 0,07 = 7 %"],
    };
  },
  3() {
    const p = aus([10, 20, 25, 30, 40, 60, 75, 80]), n = aus([10, 12, 15, 16, 20, 24, 25, 30, 40, 50]), z = rund((n * p) / 100), art = Math.random() < 0.5;
    if (!Number.isInteger(z) || !z || z === n - z) return null;
    if (art) return {
      variante: "gesamt", auftrag: "Wie viele Kugeln liegen insgesamt im Beutel?", frage: `Im Beutel sind ${z} rote Kugeln. Die Wahrscheinlichkeit, eine rote zu ziehen, beträgt ${p} %.`, zeilen: ["{0} Kugeln"], loesung: [n],
      fehler: [bei([n - z], "So viele Kugeln sind nicht rot."), bei([rund((z * p) / 100)], "Gesucht ist das Ganze. Teile durch die Wahrscheinlichkeit.")],
      tipps: ["Welcher Anteil aller Kugeln ist rot?", "Anzahl aller Kugeln = Anzahl der roten Kugeln : P(rot)", "7 rote Kugeln, P = 7 %: 7 : 0,07 = 100 Kugeln"],
    };
    const x = n - 2 * z;
    if (x <= 0) return null;
    return {
      variante: "dazu", auftrag: "Wie viele rote Kugeln muss man dazulegen?", frage: `Im Beutel liegen ${z} rote und ${n - z} blaue Kugeln. Die Wahrscheinlichkeit für Rot soll 50 % werden.`, zeilen: ["{0} Kugeln"], loesung: [x],
      fehler: [bei([rund(n / 2 - z)], "Auch die Gesamtzahl wird größer, wenn du Kugeln dazulegst."), bei([n - z], "Einige rote Kugeln sind schon da.")].filter(([f]) => !f([x])),
      tipps: ["Wie viele rote Kugeln braucht man, damit Rot und Blau gleich oft vorkommen?", `P(rot) = ${bruch(1, 2)} heißt: Es gibt genauso viele rote wie andere Kugeln.`, "20 rote und 70 blaue: 50 rote dazulegen"],
    };
  },
};

// ---------- Mühle: Bruch, Prozent, Gewinnchance ----------
const REGEL_C = "Gewinnchance g : v heißt: Auf g günstige Fälle kommen v ungünstige. Insgesamt sind es g + v Fälle.";
const chance = {
  1() {
    const [z, n] = aus([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [9, 20], [1, 25], [4, 25], [7, 25], [1, 50], [11, 50], [13, 20], [17, 20], [21, 25]]), hin = Math.random() < 0.7, p = rund((z / n) * 100);
    return hin ? {
      variante: "prozent", auftrag: "Gib die Wahrscheinlichkeit in Prozent an.", zeilen: [`P(E) = ${bruch(z, n)} = {0} %`], loesung: [p],
      fehler: [bei([rund(z / n)], "Das ist die Dezimalzahl. Multipliziere noch mit 100."), bei([100 - p], "Das ist die Wahrscheinlichkeit des Gegenereignisses."), bei([rund(p / 10)], "Prüfe das Komma.")].filter(([f]) => !f([p])),
      tipps: ["Erweitere den Bruch auf den Nenner 100.", "Prozent bedeutet Hundertstel.", `${bruch(27, 300)} = ${bruch(9, 100)} = 9 %`],
    } : {
      variante: "gegen", auftrag: "Berechne die Wahrscheinlichkeit des Gegenereignisses.", zeilen: [`P(E) = ${p} %`, "P(Gegenereignis) = {0} %"], loesung: [100 - p],
      fehler: [bei([p], "Das ist P(E) selbst.")].filter(() => p !== 50),
      tipps: ["Was ergeben beide Wahrscheinlichkeiten zusammen?", "Ein Ereignis und sein Gegenereignis haben zusammen die Wahrscheinlichkeit 1 = 100 %.", "P(E) = 6 %: Gegenereignis 94 %"],
    };
  },
  2() {
    const g = ganz(1, 5), v = ganz(1, 9), hin = Math.random() < 0.6;
    if (ggt(g, v) !== 1 || g === v) return null;
    if (hin) return { variante: "p", auftrag: "Berechne die Gewinnwahrscheinlichkeit als Bruch.", frage: `Die Gewinnchance bei einem Spiel steht ${g} : ${v}.`, ...alsBruch(g, g + v), tipps: ["Wie viele Fälle sind es insgesamt?", REGEL_C, `Chance 2 : 11: P = ${bruch(2, 13)}`] };
    return {
      variante: "chance", auftrag: "Wie steht die Gewinnchance?", frage: "Gib das Verhältnis gekürzt an.", zeilen: [`P(Gewinn) = ${bruch(g, g + v)}`, "Chance {0} : {1}"], loesung: [g, v],
      fehler: [bei([g, g + v], "Nach dem Doppelpunkt stehen nur die ungünstigen Fälle."), bei([v, g], "Die günstigen Fälle stehen vorne.")],
      tipps: ["Wie viele Fälle sind ungünstig?", REGEL_C, `P = ${bruch(2, 13)}: Chance 2 : 11`],
    };
  },
  3() {
    const [a, b] = mischen(["Rad A", "Rad B"]), n1 = aus([4, 5, 8, 10, 12]), n2 = aus([5, 6, 8, 10, 20]), z1 = ganz(1, n1 - 1), z2 = ganz(1, n2 - 1), p1 = z1 / n1, p2 = z2 / n2;
    if (n1 === n2 || Math.abs(p1 - p2) > 0.2 || z1 === z2 && Math.random() < 0.6) return null;
    const g = `Vergleiche: ${zahl(rund(Math.round(p1 * 1000) / 10))} % und ${zahl(rund(Math.round(p2 * 1000) / 10))} %.`, l = [[a, g], [b, g], ["beide gleich", g]];
    return einordnen({
      auftrag: "Bei welchem Glücksrad ist ein Gewinn wahrscheinlicher?", frage: `Alle Felder eines Rades sind gleich groß. ${a}: ${z1} von ${n1} Feldern gewinnen. ${b}: ${z2} von ${n2} Feldern gewinnen.`, antworten: l, richtig: Math.abs(p1 - p2) < 1e-9 ? 2 : p1 > p2 ? 0 : 1,
      tipps: ["Die Räder haben verschieden viele Felder. Was musst du vergleichen?", `${LAPLACE} Vergleiche die Brüche als Prozentwerte.`, "3 von 30 sind 10 %, 4 von 50 sind 8 %"],
    });
  },
};

// ---------- Bäckerei: empirisches Gesetz der großen Zahlen ----------
const GESETZ = "Empirisches Gesetz der großen Zahlen: Bei sehr vielen Versuchen liegt die relative Häufigkeit in der Nähe eines festen Werts. Er ist der Schätzwert für die Wahrscheinlichkeit.";
const gesetz = {
  1() {
    return auswahl({
      auftrag: "Welche Aussage ist richtig?", richtig: aus(["Je mehr Versuche man durchführt, desto weniger schwankt in der Regel die relative Häufigkeit.", "Bei 5000 Würfen liegt der Anteil der Sechsen meist näher an einem Sechstel als bei 20 Würfen.", "Beim Reißnagel schätzt man die Wahrscheinlichkeit für Kopf mit vielen Würfen.", "Nach fünf Sechsen in Folge ist die Wahrscheinlichkeit für eine Sechs weiterhin ein Sechstel."]),
      falsch: [["Nach zehn Würfen ohne Sechs kommt die Sechs beim nächsten Wurf fast sicher.", "Der Würfel hat kein Gedächtnis. Die Wahrscheinlichkeit bleibt ein Sechstel."], ["Bei 60 Würfen fällt die Sechs immer genau 10-mal.", "10 ist nur der Wert, den man ungefähr erwartet."], ["Mit 10 Versuchen kennt man die Wahrscheinlichkeit genau.", "Dafür sind es zu wenige Versuche. Die relative Häufigkeit schwankt noch stark."], ["Bei vielen Würfen ist die Anzahl der Wappen immer genau gleich der Anzahl der Zahlen.", "Nur die relativen Häufigkeiten nähern sich 50 %."]], hoechstens: 2,
      tipps: ["Was passiert mit der relativen Häufigkeit, wenn man immer weiterwürfelt?", GESETZ, "Münze: 7 von 10 Würfen Wappen ist gut möglich, 7000 von 10\u202f000 praktisch nicht"],
    });
  },
  2() {
    const ns = [50, 200, 1000], p = ganz(20, 80), h = ns.map((n, i) => Math.round(n * (p + ganz(-1, 1) * [12, 4, 0][i]) / 100)), l = rund((h[2] / 1000) * 100);
    if (h[0] === l || rund((h[0] / 50) * 100) === l || rund((h[1] / 200) * 100) === l) return null;
    return {
      auftrag: "Bestimme den besten Schätzwert für die Wahrscheinlichkeit in Prozent.", frage: "Ein Kronkorken wurde oft geworfen. Gezählt wurde, wie oft die Zacken oben liegen.", zeilen: [tabelle(["Würfe", ...ns], ["Zacken oben", ...h]), "P ≈ {0} %"], loesung: [l],
      fehler: [bei([rund((h[0] / 50) * 100)], "Nimm die Reihe mit den meisten Würfen."), bei([rund((h[1] / 200) * 100)], "Nimm die Reihe mit den meisten Würfen."), bei([rund(h[2] / 1000)], "Schreibe den Wert noch in Prozent."), bei([h[2]], "Das ist die absolute Häufigkeit. Teile durch die Anzahl der Würfe."), bei([rund(100 - l)], "Das ist der Wert für das Gegenereignis.")].filter(([f]) => !f([l])),
      tipps: ["Welche Versuchsreihe ist am zuverlässigsten?", GESETZ, "4100 von 50\u202f000 Würfen: 0,082 = 8,2 %"],
    };
  },
  3() {
    const p = aus([12, 15, 23, 35, 38, 42, 55, 62, 64, 71]), n = aus([200, 300, 500, 1000]), m = aus([50, 100, 400, 800, 2000]), k = rund((n * p) / 100), l = rund((m * p) / 100);
    if (n === m || !Number.isInteger(l) || l === p) return null;
    return {
      auftrag: "Mit wie vielen Treffern kann man ungefähr rechnen?", frage: `Bei ${n} Würfen landete ein Becher ${k}-mal auf der Seite. Er wird nun ${m}-mal geworfen.`, zeilen: ["ungefähr {0}-mal"], loesung: [l],
      fehler: [bei([p], "Das ist die relative Häufigkeit in Prozent. Rechne sie auf die neue Zahl der Würfe um."), bei([m - l], "So oft landet er ungefähr nicht auf der Seite."), bei([k], "Die Zahl der Würfe hat sich geändert.")].filter(([f]) => !f([l])),
      tipps: ["Wie groß ist die relative Häufigkeit in der ersten Reihe?", "Nimm die relative Häufigkeit als Schätzwert und multipliziere sie mit der neuen Anzahl der Würfe.", "80 von 1000 sind 8 %. Bei 6000 Würfen: 0,08 · 6000 = 480"],
    };
  },
};

// ---------- Turm: zwei Würfel ----------
const PAARE = zahlen(6).flatMap((a) => zahlen(6).map((b) => [a, b]));
const WURF = [["Die Augensumme ist {k}", (a, b, k) => a + b === k, 2, 12], ["Die Augensumme ist höchstens {k}", (a, b, k) => a + b <= k, 3, 6], ["Die Augensumme ist mindestens {k}", (a, b, k) => a + b >= k, 8, 11], ["Beide Zahlen sind gleich", (a, b) => a === b, 0, 0], ["Der Unterschied der Zahlen ist {k}", (a, b, k) => Math.abs(a - b) === k, 1, 5], ["Das Produkt der Zahlen ist {k}", (a, b, k) => a * b === k, 4, 12], ["Beide Zahlen sind gerade", (a, b) => a % 2 + b % 2 === 0, 0, 0], ["Es fällt mindestens eine Sechs", (a, b) => a === 6 || b === 6, 0, 0], ["Es fällt keine Sechs", (a, b) => a < 6 && b < 6, 0, 0], ["Es fällt genau eine Eins", (a, b) => (a === 1) !== (b === 1), 0, 0], ["Beide Zahlen sind größer als {k}", (a, b, k) => a > k && b > k, 2, 4]];
const T_W = [`Schreibe die günstigen Paare geordnet auf. (2|5) und (5|2) sind verschieden.`, "Es gibt 6 · 6 = 36 gleich wahrscheinliche Paare. Zähle die günstigen."];
const wuerfel = {
  1() {
    const s = ganz(2, 12), z = PAARE.filter(([a, b]) => a + b === s).length, dop = PAARE.filter(([a, b]) => a + b === s && a <= b).length, diff = Math.random() < 0.4, d = ganz(0, 5), zd = PAARE.filter(([a, b]) => Math.abs(a - b) === d).length, l = diff ? zd : z;
    return {
      variante: diff ? "unterschied" : "summe", auftrag: "Wie viele Paare sind günstig?", frage: `Ein roter und ein blauer Würfel werden geworfen. ${diff ? `Der Unterschied der Augenzahlen ist ${d}` : `Die Augensumme ist ${s}`}.`, zeilen: ["{0} von 36 Paaren"], loesung: [l],
      fehler: [bei([diff ? zd / 2 : dop], "(1|2) und (2|1) sind verschiedene Ergebnisse. Zähle beide."), bei([diff ? d : s], "Das ist die Zahl aus der Aufgabe. Zähle die passenden Paare."), bei([l + 1], "Ein Pasch wie (3|3) zählt nur einmal.")].filter(([f]) => !f([l])),
      tipps: [...T_W, "Zwei Würfel mit je 4 Flächen, Summe 7: (3|4), (4|3), also 2 von 16 Paaren"],
    };
  },
  2() {
    const [t, f, von, bis] = aus(WURF), k = ganz(von, bis), z = PAARE.filter(([a, b]) => f(a, b, k)).length;
    if (!z) return null;
    return { auftrag: "Berechne die Wahrscheinlichkeit als Bruch.", frage: `Zwei Würfel werden geworfen. E: ${t.replace("{k}", k)}.`, ...alsBruch(z, 36, [[(v) => v[0] * 72 === v[1] * z, "(2|5) und (5|2) sind verschiedene Ergebnisse. Zähle beide."], [(v) => v[1] === 12 || v[1] === 11, "Es gibt 36 mögliche Paare."]]), tipps: [...T_W, `Zwei Würfel mit je 4 Flächen, Summe 7: P = ${bruch(2, 16)} = ${bruch(1, 8)}`] };
  },
  3() {
    const i = ganz(0, WURF.length - 1), j = ganz(0, WURF.length - 1), nimm = (x) => { const [t, f, von, bis] = WURF[x], k = ganz(von, bis); return [t.replace("{k}", k), PAARE.filter(([a, b]) => f(a, b, k)).length]; }, A = nimm(i), B = nimm(j);
    if (A[0] === B[0] || !A[1] || !B[1] || Math.abs(A[1] - B[1]) > 5) return null;
    const g = `Günstige Paare: ${A[1]} von 36 und ${B[1]} von 36.`;
    return einordnen({
      auftrag: "Welches Ereignis ist beim Wurf mit zwei Würfeln wahrscheinlicher?", antworten: [[A[0], g], [B[0], g], ["beide gleich wahrscheinlich", g]], richtig: A[1] === B[1] ? 2 : A[1] > B[1] ? 0 : 1,
      tipps: [...T_W, "Zwei Würfel mit je 4 Flächen: Summe 5 (4 Paare) ist wahrscheinlicher als Summe 7 (2 Paare)"],
    });
  },
};

// ---------- Nahkampf: Vorhersagen ----------
const vorhersage = {
  1() {
    const [t, z, n] = aus([["die Sechs", 1, 6], ["eine gerade Zahl", 1, 2], ["eine Zahl größer als 4", 1, 3], ["eine Zahl kleiner als 5", 2, 3], ["keine Sechs", 5, 6]]), m = 6 * ganz(5, 100), l = (m * z) / n;
    return {
      auftrag: "Wie oft ist das ungefähr zu erwarten?", frage: `Ein Würfel wird ${m}-mal geworfen. Gezählt wird, wie oft ${t} fällt.`, zeilen: ["ungefähr {0}-mal"], loesung: [l],
      fehler: [bei([m - l], "So oft tritt das Gegenereignis ungefähr ein."), bei([m / 6], "Mehrere Augenzahlen sind günstig. Berechne zuerst die Wahrscheinlichkeit.")].filter(([f]) => !f([l])),
      tipps: ["Wie groß ist die Wahrscheinlichkeit bei einem Wurf?", "erwartete Anzahl ≈ Wahrscheinlichkeit · Anzahl der Versuche", "Die Eins bei 6000 Würfen: 6000 : 6 = 1000"],
    };
  },
  2() {
    const c = [ganz(1, 6), ganz(1, 6), ganz(1, 6)], n = c.reduce((a, b) => a + b), i = ganz(0, 2), m = aus([50, 100, 200, 300, 500, 600, 1000]), l = (m * c[i]) / n;
    if (!Number.isInteger(l) || l === m / 3) return null;
    return {
      auftrag: `Wie oft ist eine ${FARBEN[i]}e Kugel ungefähr zu erwarten?`, frage: `In einem Beutel liegen ${c[0]} rote, ${c[1]} blaue und ${c[2]} gelbe Kugeln. Es wird ${m}-mal gezogen und die Kugel jedes Mal zurückgelegt.`, zeilen: ["ungefähr {0}-mal"], loesung: [l],
      fehler: [nahe([m / 3], "Die Farben sind nicht gleich häufig. Zähle die Kugeln."), bei([m - l], "So oft kommt ungefähr eine andere Farbe."), bei([rund((c[i] / n) * 100)], "Das ist die Wahrscheinlichkeit in Prozent.")].filter(([f]) => !f([l])),
      tipps: ["Wie groß ist die Wahrscheinlichkeit für diese Farbe?", "erwartete Anzahl ≈ Wahrscheinlichkeit · Anzahl der Versuche", "7 von 70 Kugeln, 4000 Ziehungen: 0,1 · 4000 = 400"],
    };
  },
  3() {
    const n = aus([8, 10, 12, 15, 20, 25]), z = ganz(2, n - 2), m = aus([200, 300, 400, 500, 1000]), p = z / n, h = Math.round(m * p) + ganz(-3, 3);
    if (Math.round((h / m) * n) !== z || Math.abs((h / m) * n - z) > 0.25 || h === z) return null;
    return {
      auftrag: "Wie viele rote Kugeln sind vermutlich im Beutel?", frage: `In einem Beutel sind ${n} Kugeln. ${m}-mal wurde gezogen und zurückgelegt, ${h}-mal war die Kugel rot.`, zeilen: ["vermutlich {0} rote Kugeln"], loesung: [z],
      fehler: [bei([n - z], "So viele Kugeln sind vermutlich nicht rot."), bei([rund((h / m) * n)], "Kugeln gibt es nur ganz. Runde."), bei([Math.round((h / m) * 100)], "Das ist ungefähr der Anteil in Prozent. Wie viele Kugeln sind das?")].filter(([f]) => !f([z])),
      tipps: ["Welcher Anteil der gezogenen Kugeln war rot?", "Die relative Häufigkeit ist ein Schätzwert für den Anteil der roten Kugeln. Multipliziere ihn mit der Anzahl der Kugeln.", "2000-mal gezogen, 703-mal rot, 100 Kugeln: 0,3515 · 100 ≈ 35"],
    };
  },
};

// ---------- Fernkampf: Spiele und Sachaufgaben ----------
const spiele = {
  1() {
    const n = aus([50, 100, 200, 250, 400, 500]), h = ganz(1, 10), k = ganz(2, 9) * 5, was = Math.random() < 0.5, z = was ? h : h + k, p = rund((z / n) * 100);
    if (!Number.isInteger(p * 10) || p === z) return null;
    return {
      variante: was ? "haupt" : "gewinn", auftrag: "Berechne die Wahrscheinlichkeit in Prozent.", frage: `In einer Lostrommel sind ${n} Lose, darunter ${h} ${h === 1 ? "Hauptgewinn" : "Hauptgewinne"} und ${k} Kleingewinne. Der Rest sind Nieten. Gesucht: P(${was ? "Hauptgewinn" : "irgendein Gewinn"})`, zeilen: ["P = {0} %"], loesung: [p],
      fehler: [bei([rund((k / n) * 100)], was ? "Das ist die Wahrscheinlichkeit für einen Kleingewinn." : "Auch die Hauptgewinne zählen."), bei([rund(z / n)], "Schreibe den Wert noch in Prozent."), bei([rund(100 - p)], "Das ist die Wahrscheinlichkeit des Gegenereignisses.")].filter(([f]) => !f([p])),
      tipps: ["Wie viele Lose sind günstig?", LAPLACE, "30 von 1000 Losen: 0,03 = 3 %"],
    };
  },
  2() {
    const G = [["Ein Würfel wird geworfen. Bei 1 oder 2 gewinnt Mia, sonst Paul.", 2, 4, 6], ["Eine Münze wird geworfen. Bei Wappen gewinnt Mia, bei Zahl Paul.", 1, 1, 2], ["Zwei Münzen werden geworfen. Zeigen beide dasselbe, gewinnt Mia, sonst Paul.", 2, 2, 4], ["Zwei Münzen werden geworfen. Bei zweimal Wappen gewinnt Mia, sonst Paul.", 1, 3, 4], ["Zwei Würfel werden geworfen. Ist die Summe gerade, gewinnt Mia, sonst Paul.", 18, 18, 36], ["Zwei Würfel werden geworfen. Ist das Produkt gerade, gewinnt Mia, sonst Paul.", 27, 9, 36], ["Zwei Würfel werden geworfen. Ist die Summe 7 oder größer, gewinnt Mia, sonst Paul.", 21, 15, 36], ["Ein Würfel wird geworfen. Bei einer Primzahl gewinnt Mia, sonst Paul.", 3, 3, 6], ["Aus den Zahlen 1 bis 9 wird eine gezogen. Bei einer ungeraden gewinnt Mia, sonst Paul.", 5, 4, 9], ["Aus 32 Karten wird eine gezogen. Bei einer roten Karte gewinnt Mia, sonst Paul.", 16, 16, 32], ["Zwei Würfel werden geworfen. Zeigen beide dieselbe Zahl, gewinnt Mia, sonst Paul.", 6, 30, 36], ["Aus den Zahlen 1 bis 10 wird eine gezogen. Bei einer durch 3 teilbaren gewinnt Mia, sonst Paul.", 3, 7, 10], ["Zwei Würfel werden geworfen. Ist die rechte Zahl größer als die linke, gewinnt Mia, sonst Paul.", 15, 21, 36]], [frage, a, b, n] = aus(G), g = `Mia gewinnt in ${a} von ${n} Fällen, Paul in ${b} von ${n}.`;
    return einordnen({ auftrag: "Ist das Spiel fair?", frage, antworten: [["ja, fair", g], ["nein, Mia ist im Vorteil", g], ["nein, Paul ist im Vorteil", g]], richtig: a === b ? 0 : a > b ? 1 : 2, tipps: ["Wie groß ist die Gewinnwahrscheinlichkeit für Mia, wie groß für Paul?", "Ein Spiel ist fair, wenn beide mit gleicher Wahrscheinlichkeit gewinnen.", "Zahlen 1 bis 5, ungerade gewinnt Mia: 3 zu 2, Mia ist im Vorteil"] });
  },
  3() {
    const a = ganz(3, 15), b = ganz(3, 15), r1 = ganz(1, a - 1), r2 = ganz(1, b - 1), n = a + b, z = r1 + r2, L = (z / n) * 100;
    if (r1 === r2 || a === b) return null;
    return {
      auftrag: `Berechne die Wahrscheinlichkeit in Prozent. ${RUNDE}`, frage: `Eine Klasse hat ${a} Mädchen und ${b} Jungen. ${r1} Mädchen und ${r2} ${r2 === 1 ? "Junge" : "Jungen"} kommen mit dem Rad. Ein Kind wird ausgelost. E: Es kommt mit dem Rad.`, zeilen: ["P(E) ≈ {0} %"], ...gerundet([L]),
      fehler: [nahe([100 - L], "Das ist die Wahrscheinlichkeit des Gegenereignisses."), nahe([(r1 / a) * 100], "Es werden alle Kinder ausgelost, nicht nur die Mädchen."), nahe([(r2 / b) * 100], "Es werden alle Kinder ausgelost, nicht nur die Jungen."), nahe([(r1 / n) * 100], "Zähle auch die Jungen mit Rad."), nahe([(r2 / n) * 100], "Zähle auch die Mädchen mit Rad."), nahe([L / 100], "Schreibe den Wert noch in Prozent.")].filter(([f]) => !f([L])),
      tipps: ["Wie viele Kinder sind es insgesamt, wie viele kommen mit dem Rad?", LAPLACE, "20 von 60 Kindern: 0,333… ≈ 33,3 %"],
    };
  },
};

const THEMA = themaTypen({ holzfaeller: ["Ergebnisraum und Ereignisse", ereignisse], steinbruch: ["Laplace-Experimente", laplace], feld: ["Kugeln und Glücksräder", kugeln], muehle: ["Wahrscheinlichkeit und Gewinnchance", chance], baeckerei: ["Gesetz der großen Zahlen", gesetz], turm: ["Zwei Würfel", wuerfel], wache: ["Vorhersagen", vorhersage], werfer: ["Spiele und Sachaufgaben", spiele] });
export const typenFuer = () => THEMA;
