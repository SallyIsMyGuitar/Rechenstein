// Regeln für Truppen, ohne Darstellung: Bewegung, Nah- und Fernkampf, Türme einnehmen.
//
// stand.einheiten: { nr, art, mein, leben, x, y, posten, platz }. posten ist der Turm, zu dem eine Einheit
// gehört oder will, ein Sammelpunkt (s1, s2 ..., Orte in stand.sammel) oder "heim".
import { GELAENDE } from "./gelaende.js";
import { KARTE } from "./karte.js";
import { ZIELE, GERDABURG, BURGWACHE_MIN, burgwache, vonGerda } from "./gerda.js";

// name: das Tier (Einzahl und Mehrzahl lauten gleich, das nutzt truppText in feld.js), klasse: seine Kampfart
// leben: Treffer bis zum Rückzug, weite und tempo in CSS-Pixeln, pause: Sekunden zwischen zwei Angriffen
// chance: Trefferquote. Beide Arten brauchen einander: Mit einem gegnerischen Widder direkt vor sich treffen Eichhörnchen
// nur noch mit bedraengt, eigene Widder halten ihnen den Rücken frei. Der Topfhelm der Widder dämpft Würfe auf helm.
export const ARTEN = {
  wache: { name: "Widder", klasse: "Nahkampf", kosten: { holz: 4, brot: 4 }, leben: 5, weite: 44, pause: [1.1, 1.5], chance: 0.46, helm: 0.7 },
  werfer: { name: "Eichhörnchen", klasse: "Fernkampf", kosten: { holz: 6, brot: 4 }, leben: 3, weite: 230, pause: [1.1, 1.6], chance: 0.72, bedraengt: 0.45 },
};
const TEMPO = 84;
export const FLUGZEIT = 0.7;
const BEDRAENGT = 60;                  // so nah stört ein gegnerischer Widder beim Werfen
const GEMISCHT = 0.4;                  // so viel besser trifft ein Trupp, der halb aus Widdern und halb aus Eichhörnchen besteht
const SICHT = 240, WACHKREIS = 290;    // wer unterwegs ist, sieht so weit; Wachen schützen den Umkreis ihres Postens
const AM_TURM = 125;                   // so nah gilt eine Einheit als am Turm
const EINNAHME = 3;                    // Sekunden, bis ein Turm ohne Verteidigung den Besitzer wechselt
const ERHOLUNG = 9;                    // Sekunden je Leben am eigenen Turm
export const AUFBRUCH = 10;              // so viele Sekunden sammelt sich ein Überfall sichtbar an Gerdas Burg
const ABSTAND = 26;                    // so viel Platz lassen sich Kämpfende
export const HEIM = "heim";

// Aufstellung rund um den Fuß eines Turms und um einen Sammelpunkt
const AM_FUSS = [[-30, 34], [6, 46], [40, 34], [-60, 14], [70, 14], [-12, 66], [26, 66], [-50, 56], [62, 56], [-84, 36], [96, 36], [8, 86]];
const aufstellung = (n) => AM_FUSS[n % AM_FUSS.length];

const fern = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) / GELAENDE.tiefe);
const zufallAus = ([a, b]) => a + Math.random() * (b - a);
const istZahl = (n) => Number.isFinite(n);

export const neueEinheit = (stand, art, mein, [x, y], posten, leben = ARTEN[art].leben) => {
  stand.nummer += 1;
  const e = { nr: stand.nummer, art, mein, leben, x, y, posten, platz: freierPlatz(stand, posten, mein), weg: null, pause: 0.6, start: 0, schwung: Math.random(), kampf: false, daheim: false };
  stand.einheiten.push(e);
  return e;
};
function freierPlatz(stand, posten, mein) {
  const belegt = new Set(stand.einheiten.filter((e) => e.posten === posten && e.mein === mein).map((e) => e.platz));
  let n = 0;
  while (belegt.has(n)) n += 1;
  return n;
}
export const amPosten = (stand, posten, mein) => stand.einheiten.filter((e) => e.posten === posten && e.mein === mein);

