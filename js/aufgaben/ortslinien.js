// Aufgabenvorlagen zum Lernbereich „Geometrische Ortslinien und Ortsbereiche“ (Klasse 7, WPFG I und II/III).
// Aufbau einer Vorlage: siehe potenzen.js. Nur in WPFG I: Tangenten von einem Punkt außerhalb, Schwerpunkt, Verknüpfungen mit ∧ und ∨.
import { ganz, aus, mischen, gleich, zahl, punkt, laenge, tief } from "./satz.js";
import { auswahl, einordnen, nichtNull, passend, rund, themaTypen } from "./vorlagen.js";
import { gitter } from "./zeichnung.js";
import { abstand, ausWinkeln, blatt, geradeIm, halbebene, kasten, kreisring, lotpunkt, minus, mitte3, plus, polar, zwischen } from "./skizze.js";

const D = (p, g) => `d(${p}; ${g})`;
const MAB = tief("m", "AB");
const WORTE = [["höchstens", "≤"], ["weniger als", "<"], ["mindestens", "≥"], ["mehr als", ">"]];
const erfuellt = (z, a, b) => ({ "<": a < b - 1e-9, "≤": a <= b + 1e-9, ">": a > b + 1e-9, "≥": a >= b - 1e-9 })[z];
const BEREICH = [-5, 5, -5, 5];
const alleGitterpunkte = Array.from({ length: 121 }, (_, i) => [(i % 11) - 5, Math.floor(i / 11) - 5]);
const istGleich = (a, b) => Math.abs(a - b) < 1e-9;

const REGEL = {
  kreis: `Kreislinie k(M; r): Alle Punkte P sind von M gleich weit entfernt, ${laenge("PM")} = r.`,
  mittel: `Mittelsenkrechte ${MAB}: Alle Punkte P sind von A und B gleich weit entfernt, ${laenge("PA")} = ${laenge("PB")}.`,
  parallel: `Parallelenpaar zu g: Alle Punkte P haben von der Geraden g denselben Abstand, ${D("P", "g")} = a.`,
  winkel: `Winkelhalbierendenpaar: Alle Punkte P haben von den beiden Geraden g und h denselben Abstand, ${D("P", "g")} = ${D("P", "h")}.`,
  thales: `Thaleskreis über [AB]: Von allen Punkten P aus sieht man die Strecke [AB] unter einem Winkel von 90°.`,
};
const NAMEN = { kreis: "Kreislinie", mittel: "Mittelsenkrechte", parallel: "Parallelenpaar", winkel: "Winkelhalbierendenpaar", thales: "Thaleskreis" };
const ORTE = Object.keys(NAMEN);

// ---------- Holzfäller: Ortslinien erkennen ----------
const RAHMEN = [[-5, -3.6], [5, 3.6]];
function ortBild(art, w, a) {
  const B = blatt(RAHMEN, { rand: 14 }), box = [-5, 5, -3.6, 3.6], u = polar(w), n = polar(w + 90), O = [0, 0], quer = (p, r, kl) => B.linie(...geradeIm(box, p, r), kl);
  if (art === "kreis") B.kreis(O, a, "ort").linie(O, polar(w, a), "hilfslinie").punkt(O, "M", [-0.4, -1]).text(polar(w, a / 2), "r", "mass", [0, -13]);
  if (art === "mittel") {
    const [p, q] = [polar(w, a), polar(w + 180, a)];
    quer(O, n, "ort");
    B.linie(p, q).recht(O, p, n).punkt(p, "A", u).punkt(q, "B", polar(w + 180)).striche(O, p).striche(O, q);
  }
  if (art === "parallel") {
    const s = a * 0.6;
    quer(O, u, "gerade"); quer(polar(w + 90, s), u, "ort"); quer(polar(w - 90, s), u, "ort");
    for (const v of [90, -90]) B.linie(O, polar(w + v, s), "hilfslinie").text(plus(polar(w + v, s / 2), polar(w, 0.4)), "a");
    B.recht(O, u, n).text(plus(polar(w, 3.6), polar(w + 90, 0.4)), "g", "geradenname");
  }
  if (art === "winkel") {
    const o = 14 + a * 6, [g, h] = [polar(w - o), polar(w + o)];
    quer(O, g, "gerade"); quer(O, h, "gerade"); quer(O, u, "ort"); quer(O, n, "ort");
    B.winkel(O, g, u, "", "", 34).winkel(O, u, h, "", "", 34).text(polar(w - o - 7, 3.2), "g", "geradenname").text(polar(w + o + 7, 3.2), "h", "geradenname");
  }
  if (art === "thales") {
    const [p, q, c] = [polar(w, a), polar(w + 180, a), polar(w + 118, a)];
    B.kreis(O, a, "ort").linie(p, q).linie(p, c, "gerade fein").linie(q, c, "gerade fein").recht(c, p, q).punkt(p, "A", u).punkt(q, "B", polar(w + 180)).punkt(c, "P", c);
  }
  return B.bild("Rote Ortslinie zu den schwarz gezeichneten Punkten und Geraden");
}
// Eigenschaften in Worten, x und y sind Namen, a ist eine Länge
const WORTLAUT = {
  kreis: (a) => `Alle Punkte P sind von M genau ${zahl(a)} cm entfernt.`,
  mittel: () => "Alle Punkte P sind von A und B gleich weit entfernt.",
  parallel: (a) => `Alle Punkte P haben von der Geraden g den Abstand ${zahl(a)} cm.`,
  winkel: () => "Alle Punkte P haben von den Geraden g und h den gleichen Abstand.",
  thales: () => "Von allen Punkten P aus sieht man die Strecke [AB] unter einem Winkel von 90°.",
};
const KURZ = { kreis: (a) => `${laenge("PM")} = ${zahl(a)} cm`, mittel: () => `${laenge("PA")} = ${laenge("PB")}`, parallel: (a) => `${D("P", "g")} = ${zahl(a)} cm`, winkel: () => `${D("P", "g")} = ${D("P", "h")}`, thales: () => "∠APB = 90°" };
const WIRKLICH = { kreis: "Ein fester Abstand von einem Punkt ergibt eine Kreislinie.", mittel: "Gleiche Entfernung von zwei Punkten ergibt die Mittelsenkrechte.", parallel: "Ein fester Abstand von einer Geraden ergibt ein Parallelenpaar.",
  winkel: "Gleicher Abstand von zwei sich schneidenden Geraden ergibt das Winkelhalbierendenpaar.", thales: "Ein rechter Winkel über einer Strecke ergibt den Thaleskreis." };
const TIPP_ORT = ["Wovon soll der Abstand gleich sein: von einem Punkt, von zwei Punkten, von einer Geraden oder von zwei Geraden?", Object.values(REGEL).join(" ")];

const erkennen = {
  1() {
    const art = aus(ORTE), w = ganz(-8, 8) * 5, a = ganz(4, 6) / 2;
    return auswahl({
      auftrag: "Wie heißt die rot gezeichnete Ortslinie?", bild: ortBild(art, w, a), daten: [art, w, a].join(),
      richtig: NAMEN[art], falsch: ORTE.filter((o) => o !== art).map((o) => [NAMEN[o], `${WIRKLICH[o]} Was ist hier schwarz vorgegeben?`]),
      tipps: ["Was ist schwarz vorgegeben: ein Punkt, zwei Punkte, eine Gerade oder zwei Geraden?", TIPP_ORT[1], "Vorgegeben sind zwei Punkte, die rote Gerade halbiert ihre Verbindungsstrecke und steht senkrecht darauf: Mittelsenkrechte"],
    });
  },
  2() {
    const art = aus(ORTE), a = ganz(3, 15) / 2, hin = Math.random() < 0.5, andere = ORTE.filter((o) => o !== art);
    const frage = hin ? WORTLAUT[art](a) : null, l = aus([4, 5, 6, 7, 8, 9]);
    return auswahl({
      variante: hin ? "name" : "eigenschaft",
      auftrag: hin ? "Welche Ortslinie bilden diese Punkte?" : `Welche Eigenschaft haben die Punkte P auf ${{ kreis: `der Kreislinie um M mit r = ${zahl(a)} cm`, mittel: `der Mittelsenkrechten zu einer ${l} cm langen Strecke [AB]`, parallel: `dem Parallelenpaar zu g im Abstand ${zahl(a)} cm`, winkel: "den Winkelhalbierenden zu den Geraden g und h", thales: `dem Thaleskreis über einer ${l} cm langen Strecke [AB]` }[art]}?`,
      ...(hin && { frage }),
      richtig: hin ? NAMEN[art] : WORTLAUT[art](a),
      falsch: andere.map((o) => [hin ? NAMEN[o] : WORTLAUT[o](a), WIRKLICH[o]]),
      tipps: [...TIPP_ORT, "Alle Punkte, die von einem Brunnen genau 20 m entfernt sind, bilden eine Kreislinie um den Brunnen mit r = 20 m"],
    });
  },
  3() {
    const art = aus(ORTE.filter((o) => o !== "thales")), a = ganz(3, 15) / 2;
    if (art === "kreis" || art === "parallel") {
      const [wort, z] = aus([...WORTE, ["genau", "="]]), zeichen = ["=", ...WORTE.map((w) => w[1])].filter((s) => s !== z), f = (o, s) => KURZ[o](a).replace("=", s), anders = art === "kreis" ? "parallel" : "kreis";
      const s = aus(zeichen), t = aus(zeichen.filter((n) => n !== s));
      return auswahl({
        variante: "grenze",
        auftrag: "Welche Schreibweise passt?",
        frage: art === "kreis" ? `Die Punkte P sind ${wort} ${zahl(a)} cm von M entfernt.` : `Die Punkte P haben von der Geraden g ${wort} ${zahl(a)} cm Abstand.`,
        richtig: f(art, z),
        falsch: [[f(anders, z), art === "kreis" ? `M ist ein Punkt. Die Entfernung zweier Punkte schreibt man ${laenge("PM")}.` : `g ist eine Gerade. Den Abstand von einer Geraden schreibt man ${D("P", "g")}.`],
          [f(art, s), `Lies genau: „${wort}“ gehört zum Zeichen ${z}.`], [f(art, t), `Lies genau: „${wort}“ gehört zum Zeichen ${z}.`]],
        tipps: ["Geht es um einen Punkt oder um eine Gerade? Welches Vergleichszeichen steckt im Text?", `Entfernung zweier Punkte: ${laenge("PM")}. Abstand von einer Geraden: ${D("P", "g")}. höchstens ≤, weniger als <, mindestens ≥, mehr als >`,
          `Höchstens 20 cm von Q entfernt: ${laenge("PQ")} ≤ 20 cm`],
      });
    }
    const [p, q, x] = mischen([..."ABCDEFKLMN"]).slice(0, 3), [g, h] = mischen([..."ghkab"]).slice(0, 2), mittel = art === "mittel";
    return auswahl({
      variante: "gleich",
      auftrag: "Welche Schreibweise passt?",
      frage: mittel ? `Die Punkte ${x} sind von ${p} und ${q} gleich weit entfernt.` : `Die Punkte ${x} haben von den Geraden ${g} und ${h} gleichen Abstand.`,
      richtig: mittel ? `${laenge(x + p)} = ${laenge(x + q)}` : `${D(x, g)} = ${D(x, h)}`,
      falsch: mittel ? [[`${laenge(p + q)} = ${laenge(x + q)}`, `Gleich lang sind die Strecken von ${x} zu ${p} und von ${x} zu ${q}.`], [`${D(x, p + q)} = ${laenge(x + q)}`, `${p} und ${q} sind einzelne Punkte. Es geht nicht um den Abstand von der Geraden ${p + q}.`], [`${laenge(x + p)} < ${laenge(x + q)}`, "„Gleich weit“ verlangt ein Gleichheitszeichen."]]
        : [[`${D(g, h)} = ${D(x, h)}`, `Verglichen werden zwei Abstände von ${x}: einer zu ${g}, einer zu ${h}.`], [`${laenge(x + g)} = ${laenge(x + h)}`, `${g} und ${h} sind Geraden. Den Abstand schreibt man mit d.`], [`${D(x, g)} ≤ ${D(x, h)}`, "„Gleicher Abstand“ verlangt ein Gleichheitszeichen."]],
      tipps: ["Welche zwei Längen werden miteinander verglichen?", `Entfernung zweier Punkte: ${laenge("PM")}. Abstand eines Punktes von einer Geraden: ${D("P", "g")}.`, `R ist von S und T gleich weit entfernt: ${laenge("RS")} = ${laenge("RT")}`],
    });
  },
};

