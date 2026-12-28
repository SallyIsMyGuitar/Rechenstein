// Regeln für das freie Bauen, ohne Darstellung: Wo ist Platz, und wie gut ist ein Ort für ein Gebäude?
import { GELAENDE } from "./gelaende.js";
import { abstand, weich } from "./gebiet.js";

const { zelle: ZELLE, spalten: SPALTEN, zeilen: ZEILEN } = GELAENDE;
const BAULAND = "3";
const TURMNAEHE = 12;                  // Einheiten, bis hierher ist der Weg zu Gerdas Turm kurz
export const TURMABSTAND = 9;          // so weit bleiben Türme beider Seiten auseinander, sonst stünden sich die Wachen im Dauerkampf gegenüber
const MINDESTLAND = 0.15;              // unter diesem eigenen Einfluss lässt Gerda niemanden bauen
const PLATZBEDARF = [128, 88];         // CSS-Pixel zwischen zwei Gebäuden, waagrecht und in die Tiefe

// quelle: Gelände oder Gebäude in der Nähe. Bis voll Einheiten gibt es 100 %, ab fern nur noch wenig.
const STANDORT = {
  holzfaeller: { quelle: "wald", voll: 3.5, fern: 13, wenig: 0.3 },
  steinbruch: { quelle: "fels", voll: 3, fern: 13, wenig: 0.3 },
  feld: { quelle: "wasser", voll: 3.5, fern: 15, wenig: 0.4 },
  muehle: { gebaeude: "feld", voll: 4.5, fern: 14, wenig: 0.3 },
  baeckerei: { gebaeude: "muehle", voll: 4.5, fern: 14, wenig: 0.3 },
};
// Mehrere Holzfäller im selben Wald und Steinbrüche am selben Fels teilen sich den Vorrat.
const TEILEN = { umkreis: 6, faktor: 0.75 };

const nummer = ([x, y]) => {
  const s = Math.floor(x / ZELLE), z = Math.floor(y / ZELLE);
  return s < 0 || z < 0 || s >= SPALTEN || z >= ZEILEN ? -1 : z * SPALTEN + s;
};
const mitte = (n) => [(n % SPALTEN + 0.5) * ZELLE, (Math.floor(n / SPALTEN) + 0.5) * ZELLE];
const naeheZu = (quelle, ort) => parseInt(GELAENDE[quelle][nummer(ort)] ?? "z", 36) / 2;

const zuNah = ([x, y], [a, b]) => ((x - a) / PLATZBEDARF[0]) ** 2 + ((y - b) / PLATZBEDARF[1]) ** 2 < 1;

// bauten: alle Gebäude auf der Karte. Die der Gegenseite tragen fremd: true, sie nehmen nur Platz weg.
// feinde: Orte, zu denen ein Turm Abstand halten muss.
// Warum lässt sich hier nicht bauen? null heißt: Hier ist Platz.
export function hindernis(ort, bauten, land, typ, feinde) {
  if (GELAENDE.boden[nummer(ort)] !== BAULAND) return "Hier ist kein Bauland.";
  if (land(ort) < MINDESTLAND) return "Hier ist der Einfluss des Nachbardorfs zu groß.";
  if (bauten.some((b) => zuNah(ort, b.ort))) return "Hier ist es zu eng.";
  if (typ === "turm" && feinde.some((z) => abstand(ort, z) < TURMABSTAND)) return "Hier ist es zu nah am Nachbardorf.";
  return null;
}

// Güte eines Orts ohne Gerdas Einfluss, 0 bis 1. eigene: die Nummer des Gebäudes, falls es schon steht.
function guete(typ, ort, alle, eigene) {
  const bauten = alle.filter((b) => !b.fremd);
  const s = STANDORT[typ];
  const andere = bauten.filter((b) => b.id !== eigene);
  const d = s.quelle ? naeheZu(s.quelle, ort) : Math.min(Infinity, ...andere.filter((b) => b.typ === s.gebaeude).map((b) => abstand(ort, b.ort)));
  const grund = 1 - (1 - s.wenig) * weich(s.voll, s.fern, d);
  if (typ !== "holzfaeller" && typ !== "steinbruch") return grund;
  // Nur ältere Nachbarn zählen, ein Neubau verschlechtert nichts Bestehendes.
  const stelle = bauten.findIndex((b) => b.id === eigene), aeltere = stelle < 0 ? bauten : bauten.slice(0, stelle);
  return grund * TEILEN.faktor ** aeltere.filter((b) => b.typ === typ && abstand(ort, b.ort) < TEILEN.umkreis).length;
}

// Ertrag eines Gebäudes, 0,1 bis 1. Wo Gerdas Einfluss wächst, sinkt er allmählich.
export const ertrag = (typ, ort, bauten, land, eigene) =>
  Math.max(0.1, guete(typ, ort, bauten, eigene) * (0.4 + 0.6 * weich(0, 0.75, land(ort))));

// Für Türme zählt, wie kurz der Weg zu Gerdas Türmen und Turmplätzen ist.
export const turmguete = (ort, ziele) => 1 - weich(TURMNAEHE - 1, TURMNAEHE + 7, Math.min(Infinity, ...ziele.map((z) => abstand(ort, z))));

// Eignung aller Zellen für ein Gebäude: { ort, wert, land } oder null, wo nichts gebaut werden kann.
export function eignung(typ, bauten, land, feinde, ziele = []) {
  return Array.from({ length: SPALTEN * ZEILEN }, (_, n) => {
    if (GELAENDE.boden[n] !== BAULAND) return null;
    const ort = mitte(n);
    if (hindernis(ort, bauten, land, typ, feinde)) return null;
    return { ort, land: land(ort), wert: typ === "turm" ? turmguete(ort, ziele) : ertrag(typ, ort, bauten, land) };
  });
}

// Der nächste freie Ort um einen getippten Punkt herum
export function naechsterOrt(ort, zellen, umkreis = 70) {
  if (zellen[nummer(ort)]) return ort;
  let best = null, weite = umkreis;
  for (const z of zellen) {
    const d = z ? Math.hypot(z.ort[0] - ort[0], z.ort[1] - ort[1]) : Infinity;
    if (d < weite) [best, weite] = [z.ort, d];
  }
  return best;
}

// Ein guter Ort in der Nähe von ort: Entfernung kostet, damit die Karte nicht unnötig weit springt.
export function empfehlung(zellen, ort) {
  const wert = (z) => z.wert - abstand(z.ort, ort) * 0.012;
  return zellen.reduce((best, z) => (z && (!best || wert(z) > wert(best)) ? z : best), null);
}
