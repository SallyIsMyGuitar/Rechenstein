// Gerdas Dorf, ohne Darstellung. Es gelten dieselben Anfangsvorräte, Kosten, Erträge und Bauregeln wie für das eigene Dorf.
import { KARTE } from "./karte.js";
import { GEBAEUDE } from "./gebaeude.js";
import { START, KOSTEN, AUSBAUKOSTEN, reicht, zahlen, arbeiten } from "./wirtschaft.js";
import { ARTEN } from "./truppen.js";
import { GERDABURG, gerdasTuerme, vorhaben } from "./gerda.js";
import { einfluss, abstand } from "./gebiet.js";
import { eignung, empfehlung, ertrag, TURMABSTAND } from "./bauland.js";

export const GERDABAUZEIT = 3.5;
const RUHE = 2.5;                      // Sekunden zwischen zwei Handlungen, damit man ihr zusehen kann
const LUFT = 4.6;                      // Einheiten
const NEUER_VERSUCH = 10;              // Sekunden, wenn für ein Gebäude gerade kein Platz ist

const summe = (kosten) => Object.values(kosten).reduce((a, b) => a + b, 0);
const istOrt = (o) => Array.isArray(o) && o.length === 2 && o.every(Number.isFinite);
// { bauten: [{ id, typ, ort, rest, ausbau }], vorrat }, rest: Sekunden bis zur Fertigstellung. Bei Türmen ist id der Turmplatz.
export function dorfLesen(alt) {
  const bauten = (Array.isArray(alt?.bauten) ? alt.bauten : []).filter((b) => Object.hasOwn(GEBAEUDE, b?.typ) && /^[gk]\d+$/.test(b.id) && istOrt(b.ort))
    .map(({ id, typ, ort, rest, ausbau }) => ({ id, typ, ort, rest: rest > 0 ? Math.min(rest, GERDABAUZEIT) : 0, ausbau: ausbau === true && typ !== "turm" }));
  return { bauten, vorrat: Object.fromEntries(Object.entries(START).map(([r, n]) => [r, alt?.vorrat?.[r] >= 0 ? Math.floor(alt.vorrat[r]) : n])) };
}

// welt: { bauten() Gebäude der Gegenseite, tuerme() ihre Türme samt eroberten, melde(art, daten) }
// Gemeldet werden "baut" und "fertig" und "ausgebaut" mit einem Gebäude und "bildetAus" mit { einheit, posten }.
export function gerdadorf(stand, welt) {
  const { dorf } = stand, fortschritt = new Map();
  let ruhe = RUHE, land = null, betriebe = [], kein = {};
  const gebaeude = () => dorf.bauten.filter((b) => b.typ !== "turm");
  const alle = () => [...dorf.bauten, ...welt.bauten().map((b) => ({ ...b, fremd: true }))];

  // Nach jeder Änderung an Türmen oder Gebäuden neu zu rechnen
  function auffrischen() {
    land = einfluss(gerdasTuerme(stand).map((k) => k.ort), welt.tuerme().map((t) => t.ort), true);
    betriebe = gebaeude().filter((b) => !b.rest).map((b) => ({ id: b.id, typ: b.typ, ausbau: b.ausbau, ertrag: ertrag(b.typ, b.ort, gebaeude(), land, b.id) }));
    kein = {};
  }
  const frei = (k) => [...welt.tuerme(), ...welt.bauten().filter((b) => b.typ === "turm")].every((t) => abstand(k.ort, t.ort) >= TURMABSTAND);

  // Gerda baut nah an ihrer Burg und lässt zwischen den Häusern Luft, solange der Platz reicht.
  function bauplatz(typ) {
    const zellen = eignung(typ, alle(), land, []), nachbarn = [...gebaeude().map((b) => b.ort), ...KARTE.gerdahaeuser];
    const luftig = zellen.map((z) => (z && nachbarn.every((n) => abstand(z.ort, n) >= LUFT) ? z : null));
    return (empfehlung(luftig, GERDABURG.ort) ?? empfehlung(zellen, GERDABURG.ort))?.ort;
  }

  function bauen(typ, id) {
    const turm = typ === "turm";
    const ort = turm ? KARTE.grenztuerme[id] : bauplatz(typ);
    if (!ort) {
      kein[typ] = NEUER_VERSUCH;
      return false;
    }
    zahlen(dorf.vorrat, KOSTEN[typ]);
    const nummer = 1 + Math.max(0, ...gebaeude().map((b) => Number(b.id.slice(1))));
    const bau = { id: turm ? id : `g${nummer}`, typ, ort, rest: GERDABAUZEIT, ausbau: false };
    dorf.bauten.push(bau);
    welt.melde("baut", bau);
    return true;
  }

  // Ausgebaut wird, was am billigsten ist und zuerst stand.
  const ausbauZiel = () => gebaeude().filter((b) => !b.ausbau).sort((a, b) => summe(AUSBAUKOSTEN[a.typ]) - summe(AUSBAUKOSTEN[b.typ]))[0];

  function handeln() {
    // Es entsteht immer nur ein Gebäude zur selben Zeit.
    if (stand.guthaben < 1 || dorf.bauten.some((b) => b.rest)) return;
    const ziel = ausbauZiel();
    const anzahl = (typ) => (typ === "ausbau" ? (ziel ? gebaeude().filter((b) => b.ausbau).length : Infinity)
      : kein[typ] > 0 ? Infinity : dorf.bauten.filter((b) => b.typ === typ).length);
    const was = vorhaben(stand, anzahl, frei);
    if (!was) return;
    const kosten = was.ausbau ? AUSBAUKOSTEN[ziel.typ] : was.typ ? KOSTEN[was.typ] : ARTEN[was.einheit].kosten;
    if (!reicht(dorf.vorrat, kosten)) return;
    if (was.ausbau) {
      zahlen(dorf.vorrat, kosten);
      ziel.ausbau = true;
      auffrischen();
      welt.melde("ausgebaut", ziel);
    } else if (was.typ) {
      if (!bauen(was.typ, was.id)) return;
    } else if (stand.nachsicht) stand.nachsicht -= 1;      // Nach einer Niederlage der Gegenseite lässt sie zwei Einheiten aus.
    else {
      zahlen(dorf.vorrat, kosten);
      welt.melde("bildetAus", was);
    }
    stand.guthaben = Math.round((stand.guthaben - 1) * 1000) / 1000;
    ruhe = RUHE;
  }

  auffrischen();
  return {
    auffrischen,
    takt(dt) {
      if (stand.sieg) return;
      arbeiten(dt, dorf.vorrat, betriebe, fortschritt, () => {});
      for (const typ of Object.keys(kein)) kein[typ] -= dt;
      for (const b of dorf.bauten) {
        if (!b.rest) continue;
        b.rest = Math.max(0, b.rest - dt);
        if (b.rest) continue;
        if (b.typ === "turm") stand.steht[b.id] = true;
        auffrischen();
        welt.melde("fertig", b);
      }
      ruhe -= dt;
      if (ruhe <= 0) handeln();
    },
  };
}
