// Aufgabenvorlagen zum Lernbereich „Raumgeometrie“ (Klasse 7, nur WPFG I). Aufbau einer Vorlage: siehe potenzen.js.
// Lagen und Winkel werden aus den Koordinaten der Körper berechnet, gerechnet wird ohne Satz des Pythagoras.
import { ganz, aus, mischen, gleich, zahl } from "./satz.js";
import { auswahl, einordnen, passend, rund, themaTypen } from "./vorlagen.js";
import { blatt, minus, mitte3, plus, polar } from "./skizze.js";

const cm = (n) => `${zahl(n)}\u202fcm`;
const halbe = (a, b) => ganz(2 * a, 2 * b) / 2;

// ---------- Körper ----------
export const v3 = (p, q) => q.map((n, i) => n - p[i]);
export const skalar = (u, v) => u.reduce((s, n, i) => s + n * v[i], 0);
const kreuz = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
export const betrag = (u) => Math.sqrt(skalar(u, u));
const null3 = (n) => Math.abs(n) < 1e-9;
const mitteVon = (orte) => [0, 1, 2].map((i) => orte.reduce((s, o) => s + o[i], 0) / orte.length);

// flaechen: Ecken der Reihe nach, zusatz: weitere Punkte wie der Mittelpunkt der Grundfläche
export function koerper(name, orte, flaechen, zusatz = {}) {
  const O = mitteVon(Object.values(orte)), kanten = new Map(), blick = [0.354, -1, 0.354];
  for (const f of flaechen) {
    const [p, q, r] = [...f].map((n) => orte[n]), n = kreuz(v3(p, q), v3(p, r)), aussen = skalar(n, v3(O, p)) > 0 ? 1 : -1, sichtbar = skalar(n, blick) * aussen > 1e-9;
    [...f].forEach((e, i) => { const k = [e, f[(i + 1) % f.length]].sort().join(""); kanten.set(k, kanten.get(k) || sichtbar); });
  }
  return { name, orte: { ...orte, ...zusatz }, ecken: Object.keys(orte), flaechen, kanten: [...kanten.keys()].sort(), sichtbar: kanten };
}
export const quader = (x, y, z, name = "Quader") => koerper(name, { A: [0, 0, 0], B: [x, 0, 0], C: [x, y, 0], D: [0, y, 0], E: [0, 0, z], F: [x, 0, z], G: [x, y, z], H: [0, y, z] }, ["ABCD", "EFGH", "ABFE", "BCGF", "CDHG", "ADHE"]);
const QUADER = quader(4, 3.6, 2.7), WUERFEL = quader(3.4, 3.4, 3.4, "Würfel");
const PRISMA = koerper("Prisma", { A: [0, 0, 0], B: [4, 0, 0], C: [1.6, 3.8, 0], D: [0, 0, 3], E: [4, 0, 3], F: [1.6, 3.8, 3] }, ["ABC", "DEF", "ABED", "BCFE", "ACFD"]);
const PYRAMIDE = koerper("Pyramide", { A: [0, 0, 0], B: [4, 0, 0], C: [4, 4, 0], D: [0, 4, 0], S: [2, 2, 3.6] }, ["ABCD", "ABS", "BCS", "CDS", "ADS"], { M: [2, 2, 0], K: [4, 2, 0], L: [2, 0, 0] });
const BESCHREIBUNG = { Quader: "Quader ABCDEFGH", Würfel: "Würfel ABCDEFGH", Prisma: "gerades Prisma ABCDEF mit dreieckiger Grundfläche", Pyramide: "gerade Pyramide ABCDS mit quadratischer Grundfläche" };

const schraeg = ([x, y, z], q = 0.5, w = 45) => plus([x, z], polar(w, y * q));
// geraden: [[Name, Klasse]], ebenen: [[Ecken, Klasse]], hilfen: gestrichelte Strecken, punkte: zusätzlich beschriftete Punkte
export function koerperbild(K, { geraden = [], ebenen = [], hilfen = [], punkte = [] } = {}) {
  // Beim Würfel lägen mit ω = 45° mehrere Diagonalen im Bild auf einer Linie
  const P = (n) => schraeg(K.orte[n], 0.5, K.name === "Würfel" ? 30 : 45), O = mitte3(K.ecken.map(P)), B = blatt(K.ecken.map(P), { rand: 26, hoehe: 246 });
  for (const [f, klasse] of ebenen) B.vieleck([...f].map(P), klasse);
  for (const k of K.kanten) B.linie(P(k[0]), P(k[1]), K.sichtbar.get(k) ? "gerade" : "verdeckt");
  for (const [a, b] of hilfen) B.linie(P(a), P(b), "hilfslinie");
  for (const [[a, b], klasse] of geraden) B.linie(P(a), P(b), klasse);
  for (const n of [...K.ecken, ...punkte]) B.punkt(P(n), n, n === "M" ? [0.1, -1] : n === "K" ? [1, -0.2] : n === "L" ? [0, -1] : minus(P(n), O));
  return B.bild(`${BESCHREIBUNG[K.name] ?? K.name}${geraden.length ? `, hervorgehoben: ${geraden.map((g) => g[0]).join(", ")}` : ""}${ebenen.length ? `, Ebene ${ebenen.map((e) => [e[0]].flat().join("")).join(", ")}` : ""}`);
}
const paare = (K) => K.ecken.flatMap((a, i) => K.ecken.slice(i + 1).map((b) => a + b));
const richtung = (K, g) => v3(K.orte[g[0]], K.orte[g[1]]);
const normale = (K, e) => kreuz(v3(K.orte[e[0]], K.orte[e[1]]), v3(K.orte[e[0]], K.orte[e[2]]));
// Lage zweier Geraden
function lage(K, g, h) {
  const n = kreuz(richtung(K, g), richtung(K, h));
  if (null3(betrag(n))) return "parallel";
  return null3(skalar(n, v3(K.orte[g[0]], K.orte[h[0]]))) ? "schneidend" : "windschief";
}
// Lage von Gerade und Ebene
function lageEbene(K, g, e) {
  const n = normale(K, e), u = richtung(K, g);
  if (null3(skalar(n, u))) return null3(skalar(n, v3(K.orte[e[0]], K.orte[g[0]]))) ? "in" : "parallel";
  return null3(betrag(kreuz(n, u))) ? "senkrecht" : "schief";
}
const winkelZwischen = (u, v) => (Math.acos(Math.min(1, Math.abs(skalar(u, v)) / betrag(u) / betrag(v))) * 180) / Math.PI;

