// Aufgabenvorlagen zum Lernbereich „Abbildungen“ (Klasse 10, nur WPFG I).
// Parallelverschiebung, zentrische Streckung, Drehung und Achsenspiegelung mit Vektoren und Matrizen, Bilder von Graphen, Trägergraphen.
import { ganz, aus, mischen, zahl, hoch, punkt, vek, pfeil, tief } from "./satz.js";
import { auswahl, bei, nichtNull, rund, themaTypen } from "./vorlagen.js";
import { linear } from "./terme.js";
import { auf, cos, faktor, gerundet, pm, sin, verschoben } from "./zehn.js";

const VORZ = "Der Betrag stimmt. Prüfe das Vorzeichen.";
const matrix = (a, b, c, d) => `<span class="matrix">${[a, b, c, d].map((n) => `<span>${typeof n === "number" ? zahl(n) : n}</span>`).join("")}</span>`;
const mal = ([a, b, c, d], [x, y]) => [rund(a * x + b * y), rund(c * x + d * y)];
const nur = (l, fehler) => fehler.filter(Boolean).map(([f, h]) => [(w) => !w.every((n, i) => Math.abs(n - l[i]) < 1e-9) && f(w), h]);
const gerade = (m, t, name = "g") => `${name}: y = ${linear(m, t)}`;
const P = (n) => [nichtNull(-n, n), nichtNull(-n, n)];

// ---------- Holzfäller: Parallelverschiebung ----------
const REGEL_V = `${vek("x'", "y'")} = ${vek("x", "y")} ⊕ ${vek(tief("v", "x"), tief("v", "y"))}. Vom Bildpunkt zurück zum Urpunkt wird der Vektor subtrahiert.`;
const verschieben = {
  1() {
    const [x, y] = P(9), [u, v] = P(9), l = [x + u, y + v];
    return {
      auftrag: "Berechne den Bildpunkt P'.", zeilen: [`${punkt("P", x, y)}, ${pfeil("v")} = ${vek(u, v)}`, punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei([x - u, y - v], "Der Vektor wird addiert. So kommst du vom Bild zum Urpunkt."), bei([u, v], "Das ist der Vektor. Addiere ihn zu den Koordinaten von P."), bei([l[0], null], "Die x-Koordinate stimmt."), bei([null, l[1]], "Die y-Koordinate stimmt.")]),
      tipps: ["Wie weit geht es nach rechts oder links, wie weit nach oben oder unten?", REGEL_V, `P(20|−11), ${pfeil("v")} = ${vek(-5, 30)}: P'(15|19)`],
    };
  },
  2() {
    const [x, y] = P(9), [u, v] = P(9), b = [x + u, y + v], art = Math.random() < 0.6;
    return art ? {
      variante: "urpunkt", auftrag: "Berechne den Urpunkt P.", zeilen: [`${punkt("P'", ...b)}, ${pfeil("v")} = ${vek(u, v)}`, punkt("P", "{0}", "{1}")], loesung: [x, y],
      fehler: nur([x, y], [bei([b[0] + u, b[1] + v], "Du hast noch einmal verschoben. Gesucht ist der Punkt vor der Verschiebung."), bei([-x, -y], "Rechne Bildpunkt minus Vektor, nicht umgekehrt."), bei([x, null], "Die x-Koordinate stimmt."), bei([null, y], "Die y-Koordinate stimmt.")]),
      tipps: ["In welche Richtung musst du zurückgehen?", REGEL_V, `P'(15|19), ${pfeil("v")} = ${vek(-5, 30)}: P(20|−11)`],
    } : {
      variante: "vektor", auftrag: "Bestimme den Verschiebungsvektor.", zeilen: [`${punkt("P", x, y)}, ${punkt("P'", ...b)}`, `${pfeil("v")} = ${vek("{0}", "{1}")}`], loesung: [u, v],
      fehler: nur([u, v], [bei([-u, -v], "Rechne Spitze minus Fuß: P' minus P."), bei([x + b[0], y + b[1]], "Die Koordinaten werden subtrahiert."), bei([u, null], "Die x-Koordinate stimmt."), bei([null, v], "Die y-Koordinate stimmt.")]),
      tipps: ["Wie kommst du von P nach P'?", "Spitze minus Fuß: Koordinaten von P' minus Koordinaten von P.", `P(20|−11), P'(15|19): ${pfeil("v")} = ${vek(-5, 30)}`],
    };
  },
  3() {
    const m = aus([2, -2, 3, -3, 0.5, -0.5, 1, -1, 1.5]), t = nichtNull(-6, 6), [u, v] = P(6), l = rund(t + v - m * u);
    if (l === t || !l) return null;
    return {
      auftrag: "Die Gerade g wird verschoben. Bestimme die Gleichung der Bildgeraden g'.", zeilen: [`${gerade(m, t)}, ${pfeil("v")} = ${vek(u, v)}`, "g': y = {0}x + {1}"], loesung: [m, l],
      fehler: nur([m, l], [bei([m, t + v], "Die Steigung stimmt. Die Verschiebung in x-Richtung fehlt noch."), bei([m, rund(t + v + m * u)], "Die Steigung stimmt. Ersetze x durch x − v<sub>x</sub>."), bei([m, null], "Die Steigung stimmt. Verschiebe einen Punkt der Geraden und setze ihn ein."), [(w) => w[0] !== m, "Bild und Urgerade sind parallel. Die Steigung bleibt gleich."]]),
      tipps: ["Was ändert sich beim Verschieben nicht?", "Die Steigung bleibt gleich. Verschiebe den Punkt (0|t) und setze sein Bild in y = mx + t' ein.", `y = 4x + 1, ${pfeil("v")} = ${vek(10, 9)}: (0|1) wird zu (10|10); 10 = 40 + t'; y = 4x − 30`],
    };
  },
};

