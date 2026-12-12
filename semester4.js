"use strict";

function semester4Round(value, digits = 2) {
  return Number(value).toFixed(digits);
}

function semester4TriangleValues() {
  const a = Number((Math.random() * 65 + 5).toFixed(1));
  const alpha = randomInt(10, 120);
  const beta = randomInt(10, 40);
  const gamma = 180 - alpha - beta;
  const b = Math.sin(beta * Math.PI / 180) * a / Math.sin(alpha * Math.PI / 180);
  const c = Math.sin(gamma * Math.PI / 180) * a / Math.sin(alpha * Math.PI / 180);
  return { a, b, c, alpha, beta, gamma };
}

function generateSemester4Sinussatz() {
  const { a, b, c, alpha, beta, gamma } = semester4TriangleValues();
  return [
    `$a=${semester4Round(a)}$, $b=${semester4Round(b)}$ und $\\alpha=${alpha}^\\circ$.`,
    `$c=${semester4Round(c)}$, $\\beta=${beta}^\\circ$ und $\\gamma=${gamma}^\\circ$.`
  ];
}

function generateSemester4Cosinussatz() {
  const { a, b, c, alpha, beta, gamma } = semester4TriangleValues();
  return [
    `$a=${semester4Round(a)}$, $b=${semester4Round(b)}$ und $\\gamma=${gamma}^\\circ$.`,
    `$c=${semester4Round(c)}$, $\\beta=${beta}^\\circ$ und $\\alpha=${alpha}^\\circ$.`
  ];
}

function generateSemester4SinusCosinusSatz() {
  const { a, b, c, alpha, beta, gamma } = semester4TriangleValues();
  const variant = pick([
    "a_alpha_beta", "b_beta_gamma", "bc_gamma", "bc_beta",
    "ab_gamma", "c_alpha_beta", "ab_beta"
  ]);
  const prompts = {
    a_alpha_beta: `$a=${semester4Round(a)}$, $\\alpha=${alpha}^\\circ$ und $\\beta=${beta}^\\circ$.`,
    b_beta_gamma: `$b=${semester4Round(b)}$, $\\beta=${beta}^\\circ$ und $\\gamma=${gamma}^\\circ$.`,
    bc_gamma: `$b=${semester4Round(b)}$, $c=${semester4Round(c)}$ und $\\gamma=${gamma}^\\circ$.`,
    bc_beta: `$b=${semester4Round(b)}$, $c=${semester4Round(c)}$ und $\\beta=${beta}^\\circ$.`,
    ab_gamma: `$a=${semester4Round(a)}$, $b=${semester4Round(b)}$ und $\\gamma=${gamma}^\\circ$.`,
    c_alpha_beta: `$c=${semester4Round(c)}$, $\\alpha=${alpha}^\\circ$ und $\\beta=${beta}^\\circ$.`,
    ab_beta: `$a=${semester4Round(a)}$, $b=${semester4Round(b)}$ und $\\beta=${beta}^\\circ$.`
  };
  const result = `$a=${semester4Round(a)}$, $b=${semester4Round(b)}$, $c=${semester4Round(c)}$, $\\alpha=${alpha}^\\circ$, $\\beta=${beta}^\\circ$ und $\\gamma=${gamma}^\\circ$.`;
  return [prompts[variant], result];
}

function generateSemester4HarmonicFunction() {
  const amplitude = randomInt(1, 10) / 2;
  const omega = randomInt(1, 6) / 2;
  const denominator = pick([2, 3, 4, 6, 8, 10, 12]);
  const verticalShift = randomInt(-8, 8) / 4;
  const type = pick(["sin", "cos"]);
  const exercise = cleanSigns(
    `$y=${amplitude}\\${type}(${omega}x+\\frac{\\pi}{${denominator}})+${verticalShift}$`
  );
  const result = `Amplitude: $${amplitude}$, Kreisfrequenz: $${omega}$, Phasenverschiebung: $-\\frac{\\pi}{${denominator * omega}}$, Vertikalverschiebung: $${verticalShift}$.`;
  return [exercise, cleanSigns(result)];
}

function generateSemester4TrigEquation() {
  const omega = randomInt(1, 6) / 2;
  const denominator = pick([2, 3, 4, 6, 8, 10, 12]);
  const value = randomInt(-9, 9) / 10;
  const type = pick(["sin", "cos"]);
  const phase = Math.PI / denominator;
  const angle = type === "sin" ? Math.asin(value) : Math.acos(value);
  const firstAngle = angle;
  const secondAngle = type === "sin" ? Math.PI - angle : -angle;
  const x0 = (firstAngle - phase) / omega;
  const x1 = (secondAngle - phase) / omega;
  const period = 2 * Math.PI / omega;
  const exercise = cleanSigns(
    `Lösen Sie die Gleichung: $\\${type}(${omega}x+\\frac{\\pi}{${denominator}})=${value}$.`
  );
  const result = `$x_0\\approx ${semester4Round(x0)},\\quad x_1\\approx ${semester4Round(x1)}$, mit Periode $${semester4Round(period)}$ (also jeweils $+k\\cdot ${semester4Round(period)}$, $k\\in\\mathbb{Z}$).`;
  return [exercise, result];
}

