import { KARTE } from "./karte.js";

// Gerda, ohne Darstellung: ihre Türme, ihre Burg und wie sie auf das Spieltempo antwortet.
// Ihre Türme heißen k1 bis k5, ihre Burg kb, die selbst gebauten Türme beginnen mit b.
export const GERDATUERME = [
  { id: "k1", name: "Turm Nord", start: ["wache"] },
  { id: "k2", name: "Turm Mitte", start: ["wache"] },
  { id: "k3", name: "Turm Süd", start: ["wache"] },
  { id: "k4", name: "Turm Nordost", start: ["wache", "werfer"] },
  { id: "k5", name: "Turm Südost", start: ["wache", "werfer"] },
].map((k) => ({ ...k, ort: KARTE.grenztuerme[k.id] }));
const BURGWACHE = 6, BURGWACHE_MIN = 2;
export const GERDABURG = { id: "kb", name: "Burg", ort: KARTE.gerdaburg, start: ["wache", "wache", "werfer", "wache", "werfer", "wache"] };
export const ZIELE = [...GERDATUERME, GERDABURG];
// Mit jedem Turm, den Gerda verliert, wird die Wache an ihrer Burg kleiner.
export const burgwache = (stand) => Math.max(BURGWACHE_MIN, BURGWACHE - GERDATUERME.filter((k) => stand.erobert[k.id]).length);
export const vonGerda = (id) => id.startsWith("k");

// Gerda zählt Züge statt Sekunden: Jeder Bau, jeder Ausbau und jede ausgebildete Einheit der Spielerin oder
// des Spielers ist ein Zug. Dazu passt sie ihre Stärke an die mittlere Zeit je Zug an, damit eine Partie
// bei schnellem und bei langsamem Rechnen ungefähr gleich lang dauert.
const TEMPO = [
  { bis: 42, verstaerkung: 3, ueberfall: 5, drei: 14 },         // drei: ab diesem Zug bis zu 3 Einheiten je Turm
  { bis: 68, verstaerkung: 4, ueberfall: 6, drei: Infinity },
  { bis: Infinity, verstaerkung: 7, ueberfall: 8, drei: Infinity },
];
const DREI_BIS = 24;                   // danach lässt Gerda nach, damit keine Partie festfährt
const UEBERFALL_AB = 10;
export const NACHSICHT = 2;
const ueberfallTruppe = (zuege) => (zuege < 20 ? ["wache"] : zuege < 30 ? ["wache", "werfer"] : ["wache", "wache", "werfer"]);

const zahl = (n, max) => (Number.isInteger(n) && n > 0 ? Math.min(n, max) : 0);

export function standLesen(alt) {
  const ja = (liste, ziele) => Object.fromEntries(ziele.filter((k) => liste?.[k.id] === true).map((k) => [k.id, true]));
  const erobert = ja(alt?.erobert, ZIELE), ausbau = ja(alt?.ausbau, GERDATUERME);
  for (const id of Object.keys(ausbau)) if (!erobert[id]) delete ausbau[id];
  return { erobert, ausbau, zuege: zahl(alt?.zuege, 1e6), nachsicht: zahl(alt?.nachsicht, NACHSICHT), sieg: Boolean(erobert.kb) };
}

export const platzImTurm = (ausgebaut) => (ausgebaut ? 5 : 3);
// Eigene und eroberte Türme
export const meineTuerme = (stand, eigene) => [...eigene, ...GERDATUERME.filter((k) => stand.erobert[k.id])];

// Zählt einen Zug (sekunden: bisherige Spielzeit) und liefert Gerdas Antworten:
// { art: "verstaerkt", turm, einheit } oder { art: "ueberfall", ziel, truppe }.
export function zugZaehlen(stand, sekunden, eigene, zufall = Math.random) {
  stand.zuege += 1;
  if (stand.sieg) return [];
  const tempo = TEMPO.find((t) => sekunden / stand.zuege < t.bis), antworten = [];
  const besetzung = (id, mein) => stand.einheiten.filter((e) => e.mein === mein && e.posten === id);
  if (stand.zuege % tempo.verstaerkung === 0) {
    // Zuerst hilft sie dort, wo gerade gekämpft wird oder ein Angriff unterwegs ist, dann am schwächsten Turm.
    const voll = stand.zuege >= tempo.drei && stand.zuege < DREI_BIS ? 3 : stand.zuege < 40 ? 2 : 1;
    const bedroht = (k) => (besetzung(k.id, true).length ? 1 : 0);
    const schwach = ZIELE.filter((k) => !stand.erobert[k.id] && besetzung(k.id, false).length < (k === GERDABURG ? burgwache(stand) : voll))
      .sort((a, b) => bedroht(b) - bedroht(a) || besetzung(a.id, false).length - besetzung(b.id, false).length)[0];
    // Nach einer Niederlage der Gegenseite lässt Gerda zwei Verstärkungen aus.
    if (stand.nachsicht) stand.nachsicht -= 1;
    else if (schwach) {
      const einheit = besetzung(schwach.id, false).some((e) => e.art === "werfer") ? "wache" : "werfer";
      antworten.push({ art: "verstaerkt", turm: schwach.id, einheit });
    }
  }
  if (!stand.nachsicht && stand.zuege >= UEBERFALL_AB && stand.zuege % tempo.ueberfall === 0) {
    const ziele = meineTuerme(stand, eigene).filter((t) => t.id.startsWith("k") || besetzung(t.id, true).length);
    // Meist sucht sie sich den Turm mit der kleinsten Besetzung aus, manchmal irgendeinen.
    const schwach = [...ziele].sort((a, b) => besetzung(a.id, true).length - besetzung(b.id, true).length)[0];
    const ziel = zufall() < 0.65 ? schwach : ziele[Math.floor(zufall() * ziele.length)];
    if (ziel) antworten.push({ art: "ueberfall", ziel: ziel.id, truppe: ueberfallTruppe(stand.zuege) });
  }
  return antworten;
}
