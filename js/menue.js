import { KLASSEN, GRUPPEN, lernbereiche } from "./lehrplan.js";
import { laden, speichern } from "./speicher.js";

const STUFEN = [
  { id: 1, sterne: "★", name: "leicht" },
  { id: 2, sterne: "★★", name: "mittel" },
  { id: 3, sterne: "★★★", name: "schwer" },
];

const GEGNER = [
  { id: "gerda", name: "Gemütliche Gerda", kurz: "Gerda", fertig: true },
  { id: "ferdl", name: "Fleißiger Ferdl", kurz: "Ferdl" },
  { id: "franzi", name: "Freche Franzi", kurz: "Franzi" },
];

const STANDARD = { klasse: 7, gruppe: "I", thema: 1, stufe: 1, gegner: "gerda" };

const el = (id) => document.getElementById(id);
const wahl = pruefen(laden("menue", STANDARD));

// Gespeicherte Werte können aus einer älteren Fassung stammen.
function pruefen(roh) {
  const w = { ...STANDARD, ...roh };
  if (!KLASSEN.includes(w.klasse)) w.klasse = STANDARD.klasse;
  if (!GRUPPEN.includes(w.gruppe)) w.gruppe = STANDARD.gruppe;
  if (!lernbereiche(w.klasse, w.gruppe).some((t) => t.nr === w.thema)) w.thema = 1;
  if (!STUFEN.some((s) => s.id === w.stufe)) w.stufe = STANDARD.stufe;
  if (!GEGNER.some((g) => g.id === w.gegner)) w.gegner = STANDARD.gegner;
  return w;
}

const thema = () => lernbereiche(wahl.klasse, wahl.gruppe).find((t) => t.nr === wahl.thema);
const gegner = () => GEGNER.find((g) => g.id === wahl.gegner);
const stufe = () => STUFEN.find((s) => s.id === wahl.stufe);

function element(tag, klasse, text) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (text !== undefined) e.textContent = text;
  return e;
}

// Ein Auswahlfeld ist ein echtes Optionsfeld mit gestaltetem Etikett:
// Tastatur und VoiceOver funktionieren ohne Zusatzcode.
function option(name, wert, gewaehlt, inhalt, klasse) {
  const label = element("label", klasse);
  const input = element("input");
  input.type = "radio";
  input.name = name;
  input.value = wert;
  input.checked = gewaehlt;
  const flaeche = element("span", "flaeche");
  flaeche.append(...inhalt);
  label.append(input, flaeche);
  return label;
}

function zeichneFest() {
  el("klassen").append(
    ...KLASSEN.map((k) =>
      option("klasse", k, k === wahl.klasse,
        [element("span", "wimpel-wort", "Klasse"), element("span", "wimpel-zahl", k)],
        `wimpel wimpel-${k}`)),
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
  el("gegner").append(
    ...GEGNER.map((g) => {
      const bild = element("img");
      bild.src = `grafik/${g.id}.svg`;
      bild.alt = "";
      const inhalt = [bild, element("span", "gegner-name", g.name)];
      if (!g.fertig) inhalt.push(element("span", "in-arbeit", "In Arbeit"));
      return option("gegner", g.id, g.id === wahl.gegner, inhalt, "gegner");
    }),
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

function gansSagt() {
  if (!thema().fertig) {
    return wahl.klasse === 7
      ? `„${thema().titel}“ ist noch in Arbeit. Fang mit den Potenzen an!`
      : `Klasse ${wahl.klasse} ist noch in Arbeit. Die Potenzen in Klasse 7 kommen zuerst.`;
  }
  if (!gegner().fertig) return `${gegner().kurz} packt noch die Koffer. Gerda hat schon Zeit für dich.`;
  return {
    1: "Potenzen, ganz in Ruhe. Gerda trinkt noch ihren Tee.",
    2: "Potenzen mit etwas mehr Biss. Ich hole die Schneebälle!",
    3: "Drei Sterne? Dann setze ich lieber den Topfhelm auf.",
  }[wahl.stufe];
}

function aktualisieren() {
  el("gans-text").textContent = gansSagt();
  el("start").disabled = !(thema().fertig && gegner().fertig);
  speichern("menue", wahl);
}

document.addEventListener("change", (e) => {
  const { name, value } = e.target;
  if (!(name in wahl)) return;
  wahl[name] = typeof STANDARD[name] === "number" ? Number(value) : value;
  if (name === "klasse" || name === "gruppe") {
    // Beim Wechsel zuerst ein spielbares Thema anbieten, sonst das erste der Liste.
    const liste = lernbereiche(wahl.klasse, wahl.gruppe);
    wahl.thema = (liste.find((t) => t.fertig) ?? liste[0]).nr;
    zeichneThemen();
  }
  aktualisieren();
});

el("start").addEventListener("click", () => {
  el("start-wahl").textContent =
    `Klasse ${wahl.klasse}, WPFG ${wahl.gruppe}: ${thema().titel}, ${stufe().name}, gegen ${gegner().name}`;
  el("start-hinweis").showModal();
});
el("start-zurueck").addEventListener("click", () => el("start-hinweis").close());

zeichneFest();
zeichneThemen();
aktualisieren();