// ---------- Holzfäller: Lage von Geraden ----------
const REGEL_GERADEN = "Parallel: gleiche Richtung. Schneidend: genau ein gemeinsamer Punkt. Windschief: kein gemeinsamer Punkt und nicht parallel, die Geraden liegen in keiner gemeinsamen Ebene.";
const LAGEN = ["parallel", "schneidend", "windschief"];
const LAGETEXT = { parallel: "Sie sind parallel", schneidend: "Sie schneiden sich", windschief: "Sie sind windschief" };
const LAGEGRUND = { parallel: "Die beiden Geraden haben dieselbe Richtung.", schneidend: "Die beiden Geraden haben einen gemeinsamen Punkt.", windschief: "Die Geraden schneiden sich nicht und haben verschiedene Richtungen. Im Bild kann das täuschen." };
function lageaufgabe(K, g, h, art, variante) {
  return einordnen({
    variante, auftrag: `Welche Lage haben die Geraden ${g} und ${h} zueinander?`, frage: `Körper: ${BESCHREIBUNG[K.name]}`,
    bild: koerperbild(K, { geraden: [[g, "rot"], [h, "blau"]] }), daten: [K.name, g, h].join(),
    antworten: LAGEN.map((l) => [LAGETEXT[l], LAGEGRUND[art]]), richtig: LAGEN.indexOf(art),
    tipps: ["Haben die Geraden einen gemeinsamen Punkt? Haben sie die gleiche Richtung?", REGEL_GERADEN, "Im Zimmer: Eine Deckenkante vorne und die senkrechte Kante in einer hinteren Ecke treffen sich nie und sind nicht parallel. Sie sind windschief"],
  });
}
const zweiGeraden = (K, vorrat) => { const art = aus(LAGEN); return passend(() => { const [g, h] = mischen(vorrat); return lage(K, g, h) === art ? [g, h, art] : null; }); };
const geraden = {
  1() { const K = aus([QUADER, WUERFEL]); return lageaufgabe(K, ...zweiGeraden(K, K.kanten)); },
  2() {
    const K = aus([QUADER, PRISMA, PYRAMIDE]), k = aus(K.kanten), art = aus(LAGEN), rest = K.kanten.filter((x) => x !== k), anzahl = Object.fromEntries(LAGEN.map((l) => [l, rest.filter((x) => lage(K, k, x) === l).length])), n = anzahl[art];
    if (!n) return null;
    const wort = { parallel: "parallel zur", schneidend: "schneidend", windschief: "windschief zur" }[art], anders = LAGEN.filter((l) => l !== art);
    return {
      variante: art, auftrag: art === "schneidend" ? `Wie viele andere Kanten haben mit der Kante ${k} einen gemeinsamen Eckpunkt?` : `Wie viele Kanten sind ${wort} Kante ${k}?`, frage: `Körper: ${BESCHREIBUNG[K.name]}`,
      bild: koerperbild(K, { geraden: [[k, "rot"]] }), daten: [K.name, k].join(), zeilen: ["Anzahl: {0}"], loesung: [n],
      fehler: [
        ...anders.map((l) => [(w) => w[0] === anzahl[l] && anzahl[l] !== n, { parallel: "So viele Kanten sind parallel. Danach ist nicht gefragt.", schneidend: "So viele Kanten schneiden die rote Kante. Danach ist nicht gefragt.", windschief: "So viele Kanten sind windschief. Danach ist nicht gefragt." }[l]]),
        [(w) => w[0] === n + 1 && !anders.some((l) => anzahl[l] === n + 1), `Die Kante ${k} selbst zählt nicht mit.`],
        [(w) => w[0] < n, "Es sind mehr. Gehe alle Kanten der Reihe nach durch, auch die gestrichelten."],
      ],
      tipps: [`Der Körper hat ${K.kanten.length} Kanten. Welche kannst du ausschließen?`, REGEL_GERADEN, "Fünfseitiges Prisma, eine senkrechte Kante: 4 Kanten sind parallel, 4 schneiden sie, die übrigen 6 sind windschief"],
    };
  },
  3() {
    const K = aus([QUADER, WUERFEL]), alle = paare(K), diagonale = alle.filter((p) => !K.kanten.includes(p));
    return passend(() => { const [g, h, art] = zweiGeraden(K, alle); return diagonale.includes(g) || diagonale.includes(h) ? lageaufgabe(K, g, h, art) : null; });
  },
};

// ---------- Steinbruch: Gerade und Ebene ----------
const REGEL_EBENE = "Eine Gerade liegt in der Ebene, ist parallel zu ihr oder schneidet sie in genau einem Punkt. Senkrecht zur Ebene ist sie, wenn sie auf zwei sich schneidenden Geraden der Ebene senkrecht steht.";
const EBENENGRUND = { in: "Zwei Punkte der Geraden liegen in der Ebene, also liegt die ganze Gerade darin.", parallel: "Die Gerade hat keinen gemeinsamen Punkt mit der Ebene, auch nicht, wenn du beide verlängerst.", senkrecht: "Die Gerade trifft die Ebene in einem Punkt und bildet mit ihr rechte Winkel.", schief: "Die Gerade trifft die Ebene in einem Punkt, aber nicht rechtwinklig." };
function ebenenaufgabe(K, vorrat, antworten) {
  const art = aus(Object.keys(antworten)), alle = vorrat.flatMap((g) => K.flaechen.map((e) => [g, e])).filter(([g, e]) => lageEbene(K, g, e) === art);
  if (!alle.length) return null;
  const [g, e] = aus(alle), arten = Object.keys(antworten);
  return einordnen({
    auftrag: `Welche Lage hat die Gerade ${g} zur Ebene ${e}?`, frage: `Körper: ${BESCHREIBUNG[K.name]}`, bild: koerperbild(K, { geraden: [[g, "rot"]], ebenen: [[e, "toenung"]] }), daten: [K.name, g, e].join(),
    antworten: arten.map((a) => [antworten[a], EBENENGRUND[art]]), richtig: arten.indexOf(art),
    tipps: ["Wie viele Punkte haben Gerade und Ebene gemeinsam? Denk dir beide verlängert.", REGEL_EBENE, "Im Zimmer: Die Kante zwischen zwei Wänden schneidet den Boden senkrecht. Die Deckenkanten sind parallel zum Boden"],
  });
}
const KURZ = { in: "Sie liegt in der Ebene", parallel: "Sie ist parallel zur Ebene", senkrecht: "Sie schneidet die Ebene" };
const LANG = { in: "Sie liegt in der Ebene", parallel: "Sie ist parallel zur Ebene", senkrecht: "Sie steht senkrecht auf der Ebene", schief: "Sie schneidet die Ebene, aber nicht senkrecht" };
const geradeEbene = {
  1() { const K = aus([QUADER, WUERFEL]); return ebenenaufgabe(K, K.kanten, KURZ); },
  2() {
    const K = aus([QUADER, PRISMA, PYRAMIDE]), e = aus(K.flaechen), art = aus(["senkrecht", "parallel"]), zaehle = (a) => K.kanten.filter((k) => lageEbene(K, k, e) === a).length, n = zaehle(art), [inn, par, senk, schief] = ["in", "parallel", "senkrecht", "schief"].map(zaehle);
    if (!n && Math.random() < 0.7) return null;
    return {
      variante: art, auftrag: art === "senkrecht" ? `Wie viele Kanten stehen senkrecht auf der Ebene ${e}?` : `Wie viele Kanten sind parallel zur Ebene ${e}, liegen aber nicht in ihr?`, frage: `Körper: ${BESCHREIBUNG[K.name]}`,
      bild: koerperbild(K, { ebenen: [[e, "toenung"]] }), daten: [K.name, e].join(), zeilen: ["Anzahl: {0}"], loesung: [n],
      fehler: [
        [(w) => art === "parallel" && w[0] === n + inn, "Du hast die Kanten in der Ebene mitgezählt."],
        [(w) => art === "senkrecht" && w[0] === n + schief && schief > 0, "Nicht jede Kante, die die Ebene trifft, steht senkrecht auf ihr."],
        [(w) => w[0] !== n && w[0] === (art === "parallel" ? senk : par), art === "parallel" ? "So viele Kanten stehen senkrecht auf der Ebene." : "So viele Kanten sind parallel zur Ebene."],
        [(w) => w[0] < n, "Es sind mehr. Gehe alle Kanten durch, auch die gestrichelten."],
      ],
      tipps: ["Welche Kanten treffen die Ebene, welche nicht?", REGEL_EBENE, "Fünfseitiges gerades Prisma: Auf der Grundfläche stehen 5 Kanten senkrecht, die 5 Kanten der Deckfläche sind parallel zu ihr"],
    };
  },
  3() {
    const K = aus([QUADER, PRISMA, PYRAMIDE]);
    return ebenenaufgabe(K, K === QUADER ? paare(K) : K.kanten, LANG);
  },
};

