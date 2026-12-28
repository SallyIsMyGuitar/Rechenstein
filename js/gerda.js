import { KARTE } from "./karte.js";
import { NACHBARN, nachbarLesen } from "./nachbarn.js";

// Das Nachbardorf, hier Gerda genannt. Womit sich Gerda, Ferdl und Franzi unterscheiden, steht in nachbarn.js.
// Gerda, ohne Darstellung: ihre Turmplätze, ihre Burg und was sie als Nächstes vorhat. Sie beginnt wie die
// Spielerin oder der Spieler nur mit ihrer Burg. Ihr Dorf und ihre Vorräte stehen in gerdadorf.js.
// Ihre Türme heißen k1 bis k5, ihre Burg kb, ihre übrigen Gebäude beginnen mit g, die selbst gebauten Türme mit b.
export const GERDATUERME = [
  { id: "k1", name: "Turm Nord" },
  { id: "k2", name: "Turm Mitte" },
  { id: "k3", name: "Turm Süd" },
  { id: "k4", name: "Turm Nordost" },
  { id: "k5", name: "Turm Südost" },
].map((k) => ({ ...k, ort: KARTE.grenztuerme[k.id] }));
export const BURGWACHE_MIN = 2;
export const GERDABURG = { id: "kb", name: "Burg", ort: KARTE.gerdaburg };
export const ZIELE = [...GERDATUERME, GERDABURG];
// So viele Einheiten bildet Gerda höchstens für ihre Burg aus. Mit jedem Turm, den sie verliert, wird es eine weniger.
// geplant: so viele will sie im laufenden Schritt ihres Bauplans haben. Auch das sinkt, sonst brächten frühe Eroberungen nichts.
export const burgwache = (stand, geplant = NACHBARN[stand.nachbar].burgwache) => Math.max(BURGWACHE_MIN, geplant - GERDATUERME.filter((k) => stand.erobert[k.id]).length);
// Beute für jeden Turm, der zum ersten Mal erobert wird: genug für zwei neue Einheiten und einen Teil eines Ausbaus
export const BEUTE = { holz: 12, stein: 8, brot: 8 };
export const vonGerda = (id) => id.startsWith("k");

// Gerda handelt nach Zügen statt nach Sekunden: Jeder Bau, jeder Ausbau und jede ausgebildete Einheit der Spielerin
// oder des Spielers gibt ihr Guthaben, jede eigene Handlung kostet 1. Wer länger rechnet, gerät so nicht in Rückstand.
// Dazu passt sie sich an die mittlere Zeit je Zug an. Bezahlen muss sie alles aus ihren eigenen Vorräten.
const ANFANG = { bis: 14, jeZug: 1.2 };   // im Aufbau hält sie bei jedem Tempo gleich gut mit
const GUTHABEN_MAX = 4;
const MUEDE_AB = 28;                   // danach handelt Gerda nur noch halb so oft, damit keine Partie festfährt
export const NACHSICHT = 2;

const zahl = (n, max) => (Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0);

// nachbar: Schlüssel aus NACHBARN
export function standLesen(alt, nachbar) {
  const ja = (liste, ziele) => Object.fromEntries(ziele.filter((k) => liste?.[k.id] === true).map((k) => [k.id, true]));
  const erobert = ja(alt?.erobert, ZIELE), ausbau = ja(alt?.ausbau, GERDATUERME);
  for (const id of Object.keys(ausbau)) if (!erobert[id]) delete ausbau[id];
  // In älteren Spielständen standen alle Türme von Anfang an.
  const steht = alt && !alt.steht ? Object.fromEntries(GERDATUERME.map((k) => [k.id, true])) : { ...ja(alt?.steht, GERDATUERME), ...ja(erobert, GERDATUERME) };
  // Ohne Vermerk (ältere Spielstände) gilt die Beute eroberter Türme als schon verteilt.
  const beute = ja(alt?.beute ?? erobert, GERDATUERME);
  return { nachbar: nachbarLesen(nachbar), erobert, ausbau, steht, beute, zuege: Math.floor(zahl(alt?.zuege, 1e6)), guthaben: zahl(alt?.guthaben, GUTHABEN_MAX), nachsicht: Math.floor(zahl(alt?.nachsicht, NACHSICHT)), sieg: Boolean(erobert.kb) };
}

export const platzImTurm = (ausgebaut) => (ausgebaut ? 5 : 3);
// Eigene und eroberte Türme
export const meineTuerme = (stand, eigene) => [...eigene, ...GERDATUERME.filter((k) => stand.erobert[k.id])];
// Türme, die Gerda gebaut und nicht verloren hat
export const gerdasTuerme = (stand) => GERDATUERME.filter((k) => stand.steht[k.id] && !stand.erobert[k.id]);