// ---------- Steinbruch: Punkte im Gitter ----------
function setzen({ auftrag, zeichnung, daten, passt, fehler, tipps, variante }) {
  const loesungen = alleGitterpunkte.filter(passt);
  if (!loesungen.length) return null;
  const f = ([x, y]) => alleGitterpunkte.some(([a, b]) => a === x && b === y && passt([a, b]));
  return {
    tippen: true, variante, auftrag, daten,
    bild: gitter({ bereich: BEREICH, tippen: "P", ...zeichnung }),
    zeilen: [punkt("P", "{0}", "{1}")],
    loesung: aus(loesungen), richtig: f,
    fehler: fehler.map(([wenn, hinweis]) => [(w) => !f(w) && wenn(w), hinweis]),
    tipps, anzahl: loesungen.length,
  };
}
const waagrecht = (k) => ({ zug: [[-5, k], [5, k]], klasse: "neben" }), senkrecht = (k) => ({ zug: [[k, -5], [k, 5]], klasse: "neben" });
const gName = (liegt, k) => ({ name: "g", nurName: true, ort: liegt ? [4, k] : [k, 4], weg: liegt ? [0, 1] : [1, 0] });

function aufKreis() {
  const M = [ganz(-3, 3), ganz(-3, 3)], r = ganz(2, 5);
  return setzen({
    variante: "kreis",
    auftrag: `Tippe auf einen Gitterpunkt P, der genau ${r} LE von M entfernt ist.`,
    zeichnung: { punkte: [{ name: "M", ort: M }] }, daten: [M, r].join(),
    passt: (p) => istGleich(abstand(p, M), r),
    fehler: [[(w) => Math.abs(w[0] - M[0]) + Math.abs(w[1] - M[1]) === r, "Du hast Kästchen um die Ecke gezählt. Die Entfernung misst man auf dem geraden Weg."], [(w) => abstand(w, M) < r, "Dieser Punkt liegt zu nah an M."], [(w) => abstand(w, M) > r, "Dieser Punkt ist zu weit von M entfernt."]],
    tipps: ["In welche Richtungen kannst du die Entfernung einfach abzählen?", `${REGEL.kreis} Waagrecht und senkrecht zählst du einfach die Kästchen.`, `${punkt("M", 7, 8)}, Entfernung 6 LE: zum Beispiel ${punkt("P", 13, 8)}, 6 Kästchen nach rechts`],
  });
}
function mittelsenkrecht() {
  const A = [ganz(-4, 4), ganz(-4, 4)], B = [ganz(-4, 4), ganz(-4, 4)], m = zwischen(A, B), l = abstand(A, B);
  if (l < 2 || l > 7) return null;
  const a = setzen({
    variante: "mittel",
    auftrag: "Tippe auf einen Gitterpunkt P, der von A und B gleich weit entfernt ist, aber nicht auf der Strecke [AB] liegt.",
    zeichnung: { strecken: [[A, B]], punkte: [{ name: "A", ort: A, weg: minus(A, B) }, { name: "B", ort: B, weg: minus(B, A) }] }, daten: [A, B].join(),
    passt: (p) => istGleich(abstand(p, A), abstand(p, B)) && abstand(p, m) > 0.1,
    fehler: [[(w) => abstand(w, m) < 0.1, "Das ist der Mittelpunkt der Strecke. Gesucht ist ein Punkt, der nicht auf [AB] liegt."], [(w) => abstand(w, A) < abstand(w, B), "Dieser Punkt liegt näher an A."], [(w) => abstand(w, A) > abstand(w, B), "Dieser Punkt liegt näher an B."]],
    tipps: ["Auf welcher Linie liegen alle Punkte, die von A und B gleich weit entfernt sind?", `${REGEL.mittel} Sie geht durch den Mittelpunkt von [AB] und steht senkrecht darauf.`, `${punkt("C", 7, 8)}, ${punkt("D", 11, 8)}: Die Mittelsenkrechte geht durch ${punkt("", 9, 8)} senkrecht nach oben und unten, also passt ${punkt("P", 9, 12)}`],
  });
  return a && a.anzahl > 2 ? a : null;
}
function aufParallelen() {
  const liegt = Math.random() < 0.5, k = ganz(-3, 3), d = ganz(1, 4), i = liegt ? 1 : 0;
  return setzen({
    variante: "parallel",
    auftrag: `Tippe auf einen Gitterpunkt P, der von der Geraden g den Abstand ${d} LE hat.`,
    zeichnung: { linien: [liegt ? waagrecht(k) : senkrecht(k)], punkte: [gName(liegt, k)] }, daten: [liegt, k, d].join(),
    passt: (p) => Math.abs(p[i] - k) === d,
    fehler: [[(w) => w[i] === k, "Dieser Punkt liegt auf g. Sein Abstand ist 0."], [(w) => Math.abs(w[i] - k) < d, "Dieser Punkt liegt zu nah an g."], [(w) => Math.abs(w[i] - k) > d, "Dieser Punkt ist zu weit von g entfernt."]],
    tipps: ["In welcher Richtung misst man den Abstand von einer Geraden?", `${REGEL.parallel} Der Abstand wird senkrecht zu g gemessen.`, "Verläuft g waagrecht in der Höhe 8, dann haben alle Punkte in der Höhe 15 oder 1 den Abstand 7 LE"],
  });
}
function beides(sach = false) {
  const M = [ganz(-3, 3), ganz(-3, 3)], r = ganz(2, 5);
  if (Math.random() < 0.5) {
    const A = [ganz(-4, 4), ganz(-4, 4)], B = [ganz(-4, 4), ganz(-4, 4)];
    if (abstand(A, B) < 2 || [A, B].some((p) => abstand(p, M) < 1.5)) return null;
    const mitteGut = (p) => istGleich(abstand(p, A), abstand(p, B)), kreisGut = (p) => istGleich(abstand(p, M), r);
    const a = setzen({
      variante: "mittelkreis",
      auftrag: sach ? `Der Schatz P liegt gleich weit von A und B und zugleich genau ${r} LE vom Brunnen M entfernt. Tippe auf den Ort.` : `Tippe auf einen Punkt P, der von A und B gleich weit und zugleich ${r} LE von M entfernt ist.`,
      zeichnung: { punkte: [{ name: "A", ort: A }, { name: "B", ort: B }, { name: "M", ort: M }] }, daten: [A, B, M, r].join(),
      passt: (p) => mitteGut(p) && kreisGut(p),
      fehler: [[mitteGut, `Von A und B ist der Punkt gleich weit entfernt. Die Entfernung zu M beträgt aber nicht ${r} LE.`], [kreisGut, "Die Entfernung zu M stimmt. Der Punkt ist aber nicht gleich weit von A und B entfernt."]],
      tipps: ["Welche zwei Ortslinien stecken in den beiden Bedingungen?", `${REGEL.mittel} ${REGEL.kreis} Gesucht ist ein Schnittpunkt beider Linien.`, `${punkt("A", 7, 0)}, ${punkt("B", 13, 0)}, ${punkt("M", 10, 8)}, r = 6 LE: Die Mittelsenkrechte liegt bei x = 10, also ${punkt("P", 10, 14)} oder ${punkt("P", 10, 2)}`],
    });
    return a && a.anzahl <= 2 ? a : null;
  }
  const liegt = Math.random() < 0.5, k = ganz(-3, 3), d = ganz(1, 4), i = liegt ? 1 : 0, gGut = (p) => Math.abs(p[i] - k) === d, kreisGut = (p) => istGleich(abstand(p, M), r);
  if (M[i] === k) return null;
  const a = setzen({
    variante: "parallelkreis",
    auftrag: sach ? `Ein Turm P soll genau ${d} LE von der Straße g und zugleich genau ${r} LE vom Brunnen M entfernt stehen. Tippe auf einen passenden Ort.` : `Tippe auf einen Punkt P, der von g den Abstand ${d} LE hat und zugleich ${r} LE von M entfernt ist.`,
    zeichnung: { linien: [liegt ? waagrecht(k) : senkrecht(k)], punkte: [gName(liegt, k), { name: "M", ort: M }] }, daten: [M, r, liegt, k, d].join(),
    passt: (p) => gGut(p) && kreisGut(p),
    fehler: [[gGut, `Der Abstand zu g stimmt. Die Entfernung zu M beträgt aber nicht ${r} LE.`], [kreisGut, `Die Entfernung zu M stimmt. Der Abstand zu g beträgt aber nicht ${d} LE.`]],
    tipps: ["Welche zwei Ortslinien stecken in den beiden Bedingungen?", `${REGEL.parallel} ${REGEL.kreis} Gesucht ist ein Schnittpunkt.`, `g waagrecht in der Höhe 9, Abstand 2 LE, ${punkt("M", 7, 5)}, r = 6 LE: Auf der Höhe 11 liegt 6 LE über M der Punkt ${punkt("P", 7, 11)}`],
  });
  return a && a.anzahl <= 3 ? a : null;
}
const gitterpunkte = { 1: () => passend(aus([aufKreis, aufParallelen])), 2: mittelsenkrecht, 3: () => beides() };

