// Bausteine für Aufgabenvorlagen: Zufall, Zahlen und mathematischer Satz als HTML.
export const ganz = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const aus = (liste) => liste[Math.floor(Math.random() * liste.length)];
export const mischen = (liste) => liste.map((w) => [Math.random(), w]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);

export const gleich = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));

// Deutsche Schreibweise: Dezimalkomma, echtes Minus, ab fünf Stellen Dreiergruppen.
export function zahl(n) {
  let [vor, nach = ""] = Math.abs(n).toFixed(10).split(".");
  nach = nach.replace(/0+$/, "");
  if (vor.length > 4) vor = vor.replace(/\B(?=(\d{3})+$)/g, "\u202f");
  return (n < 0 ? "−" : "") + vor + (nach && `,${nach}`);
}
export const klammer = (n) => (n < 0 ? `(${zahl(n)})` : zahl(n));

const text = (x) => (typeof x === "number" ? zahl(x) : x);
export const hoch = (basis, exponent) =>
  `${typeof basis === "number" ? klammer(basis) : basis}<sup>${text(exponent)}</sup>`;
export const bruch = (zaehler, nenner) =>
  `<span class="bruch"><span>${text(zaehler)}</span><span>${text(nenner)}</span></span>`;
export const inKlammern = (zaehler, nenner) =>
  `<span class="hoehe">(</span>${bruch(zaehler, nenner)}<span class="hoehe">)</span>`;
export const zehner = (zahlwert, exponent) => `${text(zahlwert)} · ${hoch("10", exponent)}`;
