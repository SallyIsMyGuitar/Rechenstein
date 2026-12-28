import { KARTE } from "./karte.js";
import { BILDER } from "./bilder.js";
import { GEBAEUDE, PLATZARTEN } from "./gebaeude.js";
import { lernbereiche } from "./lehrplan.js";
import { ansicht } from "./ansicht.js";
import { figur } from "./figuren.js";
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
const bauten = Object.fromEntries(
  Object.entries(partie?.bauten ?? {}).filter(([platz, typ]) =>
    GEBAEUDE[typ] && KARTE.plaetze.some((p) => p.id === platz && p.art === GEBAEUDE[typ].platz)));

const meister = Object.fromEntries(Object.keys(GEBAEUDE).map((typ) => [typ, Math.min(MEISTER, Number(partie?.meister?.[typ]) || 0)]));
const sichern = () => speichern("partie", { ...partie, bauten, meister });

const plaetze = new Map(KARTE.plaetze.map((p) => [p.id, { ...p, teile: [], figuren: [] }]));
let gewaehlterTyp = null;
let gewaehlterPlatz = null;

// ---------- Darstellung ----------
function bild(name, [x, y], klasse = "") {
  const m = BILDER[name];
  const d = document.createElement("div");
  d.className = `objekt ${klasse}`;
  Object.assign(d.style, {
    left: `${x - m.x}px`, top: `${y - m.y}px`, width: `${m.b}px`, height: `${m.h}px`,
    zIndex: Math.round(y), backgroundImage: `url("grafik/${name}.webp")`,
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

function gebaeudeZeigen(platz, typ, neu) {
  const g = GEBAEUDE[typ];
  const haus = bild(typ, platz.ort, `${typ === "muehle" ? "dreht" : ""} ${neu ? "waechst" : ""}`);
  platz.teile.push(haus, ...rauch(platz.ort, g.rauch));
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
const melden = (text) => { el("meldung").textContent = text; };

// Vor jedem Bau steht eine Aufgabe, bis der Meisterbrief für dieses Gebäude erreicht ist.
function bauWunsch(platz, typ) {
  if (meister[typ] >= MEISTER) return bauen(platz, typ);
  aufgabeStellen({
    typ: TYPEN[typ],
    stufe: partie.wahl.stufe,
    titel: `${GEBAEUDE[typ].name} bauen`,
    knopf: "Bauen",
    geloest: (tipps) => loesungZaehlen(typ, tipps),
    weiter: () => bauen(platz, typ),
  });
}

function loesungZaehlen(typ, tipps) {
  if (tipps > 1) return `Für den Meisterbrief zählen Lösungen mit höchstens Tipp 1. Stand: ${meister[typ]} von ${MEISTER}.`;
  meister[typ] += 1;
  sichern();
  aktualisieren();
  return meister[typ] < MEISTER
    ? `Meisterbrief: ${meister[typ]} von ${MEISTER}.`
    : `Meisterbrief erreicht. ${GEBAEUDE[typ].name} baust du in dieser Partie ab jetzt ohne Aufgabe.`;
}

function bauen(platz, typ) {
  bauten[platz.id] = typ;
  sichern();
  gewaehlterTyp = gewaehlterPlatz = null;
  const geruest = bild("baustelle", platz.ort, "waechst");
  platz.teile.push(geruest);
  platz.imBau = true;
  euleZurBaustelle(platz.ort);
  melden(`Die Eule leitet den Bau: ${GEBAEUDE[typ].name}.`);
  aktualisieren();
  setTimeout(() => {
    platz.imBau = false;
    gebaeudeZeigen(platz, typ, true);
    dorfBeleben(false);
    aktualisieren();
    melden(`${GEBAEUDE[typ].name} fertig. ${GEBAEUDE[typ].text}`);
    setTimeout(() => geruest.remove(), ruhig ? 0 : 1300);
  }, ruhig ? 300 : BAUZEIT);
}

function abreissen(platz) {
  delete bauten[platz.id];
  sichern();
  platz.teile.splice(0).forEach((t) => t.remove());
  platz.figuren.splice(0).forEach((f) => f.entfernen());
  melden("Der Bauplatz ist wieder frei.");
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
  else if (freie(g.platz).length) melden(`${g.name}: Tippe auf einen leuchtenden Bauplatz (${PLATZARTEN[g.platz]}).`);
  else {
    gewaehlterTyp = null;
    melden(`${g.name}: Hier ist kein passender Platz mehr frei (${PLATZARTEN[g.platz]}).`);
  }
  aktualisieren();
}

let infoPlatz = null;
function infoZeigen(platz, typ) {
  infoPlatz = platz;
  el("info-titel").textContent = GEBAEUDE[typ].name;
  el("info-text").textContent = GEBAEUDE[typ].text;
  el("info").showModal();
}
el("info-zu").addEventListener("click", () => el("info").close());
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
}

// ---------- Aufbau ----------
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
      width: `${kb * s}px`, height: `${kh * s}px`, backgroundImage: `url("grafik/${typ}.webp")`,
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
    k.append(b, name, platz, brief);
    k.addEventListener("click", () => karteAntippen(typ));
    return k;
  }));
}

if (partie?.wahl) {
  const w = partie.wahl;
  const thema = lernbereiche(w.klasse, w.gruppe)?.find((t) => t.nr === w.thema)?.titel ?? "";
  el("thema").textContent = `${thema}, ${STUFENNAMEN[w.stufe]}`;
  leisteBauen();
  Object.assign(el("welt").style, { width: `${KARTE.breite}px`, height: `${KARTE.hoehe}px` });
  plaetze.forEach(platzKnopf);
  const blick = ansicht(el("ansicht"), el("welt"), KARTE.breite, KARTE.hoehe,
    { oben: 0, unten: () => el("leiste").offsetHeight - 14 });
  blick.zentrieren(KARTE.dorfplatz[0] + 70, KARTE.dorfplatz[1] - 10, 0.92);
  for (const [id, typ] of Object.entries(bauten)) gebaeudeZeigen(plaetze.get(id), typ, false);
  dorfBeleben(true);
  euleKreist();
  aktualisieren();
}
