// Darstellung zwischen den Dörfern: Gerdas Türme, Wachen, Schneeball- oder Wasserschlacht. Die Regeln stehen in grenze.js.
import {
  GERDATUERME, TURMNAMEN, vonGerda, TREFFER, VORWARNUNG, wachenplatz, angriffVon, zugZaehlen,
  schlachtBeginnen, schlachtSchritt, treffen, gewinner, schlachtBeenden,
} from "./grenze.js";
import { KARTE } from "./karte.js";
import { figur } from "./figuren.js";

const GERDABURG = KARTE.gerdaburg;
const STELLEN = [[-30, 34], [6, 46], [40, 34], [-58, 14], [66, 14]];
const FLUGZEIT = 0.9;

// spiel: { ebene, bild, bilder, jahr, eigene(), turmName(id), ausgebaut(id), weg(von, nach), dorfplatz, blick, melden, warnen, geaendert(), sekunden(), sieg() }
export function grenzland(spiel, stand) {
  const { ebene, melden, jahr, turmName } = spiel;
  const orte = Object.fromEntries(GERDATUERME.map((k) => [k.id, k.ort]));
  const wachen = {}, tuerme = {}, knoepfe = {};
  let schlacht = null, ueberfall = null, baelle = [];

  const ort = (id) => orte[id] ?? spiel.eigene().find((t) => t.id === id).ort;
  const stelle = (id, i) => [ort(id)[0] + STELLEN[i][0], ort(id)[1] + STELLEN[i][1]];
  const gehoertMir = (id) => (vonGerda(id) ? Boolean(stand.erobert[id]) : spiel.eigene().some((t) => t.id === id));

  // ---------- Wachen ----------
  function wache(meine, [x, y]) {
    const f = figur(ebene, meine ? "wache" : "wache-gerda", { tempo: 56, ordner: spiel.ordner });
    f.el.classList.add("wache");
    f.stellen(x, y);
    return f;
  }
  const blickrichtung = (f, meine) => () => f.schauen(meine ? 1 : -1, 0);
  function heimgehen(f, meine) {
    f.el.classList.remove("kaempft");
    f.gehen(spiel.weg([f.x, f.y], meine ? spiel.dorfplatz : GERDABURG).slice(1), () => f.entfernen());
  }
  // Gleicht die sichtbaren Wachen eines Turms mit dem Stand ab.
  function aufstellen(id) {
    const liste = wachen[id] ??= [], meine = gehoertMir(id);
    while (liste.length > (stand.wachen[id] ?? 0)) heimgehen(liste.pop(), meine);
    while (liste.length < stand.wachen[id]) {
      const f = wache(meine, stelle(id, liste.length));
      f.schauen(meine ? 1 : -1, 0);
      liste.push(f);
    }
  }
  function einruecken(id, f, weg) {
    const liste = wachen[id], meine = gehoertMir(id);
    liste.push(f);
    f.gehen([...weg.slice(1, -1), stelle(id, liste.length - 1)], blickrichtung(f, meine));
  }

  // ---------- Türme ----------
  function turmZeigen(k, neu) {
    tuerme[k.id]?.remove();
    tuerme[k.id] = spiel.bild(stand.erobert[k.id] ? "turm" : "turm-gerda", k.ort, neu ? "waechst" : "", spiel.bilder.turm);
  }
  for (const k of GERDATUERME) {
    turmZeigen(k, false);
    const b = knoepfe[k.id] = document.createElement("button");
    b.type = "button";
    b.className = "platz belegt grenzturm";
    Object.assign(b.style, { left: `${k.ort[0]}px`, top: `${k.ort[1]}px`, zIndex: Math.round(k.ort[1]) + 1 });
    b.addEventListener("click", () => spiel.turmAntippen(k.id));
    ebene.append(b);
  }
  function beschriften() {
    for (const k of GERDATUERME) {
      const n = stand.wachen[k.id];
      knoepfe[k.id].setAttribute("aria-label", `${stand.erobert[k.id] ? "Eroberter" : "Gegnerischer"} ${TURMNAMEN[k.id].replace("Gerdas ", "")}, ${n} ${n === 1 ? "Wache" : "Wachen"}`);
    }
  }
  const alleAufstellen = () => { for (const id of Object.keys(stand.wachen)) aufstellen(id); };
  alleAufstellen();
  beschriften();

  const beteiligt = (id) => Boolean(schlacht) && (schlacht.von === id || schlacht.ziel === id);

  // ---------- Schlacht ----------
  function beginnen(angriff, ich, gerda) {
    schlacht = schlachtBeginnen(angriff, ich.length, gerda.length);
    schlacht.figuren = { ich, gerda };
    for (const [seite, liste] of Object.entries(schlacht.figuren)) {
      const [zx] = ort(seite === "ich" ? angriff.ziel : angriff.von ?? angriff.ziel);
      for (const f of liste) {
        f.el.classList.add("kaempft");
        f.el.style.setProperty("--puste", TREFFER);
        if (!f.unterwegs()) f.schauen(zx - f.x || 1, 0);
      }
    }
    const a = ort(angriff.von ?? angriff.ziel), b = ort(angriff.ziel);
    spiel.blick.zentrieren((a[0] + b[0]) / 2 + (angriff.von ? 0 : 60), (a[1] + b[1]) / 2, undefined, true);
  }

  function werfen(seite, werfer, ziel, trifft) {
    const von = schlacht.figuren[seite][werfer], nach = schlacht.figuren[seite === "ich" ? "gerda" : "ich"][ziel];
    if (!von.unterwegs()) von.schauen(nach.x - von.x, nach.y - von.y);
    const e = document.createElement("div");
    e.className = "geschoss";
    ebene.append(e);
    const daneben = trifft ? 0 : 26 + Math.random() * 22;
    baelle.push({ e, t: 0, seite, ziel, trifft, nach, x: von.x, y: von.y - 26, dx: daneben * (Math.random() < 0.5 ? -1 : 1), dy: trifft ? -24 : 8 });
  }

  function baelleBewegen(dt) {
    baelle = baelle.filter((b) => {
      b.t += dt / FLUGZEIT;
      const t = Math.min(1, b.t), zx = b.nach.x + b.dx, zy = b.nach.y + b.dy;
      b.e.style.transform = `translate(${b.x + (zx - b.x) * t}px, ${b.y + (zy - b.y) * t - 95 * 4 * t * (1 - t)}px)`;
      if (t < 1) return true;
      b.e.classList.add("zerplatzt");
      const e = b.e;
      setTimeout(() => e.remove(), 350);
      if (b.trifft && schlacht) {
        const vorher = schlacht[b.seite === "ich" ? "gerda" : "ich"][b.ziel].rest, rest = treffen(schlacht, b.seite, b.ziel);
        b.nach.el.style.setProperty("--puste", rest);
        if (vorher && !rest) heimgehen(b.nach, b.seite !== "ich");
      }
      return false;
    });
  }

  function beenden() {
    const s = schlacht, uebrig = (seite) => s.figuren[seite].filter((_, i) => s[seite][i].rest > 0);
    const ich = uebrig("ich"), gerda = uebrig("gerda"), sieger = schlachtBeenden(stand, s), name = turmName(s.ziel);
    schlacht = null;
    for (const b of baelle.splice(0)) b.e.remove();
    for (const f of [...ich, ...gerda]) f.el.classList.remove("kaempft");
    if (!s.ueberfall) {
      wachen[s.von] = [];
      if (sieger === "ich") {
        wachen[s.ziel] = [];
        turmZeigen(GERDATUERME.find((k) => k.id === s.ziel), true);
        for (const f of ich.splice(0, stand.wachen[s.ziel])) einruecken(s.ziel, f, []);
        for (const f of ich) einruecken(s.von, f, []);
        melden(`Gewonnen. ${TURMNAMEN[s.ziel]} gehört jetzt dir.`);
      } else {
        wachen[s.ziel] = [];
        for (const f of gerda) einruecken(s.ziel, f, []);
        melden(jahr.verloren);
      }
    } else if (sieger === "ich") {
      wachen[s.ziel] = [];
      for (const f of ich) einruecken(s.ziel, f, []);
      melden(`Angriff auf ${name} abgewehrt.`);
    } else {
      wachen[s.ziel] = [];
      if (vonGerda(s.ziel)) {
        turmZeigen(GERDATUERME.find((k) => k.id === s.ziel), true);
        for (const f of gerda) einruecken(s.ziel, f, []);
        melden(`Gerda hat sich den ${TURMNAMEN[s.ziel].replace("Gerdas ", "")} zurückgeholt.`);
      } else {
        for (const f of gerda) heimgehen(f, false);
        melden(`Deine Wachen an ${name} ${jahr.vertrieben}.`);
      }
    }
    alleAufstellen();
    beschriften();
    spiel.geaendert();
    if (stand.sieg) spiel.sieg();
  }

  // ---------- Gerdas Züge ----------
  function ueberfallAnkuendigen({ ziel, staerke }) {
    const [x, y] = ort(ziel);
    const truppe = Array.from({ length: staerke }, (_, i) => {
      const f = wache(false, [GERDABURG[0] - i * 26, GERDABURG[1] + i * 14]);
      const platz = [x + 125, y + 6 + i * 34];
      f.gehen(spiel.weg([f.x, f.y], platz).slice(1), blickrichtung(f, false));
      return f;
    });
    ueberfall = { ziel, truppe, rest: VORWARNUNG };
    // Bleibt stehen, bis die Wachen da sind; andere Meldungen überschreiben sie nicht.
    spiel.warnen(`Überfall auf ${turmName(ziel)}`);
    melden(`Gerda schickt ${staerke === 1 ? "eine Wache" : `${staerke} Wachen`}. Ihr Ziel: ${vonGerda(ziel) ? TURMNAMEN[ziel].replace("Gerdas ", "der eroberte ") : `dein ${turmName(ziel)}`}.`);
  }

  function ueberfallAusfuehren() {
    const { ziel, truppe } = ueberfall;
    ueberfall = null;
    spiel.warnen("");
    // Der Turm kann inzwischen leer, abgerissen oder zurückerobert sein.
    if (!gehoertMir(ziel) || (!vonGerda(ziel) && !stand.wachen[ziel])) {
      for (const f of truppe) heimgehen(f, false);
      return melden("Gerdas Wachen treffen niemanden an und gehen wieder heim.");
    }
    beginnen({ ziel, ueberfall: true }, wachen[ziel], truppe);
  }

  return {
    beteiligt,
    ruhe: () => !schlacht,
    angriffVon: (ziel) => angriffVon(stand, ziel, spiel.eigene()),
    angreifen(ziel) {
      const von = angriffVon(stand, ziel, spiel.eigene());
      if (!von || schlacht) return;
      beginnen({ von, ziel }, wachen[von], wachen[ziel]);
      melden(`${jahr.schlacht} um ${TURMNAMEN[ziel]}.`);
    },
    platzFuer: (id) => wachenplatz(id, spiel.ausgebaut(id)) - stand.wachen[id],
    neueWache(id) {
      stand.wachen[id] += 1;
      wachen[id] ??= [];
      einruecken(id, wache(true, spiel.dorfplatz), spiel.weg(spiel.dorfplatz, ort(id)));
      beschriften();
    },
    raeumen(id) {
      stand.wachen[id] = 0;
      aufstellen(id);
      delete stand.wachen[id];
      delete wachen[id];
    },
    zug() {
      for (const a of zugZaehlen(stand, spiel.sekunden(), spiel.eigene())) {
        // Eine laufende Schlacht um diesen Turm rechnet mit ihrer eigenen Besetzung.
        if (a.art === "verstaerkt" && beteiligt(a.turm)) stand.wachen[a.turm] -= 1;
        else if (a.art === "verstaerkt") einruecken(a.turm, wache(false, GERDABURG), spiel.weg(GERDABURG, ort(a.turm)));
        else if (!schlacht && !ueberfall) ueberfallAnkuendigen(a);
      }
      beschriften();
    },
    takt(dt) {
      if (ueberfall && !schlacht && (ueberfall.rest -= dt) <= 0) ueberfallAusfuehren();
      if (schlacht) schlachtSchritt(schlacht, dt, werfen);
      baelleBewegen(dt);
      if (schlacht && gewinner(schlacht)) beenden();
    },
    nachSieg() {
      if (ueberfall) for (const f of ueberfall.truppe) heimgehen(f, false);
      ueberfall = null;
      spiel.warnen("");
    },
  };
}
