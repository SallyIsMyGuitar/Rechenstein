// Kleine Belohnungen: Sterne und Punkte, die auseinanderfliegen. Bewegt werden nur transform und opacity.
const FARBEN = ["#ffc531", "#ee3f34", "#2f9fd0", "#46b95a", "#ffffff", "#ff8fb2"];
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ebene: Element mit position, x und y darin. weite: Flugweite in Pixeln, fall: So weit sinken die Teilchen dabei.
export function funken(ebene, x, y, { anzahl = 14, weite = 110, fall = 0, dauer = 0.9, nach = 0 } = {}) {
  if (ruhig) return;
  const herd = document.createElement("div");
  herd.className = "funken";
  Object.assign(herd.style, { left: typeof x === "string" ? x : `${x}px`, top: typeof y === "string" ? y : `${y}px` });
  herd.append(...Array.from({ length: anzahl }, (_, i) => {
    const t = document.createElement("i"), w = (i + Math.random() * 0.7) / anzahl * 2 * Math.PI, r = weite * (0.55 + Math.random() * 0.6);
    t.className = i % 3 === 2 ? "punkt" : "";
    for (const [name, wert] of Object.entries({
      "--x": `${Math.cos(w) * r}px`, "--y": `${Math.sin(w) * r * 0.8 + fall}px`, "--w": `${Math.random() * 360 - 180}deg`, "--g": 0.6 + Math.random() * 0.7,
      "--ton": FARBEN[i % FARBEN.length], "--dauer": `${dauer * (0.8 + Math.random() * 0.4)}s`, "--ab": `${nach + Math.random() * 0.08}s`,
    })) t.style.setProperty(name, wert);
    return t;
  }));
  ebene.append(herd);
  setTimeout(() => herd.remove(), (nach + dauer * 1.3 + 0.2) * 1000);
}
