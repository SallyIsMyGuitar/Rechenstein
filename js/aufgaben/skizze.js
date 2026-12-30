// Zeichnungen für Zahlengerade, Diagramme, Graphen, Kreise, Dreiecke und Körper. Ergänzt zeichnung.js.
import { zahl } from "./satz.js";
import { r1, schrift, svg, winkelfeld } from "./zeichnung.js";

// Zahlengerade mit einer Lösungsmenge. links und rechts: { wert, drin } oder null, dann geht es dort immer weiter.
export function zahlengerade({ von, bis, links = null, rechts = null, name = "Zahlengerade mit markierter Lösungsmenge" }) {
  const b = 330, y = 46, X = (n) => 26 + ((n - von) / (bis - von)) * (b - 58), teile = [];
  teile.push(`<path class="gerade" d="M10 ${y}H${b - 14}"/><path class="spitze" d="M${b - 4} ${y}l-12 -5v10Z"/>`);
  for (let n = von; n <= bis; n += 1) {
    teile.push(`<path class="gerade" d="M${r1(X(n))} ${y - 5}V${y + 5}"/>`);
    if (bis - von <= 12 || n % 2 === 0) teile.push(schrift(X(n), y + 24, zahl(n), "skala"));
  }
  const a = links ? X(links.wert) : 8, e = rechts ? X(rechts.wert) : b - 18;
  teile.push(`<path class="loesungsmenge" d="M${r1(a)} ${y}H${r1(e)}"/>`);
  for (const g of [links, rechts]) if (g) teile.push(`<circle class="grenze ${g.drin ? "drin" : ""}" cx="${r1(X(g.wert))}" cy="${y}" r="6"/>`);
  return svg(b, 84, "winkelbild", name, teile.join(""));
}

// Säulendiagramm. ab: Anfang der Achse, schritt: Abstand der Gitterlinien
export function saeulen({ werte, namen, titel = "", ab = 0, bis, schritt = 1, zeigen = false }) {
  const b = 330, h = 230, links = 40, unten = h - 30, oben = titel ? 38 : 18, Y = (n) => unten - ((n - ab) / (bis - ab)) * (unten - oben), teile = [];
  for (let n = ab; n <= bis + 1e-9; n += schritt) {
    teile.push(`<path class="karo" d="M${links} ${r1(Y(n))}H${b - 10}"/>`, schrift(links - 6, Y(n) + 4, zahl(Math.round(n * 100) / 100), "skala rechtsbuendig"));
  }
  const platz = (b - 10 - links) / werte.length;
  werte.forEach((w, i) => {
    const x = links + platz * (i + 0.5);
    teile.push(`<path class="saeule" d="M${r1(x - platz * 0.3)} ${unten}V${r1(Y(w))}H${r1(x + platz * 0.3)}V${unten}Z"/>`, schrift(x, unten + 18, namen[i], "skala gross"));
    if (zeigen) teile.push(schrift(x, Y(w) - 5, zahl(w), "skala"));
  });
  teile.push(`<path class="gerade" d="M${links} ${oben - 8}V${unten}H${b - 8}"/>`);
  if (titel) teile.push(schrift(b / 2 + 12, 20, titel, "diagrammtitel"));
  return svg(b, h, "winkelbild", `Säulendiagramm ${titel}: ${werte.map((w, i) => `${namen[i]} ${zahl(w)}`).join(", ")}`, teile.join(""));
}

// Verlauf eines Graphen ohne Skala, f bildet [0; 1] auf [0; 1] ab
export function verlauf(f, name) {
  const s = 200, r = 28, punkte = [];
  for (let i = 0; i <= 80; i += 1) {
    const x = i / 80, y = f(x);
    if (y >= 0 && y <= 1.0001) punkte.push(`${r1(r + x * (s - 2 * r))} ${r1(s - r - y * (s - 2 * r))}`);
  }
  return svg(s, s, "winkelbild", name, `<path class="gerade" d="M${r} ${s - r + 8}V12M${r - 8} ${s - r}H${s - 12}"/>`
    + `<path class="spitze" d="M${r} 6l-5 11h10ZM${s - 6} ${s - r}l-11 -5v10Z"/><path class="ort" d="M${punkte.join("L")}"/>`
    + schrift(s - 14, s - 9, "x", "skala gross") + schrift(12, 20, "y", "skala gross") + schrift(r - 10, s - r + 15, "0", "skala"));
}