// ---------- Feld: Winkel zwischen Gerade und Ebene ----------
const REGEL_NEIGUNG = "Der Winkel zwischen Gerade und Ebene liegt zwischen der Geraden und ihrer senkrechten Projektion in die Ebene. Dazu fällst du von einem Punkt der Geraden das Lot auf die Ebene.";
const lotfuss = (K, p, e) => { const n = normale(K, e), a = K.orte[p], t = skalar(n, v3(a, K.orte[e[0]])) / skalar(n, n), f = a.map((x, i) => x + n[i] * t); return Object.keys(K.orte).find((k) => betrag(v3(K.orte[k], f)) < 1e-9); };
const winkelname = (a, s, b) => `∠${[a, b].sort()[0]}${s}${[a, b].sort()[1]}`;
export const neigung = {
  1() {
    const pyramide = Math.random() < 0.2, K = pyramide ? PYRAMIDE : aus([QUADER, WUERFEL]), e = pyramide ? "ABCD" : aus(K.flaechen), s = aus([...e]), p = pyramide ? "S" : aus(K.ecken.filter((n) => !e.includes(n))), f = lotfuss(K, p, e);
    if (!f || f === s) return null;
    const falsch = [...e].filter((n) => n !== s && n !== f).map((n) => [winkelname(p, s, n), `Dieser Schenkel führt nicht zum Lotfußpunkt. Das Lot von ${p} auf die Ebene trifft sie in ${f}.`]);
    falsch.push([winkelname(s, p, f), `Der Winkel liegt dort, wo die Gerade die Ebene trifft, also bei ${s}.`]);
    return auswahl({
      auftrag: `Welcher Winkel ist der Winkel zwischen der Geraden ${s + p} und der Ebene ${e}?`, bild: koerperbild(K, { geraden: [[s + p, "rot"]], ebenen: [[e, "toenung"]], punkte: pyramide ? ["M"] : [], hilfen: pyramide ? ["AC", "BD", "SM"] : [] }), daten: [K.name, s, p, e].join(),
      richtig: winkelname(p, s, f), falsch,
      tipps: [`Wo trifft die Gerade die Ebene? Wo trifft das Lot von ${p} die Ebene?`, REGEL_NEIGUNG, "Eine Stange [PQ] steht schräg auf dem Boden in P. Das Lot von Q trifft den Boden in R: Der Winkel ist ∠QPR"],
    });
  },
  2() {
    const pyramide = Math.random() < 0.15, K = pyramide ? PYRAMIDE : aus([QUADER, WUERFEL, PRISMA]), e = pyramide ? "ABCD" : aus(K === PRISMA ? ["ABC", "DEF"] : K.flaechen), p = pyramide ? "S" : aus(K.ecken.filter((n) => !e.includes(n))), f = lotfuss(K, p, e);
    if (!f) return null;
    return auswahl({
      auftrag: `Von ${p} aus wird das Lot auf die Ebene ${e} gefällt. Welcher Punkt ist der Lotfußpunkt?`, frage: `Körper: ${BESCHREIBUNG[K.name]}`, bild: koerperbild(K, { ebenen: [[e, "toenung"]], punkte: pyramide ? ["M"] : [], hilfen: pyramide ? ["AC", "BD"] : [] }), daten: [K.name, p, e].join(),
      richtig: f, falsch: [...e].filter((n) => n !== f).map((n) => [n, `[${p}${n}] steht nicht senkrecht auf der Ebene ${e}.`]),
      tipps: [`Welche Strecke von ${p} aus steht senkrecht auf der gefärbten Fläche?`, "Der Lotfußpunkt ist der Punkt, in dem das Lot die Ebene trifft. Das Lot steht senkrecht auf der Ebene.", "Eine Lampe Q hängt über dem Boden. Ein Tropfen fällt senkrecht nach unten: Er trifft im Lotfußpunkt auf"],
    });
  },
  3() {
    const K = WUERFEL;
    return passend(() => {
      const g = aus(paare(K)), e = aus(K.flaechen), l = lageEbene(K, g, e), w = l === "in" || l === "parallel" ? 0 : rund(90 - winkelZwischen(richtung(K, g), normale(K, e))), grad = Math.round(w);
      if (Math.abs(w - grad) > 1e-6 || (grad !== 45 && Math.random() < 0.8)) return null;
      return {
        auftrag: `Welches Maß hat der Winkel zwischen der Geraden ${g} und der Ebene ${e}?`, frage: "Körper: Würfel ABCDEFGH. Bei parallelen Lagen gilt 0°.", bild: koerperbild(K, { geraden: [[g, "rot"]], ebenen: [[e, "toenung"]] }), daten: [g, e].join(), zeilen: ["φ = {0}°"], loesung: [grad],
        fehler: [[(x) => grad === 45 && x[0] === 90, "Die Gerade ist eine Flächendiagonale. Sie steht nicht senkrecht auf der Ebene."], [(x) => grad === 90 && x[0] === 45, "Die Gerade steht senkrecht auf der Ebene."], [(x) => grad === 45 && [30, 60].includes(x[0]), "Diagonale und Kante liegen in einem Quadrat. Welchen Winkel bilden sie?"], [(x) => grad === 0 && x[0] > 0, "Schneidet die Gerade die Ebene überhaupt?"]],
        tipps: ["Schneidet die Gerade die Ebene? Ist sie eine Kante oder eine Diagonale?", `${REGEL_NEIGUNG} Die Diagonale eines Quadrats halbiert den rechten Winkel.`, "Schwimmt ein Würfel mit einer Seitenfläche senkrecht im Wasser, dann bildet deren Diagonale mit der Wasserfläche 45°, die senkrechte Kante 90°"],
      };
    });
  },
};

