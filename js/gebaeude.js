// Gebäude des Spiels. platz: passende Art von Bauplatz, rauch: Schornsteine ab Bodenpunkt in CSS-Pixeln.
export const PLATZARTEN = { wald: "Waldrand", fels: "Felswand", wiese: "Wiese", grenze: "Grenzufer" };

export const GEBAEUDE = {
  holzfaeller: { name: "Holzfäller", platz: "wald", tier: "biber", rauch: [[-33, -104]], text: "Biber fällen die Bäume am Waldrand und tragen das Holz ins Dorf." },
  steinbruch: { name: "Steinbruch", platz: "fels", tier: "maulwurf", rauch: [], text: "Maulwürfe brechen Stein aus der Felswand." },
  feld: { name: "Feld", platz: "wiese", tier: "hamster", rauch: [], text: "Hamster ernten das Korn für die Mühle." },
  muehle: { name: "Mühle", platz: "wiese", tier: "hamster", rauch: [], text: "Die Mühle mahlt das Korn zu Mehl für die Bäckerei." },
  baeckerei: { name: "Bäckerei", platz: "wiese", tier: "hamster", rauch: [[-38, -106], [62, -22]], text: "Hamster backen Brot. Dafür braucht es Feld und Mühle." },
  turm: { name: "Turm", platz: "grenze", tier: null, rauch: [], text: "Der Turm sichert das Ufer an der Grenze zum Nachbardorf." },
};
