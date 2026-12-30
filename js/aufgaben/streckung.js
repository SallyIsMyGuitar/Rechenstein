// Aufgabenvorlagen zum Lernbereich „Zentrische Streckung“ (Klasse 9).
// Beide Gruppen: Bildpunkte, Streckungsfaktor, Eigenschaften, Strahlensätze. Nur WPFG I rechnet mit Vektoren,
// bildet Geraden ab und nutzt Teilpunkte, Schwerpunkt und Ähnlichkeit. WPFG II/III bildet zeichnerisch ab.
import { ganz, aus, mischen, zahl, bruch, punkt, vek, pfeil, laenge } from "./satz.js";
import { auswahl, bei, beides, einordnen, halb, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { linear } from "./terme.js";
import { ecken, gitter } from "./zeichnung.js";
import { abstand, blatt, plus, minus, mal, zwischen, geradeIm } from "./skizze.js";

const FELD = [-6, 6, -5, 5], drin = ([x, y]) => Math.abs(x) <= 6 && Math.abs(y) <= 5, heil = (p) => p.every((n) => Number.isInteger(rund(n)));
const strecke = (Z, k, P) => plus(Z, mal(minus(P, Z), k)).map(rund);
const zk = (k) => (Math.abs(k) === 0.5 ? `${k < 0 ? "−" : ""}0,5` : zahl(k));
const REGEL_Z = "Z, P und P′ liegen auf einer Geraden. Es gilt [ZP′] = |k| · [ZP]. Bei k &gt; 0 liegen P und P′ auf derselben Seite von Z, bei k &lt; 0 auf verschiedenen Seiten.".replaceAll("[ZP′]", laenge("ZP′")).replaceAll("[ZP]", laenge("ZP"));
const SEITE = "Prüfe, auf welcher Seite von Z der Bildpunkt liegt.";
const pkt = (name, ort, weg) => ({ name, ort, ...(weg ? { weg } : {}) });

// ---------- Holzfäller: Bildpunkte im Gitter ----------
const setzen = (ks, urpunkt) => () => {
  const k = aus(ks), Z = [ganz(-3, 3), ganz(-2, 2)], P = [ganz(-5, 5), ganz(-4, 4)], B = strecke(Z, k, P), v = minus(P, Z);
  if (!heil(B) || !drin(B) || Math.abs(v[0]) + Math.abs(v[1]) < 2) return null;
  const [von, nach, gegeben, name] = urpunkt ? [B, P, "P′", "P"] : [P, B, "P", "P′"];
  return {
    variante: k < 0 ? "minus" : "plus", auftrag: urpunkt ? `P′ ist der Bildpunkt bei der zentrischen Streckung mit k = ${zk(k)}. Tippe den Urpunkt P an.` : `Tippe den Bildpunkt P′ bei der zentrischen Streckung mit k = ${zk(k)} an.`,
    tippen: true, daten: [Z, P, k, urpunkt].join(), bild: gitter({ bereich: FELD, punkte: [pkt("Z", Z, mal(v, -1)), pkt(gegeben, von)], tippen: name }), zeilen: [punkt(name, "{0}", "{1}")], loesung: nach,
    fehler: [bei(strecke(Z, urpunkt ? -1 / k : -k, von), SEITE), bei(mal(von, urpunkt ? 1 / k : k).map(rund), "Miss von Z aus, nicht vom Ursprung."), bei(strecke(Z, urpunkt ? k : 1 / k, von), urpunkt ? "Du hast P′ noch einmal gestreckt. Gesucht ist der Punkt davor." : "Du hast durch k geteilt, statt mit k zu multiplizieren."), !urpunkt && bei(strecke(P, k, Z), "Trage die Strecke von Z aus ab, nicht von P aus."), !urpunkt && k > 0 && bei(plus(P, mal(v, k)), "Trage die Strecke von Z aus ab, nicht von P aus.")].filter(Boolean),
    tipps: ["Zähle die Kästchen von Z zum gegebenen Punkt: wie weit nach rechts, wie weit nach oben?", REGEL_Z, urpunkt ? "k = 10, von Z nach P′ 20 nach rechts: von Z nach P 2 nach rechts" : "k = 10, von Z nach P 2 nach rechts und 1 nach oben: von Z nach P′ 20 nach rechts und 10 nach oben"],
  };
};
const bildpunkte = { 1: setzen([2, 3], false), 2: setzen([-1, -2, 0.5, -0.5, 1.5], false), 3: setzen([2, -2, 0.5, -0.5, 1.5, -1.5], true) };

// ---------- Steinbruch: Streckungsfaktor und Zentrum ----------
function strahlbild(a, b) {
  const B = blatt([[Math.min(0, b) - 1, 0], [Math.max(a, b) + 1, 1]], { rand: 14 });
  B.linie([Math.min(0, b) - 1, 0.5], [Math.max(a, b) + 1, 0.5]);
  for (let n = Math.min(0, b); n <= Math.max(a, b); n += 1) B.zug([[n, 0.38], [n, 0.62]], "fein");
  return B.punkt([0, 0.5], "Z", [0, 1]).punkt([a, 0.5], "P", [0, 1]).punkt([b, 0.5], "P′", [0, 1]).bild(`Gerade mit Z, P und P′, P liegt ${a} Einheiten rechts von Z, P′ liegt ${Math.abs(b)} Einheiten ${b < 0 ? "links" : "rechts"} von Z`);
}
const faktor = {
  1() {
    const a = ganz(1, 6), k = aus([2, 3, 4, 0.5, 1.5, -1, -2, -0.5]), b = rund(a * k);
    if (!Number.isInteger(b) || Math.abs(b) > 9) return null;
    return {
      auftrag: "Bestimme den Streckungsfaktor k.", daten: [a, b].join(), bild: strahlbild(a, b), zeilen: ["k = {0}"], loesung: [k],
      fehler: [bei([-k], SEITE), bei([rund(1 / k)], "Teile die Länge der Bildstrecke durch die Länge der Urstrecke."), bei([Math.abs(b)], "Teile diese Länge noch durch die Länge von Z nach P."), bei([rund((b - a) / a)], "Miss beide Strecken von Z aus.")],
      tipps: ["Wie viele Einheiten sind es von Z nach P, wie viele von Z nach P′?", `|k| = ${bruch(laenge("ZP′"), laenge("ZP"))}. Liegt Z zwischen P und P′, ist k negativ.`, "Von Z nach P 5 Einheiten, von Z nach P′ 35 auf der anderen Seite: k = −7"],
    };
  },
  2() {
    const k = aus([2, 3, -1, -2, 0.5, -0.5, 1.5, -1.5]), Z = [ganz(-4, 4), ganz(-3, 3)], A = [[0, 0], [2, 0], [0, 2]].map((d) => d.map((n) => n * aus([1, 1, 2]))), s = [ganz(-4, 3), ganz(-4, 3)], U = A.map((p) => plus(p, s)), B = U.map((p) => strecke(Z, k, p));
    if (![...U, ...B].every((p) => drin(p) && heil(p)) || U.some((p) => abstand(p, Z) < 1) || U.some((p) => B.some((q) => abstand(p, q) < 1))) return null;
    return {
      auftrag: "A′B′C′ ist das Bild von ABC bei einer zentrischen Streckung mit dem Zentrum Z. Bestimme k.", daten: [Z, U, k].join(), bild: gitter({ bereich: FELD, figuren: [{ ecken: U }, { ecken: B, klasse: "rot" }], punkte: [...ecken("ABC", U), ...ecken(["A′", "B′", "C′"], B), pkt("Z", Z, [-0.7, -0.7])] }), zeilen: ["k = {0}"], loesung: [k],
      fehler: [bei([-k], "Der Betrag stimmt. Liegen A und A′ auf derselben Seite von Z?"), bei([rund(1 / k)], "Teile die Bildstrecke durch die Urstrecke, nicht umgekehrt."), bei([rund(-1 / k)], "Teile die Bildstrecke durch die Urstrecke und achte auf das Vorzeichen."), bei([rund(k * k)], "Das ist das Verhältnis der Flächeninhalte. Vergleiche Seitenlängen.")],
      tipps: ["Vergleiche eine Seite des Urdreiecks mit der entsprechenden Seite des Bilddreiecks.", `|k| = ${bruch(laenge("A′B′"), laenge("AB"))}. Liegen Ur- und Bildpunkt auf verschiedenen Seiten von Z, ist k negativ.`, "[AB] = 2 LE, [A′B′] = 14 LE, Z dazwischen: k = −7".replace("[AB]", laenge("AB")).replace("[A′B′]", laenge("A′B′"))],
    };
  },
  3() {
    const k = aus([2, 3, -1, -2, 0.5, -0.5, 1.5]), Z = [ganz(-5, 5), ganz(-4, 4)], P = [ganz(-5, 5), ganz(-4, 4)], Q = [ganz(-5, 5), ganz(-4, 4)], [a, b] = [P, Q].map((p) => strecke(Z, k, p)), u = minus(P, Z), v = minus(Q, Z);
    if (![a, b].every((p) => drin(p) && heil(p)) || Math.abs(u[0] * v[1] - u[1] * v[0]) < 3 || [a, b].some((p) => abstand(p, P) < 1 || abstand(p, Q) < 1) || k === -1 && abstand(P, a) < 3) return null;
    return {
      variante: k < 0 ? "minus" : "plus", auftrag: "Die Strecke P′Q′ ist das Bild von PQ bei einer zentrischen Streckung. Tippe das Zentrum Z an.", tippen: true, daten: [Z, P, Q, k].join(), bild: gitter({ bereich: FELD, figuren: [{ ecken: [P, Q], offen: true }, { ecken: [a, b], offen: true, klasse: "rot offen" }], punkte: [...ecken("PQ", [P, Q]), ...ecken(["P′", "Q′"], [a, b])], tippen: "Z" }), zeilen: [punkt("Z", "{0}", "{1}")], loesung: Z,
      fehler: [bei([Z[1], Z[0]], "Du hast die Koordinaten vertauscht."), bei(zwischen(P, a).map(rund), "Das ist die Mitte von P und P′. Zeichne auch die Gerade QQ′."), bei([0, 0], "Das Zentrum muss nicht der Ursprung sein. Verbinde Ur- und Bildpunkte.")],
      tipps: ["Verbinde P mit P′ und Q mit Q′.", "Urpunkt, Bildpunkt und Zentrum liegen immer auf einer Geraden. Die Geraden PP′ und QQ′ schneiden sich deshalb in Z.", "Schneiden sich PP′ und QQ′ in (20|10), dann ist Z(20|10)"],
    };
  },
};

// ---------- Feld: Eigenschaften ----------
const REGEL_E = "|k| &gt; 1: vergrößert. |k| &lt; 1: verkleinert. |k| = 1: gleich groß. k &gt; 0: dieselbe Seite von Z, k &lt; 0: verschiedene Seiten. Winkel und Verhältnisse bleiben gleich.";
const eigenschaften = {
  1() {
    const k = aus([2, 3, 4, 1.5, 2.5, 0.5, 0.25, 0.75, 0.2, -2, -3, -1.5, -2.5, -0.5, -0.25, -0.75, -1, 1.2, -1.2, 0.8, -0.8]), b = Math.abs(k), art = Math.random() < 0.5;
    if (art) return einordnen({
      variante: "groesse", auftrag: "Wie verändert sich die Größe der Figur?", zeilen: [`k = ${zahl(k)}`], antworten: ["vergrößert", "verkleinert", "gleich groß"].map((t) => [t, `Der Betrag von k entscheidet: |k| = ${zahl(b)}`]), richtig: b > 1 ? 0 : b < 1 ? 1 : 2,
      tipps: ["Kommt es auf das Vorzeichen oder auf den Betrag von k an?", REGEL_E, "k = −7: Die Figur wird vergrößert, denn |−7| = 7 &gt; 1"],
    });
    return einordnen({
      variante: "seite", auftrag: "Wo liegen Urpunkt P und Bildpunkt P′?", zeilen: [`k = ${zahl(k)}`], antworten: [["auf derselben Seite von Z", "k ist negativ. Dann liegt Z zwischen P und P′."], ["auf verschiedenen Seiten von Z", "k ist positiv. Dann liegen P und P′ auf derselben Seite von Z."]], richtig: k > 0 ? 0 : 1,
      tipps: ["Kommt es auf das Vorzeichen oder auf den Betrag von k an?", REGEL_E, "k = −7: verschiedene Seiten, denn k ist negativ"],
    });
  },
  2() {
    const W = ["Winkel und ihre Bildwinkel sind gleich groß.", "Jede Gerade durch das Zentrum Z wird auf sich selbst abgebildet.", "Eine Gerade, die nicht durch Z geht, ist parallel zu ihrer Bildgeraden.", "Für k = −1 ist die zentrische Streckung eine Punktspiegelung an Z.", "Für k = 1 ist jeder Punkt ein Fixpunkt.", "Der Umlaufsinn einer Figur bleibt erhalten.", "Das Verhältnis zweier Streckenlängen bleibt erhalten.", "Das Zentrum Z wird auf sich selbst abgebildet."];
    const F = [["Jede Strecke ist genauso lang wie ihre Bildstrecke.", "Die Bildstrecke ist |k|-mal so lang."], ["Bei k = 2 verdoppeln sich auch die Winkel.", "Winkel bleiben gleich groß."], ["Bei k = 3 wird der Flächeninhalt dreimal so groß.", "Er wird k², also neunmal so groß."], ["Bei k = −2 wird die Figur verkleinert.", "Entscheidend ist der Betrag: |−2| = 2 > 1."], ["Bei k = 0,5 liegt Z zwischen Urpunkt und Bildpunkt.", "Bei positivem k liegen beide auf derselben Seite."], ["Jede Gerade wird auf eine zu ihr senkrechte Gerade abgebildet.", "Gerade und Bildgerade sind parallel oder gleich."], ["Für k = −1 ist die Bildfigur größer als die Urfigur.", "Für |k| = 1 sind beide kongruent."], ["Der Umlaufsinn der Figur kehrt sich bei negativem k um.", "Er bleibt immer erhalten, wie bei einer Drehung."]];
    return auswahl({ auftrag: "Welche Aussage über die zentrische Streckung ist wahr?", richtig: aus(W), falsch: F, hoechstens: 2, tipps: ["Stell dir ein Dreieck und sein Bild für k = 2 und für k = −2 vor.", REGEL_E, "„Aus einem Kreis wird eine Ellipse“ ist falsch: Die zentrische Streckung ist kreistreu"] });
  },
  3() {
    const k = aus([2, 4, 5, -2, -4, -5, 0.5, 0.25, -0.5, 0.2, -0.2, 2.5, 0.4, -2.5, -0.4, 1.25, 0.8, 10, 0.1]), r = rund(1 / k);
    if (Math.random() < 0.5) return {
      variante: "zurueck", auftrag: "Mit welchem Faktor wird P′ wieder auf P abgebildet?", frage: `P wird mit dem Zentrum Z und k = ${zahl(k)} auf P′ abgebildet.`, zeilen: [`k* = {0}`], loesung: [r],
      fehler: [bei([-k], "Ein anderes Vorzeichen macht die Streckung nicht rückgängig."), bei([-r], "Der Betrag stimmt. Bleibt der Punkt auf der richtigen Seite von Z?"), bei([k], "Damit würde noch einmal gestreckt.")],
      tipps: ["Was macht die Multiplikation mit k rückgängig?", `Der Faktor für die Umkehrung ist ${bruch(1, "k")}.`, `k = −20: k* = −${bruch(1, 20)} = −0,05`],
    };
    const j = aus([2, 3, -1, -2, 0.5, -0.5, 4]), e = rund(k * j);
    if (e === 1 || String(Math.abs(e)).length > 5) return null;
    return {
      variante: "zweimal", auftrag: "Welcher einzelne Streckungsfaktor ersetzt beide Streckungen?", frage: `Eine Figur wird am Zentrum Z zuerst mit k₁ = ${zahl(k)} und dann mit k₂ = ${zahl(j)} gestreckt.`, zeilen: ["k = {0}"], loesung: [e],
      fehler: [bei([rund(k + j)], "Die Faktoren werden multipliziert, nicht addiert."), bei([-e], "Prüfe das Vorzeichen: Zweimal die Seite wechseln führt zurück.")],
      tipps: ["Verfolge die Länge von Z zu einem Punkt durch beide Streckungen.", "Nacheinander strecken heißt nacheinander multiplizieren: k = k₁ · k₂", "k₁ = 7, k₂ = −10: k = −70"],
    };
  },
};

// ---------- Mühle: Längen und Flächeninhalte ----------
const REGEL_A = `${laenge("A′B′")} = |k| · ${laenge("AB")} und A′ = k<sup>2</sup> · A`;
const FIGUR = ["Dreieck", "Rechteck", "Trapez", "Parallelogramm", "Drachenviereck"];
const groessen = {
  1() {
    const k = aus([2, 3, 4, 0.5, 1.5, 2.5, -2, -3, -0.5, -1.5]), a = ganz(2, 14), b = rund(Math.abs(k) * a);
    if (a === b) return null;
    return {
      auftrag: "Berechne die Länge der Bildstrecke.", zeilen: [`k = ${zahl(k)}, [AB] = ${a} cm`, `${laenge("A′B′")} = {0} cm`], loesung: [b],
      fehler: [bei([-b], "Eine Länge ist nie negativ. Es zählt der Betrag von k."), bei([rund(a / Math.abs(k))], "Multipliziere mit |k|, statt zu teilen."), bei([rund(k * k * a)], "k² gilt für Flächeninhalte. Hier geht es um eine Länge."), bei([rund(a + Math.abs(k))], "Die Länge wird mit |k| multipliziert.")],
      tipps: ["Wie verändern sich Längen bei einer zentrischen Streckung?", REGEL_A, "k = −7, [AB] = 20 cm: |−7| · 20 cm = 140 cm"],
    };
  },
  2() {
    const k = aus([2, 3, 4, 5, 0.5, 1.5, 2.5, -2, -3, -0.5, -1.5, 0.1]), a = ganz(2, 24), b = rund(k * k * a);
    if (String(b).length > 6 || a === b) return null;
    return {
      auftrag: `Berechne den Flächeninhalt der Bildfigur.`, frage: `Ein ${aus(FIGUR)} mit dem Flächeninhalt A = ${a} cm² wird mit k = ${zahl(k)} zentrisch gestreckt.`, zeilen: ["A′ = {0} cm²"], loesung: [b],
      fehler: [bei([rund(Math.abs(k) * a)], "Mit |k| wachsen die Längen. Für Flächeninhalte brauchst du k²."), bei([-b], "k² ist positiv, auch bei negativem k."), bei([rund(2 * k * a)], "k² bedeutet k · k, nicht 2 · k."), bei([rund(k * a)], "Mit |k| wachsen die Längen. Für Flächeninhalte brauchst du k².")],
      tipps: ["Länge und Breite werden beide gestreckt. Was heißt das für den Flächeninhalt?", REGEL_A, "k = 7, A = 10 cm²: A′ = 49 · 10 cm² = 490 cm²"],
    };
  },
  3() {
    const k = aus([2, 3, 4, 5, 0.5, 1.5, 2.5, 0.2]), a = ganz(2, 30), b = rund(k * k * a), art = Math.random() < 0.5, l = ganz(2, 12);
    if (String(b).length > 6 || art && !Number.isInteger(rund(l * k * 2))) return null;
    if (!art) return {
      variante: "k", auftrag: "Berechne den positiven Streckungsfaktor k.", frage: `Bei einer zentrischen Streckung wird aus einer Figur mit A = ${a} cm² eine Bildfigur mit A′ = ${zahl(b)} cm².`, zeilen: ["k = {0}"], loesung: [k],
      fehler: [bei([rund(k * k)], "Das ist k². Ziehe noch die Wurzel."), bei([rund(1 / k)], "Teile A′ durch A, nicht umgekehrt."), bei([rund(k * k / 2)], "Ziehe die Wurzel, statt zu halbieren.")],
      tipps: ["In welchem Verhältnis stehen die Flächeninhalte?", `Aus A′ = k<sup>2</sup> · A folgt k<sup>2</sup> = ${bruch("A′", "A")}. Ziehe dann die Wurzel.`, "A = 10 cm², A′ = 490 cm²: k² = 49, k = 7"],
    };
    return {
      variante: "laenge", auftrag: "Berechne die Länge der Bildstrecke.", frage: `Bei einer zentrischen Streckung ändert sich der Flächeninhalt von A = ${a} cm² auf A′ = ${zahl(b)} cm².`, zeilen: [`[AB] = ${l} cm`, `${laenge("A′B′")} = {0} cm`], loesung: [rund(l * k)],
      fehler: [bei([rund(l * k * k)], "Das Verhältnis der Flächeninhalte ist k². Für Längen brauchst du |k|."), bei([rund(l / k)], "Prüfe, welche Figur größer ist."), bei([rund(k)], "Das ist |k|. Multipliziere noch mit der Länge.")],
      tipps: ["Bestimme zuerst |k| aus den Flächeninhalten.", REGEL_A, "A = 10 cm², A′ = 490 cm²: |k| = 7. Aus 20 cm werden 140 cm"],
    };
  },
};

// ---------- Bäckerei: Strahlensätze ----------
// V-Figur: Z, A auf dem ersten Strahl, A′ weiter außen, entsprechend B und B′. X-Figur mit k < 0.
function strahlen(k, texte = {}, name = "Strahlensatzfigur") {
  const Z = [0, 0], A = [4, 0], B = [2.9, 2.3], [A2, B2] = [A, B].map((p) => mal(p, k)), x = k < 0, [fa, fb] = x ? [A, B] : [A2, B2];
  const R = blatt([Z, A, B, A2, B2], { hoehe: 210, rand: 34 });
  R.linie(x ? A2 : Z, fa, "gerade").linie(x ? B2 : Z, fb, "gerade").linie(A, B, "blau").linie(A2, B2, "rot");
  R.punkt(Z, "Z", x ? [0, 1] : [-1, 0]).punkt(A, "A", x ? [1, -0.4] : [0, -1]).punkt(B, "B", x ? [1, 0.6] : [-0.6, 1]).punkt(A2, "A′", x ? [-1, 0.4] : [0, -1]).punkt(B2, "B′", x ? [-1, -0.6] : [-0.6, 1]);
  const m = (p, q, t, d) => t && R.text(zwischen(p, q), t, "mass", d);
  if (x) { m(Z, A, texte.za, [4, 16]); m(Z, B, texte.zb, [-14, -12]); m(Z, A2, texte.za2, [0, -14]); m(Z, B2, texte.zb2, [16, 12]); m(A, B, texte.ab, [22, 0]); m(A2, B2, texte.ab2, [-24, 0]); }
  else { m(Z, A, texte.za, [0, 16]); m(Z, B, texte.zb, [-14, -12]); m(A, A2, texte.aa, [0, 16]); m(B, B2, texte.bb, [-14, -12]); m(A, B, texte.ab, [-20, 0]); m(A2, B2, texte.ab2, [24, 0]); }
  return R.bild(`${name}, AB und A′B′ sind parallel. ${Object.entries(texte).map(([s, t]) => `${{ za: "ZA", zb: "ZB", za2: "ZA′", zb2: "ZB′", aa: "AA′", bb: "BB′", ab: "AB", ab2: "A′B′" }[s]}: ${t}`).join(", ")}`);
}
const V = (p, q, r, s) => `${bruch(laenge(p), laenge(q))} = ${bruch(laenge(r), laenge(s))}`;
const REGEL_S1 = `1. Strahlensatz: ${V("ZA′", "ZA", "ZB′", "ZB")}`, REGEL_S2 = `2. Strahlensatz: ${V("A′B′", "AB", "ZA′", "ZA")}`;
const kZahl = (l) => aus(l);
const strahlensaetze = {
  1() {
    const k = kZahl([1.5, 2, 2.5, 3]), a = ganz(2, 9), b = ganz(2, 9), [a2, b2] = [rund(a * k), rund(b * k)];
    if (a === b || !Number.isInteger(2 * a2) || !Number.isInteger(2 * b2)) return null;
    const teile = `[ZA] = ${a} cm, ${laenge("ZA′")} = ${zahl(a2)} cm, [ZB] = ${b} cm`;
    return {
      auftrag: "AB ist parallel zu A′B′. Berechne die fehlende Länge.", daten: [k, a, b].join(), bild: strahlen(Math.min(k, 2.2), { za: a, zb: b }), zeilen: [teile, `${laenge("ZB′")} = {0} cm`], loesung: [b2],
      fehler: [bei([rund(a2 + b - a)], "Der Unterschied ist nicht gleich. Gleich ist das Verhältnis."), bei([rund(b / k)], "Die Strecke ZB′ ist länger als ZB. Stelle die Verhältnisgleichung neu auf."), bei([rund(b2 - b)], "Das ist die Strecke von B nach B′. Gefragt ist die ganze Strecke ab Z.")],
      tipps: ["Mit welchem Faktor wird aus [ZA] die Strecke bis A′?".replace("[ZA]", "ZA"), REGEL_S1, "ZA 10 cm, ZA′ 70 cm, ZB 20 cm: ZB′ = 7 · 20 cm = 140 cm"],
    };
  },
  2() {
    const k = kZahl([1.5, 2, 2.5, 3, 1.2]), a = ganz(2, 12), c = ganz(2, 12), a2 = rund(a * k), c2 = rund(c * k), hin = Math.random() < 0.6;
    if (a === c || !Number.isInteger(2 * a2) || !Number.isInteger(2 * c2)) return null;
    return {
      variante: hin ? "bild" : "ur", auftrag: "AB ist parallel zu A′B′. Berechne die fehlende Länge.", daten: [k, a, c, hin].join(), bild: strahlen(Math.min(Math.max(k, 1.4), 2.2), hin ? { za: a, ab: c, ab2: "?" } : { za: a, ab: "?", ab2: zahl(c2) }),
      zeilen: [`[ZA] = ${a} cm, ${laenge("ZA′")} = ${zahl(a2)} cm`, hin ? `[AB] = ${c} cm, ${laenge("A′B′")} = {0} cm` : `${laenge("A′B′")} = ${zahl(c2)} cm, [AB]: {0} cm`], loesung: [hin ? c2 : c],
      fehler: [bei([hin ? rund(c / k) : rund(c2 * k)], hin ? "A′B′ ist länger als AB." : "AB ist kürzer als A′B′."), bei([hin ? rund(c + a2 - a) : rund(c2 - a2 + a)], "Der Unterschied ist nicht gleich. Gleich ist das Verhältnis."), bei([hin ? rund((c * (a2 - a)) / a) : rund((c2 * (a2 - a)) / a2)], "Beim zweiten Strahlensatz beginnen die Strecken auf dem Strahl immer bei Z.")],
      tipps: ["Welche Strecken auf den Strahlen gehören zu AB und zu A′B′?", REGEL_S2, "ZA 10 cm, ZA′ 70 cm, AB 20 cm: A′B′ = 7 · 20 cm = 140 cm"],
    };
  },
  3() {
    const xf = Math.random() < 0.5;
    if (xf) {
      const k = kZahl([1.5, 2, 0.5, 2.5, 0.75]), a = ganz(2, 12), b = ganz(2, 12), a2 = rund(a * k), b2 = rund(b * k);
      if (a === b || !Number.isInteger(2 * a2) || !Number.isInteger(2 * b2)) return null;
      return {
        variante: "x", auftrag: "AB ist parallel zu A′B′. Berechne die fehlende Länge.", daten: [k, a, b].join(), bild: strahlen(-Math.min(Math.max(k, 0.6), 1.5), { za: a, za2: zahl(a2), ab2: zahl(b2), ab: "x" }, "Strahlensatzfigur mit Z zwischen den Parallelen"), zeilen: ["x = {0} cm"], loesung: [b],
        fehler: [bei([rund(b2 * k)], "Prüfe, welche Strecken zusammengehören: AB und ZA, A′B′ und ZA′."), bei([rund(b2 + a - a2)], "Der Unterschied ist nicht gleich. Gleich ist das Verhältnis."), bei([rund((a * a2) / b2)], "Stelle die Verhältnisgleichung neu auf: x gehört zu ZA.")],
        tipps: ["Welches Dreieck ist das Bild des anderen?", `Auch wenn Z zwischen den Parallelen liegt, gilt ${bruch(laenge("AB"), laenge("A′B′"))} = ${bruch(laenge("ZA"), laenge("ZA′"))}.`, "ZA 10 cm, ZA′ 70 cm, A′B′ 140 cm: x = 140 · 10 : 70 = 20 cm"],
      };
    }
    const a = ganz(2, 8), d = ganz(1, 9), b = ganz(2, 9), e = rund((b * d) / a);
    if (a === d || a === b || !Number.isInteger(2 * e)) return null;
    return {
      variante: "abschnitt", auftrag: "AB ist parallel zu A′B′. Berechne die ganze Strecke von Z nach B′.", daten: [a, d, b].join(), bild: strahlen(1.8, { za: a, aa: d, zb: b }), zeilen: [`${laenge("ZB′")} = {0} cm`], loesung: [rund(b + e)],
      fehler: [bei([e], "Das ist nur der Abschnitt von B nach B′. Addiere noch ZB."), bei([rund(b + d)], "Die Abschnitte sind nicht gleich lang. Gleich sind die Verhältnisse."), bei([rund((b * a) / (a + d))], "ZB′ ist länger als ZB.")],
      tipps: ["Wie lang ist die ganze Strecke von Z nach A′?", REGEL_S1, "ZA 10 cm, AA′ 60 cm, ZB 20 cm: ZA′ 70 cm, ZB′ = 7 · 20 cm = 140 cm"],
    };
  },
};

// ---------- WPFG II/III, Turm: Verhältnisgleichungen ----------
const verhaeltnisse = {
  1() {
    const G = [[["ZA′", "ZA", "ZB′", "ZB"], ["ZA′", "ZA", "ZB", "ZB′"], ["ZA′", "ZB", "ZB′", "ZA"]], [["A′B′", "AB", "ZA′", "ZA"], ["A′B′", "AB", "ZA", "ZA′"], ["A′B′", "AB", "AA′", "ZA"]], [["A′B′", "AB", "ZB′", "ZB"], ["A′B′", "AB", "ZB", "ZB′"], ["A′B′", "AB", "BB′", "ZB"]], [["ZA", "AA′", "ZB", "BB′"], ["ZA", "AA′", "BB′", "ZB"], ["ZA", "AA′", "AB", "A′B′"]]], g = aus(G), x = g !== G[3] && Math.random() < 0.4;
    const f = ["Die Reihenfolge stimmt nicht: Erst Bild durch Ur, dann wieder Bild durch Ur.", "Diese Strecken gehören nicht zusammen. Strecken auf den Strahlen beginnen bei Z."];
    if (x && g[2].some((s) => ["AA′", "BB′"].includes(s))) return null;
    if (Math.random() < 0.7) {
      const i = ganz(0, 3), t = g[0].map((s, j) => (j === i ? "?" : laenge(s))), rest = ["ZA", "ZB", "ZA′", "ZB′", "AB", "A′B′"].filter((s) => !g[0].includes(s));
      return auswahl({ variante: `luecke${G.indexOf(g)}`, auftrag: "AB ist parallel zu A′B′. Welche Strecke fehlt in der Verhältnisgleichung?", daten: `${x}${G.indexOf(g)}${i}`, bild: strahlen(x ? -1.3 : 1.8), zeilen: [`${bruch(t[0], t[1])} = ${bruch(t[2], t[3])}`], richtig: laenge(g[0][i]), falsch: rest.map((s) => [laenge(s), "Ordne beide Brüche gleich an: Im selben Strahlensatz stehen zusammengehörige Strecken an derselben Stelle."]), tipps: ["Welche drei Strecken stehen schon da? Zu welchem Strahlensatz passen sie?", `${REGEL_S1}. ${REGEL_S2}`, `Auch richtig ist zum Beispiel ${V("ZA", "ZB", "ZA′", "ZB′")}`] });
    }
    return auswahl({ variante: String(G.indexOf(g)), auftrag: "AB ist parallel zu A′B′. Welche Verhältnisgleichung stimmt?", daten: `${x}${G.indexOf(g)}`, bild: strahlen(x ? -1.3 : aus([1.6, 1.8, 2])), richtig: V(...g[0]), falsch: [[V(...g[1]), f[0]], [V(...g[2]), f[1]]], tipps: ["Welche Strecken sind Urstrecke und Bildstrecke?", `${REGEL_S1}. ${REGEL_S2}`, `Auch richtig ist zum Beispiel ${V("ZA", "ZB", "ZA′", "ZB′")}`] });
  },
  2() {
    const k = aus([1.5, 2, 2.5, 3]), a = ganz(2, 8), b = ganz(3, 9), ja = Math.random() < 0.5, a2 = rund(a * k), b2 = rund(b * k + (ja ? 0 : aus([-1, 1, 0.5, 2]))), grund = `Vergleiche die Verhältnisse: ${zahl(a2)} : ${a} = ${zahl(k)} und ${zahl(b2)} : ${b} ${ja ? "=" : "≈"} ${zahl(Math.round((b2 / b) * 100) / 100)}.`;
    if (a === b || b2 <= b) return null;
    return einordnen({
      variante: ja ? "ja" : "nein", auftrag: "Sind AB und A′B′ parallel?", zeilen: [`[ZA] = ${a} cm, ${laenge("ZA′")} = ${zahl(a2)} cm`, `[ZB] = ${b} cm, ${laenge("ZB′")} = ${zahl(b2)} cm`], antworten: [["parallel", grund], ["nicht parallel", grund]], richtig: ja ? 0 : 1,
      tipps: ["A und A′ liegen auf dem einen Strahl von Z aus, B und B′ auf dem anderen. Was muss gleich sein?", `Umkehrung des 1. Strahlensatzes: Gilt ${V("ZA′", "ZA", "ZB′", "ZB")}, dann sind AB und A′B′ parallel.`, "ZA 10, ZA′ 70, ZB 20, ZB′ 140: 7 = 7, also parallel"],
    });
  },
  3() {
    const g = ganz(2, 12), h = ganz(2, 12), s = rund((g * h) / (g + h));
    if (g === h || !glatt2(s)) return null;
    const A = [0, 0], B = [g, 0], C = [g * 0.4, h], y = s, l = zwischen(A, C, y / h), r = zwischen(B, C, y / h);
    const bild = blatt([A, B, C], { hoehe: 230 }).vieleck([[l[0], 0], [r[0], 0], r, l], "toenung").vieleck([A, B, C]).zug([[l[0], 0], l, r, [r[0], 0]], "blau").zug([[C[0], 0], C], "verdeckt").text([g / 2, 0], `${g} cm`, "mass", [0, 18]).text([C[0], h * 0.82], `h`, "mass", [12, 0]).text(zwischen(l, r), "x", "mass", [18, 14]).bild(`Dreieck mit Grundseite ${g} cm und Höhe ${h} cm, einbeschriebenes Quadrat mit der Seitenlänge x`);
    return {
      auftrag: "Dem Dreieck ist ein Quadrat einbeschrieben. Berechne die Seitenlänge x.", daten: [g, h].join(), bild, zeilen: [`h = ${h} cm`, "x = {0} cm"], loesung: [s],
      fehler: [bei([rund(g / 2)], "Die Seite des Quadrats ist nicht einfach die halbe Grundseite. Nutze den zweiten Strahlensatz."), bei([rund(h / 2)], "Die Seite des Quadrats ist nicht einfach die halbe Höhe. Nutze den zweiten Strahlensatz."), bei([rund((g * h) / Math.abs(g - h))], "Die Höhe des kleinen Dreiecks über dem Quadrat ist h − x.")],
      tipps: ["Über dem Quadrat liegt ein kleines Dreieck. Wie hoch ist es?", `Zweiter Strahlensatz von der Spitze aus: ${bruch("x", "g")} = ${bruch("h − x", "h")}`, `g = 20 cm, h = 30 cm: ${bruch("x", 20)} = ${bruch("30 − x", 30)}; 30x = 600 − 20x; x = 12 cm`],
    };
  },
};
function glatt2(n) { return Math.abs(n * 10 - Math.round(n * 10)) < 1e-9; }

// ---------- WPFG I, Turm: Schwerpunkt, Teilpunkte, Bildgeraden ----------
const REGEL_SP = "Der Schwerpunkt S teilt jede Seitenhalbierende im Verhältnis 2 : 1, von der Ecke aus gemessen.";
const teilpunkte = {
  1() {
    if (Math.random() < 0.5) {
      const t = ganz(2, 12), art = ganz(0, 2), [text, l, frage] = [[`[AM] = ${3 * t} cm`, 2 * t, "[AS]: {0} cm"], [`[AM] = ${3 * t} cm`, t, "[SM]: {0} cm"], [`[AS] = ${2 * t} cm`, 3 * t, "[AM]: {0} cm"]][art];
      return {
        variante: "laenge", auftrag: "M ist der Mittelpunkt der Seite BC, S der Schwerpunkt des Dreiecks ABC. Berechne die Länge.", zeilen: [text, frage], loesung: [l],
        fehler: [bei([[t, 2 * t, 6 * t][art]], "Der längere Teil liegt an der Ecke."), bei([[1.5 * t, 1.5 * t, 4 * t][art]], "S halbiert die Seitenhalbierende nicht. Er teilt sie im Verhältnis 2 : 1.")],
        tipps: ["In wie viele gleiche Teile zerlegt S die Seitenhalbierende?", REGEL_SP, "Seitenhalbierende 90 cm: 60 cm von der Ecke bis S und 30 cm von S bis zur Seite"],
      };
    }
    const P = [0, 1, 2].map(() => [ganz(-6, 9), ganz(-6, 9)]), S = [0, 1].map((i) => rund((P[0][i] + P[1][i] + P[2][i]) / 3));
    if (!heil(S) || Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[0][0])) < 8) return null;
    return {
      variante: "koordinaten", auftrag: "Berechne den Schwerpunkt S des Dreiecks ABC.", zeilen: [P.map((p, i) => punkt("ABC"[i], ...p)).join(", "), punkt("S", "{0}", "{1}")], loesung: S,
      fehler: [bei(S.map((n) => rund(n * 1.5)), "Es sind drei Ecken. Teile die Summe durch 3."), bei(S.map((n) => 3 * n), "Teile die Summen noch durch 3."), bei([S[1], S[0]], "Du hast die Koordinaten vertauscht."), halb(0, S, "Die x-Koordinate stimmt. Prüfe die y-Koordinate."), halb(1, S, "Die y-Koordinate stimmt. Prüfe die x-Koordinate.")],
      tipps: ["Der Schwerpunkt ist der Mittelwert der drei Ecken.", `x<sub>S</sub> = ${bruch("x<sub>A</sub> + x<sub>B</sub> + x<sub>C</sub>", 3)}, y<sub>S</sub> = ${bruch("y<sub>A</sub> + y<sub>B</sub> + y<sub>C</sub>", 3)}`, "A(10|0), B(20|0), C(30|60): S(20|20)"],
    };
  },
  2() {
    const m = ganz(1, 4), n = ganz(1, 4), A = [ganz(-8, 6), ganz(-8, 6)], v = [nichtNull(-3, 3), nichtNull(-3, 3)], B = plus(A, mal(v, m + n)), T = plus(A, mal(v, m));
    if (m === n || m % 2 + n % 2 === 0 || !B.every((x) => Math.abs(x) <= 15)) return null;
    return {
      auftrag: `T teilt die Strecke AB im Verhältnis ${m} : ${n}, von A aus gemessen. Berechne T.`, zeilen: [`${punkt("A", ...A)}, ${punkt("B", ...B)}`, punkt("T", "{0}", "{1}")], loesung: T,
      fehler: [bei(plus(A, mal(v, n)), "Du hast von B aus geteilt. Der Teil mit der ersten Zahl liegt an A."), bei(mal(v, m), `Das ist der Vektor von A nach T. Addiere noch die Koordinaten von A.`), bei([T[1], T[0]], "Du hast die Koordinaten vertauscht."), halb(0, T, "Die x-Koordinate stimmt. Prüfe die y-Koordinate."), halb(1, T, "Die y-Koordinate stimmt. Prüfe die x-Koordinate.")],
      tipps: [`Aus wie vielen gleichen Teilen besteht AB beim Verhältnis ${m} : ${n}?`, `${pfeil("AT")} = ${bruch("m", "m + n")} · ${pfeil("AB")}`, `A(10|20), B(80|90), 3 : 4: ${pfeil("AT")} = ${bruch(3, 7)} · ${vek(70, 70)} = ${vek(30, 30)}, T(40|50)`],
    };
  },
  3() {
    const m = nichtNull(-3, 3), t = ganz(-6, 6), k = aus([2, 3, -1, -2, 0.5, -0.5, 1.5]), Z = [ganz(-4, 4), ganz(-5, 5)], c = m * Z[0] + t, t2 = rund(Z[1] + k * (c - Z[1]) - m * Z[0]);
    if (c === Z[1] || !Number.isInteger(2 * t2) || t2 === t || Math.abs(t2) > 30 || m === t2) return null;
    return {
      auftrag: "Die Gerade g wird zentrisch gestreckt. Bestimme die Gleichung der Bildgeraden g′.", zeilen: [`g: y = ${linear(m, t)}, ${punkt("Z", ...Z)}, k = ${zahl(k)}`, "g′: y = {0} · x + {1}"], loesung: [m, t2],
      fehler: [bei([rund(m * k), null], "Gerade und Bildgerade sind parallel. Die Steigung ändert sich nicht."), bei([m, rund(k * t)], "Das gilt nur, wenn Z der Ursprung ist. Bilde einen Punkt von g ab."), bei([m, t], "Das ist wieder g. Bilde einen Punkt von g ab und setze ihn ein."), halb(0, [m, t2], "Die Steigung stimmt. Bilde einen Punkt von g ab und berechne damit den Achsenabschnitt."), halb(1, [m, t2], "Der Achsenabschnitt stimmt. Prüfe die Steigung.")],
      tipps: ["Welche Steigung hat eine Gerade, die parallel zu g ist?", "Wähle einen Punkt P auf g, am einfachsten genau über oder unter Z. Bilde ihn ab und setze P′ in y = mx + t′ ein.", "g: y = 10x + 20, Z(0|0), k = 7: P(0|20) wird zu P′(0|140), g′: y = 10x + 140"],
    };
  },
};

