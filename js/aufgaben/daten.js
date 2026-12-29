// Aufgabenvorlagen zum Lernbereich „Auswertung von Daten“ (Klasse 7, WPFG I und II/III).
// Aufbau einer Vorlage: siehe potenzen.js.
import { ganz, aus, mischen, gleich, zahl } from "./satz.js";
import { auswahl, datenliste, einordnen, glatt, rund, tabelle, themaTypen } from "./vorlagen.js";
import { saeulen } from "./skizze.js";

const summeVon = (l) => rund(l.reduce((a, b) => a + b, 0));
const mittel = (l) => rund(summeVon(l) / l.length);
const sortiert = (l) => [...l].sort((a, b) => a - b);
const zentral = (l) => { const s = sortiert(l), m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : rund((s[m - 1] + s[m]) / 2); };
const spanne = (l) => rund(Math.max(...l) - Math.min(...l));
const anzahlen = (l) => l.reduce((m, n) => m.set(n, (m.get(n) ?? 0) + 1), new Map());
// Alle häufigsten Werte
const modal = (l) => { const m = anzahlen(l), h = Math.max(...m.values()); return [...m].filter(([, n]) => n === h).map(([w]) => w); };
const zufall = (n, a, b) => Array.from({ length: n }, () => ganz(a, b));

const REGEL_MITTEL = "Arithmetisches Mittel (Durchschnitt): Addiere alle Werte und teile durch ihre Anzahl.";
const REGEL_ZENTRAL = "Zentralwert (Median): Ordne die Werte der Größe nach. Der Wert in der Mitte ist der Zentralwert. Bei gerader Anzahl nimmst du die Mitte der beiden mittleren Werte.";
const REGEL_MODAL = "Modalwert: der Wert, der am häufigsten vorkommt.";
const REGEL_SPANNE = "Spannweite: größter Wert (Maximum) minus kleinster Wert (Minimum).";
const THEMEN = [["Äpfel je Korb", ""], ["Weiten beim Weitwurf", "m"], ["Dauer des Schulwegs", "min"], ["Punkte im Quiz", ""], ["Gewicht der Kürbisse", "kg"], ["Alter der Gäste", "Jahre"]];

// ---------- Holzfäller: arithmetisches Mittel ----------
function mittelAufgabe(werte, tipp) {
  const s = summeVon(werte), n = werte.length, m = rund(s / n), [thema, einheit] = aus(THEMEN);
  return {
    auftrag: "Berechne das arithmetische Mittel.",
    frage: `${thema}:`,
    zeilen: [datenliste(werte, einheit), `{0}${einheit && ` ${einheit}`}`],
    loesung: [m],
    fehler: [
      [(w) => gleich(w[0], s), `Das ist die Summe. Teile sie noch durch die Anzahl der Werte, also durch ${n}.`],
      [(w) => gleich(w[0], rund(s / 2)) && n !== 2, `Teile durch die Anzahl der Werte. Es sind ${n}, nicht 2.`],
      [(w) => gleich(w[0], zentral(werte)), "Das ist der Zentralwert. Beim arithmetischen Mittel zählen alle Werte mit."],
      [(w) => gleich(w[0], rund((Math.max(...werte) + Math.min(...werte)) / 2)), "Du hast nur den kleinsten und den größten Wert verwendet. Addiere alle Werte."],
    ],
    tipps: ["Stell dir vor, alles wird gleichmäßig verteilt. Wie viel bekommt jeder?", REGEL_MITTEL, tipp],
  };
}
const durchschnitt = {
  1() {
    const w = zufall(aus([3, 4]), 2, 20);
    return Number.isInteger(mittel(w)) && new Set(w).size > 2 ? mittelAufgabe(w, "11; 15; 22: 11 + 15 + 22 = 48; 48 : 3 = 16") : null;
  },
  2() {
    const w = zufall(5, 3, 30).map((n) => n / 2);
    return glatt(mittel(w), 1) && new Set(w).size > 3 && w.some((n) => !Number.isInteger(n)) ? mittelAufgabe(w, "20,5; 18; 21; 19,5; 16: Summe 95; 95 : 5 = 19") : null;
  },
  3() {
    const n = aus([4, 5]), w = zufall(n, 4, 24), m = mittel(w), x = w.at(-1), da = w.slice(0, -1), s = summeVon(da);
    if (!Number.isInteger(m) || x === m || m === mittel(da)) return null;
    return {
      auftrag: "Berechne den fehlenden Wert.",
      frage: `${n === 4 ? "Vier" : "Fünf"} Werte haben das arithmetische Mittel ${m}. Bekannt sind:`,
      zeilen: [datenliste(da), "Fehlender Wert: {0}"],
      loesung: [x],
      fehler: [
        [(v) => v[0] === m, "Das ist das Mittel. Der fehlende Wert muss die anderen Werte ausgleichen."],
        [(v) => gleich(v[0], n * m), `Das ist die Summe aller ${n} Werte. Ziehe die bekannten Werte ab.`],
        [(v) => gleich(v[0], (n - 1) * m - s), `Mit dem fehlenden Wert sind es ${n} Werte, nicht ${n - 1}.`],
        [(v) => gleich(v[0], rund(s / (n - 1))), "Du hast das Mittel der bekannten Werte berechnet. Der fehlende Wert zählt auch mit."],
      ],
      tipps: ["Wie groß ist die Summe aller Werte, wenn das Mittel bekannt ist?", "Summe = Mittel · Anzahl. Ziehe davon die bekannten Werte ab.", "Drei Werte, Mittel 30, bekannt 25 und 31: Summe 3 · 30 = 90; 90 − 25 − 31 = 34"],
    };
  },
};

