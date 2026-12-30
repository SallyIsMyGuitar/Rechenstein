// Aufgabenvorlagen zum Lernbereich „Raumgeometrie“ der Klasse 8.
// WPFG I: Symmetrie von Körpern, Rotationskörper, räumliches Koordinatensystem.
// WPFG II/III: Schrägbilder, wahre Größe, Stützdreiecke. Ein Teil davon stammt aus raumgeometrie.js (Klasse 7, WPFG I).
import { ganz, aus, mischen, zahl } from "./satz.js";
import { auswahl, bei, einordnen, halb, nichtNull, passend, rund, themaTypen } from "./vorlagen.js";
import { blatt, mitte3, plus, polar } from "./skizze.js";
import { bauen, betrag, koerper, koerperbild, neigung, quader, schraegbild, skalar, stuetzdreieck, v3, verkuerzung } from "./raumgeometrie.js";

const cm = (n) => `${zahl(n)}\u202fcm`;
const halbe = (a, b) => ganz(2 * a, 2 * b) / 2;
const p3 = (name, l) => `<span class="ganz">${name}(${l.map((n) => (typeof n === "number" ? zahl(n) : n)).join('<i class="strich">|</i>')})</span>`;
const P3FELD = (name, i = 0) => p3(name, [0, 1, 2].map((k) => `{${i + k}}`));
const summe3 = (a, b) => a.map((n, i) => n + b[i]), mal3 = (a, k) => a.map((n) => n * k), gleich3 = (a, b) => betrag(v3(a, b)) < 1e-6;

// ---------- Körper mit Hilfspunkten ----------
// Kantenmitten heißen wie die Kante (AB), Flächenmitten wie die Fläche (ABCD)
function mitHilfen(name, orte, flaechen) {
  const K = koerper(name, orte, flaechen), zusatz = {};
  for (const n of [...K.kanten, ...flaechen]) zusatz[n] = mal3([...n].map((e) => orte[e]).reduce(summe3), 1 / n.length);
  return { ...K, orte: { ...orte, ...zusatz } };
}
const ausQuader = (K) => mitHilfen(K.name, Object.fromEntries(K.ecken.map((e) => [e, K.orte[e]])), K.flaechen);
const pyramide = (x, y, z, name) => mitHilfen(name, { A: [0, 0, 0], B: [x, 0, 0], C: [x, y, 0], D: [0, y, 0], S: [x / 2, y / 2, z] }, ["ABCD", "ABS", "BCS", "CDS", "ADS"]);
const Q = ausQuader(quader(4.4, 3.2, 2.6)), S = ausQuader(quader(3, 3, 4, "quadratische Säule")), W = ausQuader(quader(3.4, 3.4, 3.4, "Würfel")), PQ = pyramide(4, 4, 3.6, "gerade Pyramide mit quadratischer Grundfläche"), PR = pyramide(4.6, 3, 3.6, "gerade Pyramide mit rechteckiger Grundfläche");
const NAME = new Map([[Q, "Quader mit drei verschiedenen Kantenlängen"], [S, "quadratische Säule ABCDEFGH, ABCD ist ein Quadrat"], [W, "Würfel"], [PQ, "gerade Pyramide mit quadratischer Grundfläche"], [PR, "gerade Pyramide mit rechteckiger Grundfläche"]]);
const quer = (a, b, n) => a.map((x, i) => x + n[i] * b);
const kreuz = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
// Spiegelung an der Ebene durch drei Punkte, Drehung um eine Achse
function spiegelnAn(K, ebene) { const [a, b, c] = ebene.map((n) => K.orte[n]), n = kreuz(v3(a, b), v3(a, c)); return (p) => quer(p, (-2 * skalar(n, v3(a, p))) / skalar(n, n), n); }
function drehenUm(K, [von, nach], w) {
  const a = K.orte[von], u = v3(a, K.orte[nach]), l = betrag(u), e = mal3(u, 1 / l), c = Math.cos((w * Math.PI) / 180), s = Math.sin((w * Math.PI) / 180);
  return (p) => { const v = v3(a, p), k = kreuz(e, v), d = skalar(e, v) * (1 - c); return a.map((x, i) => x + v[i] * c + k[i] * s + e[i] * d); };
}
const bildecke = (K, f, e) => K.ecken.find((x) => gleich3(K.orte[x], f(K.orte[e])));
const symmetrisch = (K, f) => K.ecken.every((e) => bildecke(K, f, e));
const EBENEN8 = [["AB", "CD", "GH", "EF"], ["BC", "AD", "EH", "FG"], ["AE", "BF", "CG", "DH"], ["A", "C", "G", "E"], ["B", "D", "H", "F"], ["A", "B", "G", "H"], ["C", "D", "E", "F"], ["B", "C", "H", "E"], ["A", "D", "G", "F"]];
const EBENEN5 = [["A", "C", "S"], ["B", "D", "S"], ["AB", "CD", "S"], ["BC", "AD", "S"]];
const ebenenVon = (K) => (K.ecken.length === 8 ? EBENEN8 : EBENEN5);
const ACHSEN8 = [["ABCD", "EFGH"], ["ABFE", "CDHG"], ["BCGF", "ADHE"], ["A", "G"], ["B", "H"], ["AE", "CG"], ["BF", "DH"], ["AB", "GH"], ["BC", "EH"]];
const ACHSEN5 = [["ABCD", "S"], ["BC", "AD"], ["A", "S"], ["A", "C"]];
const achsenVon = (K) => (K.ecken.length === 8 ? ACHSEN8 : ACHSEN5);
const WINKEL = [90, 120, 180];
const kleinster = (K, a) => WINKEL.find((w) => symmetrisch(K, drehenUm(K, a, w)));

// ---------- WPFG I, Holzfäller: Symmetrieebenen ----------
const REGEL_EBENE = "Eine Symmetrieebene zerlegt den Körper in zwei spiegelbildliche Hälften. Jede Ecke hat ihr Spiegelbild auf der anderen Seite, gleich weit von der Ebene entfernt.";
const ANZAHL_E = [["Quader mit drei verschiedenen Kantenlängen", 3, "Je eine Ebene halbiert die parallelen Kanten einer Richtung."], ["quadratische Säule, die kein Würfel ist", 5, "Drei Ebenen halbieren Kanten, dazu kommen zwei Diagonalebenen durch die Quadrate."], ["Würfel", 9, "Drei Ebenen halbieren Kanten, sechs verlaufen durch Flächendiagonalen."], ["gerade Pyramide mit quadratischer Grundfläche", 4, "Alle Ebenen verlaufen durch die Spitze. Es sind so viele wie die Symmetrieachsen des Quadrats."], ["gerade Pyramide mit rechteckiger, nicht quadratischer Grundfläche", 2, "Alle Ebenen verlaufen durch die Spitze. Es sind so viele wie die Symmetrieachsen des Rechtecks."], ["gerades Prisma mit gleichseitigem Dreieck als Grundfläche", 4, "Drei Ebenen gehören zu den Symmetrieachsen des Dreiecks, eine halbiert die Höhe."], ["gerades Prisma mit regelmäßigem Sechseck als Grundfläche", 7, "Sechs Ebenen gehören zu den Symmetrieachsen des Sechsecks, eine halbiert die Höhe."], ["gerades Prisma mit regelmäßigem Fünfeck als Grundfläche", 6, "Fünf Ebenen gehören zu den Symmetrieachsen des Fünfecks, eine halbiert die Höhe."], ["gerade Pyramide mit regelmäßigem Sechseck als Grundfläche", 6, "Alle Ebenen verlaufen durch die Spitze. Es sind so viele wie die Symmetrieachsen des Sechsecks."]];
const anzahlAufgabe = (liste, was, regel, tipp) => {
  const [k, n, grund] = aus(liste);
  return {
    auftrag: `Wie viele ${was} hat der Körper?`, frage: `Körper: ${k}`, zeilen: ["Anzahl: {0}"], loesung: [n],
    fehler: [[(w) => w[0] < n, `Es gibt noch mehr. ${grund}`], [(w) => w[0] > n, `So viele sind es nicht. ${grund}`]],
    tipps: ["Welche Symmetrien hat die Grundfläche? Kommt noch etwas dazu?", regel, tipp],
  };
};
const symmetrieebenen = {
  1() {
    const K = aus([Q, Q, S, W, PQ, PR]), e = aus(ebenenVon(K)), ja = symmetrisch(K, spiegelnAn(K, e)), grund = ja ? "Beim Spiegeln an der Ebene geht jede Ecke in eine Ecke über." : "Beim Spiegeln an der Ebene landen Ecken außerhalb des Körpers. Beide Hälften sind zwar gleich groß, aber nicht spiegelbildlich.";
    if (!ja && Math.random() < 0.2) return null;
    return einordnen({
      variante: ja ? "ja" : "nein", auftrag: "Ist die markierte Ebene eine Symmetrieebene?", frage: `Körper: ${NAME.get(K)}`, daten: e.join(), bild: koerperbild(K, { ebenen: [[e, "toenung"]] }), antworten: [["ja", grund], ["nein", grund]], richtig: ja ? 0 : 1,
      tipps: ["Stell dir die Ebene als Spiegel vor. Liegt das Spiegelbild jeder Ecke wieder auf einer Ecke?", REGEL_EBENE, "Ein Buch: Die Ebene durch zwei gegenüberliegende Ecken des Deckels, senkrecht zum Deckel, ist keine Symmetrieebene"],
    });
  },
  2: () => anzahlAufgabe(ANZAHL_E, "Symmetrieebenen", `${REGEL_EBENE} Bei geraden Prismen kommt zu den Ebenen durch die Achsen der Grundfläche die Ebene auf halber Höhe dazu.`, "Gerades Prisma mit regelmäßigem Achteck: 8 + 1 = 9 Symmetrieebenen"),
  3() {
    const K = aus([Q, S, W, PQ]), e = aus(ebenenVon(K)), f = spiegelnAn(K, e);
    if (!symmetrisch(K, f)) return null;
    const ecke = aus(K.ecken), b = bildecke(K, f, ecke);
    return auswahl({
      auftrag: `An der markierten Ebene wird gespiegelt. Auf welche Ecke fällt ${ecke}?`, frage: `Körper: ${NAME.get(K)}`, daten: e.join() + ecke, bild: koerperbild(K, { ebenen: [[e, "toenung"]] }), richtig: b,
      falsch: K.ecken.filter((x) => x !== b).map((x) => [x, b === ecke ? `${ecke} liegt in der Ebene und bleibt deshalb fest.` : x === ecke ? `${ecke} liegt nicht in der Ebene, bleibt also nicht fest.` : `Die Verbindung von ${ecke} zur Bildecke muss senkrecht auf der Ebene stehen.`]),
      tipps: ["Liegt die Ecke in der Ebene oder daneben?", "Die Strecke zwischen Ecke und Bildecke steht senkrecht auf der Ebene und wird von ihr halbiert. Ecken in der Ebene bleiben fest.", "Spiegelst du ein Zimmer an der Ebene auf halber Höhe, fällt jede Ecke der Decke auf die Ecke darunter"],
    });
  },
};

