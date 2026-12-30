// Aufgabenvorlagen zum Lernbereich „Daten und Zufall“ (Klasse 8, WPFG I und II/III, inhaltsgleich).
// Der Lehrplan verlangt relative Häufigkeiten, Baumdiagramme und Vierfeldertafeln, aber noch keine Laplace-Wahrscheinlichkeit.
import { ganz, aus, mischen, zahl, bruch } from "./satz.js";
import { auswahl, bei, einordnen, glatt, rund, themaTypen } from "./vorlagen.js";
import { mengeAus } from "./terme.js";
import { saeulen } from "./skizze.js";
import { grad, r1, schrift, svg } from "./zeichnung.js";

export const menge = (l) => (l.length ? mengeAus(l.join("; ")) : "∅");
const REGEL_REL = `relative Häufigkeit = ${bruch("absolute Häufigkeit", "Anzahl der Versuche")}. In Prozent: mal 100.`;

// ---------- Zeichnungen ----------
// Glücksrad: felder sind Beschriftungen gleich großer Felder, betont färbt eine Beschriftung ein
export function rad(felder, titel = "Glücksrad") {
  const m = [100, 104], r = 84, n = felder.length, p = (w, l = r) => [m[0] + Math.cos(grad(w)) * l, m[1] - Math.sin(grad(w)) * l].map(r1).join(" "), farben = [...new Set(felder)].sort();
  return svg(200, 200, "winkelbild rad", `${titel} mit den Feldern ${felder.join(", ")}`, felder.map((f, i) => {
    const a = 90 - (i * 360) / n, b = a - 360 / n, [x, y] = p((a + b) / 2, r * 0.66).split(" ").map(Number);
    return `<path class="radfeld f${farben.indexOf(f) % 4}" d="M${m.join(" ")}L${p(a)}A${r} ${r} 0 ${n === 1 ? 1 : 0} 1 ${p(b)}Z"/>${schrift(x, y + 5, f, "name")}`;
  }).join("") + `<path class="radzeiger" d="M100 28l-9 -22h18Z"/>`);
}
// Baumdiagramm mit zwei Stufen: aeste [[Name, [Namen der zweiten Stufe]]], zahlen: Beschriftung der Enden
function baum(start, aeste, enden = null, mitten = null) {
  const alle = aeste.flatMap(([, z]) => z), h = Math.max(150, alle.length * 34 + 24), Y = (i) => 20 + ((h - 40) * (i + 0.5)) / alle.length, teile = [];
  let k = 0;
  const kasten = (x, y, t, b) => `<rect class="baumfeld" x="${r1(x - b / 2)}" y="${r1(y - 12)}" width="${b}" height="24" rx="5"/>${schrift(x, y + 5, t, "skala gross")}`;
  aeste.forEach(([name, zweige], i) => {
    const y = (Y(k) + Y(k + zweige.length - 1)) / 2;
    teile.push(`<path class="gerade" d="M44 ${h / 2}L140 ${r1(y)}"/>`);
    zweige.forEach((z, j) => teile.push(`<path class="gerade" d="M140 ${r1(y)}L238 ${r1(Y(k + j))}"/>`, kasten(238, Y(k + j), z, 58), enden ? schrift(296, Y(k + j) + 5, enden[k + j], "mass") : ""));
    teile.push(kasten(140, y, mitten ? `${name}: ${mitten[i]}` : name, mitten ? 84 : 58));
    k += zweige.length;
  });
  return svg(330, h, "winkelbild", `Baumdiagramm ${aeste.map(([n, z]) => `${n}: ${z.join(", ")}`).join("; ")}`, `${teile.join("")}${kasten(40, h / 2, start, 62)}`);
}
// Vierfeldertafel: spalten und zeilen je zwei Namen, w sind neun Werte zeilenweise mit Summen
const tafel = ([a, b], [c, d], w) => `<span class="wertetabelle vierfelder" style="grid-template-columns:repeat(4,auto)">${["", a, b, "gesamt", c, ...w.slice(0, 3), d, ...w.slice(3, 6), "gesamt", ...w.slice(6)].map((t, i) => `<span class="${i < 4 || i % 4 === 0 ? "zeilenkopf" : ""}">${typeof t === "number" ? zahl(t) : t}</span>`).join("")}</span>`;
const ausfuellen = (a, b, c, d) => [a, b, a + b, c, d, c + d, a + c, b + d, a + b + c + d];

// ---------- Holzfäller: Ergebnis und Ereignis ----------
const ZUFALL = [[1, "Ein Würfel wird geworfen, die Augenzahl wird notiert."], [1, "Aus einem Beutel mit gleichen Kugeln in drei Farben wird blind gezogen."], [1, "Ein Glücksrad mit fünf Feldern wird gedreht."], [1, "Eine Münze wird geworfen."], [1, "Ein Reißnagel wird geworfen. Er landet auf dem Kopf oder auf der Seite."], [1, "Die Lose einer Tombola werden gemischt, dann zieht Klara eines."],
  [0, "Ein Stein wird in 1 m Höhe losgelassen."], [0, "Eis wird auf 20 °C erwärmt."], [0, "Paul berechnet den Umfang eines Quadrats mit 5 cm Seitenlänge."], [0, "Aus einem Beutel mit nur roten Kugeln wird eine Kugel gezogen."], [0, "Der Kalender wird am 31. Dezember um einen Tag weitergeblättert."]];