function generateSemester4InverseTheory() {
  const examples = {
    i: [
      "Schüler:in -> persönliches Schliessfach",
      "Person -> AHV-Nummer",
      "Auto -> Fahrzeug-Identifikationsnummer",
      "Mitarbeitende -> Firmen-E-Mail-Adresse",
      "Buch -> ISBN-Nummer",
      "Hotelzimmer -> Zimmernummer",
      "Flug -> Flugnummer",
      "Fahrrad -> Rahmennummer",
      "Prüfung -> Prüfungs-ID",
      "Parkplatzkarte -> Kartennummer"
    ],
    s: [
      "Schüler:in -> Klasse",
      "Person -> Wohnort",
      "Kind -> Lieblingsfarbe",
      "Schüler:in -> Muttersprache",
      "Auto -> Farbe",
      "Buch -> Genre",
      "Person -> Geburtsmonat",
      "Tier -> Art",
      "Schüler:in -> Wahlfach",
      "Mitarbeiter:in -> Abteilung"
    ],
    b: [
      "Schüler:in -> persönliche Schul-ID",
      "Mitarbeitende -> persönlicher Firmenausweis",
      "Sitzplatz -> Sitznummer im Theater",
      "Teilnehmer:in -> Startnummer im Rennen",
      "Buch -> Signatur in einer kleinen Bibliothek",
      "Hotelgast -> Zimmer (bei voller Belegung)",
      "Wahlkreis -> direkt gewählte Person",
      "Karte -> Karten-Bezeichnung in einem Kartenspiel",
      "Prüfungsblatt -> Prüfungsnummer",
      "Spind -> Schlüssel"
    ],
    n: [
      "Schüler:in -> belegte Fächer",
      "Person -> Telefonnummern",
      "Buch -> Autor:innen",
      "Land -> Nachbarländer",
      "Person -> Hobbys",
      "Klasse -> Schüler:innen",
      "Film -> Schauspieler:innen",
      "Stadt -> Postleitzahlen",
      "Lehrer:in -> unterrichtete Klassen",
      "Person -> besuchte Länder"
    ]
  };
  const categoryNames = { i: "injektiv", s: "surjektiv", b: "bijektiv", n: "keine Funktion" };
  const tasks = ["i", "s", "b", "n", "s", "b"].map((category) => {
    const pool = examples[category];
    return [pool.splice(randomInt(0, pool.length - 1), 1)[0], categoryNames[category]];
  });
  shuffle(tasks);
  const exercise = tasks.map(([example]) =>
    `- ${example}: $\\hspace{5mm}$  ☐ surj., ☐ inj., ☐ bij., ☐ keine Funktion`
  ).join("\n");
  const result = tasks.map(([example, category]) => `${example}: ${category}`).join("\n");
  return [exercise, result];
}

function generateSemester4InverseFunction() {
  if (Math.random() < 0.5) {
    const slope = randomInt(2, 10);
    const intercept = randomInt(-10, 10);
    const exercise = cleanSigns(`$y=${slope}x+${intercept}$`);
    const result = `$y=\\frac{1}{${slope}}x-\\frac{${intercept}}{${slope}}$`;
    return [exercise, cleanSigns(result)];
  }

  const a = randomInt(1, 10);
  let b = randomInt(1, 10);
  while (b === a) b = randomInt(1, 10);
  const exercise = `$y=\\frac{x+${a}}{x+${b}}$`;
  const result = `$y=\\frac{${b}x-${a}}{x-1}$`;
  return [exercise, result];
}

function generateSemester4QuadraticExtremum() {
  const a = randomInt(4, 10);
  const b = randomInt(1, 8);
  const c = randomInt(a, a + 10);
  const x = c / (2 * a);
  const y = c / (2 * b);
  const product = x * y;
  const exercise = `Bestimmen Sie die Werte von $x$ und $y$, sodass der Term $T=x\\cdot y$ maximal wird. Dabei gilt: $$${a}x+${b}y=${c}$$`;
  const result = `$x=${semester4Round(x)},\\quad y=${semester4Round(y)},\\quad T_{\\max}=${semester4Round(product)}$.`;
  return [exercise, result];
}

function generateSemester4DigitCount() {
  const base = randomInt(2, 9);
  const exponent = randomInt(1000000, 10000000);
  const digits = Math.floor(exponent * Math.log10(base)) + 1;
  const exercise = `Bestimmen Sie die Anzahl Stellen der Zahl $${base}^{${exponent}}$.`;
  const result = `Die Anzahl Stellen der Zahl $${base}^{${exponent}}$ ist floor(${exponent} · log₁₀(${base}))+1=${digits}.`;
  return [exercise, result];
}

