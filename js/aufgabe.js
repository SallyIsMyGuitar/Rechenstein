// Aufgabenfenster: Tastenfeld, Prüfung, Tippleiter. Das Thema liefert die Vorlagen.
import { stellen, pruefen, kennung } from "./aufgaben/stellen.js";
import { anhalten } from "./figuren.js";
import { siegel, siegelSetzen } from "./lernstand.js";
import { funken } from "./funken.js";

const el = (id) => document.getElementById(id);
const fenster = el("aufgabe"), felder = el("aufgabe-zeilen"), haupt = el("aufgabe-haupt"), tippKnopf = el("aufgabe-tipp");
const TIPPNAMEN = ["Denkanstoß", "Regel", "Vorgerechnet"];
const LAENGE = 8;
const zuletzt = new Map();   // je Aufgabentyp die letzten Aufgaben, damit sich Zahlen und Aufgabenarten nicht häufen

// Beim Ausbau wechseln die Aufgabenarten ständig, sonst kommt dieselbe Art höchstens zweimal nacheinander.
function frische(typ) {
  const alt = zuletzt.get(typ) ?? [], arten = alt.map((a) => a.variante);
  return { vorher: alt[0] ?? null, meiden: typ.gemischt ? arten : arten[0] === arten[1] ? arten.slice(0, 1) : [] };
}

let lauf = null;      // siehe aufgabeStellen
let aufgabe = null;
let eingaben = [], falsch = [], aktiv = 0, tipps = 0, fehlversuche = 0, zustand = "offen";   // offen, neu (erst neue Zahlen holen), geloest
let ersterVersuch = true;   // gilt für das ganze Fenster, auch nach neuen Zahlen

const alsZahl = (s) => (/\d/.test(s) ? Number(s.replace("−", "-").replace(",", ".")) : NaN);

function melden(html, art = "") {
  el("aufgabe-meldung").className = `aufgabe-meldung ${art}`;
  el("aufgabe-meldung").innerHTML = html;
}

// Das Tier neben der Meldung wartet ab, denkt nach oder jubelt.
const haltung = (h) => { el("aufgabe-tier").dataset.haltung = h; };

function briefZeigen() {
  const platz = el("aufgabe-brief"), [stand, noetig] = lauf.brief?.() ?? [];
  platz.hidden = noetig === undefined;
  if (platz.hidden) return;
  if (!platz.firstChild) platz.append(siegel(stand, noetig));
  const brief = platz.firstChild, vorher = Number(brief.dataset.stand);
  siegelSetzen(brief, stand, noetig);
  if (zustand === "geloest" && stand > vorher) brief.children[stand - 1].classList.add("neu");
}

function zeigen(optionen) {
  haltung("wartet");
  aufgabe = stellen(lauf.typ, lauf.stufe, { ...optionen, gesperrt: lauf.gesperrt });
  zuletzt.set(lauf.typ, [aufgabe, ...(zuletzt.get(lauf.typ) ?? [])].slice(0, 2));
  eingaben = (aufgabe.loesung ?? []).map(() => "");
  falsch = [];
  aktiv = tipps = fehlversuche = 0;
  zustand = "offen";
  el("aufgabe-auftrag").textContent = aufgabe.auftrag;
  el("aufgabe-frage").textContent = aufgabe.frage ?? "";
  el("aufgabe-frage").hidden = !aufgabe.frage;
  // Die Vorlagen sind fester Bestandteil des Spiels, hier landet keine fremde Eingabe.
  felder.innerHTML = aufgabe.zeilen.map((z) => `<p>${z.replace(/\{(\d)\}/g,
    '<button type="button" class="feld" data-feld="$1"></button>')}</p>`).join("");
  el("aufgabe-wahl").replaceChildren(...(aufgabe.wahl ?? []).map((w, i) => {
    const k = document.createElement("button");
    k.type = "button";
    k.className = "antwort";
    k.innerHTML = w.html;
    k.addEventListener("click", () => zustand === "offen" && auswerten([i], k));
    return k;
  }));
  el("aufgabe-tipps").replaceChildren();
  fenster.classList.toggle("mit-wahl", Boolean(aufgabe.wahl));
  melden("");
  auffrischen();
}