export const EREIGNIS = [["Die Zahl ist gerade", (n) => n % 2 === 0], ["Die Zahl ist ungerade", (n) => n % 2 === 1], ["Die Zahl ist durch 3 teilbar", (n) => n % 3 === 0], ["Die Zahl ist durch 4 teilbar", (n) => n % 4 === 0], ["Die Zahl ist eine Primzahl", (n) => [2, 3, 5, 7, 11, 13, 17, 19].includes(n)], ["Die Zahl ist größer als {k}", (n, k) => n > k], ["Die Zahl ist kleiner als {k}", (n, k) => n < k], ["Die Zahl ist mindestens {k}", (n, k) => n >= k], ["Die Zahl ist höchstens {k}", (n, k) => n <= k], ["Die Zahl ist eine Quadratzahl", (n) => [1, 4, 9, 16].includes(n)]];
export const GERAET = [[6, "Ein Würfel mit den Zahlen 1 bis 6 wird geworfen."], [8, "Ein Würfel mit acht Flächen und den Zahlen 1 bis 8 wird geworfen."], [10, "Ein Glücksrad hat Felder mit den Zahlen 1 bis 10."], [12, "Aus zwölf Karten mit den Zahlen 1 bis 12 wird eine gezogen."]];
export const zahlen = (n) => Array.from({ length: n }, (_, i) => i + 1);
const ereignis = {
  1() {
    const [art, frage] = aus(ZUFALL), grund = art ? "Was herauskommt, lässt sich nicht vorhersagen. Das ist ein Zufallsexperiment." : "Hier steht das Ergebnis schon vorher fest. Das ist kein Zufallsexperiment.";
    return einordnen({
      variante: art ? "ja" : "nein", auftrag: "Ist das ein Zufallsexperiment?", frage, antworten: [["Zufallsexperiment", grund], ["kein Zufallsexperiment", grund]], richtig: art ? 0 : 1,
      tipps: ["Weißt du vorher sicher, was herauskommt?", "Bei einem Zufallsexperiment gibt es mehrere mögliche Ergebnisse. Welches eintritt, kann man nicht vorhersagen.", "Karte aus einem gemischten Stapel ziehen: Zufallsexperiment. Wasser zum Kochen bringen: keines"],
    });
  },
  2() {
    const [n, frage] = aus(GERAET), [text, f] = aus(EREIGNIS), k = ganz(2, n - 2), m = zahlen(n).filter((x) => f(x, k)), gegen = zahlen(n).filter((x) => !f(x, k));
    if (m.length < 2 || m.length > 7 || gegen.length < 1) return null;
    const rand = /größer|kleiner|mindestens|höchstens/.test(text);
    return auswahl({
      auftrag: "Welche Menge gehört zum Ereignis E?", frage: `${frage} E: ${text.replace("{k}", k)}.`, richtig: menge(m),
      falsch: [[menge(gegen), "Das ist das Gegenereignis: genau die Ergebnisse, die nicht zu E gehören."], [menge(m.slice(1)), `Ein Ergebnis fehlt. Prüfe die ${m[0]}.`], [menge([...m, aus(gegen)].sort((a, b) => a - b)), "Ein Ergebnis gehört nicht dazu. Prüfe jede Zahl einzeln."], ...(rand ? [] : [[menge(m.slice(0, -1)), `Ein Ergebnis fehlt. Prüfe die ${m.at(-1)}.`]])],
      tipps: ["Prüfe jede mögliche Zahl einzeln: Passt sie zur Beschreibung?", "Ein Ereignis fasst alle Ergebnisse zusammen, auf die die Beschreibung zutrifft.", `Zahlen 1 bis 20, E: durch 7 teilbar: E = ${menge([7, 14])}`],
    });
  },
  3() {
    const [n, frage] = aus(GERAET), k = ganz(2, n - 2), [text, f] = aus(EREIGNIS), anz = zahlen(n).filter((x) => f(x, k)).length, art = ganz(0, 2), ziel = n - anz;
    if (art === 0) {
      if (anz < 1 || ziel < 1 || anz === ziel) return null;
      return {
        variante: "gegen", auftrag: "Wie viele Ergebnisse gehören zum Gegenereignis von E?", frage: `${frage} E: ${text.replace("{k}", k)}.`, zeilen: ["{0}"], loesung: [ziel],
        fehler: [bei([anz], "So viele Ergebnisse gehören zu E selbst."), bei([n], "Das sind alle möglichen Ergebnisse."), bei([ziel - 1], "Es fehlt ein Ergebnis. Zähle noch einmal."), bei([ziel + 1], "Ein Ergebnis ist zu viel. Zähle noch einmal.")],
        tipps: ["Welche Ergebnisse gehören zu E, welche nicht?", "Das Gegenereignis besteht aus allen Ergebnissen, die nicht zu E gehören.", "Zahlen 1 bis 20, E: durch 7 teilbar (7; 14). Gegenereignis: 20 − 2 = 18 Ergebnisse"],
      };
    }
    const sicher = art === 1, S = [`Die Zahl ist kleiner als ${n + 1}`, "Die Zahl ist positiv", `Die Zahl ist höchstens ${n}`], U = [`Die Zahl ist größer als ${n}`, "Die Zahl ist negativ", `Die Zahl ist mindestens ${n + 1}`], M = [`Die Zahl ist ${ganz(1, n)}`, "Die Zahl ist gerade", `Die Zahl ist größer als ${k}`, `Die Zahl ist nicht ${ganz(1, n)}`];
    return auswahl({
      variante: sicher ? "sicher" : "unmoeglich", auftrag: sicher ? "Welches Ereignis ist sicher?" : "Welches Ereignis ist unmöglich?", frage, richtig: aus(sicher ? S : U),
      falsch: [[aus(sicher ? U : S), sicher ? "Kein Ergebnis passt dazu. Dieses Ereignis ist unmöglich." : "Jedes Ergebnis passt dazu. Dieses Ereignis ist sicher."], ...mischen(M).slice(0, 2).map((t) => [t, "Manche Ergebnisse passen dazu, andere nicht. Es ist weder sicher noch unmöglich."])],
      tipps: ["Prüfe für jede Antwort: Wie viele Ergebnisse passen dazu?", "Ein sicheres Ereignis tritt immer ein, ein unmögliches nie.", "Zahlen 1 bis 20: „kleiner als 30“ ist sicher, „gleich 25“ ist unmöglich"],
    });
  },
};

