import { hintergrund } from "./bildquelle.js";

// Laufende Tiere. Jedes Bild enthält 8 Richtungen (ab Osten gegen den Uhrzeigersinn) mal 4 Schritte.
// Zellgröße und Bodenpunkt in CSS-Pixeln, siehe ZELLE in werkzeuge/figuren.py
const ZB = 110, ZH = 105.6, FUSS_X = 50.6, FUSS_Y = 74.8;
const STAUCHUNG = 0.669;   // Tiefe wirkt in der Schrägansicht kürzer

const figuren = new Set();

// scheibe: Farbe der Dorfscheibe unter den Füßen von Truppen
export function figur(ebene, art, { tempo = 26, flughoehe = 0, ordner = "grafik", scheibe = "" } = {}) {
  const el = document.createElement("div");
  el.className = "figur";
  el.style.backgroundImage = hintergrund(`${ordner}/tier-${art}.webp`);
  if (scheibe) el.style.backgroundImage += `, radial-gradient(closest-side, ${scheibe} 78%, #24173a 82% 96%, transparent)`;
  ebene.append(el);
  const f = {
    el, tempo, flughoehe, x: 0, y: 0, ziel: [], pause: 0, strecke: 0, bild: "", fertig: null,
    stellen(x, y) { f.x = x; f.y = y; malen(f, 6); },
    // Läuft die Punkte ab und ruft danach fertig() auf.
    gehen(punkte, fertig) { f.laeuft = false; f.ziel = punkte.map((p) => [...p]); f.fertig = fertig; },
    warten(sekunden, fertig) { f.pause = sekunden; f.fertig = fertig; },
    // Setzt die Figur auf einen von außen berechneten Ort und dreht sie in Laufrichtung. Liefert, ob sie sich bewegt hat.
    ruecken(x, y) {
      const dx = x - f.x, dy = y - f.y, d = Math.hypot(dx, dy / STAUCHUNG);
      f.laeuft = d > 0.05;
      f.x = x;
      f.y = y;
      f.strecke += d;
      malen(f, f.laeuft ? (Math.round(Math.atan2(-dy / STAUCHUNG, dx) / (Math.PI / 4)) + 8) % 8 : f.richtung ?? 6);
      return f.laeuft;
    },
    schauen(dx, dy) { malen(f, (Math.round(Math.atan2(-dy / STAUCHUNG, dx) / (Math.PI / 4)) + 8) % 8); },
    entfernen() { figuren.delete(f); el.remove(); },
  };
  figuren.add(f);
  return f;
}

function malen(f, richtung) {
  f.richtung = richtung;
  const schritt = f.ziel.length || f.laeuft || f.flughoehe ? Math.floor(f.strecke / (f.flughoehe ? 11 : 6)) % 4 : 0;
  const bild = `${-richtung * ZB}px ${-schritt * ZH}px, ${FUSS_X - 31}px ${FUSS_Y - 21}px`;
  if (bild !== f.bild) f.el.style.backgroundPosition = f.bild = bild;
  f.el.style.transform = `translate(${f.x - FUSS_X}px, ${f.y - FUSS_Y - f.flughoehe}px)`;
  f.el.style.zIndex = Math.round(f.y) + (f.flughoehe ? 2000 : 0);
}

function bewegen(f, dt) {
  if (f.pause > 0) {
    f.pause -= dt;
    if (f.pause <= 0) weiter(f);
    return;
  }
  if (!f.ziel.length) return;
  let rest = f.tempo * dt;
  while (rest > 0 && f.ziel.length) {
    const [zx, zy] = f.ziel[0];
    const dx = zx - f.x, dy = zy - f.y, d = Math.hypot(dx, dy / STAUCHUNG);
    if (d <= rest) {
      f.x = zx;
      f.y = zy;
      rest -= d;
      f.ziel.shift();
    } else {
      f.x += dx / d * rest;
      f.y += dy / d * rest;
      f.strecke += rest;
      rest = 0;
      const winkel = Math.atan2(-dy / STAUCHUNG, dx);
      f.richtung = (Math.round(winkel / (Math.PI / 4)) + 8) % 8;
    }
  }
  malen(f, f.richtung ?? 6);
  if (!f.ziel.length) weiter(f);
}

function weiter(f) {
  const naechstes = f.fertig;
  f.fertig = null;
  naechstes?.();
}

let steht = false;
// Während einer Aufgabe steht das Dorf still.
export function anhalten(ja) {
  steht = ja;
  document.body.classList.toggle("steht", ja);
}

const taktgeber = [];
// Ruft fn(sekunden) in jedem Bild auf, solange das Dorf nicht stillsteht.
export const beiTakt = (fn) => taktgeber.push(fn);

let zuletzt = 0;
function takt(zeit) {
  const dt = Math.min(0.1, (zeit - zuletzt) / 1000);
  zuletzt = zeit;
  if (!steht) {
    for (const f of figuren) bewegen(f, dt);
    for (const fn of taktgeber) fn(dt);
  }
  requestAnimationFrame(takt);
}
requestAnimationFrame(takt);
