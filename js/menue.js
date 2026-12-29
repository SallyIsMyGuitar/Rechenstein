import { KLASSEN, GRUPPEN, lernbereiche } from "./lehrplan.js";
import { SPIELBAR, stufentext } from "./aufgaben/themen.js";
import { JAHRESZEITEN, jahreszeitLesen } from "./jahreszeit.js";
import { NACHBARN, nachbarLesen } from "./nachbarn.js";
import { laden, speichern } from "./speicher.js";
import { wetter } from "./wetter.js";
import { einfuehrung } from "./einfuehrung.js";
import { quelle } from "./bildquelle.js";

const STUFEN = [
  { id: 1, sterne: "★", name: "leicht" },
  { id: 2, sterne: "★★", name: "mittel" },
  { id: 3, sterne: "★★★", name: "schwer" },
];

const STANDARD = { klasse: 7, gruppe: "I", thema: 1, stufe: 1, gegner: "gerda", jahreszeit: "sommer" };

const el = (id) => document.getElementById(id);
const wahl = pruefen(laden("menue", STANDARD));
// Eine früher gemerkte, inzwischen gesperrte Jahreszeit gilt nicht für neue Partien.
if (JAHRESZEITEN[wahl.jahreszeit].gesperrt) wahl.jahreszeit = STANDARD.jahreszeit;

// Gespeicherte Werte können aus einer älteren Fassung stammen.
function pruefen(roh) {
  const w = { ...STANDARD, ...roh };
  if (!KLASSEN.includes(w.klasse)) w.klasse = STANDARD.klasse;
  if (!GRUPPEN.includes(w.gruppe)) w.gruppe = STANDARD.gruppe;
  if (!lernbereiche(w.klasse, w.gruppe).some((t) => t.nr === w.thema)) w.thema = 1;
  if (!STUFEN.some((s) => s.id === w.stufe)) w.stufe = STANDARD.stufe;
  w.gegner = nachbarLesen(w.gegner);
  w.jahreszeit = jahreszeitLesen(w.jahreszeit);
  return w;
}

const thema = () => lernbereiche(wahl.klasse, wahl.gruppe).find((t) => t.nr === wahl.thema);

function element(tag, klasse, text) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (text !== undefined) e.textContent = text;
  return e;
}

// Ein Auswahlfeld ist ein echtes Optionsfeld mit gestaltetem Etikett:
// Tastatur und VoiceOver funktionieren ohne Zusatzcode.
function option(name, wert, gewaehlt, inhalt, klasse, gesperrt = false) {
  const label = element("label", klasse);
  const input = element("input");
  input.type = "radio";
  input.name = name;
  input.value = wert;
  input.checked = gewaehlt;
  input.disabled = gesperrt;
  const flaeche = element("span", "flaeche");
  flaeche.append(...inhalt);
  label.append(input, flaeche);
  return label;
}

function wappen(datei) {
  const bild = element("img");
  bild.src = quelle(`grafik/${datei}.webp`);
  bild.alt = "";
  return bild;
}

function zeichneFest() {
  el("klassen").append(
    ...KLASSEN.map((k) =>
      option("klasse", k, k === wahl.klasse,
        [wappen(`klasse-${k}`), element("span", "wappen-text", `Klasse ${k}`)],
        "wappen")),
  );
  el("gruppen").append(
    ...GRUPPEN.map((g) => option("gruppe", g, g === wahl.gruppe, [`WPFG ${g}`], "gruppe")),
  );
  el("stufen").append(
    ...STUFEN.map((s) => {
      const sterne = element("span", "sterne", s.sterne);
      sterne.setAttribute("aria-hidden", "true");
      return option("stufe", s.id, s.id === wahl.stufe, [sterne, element("span", "", s.name)], "stufe");
    }),
  );
  el("jahreszeiten").append(
    ...Object.entries(JAHRESZEITEN).map(([id, j]) => option("jahreszeit", id, id === wahl.jahreszeit,
      [element("span", "", j.name), ...(j.gesperrt ? [element("span", "in-arbeit", "In Arbeit")] : [])], "stufe", j.gesperrt)),
  );
  el("gegner").append(
    ...Object.entries(NACHBARN).map(([id, n]) =>
      option("gegner", id, id === wahl.gegner, [wappen(id), element("span", "gegner-name", n.name)], "gegner")),
  );
}