// ---------- Mühle: Winkel zwischen Ebenen ----------
const REGEL_EBENEN = "Der Winkel zwischen zwei Ebenen hat seinen Scheitel auf der Schnittgeraden. Beide Schenkel stehen senkrecht auf der Schnittgeraden, je einer liegt in jeder Ebene.";
const DIAGONALEBENEN = ["ABGH", "CDEF", "BCHE", "ADGF", "ACGE", "BDHF"];
const gemeinsam = (e, f) => [...e].filter((n) => f.includes(n)).sort().join("");
const ebenen = {
  1() {
    const K = aus([QUADER, PRISMA, PRISMA, PYRAMIDE]), [e, f] = mischen(K.flaechen), w = winkelZwischen(normale(K, e), normale(K, f)), art = w < 1e-6 ? 0 : Math.abs(w - 90) < 1e-6 ? 1 : 2;
    if ((K === PYRAMIDE && art === 1) || (art === 1 && Math.random() < 0.6)) return null;
    const grund = ["Die beiden Ebenen haben keinen gemeinsamen Punkt.", "Die Ebenen schneiden sich und bilden einen rechten Winkel.", "Die Ebenen schneiden sich, auch wenn du sie verlängern musst. Der Winkel ist aber kein rechter."][art];
    return einordnen({
      auftrag: `Welche Lage haben die Ebenen ${e} und ${f} zueinander?`, frage: `Körper: ${BESCHREIBUNG[K.name]}`, bild: koerperbild(K, { ebenen: [[e, "toenung"], [f, "toenung2"]] }), daten: [K.name, e, f].join(),
      antworten: ["parallel", "senkrecht", "weder parallel noch senkrecht"].map((n) => [n, grund]), richtig: art,
      tipps: ["Haben die Flächen eine gemeinsame Kante? Welche Kanten stehen auf ihr senkrecht?", REGEL_EBENEN, "Im Zimmer: Wand und Boden sind senkrecht zueinander, Boden und Decke parallel. Eine Dachschräge ist zum Boden weder parallel noch senkrecht"],
    });
  },
  2() {
    const K = QUADER, d = aus(DIAGONALEBENEN), moeglich = K.flaechen.filter((f) => gemeinsam(f, d).length === 2 && K.kanten.includes(gemeinsam(f, d))), e = aus(moeglich), k = gemeinsam(e, d), u = richtung(K, k);
    const alle = [...k].flatMap((s) => [...e].filter((n) => !k.includes(n)).flatMap((a) => [...d].filter((n) => !k.includes(n)).map((b) => ({ name: winkelname(a, s, b), recht: null3(skalar(u, v3(K.orte[s], K.orte[a]))) && null3(skalar(u, v3(K.orte[s], K.orte[b]))) }))));
    const richtig = aus(alle.filter((x) => x.recht)).name;
    return auswahl({
      auftrag: `Welcher Winkel ist der Winkel zwischen den Ebenen ${e} und ${d}?`, bild: koerperbild(K, { ebenen: [[e, "toenung"], [d, "toenung2"]], geraden: [[k, "rot"]] }), daten: [e, d].join(),
      richtig, falsch: alle.filter((x) => !x.recht).map((x) => [x.name, `Hier stehen nicht beide Schenkel senkrecht auf der Schnittgeraden ${k}.`]),
      tipps: ["In welcher Geraden schneiden sich die Ebenen?", REGEL_EBENEN, "Eine Tür ist geöffnet: Den Öffnungswinkel misst man waagrecht am Boden, senkrecht zur Kante mit den Scharnieren"],
    });
  },
  3() {
    const K = WUERFEL;
    if (Math.random() < 0.3) {
      const [e, f] = mischen([...K.flaechen, ...DIAGONALEBENEN]), k = gemeinsam(e, f);
      if (k.length !== 2 || null3(betrag(kreuz(normale(K, e), normale(K, f))))) return null;
      return auswahl({
        variante: "schnitt", auftrag: `In welcher Geraden schneiden sich die Ebenen ${e} und ${f}?`, bild: koerperbild(K, { ebenen: [[e, "toenung"], [f, "toenung2"]] }), daten: [e, f].join(),
        richtig: k, falsch: mischen(K.kanten.filter((x) => x !== k && ([...x].every((n) => e.includes(n)) || [...x].every((n) => f.includes(n))))).map((x) => [x, "Diese Gerade liegt nur in einer der beiden Ebenen."]),
        tipps: ["Welche Eckpunkte kommen in beiden Ebenen vor?", "Zwei Ebenen, die nicht parallel sind, schneiden sich in einer Geraden. Zwei gemeinsame Punkte legen sie fest.", "Die Ebenen PQR und PQS haben P und Q gemeinsam: Die Schnittgerade ist PQ"],
      });
    }
    const e = aus(K.flaechen), f = aus([...K.flaechen, ...DIAGONALEBENEN, ...DIAGONALEBENEN]), w = Math.round(winkelZwischen(normale(K, e), normale(K, f)));
    if (e === f || !w || (w === 90 && Math.random() < 0.6)) return null;
    return {
      variante: "mass", auftrag: `Welches Maß hat der Winkel zwischen den Ebenen ${e} und ${f}?`, frage: "Körper: Würfel ABCDEFGH", bild: koerperbild(K, { ebenen: [[e, "toenung"], [f, "toenung2"]] }), daten: [e, f].join(), zeilen: ["φ = {0}°"], loesung: [w],
      fehler: [[(x) => w === 45 && x[0] === 90, `Die Ebene ${f} verläuft schräg durch den Würfel.`], [(x) => w === 90 && x[0] === 45, "Suche einen Winkel, dessen Schenkel beide senkrecht auf der Schnittgeraden stehen."], [(x) => w === 45 && [30, 60].includes(x[0]), "Der Winkel liegt in einer Seitenfläche, also in einem Quadrat mit Diagonale."]],
      tipps: ["In welcher Geraden schneiden sich die Ebenen? Welche Seitenfläche steht senkrecht darauf?", `${REGEL_EBENEN} Die Diagonale eines Quadrats halbiert den rechten Winkel.`, "Eine Schachtel wird durch einen schrägen Karton von einer Kante unten zur gegenüberliegenden Kante oben geteilt. Sind Höhe und Breite gleich, steht er unter 45°"],
    };
  },
};