// ---------- Feld: Ortsbereiche ----------
const RAND = "Durchgezogener Rand gehört dazu, gestrichelter nicht.";
const innen = (z) => "<≤".includes(z), drin = (z) => "≤≥".includes(z);
const KIPP = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" }, RANDWECHSEL = { "<": "≤", "≤": "<", ">": "≥", "≥": ">" };
function kreisflaeche(M, r, z) {
  return { flaechen: [innen(z) ? [kreisring(M, r)] : [kasten(BEREICH), kreisring(M, r)]], kreise: [{ m: M, r, klasse: drin(z) ? "" : "rand" }], punkte: [{ name: "M", ort: M }] };
}
const TIPP_BEREICH = "höchstens: ≤, innen mit Rand. weniger als: <, innen ohne Rand. mindestens: ≥, außen mit Rand. mehr als: >, außen ohne Rand.";
const ortsbereiche = {
  1() {
    const M = [ganz(-2, 2), ganz(-2, 2)], r = ganz(1, 3), [wort, z] = aus(WORTE);
    return einordnen({
      auftrag: "Welche Punkte P sind blau markiert?", frage: RAND, bild: gitter(kreisflaeche(M, r, z)), daten: [M, r, z].join(),
      antworten: WORTE.map(([w, y]) => [`${w} ${r} LE von M entfernt`, innen(y) !== innen(z) ? `Markiert ist der Bereich ${innen(z) ? "innerhalb" : "außerhalb"} des Kreises. Dort sind die Punkte ${innen(z) ? "näher an" : "weiter weg von"} M.` : `Der Rand ist ${drin(z) ? "durchgezogen, er gehört also dazu" : "gestrichelt, er gehört also nicht dazu"}.`]),
      richtig: WORTE.findIndex((w) => w[0] === wort),
      tipps: ["Liegt der blaue Bereich innen oder außen? Gehört der Rand dazu?", TIPP_BEREICH, "Blau ist alles außerhalb eines Kreises mit r = 7 LE, der Rand ist durchgezogen: mindestens 7 LE entfernt"],
    });
  },
  2() {
    const art = aus(["kreis", "halb", "streifen"]), [, z] = aus(WORTE);
    let zeichnung, daten, richtig, falsch, f;
    if (art === "kreis") {
      const M = [ganz(-2, 2), ganz(-2, 2)], r = ganz(1, 3);
      zeichnung = kreisflaeche(M, r, z); daten = [M, r, z];
      f = (y) => `${laenge("PM")} ${y} ${r} LE`;
    } else if (art === "streifen") {
      const liegt = Math.random() < 0.5, k = ganz(-2, 2), d = ganz(1, 2), linie = liegt ? waagrecht : senkrecht, streifen = liegt ? kasten([-5, 5, k - d, k + d]) : kasten([k - d, k + d, -5, 5]);
      zeichnung = { flaechen: [innen(z) ? [streifen] : [kasten(BEREICH), streifen]], linien: [linie(k), ...[k - d, k + d].map((n) => ({ ...linie(n), klasse: drin(z) ? "" : "rand" }))], punkte: [gName(liegt, k)] };
      daten = [liegt, k, d, z];
      f = (y) => `${D("P", "g")} ${y} ${d} LE`;
    } else {
      const A = [ganz(-4, 0), ganz(-3, 3)], B = [ganz(1, 4), ganz(-3, 3)], m = zwischen(A, B), u = minus(B, A), seite = innen(z) ? [-u[0], -u[1]] : u;
      zeichnung = { flaechen: [[halbebene(kasten(BEREICH), m, seite)]], strecken: [[A, B]], linien: [{ zug: geradeIm(BEREICH, m, [-u[1], u[0]]), klasse: drin(z) ? "" : "rand" }], punkte: [{ name: "A", ort: A, weg: minus(A, B) }, { name: "B", ort: B, weg: u }] };
      daten = [A, B, z];
      f = (y) => `${laenge("PA")} ${y} ${laenge("PB")}`;
    }
    richtig = f(z);
    const seiteHinweis = art === "halb" ? `Der blaue Bereich liegt auf der Seite von ${innen(z) ? "A. Dort sind die Punkte näher an A" : "B. Dort sind die Punkte näher an B"}.` : `Markiert ist der Bereich ${innen(z) ? "in der Nähe" : "weiter weg"}, also ist der Abstand ${innen(z) ? "kleiner" : "größer"}.`;
    const randHinweis = `Der Rand ist ${drin(z) ? "durchgezogen und gehört dazu" : "gestrichelt und gehört nicht dazu"}.`;
    falsch = [[f(KIPP[z]), seiteHinweis], [f(RANDWECHSEL[z]), randHinweis], [f(RANDWECHSEL[KIPP[z]]), `${seiteHinweis} Prüfe danach den Rand.`]];
    return auswahl({
      variante: art, auftrag: "Welche Schreibweise beschreibt den blauen Ortsbereich?", frage: RAND, bild: gitter(zeichnung), daten: daten.join(), richtig, falsch,
      tipps: ["Wähle einen blauen Punkt aus und miss: Ist der Abstand kleiner oder größer als am Rand?", `${TIPP_BEREICH} Bei ${laenge("PA")} < ${laenge("PB")} liegen die Punkte näher an A.`, `Blau ist die Seite von B, der Rand ist gestrichelt: ${laenge("PA")} > ${laenge("PB")}`],
    });
  },
  3() {
    const M = [ganz(-2, 2), ganz(-2, 2)], r = ganz(2, 3), [wort, z] = aus(WORTE.slice(0, 2)), liegt = Math.random() < 0.5, i = liegt ? 1 : 0, k = M[i] + ganz(-2, 2), d = 1, [wort2, z2] = aus([WORTE[0], WORTE[2]]);
    const eins = (p) => erfuellt(z, abstand(p, M), r), zwei = (p) => erfuellt(z2, Math.abs(p[i] - k), d), n = alleGitterpunkte.filter((p) => eins(p) && zwei(p)).length, nurEins = alleGitterpunkte.filter(eins).length;
    const andererRand = alleGitterpunkte.filter((p) => erfuellt(RANDWECHSEL[z], abstand(p, M), r) && zwei(p)).length;
    if (n < 3 || n > 16 || Math.abs(k) > 4) return null;
    return {
      auftrag: `Wie viele Gitterpunkte sind ${wort} ${r} LE von M entfernt und haben zugleich ${wort2} 1 LE Abstand von g?`,
      bild: gitter({ kreise: [{ m: M, r }], linien: [liegt ? waagrecht(k) : senkrecht(k)], punkte: [{ name: "M", ort: M }, gName(liegt, k)] }), daten: [M, r, z, liegt, k, z2].join(),
      zeilen: ["Anzahl: {0}"], loesung: [n],
      fehler: [
        [(w) => w[0] === nurEins && n !== nurEins, "Du hast nur die Bedingung für M beachtet. Beide Bedingungen müssen zugleich gelten."],
        [(w) => w[0] === andererRand && n !== andererRand, `Prüfe die Punkte genau auf der Kreislinie: „${wort}“ heißt, dass sie ${drin(z) ? "dazugehören" : "nicht dazugehören"}.`],
        [(w) => w[0] === n - 1, "Ein Punkt fehlt. Gehe Reihe für Reihe vor und denke auch an M."],
      ],
      tipps: ["Welche Gitterpunkte liegen im Kreis? Welche davon erfüllen auch die Bedingung für g?", `${TIPP_BEREICH} „Und zugleich“ heißt: Nur Punkte zählen, für die beides stimmt.`, `Höchstens 1 LE von M entfernt sind M und 4 Nachbarn. Liegt g durch M und sind höchstens 0 LE erlaubt, bleiben nur 3 davon`],
    };
  },
};

