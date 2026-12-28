import { KARTE } from "./karte.js";
import { MASSE } from "./bilder.js";
import { JAHRESZEITEN, jahreszeitLesen } from "./jahreszeit.js";
import { GEBAEUDE } from "./gebaeude.js";
import { einfluss } from "./gebiet.js";
import { ertrag } from "./bauland.js";
import { platzieren } from "./platzieren.js";
import { wegSuchen } from "./wege.js";
import { lernbereiche } from "./lehrplan.js";
import { ansicht } from "./ansicht.js";
import { figur, beiTakt, anhalten } from "./figuren.js";
import { hintergrund, quelle } from "./bildquelle.js";
import { funken } from "./funken.js";
import { wetter } from "./wetter.js";
import {
  ROHSTOFFE, START, BONUS, BONUSPAUSE, MEISTER, FREIE_EINHEITEN, KOSTEN, AUSBAUKOSTEN, fehlend, reicht, zahlen, erstattung, kostenText,
  versorgte, mangel, proMinute, einzelnProMinute, arbeiten,
} from "./wirtschaft.js";
import { GERDATUERME, GERDABURG, BEUTE, ZIELE, standLesen, meineTuerme, gerdasTuerme, vonGerda, platzImTurm } from "./gerda.js";
import { dorfLesen } from "./gerdadorf.js";
import { ARTEN, amPosten, truppenLesen, truppenSichern } from "./truppen.js";
import { feld, truppText } from "./feld.js";
import { aufgabeStellen } from "./aufgabe.js";
import { einfuehrung } from "./einfuehrung.js";
import { TYPEN } from "./aufgaben/potenzen.js";
import { lernstandLesen, lernstandZeigen, geloest, summe, uebungstyp, siegel, siegelSetzen } from "./lernstand.js";
import { laden, speichern } from "./speicher.js";

const BAUZEIT = 3500;
const STUFENNAMEN = { 1: "leicht", 2: "mittel", 3: "schwer" };

const el = (id) => document.getElementById(id);
const ebene = el("objekte");
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const zufall = (a, b) => a + Math.random() * (b - a);
const streuen = ([x, y], r) => [x + zufall(-r, r), y + zufall(-r, r) * 0.67];

let partie = laden("partie", null);
// Eine gewonnene Partie ist beendet und lässt sich nicht fortsetzen, auch nicht aus einem alten Spielstand.
if (partie?.gerda?.erobert?.kb) {
  partie = null;
  speichern("partie", null);
}
if (!partie?.wahl) location.replace("index.html");
// Dörfer aus der Zeit der festen Bauplätze passen nicht mehr auf die Karte und beginnen neu.
if (partie?.wahl && !Array.isArray(partie.bauten)) partie = { wahl: partie.wahl, bauten: [] };
const jahreszeit = jahreszeitLesen(partie?.wahl?.jahreszeit), jahr = JAHRESZEITEN[jahreszeit];
const BILDER = MASSE[jahreszeit], ORDNER = `grafik/${jahreszeit}`;
document.body.classList.remove(...Object.keys(JAHRESZEITEN));
document.body.classList.add(jahreszeit);
const istOrt = (o) => Array.isArray(o) && o.length === 2 && o.every(Number.isFinite) && o[0] > 0 && o[1] > 0 && o[0] < KARTE.breite && o[1] < KARTE.hoehe;
// Alle Gebäude in der Reihenfolge, in der sie entstanden sind: { id, typ, ort, ausbau } und was zur Darstellung gehört
const bauten = new Map((partie?.bauten ?? []).filter((b) => GEBAEUDE[b?.typ] && /^b\d+$/.test(b.id) && istOrt(b.ort))
  .map((b) => [b.id, { id: b.id, typ: b.typ, ort: b.ort, ausbau: b.ausbau === true, teile: [], figuren: [] }]));
let letzteNummer = Math.max(0, ...[...bauten.keys()].map((id) => Number(id.slice(1))));

const meister = Object.fromEntries([...Object.keys(GEBAEUDE), ...Object.keys(ARTEN)].map((typ) => [typ, Math.min(MEISTER, Number(partie?.meister?.[typ]) || 0)]));
const vorrat = Object.fromEntries(Object.entries(START).map(([r, n]) => {
  const alt = partie?.vorrat?.[r];
  return [r, Number.isFinite(alt) && alt >= 0 ? Math.floor(alt) : n];
}));
// Selbst gebaute, fertige Türme
const eigeneTuerme = () => [...bauten.values()].filter((b) => b.typ === "turm" && !b.imBau);
const stand = truppenLesen(standLesen(partie?.gerda), partie?.gerda, (id) => bauten.get(id)?.typ === "turm");
stand.dorf = dorfLesen(partie?.gerda?.dorf);
const statistik = lernstandLesen(partie?.statistik, TYPEN);
// Noch freie Ausbildungen je Einheitentyp, sobald der Meisterbrief erreicht ist. Ältere Spielstände beginnen mit vollem Zähler.
const frei = Object.fromEntries(Object.keys(ARTEN).map((art) => {
  const alt = partie?.frei?.[art];
  return [art, Number.isInteger(alt) && alt >= 0 ? Math.min(alt, FREIE_EINHEITEN) : FREIE_EINHEITEN];
}));
// Kennungen der Aufgaben, für die es schon Rohstoffe gab
const belohnt = Array.isArray(partie?.belohnt) ? partie.belohnt.filter((k) => typeof k === "string") : [];
// pause: Sekunden bis zur nächsten Aufgabe für Rohstoffe
const zaehler = Object.fromEntries(["tipps", "bonus", "wiederholt", "pause", "einheiten", "erobert", "verloren", "abgewehrt"]
  .map((k) => [k, Math.max(0, Number(partie?.zaehler?.[k]) || 0)]));
let dauer = Number(partie?.dauer) || 0;   // Sekunden mit sichtbarem Spiel, Aufgaben zählen mit
let beendet = false;
const sichern = () => {
  if (!beendet) speichern("partie", { ...partie, bauten: [...bauten.values()].map(({ id, typ, ort, ausbau }) => ({ id, typ, ort, ausbau })), meister, vorrat, gerda: { ...stand, einheiten: truppenSichern(stand) }, statistik, zaehler, frei, belohnt, dauer });
};

// Eigener Einfluss an einem Ort, 0 bis 1. Neu berechnet, sobald sich ein Turm ändert.
let land = null;
const landNeu = () => { land = einfluss(meineTuerme(stand, eigeneTuerme()).map((t) => t.ort), gerdasTuerme(stand).map((k) => k.ort)); };
landNeu();
const weg = (von, nach) => wegSuchen(von, nach, [...bauten.values(), ...stand.dorf.bauten.filter((b) => b.typ !== "turm")].map((b) => b.ort));