// ---------- WPFG I, Nahkampf: Vektoren ----------
const REGEL_V = `${pfeil("ZP′")} = k · ${pfeil("ZP")} und ${pfeil("OP′")} = ${pfeil("OZ")} + k · ${pfeil("ZP")}`;
const KS = [2, 3, 4, -1, -2, -3, 0.5, -0.5, 1.5, -1.5, 2.5];
const vektoren = {
  1() {
    const k = aus(KS), v = [nichtNull(-9, 9), nichtNull(-9, 9)], b = v.map((n) => rund(n * k));
    return {
      auftrag: "Berechne den Vektor.", zeilen: [`${k < 0 ? `(${zahl(k)})` : zahl(k)} · ${vek(...v)} = ${vek("{0}", "{1}")}`], loesung: b,
      fehler: [bei(b.map((n) => -n), "Prüfe das Vorzeichen von k."), bei(v.map((n) => rund(n + k)), "Jede Koordinate wird mit k multipliziert, nicht addiert."), bei([b[0], v[1]], "Multipliziere auch die zweite Koordinate."), bei([v[0], b[1]], "Multipliziere auch die erste Koordinate."), halb(0, b, "Die obere Koordinate stimmt. Prüfe unten das Vorzeichen."), halb(1, b, "Die untere Koordinate stimmt. Prüfe oben das Vorzeichen.")],
      tipps: ["Was passiert mit jeder Koordinate?", `k · ${vek("x", "y")} = ${vek("k · x", "k · y")}`, `−7 · ${vek(10, -20)} = ${vek(-70, 140)}`],
    };
  },
  2() {
    const k = aus(KS), Z = [ganz(-6, 6), ganz(-6, 6)], P = [ganz(-9, 9), ganz(-9, 9)], v = minus(P, Z), B = strecke(Z, k, P);
    if (!v[0] || !v[1] || !Z[0] || !Z[1] || B.some((n) => Math.abs(n) > 40)) return null;
    return {
      auftrag: "Berechne den Bildpunkt P′ bei der zentrischen Streckung.", zeilen: [`${punkt("Z", ...Z)}, k = ${zahl(k)}, ${punkt("P", ...P)}`, punkt("P′", "{0}", "{1}")], loesung: B,
      fehler: [bei(mal(P, k).map(rund), "Das gilt nur für Z = O. Berechne zuerst den Vektor von Z nach P."), bei(mal(v, k).map(rund), `Das ist ${pfeil("ZP′")}. Addiere noch die Koordinaten von Z.`), bei(strecke(Z, -k, P), "Prüfe: Spitze minus Fuß, also P minus Z."), bei([B[1], B[0]], "Du hast die Koordinaten vertauscht."), halb(0, B, "Die x-Koordinate stimmt. Prüfe die y-Koordinate."), halb(1, B, "Die y-Koordinate stimmt. Prüfe die x-Koordinate.")],
      tipps: ["Berechne zuerst den Vektor von Z nach P.", REGEL_V, `Z(10|20), P(12|21), k = 10: ${pfeil("ZP")} = ${vek(2, 1)}, ${pfeil("ZP′")} = ${vek(20, 10)}, P′(30|30)`],
    };
  },
  3() {
    const k = aus([2, 3, 4, -2, -3, 0.5, -0.5, 1.5, -1]), Z = [ganz(-6, 6), ganz(-6, 6)], P = [ganz(-9, 9), ganz(-9, 9)], v = minus(P, Z), B = strecke(Z, k, P), art = ganz(0, 1);
    if (!v[0] || !v[1] || !heil(B) || B.some((n) => Math.abs(n) > 40)) return null;
    if (art) return {
      variante: "k", auftrag: "Berechne den Streckungsfaktor k und die fehlende Koordinate.", zeilen: [`${punkt("Z", ...Z)}, ${punkt("P", ...P)}`, punkt("P′", B[0], "{1}"), "k = {0}"], loesung: [k, B[1]],
      fehler: [B[0] && P[0] ? bei([rund(B[0] / P[0]), null], "Vergleiche die Vektoren von Z aus, nicht die Koordinaten der Punkte.") : null, bei([rund(1 / k), null], "Teile die Koordinate des Bildvektors durch die des Urvektors."), bei([-k, null], "Prüfe das Vorzeichen von k."), halb(0, [k, B[1]], "k stimmt. Berechne jetzt den Vektor von Z nach P′."), halb(1, [k, B[1]], "Die Koordinate stimmt. Prüfe k.")].filter(Boolean),
      tipps: [`Berechne die x-Koordinaten von ${pfeil("ZP")} und ${pfeil("ZP′")}.`, `${REGEL_V}. Aus den x-Koordinaten folgt k, damit dann die y-Koordinate.`, "Z(10|20), P(12|21), P′(30|y): 20 = k · 2, k = 10; y = 20 + 10 · 1 = 30"],
    };
    return {
      variante: "ur", auftrag: "Berechne den Urpunkt P.", zeilen: [`${punkt("Z", ...Z)}, k = ${zahl(k)}, ${punkt("P′", ...B)}`, punkt("P", "{0}", "{1}")], loesung: P,
      fehler: [bei(strecke(Z, k, B), "Du hast P′ noch einmal gestreckt. Teile durch k."), bei(mal(B, 1 / k).map(rund), "Das gilt nur für Z = O. Rechne mit Vektoren von Z aus."), bei(v, `Das ist ${pfeil("ZP")}. Addiere noch die Koordinaten von Z.`), halb(0, P, "Die x-Koordinate stimmt. Prüfe die y-Koordinate."), halb(1, P, "Die y-Koordinate stimmt. Prüfe die x-Koordinate.")],
      tipps: ["Welcher Vektor lässt sich aus Z und P′ berechnen?", `Aus ${pfeil("ZP′")} = k · ${pfeil("ZP")} folgt ${pfeil("ZP")} = ${bruch(1, "k")} · ${pfeil("ZP′")}.`, `Z(10|20), k = 10, P′(30|30): ${pfeil("ZP′")} = ${vek(20, 10)}, ${pfeil("ZP")} = ${vek(2, 1)}, P(12|21)`],
    };
  },
};

