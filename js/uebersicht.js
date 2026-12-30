// Übersicht aller Aufgabentypen für Lehrkräfte.
import { GRUPPEN } from "./lehrplan.js";
import { FERTIGE_KLASSEN, spielbar, typenVon } from "./aufgaben/themen.js";
import { stellen } from "./aufgaben/stellen.js";
import { mitLaengen, zahl } from "./aufgaben/satz.js";

const ORTE = { holzfaeller: "Holzfäller", steinbruch: "Steinbruch", feld: "Feld", muehle: "Mühle", baeckerei: "Bäckerei", turm: "Turm", wache: "Widder (Nahkampf)", werfer: "Eichhörnchen (Fernkampf)", ausbau: "Ausbauten" };
const STUFEN = { 1: "★ leicht", 2: "★★ mittel", 3: "★★★ schwer" };

const liste = (art, punkte) => `<${art}>${punkte.map((p) => `<li>${p}</li>`).join("")}</${art}>`;

function blatt(typ, stufe) {
  const a = stellen(typ, stufe);
  const hinweise = (a.wahl ? a.wahl.map((w) => w.fehler) : a.fehler.map(([, text]) => text)).filter((t) => typeof t === "string");
  const zeilen = a.wahl
    ? [...a.zeilen, ...a.wahl.map((w) => `<span class="${w.fehler ? "" : "richtig"}">${w.html}</span>`)]
    : a.zeilen.map((z) => z.replace(/\{(\d)\}/g, (_, i) => `<b>${zahl(a.loesung[i])}</b>`));
  return mitLaengen(`<section class="blatt"><h3>${STUFEN[stufe]}</h3><p class="auftrag">${a.auftrag}</p>${a.frage ? `<p>${a.frage}</p>` : ""}${a.bild ?? ""}
    <div class="gleichung">${zeilen.map((z) => `<p>${z}</p>`).join("")}</div>
    <details><summary>Tipps</summary>${liste("ol", a.tipps)}</details>
    <details><summary>Hinweise bei typischen Fehlern</summary>${liste("ul", hinweise)}</details></section>`);
}

const el = (id) => document.getElementById(id);
function zeigen() {
  el("typen").innerHTML = Object.entries(typenVon(el("klasse").value, el("gruppe").value, el("lernbereich").value)).map(([ort, typ]) =>
    `<h2>${typ.titel}<span>${ORTE[ort]}</span></h2><div class="stufen">${[1, 2, 3].map((s) => blatt(typ, s)).join("")}</div>`).join("");
}
// Klassen und Gruppen haben verschiedene Lernbereiche, der gewählte bleibt möglichst stehen.
function bereiche() {
  const titel = spielbar(el("klasse").value, el("gruppe").value), bisher = el("lernbereich").value;
  el("lernbereich").replaceChildren(...titel.map((t) => new Option(t)));
  if (titel.includes(bisher)) el("lernbereich").value = bisher;
}
el("klasse").append(...FERTIGE_KLASSEN.map((k) => new Option(k)));
el("gruppe").append(...GRUPPEN.map((g) => new Option(g)));
bereiche();
el("lernbereich").addEventListener("change", zeigen);
for (const id of ["klasse", "gruppe"]) el(id).addEventListener("change", () => { bereiche(); zeigen(); });
el("neu").addEventListener("click", zeigen);
zeigen();