// ---------- Darstellung ----------
function bild(name, [x, y], klasse = "", m = BILDER[name], ordner = ORDNER) {
  const d = document.createElement("div");
  d.className = `objekt ${klasse}`;
  Object.assign(d.style, {
    left: `${x - m.x}px`, top: `${y - m.y}px`, width: `${m.b}px`, height: `${m.h}px`,
    zIndex: Math.round(y), backgroundImage: hintergrund(`${ordner}/${name}.webp`),
  });
  ebene.append(d);
  return d;
}

function rauch([x, y], stellen) {
  return stellen.map(([dx, dy]) => {
    const r = document.createElement("div");
    r.className = "rauch";
    Object.assign(r.style, { left: `${x + dx}px`, top: `${y + dy}px`, zIndex: Math.round(y) + 1 });
    r.append(...[0, 1, 2, 3].map((i) => {
      const s = document.createElement("span");
      s.style.animationDelay = `${-i * 1.1 - Math.random()}s`;
      return s;
    }));
    ebene.append(r);
    return r;
  });
}

// Großes Tierbild. Die meisten haben drei Haltungen: abwarten, jubeln, nachdenken.
function portraet(name) {
  const t = document.createElement("span");
  t.className = "tier";
  t.style.backgroundImage = hintergrund(`grafik/${name}.webp`);
  if (!name.startsWith("figur-")) t.style.backgroundSize = "100% 100%";
  return t;
}

// Ausgebaute Gebäude tragen ein goldenes Banner.
const BANNER = { b: 132, h: 105.6, x: 30.8, y: 79.2 };
function bannerZeigen(bau, neu) {
  const m = BILDER[bau.typ], rechts = m.kern[0] + m.kern[2] - m.x;
  bau.teile.push(bild("banner", [bau.ort[0] + rechts - 14, bau.ort[1] + 34], neu ? "waechst" : "", BANNER, "grafik"));
}

function gebaeudeZeigen(bau, neu) {
  const { typ, ort } = bau, g = GEBAEUDE[typ];
  bau.teile.push(bild(typ, ort, `${typ === "muehle" ? "dreht" : ""} ${neu ? "waechst" : ""}`), ...rauch(ort, g.rauch));
  if (bau.ausbau) bannerZeigen(bau, neu);
  if (g.tier) pendler(bau, KARTE.dorfplatz);
}

// Ein Tier, das zwischen seinem Gebäude und einem Platz im Dorf pendelt
function pendler(bau, platz) {
  const { typ, ort } = bau, g = GEBAEUDE[typ];
  const f = figur(ebene, g.tier, { tempo: zufall(22, 30) }), tuer = [ort[0], ort[1] + 42];
  bau.figuren.push(f);
  f.stellen(...tuer);
  // bau.weg wird gelöscht, wenn ein neues Gebäude im Weg stehen könnte.
  const heim = () => bau.weg ??= weg(platz, tuer);
  const pendeln = () => f.warten(zufall(1, 5), () => f.gehen(heim().toReversed().slice(1, -1).concat([streuen(platz, 26)]),
    () => f.warten(zufall(1, 4), () => f.gehen(heim().slice(1), pendeln))));
  pendeln();
}

// Tippfläche und Hinweisschild eines Gebäudes
function knopfZeigen(bau) {
  const [x, y] = bau.ort;
  const k = document.createElement("button");
  k.type = "button";
  k.className = `platz belegt ${bau.typ === "turm" ? "turmknopf" : ""}`;
  k.setAttribute("aria-label", GEBAEUDE[bau.typ].name);
  Object.assign(k.style, { left: `${x}px`, top: `${y}px`, zIndex: Math.round(y) + 1 });
  k.addEventListener("click", (e) => {
    if (bau.imBau) return;
    if (bau.typ === "turm") truppe.turmAntippen(bau.id, e);
    else infoZeigen(bau);
  });
  bau.schildchen = document.createElement("p");
  bau.schildchen.className = "schildchen";
  Object.assign(bau.schildchen.style, { left: `${x}px`, top: `${y + 26}px` });
  ebene.append(k, bau.schildchen);
  bau.teile.push(k, bau.schildchen);
}

// ---------- Dorfleben ----------
const HAUSRAUCH = [[[-28, -106]], [[27, -104]], [[-24, -106]]];   // Schornsteine der drei Häuser
const gaense = [];
let haeuser = 0;

function dorfBeleben(sofort) {
  const anzahl = bauten.size;
  while (gaense.length < 2 + Math.floor(anzahl / 3)) {
    const g = figur(ebene, "gans", { tempo: zufall(13, 19) });
    g.stellen(...streuen(KARTE.dorfplatz, 50));
    const bummeln = () => g.warten(zufall(1, 6), () => g.gehen([streuen(KARTE.dorfplatz, 75)], bummeln));
    bummeln();
    gaense.push(g);
  }
  // Mit dem 2., 5. und 8. Gebäude ziehen neue Bewohner ins Dorf.
  while (haeuser < KARTE.haeuser.length && anzahl >= 2 + haeuser * 3) {
    const ort = KARTE.haeuser[haeuser];
    bild(`haus-${haeuser}`, ort, sofort ? "" : "waechst");
    rauch(ort, HAUSRAUCH[haeuser]);
    haeuser += 1;
  }
}

// Gerdas Dorf wächst nach denselben Regeln wie das eigene.
const gerdaBauten = new Map();   // id => Gebäude mit dem, was zur Darstellung gehört
let gerdaHaeuser = 0;
function gerdaFertig({ id, typ, ort }, neu) {
  const bau = { id, typ, ort, figuren: [] };
  gerdaBauten.set(id, bau);
  bild(typ, ort, `${typ === "muehle" ? "dreht" : ""} ${neu ? "waechst" : ""}`);
  rauch(ort, GEBAEUDE[typ].rauch);
  wegeNeu();
  pendler(bau, KARTE.gerdaburg);
  while (gerdaHaeuser < KARTE.gerdahaeuser.length && gerdaBauten.size >= 2 + gerdaHaeuser * 2) {
    const o = KARTE.gerdahaeuser[gerdaHaeuser];
    bild(`haus-${gerdaHaeuser % 3}`, o, neu ? "waechst" : "");
    rauch(o, HAUSRAUCH[gerdaHaeuser % 3]);
    gerdaHaeuser += 1;
  }
}
const wegeNeu = () => { for (const b of [...bauten.values(), ...gerdaBauten.values()]) b.weg = null; };

