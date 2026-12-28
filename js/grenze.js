import { KARTE } from "./karte.js";
import { inReichweite } from "./bauland.js";

// Regeln zwischen den Dörfern, ohne Darstellung: Türme, Wachen, Schneeball- oder Wasserschlacht und Gerdas Züge.
// k1 bis k3 sind Gerdas Türme. eigene steht für die selbst gebauten Türme [{ id, ort }], ihre Nummern beginnen mit b.
export const GERDATUERME = ["k1", "k2", "k3"].map((id) => ({ id, ort: KARTE.grenztuerme[id] }));
export const vonGerda = (id) => id.startsWith("k");
export const TURMNAMEN = { k1: "Gerdas Turm Nord", k2: "Gerdas Turm Mitte", k3: "Gerdas Turm Süd" };

export const WACHENKOSTEN = { holz: 4, brot: 8 };
export const TREFFER = 3;          // so viele Treffer hält eine Wache aus
const TREFFERCHANCE = 0.5;
export const WURFPAUSE = [1.9, 2.9];  // Sekunden zwischen zwei Würfen einer Wache
export const VORWARNUNG = 20;      // Sekunden zwischen Gerdas Ankündigung und ihrem Angriff

// Gerda zählt Züge statt Sekunden: Jeder Bau, jeder Ausbau und jede Wache der Spielerin oder des
// Spielers ist ein Zug. Dazu passt sie ihre Stärke an die mittlere Zeit je Zug an, damit eine Partie
// bei schnellem und bei langsamem Rechnen ungefähr gleich lang dauert.
const TEMPO = [
  { bis: 48, verstaerkung: 2, ueberfall: 4, drei: 8 },
  { bis: 68, verstaerkung: 4, ueberfall: 5, drei: 16 },
  { bis: Infinity, verstaerkung: 7, ueberfall: 8, drei: 24 },   // drei: ab diesem Zug bis zu 3 Wachen je Turm
];
const UEBERFALL_AB = 10;
const ueberfallStaerke = (zuege) => (zuege < 20 ? 1 : 2);

const zahl = (n, max) => (Number.isInteger(n) && n > 0 ? Math.min(n, max) : 0);

export function standLesen(alt, eigene) {
  const erobert = Object.fromEntries(GERDATUERME.filter((k) => alt?.erobert?.[k.id] === true).map((k) => [k.id, true]));
  const wachen = {};
  for (const { id } of eigene) wachen[id] = zahl(alt?.wachen?.[id], 5);
  for (const k of GERDATUERME) wachen[k.id] = alt?.wachen ? zahl(alt.wachen[k.id], 3) : 1;
  return { erobert, wachen, zuege: zahl(alt?.zuege, 1e6), nachsicht: zahl(alt?.nachsicht, 1), sieg: alt?.sieg === true };
}

export const wachenplatz = (id, ausgebaut) => (ausgebaut ? 5 : 3);
export const alleErobert = (stand) => GERDATUERME.every((k) => stand.erobert[k.id]);

// Eigene und eroberte Türme in Reichweite eines Orts
export const meineTuerme = (stand, eigene) => [...eigene, ...GERDATUERME.filter((k) => stand.erobert[k.id])];
const nahe = (tuerme, ort) => tuerme.filter((t) => inReichweite(t.ort, ort));

// Von welchem Turm aus lässt sich ziel angreifen? Von dem in Reichweite mit den meisten Wachen.
export function angriffVon(stand, ziel, eigene) {
  return nahe(meineTuerme(stand, eigene), GERDATUERME.find((k) => k.id === ziel).ort).map((t) => t.id).filter((id) => stand.wachen[id] > 0)
    .sort((a, b) => stand.wachen[b] - stand.wachen[a])[0] ?? null;
}