// ---------- Ebene Zeichenfläche ----------
// Rechnet mit eigenen Koordinaten (y nach oben) und passt sie so ein, dass alle Punkte aus rahmen Platz haben.
// quer: Rand links und rechts, falls dort lange Beschriftungen stehen
export function blatt(rahmen, { breite = 330, hoehe = 236, rand = 30, quer = rand } = {}) {
  const xs = rahmen.map((p) => p[0]), ys = rahmen.map((p) => p[1]), [xa, xe, ya, ye] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const f = Math.min((breite - 2 * quer) / (xe - xa || 1), (hoehe - 2 * rand) / (ye - ya || 1)), h = (ye - ya) * f + 2 * rand, links = (breite - (xe - xa) * f) / 2;
  const P = ([x, y]) => [links + (x - xa) * f, h - rand - (y - ya) * f], unten = [], mitte = [], oben = [];
  const zug = (orte) => orte.map((o) => P(o).map(r1).join(" ")).join("L");
  const richtung = (p, q) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  const B = {
    linie(p, q, klasse = "gerade") { mitte.push(`<path class="${klasse}" d="M${zug([p, q])}"/>`); return B; },
    zug(orte, klasse = "gerade") { mitte.push(`<path class="${klasse}" d="M${zug(orte)}"/>`); return B; },
    vieleck(orte, klasse = "umriss") { (klasse === "umriss" ? mitte : unten).push(`<path class="${klasse}" d="M${zug(orte)}Z"/>`); return B; },
    kreis(m, r, klasse = "kreis") { const [x, y] = P(m); mitte.push(`<circle class="${klasse}" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * f)}"/>`); return B; },
    // weg: Richtung der Beschriftung in Koordinaten
    punkt(p, name = "", weg = [0.7, 0.7], zeigen = true) {
      const [x, y] = P(p), l = Math.hypot(...weg) || 1;
      if (zeigen) oben.push(`<circle class="punkt" cx="${r1(x)}" cy="${r1(y)}" r="3.4"/>`);
      if (name) oben.push(schrift(x + (weg[0] / l) * 16, y - (weg[1] / l) * 16 + 5, name, "name"));
      return B;
    },
    text(p, inhalt, klasse = "mass", [dx, dy] = [0, 0]) { const [x, y] = P(p); oben.push(schrift(x + dx, y + dy + 5, inhalt, klasse)); return B; },
    // Beschriftung neben der Mitte der Strecke, auf der von fern abgewandten Seite
    seite(p, q, inhalt, fern, klasse = "mass", abstand = 14) {
      const [a, b, c] = [p, q, fern].map(P), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const s = n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) > 0 ? -1 : 1, d = abstand + String(inhalt).length * 3.2 * Math.abs(n[0]);
      oben.push(schrift((a[0] + b[0]) / 2 + n[0] * s * d, (a[1] + b[1]) / 2 + n[1] * s * d + 5, inhalt, klasse));
      return B;
    },
    // Winkel am Scheitel s vom Schenkel durch p zum Schenkel durch q, immer der kleinere
    winkel(s, p, q, inhalt = "", klasse = "", radius = 25) {
      let von = richtung(s, p), bis = richtung(s, q);
      if ((bis - von + 720) % 360 > 180) [von, bis] = [bis, von];
      if (bis < von) bis += 360;
      const [feld, text] = winkelfeld(P(s), von, bis, inhalt, klasse, radius);
      unten.push(feld);
      if (inhalt) oben.push(text);
      return B;
    },
    // Rechter Winkel: Viertelkreis mit Punkt
    recht(s, p, q, klasse = "") {
      const w = (richtung(s, p) + ((richtung(s, q) - richtung(s, p) + 540) % 360 - 180) / 2) * Math.PI / 180, [x, y] = P(s);
      B.winkel(s, p, q, "", klasse, 20);
      oben.push(`<circle class="punkt" cx="${r1(x + Math.cos(w) * 11)}" cy="${r1(y - Math.sin(w) * 11)}" r="1.9"/>`);
      return B;
    },
    // Striche für gleich lange Strecken
    striche(p, q, anzahl = 1) {
      const [a, b] = [p, q].map(P), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      for (let i = 0; i < anzahl; i += 1) {
        const v = (i - (anzahl - 1) / 2) * 5, x = (a[0] + b[0]) / 2 + u[0] * v, y = (a[1] + b[1]) / 2 + u[1] * v;
        oben.push(`<path class="gleichlang" d="M${r1(x + u[1] * 7)} ${r1(y - u[0] * 7)}L${r1(x - u[1] * 7)} ${r1(y + u[0] * 7)}"/>`);
      }
      return B;
    },
    bild: (name) => svg(breite, h, "winkelbild", name, unten.join("") + mitte.join("") + oben.join("")),
  };
  return B;
}

