// Gebäude des Spiels. standort: wo es am meisten bringt, rauch: Schornsteine ab Bodenpunkt in CSS-Pixeln.

export const GEBAEUDE = {
  holzfaeller: { name: "Holzfäller", standort: "nah am Wald", tier: "biber", rauch: [[-36, -113]], text: "Biber fällen die Bäume am Waldrand und tragen das Holz ins Dorf." },
  steinbruch: { name: "Steinbruch", standort: "nah am Fels", tier: "maulwurf", rauch: [], text: "Maulwürfe brechen Stein aus der Felswand." },
  feld: { name: "Feld", standort: "nah am Wasser", tier: "hamster", rauch: [], text: "Hamster ernten das Korn. Ein Feld versorgt eine Bäckerei, mit Ausbau zwei." },
  muehle: { name: "Mühle", standort: "nah am Feld", tier: "hamster", rauch: [], text: "Die Mühle mahlt das Korn. Sie versorgt zwei Bäckereien, mit Ausbau vier." },
  baeckerei: { name: "Bäckerei", standort: "nah an der Mühle", tier: "hamster", rauch: [[-38, -121], [62, -22]], text: "Hamster backen Brot. Dafür braucht jede Bäckerei Korn von einem Feld und Mehl aus der Mühle." },
  turm: { name: "Turm", standort: "nah am Gegner", tier: null, rauch: [], text: "Ein Turm vergrößert dein Gebiet und schützt es. Hier bildest du Truppen aus, Platz ist für drei, mit Ausbau für fünf." },
};