// ---------- Steinbruch: absolute und relative Häufigkeit ----------
const VERSUCH = [["Eine Münze wurde {n}-mal geworfen. {k}-mal lag Zahl oben.", "Zahl"], ["Ein Reißnagel wurde {n}-mal geworfen. {k}-mal landete er auf dem Kopf.", "Kopf"], ["Ein Würfel wurde {n}-mal geworfen. {k}-mal fiel die Sechs.", "Sechs"], ["Ein Glücksrad wurde {n}-mal gedreht. {k}-mal blieb es auf Rot stehen.", "Rot"], ["Bei {n} Freiwürfen traf Lena {k}-mal.", "Treffer"]];
const versuch = (n, k) => { const v = aus(VERSUCH); return [v[0].replace("{n}", n).replace("{k}", k), v[1]]; };
const haeufigkeit = {
  1() {
    const n = aus([10, 20, 25, 40, 50, 80, 100, 200]), k = ganz(1, n - 1), p = rund((k / n) * 100), [frage, was] = versuch(n, k);
    // Bei Münze und Würfel nur Werte, die ein echter Versuch ungefähr liefert.
    if (was === "Zahl" && Math.abs(p - 50) > 12 || was === "Sechs" && Math.abs(p - 17) > 9) return null;
    if (!Number.isInteger(p) || n === 100 && Math.random() < 0.7 || p === k && n !== 100) return null;
    return {
      auftrag: "Berechne die relative Häufigkeit in Prozent.", frage, zeilen: ["{0} %"], loesung: [p],
      fehler: [n !== 100 && bei([k], "Das ist die absolute Häufigkeit. Teile sie durch die Anzahl der Versuche."), bei([rund(k / n)], "Dein Wert stimmt als Dezimalzahl. Schreibe ihn noch in Prozent."), bei([100 - p], "Das ist der Anteil der übrigen Versuche."), glatt(n / k) && bei([rund(n / k)], "Du hast vertauscht: Die Anzahl der Versuche steht im Nenner.")].filter(Boolean),
      tipps: ["Welcher Anteil aller Versuche ist das?", REGEL_REL, "21-mal bei 300 Versuchen: 21 : 300 = 0,07 = 7 %"],
    };
  },
  2() {
    const n = aus([40, 50, 60, 80, 120, 150, 200, 250, 400, 500]), p = ganz(3, 95), k = rund((n * p) / 100), hin = Math.random() < 0.55;
    if (!Number.isInteger(k) || k === p || k * 2 === n || p === n) return null;
    return hin ? {
      variante: "absolut", auftrag: "Berechne die absolute Häufigkeit.", frage: `Ein Versuch wird ${n}-mal durchgeführt. Ein Ereignis hat die relative Häufigkeit ${zahl(rund(p / 100))}.`, zeilen: ["{0}-mal"], loesung: [k],
      fehler: [bei([p], "Das ist der Prozentsatz. Berechne den Anteil von allen Versuchen."), bei([n - k], "So oft ist das Ereignis nicht eingetreten."), bei([rund(n * p)], "Prüfe das Komma."), bei([rund(k * 10)], "Prüfe das Komma."), bei([rund(k / 10)], "Prüfe das Komma.")],
      tipps: ["Wie groß ist dieser Anteil von allen Versuchen?", "absolute Häufigkeit = relative Häufigkeit · Anzahl der Versuche", "relative Häufigkeit 0,07 bei 300 Versuchen: 0,07 · 300 = 21"],
    } : {
      variante: "anzahl", auftrag: "Wie viele Versuche waren es insgesamt?", frage: `Ein Ereignis ist ${k}-mal eingetreten. Das sind ${p} % aller Versuche.`, zeilen: ["{0} Versuche"], loesung: [n],
      fehler: [bei([rund((k * p) / 100)], "Du hast den Prozentwert berechnet. Gesucht ist hier das Ganze."), bei([rund(k / p)], "Das entspricht 1 %. Rechne auf 100 % hoch."), bei([k * p], "Teile durch die relative Häufigkeit, statt zu multiplizieren.")],
      tipps: ["Wie viele Versuche entsprechen 1 %?", "Anzahl der Versuche = absolute Häufigkeit : relative Häufigkeit", "21-mal sind 7 %: 21 : 0,07 = 300 Versuche"],
    };
  },
  3() {
    const [wer, wen] = mischen(["Mia", "Paul", "Klara", "Tim"]), n1 = aus([20, 25, 40, 50, 80]), n2 = aus([20, 25, 40, 50, 80]), k1 = ganz(4, n1 - 4), k2 = ganz(4, n2 - 4), p = [rund((k1 / n1) * 100), rund((k2 / n2) * 100)];
    if (n1 === n2 || p.some((x) => !Number.isInteger(x)) || Math.abs(p[0] - p[1]) > 12 || (p[0] > p[1]) === (k1 > k2) && Math.random() < 0.7) return null;
    const grund = `Vergleiche die relativen Häufigkeiten: ${p[0]} % und ${p[1]} %.`;
    return einordnen({
      auftrag: "Wer hat häufiger getroffen, bezogen auf die Zahl der Würfe?", frage: `${wer} trifft bei ${n1} Würfen ${k1}-mal, ${wen} bei ${n2} Würfen ${k2}-mal.`,
      antworten: [[wer, grund], [wen, grund], ["beide gleich", grund]], richtig: p[0] === p[1] ? 2 : p[0] > p[1] ? 0 : 1,
      tipps: ["Die Zahl der Würfe ist verschieden. Was musst du deshalb vergleichen?", REGEL_REL, "9 von 30 sind 30 %, 12 von 60 sind nur 20 %"],
    });
  },
};