// ---------- Steinbruch: zentrische Streckung ----------
const REGEL_ZS = `${pfeil("ZP'")} = k · ${pfeil("ZP")}. Mit dem Zentrum O gilt x' = k · x und y' = k · y. Flächeninhalte ändern sich mit dem Faktor k².`;
const strecken = {
  1() {
    const [x, y] = P(8), k = aus([2, 3, 4, -1, -2, -3, 0.5, -0.5, 1.5, 2.5]), l = [rund(k * x), rund(k * y)];
    return {
      auftrag: "Der Punkt P wird am Ursprung O mit dem Faktor k gestreckt. Berechne P'.", zeilen: [`${punkt("P", x, y)}, k = ${zahl(k)}`, punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei([-l[0], -l[1]], VORZ), bei([rund(x + k), rund(y + k)], "Multipliziere mit k, statt zu addieren."), bei([rund(x / k), rund(y / k)], "Multipliziere mit k, statt zu dividieren.")]),
      tipps: ["Was passiert mit den Koordinaten des Pfeils OP?", REGEL_ZS, "P(10|−20), k = −0,7: P'(−7|14)"],
    };
  },
  2() {
    const [a, b] = P(6), [u, v] = P(6), k = aus([2, 3, -1, -2, 0.5, 1.5, -0.5]), p = [a + u, b + v], l = [rund(a + k * u), rund(b + k * v)];
    return {
      auftrag: "P wird am Zentrum Z mit dem Faktor k gestreckt. Berechne P'.", zeilen: [`${punkt("Z", a, b)}, ${punkt("P", ...p)}, k = ${zahl(k)}`, punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei([rund(k * p[0]), rund(k * p[1])], "Das gilt nur für das Zentrum O. Strecke den Pfeil ZP."), bei([rund(k * u), rund(k * v)], "Das ist der Pfeil ZP'. Addiere noch die Koordinaten von Z."), bei([rund(p[0] + k * u), rund(p[1] + k * v)], "Hänge den gestreckten Pfeil an Z an, nicht an P."), bei([l[0], null], "Die x-Koordinate stimmt.")]),
      tipps: ["Berechne zuerst den Pfeil von Z nach P.", `${REGEL_ZS} Danach: Koordinaten von Z plus Pfeil.`, `Z(10|10), P(13|8), k = 5: ${pfeil("ZP")} = ${vek(3, -2)}, ${pfeil("ZP'")} = ${vek(15, -10)}, P'(25|0)`],
    };
  },
  3() {
    const art = ganz(0, 2), k = aus([2, 3, -2, 0.5, -3, 1.5, 2.5]), [x, y] = P(8);
    if (art === 0) { const m = aus([2, -2, 0.5, -1, 3]), t = nichtNull(-8, 8), l = rund(k * t); return {
      variante: "gerade", auftrag: `Die Gerade g wird an O mit k = ${zahl(k)} gestreckt. Bestimme die Bildgerade g'.`, zeilen: [gerade(m, t), "g': y = {0}x + {1}"], loesung: [m, l],
      fehler: nur([m, l], [bei([rund(k * m), l], "Der y-Achsenabschnitt stimmt. Bild und Urgerade sind aber parallel."), bei([m, t], "Die Gerade geht nicht durch O, also bleibt sie nicht fest."), bei([m, rund(t / k)], "Der Punkt (0|t) wird mit k multipliziert."), bei([m, null], "Die Steigung stimmt. Wohin wandert der Punkt (0|t)?")]),
      tipps: ["Wie liegen eine Gerade und ihr Bild bei einer Streckung zueinander?", "Gerade und Bildgerade sind parallel. Der Punkt (0|t) wird auf (0|k · t) abgebildet.", "y = 7x − 10, k = 4: y = 7x − 40"],
    }; }
    if (art === 1) { const A = ganz(3, 30), l = rund(k * k * A); return {
      variante: "flaeche", auftrag: "Berechne den Flächeninhalt der Bildfigur.", frage: `Ein Dreieck mit ${A} cm² Flächeninhalt wird mit dem Faktor k = ${zahl(k)} zentrisch gestreckt.`, zeilen: ["A' = {0} cm²"], loesung: [l],
      fehler: nur([l], [bei([rund(k * A)], "Beim Flächeninhalt wird k quadriert."), bei([rund(Math.abs(k) * A)], "Beim Flächeninhalt wird k quadriert."), bei([-l], "Flächeninhalte sind nie negativ.")]),
      tipps: ["Beide Seiten der Fläche ändern sich mit dem Faktor |k|.", REGEL_ZS, "A = 10 cm², k = −4: A' = 16 · 10 = 160 cm²"],
    }; }
    const b = [rund(k * x), rund(k * y)];
    return {
      variante: "urpunkt", auftrag: `P wurde an O mit k = ${zahl(k)} gestreckt. Berechne den Urpunkt P.`, zeilen: [punkt("P'", ...b), punkt("P", "{0}", "{1}")], loesung: [x, y],
      fehler: nur([x, y], [bei([rund(k * b[0]), rund(k * b[1])], "Du hast noch einmal gestreckt. Gesucht ist der Punkt davor."), bei([-x, -y], VORZ)]),
      tipps: ["Mit welcher Zahl wurde multipliziert? Wie machst du das rückgängig?", "Urpunkt: Teile die Koordinaten des Bildpunkts durch k.", "P'(−28|49), k = −7: P(4|−7)"],
    };
  },
};

