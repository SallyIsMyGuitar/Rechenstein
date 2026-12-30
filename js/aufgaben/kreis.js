// Aufgabenvorlagen zum Lernbereich „Kreis“ (Klasse 9, WPFG I und II/III, inhaltsgleich).
// Leichte Aufgaben rechnen mit Vielfachen von π, dann braucht es keinen Taschenrechner.
import { ganz, aus, zahl, bruch, wurzel as w } from "./satz.js";
import { RUNDE, auswahl, bei, beides, gerundet, nahe, rund, themaTypen } from "./vorlagen.js";
import { blatt, bogen, polar } from "./skizze.js";

const PI = Math.PI, grad = (x) => (x * PI) / 180, frei = (l, fehler) => fehler.filter((f) => f && !f[0]([l]));
const U = "u = 2 · r · π = d · π", A = "A = r<sup>2</sup> · π";
const kreisbild = (text, durchmesser) => { const B = blatt(bogen([0, 0], 2), { hoehe: 190, rand: 14 }).vieleck(bogen([0, 0], 2), "toenung").kreis([0, 0], 2); (durchmesser ? B.linie([-2, 0], [2, 0], "rot") : B.linie([0, 0], [2, 0], "rot")); return B.punkt([0, 0], "M", [-0.4, -1]).text([durchmesser ? 0.9 : 1, 0], text, "mass", [0, -12]).bild(`Kreis mit ${durchmesser ? "Durchmesser" : "Radius"} ${text}`); };
// Name, Einheit, kleinster und größter Umfang
const RUND = [["Rad", "cm", 90, 230], ["Teller", "cm", 50, 100], ["Teich", "m", 12, 90], ["Tisch", "cm", 220, 480], ["Brunnen", "m", 6, 40]];

// ---------- Holzfäller: Umfang ----------
const umfang = {
  1() {
    const r = ganz(2, 25), d = Math.random() < 0.5, g = d ? r : r;
    return {
      variante: d ? "d" : "r", auftrag: "Berechne den Umfang als Vielfaches von π.", daten: `${g}${d}`, bild: kreisbild(`${g} cm`, d), zeilen: ["u = {0} · π cm"], loesung: [d ? g : 2 * g],
      fehler: [d ? bei([2 * g], "Gegeben ist der Durchmesser. Er wird nicht verdoppelt.") : bei([g], "Gegeben ist der Radius. Der Durchmesser ist doppelt so lang."), bei([g * g], "Das gehört zum Flächeninhalt. Gesucht ist der Umfang."), nahe([(d ? g : 2 * g) * PI], "Gib nur den Faktor vor π an.")],
      tipps: ["Ist in der Zeichnung der Radius oder der Durchmesser angegeben?", U, "r = 30 cm: u = 2 · 30 · π cm = 60π cm"],
    };
  },
  2() {
    const x = ganz(12, 95) / aus([1, 10]), d = Math.random() < 0.5, l = (d ? x : 2 * x) * PI;
    return {
      variante: d ? "d" : "r", auftrag: `Berechne den Umfang. ${RUNDE}`, zeilen: [`${d ? "d" : "r"} = ${zahl(x)} cm`, "u ≈ {0} cm"], ...gerundet([l]),
      fehler: [nahe([d ? 2 * l : l / 2], d ? "Gegeben ist der Durchmesser: u = d · π" : "Gegeben ist der Radius: u = 2 · r · π"), nahe([x * x * PI], "Das ist der Flächeninhalt. Gesucht ist der Umfang."), nahe([l / PI], "Multipliziere noch mit π.")],
      tipps: ["Ist der Radius oder der Durchmesser gegeben?", U, "r = 10 cm: u = 2 · 10 cm · π ≈ 62,8 cm"],
    };
  },
  3() {
    const [was, e, von, bis] = aus(RUND), u = ganz(von, bis), r = Math.random() < 0.5, l = u / PI / (r ? 2 : 1);
    return {
      variante: r ? "r" : "d", auftrag: `Berechne den ${r ? "Radius" : "Durchmesser"}. ${RUNDE}`, frage: `Ein kreisrunder ${was} hat den Umfang ${zahl(u)} ${e}.`.replace("kreisrunder Rad", "kreisrundes Rad"), zeilen: [`${r ? "r" : "d"} ≈ {0} ${e}`], ...gerundet([l]),
      fehler: frei(l, [nahe([r ? 2 * l : l / 2], r ? "Das ist der Durchmesser. Halbiere noch." : "Das ist der Radius. Verdopple noch."), nahe([u * PI], "Der Umfang ist gegeben. Teile durch π."), nahe([Math.sqrt(u / PI)], "Das passt zum Flächeninhalt. Gegeben ist der Umfang.")]),
      tipps: ["Stelle die Formel für den Umfang um.", `Aus u = d · π folgt d = u : π und r = u : (2 · π).`, "u = 1000 cm: d ≈ 318,3 cm, r ≈ 159,2 cm"],
    };
  },
};

