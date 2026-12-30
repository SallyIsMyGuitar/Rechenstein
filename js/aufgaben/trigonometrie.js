// Aufgabenvorlagen zum Lernbereich „Trigonometrie“ (Klasse 10). Gemeinsam: Einheitskreis, Winkelmaße, Steigung, Sinussatz, Kosinussatz, Flächeninhalt.
// Nur WPFG I: Graphen von Kosinus und Tangens, Additionstheoreme, trigonometrische Gleichungen, Skalarprodukt.
import { ganz, aus, mischen, zahl, bruch, punkt, vek, pfeil, hoch, tief } from "./satz.js";
import { auswahl, bei, nichtNull, passend, rund, themaTypen } from "./vorlagen.js";
import { blatt } from "./skizze.js";
import { linear } from "./terme.js";
import { acos, asin, atan, auf, beliebig, cos, dreieckbild, gerundet, pm, sin, tan, welle, wurzel } from "./zehn.js";

const VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";
const VOLL = "α ∈ <span class=\"nwurzel\">[0°; 360°[</span>";
const FKT = { sin, cos, tan };
const cm = (n) => `${zahl(n)}\u202fcm`;

// ---------- Holzfäller: Einheitskreis ----------
const REGEL_EK = "Der Punkt P auf dem Einheitskreis hat die Koordinaten P(cos α|sin α). Es gilt sin²α + cos²α = 1 und tan α = sin α : cos α.";
const WERTE = [[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]];
const QUADRANT = [["]0°; 90°[", 1, 1], ["]90°; 180°[", -1, 1], ["]180°; 270°[", -1, -1], ["]270°; 360°[", 1, -1]];
function kreisbild([x, y]) {
  const O = [0, 0], P = [x, y], w = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360, B = blatt([[-1.25, -1.2], [1.25, 1.2]], { hoehe: 250, rand: 14 });
  B.kreis(O, 1).linie([-1.25, 0], [1.25, 0]).linie([0, -1.2], [0, 1.2]).linie(O, P, "ort").linie(P, [x, 0], "hilfslinie");
  if (w < 180) B.winkel(O, [1, 0], P, "α");
  return B.punkt(P, "P", P).text([1.2, 0], "x", "skala", [0, 12]).text([0, 1.15], "y", "skala", [-10, 0]).text([1, 0], "1", "skala", [7, 11]).bild("Einheitskreis mit dem Punkt P");
}
const einheitskreis = (gruppe) => ({
  1() {
    if (gruppe === "I" && Math.random() < 0.35) {
      const f = aus(["sin", "cos", "tan"]), grund = { sin: "Der Graph von sin beginnt im Ursprung und hat bei 90° den Wert 1.", cos: "Der Graph von cos beginnt bei (0°|1) und hat bei 90° eine Nullstelle.", tan: "Der Graph von tan hat bei 90° und 270° senkrechte Asymptoten." };
      return auswahl({
        variante: "graph", auftrag: "Welche Funktion gehört zum Graphen?", daten: f, bild: welle(FKT[f], "Graph einer Winkelfunktion"), richtig: `y = ${f} x`, falsch: ["sin", "cos", "tan"].filter((g) => g !== f).map((g) => [`y = ${g} x`, grund[g]]),
        tipps: ["Welchen Wert hat der Graph bei 0° und bei 90°?", "sin 0° = 0 und sin 90° = 1, cos 0° = 1 und cos 90° = 0. tan ist für 90° und 270° nicht definiert.", "Ein Graph durch (0°|0) und (180°|0) mit dem Tiefpunkt (270°|−1) gehört zu y = sin x"],
      });
    }
    const [c, s] = aus(WERTE), [, a, b] = aus(QUADRANT), x = a * c, y = b * s;
    return {
      auftrag: "P liegt auf dem Einheitskreis. Gib Sinus und Kosinus des Winkelmaßes α an.", daten: [x, y].join(), bild: kreisbild([x, y]), zeilen: [punkt("P", x, y), "sin α = {0}", "cos α = {1}"], loesung: [y, x],
      fehler: [bei([x, y], "Du hast vertauscht: Die x-Koordinate ist der Kosinus, die y-Koordinate der Sinus."), [(w) => Math.abs(w[0]) === s && Math.abs(w[1]) === c && (w[0] !== y || w[1] !== x), "Übernimm auch die Vorzeichen der Koordinaten."]],
      tipps: ["Welche Koordinate von P gehört zum Kosinus?", REGEL_EK, "P(0,36|−0,93): cos α = 0,36 und sin α = −0,93"],
    };
  },
  2() {
    const [c, s] = aus(WERTE), [i, a, b] = aus(QUADRANT), x = a * c, y = b * s, art = ganz(0, 2);
    if (art === 2) {
      const sy = b * 0.6, cx = a * 0.8, l = a * b * 0.75;
      return {
        variante: "tan", auftrag: "Berechne tan α.", zeilen: [`sin α = ${zahl(sy)}, cos α = ${zahl(cx)}`, "tan α = {0}"], loesung: [l],
        fehler: [bei([-l], VORZ), bei([rund(sy * cx)], "Teile sin α durch cos α, statt zu multiplizieren."), [(w) => Math.abs(Math.abs(w[0]) - 4 / 3) < 0.05, "Du hast vertauscht: Der Sinus steht im Zähler."]],
        tipps: ["Wie hängen Sinus, Kosinus und Tangens zusammen?", REGEL_EK, "sin α = 0,28 und cos α = −0,96: tan α = 0,28 : (−0,96) ≈ −0,29"],
      };
    }
    const g = art ? x : y, l = art ? y : x;
    return {
      variante: art ? "sin" : "cos", auftrag: `Berechne ${art ? "sin" : "cos"} α.`, zeilen: [`${art ? "cos" : "sin"} α = ${zahl(g)} und α ∈ ${i}`, `${art ? "sin" : "cos"} α = {0}`], loesung: [l],
      fehler: [bei([-l], "Der Betrag stimmt. In welchem Quadranten liegt P?"), bei([rund(1 - g * g)], "Ziehe noch die Wurzel."), bei([rund(1 - Math.abs(g))], "Es gilt sin²α + cos²α = 1. Vergiss das Quadrat nicht."), bei([rund(1 - g)], "Es gilt sin²α + cos²α = 1. Vergiss das Quadrat nicht.")],
      tipps: ["In welchem Quadranten liegt P? Welches Vorzeichen folgt daraus?", REGEL_EK, "sin α = −0,5 im IV. Quadranten: cos²α = 1 − 0,25 = 0,75; cos α = √0,75 ≈ 0,87"],
    };
  },
  3() {
    const f = aus(["sin", "cos", "tan"]), a = ganz(1, 71) * 5;
    if (a % 90 === 0) return null;
    const l = f === "sin" ? (540 - a) % 360 : f === "cos" ? 360 - a : (a + 180) % 360;
    return {
      variante: f, auftrag: "Welches andere Winkelmaß zwischen 0° und 360° hat denselben Wert?", zeilen: [`${f} ${a}° = ${f} {0}°`], loesung: [l],
      fehler: [bei([a], "Gesucht ist das zweite Winkelmaß mit diesem Wert."), bei([360 - a], f === "sin" ? "360° − α ändert beim Sinus das Vorzeichen." : "360° − α ändert beim Tangens das Vorzeichen."), bei([Math.abs(180 - a)], `Prüfe am Einheitskreis: Der Wert von ${f} hat dort das andere Vorzeichen.`), [(w) => w[0] < 0 || w[0] >= 360, "Das Winkelmaß soll zwischen 0° und 360° liegen."]].filter(([f0]) => !f0([l])),
      tipps: ["Zeichne in Gedanken P am Einheitskreis. Welcher Punkt hat denselben Wert?", "sin α = sin(180° − α), cos α = cos(360° − α), tan α = tan(α + 180°). Bei Bedarf 360° addieren oder subtrahieren.", { sin: "sin 12° = sin 168°", cos: "cos 12° = cos 348°", tan: "tan 12° = tan 192°" }[f]],
    };
  },
});