// Zählt einen Zug (sekunden: bisherige Spielzeit) und liefert Gerdas Antworten: { art: "verstaerkt", turm } oder { art: "ueberfall", ziel, staerke }.
export function zugZaehlen(stand, sekunden, eigene, zufall = Math.random) {
  stand.zuege += 1;
  const tempo = TEMPO.find((t) => sekunden / stand.zuege < t.bis);
  if (stand.sieg) return [];
  const antworten = [], ihre = GERDATUERME.filter((k) => !stand.erobert[k.id]);
  if (stand.zuege % tempo.verstaerkung === 0) {
    const schwach = [...ihre].sort((a, b) => stand.wachen[a.id] - stand.wachen[b.id])[0];
    // Nach einer verlorenen Schlacht lässt Gerda eine Verstärkung aus.
    if (stand.nachsicht) stand.nachsicht = 0;
    else if (schwach && stand.wachen[schwach.id] < (stand.zuege < tempo.drei ? 2 : 3)) {
      stand.wachen[schwach.id] += 1;
      antworten.push({ art: "verstaerkt", turm: schwach.id });
    }
  }
  if (stand.zuege >= UEBERFALL_AB && stand.zuege % tempo.ueberfall === 0) {
    const ziele = [
      ...GERDATUERME.filter((k) => stand.erobert[k.id]).map((k) => k.id),
      ...eigene.filter((t) => stand.wachen[t.id] > 0 && nahe(ihre, t.ort).length).map((t) => t.id),
    ];
    if (ziele.length) antworten.push({ art: "ueberfall", ziel: ziele[Math.floor(zufall() * ziele.length)], staerke: ueberfallStaerke(stand.zuege) });
  }
  return antworten;
}

// ---------- Schlacht ----------
// ich und gerda sind Listen mit den verbleibenden Treffern je Wache.
export function schlachtBeginnen(angriff, ich, gerda) {
  const neu = (n) => Array.from({ length: n }, () => ({ rest: TREFFER, pause: 0.6 + Math.random() * WURFPAUSE[1] }));
  return { ...angriff, ich: neu(ich), gerda: neu(gerda) };
}
const steht = (w) => w.rest > 0;
export const gewinner = (s) => (!s.gerda.some(steht) ? "ich" : !s.ich.some(steht) ? "gerda" : null);

// Lässt dt Sekunden vergehen. wurf(seite, werfer, ziel, trifft) meldet jeden Wurf.
// Den Treffer selbst trägt treffen() ein, wenn das Geschoss ankommt.
export function schlachtSchritt(s, dt, wurf, zufall = Math.random) {
  for (const [seite, andere] of [["ich", "gerda"], ["gerda", "ich"]]) {
    s[seite].forEach((w, i) => {
      if (!steht(w)) return;
      w.pause -= dt;
      if (w.pause > 0) return;
      w.pause = WURFPAUSE[0] + zufall() * (WURFPAUSE[1] - WURFPAUSE[0]);
      const ziele = s[andere].map((_, j) => j).filter((j) => steht(s[andere][j]));
      if (ziele.length) wurf(seite, i, ziele[Math.floor(zufall() * ziele.length)], zufall() < TREFFERCHANCE);
    });
  }
}
export function treffen(s, seite, ziel) {
  const w = s[seite === "ich" ? "gerda" : "ich"][ziel];
  if (w.rest > 0) w.rest -= 1;
  return w.rest;
}

// Trägt das Ergebnis in den Stand ein. Angriff: { von, ziel }, Überfall: { ziel, ueberfall: true }.
export function schlachtBeenden(stand, s) {
  const ich = s.ich.filter(steht).length, gerda = s.gerda.filter(steht).length, sieger = gewinner(s);
  if (!s.ueberfall) {
    if (sieger === "ich") {
      stand.erobert[s.ziel] = true;
      stand.wachen[s.ziel] = Math.min(ich, 3);
      stand.wachen[s.von] = Math.max(0, ich - 3);
    } else {
      stand.wachen[s.von] = 0;
      stand.wachen[s.ziel] = gerda;
      stand.nachsicht = 1;
    }
  } else if (sieger === "ich") stand.wachen[s.ziel] = ich;
  else if (vonGerda(s.ziel)) {
    delete stand.erobert[s.ziel];
    stand.wachen[s.ziel] = gerda;
    stand.nachsicht = 1;
  } else {
    stand.wachen[s.ziel] = 0;
    stand.nachsicht = 1;
  }
  if (alleErobert(stand)) stand.sieg = true;
  return sieger;
}