// ---------- Steinbruch: Zentralwert ----------
function zentralAufgabe(werte, tipp) {
  const z = zentral(werte), n = werte.length, roh = n % 2 ? werte[(n - 1) / 2] : rund((werte[n / 2 - 1] + werte[n / 2]) / 2), s = sortiert(werte), [thema, einheit] = aus(THEMEN);
  return {
    auftrag: "Bestimme den Zentralwert.",
    frage: `${thema}:`,
    zeilen: [datenliste(werte, einheit), `{0}${einheit && ` ${einheit}`}`],
    loesung: [z],
    fehler: [
      [(w) => roh !== z && gleich(w[0], roh), "Du hast die Mitte der ungeordneten Liste genommen. Ordne die Werte zuerst der Größe nach."],
      [(w) => n % 2 === 0 && (w[0] === s[n / 2] || w[0] === s[n / 2 - 1]) && s[n / 2] !== s[n / 2 - 1], "Bei gerader Anzahl gibt es zwei mittlere Werte. Nimm die Mitte zwischen beiden."],
      [(w) => gleich(w[0], mittel(werte)) && mittel(werte) !== z, "Das ist das arithmetische Mittel. Beim Zentralwert zählt nur die Lage in der geordneten Liste."],
      [(w) => gleich(w[0], rund((s[0] + s.at(-1)) / 2)), "Das ist die Mitte zwischen kleinstem und größtem Wert. Zähle in der geordneten Liste von beiden Seiten ab."],
    ].map(([f, h]) => [(w) => !gleich(w[0], z) && f(w), h]),
    tipps: [n % 2 ? "Welcher Wert hat links und rechts gleich viele Nachbarn, wenn die Liste geordnet ist?" : "Welche beiden Werte stehen in der geordneten Liste in der Mitte?", REGEL_ZENTRAL, tipp],
  };
}
const zentralwert = {
  1: () => { const w = sortiert(zufall(aus([5, 7]), 1, 30)); return new Set(w).size < w.length - 1 ? null : zentralAufgabe(w, "31; 35; 36; 40; 52: Links und rechts von 36 stehen je zwei Werte. Der Zentralwert ist 36"); },
  2: () => { const w = zufall(aus([5, 7]), 1, 30); return new Set(w).size < w.length - 1 || w[(w.length - 1) / 2] === zentral(w) ? null : zentralAufgabe(w, "40; 31; 52; 36; 35: geordnet 31; 35; 36; 40; 52. Der Zentralwert ist 36"); },
  3: () => { const w = zufall(aus([6, 8]), 1, 30), s = sortiert(w), n = w.length; return new Set(w).size < n - 1 || s[n / 2] === s[n / 2 - 1] ? null : zentralAufgabe(w, "40; 31; 52; 35: geordnet 31; 35; 40; 52. In der Mitte stehen 35 und 40: (35 + 40) : 2 = 37,5"); },
};

// ---------- Feld: Spannweite und Modalwert ----------
const HAEUFIG = [["Schuhgröße", [36, 37, 38, 39, 40]], ["Geschwister", [0, 1, 2, 3, 4]], ["Gelesene Bücher", [1, 2, 3, 4, 5]], ["Tore je Spiel", [0, 1, 2, 3, 4]], ["Eier je Nest", [2, 3, 4, 5, 6]]];
const streuung = {
  1() {
    const w = zufall(aus([5, 6, 7]), 2, 45), [thema, einheit] = aus(THEMEN), r = spanne(w);
    if (r < 5 || w[0] === Math.min(...w) && w.at(-1) === Math.max(...w)) return null;
    return {
      auftrag: "Bestimme die Spannweite.",
      frage: `${thema}:`,
      zeilen: [datenliste(w, einheit), `{0}${einheit && ` ${einheit}`}`],
      loesung: [r],
      fehler: [
        [(v) => v[0] === Math.max(...w), "Das ist der größte Wert. Ziehe noch den kleinsten ab."],
        [(v) => v[0] === Math.abs(w.at(-1) - w[0]), "Du hast den ersten und den letzten Wert der Liste genommen. Es kommt auf den größten und den kleinsten an."],
        [(v) => v[0] === Math.max(...w) + Math.min(...w), "Die Spannweite ist eine Differenz, keine Summe."],
        [(v) => v[0] === w.length, "Das ist die Anzahl der Werte."],
      ],
      tipps: ["Suche den kleinsten und den größten Wert.", REGEL_SPANNE, "52; 48; 71; 60: 71 − 48 = 23"],
    };
  },
  2() {
    const [thema, x] = aus(HAEUFIG), h = mischen([ganz(2, 5), ganz(3, 7), ganz(8, 12), ganz(1, 6), ganz(4, 7)]), i = h.indexOf(Math.max(...h));
    if (x[i] === h[i]) return null;
    return {
      auftrag: "Bestimme Modalwert und Spannweite.",
      zeilen: [tabelle([thema, ...x], ["Häufigkeit", ...h]), '<span class="klein">Modalwert: {0}</span>', '<span class="klein">Spannweite: {1}</span>'],
      loesung: [x[i], x.at(-1) - x[0]],
      fehler: [
        [(w) => w[0] === h[i], `${h[i]} ist die größte Häufigkeit. Der Modalwert ist der Wert, der so oft vorkommt.`],
        [(w) => w[1] === Math.max(...h) - Math.min(...h) && w[1] !== x.at(-1) - x[0], "Du hast die Häufigkeiten verwendet. Die Spannweite wird aus den Werten in der ersten Zeile berechnet."],
        [(w) => w[0] === x[2] && i !== 2, "Das ist die Mitte der Tabelle. Der Modalwert ist der häufigste Wert."],
      ],
      tipps: ["In welcher Zeile stehen die Werte, in welcher steht, wie oft sie vorkommen?", `${REGEL_MODAL} ${REGEL_SPANNE}`, "Werte 11, 12, 13 mit den Häufigkeiten 4, 9, 2: Modalwert 12, Spannweite 13 − 11 = 2"],
    };
  },
  3() {
    const min = ganz(2, 40) / 2, r = ganz(5, 50) / 2, max = rund(min + r), suchMax = Math.random() < 0.5, [thema, einheit] = aus(THEMEN.filter(([, e]) => ["m", "kg"].includes(e)));
    if (Number.isInteger(min) && Number.isInteger(r) || min === r) return null;
    return {
      variante: suchMax ? "maximum" : "minimum",
      auftrag: `Berechne den ${suchMax ? "größten" : "kleinsten"} Wert.`,
      frage: `${thema}: Die Spannweite beträgt ${zahl(r)} ${einheit}, der ${suchMax ? "kleinste" : "größte"} Wert ist ${zahl(suchMax ? min : max)} ${einheit}.`,
      zeilen: [`{0} ${einheit}`],
      loesung: [suchMax ? max : min],
      fehler: [
        [(w) => gleich(w[0], rund(Math.abs((suchMax ? min : max) - r))) && suchMax, "Vom kleinsten Wert geht es um die Spannweite nach oben. Addiere."],
        [(w) => gleich(w[0], rund(max + r)) && !suchMax, "Vom größten Wert geht es um die Spannweite nach unten. Subtrahiere."],
        [(w) => gleich(w[0], r), "Das ist die Spannweite selbst."],
      ],
      tipps: ["Was gibt die Spannweite an? Wo liegt der gesuchte Wert?", `${REGEL_SPANNE} Stelle danach um.`, "Spannweite 30,5, kleinster Wert 41: größter Wert 41 + 30,5 = 71,5"],
    };
  },
};