const eule = figur(ebene, "eule", { tempo: 95, flughoehe: 85 });
eule.stellen(...KARTE.dorfplatz);
function euleKreist() {
  const [x, y] = KARTE.dorfplatz, a = zufall(0, 6.3);
  eule.gehen([[x + Math.cos(a) * 330, y + Math.sin(a) * 210]], euleKreist);
}
function euleZurBaustelle([x, y]) {
  const kreis = Array.from({ length: 25 }, (_, i) => [x + Math.cos(i / 4) * 75, y + Math.sin(i / 4) * 50]);
  eule.gehen(kreis, euleKreist);
}

// ---------- Bauen ----------
const ertragVon = (b) => ertrag(b.typ, b.ort, [...bauten.values()], land, b.id);
const betriebe = () => [...bauten.values()].filter((b) => !b.imBau && b.typ !== "turm")
  .map((b) => ({ id: b.id, typ: b.typ, ausbau: b.ausbau, ertrag: ertragVon(b) }));
const fehltText = (kosten) => `Es fehlen ${kostenText(fehlend(vorrat, kosten))}.`;
let knapp = null;   // { name, kosten } solange die Meldung fehlende Rohstoffe nennt
// Die Sprechblase der Eule macht nach einer Weile Platz. Antippen holt sie zurück.
const MELDEZEIT = 12;
let blase = MELDEZEIT;
const blaseZeigen = () => {
  blase = MELDEZEIT;
  el("meldung").classList.remove("zu");
};
const melden = (text) => {
  knapp = null;
  el("meldung").textContent = text;
  blaseZeigen();
};
function mangelMelden(name, kosten) {
  melden(`${name}: ${fehltText(kosten)}`);
  knapp = { name, kosten };
}
// Nach jeder Änderung des Vorrats: Zahlen anpassen oder die Meldung wegnehmen. Jede andere Meldung bleibt stehen.
function mangelAuffrischen() {
  if (!knapp) return;
  const { name, kosten } = knapp;
  if (reicht(vorrat, kosten)) return melden(TIPP);
  const text = `${name}: ${fehltText(kosten)}`;
  if (el("meldung").textContent !== text) el("meldung").textContent = text;
}
// Wichtige Ereignisse haben ein eigenes Schild. Meldungen aus dem Dorf überschreiben sie nicht.
const EREIGNISZEIT = 7;
let ereignisse = [];
function ereignisseZeigen() {
  const e = ereignisse[0], schild = el("ereignis");
  schild.hidden = !e;
  if (!e || schild.textContent === e.text) return;
  schild.textContent = e.text;
  schild.classList.toggle("gut", e.art === "gut");
}
function wichtig(text, art = "") {
  if (ereignisse.length) ereignisse[0].rest = Math.min(ereignisse[0].rest, 3);
  ereignisse = [...ereignisse.slice(0, 2), { text, art, rest: EREIGNISZEIT }];
  ereignisseZeigen();
}

// Stellt eine Aufgabe und führt die Statistik.
function frage({ typ, tier, geloest: beiLoesung, ...rest }) {
  aufgabeStellen({
    tier: hintergrund(`grafik/figur-${tier}.webp`),
    ...rest,
    typ: TYPEN[typ],
    stufe: partie.wahl.stufe,
    tipp: (stufe) => {
      zaehler.tipps += 1;
      statistik[typ].tipps[stufe - 1] += 1;
      sichern();
    },
    falsch: () => {
      statistik[typ].fehler += 1;
      sichern();
    },
    geloest: (loesung) => {
      statistik[typ][loesung.ersterVersuch ? "erst" : "korrigiert"] += 1;
      const text = beiLoesung(loesung);
      sichern();
      return text;
    },
  });
}

// Aufgabentyp zum Üben, bevorzugt selten bearbeitete und fehlerhaft gelöste
let geuebt = [];
function ueben(nurBekannte) {
  const typ = uebungstyp(statistik, { nurBekannte, zuletzt: geuebt });
  geuebt = [typ, ...geuebt].slice(0, 2);
  return typ;
}

// Freiwillige Aufgabe: Der Lohn steht vorher fest und kommt mit der richtigen Antwort sofort ins Lager.
function lohnAufgabe(rohstoff) {
  if (zaehler.pause > 0) return;
  const lohn = `${BONUS[rohstoff]} ${ROHSTOFFE[rohstoff]}`;
  frage({
    typ: ueben(false),
    tier: { holz: "biber", stein: "maulwurf", brot: "hamster" }[rohstoff],
    titel: `Aufgabe für ${lohn}`,
    knopf: "Zurück ins Dorf",
    neuNachFehler: true,
    gesperrt: belohnt,
    geloest: ({ kennung }) => {
      belohnt.push(kennung);
      zaehler.bonus += 1;
      zaehler.pause = BONUSPAUSE;
      vorrat[rohstoff] += BONUS[rohstoff];
      aktualisieren();
      return `${lohn} ${rohstoff === "brot" ? "liegen" : "sind"} in deinem Lager.`;
    },
    weiter: () => melden(`Aufgabe gelöst: ${lohn} erhalten.`),
  });
}
function bonusZeigen() {
  const k = el("bonusknopf"), text = zaehler.pause > 0 ? `Neue Aufgabe in ${Math.ceil(zaehler.pause)} s` : "Aufgabe für Rohstoffe";
  if (k.textContent === text) return;
  k.textContent = text;
  k.disabled = zaehler.pause > 0;
}

// Vor jedem Bau steht eine Aufgabe, bis der Meisterbrief für dieses Gebäude erreicht ist.
function bauWunsch(typ, ort) {
  if (!reicht(vorrat, KOSTEN[typ])) return mangelMelden(GEBAEUDE[typ].name, KOSTEN[typ]);
  if (meister[typ] >= MEISTER) return bauen(typ, ort);
  frage({
    typ,
    tier: GEBAEUDE[typ].tier ?? "wache",
    brief: () => [meister[typ], MEISTER],
    titel: `${GEBAEUDE[typ].name} bauen`,
    knopf: "Bauen",
    geloest: ({ tipps }) => loesungZaehlen(typ, tipps, `${GEBAEUDE[typ].name} baust du in dieser Partie ab jetzt ohne Aufgabe.`),
    weiter: () => bauen(typ, ort),
  });
}