// ---------- Steinbruch: Winkelmaße bestimmen ----------
const REGEL_ZWEI = "sin α = sin(180° − α), cos α = cos(360° − α), tan α = tan(180° + α). Negative Winkelmaße des Taschenrechners: 360° addieren.";
const zuWert = (f, v) => { const a = { sin: asin, cos: acos, tan: atan }[f](v), l = f === "sin" ? [a, 180 - a] : f === "cos" ? [a, 360 - a] : [a, a + 180, a + 360]; return l.map((w) => (w + 360) % 360).filter((w, i, m) => m.findIndex((u) => Math.abs(u - w) < 1e-6) === i).sort((p, q) => p - q); };
const beide = (l, w) => [...w].sort((a, b) => a - b).every((n, i) => Math.abs(n - auf(l[i], 1)) <= 0.1001);
const winkelmasse = {
  1() {
    const f = aus(["sin", "cos", "tan"]), v = f === "tan" ? ganz(12, 480) / 100 : ganz(8, 95) / 100, a = zuWert(f, v)[0];
    if (v === 1) return null;
    return gerundet({
      auftrag: "Berechne das Winkelmaß α.", zeilen: [`${f} α = ${zahl(v)} und α ∈ [0°; 90°[`, "α = {0}°"], werte: [a],
      irrtum: [[90 - a, f === "tan" ? "Prüfe die Eingabe im Taschenrechner." : "Prüfe, ob du Sinus und Kosinus verwechselt hast."], [a * Math.PI / 180, "Stelle den Taschenrechner auf Grad (DEG) um."], [FKT[f](v), "Gesucht ist das Winkelmaß. Du brauchst die Umkehrtaste."]],
      tipps: ["Der Wert ist gegeben, das Winkelmaß gesucht. Welche Taste brauchst du?", `Mit ${f}<sup>−1</sup> berechnet der Taschenrechner aus dem Wert das Winkelmaß. Er muss auf Grad (DEG) stehen.`, { sin: "sin α = 0,05: α ≈ 2,9°", cos: "cos α = 0,05: α ≈ 87,1°", tan: "tan α = 9: α ≈ 83,7°" }[f]],
    });
  },
  2() {
    const f = aus(["sin", "cos", "tan"]), v = f === "tan" ? ganz(12, 480) / 100 : ganz(8, 95) / 100;
    return zweiWinkel(f, v);
  },
  3() {
    const f = aus(["sin", "cos", "tan"]), v = f === "tan" ? -ganz(12, 480) / 100 : -ganz(8, 95) / 100;
    return zweiWinkel(f, v);
  },
};
function zweiWinkel(f, v) {
  const l = zuWert(f, v), roh = { sin: asin, cos: acos, tan: atan }[f](v), falsch2 = f === "sin" ? (360 - l[0]) : 180 - l[0];
  return {
    ...gerundet({ auftrag: "Berechne die beiden Winkelmaße. Die Reihenfolge ist egal.", werte: l }), variante: f, zeilen: [`${f} α = ${zahl(v)} und ${VOLL}`, "α₁ = {0}°, α₂ = {1}°"], richtig: (w) => beide(l, w),
    fehler: [[(w) => w.some((n) => n < 0), `Der Taschenrechner zeigt ${zahl(auf(roh, 1))}°. Gesucht sind Winkelmaße zwischen 0° und 360°.`], [(w) => Math.abs(w[0] - w[1]) < 0.2, "Es gibt zwei verschiedene Winkelmaße."], [(w) => !beide(l, w) && w.some((n) => Math.abs(n - falsch2) < 0.2) && l.every((n) => Math.abs(n - falsch2) > 1), `Ein Winkelmaß passt nicht. ${REGEL_ZWEI}`], [(w) => !beide(l, w) && w.some((n) => l.some((m) => Math.abs(m - n) < 0.15)), "Ein Winkelmaß stimmt. Suche am Einheitskreis das zweite."]],
    tipps: ["Der Taschenrechner nennt nur ein Winkelmaß. Wo liegt der zweite Punkt am Einheitskreis?", REGEL_ZWEI, { sin: "sin α = −0,05: Anzeige −2,9°. α₁ = 180° + 2,9° = 182,9° und α₂ = 360° − 2,9° = 357,1°", cos: "cos α = −0,05: α₁ = 92,9° und α₂ = 360° − 92,9° = 267,1°", tan: "tan α = −9: Anzeige −83,7°. α₁ = 180° − 83,7° = 96,3° und α₂ = 276,3°" }[f]],
  };
}

// ---------- Feld: Geraden und Winkel ----------
const REGEL_M = "Für den Winkel zwischen der positiven x-Achse und der Geraden gilt m = tan α. Bei negativer Steigung ist α stumpf: Addiere 180° zum angezeigten Wert.";
const richtungswinkel = (m) => (atan(m) + 180) % 180;
const geraden = {
  1() {
    const m = ganz(2, 45) / 10, t = nichtNull(-6, 6), a = atan(m);
    if (m === 1) return null;
    return gerundet({
      auftrag: "Welchen Winkel schließt die Gerade g mit der positiven x-Achse ein? Berechne α.", zeilen: [`g: y = ${linear(m, t)}`, "α = {0}°"], werte: [a],
      irrtum: [[90 - a, "Das ist der Winkel zur y-Achse."], [tan(m), "Gesucht ist das Winkelmaß. Du brauchst tan⁻¹."], [atan(t), "Nicht der y-Achsenabschnitt, sondern die Steigung bestimmt den Winkel."]],
      tipps: ["Welche Zahl in der Gleichung ist die Steigung?", REGEL_M, "y = 9x − 20: tan α = 9, also α ≈ 83,7°"],
    });
  },
  2() {
    if (Math.random() < 0.45) {
      const a = ganz(12, 168), m = tan(a);
      if (Math.abs(a - 90) < 12 || a === 45 || a === 135) return null;
      return { variante: "steigung", ...gerundet({
        auftrag: "Berechne die Steigung der Geraden g.", stellen: 2, frage: `g schließt mit der positiven x-Achse einen Winkel mit dem Maß α = ${a}° ein.`, zeilen: ["m = {0}"], werte: [m],
        irrtum: [[-m, VORZ], [sin(a), "Die Steigung ist der Tangens, nicht der Sinus."], [1 / m, "Gegenkathete ist der Höhenunterschied: m = tan α."]],
        tipps: ["Welche Winkelfunktion gehört zum Steigungsdreieck?", REGEL_M, "α = 175°: m = tan 175° ≈ −0,09"],
      }) };
    }
    const m = -ganz(2, 45) / 10, t = nichtNull(-6, 6), a = 180 + atan(m);
    if (m === -1) return null;
    return { variante: "winkel", ...gerundet({
      auftrag: "Welchen Winkel schließt die Gerade g mit der positiven x-Achse ein? Berechne α ∈ [0°; 180°[.", zeilen: [`g: y = ${linear(m, t)}`, "α = {0}°"], werte: [a],
      irrtum: [[a - 180, "Das zeigt der Taschenrechner. Gesucht ist ein Winkelmaß zwischen 0° und 180°."], [180 - a, "Die Gerade fällt. Das ist der Nebenwinkel zum gesuchten Winkel."], [a + 180, "Gesucht ist ein Winkelmaß zwischen 0° und 180°."]],
      tipps: ["Steigt oder fällt die Gerade? Ist der Winkel spitz oder stumpf?", REGEL_M, "y = −9x: Anzeige −83,7°, also α = 180° − 83,7° = 96,3°"],
    }) };
  },
  3() {
    const m1 = nichtNull(-30, 30) / 10, m2 = nichtNull(-30, 30) / 10, a = richtungswinkel(m1), b = richtungswinkel(m2), d = Math.abs(a - b), e = Math.min(d, 180 - d);
    if (e < 8 || e > 84) return null;
    return gerundet({
      auftrag: "Die Geraden g₁ und g₂ schneiden sich. Berechne das Maß ε des spitzen Schnittwinkels.", zeilen: [`g₁: y = ${linear(m1, ganz(-5, 5))}`, `g₂: y = ${linear(m2, ganz(-5, 5))}`, "ε = {0}°"], werte: [e],
      irrtum: [[180 - e, "Das ist der stumpfe Schnittwinkel. Gesucht ist der spitze."], [atan(Math.abs(m1 - m2)), "Subtrahiere die Winkelmaße, nicht die Steigungen."], [a, "Das ist der Winkel von g₁ zur x-Achse."], [b, "Das ist der Winkel von g₂ zur x-Achse."]],
      tipps: ["Welchen Winkel schließt jede Gerade mit der positiven x-Achse ein?", "Berechne beide Winkelmaße mit m = tan α und subtrahiere. Ist das Ergebnis größer als 90°, nimm den Nebenwinkel.", "m₁ = 5 und m₂ = −5: 78,7° und 101,3°. ε = 101,3° − 78,7° = 22,6°"],
    });
  },
};