// ---------- Feld: Baumdiagramme ----------
const FARBE = { r: "rot", b: "blau", g: "gelb", w: "weiß" };
const baumdiagramm = {
  1() {
    const [frage, a, b, x, y] = aus([["Lena hat {a} Hosen und {b} T-Shirts.", 2, 5, "Hose", "T-Shirt"], ["Am Buffet gibt es {a} Suppen und {b} Hauptgerichte.", 2, 5, "Suppe", "Hauptgericht"], ["In der Eisdiele gibt es {a} Sorten Waffeln und {b} Sorten Eis.", 2, 6, "Waffel", "Eissorte"], ["Ein Fahrrad gibt es in {a} Größen und {b} Farben.", 2, 6, "Größe", "Farbe"]]), m = ganz(a, b), n = ganz(a, b), drei = Math.random() < 0.35 ? ganz(2, 3) : 1;
    if (m === n && m === 2) return null;
    return {
      auftrag: "Wie viele Möglichkeiten gibt es?", frage: `${frage.replace("{a}", m).replace("{b}", n)} ${drei > 1 ? `Dazu kommen noch ${drei} Arten der Verpackung. ` : ""}Es wird je eine Möglichkeit ausgewählt.`.replace("Arten der Verpackung", { Hose: "Jacken", Suppe: "Nachspeisen", Waffel: "Soßen", Größe: "Sattelformen" }[x]), zeilen: ["{0} Möglichkeiten"], loesung: [m * n * drei],
      fehler: [bei([m + n + (drei > 1 ? drei : 0)], "Zu jeder ersten Wahl gibt es alle weiteren Möglichkeiten. Multipliziere."), drei > 1 && bei([m * n], "Es gibt noch eine dritte Auswahl."), bei([(m + n) * drei], "Multipliziere auch die ersten beiden Anzahlen.")].filter(Boolean),
      tipps: ["Zeichne in Gedanken ein Baumdiagramm: Wie viele Äste gibt es auf jeder Stufe?", `Die Anzahl der Pfade ist das Produkt der Äste auf jeder Stufe. Erste Stufe: ${x}, zweite Stufe: ${y}.`, "7 Hüte, 9 Schals: 7 · 9 = 63 Möglichkeiten"],
    };
  },
  2() {
    const n = ganz(2, 4), f = Object.keys(FARBE).slice(0, n), ohne = Math.random() < 0.5 && n > 2, frageArt = ganz(0, 2), aeste = f.map((x) => [FARBE[x], f.filter((y) => !ohne || y !== x).map((y) => FARBE[y])]);
    const paare = f.flatMap((x) => f.filter((y) => !ohne || y !== x).map((y) => x + y)), ereig = [["zwei verschiedene Farben", (p) => p[0] !== p[1]], ["mindestens eine rote Kugel", (p) => p.includes("r")], ["keine rote Kugel", (p) => !p.includes("r")]][frageArt], k = paare.filter(ereig[1]).length;
    if (!k || k === paare.length || n === 4 && !ohne) return null;
    return {
      variante: ohne ? "ohne" : "mit", auftrag: "Zähle am Baumdiagramm: Wie viele Pfade gehören zum Ereignis?", frage: `Aus einem Beutel mit ${n} Kugeln (${f.map((x) => FARBE[x]).join(", ")}) werden nacheinander zwei gezogen. ${ohne ? "Die erste Kugel bleibt draußen." : "Die erste Kugel wird zurückgelegt."} E: ${ereig[0]}`, bild: baum("Start", aeste), daten: `${n}${ohne}${frageArt}`, zeilen: ["{0} Pfade"], loesung: [k],
      fehler: [bei([paare.length], "Das sind alle Pfade. Zähle nur die, die zu E passen."), bei([paare.length - k], "Das sind die Pfade des Gegenereignisses."), frageArt === 1 && bei([n], "Rot kann auch erst beim zweiten Zug kommen."), frageArt === 0 && bei([k / 2], "Die Reihenfolge zählt: rot–blau und blau–rot sind zwei Pfade.")].filter(Boolean),
      tipps: ["Gehe jeden Pfad von links nach rechts durch.", "Jeder Pfad vom Start bis zum Ende ist ein Ergebnis. Zähle die Pfade, auf die die Beschreibung zutrifft.", "Zweimal Münze: ZZ, ZW, WZ, WW. „Genau einmal Zahl“: 2 Pfade"],
    };
  },
  3() {
    const n = aus([200, 300, 400, 500, 600, 800, 1000]), p = aus([20, 25, 30, 40, 60, 70, 75, 80]), q1 = aus([10, 20, 25, 30, 40, 60, 75, 80]), q2 = aus([5, 10, 20, 25, 30, 50, 60]), a = rund((n * p) / 100), b = n - a, a1 = rund((a * q1) / 100), b1 = rund((b * q2) / 100);
    if (!Number.isInteger(a1) || !Number.isInteger(b1) || q1 === q2) return null;
    const [t, A, B, ja, nein] = aus([["Von {n} Kindern einer Schule kommen {p} % mit dem Bus. {q1} % der Buskinder und {q2} % der übrigen essen in der Mensa.", "Bus", "übrige", "Mensa", "daheim"], ["Von {n} Gästen sind {p} % Jugendliche. {q1} % der Jugendlichen und {q2} % der übrigen kaufen Popcorn.", "Jugend", "übrige", "mit", "ohne"], ["Von {n} Bäumen sind {p} % Fichten. {q1} % der Fichten und {q2} % der übrigen sind krank.", "Fichte", "übrige", "krank", "gesund"]]);
    return {
      auftrag: "Berechne die Anzahl. Nutze das Baumdiagramm.", frage: `${t.replace("{n}", n).replace("{p}", p).replace("{q1}", q1).replace("{q2}", q2)}`, bild: baum(String(n), [[A, [ja, nein]], [B, [ja, nein]]]), daten: [n, p, q1, q2].join(), zeilen: [`„${ja}“ insgesamt: {0}`], loesung: [a1 + b1],
      fehler: [bei([a1], `Es fehlt noch der zweite Pfad mit „${ja}“.`), bei([b1], `Es fehlt noch der erste Pfad mit „${ja}“.`), bei([rund((n * (q1 + q2)) / 100)], "Die Prozentsätze beziehen sich auf die Teilgruppen, nicht auf alle."), bei([n - a1 - b1], `Das ist die Anzahl für „${nein}“.`)],
      tipps: ["Berechne zuerst, wie viele es auf der ersten Stufe sind.", `Rechne jeden Pfad einzeln aus. Addiere dann die Pfade, die auf „${ja}“ enden.`, "2000, davon 10 % A. 35 % von A und 15 % der übrigen: 0,35 · 200 + 0,15 · 1800 = 70 + 270 = 340"],
    };
  },
};