// ---------- Rechnen mit Punkten ----------
export const plus = ([a, b], [c, d]) => [a + c, b + d];
export const minus = ([a, b], [c, d]) => [a - c, b - d];
export const mal = ([a, b], k) => [a * k, b * k];
export const abstand = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const polar = (w, r = 1) => [Math.cos((w * Math.PI) / 180) * r, Math.sin((w * Math.PI) / 180) * r];
export const zwischen = (p, q, t = 0.5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export const lotpunkt = (p, a, b) => { const u = minus(b, a), t = ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2); return plus(a, mal(u, t)); };
// Dreieck mit der Seite AB = 1 aus den Winkeln bei A und B
export function ausWinkeln(alpha, beta) {
  const b = Math.sin((beta * Math.PI) / 180) / Math.sin(((alpha + beta) * Math.PI) / 180);
  return [[0, 0], [1, 0], polar(alpha, b)];
}
export const mitte3 = (orte) => mal(orte.reduce(plus), 1 / orte.length);

// Teil eines konvexen Vielecks, der auf der Seite von n liegt: alle P mit (P − p) · n ≥ 0
export function halbebene(vieleck, p, n) {
  const wert = (q) => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1], ergebnis = [];
  vieleck.forEach((q, i) => {
    const r = vieleck[(i + 1) % vieleck.length], a = wert(q), b = wert(r);
    if (a >= 0) ergebnis.push(q);
    if (a * b < 0) ergebnis.push(zwischen(q, r, a / (a - b)));
  });
  return ergebnis;
}
export const kasten = ([xa, xe, ya, ye]) => [[xa, ya], [xe, ya], [xe, ye], [xa, ye]];
// Gerade durch p mit der Richtung u, auf den Bereich zugeschnitten
export function geradeIm(bereich, p, u) {
  let [von, bis] = [-1e6, 1e6];
  [[bereich[0], bereich[1]], [bereich[2], bereich[3]]].forEach(([a, e], i) => {
    if (Math.abs(u[i]) < 1e-12) return;
    const t = [(a - p[i]) / u[i], (e - p[i]) / u[i]].sort((x, y) => x - y);
    von = Math.max(von, t[0]);
    bis = Math.min(bis, t[1]);
  });
  return [plus(p, mal(u, von)), plus(p, mal(u, bis))];
}
export const kreisring = (m, r) => Array.from({ length: 72 }, (_, i) => plus(m, polar(i * 5, r)));
// Punkte eines Bogens, mit flach < 1 als Ellipse für Kreise im Schrägbild
export const bogen = (m, r, von = 0, bis = 360, flach = 1) => Array.from({ length: 73 }, (_, i) => { const [x, y] = polar(von + ((bis - von) * i) / 72, r); return plus(m, [x, y * flach]); });
