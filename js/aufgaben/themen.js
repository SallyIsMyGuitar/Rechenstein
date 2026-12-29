// Ordnet jedem spielbaren Lernbereich seine Aufgabentypen zu. Schlüssel ist der Titel aus lehrplan.js.
import { lernbereiche } from "../lehrplan.js";
import { TYPEN as potenzen } from "./potenzen.js";
import { typenFuer as parallelverschiebung } from "./parallelverschiebung.js";

const THEMEN = {
  Potenzen: {
    typen: () => potenzen,
    stufen: {
      1: "Potenzen, leicht: ein Rechenschritt, kleine Exponenten.",
      2: "Potenzen, mittel: negative Exponenten und Potenzwerte.",
      3: "Potenzen, schwer: Variablen, Platzhalter und Sachaufgaben.",
    },
  },
  Parallelverschiebung: {
    typen: parallelverschiebung,
    stufen: {
      1: "Parallelverschiebung, leicht: Zeichnungen lesen und ein Rechenschritt.",
      2: "Parallelverschiebung, mittel: mit Koordinaten rechnen und Winkel begründen.",
      3: "Parallelverschiebung, schwer: Dezimalzahlen, Terme und mehrere Schritte.",
    },
  },
};

export const SPIELBAR = Object.keys(THEMEN);
export const stufentext = (titel, stufe) => THEMEN[titel].stufen[stufe];
export const typenVon = (titel, gruppe) => THEMEN[titel].typen(gruppe);
// Aufgabentypen zur Wahl im Menü. Alte oder beschädigte Spielstände landen bei den Potenzen.
export function typenZurWahl(wahl) {
  const titel = lernbereiche(wahl?.klasse ?? 7, wahl?.gruppe ?? "I")?.find((t) => t.nr === wahl?.thema)?.titel;
  return typenVon(titel in THEMEN ? titel : "Potenzen", wahl?.gruppe);
}