// ---------- Mühle und Fernkampf: Vierfeldertafel ----------
const THEMEN = [["Jungen", "Mädchen", "Sportverein", "kein Verein", "Kinder"], ["Klasse 7", "Klasse 8", "Instrument", "keines", "Kinder"], ["Radweg", "Straße", "Helm", "kein Helm", "Personen"], ["Stadt", "Land", "Haustier", "keines", "Familien"], ["Äpfel", "Birnen", "reif", "unreif", "Früchte"]];
const REGEL_VIER = "In jeder Zeile und in jeder Spalte ergeben die beiden Felder zusammen die Zahl unter „gesamt“.";
const TIPP_VIER = "Zeile 21 und 34, gesamt 55. Ist die 34 gesucht: 55 − 21 = 34";
function luecken(w, da) {
  const l = [], bild = w.map((n, i) => (da.includes(i) ? n : (l.push(n), `{${l.length - 1}}`)));
  return [bild, l];
}
const vierfelder = {
  1() {
    const t = aus(THEMEN), w = ausfuellen(...[0, 0, 0, 0].map(() => ganz(3, 30))), [bild, l] = luecken(w, aus([[0, 1, 3, 4, 8], [0, 2, 4, 5, 6], [1, 2, 3, 5, 7], [0, 1, 5, 6, 8]]).concat(aus([0, 1, 2, 3, 4, 5, 6, 7, 8])));
    if (l.length < 3 || l.length > 4) return null;
    return {
      auftrag: "Ergänze die Vierfeldertafel.", zeilen: [tafel(t, t.slice(2), bild)], loesung: l,
      fehler: [[(v) => v.some((n) => n < 0), "Anzahlen sind nie negativ."], [(v) => v.some((n) => n > w[8]), `Kein Feld kann größer sein als die Gesamtzahl ${w[8]}.`]],
      tipps: ["In welcher Zeile oder Spalte fehlt nur eine Zahl?", REGEL_VIER, TIPP_VIER],
    };
  },
  2() {
    const t = aus(THEMEN), w = ausfuellen(...[0, 0, 0, 0].map(() => ganz(4, 60))), [bild, l] = luecken(w, aus([[0, 2, 6, 8], [1, 2, 7, 8], [3, 5, 6, 8], [4, 5, 7, 8], [0, 5, 7, 8], [1, 5, 6, 8]]));
    return {
      auftrag: "Ergänze die Vierfeldertafel.", zeilen: [tafel(t, t.slice(2), bild)], loesung: l,
      fehler: [[(v) => v.some((n) => n < 0), "Anzahlen sind nie negativ."], [(v) => v.some((n) => n > w[8]), `Kein Feld kann größer sein als die Gesamtzahl ${w[8]}.`]],
      tipps: ["In welcher Zeile oder Spalte fehlt nur eine Zahl?", REGEL_VIER, TIPP_VIER],
    };
  },
  3() {
    const [A, B, C, D, wer] = aus(THEMEN), n = aus([80, 100, 120, 200, 250, 400]), p = aus([20, 25, 30, 40, 60, 70, 75]), a = rund((n * p) / 100), q = aus([10, 20, 25, 30, 40, 50, 60, 75, 80]), x = rund((a * q) / 100), zeile = ganz(x + 4, n - 4), w = ausfuellen(x, zeile - x, a - x, n - a - zeile + x);
    if (!Number.isInteger(x) || !Number.isInteger(a) || w.some((k) => k < 2)) return null;
    const [bild, l] = luecken(w, [8]), stelle = w.indexOf(x);
    if (stelle !== 0) return null;
    return {
      auftrag: "Ergänze die Vierfeldertafel.", frage: `${n} ${wer} wurden erfasst. ${p} % gehören zu „${A}“, davon ${q} % zu „${C}“. Insgesamt gehören ${zeile} ${wer} zu „${C}“.`, zeilen: [tafel([A, B], [C, D], bild)], loesung: l,
      fehler: [[(v) => v[0] === rund((n * q) / 100) && v[0] !== x, `Die ${q} % beziehen sich nur auf „${A}“, nicht auf alle.`], [(v) => v[0] + v[1] !== v[2] || v[3] + v[4] !== v[5], "Prüfe die Summen in den Zeilen."], [(v) => v[0] + v[3] !== v[6] || v[1] + v[4] !== v[7], "Prüfe die Summen in den Spalten."]],
      tipps: [`Beginne mit der Spalte „${A}“: Wie viele sind es insgesamt?`, `Berechne die Prozentwerte, trage sie ein und ergänze dann die Summen. ${REGEL_VIER}`, "1000 erfasst, 45 % sind A, davon 90 % C: Spalte A gesamt 450, Feld A und C 405"],
    };
  },
};
const relativ = {
  1() {
    const [A, B, C, D, wer] = aus(THEMEN), n = aus([20, 25, 40, 50, 80, 100, 200]), a = ganz(2, n / 2), b = ganz(2, n / 3), c = ganz(2, n / 3), d = n - a - b - c, w = ausfuellen(a, b, c, d), art = ganz(0, 3), i = [0, 4, 2, 6][art], p = rund((w[i] / n) * 100), name = [`„${A}“ und „${C}“`, `„${B}“ und „${D}“`, `„${C}“`, `„${A}“`][art];
    if (d < 2 || !Number.isInteger(p) || p === w[i]) return null;
    return {
      auftrag: `Welcher Anteil aller ${wer} gehört zu ${name}?`, zeilen: [tafel([A, B], [C, D], w), "{0} %"], loesung: [p],
      fehler: [bei([w[i]], "Das ist die absolute Häufigkeit. Teile durch die Gesamtzahl."), bei([rund(p / 100)], "Schreibe die Dezimalzahl noch in Prozent."), art === 0 && bei([rund((a / w[2]) * 100)], "Gefragt ist der Anteil an allen, nicht an der Zeile."), art === 0 && bei([rund((a / w[6]) * 100)], "Gefragt ist der Anteil an allen, nicht an der Spalte.")].filter(Boolean),
      tipps: ["In welchem Feld steht die Anzahl? Welche Zahl ist die Gesamtzahl?", REGEL_REL, "21 von insgesamt 300: 21 : 300 = 0,07 = 7 %"],
    };
  },
  2() {
    const [A, B, C, D] = aus(THEMEN), w = ausfuellen(...[0, 0, 0, 0].map(() => ganz(3, 45))), art = ganz(0, 3), [i, g] = [[0, 6], [4, 7], [0, 2], [4, 5]][art], p = rund((w[i] / w[g]) * 100), [von, was] = [[A, C], [B, D], [C, A], [D, B]][art];
    if (!Number.isInteger(p) || p === w[i] || p === 50) return null;
    return {
      auftrag: `Wie viel Prozent aus der Gruppe „${von}“ gehören auch zu „${was}“?`, zeilen: [tafel([A, B], [C, D], w), "{0} %"], loesung: [p],
      fehler: [bei([w[i]], `Das ist die Anzahl. Teile durch die Summe der Gruppe „${von}“.`), [(v) => Math.abs(v[0] - (w[i] / w[8]) * 100) < 0.6, `Gefragt ist der Anteil innerhalb der Gruppe „${von}“, nicht an allen.`], bei([100 - p], `Das ist der Anteil, der nicht zu „${was}“ gehört.`), bei([rund(p / 100)], "Schreibe die Dezimalzahl noch in Prozent.")],
      tipps: [`Wie viele gehören insgesamt zu „${von}“? Das ist hier das Ganze.`, "Teile das Feld durch die Summe der Gruppe, nach der gefragt ist.", "Gruppe mit 300, davon 21: 21 : 300 = 7 %"],
    };
  },
  3() {
    const [A, B, C, D] = aus(THEMEN), n1 = aus([20, 25, 40, 50, 80]), n2 = aus([20, 25, 40, 50, 80]), a = ganz(4, n1 - 4), b = ganz(4, n2 - 4), w = ausfuellen(a, b, n1 - a, n2 - b), p = [rund((a / n1) * 100), rund((b / n2) * 100)];
    if (n1 === n2 || p.some((x) => !Number.isInteger(x)) || Math.abs(p[0] - p[1]) > 15 || (p[0] > p[1]) === (a > b) && Math.random() < 0.7) return null;
    const grund = `Vergleiche die Anteile innerhalb der Spalten: ${p[0]} % und ${p[1]} %.`;
    return einordnen({
      auftrag: `In welcher Gruppe ist der Anteil von „${C}“ größer?`, zeilen: [tafel([A, B], [C, D], w)], antworten: [[A, grund], [B, grund], ["gleich groß", grund]], richtig: p[0] === p[1] ? 2 : p[0] > p[1] ? 0 : 1,
      tipps: ["Die Gruppen sind verschieden groß. Was musst du vergleichen?", "Berechne für jede Spalte: Feld geteilt durch Spaltensumme.", "9 von 30 sind 30 %, 12 von 60 sind nur 20 %"],
    });
  },
};

