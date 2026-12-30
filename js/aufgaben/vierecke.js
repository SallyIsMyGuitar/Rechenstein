// Aufgabenvorlagen zu den Lernbereichen „Vierecke“ (Klasse 8, WPFG I) und „Dreiecke und Vierecke“ (Klasse 8, WPFG II/III).
// Die Aufgaben zu Dreiecken stammen aus dreiecke.js: In WPFG I gehören sie zur Klasse 7, in WPFG II/III zur Klasse 8.
import { ganz, aus, mischen, zahl, punkt } from "./satz.js";
import { auswahl, bei, einordnen, halb, nichtNull, passend, rund, themaTypen } from "./vorlagen.js";
import { ecken, figur, gitter } from "./zeichnung.js";
import { abstand, ausWinkeln, blatt, minus, plus } from "./skizze.js";
import { gegenueber, kongruenz, konstruieren, ungleichung } from "./dreiecke.js";

const cm = (n) => `${zahl(n)}\u202fcm`;
const halbe = (a, b) => ganz(2 * a, 2 * b) / 2;
const imFeld = (...orte) => orte.flat().every((n) => Math.abs(n) <= 5);
const NAMEN = ["Trapez", "Drachenviereck", "Parallelogramm", "Raute", "Rechteck", "Quadrat"];
const jedes = (n) => (n === "Raute" ? "Jede Raute" : `Jedes ${n}`), injedem = (n) => (n === "Raute" ? "In jeder Raute" : `In jedem ${n}`), ein = (n) => (n === "Raute" ? "eine Raute" : `ein ${n}`);
// Haus der Vierecke: Welche Vierecke sind besondere Formen von welchen?
const IST = { Quadrat: ["Rechteck", "Raute", "Parallelogramm", "Drachenviereck", "Trapez"], Rechteck: ["Parallelogramm", "Trapez"], Raute: ["Parallelogramm", "Drachenviereck", "Trapez"], Parallelogramm: ["Trapez"], Drachenviereck: [], Trapez: [] };
const HAUS = "Quadrate sind besondere Rechtecke und besondere Rauten. Rechtecke und Rauten sind besondere Parallelogramme. Rauten sind auch besondere Drachenvierecke.";
// Eigenschaft und die Vierecke, bei denen sie immer gilt
const EIG = [
  ["sind beide Paare gegenüberliegender Seiten parallel", ["Parallelogramm", "Raute", "Rechteck", "Quadrat"]],
  ["sind alle vier Seiten gleich lang", ["Raute", "Quadrat"]],
  ["sind alle vier Winkel 90° groß", ["Rechteck", "Quadrat"]],
  ["halbieren sich die Diagonalen gegenseitig", ["Parallelogramm", "Raute", "Rechteck", "Quadrat"]],
  ["stehen die Diagonalen aufeinander senkrecht", ["Drachenviereck", "Raute", "Quadrat"]],
  ["sind die Diagonalen gleich lang", ["Rechteck", "Quadrat"]],
  ["ist eine Diagonale Symmetrieachse", ["Drachenviereck", "Raute", "Quadrat"]],
  ["sind gegenüberliegende Winkel gleich groß", ["Parallelogramm", "Raute", "Rechteck", "Quadrat"]],
];

// ---------- Vierecke erkennen ----------
const REGEL_ERKENNEN = "Trapez: zwei parallele Seiten. Parallelogramm: beide Paare parallel. Raute: vier gleich lange Seiten. Rechteck: vier rechte Winkel. Quadrat: beides. Drachenviereck: Eine Diagonale ist Symmetrieachse.";
const FORM = {
  Quadrat: () => { const [a, b] = [ganz(1, 4), ganz(0, 3)]; return [[0, 0], [a, b], [a - b, a + b], [-b, a]]; },
  Rechteck: () => { const [a, b] = aus([[1, 1], [2, 1], [1, 2], [1, 0], [0, 1]]), k = ganz(1, 3), l = ganz(1, 6); return k === l ? null : [[0, 0], [a * l, b * l], [a * l - b * k, b * l + a * k], [-b * k, a * k]]; },
  Raute: () => { const [a, b] = aus([[3, 1], [4, 1], [4, 2], [3, 2], [4, 3], [5, 2]]), v = aus([[b, a], [-a, b]]); return v[0] < 0 ? [[0, 0], [a, b], [0, 2 * b], v] : [[0, 0], [a, b], [a + b, a + b], v]; },
  Parallelogramm: () => { const a = ganz(3, 6), b = ganz(-1, 1), c = nichtNull(-2, 3), d = ganz(2, 5); return a * c + b * d === 0 || a * a + b * b === c * c + d * d ? null : [[0, 0], [a, b], [a + c, b + d], [c, d]]; },
  Drachenviereck: () => { const w = ganz(1, 4), h = ganz(1, 3), l = ganz(h + 1, 6); return [[0, 0], [w, h], [0, h + l], [-w, h]]; },
  Trapez: () => { const a = ganz(5, 9), s = ganz(-1, 3), c = ganz(2, 5), h = ganz(2, 5); return a === c || s < 0 && s + c > a ? null : [[0, 0], [a, 0], [s + c, h], [s, h]]; },
};
function gezeichnet(name) {
  return passend(() => {
    let o = FORM[name]();
    if (!o) return null;
    if (Math.random() < 0.5) o = o.map(([x, y]) => [-y, x]);
    const xs = o.map((p) => p[0]), ys = o.map((p) => p[1]), m = [Math.round((Math.min(...xs) + Math.max(...xs)) / 2), Math.round((Math.min(...ys) + Math.max(...ys)) / 2)], q = o.map((p) => minus(p, m));
    return imFeld(...q) ? q : null;
  });
}
const erkennen = {
  1() {
    const n = aus(NAMEN), o = gezeichnet(n);
    return auswahl({
      auftrag: "Welches Viereck ist das? Wähle den Namen, der am genauesten passt.", daten: o.join(), bild: gitter({ figuren: [{ ecken: o }], punkte: ecken("ABCD", o) }), richtig: n,
      falsch: NAMEN.filter((x) => x !== n).map((x) => [x, IST[n].includes(x) ? `Das stimmt zwar, aber es gibt einen genaueren Namen. ${HAUS}` : "Prüfe am Gitter: Welche Seiten sind parallel, welche gleich lang, wo sind rechte Winkel?"]),
      tipps: ["Prüfe am Gitter: Sind Seiten parallel oder gleich lang? Gibt es rechte Winkel?", REGEL_ERKENNEN, "Vier gleich lange Seiten, aber keine rechten Winkel: Raute"],
    });
  },
  2() {
    const [e, l] = aus(EIG), r = aus(l), f = NAMEN.filter((n) => !l.includes(n));
    return auswahl({
      auftrag: `In welchem Viereck ${e}? Gesucht ist das Viereck, bei dem das immer gilt.`, richtig: r, falsch: f.map((n) => [n, `${injedem(n)} gilt das nicht. Zeichne ein Beispiel, das nicht noch weitere Besonderheiten hat.`]),
      frage: `Eigenschaft: ${["parallele Seiten", "Seitenlängen", "rechte Winkel", "Diagonalen halbieren sich", "Diagonalen senkrecht", "Diagonalen gleich lang", "Symmetrie", "Winkel"][EIG.findIndex((x) => x[0] === e)]}`,
      tipps: ["Skizziere jedes der Vierecke möglichst schief und prüfe die Eigenschaft.", REGEL_ERKENNEN, "Gegenüberliegende Seiten gleich lang: Das gilt in jedem Parallelogramm, aber nicht in jedem Drachenviereck"],
    });
  },
  3() {
    const [v, e, r] = aus([["Parallelogramm", "gleich langen Diagonalen", "Rechteck"], ["Parallelogramm", "aufeinander senkrechten Diagonalen", "Raute"], ["Parallelogramm", "einem rechten Winkel", "Rechteck"], ["Parallelogramm", "zwei gleich langen benachbarten Seiten", "Raute"], ["Raute", "einem rechten Winkel", "Quadrat"], ["Raute", "gleich langen Diagonalen", "Quadrat"], ["Rechteck", "zwei gleich langen benachbarten Seiten", "Quadrat"], ["Rechteck", "aufeinander senkrechten Diagonalen", "Quadrat"], ["Drachenviereck", "vier gleich langen Seiten", "Raute"], ["Drachenviereck", "Diagonalen, die sich gegenseitig halbieren,", "Raute"], ["Drachenviereck", "vier rechten Winkeln", "Quadrat"], ["Trapez", "zwei Paaren paralleler Seiten", "Parallelogramm"], ["Trapez", "vier rechten Winkeln", "Rechteck"], ["Trapez", "vier gleich langen Seiten", "Raute"]]);
    return auswahl({
      auftrag: "Welches besondere Viereck ist das auf jeden Fall?", frage: `Ein Viereck ist ${ein(v)} mit ${e.replace(/,$/, "")}.`, richtig: r,
      falsch: ["Parallelogramm", "Raute", "Rechteck", "Quadrat", "Drachenviereck"].filter((n) => n !== r && n !== v).map((n) => [n, IST[n].includes(r) ? "Dafür fehlt noch eine Eigenschaft. Es kann so sein, muss aber nicht." : IST[r].includes(n) ? "Das stimmt zwar, aber es gibt einen genaueren Namen." : "Skizziere ein Beispiel und prüfe Seiten und Winkel."]),
      tipps: ["Skizziere zuerst das Viereck und baue dann die zusätzliche Eigenschaft ein.", REGEL_ERKENNEN, "Drachenviereck mit gleich langen Diagonalen: Das muss kein besonderes Viereck sein. Prüfe also immer an einer Skizze"],
    });
  },
};