// ---------- Mühle: Winkelhalbierende und Parallelenpaar ----------
function geradenkreuz(alpha, { dreh = 0, marken }) {
  const B = blatt(RAHMEN, { rand: 14 }), box = [-5, 5, -3.6, 3.6], O = [0, 0], r = { g: dreh, h: dreh + alpha, w1: dreh + alpha / 2, w2: dreh + alpha / 2 + 90 };
  for (const [n, w] of Object.entries(r)) {
    const rot = n.startsWith("w");
    B.linie(...geradeIm(box, O, polar(w)), rot ? "ort" : "gerade");
    const e = geradeIm(box, O, polar(w)).sort((a, b) => b[0] - a[0] || b[1] - a[1])[n === "w2" && polar(w)[1] > 0 && polar(w)[0] < 0 ? 1 : 0];
    B.text(plus(zwischen(O, e, 0.88), polar(w + 90, 0.36)), rot ? tief(n[0], n[1]).replace(/<\/?sub>/g, (t) => (t === "<sub>" ? '<tspan dy="4" font-size="12">' : "</tspan>")) : n, "geradenname");
  }
  for (const [a, b, text, klasse, radius] of marken(r)) B.winkel(O, polar(a), polar(b), text, klasse, radius ?? 40);
  return B.bild(`Zwei Geraden g und h mit den Winkelhalbierenden, markiert: ${marken(r).map((m) => m[2]).join(", ")}`);
}
const abstaende = {
  1() {
    const halb = ganz(20, 74), a = 2 * halb, hin = Math.random() < 0.6, B = blatt([[0, 0], [4, 0], polar(a, 4), polar(halb, 4.6)]), S = [0, 0];
    B.linie(S, [4, 0]).linie(S, polar(a, 4)).linie(S, polar(halb, 4.6), "ort");
    if (hin) B.winkel(S, [1, 0], polar(halb), "ε", "gesucht", 44);
    else B.winkel(S, [1, 0], polar(halb), `${halb}°`, "", 44);
    B.text([3.4, -0.35], "g", "geradenname").text(plus(polar(a, 3.5), polar(a + 90, 0.3)), "h", "geradenname").text(plus(polar(halb, 4.2), polar(halb - 90, 0.35)), "w", "geradenname");
    return {
      variante: hin ? "halb" : "ganz",
      auftrag: hin ? "Die Punkte auf w haben von g und h gleichen Abstand. Berechne ε." : "Die Punkte auf w haben von g und h gleichen Abstand. Berechne das Maß des Winkels zwischen g und h.",
      bild: B.bild("Winkel mit Winkelhalbierender w"), daten: [a, hin].join(),
      zeilen: hin ? [`∠(g; h) = ${a}°`, "ε = {0}°"] : ["∠(g; h) = {0}°"],
      loesung: [hin ? halb : a],
      fehler: hin ? [[(w) => w[0] === 2 * a, "Du hast verdoppelt. w teilt den Winkel in zwei gleich große Teile."], [(w) => w[0] === a, "Das ist der ganze Winkel. ε ist nur ein Teil davon."], [(w) => w[0] === 180 - a, "Hier geht es nicht um den Nebenwinkel. w halbiert den Winkel zwischen g und h."]]
        : [[(w) => gleich(w[0], halb / 2), "Du hast halbiert. Der markierte Winkel ist schon die Hälfte."], [(w) => w[0] === halb, "Das ist nur die Hälfte des Winkels."]],
      tipps: ["Welche besondere Linie ist w?", `${REGEL.winkel} Sie teilt den Winkel in zwei gleich große Teile.`, "Winkel zwischen g und h 30°: Die Winkelhalbierende teilt ihn in 15° und 15°"],
    };
  },
  2() {
    const liegt = Math.random() < 0.5, k = nichtNull(-12, 12) / aus([1, 2]), d = ganz(2, 16) / 2, a = ganz(-6, -1), b = ganz(1, 6), [lo, hi] = [rund(k - d), rund(k + d)], P = (n, t) => (liegt ? punkt(n, t, k) : punkt(n, k, t));
    if (d === Math.abs(k)) return null;
    return {
      auftrag: `Das Parallelenpaar zur Geraden AB hat den Abstand ${zahl(d)} LE. In welchen Punkten schneidet es die ${liegt ? "y" : "x"}-Achse?`,
      zeilen: [`<span class="angabe">${P("A", a)} ${P("B", b)}</span>`, `${liegt ? punkt("S<sub>1</sub>", 0, "{0}") : punkt("S<sub>1</sub>", "{0}", 0)}`, `${liegt ? punkt("S<sub>2</sub>", 0, "{1}") : punkt("S<sub>2</sub>", "{1}", 0)}`],
      loesung: [lo, hi],
      richtig: (w) => (gleich(w[0], lo) && gleich(w[1], hi)) || (gleich(w[0], hi) && gleich(w[1], lo)),
      fehler: [
        [(w) => [d, -d].every((n) => w.some((x) => gleich(x, n))), "So liegt das Parallelenpaar um eine Achse. Gehe von der Geraden AB aus."],
        [(w) => w[0] === w[1], "Es gibt zwei Parallelen, auf jeder Seite von AB eine."],
        [(w) => [lo, hi].some((n) => w.some((x) => gleich(x, n))), "Eine Parallele stimmt. Die andere liegt genauso weit auf der anderen Seite von AB."],
      ].map(([f, h]) => [(w) => !(w.some((x) => gleich(x, lo)) && w.some((x) => gleich(x, hi))) && f(w), h]),
      tipps: [`Wie verläuft die Gerade AB? In welche Richtungen gehst du ${zahl(d)} LE weiter?`, `${REGEL.parallel} Es gibt eine Parallele auf jeder Seite.`, `${punkt("A", -7, 20)}, ${punkt("B", 9, 20)}, Abstand 15 LE: 20 + 15 = 35 und 20 − 15 = 5, also ${punkt("", 0, 35)} und ${punkt("", 0, 5)}`],
    };
  },
  3() {
    if (Math.random() < 0.55) {
      const a = ganz(18, 60) * 2, dreh = ganz(-10, 10);
      if (Math.abs(a - 90) < 10) return null;
      const halb = a / 2, neben = 90 - halb;
      return {
        variante: "kreuz",
        auftrag: `${tief("w", 1)} und ${tief("w", 2)} sind die Winkelhalbierenden zu g und h. Berechne ε und φ.`.replace(/<sub>(\d)<\/sub>/g, (_, n) => "₀₁₂"[n]),
        bild: geradenkreuz(a, { dreh, marken: (r) => [[r.g, r.w1, "ε", "gesucht", 40], [r.h, r.w2, "φ", "gesucht", 40]] }), daten: [a, dreh].join(),
        zeilen: [`∠(g; h) = ${a}°`, "ε = {0}°", "φ = {1}°"],
        loesung: [halb, neben],
        fehler: [
          [(w) => w[0] === neben && w[1] === halb, "Du hast ε und φ vertauscht."],
          [(w) => w[0] === halb && w[1] === halb, "ε stimmt. φ liegt im Nebenwinkel von ∠(g; h)."],
          [(w) => w[0] === halb && w[1] === 180 - a, "ε stimmt. Der Nebenwinkel wird von w₂ noch halbiert."],
          [(w) => w[0] === a, "Die Winkelhalbierende teilt den Winkel in zwei gleiche Teile."],
          [(w) => w[0] === halb && w[1] !== neben, "ε stimmt. Die beiden Winkelhalbierenden stehen senkrecht aufeinander, also ergeben ε und φ zusammen 90°."],
        ],
        tipps: ["Welchen Winkel halbiert w₁, welchen halbiert w₂?", "Die Winkelhalbierenden zweier sich schneidender Geraden stehen senkrecht aufeinander: w₁ ⊥ w₂.", "Winkel zwischen g und h 30°: ε = 15°, φ = 90° − 15° = 75°"],
      };
    }
    const q = ganz(1, 4), x = ganz(3, 25) / 2 * (q === 1 || q === 4 ? 1 : -1), y = Math.abs(x) * (q <= 2 ? 1 : -1), suchY = Math.random() < 0.5;
    return {
      variante: "achsen",
      auftrag: `P hat von beiden Koordinatenachsen denselben Abstand und liegt im ${["I", "II", "III", "IV"][q - 1]}. Quadranten. Ergänze die Koordinate.`,
      zeilen: [suchY ? punkt("P", x, "{0}") : punkt("P", "{0}", y)],
      loesung: [suchY ? y : x],
      fehler: [
        [(w) => gleich(w[0], suchY ? -y : -x), "Der Abstand stimmt. Prüfe, welche Vorzeichen die Koordinaten in diesem Quadranten haben."],
        [(w) => w[0] === 0, "Dann läge P auf einer Achse und hätte von ihr den Abstand 0."],
      ],
      tipps: ["Auf welcher Ortslinie liegen alle Punkte mit gleichem Abstand von zwei Geraden?", "Auf den Winkelhalbierenden der Achsen haben x und y denselben Betrag. Vorzeichen: I (+|+), II (−|+), III (−|−), IV (+|−).", `Im II. Quadranten mit x = −20: ${punkt("P", -20, 20)}`],
    };
  },
};

