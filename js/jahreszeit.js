// Sommer und Winter: eigene Karte und Bilder, eigene Wurfgeschosse, sonst dieselben Regeln.
export const JAHRESZEITEN = {
  sommer: {
    name: "Sommer", schlacht: "Wasserschlacht", geschosse: "nasse Schwämme",
    verloren: "Die gegnerische Truppe war stärker. Deine trocknet sich zu Hause ab.",
    vertrieben: "ist klatschnass und trocknet sich zu Hause ab",
  },
  winter: {
    name: "Winter", schlacht: "Schneeballschlacht", geschosse: "Schneebälle",
    verloren: "Die gegnerische Truppe war stärker. Deine wärmt sich zu Hause auf.",
    vertrieben: "ist eingeschneit und wärmt sich zu Hause auf",
  },
};

// Dezember bis Februar ist Winter, der Rest des Jahres zeigt die Sommerkarte.
export const jahreszeitHeute = (datum = new Date()) => ([11, 0, 1].includes(datum.getMonth()) ? "winter" : "sommer");
export const jahreszeitLesen = (wert) => (Object.hasOwn(JAHRESZEITEN, wert ?? "") ? wert : jahreszeitHeute());
