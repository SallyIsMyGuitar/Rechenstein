// Ladebildschirm: holt alles, was die Partie für ihre Jahreszeit braucht, und startet danach das Spiel.
import { DATEIEN, SCHRIFTEN } from "./dateien.js";
import { merken, quelle } from "./bildquelle.js";
import { jahreszeitLesen } from "./jahreszeit.js";
import { NACHBARN, nachbarLesen } from "./nachbarn.js";
import { laden } from "./speicher.js";

const VERSION = new URL(import.meta.url).search;   // siehe bildquelle.js
const STILLSTAND = 10000;   // Kommt so viele Millisekunden lang nichts mehr an, startet das Spiel ohne den Rest.
const schirm = document.getElementById("laden"), balken = document.getElementById("laden-balken"), prozent = document.getElementById("laden-prozent");

async function vorladen(dateien) {
  const alles = [...Object.values(dateien), ...Object.values(SCHRIFTEN)].reduce((a, b) => a + b, 0);
  const abbruch = new AbortController();
  let fertig = 0, wache = 0, gezeichnet = 0, aufgeben;
  const zuLange = new Promise((weiter) => { aufgeben = weiter; });
  const zeichnen = () => {
    gezeichnet = 0;
    const anteil = Math.min(1, fertig / alles);
    schirm.style.setProperty("--anteil", anteil);
    prozent.textContent = `${Math.floor(anteil * 100)} %`;
    balken.setAttribute("aria-valuenow", Math.floor(anteil * 100));
  };
  const angekommen = (bytes) => {
    fertig += bytes;
    clearTimeout(wache);
    wache = setTimeout(() => { abbruch.abort(); aufgeben(); }, STILLSTAND);
    gezeichnet ||= requestAnimationFrame(zeichnen);
  };
  angekommen(0);

  async function bild(pfad, groesse) {
    let da = 0;
    try {
      // Bricht eine Verbindung gleich ab, lohnt ein zweiter Versuch.
      const holen = () => fetch(pfad + VERSION, { signal: abbruch.signal }), antwort = await holen().catch(holen);
      if (!antwort.ok) throw new Error(antwort.status);
      const leser = antwort.body.getReader(), teile = [];
      for (;;) {
        const { done, value } = await leser.read();
        if (done) break;
        teile.push(value);
        const neu = Math.min(value.length, groesse - da);
        da += neu;
        angekommen(neu);
      }
      merken(pfad, new Blob(teile, { type: antwort.headers.get("content-type") ?? "" }));
      await Object.assign(new Image(), { src: quelle(pfad) }).decode();
    } catch { /* Ohne diese Datei geht es weiter, siehe bildquelle.js. */ }
    angekommen(groesse - da);
  }
  const schrift = async (name, groesse) => {
    await document.fonts.load(name).catch(() => {});
    angekommen(groesse);
  };
  await Promise.race([zuLange, Promise.all([
    ...Object.entries(SCHRIFTEN).map(([name, n]) => schrift(name, n)),
    ...Object.entries(dateien).map(([pfad, n]) => bild(pfad, n)),
  ])]);
  clearTimeout(wache);
}

// Türme, Truppen und Fahnen der beiden anderen Nachbardörfer kommen in dieser Partie nicht vor.
const ohneFremde = (dateien, nachbar) => Object.fromEntries(Object.entries(dateien)
  .filter(([pfad]) => !Object.keys(NACHBARN).some((n) => n !== nachbar && pfad.includes(`-${n}`))));

// Passen Dateien im Zwischenspeicher nicht zusammen, holt das Spiel sie einmal frisch vom Server und beginnt von vorn.
async function frischLaden() {
  try {
    if (sessionStorage.getItem("frisch")) {
      sessionStorage.removeItem("frisch");   // „versuche es noch einmal“ darf wieder frisch laden
      return false;
    }
    sessionStorage.setItem("frisch", "ja");
    const adressen = [location.href, ...[...document.querySelectorAll("link[rel=modulepreload], link[rel=stylesheet], script[src]")].map((e) => e.href || e.src)];
    const antworten = await Promise.all(adressen.map((a) => fetch(a, { cache: "reload", signal: AbortSignal.timeout(STILLSTAND) })));
    if (antworten.some((a) => !a.ok)) return false;
    await Promise.all(antworten.map((a) => a.arrayBuffer()));
    location.reload();
    return true;
  } catch {
    return false;
  }
}

const wahl = laden("partie", null)?.wahl;
try {
  // Ohne Partie führt spiel.js sofort zurück ins Menü.
  if (wahl) await vorladen({ ...DATEIEN.gemeinsam, ...ohneFremde(DATEIEN[jahreszeitLesen(wahl.jahreszeit)], nachbarLesen(wahl.gegner)) });
  await import("./spiel.js");
  // Die Karte muss gezeichnet sein, bevor der Ladebildschirm verschwindet.
  await Promise.race([
    Promise.allSettled([...document.querySelectorAll("#boden img")].map((b) => b.decode())),
    new Promise((weiter) => setTimeout(weiter, 2000)),
  ]);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    schirm.remove();
    document.body.classList.remove("laedt");
  }));
  sessionStorage.removeItem("frisch");
} catch (fehler) {
  console.error(fehler);
  if (!(await frischLaden())) schirm.classList.add("fehler");
}