// ---------- Bäckerei: Satz des Thales ----------
const REGEL_THALES = "Satz des Thales: Liegt C auf dem Kreis mit dem Durchmesser [AB], dann hat der Winkel ACB das Maß 90°. Liegt C innerhalb, ist der Winkel größer, liegt C außerhalb, ist er kleiner.";
const thales = {
  1() {
    const dreh = ganz(-6, 6) * 5, w = ganz(35, 145), art = ganz(0, 2), f = [1, ganz(50, 75) / 100, ganz(128, 145) / 100][art], O = [0, 0], A = polar(dreh + 180, 2), B0 = polar(dreh, 2), C = polar(dreh + w, 2 * f);
    const B = blatt([[-2.9, -2.1], [2.9, 3.1]], { rand: 20 }).kreis(O, 2).linie(A, B0).linie(A, C, "gerade fein").linie(B0, C, "gerade fein");
    B.punkt(O, "M", polar(dreh - 90)).punkt(A, "A", A).punkt(B0, "B", B0).punkt(C, "C", art === 1 ? polar(dreh + 90) : C);
    return einordnen({
      auftrag: "[AB] ist ein Durchmesser des Kreises. Was gilt für den Winkel ACB?", bild: B.bild(`Kreis mit Durchmesser AB, Punkt C ${["auf", "in", "außerhalb von"][art]} dem Kreis`), daten: [dreh, w, f].join(),
      antworten: [["genau 90°", `C liegt nicht auf der Kreislinie, sondern ${art === 1 ? "innerhalb. Der Winkel ist größer als 90°" : "außerhalb. Der Winkel ist kleiner als 90°"}.`], ["größer als 90°", art ? "C liegt außerhalb des Kreises. Je weiter C weg ist, desto kleiner wird der Winkel." : "C liegt auf der Kreislinie. Dort gilt der Satz des Thales."],
        ["kleiner als 90°", art ? "C liegt innerhalb des Kreises. Je näher C an der Strecke liegt, desto größer wird der Winkel." : "C liegt auf der Kreislinie. Dort gilt der Satz des Thales."]], richtig: art,
      tipps: ["Liegt C auf der Kreislinie, innerhalb oder außerhalb?", REGEL_THALES, "Liegt C ganz nah an der Strecke [AB], ist der Winkel fast 180°. Weit weg ist er fast 0°"],
    });
  },
  2() {
    const a = ganz(16, 74), suchB = Math.random() < 0.5, dreh = ganz(-4, 4) * 5, n = suchB ? a : 90 - a;
    if (a === 45) return null;
    return {
      auftrag: "C liegt auf dem Thaleskreis über [AB]. Berechne den fehlenden Winkel.",
      bild: thalesBild(a, dreh, { A: suchB ? `${a}°` : "α", B: suchB ? "β" : `${90 - a}°` }, suchB ? "B" : "A"), daten: [a, dreh, suchB].join(),
      zeilen: [suchB ? "β = {0}°" : "α = {0}°"],
      loesung: [90 - n],
      fehler: [
        [(w) => w[0] === 180 - n, "Vergiss den rechten Winkel bei C nicht. Für α und β bleiben zusammen nur 90°."],
        [(w) => w[0] === n, "α und β sind im Allgemeinen nicht gleich groß."],
        [(w) => w[0] === 90, "90° hat der Winkel bei C."],
      ],
      tipps: ["Welches Maß hat der Winkel bei C?", "Nach dem Satz des Thales ist das Dreieck ABC bei C rechtwinklig. Also gilt α + β = 90°.", "α = 11°: β = 90° − 11° = 79°"],
    };
  },
  3() {
    if (Math.random() < 0.25) {
      const l = ganz(7, 30) / 2, r = l / 2, hin = Math.random() < 0.5;
      return {
        variante: "radius",
        auftrag: hin ? "Berechne die Länge der Strecke [MC]." : "Berechne die Länge der Strecke [AB].",
        frage: `Das Dreieck ABC hat bei C einen rechten Winkel. M ist der Mittelpunkt von [AB].`,
        zeilen: [`${hin ? laenge("AB") : laenge("MC")} = ${zahl(hin ? l : r)} cm`, `${hin ? laenge("MC") : laenge("AB")} = {0} cm`],
        loesung: [hin ? r : l],
        fehler: [[(w) => gleich(w[0], hin ? l : r), "[AB] ist ein Durchmesser, [MC] ein Radius."], [(w) => gleich(w[0], hin ? 2 * l : r / 2), "Der Durchmesser ist doppelt so lang wie der Radius, nicht umgekehrt."]],
        tipps: ["Auf welchem Kreis liegt C?", "Umkehrung: Hat das Dreieck bei C einen rechten Winkel, dann liegt C auf dem Kreis mit dem Durchmesser [AB]. [MA], [MB] und [MC] sind Radien.", `${laenge("AB")} = 40 cm: ${laenge("MC")} = 20 cm`],
      };
    }
    const a = ganz(16, 74), m = 180 - 2 * a, dreh = ganz(-4, 4) * 5;
    if (Math.abs(a - 45) < 4 || a === m) return null;
    return {
      variante: "mitte",
      auftrag: "C liegt auf dem Thaleskreis über [AB] mit dem Mittelpunkt M. Berechne α und β.",
      bild: thalesBild(a, dreh, { A: "α", B: "β", M: `${m}°` }, "AB"), daten: [a, dreh].join(),
      zeilen: ["α = {0}°", "β = {1}°"],
      loesung: [a, 90 - a],
      fehler: [
        [(w) => w[0] === 90 - a && w[1] === a, "Du hast α und β vertauscht. Der gegebene Winkel liegt im Dreieck AMC."],
        [(w) => w[0] === 180 - m, "Das sind im Dreieck AMC beide Basiswinkel zusammen. Teile noch durch 2."],
        [(w) => gleich(w[0], m / 2), "Im Dreieck AMC liegen die gleich großen Winkel bei A und C, denn [MA] und [MC] sind Radien."],
        [(w) => w[0] === a && w[1] !== 90 - a, "α stimmt. Im Dreieck ABC gilt α + β = 90°."],
      ],
      tipps: ["Welche Strecken sind Radien? Was für ein Dreieck ist AMC?", `[MA] und [MC] sind Radien, also ist AMC gleichschenklig. Danach: ${REGEL_THALES.split(".")[0]}, also α + β = 90°.`, "∠AMC = 150°: α = (180° − 150°) : 2 = 15°, β = 90° − 15° = 75°"],
    };
  },
};
function thalesBild(alpha, dreh, texte, gesucht) {
  const O = [0, 0], A = polar(dreh + 180, 2), B0 = polar(dreh, 2), C = polar(dreh + 2 * alpha, 2), kl = (n) => (gesucht.includes(n) ? "gesucht" : "");
  const B = blatt([[-2.3, -2.1], [2.3, 2.3]], { rand: 14, hoehe: 270 }).kreis(O, 2).vieleck([A, B0, C]);
  B.winkel(A, B0, C, texte.A, kl("A"), 30).winkel(B0, A, C, texte.B, kl("B"), 30);
  if (texte.M) B.linie(O, C, "hilfslinie").winkel(O, A, C, texte.M, "", 20);
  else B.recht(C, A, B0);
  return B.punkt(O, "M", polar(dreh - 90)).punkt(A, "A", A).punkt(B0, "B", B0).punkt(C, "C", C).bild(`Kreis mit Durchmesser AB und Punkt C, Winkel ${Object.values(texte).join(", ")}`);
}

