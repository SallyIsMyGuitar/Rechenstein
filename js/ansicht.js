// Verschieben mit einem Finger, Zoomen mit zwei Fingern oder dem Mausrad.
export function ansicht(rahmen, welt, breite, hoehe, rand) {
  let x = 0, y = 0, z = 1;
  const finger = new Map();
  let gezogen = false;

  const kleinster = () => Math.max(rahmen.clientWidth / breite, (rahmen.clientHeight - rand.oben - rand.unten()) / hoehe);

  function setzen() {
    const w = rahmen.clientWidth, h = rahmen.clientHeight;
    z = Math.min(1.6, Math.max(kleinster(), z));
    x = Math.min(0, Math.max(w - breite * z, x));
    y = Math.min(rand.oben, Math.max(h - rand.unten() - hoehe * z, y));
    welt.style.transform = `translate(${x}px, ${y}px) scale(${z})`;
    welt.style.setProperty("--zoom", z);
  }

  function zoomen(faktor, px, py) {
    const neu = Math.min(1.6, Math.max(kleinster(), z * faktor));
    x = px - (px - x) * (neu / z);
    y = py - (py - y) * (neu / z);
    z = neu;
    setzen();
  }

  let fahrt = 0;
  function zentrieren(kx, ky, zoom = z, sanft = false) {
    clearTimeout(fahrt);
    welt.style.transition = sanft ? "transform .7s ease-in-out" : "";
    if (sanft) fahrt = setTimeout(() => { welt.style.transition = ""; }, 750);
    z = Math.min(1.6, Math.max(kleinster(), zoom));
    x = rahmen.clientWidth / 2 - kx * z;
    y = (rahmen.clientHeight - rand.unten()) / 2 - ky * z;
    setzen();
  }

  rahmen.addEventListener("pointerdown", (e) => {
    clearTimeout(fahrt);
    welt.style.transition = "";
    if (!finger.size) gezogen = false;
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY });
  });
  addEventListener("pointermove", (e) => {
    const f = finger.get(e.pointerId);
    if (!f) return;
    const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (finger.size === 1) {
      // Kleine Wackler zählen noch als Tippen.
      if (!gezogen && Math.hypot(e.clientX - f.x0, e.clientY - f.y0) < 9) return;
      gezogen = true;
      x += dx;
      y += dy;
      setzen();
    } else {
      gezogen = true;
      const anderer = [...finger].find(([id]) => id !== e.pointerId)[1];
      const vorher = Math.hypot(f.x - anderer.x, f.y - anderer.y);
      const nachher = Math.hypot(e.clientX - anderer.x, e.clientY - anderer.y);
      x += dx / 2;
      y += dy / 2;
      if (vorher > 0) zoomen(nachher / vorher, (e.clientX + anderer.x) / 2, (e.clientY + anderer.y) / 2);
    }
    f.x = e.clientX;
    f.y = e.clientY;
  });
  for (const art of ["pointerup", "pointercancel"]) addEventListener(art, (e) => finger.delete(e.pointerId));
  // Nach dem Ziehen soll das Loslassen nichts antippen.
  rahmen.addEventListener("click", (e) => {
    if (gezogen && e.detail) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  rahmen.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomen(Math.exp(-e.deltaY / 500), e.clientX, e.clientY);
  }, { passive: false });
  addEventListener("resize", setzen);

  // Kartenpunkt in der Bildmitte
  const mitte = () => [(rahmen.clientWidth / 2 - x) / z, ((rahmen.clientHeight - rand.unten()) / 2 - y) / z];
  // Kartenpunkt unter einem Bildschirmpunkt und der sichtbare Teil der Karte
  const punkt = (px, py) => [(px - x) / z, (py - y) / z];
  const ausschnitt = () => [...punkt(0, 0), ...punkt(rahmen.clientWidth, rahmen.clientHeight - rand.unten())];
  return { zentrieren, mitte, punkt, ausschnitt };
}