// ---------- Steinbruch: Flächeninhalt ----------
const flaeche = {
  1() {
    const r = ganz(2, 15), d = Math.random() < 0.4;
    return {
      variante: d ? "d" : "r", auftrag: "Berechne den Flächeninhalt als Vielfaches von π.", daten: `${r}${d}`, bild: kreisbild(`${d ? 2 * r : r} cm`, d), zeilen: ["A = {0} · π cm²"], loesung: [r * r],
      fehler: [d && bei([4 * r * r], "Gegeben ist der Durchmesser. Halbiere ihn zuerst."), r !== 2 && bei([2 * r], "r² bedeutet r · r, nicht 2 · r."), nahe([r * r * PI], "Gib nur den Faktor vor π an.")].filter(Boolean),
      tipps: ["Wie groß ist der Radius?", A, "r = 30 cm: A = 30² · π cm² = 900π cm²"],
    };
  },
  2() {
    const x = ganz(12, 95) / aus([1, 10, 10]), d = Math.random() < 0.5, r = d ? x / 2 : x, l = r * r * PI;
    return {
      variante: d ? "d" : "r", auftrag: `Berechne den Flächeninhalt. ${RUNDE}`, zeilen: [`${d ? "d" : "r"} = ${zahl(x)} cm`, "A ≈ {0} cm²"], ...gerundet([l]),
      fehler: frei(l, [d && nahe([4 * l], "Gegeben ist der Durchmesser. Halbiere ihn zuerst."), nahe([2 * r * PI], "Das ist der Umfang. Gesucht ist der Flächeninhalt."), nahe([r * r * PI * PI], "Nur r wird quadriert, nicht π."), nahe([r * r], "Multipliziere noch mit π.")]),
      tipps: ["Ist der Radius oder der Durchmesser gegeben?", A, "r = 10 cm: A = 100 · π cm² ≈ 314,2 cm²"],
    };
  },
  3() {
    if (Math.random() < 0.4) {
      const r = ganz(2, 20), umf = Math.random() < 0.6;
      return umf ? {
        variante: "u", auftrag: "Berechne den Umfang als Vielfaches von π.", zeilen: [`A = ${r * r} · π cm²`, "u = {0} · π cm"], loesung: [2 * r],
        fehler: [bei([r], "Das ist der Radius. Berechne damit noch den Umfang."), bei([2 * r * r], "Ziehe zuerst die Wurzel, um r zu erhalten."), bei([rund(r * r / 2)], "Ziehe die Wurzel, statt zu halbieren.")].filter((f) => !f[0]([2 * r])),
        tipps: ["Bestimme zuerst den Radius.", `Aus ${A} erhältst du r. Dann gilt ${U}.`, "A = 900π cm²: r = 30 cm, u = 60π cm"],
      } : {
        variante: "a", auftrag: "Berechne den Flächeninhalt als Vielfaches von π.", zeilen: [`u = ${2 * r} · π cm`, "A = {0} · π cm²"], loesung: [r * r],
        fehler: [bei([4 * r * r], `${2 * r} cm ist der Durchmesser. Halbiere ihn.`), bei([r], "Das ist der Radius. Quadriere ihn noch."), bei([2 * r], "Bestimme zuerst den Radius und quadriere ihn.")].filter((f) => !f[0]([r * r])),
        tipps: ["Bestimme zuerst den Radius.", `Aus ${U} erhältst du r. Dann gilt ${A}.`, "u = 60π cm: r = 30 cm, A = 900π cm²"],
      };
    }
    const a = ganz(10, 500), l = Math.sqrt(a / PI), d = Math.random() < 0.4;
    return {
      variante: d ? "d" : "r", auftrag: `Berechne den ${d ? "Durchmesser" : "Radius"}. ${RUNDE}`, frage: `Ein Kreis hat den Flächeninhalt ${a} cm².`, zeilen: [`${d ? "d" : "r"} ≈ {0} cm`], ...gerundet([d ? 2 * l : l]),
      fehler: frei(d ? 2 * l : l, [nahe([a / PI], "Das ist r². Ziehe noch die Wurzel."), nahe([d ? l : 2 * l], d ? "Das ist der Radius. Verdopple noch." : "Das ist der Durchmesser. Halbiere noch."), nahe([a / (2 * PI)], "Gegeben ist der Flächeninhalt, nicht der Umfang."), nahe([Math.sqrt(a) / PI], "Teile zuerst durch π und ziehe dann die Wurzel.")]),
      tipps: ["Stelle die Formel für den Flächeninhalt nach r um.", `Aus ${A} folgt r = ${w(bruch("A", "π"))}.`, "A = 1000 cm²: r² ≈ 318,3 cm², r ≈ 17,8 cm"],
    };
  },
};