// ---------- Bäckerei: Diagramme auswerten ----------
const namen = (n) => ["A", "B", "C", "D", "E", "F"].slice(0, n);
const diagramme = {
  1() {
    const h = Array.from({ length: 4 }, () => ganz(2, 16)), n = h.reduce((a, b) => a + b), i = ganz(0, 3), p = rund((h[i] / n) * 100);
    if (!Number.isInteger(p) || p === h[i]) return null;
    return {
      auftrag: `Wie groß ist die relative Häufigkeit von ${namen(4)[i]} in Prozent?`, frage: "Ein Glücksrad mit den Feldern A, B, C und D wurde mehrmals gedreht.", daten: [...h, i].join(), bild: saeulen({ werte: h, namen: namen(4), titel: "Absolute Häufigkeit", bis: 16, schritt: 2, zeigen: true }), zeilen: ["{0} %"], loesung: [p],
      fehler: [bei([h[i]], "Das ist die absolute Häufigkeit. Teile durch die Anzahl aller Drehungen."), bei([n], "So oft wurde gedreht. Teile die Höhe der Säule durch diese Zahl."), bei([rund(p / 100)], "Schreibe die Dezimalzahl noch in Prozent.")],
      tipps: ["Wie oft wurde insgesamt gedreht?", `${REGEL_REL} Die Anzahl der Versuche ist die Summe aller Säulen.`, "Säulen 21, 80, 99, 100: Summe 300; 21 : 300 = 7 %"],
    };
  },
  2() {
    const p = Array.from({ length: 3 }, () => ganz(2, 9) * 5), rest = 100 - p.reduce((a, b) => a + b), n = aus([20, 40, 60, 80, 120, 200, 300, 400]), i = ganz(0, 3), alle = [...p, rest], k = rund((n * alle[i]) / 100);
    if (rest < 5 || rest > 45 || !Number.isInteger(k) || k === alle[i] || k === n - k) return null;
    return {
      auftrag: `Wie oft kam ${namen(4)[i]} vor?`, frage: `Ein Zufallsexperiment wurde ${n}-mal durchgeführt.`, daten: [...alle, n, i].join(), bild: saeulen({ werte: alle, namen: namen(4), titel: "Relative Häufigkeit in %", bis: 50, schritt: 10, zeigen: true }), zeilen: ["{0}-mal"], loesung: [k],
      fehler: [bei([alle[i]], "Das ist der Anteil in Prozent. Berechne die absolute Häufigkeit."), bei([n - k], "So oft kam ein anderes Ergebnis."), bei([rund(n * alle[i])], "Prozent heißt Hundertstel. Teile noch durch 100."), bei([rund(n / alle[i])], "Multipliziere die Anzahl mit dem Anteil.")],
      tipps: ["Was zeigt das Diagramm: Anzahlen oder Anteile?", "absolute Häufigkeit = relative Häufigkeit · Anzahl der Versuche", "7 % von 300 Versuchen: 0,07 · 300 = 21"],
    };
  },
  3() {
    const N = aus([600, 900, 1200]), s = ganz(0, 5), gleichm = Math.random() < 0.4, teil = gleichm ? 1 / 6 : aus([0.28, 0.3, 0.33]), h = Array.from({ length: 6 }, (_, i) => Math.round((N * (gleichm || i === s ? teil : (1 - teil) / 5) * (97 + ganz(0, 6))) / 100)), bis = Math.ceil(Math.max(...h) / 50) * 50 + (gleichm ? 100 : 0), grund = gleichm ? "Alle Säulen sind fast gleich hoch. Kleine Unterschiede sind bei Zufallsversuchen normal." : `Bei so vielen Würfen müssten alle Säulen fast gleich hoch sein. Die ${s + 1} fällt viel zu oft.`;
    return einordnen({
      variante: gleichm ? "normal" : "gezinkt", auftrag: "Was lässt sich über den Würfel vermuten?", frage: `Ein Würfel wurde ungefähr ${N}-mal geworfen.`, daten: h.join(), bild: saeulen({ werte: h, namen: ["1", "2", "3", "4", "5", "6"], titel: "Absolute Häufigkeit", bis, schritt: bis > 300 ? 100 : 50 }),
      antworten: [["Er ist vermutlich in Ordnung", grund], ["Er ist vermutlich gezinkt", grund]], richtig: gleichm ? 0 : 1,
      tipps: ["Wie hoch müssten die Säulen bei einem fairen Würfel ungefähr sein?", "Bei sehr vielen Versuchen kommen gleich wahrscheinliche Ergebnisse fast gleich oft vor. Eine große Abweichung ist verdächtig.", "3000 Würfe: Jede Zahl sollte ungefähr 500-mal fallen. 1100 Sechsen sind verdächtig"],
    });
  },
};