// ---------- Mühle: Sinussatz ----------
const REGEL_SS = `Sinussatz: ${bruch("a", "sin α")} = ${bruch("b", "sin β")} = ${bruch("c", "sin γ")}. Jede Seite steht zum Sinus ihres Gegenwinkels im selben Verhältnis.`;
const zehntel = (a, b) => ganz(a * 10, b * 10) / 10;
const sinussatz = {
  1() {
    const al = ganz(28, 95), be = ganz(28, 95), ga = 180 - al - be, a = zehntel(4, 11), b = (a * sin(be)) / sin(al), c = (a * sin(ga)) / sin(al);
    if (ga < 25 || Math.abs(al - be) < 6 || b > 14) return null;
    return gerundet({
      auftrag: "Berechne die Länge der Seite b.", daten: [a, al, be].join(), bild: dreieckbild(b, c, al, { a: cm(a), b: "b", alpha: `${al}°`, beta: `${be}°` }), zeilen: [`a = ${cm(a)}, α = ${al}°, β = ${be}°`, "b = {0} cm"], werte: [b],
      irrtum: [[(a * sin(al)) / sin(be), "Du hast die Winkel vertauscht. b liegt dem Winkel β gegenüber."], [(a * be) / al, "Die Seiten verhalten sich wie die Sinuswerte, nicht wie die Winkelmaße."], [c, "Das ist die Länge der Seite c."]],
      tipps: ["Welcher Winkel liegt der Seite a gegenüber, welcher der Seite b?", REGEL_SS, "a = 20 cm, α = 30°, β = 100°: b = 20 cm · sin 100° : sin 30° ≈ 39,4 cm"],
    });
  },
  2() {
    const a = zehntel(5, 12), b = zehntel(3, 11), al = ganz(40, 120), be = asin((b * sin(al)) / a), ga = 180 - al - be;
    if (a - b < 0.8 || be < 15 || ga < 15) return null;
    const drei = Math.random() < 0.4, c = (a * sin(ga)) / sin(al);
    return { variante: drei ? "gamma" : "beta", ...gerundet({
      auftrag: `Berechne das Maß des Winkels ${drei ? "γ" : "β"}.`, daten: [a, b, al].join(), bild: dreieckbild(b, c, al, { a: cm(a), b: cm(b), alpha: `${al}°`, beta: drei ? "" : "β", gamma: drei ? "γ" : "" }), zeilen: [`a = ${cm(a)}, b = ${cm(b)}, α = ${al}°`, `${drei ? "γ" : "β"} = {0}°`], werte: [drei ? ga : be],
      irrtum: [[drei ? be : ga, drei ? "Das ist β. Nutze noch die Innenwinkelsumme." : "Das ist γ. Gefragt ist der Winkel gegenüber von b."], [180 - be, "Der größeren Seite liegt der größere Winkel gegenüber. β muss kleiner als α sein."], [(b * al) / a, "Die Seiten verhalten sich wie die Sinuswerte, nicht wie die Winkelmaße."]],
      tipps: ["Von welcher Seite kennst du auch den Gegenwinkel?", `${REGEL_SS}${drei ? " Danach hilft die Innenwinkelsumme 180°." : ""}`, "a = 20 cm, b = 10 cm, α = 90°: sin β = 10 · sin 90° : 20 = 0,5, also β = 30° und γ = 60°"],
    }) };
  },
  3() {
    if (Math.random() < 0.5) {
      const al = ganz(25, 60), b = zehntel(6, 12), a = zehntel(4, 11), s = (b * sin(al)) / a, be = asin(s);
      if (!(s < 0.97) || a > b - 0.5 || be - al < 6) return null;
      const l = [be, 180 - be];
      return {
        ...gerundet({ auftrag: "Zu diesen Angaben gibt es zwei Dreiecke. Berechne beide möglichen Maße β. Die Reihenfolge ist egal.", werte: l }), variante: "zwei", zeilen: [`a = ${cm(a)}, b = ${cm(b)}, α = ${al}°`, "β₁ = {0}°, β₂ = {1}°"], richtig: (w) => beide(l, w),
        fehler: [[(w) => Math.abs(w[0] - w[1]) < 0.2, "Es gibt zwei verschiedene Winkelmaße."], [(w) => !beide(l, w) && w.some((n) => l.some((m) => Math.abs(m - n) < 0.15)), "Ein Winkelmaß stimmt. Es gilt sin β = sin(180° − β)."]],
        tipps: ["Der gegebene Winkel liegt der kleineren Seite gegenüber. Was folgt daraus?", `${REGEL_SS} Zu einem Sinuswert gehören β und 180° − β.`, "a = 20 cm, b = 30 cm, α = 40°: sin β ≈ 0,964; β₁ ≈ 74,6° und β₂ ≈ 105,4°"],
      };
    }
    const c = ganz(8, 48) * 5, al = ganz(35, 100), be = ganz(35, 100), ga = 180 - al - be, b = (c * sin(be)) / sin(ga), a = (c * sin(al)) / sin(ga);
    if (ga < 20 || b > 500 || Math.abs(ga - be) < 5) return null;
    return { variante: "messen", ...gerundet({
      auftrag: "Berechne die Entfernung von A nach C.", frage: `Von zwei Punkten A und B am Seeufer wird ein Boot C angepeilt. A und B sind ${c} m voneinander entfernt. Gemessen wurden ∢BAC = ${al}° und ∢CBA = ${be}°.`, daten: [c, al, be].join(), bild: dreieckbild(b, c, al, { c: `${c} m`, alpha: `${al}°`, beta: `${be}°` }), zeilen: ["[AC] = {0} m"], werte: [b],
      irrtum: [[a, "Das ist die Entfernung von B nach C."], [(c * sin(ga)) / sin(be), "Du hast die Winkel vertauscht."], [(c * sin(be)) / sin(al), "Der Strecke AB liegt der Winkel bei C gegenüber, nicht der bei A."]],
      tipps: ["Welcher Winkel liegt der bekannten Strecke gegenüber? Berechne ihn zuerst.", `γ = 180° − α − β. ${REGEL_SS}`, "300 m, 30° und 90°: γ = 60°; [AC] = 300 m · sin 90° : sin 60° ≈ 346,4 m"],
    }) };
  },
};

