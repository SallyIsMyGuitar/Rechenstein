// Im Winter fallen Flocken, im Sommer ziehen Wolkenschatten. Aussehen und Bewegung stehen in basis.css.
export function wetter(ebene, jahreszeit) {
  ebene.replaceChildren(...Array.from({ length: jahreszeit === "winter" ? 22 : 3 }, (_, i) => {
    const e = document.createElement("i"), dauer = jahreszeit === "winter" ? 9 + Math.random() * 9 : 60 + i * 14;
    for (const [name, wert] of Object.entries({
      "--x": `${(i * 4.7 + Math.random() * 4) % 100}%`, "--y": `${[12, 62, 38][i % 3]}%`, "--g": `${5 + Math.random() * 6}px`,
      "--dauer": `${dauer}s`, "--ab": `${-Math.random() * dauer}s`,
    })) e.style.setProperty(name, wert);
    return e;
  }));
}