// ---------- Mühle: Kenngrößen aus dem Säulendiagramm ----------
const UMFRAGE = [["Geschwister", 0], ["Bücher im Monat", 0], ["Tore je Spiel", 0], ["Fahrräder je Familie", 0], ["Note", 1], ["Haustiere", 0]];
const diagrammwerte = (x, h) => x.flatMap((w, i) => Array(h[i]).fill(w));
function diagramm(n, h) {
  const [thema, start] = aus(UMFRAGE), x = Array.from({ length: n }, (_, i) => i + start), bis = Math.max(...h) > 10 ? 14 : 10;
  return { thema, x, bild: saeulen({ werte: h, namen: x.map(String), titel: `${thema} (Anzahl der Nennungen)`, bis, schritt: bis > 10 ? 2 : 1 }), liste: diagrammwerte(x, h), daten: `${thema}${h}` };
}
const ausDiagramm = {
  1() {
    const h = mischen([ganz(1, 4), ganz(2, 5), ganz(7, 9), ganz(1, 6), ganz(3, 6)]), d = diagramm(5, h), i = h.indexOf(Math.max(...h));
    if (d.x[i] === h[i]) return null;
    return {
      auftrag: "Lies den Modalwert ab.", bild: d.bild, daten: d.daten,
      zeilen: ['<span class="klein">Modalwert: {0}</span>'], loesung: [d.x[i]],
      fehler: [
        [(w) => w[0] === h[i], `${h[i]} ist die Höhe der Säule, also die Häufigkeit. Der Modalwert steht unter der Säule.`],
        [(w) => w[0] === d.x[h.indexOf(Math.min(...h))], "Das ist der seltenste Wert. Gesucht ist der häufigste."],
      ],
      tipps: ["Was bedeutet eine hohe Säule?", REGEL_MODAL, "Ist die Säule über 7 am höchsten, dann ist 7 der Modalwert"],
    };
  },
  2() {
    const h = [ganz(1, 6), ganz(1, 7), ganz(1, 7), ganz(1, 6)], d = diagramm(4, h), n = d.liste.length, m = mittel(d.liste);
    if (!glatt(m, 1) || n < 10) return null;
    return {
      auftrag: "Berechne das arithmetische Mittel.", bild: d.bild, daten: d.daten,
      zeilen: ['<span class="klein">Mittelwert: {0}</span>'], loesung: [m],
      fehler: [
        [(w) => gleich(w[0], mittel(d.x)), "Du hast nur die Werte an der Achse gemittelt. Beachte, wie oft jeder Wert vorkommt."],
        [(w) => gleich(w[0], mittel(h)), "Das ist die mittlere Höhe der Säulen. Gesucht ist der Durchschnitt der Werte darunter."],
        [(w) => gleich(w[0], summeVon(d.liste)), `Das ist die Summe aller Werte. Teile noch durch die Anzahl der Nennungen: ${n}.`],
        [(w) => Math.abs(w[0] - summeVon(d.liste) / 4) < 0.006, `Teile durch die Anzahl aller Nennungen, nicht durch die Anzahl der Säulen. Das sind ${n}.`],
      ],
      tipps: ["Wie oft kommt jeder Wert vor? Wie viele Nennungen sind es insgesamt?", "Multipliziere jeden Wert mit seiner Häufigkeit, addiere und teile durch die Anzahl aller Nennungen.", "Wert 5 dreimal, Wert 9 einmal: (3 · 5 + 1 · 9) : 4 = 24 : 4 = 6"],
    };
  },
  3() {
    const h = [ganz(1, 7), ganz(1, 7), ganz(1, 8), ganz(1, 7), ganz(1, 6)], d = diagramm(5, h), n = d.liste.length, z = zentral(d.liste), i = h.indexOf(Math.max(...h));
    if (z === zentral(d.x) || n < 12) return null;
    return {
      auftrag: "Bestimme den Zentralwert.", bild: d.bild, daten: d.daten,
      zeilen: ['<span class="klein">Zentralwert: {0}</span>'], loesung: [z],
      fehler: [
        [(w) => w[0] === zentral(d.x), "Das ist nur die mittlere Säule. Zähle ab, welche Nennung in der Mitte steht."],
        [(w) => w[0] === zentral(h) && w[0] !== z, "Du hast die Höhen der Säulen geordnet. Gesucht ist die Mitte aller Werte."],
        [(w) => w[0] === d.x[i] && w[0] !== z, "Das ist der Modalwert. Der Zentralwert steht in der Mitte der geordneten Liste."],
        [(w) => w[0] === Math.ceil(n / 2) && w[0] !== z, "Das ist der Platz in der Mitte. Welcher Wert steht auf diesem Platz?"],
      ],
      tipps: ["Wie viele Nennungen sind es insgesamt? Auf welchem Platz liegt die Mitte?", "Zähle die Säulen von links zusammen, bis du beim mittleren Platz bist. Bei gerader Anzahl gibt es zwei mittlere Plätze.", "Höhen 4, 2, 5 über den Werten 7, 8, 9: 11 Nennungen, Mitte ist Platz 6. Die ersten 4 sind 7, Platz 5 und 6 sind 8. Der Zentralwert ist 8"],
    };
  },
};