// ---------- Bäckerei: Kosinussatz ----------
const REGEL_KS = "Kosinussatz: a² = b² + c² − 2 · b · c · cos α. Entsprechend b² = a² + c² − 2 · a · c · cos β und c² = a² + b² − 2 · a · b · cos γ.";
const seite3 = (b, c, al) => Math.sqrt(b * b + c * c - 2 * b * c * cos(al));
const kosinussatz = {
  1() {
    const b = zehntel(4, 11), c = zehntel(4, 11), al = ganz(30, 140), a = seite3(b, c, al);
    if (Math.abs(al - 90) < 8 || a < 2) return null;
    return gerundet({
      auftrag: "Berechne die Länge der Seite a.", daten: [b, c, al].join(), bild: dreieckbild(b, c, al, { a: "a", b: cm(b), c: cm(c), alpha: `${al}°` }), zeilen: [`b = ${cm(b)}, c = ${cm(c)}, α = ${al}°`, "a = {0} cm"], werte: [a],
      irrtum: [[a * a, "Das ist a². Ziehe noch die Wurzel."], [Math.hypot(b, c), "Das Dreieck ist nicht rechtwinklig. Der Satz des Pythagoras gilt hier nicht."], [seite3(b, c, 180 - al), "Prüfe das Vorzeichen vor 2 · b · c · cos α."], [Math.sqrt(Math.abs((b - c) ** 2 * cos(al))), "Punkt vor Strich: 2 · b · c · cos α ist ein eigenes Produkt."]],
      tipps: ["Gegeben sind zwei Seiten und der Winkel dazwischen. Welcher Satz passt?", REGEL_KS, "b = 20 cm, c = 30 cm, α = 60°: a² = 400 + 900 − 1200 · 0,5 = 700; a ≈ 26,5 cm"],
    });
  },
  2() {
    const [a, b, c] = [0, 0, 0].map(() => zehntel(4, 11)), k = (b * b + c * c - a * a) / (2 * b * c), al = acos(k);
    if (a + b < c + 0.8 || a + c < b + 0.8 || b + c < a + 0.8 || Math.abs(al - 90) < 3) return null;
    return gerundet({
      auftrag: "Berechne das Maß des Winkels α.", daten: [a, b, c].join(), bild: dreieckbild(b, c, al, { a: cm(a), b: cm(b), c: cm(c), alpha: "α" }), zeilen: [`a = ${cm(a)}, b = ${cm(b)}, c = ${cm(c)}`, "α = {0}°"], werte: [al],
      irrtum: [[180 - al, "Prüfe das Vorzeichen: cos α = (b² + c² − a²) : (2 · b · c)."], [acos((a * a + c * c - b * b) / (2 * a * c)), "Das ist β. α liegt der Seite a gegenüber."], [acos((a * a + b * b - c * c) / (2 * a * b)), "Das ist γ. α liegt der Seite a gegenüber."]],
      tipps: ["Welche Seite liegt dem Winkel α gegenüber?", `${REGEL_KS} Umgestellt: cos α = ${bruch("b² + c² − a²", "2 · b · c")}`, "a = 26 cm, b = 20 cm, c = 30 cm: cos α = (400 + 900 − 676) : 1200 = 0,52; α ≈ 58,7°"],
    });
  },
  3() {
    if (Math.random() < 0.5) {
      const [s, k] = [["zwei Seiten und der Winkel, der der größeren Seite gegenüberliegt", "eine Seite und zwei Winkel", "eine Seite, ihr Gegenwinkel und ein weiterer Winkel", "a, b und α mit a > b", "c, α und β", "b, β und γ"], ["drei Seiten", "zwei Seiten und der eingeschlossene Winkel", "a, b und γ", "b, c und α", "a, c und β", "a, b und c"]], ko = Math.random() < 0.5, g = aus(ko ? k : s);
      const grund = ko ? "Hier ist zu keiner Seite der Gegenwinkel bekannt. Deshalb hilft nur der Kosinussatz." : "Hier ist zu einer Seite der Gegenwinkel bekannt oder über die Winkelsumme berechenbar. Der Sinussatz reicht.";
      return {
        ...auswahl({ auftrag: "Mit welchem Satz beginnst du, um ein fehlendes Stück zu berechnen?", frage: `Von einem Dreieck ABC sind gegeben: ${g}.`, richtig: ko ? "Kosinussatz" : "Sinussatz", falsch: [[ko ? "Sinussatz" : "Kosinussatz", grund], ["Satz des Pythagoras", "Vom rechten Winkel ist keine Rede."]] }), variante: "wahl",
        tipps: ["Kennst du zu einer Seite auch den Gegenwinkel?", "Sinussatz: Eine Seite und ihr Gegenwinkel sind bekannt. Kosinussatz: drei Seiten oder zwei Seiten und der eingeschlossene Winkel.", "a, c und γ mit c > a: c und γ liegen sich gegenüber, also Sinussatz"],
      };
    }
    const v = [ganz(4, 12), ganz(4, 12)], t = ganz(2, 4), al = ganz(35, 140), [b, c] = v.map((n) => n * t), a = seite3(b, c, al), [wer, was] = aus([["Zwei Boote verlassen gleichzeitig den Hafen", "Boote"], ["Zwei Wandergruppen starten gleichzeitig an einer Kreuzung", "Gruppen"]]);
    if (Math.abs(al - 90) < 6) return null;
    const v2 = was === "Boote" ? v : v.map((n) => rund(n / 2)), [p, q] = v2.map((n) => n * t), d = seite3(p, q, al);
    return { variante: "sach", ...gerundet({
      auftrag: `Wie weit sind die ${was} nach ${t} Stunden voneinander entfernt?`, frage: `${wer}. Die Wege sind gerade und schließen einen Winkel von ${al}° ein. Die Geschwindigkeiten betragen ${zahl(v2[0])} km/h und ${zahl(v2[1])} km/h.`, zeilen: ["{0} km"], werte: [d],
      irrtum: [[d / t, "So groß ist der Abstand nach einer Stunde."], [d * d, "Ziehe noch die Wurzel."], [Math.hypot(p, q), "Der Winkel beträgt nicht 90°. Nutze den Kosinussatz."], [seite3(p, q, 180 - al), "Prüfe das Vorzeichen vor 2 · b · c · cos α."]],
      tipps: ["Wie lang sind die beiden Wege? Zeichne eine Skizze.", REGEL_KS, "Wege 20 km und 30 km, Winkel 60°: d² = 400 + 900 − 600 = 700; d ≈ 26,5 km"],
    }) };
  },
};

