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
export const wurzel = (x) => `<span class="wurzel"><span>${text(x)}</span></span>`;
export const zehner = (zahlwert, exponent) => `${text(zahlwert)} · ${hoch("10", exponent)}`;

// ---------- Geometrie ----------
export const punkt = (name, x, y) => `<span class="ganz">${name}(${text(x)}<i class="strich">|</i>${text(y)})</span>`;
export const vek = (x, y) => `<span class="vek"><span>${text(x)}</span><span>${text(y)}</span></span>`;
export const pfeil = (name) => `<span class="mit-pfeil">${name}</span>`;
export const determinante = (ax, bx, ay, by) =>
  `<span class="determinante">${[ax, bx, ay, by].map((n) => `<span>${text(n)}</span>`).join("")}</span>`;
export const angabe = (...teile) => `<span class="angabe">${teile.map((t) => `<span class="ganz">${t}</span>`).join("")}</span>`;
export const ueber = (name) => `<span class="ueber">${name}</span>`;
export const laenge = (name) => `<span class="ganz"><i class="strich">|</i>${ueber(name)}<i class="strich">|</i></span>`;
// Vorlagen schreiben Streckenlängen schlicht als [AB] = 6 cm oder [AB]: {0} cm. Hier wird daraus |AB| mit Strich über AB.
export const mitLaengen = (html) => html.replace(/\[([A-Z]{2})\](?: =|:) (?=[\d{<])/g, (_, name) => `${laenge(name)} = `);
export const tief = (name, index) => `${name}<sub>${index}</sub>`;