// ---------- Turm: Kreis und Gerade ----------
const REGEL_LAGE = "Passante: kein gemeinsamer Punkt, Abstand d(M; g) > r. Tangente: genau ein gemeinsamer Punkt, d(M; g) = r. Sekante: zwei gemeinsame Punkte, d(M; g) < r.";
const REGEL_TANGENTE = "Die Tangente steht im Berührpunkt senkrecht auf dem Radius.";
const LAGEN = ["Passante", "Tangente", "Sekante"];
function kreisgeradeErkennen() {
  const art = ganz(0, 2), r = ganz(4, 14) / 2, d = [r + ganz(1, 6) / 2, r, r - ganz(1, 3) / 2][art], w = ganz(0, 35) * 10, mitBild = Math.random() < 0.5;
  if (d <= 0) return null;
  const hinweis = ["Die Gerade und der Kreis haben keinen gemeinsamen Punkt.", "Die Gerade berührt den Kreis in genau einem Punkt.", "Die Gerade schneidet den Kreis in zwei Punkten."][art];
  const s = [1.45, 1, 0.55][art], O = [0, 0], F = polar(w, 1.6 * s);
  const bild = () => blatt([[-3, -2.4], [3, 2.4]], { rand: 10 }).kreis(O, 1.6).linie(...geradeIm([-3.1, 3.1, -2.5, 2.5], F, polar(w + 90)), "ort").punkt(O, "M").bild("Kreis und Gerade g");
  return {
    ...einordnen({
      variante: mitBild ? "bild" : "zahl",
      auftrag: "Wie heißt die Gerade g bezüglich des Kreises?",
      antworten: LAGEN.map((l) => [l, mitBild ? hinweis : `Vergleiche: d(M; g) = ${zahl(d)} cm und r = ${zahl(r)} cm. ${hinweis}`]), richtig: art,
      tipps: ["Wie viele gemeinsame Punkte haben Kreis und Gerade?", REGEL_LAGE, "r = 20 cm, Abstand der Geraden von M 21 cm: Die Gerade erreicht den Kreis nicht, sie ist eine Passante"],
    }),
    ...(mitBild ? { bild: bild(), daten: [art, w].join() } : { zeilen: [`<span class="klein">k(M; r = ${zahl(r)} cm)</span>`, `<span class="klein">${D("M", "g")} = ${zahl(d)} cm</span>`] }),
  };
}
function tangentenwinkel() {
  const p = ganz(18, 46), dreh = ganz(-3, 3) * 5, suchM = Math.random() < 0.5, O = [0, 0], T = polar(90 + dreh - p, 1.5), l = 1.5 / Math.sin((p * Math.PI) / 180);
  const P = plus(T, polar(dreh - p, Math.sqrt(l * l - 2.25))), t = polar(dreh - p);
  const B = blatt([[-1.7, -1.7], [1.7, 1.9], P, plus(T, [-t[0] * 1.2, -t[1] * 1.2])], { rand: 24, hoehe: 260 }).kreis(O, 1.5).linie(plus(T, [-t[0] * 1.2, -t[1] * 1.2]), plus(P, [t[0] * 0.3, t[1] * 0.3]), "ort").linie(O, T).linie(O, P);
  B.recht(T, O, P).winkel(P, O, T, suchM ? `${p}°` : "φ", suchM ? "" : "gesucht", 34).winkel(O, P, T, suchM ? "φ" : `${90 - p}°`, suchM ? "gesucht" : "", 24).punkt(O, "M", [-0.6, -1]).punkt(T, "B", T).punkt(P, "P", [0.5, -1]);
  return {
    variante: "winkel",
    auftrag: "Die rote Gerade berührt den Kreis in B. Berechne φ.", bild: B.bild("Kreis mit Tangente durch P und Berührpunkt B"), daten: [p, dreh, suchM].join(),
    zeilen: ["φ = {0}°"], loesung: [suchM ? 90 - p : p],
    fehler: [[(w) => w[0] === 180 - (suchM ? p : 90 - p), "Im Dreieck gibt es noch einen rechten Winkel bei B."], [(w) => w[0] === (suchM ? p : 90 - p) && p !== 45, "Die Winkel bei M und P sind hier nicht gleich groß."], [(w) => w[0] === 90, "90° hat der Winkel bei B."]],
    tipps: ["Welcher Winkel ist bei B, wenn die Gerade eine Tangente ist?", `${REGEL_TANGENTE} Die Winkelsumme im Dreieck beträgt 180°.`, "Winkel bei P 11°: Winkel bei M 180° − 90° − 11° = 79°"],
  };
}
// Zwei Tangenten von P, delta ist der Winkel dazwischen
function tangentenVonAussen() {
  if (Math.random() < 0.4) {
    const l = ganz(9, 34) / 2, r = rund(ganz(3, 16) / 2);
    if (r >= l - 1 || r === l / 2) return null;
    return {
      variante: "thaleskreis",
      auftrag: "Von P aus sollen die Tangenten an den Kreis k konstruiert werden. Welchen Radius hat der Thaleskreis, der die Berührpunkte liefert?",
      zeilen: [`<span class="klein">k(M; r = ${zahl(r)} cm)</span>`, `<span class="klein">${laenge("MP")} = ${zahl(l)} cm</span>`, `${tief("r", "T")} = {0} cm`],
      loesung: [rund(l / 2)],
      fehler: [[(w) => gleich(w[0], l), "[MP] ist der Durchmesser des Thaleskreises. Gefragt ist der Radius."], [(w) => gleich(w[0], r), "Das ist der Radius von k. Der Thaleskreis hat [MP] als Durchmesser."], [(w) => gleich(w[0], rund((l - r) / 2)) || gleich(w[0], rund(l - r)), "Der Radius von k spielt hier keine Rolle. Der Thaleskreis hat [MP] als Durchmesser."]],
      tipps: ["Welchen Winkel bilden Tangente und Radius im Berührpunkt? Welche Ortslinie passt dazu?", `${REGEL_TANGENTE} Die Berührpunkte liegen deshalb auf dem Thaleskreis über [MP].`, `${laenge("MP")} = 50 cm: Der Thaleskreis hat den Radius 25 cm. Seine Schnittpunkte mit k sind die Berührpunkte`],
    };
  }
  const halb = ganz(16, 42), delta = 2 * halb, suchM = Math.random() < 0.5, O = [0, 0], l = 1.5 / Math.sin((halb * Math.PI) / 180), P = [l, 0], [A, C] = [90 - halb, halb - 90].map((w) => polar(w, 1.5));
  const weiter = (T) => plus(T, polar((Math.atan2(T[1] - P[1], T[0] - P[0]) * 180) / Math.PI, 0.9));
  const B = blatt([[-1.6, -1.6], [-1.6, 1.6], P, weiter(A), weiter(C)], { rand: 24 }).kreis(O, 1.5).linie(P, weiter(A), "ort").linie(P, weiter(C), "ort").linie(O, A).linie(O, C).recht(A, O, P).recht(C, O, P);
  B.winkel(P, A, C, suchM ? `${delta}°` : "φ", suchM ? "" : "gesucht", 30).winkel(O, C, A, suchM ? "φ" : `${180 - delta}°`, suchM ? "gesucht" : "", 24).punkt(O, "M", [-1, 0]).punkt(P, "P", [1, 0]).punkt(A, "A", A).punkt(C, "B", C);
  return {
    variante: "winkel",
    auftrag: "Von P aus sind beide Tangenten an den Kreis gezeichnet. Berechne φ.", bild: B.bild("Kreis mit zwei Tangenten von P, Berührpunkte A und B"), daten: [halb, suchM].join(),
    zeilen: ["φ = {0}°"], loesung: [suchM ? 180 - delta : delta],
    fehler: [[(w) => w[0] === 90 - halb || w[0] === halb, "Das ist nur die Hälfte. φ umfasst beide Teildreiecke."], [(w) => w[0] === (suchM ? delta : 180 - delta), "Im Viereck PAMB sind die Winkel bei P und M im Allgemeinen nicht gleich groß."], [(w) => w[0] === 360 - (suchM ? delta : 180 - delta), "Ziehe auch die beiden rechten Winkel bei A und B ab."]],
    tipps: ["Welche Winkel hat das Viereck PAMB bei A und B?", `${REGEL_TANGENTE} Im Viereck ergeben die Innenwinkel zusammen 360°.`, "Winkel bei P 22°: 360° − 90° − 90° − 22° = 158° bei M"],
  };
}
function sehnenwinkel() {
  const m = ganz(20, 75) * 2, basis = 90 - m / 2, suchTangente = Math.random() < 0.6, dreh = ganz(-3, 3) * 10, O = [0, 0], B0 = polar(-90 + dreh, 1.6), A = polar(-90 + dreh - m, 1.6), links = plus(B0, polar(dreh + 180, 2.2)), rechts = plus(B0, polar(dreh, 1.6));
  if (basis === m || Math.abs(basis - 45) < 3) return null;
  const B = blatt([[-2.4, -2.2], [2, 1.7]], { rand: 14, hoehe: 260 }).kreis(O, 1.6).linie(links, rechts, "ort").linie(O, A).linie(O, B0).linie(A, B0);
  B.winkel(O, A, B0, `${m}°`, "", 22).winkel(B0, A, O, suchTangente ? "ε" : "φ", "gesucht", 30);
  if (suchTangente) B.winkel(B0, links, A, "φ", "gesucht", 36);
  B.punkt(O, "M", polar(dreh + 45)).punkt(A, "A", A).punkt(B0, "B", B0);
  return {
    variante: suchTangente ? "tangente" : "sehne",
    auftrag: suchTangente ? "Die rote Gerade ist Tangente im Punkt B. Berechne ε und φ." : "[AB] ist eine Sehne. Die rote Gerade ist Tangente in B. Berechne φ.",
    bild: B.bild("Kreis mit Sehne AB und Tangente in B"), daten: [m, dreh, suchTangente].join(),
    zeilen: suchTangente ? ["ε = {0}°", "φ = {1}°"] : ["φ = {0}°"], loesung: suchTangente ? [basis, 90 - basis] : [basis],
    fehler: [[(w) => w[0] === 180 - m, "Das sind beide Basiswinkel zusammen. Teile noch durch 2."], [(w) => w[0] === m / 2, "Gleich groß sind die Winkel bei A und B, denn [MA] und [MB] sind Radien."], [(w) => suchTangente && w[0] === basis && w[1] !== 90 - basis, "ε stimmt. ε und φ ergeben zusammen den rechten Winkel zwischen Radius und Tangente."]],
    tipps: ["Was für ein Dreieck ist AMB? Welche Seiten sind Radien?", `Im gleichschenkligen Dreieck sind die Basiswinkel gleich groß. ${REGEL_TANGENTE}`, "Winkel bei M 160°: ε = (180° − 160°) : 2 = 10°, φ = 90° − 10° = 80°"],
  };
}
const kreisgerade = (eins) => ({ 1: kreisgeradeErkennen, 2: tangentenwinkel, 3: eins ? tangentenVonAussen : sehnenwinkel });

