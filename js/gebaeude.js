// Gebäude des Spiels. ton: Farbe der Karte in der Bauleiste. standort: wo es am meisten bringt, rauch: Schornsteine ab Bodenpunkt in CSS-Pixeln.

export const GEBAEUDE = {
  holzfaeller: { ton: "#7fcf7a", name: "Holzfäller", standort: "nah am Wald", tier: "biber", rauch: [[-29, -126]], text: "Biber fällen die Bäume am Waldrand und tragen das Holz ins Dorf." },
  steinbruch: { ton: "#b9b5e8", name: "Steinbruch", standort: "nah am Fels", tier: "maulwurf", rauch: [], text: "Maulwürfe brechen Stein aus der Felswand." },
  feld: { ton: "#ffdc6b", name: "Feld", standort: "nah am Wasser", tier: "hamster", rauch: [], text: "Hamster ernten das Korn. Ein Feld versorgt eine Bäckerei, mit Ausbau zwei." },
  muehle: { ton: "#ffab9a", name: "Mühle", standort: "nah am Feld", tier: "hamster", rauch: [], text: "Die Mühle mahlt das Korn. Sie versorgt zwei Bäckereien, mit Ausbau vier." },
  baeckerei: { ton: "#ffbd6b", name: "Bäckerei", standort: "nah an der Mühle", tier: "hamster", rauch: [[-45, -119], [64, -42]], text: "Hamster backen Brot. Dafür braucht jede Bäckerei Korn von einem Feld und Mehl aus der Mühle." },
  turm: { ton: "#8fcdf2", name: "Turm", standort: "nah an Gerda", tier: null, rauch: [], text: "Ein Turm vergrößert dein Gebiet und schützt es. Hier bildest du Truppen aus, Platz ist für drei, mit Ausbau für fünf." },
};