function loesungZaehlen(typ, tipps, vorteil, versuche = 1) {
  if (versuche > 1 && tipps <= 1) return `Beim Auswählen zählt für den Meisterbrief der erste Versuch. Stand: ${meister[typ]} von ${MEISTER}.`;
  if (tipps > 1) return `Für den Meisterbrief zählen Lösungen mit höchstens Tipp 1. Stand: ${meister[typ]} von ${MEISTER}.`;
  meister[typ] += 1;
  aktualisieren();
  return meister[typ] < MEISTER
    ? `Meisterbrief: ${meister[typ]} von ${MEISTER}.`
    : `Meisterbrief erreicht. ${vorteil}`;
}

function ausbauWunsch(bau) {
  const { typ } = bau;
  frage({
    typ: "ausbau",
    tier: GEBAEUDE[typ].tier ?? "wache",
    titel: `${GEBAEUDE[typ].name} ausbauen`,
    knopf: "Ausbauen",
    geloest: () => "Der Ausbau kann beginnen.",
    weiter: () => {
      if (!gehoertMir(bau.id)) return melden(verlorenText(bau.id));
      if (bau.ausbau || !reicht(vorrat, AUSBAUKOSTEN[typ])) return melden(`${GEBAEUDE[typ].name}: Der Ausbau ist gerade nicht möglich.`);
      zahlen(vorrat, AUSBAUKOSTEN[typ]);
      bau.ausbau = true;
      sichern();
      bannerZeigen(bau, true);
      funken(ebene, bau.ort[0], bau.ort[1] - 40, { anzahl: 18, weite: 130 });
      euleZurBaustelle(bau.ort);
      melden(`${GEBAEUDE[typ].name} ausgebaut.`);
      truppe.zug();
      aktualisieren();
    },
  });
}

// Bezahlt wird erst nach der gelösten Aufgabe.
function bauen(typ, ort) {
  zahlen(vorrat, KOSTEN[typ]);
  baustelle.ende();
  letzteNummer += 1;
  const bau = { id: `b${letzteNummer}`, typ, ort, ausbau: false, imBau: true, teile: [], figuren: [] };
  bauten.set(bau.id, bau);
  sichern();
  knopfZeigen(bau);
  const geruest = bild("baustelle", ort, "waechst");
  bau.teile.push(geruest);
  wegeNeu();
  euleZurBaustelle(ort);
  melden(`Die Eule leitet den Bau: ${GEBAEUDE[typ].name}.`);
  truppe.zug();
  aktualisieren();
  setTimeout(() => {
    if (beendet) return;
    bau.imBau = false;
    gebaeudeZeigen(bau, true);
    funken(ebene, ort[0], ort[1] - 40, { anzahl: 18, weite: 130 });
    dorfBeleben(false);
    aktualisieren();
    const ohne = typ === "baeckerei" && !versorgte(betriebe()).has(bau.id);
    melden(`${GEBAEUDE[typ].name} fertig. ${ohne ? `${mangel(betriebe())} noch.` : GEBAEUDE[typ].text}`);
    setTimeout(() => geruest.remove(), ruhig ? 0 : 1300);
  }, ruhig ? 300 : BAUZEIT);
}

const ohneAufgabe = (n) => `noch ${n} ${n === 1 ? "Ausbildung" : "Ausbildungen"} ohne Aufgabe`;
const briefText = (art) => (meister[art] < MEISTER ? `Meisterbrief ${meister[art]} von ${MEISTER}`
  : frei[art] ? ohneAufgabe(frei[art]) : "als Nächstes eine Wiederholungsaufgabe");

function truppenWunsch(id, art) {
  const { name, kosten } = ARTEN[art];
  const ausbilden = (kostenlos) => {
    // Bis hierher kann der Turm verloren oder voll sein. Bezahlt wird nur, wenn noch alles stimmt.
    if (!gehoertMir(id)) return melden(verlorenText(id));
    if (truppe.platzFuer(id) < 1) return melden(`${turmName(id)} ist voll besetzt. Es wurde nichts bezahlt.`);
    if (!reicht(vorrat, kosten)) return mangelMelden(name, kosten);
    zaehler.einheiten += 1;
    zahlen(vorrat, kosten);
    truppe.ausbilden(id, art);
    if (kostenlos) frei[art] -= 1;
    melden(`${name} ist unterwegs: ${turmName(id)}.${meister[art] >= MEISTER ? ` ${name}: ${briefText(art)}.` : ""}`);
    truppe.zug();
    sichern();
    aktualisieren();
  };
  if (meister[art] >= MEISTER) {
    if (frei[art] > 0) return ausbilden(true);
    return frage({
      typ: ueben(true),
      tier: art,
      titel: `${name} ausbilden: Wiederholung`,
      knopf: "Ausbilden",
      neuNachFehler: true,
      geloest: () => {
        frei[art] = FREIE_EINHEITEN;
        zaehler.wiederholt += 1;
        return `Danach sind wieder ${FREIE_EINHEITEN} Ausbildungen frei: ${name}.`;
      },
      weiter: () => ausbilden(false),
    });
  }
  frage({
    typ: art,
    tier: art,
    brief: () => [meister[art], MEISTER],
    titel: `${name} ausbilden`,
    knopf: "Ausbilden",
    geloest: ({ tipps, versuche }) => loesungZaehlen(art, tipps, `Die nächsten ${FREIE_EINHEITEN} Ausbildungen sind frei: ${name}. Danach kommt jeweils eine Wiederholungsaufgabe.`, versuche),
    weiter: () => ausbilden(false),
  });
}

function abreissen(bau) {
  if (!bauten.has(bau.id)) return;
  if (bau.typ === "turm") {
    if (truppe.kaempft(bau.id)) return melden(`Während der ${jahr.schlacht} bleibt der Turm stehen.`);
    truppe.raeumen(bau.id);
  }
  const zurueck = erstattung(bau.typ, bau.ausbau);
  for (const [r, n] of Object.entries(zurueck)) vorrat[r] += n;
  bauten.delete(bau.id);
  fortschritt.delete(bau.id);
  bau.teile.forEach((t) => t.remove());
  bau.figuren.forEach((f) => f.entfernen());
  wegeNeu();
  sichern();
  melden(`Abgerissen. Du bekommst ${kostenText(zurueck)} zurück.`);
  aktualisieren();
}