// ---------- Feld: Drehung um den Ursprung ----------
const REGEL_DR = `Drehung um O mit dem Drehwinkelmaß α: ${vek("x'", "y'")} = ${matrix("cos α", "−sin α", "sin α", "cos α")} ⊙ ${vek("x", "y")}`;
const drehM = (a) => [cos(a), -sin(a), sin(a), cos(a)];
const drehen = {
  1() {
    const [x, y] = P(9), a = aus([90, 180, 270, -90]), l = mal(drehM(a), [x, y]).map((n) => Math.round(n)), g = mal(drehM(-a), [x, y]).map((n) => Math.round(n));
    if (Math.abs(x) === Math.abs(y)) return null;
    return {
      variante: String(a), auftrag: `P wird um O mit α = ${zahl(a)}° gedreht. Berechne P'.`, zeilen: [punkt("P", x, y), punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [a % 180 !== 0 && bei(g, "Du hast in die falsche Richtung gedreht. Positive Winkel drehen gegen den Uhrzeigersinn."), a % 180 !== 0 && bei([-x, -y], "Das ist eine Drehung um 180°."), a === 180 && bei([-y, x], "Das ist eine Drehung um 90°."), bei([y, x], "Das ist eine Spiegelung an der Geraden y = x.")]),
      tipps: ["Zeichne den Pfeil OP und drehe ihn. In welchem Quadranten liegt P'?", "90°: P'(−y|x), 180°: P'(−x|−y), 270° oder −90°: P'(y|−x)", "P(20|−11), α = 90°: P'(11|20)"],
    };
  },
  2() {
    const [w, c, s] = aus([[53.13, 0.6, 0.8], [36.87, 0.8, 0.6], [126.87, -0.6, 0.8], [143.13, -0.8, 0.6]]), x = nichtNull(-8, 8), y = nichtNull(-8, 8), l = mal([c, -s, s, c], [x, y]);
    return {
      auftrag: `P wird um O mit α = ${zahl(w)}° gedreht. Berechne P'.`, frage: `Rechne mit cos α = ${zahl(c)} und sin α = ${zahl(s)}.`, zeilen: [punkt("P", x, y), punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei(mal([c, s, -s, c], [x, y]), "Prüfe die Vorzeichen in der Matrix: Das Minus steht rechts oben."), bei(mal([s, -c, c, s], [x, y]), "Du hast Sinus und Kosinus vertauscht."), bei(mal([c, s, s, c], [x, y]), "Rechts oben in der Matrix steht −sin α."), bei([l[0], null], "Die x-Koordinate stimmt. Prüfe die zweite Zeile der Matrix."), bei([null, l[1]], "Die y-Koordinate stimmt. Prüfe die erste Zeile der Matrix.")]),
      tipps: ["Welche Matrix gehört zur Drehung?", `${REGEL_DR}, also x' = x · cos α − y · sin α und y' = x · sin α + y · cos α`, "P(10|20), cos α = 0,6, sin α = 0,8: x' = 6 − 16 = −10, y' = 8 + 12 = 20"],
    };
  },
  3() {
    const a = ganz(2, 34) * 10, [x, y] = P(9), ur = Math.random() < 0.4, w = ur ? -a : a, l = mal(drehM(w), [x, y]);
    if (a % 90 === 0) return null;
    return { variante: ur ? "urpunkt" : "bild", ...gerundet({
      auftrag: ur ? `P' ist das Bild von P bei der Drehung um O mit α = ${a}°. Berechne den Urpunkt P.` : `P wird um O mit α = ${a}° gedreht. Berechne P'.`, stellen: 2, zeilen: [punkt(ur ? "P'" : "P", x, y), punkt(ur ? "P" : "P'", "{0}", "{1}")], werte: l,
      irrtum: [[mal(drehM(-w), [x, y]), ur ? "Du hast weitergedreht. Zurück geht es mit −α." : "Prüfe das Vorzeichen von sin α in der Matrix."], [mal([sin(w), -cos(w), cos(w), sin(w)], [x, y]), "Du hast Sinus und Kosinus vertauscht."], [mal([Math.cos(w), -Math.sin(w), Math.sin(w), Math.cos(w)], [x, y]), "Stelle den Taschenrechner auf Grad (DEG) um."]],
      tipps: [ur ? "Mit welchem Winkel kommst du zurück zum Urpunkt?" : "Welche Matrix gehört zur Drehung?", ur ? `${REGEL_DR}. Für den Urpunkt drehst du mit −α.` : REGEL_DR, "P(10|0), α = 45°: P'(7,07|7,07)"],
    }) };
  },
};