// ---------- WPFG II/III, Nahkampf: Figuren im Koordinatensystem ----------
const figuren = {
  1() {
    const k = aus([2, 0.5, -1, -0.5, 1.5]), Z = [0, 0], U = aus([[[2, 0], [4, 0], [4, 2]], [[-4, 0], [-2, 0], [-2, 2]], [[2, 2], [4, 2], [2, 4]], [[-2, -2], [2, -2], [0, 2]], [[-4, -4], [-2, -4], [-4, -2]]]), F = aus([2, 0.5, -1, -0.5, 1.5].filter((n) => n !== k)), Bk = U.map((p) => strecke(Z, k, p));
    if (!Bk.every(drin)) return null;
    return auswahl({
      variante: String(k), auftrag: "Das blaue Dreieck wird am Ursprung zentrisch gestreckt, das rote ist sein Bild. Welcher Faktor passt?", daten: [k, U].join(), bild: gitter({ bereich: FELD, figuren: [{ ecken: U }, { ecken: Bk, klasse: "rot" }], punkte: [pkt("Z", Z, [-0.7, -0.7])] }), richtig: `k = ${zahl(k)}`,
      falsch: [[`k = ${zahl(-k)}`, SEITE], ...(Number.isInteger(rund(100 / k)) ? [[`k = ${zahl(rund(1 / k))}`, "Teile die Bildstrecke durch die Urstrecke."]] : []), [`k = ${zahl(F)}`, "Vergleiche eine Ecke mit ihrer Bildecke: Wie weit sind beide von Z entfernt?"], [`k = ${zahl(k > 0 ? 3 : -3)}`, "Vergleiche die Seitenlängen."]],
      tipps: ["Ist das Bild größer oder kleiner? Liegt es auf derselben Seite von Z?", REGEL_Z, "Aus 2 Kästchen Abstand werden 14 auf der anderen Seite: k = −7"],
    });
  },
  2() {
    const k = aus([2, -1, -2, 0.5, -0.5, 1.5]), Z = [ganz(-3, 3), ganz(-2, 2)], s = [ganz(-4, 2), ganz(-4, 2)], b = ganz(1, 4), h = ganz(1, 4), U = [[0, 0], [b, 0], [b, h]].map((p) => plus(p, s)), B = U.map((p) => strecke(Z, k, p)), i = ganz(0, 2);
    if (![...U, ...B].every((p) => drin(p) && heil(p)) || abstand(U[i], Z) < 1) return null;
    const n = "ABC"[i], l = B[i];
    return {
      auftrag: `Zeichne in Gedanken das Bild des Dreiecks bei der Streckung mit k = ${zahl(k)}. Tippe ${n}′ an.`, tippen: true, daten: [Z, U, k, i].join(), bild: gitter({ bereich: FELD, figuren: [{ ecken: U }], punkte: [...ecken("ABC", U), pkt("Z", Z, [-0.7, -0.7])], tippen: `${n}′` }), zeilen: [punkt(`${n}′`, "{0}", "{1}")], loesung: l,
      fehler: [bei(strecke(Z, -k, U[i]), SEITE), bei(mal(U[i], k).map(rund), "Miss von Z aus, nicht vom Ursprung."), ...[0, 1, 2].filter((j) => j !== i).map((j) => bei(B[j], `Das ist ${"ABC"[j]}′. Gesucht ist ${n}′.`))],
      tipps: [`Zähle die Kästchen von Z nach ${n}.`, REGEL_Z, "k = 10, von Z aus 2 nach rechts und 1 nach oben: Bildpunkt 20 nach rechts und 10 nach oben"],
    };
  },
  3() {
    const k = aus([2, 3, -2, -3, 0.5, 1.5, -1.5, -0.5]), b = ganz(2, 10), h = ganz(2, 10), s = [ganz(-5, 5), ganz(-5, 5)], c = ganz(-3, 6), P = [s, [s[0] + b, s[1]], [s[0] + c, s[1] + h]], A = rund((b * h) / 2), A2 = rund(A * k * k);
    if (!glatt2(A2)) return null;
    return {
      auftrag: "Berechne den Flächeninhalt des Dreiecks und den des Bilddreiecks.", frage: `Das Dreieck ABC wird mit dem Zentrum ${punkt("Z", ganz(-4, 4), ganz(-4, 4))} und k = ${zahl(k)} zentrisch gestreckt.`, zeilen: [P.map((p, i) => punkt("ABC"[i], ...p)).join(", "), "A = {0} FE, A′ = {1} FE"], loesung: [A, A2],
      fehler: [bei([2 * A, null], "Beim Dreieck gilt A = ½ · g · h."), bei([A, rund(A * Math.abs(k))], "A stimmt. Für Flächeninhalte brauchst du k²."), bei([A, rund(A * k)], "A stimmt. Für Flächeninhalte brauchst du k²."), halb(0, [A, A2], "A stimmt. Es gilt A′ = k² · A."), halb(1, [A, A2], "A′ stimmt. Prüfe A.")],
      tipps: ["AB ist parallel zur x-Achse. Wie lang sind Grundseite und Höhe?", `A = ${bruch(1, 2)} · g · h und A′ = k<sup>2</sup> · A. Die Lage von Z spielt keine Rolle.`, "g = 20 LE, h = 3 LE, k = 7: A = 30 FE, A′ = 49 · 30 FE = 1470 FE"],
    };
  },
};