// Tippen auf eine Gebäudekarte beginnt das Platzieren, noch einmal tippen beendet es.
const TIPP = "Wähle unten ein Gebäude und tippe auf die Karte.";
function karteAntippen(typ) {
  const g = GEBAEUDE[typ], zuletzt = baustelle.typ();
  baustelle.ende();
  truppe.waehlen(null);
  if (zuletzt === typ) melden(TIPP);
  else if (!reicht(vorrat, KOSTEN[typ])) mangelMelden(g.name, KOSTEN[typ]);
  else if (baustelle.beginnen(typ)) {
    melden(typ === "muehle" && ![...bauten.values()].some((b) => b.typ === "feld") ? "Baue zuerst ein Feld, dann findet die Mühle einen guten Platz."
      : typ === "baeckerei" && ![...bauten.values()].some((b) => b.typ === "muehle") ? "Baue zuerst eine Mühle, dann findet die Bäckerei einen guten Platz."
      : `Je grüner die Stelle, desto besser: ${g.name} ${g.standort}.`);
  } else {
    baustelle.ende();
    melden(`${g.name}: In deinem Gebiet ist kein Platz mehr frei.`);
  }
  aktualisieren();
}

const ERTRAG = { holzfaeller: "holz", steinbruch: "stein", baeckerei: "brot" };
let infoBau = null;
let infoTurm = null;   // { id, mein, fuellen() } solange das Fenster einen Turm zeigt
const gehoertMir = (id) => (vonGerda(id) ? Boolean(stand.erobert[id]) : bauten.has(id));
let befehle = {};   // { text, geht(), tun() } für die Knöpfe haupt, fern und los eines Turms
// Eigene Türme heißen nach der Reihenfolge, in der sie gebaut wurden.
const turmName = (id) => (!vonGerda(id) ? `Turm ${[...bauten.values()].filter((b) => b.typ === "turm").findIndex((b) => b.id === id) + 1}`
  : `${stand.erobert[id] ? "" : "Gerdas "}${ZIELE.find((k) => k.id === id).name}`);

const ausbildung = (id, art) => ({
  text: `${ARTEN[art].name} ausbilden`, art,
  geht: () => reicht(vorrat, ARTEN[art].kosten) && truppe.platzFuer(id) > 0,
  tun: () => truppenWunsch(id, art),
});

// Eigene und eroberte Türme, die von Gerda und ihre Burg
const verlorenText = (id) => `${ZIELE.find((k) => k.id === id)?.name ?? "Dieser Turm"} gehört dir nicht mehr. Es wurde nichts bezahlt.`;

// gewaehlt: { posten, art } der Truppe, die angreifen soll, sonst die nächste
function turmInfo(id, gewaehlt = null) {
  const mein = gehoertMir(id), turm = bauten.get(id) ?? truppe.turm(id), wer = mein ? null : gewaehlt ?? truppe.naechste(id);
  infoBau = mein ? turm : null;
  infoTurm = { id, mein, fuellen: () => turmText(id, mein, turm, wer) };
  el("info-titel").textContent = turmName(id);
  if (mein) {
    befehle = { haupt: ausbildung(id, "wache"), fern: ausbildung(id, "werfer") };
    if (amPosten(stand, id, true).length) befehle.los = { text: "Truppe schicken", geht: () => amPosten(stand, id, true).length > 0, tun: () => truppe.waehlen(id) };
  } else befehle = { haupt: { text: "Angreifen", geht: () => Boolean(wer && truppe.truppeVon(wer).length), tun: () => truppe.angreifen(id, wer) } };
  infoOeffnen(bauten.has(id));
}

// Die Lage am Turm ändert sich, während das Fenster offen ist. Deshalb wird der Text laufend erneuert.
function turmText(id, mein, turm, wer) {
  const da = amPosten(stand, id, mein);
  if (mein) {
    el("info-text").textContent = `Besetzung: ${truppText(da) || "niemand"}. Platz ist für ${platzImTurm(turm.ausbau)}. Gemischte Trupps treffen besser. Am Turm erholen sich deine Truppen.`;
    el("info-ertrag").textContent = "";
    el("info-kosten").textContent = turm.ausbau ? "Voll ausgebaut." : "";
  } else {
    const trupp = wer ? truppe.truppeVon(wer) : [], n = trupp.length;
    el("info-text").textContent = `${da.length ? `Gerdas Besetzung: ${truppText(da)}.` : "Hier steht gerade niemand."}${
      id === GERDABURG.id ? " Mit ihrer Burg gewinnst du die Partie. Jeder Turm, den du vorher eroberst, schwächt die Burgwache."
        : stand.beute[id] ? "" : ` Für die Eroberung bekommst du ${kostenText(BEUTE)}.`}`;
    el("info-ertrag").textContent = n ? `Dein Angriff: von ${truppe.ortName(wer.posten)} nach ${turmName(id)} mit ${n} ${n === 1 ? "Einheit" : "Einheiten"} (${truppText(trupp)}).` : "";
    el("info-kosten").textContent = n ? "" : eigeneTuerme().length ? "Bilde zuerst an deinem Turm eine Truppe aus." : "Baue zuerst einen Turm und bilde dort eine Truppe aus.";
  }
}

// Kosten als Symbole. Was fehlt, wird in vorratZeigen und infoPruefen rot.
function kostenZeigen(kosten) {
  const z = document.createElement("span");
  z.className = "karte-kosten";
  z.append(...Object.entries(kosten).map(([r, n]) => {
    const t = document.createElement("span");
    t.dataset.rohstoff = r;
    t.append(symbol(r), String(n));
    return t;
  }));
  return z;
}
const fehltZeigen = (ziel, kosten) => {
  const fehlt = fehlend(vorrat, kosten);
  for (const k of ziel.querySelectorAll("[data-rohstoff]")) k.classList.toggle("fehlt", k.dataset.rohstoff in fehlt);
};

// Eigene Türme bilden aus: je Einheit eine Karte mit Tier, Kosten und Stand des Meisterbriefs.
function ausbildungskarte({ art }) {
  const { klasse, kosten } = ARTEN[art], inhalt = document.createElement("span"), name = document.createElement("strong"), stand3 = document.createElement("small");
  const zeile = document.createElement("span");
  inhalt.className = "ausbildung";
  name.textContent = ARTEN[art].name;
  stand3.className = "ausbildung-stand";
  zeile.className = "ausbildung-zeile";
  zeile.append(kostenZeigen(kosten), klasse);
  inhalt.append(name, zeile, siegel(meister[art], MEISTER), stand3);
  return [portraet(`figur-${art}`), inhalt];
}
function briefeZeigen() {
  if (!infoTurm?.mein) return;
  for (const [k, { art }] of Object.entries(befehle)) if (art) {
    const text = truppe.platzFuer(infoTurm.id) < 1 ? "Der Turm ist voll besetzt." : briefText(art), ziel = el(`info-${k}`).querySelector(".ausbildung-stand");
    if (ziel.textContent !== text) ziel.textContent = text;
    fehltZeigen(el(`info-${k}`), ARTEN[art].kosten);
  }
}