// ---------- WPFG I, Steinbruch: Symmetrieachsen ----------
const REGEL_ACHSE = "Eine Gerade ist Symmetrieachse, wenn der Körper bei einer Drehung um weniger als 360° um sie mit sich zur Deckung kommt.";
const ANZAHL_A = [["Quader mit drei verschiedenen Kantenlängen", 3, "Je eine Achse verläuft durch die Mitten zweier gegenüberliegender Flächen."], ["Würfel", 13, "3 durch Flächenmitten, 4 durch Ecken, 6 durch Kantenmitten."], ["quadratische Säule, die kein Würfel ist", 5, "3 durch Flächenmitten, 2 durch die Mitten gegenüberliegender Seitenkanten."], ["gerade Pyramide mit quadratischer Grundfläche", 1, "Nur die Gerade durch die Spitze und die Mitte der Grundfläche ist Achse."], ["gerade Pyramide mit regelmäßigem Sechseck als Grundfläche", 1, "Nur die Gerade durch die Spitze und die Mitte der Grundfläche ist Achse."], ["gerades Prisma mit gleichseitigem Dreieck als Grundfläche", 4, "1 durch die Mitten der Dreiecke, 3 auf halber Höhe."], ["gerades Prisma mit regelmäßigem Sechseck als Grundfläche", 7, "1 durch die Mitten der Sechsecke, 6 auf halber Höhe."]];
const achsenbild = (K, a, w = "") => koerperbild(K, { geraden: [[a, "rot"]], ...w });
const symmetrieachsen = {
  1() {
    const K = aus([Q, S, W, PQ, PR]), a = aus(achsenVon(K)), w = kleinster(K, a), grund = w ? `Bei einer Drehung um ${w}° kommt der Körper mit sich zur Deckung.` : "Weder bei 90° noch bei 120° oder 180° kommt der Körper mit sich zur Deckung.";
    return einordnen({
      variante: w ? "ja" : "nein", auftrag: "Ist die rote Gerade eine Symmetrieachse?", frage: `Körper: ${NAME.get(K)}`, daten: a.join(), bild: achsenbild(K, a), antworten: [["ja", grund], ["nein", grund]], richtig: w ? 0 : 1,
      tipps: ["Stell dir einen Spieß durch den Körper vor und drehe ihn. Sieht er vor einer ganzen Drehung wieder gleich aus?", REGEL_ACHSE, "Ein Buch hat eine Symmetrieachse durch die Mitten von Vorder- und Rückdeckel: Nach 180° sieht der Umriss gleich aus"],
    });
  },
  2() {
    if (Math.random() < 0.45) return { variante: "anzahl", ...anzahlAufgabe(ANZAHL_A, "Symmetrieachsen", REGEL_ACHSE, "Gerades Prisma mit regelmäßigem Achteck: 1 durch die Mitten der Achtecke, 8 auf halber Höhe, zusammen 9") };
    const K = aus([Q, S, W, W, PQ]), a = aus(achsenVon(K)), w = kleinster(K, a);
    if (!w) return null;
    return {
      variante: "winkel", auftrag: "Wie groß ist der kleinste Drehwinkel um die rote Achse, bei dem der Körper mit sich zur Deckung kommt?", frage: `Körper: ${NAME.get(K)}`, daten: a.join(), bild: achsenbild(K, a), zeilen: ["φ = {0}°"], loesung: [w],
      fehler: [bei([360], "Nach 360° kommt jeder Körper zur Deckung. Es gibt einen kleineren Winkel."), w < 180 && bei([180], "Es gibt einen kleineren Drehwinkel."), w !== 90 && bei([90], w === 120 ? "An einer Ecke des Würfels treffen sich drei Kanten. Teile 360° durch 3." : "Nach 90° liegen verschieden lange Kanten aufeinander."), bei([60], "An einer Ecke des Würfels treffen sich nur drei Kanten.")].filter(Boolean),
      tipps: ["Schau genau in Richtung der Achse. Welche Figur siehst du?", `${REGEL_ACHSE} Teile 360° durch die Anzahl der gleichen Teile.`, "Säule mit regelmäßigem Achteck, Achse durch die Mitten der Achtecke: 360° : 8 = 45°"],
    };
  },
  3() {
    const K = aus([Q, S, W]), a = aus(achsenVon(K));
    if (kleinster(K, a) === undefined || !symmetrisch(K, drehenUm(K, a, 180))) return null;
    const f = drehenUm(K, a, 180), e = aus(K.ecken), b = bildecke(K, f, e);
    return auswahl({
      auftrag: `Der Körper wird um die rote Achse um 180° gedreht. Auf welche Ecke fällt ${e}?`, frage: `Körper: ${NAME.get(K)}`, daten: a.join() + e, bild: achsenbild(K, a), richtig: b,
      falsch: K.ecken.filter((x) => x !== b).map((x) => [x, x === e ? "Diese Ecke liegt nicht auf der Achse, sie bleibt also nicht fest." : `Verbinde ${e} mit ${x}: Die Strecke muss die Achse rechtwinklig schneiden und von ihr halbiert werden.`]),
      tipps: ["Gehe von der Ecke rechtwinklig zur Achse und genauso weit weiter.", "Bei einer Drehung um 180° ist die Achse die Mitte zwischen Ecke und Bildecke.", "Drehst du ein Zimmer um die senkrechte Achse in der Mitte, fällt jede Bodenecke auf die Bodenecke schräg gegenüber"],
    });
  },
};

