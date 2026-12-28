// Kurze Einführung in vier Seiten. Öffnet sich beim ersten Spielstart, danach über den Knopf im Menü und im Spiel.
// Kosten und Stärken stehen absichtlich nicht im Text, sie werden in wirtschaft.js und truppen.js eingestellt.
import { KARTE } from "./karte.js";
import { MASSE } from "./bilder.js";
import { GEBAEUDE } from "./gebaeude.js";
import { ARTEN } from "./truppen.js";
import { laden, speichern } from "./speicher.js";
import { hintergrund } from "./bildquelle.js";

function element(tag, klasse, ...inhalt) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  e.append(...inhalt);
  return e;
}
const zeile = (...inhalt) => element("div", "einf-bilder", ...inhalt);
const pfeil = () => {
  const p = element("span", "einf-pfeil", "→");
  p.setAttribute("aria-hidden", "true");
  return p;
};
const mitText = (bild, name, text) => element("figure", "", bild, element("figcaption", "", element("strong", "", name), text));

// Die Bilder des Spiels, auf das Gebäude zugeschnitten
function gebaeude(jahreszeit, typ, datei = typ, gross = typ === "turm") {
  const m = MASSE[jahreszeit][typ], [x, y, b, h] = m.kern, s = (gross ? 168 : 116) / Math.max(h, b * 0.8), bild = element("span", "einf-bild");
  Object.assign(bild.style, {
    // Der Schatten ragt rechts über das Gebäude hinaus.
    width: `${(m.b - x) * s}px`, marginRight: `${(x + b - m.b) * s}px`, height: `${h * s}px`, backgroundImage: hintergrund(`grafik/${jahreszeit}/${datei}.webp`),
    backgroundSize: `${m.b * s * (typ === "muehle" ? 8 : 1)}px ${m.h * s}px`, backgroundPosition: `${-x * s}px ${-y * s}px`,
  });
  return bild;
}
function einheit(art) {
  const bild = element("span", "tier einf-tier");
  bild.style.backgroundImage = hintergrund(`grafik/figur-${art}.webp`);
  return bild;
}
// Gerdas Burg steht auf der rechten oberen Kachel der Karte.
function burg(jahreszeit) {
  const bild = element("span", "einf-bild einf-burg"), s = 1, kb = KARTE.breite / 3 * s, kh = KARTE.hoehe / 2 * s, [x, y] = KARTE.gerda.map((n) => n * s);
  Object.assign(bild.style, { backgroundImage: hintergrund(`grafik/${jahreszeit}/karte-2.webp`), backgroundSize: `${kb}px ${kh}px`, backgroundPosition: `${560 - (x - 2 * kb)}px ${182 - y}px` });
  return bild;
}