// ---------- Fernkampf: Höhen und Entfernungen ----------
const OBJ = [["Baum", "Der"], ["Kirchturm", "Der"], ["Fahnenmast", "Der"], ["Kran", "Der"], ["Maibaum", "Der"]];
function schattenbild(h) {
  return blatt([[0, 0], [9, 0], [9, 5]], { hoehe: 190 }).linie([0, 0], [9.4, 0]).linie([0, 0], [9, 5], "hilfslinie").linie([9, 0], [9, 5], "rot").linie([2.7, 0], [2.7, 1.5], "blau").punkt([0, 0], "Z", [-1, 0]).text([2.7, 0.8], "Stab", "mass", [24, 2]).text([9, 2.6], h, "mass", [-14, 0]).bild("Ein kurzer Stab und ein hohes Objekt stehen senkrecht auf dem Boden, ihre Spitzen liegen auf einer Geraden durch Z");
}
const messen = {
  1() {
    const s = aus([1, 1.5, 2]), sch = aus([1, 1.5, 2, 2.5, 3]), k = ganz(4, 14), H = rund(s * k), S = rund(sch * k), [o] = aus(OBJ);
    if (s === sch) return null;
    return {
      auftrag: `Wie hoch ist der ${o}?`, frage: `Ein ${zahl(s)} m langer senkrechter Stab wirft einen ${zahl(sch)} m langen Schatten. Zur selben Zeit ist der Schatten des Objekts ${zahl(S)} m lang.`, zeilen: ["{0} m"], loesung: [H],
      fehler: [bei([rund((S * sch) / s)], "Du hast das Verhältnis umgedreht: Höhe durch Schatten ist bei beiden gleich."), bei([rund(S + s - sch)], "Der Unterschied ist nicht gleich. Gleich ist das Verhältnis."), bei([k], "Das ist der Faktor. Multipliziere ihn mit der Länge des Stabs.")],
      tipps: ["Wievielmal so lang ist der große Schatten?", `Zur selben Zeit gilt ${bruch("Höhe", "Schatten")} beim Stab wie beim Objekt.`, "Stab 2 m, Schatten 5 m; Objektschatten 100 m: 20-fach, also 40 m hoch"],
    };
  },
  2() {
    const a = aus([0.4, 0.5, 0.6, 0.8]), b = aus([0.4, 0.5, 0.6, 0.8]), auge = aus([1.5, 1.6, 1.7]), e = ganz(6, 30), H = rund((e * b) / a + auge), [o] = aus(OBJ);
    if (!glatt2(H) || Math.random() < 0.6 && a === b) return null;
    return {
      auftrag: `Wie hoch ist der ${o}?`, frage: `Lena peilt die Spitze über einen senkrecht gehaltenen Stab an. Der Stab ragt ${zahl(b)} m über ihre Augenhöhe hinaus und ist waagrecht ${zahl(a)} m vom Auge entfernt. Bis zum Objekt sind es ${e} m. Ihre Augenhöhe ist ${zahl(auge)} m.`, daten: [a, b, e, auge].join(), bild: schattenbild("x"), zeilen: ["{0} m"], loesung: [H],
      fehler: [bei([rund(H - auge)], "Die Augenhöhe fehlt noch."), a !== b && bei([rund((e * a) / b + auge)], "Du hast das Verhältnis umgedreht."), bei([rund((e * b) / a - auge)], "Die Augenhöhe wird addiert.")].filter(Boolean),
      tipps: ["Z ist das Auge. Wie hoch ist das Objekt über der Augenhöhe?", `Strahlensatz: ${bruch("x", "Entfernung")} = ${bruch("Stab", "Abstand Auge–Stab")}. Am Ende kommt die Augenhöhe dazu.`, "Abstand 0,3 m, Stab 0,9 m, Entfernung 50 m: x = 150 m, dazu 1,8 m Augenhöhe: 151,8 m"],
    };
  },
  3() {
    const c = ganz(2, 12), a = ganz(2, 9), k = aus([1.25, 1.5, 2, 2.5, 3, 4]), b = rund(a * (k - 1)), d = rund(c * k), x = a, hoch = rund(b);
    if (!glatt2(b) || !glatt2(d) || a === b || a === c) return null;
    const bild = blatt([[0, 0], [9, 0], [0, 3], [9, 5]], { hoehe: 220 }).vieleck([[0, 1.2], [9.4, 1.2], [9.4, 3.4], [0, 3.4]], "toenung").zug([[4, 0], [4, 5]], "hilfslinie").punkt([4, 5], "Z", [0, 1]).zug([[4, 5], [7, 1.2]]).zug([[4, 1.2], [7, 1.2]], "blau").zug([[7, 1.2], [8, -0.07]]).zug([[4, -0.07], [8, -0.07]], "rot").punkt([4, 1.2], "A", [-1, 0.2]).punkt([7, 1.2], "B", [1, 0.5]).punkt([4, -0.07], "C", [-1, 0]).punkt([8, -0.07], "D", [1, 0]).text([4, 2.6], "x", "mass", [-12, 0]);
    return {
      auftrag: "Wie weit ist das Ziel Z von A entfernt?", frage: `A und B liegen am Ufer, AB ist parallel zu CD. Z liegt am anderen Ufer auf der Geraden CA. Auch D, B und Z liegen auf einer Geraden.`, daten: [a, b, c, d].join(), bild: bild.bild("Fluss mit dem Ziel Z am anderen Ufer, A und B am Ufer, C und D dahinter"), zeilen: [`[AB] = ${c} m, [CD] = ${zahl(d)} m, [AC] = ${zahl(hoch)} m`, "x = {0} m"], loesung: [x],
      fehler: [bei([rund(a + b)], "Das ist die Entfernung von C. Gefragt ist die Entfernung von A."), bei([rund((hoch * c) / d)], "Die lange Strecke beginnt bei Z: Sie ist x + 'AC' lang.".replace("'AC'", "die Strecke von A nach C")), bei([rund((hoch * d) / c)], "Stelle die Verhältnisgleichung neu auf. x gehört zu AB.")],
      tipps: ["Welche Strecken von Z aus gehören zu AB und zu CD?", `${bruch("x", "x + 'AC'".replace("'AC'", laenge("AC")))} = ${bruch(laenge("AB"), laenge("CD"))}. Multipliziere über Kreuz.`, `AB 20 m, CD 30 m, AC 10 m: 30x = 20(x + 10); 10x = 200; x = 20 m`],
    };
  },
};