function auffrischen() {
  for (const f of felder.querySelectorAll(".feld")) {
    const i = Number(f.dataset.feld);
    f.textContent = eingaben[i];
    f.setAttribute("aria-label", `Feld ${i + 1}: ${eingaben[i] || "leer"}`);
    f.classList.toggle("aktiv", zustand === "offen" && i === aktiv);
    f.classList.toggle("falsch", falsch.includes(i));
    f.classList.toggle("stimmt", zustand === "geloest");
  }
  haupt.textContent = { offen: "Prüfen", neu: "Neue Zahlen", geloest: lauf.knopf }[zustand];
  haupt.hidden = zustand === "offen" && Boolean(aufgabe.wahl);
  tippKnopf.hidden = zustand !== "offen";
  tippKnopf.textContent = tipps ? `Tipp ${tipps + 1} von 3` : "Tipp";
  el("tasten").inert = zustand !== "offen";
  el("aufgabe-zu").hidden = zustand === "geloest";
}

function tippGeben() {
  const p = document.createElement("li");
  p.innerHTML = `<strong>${TIPPNAMEN[tipps]}</strong> ${aufgabe.tipps[tipps]}`;
  el("aufgabe-tipps").append(p);
  tipps += 1;
  haltung("denkt");
  lauf.tipp?.(tipps);
  if (tipps === 3) {
    zustand = "neu";
    melden("Sieh dir das Beispiel in Ruhe an. Danach bekommst du dieselbe Art Aufgabe mit neuen Zahlen.");
  }
  auffrischen();
  p.scrollIntoView({ block: "nearest" });
}

function auswerten(werte, knopf) {
  const e = pruefen(aufgabe, werte);
  if (e.richtig) {
    zustand = "geloest";
    falsch = [];
    knopf?.classList.add("stimmt");
    haltung("jubel");
    el("aufgabe-tipps").replaceChildren();
    const [vorher] = lauf.brief?.() ?? [], text = lauf.geloest({ tipps, versuche: aufgabe.wahl ? fehlversuche + 1 : 1, ersterVersuch, kennung: kennung(aufgabe) });
    const [stand, noetig] = lauf.brief?.() ?? [], meister = stand > vorher && stand === noetig;
    melden(`<strong>${meister ? "Meisterbrief!" : "Richtig!"}</strong> ${meister ? text.replace("Meisterbrief erreicht. ", "") : text}`, meister ? "gut meister" : "gut");
    briefZeigen();
    auffrischen();
    funken(el("aufgabe-tier").parentElement, 90, 60, { anzahl: meister ? 34 : 20, weite: meister ? 330 : 210, dauer: meister ? 1.4 : 0.9 });
    haupt.focus({ preventScroll: true });
    return;
  }
  fehlversuche += 1;
  haltung("denkt");
  if (ersterVersuch) lauf.falsch?.();
  ersterVersuch = false;
  if (knopf) {
    knopf.disabled = true;
    knopf.classList.add("falsch");
  }
  falsch = e.falsch;
  if (aufgabe.wahl && lauf.neuNachFehler) {
    zustand = "neu";
    melden(`${e.hinweis} Probier es gleich noch einmal mit neuen Zahlen.`, "hinweis");
  } else if (e.hinweis) melden(e.hinweis, "hinweis");
  else if (!tipps) {
    melden("Das stimmt noch nicht. Der Denkanstoß hilft dir weiter.", "hinweis");
    tippGeben();
  } else melden("Das stimmt noch nicht. Rechne noch einmal nach oder hol dir den nächsten Tipp.", "hinweis");
  auffrischen();
  el("aufgabe-meldung").scrollIntoView({ block: "nearest" });
}