const SEITEN = [
  {
    titel: "Dein Ziel: Gerdas Burg",
    bilder: (j) => [burg(j)],
    text: [
      "Baue ein Dorf auf, bilde Truppen aus und erobere Gerdas Burg. Damit gewinnst du die Partie.",
      "Vor dem Bauen und Ausbilden löst du eine Aufgabe. Dabei steht das Spiel still, du kannst in Ruhe rechnen. Gut gelöste Aufgaben bringen dir Meisterbriefe, mit denen es schneller geht.",
    ],
  },
  {
    titel: "Holz, Stein und Brot",
    bilder: (j) => [
      ...["holzfaeller", "steinbruch"].map((t) => mitText(gebaeude(j, t), GEBAEUDE[t].name, t === "steinbruch" ? "liefert Stein" : "liefert Holz")),
      element("span", "einf-trenner"),
      mitText(gebaeude(j, "feld"), GEBAEUDE.feld.name, "Korn"), pfeil(),
      mitText(gebaeude(j, "muehle"), GEBAEUDE.muehle.name, "Mehl"), pfeil(),
      mitText(gebaeude(j, "baeckerei"), GEBAEUDE.baeckerei.name, "liefert Brot"),
    ],
    text: [
      "Brot gibt es nur, wenn Feld, Mühle und Bäckerei zusammenarbeiten. Du brauchst es für Türme, Truppen und Ausbauten.",
      "Wähle unten ein Gebäude und tippe auf die Karte. Je grüner die Stelle, desto besser der Standort.",
    ],
  },
  {
    titel: "Truppen ausbilden",
    bilder: (j) => [
      mitText(gebaeude(j, "turm"), GEBAEUDE.turm.name, "bildet aus"), pfeil(),
      ...Object.entries(ARTEN).map(([art, a]) => mitText(einheit(art), a.name, a.klasse)),
    ],
    text: [
      "Baue einen Turm und tippe ihn an. Dort bildest du Widder für den Nahkampf und Eichhörnchen für den Fernkampf aus. Gemischte Truppen ergänzen sich gut.",
      "Mit „Truppe schicken“ wählst du die Truppe aus. Tippe dann auf ihr Ziel: einen Turm, Gerdas Burg oder eine freie Stelle.",
    ],
  },
  {
    titel: "Warum Türme wichtig sind",
    bilder: (j) => [
      mitText(gebaeude(j, "turm"), "Dein Turm", "schützt dein Gebiet"),
      mitText(gebaeude(j, "turm", "turm-gerda"), "Gerdas Turm", "kannst du erobern"),
    ],
    text: [
      "Deine Türme vergrößern dein Gebiet. An ihnen erholen sich deine Truppen.",
      "Jeder Turm, den du Gerda abnimmst, schwächt ihre Burgwache. Du kannst die Burg auch direkt angreifen, dann ist sie aber stärker bewacht.",
    ],
  },
];

// geoeffnet(), geschlossen(): zum Anhalten des Spiels. jahreszeit(): bestimmt die Bilder.
export function einfuehrung({ jahreszeit, geoeffnet, geschlossen }) {
  const fenster = element("dialog", "einfuehrung"), titel = element("h2", "kasten"), stand = element("p", "einf-stand"), blatt = element("section", "blatt");
  const knopf = (text, klasse, tun) => {
    const k = element("button", klasse, text);
    k.type = "button";
    k.addEventListener("click", tun);
    return k;
  };
  let seite = 0;
  const ueberspringen = knopf("Überspringen", "start zweitrangig", () => fenster.close());
  const zurueck = knopf("Zurück", "start zweitrangig", () => zeigen(seite - 1));
  const weiter = knopf("Weiter", "start", () => (seite + 1 < SEITEN.length ? zeigen(seite + 1) : fenster.close()));
  titel.id = "einf-titel";
  titel.tabIndex = -1;   // Beim Blättern liest VoiceOver die neue Überschrift vor.
  fenster.setAttribute("aria-labelledby", titel.id);
  fenster.append(element("header", "einf-kopf", titel, stand), blatt, element("div", "dialog-knoepfe drei", ueberspringen, zurueck, weiter));
  document.body.append(fenster);

  function zeigen(nr) {
    seite = nr;
    const s = SEITEN[nr], letzte = nr === SEITEN.length - 1;
    titel.textContent = s.titel;
    stand.textContent = `${nr + 1} von ${SEITEN.length}`;
    blatt.replaceChildren(zeile(...s.bilder(jahreszeit())), ...s.text.map((t) => element("p", "", t)));
    blatt.scrollTop = 0;
    zurueck.disabled = nr === 0;
    // Der Platz bleibt frei, damit "Weiter" beim Blättern nicht wandert.
    ueberspringen.style.visibility = letzte ? "hidden" : "";
    weiter.textContent = letzte ? "Los geht’s" : "Weiter";
    titel.focus({ preventScroll: true });
  }
  fenster.addEventListener("close", () => {
    speichern("einfuehrung", true);
    geschlossen?.();
  });

  return {
    offen: () => fenster.open,
    gesehen: () => laden("einfuehrung", false) === true,
    oeffnen() {
      if (fenster.open) return;
      geoeffnet?.();
      fenster.showModal();
      zeigen(0);
    },
  };
}
