// Ordnet jedem spielbaren Lernbereich seine Aufgabentypen zu. Schlüssel sind die Klasse und der Titel aus lehrplan.js.
import { GRUPPEN, KLASSEN, LEHRPLAN, lernbereiche } from "../lehrplan.js";
import { TYPEN as potenzen } from "./potenzen.js";
import { typenFuer as parallelverschiebung } from "./parallelverschiebung.js";
import { typenFuer as dreiecke } from "./dreiecke.js";
import { typenFuer as raumgeometrie } from "./raumgeometrie.js";
import { typenFuer as ortslinien } from "./ortslinien.js";
import { typenFuer as terme } from "./terme.js";
import { typenFuer as proportionalitaeten } from "./proportionalitaeten.js";
import { typenFuer as daten } from "./daten.js";
import { typenFuer as vierecke } from "./vierecke.js";
import { typenFuer as drehung } from "./drehung.js";
import { typenFuer as koerper8 } from "./koerper8.js";
import { typenFuer as terme8 } from "./terme8.js";
import { typenFuer as bruchterme } from "./bruchterme.js";
import { typenFuer as funktionen } from "./funktionen.js";
import { typenFuer as zufall } from "./zufall.js";
import { typenFuer as wurzeln } from "./wurzeln.js";
import { typenFuer as streckung } from "./streckung.js";
import { typenFuer as rechtwinklig } from "./rechtwinklig.js";
import { typenFuer as kreis } from "./kreis.js";
import { typenFuer as koerper9 } from "./koerper9.js";
import { typenFuer as lineare9 } from "./lineare9.js";
import { typenFuer as gleichungssysteme } from "./gleichungssysteme.js";
import { typenFuer as quadratisch } from "./quadratisch.js";
import { typenFuer as zufall9 } from "./zufall9.js";
import { typenFuer as trigonometrie } from "./trigonometrie.js";
import { typenFuer as abbildungen } from "./abbildungen.js";
import { typenFuer as potenzen10 } from "./potenzen10.js";
import { typenFuer as exponential } from "./exponential.js";
import { typenFuer as raum10 } from "./raum10.js";
import { typenFuer as quadratisch10 } from "./quadratisch10.js";
import { typenFuer as zufall10 } from "./zufall10.js";

