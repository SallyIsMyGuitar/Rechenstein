// Darstellung und Steuerung der Truppen und der Türme von Gerda. Die Regeln stehen in truppen.js und gerda.js.
import { GERDATUERME, GERDABURG, BEUTE, ZIELE, meineTuerme, vonGerda, platzImTurm, zugZaehlen, NACHSICHT } from "./gerda.js";
import { ARTEN, FLUGZEIT, HEIM, truppen, neueEinheit, amPosten } from "./truppen.js";
import { gerdadorf } from "./gerdadorf.js";
import { begehbar } from "./wege.js";
import { GEBAEUDE } from "./gebaeude.js";
import { KARTE } from "./karte.js";
import { kostenText } from "./wirtschaft.js";
import { figur } from "./figuren.js";
import { funken } from "./funken.js";

const DORFFARBE = (e) => (e.mein ? "#ee3f34" : "#8b4be0");
const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
export const truppText = (einheiten) => Object.entries(ARTEN)
  .map(([art, a]) => [einheiten.filter((e) => e.art === art).length, a.name]).filter(([n]) => n).map(([n, name]) => `${n} ${name}`).join(", ");

// spiel: { rahmen, ebene, bild, bilder, ordner, jahr, eigene(), turmName(id), turmInfo(id), banner(turm, neu), weg(von, nach), dorfplatz, blick, tafel,
//          tafelText, arten, melden, wichtig, zaehlen(was), warnen, geaendert(), gewaehlt(), sekunden(), sieg(),
//          bauten(), gerdaFertig(bau, neu), beute() Vorräte eines eroberten Turms gutschreiben }
export function feld(spiel, stand) {
  const { ebene, melden, wichtig, jahr, turmName } = spiel;
  const eigenerTurm = (id) => spiel.eigene().find((t) => t.id === id);
  const regeln = truppen(stand, { turm: (id) => eigenerTurm(id)?.ort, weg: spiel.weg, melde: (art, daten) => ereignis[art]?.(daten) });

  // ---------- Türme ----------
  const tuerme = new Map(GERDATUERME.map((k) => [k.id, {
    id: k.id, typ: "turm", ort: k.ort, teile: [],
    get ausbau() { return Boolean(stand.ausbau[k.id]); },
    set ausbau(ja) { stand.ausbau[k.id] = ja; },
  }]));
  const burg = { id: GERDABURG.id, typ: "burg", ort: GERDABURG.ort, teile: [] };
  // Gerdas Burg steht schon auf der Karte, nur die Fahne wechselt.
  const FAHNE = { b: 52, h: 34.5, x: -1.5, y: 178.5 };
  function burgZeigen(neu) {
    for (const e of burg.teile.splice(0)) e.remove();
    if (stand.sieg) burg.teile.push(spiel.bild("burgfahne", KARTE.gerda, neu ? "gehisst" : "", FAHNE, "grafik"));
  }
  const ziel = (id) => (id === burg.id ? burg : tuerme.get(id));
  function turmZeigen(t, neu) {
    for (const e of t.teile.splice(0)) e.remove();
    t.knopf.hidden = !stand.steht[t.id];
    if (!stand.steht[t.id]) return;
    t.teile.push(spiel.bild(stand.erobert[t.id] ? "turm" : "turm-gerda", t.ort, neu ? "waechst" : "", spiel.bilder.turm));
    if (t.ausbau) spiel.banner(t, false);
  }
  for (const t of [...tuerme.values(), burg]) {
    const b = t.knopf = document.createElement("button");
    b.type = "button";
    b.className = `platz belegt turmknopf ${t === burg ? "burgknopf" : "grenzturm"}`;
    Object.assign(b.style, { left: `${t.ort[0]}px`, top: `${t.ort[1]}px`, zIndex: Math.round(t.ort[1]) + 1 });
    b.addEventListener("click", (e) => turmAntippen(t.id, e));
    ebene.append(b);
    if (t === burg) burgZeigen(false);
    else turmZeigen(t, false);
  }

  // ---------- Figuren ----------
  const figuren = new Map();
  function figurFuer(e) {
    let f = figuren.get(e.nr);
    if (!f) {
      f = figur(ebene, `${e.art}${e.mein ? "" : "-gerda"}`, { tempo: 60, ordner: spiel.ordner, scheibe: DORFFARBE(e) });
      f.el.classList.add("einheit");
      f.el.style.setProperty("--dorf", DORFFARBE(e));
      f.el.style.setProperty("--max", ARTEN[e.art].leben);
      f.stellen(e.x, e.y);
      f.schauen(e.mein ? 1 : -1, 0);
      figuren.set(e.nr, f);
    }
    return f;
  }
  // Stehen Kämpfende eng, rücken ihre Lebensbalken übereinander statt ineinander.
  function balkenStapeln() {
    const belegt = [];
    for (const e of stand.einheiten.filter((a) => figuren.get(a.nr).el.classList.contains("kaempft")).sort((a, b) => b.y - a.y)) {
      const f = figuren.get(e.nr);
      let hoch = 0;
      while (belegt.some(([x, y]) => Math.abs(x - e.x) < 44 && Math.abs(y - (e.y - hoch * 13)) < 13)) hoch += 1;
      belegt.push([e.x, e.y - hoch * 13]);
      if (f.hoch !== hoch) f.el.style.setProperty("--hoch", f.hoch = hoch);
    }
  }
  function figurenZeigen() {
    for (const e of stand.einheiten) {
      const f = figurFuer(e), max = ARTEN[e.art].leben, leben = Math.ceil(e.leben - 0.01);
      if (!f.ruecken(e.x, e.y) && e.blick) f.schauen(...e.blick);
      if (f.leben !== leben) {
        f.leben = leben;
        f.el.style.setProperty("--leben", leben);
      }
      f.el.classList.toggle("kaempft", e.kampf || leben < max);
      f.el.classList.toggle("gewaehlt", istGewaehlt(e));
    }
    balkenStapeln();
  }

  // ---------- Kampf ----------
  let baelle = [];
  function klecks(x, y, klasse) {
    const e = document.createElement("div");
    e.className = klasse;
    e.style.transform = `translate(${x}px, ${y}px)`;
    ebene.append(e);
    setTimeout(() => e.remove(), 450);
  }
  function anstossen(f) {
    f.el.classList.remove("schlaegt");
    void f.el.offsetWidth;       // startet die Bewegung neu
    f.el.classList.add("schlaegt");
  }
  const ereignis = {
    wurf({ e, g, trifft }) {
      const ball = document.createElement("div"), daneben = trifft ? 0 : (26 + Math.random() * 22) * (Math.random() < 0.5 ? -1 : 1);
      ball.className = "geschoss";
      ebene.append(ball);
      anstossen(figurFuer(e));
      baelle.push({ ball, t: 0, x: e.x, y: e.y - 58, nach: g, dx: daneben, dy: trifft ? -34 : 8 });
    },
    schlag({ e, g, trifft }) {
      anstossen(figurFuer(e));
      if (trifft) klecks(g.x, g.y - 34, "staub");
    },
    aus({ e }) {
      const f = figurFuer(e);
      figuren.delete(e.nr);
      f.el.classList.remove("kaempft", "gewaehlt");
      f.gehen(spiel.weg([e.x, e.y], e.mein ? spiel.dorfplatz : KARTE.gerdaburg).slice(1), () => f.entfernen());
    },
    daheim({ e }) {
      figurFuer(e).entfernen();
      figuren.delete(e.nr);
    },
    aufgerieben({ mein, posten, angriff }) {
      if (mein && angriff) {
        stand.nachsicht = NACHSICHT;
        wichtig(jahr.verloren);
      } else if (mein) wichtig(`${stand.sammel[posten] ? "Deine Truppe" : `Deine Truppe an ${turmName(posten)}`} ${jahr.vertrieben}.`);
      else if (angriff) {
        spiel.zaehlen("abgewehrt");
        wichtig(`Überfall abgewehrt. ${turmName(posten)} bleibt in deiner Hand.`, "gut");
      }
    },
    abzug() { melden("Gerdas Truppe findet keinen Gegner mehr und zieht ab."); },
    turm({ id, mein }) {
      if (id === burg.id) {
        stand.sieg = true;
        burgZeigen(true);
        return spiel.sieg();
      }
      turmZeigen(tuerme.get(id), true);
      const name = GERDATUERME.find((k) => k.id === id).name;
      spiel.zaehlen(mein ? "erobert" : "verloren");
      if (mein) {
        const beute = !stand.beute[id];
        stand.beute[id] = true;
        funken(ebene, tuerme.get(id).ort[0], tuerme.get(id).ort[1] - 60, { anzahl: 22, weite: 170 });
        if (beute) spiel.beute();
        wichtig(`${name} erobert. ${beute ? `Beute: ${kostenText(BEUTE)}. ` : ""}Gerdas Burgwache wird schwächer.`, "gut");
      }
      else {
        stand.nachsicht = NACHSICHT;
        wichtig(`${name} verloren. Er gehört jetzt wieder Gerda.`);
      }
      spiel.geaendert();
    },
  };
  function baelleBewegen(dt) {
    baelle = baelle.filter((b) => {
      b.t += dt / FLUGZEIT;
      const t = Math.min(1, b.t), zx = b.nach.x + b.dx, zy = b.nach.y + b.dy, x = b.x + (zx - b.x) * t, y = b.y + (zy - b.y) * t;
      b.ball.style.transform = `translate(${x}px, ${y - 60 * 4 * t * (1 - t)}px)`;
      if (t < 1) return true;
      b.ball.classList.add("zerplatzt");
      setTimeout(() => b.ball.remove(), 350);
      return false;
    });
  }

  // ---------- Truppen auswählen und schicken ----------
  // wahl: { posten, art } mit art null für alle
  let wahl = null;
  const istGewaehlt = (e) => Boolean(wahl) && e.mein && e.posten === wahl.posten && (!wahl.art || e.art === wahl.art);
  const gewaehlte = () => stand.einheiten.filter(istGewaehlt);
  const ortName = (posten) => (stand.sammel[posten] ? "Truppe im Feld" : turmName(posten));

  function waehlen(posten, art = null) {
    const da = posten ? amPosten(stand, posten, true) : [];
    wahl = da.length ? { posten, art: da.some((e) => e.art === art) ? art : null } : null;
    spiel.tafel.hidden = !wahl;
    ebene.classList.toggle("befehligt", Boolean(wahl));
    if (wahl) {
      spiel.gewaehlt();
      spiel.tafelText.textContent = `${ortName(posten)}: ${truppText(gewaehlte())}`;
      for (const k of spiel.arten) {
        const eigen = k.dataset.art || null;
        k.setAttribute("aria-pressed", String(wahl.art === eigen));
        k.hidden = new Set(da.map((e) => e.art)).size < 2;
      }
      melden("Tippe auf das Ziel: einen Turm oder eine freie Stelle.");
    }
    figurenZeigen();
  }
  for (const k of spiel.arten) k.addEventListener("click", () => waehlen(wahl.posten, k.dataset.art || null));

  function zielZeigen([x, y]) {
    const e = document.createElement("div");
    e.className = "zielmarke";
    Object.assign(e.style, { left: `${x}px`, top: `${y}px` });
    ebene.append(e);
    setTimeout(() => e.remove(), 1200);
  }

  const platzFuer = (id) => platzImTurm(vonGerda(id) ? stand.ausbau[id] : eigenerTurm(id)?.ausbau) - amPosten(stand, id, true).length;

  function schicken(einheiten, nach) {
    let mit = einheiten;
    if (!mit.length) return waehlen(null);
    const von = ortName(mit[0].posten);
    if (typeof nach === "string") {
      if (einheiten.every((e) => e.posten === nach)) return waehlen(null);
      if (regeln.gehoertMir(nach)) {
        mit = einheiten.slice(0, Math.max(0, platzFuer(nach)));
        if (!mit.length) return melden(`${turmName(nach)} ist voll besetzt. Mit einem Ausbau passen fünf hinein.`);
      }
    }
    const posten = regeln.schicken(mit, nach);
    zielZeigen(regeln.ortVon(posten));
    waehlen(null);
    melden(typeof nach !== "string" ? "Die Truppe ist unterwegs."
      : regeln.gehoertMir(nach) ? `Die Truppe verstärkt: ${turmName(nach)}.${mit.length < einheiten.length ? " Für alle war kein Platz." : ""}`
      : `Angriff von ${von} auf ${turmName(nach)}: ${truppText(mit)}.`);
    spiel.geaendert();
  }

  function turmAntippen(id, ereignisDom) {
    if (!wahl) return spiel.turmInfo(id);
    ereignisDom.stopPropagation();
    // Vor einem Angriff zeigt ein Fenster, wer von wo nach wo geht.
    if (vonGerda(id) && !regeln.gehoertMir(id)) return spiel.turmInfo(id, { ...wahl });
    schicken(gewaehlte(), id);
  }
  spiel.rahmen.addEventListener("click", (e) => {
    if (!wahl) return;
    const ort = begehbar(spiel.blick.punkt(e.clientX, e.clientY));
    if (ort) schicken(gewaehlte(), ort);
    else melden("Dorthin kommt niemand zu Fuß.");
  });

  // Eine Tippfläche je Truppe, sie läuft mit.
  const knoepfe = new Map();
  function knoepfeZeigen() {
    const gruppen = new Map();
    for (const e of stand.einheiten) if (e.mein) gruppen.set(e.posten, [...(gruppen.get(e.posten) ?? []), e]);
    for (const [posten, k] of knoepfe) if (!gruppen.has(posten)) { k.remove(); knoepfe.delete(posten); }
    for (const [posten, g] of gruppen) {
      let k = knoepfe.get(posten);
      if (!k) {
        k = document.createElement("button");
        k.type = "button";
        k.className = "truppknopf";
        k.addEventListener("click", (e) => {
          e.stopPropagation();
          waehlen(wahl?.posten === posten ? null : posten);
          if (!wahl) melden("Auswahl aufgehoben.");
        });
        ebene.append(k);
        knoepfe.set(posten, k);
      }
      const xs = g.map((e) => e.x), ys = g.map((e) => e.y), x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs), y1 = Math.max(...ys);
      k.setAttribute("aria-label", `Truppe, ${ortName(posten)}: ${truppText(g)}`);
      Object.assign(k.style, { left: `${x0 - 36}px`, top: `${y0 - 66}px`, width: `${x1 - x0 + 72}px`, height: `${y1 - y0 + 82}px` });
    }
    if (wahl && !gruppen.has(wahl.posten)) waehlen(null);
    else if (wahl) spiel.tafelText.textContent = `${ortName(wahl.posten)}: ${truppText(gewaehlte())}`;
  }

  // ---------- Gerda ----------
  const gerda = gerdadorf(stand, {
    bauten: spiel.bauten,
    tuerme: () => meineTuerme(stand, spiel.eigene()),
    melde: (art, daten) => gerdaMeldet[art](daten),
  });
  const gerueste = new Map();
  const gerdaMeldet = {
    baut(bau) {
      gerueste.set(bau.id, spiel.bild("baustelle", bau.ort, "waechst"));
      if (stand.dorf.bauten.length === 1) melden(`Auch Gerda fängt an zu bauen: ${GEBAEUDE[bau.typ].name}.`);
      spiel.geaendert();
    },
    fertig(bau) {
      if (bau.typ === "turm") turmZeigen(tuerme.get(bau.id), true);
      else spiel.gerdaFertig(bau, true);
      const g = gerueste.get(bau.id);
      gerueste.delete(bau.id);
      setTimeout(() => g?.remove(), 1300);
      if (bau.typ === "turm") melden(`${turmName(bau.id)} ist fertig.`);
      spiel.geaendert();
    },
    bildetAus({ einheit, posten }) { neueEinheit(stand, einheit, false, KARTE.gerdaburg, posten); },
  };
  for (const bau of stand.dorf.bauten) {
    if (bau.rest) gerueste.set(bau.id, spiel.bild("baustelle", bau.ort));
    else if (bau.typ !== "turm") spiel.gerdaFertig(bau, false);
  }

  const unterwegs = () => stand.einheiten.find((e) => !e.mein && e.posten !== HEIM && regeln.gehoertMir(e.posten));
  let warnung = "";
  function lageZeigen() {
    const e = unterwegs(), alle = e ? amPosten(stand, e.posten, false) : [];
    const rest = e ? Math.ceil(Math.min(...alle.map((a) => regeln.ankunft(a)))) : 0;
    const text = !e ? "" : `Überfall auf ${turmName(e.posten)} ${alle.some((a) => a.kampf) || rest < 1 ? "läuft" : `in ${rest} s`}: ${truppText(alle)}`;
    if (text !== warnung) spiel.warnen(warnung = text);
    for (const t of tuerme.values()) {
      const n = amPosten(stand, t.id, Boolean(stand.erobert[t.id])).length;
      t.knopf.setAttribute("aria-label", `${stand.erobert[t.id] ? "Eroberter" : "Gegnerischer"} ${GERDATUERME.find((k) => k.id === t.id).name}, ${mehrzahl(n, "Einheit", "Einheiten")}`);
    }
    burg.knopf.setAttribute("aria-label", stand.sieg ? "Eroberte Burg" : `Gerdas Burg, ${mehrzahl(amPosten(stand, burg.id, false).length, "Einheit", "Einheiten")}`);
    knoepfeZeigen();
  }

  figurenZeigen();
  lageZeigen();
  let seitLage = 0;

  return {
    turm: ziel,
    ortName,
    platzFuer,
    kaempft: regeln.kaempft,
    waehlt: () => Boolean(wahl),
    waehlen,
    turmAntippen,
    // Die Truppe mit dem kürzesten Weg zu einem Turm von Gerda
    naechste(id) {
      const [x, y] = ziel(id).ort;
      const e = stand.einheiten.filter((a) => a.mein).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      return e && { posten: e.posten, art: null };
    },
    truppeVon: ({ posten, art }) => amPosten(stand, posten, true).filter((e) => !art || e.art === art),
    angreifen(id, truppe) { schicken(this.truppeVon(truppe), id); },
    ausbilden(id, art) { neueEinheit(stand, art, true, spiel.dorfplatz, id); },
    raeumen: regeln.freistellen.bind(regeln),
    zug() {
      const ueberfall = zugZaehlen(stand, spiel.sekunden(), spiel.eigene());
      if (ueberfall && !unterwegs()) regeln.ueberfall(ueberfall.einheiten, ueberfall.ziel);
    },
    // Nach Änderungen an Türmen und Gebäuden
    auffrischen: gerda.auffrischen,
    takt(dt) {
      gerda.takt(dt);
      regeln.schritt(dt);
      figurenZeigen();
      baelleBewegen(dt);
      seitLage += dt;
      if (seitLage > 0.15) {
        seitLage = 0;
        lageZeigen();
      }
    },
    nachSieg() {
      for (const e of stand.einheiten) if (!e.mein) Object.assign(e, { posten: HEIM, weg: null, daheim: false });
      waehlen(null);
      lageZeigen();
    },
  };
}