// Potenzfunktion y = a(x-u)^n + v zeichnen, mit dem Punkt S(u|v).
// n ganzzahlig: meist 2–5, manchmal -1 oder -2 (dann mit Asymptoten x = u und y = v).
function generateSemester4PowerFunctionSketch() {
  const n = pick([2, 2, 3, 3, 4, 5, -1, -2]);
  const a = pick([-2, -1, -0.5, 0.5, 1, 2]);
  // The graph shows -5 ≤ x, y ≤ 5: S and the points at x = u ± 1 (y = v ± a) must lie inside.
  let u = 0;
  let v = 0;
  while ((u === 0 && v === 0) || Math.abs(v + a) > 4.5 || Math.abs(v - a) > 4.5) {
    u = randomInt(-3, 3);
    v = randomInt(-4, 4);
  }
  const factor = { 1: "", "-1": "-", 0.5: "\\frac{1}{2}", "-0.5": "-\\frac{1}{2}" }[String(a)] ?? String(a);
  const base = u === 0 ? "x" : `(x${u > 0 ? "-" : "+"}${Math.abs(u)})`;
  const shift = v === 0 ? "" : `${v > 0 ? "+" : "-"}${Math.abs(v)}`;
  const formula = `y=${factor}${base}^{${n}}${shift}`;
  const graphData = [a, u, n, v].join(",");

  const exercise = `Zeichnen Sie den Graphen der Funktion $${formula}$ und markieren Sie den Punkt $S$, `
    + `um den der Graph von $y=x^{${n}}$ verschoben ist.\n\n{{power-grid:${graphData}}}`;
  let description;
  if (n < 0) description = `Schnittpunkt der Asymptoten $x=${u}$ und $y=${v}$`;
  else if (n % 2 === 0) description = `Scheitelpunkt, der Graph ist ${a > 0 ? "nach oben" : "nach unten"} geöffnet`;
  else description = "Symmetriezentrum (Wendepunkt) des Graphen";
  const result = `$S(${u}|${v})$: ${description}.\n\n{{power-graph:${graphData}}}`;
  return [exercise, result];
}

const semester4Exercises = [
  { id: "sinussatz", topic: "Trigonometrie II", label: "Sinussatz", generate: multiQuestion(generateSemester4Sinussatz, "Berechnen Sie die fehlenden Seiten und Winkel des Dreiecks."), image: { src: "images/dreieck_konv.png", alt: "Allgemeines Dreieck mit Ecken A, B, C, Seiten a, b, c und Winkeln alpha, beta, gamma" } },
  { id: "cosinussatz", topic: "Trigonometrie II", label: "Cosinussatz", generate: multiQuestion(generateSemester4Cosinussatz, "Berechnen Sie die fehlenden Seiten und Winkel des Dreiecks."), image: { src: "images/dreieck_konv.png", alt: "Allgemeines Dreieck mit Ecken A, B, C, Seiten a, b, c und Winkeln alpha, beta, gamma" } },
  { id: "cos_sin_satz", topic: "Trigonometrie II", label: "Sinus- und Cosinussatz", generate: multiQuestion(generateSemester4SinusCosinusSatz, "Berechnen Sie die fehlenden Seiten und Winkel des Dreiecks."), image: { src: "images/dreieck_konv.png", alt: "Allgemeines Dreieck mit Ecken A, B, C, Seiten a, b, c und Winkeln alpha, beta, gamma" } },
  { id: "trig_harmonischefunktionen", topic: "Trigonometrie II", label: "Harmonische Funktionen", generate: multiQuestion(generateSemester4HarmonicFunction, "Bestimmen Sie Amplitude, Kreisfrequenz, Phasenverschiebung und Vertikalverschiebung.") },
  { id: "trig_gleichungen", topic: "Trigonometrie II", label: "Trigonometrische Gleichungen", generate: generateSemester4TrigEquation },
  { id: "theorie_umkehrfunktionen", topic: "Potenzfunktionen", label: "Funktionstypen erkennen", generate: generateSemester4InverseTheory },
  { id: "potenzfunktionen_zeichnen", topic: "Potenzfunktionen", label: "Potenzfunktionen zeichnen", generate: generateSemester4PowerFunctionSketch },
  { id: "umkehrfunktion_bestimmen", topic: "Potenzfunktionen", label: "Umkehrfunktion bestimmen", generate: multiQuestion(generateSemester4InverseFunction, "Bestimmen Sie die Umkehrfunktion.") },
  { id: "quad_extremal", topic: "Quadratische Funktionen", label: "Produktmaximum unter einer Nebenbedingung", generate: generateSemester4QuadraticExtremum },
  { id: "stellenzahl", topic: "Logarithmen und Exponentialfunktionen", label: "Stellenzahl einer Potenz", generate: generateSemester4DigitCount }
];