const KLASSE7 = {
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

const bereich = (titel, typen, leicht, mittel, schwer) => [titel, { typen, stufen: { 1: `${titel}, leicht: ${leicht}`, 2: `${titel}, mittel: ${mittel}`, 3: `${titel}, schwer: ${schwer}` } }];
const KLASSE8 = Object.fromEntries([
  bereich("Vierecke", vierecke, "Vierecke erkennen, Winkel berechnen und Ecken setzen.", "Eigenschaften nutzen, konstruieren und mit Koordinaten rechnen.", "Aussagen prüfen, Fehler finden und Gleichungen aufstellen."),
  bereich("Drehung", drehung, "Drehungen am Gitter und Drehsymmetrie.", "um ein beliebiges Zentrum drehen und Vektoren nutzen.", "Zentrum, Winkel und Urpunkte bestimmen."),
  bereich("Dreiecke und Vierecke", vierecke, "Dreiecksungleichung, Kongruenzsätze und Vierecke erkennen.", "konstruieren, Winkel und Koordinaten berechnen.", "Fehler finden, Aussagen prüfen und mehrere Schritte."),
  ["Raumgeometrie", { typen: koerper8, stufen: {
    I: { 1: `Raumgeometrie, leicht: Symmetrie, Rotationskörper und Punkte im Raum erkennen.`, 2: `Raumgeometrie, mittel: Achsen zählen, Axialschnitte und Koordinaten berechnen.`, 3: `Raumgeometrie, schwer: Körper abbilden, zerlegen und im Raum bewegen.` },
    "II/III": { 1: `Raumgeometrie, leicht: Kanten im Schrägbild und Figuren in wahrer Größe.`, 2: `Raumgeometrie, mittel: wahre Längen und Stützdreiecke finden.`, 3: `Raumgeometrie, schwer: Schrägbilder beurteilen und Winkel berechnen.` },
  } }],
  bereich("Terme, Gleichungen und Ungleichungen", terme8, "Klammern auflösen und einfache Gleichungen.", "binomische Formeln, Extremwerte und Ungleichungen.", "mehrere Umformungen und Sachaufgaben."),
  bereich("Terme und Gleichungen", terme8, "Klammern auflösen und einfache Gleichungen.", "binomische Formeln, Extremwerte und Zahlenrätsel.", "mehrere Umformungen und Sachaufgaben."),
  bereich("Bruchterme und Bruchgleichungen", bruchterme, "Definitionsmenge und einfache Verhältnisse.", "Verhältnisgleichungen und Bruchgleichungen lösen.", "Klammern, leere Lösungsmengen und Sachaufgaben."),
  bereich("Funktionen", funktionen, "Funktionen erkennen, Werte ablesen und berechnen.", "Steigung, Nullstellen und Gleichungen bestimmen.", "Punkte und Geraden kombinieren, Sachaufgaben."),
  bereich("Daten und Zufall", zufall, "Ergebnisse zählen und Häufigkeiten ablesen.", "Baumdiagramme, Vierfeldertafeln und Ereignisse.", "Anteile vergleichen und Gewinnchancen beurteilen."),
]);
const KLASSE9 = Object.fromEntries([
  bereich("Reelle Zahlen", wurzeln, "Quadratwurzeln ziehen und Zahlen einordnen.", "Wurzelterme vereinfachen und zusammenfassen.", "mehrere Umformungen, Variablen und Gleichungen."),
  bereich("Zentrische Streckung", streckung, "Streckungsfaktor und Bildpunkte am Gitter.", "Strecken mit Strahlensatz und Ähnlichkeit berechnen.", "Flächeninhalte, mehrere Schritte und Sachaufgaben."),
  bereich("Rechtwinklige Dreiecke", rechtwinklig, "Hypotenuse und Katheten erkennen, einfache Längen.", "Pythagoras, Sinus, Kosinus und Tangens anwenden.", "Raumdiagonalen, Koordinaten und Sachaufgaben."),
  bereich("Kreis", kreis, "Umfang und Flächeninhalt als Vielfache von π.", "Kreisteile berechnen und runden.", "Formeln umstellen, Kreissegmente und Sachaufgaben."),
  bereich("Raumgeometrie", koerper9, "Netze, Volumen und Mantel mit einem Rechenschritt.", "Oberfläche und Volumen berechnen und runden.", "Formeln umstellen, zusammengesetzte Körper und Extremwerte."),
  bereich("Lineare Funktionen", lineare9, "Geraden ablesen, Punkte und Steigung prüfen.", "Gleichungen aufstellen, Achsenschnittpunkte und Orthogonalen.", "mehrere Schritte, Scharen und Flächeninhalte."),
  bereich("Systeme linearer Gleichungen", gleichungssysteme, "Lösungen ablesen und einfache Systeme lösen.", "erst umformen, dann lösen, Zahlenrätsel und Tarife.", "Parameter, Klammern, Mischungen und Bewegungen."),
  bereich("Quadratische Funktionen und quadratische Gleichungen", quadratisch, "Parabeln und Scheitel erkennen, einfache Gleichungen.", "quadratisch ergänzen, Lösungsformel und Diskriminante.", "Parabelscharen, Tangenten, Wurzelgleichungen und Extremwerte."),
  bereich("Daten und Zufall", zufall9, "Ereignisse, Laplace-Experimente und einfache Brüche.", "Wahrscheinlichkeiten berechnen und schätzen.", "Karten, zwei Würfel, Vergleiche und Rückschlüsse."),
]);
const KLASSE10 = Object.fromEntries([
  ["Trigonometrie", { typen: trigonometrie, stufen: {
    I: { 1: "Trigonometrie, leicht: Werte am Einheitskreis und einfache Dreiecke.", 2: "Trigonometrie, mittel: Sinussatz, Kosinussatz und Skalarprodukt.", 3: "Trigonometrie, schwer: trigonometrische Gleichungen, Additionstheoreme und mehrere Schritte." },
    "II/III": { 1: "Trigonometrie, leicht: Werte am Einheitskreis und einfache Dreiecke.", 2: "Trigonometrie, mittel: Sinussatz, Kosinussatz und Flächeninhalte.", 3: "Trigonometrie, schwer: Vermessen, Körper und mehrere Schritte." },
  } }],
  bereich("Abbildungen", abbildungen, "Bildpunkte berechnen und Matrizen erkennen.", "Drehungen und Spiegelungen mit Matrizen.", "Urpunkte, Verknüpfungen und Trägergraphen."),
  bereich("Potenzen und Potenzfunktionen", potenzen10, "Wurzeln als Potenzen und einfache Graphen.", "Potenzgesetze, Gleichungen und verschobene Graphen.", "Umkehrfunktionen und mehrere Schritte."),
  bereich("Exponentialfunktionen, Logarithmen und Logarithmusfunktionen", exponential, "Funktionswerte und Logarithmen im Kopf.", "Exponentialgleichungen und Wachstum.", "Logarithmensätze, Umkehrfunktionen und Sachaufgaben."),
  bereich("Exponentialfunktionen, Logarithmen", exponential, "Funktionswerte und Logarithmen im Kopf.", "Exponentialgleichungen und Wachstum.", "Zeiten berechnen, Gleichungen aufstellen und Sachaufgaben."),
  bereich("Raumgeometrie", raum10, "Volumen und Rotationskörper.", "Oberflächen und zusammengesetzte Körper.", "Maße zurückrechnen und Abhängigkeiten."),
  bereich("Quadratische Funktionen und quadratische Gleichungen", quadratisch10, "Scheitel ablesen und einfache Gleichungen.", "Formen umwandeln und Lösungsformel.", "Gleichungen bestimmen, Parameter und Extremwerte."),
  bereich("Daten und Zufall", zufall10, "Pfade im Baumdiagramm und Gegenereignisse.", "Pfadregeln mit und ohne Zurücklegen.", "mehrere Pfade, Sachaufgaben und Rückschlüsse."),
]);
const THEMEN = { 7: KLASSE7, 8: KLASSE8, 9: KLASSE9, 10: KLASSE10 };

// Klassen mit mindestens einem spielbaren Lernbereich
export const FERTIGE_KLASSEN = KLASSEN.filter((k) => GRUPPEN.some((g) => lernbereiche(k, g).some((t) => t.fertig)));
export const spielbar = (klasse, gruppe) => lernbereiche(klasse, gruppe).filter((t) => t.fertig).map((t) => t.titel);
export const stufentext = (klasse, gruppe, titel, stufe) => { const { stufen } = THEMEN[klasse][titel]; return (stufen[gruppe] ?? stufen)[stufe]; };
export const typenVon = (klasse, gruppe, titel) => THEMEN[klasse][titel].typen(gruppe);
// Aufgabentypen zur Wahl im Menü. Alte oder beschädigte Spielstände landen bei den Potenzen.
export function typenZurWahl(wahl) {
  const { klasse = 7, gruppe = "I", thema } = wahl ?? {}, titel = LEHRPLAN[klasse]?.[gruppe]?.find((t) => t.nr === thema && t.fertig)?.titel;
  return THEMEN[klasse]?.[titel] ? typenVon(klasse, gruppe, titel) : typenVon(7, "I", "Potenzen");
}
