import { KARTE } from "./karte.js";
import { MASSE } from "./bilder.js";
import { JAHRESZEITEN, jahreszeitLesen } from "./jahreszeit.js";
import { GEBAEUDE, PLATZARTEN } from "./gebaeude.js";
import { lernbereiche } from "./lehrplan.js";
import { ansicht } from "./ansicht.js";
import { figur, beiTakt } from "./figuren.js";
import {
  ROHSTOFFE, START, KOSTEN, AUSBAUKOSTEN, fehlend, reicht, zahlen, erstattung, kostenText,
  versorgte, mangel, proMinute, einzelnProMinute, arbeiten,
} from "./wirtschaft.js";
import { GERDATUERME, TURMNAMEN, WACHENKOSTEN, standLesen } from "./grenze.js";
import { grenzland } from "./grenzland.js";
import { aufgabeStellen } from "./aufgabe.js";
import { TYPEN } from "./aufgaben/potenzen.js";
import { laden, speichern } from "./speicher.js";

const BAUZEIT = 3500;
const MEISTER = 3;   // so viele Lösungen mit höchstens Tipp 1 geben einen Aufgabentyp frei
const STUFENNAMEN = { 1: "leicht", 2: "mittel", 3: "schwer" };

const el = (id) => document.getElementById(id);
const ebene = el("objekte");
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const zufall = (a, b) => a + Math.random() * (b - a);
const streuen = ([x, y], r) => [x + zufall(-r, r), y + zufall(-r, r) * 0.67];

const partie = laden("partie", null);
if (!partie?.wahl) location.replace("index.html");
const jahreszeit = jahreszeitLesen(partie?.wahl?.jahreszeit), jahr = JAHRESZEITEN[jahreszeit];
const BILDER = MASSE[jahreszeit], ORDNER = `grafik/${jahreszeit}`;
document.body.classList.add(jahreszeit);
const bauten = Object.fromEntries(
  Object.entries(partie?.bauten ?? {}).filter(([platz, typ]) =>
    GEBAEUDE[typ] && KARTE.plaetze.some((p) => p.id === platz && p.art === GEBAEUDE[typ].platz)));

const meister = Object.fromEntries([...Object.keys(GEBAEUDE), "wache"].map((typ) => [typ, Math.min(MEISTER, Number(partie?.meister?.[typ]) || 0)]));
const ausbau = Object.fromEntries(Object.keys(partie?.ausbau ?? {}).filter((id) => AUSBAUKOSTEN[bauten[id]]).map((id) => [id, true]));
const vorrat = Object.fromEntries(Object.entries(START).map(([r, n]) => {
  const alt = partie?.vorrat?.[r];
  return [r, Number.isFinite(alt) && alt >= 0 ? Math.floor(alt) : n];
}));
const stand = standLesen(partie?.grenze, (id) => bauten[id] === "turm");
const statistik = Object.fromEntries(Object.keys(TYPEN).map((typ) => [typ, [0, 1].map((i) => Number(partie?.statistik?.[typ]?.[i]) || 0)]));
let dauer = Number(partie?.dauer) || 0;   // Sekunden mit sichtbarem Spiel, Aufgaben zählen mit
let beendet = false;
const sichern = () => {
  if (!beendet) speichern("partie", { ...partie, bauten, meister, ausbau, vorrat, grenze: stand, statistik, dauer });
};

const plaetze = new Map(KARTE.plaetze.map((p) => [p.id, { ...p, teile: [], figuren: [] }]));
let gewaehlterTyp = null;
let gewaehlterPlatz = null;

