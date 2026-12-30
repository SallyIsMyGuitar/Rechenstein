// Zeichnungen zu Aufgaben als SVG: Koordinatensystem, Geradenkreuzung mit Winkeln, Dreiecke und Vielecke.
// Alles wird aus den Zahlen der Aufgabe berechnet.
import { zahl } from "./satz.js";

const KASTEN = 30, RAND = 16;
export const r1 = (n) => Math.round(n * 10) / 10;
export const schrift = (x, y, text, klasse = "", mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" class="${klasse}"${mehr}>${text}</text>`;
export const svg = (b, h, klasse, name, inhalt, mehr = "") =>
  `<svg class="zeichnung ${klasse}" viewBox="0 0 ${r1(b)} ${r1(h)}" role="img" aria-label="${name}"${mehr}>${inhalt}</svg>`;

function pfeilform(x1, y1, x2, y2, klasse) {
  const l = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / l, uy = (y2 - y1) / l, sx = x2 - ux * 11, sy = y2 - uy * 11;
  return `<g class="pfeil ${klasse}"><line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(sx)}" y2="${r1(sy)}"/>`
    + `<path d="M${r1(x2)} ${r1(y2)}L${r1(sx - uy * 5)} ${r1(sy + ux * 5)}L${r1(sx + uy * 5)} ${r1(sy - ux * 5)}Z"/></g>`;
}

// bereich: [x von, x bis, y von, y bis], figuren: [{ ecken, offen, klasse }], strecken: [[Punkt, Punkt]],
// pfeile: [{ von, nach, name, klasse }], punkte: [{ name, ort, weg, nurName }], weg: Richtung, in der die Beschriftung steht,
// tippen: Der Punkt lässt sich im Gitter setzen.
// flaechen: [[Ring, Ring ...]] eingefärbte Bereiche, doppelt Überdecktes bleibt frei, außer mit vereint: true,
// linien: [{ zug: Punkte, klasse }], kreise: [{ m, r, klasse }],
// alles in Koordinaten und schon auf den Bereich zugeschnitten (siehe skizze.js).
export function gitter({ bereich: [xa, xe, ya, ye] = [-5, 5, -5, 5], figuren = [], strecken = [], pfeile = [], punkte = [], tippen = null, flaechen = [], linien: zuege = [], kreise = [], name: titel = "Koordinatensystem" }) {
  const X = (x) => RAND + (x - xa) * KASTEN, Y = (y) => RAND + (ye - y) * KASTEN, b = X(xe) + RAND, h = Y(ya) + RAND;
  const teile = [];
  let linien = "";
  for (let x = xa; x <= xe; x += 1) linien += `M${X(x)} ${Y(ye)}V${Y(ya)}`;
  for (let y = ya; y <= ye; y += 1) linien += `M${X(xa)} ${Y(y)}H${X(xe)}`;
  const zug = (orte) => orte.map(([x, y]) => `${r1(X(x))} ${r1(Y(y))}`).join("L");
  teile.push(`<path class="karo" d="${linien}"/>`);
  for (const ringe of flaechen) teile.push(`<path class="ortsbereich" fill-rule="${ringe.vereint ? "nonzero" : "evenodd"}" d="${ringe.map((r) => `M${zug(r)}Z`).join("")}"/>`);
  teile.push(pfeilform(X(xa) - 6, Y(0), b - 2, Y(0), "achse"), pfeilform(X(0), Y(ya) + 6, X(0), 2, "achse"));
  for (const f of figuren) teile.push(`<path class="figur ${f.klasse ?? ""}" d="M${f.ecken.map(([x, y]) => `${X(x)} ${Y(y)}`).join("L")}${f.offen ? "" : "Z"}"/>`);
  for (const [p, q] of strecken) teile.push(`<path class="hilfslinie" d="M${X(p[0])} ${Y(p[1])}L${X(q[0])} ${Y(q[1])}"/>`);
  for (const l of zuege) teile.push(`<path class="ort ${l.klasse ?? ""}" d="M${zug(l.zug)}"/>`);
  for (const { m, r, klasse = "" } of kreise) teile.push(`<circle class="ort ${klasse}" cx="${r1(X(m[0]))}" cy="${r1(Y(m[1]))}" r="${r1(r * KASTEN)}"/>`);
  for (let x = xa; x < xe; x += 1) if (x) teile.push(schrift(X(x), Y(0) + 14, zahl(x), "skala"));
  for (let y = ya; y < ye; y += 1) if (y) teile.push(schrift(X(0) - 11, Y(y) + 4, zahl(y), "skala"));
  teile.push(schrift(b - 8, Y(0) + 15, "x", "skala"), schrift(X(0) - 11, 12, "y", "skala"));
  for (const p of pfeile) {
    const [x1, y1] = p.von, [x2, y2] = p.nach, l = Math.hypot(x2 - x1, y2 - y1);
    teile.push(pfeilform(X(x1), Y(y1), X(x2), Y(y2), p.klasse ?? ""));
    if (p.name) teile.push(schrift((X(x1) + X(x2)) / 2 - (y2 - y1) / l * 13, (Y(y1) + Y(y2)) / 2 - (x2 - x1) / l * 13 + 5, p.name, "pfeilname"));
  }
  for (const { name, ort: [x, y], weg = [0.7, 0.7], nurName } of punkte) {
    const l = Math.hypot(...weg) || 1;
    if (!nurName) teile.push(`<circle class="punkt" cx="${X(x)}" cy="${Y(y)}" r="3.6"/>`);
    let tx = X(x) + weg[0] / l * 15, ty = Y(y) - weg[1] / l * 15 + 5;
    // Am Rand rückt der Name nach innen auf die andere Seite des Punkts, sonst wäre er abgeschnitten.
    if (ty > h - 4 || ty < 14) [tx, ty] = [Math.abs(tx - X(x)) < 8 ? X(x) + 9 : tx, ty < 14 ? Y(y) + 20 : Y(y) - 10];
    if (tx < 9 || tx > b - 9) [tx, ty] = [X(x) + (tx < 9 ? 11 : -11), ty < Y(y) + 5 ? Math.min(ty, Y(y) - 8) : Math.max(ty, Y(y) + 18)];
    teile.push(schrift(tx, ty, name, "name"));
  }
  if (tippen) teile.push(`<g class="gesetzt" display="none"><circle r="6"/>${schrift(12, -9, tippen, "name")}</g>`);
  const inhalt = [...punkte.filter((p) => !p.nurName).map((p) => `${p.name}(${zahl(p.ort[0])}|${zahl(p.ort[1])})`),
    ...pfeile.map((p) => `Pfeil ${p.name ?? ""} von (${zahl(p.von[0])}|${zahl(p.von[1])}) nach (${zahl(p.nach[0])}|${zahl(p.nach[1])})`)];
  return svg(b, h, tippen ? "gitter tippbar" : "gitter", `${titel}: ${inhalt.join(", ")}`, teile.join(""), tippen ? ` data-gitter="${[xa, ye, b, h]}"` : "");
}

// Beschriftung von Eckpunkten: weg von der Mitte der Figur
export function ecken(namen, orte) {
  const m = [0, 1].map((i) => orte.reduce((s, o) => s + o[i], 0) / orte.length);
  return orte.map((ort, i) => ({ name: namen[i], ort, weg: [ort[0] - m[0], ort[1] - m[1]] }));
}

// Zum angetippten Bildpunkt der nächste Gitterpunkt
export function gitterpunkt(bild, clientX, clientY) {
  const [xa, ye, b, h] = bild.dataset.gitter.split(",").map(Number), r = bild.getBoundingClientRect();
  const kasten = (px, rand) => Math.round((px - rand) / KASTEN);
  const x = xa + kasten((clientX - r.left) / r.width * b, RAND), y = ye - kasten((clientY - r.top) / r.height * h, RAND);
  const breite = (b - 2 * RAND) / KASTEN, hoehe = (h - 2 * RAND) / KASTEN;
  return [Math.min(xa + breite, Math.max(xa, x)), Math.min(ye, Math.max(ye - hoehe, y))];
}
export function punktSetzen(bild, x, y) {
  const [xa, ye, b, h] = bild.dataset.gitter.split(",").map(Number), g = bild.querySelector(".gesetzt");
  const px = RAND + (x - xa) * KASTEN, py = RAND + (ye - y) * KASTEN, da = px >= 0 && py >= 0 && px <= b && py <= h;
  g.setAttribute("display", da ? "inline" : "none");
  if (da) g.setAttribute("transform", `translate(${px} ${py})`);
}

export const grad = (w) => (w * Math.PI) / 180;
// Winkelfeld am Scheitel [x, y] zwischen den Richtungen von und bis (Grad, gegen den Uhrzeigersinn)
export function winkelfeld([x, y], von, bis, text, klasse = "", radius = 25) {
  const p = (w, r) => `${r1(x + Math.cos(grad(w)) * r)} ${r1(y - Math.sin(grad(w)) * r)}`, halb = (bis - von) / 2, mitte = von + halb;
  const abstand = Math.max(radius + 15, Math.min(66, 15 / Math.sin(grad(Math.min(90, halb)))));
  return [`<path class="winkel ${klasse}" d="M${r1(x)} ${r1(y)}L${p(von, radius)}A${radius} ${radius} 0 ${bis - von > 180 ? 1 : 0} 0 ${p(bis, radius)}Z"/>`,
    schrift(x + Math.cos(grad(mitte)) * abstand, y - Math.sin(grad(mitte)) * abstand + 5, text, `mass ${klasse}`)];
}

// Zwei Parallelen g (oben) und h (unten) mit einer schneidenden Geraden im Winkel mass.
// winkel: [{ kreuzung: 0 | 1, lage: 0 bis 3, text, klasse }]. Lage 0 liegt rechts oben, dann gegen den Uhrzeigersinn.
export function parallelen({ mass, drehung = 0, winkel, namen = ["g", "h"] }) {
  const b = 330, h = 260, halb = 52, mitte = [b / 2, h / 2];
  const dreh = ([x, y]) => {
    const w = grad(drehung);
    return [mitte[0] + x * Math.cos(w) + y * Math.sin(w), mitte[1] - x * Math.sin(w) + y * Math.cos(w)];
  };
  const schnitt = halb / Math.tan(grad(mass)), kreuz = [[schnitt, -halb], [-schnitt, halb]];
  const linie = (p, q, klasse) => `<path class="gerade ${klasse}" d="M${p.map(r1).join(" ")}L${q.map(r1).join(" ")}"/>`;
  const teile = [], linien = [], t = 112 / Math.sin(grad(mass)) > 155 ? 155 : 112 / Math.sin(grad(mass));
  kreuz.forEach(([, y], i) => {
    linien.push(linie(dreh([-150, y]), dreh([150, y]), "parallele"));
    const [nx, ny] = dreh([143, y - 11]);
    linien.push(schrift(nx, ny + 5, namen[i], "geradenname"));
  });
  linien.push(linie(dreh([Math.cos(grad(mass)) * t, -Math.sin(grad(mass)) * t]), dreh([-Math.cos(grad(mass)) * t, Math.sin(grad(mass)) * t]), ""));
  const grenzen = [0, mass, 180, 180 + mass, 360], texte = [];
  for (const w of winkel) {
    const [flaeche, text] = winkelfeld(dreh(kreuz[w.kreuzung]), grenzen[w.lage] + drehung, grenzen[w.lage + 1] + drehung, w.text, w.klasse);
    teile.push(flaeche);
    texte.push(text);
  }
  return svg(b, h, "winkelbild", `${namen[0]} und ${namen[1]} werden von einer Geraden geschnitten, markierte Winkel: ${winkel.map((w) => w.text).join(", ")}`,
    teile.join("") + linien.join("") + texte.join(""));
}

const schnittpunkt = (p, w1, q, w2) => {
  const a = [Math.cos(grad(w1)), Math.sin(grad(w1))], c = [Math.cos(grad(w2)), Math.sin(grad(w2))], n = a[0] * c[1] - a[1] * c[0];
  const s = ((q[0] - p[0]) * c[1] - (q[1] - p[1]) * c[0]) / n, r = ((q[0] - p[0]) * a[1] - (q[1] - p[1]) * a[0]) / n;
  return { s, r, ort: [p[0] + a[0] * s, p[1] + a[1] * s] };
};

// Eckpunkte eines Dreiecks oder Vierecks mit den angegebenen Innenwinkeln, Seite AB waagrecht
function eckpunkte(w) {
  const A = [0, 0], B = [1, 0];
  if (w.length === 3) return [A, B, schnittpunkt(A, w[0], B, 180 - w[1]).ort];
  let beste = null;
  for (let t = 0.1; t < 4; t *= 1.06) {
    const D = [Math.cos(grad(w[0])) * t, Math.sin(grad(w[0])) * t], c = schnittpunkt(B, 180 - w[1], D, 180 - w[1] - w[2]);
    if (c.s <= 0 || c.r <= 0) continue;
    const guete = Math.min(t, c.s, c.r, 1) / Math.max(t, c.s, c.r, 1);
    if (!beste || guete > beste.guete) beste = { guete, orte: [A, B, c.ort, D] };
  }
  return beste.orte;
}

// winkel: Innenwinkel in Grad, texte: Beschriftung je Innenwinkel oder null, klassen dazu,
// aussen: Beschriftung des Außenwinkels bei C, gleich: Seiten AC und BC sind gleich lang
export function figur({ winkel, texte, klassen = [], aussen = null, gleich = false }) {
  const roh = eckpunkte(winkel), xs = roh.map((p) => p[0]), ys = roh.map((p) => p[1]), rand = 30, oben = aussen ? 62 : rand;
  const f = Math.min(270 / (Math.max(...xs) - Math.min(...xs)), 200 / (Math.max(...ys) - Math.min(...ys)));
  const h = (Math.max(...ys) - Math.min(...ys)) * f + rand + oben, b = 330, links = (b - (Math.max(...xs) - Math.min(...xs)) * f) / 2;
  const orte = roh.map(([x, y]) => [links + (x - Math.min(...xs)) * f, h - rand - (y - Math.min(...ys)) * f]), n = orte.length;
  const richtung = (p, q) => (Math.atan2(p[1] - q[1], q[0] - p[0]) * 180) / Math.PI;
  const m = [0, 1].map((i) => orte.reduce((s, o) => s + o[i], 0) / n), flaechen = [], beschriftung = [];
  orte.forEach((o, i) => {
    const von = richtung(o, orte[(i + 1) % n]), l = Math.hypot(o[0] - m[0], o[1] - m[1]), d = aussen && i === 2 ? [-1, -0.35] : [(o[0] - m[0]) / l, (o[1] - m[1]) / l];
    beschriftung.push(schrift(o[0] + d[0] * 16, o[1] + d[1] * 16 + 5, "ABCD"[i], "name"));
    if (!texte[i]) return;
    const [flaeche, text] = winkelfeld(o, von, von + winkel[i], texte[i], klassen[i]);
    flaechen.push(flaeche);
    beschriftung.push(text);
  });
  if (aussen) {
    const [A, , C] = orte, w = richtung(A, C), [flaeche, text] = winkelfeld(C, w - 180 + winkel[2], w, aussen.text, aussen.klasse, 21);
    flaechen.push(flaeche, `<path class="hilfslinie" d="M${C.map(r1).join(" ")}L${r1(C[0] + Math.cos(grad(w)) * 50)} ${r1(C[1] - Math.sin(grad(w)) * 50)}"/>`);
    beschriftung.push(text);
  }
  const striche = gleich ? [0, 1].map((i) => {
    const [x, y] = [0, 1].map((k) => (orte[i][k] + orte[2][k]) / 2), w = grad(richtung(orte[i], orte[2]) + 90);
    return `<path class="gleichlang" d="M${r1(x - Math.cos(w) * 7)} ${r1(y + Math.sin(w) * 7)}L${r1(x + Math.cos(w) * 7)} ${r1(y - Math.sin(w) * 7)}"/>`;
  }).join("") : "";
  return svg(b, h, "winkelbild", `${n === 3 ? "Dreieck" : "Viereck"} ${"ABCD".slice(0, n)}, markierte Winkel: ${[...texte.filter(Boolean), ...(aussen ? [`Außenwinkel ${aussen.text}`] : [])].join(", ")}`,
    `${flaechen.join("")}<path class="umriss" d="M${orte.map((o) => o.map(r1).join(" ")).join("L")}Z"/>${striche}${beschriftung.join("")}`);
}
