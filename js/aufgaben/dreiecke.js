// Aufgabenvorlagen zum Lernbereich „Dreiecke“ (Klasse 7, nur WPFG I). Aufbau einer Vorlage: siehe potenzen.js.
import { ganz, aus, mischen, gleich, zahl, laenge } from "./satz.js";
import { auswahl, einordnen, passend, rund, themaTypen } from "./vorlagen.js";
import { ausWinkeln, blatt, geradeIm, minus, mitte3, plus, polar } from "./skizze.js";

const ECKEN = ["A", "B", "C"], SEITEN = ["a", "b", "c"], WINKEL = ["α", "β", "γ"];
const cm = (n) => `${zahl(n)}\u202fcm`;
const halbe = (a, b) => ganz(2 * a, 2 * b) / 2;
// Seite i liegt der Ecke i gegenüber, also zwischen den beiden anderen Ecken
const andere = (i) => [0, 1, 2].filter((k) => k !== i);

// Dreieck mit Beschriftung. seiten, winkel: Texte zu a, b, c und α, β, γ. gesucht: hervorgehobene Texte, gleich: Seiten mit Strich
function dreieck(orte, { seiten = [], winkel = [], gesucht = [], gleiche = [], rot = [], namen = ECKEN, mass, B = blatt(orte, mass), radius = 26 } = {}) {
  const O = mitte3(orte);
  B.vieleck(orte);
  for (const i of [0, 1, 2]) {
    const [p, q] = andere(i).map((k) => orte[k]), kl = (t) => (gesucht.includes(t) ? "gesucht" : "");
    if (rot.includes(SEITEN[i])) B.linie(p, q, "rot");
    if (gleiche.includes(i)) B.striche(p, q);
    if (seiten[i]) B.seite(p, q, seiten[i], O, `mass ${kl(seiten[i])}`, gleiche.includes(i) ? 18 : 14);
    if (winkel[i] != null) B.winkel(orte[i], p, q, winkel[i], kl(winkel[i]), radius);
    if (namen[i]) B.punkt(orte[i], namen[i], minus(orte[i], O));
  }
  return B;
}

// ---------- Holzfäller: Dreiecksungleichung ----------
const REGEL_UNGLEICHUNG = "Dreiecksungleichung: Zwei Seiten sind zusammen immer länger als die dritte.";
export const ungleichung = {
  1() {
    const x = halbe(2, 9), y = halbe(2, 9), art = ganz(0, 2), z = rund([Math.max(x, y) + ganz(1, 2 * Math.min(x, y) - 1) / 2, x + y, x + y + ganz(1, 5) / 2][art]), [a, b, c] = mischen([x, y, z]);
    if (z <= Math.max(x, y)) return null;
    const rechnung = `${zahl(x)} + ${zahl(y)} = ${zahl(rund(x + y))}. Vergleiche mit der längsten Seite ${zahl(z)}.`;
    return einordnen({
      auftrag: "Gibt es ein Dreieck ABC mit diesen Seitenlängen?", zeilen: [`a = ${cm(a)}`, `b = ${cm(b)}`, `c = ${cm(c)}`],
      antworten: [["Ja", rechnung], ["Nein, die zwei kürzeren Seiten reichen zusammen genau bis zum Ende der dritten", rechnung], ["Nein, die zwei kürzeren Seiten sind zusammen kürzer als die dritte", rechnung]], richtig: art,
      tipps: ["Welche Seite ist die längste? Wie lang sind die anderen beiden zusammen?", REGEL_UNGLEICHUNG, "20 cm, 30 cm, 60 cm: 20 + 30 = 50, das ist kürzer als 60. Es gibt kein Dreieck"],
    });
  },
  2() {
    const a = ganz(3, 14), b = ganz(3, 14), gross = Math.random() < 0.6, [x, y, z] = mischen(SEITEN);
    if (a === b) return null;
    const n = gross ? a + b - 1 : Math.abs(a - b) + 1;
    return {
      variante: gross ? "groesste" : "kleinste",
      auftrag: `Die Seite ${z} soll eine ganze Zahl in cm lang sein. Wie lang kann sie ${gross ? "höchstens" : "mindestens"} sein?`,
      zeilen: [`${x} = ${cm(a)}, ${y} = ${cm(b)}`, `${z} = {0} cm`], loesung: [n],
      fehler: gross ? [[(w) => w[0] === a + b, "Dann liegen die Seiten flach aufeinander, es entsteht kein Dreieck."], [(w) => w[0] > a + b, `${REGEL_UNGLEICHUNG} Die Seite ${z} ist zu lang.`], [(w) => w[0] === Math.max(a, b) - 1 || w[0] === Math.max(a, b), `${z} darf auch die längste Seite sein.`]]
        : [[(w) => w[0] === Math.abs(a - b), "Dann liegen die Seiten flach aufeinander, es entsteht kein Dreieck."], [(w) => w[0] < Math.abs(a - b), `${z} ist zu kurz: Zusammen mit der kürzeren Seite muss sie länger sein als ${cm(Math.max(a, b))}.`], [(w) => w[0] === a + b - 1, "Das ist die größte mögliche Länge. Gefragt ist die kleinste."]],
      tipps: [gross ? "Was passiert, wenn du die beiden Seiten ganz auseinanderklappst?" : "Was passiert, wenn du die beiden Seiten ganz zusammenklappst?", `${REGEL_UNGLEICHUNG} Die dritte Seite ist also kürzer als die Summe und länger als die Differenz der beiden anderen.`, gross ? "20 cm und 30 cm: Die dritte Seite ist kürzer als 50 cm, also höchstens 49 cm" : "20 cm und 30 cm: Die dritte Seite ist länger als 10 cm, also mindestens 11 cm"],
    };
  },
  3() {
    const a = ganz(15, 99) / 10, b = ganz(15, 99) / 10, [x, y, z] = mischen(SEITEN), [u, o] = [rund(Math.abs(a - b)), rund(a + b)];
    if (u < 0.5) return null;
    return {
      auftrag: `In welchem Bereich liegt die Länge der Seite ${z}? Gib die Grenzen an.`,
      zeilen: [`${x} = ${cm(a)}, ${y} = ${cm(b)}`, `{0} cm < ${z} < {1} cm`], loesung: [u, o],
      fehler: [
        [(w) => gleich(w[0], o) && gleich(w[1], u), "Du hast die Grenzen vertauscht. Links steht die kleinere."],
        [(w) => gleich(w[0], 0) && gleich(w[1], o), "Die obere Grenze stimmt. Fast 0 cm geht aber nicht: Die beiden anderen Seiten müssen sich noch treffen."],
        [(w) => gleich(w[0], Math.min(a, b)) && gleich(w[1], Math.max(a, b)), `${z} muss nicht zwischen den beiden anderen Längen liegen.`],
        [(w) => gleich(w[1], o) && !gleich(w[0], u), "Die obere Grenze stimmt. Unten hilft die Differenz der beiden Seiten."],
        [(w) => gleich(w[0], u) && !gleich(w[1], o), "Die untere Grenze stimmt. Oben hilft die Summe der beiden Seiten."],
      ],
      tipps: ["Denk dir die beiden Seiten als Stäbe mit einem Gelenk: Wann ist der Abstand der Enden am größten, wann am kleinsten?", `${REGEL_UNGLEICHUNG} Daraus folgt: Differenz < dritte Seite < Summe.`, "a = 20 cm, b = 30 cm: 30 − 20 = 10 und 20 + 30 = 50, also 10 cm < c < 50 cm"],
    };
  },
};