// ---------- WPFG I, Fernkampf: ähnliche Dreiecke ----------
const REGEL_AE = "Zwei Dreiecke sind ähnlich, wenn sie in zwei Winkeln übereinstimmen oder wenn alle drei Seitenverhältnisse gleich sind.";
const aehnlich = {
  1() {
    const a = ganz(20, 100), b = ganz(20, 100), c = 180 - a - b, ja = Math.random() < 0.5, d = aus([a, b, c]), e = ja ? aus([a, b, c].filter((n) => n !== d)) : ganz(20, 100), rest = 180 - d - e;
    if (c < 20 || new Set([a, b, c]).size < 3 || e === undefined || rest < 15 || !ja && [a, b, c].includes(e) || !ja && [a, b, c].includes(rest)) return null;
    const grund = `Die Winkel des ersten Dreiecks sind ${a}°, ${b}° und ${c}°, die des zweiten ${d}°, ${e}° und ${rest}°.`;
    return einordnen({
      variante: ja ? "ja" : "nein", auftrag: "Sind die beiden Dreiecke ähnlich?", zeilen: [`1. Dreieck: ${a}°, ${b}°`, `2. Dreieck: ${d}°, ${e}°`], antworten: [["ähnlich", grund], ["nicht ähnlich", grund]], richtig: ja ? 0 : 1,
      tipps: ["Berechne in beiden Dreiecken den dritten Winkel.", REGEL_AE, "10°, 50° und 50°, 120°: Der dritte Winkel ist 120° und 10°, also ähnlich"],
    });
  },
  2() {
    const [a, b, c] = [ganz(3, 9), ganz(3, 9), ganz(3, 9)].sort((p, q) => p - q), k = aus([1.5, 2, 2.5, 3, 0.5]), i = ganz(0, 1), l = rund(c * k), [g, g2] = [[a, b][i], rund([a, b][i] * k)];
    if (a + b <= c || new Set([a, b, c]).size < 3) return null;
    return {
      auftrag: "Die Dreiecke sind ähnlich. Berechne die längste Seite des zweiten Dreiecks.", zeilen: [`1. Dreieck: ${a} cm, ${b} cm, ${c} cm`, `2. Dreieck: ${i ? "mittlere" : "kürzeste"} Seite ${zahl(g2)} cm`, "längste Seite: {0} cm"], loesung: [l],
      fehler: [bei([rund(c + g2 - g)], "Der Unterschied ist nicht gleich. Gleich ist das Verhältnis."), bei([rund(c / k)], "Prüfe, welches Dreieck größer ist."), bei([rund((c * g2) / [b, a][i])], "Ordne die Seiten richtig zu: kürzeste zu kürzester, mittlere zu mittlerer.")],
      tipps: ["Mit welchem Faktor wurde die bekannte Seite vergrößert oder verkleinert?", "In ähnlichen Dreiecken haben entsprechende Seiten alle dasselbe Verhältnis.", "10, 20, 25 und kürzeste Seite 70: Faktor 7, längste Seite 7 · 25 = 175"],
    };
  },
  3() {
    const phi = 1.618, l = ganz(5, 60), hin = Math.random() < 0.5, x = hin ? l / phi : l * phi, lo = Math.round(x * 10) / 10;
    return {
      variante: hin ? "kurz" : "lang", auftrag: "Berechne die fehlende Seite des Goldenen Rechtecks. Runde auf eine Stelle nach dem Komma.", frage: "Bei einem Goldenen Rechteck ist die lange Seite ungefähr 1,618-mal so lang wie die kurze.", zeilen: [hin ? `lange Seite: ${l} cm` : `kurze Seite: ${l} cm`, `${hin ? "kurze" : "lange"} Seite ≈ {0} cm`], loesung: [lo], toleranz: [0.1001],
      fehler: [[(w) => Math.abs(w[0] - (hin ? l * phi : l / phi)) < 0.11, hin ? "Die kurze Seite muss kleiner sein als die lange." : "Die lange Seite muss größer sein als die kurze."], [(w) => Math.abs(w[0] - (hin ? l - phi : l + phi)) < 0.11, "1,618 ist ein Verhältnis. Multipliziere oder dividiere."]],
      tipps: ["Welche der beiden Seiten ist gegeben?", "lange Seite : kurze Seite ≈ 1,618", "kurze Seite 100 cm: lange Seite ≈ 161,8 cm"],
    };
  },
};

const TYPEN = {
  I: themaTypen({ holzfaeller: ["Bildpunkte bestimmen", bildpunkte], steinbruch: ["Streckungsfaktor und Zentrum", faktor], feld: ["Eigenschaften der zentrischen Streckung", eigenschaften], muehle: ["Längen und Flächeninhalte", groessen], baeckerei: ["Strahlensätze", strahlensaetze], turm: ["Schwerpunkt, Teilpunkte und Bildgeraden", teilpunkte], wache: ["Zentrische Streckung mit Vektoren", vektoren], werfer: ["Ähnlichkeit und Entfernungen", beides(messen, aehnlich)] }),
  "II/III": themaTypen({ holzfaeller: ["Bildpunkte bestimmen", bildpunkte], steinbruch: ["Streckungsfaktor und Zentrum", faktor], feld: ["Eigenschaften der zentrischen Streckung", eigenschaften], muehle: ["Längen und Flächeninhalte", groessen], baeckerei: ["Strahlensätze", strahlensaetze], turm: ["Verhältnisgleichungen und Parallelen", verhaeltnisse], wache: ["Figuren abbilden", figuren], werfer: ["Höhen und Entfernungen", messen] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