// ---------- Bäckerei: Verkürzung im Schrägbild ----------
const REGEL_BILD = "Kanten parallel zur Zeichenebene erscheinen in wahrer Länge. Kanten senkrecht zur Zeichenebene werden mit q multipliziert und unter dem Winkel ω angetragen.";
const qText = (q) => ({ 0.5: "0,5", 0.25: "0,25", 0.75: "0,75" })[q] ?? "⅔";
export const verkuerzung = {
  1() {
    const l = ganz(4, 32) / 2, quer = Math.random() < 0.7, bild = quer ? l / 2 : l;
    return {
      variante: quer ? "tiefe" : "parallel",
      auftrag: `Eine Kante verläuft ${quer ? "senkrecht" : "parallel"} zur Zeichenebene. Wie lang ist sie im Schrägbild?`, frage: "Verzerrungsmaßstab q = 0,5",
      zeilen: [`wahre Länge: ${cm(l)}`, "im Schrägbild: {0} cm"], loesung: [bild],
      fehler: [[(w) => quer && gleich(w[0], l), "Kanten senkrecht zur Zeichenebene werden verkürzt."], [(w) => quer && gleich(w[0], 2 * l), "Im Schrägbild ist die Kante kürzer als in Wirklichkeit. Multipliziere mit q."], [(w) => !quer && gleich(w[0], l / 2), "Diese Kante ist parallel zur Zeichenebene. Sie wird nicht verkürzt."]],
      tipps: ["Wird diese Kante im Schrägbild verkürzt?", REGEL_BILD, "Senkrecht zur Zeichenebene, 50 cm lang, q = 0,5: 50 cm · 0,5 = 25 cm. Eine parallele Kante bleibt 50 cm lang"],
    };
  },
  2() {
    const q = aus([0.5, 0.5, 0.25, 0.75]), l = q === 0.75 ? 2 * ganz(1, 10) : ganz(2, 24) / (q === 0.5 ? 2 : 1), bild = rund(l * q);
    return {
      auftrag: "Eine Kante verläuft senkrecht zur Zeichenebene. Berechne ihre wahre Länge.", frage: `Verzerrungsmaßstab q = ${qText(q)}`, zeilen: [`im Schrägbild: ${cm(bild)}`, "wahre Länge: {0} cm"], loesung: [l],
      fehler: [[(w) => gleich(w[0], rund(bild * q)), "Du hast noch einmal verkürzt. Teile durch q."], [(w) => gleich(w[0], bild), "Diese Kante wurde verkürzt gezeichnet. In Wirklichkeit ist sie länger."], [(w) => q !== 0.5 && gleich(w[0], 2 * bild), `Hier ist q = ${qText(q)}, nicht 0,5.`]],
      tipps: ["Ist die Kante in Wirklichkeit länger oder kürzer als im Bild?", "Länge im Bild = wahre Länge · q. Also: wahre Länge = Länge im Bild : q.", "Im Schrägbild 30 cm, q = 0,5: 30 cm : 0,5 = 60 cm"],
    };
  },
  3() {
    if (Math.random() < 0.6) {
      const drittel = Math.random() < 0.6, q = drittel ? 2 / 3 : 0.75, l = drittel ? ganz(1, 12) * 1.5 : ganz(1, 9) * 2, b = halbe(3, 12), hin = Math.random() < 0.5, bild = rund(l * q);
      if (b === l || b === bild) return null;
      return {
        variante: "quader", auftrag: hin ? "Ein Quader wird im Schrägbild gezeichnet, [AB] ist die Schrägbildachse. Wie lang werden [AB] und [BC] gezeichnet?" : "Miss im Schrägbild eines Quaders, [AB] ist die Schrägbildachse. Wie lang sind [AB] und [BC] in Wirklichkeit?",
        frage: `Verzerrungsmaßstab q = ${qText(q)}, ${hin ? "wahre Längen" : "im Schrägbild"}: [AB] ${cm(b)}, [BC] ${cm(hin ? l : bild)}`, zeilen: ["[AB]: {0} cm", "[BC]: {1} cm"], loesung: [b, hin ? bild : l],
        fehler: [[(w) => gleich(w[0], b) && gleich(w[1], hin ? l : bild), `[AB] stimmt. [BC] verläuft senkrecht zur Zeichenebene, dort gilt q = ${qText(q)}.`], [(w) => gleich(w[0], b) && gleich(w[1], hin ? l / 2 : 2 * bild), `Hier ist q = ${qText(q)}, nicht 0,5.`], [(w) => gleich(w[1], hin ? bild : l) && !gleich(w[0], b), "[BC] stimmt. [AB] liegt auf der Schrägbildachse und bleibt unverändert."], [(w) => gleich(w[0], b) && gleich(w[1], hin ? rund(l / q) : rund(bild * q)), hin ? "Verkürzt wird durch Multiplizieren mit q." : "Die wahre Länge ist größer. Teile durch q."]],
        tipps: ["Welche Kante liegt parallel zur Zeichenebene, welche senkrecht dazu?", `${REGEL_BILD} Umgekehrt teilst du durch q.`, "q = ⅔, wahre Länge 60 cm: 60 cm · ⅔ = 40 cm. Umgekehrt: 40 cm : ⅔ = 60 cm"],
      };
    }
    const q = aus([0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), l = q === 0.25 || q === 0.75 ? 2 * ganz(1, 8) : ganz(2, 15), bild = rund(l * q);
    return {
      variante: "massstab", auftrag: "Eine Kante verläuft senkrecht zur Zeichenebene. Mit welchem Verzerrungsmaßstab q wurde gezeichnet?", zeilen: [`wahre Länge: ${cm(l)}`, `im Schrägbild: ${cm(bild)}`, "q = {0}"], loesung: [q],
      fehler: [[(w) => gleich(w[0], Math.round((l / bild) * 100) / 100), "Du hast umgekehrt geteilt. q ist hier kleiner als 1."], [(w) => gleich(w[0], rund(l - bild)), "q ist kein Unterschied, sondern ein Faktor."], [(w) => gleich(w[0], q * 100), "Gib q als Dezimalbruch an, nicht in Prozent."]],
      tipps: ["Mit welchem Faktor wird aus der wahren Länge die Länge im Bild?", "q = Länge im Bild : wahre Länge", "Wahre Länge 50 cm, im Bild 15 cm: q = 15 : 50 = 0,3"],
    };
  },
};

// ---------- Turm: Schrägbilder zeichnen ----------
const KLEIN = { breite: 200, hoehe: 150, rand: 14 };
function quaderbild(x, y, z, q, w) {
  const K = quader(x, y, z), P = (n) => schraeg(K.orte[n], q, w), B = blatt([[-0.4, -0.4], [10.6, 8.7]], { ...KLEIN, rand: 8 });
  for (const k of K.kanten) B.linie(P(k[0]), P(k[1]), K.sichtbar.get(k) ? "gerade" : "verdeckt");
  return B.bild("Schrägbild eines Quaders");
}
function pyramidenbild(x, y, spitze, w = 45) {
  const o = { A: [0, 0, 0], B: [x, 0, 0], C: [x, y, 0], D: [0, y, 0] }, P = (n) => schraeg(o[n], 0.5, w), S = spitze, B = blatt([[-0.3, -0.3], [x + y * 0.36 + 0.3, 7]], { ...KLEIN, rand: 20 });
  for (const [k, kl] of [["AB", "gerade"], ["BC", "gerade"], ["CD", "verdeckt"], ["AD", "verdeckt"], ["AC", "hilfslinie"], ["BD", "hilfslinie"]]) B.linie(P(k[0]), P(k[1]), kl);
  for (const n of "ABCD") B.linie(P(n), S, n === "D" ? "verdeckt" : "gerade");
  return B.punkt(S, "S", [0, 1]).bild("Schrägbild einer Pyramide");
}
export const schraegbild = {
  1() {
    const [x, z] = [ganz(4, 6), ganz(2, 4)], y = ganz(4, 6), da = [x, y, z].join();
    if (x === y || z === x || Math.abs(x - z) < 1) return null;
    return auswahl({
      auftrag: "Welches Schrägbild des Quaders ist richtig? Die Schrägbildachse ist [AB].", frage: `ω = 45°, q = 0,5. Breite [AB]: ${x} cm, Tiefe [BC]: ${y} cm, Höhe [AE]: ${z} cm`, daten: da,
      richtig: quaderbild(x, y, z, 0.5, 45), falsch: [[quaderbild(x, y, z, 1, 45), "Hier sind die Kanten nach hinten nicht verkürzt. Mit q = 0,5 sind sie nur halb so lang."], [quaderbild(x, y, z, 0.5, 15), "Hier stimmt der Winkel ω nicht. 45° liegt genau zwischen waagrecht und senkrecht."], [quaderbild(z, y, x, 0.5, 45), "Hier sind Breite und Höhe vertauscht."]],
      tipps: ["Prüfe nacheinander: Breite und Höhe vorne, Winkel nach hinten, Länge nach hinten.", REGEL_BILD, "Breite 60 cm, Höhe 30 cm, Tiefe 40 cm, q = 0,5: vorne ein Rechteck 60 cm mal 30 cm, nach hinten Kanten mit 20 cm unter 45°"],
    });
  },
  2() {
    const K = aus([QUADER, WUERFEL]), achse = aus(["AB", "BC", "CD", "AD"]), kurz = Math.random() < 0.5, u = richtung(K, achse), quer = K.kanten.filter((k) => null3(skalar(u, richtung(K, k))) && null3(richtung(K, k)[2])), wahr = K.kanten.filter((k) => !quer.includes(k) && k !== achse);
    const [gut, schlecht] = kurz ? [quer, wahr] : [wahr, quer];
    return auswahl({
      variante: kurz ? "verkuerzt" : "wahr", auftrag: `Der ${K.name} wird mit der Schrägbildachse [${achse}] gezeichnet. Welche Kante erscheint ${kurz ? "verkürzt" : "in wahrer Länge"}?`, frage: "Die Grundfläche ist ABCD. E liegt über A, F über B, G über C und H über D.",
      richtig: `[${aus(gut)}]`, falsch: schlecht.map((k) => [`[${k}]`, kurz ? "Diese Kante ist parallel zur Zeichenebene. Sie erscheint in wahrer Länge." : `Diese Kante verläuft senkrecht zur Achse [${achse}] nach hinten. Sie wird verkürzt.`]), daten: K.name + achse,
      tipps: [`Welche Kanten sind parallel zu [${achse}], welche zeigen nach oben, welche nach hinten?`, `${REGEL_BILD} Die Schrägbildachse liegt in der Zeichenebene.`, "Eine Schachtel steht mit der langen Seite vor dir. Diese Seite und die Höhe siehst du in wahrer Länge, die Tiefe ist verkürzt"],
    });
  },
  3() {
    const x = ganz(4, 7), y = ganz(4, 7), h = ganz(3, 4), M = schraeg([x / 2, y / 2, 0]), oben = (p) => plus(p, [0, h]), m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], C = schraeg([x, y, 0]), D = schraeg([0, y, 0]);
    return auswahl({
      auftrag: "Die Spitze S liegt senkrecht über dem Mittelpunkt der Grundfläche ABCD. Welches Schrägbild ist richtig?", frage: `Rechteck mit [AB] = ${x} cm und [BC] = ${y} cm, Höhe ${h} cm, ω = 45°, q = 0,5`, daten: [x, y, h].join(),
      richtig: pyramidenbild(x, y, oben(M)), falsch: [[pyramidenbild(x, y, oben([x / 2, 0])), "Hier steht S über der Mitte von [AB]. Zeichne die Diagonalen der Grundfläche ein."], [pyramidenbild(x, y, oben(D)), "Hier steht S über D."], [pyramidenbild(x, y, oben(m([x, 0], C))), "Hier steht S über der Mitte von [BC]. Der Mittelpunkt der Grundfläche liegt im Schnittpunkt der Diagonalen."]],
      tipps: ["Wo liegt im Schrägbild der Mittelpunkt der Grundfläche?", "Die Diagonalen der Grundfläche schneiden sich im Mittelpunkt M. Von M aus wird die Höhe senkrecht nach oben in wahrer Länge gezeichnet.", "Grundfläche zeichnen, beide Diagonalen eintragen, vom Schnittpunkt aus die Höhe 50 cm senkrecht nach oben: Dort ist die Spitze"],
    });
  },
};