// ---------- Haus der Vierecke ----------
const haus = {
  1() {
    const [a, b] = mischen(NAMEN).slice(0, 2), wahr = IST[a].includes(b), umgekehrt = IST[b].includes(a);
    if (!wahr && !umgekehrt && Math.random() < 0.6) return null;
    const grund = wahr ? `${jedes(a)} hat alle Eigenschaften, die ${ein(b)} haben muss.` : umgekehrt ? `Umgekehrt stimmt es: ${jedes(b)} ist ${ein(a)}.` : `Es gibt Beispiele, bei denen das nicht gilt. ${HAUS}`;
    return einordnen({
      variante: wahr ? "wahr" : "falsch", auftrag: "Ist die Aussage wahr oder falsch?", frage: `${jedes(a)} ist ${ein(b)}.`, antworten: [["wahr", grund], ["falsch", grund]], richtig: wahr ? 0 : 1,
      tipps: [`Welche Eigenschaften muss ${ein(b)} haben? Sind sie hier immer erfüllt?`, HAUS, "„Jedes gleichseitige Dreieck ist gleichschenklig“ ist wahr, die Umkehrung ist falsch"],
    });
  },
  2() {
    const paare = NAMEN.flatMap((a) => NAMEN.filter((b) => b !== a).map((b) => [a, b])), text = ([a, b]) => `${jedes(a)} ist ${ein(b)}`, r = aus(paare.filter(([a, b]) => IST[a].includes(b))), such = Math.random() < 0.5;
    const f = paare.filter(([a, b]) => !IST[a].includes(b));
    if (such) return auswahl({
      variante: "wahr", auftrag: "Welche Aussage ist wahr?", richtig: text(r), falsch: mischen(f).slice(0, 4).map((p) => [text(p), IST[p[1]].includes(p[0]) ? `Nur die Umkehrung stimmt: ${text([p[1], p[0]])}.` : "Dafür gibt es Gegenbeispiele. Skizziere eines."]),
      tipps: ["Prüfe jede Aussage an einer möglichst schiefen Skizze.", HAUS, "„Jedes gleichseitige Dreieck ist gleichschenklig“ ist wahr, die Umkehrung ist falsch"],
    });
    const w = aus(f.filter(([a, b]) => IST[b].includes(a)));
    return auswahl({
      variante: "falsch", auftrag: "Welche Aussage ist falsch?", richtig: text(w), falsch: mischen(paare.filter(([a, b]) => IST[a].includes(b))).slice(0, 4).map((p) => [text(p), `Das stimmt. ${jedes(p[0])} hat alle Eigenschaften, die ${ein(p[1])} haben muss.`]),
      tipps: ["Suche zu jeder Aussage ein Gegenbeispiel.", HAUS, "„Jedes gleichschenklige Dreieck ist gleichseitig“ ist falsch: Seiten 7 cm, 7 cm, 3 cm"],
    });
  },
  3() {
    const wahr = [], falsch = [];
    for (const [e, l] of EIG) for (const n of NAMEN) (l.includes(n) ? wahr : falsch).push(`${injedem(n)} ${e}`);
    return auswahl({
      auftrag: "Welche Aussage ist wahr?", richtig: aus(wahr), falsch: mischen(falsch).slice(0, 4).map((t) => [t, "Das gilt nur in besonderen Fällen, nicht immer. Skizziere ein Gegenbeispiel."]),
      tipps: ["Prüfe jede Aussage an einer Skizze. Ein einziges Gegenbeispiel reicht, um sie zu widerlegen.", `${REGEL_ERKENNEN} ${HAUS}`, "„In jedem Trapez sind die Schenkel gleich lang“ ist falsch, das gilt nur im gleichschenkligen Trapez"],
    });
  },
};

