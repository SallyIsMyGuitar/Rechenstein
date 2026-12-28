// Wege über die Karte: um Wasser, Berge und Gebäude herum, am liebsten auf der Straße.
import { GELAENDE } from "./gelaende.js";

const { zelle: ZELLE, spalten: SPALTEN, zeilen: ZEILEN, tiefe: TIEFE, boden } = GELAENDE;
const AUFWAND = { 0: Infinity, 1: 4, 2: 1.25, 3: 1.25, 4: 1 };   // je Bodenart, siehe werkzeuge/karte.py
const HAUS = 9;                       // Aufschlag, wo ein Gebäude steht
const NACHBARN = [];
for (let dz = -1; dz <= 1; dz += 1) for (let ds = -1; ds <= 1; ds += 1) if (dz || ds) NACHBARN.push([ds, dz, Math.hypot(ds, dz / TIEFE)]);

const grenze = (wert, max) => Math.min(max, Math.max(0, Math.floor(wert / ZELLE)));
const nummer = ([x, y]) => grenze(y, ZEILEN - 1) * SPALTEN + grenze(x, SPALTEN - 1);
const punkt = (n) => [(n % SPALTEN + 0.5) * ZELLE, (Math.floor(n / SPALTEN) + 0.5) * ZELLE];

// Kleinster Eintrag zuerst
function halde() {
  const h = [];
  return {
    leer: () => !h.length,
    rein(e) {
      let i = h.push(e) - 1;
      while (i && h[(i - 1) >> 1][0] > e[0]) { h[i] = h[(i - 1) >> 1]; i = (i - 1) >> 1; }
      h[i] = e;
    },
    raus() {
      const oben = h[0], e = h.pop();
      if (!h.length) return oben;
      let i = 0;
      for (;;) {
        let k = 2 * i + 1;
        if (k >= h.length) break;
        if (k + 1 < h.length && h[k + 1][0] < h[k][0]) k += 1;
        if (h[k][0] >= e[0]) break;
        h[i] = h[k];
        i = k;
      }
      h[i] = e;
      return oben;
    },
  };
}

// Liefert die Punkte von a nach b, beide eingeschlossen. haeuser: Orte, um die der Weg einen Bogen macht.
export function wegSuchen(a, b, haeuser = []) {
  const start = nummer(a), ziel = nummer(b), belegt = new Set();
  for (const [x, y] of haeuser) {
    if ((x === a[0] && y === a[1]) || (x === b[0] && y === b[1])) continue;
    for (let dx = -50; dx <= 50; dx += ZELLE) for (const dy of [-36, -18, 0, 14]) belegt.add(nummer([x + dx, y + dy]));
  }
  const [zs, zz] = [ziel % SPALTEN, Math.floor(ziel / SPALTEN)];
  const luftlinie = (n) => Math.hypot(n % SPALTEN - zs, (Math.floor(n / SPALTEN) - zz) / TIEFE);
  const bisher = new Float64Array(SPALTEN * ZEILEN).fill(Infinity), vorher = new Int32Array(SPALTEN * ZEILEN).fill(-1);
  const offen = halde();
  bisher[start] = 0;
  offen.rein([luftlinie(start), start]);
  while (!offen.leer()) {
    const [, n] = offen.raus();
    if (n === ziel) break;
    const s = n % SPALTEN, z = (n - s) / SPALTEN;
    for (const [ds, dz, lang] of NACHBARN) {
      const s2 = s + ds, z2 = z + dz, m = z2 * SPALTEN + s2;
      if (s2 < 0 || z2 < 0 || s2 >= SPALTEN || z2 >= ZEILEN) continue;
      // Start und Ziel dürfen selbst auf gesperrtem Boden liegen, etwa am Fuß eines Turms.
      const nah = Math.max(Math.abs(s2 - zs), Math.abs(z2 - zz)) <= 3 || bisher[n] < 4;
      const kosten = (nah ? Math.min(6, AUFWAND[boden[m]]) : AUFWAND[boden[m]]) + (belegt.has(m) ? HAUS : 0);
      const neu = bisher[n] + lang * kosten;
      if (neu >= bisher[m]) continue;
      bisher[m] = neu;
      vorher[m] = n;
      offen.rein([neu + luftlinie(m), m]);
    }
  }
  if (vorher[ziel] < 0) return [[...a], [...b]];
  const punkte = [];
  for (let n = vorher[ziel]; n !== start && n >= 0; n = vorher[n]) punkte.unshift(punkt(n));
  return [[...a], ...glaetten([a, ...punkte, b]), [...b]];
}

// Nimmt dem Zellenweg die Treppen und lässt nur jeden dritten Punkt stehen.
function glaetten(p) {
  return p.map((_, i) => {
    const w = Math.min(3, i, p.length - 1 - i), teil = p.slice(i - w, i + w + 1);
    return [0, 1].map((k) => teil.reduce((s, q) => s + q[k], 0) / teil.length);
  }).filter((_, i) => i % 3 === 2 && i < p.length - 2);
}

// Der nächste Ort, an dem jemand stehen kann, höchstens fünf Zellen entfernt
export function begehbar([x, y]) {
  let best = null, weite = 5 * ZELLE;
  for (let dy = -100; dy <= 100; dy += ZELLE) {
    for (let dx = -100; dx <= 100; dx += ZELLE) {
      const p = [x + dx, y + dy], d = Math.hypot(dx, dy);
      if (p[0] < 40 || p[1] < 40 || p[0] > SPALTEN * ZELLE - 40 || p[1] > ZEILEN * ZELLE - 40) continue;
      if (d < weite && AUFWAND[boden[nummer(p)]] < 4) [best, weite] = [p, d];
    }
  }
  return best;
}
