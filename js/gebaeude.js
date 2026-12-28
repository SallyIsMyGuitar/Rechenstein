// Gebäude des Spiels. platz: passende Art von Bauplatz, rauch: Schornsteine ab Bodenpunkt in CSS-Pixeln.
export const PLATZARTEN = { wald: "Waldrand", fels: "Felswand", wiese: "Wiese", grenze: "Grenzufer" };

export const GEBAEUDE = {
  holzfaeller: { name: "Holzfäller", platz: "wald", tier: "biber", rauch: [[-33, -104]], text: "Biber fällen die Bäume am Waldrand und tragen das Holz ins Dorf." },
  steinbruch: { name: "Steinbruch", platz: "fels", tier: "maulwurf", rauch: [], text: "Maulwürfe brechen Stein aus der Felswand." },
  feld: { name: "Feld", platz: "wiese", tier: "hamster", rauch: [], text: "Hamster ernten das Korn. Ein Feld versorgt eine Bäckerei, mit Ausbau zwei." },
  muehle: { name: "Mühle", platz: "wiese", tier: "hamster", rauch: [], text: "Die Mühle mahlt das Korn. Sie versorgt zwei Bäckereien, mit Ausbau vier." },
  baeckerei: { name: "Bäckerei", platz: "wiese", tier: "hamster", rauch: [[-38, -106], [62, -22]], text: "Hamster backen Brot. Dafür braucht jede Bäckerei Korn von einem Feld und Mehl aus der Mühle." },
  turm: { name: "Turm", platz: "grenze", tier: null, rauch: [], text: "Von hier verteidigen deine Wachen die Grenze. Platz für drei Wachen, mit Ausbau für fünf." },
};
