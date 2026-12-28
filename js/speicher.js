// Spielstand nur im Browser. Der Präfix trennt ihn von anderen Seiten derselben Adresse.
const PRAEFIX = "rechenstein.";

export function laden(name, ersatz) {
  try {
    const text = localStorage.getItem(PRAEFIX + name);
    return text === null ? ersatz : JSON.parse(text);
  } catch {
    return ersatz;
  }
}

export function speichern(name, wert) {
  try {
    localStorage.setItem(PRAEFIX + name, JSON.stringify(wert));
  } catch {
    // Privater Modus oder voller Speicher: Das Spiel läuft ohne Speichern weiter.
  }
}