// ---------- Bäckerei: Aussagekraft ----------
const PASSEND = [
  [2, "Du willst wissen, welche Farbe in der Klasse am beliebtesten ist.", "Mit Farben kann man nicht rechnen und sie nicht ordnen. Nur der häufigste Wert lässt sich angeben."],
  [2, "Ein Schuhgeschäft will wissen, welche Größe es am häufigsten nachbestellen muss.", "Gefragt ist nach der häufigsten Größe."],
  [2, "Die Klasse stimmt ab, wohin der Ausflug gehen soll.", "Ziele kann man nicht addieren oder ordnen. Es zählt das häufigste."],
  [2, "Ein Eisverkäufer will wissen, welche Sorte am besten läuft.", "Gefragt ist nach der häufigsten Sorte."],
  [0, "Alle 25 Kinder sollen gleich viel für den Bus zahlen. Bekannt sind die Einzelkosten der Fahrt.", "Beim gerechten Verteilen brauchst du die Summe geteilt durch die Anzahl."],
  [0, "Zehn Körbe Äpfel sollen so umgefüllt werden, dass in jedem gleich viele sind.", "Beim gleichmäßigen Verteilen zählt die Summe geteilt durch die Anzahl."],
  [0, "Du willst aus deinem Verbrauch an vielen Tagen berechnen, wie viel Futter dein Pferd im Monat braucht.", "Für eine Hochrechnung brauchst du den Durchschnitt je Tag."],
  [1, "In einem Dorf verdienen fast alle ähnlich viel, zwei Personen verdienen Millionen. Gesucht ist ein typischer Verdienst.", "Die zwei Ausreißer ziehen das arithmetische Mittel stark nach oben. Den Zentralwert verändern sie kaum."],
  [1, "Die meisten kommen in 10 bis 20 Minuten zur Schule, ein Kind braucht 95 Minuten. Alle Zeiten sind verschieden. Gesucht ist ein typischer Schulweg.", "Der Ausreißer verzerrt das arithmetische Mittel. Einen häufigsten Wert gibt es hier nicht."],
  [1, "Bei einem Lauf bleibt eine Uhr hängen und zeigt eine viel zu lange Zeit. Alle Zeiten sind verschieden. Gesucht ist ein typischer Wert.", "Der falsche Wert würde das arithmetische Mittel verzerren. Einen häufigsten Wert gibt es hier nicht."],
];
const KENN = ["arithmetisches Mittel", "Zentralwert", "Modalwert"];
const aussagekraft = {
  1() {
    const [art, frage, grund] = aus(PASSEND);
    return einordnen({
      auftrag: "Welche Kenngröße passt am besten?", frage,
      antworten: KENN.map((k) => [k, grund]), richtig: art,
      tipps: ["Kann man die Daten addieren oder ordnen? Gibt es einzelne Werte, die weit abweichen?", "Häufigstes gesucht: Modalwert. Gerecht verteilen oder hochrechnen: arithmetisches Mittel. Ausreißer dabei: Zentralwert.", "Lieblingstier der Klasse: Tiere kann man nicht addieren, also Modalwert"],
    });
  },
  2() {
    const basis = ganz(8, 25), w = [...zufall(aus([4, 6]), basis, basis + 5)], gross = basis * ganz(5, 8), alle = mischen([...w, gross]), [thema, einheit] = aus(THEMEN.slice(0, 5));
    if (!glatt(mittel(alle), 1)) return null;
    const nenner = einheit && ` ${einheit}`, m = `${zahl(mittel(alle))}${nenner}`, z = `${zahl(zentral(alle))}${nenner}`;
    return {
      ...auswahl({
        auftrag: "Welche Aussage über einen typischen Wert stimmt?",
        richtig: `Der Zentralwert ${z} passt besser, weil ${gross}${nenner} ein Ausreißer ist`,
        falsch: [[`Das arithmetische Mittel ${m} passt besser, weil alle Werte mitzählen`, `Fast alle Werte liegen deutlich unter ${m}. Der Ausreißer ${gross} zieht das Mittel nach oben.`],
          [`Die Spannweite ${spanne(alle)}${nenner} ist ein typischer Wert`, "Die Spannweite sagt, wie weit die Werte auseinanderliegen. Sie ist kein mittlerer Wert."],
          [`Der größte Wert ${gross}${nenner} beschreibt die Daten am besten`, "Dieser Wert ist eine Ausnahme. Die übrigen Werte sind viel kleiner."]],
        tipps: ["Welcher Wert fällt aus der Reihe? Welche Kenngröße lässt sich davon stark beeinflussen?", "Ein Ausreißer verändert das arithmetische Mittel stark, den Zentralwert kaum.", "30; 31; 32; 33; 204: Mittel 66, Zentralwert 32. Vier von fünf Werten liegen bei 32"],
      }),
      frage: `${thema}:`,
      zeilen: [datenliste(alle, einheit)],
    };
  },
  3() {
    const w = sortiert(zufall(5, 3, 25)), plusN = ganz(5, 20), neu = [...w.slice(0, 4), w[4] + plusN], aendern = [["arithmetisches Mittel", mittel], ["Spannweite", spanne]];
    if (new Set(w).size < 5) return null;
    return {
      ...auswahl({
        auftrag: `Der größte Wert ${w[4]} wird durch ${neu[4]} ersetzt. Was ändert sich?`,
        richtig: "arithmetisches Mittel und Spannweite, nicht der Zentralwert",
        falsch: [["alle drei Kenngrößen", `In der Mitte der geordneten Liste steht weiterhin ${w[2]}. Der Zentralwert bleibt gleich.`],
          ["nur das arithmetische Mittel", `Auch die Spannweite ändert sich: Das Maximum ist jetzt ${neu[4]}.`],
          ["Zentralwert und Spannweite, nicht das arithmetische Mittel", `Die Summe wird um ${plusN} größer, also ändert sich das Mittel. In der Mitte steht weiterhin ${w[2]}.`],
          ["keine der drei Kenngrößen", `Die Summe und das Maximum werden größer. Das wirkt sich auf ${aendern.map((a) => a[0]).join(" und ")} aus.`]],
        tipps: ["Prüfe jede Kenngröße einzeln: Welche Werte braucht man für sie?", `${REGEL_MITTEL} ${REGEL_SPANNE} Beim Zentralwert zählt nur die Mitte der geordneten Liste.`, "30; 31; 35 wird zu 30; 31; 50: Mittel 32 und 37, Spannweite 5 und 20, Zentralwert beide Male 31"],
      }),
      zeilen: [datenliste(w)],
    };
  },
};

