// Die drei Nachbardörfer. Alle nutzen dieselbe Karte, dieselben Kosten und dieselben Kampfregeln, aber jedes spielt anders.
// Im übrigen Code steht "gerda" aus der Zeit der ersten Gegnerin für das gerade gewählte Nachbardorf, auch im Spielstand.
//
// art: Beschreibung im Menü, anfang: Meldung beim ersten Bau, sieg: Text am Ende
// tempo: Guthaben je Zug der Gegenseite und Abstand der Überfälle in Zügen, je nach mittlerer Zeit je Zug (bis, in Sekunden)
// burgwache: so viele Einheiten will das Dorf höchstens an der Burg haben
// ueberfallAb: erster möglicher Überfall in Zügen, trupp: [bis Zug, Einheiten] je Überfall, bleibt: so viele hüten dabei die Burg
// nah: angestrebter Anteil der Widder, turmfolge: Reihenfolge der Türme
// plan: Vorhaben der Reihe nach, das erste noch offene ist an der Reihe. posten: Einheiten je Turm, burg: Einheiten an der Burg,
// tuerme: Zahl der Türme, ausbau: Zahl der ausgebauten Gebäude, sonst Zahl der Gebäude dieser Art

const GRUNDSTOCK = [{ holzfaeller: 1 }, { steinbruch: 1 }, { feld: 1 }, { muehle: 1 }, { baeckerei: 1 }];

export const NACHBARN = {
  gerda: {
    name: "Gemütliche Gerda", kurz: "Gerda", wes: "Gerdas",
    art: "Gerda lässt es ruhig angehen. Gut für die erste Partie.",
    anfang: "Auch Gerda fängt an zu bauen",
    sieg: "Gerda gratuliert und lädt zu Brot und Suppe ein.",
    tempo: [{ bis: 42, jeZug: 1.05, ueberfall: 6 }, { bis: 68, jeZug: 0.9, ueberfall: 7 }, { bis: Infinity, jeZug: 0.7, ueberfall: 9 }],
    burgwache: 7, ueberfallAb: 14, trupp: [[24, 1], [34, 2], [Infinity, 3]], bleibt: 1, nah: 0.5,
    turmfolge: ["k2", "k4", "k1", "k3", "k5"],
    plan: [
      ...GRUNDSTOCK,
      { burg: 4 }, { tuerme: 1 }, { posten: 1 }, { tuerme: 2 }, { posten: 1 }, { holzfaeller: 2 }, { burg: 5 }, { tuerme: 3 }, { posten: 1 },
      { feld: 2 }, { baeckerei: 2 }, { posten: 2 }, { tuerme: 4 }, { posten: 2 }, { burg: 7 }, { tuerme: 5 }, { posten: 2 },
    ],
  },
  ferdl: {
    name: "Fleißiger Ferdl", kurz: "Ferdl", wes: "Ferdls",
    art: "Ferdl baut schnell und viel. Seine Türme und seine Burg sind gut bewacht.",
    anfang: "Ferdl hat schon den Hammer in der Hand und baut",
    sieg: "Ferdl gratuliert und will sofort wissen, wie du deine Türme gebaut hast.",
    tempo: [{ bis: 42, jeZug: 1.3, ueberfall: 12 }, { bis: 68, jeZug: 1.15, ueberfall: 14 }, { bis: Infinity, jeZug: 0.9, ueberfall: 16 }],
    burgwache: 8, ueberfallAb: 20, trupp: [[34, 1], [Infinity, 2]], bleibt: 3, nah: 0.5,
    turmfolge: ["k2", "k1", "k3", "k4", "k5"],
    plan: [
      ...GRUNDSTOCK,
      { holzfaeller: 2 }, { burg: 4 }, { tuerme: 1 }, { posten: 1 }, { steinbruch: 2 }, { ausbau: 1 }, { tuerme: 2 }, { posten: 1 }, { burg: 5 }, { tuerme: 3 }, { posten: 1 },
      { ausbau: 2 }, { feld: 2 }, { baeckerei: 2 }, { posten: 2 }, { tuerme: 4 }, { posten: 2 }, { burg: 7 }, { ausbau: 4 }, { tuerme: 5 }, { posten: 2 }, { burg: 8 }, { ausbau: 7 },
    ],
  },
  franzi: {
    name: "Freche Franzi", kurz: "Franzi", wes: "Franzis",
    art: "Franzi überfällt dich früh und oft. Dafür ist ihre Burg schwächer bewacht.",
    anfang: "Franzi hat dein Dorf schon entdeckt und baut",
    sieg: "Franzi gratuliert und verspricht, dich eine Woche lang nicht zu ärgern.",
    tempo: [{ bis: 42, jeZug: 1.15, ueberfall: 3 }, { bis: 68, jeZug: 1, ueberfall: 4 }, { bis: Infinity, jeZug: 0.8, ueberfall: 5 }],
    burgwache: 6, ueberfallAb: 9, trupp: [[16, 1], [24, 2], [Infinity, 3]], bleibt: 2, nah: 0.34,
    turmfolge: ["k2", "k3", "k1", "k5", "k4"],
    plan: [
      ...GRUNDSTOCK,
      { burg: 4 }, { tuerme: 1 }, { posten: 1 }, { burg: 5 }, { tuerme: 2 }, { posten: 1 }, { holzfaeller: 2 }, { burg: 6 },
      { feld: 2 }, { baeckerei: 2 }, { tuerme: 3 }, { posten: 1 }, { tuerme: 4 }, { posten: 1 },
    ],
  },
};

export const nachbarLesen = (wert) => (Object.hasOwn(NACHBARN, wert ?? "") ? wert : "gerda");
