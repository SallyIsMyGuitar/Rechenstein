// Sommer und Winter: eigene Karte und Bilder, eigene Wurfgeschosse, sonst dieselben Regeln.
export const JAHRESZEITEN = {
  sommer: {
    name: "Sommer", schlacht: "Wasserschlacht", geschosse: "nasse Schwämme",
    verloren: "Die gegnerische Truppe war stärker. Deine trocknet sich zu Hause ab.",
    vertrieben: "ist klatschnass und trocknet sich zu Hause ab",
  },
  winter: {
    // Im Menü ausgegraut: Felder, Mühle und Brot passen nicht zum Schnee. Angefangene Winterpartien laufen weiter.
    gesperrt: true,
    name: "Winter", schlacht: "Schneeballschlacht", geschosse: "Schneebälle",
    verloren: "Die gegnerische Truppe war stärker. Deine wärmt sich zu Hause auf.",
    vertrieben: "ist eingeschneit und wärmt sich zu Hause auf",
  },
};

export const jahreszeitLesen = (wert) => (Object.hasOwn(JAHRESZEITEN, wert ?? "") ? wert : "sommer");