// ---------- Turm: Stichproben ----------
const ERHEBUNG = [
  [0, "Eine Schule mit 900 Kindern will wissen, wie lang die Schulwege im Schnitt sind.", "Alle zu befragen wäre sehr aufwendig. Eine gut gemischte Stichprobe genügt."],
  [0, "Eine Fabrik prüft, wie lange ihre Batterien halten.", "Beim Prüfen werden die Batterien leer. Würde man alle prüfen, bliebe keine zum Verkaufen."],
  [0, "Ein Sender will wissen, wie viele Menschen in Bayern eine Sendung gesehen haben.", "So viele Menschen kann man nicht alle fragen. Hier braucht man eine Stichprobe."],
  [0, "Ein Bäcker prüft, ob der Teig der 400 Semmeln richtig durchgebacken ist.", "Dafür muss man Semmeln aufschneiden. Bei allen geht das nicht."],
  [0, "Eine Zeitung will vor einer Wahl die Stimmung im Land schätzen.", "Alle Wahlberechtigten zu befragen ist nicht möglich. Hier genügt eine repräsentative Stichprobe."],
  [1, "Die Klasse 7a wählt ihre Klassensprecherin oder ihren Klassensprecher.", "Bei einer Wahl darf jeder mitstimmen. Eine Auswahl wäre ungerecht."],
  [1, "Die Lehrkraft will wissen, wer beim Ausflug dabei ist.", "Hier kommt es auf jedes einzelne Kind an."],
  [1, "Für ein Klassenessen wird gefragt, wer eine Allergie hat.", "Schon eine übersehene Person wäre gefährlich. Deshalb müssen alle gefragt werden."],
  [1, "Vor dem Start der Gondel wird geprüft, ob jede Tür geschlossen ist.", "Eine einzige offene Tür wäre gefährlich. Man muss jede prüfen."],
  [1, "Im Ort wird eine neue Bürgermeisterin oder ein neuer Bürgermeister gewählt.", "Bei einer Wahl dürfen alle Wahlberechtigten abstimmen."],
];
const REPRAESENTATIV = [
  ["Wie viele Stunden Sport treiben die Kinder einer Schule in der Woche?", "aus jeder Klasse 5 zufällig ausgeloste Kinder",
    [["alle Kinder der Fußball-AG", "In der Fußball-AG treiben alle Sport. Die Stichprobe verzerrt das Ergebnis."], ["die drei besten Freunde", "Drei Personen sind zu wenige, und sie sind sich oft ähnlich."], ["alle Kinder der Klasse 5a", "Jüngere und ältere Kinder können sich unterscheiden. Es fehlen die anderen Jahrgangsstufen."]]],
  ["Was essen die Menschen einer Stadt am liebsten?", "500 zufällig ausgewählte Personen aus allen Stadtteilen und Altersgruppen",
    [["500 Gäste einer Pizzeria", "Wer in der Pizzeria sitzt, mag wahrscheinlich Pizza. Das verzerrt das Ergebnis."], ["10 Personen am Marktplatz", "Zehn Personen sind für eine ganze Stadt zu wenige."], ["500 Kinder aus den Grundschulen", "Es fehlen Jugendliche und Erwachsene. Sie essen oft anderes gern."]]],
  ["Wie zufrieden sind die Fahrgäste mit dem Bus?", "200 Fahrgäste an verschiedenen Tagen, Uhrzeiten und Linien",
    [["200 Fahrgäste an einem Morgen in einer Linie", "Zu anderen Zeiten und auf anderen Linien kann es ganz anders sein."], ["alle, die sich schon beschwert haben", "Wer sich beschwert hat, ist unzufrieden. Das verzerrt das Ergebnis."], ["der Busfahrer und seine Familie", "Das sind zu wenige, und sie sind nicht unvoreingenommen."]]],
  ["Wie viele Äpfel einer Ernte sind wurmig?", "je 10 Äpfel aus vielen verschiedenen Kisten",
    [["die obersten 10 Äpfel aus einer Kiste", "Eine einzige Kiste sagt wenig über die ganze Ernte. Es sind auch zu wenige."], ["nur Äpfel, die schon am Boden liegen", "Am Boden liegen oft schlechte Äpfel. Das verzerrt das Ergebnis."], ["nur die schönsten Äpfel", "Bei schönen Äpfeln findest du weniger Würmer als in der ganzen Ernte."]]],
  ["Wie lange nutzen Jugendliche in Bayern täglich ihr Handy?", "1000 zufällig ausgewählte Jugendliche aus Städten und Dörfern in ganz Bayern",
    [["1000 Jugendliche, die auf eine Umfrage in einem Online-Spiel antworten", "Wer dort antwortet, ist ohnehin viel am Handy."], ["eine 10. Klasse aus Augsburg", "Eine einzelne Klasse ist zu klein und nur aus einer Stadt und einem Alter."], ["1000 Eltern", "Gefragt ist nach den Jugendlichen selbst. Eltern gehören nicht zu dieser Gruppe."]]],
  ["Welche Bücher soll die Schulbücherei kaufen?", "aus jeder Jahrgangsstufe 20 zufällig ausgewählte Kinder",
    [["alle, die gerade in der Bücherei sitzen", "Wer nie in die Bücherei kommt, wird so nicht gefragt."], ["20 Kinder aus der 10. Jahrgangsstufe", "Jüngere lesen oft andere Bücher. Alle Jahrgangsstufen sollten dabei sein."], ["nur die Lehrkräfte", "Die Bücher sind für die Kinder. Deshalb müssen diese gefragt werden."]]],
  ["Wie gefällt den Besuchern das Burgfest?", "150 Gäste an verschiedenen Ständen und zu verschiedenen Zeiten",
    [["150 Gäste in der ersten Stunde", "Am Abend kann die Stimmung ganz anders sein. Es fehlen die späteren Gäste."], ["die Helferinnen und Helfer", "Sie gehören zum Fest und sind keine Besucher."], ["5 Gäste am Ausgang", "Fünf Personen sind zu wenige."]]],
  ["Wie viele Haushalte im Dorf haben ein Haustier?", "jeder zehnte Haushalt aus dem ganzen Dorf",
    [["alle Haushalte neben der Tierarztpraxis", "Eine einzelne Gegend muss nicht typisch für das Dorf sein."], ["alle, die im Laden Tierfutter kaufen", "Wer Tierfutter kauft, hat fast immer ein Haustier."], ["zwei Nachbarn", "Zwei Haushalte sind zu wenige."]]],
];
const stichprobe = {
  1() {
    const [art, frage, grund] = aus(ERHEBUNG);
    return einordnen({
      auftrag: "Genügt eine Stichprobe, oder müssen alle befragt oder geprüft werden?", frage,
      antworten: [["Stichprobe genügt", grund], ["alle", grund]], richtig: art,
      tipps: ["Kommt es auf jede einzelne Person oder Sache an?", "Eine Stichprobe ist sinnvoll, wenn die Gesamtheit sehr groß ist oder beim Prüfen etwas kaputtgeht. Kommt es auf jeden an, braucht man alle.", "Streichhölzer prüfen: Danach sind sie abgebrannt, also genügt eine Stichprobe"],
    });
  },
  2() {
    const [frage, richtig, falsch] = aus(REPRAESENTATIV);
    return auswahl({
      auftrag: "Welche Stichprobe ist repräsentativ?", frage, richtig, falsch,
      tipps: ["Wer oder was gehört zur Gesamtheit? Ist jede Gruppe daraus vertreten?", "Eine Stichprobe ist repräsentativ, wenn sie groß genug und ein verkleinertes Abbild der Gesamtheit ist. Zufällig auswählen hilft.", "Lieblingsmusik einer Schule: Nur die Bläserklasse zu fragen, ist nicht repräsentativ. Besser sind ausgeloste Kinder aus allen Klassen"],
    });
  },
  3() {
    const n = aus([20, 25, 40, 50, 80, 100, 200]), k = ganz(1, Math.min(18, n / 4)), f = aus([6, 8, 10, 12, 15, 20, 30, 40, 50]), N = n * f, e = k * f;
    const [satz, frage] = aus([["Ziegeln sind", "Ziegel beschädigt"], ["Äpfeln sind", "Äpfel wurmig"], ["Lampen sind", "Lampen kaputt"]]), ding = satz.split(" ")[0];
    if (k < 2) return null;
    return {
      auftrag: "Rechne von der Stichprobe auf die Gesamtheit hoch.",
      frage: `Von ${n} geprüften ${ding} sind ${k} ${frage.split(" ")[1]}. Wie viele sind es ungefähr bei ${zahl(N)}?`,
      zeilen: ["etwa {0}"],
      loesung: [e],
      fehler: [
        [(w) => gleich(w[0], f), `So oft passt die Stichprobe in die Gesamtheit. Multipliziere noch mit ${k}.`],
        [(w) => gleich(w[0], rund(N / k)), `Teile ${zahl(N)} durch die Größe der Stichprobe, also durch ${n}.`],
        [(w) => gleich(w[0], N - n + k) || gleich(w[0], N - e), "Gefragt ist, wie viele davon fehlerhaft sind, nicht der Rest."],
      ],
      tipps: ["Wie oft passt die Stichprobe in die Gesamtheit?", "In der Gesamtheit ist der Anteil ungefähr so groß wie in der Stichprobe. Rechne mit dem Dreisatz.", "3 von 60 sind kaputt, insgesamt 4200: 4200 : 60 = 70; 70 · 3 = 210"],
    };
  },
};