const BEFEHLE = ["haupt", "fern", "los"];
function infoOeffnen(eigen) {
  const typ = infoBau?.typ ?? "turm", burg = infoTurm?.id === GERDABURG.id;
  el("info-bild").style.setProperty("--ton", infoTurm && !infoTurm.mein ? "#d9c3ff" : GEBAEUDE[typ].ton);
  el("info-bild").replaceChildren(burg ? portraet("gerda") : gebaeudeBild(typ, 150, 150, infoTurm && !infoTurm.mein ? "turm-gerda" : typ));
  el("info-abriss").hidden = !eigen;
  if (eigen) el("info-abriss").title = `Zurück: ${kostenText(erstattung(infoBau.typ, infoBau.ausbau))}`;
  for (const b of BEFEHLE) {
    el(`info-${b}`).hidden = !befehle[b];
    if (befehle[b]) el(`info-${b}`).replaceChildren(...(befehle[b].art ? ausbildungskarte(befehle[b]) : [befehle[b].text]));
    if (befehle[b]?.art) el(`info-${b}`).setAttribute("aria-label", `${befehle[b].text}: ${kostenText(ARTEN[befehle[b].art].kosten)}`);
    else el(`info-${b}`).removeAttribute("aria-label");
  }
  if (AUSBAUKOSTEN[infoBau?.typ]) el("info-ausbau").replaceChildren("Ausbauen", kostenZeigen(AUSBAUKOSTEN[infoBau.typ]));
  // Neben den Ausbildungen eines Turms ist der Ausbau die ruhigere Wahl.
  el("info-ausbau").classList.toggle("zweitrangig", Boolean(befehle.haupt));
  infoPruefen();
  el("info").showModal();
}

// Wechselt ein Turm den Besitzer, schließt sich sein Fenster von selbst.
function infoGueltig() {
  if (!infoTurm || gehoertMir(infoTurm.id) === infoTurm.mein) return true;
  el("info").close();
  melden(infoTurm.mein ? verlorenText(infoTurm.id) : `${turmName(infoTurm.id)} gehört jetzt dir.`);
  return false;
}

function infoPruefen() {
  if (!infoGueltig()) return;
  infoTurm?.fuellen();
  briefeZeigen();
  for (const b of BEFEHLE) if (befehle[b]) el(`info-${b}`).disabled = !befehle[b].geht();
  const kosten = AUSBAUKOSTEN[infoBau?.typ];
  el("info-ausbau").hidden = !kosten || infoBau.ausbau;
  if (kosten) {
    el("info-ausbau").disabled = !reicht(vorrat, kosten);
    fehltZeigen(el("info-ausbau"), kosten);
  }
}
function infoZeigen(bau) {
  const { id, typ, ausbau } = bau;
  infoBau = bau;
  infoTurm = null;
  befehle = {};
  el("info-titel").textContent = GEBAEUDE[typ].name;
  el("info-text").textContent = GEBAEUDE[typ].text;
  // Bei Bäckereien zählen Feld und Mühle mit.
  const eigen = ertragVon(bau), wirklich = typ === "baeckerei" ? versorgte(betriebe()).get(id) : eigen;
  const jetzt = einzelnProMinute(typ, ausbau, wirklich);
  el("info-ertrag").textContent = `Standort: ${Math.round(eigen * 100)} %. ${
    wirklich === undefined ? `Steht still: ${mangel(betriebe())}.`
      : jetzt ? `Liefert ${jetzt} ${ROHSTOFFE[ERTRAG[typ]]} je Minute${ausbau ? "." : `, mit Ausbau ${einzelnProMinute(typ, true, wirklich)}.`}`
      : "Je besser der Standort, desto mehr backt die Bäckerei."}`;
  el("info-kosten").textContent = ausbau ? "Voll ausgebaut." : "";
  infoOeffnen(true);
}
for (const b of BEFEHLE) el(`info-${b}`).addEventListener("click", () => {
  if (!infoGueltig()) return;
  el("info").close();
  if (befehle[b].geht()) befehle[b].tun();
});
el("info-zu").addEventListener("click", () => el("info").close());
el("info-ausbau").addEventListener("click", () => { if (infoGueltig()) { el("info").close(); ausbauWunsch(infoBau); } });
el("info-abriss").addEventListener("click", () => { el("info").close(); abreissen(infoBau); });

function aktualisieren() {
  landNeu();
  truppe.auffrischen();
  for (const typ of Object.keys(GEBAEUDE)) {
    const k = el(`karte-${typ}`), brief = k.querySelector(".brief");
    k.setAttribute("aria-pressed", String(typ === baustelle.typ()));
    siegelSetzen(brief, meister[typ], MEISTER);
  }
  const laeuft = versorgte(betriebe()), grund = mangel(betriebe());
  for (const b of bauten.values()) {
    b.schildchen.hidden = b.typ !== "baeckerei" || b.imBau || laeuft.has(b.id);
    b.schildchen.textContent = grund;
  }
  baustelle.auffrischen();
  const erobert = GERDATUERME.filter((k) => stand.erobert[k.id]).length;
  el("grenzknopf").textContent = `Gerdas Türme: ${gerdasTuerme(stand).length}${erobert ? `, erobert: ${erobert}` : ""}`;
  vorratZeigen();
  bonusZeigen();
}

// ---------- Vorräte ----------
const fortschritt = new Map();
const symbol = (r) => {
  const s = document.createElement("img");
  s.src = quelle(`grafik/symbol-${r}.webp`);
  s.alt = ROHSTOFFE[r];
  return s;
};

function vorratZeigen() {
  const rate = proMinute(betriebe());
  for (const r of Object.keys(ROHSTOFFE)) {
    el(`vorrat-${r}`).textContent = vorrat[r];
    el(`rate-${r}`).textContent = `+${Math.round(rate[r])}/min`;
  }
  for (const typ of Object.keys(GEBAEUDE)) {
    el(`karte-${typ}`).classList.toggle("zu-teuer", !reicht(vorrat, KOSTEN[typ]));
    fehltZeigen(el(`karte-${typ}`), KOSTEN[typ]);
  }
  mangelAuffrischen();
  if (el("info").open) infoPruefen();
}

function lieferungZeigen(bau, rohstoff, anzahl) {
  if (ruhig) return;
  const l = document.createElement("div");
  l.className = "lieferung";
  Object.assign(l.style, { left: `${bau.ort[0]}px`, top: `${bau.ort[1] - 90}px` });
  l.append(`+${anzahl}`, symbol(rohstoff));
  l.addEventListener("animationend", () => l.remove());
  ebene.append(l);
}