// ---------- Turm: Flächeninhalt ----------
const REGEL_A = "Flächeninhalt eines Dreiecks: A = 0,5 · b · c · sin α. Der Winkel liegt zwischen den beiden Seiten.";
const flaeche = {
  1() {
    const b = zehntel(4, 12), c = zehntel(4, 12), al = ganz(25, 150), A = 0.5 * b * c * sin(al);
    if (Math.abs(al - 90) < 8) return null;
    return gerundet({
      auftrag: "Berechne den Flächeninhalt des Dreiecks ABC.", daten: [b, c, al].join(), bild: dreieckbild(b, c, al, { b: cm(b), c: cm(c), alpha: `${al}°` }), zeilen: ["A = {0} cm²"], werte: [A],
      irrtum: [[2 * A, "Das ist der Flächeninhalt des Parallelogramms. Das Dreieck ist halb so groß."], [0.5 * b * c, "Das Dreieck ist nicht rechtwinklig. Der Sinus fehlt noch."], [0.5 * b * c * cos(al), "Für die Höhe brauchst du den Sinus, nicht den Kosinus."]],
      tipps: ["Wie groß ist die Höhe auf c? Drücke sie mit b und α aus.", REGEL_A, "b = 20 cm, c = 30 cm, α = 30°: A = 0,5 · 20 · 30 · 0,5 = 150 cm²"],
    });
  },
  2() {
    const art = ganz(0, 2), b = zehntel(4, 12), c = zehntel(4, 12), al = ganz(25, 80), A = auf(0.5 * b * c * sin(al), 1);
    if (art === 0) return { variante: "parallelogramm", ...gerundet({
      auftrag: "Berechne den Flächeninhalt des Parallelogramms ABCD.", frage: `[AB] = ${cm(c)}, [AD] = ${cm(b)}, ∢BAD = ${al}°`, zeilen: ["A = {0} cm²"], werte: [b * c * sin(al)],
      irrtum: [[0.5 * b * c * sin(al), "Das ist erst das Dreieck ABD. Das Parallelogramm ist doppelt so groß."], [b * c, "Das wäre ein Rechteck. Der Sinus fehlt noch."], [b * c * cos(al), "Für die Höhe brauchst du den Sinus."]],
      tipps: ["Aus welchen Dreiecken besteht das Parallelogramm?", `${REGEL_A} Ein Parallelogramm besteht aus zwei kongruenten Dreiecken.`, "20 cm, 30 cm, 30°: A = 20 · 30 · 0,5 = 300 cm²"],
    }) };
    if (art === 1) { const s = (2 * A) / (c * sin(al)); return { variante: "seite", ...gerundet({
      auftrag: "Berechne die Länge der Seite b.", frage: `Dreieck ABC mit A = ${zahl(A)} cm², c = ${cm(c)}, α = ${al}°`, zeilen: ["b = {0} cm"], werte: [s],
      irrtum: [[s / 2, "Der Faktor 0,5 fehlt. Verdopple zuerst den Flächeninhalt."], [(2 * A) / c, "Das ist die Höhe auf c. Teile noch durch sin α."]],
      tipps: ["Setze alles, was du kennst, in die Flächenformel ein.", `${REGEL_A} Stelle nach b um.`, "A = 150 cm², c = 30 cm, α = 30°: 150 = 0,5 · b · 30 · 0,5; b = 20 cm"],
    }) }; }
    const w = asin((2 * A) / (b * c));
    if (!(w < 85)) return null;
    return { variante: "winkel", ...gerundet({
      auftrag: "Berechne das Maß des spitzen Winkels α.", frage: `Dreieck ABC mit A = ${zahl(A)} cm², b = ${cm(b)}, c = ${cm(c)}`, zeilen: ["α = {0}°"], werte: [w],
      irrtum: [[180 - w, "Dieses Maß hat denselben Sinus. Gesucht ist aber der spitze Winkel."], [asin(A / (b * c)), "Der Faktor 0,5 fehlt. Verdopple zuerst den Flächeninhalt."], [acos((2 * A) / (b * c)), "In der Formel steht der Sinus."]],
      tipps: ["Setze alles, was du kennst, in die Flächenformel ein.", `${REGEL_A} Stelle nach sin α um.`, "A = 150 cm², b = 20 cm, c = 30 cm: sin α = 300 : 600 = 0,5; α = 30°"],
    }) };
  },
  3() {
    const r = ganz(3, 12), f = ganz(6, 32) * 5, s = (r * r * Math.PI * f) / 360, d = 0.5 * r * r * sin(f), k = 1.18, O = [0, 0], w1 = 90 - f / 2, w2 = 90 + f / 2, ort = (w) => [r * cos(w), r * sin(w)];
    if (f === 90) return null;
    const B = blatt([[-r * k, -r * 0.35], [r * k, r * k]], { hoehe: 220 });
    B.vieleck(Array.from({ length: 41 }, (_, i) => ort(w1 + (f * i) / 40)), "toenung").vieleck([O, ort(w1), ort(w2)]).winkel(O, ort(w1), ort(w2), "φ").punkt(O, "M", [0, -1]).punkt(ort(w1), "A", [1, 0.3]).punkt(ort(w2), "B", [-1, 0.3]);
    for (let i = 0; i < 40; i += 1) B.linie(ort(w1 + (f * i) / 40), ort(w1 + (f * (i + 1)) / 40), "umriss");
    return gerundet({
      auftrag: "Berechne den Flächeninhalt des Kreissegments über der Sehne AB.", daten: [r, f].join(), bild: B.bild("Kreissektor mit Dreieck MAB, das Segment liegt zwischen Sehne und Bogen"), zeilen: [`r = ${cm(r)}, φ = ${f}°`, "A = {0} cm²"], werte: [s - d],
      irrtum: [[s, "Das ist der ganze Sektor. Subtrahiere noch das Dreieck MAB."], [d, "Das ist das Dreieck MAB. Subtrahiere es vom Sektor."], [s + d, "Das Dreieck wird vom Sektor abgezogen."]],
      tipps: ["Aus welchen beiden Flächen lässt sich das Segment berechnen?", `Segment = Sektor − Dreieck: A = r² · π · ${bruch("φ", "360°")} − 0,5 · r² · sin φ`, "r = 20 cm, φ = 90°: A = 314,2 − 200 = 114,2 cm²"],
    });
  },
};

// ---------- WPFG I, Nahkampf: Terme, Additionstheoreme, Gleichungen ----------
const s2 = "sin²α", c2 = "cos²α";
const TERME = [
  [`1 − ${s2}`, c2, [["cos α", "Aus sin²α + cos²α = 1 folgt cos²α, nicht cos α."], [`−${c2}`, "Prüfe das Vorzeichen."], ["tan²α", "tan α ist der Quotient aus Sinus und Kosinus."]]],
  ["sin(180° − α)", "sin α", [["−sin α", "Beide Punkte am Einheitskreis haben dieselbe y-Koordinate."], ["cos α", "Das gilt für sin(90° − α)."], ["−cos α", "Betrachte die y-Koordinate am Einheitskreis."]]],
  ["cos(180° − α)", "−cos α", [["cos α", "Die x-Koordinate wechselt das Vorzeichen."], ["sin α", "Das gilt für cos(90° − α)."], ["−sin α", "Betrachte die x-Koordinate am Einheitskreis."]]],
  ["cos(90° − α)", "sin α", [["cos α", "Bei Winkeln, die sich zu 90° ergänzen, tauschen Sinus und Kosinus."], ["−sin α", "Das gilt für cos(90° + α)."], ["−cos α", "Das gilt für cos(180° − α)."]]],
  ["sin(90° − α)", "cos α", [["sin α", "Bei Winkeln, die sich zu 90° ergänzen, tauschen Sinus und Kosinus."], ["−cos α", "Für spitze Winkel sind beide Werte positiv."], ["−sin α", "Das gilt für sin(−α)."]]],
  ["sin(−α)", "−sin α", [["sin α", "Spiegle P an der x-Achse. Die y-Koordinate wechselt das Vorzeichen."], ["cos α", "Betrachte die y-Koordinate am Einheitskreis."], ["−cos α", "Betrachte die y-Koordinate am Einheitskreis."]]],
  ["cos(−α)", "cos α", [["−cos α", "Spiegle P an der x-Achse. Die x-Koordinate bleibt gleich."], ["sin α", "Betrachte die x-Koordinate am Einheitskreis."], ["−sin α", "Betrachte die x-Koordinate am Einheitskreis."]]],
  ["tan α · cos α", "sin α", [["cos α", "Ersetze tan α durch sin α : cos α und kürze."], [c2, "Ersetze tan α durch sin α : cos α und kürze."], ["1", "Ersetze tan α durch sin α : cos α und kürze."]]],
  ["(sin α + cos α)² − 2 · sin α · cos α", "1", [["0", "Nach der binomischen Formel bleibt sin²α + cos²α übrig."], ["2", "sin²α + cos²α ist 1."], [`${s2} − ${c2}`, "Beide Quadrate sind positiv."]]],
  [`(1 − ${c2}) : sin α`, "sin α", [["1", "1 − cos²α ist sin²α, nicht sin α."], [s2, "Teile noch durch sin α."], ["cos α", "1 − cos²α ist sin²α."]]],
  ["tan(180° − α)", "−tan α", [["tan α", "Sinus bleibt gleich, Kosinus wechselt das Vorzeichen."], ["sin α", "Bilde den Quotienten aus sin(180° − α) und cos(180° − α)."], ["−cos α", "Bilde den Quotienten aus sin(180° − α) und cos(180° − α)."]]],
];
const REGEL_AT = "sin(α ± β) = sin α · cos β ± cos α · sin β und cos(α ± β) = cos α · cos β ∓ sin α · sin β";
const BESONDERE = { 30: ["0,5", `0,5${wurzel(3)}`], 60: [`0,5${wurzel(3)}`, "0,5"], 45: [`0,5${wurzel(2)}`, `0,5${wurzel(2)}`] };
const theoreme = {
  1() {
    const [t, r, f] = aus(TERME);
    return auswahl({ auftrag: "Vereinfache den Term.", zeilen: [t], richtig: r, falsch: f, tipps: ["Zeichne α am Einheitskreis ein oder ersetze tan α.", "sin²α + cos²α = 1, tan α = sin α : cos α. Supplementbeziehung: sin(180° − α) = sin α. Komplementbeziehung: sin(90° − α) = cos α", "cos α · tan α + sin α = sin α + sin α = 2 · sin α"] });
  },
  2() {
    const f = aus(["sin", "cos"]), w = aus([30, 45, 60]), p = Math.random() < 0.5 ? 1 : -1, [s, c] = BESONDERE[w], z = (v) => (v > 0 ? "+" : "−"), term = (a, x, v, b, y) => `${a}\u202f·\u202f${x} ${z(v)} ${b}\u202f·\u202f${y}`;
    const [r, v, t] = f === "sin" ? [term(c, "sin α", p, s, "cos α"), term(c, "sin α", -p, s, "cos α"), term(s, "sin α", p, c, "cos α")] : [term(c, "cos α", -p, s, "sin α"), term(c, "cos α", p, s, "sin α"), term(s, "cos α", -p, c, "sin α")];
    return auswahl({
      auftrag: "Forme mit dem Additionstheorem um.", zeilen: [`${f}(α ${z(p)} ${w}°)`], richtig: r, falsch: [[v, "Prüfe das Rechenzeichen in der Mitte."], [t, `Du hast sin ${w}° und cos ${w}° vertauscht.`], [f === "sin" ? `sin α ${z(p)} ${s}` : `cos α ${z(p)} ${c}`, "Eine Winkelfunktion lässt sich nicht einfach auf die Summanden verteilen."]],
      tipps: ["Welches Additionstheorem passt? Achte beim Kosinus auf das Rechenzeichen.", REGEL_AT, "sin(α + 90°) = sin α · 0 + cos α · 1 = cos α"],
    });
  },
  3() {
    if (Math.random() < 0.5) {
      const f = aus(["sin", "cos"]), v = aus([0.5, -0.5]), d = nichtNull(-8, 8) * 5, l = zuWert(f, v).map((a) => Math.round(a + d)), innen = `α ${d < 0 ? "+" : "−"} ${Math.abs(d)}°`;
      if (l.some((a) => a < 0 || a >= 360)) return null;
      return {
        variante: "verschoben", auftrag: "Löse die Gleichung. Die Reihenfolge ist egal.", zeilen: [`${f}(${innen}) = ${zahl(v)} und ${VOLL}`, "α₁ = {0}°, α₂ = {1}°"], loesung: l, richtig: beliebig(l),
        fehler: [[beliebig(l.map((a) => a - d)), `Das sind die Werte für ${innen}. Löse noch nach α auf.`], [beliebig(l.map((a) => a - 2 * d)), "Beim Auflösen nach α stimmt das Rechenzeichen nicht."], [(w) => l.includes(w[0]) !== l.includes(w[1]), "Ein Winkelmaß stimmt. Zu diesem Wert gehören zwei Winkelmaße."]],
        tipps: ["Ersetze die Klammer durch φ. Welche Werte hat φ?", "Bestimme zuerst beide Maße der Klammer am Einheitskreis, löse dann jeweils nach α auf.", "sin(α − 100°) = 1: α − 100° = 90°, also α = 190°"],
      };
    }
    const e = aus([1, -1]), v = aus([0.5, -0.5, 0]), l = [...zuWert("sin", v), e === 1 ? 90 : 270].map(Math.round).sort((a, b) => a - b), p = rund(-(e + v)), q = rund(e * v);
    return {
      variante: "quadratisch", auftrag: "Löse die Gleichung. Gib die drei Winkelmaße an, das kleinste zuerst.", zeilen: [`${s2}${p === 1 ? " + sin α" : p === -1 ? " − sin α" : `${pm(p)}\u202f·\u202fsin α`}${pm(q)} = 0`, `${VOLL}: {0}°, {1}°, {2}°`], loesung: l, richtig: beliebig(l),
      fehler: [[(w) => new Set(w).size < 3, "Es gibt drei verschiedene Winkelmaße."], [(w) => w.filter((n) => l.includes(n)).length === 2, "Zwei Winkelmaße stimmen schon."], [(w) => w.some((n) => n < 0 || n >= 360), "Alle Winkelmaße sollen zwischen 0° und 360° liegen."]],
      tipps: ["Ersetze sin α durch z. Welche Art von Gleichung entsteht?", "Löse die quadratische Gleichung für z = sin α und bestimme zu jedem z die Winkelmaße.", "sin²α − 1 = 0: z = 1 oder z = −1, also α = 90° oder α = 270°"],
    };
  },
};