// ---------- Nahkampf: verfälschte Diagramme ----------
const TITEL = ["Besucher im Freibad", "Verkaufte Karten", "Gäste im Zoo", "Mitglieder im Verein", "Einwohner im Dorf"];
const jahre = (n) => { const j = ganz(2016, 2021); return Array.from({ length: n }, (_, i) => String(j + i)); };
const REGEL_TAEUSCHUNG = "Prüfe drei Dinge: Beginnt die Achse bei null? Ist der Maßstab der Achse passend und gleichmäßig? Sind Bilder und Flächen im richtigen Verhältnis gezeichnet?";
const diagramme = {
  1() {
    const art = ganz(0, 2), titel = aus(TITEL), namen = jahre(4), basis = ganz(40, 90) * 10;
    let bild, werte;
    if (art === 0) {
      const ab = basis - 40;
      werte = zufall(4, 0, 9).map((n) => ab + 10 + n * 10);
      if (spanne(werte) < 50) return null;
      bild = saeulen({ werte, namen, titel, ab, bis: ab + 100, schritt: 20 });
    } else if (art === 1) {
      werte = zufall(4, 0, 20).map((n) => basis + n * 10);
      if (spanne(werte) < 120) return null;
      bild = saeulen({ werte, namen, titel, bis: 8000, schritt: 2000 });
    } else {
      werte = zufall(4, 2, 9).map((n) => n * 100);
      if (spanne(werte) < 300) return null;
      bild = saeulen({ werte, namen, titel, bis: 1000, schritt: 200 });
    }
    const text = [`Die Achse beginnt nicht bei null. Dadurch wirken die Unterschiede viel größer.`, "Die Achse reicht viel weiter als nötig. Dadurch wirken die Unterschiede fast verschwunden.", "Die Achse beginnt bei null und der Maßstab passt. Hier täuscht nichts."][art];
    return einordnen({
      auftrag: "Täuscht dieses Diagramm? Wähle die passende Aussage.", bild, daten: `${art}${werte}`,
      antworten: [["Ja, die Achse beginnt nicht bei null", text], ["Ja, die Maßeinteilung ist zu groß gewählt", text], ["Nein, die Darstellung ist angemessen", text]], richtig: art,
      tipps: ["Schau zuerst auf die Zahlen an der senkrechten Achse.", REGEL_TAEUSCHUNG, "Beginnt die Achse bei 700, dann wirkt 720 doppelt so hoch wie 710, obwohl beide fast gleich sind"],
    });
  },
  2() {
    const alt = aus([400, 500, 600, 800, 1000, 1200]), p = aus([4, 5, 6, 8, 10, 12, 15]), neu = rund(alt * (1 - p / 100)), diff = alt - neu, ab = rund(alt - 2 * diff), titel = aus(TITEL);
    if (!Number.isInteger(neu) || ab % 1 || diff < 20) return null;
    return {
      auftrag: "Die Säule wirkt halb so hoch. Um wie viel Prozent ist der Wert wirklich gesunken?",
      bild: saeulen({ werte: [alt, neu], namen: ["vorher", "nachher"], titel, ab, bis: alt, schritt: diff, zeigen: true }), daten: [alt, neu].join(),
      zeilen: ["{0} %"], loesung: [p],
      fehler: [
        [(w) => w[0] === 50, "So sieht es nur aus. Die Achse beginnt nicht bei null. Rechne mit den Zahlen über den Säulen."],
        [(w) => w[0] === diff, `Das ist der Rückgang in Zahlen. Wie viel Prozent von ${alt} sind das?`],
        [(w) => Math.abs(w[0] - (diff / neu) * 100) < 0.6, "Der Grundwert ist der Wert vorher."],
        [(w) => w[0] === 100 - p, "So viel ist noch übrig. Gefragt ist, um wie viel der Wert gesunken ist."],
      ],
      tipps: ["Lies beide Werte ab. Wie groß ist der Unterschied wirklich?", "Rückgang durch den alten Wert teilen und in Prozent schreiben. Die Höhe der Säulen hilft nicht, weil die Achse nicht bei null beginnt.", "Von 700 auf 679: 21 : 700 = 0,03 = 3 %"],
    };
  },
  3() {
    const a = ganz(20, 45) * 10, stufen = [0, ganz(1, 2), ganz(2, 4), ganz(4, 6)].map((n) => a + n * 10), namen = jahre(4), titel = aus(TITEL), steigt = Math.random() < 0.5, werte = steigt ? stufen : [...stufen].reverse();
    const was = steigt ? "gestiegen" : "gesunken", p = Math.round((Math.abs(werte[3] - werte[0]) / werte[0]) * 100);
    if (new Set(stufen).size < 4) return null;
    return auswahl({
      auftrag: `Schlagzeile: „${titel}: Zahl dramatisch ${was}!“ Wie wird die Darstellung angemessener?`,
      bild: saeulen({ werte, namen, titel, ab: a - 10, bis: a + 70, schritt: 10 }), daten: werte.join(),
      richtig: "die Achse bei 0 beginnen lassen",
      falsch: [[`die Achse erst bei ${a} beginnen lassen`, "Dann wirkt der Unterschied noch größer. Die erste oder letzte Säule wäre gar nicht mehr zu sehen."],
        ["die Säulen durch verschieden große Bilder ersetzen", "Bei Bildern wächst auch die Breite mit. Die Unterschiede wirken dann noch größer."],
        ["nur das erste und das letzte Jahr zeigen", `Weglassen macht es nicht ehrlicher. In Wirklichkeit hat sich der Wert um etwa ${p} % geändert.`]],
      tipps: ["Warum sieht die Änderung hier so groß aus? Lies die Werte an der Achse ab.", REGEL_TAEUSCHUNG, "Reicht die Achse von 0 bis 800 statt von 700 bis 800, sehen 710 und 750 fast gleich hoch aus"],
    });
  },
};