// ---------- Steinbruch: Seiten und Winkel ----------
const REGEL_LAGE = "Der größeren Seite liegt der größere Winkel gegenüber, und umgekehrt. a liegt gegenüber α, b gegenüber β, c gegenüber γ.";
// Drei verschiedene Seitenlängen, die ein Dreieck ergeben
const dreiSeiten = () => passend(() => { const s = [halbe(3, 12), halbe(3, 12), halbe(3, 12)], [x, y, z] = [...s].sort((p, q) => p - q); return x < y && y < z && x + y > z + 0.5 ? s : null; });
const dreiWinkel = () => passend(() => { const a = ganz(25, 110), b = ganz(25, 110), c = 180 - a - b; return c > 24 && new Set([a, b, c]).size === 3 ? [a, b, c] : null; });
const kette = (namen, werte, zeichen = " < ") => namen.map((n, i) => [n, werte[i]]).sort((p, q) => p[1] - q[1]).map((p) => p[0]).join(zeichen);
const ketten = (namen) => [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((r) => r.map((i) => namen[i]).join(" < "));
const umgedreht = (k) => k.split(" < ").reverse().join(" < ");
export const gegenueber = {
  1() {
    const hin = Math.random() < 0.5, gross = Math.random() < 0.6, w = hin ? dreiSeiten() : dreiWinkel(), i = w.indexOf((gross ? Math.max : Math.min)(...w)), ziel = hin ? WINKEL : SEITEN;
    return einordnen({
      variante: hin ? "winkel" : "seite",
      auftrag: hin ? `Welcher Winkel im Dreieck ABC ist am ${gross ? "größten" : "kleinsten"}?` : `Welche Seite im Dreieck ABC ist am ${gross ? "längsten" : "kürzesten"}?`,
      zeilen: w.map((n, k) => (hin ? `${SEITEN[k]} = ${cm(n)}` : `${WINKEL[k]} = ${n}°`)),
      antworten: ziel.map((n, k) => [n, `${n} liegt gegenüber von ${hin ? SEITEN[k] : WINKEL[k]}. Suche ${gross ? "das größte" : "das kleinste"} gegebene Maß.`]), richtig: i,
      tipps: [hin ? "Welche Seite liegt welchem Winkel gegenüber?" : "Welcher Winkel liegt welcher Seite gegenüber?", REGEL_LAGE, "a = 20 cm, b = 30 cm, c = 25 cm: b ist am längsten, also ist β der größte Winkel"],
    });
  },
  2() {
    const w = dreiSeiten(), richtig = kette(WINKEL, w);
    return auswahl({
      auftrag: "Ordne die Winkel im Dreieck ABC der Größe nach.", zeilen: w.map((n, k) => `${SEITEN[k]} = ${cm(n)}`),
      richtig, falsch: [[umgedreht(richtig), "Die Richtung stimmt nicht: Der kürzesten Seite liegt der kleinste Winkel gegenüber."], ...mischen(ketten(WINKEL).filter((k) => k !== richtig && k !== umgedreht(richtig))).slice(0, 2).map((k) => [k, "Ordne zuerst die Seiten. Ersetze dann jede Seite durch den Winkel gegenüber."])],
      tipps: ["Ordne zuerst die Seiten der Länge nach.", REGEL_LAGE, "a = 20 cm, b = 30 cm, c = 25 cm: a < c < b, also α < γ < β"],
    });
  },
  3() {
    const w = dreiWinkel(), k = ganz(0, 2), [i, j] = andere(k), richtig = kette(SEITEN, w);
    return auswahl({
      auftrag: "Ordne die Seiten im Dreieck ABC der Länge nach.", zeilen: [`${WINKEL[i]} = ${w[i]}°`, `${WINKEL[j]} = ${w[j]}°`],
      richtig, falsch: [[umgedreht(richtig), "Die Richtung stimmt nicht: Dem kleinsten Winkel liegt die kürzeste Seite gegenüber."], ...mischen(ketten(SEITEN).filter((n) => n !== richtig && n !== umgedreht(richtig))).slice(0, 2).map((n) => [n, `Berechne zuerst ${WINKEL[k]}: Die Winkelsumme beträgt 180°. Ordne dann die Winkel.`])],
      tipps: [`Wie groß ist ${WINKEL[k]}?`, `Die Winkelsumme beträgt 180°. ${REGEL_LAGE}`, "α = 100°, β = 20°: γ = 60°. β < γ < α, also b < c < a"],
    });
  },
};

// ---------- Feld: gleichschenklige Dreiecke ----------
const REGEL_BASIS = "Im gleichschenkligen Dreieck sind die Basiswinkel gleich groß. Sie liegen den gleich langen Seiten gegenüber.";
// s: Ecke mit dem Winkel an der Spitze
function gleichschenklig(spitze, s, texte, gesucht) {
  const basis = (180 - spitze) / 2, w = [basis, basis, basis];
  w[s] = spitze;
  return dreieck(ausWinkeln(w[0], w[1]), { winkel: texte, gesucht, gleiche: andere(s) }).bild(`Gleichschenkliges Dreieck, Spitze bei ${ECKEN[s]}, Winkel ${texte.filter(Boolean).join(", ")}`);
}
const TIPP_BASIS = [`Welche Seiten sind gleich lang? Wo liegen die Basiswinkel?`, `${REGEL_BASIS} Die Winkelsumme beträgt 180°.`];
const dreiecksarten = {
  1() {
    const basis = ganz(22, 78), s = ganz(0, 2), [i, j] = andere(s), spitze = 180 - 2 * basis, t = [null, null, null];
    if (basis === 60 || basis === 45) return null;
    t[i] = `${basis}°`; t[j] = WINKEL[j]; t[s] = WINKEL[s];
    return {
      auftrag: "Zwei Seiten sind gleich lang. Berechne die fehlenden Winkel.", bild: gleichschenklig(spitze, s, t, [WINKEL[j], WINKEL[s]]), daten: [basis, s].join(),
      zeilen: [`${WINKEL[j]} = {0}°`, `${WINKEL[s]} = {1}°`], loesung: [basis, spitze],
      fehler: [[(w) => w[0] === spitze && w[1] === basis, "Du hast die Winkel vertauscht. Die Basiswinkel liegen den gleich langen Seiten gegenüber."], [(w) => w[0] === basis && w[1] === 180 - basis, `${WINKEL[j]} stimmt. Ziehe beide Basiswinkel von 180° ab.`], [(w) => w[0] === basis && w[1] === basis, "Alle drei Winkel sind nur im gleichseitigen Dreieck gleich groß."]],
      tipps: [...TIPP_BASIS, "Basiswinkel 20°: Der andere Basiswinkel hat auch 20°, die Spitze 180° − 2 · 20° = 140°"],
    };
  },
  2() {
    const basis = ganz(17, 74), s = ganz(0, 2), spitze = 180 - 2 * basis, [i, j] = andere(s), t = WINKEL.map((n, k) => (k === s ? `${spitze}°` : n));
    if (basis === 60) return null;
    return {
      auftrag: `Zwei Seiten sind gleich lang. Berechne ${WINKEL[i]} und ${WINKEL[j]}.`, bild: gleichschenklig(spitze, s, t, [WINKEL[i], WINKEL[j]]), daten: [basis, s].join(),
      zeilen: [`${WINKEL[i]} = {0}°`, `${WINKEL[j]} = {1}°`], loesung: [basis, basis],
      fehler: [[(w) => w[0] === 180 - spitze, "Das sind beide Basiswinkel zusammen. Teile noch durch 2."], [(w) => w[0] === spitze || w[1] === spitze, "Der gegebene Winkel liegt an der Spitze. Die Basiswinkel sind die beiden anderen."], [(w) => w[0] !== w[1], "Die Basiswinkel sind gleich groß."], [(w) => gleich(w[0], spitze / 2), "Nicht der Winkel an der Spitze wird halbiert, sondern der Rest bis 180°."]],
      tipps: [...TIPP_BASIS, "Spitze 160°: 180° − 160° = 20°, also hat jeder Basiswinkel 10°"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const [k, basis] = aus([[2, 45], [3, 36], [4, 30], [7, 20], [8, 18], [10, 15], [13, 12]]), s = ganz(0, 2);
      return {
        variante: "vielfach", daten: [k, s].join(),
        auftrag: `Der Winkel an der Spitze ${ECKEN[s]} ist ${k === 2 ? "doppelt" : `${k}-mal`} so groß wie ein Basiswinkel. Berechne den Basiswinkel und den Winkel an der Spitze.`,
        zeilen: ["Basiswinkel: {0}°", `${WINKEL[s]} = {1}°`], loesung: [basis, k * basis],
        fehler: [[(w) => w[0] === k * basis && w[1] === basis, "Du hast die beiden Winkel vertauscht."], [(w) => gleich(w[0], rund(180 / (k + 1))) || w[0] === Math.round(180 / (k + 1)), "Es gibt zwei Basiswinkel."], [(w) => w[0] === basis && w[1] !== 180 - 2 * basis, "Der Basiswinkel stimmt. Prüfe den Winkel an der Spitze."]],
        tipps: ["Nenne den Basiswinkel x. Wie groß ist dann der Winkel an der Spitze?", `${REGEL_BASIS} Es gilt also: x + x + Vielfaches von x = 180°.`, "Spitze 16-mal so groß: x + x + 16x = 180°, 18x = 180°, x = 10°. Spitze: 160°"],
      };
    }
    const n = ganz(-24, 30) * 3, basis = (180 - n) / 3, s = ganz(0, 2);
    if (!n || basis > 80) return null;
    return {
      variante: "unterschied", daten: [n, s].join(),
      auftrag: `Der Winkel an der Spitze ${ECKEN[s]} ist um ${Math.abs(n)}° ${n > 0 ? "größer" : "kleiner"} als ein Basiswinkel. Berechne den Basiswinkel und den Winkel an der Spitze.`,
      zeilen: ["Basiswinkel: {0}°", `${WINKEL[s]} = {1}°`], loesung: [basis, basis + n],
      fehler: [[(w) => w[0] === basis + n && w[1] === basis, "Du hast die beiden Winkel vertauscht."], [(w) => gleich(w[0], (180 - n) / 2), "Es sind drei Winkel. Der gesuchte Basiswinkel x kommt dreimal vor."], [(w) => w[0] === 60 + Math.abs(n) || w[0] === 60, "Stelle eine Gleichung auf: Alle drei Winkel ergeben zusammen 180°."], [(w) => w[0] === basis && w[1] !== 180 - 2 * basis, "Der Basiswinkel stimmt. Prüfe den Winkel an der Spitze."]],
      tipps: ["Nenne den Basiswinkel x. Wie groß ist dann der Winkel an der Spitze?", `${REGEL_BASIS} Stelle mit der Winkelsumme 180° eine Gleichung auf.`, "Spitze um 120° größer: x + x + x + 120° = 180°, 3x = 60°, x = 20°. Spitze: 140°"],
    };
  },
};

// ---------- Mühle: Kongruenzsätze ----------
const REGEL_SATZ = "SSS: drei Seiten. SWS: zwei Seiten und der eingeschlossene Winkel. WSW: eine Seite und die beiden anliegenden Winkel. SsW, oft auch SSW<sub>g</sub>: zwei Seiten und der Winkel, der der größeren Seite gegenüberliegt.";
const SAETZE = ["SSS", "SWS", "WSW", "SsW"];
const SATZHINWEIS = {
  SSS: "Für SSS müssen alle drei Seiten gegeben sein.", SWS: "Für SWS muss der Winkel von den beiden gegebenen Seiten eingeschlossen sein.",
  WSW: "Für WSW brauchst du eine Seite und zwei Winkel.", SsW: "Für SsW muss der gegebene Winkel der größeren der beiden Seiten gegenüberliegen.",
};
// Gegebene Stücke zu einem Kongruenzsatz: { satz, stuecke: [[Name, Wert]], fest: Indizes }
function stuecke(satz) {
  const k = ganz(0, 2), [i, j] = mischen(andere(k)), s = (n, w) => [SEITEN[n], w, "cm"], w = (n, m) => [WINKEL[n], m, "°"];
  if (satz === "SSS") return dreiSeiten().map((n, m) => s(m, n));
  if (satz === "SWS") return [s(i, halbe(3, 9)), s(j, halbe(3, 9)), w(k, ganz(25, 130))];
  if (satz === "WSW") return [s(k, halbe(3, 9)), w(i, ganz(25, 80)), w(j, ganz(25, 80))];
  const gross = halbe(5, 10), klein = rund(gross - ganz(1, 5) / 2);
  return [s(i, gross), s(j, klein), w(i, ganz(25, 120))];
}
const stueckText = ([n, w, e]) => `${n} = ${zahl(w)}${e === "°" ? "°" : "\u202fcm"}`;
export const kongruenz = {
  1() {
    const satz = aus(SAETZE), st = stuecke(satz);
    return einordnen({
      variante: satz, auftrag: "Nach welchem Kongruenzsatz ist das Dreieck ABC eindeutig festgelegt?", zeilen: mischen(st).map(stueckText),
      antworten: SAETZE.map((s) => [s, SATZHINWEIS[s]]), richtig: SAETZE.indexOf(satz),
      tipps: ["Zähle: Wie viele Seiten und wie viele Winkel sind gegeben? Skizziere das Dreieck und markiere sie.", REGEL_SATZ, "a = 20 cm, b = 30 cm, γ = 15°: γ liegt zwischen a und b, also SWS"],
    });
  },
  2() {
    const art = aus(["SWS", "SsW", "WWS", "WWW", "sSW"]), k = ganz(0, 2), [i, j] = mischen(andere(k));
    const klein = halbe(3, 6), gross = rund(klein + ganz(1, 6) / 2), a = ganz(30, 75), b = ganz(30, 75);
    const st = { WWS: [[SEITEN[i], gross, "cm"], [WINKEL[i], a, "°"], [WINKEL[j], b, "°"]], WWW: [[WINKEL[0], a, "°"], [WINKEL[1], b, "°"], [WINKEL[2], 180 - a - b, "°"]], sSW: [[SEITEN[i], klein, "cm"], [SEITEN[j], gross, "cm"], [WINKEL[i], ganz(15, 28), "°"]] }[art] ?? stuecke(art);
    const antworten = ["SWS", "SsW", "WSW, nachdem der dritte Winkel berechnet ist", "Es ist nicht eindeutig festgelegt"], richtig = { SWS: 0, SsW: 1, WWS: 2, WWW: 3, sSW: 3 }[art];
    const grund = { SWS: "Der Winkel liegt zwischen den beiden Seiten, denn sein Buchstabe gehört zur dritten Seite.", SsW: "Der Winkel liegt der größeren der beiden Seiten gegenüber.", WWS: "Aus zwei Winkeln folgt der dritte. Dann liegen an der gegebenen Seite zwei bekannte Winkel.",
      WWW: "Mit drei Winkeln kennst du nur die Form. Das Dreieck kann beliebig groß sein.", sSW: "Der Winkel liegt der kleineren Seite gegenüber. Dann ist das Dreieck nicht eindeutig." }[art];
    return einordnen({
      variante: art, auftrag: "Welcher Kongruenzsatz legt das Dreieck ABC eindeutig fest?", zeilen: mischen(st).map(stueckText), antworten: antworten.map((n) => [n, grund]), richtig,
      tipps: ["Mache eine Planfigur. Welcher Seite liegt der gegebene Winkel gegenüber?", REGEL_SATZ, "a = 20 cm, b = 30 cm, α = 15°: α liegt der kleineren Seite a gegenüber, also ist das Dreieck nicht eindeutig festgelegt"],
    });
  },
  3() {
    const stumpf = Math.random() < 0.3, w = stumpf ? ganz(95, 140) : ganz(28, 58), c = ganz(8, 14) / 2, h = c * Math.sin((w * Math.PI) / 180), art = stumpf ? aus([0, 1]) : ganz(0, 2);
    const a = rund((stumpf ? (art ? c + ganz(2, 5) / 2 : c - ganz(2, 5) / 2) : [Math.floor(2 * (h - 0.5)) / 2, c + ganz(1, 4) / 2, Math.ceil(2 * (h + 0.45)) / 2][art]));
    if (a < 1 || (art === 2 && a > c - 0.4)) return null;
    const A = [0, 0], B0 = [c, 0], u = polar(w), g = geradeIm([-c * 0.8, c * 1.9, 0, c * 1.15], A, u), schnitt = [c * Math.cos((w * Math.PI) / 180)].flatMap((m) => { const d = a * a - h * h; return d < 0 ? [] : [m - Math.sqrt(d), m + Math.sqrt(d)].filter((t) => t > 0.05); }), B = blatt([[-c * 0.5, -a * 0.5], [c + a, c * 1.2]], { hoehe: 250, rand: 18 });
    B.linie(A, B0).linie(A, g[1], "ort").kreis(B0, a, "kreis").winkel(A, B0, u, `${w}°`, "", 26).punkt(A, "A", [-1, -1]).punkt(B0, "B", [1, -1]).linie(B0, polar(-15).map((n, i) => n * a * 0.98 + B0[i]), "hilfslinie");
    schnitt.forEach((t) => B.punkt(polar(w, t)));
    return einordnen({
      variante: stumpf ? "stumpf" : "spitz",
      auftrag: "Wie viele verschiedene Dreiecke ABC lassen sich konstruieren?",
      ...(!stumpf && { bild: B.bild("Strecke AB mit freiem Schenkel in A und Kreis um B") }), daten: [w, c, a].join(),
      zeilen: [`c = ${cm(c)}, a = ${cm(a)}`, `α = ${w}°`],
      antworten: ["keines", "genau eines", "zwei"].map((n) => [n, stumpf ? (art ? "α liegt der größeren Seite gegenüber. Dann ist das Dreieck eindeutig." : "α ist ein stumpfer Winkel. Ihm muss die längste Seite gegenüberliegen, aber a ist kürzer als c.") : ["Der Kreis um B mit r = a erreicht den freien Schenkel nicht.", "a ist länger als c. Der Kreis schneidet den freien Schenkel nur in einem Punkt.", "a ist kürzer als c, aber lang genug: Der Kreis schneidet den freien Schenkel in zwei Punkten."][art]]), richtig: art,
      tipps: [stumpf ? "Welche Seite muss im Dreieck die längste sein, wenn α größer als 90° ist?" : "Wo auf dem freien Schenkel kann C liegen? C ist von B genau a entfernt.", `${REGEL_SATZ} Liegt der Winkel der kleineren Seite gegenüber, kann es kein, ein oder zwei Dreiecke geben.`, "α = 100°, c = 20 cm, a = 15 cm: Gegenüber von 100° müsste die längste Seite liegen, 15 < 20, also gibt es kein Dreieck"],
    });
  },
};

// ---------- Bäckerei: Dreiecke konstruieren ----------
const planfigur = (rot) => dreieck([[0, 0], [1.5, 0], [0.55, 0.95]], { rot: rot.filter((n) => SEITEN.includes(n)), winkel: WINKEL.map((n) => (rot.includes(n) ? n : null)), seiten: SEITEN.map((n) => (rot.includes(n) ? n : "")), gesucht: rot, mass: { breite: 190, hoehe: 136, rand: 28 }, radius: 20 }).bild(`Planfigur, rot markiert: ${rot.join(", ")}`);
// Konstruktionsschritte mit typischen Fehlern: [Schritt, falscher Schritt, Hinweis]
function schritte(satz, st) {
  const v = Object.fromEntries(st.map(([n, w, e]) => [n, e === "°" ? `${w}°` : cm(w)])), k = (m, r) => `Zeichne den Kreis um ${m} mit r = ${r}.`, w = (p, m) => `Trage in ${p} an [AB] den Winkel ${m} an.`;
  const start = [`Zeichne [AB] mit der Länge ${v.c}.`];
  return {
    SSS: [start, [k("A", v.b), k("A", v.a), "b ist die Seite [AC]. Der Kreis um A hat also den Radius b."], [k("B", v.a), k("B", v.b), "a ist die Seite [BC]. Der Kreis um B hat also den Radius a."], ["Der Schnittpunkt der beiden Kreise ist C."]],
    SWS: [start, [w("A", v.α), w("B", v.α), "α ist der Winkel bei A."], [k("A", v.b), k("B", v.b), "b ist die Seite [AC]. Der Kreis hat also den Mittelpunkt A."], ["Der Schnittpunkt von Kreis und freiem Schenkel ist C."]],
    WSW: [start, [w("A", v.α), w("A", v.β), "α ist der Winkel bei A."], [w("B", v.β), w("B", v.α), "β ist der Winkel bei B."], ["Der Schnittpunkt der beiden freien Schenkel ist C."]],
    SsW: [start, [w("A", v.α), w("B", v.α), "α ist der Winkel bei A."], [k("B", v.a), k("A", v.a), "a ist die Seite [BC]. Der Kreis hat also den Mittelpunkt B."], ["Der Schnittpunkt von Kreis und freiem Schenkel ist C."]],
  }[satz];
}
function konstruktion() {
  const satz = aus(SAETZE), c = halbe(4, 8), alpha = ganz(6, 14) * 5, beta = ganz(6, 14) * 5;
  let st;
  if (satz === "SSS") { const [a, b, x] = dreiSeiten(); st = [["a", a, "cm"], ["b", b, "cm"], ["c", x, "cm"]]; } else if (satz === "SWS") st = [["b", halbe(3, 8), "cm"], ["c", c, "cm"], ["α", alpha, "°"]];
  else if (satz === "WSW") st = [["c", c, "cm"], ["α", alpha, "°"], ["β", beta, "°"]];
  else st = [["a", rund(c + ganz(1, 5) / 2), "cm"], ["c", c, "cm"], ["α", alpha, "°"]];
  if (satz === "WSW" && alpha === beta) return null;
  return { satz, st, folge: schritte(satz, st) };
}
const TIPP_KONSTRUKTION = "a = [BC], b = [AC], c = [AB]. α liegt bei A, β bei B, γ bei C. Punkte mit festem Abstand liegen auf einem Kreis.";
export const konstruieren = {
  1() {
    const satz = aus(SAETZE), st = stuecke(satz), rot = st.map((s) => s[0]), schluessel = (r) => [...r].sort().join(), da = new Set([schluessel(rot)]), falsch = [];
    // genau ein Stück vertauscht, damit jede Zeichnung genau geprüft werden muss
    for (const [i, n] of mischen(rot.flatMap((r, i) => (SEITEN.includes(r) ? SEITEN : WINKEL).filter((x) => !rot.includes(x)).map((x) => [i, x])))) {
      const neu = rot.map((r, k) => (k === i ? n : r));
      if (falsch.length < 3 && !da.has(schluessel(neu))) { da.add(schluessel(neu)); falsch.push([planfigur(neu), `Hier ist ${n} markiert, gegeben ist aber ${rot[i]}. ${TIPP_KONSTRUKTION.split(". Punkte")[0]}.`]); }
    }
    if (satz === "SSS") { for (const n of mischen(SEITEN).slice(0, 3)) { const neu = rot.map((r) => (r === n ? WINKEL[SEITEN.indexOf(n)] : r)); falsch.push([planfigur(neu), `Hier ist der Winkel ${WINKEL[SEITEN.indexOf(n)]} markiert. Gegeben ist die Seite ${n}.`]); } }
    return auswahl({
      variante: satz, auftrag: "In welcher Planfigur sind die gegebenen Stücke richtig markiert?", frage: st.map(stueckText).join(", "), richtig: planfigur(rot), falsch, daten: schluessel(rot),
      tipps: ["Welche Seite liegt gegenüber von A, welche gegenüber von B?", TIPP_KONSTRUKTION.split(" Punkte")[0], "Gegeben b, c und α: Markiert sind [AC], [AB] und der Winkel bei A"],
    });
  },
  2() {
    const k = konstruktion();
    if (!k) return null;
    const i = ganz(1, 3), richtig = k.folge[i][0], falsch = [];
    if (k.folge[i][1]) falsch.push([k.folge[i][1], k.folge[i][2]]);
    for (const [m, s] of k.folge.entries()) if (m > 0 && m !== i && s[1]) falsch.push([s[1], s[2]]);
    if (i < 3) falsch.push([k.folge[3][0], "Dafür fehlt noch eine Linie."]);
    falsch.push(["Zeichne die Mittelsenkrechte zu [AB].", "Eine Mittelsenkrechte brauchst du nur, wenn C von A und B gleich weit entfernt ist."], ["Halbiere den Winkel in A.", "Halbiert wird hier nichts. Welches gegebene Stück ist noch nicht verwendet?"]);
    // Ist der zweite Schritt gesucht, wäre auch der dritte als nächster möglich. Deshalb steht er nie zur Wahl.
    const klein = (t) => `<span class="klein">${t}</span>`;
    return auswahl({
      variante: k.satz, auftrag: "Die Konstruktion ist begonnen. Welcher Schritt passt als nächster?", frage: `Gegeben: ${k.st.map(stueckText).join(", ")}`,
      zeilen: k.folge.slice(0, i).map((s, m) => `<span class="beweis">${m + 1}. ${s[0]}</span>`), daten: `${k.satz}${i}`,
      richtig: klein(richtig), falsch: falsch.map(([t, h]) => [klein(t), h]),
      tipps: ["Welches gegebene Stück ist noch nicht verwendet?", TIPP_KONSTRUKTION, "Gegeben a, b, c, gezeichnet sind [AB] und der Kreis um A mit r = b: Als Nächstes folgt der Kreis um B mit r = a"],
    });
  },
  3() {
    const k = konstruktion();
    if (!k) return null;
    const i = ganz(1, 2), falsch = k.folge[i][1];
    if (falsch === k.folge[i][0] || (k.satz === "SSS" && k.st[0][1] === k.st[1][1])) return null;
    return einordnen({
      variante: k.satz, auftrag: "Ein Schritt der Konstruktion ist falsch. Welcher?", frage: `Gegeben: ${k.st.map(stueckText).join(", ")}`,
      zeilen: k.folge.map((s, m) => `<span class="beweis">${m + 1}. ${m === i ? falsch : s[0]}</span>`),
      antworten: k.folge.map((_, m) => [`Schritt ${m + 1}`, `Dieser Schritt stimmt. Vergleiche die anderen Schritte mit der Planfigur.`]), richtig: i,
      tipps: ["Mache eine Planfigur und prüfe jeden Schritt daran.", TIPP_KONSTRUKTION, "Gegeben b: Der Kreis mit r = b gehört um A, denn b = [AC]. Ein Kreis um B wäre falsch"],
    });
  },
};

// ---------- Turm: kongruente Dreiecke ----------
const REGEL_KONGRUENT = "Kongruente Dreiecke stimmen in allen entsprechenden Seiten und Winkeln überein.";
const drehen = (orte, w, spiegeln) => orte.map(([x, y]) => { const [c, s] = polar(w), p = spiegeln ? -x : x; return [p * c - y * s, p * s + y * c]; });
// Zwei Dreiecke nebeneinander, bei jedem die übergebenen Texte
function paar(orte, w, spiegeln, eins, zwei, namen) {
  const breite = (o) => Math.max(...o.map((p) => p[0])) - Math.min(...o.map((p) => p[0])), links = Math.min(...orte.map((p) => p[0])), D = drehen(orte, w, spiegeln), dx = links + breite(orte) + 0.62 - Math.min(...D.map((p) => p[0]));
  const h = (o) => [Math.min(...o.map((p) => p[1])), Math.max(...o.map((p) => p[1]))], dy = h(orte)[0] - h(D)[0], E = D.map((p) => plus(p, [dx, dy]));
  const B = blatt([...orte, ...E], { rand: 28, hoehe: 230 });
  dreieck(orte, { ...eins, B, radius: 22 });
  return dreieck(E, { ...zwei, B, namen: namen ?? ["", "", ""], radius: 22 });
}
const vergleichen = {
  1() {
    const satz = aus(SAETZE), al = ganz(48, 72), be = ganz(38, 72), orte = ausWinkeln(al, be), k = ganz(0, 2), [i, j] = mischen(andere(k)), w = aus([0, 20, -20, 180, 160]), sp = Math.random() < 0.5;
    if (Math.abs(al - be) < 5 || Math.abs(180 - al - 2 * be) < 5 || Math.abs(180 - 2 * al - be) < 5) return null;
    const win = [al, be, 180 - al - be], gross = win[i] > win[j] ? i : j;
    const s = ["", "", ""], g = [null, null, null], strich = [];
    if (satz === "SSS") [0, 1, 2].forEach((n) => { s[n] = SEITEN[n]; strich.push(n); });
    if (satz === "SWS") { s[i] = SEITEN[i]; s[j] = SEITEN[j]; g[k] = WINKEL[k]; }
    if (satz === "WSW") { s[k] = SEITEN[k]; g[i] = WINKEL[i]; g[j] = WINKEL[j]; }
    if (satz === "SsW") { s[i] = SEITEN[i]; s[j] = SEITEN[j]; g[gross] = WINKEL[gross]; }
    const t = { seiten: s, winkel: g };
    return einordnen({
      variante: satz, auftrag: "Gleich bezeichnete Stücke sind gleich groß. Welcher Kongruenzsatz zeigt, dass die Dreiecke kongruent sind?",
      bild: paar(orte, w, sp, { ...t, namen: ["", "", ""] }, t).bild(`Zwei Dreiecke, gleich sind ${[...s, ...g].filter(Boolean).join(", ")}`), daten: [al, be, s, g, w, sp].join(),
      antworten: SAETZE.map((n) => [n, SATZHINWEIS[n]]), richtig: SAETZE.indexOf(satz),
      tipps: ["Zähle die beschrifteten Seiten und Winkel. Wo liegt der Winkel?", REGEL_SATZ, "Beschriftet sind zwei Seiten und der Winkel dazwischen: SWS"],
    });
  },
  2() {
    const art = ganz(0, 2), a = ganz(30, 80), b = ganz(30, 80), c = 180 - a - b, l = halbe(3, 9), d = nurVerschieden(a, b, c);
    if (!d) return null;
    // Dreieck 2: gegeben sind α′ und γ′, dazu die Seite c′ oder a′
    const g2 = art === 1 ? c + aus([-8, -5, 5, 8]) : c;
    if (g2 < 20 || a + g2 > 155) return null;
    const antworten = ["Ja, nach WSW", "Nein, die Winkel stimmen nicht überein", "Nein, die gleich langen Seiten liegen verschieden"];
    const grund = [`β′ = 180° − ${a}° − ${g2}° = ${180 - a - g2}°.`, art === 2 ? "c liegt zwischen A und B, a′ zwischen B′ und C′. Das sind keine entsprechenden Seiten." : "In beiden Dreiecken ist die Seite c gegeben."].join(" ");
    return einordnen({
      auftrag: "Sind die Dreiecke ABC und A′B′C′ kongruent?", zeilen: [`<span class="klein">α = ${a}°, β = ${b}°, c = ${cm(l)}</span>`, `<span class="klein">α′ = ${a}°, γ′ = ${g2}°, ${art === 2 ? "a′" : "c′"} = ${cm(l)}</span>`],
      antworten: antworten.map((n) => [n, grund]), richtig: art,
      tipps: ["Berechne zuerst den fehlenden Winkel im zweiten Dreieck.", "WSW: Eine Seite und die beiden anliegenden Winkel müssen übereinstimmen. Die Winkelsumme beträgt 180°.", "α = 20°, β = 100°, c = 15 cm und α′ = 20°, γ′ = 60°, c′ = 15 cm: β′ = 100°, also kongruent nach WSW"],
    });
  },
  3() {
    const al = ganz(25, 65), m = ganz(50, 120), de = 180 - al - m, l = halbe(3, 12), suchSeite = halbe(3, 12);
    if (de < 25 || de > 75 || al > de - 8 || al === de || l === suchSeite || al === m) return null;
    // M halbiert [AC] und [BD], das Dreieck ABM ist kongruent zu CDM
    const M = [0, 0], A = polar(180 + 10, 1), f = Math.sin((al * Math.PI) / 180) / Math.sin((de * Math.PI) / 180), B0 = polar(190 + m, f), C = polar(10, 1), D0 = polar(10 + m, f), B = blatt([A, B0, C, D0], { rand: 28, hoehe: 270 });
    B.linie(A, C).linie(B0, D0).linie(A, B0, "blau").linie(C, D0, "blau").striche(A, M, 1).striche(M, C, 1).striche(B0, M, 2).striche(M, D0, 2);
    B.winkel(A, B0, M, `${al}°`, "", 30).winkel(M, A, B0, `${m}°`, "", 16).winkel(D0, C, M, "φ", "gesucht", 28).seite(A, B0, cm(l), M).seite(C, D0, "x", M, "mass gesucht");
    B.punkt(M, "M", polar(10 + m / 2 + 180 + 90)).punkt(A, "A", A).punkt(B0, "B", B0).punkt(C, "C", C).punkt(D0, "D", D0);
    return {
      auftrag: "M halbiert die Strecken [AC] und [BD]. Berechne x und φ.", bild: B.bild("Zwei Dreiecke ABM und CDM mit gemeinsamer Ecke M"), daten: [al, m, l].join(),
      zeilen: ["x = {0} cm", "φ = {1}°"], loesung: [l, de],
      fehler: [
        [(w) => gleich(w[0], l) && w[1] === al, "x stimmt. φ liegt bei D und entspricht dem Winkel bei B, nicht dem bei A."],
        [(w) => gleich(w[0], l) && w[1] === m, "x stimmt. φ liegt bei D, nicht bei M."],
        [(w) => gleich(w[0], l) && w[1] !== de, "x stimmt. Berechne den Winkel bei B mit der Winkelsumme. Er entspricht φ."],
        [(w) => w[1] === de && !gleich(w[0], l), "φ stimmt. x entspricht der Seite [AB]."],
      ],
      tipps: ["Welche beiden Dreiecke sind nach SWS kongruent? Welche Ecken entsprechen sich?", `${REGEL_KONGRUENT} Bei M sind die Scheitelwinkel gleich groß, also ist ABM kongruent zu CDM.`, "∠MAB = 20°, ∠AMB = 140°: ∠ABM = 180° − 20° − 140° = 20°. Der Winkel bei D ist genauso groß"],
    };
  },
};
const nurVerschieden = (a, b, c) => c >= 25 && new Set([a, b, c]).size === 3 && Math.abs(a - b) > 3;

// ---------- Nahkampf: Begründen und Beweisen ----------
// [Voraussetzung, Behauptung] in der Form „Wenn …, dann …“
const AUSSAGEN = [
  ["ein Dreieck zwei gleich lange Seiten hat", "es zwei gleich große Winkel hat"],
  ["ein Viereck ein Parallelogramm ist", "seine Diagonalen einander halbieren"],
  ["C auf dem Thaleskreis über [AB] liegt", "der Winkel ACB das Maß 90° hat"],
  ["ein Punkt auf der Mittelsenkrechten von [AB] liegt", "er von A und B gleich weit entfernt ist"],
  ["zwei Dreiecke in allen drei Seiten übereinstimmen", "sie kongruent sind"],
  ["zwei Geraden parallel sind", "die Stufenwinkel an ihnen gleich groß sind"],
  ["ein Dreieck gleichseitig ist", "jeder Innenwinkel 60° misst"],
  ["in einem Dreieck a länger als b ist", "α größer als β ist"],
  ["ein Viereck eine Raute ist", "seine Diagonalen aufeinander senkrecht stehen"],
  ["ein Dreieck rechtwinklig ist", "die beiden anderen Winkel zusammen 90° ergeben"],
];
const gross = (t) => t[0].toUpperCase() + t.slice(1);
const REGEL_BEWEIS = "Voraussetzung: das, was gegeben ist (nach „wenn“). Behauptung: das, was gezeigt werden soll (nach „dann“).";
// [Feststellung, Begründung]
const GRUENDE = [
  ["α und β sind Innenwinkel des Dreiecks ABC, γ = 90°. Also gilt α + β = 90°.", "Winkelsumme im Dreieck"],
  ["Zwei Geraden schneiden sich in S. Die gegenüberliegenden Winkel bei S sind gleich groß.", "Scheitelwinkel"],
  ["Zwei Winkel liegen nebeneinander an einer Geraden. Zusammen ergeben sie 180°.", "Nebenwinkel"],
  ["g und h sind parallel. Die Z-förmig liegenden Winkel an der schneidenden Geraden sind gleich groß.", "Wechselwinkel an Parallelen"],
  ["g und h sind parallel. Die F-förmig liegenden Winkel an der schneidenden Geraden sind gleich groß.", "Stufenwinkel an Parallelen"],
  ["Im Dreieck ABC sind [AC] und [BC] gleich lang. Also gilt α = β.", "Basiswinkel im gleichschenkligen Dreieck"],
  ["M ist Mittelpunkt des Kreises, A und B liegen auf der Kreislinie. Also sind [MA] und [MB] gleich lang.", "Radien desselben Kreises"],
  ["P liegt auf der Mittelsenkrechten von [AB]. Also sind [PA] und [PB] gleich lang.", "Eigenschaft der Mittelsenkrechten"],
  ["C liegt auf dem Kreis mit dem Durchmesser [AB]. Also misst der Winkel ACB 90°.", "Satz des Thales"],
  ["Zwei Dreiecke stimmen in zwei Seiten und dem eingeschlossenen Winkel überein. Also sind sie kongruent.", "Kongruenzsatz SWS"],
  ["Zwei Dreiecke stimmen in einer Seite und den beiden anliegenden Winkeln überein. Also sind sie kongruent.", "Kongruenzsatz WSW"],
  ["Zwei Dreiecke stimmen in allen drei Seiten überein. Also sind sie kongruent.", "Kongruenzsatz SSS"],
];
// Beweise: Behauptung, Schritte und zu manchen Schritten falsche Fassungen mit Hinweis
const BEWEISE = [
  { satz: "Im Dreieck ABC sind [AC] und [BC] gleich lang, D ist die Mitte von [AB]. Zeige: α = β.", schritte: [
    [`${laenge("AC")} = ${laenge("BC")} (Voraussetzung)`, [[`${laenge("AB")} = ${laenge("BC")} (Voraussetzung)`, "Gegeben ist, dass [AC] und [BC] gleich lang sind."], ["α = β (Voraussetzung)", "α = β soll erst gezeigt werden."], [`${laenge("AC")} = ${laenge("CD")} (Voraussetzung)`, "Über [CD] sagt die Voraussetzung nichts."]]],
    [`${laenge("AD")} = ${laenge("BD")} (D ist die Mitte)`, [[`${laenge("AD")} = ${laenge("CD")} (D ist die Mitte)`, "D ist die Mitte von [AB], nicht von einer Strecke mit C."], [`${laenge("AD")} = ${laenge("AB")} (D ist die Mitte)`, "[AD] ist nur die Hälfte von [AB]."], [`${laenge("CD")} = ${laenge("BD")} (D ist die Mitte)`, "D halbiert [AB]."]]],
    ["[CD] gehört zu beiden Dreiecken", [["[AB] gehört zu beiden Dreiecken", "[AB] ist keine Seite der Teildreiecke ADC und BDC."], ["[AC] gehört zu beiden Dreiecken", "[AC] gehört nur zum Dreieck ADC."], ["[BC] gehört zu beiden Dreiecken", "[BC] gehört nur zum Dreieck BDC."]]],
    ["ADC und BDC sind kongruent (SSS)", [["ADC und BDC sind kongruent (WSW)", "Bekannt sind drei Paare gleich langer Seiten."], ["ADC und BDC sind kongruent (SWS)", "Bekannt sind drei Seiten, kein Winkel."], ["ADC und ABC sind kongruent (SSS)", "Verglichen werden die beiden Teildreiecke."]]],
    ["Also gilt α = β"]] },
  { satz: "M halbiert die Strecken [AC] und [BD]. Zeige: [AB] und [CD] sind gleich lang.", schritte: [
    [`${laenge("AM")} = ${laenge("CM")} (Voraussetzung)`, [[`${laenge("AM")} = ${laenge("BM")} (Voraussetzung)`, "M halbiert [AC]. Über [AM] und [BM] ist nichts bekannt."], [`${laenge("AB")} = ${laenge("CD")} (Voraussetzung)`, "Das soll erst gezeigt werden."], [`${laenge("AM")} = ${laenge("AC")} (Voraussetzung)`, "[AM] ist nur die Hälfte von [AC]."]]],
    [`${laenge("BM")} = ${laenge("DM")} (Voraussetzung)`, [[`${laenge("BM")} = ${laenge("CM")} (Voraussetzung)`, "M halbiert [BD]. Über [BM] und [CM] ist nichts bekannt."], [`${laenge("BM")} = ${laenge("BD")} (Voraussetzung)`, "[BM] ist nur die Hälfte von [BD]."], [`${laenge("AB")} = ${laenge("CD")} (Voraussetzung)`, "Das soll erst gezeigt werden."]]],
    ["∠AMB = ∠CMD (Scheitelwinkel)", [["∠AMB = ∠BMC (Scheitelwinkel)", "Das sind Nebenwinkel, keine Scheitelwinkel."], ["∠AMB = ∠CMD (Stufenwinkel)", "Die Winkel liegen sich am Schnittpunkt M gegenüber."], ["∠ABM = ∠CMD (Scheitelwinkel)", "Scheitelwinkel haben denselben Scheitel, hier M."]]],
    ["ABM und CDM sind kongruent (SWS)", [["ABM und CDM sind kongruent (SSS)", "Die dritte Seite ist noch nicht bekannt, dafür der Winkel bei M."], ["ABM und CDM sind kongruent (WSW)", "Bekannt sind zwei Seiten und der eingeschlossene Winkel."], ["ABM und BCM sind kongruent (SWS)", "Die Winkel bei M gehören zu den Dreiecken ABM und CDM."]]],
    [`Also gilt ${laenge("AB")} = ${laenge("CD")}`]] },
  { satz: "ABCD ist ein Parallelogramm mit der Diagonalen [AC]. Zeige: [AB] und [CD] sind gleich lang.", schritte: [
    ["[AC] gehört zu beiden Dreiecken", [["[BD] gehört zu beiden Dreiecken", "Die Diagonale [AC] zerlegt das Parallelogramm."], ["[AB] gehört zu beiden Dreiecken", "[AB] gehört nur zum Dreieck ABC."], ["[CD] gehört zu beiden Dreiecken", "[CD] gehört nur zum Dreieck CDA."]]],
    ["∠BAC = ∠DCA (Wechselwinkel, AB ∥ CD)", [["∠BAC = ∠DCA (Scheitelwinkel)", "Die Winkel haben verschiedene Scheitel, A und C."], ["∠BAC = ∠DAC (Wechselwinkel)", "Beide Winkel liegen bei A. Wechselwinkel liegen an verschiedenen Parallelen."], ["∠BAC = ∠ABC (Wechselwinkel)", "Wechselwinkel liegen an derselben schneidenden Geraden, hier AC."]]],
    ["∠ACB = ∠CAD (Wechselwinkel, BC ∥ AD)", [["∠ACB = ∠CAD (Nebenwinkel)", "Nebenwinkel haben denselben Scheitel und ergeben zusammen 180°."], ["∠ACB = ∠ACD (Wechselwinkel)", "Beide Winkel liegen bei C."], ["∠ACB = ∠ABC (Wechselwinkel)", "Wechselwinkel liegen an derselben schneidenden Geraden, hier AC."]]],
    ["ABC und CDA sind kongruent (WSW)", [["ABC und CDA sind kongruent (SSS)", "Bekannt sind eine Seite und zwei Winkel."], ["ABC und CDA sind kongruent (SWS)", "Bekannt sind eine Seite und die beiden anliegenden Winkel."], ["ABC und BCD sind kongruent (WSW)", "Die Diagonale [AC] trennt die Dreiecke ABC und CDA."]]],
    [`Also gilt ${laenge("AB")} = ${laenge("CD")}`]] },
];
const beweisen = {
  1() {
    const [v, b] = aus(AUSSAGEN), suchV = Math.random() < 0.5, fremd = mischen(AUSSAGEN.filter((x) => x[0] !== v))[0];
    return auswahl({
      auftrag: `Wie lautet die ${suchV ? "Voraussetzung" : "Behauptung"}?`, frage: `Wenn ${v}, dann gilt, dass ${b}.`, daten: String(suchV),
      richtig: suchV ? `Es gilt, dass ${v}` : `Es gilt, dass ${b}`, hoechstens: 2,
      falsch: [[suchV ? `Es gilt, dass ${b}` : `Es gilt, dass ${v}`, suchV ? "Das steht nach „dann“ und soll gezeigt werden. Es ist die Behauptung." : "Das steht nach „wenn“ und ist gegeben. Es ist die Voraussetzung."], [`Es gilt, dass ${fremd[suchV ? 0 : 1]}`, "Davon ist in diesem Satz keine Rede."]],
      tipps: ["Was ist gegeben? Was soll gezeigt werden?", REGEL_BEWEIS, "Wenn eine Zahl durch 6 teilbar ist, dann ist sie gerade. Voraussetzung: Die Zahl ist durch 6 teilbar. Behauptung: Sie ist gerade"],
    });
  },
  2() {
    const [frage, richtig] = aus(GRUENDE);
    return auswahl({
      auftrag: "Welche Begründung passt?", frage, richtig, falsch: GRUENDE.filter((g) => g[1] !== richtig).map((g) => [g[1], "Lies die Feststellung noch einmal: Was ist gegeben, und was folgt daraus?"]),
      tipps: ["Worum geht es: um Winkel an Geraden, um ein Dreieck, um einen Kreis oder um zwei Dreiecke?", "Scheitelwinkel liegen sich gegenüber, Nebenwinkel ergeben 180°, Stufen- und Wechselwinkel sind an Parallelen gleich groß.", "Im Viereck sind drei Winkel bekannt, der vierte wird berechnet: Begründung ist die Winkelsumme im Viereck"],
    });
  },
  3() {
    const b = aus(BEWEISE), i = aus(b.schritte.map((s, k) => (s[1] ? k : -1)).filter((k) => k >= 0));
    return auswahl({
      auftrag: "Welcher Schritt fehlt im Beweis?", frage: b.satz, daten: `${BEWEISE.indexOf(b)}${i}`,
      zeilen: b.schritte.map((s, k) => `<span class="beweis">${k + 1}. ${k === i ? "……" : s[0]}</span>`),
      richtig: `<span class="klein">${b.schritte[i][0]}</span>`, falsch: b.schritte[i][1].map(([t, h]) => [`<span class="klein">${t}</span>`, h]),
      tipps: ["Mache eine Skizze. Was braucht der Schritt nach der Lücke?", `${REGEL_BEWEIS} ${REGEL_SATZ}`, "Vor dem Schritt „kongruent nach SSS“ müssen drei Paare gleich langer Seiten stehen. Fehlt eines, gehört es in die Lücke"],
    });
  },
};

// ---------- Fernkampf: Vermessen ----------
const MASSSTAEBE = [100, 200, 250, 500, 1000, 2000, 5000];
const SITUATIONEN = [
  [(a, b, l) => `Von zwei Punkten A und B am Ufer, ${l} m voneinander entfernt, wird ein Baum C angepeilt: α = ${a}°, β = ${b}°. Wie weit ist er von A entfernt?`, "WSW"],
  [(a, b, l) => `Zwischen A und B liegt ein Teich. Von C aus sind es ${l} m bis A und ${l + 12} m bis B, γ = ${a}°. Wie weit sind A und B voneinander entfernt?`, "SWS"],
  [(a, b, l) => `Ein dreieckiges Segel hat Seiten von ${l / 10 + 3} m, ${l / 10 + 4} m und ${l / 10 + 5} m Länge. Wie groß ist der größte Winkel?`, "SSS"],
  [(a, b, l) => `Ein ${l} m langes Seil führt von der Spitze C eines Mastes zum Boden (Punkt A). Der Mast [BC] steht senkrecht und ist ${l - 8} m hoch. Welchen Winkel schließen Seil und Boden ein?`, "SsW"],
  [(a, b, l) => `Zwei Wege führen von einer Kreuzung C unter ${a}° auseinander. Nach ${l} m und ${l + 30} m stehen Wegweiser A und B. Wie weit sind sie voneinander entfernt?`, "SWS"],
  [(a, b, l) => `Ein Schiff C wird von zwei Leuchttürmen A und B aus gesehen, die ${l * 10} m voneinander entfernt sind. Gemessen werden α = ${a}° und β = ${b}°. Wie weit ist es bis zum Schiff?`, "WSW"],
  [(a, b, l) => `Ein dreieckiges Beet wird mit Brettern von ${l / 10 + 1} m, ${l / 10 + 1.5} m und ${l / 10 + 2} m Länge eingefasst. Welche Winkel hat es?`, "SSS"],
  [(a, b, l) => `Eine ${l / 10 + 2} m lange Leiter [AC] lehnt an einer senkrechten Wand [BC]. Unten steht A ${zahl(rund(l / 40))} m von der Wand entfernt. Wie hoch reicht sie?`, "SsW"],
];
const vermessen = {
  1() {
    const m = aus(MASSSTAEBE), x = halbe(2, 15), hin = Math.random() < 0.6, echt = rund((x * m) / 100);
    return {
      variante: hin ? "natur" : "plan",
      auftrag: hin ? "Wie lang ist die Strecke in Wirklichkeit?" : "Wie lang muss die Strecke im Plan gezeichnet werden?", frage: `Maßstab 1 : ${zahl(m)}`,
      zeilen: hin ? [`im Plan: ${cm(x)}`, "in Wirklichkeit: {0} m"] : [`in Wirklichkeit: ${zahl(echt)}\u202fm`, "im Plan: {0} cm"], loesung: [hin ? echt : x],
      fehler: hin ? [[(w) => gleich(w[0], x * m), "Das sind cm. Rechne noch in m um."], [(w) => gleich(w[0], rund(echt / 10)) || gleich(w[0], echt * 10), "Prüfe die Umrechnung: 1 m = 100 cm."], [(w) => gleich(w[0], rund(m / x)), "Multipliziere die Länge im Plan mit der Maßstabszahl."]]
        : [[(w) => gleich(w[0], rund(echt / m)), "Rechne zuerst die Meter in cm um."], [(w) => gleich(w[0], x * 10) || gleich(w[0], rund(x / 10)), "Prüfe die Umrechnung: 1 m = 100 cm."], [(w) => gleich(w[0], echt * m), "Im Plan ist die Strecke kleiner. Teile durch die Maßstabszahl."]],
      tipps: ["Was bedeutet 1 cm im Plan in Wirklichkeit?", "Maßstab 1 : n heißt: 1 cm im Plan entspricht n cm in Wirklichkeit. 100 cm = 1 m.", "Maßstab 1 : 300, 20 cm: 20 · 300 cm = 6000 cm = 60 m"],
    };
  },
  2() {
    const [text, satz] = aus(SITUATIONEN), a = ganz(7, 15) * 5, b = ganz(7, 14) * 5, l = ganz(3, 9) * 10;
    if (a === b || a + b > 150) return null;
    return einordnen({
      auftrag: "Du willst ein Dreieck im Maßstab zeichnen. Welcher Kongruenzsatz passt zu den Angaben?", frage: text(a, b, l).replace(/(\d)\.(\d)/g, "$1,$2"),
      antworten: SAETZE.map((s) => [s, SATZHINWEIS[s]]), richtig: SAETZE.indexOf(satz),
      tipps: ["Mache eine Planfigur und markiere die gegebenen Stücke. Steht etwas senkrecht?", `${REGEL_SATZ} Der rechte Winkel liegt immer der längsten Seite gegenüber.`, "Bekannt sind die Entfernungen 200 m und 300 m und der Winkel dazwischen: SWS"],
    });
  },
  3() {
    if (Math.random() < 0.5) {
      const e = ganz(8, 60), auge = aus([1.4, 1.5, 1.6, 1.7]), hoehe = rund(e + auge), suchE = Math.random() < 0.35, was = aus(["der Baum", "der Turm", "die Fahnenstange", "das Haus", "der Kirchturm"]);
      const wem = { "der Baum": "eines Baumes", "der Turm": "eines Turmes", "die Fahnenstange": "einer Fahnenstange", "das Haus": "eines Hauses", "der Kirchturm": "eines Kirchturms" }[was];
      return {
        variante: suchE ? "abstand" : "hoehe",
        auftrag: suchE ? `Du siehst die Spitze ${wem} unter einem Höhenwinkel von 45°. Wie weit stehst du entfernt?` : `Du siehst die Spitze ${wem} unter einem Höhenwinkel von 45°. Wie hoch ist ${was}?`,
        zeilen: [suchE ? `Höhe: ${zahl(hoehe)}\u202fm` : `Entfernung: ${zahl(e)}\u202fm`, `Augenhöhe: ${zahl(auge)}\u202fm`, suchE ? "Entfernung: {0} m" : "Höhe: {0} m"], loesung: [suchE ? e : hoehe],
        fehler: [[(w) => gleich(w[0], suchE ? hoehe : e), "Denke an die Augenhöhe. Gemessen wird nicht vom Boden aus."], [(w) => gleich(w[0], rund(suchE ? hoehe + auge : e - auge)), "Die Augenhöhe gehört auf die andere Seite: Die Spitze liegt höher als dein Auge."], [(w) => gleich(w[0], rund((suchE ? hoehe : e) / 2)), "Bei 45° ist das Dreieck gleichschenklig. Die beiden Katheten sind gleich lang."]],
        tipps: ["Wie groß ist der dritte Winkel im rechtwinkligen Dreieck mit 45°?", "90° und 45° ergeben als dritten Winkel 45°. Das Dreieck ist gleichschenklig: Entfernung und Höhe über dem Auge sind gleich lang.", "Entfernung 100 m, Augenhöhe 1,80 m: Höhe = 100 m + 1,80 m = 101,80 m"],
      };
    }
    const m = aus([200, 250, 500, 1000]), x = ganz(20, 95) / 10, auge = aus([1.4, 1.5, 1.6, 1.7]), h = rund((x * m) / 100), g = rund(h + auge);
    return {
      variante: "zeichnung",
      auftrag: "Du hast einen Turm angepeilt und das Dreieck gezeichnet. In der Zeichnung liegt die Spitze über deiner Augenhöhe. Wie hoch ist der Turm?", frage: `Maßstab 1 : ${zahl(m)}, Augenhöhe ${zahl(auge)} m`,
      zeilen: [`gezeichnet: ${cm(x)}`, "Turm: {0} m"], loesung: [g],
      fehler: [[(w) => gleich(w[0], h), "Das ist die Höhe über deinem Auge. Die Augenhöhe kommt noch dazu."], [(w) => gleich(w[0], rund(x * m + auge)), "Rechne die cm zuerst in m um."], [(w) => gleich(w[0], rund(h - auge)), "Die Augenhöhe wird addiert, denn die Spitze liegt über deinem Auge."], [(w) => gleich(w[0], rund(x + auge)), "Beachte den Maßstab."]],
      tipps: ["Wie viele Meter sind die gezeichneten cm in Wirklichkeit? Was fehlt dann noch bis zum Boden?", "Rechne mit dem Maßstab in cm, dann in m um. Addiere zum Schluss die Augenhöhe.", "1 : 300, 10 cm, Augenhöhe 1,80 m: 10 · 300 cm = 30 m, 30 m + 1,80 m = 31,80 m"],
    };
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Dreiecksungleichung", ungleichung],
  steinbruch: ["Seiten und Winkel", gegenueber],
  feld: ["Gleichschenklige Dreiecke", dreiecksarten],
  muehle: ["Kongruenzsätze", kongruenz],
  baeckerei: ["Dreiecke konstruieren", konstruieren],
  turm: ["Kongruente Dreiecke", vergleichen],
  wache: ["Begründen und Beweisen", beweisen],
  werfer: ["Vermessen", vermessen],
});
export const typenFuer = () => TYPEN;