function hauptAktion() {
  if (zustand === "geloest") return schliessen(true);
  if (zustand === "neu") return zeigen({ vorher: aufgabe, gleicheArt: true });
  if (aufgabe.wahl) return;
  const leer = eingaben.findIndex((s) => Number.isNaN(alsZahl(s)));
  if (leer >= 0) {
    aktiv = leer;
    auffrischen();
    return melden(eingaben.length > 1 ? "Fülle zuerst alle Felder aus." : "Gib zuerst eine Zahl ein.");
  }
  auswerten(eingaben.map(alsZahl));
}

function taste(t) {
  if (zustand !== "offen" || aufgabe.wahl) return;
  let s = eingaben[aktiv];
  if (t === "weiter") aktiv = (aktiv + 1) % eingaben.length;
  else if (t === "weg") s = s.slice(0, -1);
  else if (t === "minus") s = s.startsWith("−") ? s.slice(1) : `−${s}`;
  else if (t === "komma") s = s.includes(",") ? s : /\d/.test(s) ? `${s},` : `${s}0,`;
  else if (s.replace(/\D/g, "").length < LAENGE) s = /^−?0$/.test(s) ? s.replace("0", t) : s + t;
  if (t !== "weiter") {
    eingaben[aktiv] = s;
    falsch = falsch.filter((i) => i !== aktiv);
  }
  auffrischen();
}

function schliessen(weiter) {
  const danach = weiter ? lauf.weiter : null;
  fenster.close();
  danach?.();
}

// titel: wofür die Aufgabe ist, knopf: Beschriftung nach der Lösung,
// geloest({ tipps, versuche, ersterVersuch, kennung }): wird je Fenster genau einmal bei richtiger Antwort gerufen
// und liefert den Text dazu, weiter(): danach. tipp(stufe): bei jedem Tipp. falsch(): nur bei der ersten falschen Antwort.
// neuNachFehler: Bei Auswahlaufgaben gibt es nach einer falschen Antwort neue Zahlen, damit Durchprobieren nichts bringt.
// tier: Bild des Tiers, brief(): Stand des Meisterbriefs und nötige Lösungen, sofern die Aufgabe dafür zählt.
// gesperrt: Kennungen von Aufgaben, die nicht noch einmal kommen sollen.
export function aufgabeStellen(auftrag) {
  lauf = auftrag;
  el("aufgabe-titel").textContent = auftrag.titel;
  el("aufgabe-typ").textContent = auftrag.typ.titel;
  el("aufgabe-tier").style.backgroundImage = auftrag.tier;
  el("aufgabe-brief").replaceChildren();
  ersterVersuch = true;
  zeigen(frische(auftrag.typ));
  briefZeigen();
  anhalten(true);
  fenster.showModal();
}

fenster.addEventListener("close", () => anhalten(false));
fenster.addEventListener("cancel", (e) => {
  e.preventDefault();
  schliessen(zustand === "geloest");
});
el("aufgabe-zu").addEventListener("click", () => schliessen(false));
tippKnopf.addEventListener("click", tippGeben);
haupt.addEventListener("click", hauptAktion);
felder.addEventListener("click", (e) => {
  const f = e.target.closest(".feld");
  if (!f || zustand !== "offen") return;
  aktiv = Number(f.dataset.feld);
  auffrischen();
});
el("tasten").addEventListener("click", (e) => {
  const t = e.target.closest("[data-taste]");
  if (t) taste(t.dataset.taste);
});
// Mit angeschlossener Tastatur geht es auch.
const SONDER = { "-": "minus", ",": "komma", ".": "komma", Backspace: "weg", ArrowRight: "weiter" };
fenster.addEventListener("keydown", (e) => {
  const t = /^\d$/.test(e.key) ? e.key : SONDER[e.key];
  if (t) taste(t);
  else if (e.key === "Enter" && !e.target.closest(".antwort, #aufgabe-zu, #aufgabe-tipp")) hauptAktion();
  else return;
  e.preventDefault();
});