// ---------- Nahkampf: wahre Größe und Stützdreieck ----------
const REGEL_WAHR = "In wahrer Größe erscheinen nur Strecken und Winkel in Flächen parallel zur Zeichenebene, zum Beispiel in der Vorderseite.";
const REGEL_STUETZ = "Im Stützdreieck liegen die Strecke und der gesuchte Winkel. Eine Seite steht senkrecht auf der Ebene, deshalb ist es rechtwinklig.";
export const stuetzdreieck = {
  1() {
    const K = aus([QUADER, WUERFEL]), wahr = (p) => null3(richtung(K, p)[1]), alle = paare(K).filter((p) => !["AG", "CE", "BH", "DF"].includes(p)), diag = alle.filter((p) => !K.kanten.includes(p)), hin = Math.random() < 0.6;
    const gut = aus(mischen(hin ? alle.filter(wahr) : alle.filter((p) => !wahr(p)))), falsch = mischen((hin ? alle.filter((p) => !wahr(p)) : alle.filter(wahr))).sort((a, b) => diag.includes(b) - diag.includes(a)).slice(0, 4);
    return auswahl({
      variante: hin ? "wahr" : "verzerrt", auftrag: hin ? "Welche Strecke erscheint im Schrägbild in wahrer Länge?" : "Welche Strecke erscheint im Schrägbild nicht in wahrer Länge?", frage: "Die Schrägbildachse ist [AB].", bild: koerperbild(K, {}), daten: K.name,
      richtig: `[${gut}]`, falsch: falsch.map((p) => [`[${p}]`, hin ? "Diese Strecke führt nach hinten. Sie wird verzerrt." : "Diese Strecke liegt parallel zur Zeichenebene. Sie erscheint in wahrer Länge."]),
      tipps: ["Welche Flächen sind parallel zur Zeichenebene?", REGEL_WAHR, "Bei einem Schrank von vorne siehst du Breite, Höhe und die Diagonale der Tür in wahrer Länge, die Tiefe nicht"],
    });
  },
  2() {
    if (Math.random() < 0.25) {
      const s = aus(["A", "B", "C", "D"]), dreieckName = `${s}MS`, rest = [..."ABCD"].filter((n) => n !== s);
      return auswahl({
        variante: "pyramide", auftrag: `Welches Stützdreieck enthält den Winkel zwischen der Kante [${s}S] und der Grundfläche?`, bild: koerperbild(PYRAMIDE, { geraden: [[`${s}S`, "rot"]], ebenen: [["ABCD", "toenung"]], punkte: ["M"], hilfen: ["AC", "BD", "SM"] }), daten: s,
        richtig: dreieckName, falsch: [...rest.map((n) => [`${[s, n].sort().join("")}S`, `Das Dreieck braucht die Höhe [MS]. Sie steht senkrecht auf der Grundfläche.`]), [`${rest[0]}MS`, `Die Kante [${s}S] ist keine Seite dieses Dreiecks.`]],
        tipps: ["Welche Strecke steht senkrecht auf der Grundfläche?", REGEL_STUETZ, "Zeltstange [PQ] senkrecht, Spannseil [QR] zum Boden: Das Stützdreieck ist PQR"],
      });
    }
    const K = aus([QUADER, WUERFEL]), [g, h] = aus([["A", "G"], ["B", "H"], ["C", "E"], ["D", "F"]]), e = aus(K.flaechen), [s, p] = e.includes(g) ? [g, h] : [h, g], f = lotfuss(K, p, e), name = (...n) => n.sort().join("");
    if (!f) return null;
    return auswahl({
      variante: "quader", auftrag: `Welches Stützdreieck enthält den Winkel zwischen der Geraden ${s + p} und der Ebene ${e}?`, bild: koerperbild(K, { geraden: [[s + p, "rot"]], ebenen: [[e, "toenung"]] }), daten: [K.name, s, p, e].join(),
      richtig: name(s, p, f), falsch: K.ecken.filter((n) => ![s, p, f].includes(n)).map((n) => [name(s, p, n), `Das Lot von ${p} auf die Ebene trifft sie in ${f}. Diese Ecke muss im Dreieck vorkommen.`]),
      tipps: [`Wo trifft das Lot von ${p} die gefärbte Ebene?`, REGEL_STUETZ, "Ein Seil [PQ] führt vom Boden in P zur Zimmerdecke in Q. Senkrecht unter Q liegt R am Boden: Das Stützdreieck ist PQR"],
    });
  },
  3() {
    const s = aus(["A", "B", "C", "D"]), gegen = { A: "C", B: "D", C: "A", D: "B" }[s], e = ganz(38, 72), art = ganz(0, 2), dach = art === 2, bild = koerperbild(PYRAMIDE, dach ? { geraden: [["KS", "rot"]], ebenen: [["BCS", "toenung2"]], punkte: ["M", "K"], hilfen: ["AC", "BD", "SM", "MK"] } : { geraden: [[`${s}S`, "rot"], ...(art ? [[`${gegen}S`, "rot"]] : [])], ebenen: [["ABCD", "toenung"]], punkte: ["M"], hilfen: ["AC", "BD", "SM"] });
    if (e === 45) return null;
    const n = art === 1 ? 180 - 2 * e : 90 - e, ziel = art === 1 ? `∠${s}S${gegen}` : dach ? "∠KSM" : `∠${s}SM`;
    if (n === e) return null;
    return {
      variante: ["kante", "gegenueber", "flaeche"][art],
      auftrag: dach ? `Die Seitenfläche BCS schließt mit der Grundfläche einen Winkel von ${e}° ein. K ist die Mitte von [BC]. Berechne ${ziel}.` : `Die Kante [${s}S] der geraden Pyramide schließt mit der Grundfläche einen Winkel von ${e}° ein. Berechne ${ziel}.`,
      bild, daten: [s, e].join(), zeilen: [`${dach ? "∠MKS" : `∠M${s}S`} = ${e}°`, `${ziel} = {0}°`], loesung: [n],
      fehler: [[(w) => art === 1 && w[0] === 90 - e, `Das ist nur der halbe Winkel, nämlich ∠${s}SM.`], [(w) => art !== 1 && w[0] === 180 - e, "Im Stützdreieck gibt es bei M noch einen rechten Winkel."], [(w) => art !== 1 && w[0] === 180 - 2 * e, `Gefragt ist nur der Winkel im Stützdreieck ${dach ? "KMS" : `${s}MS`}.`], [(w) => w[0] === e, "Diese beiden Winkel sind im Allgemeinen nicht gleich groß."]],
      tipps: ["Welches rechtwinklige Dreieck enthält den gegebenen Winkel?", `${REGEL_STUETZ} Die Winkelsumme beträgt 180°.`, "Winkel an der Grundfläche 20°, rechter Winkel bei M: An der Spitze bleiben im Stützdreieck 180° − 90° − 20° = 70°"],
    };
  },
};