// ---------- WPFG I, Fernkampf: Skalarprodukt ----------
const REGEL_SP = `${pfeil("a")} ⊙ ${pfeil("b")} = ${vek(tief("x", "a"), tief("y", "a"))} ⊙ ${vek(tief("x", "b"), tief("y", "b"))} = x<sub>a</sub> · x<sub>b</sub> + y<sub>a</sub> · y<sub>b</sub>`;
const skalarprodukt = {
  1() {
    const [a, b, c, d] = [0, 0, 0, 0].map(() => nichtNull(-9, 9)), l = a * c + b * d;
    return {
      auftrag: "Berechne das Skalarprodukt.", zeilen: [`${vek(a, b)} ⊙ ${vek(c, d)} = {0}`], loesung: [l],
      fehler: [bei([a * c - b * d], "Die beiden Produkte werden addiert."), bei([a * d - b * c], "Das ist die Determinante. Multipliziere x mit x und y mit y."), bei([a * d + b * c], "Multipliziere x mit x und y mit y, nicht über Kreuz."), bei([a + c + b + d], "Hier wird zuerst multipliziert."), bei([-l], VORZ)],
      tipps: ["Welche Koordinaten werden miteinander multipliziert?", REGEL_SP, `${vek(10, 2)} ⊙ ${vek(-3, 20)} = 10 · (−3) + 2 · 20 = 10`],
    };
  },
  2() {
    const [a, b] = [nichtNull(-8, 8), nichtNull(-8, 8)], k = nichtNull(-3, 3), c = -b * k, d = a * k, oben = Math.random() < 0.5, l = oben ? c : d;
    if (Math.abs(a) === Math.abs(b) || Math.abs(k) === 1 && Math.random() < 0.6) return null;
    return {
      auftrag: "Die Pfeile stehen aufeinander senkrecht. Berechne die fehlende Koordinate.", zeilen: [`${vek(a, b)} ⊙ ${vek(oben ? "{0}" : c, oben ? d : "{0}")} = 0`], loesung: [l],
      fehler: [bei([-l], VORZ), bei([oben ? rund((a * d) / b) : rund((b * c) / a)], "Dann wären die Pfeile parallel. Das Skalarprodukt muss 0 sein."), bei([0], "Setze deine Zahl ein: Das Skalarprodukt ist dann nicht 0.")],
      tipps: ["Welchen Wert hat das Skalarprodukt bei rechtem Winkel?", `${REGEL_SP}. Es ist genau dann 0, wenn die Vektoren aufeinander senkrecht stehen.`, `${vek(10, 5)} ⊙ ${vek("x", 20)} = 0: 10x + 100 = 0, x = −10`],
    };
  },
  3() {
    if (Math.random() < 0.55) {
      const [a, b, c, d] = [0, 0, 0, 0].map(() => nichtNull(-8, 8)), s = a * c + b * d, w = acos(s / (Math.hypot(a, b) * Math.hypot(c, d)));
      if (!(w > 12 && w < 168) || Math.abs(w - 90) < 4) return null;
      return { variante: "winkel", ...gerundet({
        auftrag: "Berechne das Maß φ des Winkels zwischen den Vektoren.", zeilen: [`${pfeil("a")} = ${vek(a, b)}, ${pfeil("b")} = ${vek(c, d)}`, "φ = {0}°"], werte: [w],
        irrtum: [[180 - w, "Prüfe das Vorzeichen des Skalarprodukts."], [asin(Math.abs(s) / (Math.hypot(a, b) * Math.hypot(c, d))), "In der Formel steht der Kosinus."]],
        tipps: ["Berechne zuerst das Skalarprodukt und die beiden Beträge.", `cos φ = ${bruch(`${pfeil("a")} ⊙ ${pfeil("b")}`, `|${pfeil("a")}| · |${pfeil("b")}|`)}`, `${vek(10, 0)} und ${vek(20, 20)}: cos φ = 200 : (10 · √800) ≈ 0,707; φ = 45°`],
      }) };
    }
    const m = aus([0.5, -0.5, 2, -2, 0.75, -0.75, 1, -1, 3, -3]), t = ganz(-3, 3), P = [ganz(-6, 6), ganz(-6, 6)], d = Math.abs(m * P[0] - P[1] + t) / Math.hypot(m, 1);
    if (d < 1) return null;
    return { variante: "abstand", ...gerundet({
      auftrag: "Berechne den Abstand d des Punktes P von der Geraden g.", stellen: 2, zeilen: [`${punkt("P", ...P)}, g: y = ${linear(m, t)}`, "d = {0} LE"], werte: [d],
      irrtum: [[Math.abs(m * P[0] - P[1] + t), "Das ist der Abstand parallel zur y-Achse. Gesucht ist die Länge des Lotes."], [d * d, "Ziehe noch die Wurzel."]],
      tipps: ["Der kürzeste Weg von P zu g steht senkrecht auf g.", `Für den Lotfußpunkt ${tief("Q", 0)} auf g gilt: ${pfeil(`P${tief("Q", 0)}`)} ⊙ ${vek(1, "m")} = 0. Berechne x, dann die Länge des Lotes.`, "P(0|10), g: y = x: Q(x|x), x + (x − 10) = 0, x = 5; d = √(25 + 25) ≈ 7,07 LE"],
    }) };
  },
};