// ---------- Feld: Kreisring ----------
const RING = `A = (r<sub>a</sub><sup>2</sup> − r<sub>i</sub><sup>2</sup>) · π`;
const ringbild = (a, i) => blatt(bogen([0, 0], 3), { hoehe: 200, rand: 12 }).vieleck(bogen([0, 0], 3), "toenung").vieleck(bogen([0, 0], 1.7), "papier").kreis([0, 0], 3).kreis([0, 0], 1.7).linie([0, 0], polar(35, 3), "rot").linie([0, 0], polar(160, 1.7), "blau").punkt([0, 0]).text(polar(35, 2.35), a, "mass", [-6, -12]).text(polar(160, 0.9), i, "mass", [-2, -12]).bild(`Kreisring mit dem äußeren Radius ${a} und dem inneren Radius ${i}`);
const ring = {
  1() {
    const a = ganz(3, 13), i = ganz(1, a - 1), l = a * a - i * i;
    return {
      auftrag: "Berechne den Flächeninhalt des Kreisrings als Vielfaches von π.", daten: [a, i].join(), bild: ringbild(`${a} cm`, `${i} cm`), zeilen: ["A = {0} · π cm²"], loesung: [l],
      fehler: [bei([(a - i) ** 2], "Quadriere jeden Radius einzeln und subtrahiere dann."), bei([a * a], "Ziehe die innere Kreisfläche ab."), bei([a * a + i * i], "Die innere Fläche wird abgezogen, nicht addiert."), bei([2 * (a - i)], "r² bedeutet r · r.")].filter((f) => !f[0]([l])),
      tipps: ["Aus welchen zwei Kreisen entsteht der Ring?", RING, "20 cm und 10 cm: A = (400 − 100) · π cm² = 300π cm²"],
    };
  },
  2() {
    const a = ganz(20, 95) / 10, i = ganz(10, 90) / 10, l = (a * a - i * i) * PI;
    if (a - i < 0.5) return null;
    return {
      auftrag: `Berechne den Flächeninhalt des Kreisrings. ${RUNDE}`, daten: [a, i].join(), bild: ringbild("rₐ", "rᵢ"), zeilen: [`r<sub>a</sub> = ${zahl(a)} cm, r<sub>i</sub> = ${zahl(i)} cm`, "A ≈ {0} cm²"], ...gerundet([l]),
      fehler: frei(l, [nahe([(a - i) ** 2 * PI], "Quadriere jeden Radius einzeln und subtrahiere dann."), nahe([a * a * PI], "Ziehe die innere Kreisfläche ab."), nahe([l / PI], "Multipliziere noch mit π."), nahe([2 * (a - i) * PI], "Das ist der Unterschied der Umfänge.")]),
      tipps: ["Aus welchen zwei Kreisen entsteht der Ring?", RING, "20 cm und 10 cm: A = 300 · π cm² ≈ 942,5 cm²"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const [i, x, a] = aus([[3, 4, 5], [4, 3, 5], [5, 12, 13], [6, 8, 10], [8, 6, 10], [8, 15, 17], [9, 12, 15], [12, 5, 13], [12, 9, 15], [15, 8, 17], [7, 24, 25]]), innen = Math.random() < 0.5;
      return {
        variante: innen ? "innen" : "aussen", auftrag: `Berechne den ${innen ? "inneren" : "äußeren"} Radius.`, frage: `Ein Kreisring hat den Flächeninhalt ${x * x} · π cm².`, zeilen: [innen ? `r<sub>a</sub> = ${a} cm, r<sub>i</sub> = {0} cm` : `r<sub>i</sub> = ${i} cm, r<sub>a</sub> = {0} cm`], loesung: [innen ? i : a],
        fehler: [bei([innen ? Math.abs(a - x) : i + x], "Rechne mit den Quadraten der Radien."), bei([innen ? i * i : a * a], "Ziehe noch die Wurzel.")],
        tipps: ["Setze in die Formel für den Kreisring ein und kürze π.", `${RING}. Löse nach dem Quadrat des gesuchten Radius auf.`, "A = 400π cm², rᵢ = 48 cm: rₐ² = 400 + 2304 = 2704, rₐ = 52 cm"],
      };
    }
    const d = ganz(4, 30), b = ganz(2, 9) / 2, r = d / 2, l = ((r + b) ** 2 - r * r) * PI;
    return {
      variante: "weg", auftrag: `Berechne den Flächeninhalt des Wegs. ${RUNDE}`, frage: `Um einen runden Teich mit ${d} m Durchmesser führt ein ${zahl(b)} m breiter Weg.`, zeilen: ["A ≈ {0} m²"], ...gerundet([l]),
      fehler: frei(l, [nahe([((d + b) ** 2 - d * d) * PI], "Gegeben ist der Durchmesser. Rechne mit dem Radius."), nahe([b * b * PI], "Quadriere äußeren und inneren Radius einzeln."), nahe([(r + b) ** 2 * PI], "Ziehe die Fläche des Teichs ab.")]),
      tipps: ["Wie groß sind der innere und der äußere Radius?", `${RING}. Der äußere Radius ist um die Wegbreite größer.`, "d = 100 m, Weg 10 m: rᵢ = 50 m, rₐ = 60 m, A = 1100π m² ≈ 3455,8 m²"],
    };
  },
};

// ---------- Mühle und Bäckerei: Kreisbogen und Kreissektor ----------
function sektorbild(alpha, text, r) {
  const g = Math.min(alpha, 330), B = blatt(bogen([0, 0], 3), { hoehe: 200, rand: 14 });
  B.kreis([0, 0], 3, "kreis").vieleck([[0, 0], ...bogen([0, 0], 3, 0, g)], "toenung").linie([0, 0], [3, 0]).linie([0, 0], polar(g, 3)).zug(bogen([0, 0], 3, 0, g), "rot").punkt([0, 0], "M", polar(g / 2 + 180));
  if (g < 180) B.winkel([0, 0], [3, 0], polar(g, 3), text, "gesucht", 30); else B.text(polar(g / 2, 1.3), text);
  return B.text([1.6, 0], r, "mass", [0, 14]).bild(`Kreissektor mit Radius ${r} und Mittelpunktswinkel ${text}`);
}
const WI = [30, 40, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270];
const B1 = `b = ${bruch("α", "360°")} · 2 · r · π`, S1 = `A = ${bruch("α", "360°")} · r<sup>2</sup> · π`;
const teil = (sektor) => {
  const f = (al, r) => (al / 360) * (sektor ? r * r : 2 * r), voll = sektor ? "ganzen Kreisfläche" : "ganzen Umfangs", e = sektor ? "cm²" : "cm", n = sektor ? "A" : "b", REGEL = sektor ? S1 : B1;
  const andere = (al, r) => (al / 360) * (sektor ? 2 * r : r * r), dazu = sektor ? "Das ist die Länge des Bogens. Gesucht ist der Flächeninhalt." : "Das ist der Flächeninhalt des Sektors. Gesucht ist die Länge des Bogens.";
  return {
    1() {
      const al = aus(WI), r = ganz(2, 24), l = rund(f(al, r));
      if (Math.abs(l * 2 - Math.round(l * 2)) > 1e-9) return null;
      return {
        auftrag: `Berechne ${sektor ? "den Flächeninhalt des Kreissektors" : "die Länge des Kreisbogens"} als Vielfaches von π.`, daten: [al, r].join(), bild: sektorbild(al, `${al}°`, `${r} cm`), zeilen: [`${n} = {0} · π ${e}`], loesung: [l],
        fehler: [bei([sektor ? r * r : 2 * r], `Das gehört zum ganzen Kreis. Berechne den Anteil ${al}° von 360°.`), bei([rund(andere(al, r))], dazu), !sektor && bei([rund(l / 2)], "Der Umfang ist 2 · r · π. Der Faktor 2 fehlt.")].filter((x) => x && !x[0]([l])),
        tipps: [`Welcher Anteil des Kreises gehört zu ${al}°?`, REGEL, sektor ? "α = 36°, r = 100 cm: A = 0,1 · 10\u202f000 · π cm² = 1000π cm²" : "α = 36°, r = 100 cm: b = 0,1 · 200 · π cm = 20π cm"],
      };
    },
    2() {
      const al = ganz(20, 340), r = ganz(20, 120) / 10, l = f(al, r) * PI;
      return {
        auftrag: `Berechne ${sektor ? "den Flächeninhalt des Kreissektors" : "die Länge des Kreisbogens"}. ${RUNDE}`, zeilen: [`r = ${zahl(r)} cm, α = ${al}°`, `${n} ≈ {0} ${e}`], ...gerundet([l]),
        fehler: frei(l, [nahe([(sektor ? r * r : 2 * r) * PI], "Das gehört zum ganzen Kreis. Berechne noch den Anteil."), nahe([andere(al, r) * PI], dazu), nahe([(sektor ? r * r : 2 * r) * PI - l], "Das ist der andere Teil des Kreises."), nahe([sektor ? l * 2 : l / 2], sektor ? "Teile den Winkel durch 360°, nicht durch 180°." : "Der Umfang ist 2 · r · π. Prüfe den Faktor 2.")]),
        tipps: ["Welcher Anteil des Kreises gehört zum Mittelpunktswinkel?", REGEL, sektor ? "α = 10°, r = 10 cm: A ≈ 8,7 cm²" : "α = 10°, r = 10 cm: b ≈ 1,7 cm"],
      };
    },
    3() {
      const al = aus(WI), r = ganz(2, 18), v = rund(f(al, r)), win = Math.random() < 0.5;
      if (Math.abs(v * 2 - Math.round(v * 2)) > 1e-9) return null;
      return {
        variante: win ? "winkel" : "radius", auftrag: `Berechne ${win ? "den Mittelpunktswinkel α" : "den Radius"}.`, frage: `${sektor ? "Ein Kreissektor hat den Flächeninhalt" : "Ein Kreisbogen hat die Länge"} ${zahl(v)} · π ${e}.`, zeilen: win ? [`r = ${r} cm, α = {0}°`] : [`α = ${al}°, r = {0} cm`], loesung: [win ? al : r],
        fehler: (win ? [bei([rund(al / 2)], sektor ? "Teile durch den Flächeninhalt des ganzen Kreises und multipliziere mit 360°." : "Teile durch den ganzen Umfang 2 · r · π."), bei([rund(2 * al)], "Prüfe den Faktor 2 beim Umfang."), bei([rund(v / (sektor ? r * r : 2 * r))], "Das ist der Anteil am Kreis. Multipliziere noch mit 360°.")] : [bei([2 * r], "Das ist der Durchmesser. Halbiere noch."), sektor && bei([r * r], "Das ist r². Ziehe noch die Wurzel."), bei([rund(v)], `Berechne zuerst den Wert des ${voll}.`.replace("des ganzen Kreisfläche", "der ganzen Kreisfläche"))]).filter((x) => x && !x[0]([win ? al : r])),
        tipps: [win ? "Welchen Anteil am ganzen Kreis hat der Teil?" : "Setze alles Bekannte in die Formel ein und kürze π.", `${REGEL}. Löse nach der gesuchten Größe auf.`, sektor ? "A = 1000π cm², r = 100 cm: Anteil 0,1, α = 36°" : "b = 20π cm, r = 100 cm: Anteil 0,1, α = 36°"],
      };
    },
  };
};

// ---------- Turm: Kreissegment ----------
const SEG = "A<sub>Segment</sub> = A<sub>Sektor</sub> − A<sub>Dreieck</sub>";
const segmentbild = (al, r) => { const p = [3, 0], q = polar(al, 3), S = blatt(bogen([0, 0], 3), { hoehe: 200, rand: 14 }).kreis([0, 0], 3).vieleck(bogen([0, 0], 3, 0, al), "toenung").linie([0, 0], p).linie([0, 0], q).linie(p, q, "rot"); return (al < 180 ? S.winkel([0, 0], p, q, `${al}°`, "gesucht", 26) : S).punkt([0, 0], "M", polar(al / 2 + 180)).text([1.6, 0], r, "mass", [0, 14]).bild(`Kreissegment mit Radius ${r} und Mittelpunktswinkel ${al}°`); };
const segment = {
  1() {
    const T = [["Kreisbogen", "Er ist Teil der Kreislinie.", (B) => B.zug(bogen([0, 0], 3, 20, 110), "rot")], ["Kreissektor", "Er wird von zwei Radien und einem Bogen begrenzt.", (B) => B.vieleck([[0, 0], ...bogen([0, 0], 3, 20, 110)], "toenung2").linie([0, 0], polar(20, 3)).linie([0, 0], polar(110, 3))], ["Kreissegment", "Es wird von einer Sehne und einem Bogen begrenzt.", (B) => B.vieleck(bogen([0, 0], 3, 20, 110), "toenung2").linie(polar(20, 3), polar(110, 3))], ["Kreisring", "Er liegt zwischen zwei Kreisen mit demselben Mittelpunkt.", (B) => B.vieleck(bogen([0, 0], 3), "toenung2").vieleck(bogen([0, 0], 1.8), "papier").kreis([0, 0], 1.8)], ["Sehne", "Sie verbindet zwei Punkte der Kreislinie.", (B) => B.linie(polar(20, 3), polar(130, 3), "rot")]];
    if (Math.random() < 0.55) {
      const i = ganz(0, 4), B = blatt(bogen([0, 0], 3), { hoehe: 190, rand: 14 }); B.kreis([0, 0], 3); T[i][2](B); B.punkt([0, 0], "M", [0, -1]);
      return auswahl({ variante: "bild", auftrag: "Wie heißt der hervorgehobene Teil?", daten: String(i), bild: B.bild("Kreis mit einem hervorgehobenen Teil"), richtig: T[i][0], falsch: T.filter((_, j) => j !== i).map((t) => [t[0], `${t[0]}: ${t[1]}`]), tipps: ["Wodurch wird der Teil begrenzt: durch Radien, eine Sehne oder nur einen Bogen?", "Kreissektor: zwei Radien und ein Bogen. Kreissegment: eine Sehne und ein Bogen. Kreisbogen: nur ein Teil der Linie.", "Ein Tortenstück hat die Form eines Kreissektors"] });
    }
    const s = ganz(20, 90), d = ganz(5, s - 5);
    return {
      variante: "rechnen", auftrag: "Berechne den Flächeninhalt des Kreissegments.", daten: [s, d].join(), bild: segmentbild(100, "r"), zeilen: [`A<sub>Sektor</sub> = ${s} cm², A<sub>Dreieck</sub> = ${d} cm²`, "A<sub>Segment</sub> = {0} cm²"], loesung: [s - d],
      fehler: [bei([s + d], "Das Dreieck gehört nicht zum Segment. Subtrahiere es."), bei([s], "Das ist der ganze Sektor.")],
      tipps: ["Welche Figur musst du vom Sektor abziehen?", SEG, "Sektor 200 cm², Dreieck 150 cm²: Segment 50 cm²"],
    };
  },
  2() {
    const r = ganz(2, 20), l = r * r * (PI / 4 - 0.5);
    return {
      auftrag: `Berechne den Flächeninhalt des Kreissegments. ${RUNDE}`, daten: String(r), bild: segmentbild(90, `${r} cm`), zeilen: ["A ≈ {0} cm²"], ...gerundet([l]),
      fehler: frei(l, [nahe([(r * r * PI) / 4], "Das ist der Sektor. Ziehe das Dreieck ab."), nahe([r * r * (PI / 4 - 1)], "Das Dreieck ist rechtwinklig mit zwei Seiten r: A = ½ · r²"), nahe([(r * r) / 2], "Das ist das Dreieck. Ziehe es vom Sektor ab."), nahe([r * r * (PI / 4 + 0.5)], "Das Dreieck wird abgezogen.")]),
      tipps: ["Der Winkel ist 90°. Welche Form haben Sektor und Dreieck?", `${SEG}. Beim rechten Winkel gilt A<sub>Dreieck</sub> = ${bruch(1, 2)} · r<sup>2</sup>.`, "r = 100 cm: 7854,0 cm² − 5000 cm² = 2854,0 cm²"],
    };
  },
  3() {
    const r = ganz(3, 20), al = aus([60, 120, 50, 70, 80, 100, 110, 130, 140]), D = (r * r * Math.sin(grad(al))) / 2, S = (al / 360) * r * r * PI, l = S - D;
    if (l < 1) return null;
    return {
      variante: al === 60 ? "gleichseitig" : "schief", auftrag: `Berechne den Flächeninhalt des Kreissegments. ${RUNDE}`, daten: [r, al].join(), bild: segmentbild(al, `${r} cm`), zeilen: ["A ≈ {0} cm²"], ...gerundet([l]),
      fehler: frei(l, [nahe([S], "Das ist der Sektor. Ziehe das Dreieck ab."), nahe([D], "Das ist das Dreieck. Ziehe es vom Sektor ab."), nahe([S - (r * r) / 2], "Das Dreieck ist hier nicht rechtwinklig. Berechne seine Höhe und die Länge der Sehne."), nahe([S - 2 * D], "Rechne das Dreieck mit dem Faktor ½.")]),
      tipps: ["Teile das Dreieck durch die Höhe auf die Sehne in zwei rechtwinklige Dreiecke.", `${SEG}. Höhe: r · cos ${bruch("α", 2)}, halbe Sehne: r · sin ${bruch("α", 2)}. Ihr Produkt ist der Flächeninhalt des Dreiecks.`, "r = 100 cm, α = 40°: Sektor ≈ 3490,7 cm², Dreieck ≈ 3213,9 cm², Segment ≈ 276,7 cm²"],
    };
  },
};

// ---------- Nahkampf: zusammengesetzte Figuren ----------
const Q = [[0, 0], [2, 0], [2, 2], [0, 2]], qb = (f, name) => (a) => { const B = blatt(Q, { hoehe: 226, rand: 26 }); f(B); return B.seite(Q[0], Q[1], `${a} cm`, [1, 1]).bild(name); };
// [Kennung, Bild, Flächeninhalt je a², Umfang je a, Regel]
const FIG = {
  halbkreis: [(a) => blatt([[0, 0], [2, 0], [2, 3], [0, 3]], { hoehe: 226, rand: 26 }).vieleck([[0, 0], [2, 0], ...bogen([1, 2], 1, 0, 180)], "toenung").vieleck([[0, 0], [2, 0], ...bogen([1, 2], 1, 0, 180)]).linie([0, 2], [2, 2], "hilfslinie").seite([0, 0], [2, 0], `${a} cm`, [1, 1]).bild("Quadrat mit aufgesetztem Halbkreis"), 1 + PI / 8, 3 + PI / 2, "Quadrat und Halbkreis mit dem Durchmesser a"],
  kreisweg: [qb((B) => B.vieleck(Q, "toenung").vieleck(bogen([1, 1], 1), "papier").vieleck(Q).zug(bogen([1, 1], 1)), "Quadrat, aus dem ein Kreis ausgeschnitten ist"), 1 - PI / 4, null, "Quadrat minus Kreis mit dem Durchmesser a"],
  viertel: [qb((B) => B.vieleck([[0, 0], [2, 0], ...bogen([0, 0], 2, 0, 90)], "toenung").vieleck(Q, "umriss").zug(bogen([0, 0], 2, 0, 90), "rot"), "Viertelkreis im Quadrat"), PI / 4, 2 + PI / 2, "Viertelkreis mit dem Radius a"],
  linse: [qb((B) => B.vieleck([...bogen([0, 0], 2, 0, 90), ...bogen([2, 2], 2, 180, 270)], "toenung").vieleck(Q).zug(bogen([0, 0], 2, 0, 90), "rot").zug(bogen([2, 2], 2, 180, 270), "rot").linie([2, 0], [0, 2], "hilfslinie"), "Linsenförmige Figur aus zwei Viertelkreisbögen im Quadrat"), PI / 2 - 1, PI, "zwei gleiche Kreissegmente zum Winkel 90° mit dem Radius a"],
  ecken: [qb((B) => { B.vieleck(Q, "toenung"); Q.forEach((p, i) => B.vieleck([p, ...bogen(p, 1, i * 90, i * 90 + 90)], "papier").zug(bogen(p, 1, i * 90, i * 90 + 90))); B.vieleck(Q); }, "Quadrat, aus dem an den Ecken vier Viertelkreise ausgeschnitten sind"), 1 - PI / 4, PI, "Quadrat minus vier Viertelkreise mit dem Radius ½ · a"],
  halbe: [qb((B) => B.vieleck(Q, "toenung").vieleck(bogen([1, 0], 1, 0, 180), "papier").vieleck(bogen([1, 2], 1, 180, 360), "papier").vieleck(Q).zug(bogen([1, 0], 1, 0, 180)).zug(bogen([1, 2], 1, 180, 360)), "Quadrat, aus dem oben und unten je ein Halbkreis ausgeschnitten ist"), 1 - PI / 4, 2 + PI, "Quadrat minus zwei Halbkreise mit dem Durchmesser a"],
};
const figur = (namen, umf) => () => {
  const n = aus(namen), [bild, fA, fU, regel] = FIG[n], a = ganz(2, 20), u = umf && fU !== null && Math.random() < umf, l = u ? fU * a : fA * a * a;
  const falschU = { halbkreis: [(4 + PI / 2) * a, "Die gestrichelte Seite gehört nicht zum Rand."], viertel: [(PI / 2) * a, "Zum Rand gehören auch die beiden Radien."], linse: [(PI / 2) * a, "Der Rand besteht aus zwei Bögen."], ecken: [2 * PI * a, "Der Radius der Bögen ist die halbe Quadratseite."], halbe: [PI * a, "Zum Rand gehören auch die beiden Quadratseiten."] }[n];
  const falschA = { halbkreis: [[(1 + PI / 2) * a * a, "a ist der Durchmesser des Halbkreises. Halbiere ihn."], [(1 + PI / 4) * a * a, "Es ist nur ein halber Kreis."], [(PI / 8) * a * a, "Addiere noch das Quadrat."]], kreisweg: [[(PI / 4) * a * a, "Das ist der Kreis. Gesucht ist der Rest des Quadrats."], [Math.abs(1 - PI) * a * a, "Der Radius ist nur die halbe Quadratseite."]], viertel: [[PI * a * a, "Es ist nur ein Viertel des Kreises."], [(PI / 16) * a * a, "Der Radius ist hier die ganze Quadratseite."]], linse: [[(PI / 4 - 0.5) * a * a, "Das ist nur eines der beiden Segmente."], [(PI / 4) * a * a, "Das ist der Viertelkreis."]], ecken: [[(PI / 4) * a * a, "Das sind die vier Viertelkreise. Ziehe sie vom Quadrat ab."]], halbe: [[(PI / 4) * a * a, "Das sind die beiden Halbkreise. Ziehe sie vom Quadrat ab."]] }[n];
  return {
    variante: `${n}${u ? "u" : ""}`, auftrag: `Berechne den ${u ? "Umfang" : "Flächeninhalt"} der gefärbten Figur. ${RUNDE}`, frage: n === "halbkreis" ? "Auf einem Quadrat sitzt ein Halbkreis." : `Das Quadrat hat die Seitenlänge ${a} cm. Alle Bögen sind ${n === "kreisweg" || n === "halbe" ? "Kreise oder Halbkreise" : "Viertelkreise"}.`, daten: `${n}${a}`, bild: bild(a), zeilen: [u ? "u ≈ {0} cm" : "A ≈ {0} cm²"], ...gerundet([l]),
    fehler: frei(l, u ? [nahe([falschU[0]], falschU[1]), nahe([fA * a * a], "Das ist der Flächeninhalt.")] : [...falschA.map(([x, t]) => nahe([x], t)), fU && nahe([fU * a], "Das ist der Umfang.")]),
    tipps: ["Aus welchen bekannten Figuren ist die gefärbte Fläche zusammengesetzt?", `Die Figur: ${regel}. ${u ? "Fahre den Rand einmal ab und addiere alle Bögen und Strecken." : "Addiere oder subtrahiere die Flächeninhalte."}`, u ? "Halbkreis mit d = 100 cm: Rand = Bogen + Durchmesser = 157,1 cm + 100 cm = 257,1 cm" : "Quadrat 100 cm, Kreis darin mit r = 50 cm: 10\u202f000 cm² − 7854,0 cm² = 2146,0 cm²"],
  };
};
const zusammen = { 1: figur(["viertel", "kreisweg"], 0), 2: figur(["halbkreis", "halbe", "ecken"], 0), 3: figur(["halbkreis", "linse", "ecken", "halbe", "viertel"], 0.65) };

// ---------- Fernkampf: Sachaufgaben ----------
const sach = {
  1() {
    const d = aus([20, 26, 28, 40, 50, 60, 66, 70, 71, 72, 80]), n = ganz(5, 60), l = (d / 100) * PI * n;
    return {
      auftrag: `Wie viele Meter rollt das Rad? ${RUNDE}`, frage: `Ein Rad mit dem Durchmesser ${d} cm dreht sich ${n}-mal.`, zeilen: ["{0} m"], ...gerundet([l]),
      fehler: frei(l, [nahe([l * 100], "Das sind Zentimeter. Rechne in Meter um."), nahe([l * 2], "Gegeben ist der Durchmesser: u = d · π"), nahe([(d / 100) * PI], "So weit rollt das Rad bei einer Umdrehung."), nahe([l / PI], "Multipliziere den Durchmesser noch mit π.")]),
      tipps: ["Wie weit rollt ein Rad bei einer Umdrehung?", `Eine Umdrehung entspricht dem Umfang. ${U}`, "d = 1 m, 100 Umdrehungen: 100 · π m ≈ 314,2 m"],
    };
  },
  2() {
    if (Math.random() < 0.5) {
      const d = aus([20, 25, 28, 40, 50, 60, 66, 70]), km = aus([1, 2, 3, 5]), u = (d / 100) * PI, l = Math.round((km * 1000) / u);
      return {
        variante: "umdrehungen", auftrag: "Wie oft dreht sich das Rad ungefähr? Runde auf eine ganze Zahl.", frage: `Ein Rad mit dem Durchmesser ${d} cm legt ${km} km zurück.`, zeilen: ["{0} Umdrehungen"], loesung: [l], toleranz: [l * 0.003 + 1],
        fehler: [[(v) => Math.abs(v[0] - l / 100) < l / 5000 + 0.01, "Prüfe die Einheiten: 1 km = 1000 m, 1 m = 100 cm."], [(v) => Math.abs(v[0] - l / 2) < l / 500, "Gegeben ist der Durchmesser: u = d · π"], [(v) => Math.abs(v[0] - l * PI) < l / 100, "Teile durch den Umfang, nicht durch den Durchmesser."]],
        tipps: ["Wie weit rollt das Rad bei einer Umdrehung?", "Teile die Strecke durch den Umfang. Achte auf gleiche Einheiten.", "d = 1 m, 10 km: 10\u202f000 m : 3,1416 m ≈ 3183"],
      };
    }
    const [text, f, e, z, d2] = aus([["Eine Pizza hat {d} cm Durchmesser und wird in {n} gleiche Stücke geteilt.", "Welchen Flächeninhalt hat ein Stück?", "cm²", [24, 26, 28, 30, 32, 36], [4, 6, 8]], ["Ein runder Garten mit {d} m Durchmesser wird in {n} gleiche Beete geteilt.", "Welchen Flächeninhalt hat ein Beet?", "m²", [8, 10, 12, 14, 18], [3, 4, 5, 6]]]), d = aus(z), n = aus(d2), l = ((d / 2) ** 2 * PI) / n;
    return {
      variante: "stuecke", auftrag: `${f} ${RUNDE}`, frage: text.replace("{d}", d).replace("{n}", n), zeilen: [`{0} ${e}`], ...gerundet([l]),
      fehler: frei(l, [nahe([4 * l], "Gegeben ist der Durchmesser. Halbiere ihn zuerst."), nahe([l * n], "Das ist der ganze Kreis. Teile noch."), nahe([(d * PI) / n], "Das ist die Länge des Randes. Gesucht ist der Flächeninhalt.")]),
      tipps: ["Welche Form hat ein Stück?", `${A}. Teile dann durch die Anzahl der Stücke.`, "d = 100 cm, 10 Stücke: 2500 · π cm² : 10 ≈ 785,4 cm²"],
    };
  },
  3() {
    const l1 = ganz(5, 20), wk = ganz(60, 170), i = ganz(1, l1 - 2), S = (wk / 360) * PI, art = Math.random() < 0.5;
    if (art) { const l = S * (l1 * l1 - i * i);
      return {
        variante: "wischer", auftrag: `Welchen Flächeninhalt überstreicht das Wischblatt? ${RUNDE}`, frage: `Ein Scheibenwischer dreht sich um ${wk}°. Das Wischblatt beginnt ${i} dm vom Drehpunkt entfernt und endet bei ${l1} dm.`, zeilen: ["A ≈ {0} dm²"], ...gerundet([l]),
        fehler: frei(l, [nahe([S * l1 * l1], "Der innere Teil wird nicht gewischt. Ziehe ihn ab."), nahe([S * (l1 - i) ** 2], "Quadriere beide Radien einzeln."), nahe([(l1 * l1 - i * i) * PI], "Der Wischer überstreicht nur einen Teil des Kreises.")]),
        tipps: ["Die Fläche ist ein Teil eines Kreisrings.", `A = ${bruch("α", "360°")} · (r<sub>a</sub><sup>2</sup> − r<sub>i</sub><sup>2</sup>) · π`, "36°, 10 dm und 20 dm: 0,1 · 300 · π dm² ≈ 94,2 dm²"],
      }; }
    const b = 6370, x = ganz(5, 80), l = (x / 360) * 2 * b * PI, g = Math.round(l);
    return {
      variante: "erde", auftrag: "Wie viele Kilometer sind es entlang der Erdoberfläche? Runde auf ganze Kilometer.", frage: `Zwei Orte liegen auf demselben Längenkreis. Ihre Breitengrade unterscheiden sich um ${x}°. Der Erdradius beträgt ungefähr 6370 km.`, zeilen: ["{0} km"], loesung: [g], toleranz: [l * 0.002],
      fehler: [[(v) => Math.abs(v[0] - l / 2) < l * 0.003, "Der Umfang ist 2 · r · π. Der Faktor 2 fehlt."], [(v) => Math.abs(v[0] - 2 * b * PI) < 100, "Das ist der ganze Erdumfang."]],
      tipps: ["Welcher Teil des Erdumfangs ist gesucht?", B1, "Unterschied 90°: ein Viertel des Umfangs, ungefähr 10\u202f006 km"],
    };
  },
};
// Zusammenhänge zwischen Radius, Umfang und Flächeninhalt
const wachsen = {
  1() {
    const k = ganz(2, 10), A1 = Math.random() < 0.5, l = A1 ? k * k : k;
    return {
      variante: A1 ? "A" : "u", auftrag: `Der Radius eines Kreises wird ver-${k}-facht. Auf das Wievielfache wächst der ${A1 ? "Flächeninhalt" : "Umfang"}?`.replace(/ver-(\d+)-facht/, "$1-mal so groß"), zeilen: ["auf das {0}-Fache"], loesung: [l],
      fehler: [A1 ? bei([k], "Der Umfang wächst so. In den Flächeninhalt geht r² ein.") : bei([k * k], "Der Flächeninhalt wächst so. In den Umfang geht r nur einfach ein."), bei([2 * k], "Setze ein Zahlenbeispiel ein und vergleiche.")].filter((f) => !f[0]([l])),
      tipps: ["Probiere es mit r = 1 cm aus.", `${U}. ${A}. Der Umfang ist direkt proportional zu r, der Flächeninhalt zu r².`, "Radius 20-mal so groß: Umfang 20-fach, Flächeninhalt 400-fach"],
    };
  },
  2() {
    const W = ["Der Umfang ist direkt proportional zum Durchmesser.", "Verdoppelt man den Radius, dann vervierfacht sich der Flächeninhalt.", "Der Quotient u : d ist bei allen Kreisen gleich.", "π ist eine irrationale Zahl.", "Ein Kreis mit dem Radius 2 cm hat gleich viele Zentimeter Umfang wie Quadratzentimeter Flächeninhalt.", "Der Quotient A : r² ist bei allen Kreisen gleich."], F = [["Verdoppelt man den Durchmesser, dann verdoppelt sich der Flächeninhalt.", "In den Flächeninhalt geht r² ein, er vervierfacht sich."], ["Der Flächeninhalt ist direkt proportional zum Radius.", "Er ist direkt proportional zu r²."], ["Bei großen Kreisen ist der Quotient u : d größer als bei kleinen.", "Er ist bei allen Kreisen gleich π."], [`π ist genau ${bruch(22, 7)}.`, "Das ist nur ein Näherungswert. π ist irrational."], ["Halbiert man den Radius, dann halbiert sich der Flächeninhalt.", "Er wird auf ein Viertel verkleinert."], ["Ein Kreis und ein Quadrat mit gleichem Umfang haben den gleichen Flächeninhalt.", "Der Kreis hat den größeren Flächeninhalt."]];
    return auswahl({ auftrag: "Welche Aussage über Kreise ist wahr?", richtig: aus(W), falsch: F, hoechstens: 2, tipps: ["Prüfe die Aussagen mit Zahlenbeispielen, zum Beispiel mit r = 1 und r = 2.", `${U}. ${A}.`, "„Der Durchmesser ist doppelt so lang wie der Radius“ ist wahr"] });
  },
  3() {
    const k = ganz(2, 9), n = k * k, r = ganz(2, 15);
    return {
      auftrag: "Berechne den Radius des großen Kreises.", frage: `Ein Kreis hat den Radius ${r} cm. Ein zweiter Kreis hat den ${n}-fachen Flächeninhalt.`, zeilen: ["r = {0} cm"], loesung: [r * k],
      fehler: [bei([r * n], "Der Flächeninhalt wächst mit dem Quadrat des Radius."), bei([r + k], "Der Radius wird vervielfacht, nicht um eine Zahl verlängert."), bei([rund((r * n) / 2)], "Ziehe die Wurzel, statt zu halbieren.")].filter((f) => !f[0]([r * k])),
      tipps: ["Auf das Wievielfache muss r wachsen, damit r² so stark wächst?", `Aus ${n}-fachem Flächeninhalt folgt ${w(n)}-facher Radius.`, "r = 20 cm, 100-facher Flächeninhalt: r = 200 cm"],
    };
  },
};

const THEMA = themaTypen({ holzfaeller: ["Umfang des Kreises", umfang], steinbruch: ["Flächeninhalt des Kreises", flaeche], feld: ["Kreisring", ring], muehle: ["Kreisbogen", teil(false)], baeckerei: ["Kreissektor", teil(true)], turm: ["Kreissegment", segment], wache: ["Zusammengesetzte Figuren", zusammen], werfer: ["Sachaufgaben und Zusammenhänge", beides(sach, wachsen)] });
export const typenFuer = () => THEMA;
