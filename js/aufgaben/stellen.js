// Erzeugt und prüft Aufgaben, unabhängig vom Thema.
import { gleich } from "./satz.js";

// toleranz: erlaubte Abweichung je Feld bei gerundeten Ergebnissen
const stimmtFeld = (a, w, i) => gleich(w[i], a.loesung[i]) || Math.abs(w[i] - a.loesung[i]) <= (a.toleranz?.[i] ?? 0);
const stimmt = (a, w) => (a.richtig ? a.richtig(w) : a.loesung.every((_, i) => stimmtFeld(a, w, i)));

// vorher: letzte Aufgabe. Es kommen nie dieselben Zahlen, mit gleicheArt bleibt die Aufgabenart erhalten.
// meiden: zuletzt gestellte Aufgabenarten, sie kommen nur wieder dran, wenn sich keine andere findet.
// gesperrt: Kennungen von Aufgaben, die nicht noch einmal kommen sollen, solange es andere gibt.
// daten steht für die Zahlen einer Zeichnung.
export const kennung = (a) => [a.frage ?? "", ...a.zeilen, ...(a.wahl ?? []).map((w) => w.html).sort(), ...(a.daten ? [a.daten] : [])].join("|");
export function stellen(typ, stufe, { vorher = null, gleicheArt = false, meiden = [], gesperrt = [] } = {}) {
  for (let versuch = 0; ; versuch += 1) {
    const a = typ.stufen[stufe]();
    if (!a) continue;
    // Träfe ein typischer Fehler zufällig die Lösung, wären die Zahlen ungeeignet.
    if (!a.wahl && a.fehler.some(([wenn]) => wenn(a.loesung))) continue;
    if (vorher && a.zeilen.join() === vorher.zeilen.join() && a.frage === vorher.frage && a.daten === vorher.daten && !(a.wahl && !a.zeilen.length && kennung(a) !== kennung(vorher))) continue;
    if (versuch < 200 && gesperrt.includes(kennung(a))) continue;
    if (versuch < 60 && a.variante && meiden.includes(a.variante)) continue;
    if (vorher && gleicheArt && a.variante !== vorher.variante) continue;
    return a;
  }
}

// Liefert { richtig, hinweis, falsch }: hinweis nur bei erkanntem Fehler, falsch sind die Nummern der Felder.
export function pruefen(a, w) {
  if (a.wahl) {
    const { fehler } = a.wahl[w[0]];
    return { richtig: !fehler, hinweis: fehler, falsch: [] };
  }
  if (stimmt(a, w)) return { richtig: true, falsch: [] };
  const treffer = a.fehler.find(([wenn]) => wenn(w));
  const hinweis = typeof treffer?.[1] === "function" ? treffer[1](w) : treffer?.[1];
  return { richtig: false, hinweis, falsch: a.loesung.map((_, i) => i).filter((i) => !stimmtFeld(a, w, i)) };
}
