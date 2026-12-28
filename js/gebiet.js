// Wem gehört welches Land? Burg und Türme beanspruchen ihre Umgebung, eine Burg mehr als ein Turm.
import { KARTE } from "./karte.js";

const TIEFE = 0.669;          // die Schrägansicht staucht Abstände nach hinten
const EINFLUSS = { burg: 4, turm: 1 };   // eine Burg beansprucht viermal so weit entferntes Land wie ein Turm
const RASTER = 20, ABSTAND = 78;   // CSS-Pixel: Zellen der Grenzsuche, Abstand der Grenzsteine

// meine, ihre: Orte der Türme
export function gebiete(meine, ihre) {
  const quelle = ([x, y], r) => [x, y, r];
  const ich = [quelle(KARTE.burg, EINFLUSS.burg), ...meine.map((o) => quelle(o, EINFLUSS.turm))];
  const sie = [quelle(KARTE.gerda, EINFLUSS.burg), ...ihre.map((o) => quelle(o, EINFLUSS.turm))];
  const naehe = (liste, x, y) => Math.min(...liste.map(([a, b, r]) => Math.hypot(x - a, (y - b) / TIEFE) / r));
  // Unter 0 gehört der Punkt mir, sonst Gerda.
  const wert = (x, y) => naehe(ich, x, y) - naehe(sie, x, y);
  return { wert, meins: (x, y) => wert(x, y) < 0 };
}

// Seen, Berge, Wälder und Meer
const gesperrt = (x, y) => KARTE.gesperrt.some(([a, b, rx, ry]) => ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 < 1.35)
  || y > KARTE.kueste[Math.max(0, Math.min(KARTE.kueste.length - 1, Math.round(x / KARTE.kuestenschritt)))];

// Orte für Grenzsteine entlang der Linie, ungefähr im gleichen Abstand
export function grenzlinie({ wert }) {
  const punkte = [];
  for (let y = RASTER; y < KARTE.hoehe - 40; y += RASTER) {
    for (let x = RASTER; x < KARTE.breite - RASTER; x += RASTER) {
      const w = wert(x, y);
      for (const [dx, dy] of [[RASTER, 0], [0, RASTER]]) {
        const v = wert(x + dx, y + dy);
        if ((w < 0) !== (v < 0)) {
          const t = w / (w - v);
          punkte.push([x + dx * t, y + dy * t]);
        }
      }
    }
  }
  const steine = [];
  for (const [x, y] of punkte) {
    if (!gesperrt(x, y) && steine.every(([a, b]) => Math.hypot(x - a, (y - b) / TIEFE) > ABSTAND)) steine.push([x, y]);
  }
  return steine;
}
