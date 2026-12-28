// Lernstatistik einer Partie: zählt je Aufgabentyp, wählt Übungsaufgaben aus und zeigt den Lernstand.
// Gespeichert werden nur Zahlen zu Aufgabentypen, nichts zur Person. Mit der Partie werden sie gelöscht.

export const TIPPSTUFEN = 3;

// erst: im ersten Versuch richtig, korrigiert: nach mindestens einer falschen Antwort richtig,
// ohne: gelöst in einer älteren Spielversion, die den ersten Versuch noch nicht erfasst hat,
// fehler: Aufgaben mit mindestens einer falschen Antwort, auch abgebrochene, tipps: Anzahl je Tippstufe
const anzahl = (x) => Math.max(0, Math.floor(Number(x)) || 0);
export function lernstandLesen(alt, typen) {
  return Object.fromEntries(Object.keys(typen).map((typ) => {
    const s = alt?.[typ];
    // Früher standen hier nur zwei Zahlen: gelöst und davon mit höchstens Tipp 1.
    return [typ, {
      erst: anzahl(s?.erst), korrigiert: anzahl(s?.korrigiert), ohne: anzahl(Array.isArray(s) ? s[0] : s?.ohne),
      fehler: anzahl(s?.fehler), tipps: Array.from({ length: TIPPSTUFEN }, (_, i) => anzahl(s?.tipps?.[i])),
    }];
  }));
}

export const geloest = (s) => s.erst + s.korrigiert + s.ohne;
export const summe = (stand, wert) => Object.values(stand).reduce((n, s) => n + wert(s), 0);

// Je seltener gelöst und je öfter falsch oder nur mit viel Hilfe, desto größer der Übungsbedarf.
const bedarf = (s) => (1 + 2 * s.fehler + s.tipps[1]) / (1 + geloest(s));

// Aufgabentyp zum Üben. nurBekannte: schon gelöste Typen, zuletzt: die letzten Typen, sie setzen nach Möglichkeit aus.
export function uebungstyp(stand, { nurBekannte = false, zuletzt = [] } = {}) {
  const alle = Object.keys(stand).filter((t) => !nurBekannte || geloest(stand[t]));
  const neu = alle.filter((t) => !zuletzt.includes(t)), auswahl = neu.length ? neu : alle;
  const gewichte = auswahl.map((t) => bedarf(stand[t]) ** 2);
  let los = Math.random() * gewichte.reduce((a, b) => a + b, 0);
  return auswahl.find((_, i) => (los -= gewichte[i]) < 0) ?? auswahl.at(-1);
}

// Kurz und ermutigend: zuerst eine Stärke, dann der nächste lohnende Schritt.
export function empfehlung(stand, typen) {
  const name = (typ) => `„${typen[typ].titel}“`, liste = Object.keys(stand);
  const bearbeitet = liste.filter((t) => geloest(stand[t]) || stand[t].fehler);
  if (!bearbeitet.length) return "Hier siehst du, was du schon kannst. Mit deiner ersten Aufgabe geht es los.";
  const [stark] = liste.filter((t) => stand[t].erst >= 2 && stand[t].erst > stand[t].fehler).sort((a, b) => stand[b].erst - stand[a].erst);
  const [ueben] = bearbeitet.filter((t) => t !== stark && bedarf(stand[t]) >= 1).sort((a, b) => bedarf(stand[b]) - bedarf(stand[a]));
  const offen = liste.find((t) => !bearbeitet.includes(t));
  const lob = stark ? `${name(stark)} gelingt dir schon richtig gut. ` : "Du bist auf einem guten Weg. ";
  if (ueben) return `${lob}Bei ${name(ueben)} lohnen sich noch ein paar Aufgaben, dann sitzt auch das.`;
  if (offen) return `${lob}Als Nächstes kannst du ${name(offen)} entdecken.`;
  return `${lob}Du hast alle Aufgabentypen bearbeitet. Mit gemischten Aufgaben für Rohstoffe bleibst du in Übung.`;
}

const zelle = (inhalt, art = "td") => {
  const z = document.createElement(art);
  z.append(inhalt);
  return z;
};

// Drei Siegel, am Ende golden
export function siegel(erreicht, noetig) {
  const brief = document.createElement("span");
  brief.className = "brief";
  brief.setAttribute("role", "img");
  brief.append(...Array.from({ length: noetig }, () => document.createElement("i")));
  siegelSetzen(brief, erreicht, noetig);
  return brief;
}
export function siegelSetzen(brief, erreicht, noetig) {
  brief.dataset.stand = erreicht;
  brief.setAttribute("aria-label", erreicht >= noetig ? "Meisterbrief erreicht" : `Meisterbrief ${erreicht} von ${noetig}`);
}

// orte: wo ein Aufgabentyp im Spiel vorkommt, meister: { typ: Stand }, noetig: Lösungen bis zum Meisterbrief
export function lernstandZeigen(ziel, stand, { typen, orte, meister, noetig }) {
  const text = document.createElement("p"), tabelle = document.createElement("table");
  text.className = "empfehlung";
  text.textContent = empfehlung(stand, typen);
  tabelle.className = "auswertung";
  const kopf = tabelle.createTHead().insertRow(), koerper = tabelle.createTBody();
  for (const titel of ["Aufgabentyp", "Gelöst", "Beim ersten Versuch", "Korrigiert", "Tipp 1 / 2 / 3", "Meisterbrief"]) {
    const z = zelle(titel, "th");
    z.scope = "col";
    kopf.append(z);
  }
  for (const [typ, s] of Object.entries(stand)) {
    const zeile = koerper.insertRow(), n = geloest(s), ort = document.createElement("small"), titel = zelle(typen[typ].titel, "th");
    const offen = !n && !s.fehler && !s.tipps.some(Boolean);
    const unbekannt = offen || (n > 0 && n === s.ohne && !s.fehler && !s.tipps.some(Boolean));   // nur alte Lösungen
    titel.scope = "row";
    ort.textContent = orte[typ];
    titel.append(" ", ort);
    zeile.classList.toggle("offen", offen);
    zeile.append(titel, zelle(offen ? "noch offen" : String(n)), ...[s.erst, s.korrigiert, s.tipps.join(" / ")].map((w) => zelle(unbekannt ? "–" : String(w))),
      zelle(typ in meister ? siegel(meister[typ], noetig) : "–"));
  }
  ziel.replaceChildren(text, tabelle);
  const ohne = summe(stand, (s) => s.ohne);
  if (ohne) {
    const fuss = document.createElement("p");
    fuss.className = "fussnote";
    fuss.textContent = `${ohne} ${ohne === 1 ? "gelöste Aufgabe stammt" : "gelöste Aufgaben stammen"} aus einer älteren Spielversion. Erster Versuch und Korrektur wurden dort noch nicht erfasst.`;
    ziel.append(fuss);
  }
}