// Liest gespeicherte Truppen. gibtEs(posten) prüft, ob ein eigener Turm noch steht.
export function truppenLesen(stand, alt, gibtEs) {
  Object.assign(stand, { einheiten: [], nummer: 0, sammel: {} });
  // Zum Anfang hat keine Seite Truppen.
  if (Array.isArray(alt?.einheiten)) {
    for (const [id, o] of Object.entries(alt.sammel ?? {})) if (/^s\d+$/.test(id) && Array.isArray(o) && o.length === 2 && o.every(istZahl)) stand.sammel[id] = o;
    for (const e of alt.einheiten.slice(0, 80)) {
      if (!Object.hasOwn(ARTEN, e?.art) || !istZahl(e.x) || !istZahl(e.y) || !(e.leben > 0)) continue;
      if (e.posten !== HEIM && !vonGerda(String(e.posten)) && !gibtEs(e.posten) && !Object.hasOwn(stand.sammel, e.posten)) continue;
      if (vonGerda(String(e.posten)) && !ZIELE.some((k) => k.id === e.posten)) continue;
      neueEinheit(stand, e.art, e.mein === true, [e.x, e.y], e.posten, Math.min(e.leben, ARTEN[e.art].leben)).start = e.start > 0 ? Math.min(e.start, AUFBRUCH) : 0;
    }
  }
  return stand;
}
export const truppenSichern = (stand) => stand.einheiten.map(({ art, mein, leben, x, y, posten, start }) =>
  ({ art, mein, leben: Math.round(leben * 10) / 10, x: Math.round(x), y: Math.round(y), posten, ...(start > 0 && { start: Math.ceil(start) }) }));