function zeichneThemen() {
  el("themen-titel").textContent = `Lernbereiche Klasse ${wahl.klasse}, WPFG ${wahl.gruppe}`;
  el("themen").replaceChildren(
    ...lernbereiche(wahl.klasse, wahl.gruppe).map((t) => {
      const inhalt = [
        element("span", "thema-nr", `${wahl.klasse}.${t.nr}`),
        element("span", "thema-name", t.titel),
      ];
      if (!t.fertig) inhalt.push(element("span", "in-arbeit", "In Arbeit"));
      return option("thema", t.nr, t.nr === wahl.thema, inhalt, "thema");
    }),
  );
  el("themen").scrollTop = 0;
}

const THEMENLISTE = SPIELBAR.map((t) => `„${t}“`).join(" und ");
function nachricht() {
  if (!thema().fertig) {
    return wahl.klasse === 7
      ? `„${thema().titel}“ ist noch in Arbeit. Spielbar sind ${THEMENLISTE}.`
      : `Klasse ${wahl.klasse} ist noch in Arbeit. Spielbar sind ${THEMENLISTE} in Klasse 7.`;
  }
  return `${stufentext(thema().titel, wahl.stufe)} ${NACHBARN[wahl.gegner].art}`;
}

let jahreszeitJetzt = "";
function aktualisieren() {
  el("nachricht").textContent = nachricht();
  if (jahreszeitJetzt !== wahl.jahreszeit) {
    jahreszeitJetzt = wahl.jahreszeit;
    el("tal").src = quelle(`grafik/${wahl.jahreszeit}/tal.webp`);
    document.body.classList.remove(...Object.keys(JAHRESZEITEN));
    document.body.classList.add(wahl.jahreszeit);
    wetter(el("wetter"), wahl.jahreszeit);
  }
  el("start").disabled = !thema().fertig;
  speichern("menue", wahl);
}

document.addEventListener("change", (e) => {
  const { name, value } = e.target;
  if (!(name in wahl)) return;
  const bisher = thema().titel;
  wahl[name] = typeof STANDARD[name] === "number" ? Number(value) : value;
  if (name === "klasse" || name === "gruppe") {
    // Beim Wechsel bleibt das Thema, wenn es dort spielbar ist. Sonst kommt das erste spielbare oder das erste der Liste.
    const liste = lernbereiche(wahl.klasse, wahl.gruppe);
    wahl.thema = (liste.find((t) => t.fertig && t.titel === bisher) ?? liste.find((t) => t.fertig) ?? liste[0]).nr;
    zeichneThemen();
  }
  aktualisieren();
});

const beschreibung = (w) => {
  const t = lernbereiche(w.klasse, w.gruppe).find((x) => x.nr === w.thema);
  return `Klasse ${w.klasse}, WPFG ${w.gruppe}: ${t.titel}, ${STUFEN[w.stufe - 1].name}, ${JAHRESZEITEN[w.jahreszeit].name}, gegen ${NACHBARN[w.gegner].kurz}`;
};

function neuePartie() {
  speichern("partie", { wahl: { ...wahl }, bauten: [] });
  location.href = "spiel.html";
}

el("start").addEventListener("click", () => {
  const alt = laden("partie", null);
  // Gewonnene Partien aus früheren Versionen lassen sich nicht fortsetzen.
  const anzahl = Array.isArray(alt?.bauten) && !alt.gerda?.erobert?.kb ? alt.bauten.length : 0;
  if (!anzahl) return neuePartie();
  el("weiter-text").textContent =
    `${beschreibung(pruefen(alt.wahl))}, ${anzahl} Gebäude. Beim Neubeginn geht dieses Dorf verloren.`;
  el("weiter").showModal();
});
el("weiter-neu").addEventListener("click", neuePartie);
el("weiter-ja").addEventListener("click", () => { location.href = "spiel.html"; });
el("einfuehrung").addEventListener("click", einfuehrung({ jahreszeit: () => wahl.jahreszeit, nachbar: () => wahl.gegner }).oeffnen);

zeichneFest();
zeichneThemen();
aktualisieren();