const besetzung = (stand, id, mein) => stand.einheiten.filter((e) => e.mein === mein && e.posten === id);

// Zählt einen Zug (sekunden: bisherige Spielzeit). Liefert einen Überfall { ziel, einheiten } oder null.
export function zugZaehlen(stand, sekunden, eigene, zufall = Math.random) {
  stand.zuege += 1;
  if (stand.sieg) return null;
  const dorf = NACHBARN[stand.nachbar], tempo = dorf.tempo.find((t) => sekunden / stand.zuege < t.bis);
  const lohn = stand.zuege <= ANFANG.bis ? ANFANG.jeZug : stand.zuege < MUEDE_AB ? tempo.jeZug : tempo.jeZug / 2;
  // gerundet, damit aus 1 nicht 0,9999 wird
  stand.guthaben = Math.min(GUTHABEN_MAX, Math.round((stand.guthaben + lohn) * 1000) / 1000);
  if (stand.nachsicht || stand.zuege < dorf.ueberfallAb || stand.zuege % tempo.ueberfall) return null;
  // Für einen Überfall zieht Gerda Einheiten von ihrer Burg ab, mindestens eine bleibt immer dort.
  const wache = besetzung(stand, GERDABURG.id, false);
  if (wache.some((e) => e.kampf) || besetzung(stand, GERDABURG.id, true).length) return null;
  const einheiten = wache.filter((e) => e.daheim).slice(0, Math.max(0, Math.min(wache.length - dorf.bleibt, dorf.trupp.find(([bis]) => stand.zuege < bis)[1])));
  const ziele = meineTuerme(stand, eigene).filter((t) => vonGerda(t.id) || besetzung(stand, t.id, true).length);
  // Meist sucht sie sich den Turm mit der kleinsten Besetzung aus, manchmal irgendeinen.
  const schwach = [...ziele].sort((a, b) => besetzung(stand, a.id, true).length - besetzung(stand, b.id, true).length)[0];
  const ziel = zufall() < 0.65 ? schwach : ziele[Math.floor(zufall() * ziele.length)];
  return ziel && einheiten.length ? { ziel: ziel.id, einheiten } : null;
}

// Was hat Gerda als Nächstes vor? { typ } für ein Gebäude, { typ: "turm", id }, { ausbau: true } oder { einheit, posten }, sonst null.
// anzahl(typ): ihre Gebäude, bei "ausbau" die ausgebauten, frei(turm): Darf sie dort bauen?
export function vorhaben(stand, anzahl, frei) {
  const dorf = NACHBARN[stand.nachbar];
  const da = (id) => besetzung(stand, id, false).length, tuerme = gerdasTuerme(stand);
  const ausbilden = (id) => {
    const wache = besetzung(stand, id, false), nah = wache.filter((e) => e.art === "wache").length;
    return { einheit: nah > wache.length * dorf.nah ? "werfer" : "wache", posten: id };
  };
  // Zuerst hilft sie dort, wo gerade gekämpft wird oder ein Angriff unterwegs ist.
  const voll = (id) => (id === GERDABURG.id ? burgwache(stand) : stand.zuege < MUEDE_AB ? 2 : 1);
  const bedroht = [GERDABURG, ...tuerme].find((k) => besetzung(stand, k.id, true).length && da(k.id) < voll(k.id));
  if (bedroht && anzahl("baeckerei")) return ausbilden(bedroht.id);
  for (const [was, n] of dorf.plan.flatMap((p) => Object.entries(p))) {
    if (was === "burg") {
      if (da(GERDABURG.id) < burgwache(stand, n)) return ausbilden(GERDABURG.id);
    } else if (was === "posten") {
      const schwach = tuerme.filter((k) => da(k.id) < Math.min(n, voll(k.id))).sort((a, b) => da(a.id) - da(b.id))[0];
      if (schwach) return ausbilden(schwach.id);
    } else if (was === "tuerme") {
      // Verlorene Türme zählen mit, sonst käme nie ein Ende.
      if (Object.keys(stand.steht).length >= n || stand.zuege >= MUEDE_AB) continue;
      const id = dorf.turmfolge.find((k) => !stand.steht[k] && frei(GERDATUERME.find((t) => t.id === k)));
      if (id) return { typ: "turm", id };
    } else if (anzahl(was) < n) return was === "ausbau" ? { ausbau: true } : { typ: was };
  }
  return null;
}
