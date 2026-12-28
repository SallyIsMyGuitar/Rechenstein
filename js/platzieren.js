// Freies Platzieren: Farben zeigen, wie gut ein Ort ist. Antippen setzt eine Vorschau, die sich
// verschieben lässt, der Knopf "Hier bauen" bestätigt. Die Regeln stehen in bauland.js.
import { GELAENDE } from "./gelaende.js";
import { eignung, hindernis, naechsterOrt, empfehlung, ertrag, turmguete } from "./bauland.js";
import { weich } from "./gebiet.js";

const FARBEN = [[255, 84, 66], [255, 214, 61], [18, 178, 110]];   // schlecht, mittel, gut
const DECKUNG = 0.74;
const FEIN = 5;               // Bildpunkte der Farbfläche je Geländezelle
const STUFEN = 5;             // Farbflächen mit klaren Rändern statt Verlauf

function farbe(wert) {
  const t = weich(0.2, 1, wert) * 2, i = Math.min(1, Math.floor(t));
  return FARBEN[i].map((v, k) => v + (FARBEN[i + 1][k] - v) * (t - i));
}

// spiel: { rahmen, boden, ebene, tafel, text, ja, nein, bild, bilder, blick, melden, dorfplatz, namen(typ), bauten(), land(), ziele(), feinde(), gewaehlt(typ, ort), abgebrochen() }
export function platzieren(spiel) {
  const { ebene, blick } = spiel;
  const flaeche = document.createElement("canvas");
  flaeche.className = "eignung";
  flaeche.width = GELAENDE.spalten * FEIN;
  flaeche.height = GELAENDE.zeilen * FEIN;
  flaeche.hidden = true;
  spiel.boden.after(flaeche);
  const stift = flaeche.getContext("2d");

  const griff = document.createElement("div");
  griff.className = "griff";
  const marke = document.createElement("p");
  marke.className = "marke";
  let typ = null, ort = null, zellen = [], geist = null;

  function malen() {
    const bild = stift.createImageData(flaeche.width, flaeche.height);
    // Zwischen den Mittelpunkten der Zellen wird gemittelt, das gibt runde Ränder.
    const { spalten, zeilen } = GELAENDE, palette = Array.from({ length: STUFEN }, (_, i) => farbe(0.2 + 0.8 * i / (STUFEN - 1)));
    for (let y = 0; y < flaeche.height; y++) for (let x = 0; x < flaeche.width; x++) {
      const u = (x + 0.5) / FEIN - 0.5, v = (y + 0.5) / FEIN - 0.5, i = Math.floor(u), j = Math.floor(v);
      let da = 0, wert = 0, land = 0;
      for (let k = 0; k < 4; k++) {
        const a = i + (k & 1), b = j + (k >> 1), z = a >= 0 && b >= 0 && a < spalten && b < zeilen && zellen[b * spalten + a];
        if (!z) continue;
        const g = (k & 1 ? u - i : 1 - u + i) * (k >> 1 ? v - j : 1 - v + j);
        da += g;
        wert += g * z.wert;
        land += g * z.land;
      }
      if (da < 0.5 || land / da < 0.12) continue;
      const stufe = Math.max(0, Math.min(STUFEN - 1, Math.round((wert / da - 0.2) / 0.8 * (STUFEN - 1))));
      const n = (y * flaeche.width + x) * 4;
      [bild.data[n], bild.data[n + 1], bild.data[n + 2]] = palette[stufe];
      bild.data[n + 3] = 255 * DECKUNG * (land / da < 0.3 ? 0.6 : 1);
    }
    stift.putImageData(bild, 0, 0);
  }

  function urteil() {
    if (typ === "turm") {
      const wert = turmguete(ort, spiel.ziele());
      return { text: `${wert > 0.66 ? "Kurzer" : wert > 0.33 ? "Mittlerer" : "Weiter"} Weg zu Gerdas Turmplätzen`, wert };
    }
    const wert = ertrag(typ, ort, spiel.bauten(), spiel.land());
    return { text: `${Math.round(wert * 100)} %`, wert };
  }

  function geistZeigen() {
    geist?.remove();
    geist = null;
    for (const e of [griff, marke]) e.hidden = !ort;
    spiel.ja.disabled = !ort;
    if (!ort) {
      spiel.text.textContent = `${spiel.namen(typ)}: Tippe auf eine farbige Stelle.`;
      return;
    }
    const m = spiel.bilder[typ], u = urteil();
    geist = spiel.bild(typ, ort, `geist ${typ === "muehle" ? "dreht" : ""}`);
    ebene.append(griff, marke);
    Object.assign(griff.style, { left: `${ort[0] - m.x + m.kern[0]}px`, top: `${ort[1] - m.y + m.kern[1]}px`, width: `${m.kern[2]}px`, height: `${m.kern[3]}px` });
    Object.assign(marke.style, { left: `${ort[0]}px`, top: `${ort[1] - m.y + m.kern[1] - 40}px`, borderColor: `rgb(${farbe(u.wert).map(Math.round)})` });
    marke.textContent = u.text;
    spiel.text.textContent = typ === "turm" ? `${spiel.namen(typ)}: ${u.text}` : `${spiel.namen(typ)}: Ertrag ${u.text}`;
  }

  function setzen(punkt, umkreis) {
    const neu = naechsterOrt(punkt, zellen, umkreis);
    if (neu) ort = neu.map(Math.round);
    else spiel.melden(hindernis(punkt, spiel.bauten(), spiel.land(), typ, spiel.feinde()) ?? "Hier ist kein Bauland.");
    geistZeigen();
  }

  function rechnen() {
    zellen = eignung(typ, spiel.bauten(), spiel.land(), spiel.feinde(), spiel.ziele());
    malen();
    if (ort && hindernis(ort, spiel.bauten(), spiel.land(), typ, spiel.feinde())) ort = null;
    geistZeigen();
  }

  // Liegt im Bild keine gute Stelle, fährt die Karte zur nächsten.
  function hinfahren() {
    const best = empfehlung(zellen, spiel.dorfplatz);
    if (!best) return;
    const [x0, y0, x1, y1] = blick.ausschnitt();
    const hier = Math.max(0, ...zellen.filter((z) => z && z.ort[0] > x0 + 90 && z.ort[0] < x1 - 90 && z.ort[1] > y0 + 150 && z.ort[1] < y1 - 40).map((z) => z.wert));
    if (hier < best.wert - 0.12) blick.zentrieren(...best.ort, undefined, true);
  }

  function ende() {
    typ = ort = null;
    geist?.remove();
    geist = null;
    griff.remove();
    marke.remove();
    flaeche.hidden = spiel.tafel.hidden = true;
    ebene.classList.remove("platziert");
  }

  spiel.rahmen.addEventListener("click", (e) => { if (typ) setzen(blick.punkt(e.clientX, e.clientY)); });

  // Die Vorschau lässt sich mit dem Finger verschieben, ohne dass die Karte mitläuft.
  let zug = null;
  griff.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    const [x, y] = blick.punkt(e.clientX, e.clientY);
    zug = { id: e.pointerId, dx: ort[0] - x, dy: ort[1] - y };
    griff.setPointerCapture(e.pointerId);
  });
  griff.addEventListener("pointermove", (e) => {
    if (zug?.id !== e.pointerId) return;
    const [x, y] = blick.punkt(e.clientX, e.clientY);
    const neu = naechsterOrt([x + zug.dx, y + zug.dy], zellen, 160);
    if (!neu) return;
    ort = neu.map(Math.round);
    geistZeigen();
  });
  for (const art of ["pointerup", "pointercancel"]) griff.addEventListener(art, () => { zug = null; });
  griff.addEventListener("click", (e) => e.stopPropagation());

  spiel.ja.addEventListener("click", () => { if (ort) spiel.gewaehlt(typ, ort); });
  spiel.nein.addEventListener("click", () => { ende(); spiel.abgebrochen(); });

  return {
    typ: () => typ,
    beginnen(neu) {
      typ = neu;
      ort = null;
      flaeche.hidden = spiel.tafel.hidden = false;
      ebene.classList.add("platziert");
      rechnen();
      hinfahren();
      return zellen.some(Boolean);
    },
    auffrischen() { if (typ && !zug) rechnen(); },
    ende,
  };
}
