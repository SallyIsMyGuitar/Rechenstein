// Lernbereiche laut LehrplanPLUS Realschule Bayern, Mathematik.
// Abgerufen am 28.12.2026 von www.lehrplanplus.bayern.de, Klassen 8 bis 10 am 30.12.2026 erneut abgeglichen
// Muster: /fachlehrplan/realschule/{klasse}/mathematik/{wpfg1|wpfg2-3}
// fertig: true macht ein Thema spielbar, alle anderen zeigt das Menü als "In Arbeit".

export const KLASSEN = [7, 8, 9, 10];
export const GRUPPEN = ["I", "II/III"];

export const LEHRPLAN = {
  7: {
    "I": [
      { nr: 1, titel: "Potenzen", stunden: 10, fertig: true },
      { nr: 2, titel: "Parallelverschiebung", stunden: 23, fertig: true },
      { nr: 3, titel: "Dreiecke", stunden: 14, fertig: true },
      { nr: 4, titel: "Raumgeometrie", stunden: 10, fertig: true },
      { nr: 5, titel: "Geometrische Ortslinien und Ortsbereiche", stunden: 12, fertig: true },
      { nr: 6, titel: "Terme, Gleichungen und Ungleichungen", stunden: 22, fertig: true },
      { nr: 7, titel: "Proportionalitäten", stunden: 12, fertig: true },
      { nr: 8, titel: "Auswertung von Daten", stunden: 9, fertig: true },
    ],
    "II/III": [
      { nr: 1, titel: "Potenzen", stunden: 10, fertig: true },
      { nr: 2, titel: "Parallelverschiebung", stunden: 21, fertig: true },
      { nr: 3, titel: "Geometrische Ortslinien und Ortsbereiche", stunden: 10, fertig: true },
      { nr: 4, titel: "Terme, Gleichungen und Ungleichungen", stunden: 22, fertig: true },
      { nr: 5, titel: "Proportionalitäten", stunden: 12, fertig: true },
      { nr: 6, titel: "Auswertung von Daten", stunden: 9, fertig: true },
    ],
  },
  8: {
    "I": [
      { nr: 1, titel: "Vierecke", stunden: 12, fertig: true },
      { nr: 2, titel: "Drehung", stunden: 6, fertig: true },
      { nr: 3, titel: "Raumgeometrie", stunden: 13, fertig: true },
      { nr: 4, titel: "Terme, Gleichungen und Ungleichungen", stunden: 40, fertig: true },
      { nr: 5, titel: "Bruchterme und Bruchgleichungen", stunden: 7, fertig: true },
      { nr: 6, titel: "Funktionen", stunden: 26, fertig: true },
      { nr: 7, titel: "Daten und Zufall", stunden: 8, fertig: true },
    ],
    "II/III": [
      { nr: 1, titel: "Dreiecke und Vierecke", stunden: 16, fertig: true },
      { nr: 2, titel: "Raumgeometrie", stunden: 7, fertig: true },
      { nr: 3, titel: "Terme und Gleichungen", stunden: 40, fertig: true },
      { nr: 4, titel: "Bruchterme und Bruchgleichungen", stunden: 5, fertig: true },
      { nr: 5, titel: "Funktionen", stunden: 8, fertig: true },
      { nr: 6, titel: "Daten und Zufall", stunden: 8, fertig: true },
    ],
  },
  9: {
    "I": [
      { nr: 1, titel: "Reelle Zahlen", stunden: 10, fertig: true },
      { nr: 2, titel: "Zentrische Streckung", stunden: 17, fertig: true },
      { nr: 3, titel: "Rechtwinklige Dreiecke", stunden: 20, fertig: true },
      { nr: 4, titel: "Kreis", stunden: 10, fertig: true },
      { nr: 5, titel: "Raumgeometrie", stunden: 20, fertig: true },
      { nr: 6, titel: "Systeme linearer Gleichungen", stunden: 12, fertig: true },
      { nr: 7, titel: "Quadratische Funktionen und quadratische Gleichungen", stunden: 42, fertig: true },
      { nr: 8, titel: "Daten und Zufall", stunden: 9, fertig: true },
    ],
    "II/III": [
      { nr: 1, titel: "Reelle Zahlen", stunden: 7, fertig: true },
      { nr: 2, titel: "Zentrische Streckung", stunden: 13, fertig: true },
      { nr: 3, titel: "Rechtwinklige Dreiecke", stunden: 20, fertig: true },
      { nr: 4, titel: "Kreis", stunden: 10, fertig: true },
      { nr: 5, titel: "Lineare Funktionen", stunden: 15, fertig: true },
      { nr: 6, titel: "Systeme linearer Gleichungen", stunden: 10, fertig: true },
      { nr: 7, titel: "Daten und Zufall", stunden: 9, fertig: true },
    ],
  },
  10: {
    "I": [
      { nr: 1, titel: "Trigonometrie", stunden: 42, fertig: true },
      { nr: 2, titel: "Abbildungen", stunden: 30, fertig: true },
      { nr: 3, titel: "Potenzen und Potenzfunktionen", stunden: 16, fertig: true },
      { nr: 4, titel: "Exponentialfunktionen, Logarithmen und Logarithmusfunktionen", stunden: 22, fertig: true },
      { nr: 5, titel: "Daten und Zufall", stunden: 10, fertig: true },
    ],
    "II/III": [
      { nr: 1, titel: "Trigonometrie", stunden: 21, fertig: true },
      { nr: 2, titel: "Raumgeometrie", stunden: 20, fertig: true },
      { nr: 3, titel: "Exponentialfunktionen, Logarithmen", stunden: 10, fertig: true },
      { nr: 4, titel: "Quadratische Funktionen und quadratische Gleichungen", stunden: 35, fertig: true },
      { nr: 5, titel: "Daten und Zufall", stunden: 10, fertig: true },
    ],
  },
};

export function lernbereiche(klasse, gruppe) {
  return LEHRPLAN[klasse][gruppe];
}
