// Rechenregeln der Wirtschaft, ohne Darstellung. Alle Zahlen zum Abstimmen des Tempos stehen hier.
export const ROHSTOFFE = { holz: "Holz", stein: "Stein", brot: "Brot" };

export const START = { holz: 40, stein: 0, brot: 0 };

export const KOSTEN = {
  holzfaeller: { holz: 10 },
  steinbruch: { holz: 14 },
  feld: { holz: 12 },
  muehle: { holz: 16, stein: 10 },
  baeckerei: { holz: 16, stein: 14 },
  turm: { holz: 20, stein: 18, brot: 5 },
};
export const AUSBAUKOSTEN = {
  holzfaeller: { holz: 12, stein: 12, brot: 6 },
  steinbruch: { holz: 16, stein: 8, brot: 6 },
  feld: { holz: 14, stein: 8, brot: 4 },
  muehle: { holz: 16, stein: 14, brot: 6 },
  baeckerei: { holz: 16, stein: 16, brot: 8 },
  turm: { holz: 16, stein: 20, brot: 8 },
};

// Sekunden je Stück, ohne und mit Ausbau
const DAUER = { holzfaeller: ["holz", 3.6, 2.2], steinbruch: ["stein", 3.6, 2.2], baeckerei: ["brot", 4.5, 2.8] };
// Die Burg liefert immer etwas Holz. So kommt jedes Dorf aus eigener Kraft wieder auf die Beine.
const BURG = ["holz", 6];
// So viele Bäckereien versorgt ein Feld oder eine Mühle, ohne und mit Ausbau.
export const VERSORGT = { feld: [1, 2], muehle: [2, 4] };

export const fehlend = (vorrat, kosten) =>
  Object.fromEntries(Object.entries(kosten).filter(([r, n]) => vorrat[r] < n).map(([r, n]) => [r, n - vorrat[r]]));
export const reicht = (vorrat, kosten) => Object.keys(fehlend(vorrat, kosten)).length === 0;
export function zahlen(vorrat, kosten) {
  for (const [r, n] of Object.entries(kosten)) vorrat[r] -= n;
}
// Beim Abreißen kommt die Hälfte zurück.
export const erstattung = (typ, ausgebaut) => {
  const summe = { ...KOSTEN[typ] };
  if (ausgebaut) for (const [r, n] of Object.entries(AUSBAUKOSTEN[typ] ?? {})) summe[r] = (summe[r] ?? 0) + n;
  return Object.fromEntries(Object.entries(summe).map(([r, n]) => [r, Math.floor(n / 2)]).filter(([, n]) => n));
};
export const kostenText = (kosten) => Object.entries(kosten).map(([r, n]) => `${n} ${ROHSTOFFE[r]}`).join(", ");

const kraft = (betriebe, typ) =>
  betriebe.filter((b) => b.typ === typ).reduce((s, b) => s + VERSORGT[typ][b.ausbau ? 1 : 0], 0);

// betriebe: fertige Gebäude [{ id, typ, ausbau }]. Liefert die Nummern der Bäckereien, die Korn und Mehl bekommen.
export function versorgte(betriebe) {
  const anzahl = Math.min(kraft(betriebe, "feld"), kraft(betriebe, "muehle"));
  // Ausgebaute Bäckereien zuerst, sie machen mehr daraus.
  return new Set(betriebe.filter((b) => b.typ === "baeckerei").sort((a, b) => Boolean(b.ausbau) - Boolean(a.ausbau)).slice(0, anzahl).map((b) => b.id));
}

// Was fehlt der nächsten Bäckerei?
export function mangel(betriebe) {
  const feld = kraft(betriebe, "feld"), muehle = kraft(betriebe, "muehle");
  return feld === muehle ? "Feld und Mühle fehlen" : feld < muehle ? "Feld fehlt" : "Mühle fehlt";
}

function leistung(b, laeuft) {
  const d = DAUER[b.typ];
  if (!d || (b.typ === "baeckerei" && !laeuft.has(b.id))) return null;
  return { rohstoff: d[0], dauer: d[b.ausbau ? 2 : 1] };
}

export function proMinute(betriebe) {
  const laeuft = versorgte(betriebe), summe = { holz: 60 / BURG[1], stein: 0, brot: 0 };
  for (const b of betriebe) {
    const l = leistung(b, laeuft);
    if (l) summe[l.rohstoff] += 60 / l.dauer;
  }
  return summe;
}
export const einzelnProMinute = (typ, ausbau) => (DAUER[typ] ? Math.round(60 / DAUER[typ][ausbau ? 2 : 1]) : 0);

// Lässt dt Sekunden vergehen. fortschritt merkt sich angefangene Stücke, geliefert(id, rohstoff, anzahl) meldet fertige.
export function arbeiten(dt, vorrat, betriebe, fortschritt, geliefert) {
  const laeuft = versorgte(betriebe);
  const schritt = (id, rohstoff, dauer) => {
    const f = (fortschritt.get(id) ?? 0) + dt / dauer, n = Math.floor(f);
    fortschritt.set(id, f - n);
    if (!n) return;
    vorrat[rohstoff] += n;
    geliefert(id, rohstoff, n);
  };
  schritt("burg", ...BURG);
  for (const b of betriebe) {
    const l = leistung(b, laeuft);
    if (l) schritt(b.id, l.rohstoff, l.dauer);
  }
}