// ---------- Mühle: Achsenspiegelung ----------
const REGEL_AS = `Spiegelung an der Geraden y = mx mit m = tan α: ${vek("x'", "y'")} = ${matrix("cos 2α", "sin 2α", "sin 2α", "−cos 2α")} ⊙ ${vek("x", "y")}`;
const spiegelM = (m) => { const n = 1 + m * m; return [rund((1 - m * m) / n), rund((2 * m) / n), rund((2 * m) / n), rund((m * m - 1) / n)]; };
const ACHSEN = [["x-Achse", ([x, y]) => [x, -y]], ["y-Achse", ([x, y]) => [-x, y]], ["Geraden y = x", ([x, y]) => [y, x]], ["Geraden y = −x", ([x, y]) => [-y, -x]]];
const spiegeln = {
  1() {
    const p = P(9), i = ganz(0, 3), [name, f] = ACHSEN[i], l = f(p);
    if (Math.abs(p[0]) === Math.abs(p[1])) return null;
    return {
      variante: name, auftrag: `P wird an der ${name} gespiegelt. Berechne P'.`, zeilen: [punkt("P", ...p), punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [...ACHSEN.filter((_, k) => k !== i).map(([n, g]) => bei(g(p), `Das ist die Spiegelung an der ${n}.`)), bei([-p[0], -p[1]], "Das ist die Drehung um 180°.")]),
      tipps: ["Zeichne P und die Achse. Welche Koordinate ändert sich?", "x-Achse: (x|−y), y-Achse: (−x|y), y = x: (y|x), y = −x: (−y|−x)", "P(20|−11) an y = −x: P'(11|−20)"],
    };
  },
  2() {
    const m = aus([2, -2, 0.5, -0.5, 3, -3]), M = spiegelM(m), p = P(9), l = mal(M, p);
    return {
      auftrag: `P wird an der Geraden y = ${faktor(m)}x gespiegelt. Berechne P'.`, frage: `Es gilt cos 2α = ${zahl(M[0])} und sin 2α = ${zahl(M[1])}.`, zeilen: [punkt("P", ...p), punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei(mal([M[0], -M[1], M[1], M[0]], p), "Das ist die Matrix der Drehung. Bei der Spiegelung steht das Minus rechts unten."), bei([l[0], -l[1]], "Die x-Koordinate stimmt. Rechts unten steht −cos 2α."), bei(mal([M[1], M[0], M[0], -M[1]], p), "Du hast Sinus und Kosinus vertauscht."), bei([l[0], null], "Die x-Koordinate stimmt. Prüfe die zweite Zeile der Matrix."), bei([null, l[1]], "Die y-Koordinate stimmt. Prüfe die erste Zeile der Matrix.")]),
      tipps: ["Welche Matrix gehört zur Achsenspiegelung?", REGEL_AS, "P(10|20), cos 2α = 0,8, sin 2α = 0,6: x' = 8 + 12 = 20, y' = 6 − 16 = −10"],
    };
  },
  3() {
    if (Math.random() < 0.5) {
      const m = aus([2, -2, 0.5, -0.5, 3, -3]), p = P(6), k = aus([1, 5]), q = [p[0] * k, p[1] * k], b = mal(spiegelM(m), q);
      if (!b.every(Number.isInteger) || b[0] === -q[0] || b.join() === q.join() || q[0] === b[0]) return null;
      return {
        variante: "achse", auftrag: "P wird durch Spiegelung an der Ursprungsgeraden y = mx auf P' abgebildet. Berechne m.", zeilen: [`${punkt("P", ...q)}, ${punkt("P'", ...b)}`, "m = {0}"], loesung: [m],
        fehler: nur([m], [bei([rund((b[1] - q[1]) / (b[0] - q[0]))], "Das ist die Steigung von PP'. Die Achse steht darauf senkrecht."), bei([rund(1 / m)], "Bei der Steigung steht der Unterschied in y im Zähler."), bei([-m], VORZ)]),
        tipps: ["Welcher Punkt der Strecke PP' liegt auf der Achse?", "Der Mittelpunkt von PP' liegt auf der Achse. Mit O(0|0) ergibt sich m = y<sub>M</sub> : x<sub>M</sub>.", "P(10|0), P'(6|8): M(8|4), m = 0,5"],
      };
    }
    const a = ganz(2, 17) * 5, p = P(9), l = mal([cos(2 * a), sin(2 * a), sin(2 * a), -cos(2 * a)], p);
    if (a === 45) return null;
    return { variante: "winkel", ...gerundet({
      auftrag: `P wird an der Ursprungsgeraden gespiegelt, die mit der positiven x-Achse einen Winkel von α = ${a}° einschließt. Berechne P'.`, stellen: 2, zeilen: [punkt("P", ...p), punkt("P'", "{0}", "{1}")], werte: l,
      irrtum: [[mal([cos(a), sin(a), sin(a), -cos(a)], p), "In der Matrix steht der doppelte Winkel 2α."], [mal(drehM(2 * a), p), "Das ist die Matrix der Drehung. Bei der Spiegelung steht das Minus rechts unten."]],
      tipps: ["Welches Winkelmaß steht in der Matrix?", REGEL_AS, "P(10|0), α = 30°: P'(10 · cos 60°|10 · sin 60°) ≈ P'(5|8,66)"],
    }) };
  },
};