// ---------- WPFG II/III, Nahkampf: Sinusfunktion ----------
const AUSSAGEN = [[1, "Die Wertemenge ist [−1; 1]."], [1, "Die Funktion ist periodisch, die Periode ist 360°."], [1, "Bei 180° liegt eine Nullstelle."], [1, "Zwischen 180° und 360° sind die Werte negativ."], [1, "Bei 90° liegt ein Maximum."], [1, "Bei 270° liegt ein Minimum."], [1, "Von 90° bis 270° fällt der Graph."],
  [0, "Die Wertemenge ist [0; 1].", "Zwischen 180° und 360° sind die Werte negativ."], [0, "Die Periode ist 180°.", "Erst nach 360° wiederholt sich der Graph."], [0, "Bei 90° liegt eine Nullstelle.", "sin 90° = 1"], [0, "Zwischen 90° und 180° sind die Werte negativ.", "Der Graph liegt dort über der x-Achse."], [0, "Der Graph besteht aus geraden Strecken.", "Der Graph ist eine gekrümmte Welle."], [0, "Der Graph beginnt bei (0°|1).", "sin 0° = 0"], [0, "Von 0° bis 180° steigt der Graph.", "Ab 90° fällt er wieder."]];
const REGEL_SF = "y = sin x: Nullstellen bei 0°, 180° und 360°, Maximum 1 bei 90°, Minimum −1 bei 270°. Nach 360° wiederholt sich der Graph.";
const sinusfunktion = {
  1() {
    const [was, l] = aus([["Das Maximum liegt bei", [90, 1]], ["Das Minimum liegt bei", [270, -1]], ["Zwischen 90° und 270° liegt eine Nullstelle bei", [180, 0]], ["Rechts vom Minimum liegt eine Nullstelle bei", [360, 0]]]);
    return {
      variante: was, auftrag: "Lies am Graphen der Sinusfunktion ab.", daten: was, bild: welle(sin, "Graph der Sinusfunktion"), zeilen: [`${was} x = {0}°.`, "Der Funktionswert ist dort {1}."], loesung: l,
      fehler: [[(w) => w[0] === l[1] && w[1] === l[0], "Du hast vertauscht: Das Winkelmaß steht auf der x-Achse."], [(w) => w[0] === l[0], "Die Stelle stimmt. Lies dort noch den Wert auf der y-Achse ab."], [(w) => w[0] % 90 !== 0, "Die Stelle liegt genau auf einer beschrifteten Gitterlinie."]].map(([f, h]) => [(w) => (w[0] !== l[0] || w[1] !== l[1]) && f(w), h]),
      tipps: ["Suche den höchsten Punkt, den tiefsten Punkt und die Schnittpunkte mit der x-Achse.", REGEL_SF, "Bei x = 0° liegt eine Nullstelle, der Funktionswert ist 0"],
    };
  },
  2() {
    const a = ganz(1, 71) * 5, n = aus([-1, 1, 2]), g = a + n * 360;
    if (a % 90 === 0) return null;
    return {
      auftrag: "Nutze die Periode der Sinusfunktion. Gib das Winkelmaß zwischen 0° und 360° an.", zeilen: [`sin ${g < 0 ? `(${zahl(g)}°)` : `${zahl(g)}°`} = sin {0}°`], loesung: [a], richtig: (w) => w[0] === a || w[0] === (540 - a) % 360,
      fehler: [bei([Math.abs(g) % 180], "Die Periode ist 360°, nicht 180°."), bei([-g], "Beim Wechsel des Vorzeichens ändert sich auch das Vorzeichen des Sinuswerts."), [(w) => w[0] < 0 || w[0] >= 360, "Addiere oder subtrahiere 360°, bis das Maß zwischen 0° und 360° liegt."]].map(([f, h]) => [(w) => w[0] !== a && w[0] !== (540 - a) % 360 && f(w), h]),
      tipps: ["Nach wie viel Grad wiederholt sich der Graph?", "sin x = sin(x + 360°) = sin(x − 360°)", "sin 1090° = sin(1090° − 3 · 360°) = sin 10°"],
    };
  },
  3() {
    const ja = Math.random() < 0.5, w = AUSSAGEN.filter((a) => a[0]), f = AUSSAGEN.filter((a) => !a[0]);
    const r = aus(ja ? w : f), rest = mischen(ja ? f : w).slice(0, 2);
    return auswahl({
      variante: ja ? "wahr" : "falsch", auftrag: `Welche Aussage zur Sinusfunktion ist ${ja ? "richtig" : "falsch"}? Es gilt x ∈ [0°; 360°].`, richtig: r[1], falsch: rest.map((a) => [a[1], ja ? a[2] : "Diese Aussage stimmt. Gesucht ist die falsche."]), hoechstens: 2,
      tipps: ["Skizziere den Graphen von 0° bis 360°.", REGEL_SF, "„Bei 360° liegt eine Nullstelle“ ist richtig, denn sin 360° = 0"],
    });
  },
};