// ---------- Nahkampf: besondere Punkte im Dreieck ----------
const REGEL_UMKREIS = "Der Umkreismittelpunkt ist der Schnittpunkt der Mittelsenkrechten. Er ist von allen Eckpunkten gleich weit entfernt.";
const REGEL_INKREIS = "Der Inkreismittelpunkt ist der Schnittpunkt der Winkelhalbierenden. Er hat von allen Seiten denselben Abstand.";
const REGEL_SCHWER = "Der Schwerpunkt S ist der Schnittpunkt der Seitenhalbierenden. Er teilt jede im Verhältnis 2 : 1, der längere Teil liegt am Eckpunkt.";
function umkreismitte([A, B, C]) {
  const [ax, ay] = A, [bx, by] = B, [cx, cy] = C, d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), q = ([x, y]) => x * x + y * y;
  return [(q(A) * (by - cy) + q(B) * (cy - ay) + q(C) * (ay - by)) / d, (q(A) * (cx - bx) + q(B) * (ax - cx) + q(C) * (bx - ax)) / d];
}
const inkreismitte = ([A, B, C]) => { const [a, b, c] = [abstand(B, C), abstand(A, C), abstand(A, B)], s = a + b + c; return [0, 1].map((i) => (a * A[i] + b * B[i] + c * C[i]) / s); };
function dreiecksbild(orte, art, texte = {}) {
  const M = { um: umkreismitte, in: inkreismitte, schwer: mitte3 }[art](orte), [A, B0, C] = orte, r = art === "um" ? abstand(M, A) : abstand(M, lotpunkt(M, A, B0)), O = mitte3(orte);
  const B = blatt(art === "um" ? [plus(M, [r, r]), plus(M, [-r, -r])] : orte, { rand: 28, hoehe: 260 }).vieleck(orte);
  if (art !== "schwer") B.kreis(M, r);
  if (art === "um") for (const [p, q] of [[A, B0], [B0, C], [C, A]]) B.linie(M, zwischen(p, q), "rot").recht(zwischen(p, q), M, q);
  else for (const [p, g] of [[A, [B0, C]], [B0, [C, A]], [C, [A, B0]]]) {
    B.linie(p, art === "in" ? M : zwischen(...g), "rot");
    if (art === "in") for (const q of g) B.winkel(p, q, M, "", "", 20);
    else B.striche(g[0], zwischen(...g), 1 + orte.indexOf(p)).striche(zwischen(...g), g[1], 1 + orte.indexOf(p));
  }
  orte.forEach((p, i) => B.punkt(p, "ABC"[i], minus(p, O)));
  return B.punkt(M, texte.M ?? "", [0.4, -1]).bild("Dreieck ABC mit drei roten Linien, die sich in einem Punkt schneiden");
}
const spitz = () => { const a = ganz(48, 72), b = ganz(48, 72); return 180 - a - b < 82 && a !== b ? [a, b] : null; };
const besonderePunkte = (eins) => ({
  1() {
    const w = spitz(), art = aus(eins ? ["um", "in", "schwer"] : ["um", "in"]);
    if (!w) return null;
    const namen = { um: ["Mittelsenkrechten", "Mittelpunkt des Umkreises"], in: ["Winkelhalbierenden", "Mittelpunkt des Inkreises"], schwer: ["Seitenhalbierenden", "Schwerpunkt"] }, mitBild = Math.random() < 0.6;
    const grund = { um: REGEL_UMKREIS, in: REGEL_INKREIS, schwer: REGEL_SCHWER }, wahl = eins ? ["um", "in", "schwer"] : ["um", "in"];
    return auswahl({
      variante: mitBild ? "bild" : "name",
      auftrag: mitBild ? "Welche besonderen Linien sind rot gezeichnet?" : `Welche Linien schneiden sich im ${namen[art][1]}?`,
      ...(mitBild ? { bild: dreiecksbild(ausWinkeln(...w), art), daten: [w, art].join() } : { frage: `Dreieck ABC mit α = ${w[0]}° und β = ${w[1]}°` }),
      richtig: `die ${namen[art][0]}`,
      falsch: [...wahl.filter((k) => k !== art).map((k) => [`die ${namen[k][0]}`, grund[k]]), ["die Parallelen zu den Seiten", "Parallelen zu den Seiten durch die Eckpunkte schneiden sich nicht in einem Punkt."]],
      tipps: ["Teilen die Linien Winkel oder Seiten? Stehen sie senkrecht auf den Seiten?", [REGEL_UMKREIS, REGEL_INKREIS, ...(eins ? [REGEL_SCHWER] : [])].join(" "), "Geht ein Kreis durch alle drei Ecken, ist sein Mittelpunkt von allen Ecken gleich weit entfernt: Mittelsenkrechten"],
    });
  },
  2() {
    if (Math.random() < 0.5) {
      const h = ganz(14, 48), hin = Math.random() < 0.5, x = aus(["A", "B", "C"]), rest = [..."ABC"].filter((n) => n !== x), griechisch = { A: "α", B: "β", C: "γ" }[x];
      return {
        variante: "inkreis",
        auftrag: `M ist der Mittelpunkt des Inkreises von Dreieck ABC. Berechne ${hin ? griechisch : `das Maß des Winkels ${rest[0]}${x}M`}.`,
        zeilen: [hin ? `∠${rest[0]}${x}M = ${h}°` : `${griechisch} = ${2 * h}°`, hin ? `${griechisch} = {0}°` : `∠${rest[0]}${x}M = {0}°`],
        loesung: [hin ? 2 * h : h],
        fehler: [[(w) => gleich(w[0], hin ? h / 2 : 4 * h), `Die Winkelhalbierende teilt ${griechisch} in zwei gleiche Teile. Welcher Winkel ist der größere?`], [(w) => w[0] === (hin ? h : 2 * h), `[${x}M] teilt den Winkel ${griechisch}. Die beiden Winkel sind nicht gleich groß.`], [(w) => w[0] === 90 - (hin ? h : 2 * h), "Hier ist kein rechtwinkliges Dreieck gegeben."]],
        tipps: ["Auf welcher Linie liegt M?", REGEL_INKREIS, "∠BAM = 13°: α = 2 · 13° = 26°"],
      };
    }
    const b = ganz(12, 70), m = 180 - 2 * b, hin = Math.random() < 0.6, [p, q] = aus([["A", "B"], ["B", "C"], ["C", "A"]]);
    if (b === m || m === 90) return null;
    return {
      variante: "umkreis",
      auftrag: `M ist der Mittelpunkt des Umkreises von Dreieck ABC. Berechne den fehlenden Winkel.`,
      zeilen: [hin ? `∠${p}M${q} = ${m}°` : `∠M${p}${q} = ${b}°`, hin ? `∠M${p}${q} = {0}°` : `∠${p}M${q} = {0}°`],
      loesung: [hin ? b : m],
      fehler: [[(w) => w[0] === (hin ? 180 - m : 180 - b), hin ? "Das sind beide Basiswinkel zusammen. Teile noch durch 2." : "Es gibt zwei gleich große Basiswinkel. Ziehe beide ab."], [(w) => gleich(w[0], hin ? m / 2 : b), `Gleich groß sind die Winkel bei ${p} und ${q}, denn [M${p}] und [M${q}] sind gleich lang.`]],
      tipps: [`Wie lang sind [M${p}] und [M${q}] im Vergleich? Was für ein Dreieck entsteht?`, `${REGEL_UMKREIS} Das Dreieck ${p}M${q} ist also gleichschenklig mit gleich großen Basiswinkeln.`, "∠AMB = 160°: ∠MAB = (180° − 160°) : 2 = 10°"],
    };
  },
  3: () => (eins && Math.random() < 0.65 ? schwerpunkt() : inkreiswinkel()),
});
function schwerpunkt() {
  const k = ganz(3, 24) / 2, art = ganz(0, 2), ecke = aus(["A", "B", "C"]), w = passend(spitz), [lang, kurz, ganzL] = [2 * k, k, 3 * k], T = `M<sub>${{ A: "a", B: "b", C: "c" }[ecke]}</sub>`;
  const geg = [[`${ecke}${T}`, ganzL], [`${ecke}S`, lang], [`S${T}`, kurz]][art], ges = [[[`${ecke}S`, lang], [`S${T}`, kurz]], [[`S${T}`, kurz], [`${ecke}${T}`, ganzL]], [[`${ecke}S`, lang], [`${ecke}${T}`, ganzL]]][art];
  return {
    variante: "schwerpunkt",
    auftrag: `S ist der Schwerpunkt. Die Seitenhalbierende von ${ecke} trifft die Gegenseite in ihrem Mittelpunkt. Berechne die fehlenden Längen.`,
    bild: dreiecksbild(ausWinkeln(...w), "schwer", { M: "S" }), daten: [w, art, k].join(),
    zeilen: [`<span class="klein">${laenge(geg[0])} = ${zahl(geg[1])} cm</span>`, ...ges.map(([n], i) => `<span class="klein">${laenge(n)} = {${i}} cm</span>`)],
    loesung: ges.map((g) => g[1]),
    fehler: [
      [(x) => art === 0 && gleich(x[0], kurz) && gleich(x[1], lang), "Du hast die Teile vertauscht. Der längere Teil liegt am Eckpunkt."],
      [(x) => art === 0 && gleich(x[0], ganzL / 2), "S liegt nicht in der Mitte der Seitenhalbierenden. Er teilt sie im Verhältnis 2 : 1."],
      [(x) => art === 0 && gleich(x[0], rund(ganzL * 2)), "Die ganze Seitenhalbierende besteht aus 3 gleichen Teilen. Teile zuerst durch 3."],
      [(x) => art === 1 && gleich(x[0], 2 * lang), `${laenge(geg[0])} ist der längere Teil. Der andere ist halb so lang.`],
      [(x) => art === 2 && gleich(x[0], kurz / 2), `${laenge(geg[0])} ist der kürzere Teil. Der andere ist doppelt so lang.`],
      [(x) => gleich(x[0], ges[0][1]) && !gleich(x[1], ges[1][1]), "Die erste Länge stimmt. Beide Teile ergeben zusammen die ganze Seitenhalbierende."],
    ],
    tipps: ["In wie viele gleiche Teile kannst du die Seitenhalbierende zerlegen?", REGEL_SCHWER, "Seitenhalbierende 60 cm: 60 : 3 = 20, also 40 cm vom Eckpunkt bis S und 20 cm von S bis zur Seite"],
  };
}
function inkreiswinkel() {
  const a = ganz(20, 45) * 2, b = ganz(20, 45) * 2, m = 180 - a / 2 - b / 2;
  if (a === b || a + b > 145) return null;
  const orte = ausWinkeln(a, b), M = inkreismitte(orte), O = mitte3(orte), [A, B0] = orte, r = abstand(M, lotpunkt(M, A, B0));
  const B = blatt(orte, { hoehe: 260 }).vieleck(orte).kreis(M, r).linie(A, M, "rot").linie(B0, M, "rot").winkel(M, A, B0, "φ", "gesucht", 22);
  orte.forEach((p, i) => B.punkt(p, "ABC"[i], minus(p, O)));
  return {
    variante: "inkreis",
    auftrag: "M ist der Mittelpunkt des Inkreises. Berechne φ.", bild: B.punkt(M, "M", [0, 1]).bild("Dreieck mit Inkreis, Winkel AMB gesucht"), daten: [a, b].join(),
    zeilen: [`α = ${a}°, β = ${b}°`, "φ = {0}°"], loesung: [m],
    fehler: [[(w) => w[0] === 180 - a - b, "Das ist γ. Im Dreieck ABM sind die Winkel bei A und B nur halb so groß wie α und β."], [(w) => w[0] === a / 2 + b / 2, "Ziehe diese Summe noch von 180° ab."], [(w) => w[0] === 180 - a / 2 - b || w[0] === 180 - a - b / 2, "Halbiere beide Winkel, α und β."]],
    tipps: ["Wie groß sind die Winkel des Dreiecks ABM bei A und bei B?", `${REGEL_INKREIS} Im Dreieck ABM beträgt die Winkelsumme 180°.`, "α = 30°, β = 20°: φ = 180° − 15° − 10° = 155°"],
  };
}