// ---------- Bäckerei: Matrizen erkennen ----------
const BEKANNT = [["Spiegelung an der x-Achse", [1, 0, 0, -1]], ["Spiegelung an der y-Achse", [-1, 0, 0, 1]], ["Spiegelung an der Geraden y = x", [0, 1, 1, 0]], ["Spiegelung an der Geraden y = −x", [0, -1, -1, 0]], ["Drehung um O um 90°", [0, -1, 1, 0]], ["Drehung um O um 180°", [-1, 0, 0, -1]], ["Drehung um O um 270°", [0, 1, -1, 0]], ["Streckung an O mit k = 2", [2, 0, 0, 2]], ["Streckung an O mit k = −3", [-3, 0, 0, -3]], ["Streckung an O mit k = 0,5", [0.5, 0, 0, 0.5]]];
const REGEL_MA = `Die Spalten der Matrix sind die Bilder von (1|0) und (0|1). Drehung: ${matrix("cos α", "−sin α", "sin α", "cos α")}, Spiegelung: ${matrix("cos 2α", "sin 2α", "sin 2α", "−cos 2α")}`;
const erkennen = {
  1() {
    const i = ganz(0, BEKANNT.length - 1), hin = Math.random() < 0.5, [name, M] = BEKANNT[i], rest = mischen(BEKANNT.filter((_, k) => k !== i)).slice(0, 3);
    return auswahl({
      variante: hin ? "name" : "matrix", auftrag: hin ? "Welche Abbildung gehört zur Matrix?" : "Welche Matrix gehört zur Abbildung?", zeilen: [hin ? matrix(...M) : name], richtig: hin ? name : matrix(...M), falsch: rest.map(([n, N]) => [hin ? n : matrix(...N), hin ? `Dazu gehört die Matrix ${matrix(...N)}.` : `Das ist die ${n}.`]),
      tipps: ["Wohin wird der Punkt (1|0) abgebildet, wohin der Punkt (0|1)?", REGEL_MA, `${matrix(7, 0, 0, 7)}: (1|0) wird zu (7|0), (0|1) zu (0|7), also Streckung mit k = 7`],
    });
  },
  2() {
    const dreh = Math.random() < 0.5, a = dreh ? ganz(2, 34) * 10 : ganz(2, 17) * 5, w = dreh ? a : 2 * a, z = (n) => zahl(auf(n, 2)), M = (d) => (d ? matrix(z(cos(w)), z(-sin(w)), z(sin(w)), z(cos(w))) : matrix(z(cos(w)), z(sin(w)), z(sin(w)), z(-cos(w))));
    if (w % 90 === 0) return null;
    const D = (n) => `Drehung um O um ${n}°`, S = (n) => `Spiegelung an der Ursprungsgeraden mit α = ${n}°`;
    return auswahl({
      variante: dreh ? "drehung" : "spiegelung", auftrag: "Welche Abbildung gehört zur Matrix? Die Werte sind gerundet.", zeilen: [M(dreh)], richtig: dreh ? D(w) : S(a),
      falsch: dreh ? [[S(w / 2), "Bei einer Spiegelung haben die Zahlen links unten und rechts oben dasselbe Vorzeichen."], [D(360 - w), "Prüfe das Vorzeichen des Sinus links unten."], [D((w * 2) % 360 === w ? w + 10 : (w * 2) % 360), "In der Matrix der Drehung steht α, nicht 2α."]] : [[D(w), "Bei einer Drehung haben die Zahlen links unten und rechts oben verschiedene Vorzeichen."], [S(w), "In der Matrix steht 2α. Halbiere das Winkelmaß."], [S(90 - a), "Prüfe Sinus und Kosinus in der ersten Spalte."]].filter(([t]) => t !== S(a)),
      tipps: ["Vergleiche die Vorzeichen links unten und rechts oben.", REGEL_MA, `${matrix("0,98", "−0,17", "0,17", "0,98")}: verschiedene Vorzeichen, also Drehung; sin α ≈ 0,17, α ≈ 10°`],
    });
  },
  3() {
    const [w, c, s] = aus([[53.13, 0.6, 0.8], [36.87, 0.8, 0.6], [126.87, -0.6, 0.8], [143.13, -0.8, 0.6], [306.87, 0.6, -0.8], [216.87, -0.8, -0.6]]), dreh = Math.random() < 0.5, l = dreh ? w : w / 2;
    if (!dreh && w > 180) return null;
    return { variante: dreh ? "drehung" : "spiegelung", ...gerundet({
      auftrag: dreh ? "Die Matrix gehört zu einer Drehung um O. Berechne das Drehwinkelmaß α ∈ <span class=\"nwurzel\">[0°; 360°[</span>." : "Die Matrix gehört zur Spiegelung an einer Ursprungsgeraden. Berechne ihr Winkelmaß α zur positiven x-Achse.", zeilen: [dreh ? matrix(c, -s, s, c) : matrix(c, s, s, -c), "α = {0}°"], werte: [l],
      irrtum: [[dreh ? w / 2 : w, dreh ? "In der Matrix der Drehung steht α, nicht 2α." : "Das ist 2α. Halbiere noch."], [dreh ? 360 - w : (360 - w) / 2, "Prüfe das Vorzeichen des Sinus."], [dreh ? 180 - w : (180 - w) / 2, "Prüfe das Vorzeichen des Kosinus."]],
      tipps: ["Welcher Eintrag ist der Kosinus, welcher der Sinus?", `${REGEL_MA} Die Vorzeichen von Sinus und Kosinus verraten den Quadranten.`, `Drehung ${matrix("0,28", "−0,96", "0,96", "0,28")}: cos α = 0,28, sin α > 0, α ≈ 73,7°`],
    }) };
  },
};