// ---------- WPFG II/III, Fernkampf: Sachaufgaben und Körper ----------
function pyramidenschnitt(e, h, phi) {
  const A = [-e / 2, 0], M = [0, 0], C = [e / 2, 0], S = [0, h], al = atan((2 * h) / e), l = phi ? ((e / 2) * sin(al)) / sin(180 - phi - al) : 0, P = [-l * cos(phi), l * sin(phi)];
  const B = blatt([A, C, S], { hoehe: 230 }).vieleck([A, C, S]).linie(M, S, "hilfslinie").punkt(A, "A", [-1, -0.5]).punkt(C, "C", [1, -0.5]).punkt(S, "S", [0, 1]).punkt(M, "M", [0, -1]);
  if (phi) B.linie(M, P, "ort").punkt(P, "P", [-1, 0.5]).winkel(M, P, A, `${phi}°`); else B.winkel(A, C, S, "α");
  return B.bild("Schnitt ACS durch die Pyramide mit der Höhe MS");
}
const sachaufgaben = {
  1() {
    const w = ganz(4, 34), l = ganz(6, 60) * 5, [text, frage, hoehe] = aus([["Eine Rampe ist {l} cm lang und steigt unter {w}° an.", "Welchen Höhenunterschied überwindet sie (in cm)?", "cm"], ["Ein Drachen steht an einer {l} m langen, gespannten Schnur. Sie bildet mit dem Boden einen Winkel von {w}°.", "Wie hoch steht der Drachen (in m)?", "m"], ["Eine Seilbahn fährt auf {l} m Seil unter {w}° bergauf.", "Welchen Höhenunterschied überwindet sie (in m)?", "m"]]), h = l * sin(w);
    return gerundet({
      auftrag: frage, frage: text.replace("{l}", l).replace("{w}", w), zeilen: [`{0} ${hoehe}`], werte: [h],
      irrtum: [[l * cos(w), "Das ist die waagrechte Strecke. Gesucht ist die Gegenkathete."], [l * tan(w), "Die gegebene Länge ist die Hypotenuse. Dazu passt der Sinus."], [l / sin(w), "Multipliziere mit sin, statt zu teilen."]],
      tipps: ["Zeichne ein rechtwinkliges Dreieck. Wo liegt die gegebene Länge?", "sin α = Gegenkathete : Hypotenuse", "400 m unter 30°: h = 400 m · 0,5 = 200 m"],
    });
  },
  2() {
    const a = ganz(4, 14), b = ganz(4, 14), h = ganz(5, 15), e = Math.hypot(a, b), w = atan((2 * h) / e);
    return gerundet({
      auftrag: "Berechne das Maß α des Winkels CAS.", frage: `Das Rechteck ABCD mit [AB] = ${cm(a)} und [BC] = ${cm(b)} ist die Grundfläche einer Pyramide. Die Höhe [MS] = ${cm(h)} steht im Schnittpunkt M der Diagonalen.`, daten: [a, b, h].join(), bild: pyramidenschnitt(e, h, 0), zeilen: ["α = {0}°"], werte: [w],
      irrtum: [[atan(h / e), "M ist der Mittelpunkt von AC. Du brauchst die halbe Diagonale."], [atan((2 * h) / a), "Im Dreieck AMS brauchst du die halbe Diagonale, nicht die halbe Seite."], [90 - w, "Das ist der Winkel bei S."]],
      tipps: ["In welchem rechtwinkligen Dreieck liegt α?", "Berechne zuerst AC mit dem Satz des Pythagoras. Im Dreieck AMS gilt: tan α = Höhe : halbe Diagonale", "Rechteck 30 cm und 40 cm, Höhe 25 cm: halbe Diagonale 25 cm, tan α = 1, α = 45°"],
    });
  },
  3() {
    const e = ganz(4, 9) * 2, h = ganz(5, 14), p = ganz(5, 14) * 5, al = atan((2 * h) / e), l = ((e / 2) * sin(al)) / sin(180 - p - al);
    if (Math.abs(p + al - 90) < 5) return null;
    return gerundet({
      auftrag: "Berechne die Länge der Strecke MP.", frage: `M ist der Mittelpunkt der Diagonale AC der Grundfläche, MS die Höhe der Pyramide. P liegt auf der Kante AS. [AC] = ${cm(e)}, [MS] = ${cm(h)}, ∢PMA = ${p}°`, daten: [e, h, p].join(), bild: pyramidenschnitt(e, h, p), zeilen: ["[MP] = {0} cm"], werte: [l],
      irrtum: [[(e / 2) * sin(al), "Das wäre das Lot von M auf AS. Der Winkel bei P ist hier kein rechter."], [2 * l, "Im Dreieck AMP ist die Seite AM nur halb so lang wie AC."], [((e / 2) * sin(p)) / sin(180 - p - al), "Das ist die Länge von AP. MP liegt dem Winkel bei A gegenüber."]],
      tipps: ["Berechne zuerst das Maß des Winkels bei A im Dreieck AMS.", "Im Dreieck AMP kennst du dann AM und zwei Winkel. Der Sinussatz liefert MP.", "[AM] = 20 cm, Winkel bei A 45°, bei M 60°: Winkel bei P 75°, [MP] = 20 cm · sin 45° : sin 75° ≈ 14,6 cm"],
    });
  },
};

// ---------- Nur WPFG I: funktionale Abhängigkeiten mit variablem Winkelmaß ----------
function traegergraph() {
  const a = ganz(1, 5), b = nichtNull(-9, 9), c = ganz(-8, 8), kos = Math.random() < 0.5, [f, g] = kos ? ["cos", "sin"] : ["sin", "cos"], k = rund(-b / (a * a)), t = b + c;
  if (Math.abs(k * a * a + b) > 1e-9 || String(k).length > 6 || !t || k === t) return null;
  return {
    variante: "traeger", auftrag: "Bestimme die Gleichung des Trägergraphen der Punkte P<sub>n</sub>.", zeilen: [punkt("P<sub>n</sub>", `${a === 1 ? "" : `${a}\u202f·\u202f`}${f} φ`, `${Math.abs(b) === 1 ? (b < 0 ? "−" : "") : `${zahl(b)}\u202f·\u202f`}${g}²φ${c ? pm(c) : ""}`), "y = {0}x² + {1}"], loesung: [k, t],
    fehler: [bei([-k, null], `Es gilt ${g}²φ = 1 − ${f}²φ. Prüfe das Vorzeichen.`), bei([k, c], "Der Faktor bei x² stimmt. Beim Ausmultiplizieren fehlt noch eine Zahl."), bei([k, null], "Der Faktor bei x² stimmt. Fasse die Zahlen zusammen."), bei([null, t], `Die Zahl ohne x stimmt. Löse x = ${a === 1 ? "" : `${a} · `}${f} φ nach ${f} φ auf und quadriere.`)].map(([q, h]) => [(w) => (w[0] !== k || w[1] !== t) && q(w), h]),
    tipps: ["Welcher Zusammenhang besteht zwischen sin²φ und cos²φ?", `sin²φ + cos²φ = 1. Löse x nach ${f} φ auf, ersetze ${g}²φ in y und setze ein.`, "P<sub>n</sub>(10 · sin φ|200 · cos²φ): cos²φ = 1 − x² : 100, also y = −2x² + 200"],
  };
}
function kuerzeste() {
  const c = ganz(4, 14), be = ganz(25, 65), l = c * sin(be), p = 90 - be;
  if (be === 45) return null;
  return { variante: "extremwert", ...gerundet({
    auftrag: "Für welches Winkelmaß φ ist die Strecke AP<sub>n</sub> am kürzesten? Berechne auch diese Länge.", frage: `Im Dreieck ABC gilt [AB] = ${cm(c)} und ∢CBA = ${be}°. Die Punkte P<sub>n</sub> liegen auf der Halbgeraden [BC. Die Winkel BAP<sub>n</sub> haben das Maß φ.`, zeilen: ["φ = {0}°", "kürzeste Länge: {1} cm"], werte: [p, l],
    irrtum: [[[be, null], "Das ist der Winkel bei B. Welches Maß hat der Winkel bei P<sub>n</sub>, wenn die Strecke am kürzesten ist?"], [[90, null], "Der rechte Winkel liegt bei P<sub>n</sub>, nicht bei A."], [[p, c * cos(be)], "φ stimmt. AP<sub>n</sub> liegt dem Winkel bei B gegenüber."]],
    fehler: [[(w) => w[0] === p && Math.abs(w[1] - l) > 0.2 && Math.abs(w[1] - c * cos(be)) > 0.2, "φ stimmt. Berechne die Länge im rechtwinkligen Dreieck ABP<sub>n</sub>."]],
    tipps: ["Wann ist die Entfernung eines Punktes von einer Geraden am kleinsten?", `Sinussatz: Die Länge ist ${bruch("[AB] · sin β", "sin(φ + β)")}. Sie ist am kleinsten, wenn sin(φ + β) = 1 ist.`.replace("[AB]", "c"), "c = 20 cm, β = 30°: φ = 60°, kürzeste Länge 20 cm · sin 30° = 10 cm"],
  }) };
}
// Ergänzt die schwere Stufe um eine weitere Aufgabenart
const mitExtra = (stufen, extra) => ({ ...stufen, 3: () => (Math.random() < 0.35 ? extra() : stufen[3]()) });

const gemeinsam = (g) => ({ holzfaeller: ["Einheitskreis", einheitskreis(g)], steinbruch: ["Winkelmaße bestimmen", winkelmasse], feld: ["Steigung und Schnittwinkel", geraden], muehle: ["Sinussatz", g === "I" ? mitExtra(sinussatz, kuerzeste) : sinussatz], baeckerei: ["Kosinussatz", kosinussatz], turm: ["Flächeninhalte", flaeche] });
const TYPEN = {
  I: themaTypen({ ...gemeinsam("I"), wache: ["Terme und Gleichungen mit Winkelfunktionen", mitExtra(theoreme, traegergraph)], werfer: ["Skalarprodukt", skalarprodukt] }),
  "II/III": themaTypen({ ...gemeinsam("II/III"), wache: ["Sinusfunktion", sinusfunktion], werfer: ["Sachaufgaben und Körper", sachaufgaben] }),
};
export const typenFuer = (gruppe) => TYPEN[gruppe] ?? TYPEN.I;