// welt: { turm(id) Ort eines eigenen Turms oder undefined, weg(von, nach), melde(art, daten) }
export function truppen(stand, welt) {
  let fluege = [];
  const einnahme = {};
  const einheit = (nr) => stand.einheiten.find((e) => e.nr === nr);
  const ortVon = (posten) => (posten === HEIM ? KARTE.gerdaburg : stand.sammel[posten] ?? ZIELE.find((k) => k.id === posten)?.ort ?? welt.turm(posten));
  const ziel = (e) => {
    const [x, y] = ortVon(e.posten), [dx, dy] = e.posten === HEIM ? [0, 0] : aufstellung(e.platz);
    return [x + dx, y + dy];
  };
  const gehoertMir = (id) => (vonGerda(id) ? Boolean(stand.erobert[id]) : Boolean(welt.turm(id)));
  const greiftAn = (e) => (e.mein ? vonGerda(e.posten) && !stand.erobert[e.posten] : e.posten !== HEIM && gehoertMir(e.posten));

  function versetzen(e, posten) {
    if (e.posten === posten) return;
    e.platz = freierPlatz(stand, posten, e.mein);
    Object.assign(e, { posten, weg: null, daheim: false });
  }
  function aufraeumen() {
    for (const id of Object.keys(stand.sammel)) if (!stand.einheiten.some((e) => e.posten === id)) delete stand.sammel[id];
  }

  function gegnerFuer(e) {
    if (e.posten === HEIM) return null;
    // Auf dem Weg zu einem eigenen Ziel wird nicht gekämpft, so gelingt auch ein Rückzug.
    if (!e.daheim && !greiftAn(e)) return null;
    const [mx, my] = e.daheim ? ortVon(e.posten) : [e.x, e.y];
    let best = null, weite = Infinity;
    for (const g of stand.einheiten) {
      if (g.mein === e.mein || g.posten === HEIM || fern(mx, my, g.x, g.y) > (e.daheim ? WACHKREIS : SICHT)) continue;
      const d = fern(e.x, e.y, g.x, g.y);
      if (d < weite) [best, weite] = [g, d];
    }
    return best && { g: best, d: weite };
  }

  function gehen(e, [zx, zy], strecke) {
    const d = fern(e.x, e.y, zx, zy);
    if (d <= strecke) [e.x, e.y] = [zx, zy];
    else {
      e.x += (zx - e.x) / d * strecke;
      e.y += (zy - e.y) / d * strecke;
    }
    return Math.max(0, strecke - d);
  }

  function schaden(g, von, wucht = 1) {
    if (!stand.einheiten.includes(g)) return;
    g.leben -= wucht;
    if (g.leben > 0.01) return;
    stand.einheiten = stand.einheiten.filter((e) => e !== g);
    welt.melde("aus", { e: g });
    if (!amPosten(stand, g.posten, g.mein).length) welt.melde("aufgerieben", { mein: g.mein, posten: g.posten, angriff: greiftAn(g), ort: [von?.x ?? g.x, von?.y ?? g.y] });
  }

  // Wie gemischt ist der Trupp einer Einheit? 0 bei nur einer Art, 1 bei gleich vielen von beiden
  function mischung(e) {
    const trupp = amPosten(stand, e.posten, e.mein), nah = trupp.filter((a) => a.art === "wache").length;
    return 2 * Math.min(nah, trupp.length - nah) / trupp.length;
  }

  function angreifen(e, g) {
    const art = ARTEN[e.art], gestoert = art.bedraengt && stand.einheiten.some((a) => a.mein !== e.mein && a.art === "wache" && a.posten !== HEIM && fern(e.x, e.y, a.x, a.y) < BEDRAENGT);
    const chance = (gestoert ? art.bedraengt : art.chance) * (1 + GEMISCHT * mischung(e)), trifft = e.schwung + chance >= 1;
    // Treffer kommen in gleichmäßiger Folge statt in Glückssträhnen. Zufällig sind nur der Anfang und die Pausen.
    e.schwung += chance - (trifft ? 1 : 0);
    e.pause = zufallAus(art.pause);
    if (e.art === "werfer") {
      fluege.push({ rest: FLUGZEIT, von: e.nr, an: g.nr, trifft });
      welt.melde("wurf", { e, g, trifft });
    } else {
      welt.melde("schlag", { e, g, trifft });
      if (trifft) schaden(g, e);
    }
  }

  function bewegen(e, dt) {
    const treffen = gegnerFuer(e);
    e.kampf = Boolean(treffen);
    if (treffen) {
      const { g, d } = treffen;
      e.weg = null;
      e.blick = [g.x - e.x, g.y - e.y];
      e.pause -= dt;
      if (d > ARTEN[e.art].weite) gehen(e, [g.x, g.y], Math.min(TEMPO * dt, d - ARTEN[e.art].weite + 1));
      else if (e.pause <= 0) angreifen(e, g);
      // Nicht aufeinander stehen
      for (const a of stand.einheiten) {
        const n = a !== e && a.mein === e.mein ? fern(e.x, e.y, a.x, a.y) : ABSTAND;
        if (n < ABSTAND) {
          const s = (ABSTAND - n) * Math.min(1, dt * 3), r = n || 1;
          e.x += (n ? (e.x - a.x) / r : 0.7) * s;
          e.y += (n ? (e.y - a.y) / r : e.nr % 2 ? 0.7 : -0.7) * s;
        }
      }
      return;
    }
    e.blick = null;
    if (e.start > 0) {
      e.start -= dt;
      return;
    }
    const hin = ziel(e);
    if (fern(e.x, e.y, ...hin) < 1) {
      e.weg = null;
      e.daheim = !greiftAn(e);
      return;
    }
    e.weg ??= fern(e.x, e.y, ...hin) < 110 ? [hin] : welt.weg([e.x, e.y], hin).slice(1);
    for (let rest = TEMPO * dt; rest > 0 && e.weg.length;) {
      rest = gehen(e, e.weg[0], rest);
      if (e.x === e.weg[0][0] && e.y === e.weg[0][1]) e.weg.shift();
      else break;
    }
    if (!e.weg.length) e.weg = null;
  }

  // Fällt ein Turm, verlässt eine Wache die Burg, außer dort wird gerade gekämpft.
  function burgwacheAnpassen() {
    const wache = amPosten(stand, GERDABURG.id, false);
    if (wache.length > BURGWACHE_MIN && !wache.some((e) => e.kampf)) versetzen(wache.at(-1), HEIM);
  }

  function einnehmen(dt) {
    for (const k of ZIELE) {
      if (k !== GERDABURG && !stand.steht[k.id]) continue;
      const meins = Boolean(stand.erobert[k.id]);
      const nah = (e, weite) => fern(e.x, e.y, ...k.ort) < weite;
      const angreifer = stand.einheiten.filter((e) => e.mein !== meins && e.posten === k.id && nah(e, AM_TURM));
      // Wachen anderer Türme zählen nur, wenn sie wirklich eingreifen.
      const verteidigt = angreifer.some((e) => e.kampf) || stand.einheiten.some((e) => e.mein === meins && e.posten === k.id && nah(e, WACHKREIS));
      einnahme[k.id] = angreifer.length && !verteidigt ? (einnahme[k.id] ?? 0) + dt : 0;
      if (einnahme[k.id] < EINNAHME) continue;
      einnahme[k.id] = 0;
      if (meins) {
        delete stand.erobert[k.id];
        delete stand.ausbau[k.id];
      } else stand.erobert[k.id] = true;
      // Eigene Verstärkung, die noch unterwegs war, kehrt um. Gerda lässt höchstens drei Wachen zurück.
      angreifer.forEach((e, i) => { if (!e.mein && i >= 3) versetzen(e, HEIM); });
      for (const e of stand.einheiten) if (!e.mein && !meins && e.posten === k.id) versetzen(e, HEIM);
      if (!meins && k !== GERDABURG) burgwacheAnpassen();
      welt.melde("turm", { id: k.id, mein: !meins });
    }
  }

  // Überfälle enden, wenn am Turm niemand mehr Widerstand leistet oder der Turm verschwunden ist.
  function ueberfaelleBeenden() {
    for (const e of [...stand.einheiten]) {
      if (e.mein || e.posten === HEIM || vonGerda(e.posten)) continue;
      const ort = welt.turm(e.posten);
      if (ort && (e.kampf || fern(e.x, e.y, ...ort) > AM_TURM)) continue;
      const posten = e.posten;
      for (const a of amPosten(stand, posten, false)) versetzen(a, HEIM);
      welt.melde("abzug", { posten });
    }
    for (const e of stand.einheiten.filter((a) => a.posten === HEIM && fern(a.x, a.y, ...KARTE.gerdaburg) < 5)) {
      // Wer zurückkehrt, verstärkt die Burgwache, solange dort Platz ist.
      if (!stand.sieg && amPosten(stand, GERDABURG.id, false).length < burgwache(stand)) {
        versetzen(e, GERDABURG.id);
        continue;
      }
      stand.einheiten = stand.einheiten.filter((a) => a !== e);
      welt.melde("daheim", { e });
    }
  }

  return {
    ortVon,
    gehoertMir,
    fluege: () => fluege,
    einnahme: (id) => (einnahme[id] ?? 0) / EINNAHME,
    // Sekunden, bis eine Einheit ohne Aufenthalt am Ziel ist
    ankunft(e) {
      const punkte = [[e.x, e.y], ...(e.weg ?? welt.weg([e.x, e.y], ziel(e)).slice(1))];
      return Math.max(0, e.start) + punkte.slice(1).reduce((s, p, i) => s + fern(...punkte[i], ...p), 0) / TEMPO;
    },
    kaempft: (posten) => stand.einheiten.some((e) => e.posten === posten && e.kampf),
    // Schickt Einheiten zu einem Turm oder an einen freien Ort.
    schicken(einheiten, nach) {
      let posten = nach;
      if (Array.isArray(nach)) {
        let n = 1;
        while (stand.sammel[`s${n}`]) n += 1;
        posten = `s${n}`;
        stand.sammel[posten] = nach.map(Math.round);
      }
      for (const e of einheiten) versetzen(e, posten);
      aufraeumen();
      return posten;
    },
    // Gerdas Truppe sammelt sich kurz, dann bricht sie auf.
    ueberfall(einheiten, id) {
      for (const e of einheiten) {
        versetzen(e, id);
        e.start = AUFBRUCH;
      }
    },
    // Die Einheiten eines abgerissenen Turms bleiben, wo sie sind.
    freistellen(posten) {
      const e = amPosten(stand, posten, true);
      if (e.length) this.schicken(e, [...ortVon(posten)]);
    },
    schritt(dt) {
      for (const f of fluege) {
        f.rest -= dt;
        const g = f.rest <= 0 && f.trifft && einheit(f.an);
        if (g) schaden(g, einheit(f.von), ARTEN[g.art].helm);
      }
      fluege = fluege.filter((f) => f.rest > 0);
      for (const e of [...stand.einheiten]) if (stand.einheiten.includes(e)) bewegen(e, dt);
      for (const e of stand.einheiten) {
        const max = ARTEN[e.art].leben;
        if (e.daheim && !e.kampf && e.leben < max && e.posten !== HEIM && !stand.sammel[e.posten]) e.leben = Math.min(max, e.leben + dt / ERHOLUNG);
      }
      einnehmen(dt);
      ueberfaelleBeenden();
    },
  };
}
