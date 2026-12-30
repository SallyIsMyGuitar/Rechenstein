// Gemeinsame Bausteine für die Aufgabenvorlagen der Lernbereiche. Aufbau einer Vorlage: siehe potenzen.js.
import { ganz, aus, gleich, mischen, zahl } from "./satz.js";

// Manche Zahlen passen nicht, dann liefert eine Vorlage null. Hier wird gewürfelt, bis es passt.
export const passend = (vorlage) => { let a; do a = vorlage(); while (!a); return a; };
export const nichtNull = (a, b, f = ganz) => { let n; do n = f(a, b); while (n === 0); return n; };
// Gleitkommafehler entfernen
export const rund = (n) => Math.round(n * 1e8) / 1e8;
// Hat die Zahl höchstens so viele Nachkommastellen?
export const glatt = (n, stellen = 2) => Math.abs(n * 10 ** stellen - Math.round(n * 10 ** stellen)) < 1e-7;
export const euro = (n) => `${Number.isInteger(rund(n)) ? zahl(rund(n)) : rund(n).toFixed(2).replace(".", ",").replace(/^-/, "−")}\u202f€`;
export const mit = (n, einheit) => `${zahl(n)}\u202f${einheit}`;

// Typischer Fehler: Stehen diese Werte in den Feldern, kommt der Hinweis. null heißt: Dieses Feld ist egal.
export const bei = (werte, hinweis) => [(w) => werte.every((n, i) => n === null || gleich(w[i], n)), hinweis];
// Halb richtig: Nur das Feld i stimmt, dafür gibt es einen Hinweis zum Rest.
export const halb = (i, loesung, hinweis) => [(w) => gleich(w[i], loesung[i]) && !loesung.every((n, k) => gleich(w[k], n)), hinweis];

// Gerundete Ergebnisse. Der Spielraum lässt gerundete Zwischenergebnisse und π ≈ 3,14 gelten.
export const RUNDE = "Runde auf eine Stelle nach dem Komma.";
const spielraum = (n, stellen) => Math.max(1.001 * 10 ** -stellen, Math.abs(n) * 0.002);
export const runden = (n, stellen = 1) => Math.round(n * 10 ** stellen) / 10 ** stellen;
export const gerundet = (werte, stellen = 1) => ({ loesung: werte.map((n) => runden(n, stellen)), toleranz: werte.map((n) => spielraum(n, stellen)) });
export const nahe = (werte, hinweis, stellen = 1) => [(w) => werte.every((n, i) => n === null || Math.abs(w[i] - n) <= spielraum(n, stellen)), hinweis];

// Auswahlaufgabe: richtig ist die eine passende Antwort, falsch sind [Antwort, Hinweis]. Gleiche Antworten fallen weg.
// Bleiben weniger als zwei falsche übrig, passt die Aufgabe nicht.
export function auswahl({ richtig, falsch, hoechstens = 3, fest = false, ...rest }) {
  const da = new Set([richtig]), liste = [];
  for (const [html, fehler] of fest ? falsch : mischen(falsch)) {
    if (da.has(html) || liste.length === hoechstens) continue;
    da.add(html);
    liste.push({ html, fehler });
  }
  if (liste.length < Math.min(2, hoechstens)) return null;
  return { zeilen: [], fehler: [], ...rest, wahl: mischen([{ html: richtig }, ...liste]) };
}

// Auswahl mit festen Antworten in fester Reihenfolge: antworten sind [Antwort, Hinweis, falls sie falsch ist].
export const einordnen = ({ antworten, richtig, ...rest }) =>
  ({ zeilen: [], fehler: [], ...rest, wahl: antworten.map(([html, fehler], i) => (i === richtig ? { html } : { html, fehler })) });

// Wertetabelle: zeilen sind Listen, die erste Zelle ist die Überschrift.
export const tabelle = (...zeilen) =>
  `<span class="wertetabelle" style="grid-template-columns:repeat(${zeilen[0].length},auto)">${zeilen.map((z) =>
    z.map((w, i) => `<span class="${i ? "" : "zeilenkopf"}">${typeof w === "number" ? zahl(w) : w}</span>`).join("")).join("")}</span>`;
export const datenliste = (werte, einheit = "") => `<span class="datenliste">${werte.map(zahl).join("; ")}${einheit && `\u202f${einheit}`}</span>`;

// Zwei Gruppen von Stufen unter einem Titel: Es kommt mal die eine, mal die andere.
export const beides = (a, b) => Object.fromEntries([1, 2, 3].map((stufe) => [stufe, () => {
  const i = Math.random() < 0.5 ? 0 : 1, x = [a, b][i][stufe]();
  return x && { ...x, variante: `${i}-${x.variante ?? ""}` };
}]));

// Setzt die neun Aufgabentypen eines Lernbereichs zusammen. einzeln: { ort: [Titel, Stufen] }, die Ausbauten mischen alle.
export function themaTypen(einzeln) {
  const typen = Object.fromEntries(Object.entries(einzeln).map(([ort, [titel, stufen]]) => [ort, { titel, stufen }]));
  const vermischt = Object.fromEntries([1, 2, 3].map((stufe) => [stufe, () => {
    const [name, typ] = aus(Object.entries(typen)), a = passend(typ.stufen[stufe]);
    return { ...a, variante: `${name}-${a.variante ?? ""}` };
  }]));
  return { ...typen, ausbau: { titel: "Vermischte Übungen", gemischt: true, stufen: vermischt } };
}
