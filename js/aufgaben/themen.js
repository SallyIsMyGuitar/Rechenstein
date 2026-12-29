// Ordnet jedem spielbaren Lernbereich seine Aufgabentypen zu. Schlüssel ist der Titel aus lehrplan.js.
import { lernbereiche } from "../lehrplan.js";
import { TYPEN as potenzen } from "./potenzen.js";
import { typenFuer as parallelverschiebung } from "./parallelverschiebung.js";
import { typenFuer as dreiecke } from "./dreiecke.js";
import { typenFuer as raumgeometrie } from "./raumgeometrie.js";
import { typenFuer as ortslinien } from "./ortslinien.js";
import { typenFuer as terme } from "./terme.js";
import { typenFuer as proportionalitaeten } from "./proportionalitaeten.js";
import { typenFuer as daten } from "./daten.js";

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
  Dreiecke: {
    typen: dreiecke,
    stufen: {
      1: "Dreiecke, leicht: Seiten und Winkel vergleichen, Kongruenzsätze erkennen.",
      2: "Dreiecke, mittel: Winkel berechnen, konstruieren und begründen.",
      3: "Dreiecke, schwer: mehrere Schritte, Beweise und Vermessen.",
    },
  },
  Raumgeometrie: {
    typen: raumgeometrie,
    stufen: {
      1: "Raumgeometrie, leicht: Lagen erkennen und Kanten im Schrägbild.",
      2: "Raumgeometrie, mittel: Winkel und Stützdreiecke finden.",
      3: "Raumgeometrie, schwer: Winkel berechnen und Schrägbilder beurteilen.",
    },
  },
  "Geometrische Ortslinien und Ortsbereiche": {
    typen: ortslinien,
    stufen: {
      1: "Geometrische Ortslinien und Ortsbereiche, leicht: Ortslinien erkennen und Punkte setzen.",
      2: "Geometrische Ortslinien und Ortsbereiche, mittel: Schreibweisen und Winkel am Kreis.",
      3: "Geometrische Ortslinien und Ortsbereiche, schwer: mehrere Bedingungen zugleich und mehrere Schritte.",
    },
  },
  "Terme, Gleichungen und Ungleichungen": {
    typen: terme,
    stufen: {
      1: "Terme, Gleichungen und Ungleichungen, leicht: Werte einsetzen und ein Umformungsschritt.",
      2: "Terme, Gleichungen und Ungleichungen, mittel: zusammenfassen und in mehreren Schritten lösen.",
      3: "Terme, Gleichungen und Ungleichungen, schwer: Klammern, Brüche und Sachaufgaben.",
    },
  },
  Proportionalitäten: {
    typen: proportionalitaeten,
    stufen: {
      1: "Proportionalitäten, leicht: Zuordnungen erkennen und mit ganzen Zahlen rechnen.",
      2: "Proportionalitäten, mittel: Dreisatz, Prozente und Graphen.",
      3: "Proportionalitäten, schwer: mehrere Schritte und Sachaufgaben.",
    },
  },
  "Auswertung von Daten": {
    typen: daten,
    stufen: {
      1: "Auswertung von Daten, leicht: Diagramme lesen und Kennwerte bestimmen.",
      2: "Auswertung von Daten, mittel: Kennwerte berechnen und vergleichen.",
      3: "Auswertung von Daten, schwer: fehlende Werte und irreführende Darstellungen.",
    },
  },
};

// Titel der spielbaren Lernbereiche einer Gruppe. Einige Titel gibt es auch in höheren Klassen, dort zählt nur fertig.
export const spielbar = (gruppe) => lernbereiche(7, gruppe).filter((t) => t.fertig).map((t) => t.titel);
export const stufentext = (titel, stufe) => THEMEN[titel].stufen[stufe];
export const typenVon = (titel, gruppe) => THEMEN[titel].typen(gruppe);
// Aufgabentypen zur Wahl im Menü. Alte oder beschädigte Spielstände landen bei den Potenzen.
export function typenZurWahl(wahl) {
  const titel = lernbereiche(wahl?.klasse ?? 7, wahl?.gruppe ?? "I")?.find((t) => t.nr === wahl?.thema && t.fertig)?.titel;
  return typenVon(titel in THEMEN ? titel : "Potenzen", wahl?.gruppe);
}