// ---------- Winkel in Vierecken ----------
const G = ["α", "β", "γ", "δ"];
const SUMME4 = "Im Viereck ergeben die Innenwinkel zusammen 360°.";
const REGEL_PAR = `Im Parallelogramm sind gegenüberliegende Winkel gleich groß, benachbarte ergeben zusammen 180°. ${SUMME4}`;
const REGEL_TRAP = `Ist [AB] ∥ [CD], gilt α + δ = 180° und β + γ = 180°. ${SUMME4}`;
const REGEL_DRACHE = `Ist AC Symmetrieachse, gilt β = δ. Die Achse halbiert α und γ. ${SUMME4}`;
const texte = (w, gegeben) => w.map((n, i) => (gegeben.includes(i) ? `${zahl(n)}°` : G[i]));
const markiert = (gegeben) => G.map((_, i) => (gegeben.includes(i) ? "" : "gesucht"));
// Drachenviereck mit der Symmetrieachse AC
function drache(alpha, gamma, { text = [], achse = false } = {}) {
  const [A, C, D] = ausWinkeln(alpha / 2, gamma / 2), o = [A, [D[0], -D[1]], C, D], B = blatt(o, { hoehe: 226, rand: 28 }).vieleck(o);
  if (achse) B.linie(A, C, "hilfslinie");
  o.forEach((p, i) => { B.punkt(p, "ABCD"[i], [[-1, 0], [0, -1], [1, 0], [0, 1]][i]); if (text[i]) B.winkel(p, o[(i + 1) % 4], o[(i + 3) % 4], text[i], text[i].endsWith("°") ? "" : "gesucht", 22); });
  B.striche(o[0], o[1], 1).striche(o[3], o[0], 1).striche(o[1], o[2], 2).striche(o[2], o[3], 2);
  return B.bild(`Drachenviereck ABCD mit der Symmetrieachse AC, Winkel ${text.filter(Boolean).join(", ")}`);
}
const winkelPar = {
  1() {
    const i = ganz(0, 3), a = ganz(35, 145), w = [0, 1, 2, 3].map((k) => ((k - i) % 2 ? 180 - a : a)), [n, g] = [(i + 1) % 4, (i + 2) % 4];
    if (Math.abs(a - 90) < 6) return null;
    return {
      auftrag: `Berechne ${G[n]} und ${G[g]} im Parallelogramm ABCD.`, daten: w.join() + i, bild: figur({ winkel: w, texte: texte(w, [i]).map((t, k) => ([i, n, g].includes(k) ? t : null)), klassen: markiert([i]) }), zeilen: [`${G[n]} = {0}°`, `${G[g]} = {1}°`], loesung: [180 - a, a],
      fehler: [bei([a, 180 - a], "Du hast die beiden vertauscht. Gegenüberliegende Winkel sind gleich groß."), bei([360 - a, null], "Benachbarte Winkel ergeben zusammen 180°, nicht 360°."), bei([Math.abs(90 - a), null], "Benachbarte Winkel ergeben zusammen 180°, nicht 90°."), halb(1, [180 - a, a], `${G[g]} stimmt. Benachbarte Winkel ergeben zusammen 180°.`), halb(0, [180 - a, a], `${G[n]} stimmt. ${G[g]} liegt dem gegebenen Winkel gegenüber.`)],
      tipps: ["Welcher Winkel liegt gegenüber, welcher daneben?", REGEL_PAR, "Gegeben 20°: gegenüber 20°, daneben 180° − 20° = 160°"],
    };
  },
  2() {
    const a = ganz(40, 88), b = ganz(35, 88), w = [a, b, 180 - b, 180 - a];
    if (Math.abs(a - b) < 5) return null;
    return {
      auftrag: "Berechne γ und δ im Trapez ABCD.", daten: w.join(), bild: figur({ winkel: w, texte: texte(w, [0, 1]), klassen: markiert([0, 1]) }), zeilen: ['<span class="klein">[AB] ∥ [CD]</span>', "γ = {0}°", "δ = {1}°"], loesung: [180 - b, 180 - a],
      fehler: [bei([180 - a, 180 - b], "Du hast die Paare vertauscht. An jedem Schenkel ergeben die beiden Winkel 180°."), bei([a, b], "Im Trapez sind gegenüberliegende Winkel im Allgemeinen nicht gleich groß."), bei([b, a], "Die beiden Winkel an einem Schenkel sind nicht gleich groß, sie ergeben zusammen 180°."), halb(0, [180 - b, 180 - a], "γ stimmt. δ und α liegen am selben Schenkel."), halb(1, [180 - b, 180 - a], "δ stimmt. γ und β liegen am selben Schenkel.")],
      tipps: ["Welche beiden Winkel liegen am selben Schenkel?", REGEL_TRAP, "α = 20°, β = 30°: γ = 180° − 30° = 150°, δ = 180° − 20° = 160°"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const k = aus([2, 3, 4, 5, 8]), x = 180 / (k + 1);
      return {
        variante: "vielfach", auftrag: "Berechne α und β.", frage: `Im Parallelogramm ABCD ist β ${k}-mal so groß wie α.`, zeilen: ["α = {0}°", "β = {1}°"], loesung: [x, 180 - x],
        fehler: [bei([180 - x, x], "Du hast α und β vertauscht."), bei([rund(180 / k), null], `α und das ${k}-Fache von α ergeben zusammen 180°. Das sind ${k + 1} Teile.`), bei([360 / (k + 1), null], "Benachbarte Winkel ergeben zusammen 180°, nicht 360°."), halb(0, [x, 180 - x], "α stimmt. Berechne damit β.")],
        tipps: ["Nenne α = x. Wie groß ist dann β?", REGEL_PAR, "9-mal so groß: x + 9x = 180°; x = 18°; der andere Winkel hat 162°"],
      };
    }
    const d = 2 * ganz(5, 50), x = (180 - d) / 2;
    return {
      variante: "unterschied", auftrag: "Berechne α und δ.", frage: `Im Trapez ABCD mit [AB] ∥ [CD] ist δ um ${d}° größer als α.`, zeilen: ["α = {0}°", "δ = {1}°"], loesung: [x, x + d],
      fehler: [bei([x + d, x], "Du hast α und δ vertauscht."), bei([180 - d, null], "Halbiere noch: Das ist 2 · α."), bei([(360 - d) / 2, null], "Die Winkel am selben Schenkel ergeben zusammen 180°, nicht 360°."), halb(0, [x, x + d], "α stimmt. Berechne damit δ.")],
      tipps: ["Nenne α = x. Wie groß ist dann δ?", REGEL_TRAP, "um 140° größer: x + x + 140° = 180°; x = 20°; δ = 160°"],
    };
  },
};
const winkelDrache = {
  1() {
    const a = 2 * ganz(20, 60), c = 2 * ganz(12, 50), b = (360 - a - c) / 2;
    if (b > 155 || a === c || b === a || b === c) return null;
    return {
      auftrag: "Berechne β und δ im Drachenviereck mit der Symmetrieachse AC.", daten: [a, c].join(), bild: drache(a, c, { text: [`${a}°`, "β", `${c}°`, "δ"] }), zeilen: ["β = {0}°", "δ = {1}°"], loesung: [b, b],
      fehler: [bei([360 - a - c, null], "Das ist β + δ. Beide sind gleich groß, also halbiere noch."), bei([a, c], "Gleich groß sind die Winkel, die sich beim Falten an der Achse decken."), bei([(180 - a - c) / 2, null], "Im Viereck ist die Winkelsumme 360°, nicht 180°."), [(w) => w[0] !== w[1], "β und δ liegen symmetrisch zur Achse. Sie sind gleich groß."]],
      tipps: ["Welche Winkel decken sich, wenn du an der Achse AC faltest?", REGEL_DRACHE, "α = 160°, γ = 20°: β + δ = 180°, also β = δ = 90°"],
    };
  },
  2() {
    const a = 2 * ganz(20, 60), c = 2 * ganz(12, 50), b = (360 - a - c) / 2, suchA = Math.random() < 0.5, [g, s] = suchA ? [c, a] : [a, c];
    if (b > 155 || a === c || s === b || g === b) return null;
    return {
      variante: suchA ? "alpha" : "gamma", auftrag: `Berechne ${suchA ? "α" : "γ"} im Drachenviereck mit der Symmetrieachse AC.`, daten: [a, c, suchA].join(), bild: drache(a, c, { text: [suchA ? "α" : `${a}°`, `${b}°`, suchA ? `${c}°` : "γ", null] }), zeilen: [`${suchA ? "α" : "γ"} = {0}°`], loesung: [s],
      fehler: [bei([360 - g - b], "δ fehlt noch. δ ist so groß wie β."), bei([g], "Symmetrisch liegen β und δ, nicht α und γ."), bei([180 - b], "Das gilt im Parallelogramm, nicht im Drachenviereck."), bei([s / 2], "Das ist nur die Hälfte bis zur Achse.")],
      tipps: ["Wie groß ist δ?", REGEL_DRACHE, "β = 100°, α = 140°: γ = 360° − 2 · 100° − 140° = 20°"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const h = ganz(15, 40), a = 2 * h;
      if (h === 30) return null;
      return {
        variante: "raute", auftrag: "Berechne ∠ABD und β.", frage: `In der Raute ABCD schließen die Seite [AB] und die Diagonale [AC] einen Winkel von ${h}° ein.`, zeilen: ["∠ABD = {0}°", "β = {1}°"], loesung: [90 - h, 180 - a],
        fehler: [bei([180 - a, 90 - h], "Du hast die beiden vertauscht. [BD] halbiert β."), bei([h, null], "Das Dreieck aus A, B und dem Diagonalenschnittpunkt ist rechtwinklig. Die beiden anderen Winkel ergeben 90°."), bei([90 - h, 180 - h], "∠ABD stimmt. α ist doppelt so groß wie der gegebene Winkel."), halb(0, [90 - h, 180 - a], "∠ABD stimmt. Die Diagonale halbiert β.")],
        tipps: ["Unter welchem Winkel schneiden sich die Diagonalen der Raute?", "In der Raute stehen die Diagonalen aufeinander senkrecht und halbieren die Winkel.", "∠BAC = 10°: ∠ABD = 90° − 10° = 80°, β = 2 · 80° = 160°"],
      };
    }
    const h = ganz(20, 60), k = ganz(12, 45), b = 180 - h - k;
    if (h === k || b > 150 || b === h || b === k) return null;
    return {
      variante: "achse", auftrag: "Berechne β im Drachenviereck mit der Symmetrieachse AC.", frage: `Die Diagonale [AC] bildet mit [AB] den Winkel ${h}° und mit [BC] den Winkel ${k}°.`, daten: [h, k].join(), bild: drache(2 * h, 2 * k, { text: [null, "β", null, null], achse: true }), zeilen: ["β = {0}°"], loesung: [b],
      fehler: [bei([360 - 2 * h - 2 * k], "Das ist β + δ zusammen."), bei([360 - h - k], "Im Dreieck ABC ist die Winkelsumme 180°."), bei([h + k], "Ergänze noch auf 180°.")],
      tipps: ["In welchem Dreieck liegen die beiden gegebenen Winkel und β?", `Die Achse zerlegt das Drachenviereck in zwei kongruente Dreiecke. ${REGEL_DRACHE}`, "Winkel 10° und 65° mit der Achse: β = 180° − 10° − 65° = 105°"],
    };
  },
};
const winkelBeide = { 1: () => aus([winkelPar, winkelDrache])[1](), 2: () => aus([winkelPar, winkelDrache])[2](), 3: () => aus([winkelPar, winkelDrache])[3]() };

// ---------- Vierecke konstruieren ----------
const GENUEGT = [
  ["ein Quadrat", "die Länge einer Seite", [["die Größe eines Winkels", "Alle Winkel haben 90°. Über die Größe des Quadrats sagt das nichts."], ["die Anzahl der Symmetrieachsen", "Jedes Quadrat hat vier Symmetrieachsen."], ["dass die Diagonalen gleich lang sind", "Das gilt in jedem Quadrat."]]],
  ["ein Rechteck", "die Längen zweier benachbarter Seiten", [["die Länge einer Seite", "Die andere Seite könnte noch beliebig lang sein."], ["die Länge einer Diagonale", "Zu einer Diagonale gibt es viele verschieden breite Rechtecke."], ["alle vier Winkelmaße", "Alle Winkel haben 90°. Die Seitenlängen fehlen."]]],
  ["eine Raute", "die Längen beider Diagonalen", [["die Länge einer Seite", "Die Raute könnte noch verschieden stark geneigt sein."], ["zwei benachbarte Winkelmaße", "Die Form liegt fest, die Größe nicht."], ["die Längen aller vier Seiten", "Alle Seiten sind gleich lang. Die Raute könnte noch verschieden stark geneigt sein."]]],
  ["eine Raute", "die Länge einer Seite und ein Winkelmaß", [["alle vier Winkelmaße", "Die Form liegt fest, die Größe nicht."], ["die Länge einer Diagonale", "Die andere Diagonale könnte noch beliebig lang sein."], ["die Länge einer Seite", "Die Raute könnte noch verschieden stark geneigt sein."]]],
  ["ein Parallelogramm", "die Längen zweier benachbarter Seiten und der Winkel dazwischen", [["die Längen aller vier Seiten", "Mit Gelenken an den Ecken ließe es sich noch verschieben."], ["die Längen beider Diagonalen", "Der Winkel zwischen den Diagonalen fehlt noch."], ["alle vier Winkelmaße", "Über die Seitenlängen sagt das nichts."]]],
  ["ein Drachenviereck", "die Längen zweier verschiedener Seiten und der Diagonale auf der Symmetrieachse", [["die Längen beider Diagonalen", "Es fehlt, wo die Diagonalen sich schneiden."], ["die Längen aller vier Seiten", "Mit Gelenken an den Ecken ließe es sich noch bewegen."], ["alle vier Winkelmaße", "Über die Größe sagt das nichts."]]],
];
// Schritte: [richtiger Text, falscher Text, Grund]
const PLAENE = [
  () => { const a = halbe(5, 9), d = halbe(3, 6), w = ganz(40, 80); return a === d ? null : ["Parallelogramm ABCD", `a = ${cm(a)}, d = ${cm(d)}, α = ${w}°`, [[`Zeichne [AB] mit der Länge ${cm(a)}.`, `Zeichne [AC] mit der Länge ${cm(a)}.`, "a ist die Seite [AB]."], [`Trage in A an [AB] den Winkel ${w}° an.`, `Trage in B an [AB] den Winkel ${w}° an.`, "α liegt bei A."], [`Zeichne den Kreis um A mit r = ${cm(d)}. Er schneidet den freien Schenkel in D.`, `Zeichne den Kreis um B mit r = ${cm(d)}. Er schneidet den freien Schenkel in D.`, "d ist die Seite [AD]. Der Kreis gehört um A."], ["Zeichne durch D die Parallele zu AB und durch B die Parallele zu AD. Sie schneiden sich in C.", "Zeichne durch D die Senkrechte zu AB und durch B die Senkrechte zu AD. Sie schneiden sich in C.", "Gegenüberliegende Seiten sind parallel."]]]; },
  () => { const e = halbe(5, 9), a = halbe(4, 8); return a <= e / 2 + 0.5 || a === e ? null : ["Raute ABCD", `a = ${cm(a)}, [AC] = ${cm(e)}`, [[`Zeichne [AC] mit der Länge ${cm(e)}.`, `Zeichne [AC] mit der Länge ${cm(a)}.`, `${cm(a)} ist die Länge der Seiten.`], [`Zeichne den Kreis um A mit r = ${cm(a)}.`, `Zeichne den Kreis um A mit r = ${cm(e)}.`, "B und D haben von A den Abstand a."], [`Zeichne den Kreis um C mit r = ${cm(a)}.`, `Zeichne den Kreis um C mit r = ${cm(e)}.`, "In der Raute sind alle Seiten gleich lang."], ["Die Schnittpunkte der beiden Kreise sind B und D.", "Der Mittelpunkt von [AC] ist B.", "B und D haben von A und von C den Abstand a."]]]; },
  () => { const e = halbe(5, 9), f = ganz(3, 8); return e === f ? null : ["Raute ABCD", `[AC] = ${cm(e)}, [BD] = ${cm(f)}`, [[`Zeichne [AC] mit der Länge ${cm(e)}.`, `Zeichne [AB] mit der Länge ${cm(e)}.`, "[AC] ist eine Diagonale, keine Seite."], ["Zeichne die Mittelsenkrechte zu [AC]. Sie schneidet [AC] in M.", "Zeichne in A die Senkrechte zu [AC].", "Die Diagonalen halbieren sich und stehen aufeinander senkrecht."], [`Zeichne den Kreis um M mit r = ${cm(f / 2)}.`, `Zeichne den Kreis um M mit r = ${cm(f)}.`, "M halbiert auch [BD]. Der Radius ist halb so lang."], ["Die Schnittpunkte des Kreises mit der Mittelsenkrechten sind B und D.", "Die Schnittpunkte des Kreises mit [AC] sind B und D.", "B und D liegen auf der zweiten Diagonale."]]]; },
  () => { const e = halbe(6, 10), a = halbe(3, 6), b = halbe(5, 9); return a >= b || a + b <= e + 0.5 || b - a >= e || a === e || b === e ? null : ["Drachenviereck ABCD mit der Symmetrieachse AC", `a = ${cm(a)}, b = ${cm(b)}, [AC] = ${cm(e)}`, [[`Zeichne [AC] mit der Länge ${cm(e)}.`, `Zeichne [BD] mit der Länge ${cm(e)}.`, "Gegeben ist [AC]."], [`Zeichne den Kreis um A mit r = ${cm(a)}.`, `Zeichne den Kreis um A mit r = ${cm(b)}.`, "a ist die Seite [AB]. Der Kreis um A braucht den Radius a."], [`Zeichne den Kreis um C mit r = ${cm(b)}.`, `Zeichne den Kreis um C mit r = ${cm(a)}.`, "b ist die Seite [BC]. Der Kreis um C braucht den Radius b."], ["Die Schnittpunkte der beiden Kreise sind B und D.", "Der Mittelpunkt von [AC] ist B.", "B und D haben von A den Abstand a und von C den Abstand b."]]]; },
  () => { const a = halbe(3, 7), e = halbe(5, 10); return e <= a + 0.5 ? null : ["Rechteck ABCD", `a = ${cm(a)}, [AC] = ${cm(e)}`, [[`Zeichne [AB] mit der Länge ${cm(a)}.`, `Zeichne [AB] mit der Länge ${cm(e)}.`, `${cm(e)} ist die Länge der Diagonale.`], ["Zeichne in B die Senkrechte zu AB.", "Zeichne die Mittelsenkrechte zu [AB].", "Bei B liegt ein rechter Winkel."], [`Zeichne den Kreis um A mit r = ${cm(e)}. Er schneidet die Senkrechte in C.`, `Zeichne den Kreis um B mit r = ${cm(e)}. Er schneidet die Senkrechte in C.`, "Die Diagonale [AC] beginnt in A."], ["Zeichne durch C die Parallele zu AB und in A die Senkrechte zu AB. Sie schneiden sich in D.", "Zeichne durch C die Parallele zu AB und durch B die Parallele zu AC. Sie schneiden sich in D.", "D liegt über A. Auch dort ist ein rechter Winkel."]]]; },
  () => { const a = halbe(6, 10), d = halbe(2, 4), w = ganz(50, 80), v = ganz(45, 80); return w === v ? null : ["Trapez ABCD mit [AB] ∥ [CD]", `a = ${cm(a)}, d = ${cm(d)}, α = ${w}°, β = ${v}°`, [[`Zeichne [AB] mit der Länge ${cm(a)}.`, `Zeichne [AB] mit der Länge ${cm(d)}.`, "a ist die Seite [AB]."], [`Trage in A an [AB] den Winkel ${w}° und in B an [BA] den Winkel ${v}° an.`, `Trage in A an [AB] den Winkel ${v}° und in B an [BA] den Winkel ${w}° an.`, "α liegt bei A, β bei B."], [`Zeichne den Kreis um A mit r = ${cm(d)}. Er schneidet den freien Schenkel bei A in D.`, `Zeichne den Kreis um B mit r = ${cm(d)}. Er schneidet den freien Schenkel bei B in D.`, "d ist die Seite [AD]."], ["Zeichne durch D die Parallele zu AB. Sie schneidet den anderen freien Schenkel in C.", "Zeichne durch D die Senkrechte zu AB. Sie schneidet den anderen freien Schenkel in C.", "[CD] ist parallel zu [AB]."]]]; },
];
const konstruieren4 = {
  1() {
    const [v, r, f] = aus(GENUEGT);
    return auswahl({
      auftrag: "Welche Angabe genügt, um das Viereck eindeutig zu konstruieren?", frage: `Gesucht ist ${v}.`, richtig: r, falsch: f,
      tipps: ["Stell dir vor, du hast nur diese Angabe. Könntest du zwei verschiedene Vierecke zeichnen?", `Nutze, was schon durch den Namen festliegt. ${REGEL_ERKENNEN}`, "Gleichseitiges Dreieck: Eine Seitenlänge genügt, drei Winkelmaße genügen nicht"],
    });
  },
  2() {
    const [v, geg, s] = passend(aus(PLAENE)), k = ganz(1, 3);
    // Von den späteren Schritten steht nur der letzte zur Wahl. Der übernächste ließe sich oft genauso gut vorziehen.
    return auswahl({
      auftrag: "Die Konstruktion ist begonnen. Welcher Schritt passt als nächster?", frage: `${v}: ${geg}`, zeilen: s.slice(0, k).map((t, i) => `<span class="beweis">${i + 1}. ${t[0]}</span>`), richtig: `<span class="klein">${s[k][0]}</span>`,
      falsch: [[s[k][1], s[k][2]], ...s.map((t, i) => [i, t]).filter(([i]) => i === 3 && k < 3).map(([, t]) => [t[0], "Dieser Schritt kommt erst später. Dafür fehlt noch etwas."]), ...s.map((t, i) => [i, t]).filter(([i]) => i !== k).map(([, t]) => [t[1], t[2]])].slice(0, 3).map(([t, h]) => [`<span class="klein">${t}</span>`, h]),
      tipps: ["Skizziere eine Planfigur und markiere, was schon gezeichnet ist.", `Welche Angabe wurde noch nicht verwendet? ${REGEL_ERKENNEN}`, "Quadrat mit a, gezeichnet ist [AB]: Als Nächstes folgen die Senkrechten in A und B"],
    });
  },
  3() {
    const [v, geg, s] = passend(aus(PLAENE)), k = ganz(0, 3);
    return {
      ...einordnen({
        auftrag: "Ein Schritt der Konstruktion ist falsch. Welcher?", frage: `${v}: ${geg}`, antworten: s.map((t, i) => [`Schritt ${i + 1}`, "Dieser Schritt stimmt. Vergleiche jeden Schritt mit einer Planfigur."]), richtig: k,
        tipps: ["Skizziere eine Planfigur und gehe die Schritte der Reihe nach durch.", "Seiten: a = [AB], b = [BC], c = [CD], d = [AD]. α liegt bei A, β bei B. Punkte mit festem Abstand liegen auf einem Kreis.", "Raute mit a: Ein Kreis um C mit anderem Radius als um A wäre falsch, denn alle Seiten sind gleich lang"],
      }),
      zeilen: s.map((t, i) => `<span class="beweis">${i + 1}. ${t[i === k ? 1 : 0]}</span>`),
    };
  },
};

// ---------- Vierecke im Koordinatensystem ----------
const VERTAUSCHT = "Du hast x-Koordinate und y-Koordinate vertauscht.";
const PKT = (name, i = 0) => punkt(name, `{${i}}`, `{${i + 1}}`);
const REGEL_VIERTER = "Im Parallelogramm führt derselbe Weg von B nach C wie von A nach D. Also D = A + C − B, getrennt für x und y.";
const REGEL_MITTE = "Die Diagonalen halbieren sich in M. Koordinaten von M: Mittelwert der Koordinaten gegenüberliegender Ecken.";
const parallelogramm = () => passend(() => { const p = () => [ganz(-5, 5), ganz(-5, 5)], [A, B, C] = [p(), p(), p()], D = minus(plus(A, C), B), u = minus(B, A), v = minus(C, B); return imFeld(D) && u[0] * v[1] - u[1] * v[0] > 7 && abstand(A, B) > 2 && abstand(B, C) > 2 ? [A, B, C, D] : null; });
const koordinaten = {
  1() {
    const [A, B, C, D] = parallelogramm();
    if (D[0] === D[1]) return null;
    return {
      auftrag: "Tippe den Punkt D so an, dass ABCD ein Parallelogramm ist.", daten: [A, B, C].join(), tippen: true, bild: gitter({ figuren: [{ ecken: [A, B, C], offen: true }], punkte: ecken("ABC", [A, B, C]), tippen: "D" }), zeilen: [PKT("D")], loesung: D,
      fehler: [bei([D[1], D[0]], VERTAUSCHT), bei(minus(plus(A, B), C), "Dann läge der Punkt neben A und B in der falschen Reihenfolge. ABCD wird der Reihe nach umlaufen."), bei(minus(plus(B, C), A), "Dieses Parallelogramm hieße ABDC. Achte auf die Reihenfolge der Ecken.")],
      tipps: ["Welcher Weg führt von B nach C? Gehe denselben Weg von A aus.", REGEL_VIERTER, "A(10|10), B(15|11), C(17|18): D(10 + 17 − 15|10 + 18 − 11) = D(12|17)"],
    };
  },
  2() {
    const p = () => [ganz(-9, 12), ganz(-9, 12)], [A, B, C] = [p(), p(), p()], D = minus(plus(A, C), B), u = minus(B, A), v = minus(C, B), i = ganz(0, 3), o = [A, B, C, D], z = o[i];
    if (u[0] * v[1] - u[1] * v[0] < 8 || D.some((n) => Math.abs(n) > 20) || z[0] === z[1]) return null;
    const [vor, nach, gegen] = [o[(i + 3) % 4], o[(i + 1) % 4], o[(i + 2) % 4]];
    return {
      auftrag: `ABCD ist ein Parallelogramm. Berechne die Koordinaten von ${"ABCD"[i]}.`, zeilen: [o.map((q, k) => (k === i ? "" : punkt("ABCD"[k], ...q))).filter(Boolean).join(", "), PKT("ABCD"[i])], loesung: z,
      fehler: [bei([z[1], z[0]], VERTAUSCHT), bei(minus(plus(vor, gegen), nach), "Achte auf die Reihenfolge: Welche beiden Ecken sind Nachbarn der gesuchten Ecke?"), bei(minus(plus(nach, gegen), vor), "Achte auf die Reihenfolge: Welche beiden Ecken sind Nachbarn der gesuchten Ecke?"), halb(0, z, "Die x-Koordinate stimmt. Prüfe die y-Koordinate."), halb(1, z, "Die y-Koordinate stimmt. Prüfe die x-Koordinate.")],
      tipps: ["Welche Ecke liegt der gesuchten gegenüber?", "Addiere die beiden Nachbarecken und subtrahiere die gegenüberliegende Ecke, getrennt für x und y.", "A(20|20), B(35|21), C(37|28): D(20 + 37 − 35|20 + 28 − 21) = D(22|27)"],
    };
  },
  3() {
    const M = [ganz(-6, 6) / 2, ganz(-6, 6) / 2], p = () => [ganz(-9, 9), ganz(-9, 9)], [A, B] = [p(), p()], C = [2 * M[0] - A[0], 2 * M[1] - A[1]], D = [2 * M[0] - B[0], 2 * M[1] - B[1]], u = minus(B, A), v = minus(C, B), l = [...C, ...D];
    if (u[0] * v[1] - u[1] * v[0] < 8 || l.some((n) => Math.abs(n) > 15)) return null;
    return {
      auftrag: "Das Parallelogramm ABCD hat den Diagonalenschnittpunkt M. Berechne C und D.", zeilen: [[punkt("A", ...A), punkt("B", ...B), punkt("M", ...M)].join(", "), PKT("C"), PKT("D", 2)], loesung: l,
      fehler: [bei([D[0], D[1], C[0], C[1]], "Du hast C und D vertauscht. C liegt A gegenüber."), bei([M[0] - A[0], M[1] - A[1], null, null], "Das ist der Weg von A nach M. Gehe ihn von M aus noch einmal weiter."), bei([(A[0] + M[0]) / 2, (A[1] + M[1]) / 2, null, null], "M ist die Mitte, nicht der Endpunkt. C liegt jenseits von M."), bei([C[0], C[1], null, null], "C stimmt. Rechne mit B genauso."), bei([null, null, D[0], D[1]], "D stimmt. Rechne mit A genauso.")].map(([f, h]) => [(w) => !w.every((n, i) => n === l[i]) && f(w), h]),
      tipps: ["Welche Ecke liegt A gegenüber? Wo liegt M?", `${REGEL_MITTE} Also C = 2 · M − A.`, "A(10|20), M(12|21): C(2 · 12 − 10|2 · 21 − 20) = C(14|22)"],
    };
  },
};
const REGEL_ACHSE = "Im Drachenviereck mit der Symmetrieachse AC ist D der Spiegelpunkt von B an AC. In der Raute sind beide Diagonalen Symmetrieachsen.";
const symmetrisch = {
  1() {
    const quer = Math.random() < 0.5, fest = ganz(-2, 2), [p, q] = [ganz(-5, -2), ganz(2, 5)], m = ganz(-1, 1), w = ganz(1, 4) * (quer ? -1 : 1), dreh = ([x, y]) => (quer ? [x, y] : [y, x]);
    const [A, C, B, D] = [[p, fest], [q, fest], [m, fest + w], [m, fest - w]].map(dreh);
    if (!imFeld(B, D) || D[0] === D[1]) return null;
    return {
      auftrag: "Tippe D so an, dass ABCD ein Drachenviereck mit der Symmetrieachse AC ist.", daten: [A, B, C].join(), tippen: true, bild: gitter({ figuren: [{ ecken: [A, B, C], offen: true }], strecken: [[A, C]], punkte: ecken("ABC", [A, B, C]), tippen: "D" }), zeilen: [PKT("D")], loesung: D,
      fehler: [bei([D[1], D[0]], VERTAUSCHT), bei(minus(plus(A, C), B), "Das ergäbe ein Parallelogramm. D ist der Spiegelpunkt von B an AC."), bei(B, "Das ist B selbst. D liegt auf der anderen Seite der Achse.")].filter((f) => !f[0](D)),
      tipps: ["Wie weit ist B von der Achse AC entfernt?", REGEL_ACHSE, "Achse waagrecht auf Höhe 10, B(12|13): D(12|7)"],
    };
  },
  2() {
    const M = [ganz(-6, 6), ganz(-6, 6)], u = [nichtNull(-6, 6), nichtNull(-6, 6)], k = aus([-0.5, -2, -1.5]), v = [-u[1] * k, u[0] * k], [A, C, B, D] = [minus(M, u), plus(M, u), plus(M, v), minus(M, v)];
    if ([...B, ...D].some((n) => !Number.isInteger(n) || Math.abs(n) > 14) || D[0] === D[1]) return null;
    return {
      auftrag: "ABCD ist eine Raute. Berechne den Diagonalenschnittpunkt M und die Ecke D.", zeilen: [[punkt("A", ...A), punkt("B", ...B), punkt("C", ...C)].join(", "), PKT("M"), PKT("D", 2)], loesung: [...M, ...D],
      fehler: [[(w) => w[0] === M[0] && w[1] === M[1] && (w[2] !== D[0] || w[3] !== D[1]), "M stimmt. D liegt B gegenüber, M ist auch die Mitte von [BD]."], [(w) => w[0] === A[0] + C[0] && w[1] === A[1] + C[1] && (M[0] || M[1]), "Teile die Summe der Koordinaten noch durch 2."], [(w) => w[0] === u[0] && w[1] === u[1] && (u[0] !== M[0] || u[1] !== M[1]), "Für die Mitte werden die Koordinaten addiert, nicht subtrahiert."]],
      tipps: ["Welche Ecken liegen sich gegenüber?", REGEL_MITTE, "A(10|20), C(14|30): M(12|25). B(17|23): D(2 · 12 − 17|2 · 25 − 23) = D(7|27)"],
    };
  },
  3() {
    const s = aus([1, -1]), A = [ganz(-5, 0), ganz(-5, 5)], k = ganz(3, 8), C = [A[0] + k, A[1] + s * k], B = [ganz(-5, 5), ganz(-5, 5)], [dx, dy] = minus(B, A), D = [A[0] + s * dy, A[1] + s * dx];
    if (!imFeld(C, D) || dy - s * dx > -2 || D[0] === D[1] || (dx + s * dy) <= 0 || (dx + s * dy) >= 2 * k) return null;
    return {
      auftrag: "Tippe D so an, dass ABCD ein Drachenviereck mit der Symmetrieachse AC ist.", daten: [A, B, C].join(), tippen: true, bild: gitter({ figuren: [{ ecken: [A, B, C], offen: true }], strecken: [[A, C]], punkte: ecken("ABC", [A, B, C]), tippen: "D" }), zeilen: [PKT("D")], loesung: D,
      fehler: [bei([D[1], D[0]], VERTAUSCHT), bei(minus(plus(A, C), B), "Das ergäbe ein Parallelogramm. D ist der Spiegelpunkt von B an AC."), bei([B[0], 2 * A[1] - B[1]], "Du hast an einer waagrechten Geraden gespiegelt. Die Achse AC verläuft schräg."), bei([2 * A[0] - B[0], B[1]], "Du hast an einer senkrechten Geraden gespiegelt. Die Achse AC verläuft schräg.")].filter((f) => !f[0](D)),
      tipps: ["Die Strecke [BD] steht senkrecht auf der Achse. In welche Richtung geht sie?", `${REGEL_ACHSE} Zähle die Kästchendiagonalen von B bis zur Achse und gehe genauso viele weiter.`, "Achse durch (10|10) und (15|15), B(14|11): D(11|14)"],
    };
  },
};
const gemischteKoordinaten = { 1: () => aus([koordinaten, symmetrisch])[1](), 2: () => aus([koordinaten, symmetrisch])[2](), 3: () => aus([koordinaten, symmetrisch])[3]() };

// ---------- WPFG I, Fernkampf: Seitenlängen und Umfang ----------
const seiten = {
  1() {
    const v = aus(["Parallelogramm", "Raute", "Drachenviereck", "Rechteck", "gleichschenkligen Trapez"]), a = halbe(4, 15), b = halbe(3, 12), c = halbe(2, 9), u = v === "Raute" ? 4 * a : v === "gleichschenkligen Trapez" ? a + 2 * b + c : 2 * a + 2 * b;
    if (a === b || c >= a) return null;
    const im = v === "Raute" ? "In einer Raute" : `In einem ${v}`;
    return {
      variante: v, auftrag: "Berechne den Umfang (in cm).", frage: v === "Raute" ? `${im} ist eine Seite ${cm(a)} lang.` : v === "gleichschenkligen Trapez" ? `${im} sind die parallelen Seiten ${cm(a)} und ${cm(c)} lang, ein Schenkel ${cm(b)}.` : `${im} sind zwei verschieden lange Seiten ${cm(a)} und ${cm(b)} lang.`, zeilen: ["u = {0} cm"], loesung: [rund(u)],
      fehler: [v !== "Raute" && bei([rund(v === "gleichschenkligen Trapez" ? a + b + c : a + b)], "Das Viereck hat vier Seiten. Welche sind gleich lang?"), bei([rund(a * b)], "Das ist ein Produkt. Beim Umfang werden die vier Seiten addiert."), v === "Raute" && bei([2 * a], "Die Raute hat vier gleich lange Seiten."), v === "Raute" && bei([rund(a * a)], "Beim Umfang werden die vier Seiten addiert.")].filter(Boolean),
      tipps: ["Welche Seiten sind in diesem Viereck gleich lang?", "Der Umfang ist die Summe aller vier Seiten. Parallelogramm: gegenüberliegende gleich lang. Drachenviereck: zwei Paare benachbarter gleich lang. Raute: alle gleich lang.", "Parallelogramm mit 20 cm und 17 cm: 2 · 20 + 2 · 17 = 74 cm"],
    };
  },
  2() {
    const v = aus(["Parallelogramm", "Drachenviereck", "Rechteck", "Raute"]), a = halbe(3, 14), b = halbe(3, 14), u = v === "Raute" ? 4 * a : 2 * (a + b), l = v === "Raute" ? a : b;
    if (a === b) return null;
    return {
      variante: v, auftrag: v === "Raute" ? "Berechne die Seitenlänge (in cm)." : "Berechne die Länge der anderen Seite (in cm).", frage: v === "Raute" ? `Eine Raute hat den Umfang ${cm(u)}.` : `Ein ${v} hat den Umfang ${cm(u)}. Eine Seite ist ${cm(a)} lang.`, zeilen: ["{0} cm"], loesung: [l],
      fehler: v === "Raute" ? [bei([u / 2], "Die Raute hat vier gleich lange Seiten."), bei([u - 4], "Teile den Umfang durch 4.")] : [bei([rund(u - a)], "Das sind die drei anderen Seiten zusammen."), bei([rund(u - 2 * a)], "Das sind noch zwei gleich lange Seiten. Halbiere."), bei([rund(u / 2)], "Das sind beide verschiedenen Seiten zusammen. Ziehe die gegebene ab."), bei([rund((u - a) / 3)], "Nur je zwei Seiten sind gleich lang.")],
      tipps: ["Wie oft kommt jede Seitenlänge vor?", "Ziehe vom Umfang die bekannten Seiten ab. Teile dann durch die Anzahl der gleich langen übrigen Seiten.", "Umfang 100 cm, eine Seite 30 cm: (100 − 2 · 30) : 2 = 20 cm"],
    };
  },
  3() {
    const mal = Math.random() < 0.5, x = ganz(3, 14), k = ganz(2, 4), d = ganz(1, 9), y = mal ? k * x : x + d, u = 2 * (x + y), v = aus(["Parallelogramm", "Drachenviereck", "Rechteck"]);
    return {
      variante: mal ? "vielfach" : "unterschied", auftrag: "Berechne beide Seitenlängen (in cm).", frage: `Ein ${v} hat den Umfang ${cm(u)}. Die längere Seite ist ${mal ? `${k}-mal so lang wie die kürzere` : `um ${cm(d)} länger als die kürzere`}.`, zeilen: ["kürzere Seite: {0} cm", "längere Seite: {1} cm"], loesung: [x, y],
      fehler: [bei([y, x], "Du hast die beiden vertauscht."), bei(mal ? [rund(u / (k + 1)), null] : [rund((u - d) / 2), null], "Jede Seitenlänge kommt zweimal vor. Rechne mit dem halben Umfang."), bei([rund(u / 4), null], "Die Seiten sind verschieden lang."), [(w) => w[0] + w[1] === u / 2 && w[0] !== x, "Die Summe passt. Prüfe den Vergleich der beiden Seiten."], halb(0, [x, y], "Die kürzere Seite stimmt. Berechne damit die längere.")],
      tipps: ["Nenne die kürzere Seite x. Wie lang ist die längere?", "Stelle eine Gleichung auf: 2 · (kürzere + längere) = Umfang.", mal ? "Umfang 240 cm, 5-mal so lang: 2(x + 5x) = 240; 12x = 240; x = 20" : "Umfang 100 cm, um 10 cm länger: 2(x + x + 10) = 100; 4x + 20 = 100; x = 20"],
    };
  },
};

const TYPEN = {
  I: themaTypen({ holzfaeller: ["Vierecke erkennen", erkennen], steinbruch: ["Haus der Vierecke", haus], feld: ["Winkel in Parallelogramm und Trapez", winkelPar], muehle: ["Winkel in Drachenviereck und Raute", winkelDrache], baeckerei: ["Vierecke konstruieren", konstruieren4], turm: ["Parallelogramme im Koordinatensystem", koordinaten], wache: ["Drachenviereck und Raute im Koordinatensystem", symmetrisch], werfer: ["Seitenlängen und Umfang", seiten] }),
  "II/III": themaTypen({ holzfaeller: ["Dreiecksungleichung", ungleichung], steinbruch: ["Seiten und Winkel im Dreieck", gegenueber], feld: ["Vierecke erkennen", { 1: erkennen[1], 2: () => aus([erkennen[2], haus[1]])(), 3: () => aus([erkennen[3], haus[2]])() }], muehle: ["Kongruenzsätze", kongruenz], baeckerei: ["Dreiecke konstruieren", konstruieren], turm: ["Winkel in Vierecken", winkelBeide], wache: ["Vierecke konstruieren", konstruieren4], werfer: ["Vierecke im Koordinatensystem", gemischteKoordinaten] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