// ---------- Fernkampf: Aussagen prüfen und vergleichen ----------
const vergleichen = {
  1() {
    const w = zufall(7, 1, 12), m = mittel(w), z = zentral(w), mo = modal(w), r = spanne(w);
    if (mo.length > 1 || !Number.isInteger(m) || new Set([m, z, mo[0], r]).size < 3) return null;
    const alle = [["Das arithmetische Mittel", m, REGEL_MITTEL], ["Der Zentralwert", z, REGEL_ZENTRAL], ["Der Modalwert", mo[0], REGEL_MODAL], ["Die Spannweite", r, REGEL_SPANNE]], [gut, ...rest] = mischen(alle);
    const satz = (n, v) => `${n} ist ${zahl(v)}`;
    return {
      ...auswahl({
        auftrag: "Welche Aussage über die Daten stimmt?",
        richtig: satz(gut[0], gut[1]),
        falsch: rest.map(([n, v, regel]) => { const f = aus([m, z, mo[0], r, w[3], v + 1].filter((k) => k !== v)); return [satz(n, f), `${regel} Hier ergibt das ${zahl(v)}.`]; }),
        tipps: ["Ordne die Werte zuerst. Prüfe dann eine Aussage nach der anderen.", `${REGEL_MITTEL} ${REGEL_ZENTRAL} ${REGEL_MODAL} ${REGEL_SPANNE}`, "20; 22; 22; 25; 31: Mittel 24, Zentralwert 22, Modalwert 22, Spannweite 11"],
      }),
      zeilen: [datenliste(w)],
    };
  },
  2() {
    const m = ganz(12, 30), a = [m - 1, m, m, m + 1, m].map((n) => n), d1 = ganz(4, 8), d2 = ganz(2, 5), b = [m - d1, m - d2, m, m + d2, m + d1], [n1, n2] = mischen(["Rot", "Blau"]);
    const zeile = (n, l) => [n, ...l], A = mischen(a), B = mischen(b), was = aus(["Punkte", "Weiten in m", "Treffer"]);
    return {
      ...auswahl({
        auftrag: `Zwei Gruppen haben je fünf Ergebnisse (${was}). Welche Aussage stimmt?`,
        richtig: `Beide haben das gleiche Mittel, aber ${n1} ist gleichmäßiger`,
        falsch: [[`${n2} hat das größere arithmetische Mittel`, `Rechne nach: Beide Summen sind ${5 * m}, also ist das Mittel beide Male ${m}.`],
          [`${n2} ist gleichmäßiger, weil die Spannweite größer ist`, "Eine große Spannweite bedeutet, dass die Werte weit auseinanderliegen. Das ist nicht gleichmäßig."],
          ["Beide Gruppen haben dieselbe Spannweite", `Spannweite ${n1}: ${spanne(a)}, Spannweite ${n2}: ${spanne(b)}.`],
          [`${n1} hat den größeren Zentralwert`, `Beide Zentralwerte sind ${m}. Ordne die Werte.`]],
        tipps: ["Berechne für beide Gruppen das Mittel und die Spannweite.", `${REGEL_MITTEL} ${REGEL_SPANNE} Eine kleine Spannweite heißt: Die Ergebnisse liegen eng beieinander.`, "40; 41; 42 und 30; 41; 52 haben beide das Mittel 41. Die Spannweiten sind 2 und 22, die erste Gruppe ist gleichmäßiger"],
      }),
      zeilen: [tabelle(...mischen([zeile(n1, A), zeile(n2, B)]))],
    };
  },
  3() {
    const w = zufall(5, 2, 20), m = mittel(w), x = w[4], da = w.slice(0, 4), z = zentral(w), roh = mittel(sortiert(da).slice(1, 3));
    if (!Number.isInteger(m) || x === m || new Set(w).size < 4) return null;
    return {
      auftrag: "Berechne den fehlenden fünften Wert und dann den Zentralwert aller fünf Werte.",
      frage: `Fünf Werte haben das arithmetische Mittel ${m}. Bekannt sind:`,
      zeilen: [datenliste(da), '<span class="klein">Fünfter Wert: {0}</span>', '<span class="klein">Zentralwert: {1}</span>'],
      loesung: [x, z],
      fehler: [
        [(v) => v[0] === m, "Das ist das Mittel. Der fehlende Wert muss die anderen ausgleichen."],
        [(v) => v[0] === 4 * m - summeVon(da), "Mit dem fehlenden Wert sind es fünf Werte. Die Summe ist also 5 · Mittel."],
        [(v) => v[0] === x && roh !== z && gleich(v[1], roh), "Der fünfte Wert stimmt. Nimm ihn für den Zentralwert mit in die geordnete Liste."],
        [(v) => v[0] === x && v[1] !== z, "Der fünfte Wert stimmt. Ordne jetzt alle fünf Werte und nimm den mittleren."],
      ],
      tipps: ["Wie groß ist die Summe aller fünf Werte?", `Summe = Mittel · Anzahl. ${REGEL_ZENTRAL}`, "Mittel 40, bekannt 30; 35; 42; 50: Summe 200; fünfter Wert 200 − 157 = 43. Geordnet 30; 35; 42; 43; 50, Zentralwert 42"],
    };
  },
};

const TYPEN = themaTypen({
  holzfaeller: ["Arithmetisches Mittel", durchschnitt],
  steinbruch: ["Zentralwert", zentralwert],
  feld: ["Spannweite und Modalwert", streuung],
  muehle: ["Kenngrößen aus dem Säulendiagramm", ausDiagramm],
  baeckerei: ["Aussagekraft von Kenngrößen", aussagekraft],
  turm: ["Stichproben", stichprobe],
  wache: ["Diagramme durchschauen", diagramme],
  werfer: ["Daten vergleichen", vergleichen],
});
export const typenFuer = () => TYPEN;