// Das Symbol im Vorrat hüpft, wenn etwas dazukommt.
function huepfen(rohstoff) {
  const li = el(`vorrat-${rohstoff}`).parentElement;
  li.classList.remove("plus");
  void li.offsetWidth;       // startet die Bewegung neu
  li.classList.add("plus");
}

let seitSichern = 0, seitLage = 0;
function wirtschaften(dt) {
  let neu = false;
  arbeiten(dt, vorrat, betriebe(), fortschritt, (id, rohstoff, anzahl) => {
    neu = true;
    huepfen(rohstoff);
    if (bauten.has(id)) lieferungZeigen(bauten.get(id), rohstoff, anzahl);
  });
  if (neu) vorratZeigen();
  truppe.takt(dt);
  if (beendet) return;
  zaehler.pause = Math.max(0, zaehler.pause - dt);
  bonusZeigen();
  if (blase > 0 && (blase -= dt) <= 0) el("meldung").classList.add("zu");
  if (ereignisse.length && (ereignisse[0].rest -= dt) <= 0) {
    ereignisse.shift();
    ereignisseZeigen();
  }
  seitLage += dt;
  if (seitLage > 0.3) {
    seitLage = 0;
    if (el("info").open) infoPruefen();
  }
  seitSichern += dt;
  if (seitSichern > 5) {
    seitSichern = 0;
    sichern();
  }
}

// ---------- Lernstand und Aufgaben für Rohstoffe ----------
const LERNORTE = { ...Object.fromEntries([...Object.entries(GEBAEUDE), ...Object.entries(ARTEN)].map(([typ, { name }]) => [typ, name])), ausbau: "Ausbauten" };
const lernstandFuellen = (ziel) => lernstandZeigen(ziel, statistik, { typen: TYPEN, orte: LERNORTE, meister, noetig: MEISTER });
function fensterOeffnen(id) {
  anhalten(true);
  el(id).showModal();
}
for (const id of ["lernstand", "lohn"]) {
  el(`${id}-zu`).addEventListener("click", () => el(id).close());
  // Das Ereignis kommt verzögert. Ist inzwischen eine Aufgabe offen, steht das Dorf weiter still.
  el(id).addEventListener("close", () => anhalten(beendet || el("aufgabe").open));
}
el("lernstandknopf").addEventListener("click", () => {
  lernstandFuellen(el("lernstand-blatt"));
  fensterOeffnen("lernstand");
});
el("lohn-wahl").append(...Object.entries(BONUS).map(([r, n]) => {
  const k = document.createElement("button");
  k.type = "button";
  k.className = "start zweitrangig";
  k.append(symbol(r), `${n} ${ROHSTOFFE[r]}`);
  k.querySelector("img").alt = "";
  k.addEventListener("click", () => {
    el("lohn").close();
    lohnAufgabe(r);
  });
  return k;
}));

// ---------- Sieg ----------
// Mit dem Sieg endet die Partie endgültig: Das Spiel steht, der Spielstand ist gelöscht. Einstellungen bleiben erhalten.
function siegZeigen() {
  beendet = true;
  speichern("partie", null);
  anhalten(true);
  truppe.nachSieg();
  baustelle.ende();
  if (el("info").open) el("info").close();
  el("warnung").hidden = el("ereignis").hidden = true;
  el("sieg-text").textContent = `Du hast gewonnen. Gerda gratuliert und lädt zu Brot und Suppe ein.`;
  const alle = [...bauten.values()], ausbauten = alle.filter((b) => b.ausbau).length + Object.keys(stand.ausbau).length;
  const zahlenZeigen = (ziel, werte) => ziel.replaceChildren(...Object.entries(werte).map(([name, wert]) => {
    const d = document.createElement("div");
    d.append(Object.assign(document.createElement("dt"), { textContent: name }), Object.assign(document.createElement("dd"), { textContent: wert }));
    return d;
  }));
  zahlenZeigen(el("sieg-gross"), {
    Spielzeit: `${Math.floor(dauer / 60)}:${String(dauer % 60).padStart(2, "0")}`, "Aufgaben gelöst": summe(statistik, geloest), "Türme erobert": zaehler.erobert,
  });
  zahlenZeigen(el("sieg-zahlen"), {
    "Aufgaben für Rohstoffe": zaehler.bonus,
    Wiederholungen: zaehler.wiederholt, "Tipps genutzt": zaehler.tipps, Gebäude: alle.length, Ausbauten: ausbauten, "Einheiten ausgebildet": zaehler.einheiten,
    "Türme verloren": zaehler.verloren, "Überfälle abgewehrt": zaehler.abgewehrt,
  });
  lernstandFuellen(el("sieg-lernstand"));
  el("sieg").showModal();
  for (let i = 0; i < 6; i++) funken(el("sieg-konfetti"), `${[50, 12, 88, 30, 70, 50][i]}%`, `${[30, 60, 50, 10, 40, 20][i]}%`, { anzahl: 20, weite: 260, fall: 120, dauer: 1.6, nach: i * 0.45 });
}
el("sieg-menue").addEventListener("click", () => location.replace("index.html"));
// Der einzige Weg führt ins Hauptmenü. Manche Browser schließen Fenster beim zweiten Escape trotzdem, dann öffnet es sich wieder.
el("sieg").addEventListener("cancel", (e) => e.preventDefault());
el("sieg").addEventListener("close", () => el("sieg").showModal());

// ---------- Aufbau ----------
let truppe = null, baustelle = null;
// Ein Gebäude ohne seinen Schatten, eingepasst in breite mal hoehe
function gebaeudeBild(typ, breite, hoehe, datei = typ) {
  const m = BILDER[typ], [kx, ky, kb, kh] = m.kern, s = Math.min(breite / kb, hoehe / kh), b = document.createElement("span");
  b.className = "karte-bild";
  Object.assign(b.style, {
    // Der Schatten ragt rechts über, zentriert wird das Gebäude.
    width: `${(m.b - kx) * s}px`, marginRight: `${(kx + kb - m.b) * s}px`, height: `${kh * s}px`, backgroundImage: hintergrund(`${ORDNER}/${datei}.webp`),
    backgroundSize: `${m.b * s * (typ === "muehle" ? 8 : 1)}px ${m.h * s}px`, backgroundPosition: `${-kx * s}px ${-ky * s}px`,
  });
  return b;
}
function leisteBauen() {
  el("leiste").append(...Object.entries(GEBAEUDE).map(([typ, g]) => {
    const k = document.createElement("button");
    k.type = "button";
    k.id = `karte-${typ}`;
    k.className = "karte";
    k.style.setProperty("--ton", g.ton);
    const name = document.createElement("span");
    name.className = "karte-name";
    name.textContent = g.name;
    const platz = document.createElement("span");
    platz.className = "karte-platz";
    platz.textContent = g.standort;
    const brief = siegel(meister[typ], MEISTER);
    k.append(gebaeudeBild(typ, typ === "feld" ? 104 : 118, 86), name, kostenZeigen(KOSTEN[typ]), platz, brief);
    k.addEventListener("click", () => karteAntippen(typ));
    return k;
  }));
}