// ---------- WPFG I, Feld: Symmetriezentrum ----------
const REGEL_ZENTRUM = "Schneiden sich mehrere Symmetrieachsen in einem Punkt, heißt er Symmetriezentrum. Beim Quader ist er die Mitte jeder Raumdiagonale.";
const ZENTRUM = [["Würfel", 1], ["Quader", 1], ["Kugel", 1], ["Zylinder", 1], ["quadratische Säule", 1], ["Körper aus zwei gleichen Pyramiden mit gemeinsamer quadratischer Grundfläche", 1], ["Körper aus zwei gleichen Kegeln mit gemeinsamer Grundfläche", 1], ["Kegel", 0], ["gerade Pyramide mit quadratischer Grundfläche", 0], ["Halbkugel", 0], ["gerade Pyramide mit rechteckiger Grundfläche", 0], ["Kegelstumpf", 0]];
const zentrum = {
  1() {
    const ja = Math.random() < 0.5, l = ZENTRUM.filter((z) => Boolean(z[1]) === ja), f = ZENTRUM.filter((z) => Boolean(z[1]) !== ja);
    return auswahl({
      variante: ja ? "mit" : "ohne", auftrag: ja ? "Welcher Körper hat ein Symmetriezentrum?" : "Welcher Körper hat kein Symmetriezentrum?", richtig: aus(l)[0],
      falsch: f.map((z) => [z[0], ja ? "Hier gibt es nur eine einzige Symmetrieachse, also keinen Schnittpunkt mehrerer Achsen." : "Hier schneiden sich mehrere Symmetrieachsen in einem Punkt."]),
      tipps: ["Wie viele Symmetrieachsen hat der Körper? Schneiden sie sich?", REGEL_ZENTRUM, "Eine Tonne mit gleichem Boden und Deckel hat ein Symmetriezentrum, ein Trichter nicht"],
    });
  },
  2() {
    const A = [ganz(-3, 4), ganz(-3, 4), ganz(0, 4)], d = [ganz(2, 9), ganz(2, 9), ganz(2, 9)], G = summe3(A, d), M = mal3(summe3(A, G), 0.5);
    return {
      auftrag: "Die Kanten des Quaders ABCDEFGH sind parallel zu den Achsen. Berechne sein Symmetriezentrum Z.", frage: "[AG] ist eine Raumdiagonale.", zeilen: [`${p3("A", A)}, ${p3("G", G)}`, P3FELD("Z")], loesung: M,
      fehler: [bei(mal3(M, 2), "Teile die Summe der Koordinaten noch durch 2."), bei(mal3(d, 0.5), "Das ist der halbe Weg von A nach G. Setze ihn noch an A an."), bei(d, "Das sind die Kantenlängen."), [(w) => w[0] === M[0] && w[1] === M[1] && w[2] !== M[2], "x und y stimmen. Prüfe die z-Koordinate."]],
      tipps: ["Wo liegt Z auf der Raumdiagonale?", `${REGEL_ZENTRUM} Berechne für jede Koordinate den Mittelwert.`, "A(10|20|30), G(14|21|40): Z(12|20,5|35)"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const Z = [ganz(-3, 5), ganz(-3, 5), ganz(1, 6)], P = [ganz(-6, 8), ganz(-6, 8), ganz(0, 9)], R = v3(P, mal3(Z, 2));
      if (P.some((n, i) => n === Z[i]) || new Set(R).size < 2) return null;
      return {
        variante: "punkt", auftrag: "Ein Körper hat das Symmetriezentrum Z. Berechne den Bildpunkt P′ der Ecke P.", zeilen: [`${p3("P", P)}, ${p3("Z", Z)}`, P3FELD("P′")], loesung: R,
        fehler: [bei(mal3(P, -1), "Du hast am Ursprung gespiegelt. Das Zentrum ist Z."), bei(v3(P, Z), "Das ist der Weg von P nach Z. Gehe ihn von Z aus noch einmal."), bei(mal3(summe3(P, Z), 0.5), "Das ist die Mitte von [PZ]. P′ liegt jenseits von Z."), [(w) => w[0] === R[0] && w[1] === R[1] && w[2] !== R[2], "x und y stimmen. Prüfe die z-Koordinate."]],
        tipps: ["Gehe von P nach Z und genauso weit weiter.", "Z ist die Mitte von [PP′], also P′ = 2 · Z − P für jede Koordinate.", "P(10|20|30), Z(12|21|25): P′(14|22|20)"],
      };
    }
    const e = aus(Q.ecken), b = Q.ecken.find((x) => gleich3(summe3(Q.orte[e], Q.orte[x]), summe3(Q.orte.A, Q.orte.G)));
    return auswahl({
      variante: "ecke", auftrag: `Welche Ecke liegt ${e} am Symmetriezentrum gegenüber?`, frage: "Körper: Quader ABCDEFGH", daten: e, bild: koerperbild(Q), richtig: b,
      falsch: Q.ecken.filter((x) => x !== b && x !== e).map((x) => [x, `Die Strecke von ${e} nach ${x} verläuft nicht durch das Innere bis zur Gegenecke. Gesucht ist die Raumdiagonale.`]),
      tipps: ["Welche Ecke hat mit der gegebenen keine gemeinsame Fläche?", REGEL_ZENTRUM, "Im Zimmer liegt der Bodenecke links vorne die Deckenecke rechts hinten gegenüber"],
    });
  },
};

// ---------- WPFG I, Mühle: Rotationskörper ----------
const REGEL_ROT = "Dreht sich ein Flächenstück um eine Achse, entsteht ein Rotationskörper. Rechteck um eine Seite: Zylinder. Rechtwinkliges Dreieck um eine Kathete: Kegel. Halbkreis um den Durchmesser: Kugel.";
const bogen = (m, r, von, bis) => Array.from({ length: 19 }, (_, i) => plus(m, polar(von + ((bis - von) * i) / 18, r)));
// Halbfigur rechts der Achse: [Name des Körpers, Umriss]
const HALB = [["Zylinder", [[0, 0], [1.4, 0], [1.4, 2.4], [0, 2.4]]], ["Kegel", [[0, 0], [1.5, 0], [0, 2.4]]], ["Kugel", bogen([0, 1.3], 1.3, -90, 90)], ["Halbkugel", [[0, 0], ...bogen([0, 0], 1.6, 0, 90)]], ["Kegelstumpf", [[0, 0], [1.7, 0], [0.9, 2], [0, 2]]]];
const ZUSAMMEN = [["Zylinder mit aufgesetztem Kegel", [[0, 0], [1.2, 0], [1.2, 1.4], [0, 2.7]]], ["Zylinder mit aufgesetzter Halbkugel", [[0, 0], [1.1, 0], ...bogen([0, 1.5], 1.1, 0, 90)]], ["zwei Kegel mit gemeinsamer Grundfläche", [[0, 0], [1.3, 1.2], [0, 2.8]]], ["Kegel mit aufgesetzter Halbkugel", [[0, 0], ...bogen([0, 1.7], 1, 0, 90)]], ["zwei verschieden breite Zylinder übereinander", [[0, 0], [1.6, 0], [1.6, 1], [0.8, 1], [0.8, 2.6], [0, 2.6]]], ["Zylinder mit kegelförmiger Vertiefung", [[0, 0], [1.4, 0], [1.4, 2.5], [0, 1.1]]], ["Zylinder mit Halbkugel als Vertiefung", [[0, 0], [1.3, 0], [1.3, 2.6], ...bogen([0, 2.6], 1.3, 0, -90)]], ["Hohlzylinder", [[0.7, 0], [1.6, 0], [1.6, 2.4], [0.7, 2.4]]]];
function halbbild(umriss, mass = {}) {
  const h = Math.max(...umriss.map((p) => p[1])), B = blatt([[-0.6, -0.4], [2, -0.4], [0, h + 0.4]], { breite: 230, hoehe: 210, rand: 12 });
  B.vieleck(umriss, "toenung").vieleck(umriss).linie([0, -0.4], [0, h + 0.4], "rot").text([0, h + 0.4], "Achse", "mass", [-26, 6]);
  return B.bild(mass.name ?? "Flächenstück rechts neben der roten Drehachse");
}
const rotation = {
  1() {
    const [n, u] = aus(HALB);
    return auswahl({
      auftrag: "Das Flächenstück dreht sich um die rote Achse. Welcher Körper entsteht?", daten: n, bild: halbbild(u), richtig: n, falsch: HALB.filter((x) => x[0] !== n).map((x) => [x[0], "Ergänze das Spiegelbild links der Achse. Dann siehst du den Umriss des Körpers."]),
      tipps: ["Spiegle das Flächenstück an der Achse. Welchen Umriss siehst du von der Seite?", REGEL_ROT, "Ein Rechteck, das mit etwas Abstand neben der Achse liegt, erzeugt ein Rohr"],
    });
  },
  2() {
    const [n, u] = aus(ZUSAMMEN);
    return auswahl({
      auftrag: "Das Flächenstück dreht sich um die rote Achse. Welcher Körper entsteht?", daten: n, bild: halbbild(u), richtig: n, falsch: ZUSAMMEN.filter((x) => x[0] !== n).map((x) => [x[0], "Zerlege das Flächenstück in Rechtecke, Dreiecke und Kreisteile. Was erzeugt jedes Stück?"]),
      tipps: ["Zerlege das Flächenstück waagrecht in einfache Teile.", `${REGEL_ROT} Fehlt an der Achse etwas, entsteht eine Vertiefung.`, "Rechteck unten, Viertelkreis darüber: Zylinder mit aufgesetzter Halbkugel"],
    });
  },
  3() {
    const a = halbe(2, 9), b = halbe(2, 9), kegel = Math.random() < 0.4, ganzesD = Math.random() < 0.5;
    if (a === b || a === 2 * b || b === 2 * a) return null;
    return {
      variante: kegel ? "kegel" : ganzesD ? "mitte" : "seite", auftrag: `Berechne Radius und Höhe des ${kegel ? "Kegels" : "Zylinders"}.`,
      frage: kegel ? `Ein rechtwinkliges Dreieck mit den Katheten ${cm(a)} und ${cm(b)} dreht sich um die Kathete mit ${cm(a)}.` : ganzesD ? `Ein Rechteck mit den Seiten ${cm(a)} und ${cm(b)} dreht sich um seine Symmetrieachse parallel zur Seite mit ${cm(a)}.` : `Ein Rechteck mit den Seiten ${cm(a)} und ${cm(b)} dreht sich um die Seite mit ${cm(a)}.`,
      zeilen: ["r = {0} cm", "h = {1} cm"], loesung: [!kegel && ganzesD ? b / 2 : b, a],
      fehler: [bei([a, b], "Die Seite auf der Drehachse wird zur Höhe, nicht zum Radius."), !kegel && ganzesD ? bei([b, a], "Die Achse verläuft durch die Mitte. Der Radius ist nur die halbe Seite.") : bei([b / 2, a], "Die Seite reicht von der Achse bis zum Rand. Das ist schon der Radius."), halb(1, [!kegel && ganzesD ? b / 2 : b, a], "Die Höhe stimmt. Wie weit ist der Rand von der Achse entfernt?")],
      tipps: ["Welche Seite liegt auf der Achse oder parallel dazu?", "Die Höhe liegt in Richtung der Achse. Der Radius ist der Abstand des Randes von der Achse.", "Rechteck 20 cm mal 30 cm, Drehung um die Seite mit 30 cm: r = 20 cm, h = 30 cm"],
    };
  },
};

// ---------- WPFG I, Bäckerei: Axialschnitte ----------
const REGEL_AXIAL = "Ein Axialschnitt enthält die Rotationsachse. Er ist achsensymmetrisch, die Rotationsachse ist seine Symmetrieachse.";
const SCHNITT = [["Zylinder", "Rechteck"], ["Kegel", "gleichschenkliges Dreieck"], ["Kugel", "Kreis"], ["Halbkugel", "Halbkreis"], ["Kegelstumpf", "gleichschenkliges Trapez"], ["Körper aus zwei gleichen Kegeln mit gemeinsamer Grundfläche", "Raute"], ["Körper aus zwei verschieden hohen Kegeln mit gemeinsamer Grundfläche", "Drachenviereck"]];
const axialschnitt = {
  1() {
    const [k, s] = aus(SCHNITT), hin = Math.random() < 0.6;
    return auswahl({
      variante: hin ? "schnitt" : "koerper", auftrag: hin ? "Welche Form hat der Axialschnitt?" : "Zu welchem Rotationskörper gehört dieser Axialschnitt?", frage: hin ? `Körper: ${k}` : `Axialschnitt: ${s}`, richtig: hin ? s : k,
      falsch: SCHNITT.filter((x) => x[0] !== k).map((x) => (hin ? [x[1], `So sieht der Axialschnitt bei einem anderen Körper aus: ${x[0]}.`] : [x[0], `Hier wäre der Axialschnitt ein anderer: ${x[1]}.`])),
      tipps: ["Schneide den Körper in Gedanken genau entlang der Achse durch. Was siehst du auf der Schnittfläche?", REGEL_AXIAL, "Ein Rohr, der Länge nach durch die Achse geschnitten, zeigt zwei gleiche Rechtecke"],
    });
  },
  2() {
    const r = halbe(1, 8), h = halbe(2, 12), hin = Math.random() < 0.6, zyl = Math.random() < 0.5;
    if (h === r || h === 2 * r) return null;
    const [k, form, breite] = zyl ? ["Zylinder", "Rechteck", "Breite"] : ["Kegel", "gleichschenkliges Dreieck", "Basis"];
    return {
      variante: `${hin ? "hin" : "rueck"}-${k}`, auftrag: hin ? `Der Axialschnitt ist ein ${form}. Wie groß sind ${breite} und Höhe (in cm)?` : `Berechne Radius und Höhe des ${zyl ? "Zylinders" : "Kegels"} (in cm).`,
      frage: hin ? `${k}: Radius der Grundfläche ${cm(r)}, Höhe ${cm(h)}` : `Der Axialschnitt ist ein ${form}: ${breite} ${cm(2 * r)}, Höhe ${cm(h)}`, zeilen: [hin ? `${breite}: {0} cm` : "r = {0} cm", hin ? "Höhe: {1} cm" : "h = {1} cm"], loesung: hin ? [2 * r, h] : [r, h],
      fehler: [bei(hin ? [r, h] : [2 * r, h], hin ? "Der Schnitt geht durch die ganze Grundfläche. Seine Breite ist der Durchmesser." : "Das ist der Durchmesser. Der Radius ist halb so groß."), bei(hin ? [h, 2 * r] : [h, r], "Du hast die beiden vertauscht.")],
      tipps: ["Geht der Schnitt durch den Mittelpunkt der Grundfläche?", `${REGEL_AXIAL} Er ist unten so breit wie der Durchmesser der Grundfläche.`, "Zylinder mit r = 20 cm und h = 30 cm: Rechteck 40 cm mal 30 cm"],
    };
  },
  3() {
    const r = ganz(2, 9), h = ganz(3, 14), art = aus(["zylinderU", "zylinderA", "kegelA", "zusammen"]), h2 = ganz(2, 8);
    if (h === r || h === 2 * r || h2 === h) return null;
    const [frage, l, f] = { zylinderU: [`Berechne den Umfang des Axialschnitts (in cm).|Zylinder: r = ${r} cm, h = ${h} cm|cm`, 2 * (2 * r + h), [[2 * (r + h), "Die Breite des Rechtecks ist der Durchmesser, nicht der Radius."], [2 * r * h, "Das ist der Flächeninhalt."], [2 * r + h, "Das ist nur der halbe Umfang."]]], zylinderA: [`Berechne den Flächeninhalt des Axialschnitts (in cm²).|Zylinder: r = ${r} cm, h = ${h} cm|cm²`, 2 * r * h, [[r * h, "Die Breite des Rechtecks ist der Durchmesser, nicht der Radius."], [2 * (2 * r + h), "Das ist der Umfang."]]], kegelA: [`Berechne den Flächeninhalt des Axialschnitts (in cm²).|Kegel: r = ${r} cm, h = ${h} cm|cm²`, r * h, [[2 * r * h, "Der Axialschnitt ist ein Dreieck. Halbiere noch."], [(r * h) / 2, "Die Basis des Dreiecks ist der Durchmesser, nicht der Radius."]]], zusammen: [`Berechne den Flächeninhalt des Axialschnitts (in cm²).|Zylinder mit r = ${r} cm und h = ${h} cm, darauf ein Kegel mit gleichem Radius und ${h2} cm Höhe|cm²`, 2 * r * h + r * h2, [[2 * r * (h + h2), "Der Kegel ergibt ein Dreieck, kein Rechteck."], [r * h + (r * h2) / 2, "Die Breite ist der Durchmesser, nicht der Radius."], [2 * r * h, "Das Dreieck fehlt noch."]]] }[art], [auftrag, was, e] = frage.split("|");
    return {
      variante: art, auftrag, frage: was, zeilen: [`{0} ${e}`], loesung: [l], fehler: f.map(([n, t]) => bei([n], t)),
      tipps: ["Skizziere den Axialschnitt und trage die Maße ein.", "Zylinder: Rechteck mit den Seiten 2r und h. Kegel: Dreieck mit der Basis 2r und der Höhe h.", "r = 20 cm, h = 30 cm: Zylinder 40 · 30 = 1200 cm², Kegel ½ · 40 · 30 = 600 cm²"],
    };
  },
};

// ---------- Räumliches Koordinatensystem ----------
const REGEL_3D = "P(x|y|z): Gehe vom Ursprung x Einheiten nach vorne, dann y nach rechts und zuletzt z nach oben. Negative Zahlen gehen in die Gegenrichtung.";
const im3D = ([x, y, z]) => [y - x * 0.5, z - x * 0.5];
function achsenkreuz({ punkte = [], kanten = [], verdeckt = [], wege = [], bis = [5, 6, 5] }) {
  const B = blatt([im3D([bis[0] + 0.4, 0, 0]), im3D([0, bis[1] + 0.6, 0]), im3D([0, 0, bis[2] + 0.5]), [0, -bis[0] / 2]], { breite: 330, hoehe: 290, rand: 16 });
  [[0.5, "x", [-6, 12]], [0.6, "y", [2, -14]], [0.5, "z", [12, 2]]].forEach(([mehr, name, weg], i) => {
    const e = [0, 0, 0]; e[i] = bis[i] + mehr;
    B.linie([0, 0], im3D(e)).text(im3D(e), name, "skala gross", weg);
    for (let n = 1; n <= bis[i]; n += 1) { const p = [0, 0, 0]; p[i] = n; const q = im3D(p), t = i === 1 ? [0, 0.09] : [0.09, 0]; B.linie(plus(q, t), plus(q, [-t[0], -t[1]])); if (n === 1 || i !== 0) B.text(q, zahl(n), "skala", [[-14, 0], [0, 14], [-12, 0]][i]); }
  });
  for (const [p, q] of wege) B.linie(im3D(p), im3D(q), "hilfslinie");
  for (const [p, q] of verdeckt) B.linie(im3D(p), im3D(q), "verdeckt");
  for (const [p, q] of kanten) B.linie(im3D(p), im3D(q), "blau");
  for (const [n, p, weg = [0.7, 0.7]] of punkte) B.punkt(im3D(p), n, weg);
  return B.bild(`Räumliches Koordinatensystem${punkte.length ? ` mit ${punkte.map((p) => p[0]).join(", ")}` : ""}`);
}
const wegZu = ([x, y, z]) => [[[x, 0, 0], [x, y, 0]], [[0, y, 0], [x, y, 0]], [[x, y, 0], [x, y, z]]];
const punkteRaum = {
  1() {
    const P = [ganz(1, 5), ganz(1, 6), ganz(1, 5)];
    if (new Set(P).size < 3) return null;
    return {
      auftrag: "Lies die Koordinaten von P ab. Die gestrichelten Linien helfen dir.", daten: P.join(), bild: achsenkreuz({ punkte: [["P", P]], wege: wegZu(P) }), zeilen: [P3FELD("P")], loesung: P,
      fehler: [bei([P[1], P[0], P[2]], "Du hast x und y vertauscht. Die x-Achse zeigt nach vorne, die y-Achse nach rechts."), bei([P[0], P[2], P[1]], "Du hast y und z vertauscht. z ist die Höhe."), [(w) => w[0] === P[0] && w[1] === P[1] && w[2] !== P[2], "x und y stimmen. Prüfe die Höhe z."], [(w) => w[1] === P[1] && w[2] === P[2] && w[0] !== P[0], "y und z stimmen. Gehe parallel zur y-Achse zurück zur x-Achse."]],
      tipps: ["Folge der senkrechten gestrichelten Linie nach unten in die xy-Ebene.", REGEL_3D, "7 nach vorne, 9 nach rechts, 8 nach oben: P(7|9|8)"],
    };
  },
  2() {
    const P = [ganz(-6, 8), ganz(-6, 8), ganz(1, 9)], [x, y, z] = P;
    if (!x || !y || Math.abs(x) === Math.abs(y) || Math.random() < 0.5) {
      const art = ganz(0, 5), a = nichtNull(-6, 9), b = nichtNull(-6, 9), [text, r, regel] = [["in der xy-Ebene", [a, b, 0], "In der xy-Ebene ist z = 0."], ["in der xz-Ebene", [a, 0, b], "In der xz-Ebene ist y = 0."], ["in der yz-Ebene", [0, a, b], "In der yz-Ebene ist x = 0."], ["auf der x-Achse", [a, 0, 0], "Auf der x-Achse sind y = 0 und z = 0."], ["auf der y-Achse", [0, a, 0], "Auf der y-Achse sind x = 0 und z = 0."], ["auf der z-Achse", [0, 0, a], "Auf der z-Achse sind x = 0 und y = 0."]][art];
      const f = art < 3 ? [[a, b, 0], [a, 0, b], [0, a, b]].filter((q) => q.join() !== r.join()).concat([[a, b, a]]) : [[a, 0, 0], [0, a, 0], [0, 0, a]].filter((q) => q.join() !== r.join()).concat([[a, a, a]]);
      return auswahl({
        variante: "lage", auftrag: `Welcher Punkt liegt ${text}?`, richtig: p3("", r), falsch: f.map((q) => [p3("", q), regel]),
        tipps: ["Welche Koordinate muss null sein, wenn du dich nicht in diese Richtung bewegst?", "Eine Ebene durch zwei Achsen enthält alle Punkte, bei denen die dritte Koordinate null ist. Auf einer Achse sind zwei Koordinaten null.", "(20|30|0) liegt in der xy-Ebene, (20|0|0) auf der x-Achse"],
      });
    }
    const [name, l] = aus([["xy-Ebene", [x, y, 0]], ["xz-Ebene", [x, 0, z]], ["yz-Ebene", [0, y, z]]]);
    return {
      variante: "lot", auftrag: `Von P wird das Lot auf die ${name} gefällt. Bestimme den Lotfußpunkt F.`, zeilen: [p3("P", P), P3FELD("F")], loesung: l,
      fehler: [[(w) => ["xy-Ebene", "xz-Ebene", "yz-Ebene"].some((_, i) => [[x, y, 0], [x, 0, z], [0, y, z]][i].every((n, k) => n === w[k])), `Das ist der Lotfußpunkt in einer anderen Ebene.`], bei(P, "Das ist P selbst. Der Fußpunkt liegt in der Ebene."), bei(P.map((n, i) => (l[i] ? n : -n)), "Du hast P an der Ebene gespiegelt. Der Lotfußpunkt liegt genau in der Ebene.")].map(([f, h]) => [(w) => !l.every((n, i) => n === w[i]) && f(w), h]),
      tipps: ["Welche Koordinate ist in dieser Ebene immer null?", "Beim Lot auf eine Koordinatenebene ändert sich nur die Koordinate, die nicht zur Ebene gehört. Sie wird null.", "P(20|30|40), Lot auf die xy-Ebene: F(20|30|0)"],
    };
  },
  3() {
    const P = [ganz(-6, 6), ganz(-6, 6), ganz(0, 6)], d = [nichtNull(-6, 6), nichtNull(-6, 6), nichtNull(-4, 8)], R = summe3(P, d), wort = [["vorne", "hinten"], ["rechts", "links"], ["oben", "unten"]], reihe = mischen([0, 1, 2]);
    if (R[2] < 0) return null;
    return {
      auftrag: "Bestimme die Koordinaten von Q.", frage: `Von P aus geht es ${reihe.map((i) => `${Math.abs(d[i])} nach ${wort[i][d[i] < 0 ? 1 : 0]}`).join(", ").replace(/, ([^,]*)$/, " und $1")} zu Q.`, zeilen: [p3("P", P), P3FELD("Q")], loesung: R,
      fehler: [bei(d, "Das ist nur der Weg. Beginne bei P, nicht beim Ursprung."), bei(summe3(P, d.map(Math.abs)), "Nach hinten, links und unten gehst du in die Gegenrichtung der Achsen. Subtrahiere dort."), bei(summe3(P, reihe.map((i) => d[i])), "Achte auf die Reihenfolge: x vorne, y rechts, z oben."), [(w) => w.filter((n, i) => n === R[i]).length === 2, "Zwei Koordinaten stimmen. Prüfe die dritte."]],
      tipps: ["Welche Richtung gehört zu welcher Achse?", REGEL_3D, "P(10|20|30), 5 nach links und 2 nach oben: Q(10|15|32)"],
    };
  },
};
const quaderRaum = {
  1() {
    const [x, y, z] = [ganz(2, 5), ganz(2, 6), ganz(2, 4)], O = { A: [x, 0, 0], B: [x, y, 0], C: [0, y, 0], E: [x, 0, z], F: [x, y, z], G: [0, y, z], H: [0, 0, z] }, n = aus(["B", "E", "F", "G"]), l = O[n], k = (...l2) => l2.map((s) => [s[0] === "D" ? [0, 0, 0] : O[s[0]], s[1] === "D" ? [0, 0, 0] : O[s[1]]]);
    if (new Set([x, y, z]).size < 3) return null;
    return {
      variante: n, auftrag: `Der Quader liegt mit der Ecke D im Ursprung. Bestimme die Koordinaten von ${n}.`, daten: [x, y, z, n].join(), bild: achsenkreuz({ kanten: k("AB", "BC", "AE", "BF", "CG", "EF", "FG", "GH", "HE"), verdeckt: k("AD", "DC", "DH"), punkte: Object.entries(O).filter(([e]) => ["A", "C", "H", n].includes(e)).map(([e, p]) => [e, p, { A: [-1, 0.3], C: [0.7, -0.8], H: [-0.8, 0.6] }[e] ?? [0.8, 0.7]]) }), zeilen: [[["A", O.A], ["C", O.C], ["H", O.H]].map((e) => p3(...e)).join(", "), P3FELD(n)], loesung: l,
      fehler: [bei([l[1], l[0], l[2]], "Du hast x und y vertauscht."), ...["B", "E", "F", "G", "A", "C", "H"].filter((e) => e !== n).map((e) => bei(O[e], `Das ist die Ecke ${e}.`))].filter((f) => !f[0](l)),
      tipps: ["Wie kommst du vom Ursprung aus zu dieser Ecke? Gehe an den Kanten entlang.", REGEL_3D, "Quader 7 nach vorne, 9 nach rechts, 8 hoch: Die Ecke vorne rechts oben ist (7|9|8)"],
    };
  },
  2() {
    const D = [ganz(-4, 3), ganz(-4, 3), ganz(0, 3)], d = [ganz(2, 8), ganz(2, 8), ganz(2, 8)], teil = { A: [1, 0, 0], B: [1, 1, 0], C: [0, 1, 0], D: [0, 0, 0], E: [1, 0, 1], F: [1, 1, 1], G: [0, 1, 1], H: [0, 0, 1] }, o = (e) => D.map((n, i) => n + d[i] * teil[e][i]), n = aus(["A", "C", "E", "G"]), l = o(n);
    if (new Set(d).size < 3) return null;
    return {
      auftrag: `Die Kanten des Quaders ABCDEFGH sind parallel zu den Achsen. Bestimme die Koordinaten von ${n}.`, frage: "ABCD liegt unten, E über A, F über B, G über C, H über D. A und B liegen vorne, B und C rechts.", zeilen: [`${p3("D", o("D"))}, ${p3("F", o("F"))}`, P3FELD(n)], loesung: l,
      fehler: [...Object.keys(teil).filter((e) => e !== n).map((e) => bei(o(e), `Das ist die Ecke ${e}.`)), [(w) => w.filter((x, i) => x === l[i]).length === 2, "Zwei Koordinaten stimmen. Prüfe die dritte."]].filter((f) => !f[0](l)),
      tipps: ["Liegt die Ecke vorne oder hinten, links oder rechts, unten oder oben?", "D liegt hinten links unten, F vorne rechts oben. Jede andere Ecke übernimmt ihre Koordinaten teils von D, teils von F.", "D(10|20|30), F(15|28|33): B liegt vorne rechts unten, also B(15|28|30)"],
    };
  },
  3() {
    const D = [ganz(-4, 4), ganz(-4, 4), ganz(0, 4)], d = [ganz(2, 9), ganz(2, 9), ganz(2, 9)], F = summe3(D, d), vol = Math.random() < 0.5;
    if (new Set(d).size < 3) return null;
    return vol ? {
      variante: "volumen", auftrag: "Berechne das Volumen des Quaders in VE. Seine Kanten sind parallel zu den Achsen.", frage: "[DF] ist eine Raumdiagonale.", zeilen: [`${p3("D", D)}, ${p3("F", F)}`, "V = {0} VE"], loesung: [d[0] * d[1] * d[2]],
      fehler: [bei([d[0] + d[1] + d[2]], "Multipliziere die drei Kantenlängen, statt sie zu addieren."), bei([Math.abs(F[0] * F[1] * F[2])], "Die Kantenlängen sind Unterschiede der Koordinaten. Subtrahiere."), bei([d[0] * d[1]], "Das ist die Grundfläche. Die Höhe fehlt noch.")].filter((f) => !f[0]([d[0] * d[1] * d[2]])),
      tipps: ["Wie lang ist die Kante in jeder Richtung?", "Kantenlänge = Unterschied der Koordinaten. Volumen = Länge · Breite · Höhe.", "D(10|20|30), F(12|23|40): 2 · 3 · 10 = 60 VE"],
    } : {
      variante: "kanten", auftrag: "Berechne die Kantenlängen des Quaders in LE. Seine Kanten sind parallel zu den Achsen.", frage: "[DF] ist eine Raumdiagonale.", zeilen: [`${p3("D", D)}, ${p3("F", F)}`, '<span class="klein">in x-Richtung: {0}</span>', '<span class="klein">in y-Richtung: {1}</span>', '<span class="klein">in z-Richtung: {2}</span>'], loesung: d,
      fehler: [bei(summe3(D, F), "Subtrahiere die Koordinaten, statt sie zu addieren."), bei(mal3(d, -1), "Längen sind positiv."), bei(F, "Das sind die Koordinaten von F. Ziehe die von D ab.")].filter((f) => !f[0](d)),
      tipps: ["Wie weit geht es von D nach F in jeder Richtung?", "Kantenlänge = Unterschied der Koordinaten. Achte auf die Vorzeichen: 3 − (−2) = 5", "D(10|20|30), F(12|23|40): 2, 3 und 10"],
    };
  },
};
const KIPP = { rechts: ([o, v, r, u, h, l]) => [l, v, o, r, h, u], links: ([o, v, r, u, h, l]) => [r, v, u, l, h, o], vorne: ([o, v, r, u, h, l]) => [h, o, r, v, u, l], hinten: ([o, v, r, u, h, l]) => [v, u, r, h, o, l] };
const bewegen = {
  1() {
    const A = [ganz(-6, 6), ganz(-6, 6), ganz(0, 6)], B = [ganz(-6, 6), ganz(-6, 6), ganz(0, 8)], M = mal3(summe3(A, B), 0.5);
    if (A.some((n, i) => n === B[i]) || M.every((n) => n === 0)) return null;
    return {
      auftrag: "Berechne den Mittelpunkt M der Strecke [AB].", zeilen: [`${p3("A", A)}, ${p3("B", B)}`, P3FELD("M")], loesung: M,
      fehler: [bei(mal3(M, 2), "Teile die Summe der Koordinaten noch durch 2."), bei(mal3(v3(A, B), 0.5), "Für die Mitte werden die Koordinaten addiert, nicht subtrahiert."), [(w) => w.filter((n, i) => n === M[i]).length === 2, "Zwei Koordinaten stimmen. Prüfe die dritte."]],
      tipps: ["Wie hast du den Mittelpunkt in der Ebene berechnet? Hier kommt nur z dazu.", "Berechne für x, y und z jeweils den Mittelwert.", "A(10|20|30), B(14|21|40): M(12|20,5|35)"],
    };
  },
  2() {
    const p = () => [ganz(-6, 6), ganz(-6, 6), ganz(0, 7)], [A, B, C] = [p(), p(), p()], D = v3(B, summe3(A, C)), n = kreuz(v3(A, B), v3(B, C));
    if (betrag(n) < 6 || D[2] < 0 || D.some((x) => Math.abs(x) > 14)) return null;
    return {
      auftrag: "ABCD ist ein Parallelogramm im Raum. Berechne D.", zeilen: [`${p3("A", A)}, ${p3("B", B)}`, p3("C", C), P3FELD("D")], loesung: D,
      fehler: [bei(v3(C, summe3(A, B)), "Achte auf die Reihenfolge der Ecken: B liegt D gegenüber."), bei(v3(A, summe3(B, C)), "Achte auf die Reihenfolge der Ecken: B liegt D gegenüber."), bei(v3(B, C), "Das ist der Weg von B nach C. Setze ihn noch an A an."), [(w) => w.filter((x, i) => x === D[i]).length === 2, "Zwei Koordinaten stimmen. Prüfe die dritte."]],
      tipps: ["Welcher Weg führt von B nach C? Gehe denselben Weg von A aus.", "D = A + C − B, getrennt für x, y und z.", "A(10|10|10), B(15|11|10), C(17|18|13): D(12|17|13)"],
    };
  },
  3() {
    const farben = mischen(["Rot", "Blau", "Gelb", "Grün", "Weiß", "Schwarz"]), n = ganz(2, 3), wege = Array.from({ length: n }, () => aus(Object.keys(KIPP))), ende = wege.reduce((w, k) => KIPP[k](w), farben), stelle = 0;
    if (wege.some((k, i) => i && { rechts: "links", links: "rechts", vorne: "hinten", hinten: "vorne" }[wege[i - 1]] === k)) return null;
    return auswahl({
      auftrag: "Der Würfel wird gekippt. Welche Farbe liegt danach oben?", frage: `Oben ${farben[0]}, vorne ${farben[1]}, rechts ${farben[2]}, unten ${farben[3]}, hinten ${farben[4]}, links ${farben[5]}. Gekippt wird ${wege.map((w) => `nach ${w}`).join(", dann ")}.`, richtig: ende[stelle], falsch: farben.filter((f) => f !== ende[stelle]).map((f) => [f, `Diese Farbe liegt am Ende ${["oben", "vorne", "rechts", "unten", "hinten", "links"][ende.indexOf(f)]}. Notiere nach jedem Kippen, was oben, vorne und rechts liegt.`]),
      tipps: ["Kippe Schritt für Schritt. Welche Flächen ändern bei einem Schritt ihre Lage nicht?", "Beim Kippen nach rechts kommt die linke Fläche nach oben, vorne und hinten bleiben. Beim Kippen nach vorne kommt die hintere Fläche nach oben, rechts und links bleiben.", "Oben 1, links 3: Nach dem Kippen nach rechts liegt 3 oben und 1 rechts"],
    });
  },
};

// ---------- WPFG II/III, Feld: Figuren in wahrer Größe ----------
const REGEL_WG = "In wahrer Größe siehst du nur Figuren parallel zur Zeichenebene. Andere Figuren zeichnest du aus ihren wirklichen Seitenlängen neu.";
const KANTEN = (x, y, z) => `[AB] = ${cm(x)}, [BC] = ${cm(y)}, [AE] = ${cm(z)}`;
const WAHRFORM = [[Q, ["A", "C", "G", "E"], "Rechteck"], [Q, ["A", "B", "G", "H"], "Rechteck"], [Q, ["B", "C", "H", "E"], "Rechteck"], [Q, ["B", "C", "G", "F"], "Rechteck"], [Q, ["A", "B", "C", "D"], "Rechteck"], [W, ["B", "C", "G", "F"], "Quadrat"], [W, ["A", "B", "C", "D"], "Quadrat"], [W, ["A", "C", "G", "E"], "Rechteck"], [W, ["A", "C", "F"], "gleichseitiges Dreieck"], [W, ["B", "D", "E"], "gleichseitiges Dreieck"], [W, ["A", "B", "C"], "rechtwinkliges Dreieck"], [Q, ["B", "C", "F"], "rechtwinkliges Dreieck"], [Q, ["A", "C", "E"], "rechtwinkliges Dreieck"], [PQ, ["A", "B", "C", "D"], "Quadrat"], [PR, ["A", "B", "C", "D"], "Rechteck"]];
const FORMGRUND = { Rechteck: "In Wirklichkeit sind alle vier Winkel 90° groß, aber nicht alle Seiten gleich lang.", Quadrat: "In Wirklichkeit sind alle vier Seiten gleich lang und alle Winkel 90° groß.", "gleichseitiges Dreieck": "Alle drei Seiten sind Diagonalen gleich großer Quadrate, also gleich lang.", "rechtwinkliges Dreieck": "Zwei Seiten verlaufen in Richtung verschiedener Kanten und stehen aufeinander senkrecht." };
function flaechenbild([b, h], art = "recht") {
  const o = art === "schief" ? [[0, 0], [b, 0], [b + h * 0.5, h * 0.75], [h * 0.5, h * 0.75]] : art === "dreieck" ? [[0, 0], [b, 0], [b / 2, h]] : [[0, 0], [b, 0], [b, h], [0, h]];
  const B = blatt([[0, 0], [11, 0], [0, 8]], { breite: 176, hoehe: 134, rand: 8 });
  return B.vieleck(o, "toenung").vieleck(o).bild({ schief: "Parallelogramm", dreieck: "Dreieck" }[art] ?? `Rechteck, Breite zu Höhe wie ${zahl(b)} zu ${zahl(h)}`);
}
const wahreGroesse = {
  1() {
    const [K, e, form] = aus(WAHRFORM);
    return auswahl({
      auftrag: "Welche Form hat die markierte Figur in wahrer Größe?", frage: `Körper: ${NAME.get(K)}`, daten: e.join(""), bild: koerperbild(K, { ebenen: [[e, "toenung"]] }), richtig: form,
      falsch: [["Rechteck", FORMGRUND[form]], ["Quadrat", FORMGRUND[form]], ["Parallelogramm ohne rechte Winkel", "So sieht es nur im Schrägbild aus. In Wirklichkeit gibt es rechte Winkel."], ["gleichseitiges Dreieck", FORMGRUND[form]], ["rechtwinkliges Dreieck", FORMGRUND[form]]].filter(([t]) => t !== form && (e.length === 3) === t.includes("Dreieck")).concat(e.length === 3 ? [["stumpfwinkliges Dreieck", FORMGRUND[form]]] : []),
      tipps: ["Welche Kanten oder Diagonalen begrenzen die Figur? Welche sind in Wirklichkeit gleich lang?", REGEL_WG, "Die Tischplatte sieht im Schrägbild schief aus, in Wirklichkeit ist sie ein Rechteck"],
    });
  },
  2() {
    const [a, b, e] = aus([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [4.5, 6, 7.5], [6, 4.5, 7.5], [5, 12, 13], [12, 5, 13]]), h = halbe(2, 11), art = ganz(0, 1);
    if ([a, b, e].includes(h)) return null;
    // Die Diagonale der Grundfläche wird gemessen, denn der Satz des Pythagoras kommt erst in Klasse 9.
    return {
      variante: art ? "umfang" : "seiten", auftrag: art ? "Berechne den Umfang des Rechtecks ACGE in wahrer Größe (in cm)." : "Wie lang sind die Seiten des Rechtecks ACGE in wahrer Größe?", frage: `Quader: ${KANTEN(a, b, h)}. In der Grundfläche in wahrer Größe misst du [AC] = ${cm(e)}.`, daten: "quader", bild: koerperbild(Q, { ebenen: [[["A", "C", "G", "E"], "toenung"]] }), zeilen: art ? ["u = {0} cm"] : ["[AC]: {0} cm", "[CG]: {1} cm"], loesung: art ? [2 * (e + h)] : [e, h],
      fehler: art ? [bei([2 * (a + h)], "[AB] ist keine Seite des Rechtecks ACGE."), bei([2 * (b + h)], "[BC] ist keine Seite des Rechtecks ACGE."), bei([e + h], "Das Rechteck hat vier Seiten.")] : [bei([a, h], "[AB] ist keine Seite des Rechtecks ACGE. Du brauchst die Diagonale [AC]."), bei([h, e], "Du hast die beiden vertauscht."), halb(0, [e, h], "[AC] stimmt. [CG] ist so lang wie [AE].")],
      tipps: ["Welche Seiten hat das Rechteck ACGE? Welche davon sind Kanten des Quaders?", `${REGEL_WG} Diagonalen misst du in der Fläche, in der sie liegen.`, "Höhe 20 cm, Diagonale 30 cm: Rechteck 30 cm mal 20 cm"],
    };
  },
  3() {
    const [a, b, e] = aus([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10]]), h = halbe(2, 7), f = e === 10 ? 1 : 1.6, m = (x) => x * f;
    if ([a, b, e].some((x) => Math.abs(x - h) < 0.8)) return null;
    return auswahl({
      auftrag: "Welches Bild zeigt das Rechteck ACGE maßstäblich in wahrer Form?", frage: `Quader: ${KANTEN(a, b, h)}. In der Grundfläche misst du [AC] = ${cm(e)}.`, richtig: flaechenbild([m(e), m(h)]),
      falsch: [[flaechenbild([m(a), m(h)]), "Diese Breite gehört zu [AB]. Das Rechteck ACGE ist so breit wie die Diagonale [AC]."], [flaechenbild([m(b), m(h)]), "Diese Breite gehört zu [BC]. Das Rechteck ACGE ist so breit wie die Diagonale [AC]."], [flaechenbild([m(e * 0.8), m(h)], "schief"), "So schief sieht die Figur nur im Schrägbild aus. In wahrer Größe hat sie rechte Winkel."]],
      tipps: ["Welche beiden Längen hat das Rechteck ACGE?", REGEL_WG, "Diagonale 30 cm, Höhe 10 cm: ein Rechteck, das dreimal so breit wie hoch ist"],
    });
  },
};

