// Gemeinsame Bausteine für die Lernbereiche der Klasse 10: Runden, Winkelfunktionen, Wurzeln, Logarithmen, Graphen.
import { bruch, gleich, zahl } from "./satz.js";
import { blatt } from "./skizze.js";
import { r1, schrift, svg } from "./zeichnung.js";

const RAD = Math.PI / 180;
export const sin = (w) => Math.sin(w * RAD), cos = (w) => Math.cos(w * RAD), tan = (w) => Math.tan(w * RAD);
export const asin = (x) => Math.asin(x) / RAD, acos = (x) => Math.acos(x) / RAD, atan = (x) => Math.atan(x) / RAD;
export const auf = (n, stellen) => { const f = 10 ** stellen; return (Math.sign(n) * Math.round(Math.abs(n) * f + 1e-7)) / f || 0; };

// Aufgabe mit gerundeten Ergebnissen. Eine Einheit Abweichung in der letzten Stelle zählt noch als richtig,
// weil Zwischenergebnisse verschieden gerundet werden. irrtum: [[Wert oder Werte, Hinweis]], null heißt: Feld egal.
export function gerundet({ werte, stellen = 1, irrtum = [], fehler = [], auftrag, ...rest }) {
  const einheit = 10 ** -stellen, wie = ["auf Ganze", "auf eine Stelle nach dem Komma", "auf zwei Stellen nach dem Komma", "auf drei Stellen nach dem Komma"][stellen];
  return {
    ...rest, auftrag: `${auftrag} Runde ${wie}.`, loesung: werte.map((w) => auf(w, stellen)), toleranz: werte.map(() => einheit * 1.0001),
    fehler: [...fehler, ...irrtum.map(([n, hinweis]) => [[n].flat(), hinweis]).filter(([l]) => l.every((n) => n === null || Number.isFinite(n)))
      .map(([l, hinweis]) => [(w) => l.every((n, i) => n === null || Math.abs(w[i] - n) <= einheit * 1.6), hinweis])],
  };
}

// Bruch als Ergebnis in zwei Feldern, auch ungekürzt richtig. irrtum: [[Zähler, Nenner, Hinweis]]
export const verhaeltnis = (z, n) => (w) => w[1] !== 0 && gleich(w[0] * n, w[1] * z);
export const BRUCHFELD = bruch("{0}", "{1}");
const ggt = (a, b) => (b ? ggt(b, a % b) : Math.abs(a));
export const kuerzen = (z, n) => { const t = ggt(z, n) || 1; return [z / t, n / t]; };
export const alsBruch = ({ z, n, irrtum = [], ...rest }) => ({ ...rest, loesung: kuerzen(z, n), richtig: verhaeltnis(z, n), fehler: irrtum.map(([a, b, hinweis]) => [verhaeltnis(a, b), hinweis]) });
export const bruchText = (z, n) => { const [a, b] = kuerzen(z, n); return b === 1 ? zahl(a) : `${a < 0 ? "−" : ""}${bruch(Math.abs(a), b)}`; };

// Zwei Lösungen in beliebiger Reihenfolge
export const beliebig = (l) => (w) => { const s = (x) => [...x].sort((a, b) => a - b), a = s(w), b = s(l); return a.every((n, i) => gleich(n, b[i])); };

// ---------- Satz ----------
export const wurzel = (inhalt, n = "") => `<span class="nwurzel">${n && n !== 2 ? `<sup>${n}</sup>` : ""}√<span>${typeof inhalt === "number" ? zahl(inhalt) : inhalt}</span></span>`;
export const log = (basis, x) => `<span class="ganz">log<sub>${typeof basis === "number" ? zahl(basis) : basis}</sub>\u202f${typeof x === "number" ? zahl(x) : x}</span>`;
export const pm = (n) => (n ? ` ${n < 0 ? "−" : "+"} ${zahl(Math.abs(n))}` : "");
// x um c verschoben, also x − c
export const verschoben = (c, klammern = true) => (c ? (klammern ? `(x${pm(-c)})` : `x${pm(-c)}`) : "x");
export const faktor = (k, mal = "") => (k === 1 ? "" : k === -1 ? "−" : `${zahl(k)}${mal}`);

// ---------- Graphen ----------
// Kurve als Züge für gitter(), an Lücken und am Rand getrennt
export function kurven(f, [xa, xe, ya, ye], klasse = "") {
  const zuege = [];
  let zug = [];
  const ende = () => { if (zug.length > 1) zuege.push({ zug, klasse }); zug = []; };
  for (let i = 0; i <= 800; i += 1) {
    const x = xa + ((xe - xa) * i) / 800, y = f(x);
    if (Number.isFinite(y) && y >= ya && y <= ye) zug.push([x, y]); else ende();
  }
  ende();
  return zuege;
}
// Winkelfunktionen über 0° bis 360°
export function welle(f, name) {
  const X = (w) => 34 + (w / 360) * 270, Y = (y) => 92 - y * 34, teile = [];
  for (let w = 0; w <= 360; w += 45) teile.push(`<path class="karo" d="M${X(w)} 16V168"/>`, w && w % 90 === 0 ? schrift(X(w) - 4, 107, `${w}°`, "skala") : "");
  for (let y = -2; y <= 2; y += 1) teile.push(`<path class="karo" d="M34 ${Y(y)}H304"/>`, y ? schrift(20, Y(y) + 4, zahl(y), "skala") : "");
  teile.push(`<path class="gerade" d="M34 176V12M28 92H318"/><path class="spitze" d="M34 4l-5 11h10ZM326 92l-11 -5v10Z"/>`, schrift(321, 109, "x", "skala"), schrift(20, 13, "y", "skala"));
  let zug = [];
  const ende = () => { if (zug.length > 1) teile.push(`<path class="ort" d="M${zug.join("L")}"/>`); zug = []; };
  for (let w = 0; w <= 360; w += 1) { const y = f(w); if (Math.abs(y) <= 2.2) zug.push(`${r1(X(w))} ${r1(Y(y))}`); else ende(); }
  ende();
  return svg(330, 184, "winkelbild", name, teile.join(""));
}
// Dreieck ABC aus b, c und α mit Beschriftung. texte: { a, b, c, alpha, beta, gamma }
export function dreieckbild(b, c, alpha, texte) {
  const A = [0, 0], B = [c, 0], C = [b * cos(alpha), b * sin(alpha)], D = blatt([A, B, C], { hoehe: 220, rand: 34 }), m = [(B[0] + C[0]) / 3, C[1] / 3];
  const weg = ([x, y]) => [x - m[0], y - m[1]];
  D.vieleck([A, B, C]);
  if (texte.alpha) D.winkel(A, B, C, texte.alpha);
  if (texte.beta) D.winkel(B, C, A, texte.beta);
  if (texte.gamma) D.winkel(C, A, B, texte.gamma);
  if (texte.a) D.seite(B, C, texte.a, A);
  if (texte.b) D.seite(A, C, texte.b, B);
  if (texte.c) D.seite(A, B, texte.c, C);
  return D.punkt(A, "A", weg(A)).punkt(B, "B", weg(B)).punkt(C, "C", weg(C)).bild(`Dreieck ABC, beschriftet: ${Object.values(texte).filter(Boolean).join(", ")}`);
}