// ---------- Turm: Augensummen und zwei Würfel ----------
const PAARE = zahlen(6).flatMap((a) => zahlen(6).map((b) => [a, b]));
const REGEL_36 = "Bei zwei Würfeln gibt es 6 · 6 = 36 gleich wahrscheinliche Ergebnisse. (2|5) und (5|2) sind verschieden.";
const summen = {
  1() {
    const s = ganz(3, 11), k = PAARE.filter(([a, b]) => a + b === s).length;
    return {
      auftrag: "Wie viele Ergebnisse haben diese Augensumme?", frage: `Ein roter und ein blauer Würfel werden geworfen. Gesucht ist die Augensumme ${s}.`, zeilen: ["{0} Ergebnisse"], loesung: [k],
      fehler: [[(v) => v[0] === Math.ceil(k / 2) && k > 1, "Achte auf die Farben: Rot 2 und Blau 5 ist ein anderes Ergebnis als Rot 5 und Blau 2."], bei([s - 1], "Jeder Würfel zeigt höchstens 6."), bei([k + 1], "Prüfe, ob du einen Pasch doppelt gezählt hast.")].map(([f, h]) => [(v) => v[0] !== k && f(v), h]),
      tipps: ["Schreibe die Ergebnisse als Paare auf. Beginne mit der kleinsten Zahl beim roten Würfel.", REGEL_36, "Augensumme 2: nur (1|1), also 1 Ergebnis"],
    };
  },
  2() {
    const [text, f] = aus([["ein Pasch (zwei gleiche Zahlen)", ([a, b]) => a === b], ["mindestens eine Sechs", ([a, b]) => a === 6 || b === 6], ["keine Sechs", ([a, b]) => a < 6 && b < 6], ["genau eine Sechs", ([a, b]) => (a === 6) !== (b === 6)], ["zwei gerade Zahlen", ([a, b]) => a % 2 + b % 2 === 0], ["zwei verschiedene Zahlen", ([a, b]) => a !== b], ["die Augensumme ist mindestens 10", ([a, b]) => a + b >= 10], ["die Augensumme ist höchstens 4", ([a, b]) => a + b <= 4], ["die Augensumme ist kleiner als 6", ([a, b]) => a + b < 6], ["die Augensumme ist größer als 8", ([a, b]) => a + b > 8], ["beide Zahlen sind kleiner als 4", ([a, b]) => a < 4 && b < 4], ["der rote Würfel zeigt mehr als der blaue", ([a, b]) => a > b], ["mindestens eine Eins", ([a, b]) => a === 1 || b === 1]]), k = PAARE.filter(f).length;
    return {
      auftrag: "Wie viele der 36 Ergebnisse gehören zum Ereignis E?", frage: `Ein roter und ein blauer Würfel werden geworfen. E: ${text}`, zeilen: ["{0} Ergebnisse"], loesung: [k],
      fehler: [bei([36 - k], "Das ist die Anzahl für das Gegenereignis."), k === 11 && bei([12], "Die Sechs-Sechs oder Eins-Eins hast du doppelt gezählt."), k !== 6 && bei([k / 2], "Achte auf die Farben: (2|5) und (5|2) sind verschiedene Ergebnisse.")].filter(Boolean),
      tipps: ["Stell dir eine Tabelle mit 6 Zeilen und 6 Spalten vor. Welche Felder passen?", `${REGEL_36} Manchmal ist es leichter, das Gegenereignis zu zählen.`, "E: beide Zahlen größer als 4: (5|5), (5|6), (6|5), (6|6), also 4 Ergebnisse"],
    };
  },
  3() {
    const [s, t, u] = mischen([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), n = (x) => 6 - Math.abs(7 - x), l = [s, t, u].sort((a, b) => n(b) - n(a));
    if (n(l[0]) === n(l[1])) return null;
    return auswahl({
      auftrag: "Auf welche Augensumme solltest du setzen?", frage: "Zwei Würfel werden geworfen. Du gewinnst, wenn deine Augensumme fällt.", richtig: `Augensumme ${l[0]}`, falsch: l.slice(1).map((x) => [`Augensumme ${x}`, `Dafür gibt es ${n(x) === 1 ? "nur 1 Ergebnis" : `${n(x)} Ergebnisse`}, für die Augensumme ${l[0]} sind es ${n(l[0])}.`]),
      tipps: ["Wie viele Paare ergeben jede Augensumme?", `${REGEL_36} Je mehr Ergebnisse, desto größer die Gewinnchance.`, "Summe 2: nur (1|1). Summe 3: (1|2) und (2|1). Also ist 3 besser als 2"],
    });
  },
};

// ---------- Nahkampf: Gewinnchancen vergleichen ----------
const chancen = {
  1() {
    const [a, b] = [ganz(1, 9), ganz(1, 9)], [c, d] = [ganz(1, 9), ganz(1, 9)], p = a / (a + b), q = c / (c + d);
    if (Math.abs(p - q) < 0.04 && p !== q || a === c && b === d || a + b > 14 || c + d > 14 || p === q && Math.random() < 0.3) return null;
    const grund = `Anteil der roten Kugeln: ${a} von ${a + b} in Beutel 1, ${c} von ${c + d} in Beutel 2. Vergleiche die Anteile.`;
    return einordnen({
      auftrag: "Rot gewinnt. In welchem Beutel ist die Gewinnchance größer?", zeilen: [`Beutel 1: ${a} rote, ${b} blaue`, `Beutel 2: ${c} rote, ${d} blaue`], antworten: [["Beutel 1", grund], ["Beutel 2", grund], ["gleich groß", grund]], richtig: p === q ? 2 : p > q ? 0 : 1,
      tipps: ["Es zählt nicht nur, wie viele rote Kugeln da sind. Worauf kommt es noch an?", "Vergleiche den Anteil der roten Kugeln an allen Kugeln des Beutels.", "20 rote von 60 ist ein Drittel, 15 rote von 30 die Hälfte. Der zweite Beutel ist besser"],
    });
  },
  2() {
    const n = aus([5, 6, 8, 10]), k = ganz(1, n - 1), f = mischen(zahlen(n).map((i) => (i <= k ? "G" : "N"))), spiele = n * aus([10, 20, 25, 30, 40, 50]), e = (spiele * k) / n;
    if (k * 2 === n || k === e) return null;
    return {
      auftrag: "Wie viele Gewinne sind ungefähr zu erwarten?", frage: `Das Glücksrad hat gleich große Felder: G heißt Gewinn, N heißt Niete. Es wird ${spiele}-mal gedreht.`, bild: rad(f), daten: f.join(""), zeilen: ["ungefähr {0} Gewinne"], loesung: [e],
      fehler: [bei([spiele - e], "Das ist die erwartete Zahl der Nieten."), bei([spiele / n], `Das gilt für ein einzelnes Feld. Es gibt ${k} Gewinnfelder.`), bei([rund(spiele / k)], `Teile durch die Zahl aller Felder, also durch ${n}.`), bei([spiele * k], `Teile noch durch die Zahl aller Felder, also durch ${n}.`)],
      tipps: ["Welcher Anteil der Felder gewinnt?", "Bei sehr vielen Drehungen ist die relative Häufigkeit ungefähr so groß wie der Anteil der Gewinnfelder.", "7 von 20 Feldern, 400 Drehungen: 400 : 20 · 7 = 140"],
    };
  },
  3() {
    const w = () => { const s = mischen([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3), t = ganz(0, 2) + 2; return [...Array(t).fill(s[0]), ...Array(5 - t).fill(s[1]), s[2]].sort((a, b) => a - b); }, A = w(), B = w();
    let a = 0, b = 0;
    for (const x of A) for (const y of B) { if (x > y) a += 1; if (y > x) b += 1; }
    if (Math.abs(a - b) < 4 && a !== b || a + b < 24 || !a || !b || A[5] < 4 || B[5] < 4) return null;
    const grund = `Von 36 Paaren gewinnt Würfel A ${a}-mal und Würfel B ${b}-mal.`;
    return einordnen({
      auftrag: "Beide Würfel werden geworfen, die höhere Zahl gewinnt. Welcher hat die größere Gewinnchance?", zeilen: [`Würfel A: ${A.join(", ")}`, `Würfel B: ${B.join(", ")}`], antworten: [["Würfel A", grund], ["Würfel B", grund], ["gleich große Chance", grund]], richtig: a === b ? 2 : a > b ? 0 : 1,
      tipps: ["Lege eine Tabelle mit 6 Zeilen und 6 Spalten an oder fasse gleiche Zahlen zusammen.", "Zähle für jede Fläche von A, wie viele Flächen von B kleiner und wie viele größer sind.", "A: 3, 3, 3, 3, 3, 3 und B: 1, 1, 1, 1, 5, 5: A gewinnt 6 · 4 = 24-mal, B 6 · 2 = 12-mal"],
    });
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Zufallsexperimente und Ereignisse", ereignis],
  steinbruch: ["Absolute und relative Häufigkeit", haeufigkeit],
  feld: ["Baumdiagramme", baumdiagramm],
  muehle: ["Vierfeldertafel ergänzen", vierfelder],
  baeckerei: ["Diagramme auswerten", diagramme],
  turm: ["Zwei Würfel", summen],
  wache: ["Gewinnchancen vergleichen", chancen],
  werfer: ["Anteile in der Vierfeldertafel", relativ],
});
export const typenFuer = () => TYPEN;