if (partie?.wahl) {
  const w = partie.wahl;
  const thema = lernbereiche(w.klasse, w.gruppe)?.find((t) => t.nr === w.thema)?.titel ?? "";
  el("thema").textContent = `${thema}, ${STUFENNAMEN[w.stufe]}`;
  leisteBauen();
  wetter(el("wetter"), jahreszeit);
  el("ansage-tier").style.backgroundImage = hintergrund("grafik/figur-eule.webp");
  el("lohn-tier").style.backgroundImage = hintergrund("grafik/figur-hamster.webp");
  el("sieg-links").style.backgroundImage = hintergrund("grafik/figur-wache.webp");
  el("sieg-rechts").style.backgroundImage = hintergrund("grafik/figur-werfer.webp");
  document.body.style.setProperty("--gerda", hintergrund("grafik/gerda.webp"));
  el("ansage-tier").addEventListener("click", blaseZeigen);
  el("vorrat").append(...Object.keys(ROHSTOFFE).map((r) => {
    const li = document.createElement("li"), zahl = document.createElement("strong"), rate = document.createElement("small");
    zahl.id = `vorrat-${r}`;
    rate.id = `rate-${r}`;
    li.append(symbol(r), zahl, rate);
    return li;
  }));
  // Die Bautafel sitzt knapp über der Gebäudeleiste.
  new ResizeObserver(() => document.body.style.setProperty("--leiste", `${el("leiste").offsetHeight}px`)).observe(el("leiste"));
  Object.assign(el("welt").style, { width: `${KARTE.breite}px`, height: `${KARTE.hoehe}px` });
  // Die Karte liegt in Kacheln, damit das iPad nur den sichtbaren Teil im Bildspeicher halten muss.
  el("boden").append(...Array.from({ length: 6 }, (_, i) => Object.assign(new Image(), { src: quelle(`${ORDNER}/karte-${i}.webp`), alt: "", draggable: false })));
  const blick = ansicht(el("ansicht"), el("welt"), KARTE.breite, KARTE.hoehe,
    { oben: 0, unten: () => el("leiste").offsetHeight - 14 });
  blick.zentrieren(KARTE.dorfplatz[0] + 70, KARTE.dorfplatz[1] - 10, 0.92);
  for (const bau of bauten.values()) {
    knopfZeigen(bau);
    gebaeudeZeigen(bau, false);
  }
  dorfBeleben(true);
  baustelle = platzieren({
    rahmen: el("ansicht"), boden: el("boden"), ebene, tafel: el("bautafel"), text: el("bautafel-text"), ja: el("bautafel-ja"), nein: el("bautafel-nein"),
    bild, bilder: BILDER, blick, melden, dorfplatz: KARTE.dorfplatz,
    namen: (typ) => GEBAEUDE[typ].name,
    bauten: () => [...bauten.values(), ...stand.dorf.bauten.map((b) => ({ ...b, fremd: true }))],
    land: () => land,
    ziele: () => GERDATUERME.filter((k) => !stand.erobert[k.id]).map((k) => k.ort),
    // Baustellen zählen schon mit.
    feinde: () => [GERDABURG.ort, ...gerdasTuerme(stand).map((k) => k.ort), ...stand.dorf.bauten.filter((b) => b.typ === "turm" && b.rest).map((b) => b.ort)],
    gewaehlt: bauWunsch,
    abgebrochen: () => { melden(TIPP); aktualisieren(); },
  });
  truppe = feld({
    rahmen: el("ansicht"), ebene, bild, bilder: BILDER, ordner: ORDNER, jahr, blick, melden, wichtig, turmName, turmInfo, weg,
    zaehlen: (was) => { zaehler[was] += 1; },
    tafel: el("trupptafel"), tafelText: el("trupptafel-text"), arten: [...document.querySelectorAll("#trupptafel [data-art]")],
    banner: bannerZeigen,
    warnen: (text) => { el("warnung").textContent = text; el("warnung").hidden = !text; },
    eigene: eigeneTuerme,
    bauten: () => [...bauten.values()],
    gerdaFertig,
    dorfplatz: KARTE.dorfplatz,
    beute: () => { for (const [r, n] of Object.entries(BEUTE)) vorrat[r] += n; },
    gewaehlt: () => { baustelle.ende(); aktualisieren(); },
    sekunden: () => dauer,
    geaendert: () => { sichern(); aktualisieren(); },
    sieg: siegZeigen,
  }, stand);
  el("bonusknopf").addEventListener("click", () => fensterOeffnen("lohn"));
  const hilfe = einfuehrung({ jahreszeit: () => jahreszeit, geoeffnet: () => anhalten(true), geschlossen: () => anhalten(false) });
  el("hilfeknopf").addEventListener("click", hilfe.oeffnen);
  el("trupptafel-nein").addEventListener("click", () => { truppe.waehlen(null); melden(TIPP); });
  // Der Knopf springt vom Dorf zu Gerdas Türmen, weiter zu ihrer Burg und zurück.
  el("grenzknopf").addEventListener("click", () => {
    const orte = [[KARTE.dorfplatz[0] + 70, KARTE.dorfplatz[1] - 10], [GERDATUERME[1].ort[0] - 200, GERDATUERME[1].ort[1]], [GERDABURG.ort[0] - 180, GERDABURG.ort[1]]];
    const [x] = blick.mitte(), hier = orte.filter((o, i) => i && x > (o[0] + orte[i - 1][0]) / 2).length;
    blick.zentrieren(...orte[(hier + 1) % orte.length], undefined, true);
  });
  setInterval(() => { if (!document.hidden && !stand.sieg && !hilfe.offen()) dauer += 1; }, 1000);
  euleKreist();
  aktualisieren();
  beiTakt(wirtschaften);
  addEventListener("pagehide", sichern);
  // Wer schon ein Dorf hat, kennt das Spiel und wird nicht unterbrochen.
  if (!hilfe.gesehen() && !bauten.size) hilfe.oeffnen();
  // Zurück aus dem Menü zeigt Safari die alte Seite samt altem Stand. Dann neu laden.
  addEventListener("pageshow", (e) => e.persisted && location.reload());
}
