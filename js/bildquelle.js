// Vorgeladene Bilder. Was der Ladebildschirm nicht geladen hat, holt der Browser unter dem normalen Pfad.
const quellen = new Map();

export const merken = (pfad, daten) => quellen.set(pfad, URL.createObjectURL(daten));
export const quelle = (pfad) => quellen.get(pfad) ?? pfad;
export const hintergrund = (pfad) => `url("${quelle(pfad)}")`;
