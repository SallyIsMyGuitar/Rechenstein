// Vorgeladene Bilder. Was der Ladebildschirm nicht geladen hat, holt der Browser unter dem normalen Pfad.
const quellen = new Map();
// Jede Version holt ihre Dateien unter eigenen Adressen (?v=…), siehe werkzeuge/version.py. Sonst mischt der Browser nach einem Deploy alte und neue.
const VERSION = new URL(import.meta.url).search;

export const merken = (pfad, daten) => quellen.set(pfad, URL.createObjectURL(daten));
export const quelle = (pfad) => quellen.get(pfad) ?? pfad + VERSION;
export const hintergrund = (pfad) => `url("${quelle(pfad)}")`;