// ---------- Darstellung ----------
function bild(name, [x, y], klasse = "", m = BILDER[name], ordner = ORDNER) {
  const d = document.createElement("div");
  d.className = `objekt ${klasse}`;
  Object.assign(d.style, {
    left: `${x - m.x}px`, top: `${y - m.y}px`, width: `${m.b}px`, height: `${m.h}px`,
    zIndex: Math.round(y), backgroundImage: `url("${ordner}/${name}.webp")`,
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

// Ausgebaute Gebäude tragen ein goldenes Banner.
const BANNER = { b: 132, h: 105.6, x: 30.8, y: 79.2 };
function bannerZeigen(platz, neu) {
  const m = BILDER[bauten[platz.id]], rechts = m.kern[0] + m.kern[2] - m.x;
  platz.teile.push(bild("banner", [platz.ort[0] + rechts - 14, platz.ort[1] + 34], neu ? "waechst" : "", BANNER, "grafik"));
}

function gebaeudeZeigen(platz, typ, neu) {
  const g = GEBAEUDE[typ];
  const haus = bild(typ, platz.ort, `${typ === "muehle" ? "dreht" : ""} ${neu ? "waechst" : ""}`);
  platz.teile.push(haus, ...rauch(platz.ort, g.rauch));
  if (ausbau[platz.id]) bannerZeigen(platz, neu);
  if (g.tier) {
    const f = figur(ebene, g.tier, { tempo: zufall(22, 30) });
    platz.figuren.push(f);
    const hin = platz.weg.toReversed(), zurueck = platz.weg;
    f.stellen(...hin[0]);
    const pendeln = () => f.warten(zufall(1, 5), () => f.gehen(hin.slice(0, -1).concat([streuen(KARTE.dorfplatz, 26)]),
      () => f.warten(zufall(1, 4), () => f.gehen(zurueck.slice(1), pendeln))));
    pendeln();
  }
}

function platzKnopf(platz) {
  const k = platz.knopf = document.createElement("button");
  k.type = "button";
  k.className = "platz";
  Object.assign(k.style, { left: `${platz.ort[0]}px`, top: `${platz.ort[1]}px` });
  k.addEventListener("click", () => platzAntippen(platz));
  ebene.append(k);
  platz.pfosten = bild("bauplatz", platz.ort, "pfosten");
  platz.schildchen = document.createElement("p");
  platz.schildchen.className = "schildchen";
  Object.assign(platz.schildchen.style, { left: `${platz.ort[0]}px`, top: `${platz.ort[1] + 26}px` });
  ebene.append(platz.schildchen);
}

// ---------- Dorfleben ----------
const gaense = [];
let haeuser = 0;

function dorfBeleben(sofort) {
  const anzahl = Object.keys(bauten).length;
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
    rauch(ort, [[-25, -95]]);
    haeuser += 1;
  }
}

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
const freie = (art) => [...plaetze.values()].filter((p) => p.art === art && !bauten[p.id]);
const betriebe = () => [...plaetze.values()].filter((p) => bauten[p.id] && !p.imBau)
  .map((p) => ({ id: p.id, typ: bauten[p.id], ausbau: Boolean(ausbau[p.id]) }));
const fehltText = (kosten) => `Es fehlen ${kostenText(fehlend(vorrat, kosten))}.`;
const melden = (text) => { el("meldung").textContent = text; };

// Vor jedem Bau steht eine Aufgabe, bis der Meisterbrief für dieses Gebäude erreicht ist.
function bauWunsch(platz, typ) {
  if (!reicht(vorrat, KOSTEN[typ])) return melden(`${GEBAEUDE[typ].name}: ${fehltText(KOSTEN[typ])}`);
  if (meister[typ] >= MEISTER) return bauen(platz, typ);
  aufgabeStellen({
    typ: TYPEN[typ],
    stufe: partie.wahl.stufe,
    titel: `${GEBAEUDE[typ].name} bauen`,
    knopf: "Bauen",
    geloest: (tipps) => loesungZaehlen(typ, tipps, `${GEBAEUDE[typ].name} baust du in dieser Partie ab jetzt ohne Aufgabe.`),
    weiter: () => bauen(platz, typ),
  });
}

function inStatistik(typ, tipps) {
  statistik[typ][0] += 1;
  if (tipps <= 1) statistik[typ][1] += 1;
}

function loesungZaehlen(typ, tipps, frei) {
  inStatistik(typ, tipps);
  if (tipps > 1) return `Für den Meisterbrief zählen Lösungen mit höchstens Tipp 1. Stand: ${meister[typ]} von ${MEISTER}.`;
  meister[typ] += 1;
  sichern();
  aktualisieren();
  return meister[typ] < MEISTER
    ? `Meisterbrief: ${meister[typ]} von ${MEISTER}.`
    : `Meisterbrief erreicht. ${frei}`;
}

function ausbauWunsch(platz, typ) {
  aufgabeStellen({
    typ: TYPEN.ausbau,
    stufe: partie.wahl.stufe,
    titel: `${GEBAEUDE[typ].name} ausbauen`,
    knopf: "Ausbauen",
    geloest: (tipps) => {
      inStatistik("ausbau", tipps);
      return "Der Ausbau kann beginnen.";
    },
    weiter: () => {
      zahlen(vorrat, AUSBAUKOSTEN[typ]);
      ausbau[platz.id] = true;
      sichern();
      bannerZeigen(platz, true);
      euleZurBaustelle(platz.ort);
      melden(`${GEBAEUDE[typ].name} ausgebaut.`);
      grenze.zug();
      aktualisieren();
    },
  });
}

// Bezahlt wird erst nach der gelösten Aufgabe.
function bauen(platz, typ) {
  zahlen(vorrat, KOSTEN[typ]);
  bauten[platz.id] = typ;
  sichern();
  gewaehlterTyp = gewaehlterPlatz = null;
  const geruest = bild("baustelle", platz.ort, "waechst");
  platz.teile.push(geruest);
  platz.imBau = true;
  euleZurBaustelle(platz.ort);
  melden(`Die Eule leitet den Bau: ${GEBAEUDE[typ].name}.`);
  grenze.zug();
  aktualisieren();
  setTimeout(() => {
    platz.imBau = false;
    gebaeudeZeigen(platz, typ, true);
    dorfBeleben(false);
    if (typ === "turm") grenze.grenzeZiehen();
    aktualisieren();
    const ohne = typ === "baeckerei" && !versorgte(betriebe()).has(platz.id);
    melden(`${GEBAEUDE[typ].name} fertig. ${ohne ? `${mangel(betriebe())} noch.` : GEBAEUDE[typ].text}`);
    setTimeout(() => geruest.remove(), ruhig ? 0 : 1300);
  }, ruhig ? 300 : BAUZEIT);
}

function wachenWunsch(id) {
  const ausbilden = () => {
    zahlen(vorrat, WACHENKOSTEN);
    grenze.neueWache(id);
    melden(`Eine neue Wache ist unterwegs: ${turmName(id)}.`);
    grenze.zug();
    sichern();
    aktualisieren();
  };
  if (meister.wache >= MEISTER) return ausbilden();
  aufgabeStellen({
    typ: TYPEN.wache,
    stufe: partie.wahl.stufe,
    titel: "Wache ausbilden",
    knopf: "Ausbilden",
    geloest: (tipps) => loesungZaehlen("wache", tipps, "Wachen bildest du in dieser Partie ab jetzt ohne Aufgabe aus."),
    weiter: ausbilden,
  });
}

function abreissen(platz) {
  if (bauten[platz.id] === "turm") {
    if (grenze.beteiligt(platz.id)) return melden(`Während der ${jahr.schlacht} bleibt der Turm stehen.`);
    grenze.raeumen(platz.id);
  }
  const zurueck = erstattung(bauten[platz.id], ausbau[platz.id]);
  for (const [r, n] of Object.entries(zurueck)) vorrat[r] += n;
  delete bauten[platz.id];
  delete ausbau[platz.id];
  grenze.grenzeZiehen();
  fortschritt.delete(platz.id);
  sichern();
  platz.teile.splice(0).forEach((t) => t.remove());
  platz.figuren.splice(0).forEach((f) => f.entfernen());
  melden(`Der Bauplatz ist wieder frei. Du bekommst ${kostenText(zurueck)} zurück.`);
  aktualisieren();
}

function platzAntippen(platz) {
  const typ = bauten[platz.id];
  if (platz.imBau) return;
  if (typ) return infoZeigen(platz, typ);
  if (gewaehlterTyp) {
    if (GEBAEUDE[gewaehlterTyp].platz === platz.art) return bauWunsch(platz, gewaehlterTyp);
    return melden(`${GEBAEUDE[gewaehlterTyp].name}: Dafür brauchst du einen Platz der Art ${PLATZARTEN[GEBAEUDE[gewaehlterTyp].platz]}.`);
  }
  gewaehlterPlatz = gewaehlterPlatz === platz ? null : platz;
  melden(gewaehlterPlatz ? `${PLATZARTEN[platz.art]}: Wähle unten, was hier entstehen soll.` : "Wähle ein Gebäude oder tippe auf einen Bauplatz.");
  aktualisieren();
}

function karteAntippen(typ) {
  const g = GEBAEUDE[typ];
  if (gewaehlterPlatz) {
    if (gewaehlterPlatz.art === g.platz) return bauWunsch(gewaehlterPlatz, typ);
    gewaehlterPlatz = null;
  }
  gewaehlterTyp = gewaehlterTyp === typ ? null : typ;
  if (!gewaehlterTyp) melden("Wähle ein Gebäude oder tippe auf einen Bauplatz.");
  else if (freie(g.platz).length && !reicht(vorrat, KOSTEN[typ])) {
    gewaehlterTyp = null;
    melden(`${g.name}: ${fehltText(KOSTEN[typ])}`);
  } else if (freie(g.platz).length) melden(`${g.name}: Tippe auf einen leuchtenden Bauplatz (${PLATZARTEN[g.platz]}).`);
  else {
    gewaehlterTyp = null;
    melden(`${g.name}: Hier ist kein passender Platz mehr frei (${PLATZARTEN[g.platz]}).`);
  }
  aktualisieren();
}

const ERTRAG = { holzfaeller: "holz", steinbruch: "stein", baeckerei: "brot" };
let infoPlatz = null;
let hauptKnopf = null;   // { text, geht(), tun() } für Türme: Wache ausbilden oder Schlacht
const turmName = (id) => (stand.erobert[id] ? TURMNAMEN[id].replace("Gerdas ", "Eroberter ") : TURMNAMEN[id]);
const wachenText = (n) => (n === 1 ? "1 Wache" : `${n} Wachen`);

const ausbildung = (id) => ({
  text: "Wache ausbilden",
  geht: () => reicht(vorrat, WACHENKOSTEN) && grenze.platzFuer(id) > 0 && !grenze.beteiligt(id),
  tun: () => wachenWunsch(id),
});

// Gerdas Türme und eroberte Türme jenseits der Grenze
function turmInfo(id) {
  infoPlatz = null;
  const n = stand.wachen[id];
  el("info-titel").textContent = turmName(id);
  if (stand.erobert[id]) {
    el("info-text").textContent = `Dieser Turm gehört dir. Besetzung: ${n} von 3 Wachen.`;
    el("info-ertrag").textContent = "";
    el("info-kosten").textContent = `Wache: ${kostenText(WACHENKOSTEN)}.`;
    hauptKnopf = ausbildung(id);
  } else {
    const von = grenze.angriffVon(id), k = GERDATUERME.find((t) => t.id === id);
    el("info-text").textContent = `Gerda hat hier ${n ? wachenText(n) : "gerade keine Wache"}.`;
    el("info-ertrag").textContent = von ? `Dein Angriff: ${wachenText(stand.wachen[von])} von ${turmName(von)}.` : "";
    el("info-kosten").textContent = von ? "" : bauten[k.gegenueber] === "turm"
      ? `Bilde zuerst Wachen in deinem ${TURMNAMEN[k.gegenueber]} aus.`
      : "Baue gegenüber im Grenzland einen Turm und bilde dort Wachen aus.";
    hauptKnopf = { text: jahr.schlacht, geht: () => grenze.ruhe() && Boolean(grenze.angriffVon(id)), tun: () => grenze.angreifen(id) };
  }
  infoOeffnen(false);
}

function infoOeffnen(eigen) {
  el("info-abriss").hidden = !eigen;
  el("info-haupt").hidden = !hauptKnopf;
  if (hauptKnopf) el("info-haupt").textContent = hauptKnopf.text;
  // Neben dem roten Hauptknopf eines Turms ist der Ausbau die ruhigere Wahl.
  el("info-ausbau").classList.toggle("zweitrangig", Boolean(hauptKnopf));
  infoPruefen();
  el("info").showModal();
}

function infoPruefen() {
  if (hauptKnopf) el("info-haupt").disabled = !hauptKnopf.geht();
  const kosten = AUSBAUKOSTEN[bauten[infoPlatz?.id]];
  el("info-ausbau").hidden = !kosten || Boolean(ausbau[infoPlatz.id]);
  if (kosten) el("info-ausbau").disabled = !reicht(vorrat, kosten);
}
function infoZeigen(platz, typ) {
  infoPlatz = platz;
  el("info-titel").textContent = GEBAEUDE[typ].name;
  el("info-text").textContent = GEBAEUDE[typ].text;
  const jetzt = einzelnProMinute(typ, ausbau[platz.id]), kosten = AUSBAUKOSTEN[typ];
  const ohne = typ === "baeckerei" && !versorgte(betriebe()).has(platz.id);
  el("info-ertrag").textContent = ohne ? `Steht still: ${mangel(betriebe())}.`
    : jetzt ? `Liefert ${jetzt} ${ROHSTOFFE[ERTRAG[typ]]} je Minute${ausbau[platz.id] ? "." : `, mit Ausbau ${einzelnProMinute(typ, true)}.`}` : "";
  el("info-kosten").textContent = ausbau[platz.id] ? "Voll ausgebaut."
      : `Ausbau: ${kostenText(kosten)}.`;
  hauptKnopf = null;
  if (typ === "turm") {
    el("info-titel").textContent = TURMNAMEN[platz.id];
    el("info-ertrag").textContent = `Besetzung: ${wachenText(stand.wachen[platz.id])}. Eine neue Wache kostet ${kostenText(WACHENKOSTEN)}.`;
    hauptKnopf = ausbildung(platz.id);
  }
  el("info-abriss").title = `Zurück: ${kostenText(erstattung(typ, ausbau[platz.id]))}`;
  infoOeffnen(true);
}
el("info-haupt").addEventListener("click", () => { el("info").close(); hauptKnopf.tun(); });
el("info-zu").addEventListener("click", () => el("info").close());
el("info-ausbau").addEventListener("click", () => { el("info").close(); ausbauWunsch(infoPlatz, bauten[infoPlatz.id]); });
el("info-abriss").addEventListener("click", () => { el("info").close(); abreissen(infoPlatz); });

function aktualisieren() {
  for (const p of plaetze.values()) {
    const typ = bauten[p.id];
    p.pfosten.hidden = Boolean(typ);
    p.knopf.classList.toggle("belegt", Boolean(typ));
    p.knopf.classList.toggle("passt", !typ && Boolean(gewaehlterTyp) && GEBAEUDE[gewaehlterTyp].platz === p.art);
    p.knopf.classList.toggle("gewaehlt", p === gewaehlterPlatz);
    // Fertige Gebäude sind höher als ihr Bauplatz, daher liegt die Tippfläche darüber.
    p.knopf.style.zIndex = Math.round(p.ort[1]) + 1;
    p.knopf.setAttribute("aria-label", typ ? GEBAEUDE[typ].name : `Freier Bauplatz, ${PLATZARTEN[p.art]}`);
  }
  for (const [typ, g] of Object.entries(GEBAEUDE)) {
    const k = el(`karte-${typ}`), n = freie(g.platz).length;
    k.setAttribute("aria-pressed", String(typ === gewaehlterTyp));
    k.classList.toggle("unpassend", !n || Boolean(gewaehlterPlatz && gewaehlterPlatz.art !== g.platz));
    const brief = k.querySelector(".brief");
    brief.dataset.stand = meister[typ];
    brief.setAttribute("aria-label", `Meisterbrief ${meister[typ]} von ${MEISTER}`);
    k.querySelector(".karte-platz").textContent = `${PLATZARTEN[g.platz]}, ${n} frei`;
  }
  const laeuft = versorgte(betriebe()), grund = mangel(betriebe());
  for (const p of plaetze.values()) {
    p.schildchen.hidden = bauten[p.id] !== "baeckerei" || p.imBau || laeuft.has(p.id);
    p.schildchen.textContent = grund;
  }
  const erobert = GERDATUERME.filter((k) => stand.erobert[k.id]).length;
  el("grenzknopf").textContent = `Grenztürme: ${erobert} von ${GERDATUERME.length}`;
  vorratZeigen();
}

// ---------- Vorräte ----------
const fortschritt = new Map();
const symbol = (r) => {
  const s = document.createElement("img");
  s.src = `grafik/symbol-${r}.webp`;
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
    const fehlt = fehlend(vorrat, KOSTEN[typ]);
    el(`karte-${typ}`).classList.toggle("zu-teuer", Object.keys(fehlt).length > 0);
    for (const k of el(`karte-${typ}`).querySelectorAll("[data-rohstoff]")) k.classList.toggle("fehlt", k.dataset.rohstoff in fehlt);
  }
  if (el("info").open) infoPruefen();
}

function lieferungZeigen(platz, rohstoff, anzahl) {
  if (ruhig) return;
  const l = document.createElement("div");
  l.className = "lieferung";
  Object.assign(l.style, { left: `${platz.ort[0]}px`, top: `${platz.ort[1] - 90}px` });
  l.append(`+${anzahl}`, symbol(rohstoff));
  l.addEventListener("animationend", () => l.remove());
  ebene.append(l);
}

let seitSichern = 0;
function wirtschaften(dt) {
  let neu = false;
  arbeiten(dt, vorrat, betriebe(), fortschritt, (id, rohstoff, anzahl) => {
    neu = true;
    if (plaetze.has(id)) lieferungZeigen(plaetze.get(id), rohstoff, anzahl);
  });
  if (neu) vorratZeigen();
  grenze.takt(dt);
  seitSichern += dt;
  if (seitSichern > 5) {
    seitSichern = 0;
    sichern();
  }
}

// ---------- Sieg ----------
function siegZeigen() {
  grenze.nachSieg();
  sichern();
  const geloest = Object.values(statistik).reduce((s, [n]) => s + n, 0);
  el("sieg-text").textContent = `Alle drei Türme von Gerda sind übernommen, nach ${Math.max(1, Math.round(dauer / 60))} Minuten und ${geloest} gelösten Aufgaben. Gerda gratuliert und lädt zu Brot und Suppe ein.`;
  el("sieg-tabelle").replaceChildren(...Object.entries(statistik).filter(([, [n]]) => n).map(([typ, werte]) => {
    const tr = document.createElement("tr");
    tr.append(...[TYPEN[typ].titel, ...werte].map((w) => Object.assign(document.createElement("td"), { textContent: w })));
    return tr;
  }));
  el("sieg").showModal();
}
el("sieg-weiter").addEventListener("click", () => el("sieg").close());
el("sieg-neu").addEventListener("click", () => {
  beendet = true;
  speichern("partie", null);
  location.href = "index.html";
});

// ---------- Aufbau ----------
let grenze = null;
function leisteBauen() {
  el("leiste").append(...Object.entries(GEBAEUDE).map(([typ, g]) => {
    const k = document.createElement("button");
    k.type = "button";
    k.id = `karte-${typ}`;
    k.className = "karte";
    const m = BILDER[typ], [kx, ky, kb, kh] = m.kern, s = Math.min(74 / kh, 124 / kb);
    const b = document.createElement("span");
    b.className = "karte-bild";
    Object.assign(b.style, {
      width: `${kb * s}px`, height: `${kh * s}px`, backgroundImage: `url("${ORDNER}/${typ}.webp")`,
      backgroundSize: `${m.b * s * (typ === "muehle" ? 8 : 1)}px ${m.h * s}px`, backgroundPosition: `${-kx * s}px ${-ky * s}px`,
    });
    const name = document.createElement("span");
    name.className = "karte-name";
    name.textContent = g.name;
    const platz = document.createElement("span");
    platz.className = "karte-platz";
    const brief = document.createElement("span");
    brief.className = "brief";
    brief.setAttribute("role", "img");
    brief.append(...Array.from({ length: MEISTER }, () => document.createElement("i")));
    const kosten = document.createElement("span");
    kosten.className = "karte-kosten";
    kosten.append(...Object.entries(KOSTEN[typ]).map(([r, n]) => {
      const t = document.createElement("span");
      t.dataset.rohstoff = r;
      t.append(symbol(r), String(n));
      return t;
    }));
    k.append(b, name, kosten, platz, brief);
    k.addEventListener("click", () => karteAntippen(typ));
    return k;
  }));
}

if (partie?.wahl) {
  const w = partie.wahl;
  const thema = lernbereiche(w.klasse, w.gruppe)?.find((t) => t.nr === w.thema)?.titel ?? "";
  el("thema").textContent = `${thema}, ${STUFENNAMEN[w.stufe]}`;
  leisteBauen();
  el("vorrat").append(...Object.keys(ROHSTOFFE).map((r) => {
    const li = document.createElement("li"), zahl = document.createElement("strong"), rate = document.createElement("small");
    zahl.id = `vorrat-${r}`;
    rate.id = `rate-${r}`;
    li.append(symbol(r), zahl, rate);
    return li;
  }));
  Object.assign(el("welt").style, { width: `${KARTE.breite}px`, height: `${KARTE.hoehe}px` });
  // Die Karte liegt in Kacheln, damit das iPad nur den sichtbaren Teil im Bildspeicher halten muss.
  el("boden").append(...Array.from({ length: 6 }, (_, i) => Object.assign(new Image(), { src: `${ORDNER}/karte-${i}.jpg`, alt: "", draggable: false })));
  plaetze.forEach(platzKnopf);
  const blick = ansicht(el("ansicht"), el("welt"), KARTE.breite, KARTE.hoehe,
    { oben: 0, unten: () => el("leiste").offsetHeight - 14 });
  blick.zentrieren(KARTE.dorfplatz[0] + 70, KARTE.dorfplatz[1] - 10, 0.92);
  for (const [id, typ] of Object.entries(bauten)) gebaeudeZeigen(plaetze.get(id), typ, false);
  dorfBeleben(true);
  grenze = grenzland({
    ebene, bild, bilder: BILDER, ordner: ORDNER, jahr, plaetze, ausbau, blick, melden,
    warnen: (text) => { el("warnung").textContent = text; el("warnung").hidden = !text; },
    istMein: (id) => bauten[id] === "turm",
    dorfplatz: KARTE.dorfplatz,
    turmAntippen: turmInfo,
    sekunden: () => dauer,
    geaendert: () => { sichern(); aktualisieren(); },
    sieg: siegZeigen,
  }, stand);
  // Der Grenzknopf springt zwischen Grenze und Dorf hin und her.
  el("grenzknopf").addEventListener("click", () => {
    const [fx, fy] = GERDATUERME[1].ort.map((v, i) => (v + plaetze.get("g2").ort[i]) / 2);
    if (blick.mitte()[0] < (fx + KARTE.dorfplatz[0]) / 2) blick.zentrieren(fx, fy, undefined, true);
    else blick.zentrieren(KARTE.dorfplatz[0] + 70, KARTE.dorfplatz[1] - 10, undefined, true);
  });
  setInterval(() => { if (!document.hidden && !stand.sieg) dauer += 1; }, 1000);
  euleKreist();
  aktualisieren();
  beiTakt(wirtschaften);
  addEventListener("pagehide", sichern);
  // Zurück aus dem Menü zeigt Safari die alte Seite samt altem Stand. Dann neu laden.
  addEventListener("pageshow", (e) => e.persisted && location.reload());
}
