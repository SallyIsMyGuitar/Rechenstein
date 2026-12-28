// Darstellung der Grenze: Gerdas Türme, Wachen, Schneeballschlacht. Die Regeln stehen in grenze.js.
import {
  GERDATUERME, TURMNAMEN, TREFFER, VORWARNUNG, wachenplatz, angriffVon, zugZaehlen,
  schlachtBeginnen, schlachtSchritt, treffen, gewinner, schlachtBeenden,
} from "./grenze.js";
import { BILDER } from "./bilder.js";
import { figur } from "./figuren.js";

const GERDABURG = [1905, 490];
const BRUECKE = [[1300, 648], [1490, 654]];
const STELLEN = [[-30, 34], [6, 46], [40, 34], [-58, 14], [66, 14]];
const FLUGZEIT = 0.9;
const kopie = (p) => [...p];

// spiel: { ebene, bild, plaetze, ausbau, istMein(id), dorfplatz, blick, melden, warnen, geaendert(), sekunden(), sieg() }
export function grenzland(spiel, stand) {
  const { ebene, plaetze, melden } = spiel;
  const orte = Object.fromEntries(GERDATUERME.map((k) => [k.id, k.ort]));
  const wachen = {}, tuerme = {}, knoepfe = {};
  let schlacht = null, ueberfall = null, baelle = [];

  const ort = (id) => orte[id] ?? plaetze.get(id).ort;
  const stelle = (id, i) => [ort(id)[0] + STELLEN[i][0], ort(id)[1] + STELLEN[i][1]];
  const gehoertMir = (id) => (id.startsWith("k") ? Boolean(stand.erobert[id]) : spiel.istMein(id));

  // ---------- Wachen ----------
  function wache(meine, [x, y]) {
    const f = figur(ebene, meine ? "wache" : "wache-gerda", { tempo: 46 });
    f.el.classList.add("wache");
    f.stellen(x, y);
    return f;
  }
  const blickrichtung = (f, meine) => () => f.schauen(meine ? 1 : -1, 0);
  function heimgehen(f, meine) {
    f.el.classList.remove("kaempft");
    f.gehen(meine ? [...(f.x > 1400 ? BRUECKE.toReversed().map(kopie) : []), spiel.dorfplatz] : [GERDABURG], () => f.entfernen());
  }
  // Gleicht die sichtbaren Wachen eines Turms mit dem Stand ab.
  function aufstellen(id) {
    const liste = wachen[id] ??= [], meine = gehoertMir(id);
    while (liste.length > stand.wachen[id]) heimgehen(liste.pop(), meine);
    while (liste.length < stand.wachen[id]) {
      const f = wache(meine, stelle(id, liste.length));
      f.schauen(meine ? 1 : -1, 0);
      liste.push(f);
    }
  }
  function einruecken(id, f, weg) {
    const liste = wachen[id], meine = gehoertMir(id);
    liste.push(f);
    f.gehen([...weg, stelle(id, liste.length - 1)], blickrichtung(f, meine));
  }

  // ---------- Türme ----------
  function turmZeigen(k, neu) {
    tuerme[k.id]?.remove();
    tuerme[k.id] = spiel.bild(stand.erobert[k.id] ? "turm" : "turm-gerda", k.ort, neu ? "waechst" : "", BILDER.turm);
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
  for (const id of Object.keys(TURMNAMEN)) aufstellen(id);
  beschriften();

  const beteiligt = (id) => Boolean(schlacht) && (schlacht.von === id || schlacht.ziel === id);

  // ---------- Schneeballschlacht ----------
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
    e.className = "schneeball";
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
    const ich = uebrig("ich"), gerda = uebrig("gerda"), sieger = schlachtBeenden(stand, s), name = TURMNAMEN[s.ziel];
    schlacht = null;
    for (const b of baelle.splice(0)) b.e.remove();
    for (const f of [...ich, ...gerda]) f.el.classList.remove("kaempft");
    if (!s.ueberfall) {
      wachen[s.von] = [];
      if (sieger === "ich") {
        wachen[s.ziel] = [];
        turmZeigen(GERDATUERME.find((k) => k.id === s.ziel), true);
        const weg = s.von.startsWith("g") ? BRUECKE : [];
        for (const f of ich.splice(0, stand.wachen[s.ziel])) einruecken(s.ziel, f, weg.map(kopie));
        for (const f of ich) einruecken(s.von, f, []);
        melden(`Gewonnen. ${name} gehört jetzt dir.`);
      } else {
        wachen[s.ziel] = [];
        for (const f of gerda) einruecken(s.ziel, f, []);
        melden("Gerdas Wachen haben mehr Schneebälle getroffen. Deine Wachen wärmen sich zu Hause auf.");
      }
    } else if (sieger === "ich") {
      wachen[s.ziel] = [];
      for (const f of ich) einruecken(s.ziel, f, []);
      melden(`Angriff auf ${name} abgewehrt.`);
    } else {
      wachen[s.ziel] = [];
      if (s.ziel.startsWith("k")) {
        turmZeigen(GERDATUERME.find((k) => k.id === s.ziel), true);
        for (const f of gerda) einruecken(s.ziel, f, []);
        melden(`Gerda hat sich ${name.replace("Gerdas ", "den ")} zurückgeholt.`);
      } else {
        for (const f of gerda) heimgehen(f, false);
        melden(`Deine Wachen an ${name} sind eingeschneit und wärmen sich zu Hause auf.`);
      }
    }
    for (const id of Object.keys(TURMNAMEN)) aufstellen(id);
    beschriften();
    spiel.geaendert();
    if (stand.sieg) spiel.sieg();
  }

  // ---------- Gerdas Züge ----------
  function ueberfallAnkuendigen({ ziel, staerke }) {
    const k = GERDATUERME.find((t) => t.id === ziel || t.gegenueber === ziel), [x, y] = k.ort;
    const truppe = Array.from({ length: staerke }, (_, i) => {
      const f = wache(false, [GERDABURG[0] - i * 26, GERDABURG[1] + i * 14]);
      f.gehen([ziel === k.id ? [x + 125, y + 6 + i * 34] : [x - 74, y + 4 + i * 34]], blickrichtung(f, false));
      return f;
    });
    ueberfall = { ziel, truppe, rest: VORWARNUNG };
    // Bleibt stehen, bis die Wachen da sind; andere Meldungen überschreiben sie nicht.
    spiel.warnen(`Überfall auf ${TURMNAMEN[ziel].replace("Gerdas ", "")}`);
    melden(`Gerda schickt ${staerke === 1 ? "eine Wache" : `${staerke} Wachen`}. Ihr Ziel: ${ziel.startsWith("k") ? TURMNAMEN[ziel].replace("Gerdas ", "der eroberte ") : `dein ${TURMNAMEN[ziel]}`}.`);
  }

  function ueberfallAusfuehren() {
    const { ziel, truppe } = ueberfall;
    ueberfall = null;
    spiel.warnen("");
    // Der Turm kann inzwischen leer, abgerissen oder zurückerobert sein.
    if (!gehoertMir(ziel) || (ziel.startsWith("g") && !stand.wachen[ziel])) {
      for (const f of truppe) heimgehen(f, false);
      return melden("Gerdas Wachen treffen niemanden an und gehen wieder heim.");
    }
    beginnen({ ziel, ueberfall: true }, wachen[ziel], truppe);
  }

  return {
    beteiligt,
    ruhe: () => !schlacht,
    angriffVon: (ziel) => angriffVon(stand, ziel),
    angreifen(ziel) {
      const von = angriffVon(stand, ziel);
      if (!von || schlacht) return;
      beginnen({ von, ziel }, wachen[von], wachen[ziel]);
      melden(`Schneeballschlacht um ${TURMNAMEN[ziel]}.`);
    },
    platzFuer: (id) => wachenplatz(id, spiel.ausbau[id]) - stand.wachen[id],
    neueWache(id) {
      stand.wachen[id] += 1;
      const zurGrenze = plaetze.get(id.startsWith("k") ? "g2" : id).weg;
      einruecken(id, wache(true, zurGrenze[0]), [...zurGrenze.slice(1), ...(id.startsWith("k") ? BRUECKE : [])].map(kopie));
      beschriften();
    },
    raeumen(id) {
      stand.wachen[id] = 0;
      aufstellen(id);
    },
    zug() {
      for (const a of zugZaehlen(stand, spiel.sekunden())) {
        // Eine laufende Schlacht um diesen Turm rechnet mit ihrer eigenen Besetzung.
        if (a.art === "verstaerkt" && beteiligt(a.turm)) stand.wachen[a.turm] -= 1;
        else if (a.art === "verstaerkt") einruecken(a.turm, wache(false, GERDABURG), []);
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
