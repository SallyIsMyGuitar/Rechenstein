// Wie stark gehört ein Ort mir? Burg und Türme strahlen in ihre Umgebung aus, dazwischen gehen
// der eigene Einfluss und der von Gerda fließend ineinander über. Eine feste Grenze gibt es nicht.
import { KARTE } from "./karte.js";
import { GELAENDE } from "./gelaende.js";

const REICHWEITE = { burg: 4, turm: 1.8 };   // eine Burg wirkt gut doppelt so weit wie ein Turm
const UEBERGANG = [0.3, 0.62];             // Gerdas Anteil an der Nähe: darunter ganz ihr Land, darüber ganz meins

// Abstand zweier Kartenpunkte in Einheiten, ohne die Stauchung der Schrägansicht
export const abstand = ([x, y], [a, b]) => Math.hypot(x - a, (y - b) / GELAENDE.tiefe) / GELAENDE.einheit;
export function weich(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// meine, ihre: Orte der Türme. Liefert eine Funktion ort => 0 (Gerdas Land) bis 1 (mein Land).
// Mit fuerGerda gilt dasselbe aus ihrer Sicht.
export function einfluss(meine, ihre, fuerGerda = false) {
  const [hier, dort] = fuerGerda ? [KARTE.gerda, KARTE.burg] : [KARTE.burg, KARTE.gerda];
  const naehe = (burg, tuerme, ort) =>
    Math.min(abstand(ort, burg) / REICHWEITE.burg, ...tuerme.map((t) => abstand(ort, t) / REICHWEITE.turm));
  return (ort) => {
    const ich = naehe(hier, meine, ort), sie = naehe(dort, ihre, ort);
    return weich(...UEBERGANG, sie / (ich + sie || 1));
  };
}