// ---------- Fernkampf: Lagepläne ----------
const LAGEPLAN = [
  ["Eine Ziege ist an einem Pflock angebunden. Die Leine ist straff gespannt und lässt sich nicht aufwickeln. Wo kann die Ziege stehen?", "kreis"],
  ["Ein Brunnen soll von zwei Höfen gleich weit entfernt sein. Wo kann er stehen?", "mittel"],
  ["Ein Bach fließt gerade. Bäume sollen auf beiden Seiten genau 4 m vom Bach entfernt stehen.", "parallel"],
  ["Zwei gerade Wege kreuzen sich. Bänke sollen von beiden Wegen gleich weit entfernt sein.", "winkel"],
  ["Von einem Platz aus soll man eine Bühne unter einem Winkel von genau 90° sehen.", "thales"],
  ["Die Spitze eines Uhrzeigers wandert in einer Stunde. Auf welcher Linie bewegt sie sich?", "kreis"],
  ["Ein Treffpunkt soll von Lenas Haus und von Bens Haus gleich weit entfernt sein.", "mittel"],
  ["Ein Rettungsweg soll auf jeder Seite einer geraden Mauer genau 2 m Abstand halten.", "parallel"],
  ["Ein Torwart bewegt sich so, dass er von beiden Schenkeln des Schusswinkels gleich weit entfernt ist.", "winkel"],
  ["Eine Kamera soll eine gerade Hauswand von Ecke zu Ecke unter einem Winkel von genau 90° erfassen.", "thales"],
  ["Ein Funkgerät meldet: Der Wanderer ist genau 5 km vom Sender entfernt.", "kreis"],
  ["Ein Boot soll von zwei Bojen immer gleich weit entfernt sein. Auf welcher Linie fährt es?", "mittel"],
];
function standort() {
  const M = [ganz(-3, 3), ganz(-3, 3)], art = aus(["hoch", "mind", "naeher"]);
  if (art === "naeher") {
    const A = [ganz(-4, 4), ganz(-4, 4)], B = [ganz(-4, 4), ganz(-4, 4)], r = 2;
    if (abstand(A, B) < 3) return null;
    return setzen({
      variante: art, auftrag: "Tippe auf einen Ort P, der näher am Dorf A liegt als am Dorf B, aber mindestens 2 LE von A entfernt ist.",
      zeichnung: { punkte: [{ name: "A", ort: A }, { name: "B", ort: B }] }, daten: [A, B].join(),
      passt: (p) => abstand(p, A) < abstand(p, B) - 1e-9 && abstand(p, A) >= r - 1e-9,
      fehler: [[(w) => istGleich(abstand(w, A), abstand(w, B)), "Dieser Ort ist von A und B gleich weit entfernt. Er soll näher an A liegen."], [(w) => abstand(w, A) > abstand(w, B), "Dieser Ort liegt näher an B."], [(w) => abstand(w, A) < r, "Dieser Ort liegt zu nah an A."]],
      tipps: ["Wo verläuft die Grenze zwischen „näher an A“ und „näher an B“?", `${REGEL.mittel} Auf der Seite von A gilt ${laenge("PA")} < ${laenge("PB")}.`, `${punkt("A", 7, 0)}, ${punkt("B", 17, 0)}: ${punkt("P", 10, 0)} ist 3 LE von A und 7 LE von B entfernt`],
    });
  }
  const r = ganz(2, 4), hoch = art === "hoch", d = ganz(1, 3), z = hoch ? "≤" : "≥";
  return setzen({
    variante: art, auftrag: hoch ? `Ein Baum P soll höchstens ${r} LE, aber mindestens ${Math.min(d, r - 1)} LE vom Brunnen M entfernt stehen. Tippe auf einen passenden Ort.` : `Eine Feuerstelle P muss mindestens ${r} LE und höchstens ${r + 1} LE von der Scheune M entfernt sein. Tippe auf einen passenden Ort.`,
    zeichnung: { punkte: [{ name: "M", ort: M }] }, daten: [M, r, z, d].join(),
    passt: (p) => (hoch ? abstand(p, M) <= r + 1e-9 && abstand(p, M) >= Math.min(d, r - 1) - 1e-9 : abstand(p, M) >= r - 1e-9 && abstand(p, M) <= r + 1 + 1e-9),
    fehler: [[(w) => abstand(w, M) > r, "Dieser Ort ist zu weit von M entfernt."], [(w) => abstand(w, M) < r, "Dieser Ort liegt zu nah an M."]],
    tipps: ["Welche beiden Kreise um M begrenzen den Bereich?", `${TIPP_BEREICH} Beide Bedingungen müssen gelten.`, `${punkt("M", 7, 7)}, mindestens 5 LE und höchstens 6 LE: ${punkt("P", 12, 7)} ist 5 LE entfernt und passt`],
  });
}
// Schnitt zweier konvexer Ringe
const schnitt = (a, b) => b.reduce((v, p, i) => { const u = minus(b[(i + 1) % b.length], p); return v.length ? halbebene(v, p, [-u[1], u[0]]) : v; }, a);
function verknuepfung() {
  const A = [ganz(-3, 0), ganz(-2, 2)], B = [A[0] + ganz(2, 4), A[1] + ganz(-1, 1)], [r, s] = [ganz(2, 3), ganz(2, 3)], l = abstand(A, B), art = ganz(0, 2);
  if (l > r + s - 1 || l < Math.abs(r - s) + 0.8 || B[0] > 4 || A[0] - r < -5 || B[0] + s > 5 || Math.abs(B[1]) + s > 5) return null;
  const [k1, k2] = [kreisring(A, r), kreisring(B, s)], innenRing = schnitt(k1, k2), vereint = Object.assign([k1, k2], { vereint: true });
  const flaechen = [[[innenRing]], [vereint], [[k1, innenRing]]][art], pa = (z) => `${laenge("PA")} ${z} ${r} LE`, pb = (z) => `${laenge("PB")} ${z} ${s} LE`;
  const formen = [`${pa("≤")} ∧ ${pb("≤")}`, `${pa("≤")} ∨ ${pb("≤")}`, `${pa("≤")} ∧ ${pb(">")}`, `${pa(">")} ∧ ${pb("≤")}`];
  const hinweis = ["Blau ist nur der Teil, der in beiden Kreisen liegt: Beide Bedingungen gelten zugleich.", "Blau ist alles, was in mindestens einem der Kreise liegt: Es genügt eine der Bedingungen.", "Blau ist der Teil des Kreises um A, der nicht im Kreis um B liegt."][art];
  return auswahl({
    variante: "verknuepfung",
    auftrag: "Welche Verknüpfung beschreibt den blauen Ortsbereich?",
    frage: "∧ heißt „und zugleich“, ∨ heißt „oder auch“.",
    bild: gitter({ flaechen, kreise: [{ m: A, r, klasse: "" }, { m: B, r: s, klasse: art === 2 ? "rand" : "" }], punkte: [{ name: "A", ort: A }, { name: "B", ort: B }] }), daten: [A, B, r, s, art].join(),
    richtig: `<span class="klein">${formen[art]}</span>`, falsch: formen.filter((_, i) => i !== art).map((f) => [`<span class="klein">${f}</span>`, hinweis]),
    tipps: ["Wähle einen blauen Punkt: In welchen Kreisen liegt er? Prüfe dann einen zweiten blauen Punkt.", "∧: Beide Bedingungen gelten zugleich, das ist der gemeinsame Teil. ∨: Mindestens eine Bedingung gilt, das sind beide Bereiche zusammen.", `Blau ist nur die Linse zwischen zwei Kreisen: ${laenge("PA")} ≤ 7 LE ∧ ${laenge("PB")} ≤ 7 LE`],
  });
}
const lageplaene = (eins) => ({
  1() {
    const [frage, art] = aus(LAGEPLAN);
    return auswahl({
      auftrag: "Welche Ortslinie passt zur Situation?", frage,
      richtig: NAMEN[art], falsch: ORTE.filter((o) => o !== art).map((o) => [NAMEN[o], `${WIRKLICH[o]} Das passt hier nicht.`]),
      tipps: [...TIPP_ORT, "Ein Schiff hält immer 10 km Abstand vom Leuchtturm: Kreislinie um den Leuchtturm"],
    });
  },
  2: standort,
  3: () => (eins && Math.random() < 0.6 ? passend(verknuepfung) : beides(true)),
});

const typen = (eins) => themaTypen({
  holzfaeller: ["Ortslinien erkennen", erkennen],
  steinbruch: ["Punkte auf Ortslinien", gitterpunkte],
  feld: ["Ortsbereiche", ortsbereiche],
  muehle: ["Winkelhalbierende und Parallelenpaar", abstaende],
  baeckerei: ["Satz des Thales", thales],
  turm: ["Kreis und Gerade", kreisgerade(eins)],
  wache: [eins ? "Umkreis, Inkreis und Schwerpunkt" : "Umkreis und Inkreis", besonderePunkte(eins)],
  werfer: ["Lagepläne", lageplaene(eins)],
});
const FERTIG = { I: typen(true), "II/III": typen(false) };
export const typenFuer = (gruppe) => FERTIG[gruppe] ?? FERTIG.I;