// ---------- Fernkampf: Neigungswinkel bauen ----------
// [Situation, richtiger Winkel, falsche Winkel]
const NEIGUNGEN = [
  ["Eine Leiter lehnt an einer senkrechten Wand. Wie misst man den Winkel zwischen Leiter und waagrechtem Boden?", "zwischen der Leiter und ihrer senkrechten Projektion auf den Boden", ["zwischen der Leiter und der Wand", "zwischen der Wand und dem Boden"]],
  ["Ein Spannseil führt von der Spitze eines Mastes zum Boden. Wie misst man den Winkel zwischen Seil und Boden?", "zwischen dem Seil und der Strecke vom Seilende zum Fuß des Mastes", ["zwischen dem Seil und dem Mast", "zwischen dem Mast und dem Boden"]],
  ["Eine Rampe führt gerade nach oben zu einer Tür. Wie misst man ihre Neigung zum Boden?", "senkrecht zur unteren Kante der Rampe, zwischen Rampe und Boden", ["entlang der unteren Kante der Rampe", "zwischen der Rampe und der Türkante"]],
  ["Eine Dachfläche trifft auf den waagrechten Dachboden. Wie misst man die Dachneigung?", "senkrecht zur Traufe, zwischen Dachfläche und Dachboden", ["entlang der Traufe", "zwischen der Dachfläche und der Senkrechten"]],
  ["Eine Klappe ist an einer Kante befestigt und halb geöffnet. Wie misst man den Öffnungswinkel?", "senkrecht zur Kante mit den Scharnieren", ["entlang der Kante mit den Scharnieren", "entlang der Diagonale der Klappe"]],
  ["Ein Sonnenstrahl trifft schräg auf einen waagrechten Platz. Wie misst man den Winkel zwischen Strahl und Platz?", "zwischen dem Strahl und seiner senkrechten Projektion auf den Platz", ["zwischen dem Strahl und der Senkrechten", "zwischen dem Strahl und irgendeiner Linie auf dem Platz"]],
  ["Ein Buch liegt aufgeschlagen, eine Seite steht schräg hoch. Wie misst man den Winkel zwischen den beiden Seiten?", "senkrecht zum Buchrücken", ["entlang des Buchrückens", "zwischen den Diagonalen der Seiten"]],
  ["Ein schräger Pfahl steckt im waagrechten Boden. Wie misst man seine Neigung zum Boden?", "zwischen dem Pfahl und seiner senkrechten Projektion auf den Boden", ["zwischen dem Pfahl und der Senkrechten", "zwischen dem Pfahl und irgendeiner Linie am Boden"]],
  ["Ein Laptop ist aufgeklappt. Wie misst man den Winkel zwischen Bildschirm und Tastatur?", "senkrecht zum Scharnier", ["entlang des Scharniers", "zwischen den Diagonalen von Bildschirm und Tastatur"]],
];
const BAUTEN = [["der First eines Daches", "über dem Dachboden"], ["die Spitze einer Pyramide", "über der Grundfläche"], ["die Spitze eines Zeltes", "über dem Boden"], ["das obere Ende einer Rampe", "über dem Hof"], ["die Spitze eines Turmdaches", "über der Dachkante"]];
function dachbild(w, texte, gesucht) {
  const h = Math.tan((w * Math.PI) / 180), A = [-1, 0], B0 = [1, 0], F = [0, h], u = [0.75, 0.5], P = (p) => plus(p, u), t = -0.55, B = blatt([[-1, t], [1.75, h + 0.5]], { rand: 26 });
  B.vieleck([B0, P(B0), P(F), F], "toenung2").linie(A, B0).linie(A, F, "rot").linie(B0, F, "rot").linie(F, P(F)).linie(B0, P(B0)).linie(P(B0), P(F));
  for (const x of [-1, 1]) B.linie([x, 0], [x, t]);
  B.linie([-1, t], [1, t]).linie([1, t], plus([1, t], u)).linie(plus([1, t], u), P(B0));
  return B.winkel(A, B0, F, texte[0], gesucht === 0 ? "gesucht" : "", 34).winkel(F, A, B0, texte[1], gesucht === 1 ? "gesucht" : "", 24).bild("Haus mit Satteldach, beide Dachflächen gleich geneigt");
}
export const bauen = {
  1() {
    const [frage, richtig, falsch] = aus(NEIGUNGEN);
    return auswahl({
      auftrag: "Zwischen welchen Linien liegt der Winkel?", frage, richtig, falsch: falsch.map((f) => [f, "So erhältst du nicht den gesuchten Winkel. Denke an das Lot auf die Ebene oder an die gemeinsame Kante."]),
      tipps: ["Geht es um eine Gerade und eine Ebene oder um zwei Ebenen?", `Gerade und Ebene: ${REGEL_NEIGUNG} Zwei Ebenen: ${REGEL_EBENEN}`, "Eine Tür ist geöffnet: Man misst waagrecht, also senkrecht zur Kante mit den Scharnieren"],
    });
  },
  2() {
    const w = ganz(24, 56), hin = Math.random() < 0.6, first = 180 - 2 * w;
    if (w === 45 || w === 60 || w === first) return null;
    return {
      variante: hin ? "first" : "neigung", auftrag: hin ? "Beide Dachflächen haben dieselbe Neigung. Welchen Winkel φ schließen sie am First ein?" : "Beide Dachflächen haben dieselbe Neigung φ. Berechne sie aus dem Winkel am First.",
      bild: dachbild(w, hin ? [`${w}°`, "φ"] : ["φ", `${first}°`], hin ? 1 : 0), daten: [w, hin].join(), zeilen: ["φ = {0}°"], loesung: [hin ? first : w],
      fehler: hin ? [[(x) => x[0] === 90 - w, "Das ist nur der halbe Winkel am First."], [(x) => x[0] === 180 - w, "Beide Dachflächen sind geneigt. Ziehe den Winkel zweimal ab."], [(x) => x[0] === 2 * w, "Ziehe das noch von 180° ab."]]
        : [[(x) => x[0] === 180 - first, "Das sind beide Neigungswinkel zusammen. Teile noch durch 2."], [(x) => gleich(x[0], first / 2), "Halbiert wird nicht der Winkel am First, sondern der Rest bis 180°."]],
      tipps: ["Was für ein Dreieck ist die Giebelfläche?", "Die Giebelfläche ist gleichschenklig: Beide Basiswinkel sind so groß wie die Dachneigung. Die Winkelsumme beträgt 180°.", "Dachneigung 20°: 180° − 2 · 20° = 140° am First"],
    };
  },
  3() {
    const m = aus([20, 50, 100, 200, 250, 500]), x = ganz(20, 95) / 10, echt = rund((x * m) / 100), [was, wo] = aus(BAUTEN), hin = Math.random() < 0.65;
    if (echt < 1.5 || echt > 45 || Math.abs(echt * 100 - Math.round(echt * 100)) > 1e-9) return null;
    return {
      variante: hin ? "natur" : "plan", auftrag: hin ? `Im Stützdreieck wurde die Höhe gemessen. Wie hoch liegt ${was} ${wo}?` : `Zeichne das Stützdreieck im Maßstab: Wie lang wird die Höhe? In Wirklichkeit liegt ${was} ${zahl(echt)} m ${wo}.`, frage: `Maßstab 1 : ${zahl(m)}`,
      zeilen: hin ? [`gezeichnet: ${cm(x)}`, "Höhe: {0} m"] : [`Höhe: ${zahl(echt)}\u202fm`, "gezeichnet: {0} cm"], loesung: [hin ? echt : x],
      fehler: hin ? [[(w) => gleich(w[0], rund(x * m)), "Das sind cm. Rechne noch in m um."], [(w) => gleich(w[0], x * 10) || gleich(w[0], echt * 10), "Prüfe Maßstab und Umrechnung: 1 m = 100 cm."], [(w) => gleich(w[0], x), "Beachte den Maßstab."]]
        : [[(w) => gleich(w[0], echt), "Beachte den Maßstab."], [(w) => gleich(w[0], rund(echt * 100)), "Du hast nur in cm umgerechnet. Teile noch durch die Maßstabszahl."], [(w) => gleich(w[0], rund(x / 10)) || gleich(w[0], rund(x * 10)), "Prüfe die Umrechnung: 1 m = 100 cm."]],
      tipps: ["Was bedeutet 1 cm in der Zeichnung in Wirklichkeit?", "Das Stützdreieck wird in wahrer Form gezeichnet, nicht im Schrägbild. Maßstab 1 : n heißt: 1 cm entspricht n cm.", "1 : 300, 10 cm: 10 · 300 cm = 3000 cm = 30 m"],
    };
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Lage von Geraden", geraden],
  steinbruch: ["Gerade und Ebene", geradeEbene],
  feld: ["Winkel zwischen Gerade und Ebene", neigung],
  muehle: ["Winkel zwischen Ebenen", ebenen],
  baeckerei: ["Verkürzte Kanten", verkuerzung],
  turm: ["Schrägbilder", schraegbild],
  wache: ["Wahre Größe und Stützdreieck", stuetzdreieck],
  werfer: ["Neigungen bauen", bauen],
});
export const typenFuer = () => TYPEN;