// ---------- Turm: Matrix mal Vektor, Drehung um Z ----------
const REGEL_MV = `${matrix("a", "c", "b", "d")} ⊙ ${vek("x", "y")} = ${vek("a · x + c · y", "b · x + d · y")}. Zeile mal Spalte.`;
const rechnen = {
  1() {
    const M = Array.from({ length: 4 }, () => ganz(-5, 5)), p = P(7), l = mal(M, p);
    if (M.filter((n) => !n).length > 1 || M[1] === M[2]) return null;
    return {
      auftrag: "Berechne das Produkt.", zeilen: [`${matrix(...M)} ⊙ ${vek(...p)} = ${vek("{0}", "{1}")}`], loesung: l,
      fehler: nur(l, [bei(mal([M[0], M[2], M[1], M[3]], p), "Rechne Zeile mal Spalte, nicht Spalte mal Spalte."), bei([l[1], l[0]], "Die erste Zeile liefert die obere Koordinate."), bei([l[0], null], "Die obere Koordinate stimmt."), bei([null, l[1]], "Die untere Koordinate stimmt.")]),
      tipps: ["Welche Zahlen der Matrix gehören zur oberen Koordinate?", REGEL_MV, `${matrix(1, 10, 0, 6)} ⊙ ${vek(20, 3)} = ${vek(50, 18)}`],
    };
  },
  2() {
    const [a, b] = P(5), [u, v] = P(6), w = aus([90, 180, 270]), d = mal(drehM(w), [u, v]).map(Math.round), l = [a + d[0], b + d[1]], g = mal(drehM(-w), [u, v]).map(Math.round), p = [a + u, b + v];
    if (Math.abs(u) === Math.abs(v)) return null;
    return {
      variante: String(w), auftrag: `P wird um Z mit α = ${w}° gedreht. Berechne P'.`, zeilen: [`${punkt("Z", a, b)}, ${punkt("P", ...p)}`, punkt("P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei(d, "Das ist der gedrehte Pfeil ZP'. Addiere noch die Koordinaten von Z."), bei(mal(drehM(w), p).map(Math.round), "Das ist die Drehung um O. Drehe den Pfeil ZP."), w !== 180 && bei([a + g[0], b + g[1]], "Du hast in die falsche Richtung gedreht."), bei([l[0], null], "Die x-Koordinate stimmt."), bei([null, l[1]], "Die y-Koordinate stimmt.")]),
      tipps: ["Berechne zuerst den Pfeil von Z nach P.", "Drehe den Pfeil: 90°: (−y|x), 180°: (−x|−y), 270°: (y|−x). Addiere dann Z.", `Z(10|10), P(13|8), 90°: ${pfeil("ZP")} = ${vek(3, -2)}, gedreht ${vek(2, 3)}, P'(12|13)`],
    };
  },
  3() {
    const [w, c, s] = aus([[53.13, 0.6, 0.8], [36.87, 0.8, 0.6], [126.87, -0.6, 0.8], [143.13, -0.8, 0.6]]), [a, b] = P(5), [u, v] = [nichtNull(-2, 2) * 5, nichtNull(-2, 2) * 5], ur = Math.random() < 0.45, z = ur ? -s : s, l = mal([c, -z, z, c], [u, v]).map((n, i) => rund(n + [a, b][i])), p = [a + u, b + v];
    const g = mal([c, z, -z, c], [u, v]).map((n, i) => rund(n + [a, b][i]));
    return {
      variante: ur ? "urpunkt" : "bild", auftrag: ur ? `P' ist das Bild von P bei der Drehung um Z mit α = ${zahl(w)}°. Berechne den Urpunkt P.` : `P wird um Z mit α = ${zahl(w)}° gedreht. Berechne P'.`, frage: `Rechne mit cos α = ${zahl(c)} und sin α = ${zahl(s)}.`, zeilen: [`${punkt("Z", a, b)}, ${punkt(ur ? "P'" : "P", ...p)}`, punkt(ur ? "P" : "P'", "{0}", "{1}")], loesung: l,
      fehler: nur(l, [bei(g, ur ? "Zurück geht es mit dem Winkel −α. Dabei wechselt nur der Sinus das Vorzeichen." : "Prüfe das Vorzeichen des Sinus in der Matrix."), bei([rund(l[0] - a), rund(l[1] - b)], "Das ist der gedrehte Pfeil. Addiere noch die Koordinaten von Z."), bei(mal([c, -z, z, c], p), "Das ist die Drehung um O. Drehe den Pfeil von Z aus."), bei([l[0], null], "Die x-Koordinate stimmt."), bei([null, l[1]], "Die y-Koordinate stimmt.")]),
      tipps: [ur ? "Mit welchem Winkel kommst du zurück zum Urpunkt?" : "Berechne zuerst den Pfeil von Z nach P.", `${REGEL_DR}. Wende das auf den Pfeil von Z aus an und addiere Z. Für den Urpunkt nimmst du −α.`, `Z(1|2), P(11|22), cos α = 0,6, sin α = 0,8: Pfeil ${vek(10, 20)}, gedreht ${vek(-10, 20)}, P'(−9|22)`],
    };
  },
};

// ---------- Nahkampf: Verknüpfungen ----------
const SCHRITTE = [
  () => { const [u, v] = P(6); return [`Verschiebung mit ${vek(u, v)}`, ([x, y]) => [x + u, y + v]]; },
  () => { const [n, f] = aus(ACHSEN); return [`Spiegelung an der ${n}`, f]; },
  () => { const w = aus([90, 180, 270]); return [`Drehung um O um ${w}°`, (p) => mal(drehM(w), p).map(Math.round)]; },
  () => { const k = aus([2, 3, -1, -2]); return [`Streckung an O mit k = ${zahl(k)}`, ([x, y]) => [k * x, k * y]]; },
];
function verkettung(i, j) {
  const p = P(6), [t1, f] = SCHRITTE[i](), [t2, g] = SCHRITTE[j](), q = f(p), l = g(q), um = f(g(p));
  if (l.join() === p.join() || t1 === t2 || Math.max(...l.map(Math.abs)) > 60) return null;
  return {
    variante: `${i}${j}`, auftrag: "Bilde P nacheinander ab. Berechne den zweiten Bildpunkt P''.", zeilen: [punkt("P", ...p), `1. ${t1}`, `2. ${t2}`, punkt("P''", "{0}", "{1}")], loesung: l,
    fehler: nur(l, [bei(q, "Das ist P' nach der ersten Abbildung. Führe noch die zweite aus."), um.join() !== l.join() && bei(um, "Du hast die Reihenfolge vertauscht. Sie ist hier wichtig."), bei(g(p), "Das ist nur die zweite Abbildung. Beginne mit der ersten."), bei([l[0], null], "Die x-Koordinate stimmt."), bei([null, l[1]], "Die y-Koordinate stimmt.")]),
    tipps: ["Berechne zuerst nur P' und rechne damit weiter.", "Die Abbildungen werden in der angegebenen Reihenfolge ausgeführt. Der Bildpunkt P' ist der Urpunkt der zweiten Abbildung.", `P(20|1), erst Spiegelung an der x-Achse, dann Verschiebung mit ${vek(10, 10)}: P'(20|−1), P''(30|9)`],
  };
}
const verknuepfen = {
  1: () => (Math.random() < 0.3 ? verkettung(0, 0) : verkettung(...mischen([0, 1]))),
  2: () => verkettung(...mischen([aus([0, 1]), aus([2, 3])])),
  3() {
    if (Math.random() < 0.45) {
      const a = ganz(2, 16) * 10, b = ganz(2, 16) * 10, zwei = Math.random() < 0.5, l = zwei ? 2 * Math.abs(b / 2 - a / 2) : a + b, [x, y] = [a / 2, b / 2];
      if (zwei && (y <= x || y > 85) || a === b) return null;
      return {
        variante: zwei ? "spiegelungen" : "drehungen", auftrag: "Welches Drehwinkelmaß hat die einzelne Drehung um O, die dasselbe bewirkt?", frage: zwei ? `Zuerst wird an der Ursprungsgeraden mit α₁ = ${x}° gespiegelt, dann an der Ursprungsgeraden mit α₂ = ${y}°.` : `Zuerst wird um O um ${a}° gedreht, dann um O um ${b}°.`, zeilen: ["α = {0}°"], loesung: [l],
        fehler: nur([l], zwei ? [bei([y - x], "Das ist der Winkel zwischen den Achsen. Das Drehwinkelmaß ist doppelt so groß."), bei([x + y], "Es zählt der Winkel zwischen den Achsen."), bei([-l], "Gedreht wird von der ersten zur zweiten Achse.")] : [bei([Math.abs(a - b)], "Beide Drehungen gehen in dieselbe Richtung."), bei([a * b], "Winkelmaße werden addiert.")]),
        tipps: [zwei ? "Verfolge den Punkt (1|0) auf dem Einheitskreis." : "Wo liegt der Pfeil nach der ersten, wo nach der zweiten Drehung?", zwei ? "Zwei Spiegelungen an Achsen durch O ergeben eine Drehung um O. Ihr Winkel ist doppelt so groß wie der von der ersten zur zweiten Achse." : "Zwei Drehungen um dasselbe Zentrum ergeben eine Drehung. Die Winkelmaße werden addiert.", zwei ? "α₁ = 3°, α₂ = 10°: Drehung um 14°" : "3° und 7°: Drehung um 10°"],
      };
    }
    // Verschiebung und Streckung einer Geraden
    const m = aus([1, -1, 2, -2, 0.5]), t = nichtNull(-5, 5), k = aus([2, 3, -1, -2]), [u, v] = P(5), l = rund(k * t + v - m * u);
    if (!l) return null;
    return {
      variante: "gerade", auftrag: "Bestimme die Gleichung der Bildgeraden g''.", zeilen: [gerade(m, t), `1. Streckung an O mit k = ${zahl(k)}`, `2. Verschiebung mit ${vek(u, v)}`, "g'': y = {0}x + {1}"], loesung: [m, l],
      fehler: nur([m, l], [bei([m, k * t], "Das ist g' nach der Streckung. Verschiebe sie noch."), bei([m, k * t + v], "Die Verschiebung in x-Richtung fehlt noch."), bei([m, rund(k * (t + v - m * u))], "Du hast die Reihenfolge vertauscht."), [(w) => w[0] !== m, "Bei beiden Abbildungen bleibt die Steigung gleich."], bei([m, null], "Die Steigung stimmt. Verfolge den Punkt (0|t).")]),
      tipps: ["Was bleibt bei beiden Abbildungen gleich?", "Bilde den Punkt (0|t) nacheinander ab. Setze sein Bild in y = mx + t'' ein.", `y = 4x + 5, k = 10, dann ${vek(1, 0)}: (0|5) wird zu (0|50), dann (1|50); y = 4x + 46`],
    };
  },
};

// ---------- Fernkampf: Graphen abbilden, Trägergraphen ----------
const KURVEN = [
  (c, d, s = 1, q = 1) => `y = ${s < 0 ? "−" : ""}${hoch(q < 0 ? `(−x${pm(-c)})` : verschoben(c), 3)}${pm(d)}`,
  (c, d, s = 1, q = 1) => `y = ${s < 0 ? "−" : ""}${hoch(q < 0 ? `(−x${pm(-c)})` : verschoben(c), -1)}${pm(d)}`,
  (c, d, s = 1, q = 1) => `y = ${s < 0 ? "−" : ""}${hoch(2, `${q < 0 ? "−x" : "x"}${pm(-c)}`)}${pm(d)}`,
  (c, d, s = 1, q = 1) => `y = ${s < 0 ? "−" : ""}log<sub>2</sub>${q < 0 ? `(−x${pm(-c)})` : c ? verschoben(c) : "\u202fx"}${pm(d)}`,
];
// Gerade g um O drehen: P(x|mx + t) in die Matrix einsetzen und die Gleichung des Trägergraphen aufstellen
function bildgerade() {
  const [w, c, s] = aus([[53.13, 0.6, 0.8], [36.87, 0.8, 0.6], [90, 0, 1], [126.87, -0.6, 0.8], [143.13, -0.8, 0.6]]), m = aus([0.5, -0.5, 1, -1, 2, -2, 3, -3]), t = nichtNull(-5, 5), n = rund(c - s * m);
  const l = n && [(s + c * m) / n, t / n], sauber = (z) => Math.abs(z * 100 - Math.round(z * 100)) < 1e-9 && Math.abs(z) < 60;
  if (w === 90 && Math.random() < 0.8) return null;
  if (!n || !l[0] || !l.every(sauber)) return null;
  const e = l.map(rund);
  return {
    variante: "drehung", auftrag: `Die Gerade g wird um O mit α = ${zahl(w)}° gedreht. Bestimme die Gleichung von g'.`, frage: `Rechne mit cos α = ${zahl(c)} und sin α = ${zahl(s)}.`, zeilen: [gerade(m, t), "g': y = {0}x + {1}"], loesung: e,
    fehler: nur(e, [bei([m, null], "Bei einer Drehung ändert sich die Steigung."), bei([e[0], null], "Die Steigung stimmt. Setze für x den ganzen Term in x' ein."), bei([null, t], "Auch der Schnittpunkt mit der y-Achse ändert sich."), bei([rund(s + c * m), null], "Das ist der Faktor im Term für y'. Löse zuerst x' nach x auf.")]),
    tipps: ["Welche Koordinaten hat ein Punkt P<sub>n</sub> auf g? Schreibe sie mit x.", `Setze P<sub>n</sub>(x|mx + t) in die Drehmatrix ein. Löse x' nach x auf und setze in y' ein. ${REGEL_DR}`, "y = 4x + 2, α = −90°: x' = 4x + 2, y' = −x; x = 0,25x' − 0,5; y' = −0,25x' + 0,5"],
  };
}
const graphen = {
  1() {
    const f = aus(KURVEN), [u, v] = P(8);
    if (Math.abs(u) === Math.abs(v)) return null;
    return auswahl({
      auftrag: "Der Graph wird verschoben. Welche Gleichung hat das Bild?", zeilen: [`f: ${f(0, 0)}, ${pfeil("v")} = ${vek(u, v)}`], richtig: f(u, v), falsch: [[f(-u, v), "Ersetze x durch x − v<sub>x</sub>. Prüfe das Vorzeichen beim x."], [f(u, -v), "Der Graph wandert in y-Richtung um v<sub>y</sub>. Prüfe das Vorzeichen."], [f(v, u), "Du hast die Koordinaten des Vektors vertauscht."]],
      tipps: ["Aus x' = x + v<sub>x</sub> folgt x = x' − v<sub>x</sub>.", "Bild bei Verschiebung: y = f(x − v<sub>x</sub>) + v<sub>y</sub>", `y = x², ${pfeil("v")} = ${vek(-20, 11)}: y = (x + 20)² + 11`],
    });
  },
  2() {
    const f = aus(KURVEN), xA = Math.random() < 0.5, c = nichtNull(-6, 6), d = nichtNull(-6, 6), r = xA ? f(c, -d, -1) : f(c, d, 1, -1);
    return auswahl({
      variante: xA ? "x-Achse" : "y-Achse", auftrag: `Der Graph wird an der ${xA ? "x-Achse" : "y-Achse"} gespiegelt. Welche Gleichung hat das Bild?`, zeilen: [`f: ${f(c, d)}`], richtig: r, falsch: [[xA ? f(c, d, 1, -1) : f(c, -d, -1), xA ? "Das ist die Spiegelung an der y-Achse." : "Das ist die Spiegelung an der x-Achse."], [xA ? f(c, d, -1) : f(-c, d), xA ? "Auch die Zahl am Ende wechselt das Vorzeichen." : "Ersetze x durch −x. Die Zahl daneben bleibt."], [xA ? f(c, -d) : f(c, -d, 1, -1), xA ? "Der ganze Funktionsterm wechselt das Vorzeichen." : "Die y-Werte bleiben gleich."]],
      tipps: ["Welche Koordinate der Punkte wechselt das Vorzeichen?", "An der x-Achse: y = −f(x). An der y-Achse: y = f(−x).", "y = x² + 20x + 7: an der x-Achse y = −x² − 20x − 7, an der y-Achse y = x² − 20x + 7"],
    });
  },
  3() {
    if (Math.random() < 0.45) return bildgerade();
    const a = aus([1, -1, 2, 0.5, -2]), b = nichtNull(-6, 6), c = nichtNull(-4, 4), d = nichtNull(-6, 6), m = rund(c / a), t = rund(d - m * b);
    if (!t || !Number.isInteger(rund(m * 10)) || m === c && a !== 1) return null;
    return {
      auftrag: `Die Punkte ${tief("C", "n")} hängen von x ab. Bestimme die Gleichung des Trägergraphen.`, zeilen: [punkt(tief("C", "n"), linear(a, b), linear(c, d)), "y = {0}x + {1}"], loesung: [m, t],
      fehler: nur([m, t], [bei([c, d], "Das ist nur der Term für y'. Löse zuerst x' nach x auf und setze ein."), bei([m, d], "Die Steigung stimmt. Setze für x den ganzen Term ein."), bei([m, rund(d + m * b)], "Die Steigung stimmt. Beim Auflösen nach x wechselt das Rechenzeichen."), bei([m, null], "Die Steigung stimmt.")]),
      tipps: ["Schreibe x' und y' als zwei Gleichungen mit x.", "Löse die Gleichung für x' nach x auf und setze das Ergebnis in die Gleichung für y' ein.", `${punkt(tief("C", "n"), "x + 10", "7x + 1")}: x = x' − 10; y' = 7(x' − 10) + 1 = 7x' − 69`],
    };
  },
};

const TYPEN = themaTypen({ holzfaeller: ["Parallelverschiebung", verschieben], steinbruch: ["Zentrische Streckung", strecken], feld: ["Drehung um den Ursprung", drehen], muehle: ["Achsenspiegelung an Ursprungsgeraden", spiegeln], baeckerei: ["Abbildungsmatrizen erkennen", erkennen], turm: ["Matrizen und Drehung um Z", rechnen], wache: ["Abbildungen verknüpfen", verknuepfen], werfer: ["Graphen abbilden und Trägergraph", graphen] });
export const typenFuer = () => TYPEN;