// ---------- WPFG II/III, Mühle: Stützdreiecke ----------
const REGEL_STUETZ = "M ist der Mittelpunkt der Grundfläche, die Höhe [MS] steht senkrecht auf ihr. Von M zur Mitte einer Seite ist es halb so weit wie die andere Seite lang ist.";
const stuetzbild = (K, e) => koerperbild({ ...K, orte: { ...K.orte, M: K.orte.ABCD, K: K.orte.BC, L: K.orte.AB } }, { ebenen: [[["M", e, "S"], "toenung"]], hilfen: [["M", "S"], ["M", e]], punkte: ["M", e] });
const stuetzseiten = {
  1() {
    const a = ganz(3, 14), h = ganz(3, 14), hin = Math.random() < 0.6;
    if (a === h || a === 2 * h || h * 2 === a) return null;
    return hin ? {
      variante: "hin", auftrag: "Berechne die Seiten [MK] und [MS] des Stützdreiecks MKS (in cm).", frage: `Gerade Pyramide mit quadratischer Grundfläche: Seite ${cm(a)}, Höhe ${cm(h)}. K ist die Mitte von [BC].`, daten: "quadrat", bild: stuetzbild(PQ, "K"), zeilen: ["[MK]: {0} cm", "[MS]: {1} cm"], loesung: [a / 2, h],
      fehler: [bei([a, h], "M ist die Mitte der Grundfläche. Bis zu K ist es nur die halbe Seitenlänge."), bei([h, a / 2], "Du hast die beiden vertauscht."), halb(0, [a / 2, h], "[MK] stimmt. [MS] ist die Höhe der Pyramide."), halb(1, [a / 2, h], "[MS] stimmt. Wie weit ist es von der Mitte bis zum Rand?")],
      tipps: ["Wie weit ist es von der Mitte des Quadrats bis zur Mitte einer Seite?", REGEL_STUETZ, "Seite 50 cm, Höhe 40 cm: [MK] = 25 cm, [MS] = 40 cm"],
    } : {
      variante: "rueck", auftrag: "Berechne die Seitenlänge der quadratischen Grundfläche (in cm).", frage: `Im Stützdreieck MKS einer geraden Pyramide ist [MK] = ${cm(a / 2)} und [MS] = ${cm(h)}. K ist die Mitte von [BC].`, daten: "quadrat", bild: stuetzbild(PQ, "K"), zeilen: ["{0} cm"], loesung: [a],
      fehler: [bei([a / 2], "Das ist nur der Weg von der Mitte bis zum Rand."), bei([a / 4], "Die Seite ist länger als [MK], nicht kürzer."), bei([h], "Das ist die Höhe der Pyramide.")],
      tipps: ["Welchen Teil der Seitenlänge zeigt [MK]?", REGEL_STUETZ, "[MK] = 25 cm: Seitenlänge 2 · 25 cm = 50 cm"],
    };
  },
  2() {
    const [x, y, h] = [ganz(4, 16), ganz(4, 16), ganz(3, 15)], [e, l, f] = Math.random() < 0.5 ? ["K", x / 2, y / 2] : ["L", y / 2, x / 2];
    if (x === y || h === l || h === f || l === f * 2 || f === l * 2) return null;
    return {
      variante: e, auftrag: `Berechne die Seiten [M${e}] und [MS] des Stützdreiecks M${e}S (in cm).`, frage: `Gerade Pyramide mit Rechteck ABCD als Grundfläche: [AB] = ${cm(x)}, [BC] = ${cm(y)}, Höhe ${cm(h)}. ${e} ist die Mitte von [${e === "K" ? "BC" : "AB"}].`, daten: "rechteck", bild: stuetzbild(PR, e), zeilen: [`[M${e}]: {0} cm`, "[MS]: {1} cm"], loesung: [l, h],
      fehler: [bei([f, h], `[M${e}] ist parallel zu [${e === "K" ? "AB" : "BC"}]. Halbiere diese Seite.`), bei([2 * l, h], "Von der Mitte bis zum Rand ist es nur die halbe Seitenlänge."), bei([h, l], "Du hast die beiden vertauscht."), halb(1, [l, h], `[MS] stimmt. Zu welcher Seite ist [M${e}] parallel?`)],
      tipps: [`Zu welcher Seite der Grundfläche ist [M${e}] parallel?`, REGEL_STUETZ, "[AB] = 50 cm, [BC] = 30 cm, K auf [BC]: [MK] = 25 cm"],
    };
  },
  3() {
    const a = aus([40, 60, 80, 100, 120, 200, 230, 300]) / aus([1, 10]), h = rund((a * aus([0.5, 0.6, 0.75, 0.8, 1])) / 1), m = aus([50, 100, 200, 500, 1000]), k = [a / 2, h].map((n) => rund((n * 100) / m));
    if (k.some((n) => n < 2 || n > 14 || !Number.isInteger(rund(n * 10))) || k[0] === k[1]) return null;
    return {
      auftrag: "Das Stützdreieck MKS wird im Maßstab gezeichnet. Wie lang sind [MK] und [MS] in der Zeichnung?", frage: `Pyramide mit quadratischer Grundfläche: Seite ${zahl(a)} m, Höhe ${zahl(h)} m, K ist eine Seitenmitte. Maßstab 1 : ${m}`, zeilen: ["[MK]: {0} cm", "[MS]: {1} cm"], loesung: k,
      fehler: [bei([rund(2 * k[0]), k[1]], "[MK] ist nur halb so lang wie die Seite der Grundfläche."), bei([k[1], k[0]], "Du hast die beiden vertauscht."), bei(k.map((n) => rund(n / 100)), "Rechne noch in cm um: 1 m = 100 cm"), bei(k.map((n) => rund(n / 10)), "1 m sind 100 cm."), halb(1, k, "[MS] stimmt. Prüfe [MK].")],
      tipps: ["Wie lang sind [MK] und [MS] in Wirklichkeit?", `${REGEL_STUETZ} Rechne dann in cm um und teile durch die Maßstabszahl.`, "Seite 60 m, Maßstab 1 : 300: [MK] = 30 m = 3000 cm, gezeichnet 10 cm"],
    };
  },
};

// ---------- WPFG II/III, Bäckerei: Grundflächen im Schrägbild ----------
const REGEL_GRUND = `Strecken auf der Schrägbildachse und parallel dazu bleiben gleich lang. Strecken senkrecht zur Achse werden mit q multipliziert und unter dem Winkel ω gezeichnet.`;
const GRUND = { breite: 250, hoehe: 150, rand: 24 };
function grundbild(orte, namen, hilfe) {
  const o = orte.map(([x, y]) => plus([x, 0], polar(45, y * 0.5))), m = mitte3(o), B = blatt(o, GRUND).vieleck(o);
  if (hilfe) for (const [p, r] of hilfe) B.linie(plus([p[0], 0], polar(45, p[1] * 0.5)), plus([r[0], 0], polar(45, r[1] * 0.5)), "hilfslinie");
  o.forEach((p, i) => B.punkt(p, namen[i], [p[0] - m[0], p[1] - m[1]]));
  return B.bild(`Grundfläche ${namen} im Schrägbild`);
}
const Q_WERT = [[0.5, "0,5"], [0.5, "0,5"], [0.6, "0,6"], [0.75, "0,75"]];
const grundflaechen = {
  1() {
    const g = halbe(4, 12), h = ganz(2, 12), [q, qt] = aus(Q_WERT);
    if (g === h || rund(h * q) === g) return null;
    return {
      auftrag: "Wie lang sind [AB] und die Höhe zu [AB] im Schrägbild?", frage: `Die Grundfläche ist das Dreieck ABC mit [AB] = ${cm(g)} und der Höhe ${cm(h)} zu [AB]. [AB] liegt auf der Schrägbildachse, q = ${qt}, ω = 45°.`, daten: "dreieck", bild: grundbild([[0, 0], [4, 0], [1.6, 4]], "ABC", [[[1.6, 0], [1.6, 4]]]), zeilen: ["[AB]: {0} cm", "Höhe: {1} cm"], loesung: [g, rund(h * q)],
      fehler: [bei([g, h], "Die Höhe steht senkrecht zur Achse. Sie wird verkürzt."), bei([rund(g * q), rund(h * q)], "[AB] liegt auf der Achse und bleibt gleich lang."), bei([rund(g * q), h], "Du hast die falsche Strecke verkürzt."), bei([g, rund(h / q)], "Multipliziere mit q, statt zu teilen.")],
      tipps: ["Welche der beiden Strecken liegt auf der Schrägbildachse?", REGEL_GRUND, "[AB] = 50 cm, Höhe 40 cm, q = 0,5: im Schrägbild 50 cm und 20 cm"],
    };
  },
  2() {
    const e = ganz(4, 14), f = ganz(4, 14), [q, qt] = aus(Q_WERT), l = [e, rund((f / 2) * q)];
    if (e === f) return null;
    return {
      auftrag: "Wie lang sind [AC] und [MB] im Schrägbild?", frage: `Die Grundfläche ist die Raute ABCD mit [AC] = ${cm(e)} und [BD] = ${cm(f)}. M ist der Diagonalenschnittpunkt. [AC] liegt auf der Schrägbildachse, q = ${qt}, ω = 45°.`, daten: "raute", bild: grundbild([[0, 0], [2.6, -2.2], [5.2, 0], [2.6, 2.2]], "ABCD", [[[0, 0], [5.2, 0]], [[2.6, -2.2], [2.6, 2.2]]]), zeilen: ["[AC]: {0} cm", "[MB]: {1} cm"], loesung: l,
      fehler: [bei([e, rund(f * q)], "Das ist die ganze Diagonale [BD]. [MB] ist nur halb so lang."), bei([e, f / 2], "[MB] steht senkrecht zur Achse. Multipliziere noch mit q."), bei([rund(e * q), null], "[AC] liegt auf der Achse und bleibt gleich lang."), halb(0, l, "[AC] stimmt. Halbiere [BD] und multipliziere mit q.")],
      tipps: ["Welche Diagonale liegt auf der Achse? Was macht M mit der anderen?", `Die Diagonalen der Raute stehen aufeinander senkrecht und halbieren sich. ${REGEL_GRUND}`, "[AC] = 50 cm, [BD] = 40 cm, q = 0,5: [AC] 50 cm, [MB] 20 cm · 0,5 = 10 cm"],
    };
  },
  3() {
    const g = halbe(4, 12), h = ganz(3, 12), [q, qt] = aus([[0.5, "0,5"], [0.6, "0,6"], [0.75, "0,75"]]), k = rund(h * q), raute = Math.random() < 0.4;
    if (g === h || k === g) return null;
    if (raute) return {
      variante: "raute", auftrag: "Wie lang ist die Diagonale [BD] der Raute in Wirklichkeit (in cm)?", frage: `Im Schrägbild der Raute ABCD liegt [AC] auf der Schrägbildachse. Vom Diagonalenschnittpunkt M bis B misst du ${cm(k)}. Es gilt q = ${qt}.`, zeilen: ["[BD]: {0} cm"], loesung: [2 * h],
      fehler: [bei([h], "Das ist [MB] in Wirklichkeit. [BD] ist doppelt so lang."), bei([rund(2 * k * q)], "Teile durch q, statt zu multiplizieren."), bei([rund(2 * k)], "Das ist die Länge im Schrägbild. Teile noch durch q.")],
      tipps: ["Wie lang ist [MB] in Wirklichkeit?", "wahre Länge = Länge im Schrägbild : q. M halbiert [BD].", "[MB] im Schrägbild 10 cm, q = 0,5: wirklich 20 cm, also [BD] = 40 cm"],
    };
    return {
      variante: "dreieck", auftrag: "Berechne den Flächeninhalt des Dreiecks ABC in Wirklichkeit (in cm²).", frage: `Im Schrägbild liegt [AB] auf der Schrägbildachse. Du misst [AB] = ${cm(g)} und für die Höhe zu [AB] ${cm(k)}. Es gilt q = ${qt}.`, zeilen: ["{0} cm²"], loesung: [rund((g * h) / 2)],
      fehler: [bei([rund((g * k) / 2)], "Die Höhe ist im Schrägbild verkürzt. Berechne zuerst ihre wahre Länge."), bei([g * h], "Das ist das Rechteck. Halbiere noch."), bei([rund((g * k * q) / 2)], "Teile die Höhe durch q, statt zu multiplizieren."), bei([rund((g * h) / q / 2)], "[AB] liegt auf der Achse und ist nicht verkürzt.")],
      tipps: ["Welche Strecke ist im Schrägbild verkürzt?", "wahre Höhe = Höhe im Schrägbild : q. Flächeninhalt = ½ · Grundseite · Höhe.", "[AB] = 50 cm, Höhe im Bild 20 cm, q = 0,5: wahre Höhe 40 cm, Flächeninhalt ½ · 50 · 40 = 1000 cm²"],
    };
  },
};

const TYPEN = {
  I: themaTypen({ holzfaeller: ["Symmetrieebenen", symmetrieebenen], steinbruch: ["Symmetrieachsen", symmetrieachsen], feld: ["Symmetriezentrum", zentrum], muehle: ["Rotationskörper", rotation], baeckerei: ["Axialschnitte", axialschnitt], turm: ["Punkte im Raum", punkteRaum], wache: ["Quader im Koordinatensystem", quaderRaum], werfer: ["Rechnen und Bewegen im Raum", bewegen] }),
  "II/III": themaTypen({ holzfaeller: ["Verzerrungsmaßstab", verkuerzung], steinbruch: ["Winkel zwischen Gerade und Ebene", neigung], feld: ["Figuren in wahrer Größe", wahreGroesse], muehle: ["Seiten im Stützdreieck", stuetzseiten], baeckerei: ["Grundflächen im Schrägbild", grundflaechen], turm: ["Schrägbilder von Quadern und Pyramiden", schraegbild], wache: ["Wahre Länge und Stützdreieck", stuetzdreieck], werfer: ["Neigungswinkel an Bauwerken", bauen] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
