"use strict";

function semester5Round(value, digits = 2) {
  return Number(value).toFixed(digits);
}

function semester5Fraction(numerator, denominator) {
  let divisor = gcd(numerator, denominator);
  if (divisor === 0) divisor = 1;
  numerator /= divisor;
  denominator /= divisor;
  if (denominator < 0) {
    numerator *= -1;
    denominator *= -1;
  }
  return denominator === 1 ? String(numerator) : `\\frac{${numerator}}{${denominator}}`;
}

function semester5Choose(items, count) {
  const shuffled = [...items];
  shuffle(shuffled);
  return shuffled.slice(0, count);
}

function semester5Lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function generateSemester5Atomizer() {
  const volume = randomInt(8, 15);
  const radius = randomInt(1, 6) / 200;
  const droplets = Math.round(volume / ((4 / 3) * Math.PI * radius ** 3));
  const exercise = `Mit einem Zerstäuber werden $${volume}$ cm³ Parfum zerstäubt. Wie viele kugelförmige Tröpfchen entstehen, wenn jedes einen Radius von $${radius}$ cm hat?`;
  return [exercise, `$${droplets}$ Tröpfchen`];
}

function generateSemester5GardenPath() {
  const length = randomInt(20, 40);
  const width = randomInt(110, 150) / 100;
  const height = randomInt(5, 15) / 100;
  const density = randomInt(140, 180) / 100;
  const volume = length * width * height;
  const weight = volume * density;
  const exercise = `Ein rechteckiger Gartenweg von ${length} m Länge und ${width} m Breite soll ${height * 100} cm hoch mit Kies beschüttet werden. Wie viel Tonnen wiegt der Kies (Dichte: ${density} t/m³)?`;
  const result = `Volumen: ${semester5Round(volume)} m³, Gewicht: ${semester5Round(weight)} Tonnen`;
  return [exercise, result];
}

function generateSemester5PentagonalPyramid() {
  const height = randomInt(10, 50) / 10;
  const volume = randomInt(10, 50) / 10;
  const side = Math.sqrt(12 * volume / (height * Math.sqrt(25 + 10 * Math.sqrt(5))));
  const exercise = `Eine fünfseitige Pyramide mit $h=${height}$ m soll ein Volumen von $${volume}$ m³ haben. Wie lang muss die Grundkante $a$ sein? Die Grundfläche sei ein regelmäßiges Fünfeck.`;
  return [exercise, `Grundkante $a$: ${semester5Round(side)} m`];
}

function generateSemester5RainBarrel() {
  const height = randomInt(100, 150) / 100;
  const diameter = randomInt(60, 80);
  const fillPercent = randomInt(50, 90);
  const volumeLiters = Math.PI * (diameter / 2) ** 2 * height * 1000;
  const targetLiters = randomInt(200, Math.floor(volumeLiters));
  const waterHeight = targetLiters / volumeLiters * height;
  const exercise = `Eine zylindrische Regentonne im Garten hat einen Durchmesser von $${diameter}$ cm und eine Höhe von $${semester5Round(height)}$ m.\n- a) Wie viel Liter Wasser enthält die Tonne, wenn sie zu ${fillPercent}% gefüllt ist?\n- b) Wie hoch steht das Wasser, wenn sich ${targetLiters} l in der Tonne befinden?`;
  const result = `a) Volumen: ${semester5Round(volumeLiters * fillPercent / 100)} l, b) Höhe des Wassers: ${semester5Round(waterHeight)} m`;
  return [exercise, result];
}

function generateSemester5Cone() {
  const radius = randomInt(5, 15);
  const height = randomInt(10, 30);
  const slantHeight = Math.sqrt(radius ** 2 + height ** 2);
  const mantle = Math.PI * radius * slantHeight;
  const surface = Math.PI * radius * (radius + slantHeight);
  const volume = Math.PI * radius ** 2 * height / 3;
  const exercise = `Bei einem geraden Kegel ist $M=${semester5Round(mantle)}$ cm² und $s=${semester5Round(slantHeight)}$ cm. Berechnen Sie die Höhe $h$, die Oberfläche $O$ und das Volumen $V$.`;
  const result = `Radius: ${radius} cm, Höhe $h$: ${height} cm, Oberfläche $O$: ${semester5Round(surface)} cm², Volumen $V$: ${semester5Round(volume)} cm³`;
  return [exercise, result];
}

function generateSemester5Frustum() {
  const radius1 = randomInt(5, 15);
  const radius2 = radius1 * pick([0.5, 0.6, 0.7, 0.8, 0.9]);
  const height = randomInt(10, 30);
  const slantHeight = Math.sqrt((radius1 - radius2) ** 2 + height ** 2);
  const volume = Math.PI * (radius1 ** 2 + radius2 ** 2 + radius1 * radius2) * height / 3;
  const mantle = Math.PI * (radius1 + radius2) * slantHeight;
  const exercise = `Von einem Kegelstumpf kennt man den Mantel $M=${semester5Round(mantle)}$ cm² und die Radien $r_1=${semester5Round(radius1)}$ cm und $r_2=${semester5Round(radius2)}$ cm der beiden Grundflächen. Berechnen Sie die Länge der Seitenlinie $s$ und das Volumen $V$.`;
  return [exercise, `Seitenlinie $s$: ${semester5Round(slantHeight)} cm, Volumen $V$: ${semester5Round(volume)} cm³`];
}

function generateSemester5ConeMantle() {
  const radius = randomInt(1, 10);
  const height = randomInt(5, 15);
  const slantHeight = Math.sqrt(radius ** 2 + height ** 2);
  const surface = Math.PI * radius * (radius + slantHeight);
  const volume = Math.PI * radius ** 2 * height / 3;
  const mantle = Math.PI * radius * slantHeight;
  const angle = 360 * radius / slantHeight;
  const exercise = `Ein Kegelmantel hat einen Flächeninhalt von $M=${semester5Round(mantle)}$ cm² und den Mittelpunktswinkel $\\alpha=${semester5Round(angle)}^\\circ$. Berechnen Sie $r$, $h_{Kegel}$, $O$ und $V$.`;
  const result = `Radius $r$: ${radius} cm, Höhe $h_{Kegel}$: ${height} cm, Oberfläche $O$: ${semester5Round(surface)} cm², Volumen $V$: ${semester5Round(volume)} cm³`;
  return [exercise, result];
}

function generateSemester5TwoSpheres() {
  const radius1 = randomInt(1, 7);
  const radiusSum = randomInt(9, 15);
  const radius2 = radiusSum - radius1;
  const volumeSum = (4 / 3) * Math.PI * (radius1 ** 3 + radius2 ** 3);
  const exercise = `Zwei Kugeln berühren sich von außen. Die Verbindungsstrecke ihrer Mittelpunkte ist ${radiusSum} cm lang. Die Summe ihrer Volumina beträgt ${semester5Round(volumeSum)} cm³. Wie groß sind die Radien der beiden Kugeln?`;
  return [exercise, `Radius $r_1$: ${radius1} cm, Radius $r_2$: ${radius2} cm`];
}

function generateSemester5UrnWithoutReplacement() {
  const red = randomInt(4, 20);
  const blue = randomInt(2, 10);
  const total = red + blue;
  const probability = red / total * (red - 1) / (total - 1);
  const exercise = `In einer Urne befinden sich ${red} rote und ${blue} blaue Kugeln. Es werden nacheinander zwei Kugeln ohne Zurücklegen gezogen. Berechnen Sie die Wahrscheinlichkeit, dass beide Kugeln rot sind.`;
  return [exercise, `Wahrscheinlichkeit: ${semester5Round(probability, 4)}`];
}

function generateSemester5FourFieldTable() {
  const cells = {
    ab: randomInt(10, 50),
    aNotB: randomInt(10, 50),
    notAB: randomInt(10, 50),
    notANotB: 0
  };
  const total = Math.ceil((cells.ab + cells.aNotB + cells.notAB) / 10) * 10;
  cells.notANotB = total - cells.ab - cells.aNotB - cells.notAB;
  const margins = {
    a: cells.ab + cells.aNotB,
    notA: cells.notAB + cells.notANotB,
    b: cells.ab + cells.notAB,
    notB: cells.aNotB + cells.notANotB
  };

  const revealedCell = pick(["ab", "aNotB", "notAB", "notANotB"]);
  const shownCells = { ab: "", aNotB: "", notAB: "", notANotB: "" };
  shownCells[revealedCell] = cells[revealedCell];
  const shownMargins = { ...margins };
  shownMargins[pick(["a", "notA"])] = "";
  shownMargins[pick(["b", "notB"])] = "";
  const taskTable = `|   | $A$ | $\\overline{A}$ |  |\n|:---:|:---:|:---:|:---:|\n| $B$ | ${shownCells.ab} | ${shownCells.notAB} | ${shownMargins.b} |\n| $\\overline{B}$ | ${shownCells.aNotB} | ${shownCells.notANotB} | ${shownMargins.notB} |\n|  | ${shownMargins.a} | ${shownMargins.notA} | ${total} |`;
  const solutionTable = `|   | $A$ | $\\overline{A}$ |  |\n|:---:|:---:|:---:|:---:|\n| $B$ | ${cells.ab} | ${cells.notAB} | ${margins.b} |\n| $\\overline{B}$ | ${cells.aNotB} | ${cells.notANotB} | ${margins.notB} |\n|  | ${margins.a} | ${margins.notA} | ${total} |`;

  const unionEvents = [
    { label: "A\\cup B", probability: 1 - cells.notANotB / total },
    { label: "A\\cup \\overline{B}", probability: 1 - cells.notAB / total },
    { label: "\\overline{A}\\cup B", probability: 1 - cells.aNotB / total },
    { label: "\\overline{A}\\cup \\overline{B}", probability: 1 - cells.ab / total }
  ];
  const conditionalEvents = [
    { label: "P_A(B)", probability: cells.ab / margins.a },
    { label: "P_A(\\overline{B})", probability: cells.aNotB / margins.a },
    { label: "P_{\\overline{A}}(B)", probability: cells.notAB / margins.notA },
    { label: "P_{\\overline{A}}(\\overline{B})", probability: cells.notANotB / margins.notA },
    { label: "P_B(A)", probability: cells.ab / margins.b },
    { label: "P_B(\\overline{A})", probability: cells.notAB / margins.b },
    { label: "P_{\\overline{B}}(A)", probability: cells.aNotB / margins.notB },
    { label: "P_{\\overline{B}}(\\overline{A})", probability: cells.notANotB / margins.notB }
  ];
  const selectedEvents = [
    ...semester5Choose(unionEvents, 2),
    ...semester5Choose(conditionalEvents, 2)
  ];
  const exercise = `In einer Vierfeldertafel sind die folgenden Felder gegeben:\n\n${taskTable}\n\nBerechnen Sie die Wahrscheinlichkeiten: ${selectedEvents.map((event) => `$${event.label}$`).join(", ")}.`;
  const result = `${solutionTable}\n\n${selectedEvents.map((event) => `$${event.label}=${semester5Round(event.probability, 4)}$`).join(", ")}`;
  return [exercise, result];
}

function generateSemester5Bayes() {
  const illnessProbability = randomInt(1, 10) / 1000;
  const sensitivity = 1 - randomInt(5, 10) / 100;
  const specificity = 1 - randomInt(5, 10) / 100;
  const falsePositiveRate = 1 - specificity;
  const positiveProbability = sensitivity * illnessProbability + falsePositiveRate * (1 - illnessProbability);
  const posterior = sensitivity * illnessProbability / positiveProbability;
  const exercise = `Eine Krankheit ist relativ selten: $p=${semester5Round(illnessProbability, 4)}$. Die Sensitivität eines Tests liegt bei ${semester5Round(sensitivity, 4)}, die Spezifität des Tests liegt bei ${semester5Round(specificity, 4)}. Wie groß ist die Wahrscheinlichkeit, krank zu sein, wenn der Test positiv ausfällt?`;
  return [exercise, `Wahrscheinlichkeit, krank zu sein, wenn der Test positiv ausfällt: ${semester5Round(posterior, 4)}`];
}

function generateSemester5IndependentEvents() {
  const red = randomInt(4, 20);
  const blue = randomInt(2, 10);
  const total = red + blue;
  const r = `\\frac{${red}}{${total}}`; // P(rot) per draw
  const b = `\\frac{${blue}}{${total}}`; // P(blau) per draw
  const square = total * total;
  // Each case: question, way along the tree diagram, numerator of the result over total².
  const cases = [
    {
      question: "beide Kugeln rot sind",
      way: `Pfad rot–rot: $P=${r}\\cdot ${r}`,
      numerator: red * red
    },
    {
      question: "genau eine Kugel rot ist",
      way: `Pfade rot–blau und blau–rot: $P=${r}\\cdot ${b}+${b}\\cdot ${r}=2\\cdot ${r}\\cdot ${b}`,
      numerator: 2 * red * blue
    },
    {
      question: "mindestens eine Kugel rot ist",
      way: `Gegenereignis «keine rote Kugel» (Pfad blau–blau): $P=1-${b}\\cdot ${b}`,
      numerator: square - blue * blue
    },
    {
      question: "keine Kugel rot ist",
      way: `Pfad blau–blau: $P=${b}\\cdot ${b}`,
      numerator: blue * blue
    }
  ];
  const selected = pick(cases);
  const exercise = `In einer Urne befinden sich ${red} rote und ${blue} blaue Kugeln. Es wird zweimal mit Zurücklegen gezogen. Berechnen Sie die Wahrscheinlichkeit, dass ${selected.question}.`;
  const result = [
    `Bei jedem Zug gilt $P(\\text{rot})=${r}$ und $P(\\text{blau})=${b}$, da zurückgelegt wird.`,
    `${selected.way}=${semester5Fraction(selected.numerator, square)}\\approx ${semester5Round(selected.numerator / square, 4)}$`
  ].join("\n");
  return [exercise, result];
}

function generateSemester5DivisibilityProbability() {
  const minimum = randomInt(100, 999);
  const maximum = randomInt(minimum + 1, minimum + 2000);
  const divisorA = randomInt(2, 10);
  let divisorB = randomInt(2, 10);
  while (divisorB === divisorA) divisorB = randomInt(2, 10);
  const total = maximum - minimum + 1;
  const countA = Math.floor(maximum / divisorA) - Math.floor((minimum - 1) / divisorA);
  const countB = Math.floor(maximum / divisorB) - Math.floor((minimum - 1) / divisorB);
  const commonDivisor = semester5Lcm(divisorA, divisorB);
  const countBoth = Math.floor(maximum / commonDivisor) - Math.floor((minimum - 1) / commonDivisor);
  const unionCount = countA + countB - countBoth;
  const exercise = `Wie groß ist die Wahrscheinlichkeit, dass eine zufällig ausgewählte Zahl im Bereich von ${minimum} bis ${maximum} durch ${divisorA} oder ${divisorB} teilbar ist?`;
  const result = `Im Zahlenbereich von ${minimum} bis und mit ${maximum} gibt es ${total} Zahlen. Durch ${divisorA} teilbar sind ${countA}, durch ${divisorB} teilbar sind ${countB} und durch beide teilbar sind ${countBoth}.\n$p(A\\cup B)=p(A)+p(B)-p(A\\cap B)=${semester5Fraction(countA, total)}+${semester5Fraction(countB, total)}-${semester5Fraction(countBoth, total)}=${semester5Fraction(unionCount, total)}$.`;
  return [exercise, result];
}

// Graph of f(x) = a·b^x + c through two grid points; the students read off the term.
function generateSemester5ReadExponential() {
  const v = randomInt(-6, 6) / 2; // asymptote y = v
  const x1 = randomInt(-3, 3);
  let y1 = v;
  while (y1 === v) y1 = randomInt(-3, 3);
  const x2 = x1 + randomInt(1, 8) / 2;
  const deltaY = randomInt(1, 8) / 2;
  let y2 = y1 < v ? y1 - deltaY : y1 + deltaY;
  if (Math.random() > 0.5) [y1, y2] = [y2, y1];

  const base = ((y2 - v) / (y1 - v)) ** (1 / (x2 - x1));
  const factor = (y1 - v) / base ** x1;
  const round = (value) => Number(value.toPrecision(4));
  const shift = v === 0 ? "" : v > 0 ? `+${v}` : `-${Math.abs(v)}`;

  const exercise = `Lesen Sie den Funktionsterm der Exponentialfunktion ab.\n{{exponential-graph:${v},${x1},${y1},${x2},${y2}}}`;
  const result = [
    `Asymptote: $y=${v}$, Punkte: $P_1(${x1}\\mid ${y1})$, $P_2(${x2}\\mid ${y2})$`,
    `Ansatz $f(x)=a\\cdot b^{x}${shift}$, Punkte einsetzen und nach $a$ und $b$ auflösen:`,
    `$f(x)\\approx ${round(factor)}\\cdot ${round(base)}^{x}${shift}$`
  ].join("\n");
  return [exercise, result];
}

// Graph of f(x) = a·log_b(x - x0) through (x0 + b^k1 | a·k1) and (x0 + b^k2 | a·k2).
function generateSemester5ReadLogarithm() {
  const [numerator, denominator] = pick([[1, 2], [2, 3], [3, 4], [3, 2], [2, 1], [3, 1], [4, 1], [5, 2]]);
  const base = numerator / denominator;
  const x0 = randomInt(-3, 3);
  const a = pick([-1.5, -1, -0.5, 0.5, 1, 1.5]);
  const k1 = randomInt(-2, 0);
  const k2 = k1 + randomInt(1, 2);

  const baseText = denominator === 1 ? String(numerator) : `\\frac{${numerator}}{${denominator}}`;
  const argument = formatPolynomial([1, -x0]); // x-2, x+3, x
  const factor = a === 1 ? "" : a === -1 ? "-" : `${a}\\cdot `;
  const point = (k) => {
    const x = x0 + base ** k;
    return `(${Number(x.toFixed(4))}\\mid ${a * k})`;
  };
  // a·log_b(t) = (a / ln b)·ln(t): the same function can be written with other bases.
  const lnFactor = Number((a / Math.log(base)).toPrecision(4));

  const exercise = `Lesen Sie den Funktionsterm der Logarithmusfunktion ab.\n{{logarithm-graph:${x0},${a},${base},${k1},${k2}}}`;
  const result = [
    `Asymptote: $x=${x0}$, Punkte: $P_1${point(k1)}$, $P_2${point(k2)}$`,
    `$f(x)=${factor}\\log_{${baseText}}(${argument})$`,
    `Gleichwertig (andere Basis): $f(x)\\approx ${lnFactor}\\cdot \\ln(${argument})$`
  ].join("\n");
  return [exercise, result];
}

// Newton's law of heating/cooling: T(t) = U + (T0 - U)·q^t, determined from two measurements.
function generateSemester5NewtonTemperature() {
  const scenarios = [
    { intro: "An einem Musikfestival kaufen Sie sich ein kaltes Getränk.", event: "Kauf", subject: "das Getränk", ambient: [25, 35], start: [4, 9] },
    { intro: "Sie nehmen eine Flasche Milch aus dem Kühlschrank und stellen sie in die Küche.", event: "Herausnehmen", subject: "die Milch", ambient: [20, 24], start: [5, 8] },
    { intro: "Eine kühle Wassermelone aus dem Keller wird auf die sonnige Terrasse gestellt.", event: "Hinausstellen", subject: "die Wassermelone", ambient: [28, 34], start: [11, 15] },
    { intro: "Sie bestellen in einem Café einen heissen Tee.", event: "Servieren", subject: "der Tee", ambient: [19, 24], start: [65, 80] },
    { intro: "Ein Topf Suppe wird vom Herd genommen.", event: "Wegnehmen vom Herd", subject: "die Suppe", ambient: [18, 22], start: [70, 85] },
    { intro: "Eine Pizza wird aus dem Ofen genommen.", event: "Herausnehmen", subject: "die Pizza", ambient: [20, 23], start: [70, 90] }
  ];
  const scenario = pick(scenarios);
  const ambient = randomInt(...scenario.ambient);
  const t1 = randomInt(2, 10);
  const delta = randomInt(3, 10);
  const t2 = t1 + delta;
  const temperature1 = randomInt(...scenario.start);

  // Second measurement: whole degrees, the gap to the ambient temperature shrinks to 55–92 %.
  const gap1 = temperature1 - ambient;
  const candidates = [];
  for (let temperature = temperature1; temperature !== ambient; temperature += Math.sign(-gap1)) {
    const ratio = (temperature - ambient) / gap1;
    if (ratio >= 0.55 && ratio <= 0.92) candidates.push(temperature);
  }
  if (candidates.length === 0) return generateSemester5NewtonTemperature();
  const temperature2 = pick(candidates);
  const gap2 = temperature2 - ambient;
  const askedTime = t2 + 5 * randomInt(1, 9); // 15 ... 60 min
  const warming = gap1 < 0;

  const q = (gap2 / gap1) ** (1 / delta);
  const initialGap = gap1 / q ** t1; // T0 - U
  const temperatureAt = (t) => ambient + initialGap * q ** t;
  const formatGap = initialGap < 0 ? `-${Math.abs(initialGap).toFixed(2)}` : `+${initialGap.toFixed(2)}`;

  const exercise = [
    `${scenario.intro} ${t1} Minuten nach dem ${scenario.event} hat ${scenario.subject} eine Temperatur von ${temperature1} °C. Nach weiteren ${delta} Minuten ist die Temperatur auf ${temperature2} °C ${warming ? "gestiegen" : "gesunken"}. Umgebungstemperatur: ${ambient} °C`,
    "a) Geben Sie die Formel für den Temperaturverlauf an.",
    `b) Welche Temperatur hat ${scenario.subject} nach ${askedTime} Minuten?`
  ].join("\n");

  const result = [
    `a) Ansatz: $T(t)=U+(T_0-U)\\cdot q^{t}$ mit $U=${ambient}$ ($t$ in Minuten)`,
    `Aus $T(${t1})=${temperature1}$ und $T(${t2})=${temperature2}$: $q^{${delta}}=\\frac{${temperature2}-${ambient}}{${temperature1}-${ambient}}=\\frac{${Math.abs(gap2)}}{${Math.abs(gap1)}}$, also $q=\\left(\\frac{${Math.abs(gap2)}}{${Math.abs(gap1)}}\\right)^{\\frac{1}{${delta}}}\\approx ${q.toFixed(4)}$`,
    `$T_0-U=\\frac{${gap1}}{q^{${t1}}}\\approx ${initialGap.toFixed(2)}$`,
    `$T(t)\\approx ${ambient}${formatGap}\\cdot ${q.toFixed(4)}^{t}$`,
    `b) $T(${askedTime})\\approx ${temperatureAt(askedTime).toFixed(1)}$ °C`
  ].join("\n");
  return [exercise, result];
}

// Describe conditional probabilities in words and say whether they should be high or low.
// Each situation: a signal event (alarm, test, ...) and the actual state it should detect.
// The clauses are written as subordinate clauses ("dass ...", "wenn ...").
function generateSemester5ConditionalProbabilityWords() {
  const situations = [
    {
      intro: "Herr Schell hat eine Alarmanlage in seinem Auto installiert.",
      signal: { letter: "A", name: "Alarmanlage springt an", yes: "die Alarmanlage anspringt", no: "die Alarmanlage nicht anspringt" },
      state: { letter: "K", name: "Jemand versucht, das Auto aufzubrechen", yes: "jemand versucht, das Auto aufzubrechen", no: "kein Einbruchsversuch vorliegt" }
    },
    {
      intro: "In einer Arztpraxis wird ein Schnelltest auf eine Krankheit durchgeführt.",
      signal: { letter: "T", name: "Test fällt positiv aus", yes: "der Test positiv ausfällt", no: "der Test negativ ausfällt" },
      state: { letter: "K", name: "Person ist krank", yes: "die Person krank ist", no: "die Person gesund ist" }
    },
    {
      intro: "In einer Wohnung ist ein Rauchmelder installiert.",
      signal: { letter: "R", name: "Rauchmelder piept", yes: "der Rauchmelder piept", no: "der Rauchmelder nicht piept" },
      state: { letter: "F", name: "Es brennt", yes: "es brennt", no: "es nicht brennt" }
    },
    {
      intro: "Ein E-Mail-Programm verwendet einen Spamfilter.",
      signal: { letter: "S", name: "E-Mail wird als Spam markiert", yes: "die E-Mail als Spam markiert wird", no: "die E-Mail nicht als Spam markiert wird" },
      state: { letter: "W", name: "E-Mail ist tatsächlich Spam", yes: "die E-Mail tatsächlich Spam ist", no: "die E-Mail kein Spam ist" }
    },
    {
      intro: "An einem Flughafen gehen alle Passagiere durch einen Metalldetektor.",
      signal: { letter: "D", name: "Detektor schlägt an", yes: "der Detektor anschlägt", no: "der Detektor nicht anschlägt" },
      state: { letter: "M", name: "Person trägt Metall auf sich", yes: "die Person Metall auf sich trägt", no: "die Person kein Metall auf sich trägt" }
    },
    {
      intro: "In einer Fabrik werden alle produzierten Teile von einem Prüfgerät kontrolliert.",
      signal: { letter: "M", name: "Prüfgerät meldet einen Fehler", yes: "das Prüfgerät einen Fehler meldet", no: "das Prüfgerät keinen Fehler meldet" },
      state: { letter: "F", name: "Teil ist defekt", yes: "das Teil defekt ist", no: "das Teil in Ordnung ist" }
    }
  ];
  const { intro, signal, state } = pick(situations);

  // All 8 conditional probabilities P_condition(event) between signal and state.
  const all = [];
  for (const [event, condition] of [[signal, state], [state, signal]]) {
    for (const eventHappens of [true, false]) {
      for (const conditionHolds of [true, false]) {
        all.push({ event, condition, eventHappens, conditionHolds });
      }
    }
  }
  shuffle(all);
  const asked = all.slice(0, 4);

  const symbol = (side, happens) => (happens ? side.letter : `\\overline{${side.letter}}`);
  const notation = ({ event, condition, eventHappens, conditionHolds }) =>
    `$P_{${symbol(condition, conditionHolds)}}(${symbol(event, eventHappens)})$`;
  const describe = (item) => {
    const what = item.eventHappens ? item.event.yes : item.event.no;
    const given = item.conditionHolds ? item.condition.yes : item.condition.no;
    // A good detector: signal and state agree -> high, contradict -> low.
    const level = item.eventHappens === item.conditionHolds ? "hoch" : "niedrig";
    return `${notation(item)}: die Wahrscheinlichkeit, dass ${what}, wenn ${given}. (${level})`;
  };

  const exercise = [
    `${intro} Die Ereignisse ${signal.letter} «${signal.name}» und ${state.letter} «${state.name}» werden betrachtet.`,
    `Beschreiben Sie folgende Wahrscheinlichkeiten mit Worten: ${asked.map(notation).join(", ")}.`,
    "Welche dieser bedingten Wahrscheinlichkeiten sollten hoch bzw. niedrig sein?"
  ].join("\n");
  return [exercise, asked.map(describe).join("\n")];
}

// ---------------------------------------------------------------------------
// Folgen und Reihen
// ---------------------------------------------------------------------------

function semester5SignedFraction(numerator, denominator) {
  const sign = numerator * denominator < 0 ? "-" : "";
  return sign + semester5Fraction(Math.abs(numerator), Math.abs(denominator));
}

// "d·n + c" written as a clean linear term in n, e.g. 4n, -n+3, 2n-1.
function semester5LinearInN(d, c) {
  const nPart = d === 1 ? "n" : d === -1 ? "-n" : `${d}n`;
  if (c === 0) return nPart;
  return `${nPart}${c > 0 ? "+" : "-"}${Math.abs(c)}`;
}

function semester5SignedTerm(value) {
  return value >= 0 ? `+${value}` : `-${Math.abs(value)}`;
}

// One sequence; the exercise shows the first five terms, the solution a recursive and an explicit form.
function generateSemester5SequenceRepresentation() {
  const type = pick(["arithmetisch", "geometrisch", "geometrisch_bruch", "quadratisch"]);
  let terms;
  let recursive;
  let explicit;

  if (type === "arithmetisch") {
    const first = randomInt(-5, 12);
    const d = randomNonzero(-5, 6);
    terms = Array.from({ length: 5 }, (_, i) => String(first + i * d));
    recursive = `a_{n+1}=a_n${semester5SignedTerm(d)}`;
    explicit = semester5LinearInN(d, first - d);
  } else if (type === "geometrisch") {
    const first = randomNonzero(-4, 5);
    const q = pick([2, 3, -2, -3]);
    terms = Array.from({ length: 5 }, (_, i) => String(first * q ** i));
    recursive = `a_{n+1}=${q}\\cdot a_n`;
    const factor = first === 1 ? "" : first === -1 ? "-" : `${first}\\cdot `;
    explicit = `${factor}${q < 0 ? `(${q})` : q}^{n-1}`;
  } else if (type === "geometrisch_bruch") {
    const first = randomInt(1, 6);
    const denominator = pick([2, 3]);
    const sign = pick([1, -1]);
    terms = Array.from({ length: 5 }, (_, i) => semester5SignedFraction(first * sign ** i, denominator ** i));
    const q = sign < 0 ? `-\\frac{1}{${denominator}}` : `\\frac{1}{${denominator}}`;
    recursive = `a_{n+1}=${q}\\cdot a_n`;
    explicit = `${first === 1 ? "" : `${first}\\cdot `}\\left(${q}\\right)^{n-1}`;
  } else {
    const b = randomInt(-3, 2);
    const c = randomInt(-3, 3);
    terms = Array.from({ length: 5 }, (_, i) => String((i + 1) ** 2 + b * (i + 1) + c));
    recursive = `a_{n+1}=a_n+${semester5LinearInN(2, 1 + b)}`;
    explicit = `n^{2}${b === 0 ? "" : b === 1 ? "+n" : b === -1 ? "-n" : `${semester5SignedTerm(b)}n`}${c === 0 ? "" : semester5SignedTerm(c)}`;
  }

  const exercise = `$${terms.join(";\\ ")};\\ \\ldots$`;
  const result = `rekursiv: $a_1=${terms[0]}$, $${recursive}$; explizit: $a_n=${explicit}$`;
  return [exercise, result];
}

// One sequence of the given type: formula, the first ten terms as fractions [numerator, denominator],
// the limit (null if there is none) and a description of the behaviour for large n.
function semester5SequenceOfType(type) {
  const ns = Array.from({ length: 10 }, (_, index) => index + 1);
  const fraction = semester5SignedFraction;

  if (type === "linear") {
    const q = pick([2, 3, 4, 5]);
    const p = pick([1, 2, 3].filter((value) => gcd(value, q) === 1));
    const sign = pick([1, 1, -1]);
    return {
      formula: `${sign < 0 ? "-" : ""}\\frac{${p === 1 ? "" : p}n}{${q}}`,
      terms: ns.map((n) => [sign * p * n, q]),
      limit: null,
      behaviour: sign > 0
        ? `Die Glieder werden jeweils um $${fraction(p, q)}$ grösser und wachsen über alle Grenzen. Die Folge hat keinen Grenzwert (divergent).`
        : `Die Glieder werden jeweils um $${fraction(p, q)}$ kleiner und fallen unter alle Grenzen. Die Folge hat keinen Grenzwert (divergent).`
    };
  }
  if (type === "reciprocal") {
    const c = pick([1, 2, 3, 4, 6]);
    const k = randomInt(0, 4);
    return {
      formula: `\\frac{${c}}{n${k === 0 ? "" : `+${k}`}}`,
      terms: ns.map((n) => [c, n + k]),
      limit: 0,
      behaviour: "Die Glieder werden immer kleiner und nähern sich $0$ an, ohne $0$ zu erreichen. Die Folge ist konvergent mit dem Grenzwert $0$."
    };
  }
  if (type === "alternating") {
    const c = pick([1, 1, 2, 3]);
    const d = pick([0, 0, 1, 2, -1]);
    const low = d - c;
    const high = d + c;
    return {
      formula: `${d === 0 ? "" : `${d}+`}${c === 1 ? "" : `${c}\\cdot `}(-1)^n`,
      terms: ns.map((n) => [d + c * (-1) ** n, 1]),
      limit: null,
      behaviour: `Die Glieder springen abwechselnd zwischen $${low}$ (ungerades $n$) und $${high}$ (gerades $n$) hin und her und nähern sich keinem Wert an. Die Folge hat keinen Grenzwert (divergent).`
    };
  }
  if (type === "geometric") {
    const [p, q] = pick([[1, 2], [1, 3], [2, 3], [1, 4]]);
    const sign = pick([1, 1, -1]);
    const base = `${sign < 0 ? "-" : ""}\\frac{${p}}{${q}}`;
    return {
      formula: `\\left(${base}\\right)^n`,
      terms: ns.map((n) => [(sign * p) ** n, q ** n]),
      limit: 0,
      behaviour: sign > 0
        ? `Jedes Glied ist das $\\frac{${p}}{${q}}$-Fache des vorherigen. Die Glieder werden immer kleiner und nähern sich $0$ an. Die Folge ist konvergent mit dem Grenzwert $0$.`
        : `Jedes Glied ist das $\\left(${base}\\right)$-Fache des vorherigen: Das Vorzeichen wechselt jedes Mal, der Betrag wird immer kleiner. Die Glieder pendeln um $0$ und nähern sich $0$ an. Die Folge ist konvergent mit dem Grenzwert $0$.`
    };
  }
  if (type === "approach") {
    const c = randomInt(1, 5);
    const k = pick([1, 1, 2, 3]);
    const sign = pick([1, -1]);
    return {
      formula: `${c}${sign < 0 ? "-" : "+"}\\frac{${k}}{n}`,
      terms: ns.map((n) => [c * n + sign * k, n]),
      limit: c,
      behaviour: sign < 0
        ? `Der Bruch $\\frac{${k}}{n}$ wird immer kleiner. Die Glieder wachsen deshalb, bleiben aber immer kleiner als $${c}$ und nähern sich $${c}$ an. Die Folge ist konvergent mit dem Grenzwert $${c}$.`
        : `Der Bruch $\\frac{${k}}{n}$ wird immer kleiner. Die Glieder werden deshalb kleiner, bleiben aber immer grösser als $${c}$ und nähern sich $${c}$ an. Die Folge ist konvergent mit dem Grenzwert $${c}$.`
    };
  }
  if (type === "rational") {
    const p = randomInt(1, 3);
    const s = randomInt(1, 3);
    return {
      formula: `\\frac{${p === 1 ? "" : p}n}{n+${s}}`,
      terms: ns.map((n) => [p * n, n + s]),
      limit: p,
      behaviour: `Für grosse $n$ fällt die $${s}$ im Nenner kaum mehr ins Gewicht, der Bruch ist dann fast $\\frac{${p === 1 ? "" : p}n}{n}=${p}$. Die Glieder wachsen, bleiben aber immer kleiner als $${p}$. Die Folge ist konvergent mit dem Grenzwert $${p}$.`
    };
  }
  // "alternating_zero": sign changes, absolute value c/n tends to 0.
  const c = pick([1, 1, 2, 3]);
  return {
    formula: `\\frac{${c === 1 ? "" : `${c}\\cdot `}(-1)^n}{n}`,
    terms: ns.map((n) => [c * (-1) ** n, n]),
    limit: 0,
    behaviour: `Das Vorzeichen wechselt bei jedem Glied, der Betrag $\\frac{${c}}{n}$ wird immer kleiner. Die Glieder pendeln um $0$ und nähern sich $0$ an. Die Folge ist konvergent mit dem Grenzwert $0$.`
  };
}

// Five sequences (two divergent, three convergent): first ten terms, graphs, behaviour for large n.
function generateSemester5SequenceTerms() {
  const types = ["linear", "alternating", ...semester5Choose(["reciprocal", "geometric", "approach", "rational", "alternating_zero"], 3)];
  shuffle(types);
  const sequences = types.map(semester5SequenceOfType);

  const questions = sequences.map(({ formula }, index) => `${multiQuestionLabels[index]}) $\\displaystyle a_n=${formula}$`);
  const exercise = [
    "Berechnen Sie die ersten zehn Glieder der Zahlenfolge und stellen Sie die Folge sowohl im Koordinatensystem als auch auf der Zahlengeraden grafisch dar.",
    "",
    questions.join("\n"),
    "",
    "Beschreiben Sie das Verhalten der Folge für grosse Werte von $n$."
  ].join("\n");

  const solutions = sequences.map(({ formula, terms, limit, behaviour }, index) => {
    const header = `| $n$ | ${terms.map((_, termIndex) => termIndex + 1).join(" | ")} |`;
    const separator = `|---|${terms.map(() => ":---:").join("|")}|`;
    const values = `| $a_n$ | ${terms.map(([numerator, denominator]) => `$\\displaystyle ${semester5SignedFraction(numerator, denominator)}$`).join(" | ")} |`;
    const graphValues = terms.map(([numerator, denominator]) => Number((numerator / denominator).toPrecision(8))).join(",");
    return [
      `${multiQuestionLabels[index]}) $\\displaystyle a_n=${formula}$`,
      header,
      separator,
      values,
      `{{sequence-graph:${graphValues};${limit === null ? "" : limit}}}`,
      behaviour
    ].join("\n");
  });
  return [exercise, solutions.join("\n\n")];
}

// One recursively defined sequence: start value, recursion, the first ten terms,
// an explicit formula and a short reason why it fits.
function semester5RecursiveSequenceOfType(type) {
  const firstTen = (first, next) => {
    const terms = [first];
    for (let n = 2; n <= 10; n += 1) terms.push(next(terms[terms.length - 1], n));
    return terms;
  };

  if (type === "arithmetic") {
    const first = randomInt(-5, 10);
    const d = randomNonzero(-5, 6);
    return {
      first,
      recursion: pick([`a_{n-1}${semester5SignedTerm(d)}`, `${d}+a_{n-1}`]),
      terms: firstTen(first, (previous) => previous + d),
      explicit: semester5LinearInN(d, first - d),
      reason: `Die Differenz zweier aufeinanderfolgender Glieder ist immer $${d}$ (arithmetische Folge): $a_n=a_1+(n-1)\\cdot d=${first}+(n-1)\\cdot ${d < 0 ? `(${d})` : d}$.`
    };
  }
  if (type === "geometric") {
    const first = randomNonzero(-3, 4);
    const q = pick([2, 3, -2]);
    const factor = first === 1 ? "" : first === -1 ? "-" : `${first}\\cdot `;
    return {
      first,
      recursion: `${q}\\cdot a_{n-1}`,
      terms: firstTen(first, (previous) => q * previous),
      explicit: `${factor}${q < 0 ? `(${q})` : q}^{n-1}`,
      reason: `Der Quotient zweier aufeinanderfolgender Glieder ist immer $${q}$ (geometrische Folge): $a_n=a_1\\cdot q^{n-1}$.`
    };
  }
  if (type === "quadratic") {
    // a_n = a_{n-1} + 2n + b  =>  a_n = a_1 + (n(n+1) - 2) + b(n-1) = n^2 + (1+b)n + (a_1-2-b)
    const first = randomInt(-3, 5);
    const b = randomInt(-2, 2);
    return {
      first,
      recursion: `a_{n-1}+${b === 0 ? "2\\cdot n" : `2\\cdot n${semester5SignedTerm(b)}`}`,
      terms: firstTen(first, (previous, n) => previous + 2 * n + b),
      explicit: formatPolynomial([1, 1 + b, first - 2 - b], "n"),
      reason: "Die Differenzen der Glieder wachsen jedes Mal um $2$, also ist $a_n$ ein quadratischer Term in $n$ der Form $n^2+p\\cdot n+q$; $p$ und $q$ ergeben sich aus $a_1$ und $a_2$."
    };
  }
  // "triangular": a_n = a_{n-1} + n  =>  a_n = (a_1 - 1) + (1 + 2 + ... + n) = n(n+1)/2 + (a_1 - 1)
  const first = randomInt(0, 4);
  const shift = first - 1;
  return {
    first,
    recursion: "a_{n-1}+n",
    terms: firstTen(first, (previous, n) => previous + n),
    explicit: `\\frac{n\\cdot(n+1)}{2}${shift === 0 ? "" : semester5SignedTerm(shift)}`,
    reason: `Es wird nacheinander $2, 3, 4, \\ldots, n$ addiert: $a_n=${first}+(2+3+\\ldots+n)=${shift === 0 ? "" : `${shift}+`}(1+2+\\ldots+n)$, und $1+2+\\ldots+n=\\frac{n\\cdot(n+1)}{2}$.`
  };
}

// Three recursive sequences: first ten terms and an explicit formula.
function generateSemester5RecursiveSequenceTerms() {
  const types = semester5Choose(["arithmetic", "geometric", "quadratic", "triangular"], 3);
  const sequences = types.map(semester5RecursiveSequenceOfType);
  const definition = ({ first, recursion }) => `$a_1=${first};\\ a_n=${recursion}$`;

  const exercise = [
    "Berechnen Sie die ersten zehn Glieder der rekursiv dargestellten Zahlenfolge $(a_n)$. Geben Sie eine explizite Darstellung der Folge an.",
    "",
    sequences.map((sequence, index) => `${multiQuestionLabels[index]}) ${definition(sequence)}`).join("\n")
  ].join("\n");

  const solutions = sequences.map((sequence, index) => [
    `${multiQuestionLabels[index]}) ${definition(sequence)}`,
    `| $n$ | ${sequence.terms.map((_, termIndex) => termIndex + 1).join(" | ")} |`,
    `|---|${sequence.terms.map(() => ":---:").join("|")}|`,
    `| $a_n$ | ${sequence.terms.map((term) => `$${term}$`).join(" | ")} |`,
    `explizit: $a_n=${sequence.explicit}$`,
    sequence.reason
  ].join("\n"));
  return [exercise, solutions.join("\n\n")];
}

// One sequence for the question "monotone? bounded?": formula, monotonicity and boundedness with reasons.
function semester5MonotonicSequenceOfType(type) {
  const fraction = semester5SignedFraction;
  if (type === "reciprocal_shift") {
    const c = randomInt(0, 3);
    const k = randomInt(1, 4);
    const increasing = pick([true, false]);
    const term = `\\frac{${k}}{n}`;
    return {
      formula: increasing ? `${c === 0 ? "" : c}-${term}` : `${c === 0 ? "" : `${c}+`}${term}`,
      monotony: `streng monoton ${increasing ? "steigend" : "fallend"}, da $${term}$ mit wachsendem $n$ immer kleiner wird.`,
      bounds: increasing
        ? `beschränkt: $${c - k}\\le a_n<${c}$ (untere Schranke $a_1=${c - k}$, obere Schranke $${c}$).`
        : `beschränkt: $${c}<a_n\\le ${c + k}$ (untere Schranke $${c}$, obere Schranke $a_1=${c + k}$).`
    };
  }
  if (type === "geometric") {
    const [p, q] = pick([[1, 2], [3, 4], [2, 3], [1, 3], [3, 2], [4, 3], [5, 4]]);
    const base = fraction(p, q);
    return p < q
      ? {
        formula: `\\left(${base}\\right)^n`,
        monotony: `streng monoton fallend, da jedes Glied das $${base}$-Fache des vorherigen ist und $${base}<1$.`,
        bounds: `beschränkt: $0<a_n\\le ${base}$ (alle Glieder sind positiv, $a_1=${base}$ ist das grösste).`
      }
      : {
        formula: `\\left(${base}\\right)^n`,
        monotony: `streng monoton steigend, da jedes Glied das $${base}$-Fache des vorherigen ist und $${base}>1$.`,
        bounds: `nach unten beschränkt durch $a_1=${base}$, nach oben nicht beschränkt (die Glieder wachsen über alle Grenzen).`
      };
  }
  if (type === "alternating") {
    const c = randomInt(1, 3);
    return {
      formula: `${c === 1 ? "" : `${c}\\cdot `}(-1)^n`,
      monotony: `nicht monoton, die Glieder springen zwischen $${-c}$ und $${c}$ hin und her.`,
      bounds: `beschränkt: $${-c}\\le a_n\\le ${c}$.`
    };
  }
  if (type === "alternating_fraction") {
    const c = randomInt(0, 2);
    const k = randomInt(1, 2);
    return {
      formula: `${c === 0 ? "" : `${c}+`}\\frac{${k === 1 ? "" : `${k}\\cdot `}(-1)^n}{n}`,
      monotony: `nicht monoton: $a_1=${c - k}$, $a_2=${fraction(2 * c + k, 2)}$, $a_3=${fraction(3 * c - k, 3)}$, … die Glieder liegen abwechselnd unter und über $${c}$.`,
      bounds: `beschränkt: $${c - k}\\le a_n\\le ${fraction(2 * c + k, 2)}$ (kleinstes Glied $a_1$, grösstes Glied $a_2$).`
    };
  }
  if (type === "constant") {
    const c = randomInt(-3, 5);
    return {
      formula: String(c),
      monotony: "konstant, also monoton steigend und monoton fallend (aber nicht streng monoton).",
      bounds: `beschränkt: $a_n=${c}$ für alle $n$, also z. B. $${c}\\le a_n\\le ${c}$.`
    };
  }
  if (type === "sine") {
    return {
      formula: "\\sin(\\pi\\cdot n)",
      monotony: "Für jede natürliche Zahl $n$ ist $\\sin(\\pi\\cdot n)=0$: Die Folge ist konstant, also monoton steigend und monoton fallend (aber nicht streng monoton).",
      bounds: "beschränkt: $a_n=0$ für alle $n$."
    };
  }
  if (type === "hump") {
    const k = pick([1, 2, 4, 6, 8]);
    const numerator = k === 1 ? "n" : `${k}n`;
    return {
      formula: `\\frac{${numerator}}{n^2+1}`,
      monotony: `streng monoton fallend: $a_1=${fraction(k, 2)}$, $a_2=${fraction(2 * k, 5)}$, $a_3=${fraction(3 * k, 10)}$, … denn $a_n-a_{n+1}=\\frac{${k === 1 ? "" : k}(n^2+n-1)}{(n^2+1)\\cdot((n+1)^2+1)}>0$.`,
      bounds: `beschränkt: $0<a_n\\le ${fraction(k, 2)}$ (alle Glieder sind positiv, $a_1$ ist das grösste).`
    };
  }
  if (type === "quadratic_growth") {
    const m = pick([10, 50, 100]);
    const k = randomInt(1, 2);
    return {
      formula: `\\frac{n^2}{${m}}+${k === 1 ? "" : k}n`,
      monotony: "streng monoton steigend, da beide Summanden mit wachsendem $n$ grösser werden.",
      bounds: `nach unten beschränkt durch $a_1=${fraction(1 + k * m, m)}$, nach oben nicht beschränkt.`
    };
  }
  if (type === "inverse_root") {
    const c = randomInt(1, 3);
    return {
      formula: `\\frac{${c}}{\\sqrt{n}}`,
      monotony: "streng monoton fallend, da der Nenner $\\sqrt{n}$ mit wachsendem $n$ grösser wird.",
      bounds: `beschränkt: $0<a_n\\le ${c}$ (alle Glieder sind positiv, $a_1=${c}$ ist das grösste).`
    };
  }
  // "rational_increasing": a_n = (1 + c n^2)/(n(n+1)) = c - (cn - 1)/(n(n+1)), a_{n+1} - a_n = (cn - 2)/(n(n+1)(n+2)) > 0 for c >= 3.
  const c = randomInt(3, 6);
  return {
    formula: `\\frac{1+${c}n^2}{n\\cdot(n+1)}`,
    monotony: `streng monoton steigend: $a_1=${fraction(1 + c, 2)}$, $a_2=${fraction(1 + 4 * c, 6)}$, $a_3=${fraction(1 + 9 * c, 12)}$, … denn $a_{n+1}-a_n=\\frac{${c}n-2}{n\\cdot(n+1)\\cdot(n+2)}>0$.`,
    bounds: `beschränkt: $${fraction(1 + c, 2)}\\le a_n<${c}$, denn $a_n=${c}-\\frac{${c}n-1}{n\\cdot(n+1)}$ ist immer kleiner als $${c}$.`
  };
}

// Five sequences: examine for monotonicity and boundedness.
function generateSemester5MonotonicBounded() {
  const types = semester5Choose([
    "reciprocal_shift", "geometric", "alternating", "alternating_fraction", "constant",
    "sine", "hump", "quadratic_growth", "inverse_root", "rational_increasing"
  ], 5);
  const sequences = types.map(semester5MonotonicSequenceOfType);
  const exercise = [
    "Untersuchen Sie die Folge $(a_n)$ auf Monotonie und Beschränktheit.",
    "",
    sequences.map(({ formula }, index) => `${multiQuestionLabels[index]}) $\\displaystyle a_n=${formula}$`).join("\n")
  ].join("\n");
  const solutions = sequences.map(({ formula, monotony, bounds }, index) => [
    `${multiQuestionLabels[index]}) $\\displaystyle a_n=${formula}$`,
    `Monotonie: ${monotony}`,
    `Beschränktheit: ${bounds}`
  ].join("\n"));
  return [exercise, solutions.join("\n\n")];
}

// --- Arithmetische und geometrische Folgen, Reihen --------------------------

// Number as plain text with at most `digits` decimals (2.50 -> "2.5").
function semester5Decimal(value, digits = 2) {
  return String(Number(value.toFixed(digits)));
}

// Large numbers and amounts with Swiss thousands separators (1’234’567, 1’234.50).
function semester5Grouped(value) {
  return value.toLocaleString("de-CH", { maximumFractionDigits: 0 });
}

function semester5Money(value) {
  return value.toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function semester5Parenthesized(value) {
  return value < 0 ? `(${value})` : String(value);
}

// Sum of fractions [numerator, denominator], reduced.
function semester5AddFractions(terms) {
  return terms.reduce(([n1, d1], [n2, d2]) => {
    const numerator = n1 * d2 + n2 * d1;
    const denominator = d1 * d2;
    const divisor = gcd(numerator, denominator) || 1;
    return [numerator / divisor, denominator / divisor];
  }, [0, 1]);
}

// "a+b-c+d": LaTeX terms joined with the right signs.
function semester5JoinSigned(latexTerms) {
  return latexTerms.reduce((text, term, index) => {
    if (index === 0) return term;
    return term.startsWith("-") ? `${text}${term}` : `${text}+${term}`;
  }, "");
}

// Two terms of an arithmetic sequence: d, a_1, explicit formula, one more term, index of a value.
function generateSemester5ArithmeticTwoTermsItem() {
  const a1 = randomInt(-10, 20);
  const d = randomNonzero(-6, 8);
  const m = randomInt(2, 6);
  const k = m + randomInt(3, 9);
  const term = (n) => a1 + (n - 1) * d;
  const target = randomInt(30, 80);
  let index = randomInt(15, 60);
  if (index === target || index === m || index === k) index += 1;
  const explicit = semester5LinearInN(d, a1 - d);

  const question = `$a_{${m}}=${term(m)}$ und $a_{${k}}=${term(k)}$; gesucht: $a_{${target}}$ und das Glied mit dem Wert $${term(index)}$`;
  const solution = [
    `$d=\\frac{a_{${k}}-a_{${m}}}{${k}-${m}}=\\frac{${term(k)}-${semester5Parenthesized(term(m))}}{${k - m}}=${d}$`,
    `$a_1=a_{${m}}-${m - 1}\\cdot d=${term(m)}-${m - 1}\\cdot ${semester5Parenthesized(d)}=${a1}$`,
    `$a_n=a_1+(n-1)\\cdot d=${explicit}$`,
    `$a_{${target}}=${term(target)}$`,
    `$${explicit}=${term(index)}\\ \\Rightarrow\\ n=${index}$, also ist $a_{${index}}=${term(index)}$.`
  ].join("\n");
  return [question, solution];
}

function semester5GeometricExplicit(first, q, plainBase) {
  const factor = first === 1 ? "" : first === -1 ? "-" : `${first}\\cdot `;
  return `${factor}${plainBase ? q : `\\left(${q}\\right)`}^{n-1}`;
}

// Two terms of a geometric sequence: q (two solutions if the index gap is even), a_1, explicit formula, one more term.
function generateSemester5GeometricTwoTermsItem() {
  const [p, r] = pick([[2, 1], [3, 1], [-2, 1], [-3, 1], [1, 2], [-1, 2], [1, 3], [3, 2], [2, 3]]);
  const m = randomInt(2, 3);
  const k = m + pick([2, 3]);
  const c = pick([1, 2, 3]) * pick([1, 1, -1]);
  // a_1 = c·r^(k-1) makes all terms up to a_k integers.
  const a1 = c * r ** (k - 1);
  const am = (a1 * p ** (m - 1)) / r ** (m - 1);
  const ak = (a1 * p ** (k - 1)) / r ** (k - 1);
  const gap = k - m;
  const target = k + 2;
  const candidates = gap % 2 === 0 ? [Math.abs(p), -Math.abs(p)] : [p];

  const qText = candidates.map((value) => `$q=${semester5SignedFraction(value, r)}$`).join(" oder ");
  const lines = [`$q^{${gap}}=\\frac{a_{${k}}}{a_{${m}}}=\\frac{${ak}}{${am}}=${semester5SignedFraction(ak, am)}$, also ${qText}`];
  for (const value of candidates) {
    const first = Math.round((am * r ** (m - 1)) / value ** (m - 1));
    const q = semester5SignedFraction(value, r);
    const firstStep = m === 2 ? "a_1=\\frac{a_2}{q}" : `a_1=\\frac{a_{${m}}}{q^{${m - 1}}}`;
    const termValue = semester5SignedFraction(first * value ** (target - 1), r ** (target - 1));
    const prefix = candidates.length > 1 ? `Für $q=${q}$: ` : "";
    lines.push(`${prefix}$${firstStep}=${first}$, $a_n=${semester5GeometricExplicit(first, q, value > 0 && r === 1)}$, $a_{${target}}=${termValue}$`);
  }
  return [`$a_{${m}}=${am}$ und $a_{${k}}=${ak}$; gesucht: $a_{${target}}$`, lines.join("\n")];
}

// Sum notation -> written out and evaluated.
function generateSemester5EvaluateSumItem() {
  const linearA = randomInt(2, 5);
  const linearB = randomNonzero(-3, 3);
  const base = pick([2, 3]);
  const types = [
    { latex: "(2k-1)", value: (k) => [2 * k - 1, 1] },
    { latex: `(${semester5LinearInN(linearA, linearB).replace(/n/g, "k")})`, value: (k) => [linearA * k + linearB, 1] },
    { latex: "k^2", value: (k) => [k * k, 1] },
    { latex: `${base}^k`, value: (k) => [base ** k, 1] },
    { latex: "(-1)^k\\cdot k", value: (k) => [(-1) ** k * k, 1] },
    { latex: "k\\cdot(k+1)", value: (k) => [k * (k + 1), 1] },
    { latex: "\\frac{1}{k}", value: (k) => [1, k], start: [1, 2] }
  ];
  const type = pick(types);
  const start = pick(type.start || [0, 1, 1, 2]);
  const end = start + randomInt(3, 4);
  const values = Array.from({ length: end - start + 1 }, (_, index) => type.value(start + index));
  const [numerator, denominator] = semester5AddFractions(values);
  const sum = `\\displaystyle\\sum_{k=${start}}^{${end}}${type.latex}`;
  const written = semester5JoinSigned(values.map(([n, d]) => semester5SignedFraction(n, d)));
  return [`$${sum}$`, `$${sum}=${written}=${semester5SignedFraction(numerator, denominator)}$`];
}

// Written-out sum -> sum notation.
function generateSemester5WriteSumItem() {
  const type = pick(["arithmetic", "squares", "powers", "reciprocals", "halves", "alternating"]);
  let start;
  let end;
  let general;
  let term;
  if (type === "arithmetic") {
    const a = randomInt(1, 9);
    const d = randomInt(2, 7);
    start = 1;
    end = randomInt(8, 20);
    const linear = semester5LinearInN(d, a - d).replace(/n/g, "k");
    general = a - d === 0 ? linear : `(${linear})`;
    term = (k) => String(a + (k - 1) * d);
  } else if (type === "squares") {
    start = randomInt(1, 3);
    end = start + randomInt(6, 9);
    general = "k^2";
    term = (k) => String(k * k);
  } else if (type === "powers") {
    const base = pick([2, 3]);
    start = pick([0, 1]);
    end = start + (base === 2 ? randomInt(6, 8) : randomInt(5, 6));
    general = `${base}^k`;
    term = (k) => String(base ** k);
  } else if (type === "reciprocals") {
    start = pick([1, 2]);
    end = randomInt(10, 30);
    general = "\\frac{1}{k}";
    term = (k) => semester5Fraction(1, k);
  } else if (type === "halves") {
    start = 0;
    end = randomInt(5, 8);
    general = "\\left(\\frac{1}{2}\\right)^k";
    term = (k) => semester5Fraction(1, 2 ** k);
  } else {
    start = 1;
    end = randomInt(8, 20);
    general = "(-1)^{k+1}\\cdot k";
    term = (k) => String((-1) ** (k + 1) * k);
  }
  const first = semester5JoinSigned(Array.from({ length: 4 }, (_, index) => term(start + index)));
  const last = term(end);
  const written = `${first}+\\ldots${last.startsWith("-") ? "" : "+"}${last}`;
  return [`$\\displaystyle ${written}$`, `$\\displaystyle ${written}=\\sum_{k=${start}}^{${end}}${general}$`];
}

// Arithmetic series in context.
function generateSemester5ArithmeticSeriesApplication() {
  const context = pick(["theater", "pipes", "multiples", "training", "savings"]);
  if (context === "theater") {
    const first = randomInt(12, 24);
    const d = pick([1, 2, 2, 3]);
    const n = randomInt(15, 30);
    const last = first + (n - 1) * d;
    return [
      `In einem Theater hat die erste Reihe ${first} Plätze. Jede weitere Reihe hat ${d === 1 ? "einen Platz" : `${d} Plätze`} mehr als die Reihe davor. Insgesamt gibt es ${n} Reihen.\na) Wie viele Plätze hat die letzte Reihe?\nb) Wie viele Plätze hat das Theater insgesamt?`,
      `Die Platzzahlen bilden eine arithmetische Folge mit $a_1=${first}$ und $d=${d}$.\na) $a_{${n}}=a_1+${n - 1}\\cdot d=${first}+${n - 1}\\cdot ${d}=${last}$ Plätze\nb) $s_{${n}}=\\frac{${n}}{2}\\cdot(a_1+a_{${n}})=\\frac{${n}}{2}\\cdot(${first}+${last})=${(n * (first + last)) / 2}$ Plätze`
    ];
  }
  if (context === "pipes") {
    const bottom = randomInt(12, 25);
    const top = randomInt(2, 8);
    const n = bottom - top + 1;
    return [
      `Rohre werden so gestapelt, dass jede Lage ein Rohr weniger enthält als die Lage darunter. Die unterste Lage besteht aus ${bottom} Rohren, die oberste aus ${top} Rohren.\na) Aus wie vielen Lagen besteht der Stapel?\nb) Wie viele Rohre sind es insgesamt?`,
      `Von oben nach unten bilden die Lagen eine arithmetische Folge mit $a_1=${top}$ und $d=1$.\na) $${top}+(n-1)\\cdot 1=${bottom}\\ \\Rightarrow\\ n=${n}$ Lagen\nb) $s_{${n}}=\\frac{${n}}{2}\\cdot(${top}+${bottom})=${(n * (top + bottom)) / 2}$ Rohre`
    ];
  }
  if (context === "multiples") {
    const k = randomInt(3, 13);
    let lower = randomInt(50, 200);
    let upper = lower + randomInt(300, 900);
    if (lower % k === 0) lower += 1;
    if (upper % k === 0) upper -= 1;
    const first = Math.ceil(lower / k) * k;
    const last = Math.floor(upper / k) * k;
    const n = (last - first) / k + 1;
    return [
      `Berechnen Sie die Summe aller natürlichen Zahlen zwischen ${lower} und ${upper}, die durch ${k} teilbar sind.`,
      `Die Zahlen $${first}, ${first + k}, ${first + 2 * k}, \\ldots, ${last}$ bilden eine arithmetische Folge mit $a_1=${first}$ und $d=${k}$.\nAnzahl: $${first}+(n-1)\\cdot ${k}=${last}\\ \\Rightarrow\\ n=${n}$\nSumme: $s_{${n}}=\\frac{${n}}{2}\\cdot(${first}+${last})=${semester5Grouped((n * (first + last)) / 2)}$`
    ];
  }
  if (context === "training") {
    const first = pick([2, 3, 4, 5]);
    const d = pick([0.5, 1]);
    const day = 15;
    const goal = randomInt(10, 30) * 10;
    const dayValue = first + (day - 1) * d;
    const total = (day * (first + dayValue)) / 2;
    let n = 1;
    while ((n * (2 * first + (n - 1) * d)) / 2 <= goal) n += 1;
    // n/2·(2a_1 + (n-1)d) > goal  <=>  d·n^2 + (2a_1 - d)·n - 2·goal > 0
    const root = (-(2 * first - d) + Math.sqrt((2 * first - d) ** 2 + 8 * d * goal)) / (2 * d);
    return [
      `Eine Läuferin bereitet sich auf einen Marathon vor. Am ersten Tag läuft sie ${first} km, an jedem weiteren Tag ${semester5Decimal(d)} km mehr als am Vortag.\na) Wie weit läuft sie am ${day}. Tag?\nb) Wie viele Kilometer legt sie in den ersten ${day} Tagen insgesamt zurück?\nc) Nach wie vielen Tagen hat sie insgesamt mehr als ${goal} km zurückgelegt?`,
      `Arithmetische Folge mit $a_1=${first}$ und $d=${semester5Decimal(d)}$.\na) $a_{${day}}=${first}+${day - 1}\\cdot ${semester5Decimal(d)}=${semester5Decimal(dayValue)}\\ \\text{km}$\nb) $s_{${day}}=\\frac{${day}}{2}\\cdot(${first}+${semester5Decimal(dayValue)})=${semester5Decimal(total)}\\ \\text{km}$\nc) $\\frac{n}{2}\\cdot(2\\cdot ${first}+(n-1)\\cdot ${semester5Decimal(d)})>${goal}\\ \\Leftrightarrow\\ ${formatPolynomial([d, 2 * first - d, -2 * goal], "n")}>0$, positive Lösung der Gleichung: $n\\approx ${semester5Decimal(root)}$\nNach ${n} Tagen hat sie insgesamt mehr als ${goal} km zurückgelegt.`
    ];
  }
  const first = pick([1, 2, 5]);
  const d = pick([0.5, 1]);
  const weeks = 52;
  const lastValue = first + (weeks - 1) * d;
  return [
    `Ein Kind legt in der ersten Woche CHF ${semester5Money(first)} ins Sparschwein, in jeder weiteren Woche CHF ${semester5Money(d)} mehr als in der Woche davor.\na) Wie viel legt es in der ${weeks}. Woche hinein?\nb) Wie viel Geld ist nach ${weeks} Wochen im Sparschwein?`,
    `Arithmetische Folge mit $a_1=${first}$ und $d=${semester5Decimal(d)}$.\na) $a_{${weeks}}=${first}+${weeks - 1}\\cdot ${semester5Decimal(d)}=${semester5Decimal(lastValue)}$, also CHF ${semester5Money(lastValue)}\nb) $s_{${weeks}}=\\frac{${weeks}}{2}\\cdot(${first}+${semester5Decimal(lastValue)})=${semester5Decimal((weeks * (first + lastValue)) / 2)}$, also CHF ${semester5Money((weeks * (first + lastValue)) / 2)}`
  ];
}

// Geometric series in context.
function generateSemester5GeometricSeriesApplication() {
  const context = pick(["rumour", "savings", "training"]);
  if (context === "rumour") {
    const k = pick([2, 3, 4]);
    const hours = randomInt(5, 8);
    const population = 9000000;
    const known = (n) => (k ** (n + 1) - 1) / (k - 1);
    let n = 1;
    while (known(n) <= population) n += 1;
    return [
      `Eine Person erfährt ein Gerücht und erzählt es in der ersten Stunde ${k} Personen. In jeder weiteren Stunde erzählt jede Person, die es in der Stunde davor erfahren hat, es ${k} neuen Personen.\na) Wie viele Personen erfahren das Gerücht in der ${hours}. Stunde neu?\nb) Wie viele Personen kennen das Gerücht nach ${hours} Stunden insgesamt (mit der ersten Person)?\nc) Nach wie vielen Stunden würden es theoretisch mehr als 9 Millionen Personen kennen (etwa die Bevölkerung der Schweiz)?`,
      `a) $${k}^{${hours}}=${semester5Grouped(k ** hours)}$ Personen\nb) $1+${k}+${k}^2+\\ldots+${k}^{${hours}}=\\frac{${k}^{${hours + 1}}-1}{${k}-1}=${semester5Grouped(known(hours))}$ Personen\nc) $\\frac{${k}^{n+1}-1}{${k - 1}}>${semester5Grouped(population)}\\ \\Rightarrow\\ n+1>\\frac{\\log(${semester5Grouped(population * (k - 1) + 1)})}{\\log(${k})}\\approx ${semester5Decimal(Math.log(population * (k - 1) + 1) / Math.log(k))}$\nNach ${n} Stunden (dann kennen es $${semester5Grouped(known(n))}$ Personen).`
    ];
  }
  if (context === "savings") {
    const deposit = pick([1000, 1200, 2000, 2400, 3000, 5000]);
    const rate = pick([1, 1.5, 2, 2.5, 3]);
    const years = randomInt(10, 25);
    const q = 1 + rate / 100;
    const balance = (deposit * q * (q ** years - 1)) / (q - 1);
    const qText = semester5Decimal(q, 4);
    return [
      `Jemand zahlt jeweils zu Beginn eines Jahres CHF ${semester5Money(deposit)} auf ein Sparkonto ein. Das Guthaben wird jährlich mit ${semester5Decimal(rate)} % verzinst.\na) Wie gross ist das Guthaben am Ende des ${years}. Jahres?\nb) Wie viel davon sind Zinsen?`,
      `Mit $q=${qText}$ wächst die erste Einzahlung ${years} Jahre lang, die letzte ein Jahr lang:\na) $${deposit}\\cdot q+${deposit}\\cdot q^2+\\ldots+${deposit}\\cdot q^{${years}}=${deposit}\\cdot q\\cdot\\frac{q^{${years}}-1}{q-1}\\approx ${semester5Decimal(balance)}$, also CHF ${semester5Money(balance)}\nb) Einbezahlt wurden $${years}\\cdot ${deposit}=${years * deposit}$, die Zinsen betragen also CHF ${semester5Money(balance - years * deposit)}.`
    ];
  }
  const first = pick([3, 4, 5]);
  const rate = pick([5, 8, 10]);
  const days = 10;
  const limit = pick([12, 15, 20]);
  const q = 1 + rate / 100;
  const qText = semester5Decimal(q, 2);
  let n = 1;
  while (first * q ** (n - 1) <= limit) n += 1;
  return [
    `Ein Velofahrer fährt am ersten Trainingstag ${first} km und steigert seine Tagesstrecke danach jeden Tag um ${rate} %.\na) Wie weit fährt er am ${days}. Tag?\nb) Wie viele Kilometer fährt er in den ersten ${days} Tagen insgesamt?\nc) An welchem Tag fährt er zum ersten Mal mehr als ${limit} km?`,
    `Geometrische Folge mit $a_1=${first}$ und $q=${qText}$.\na) $a_{${days}}=${first}\\cdot ${qText}^{${days - 1}}\\approx ${semester5Decimal(first * q ** (days - 1))}\\ \\text{km}$\nb) $s_{${days}}=${first}\\cdot\\frac{${qText}^{${days}}-1}{${qText}-1}\\approx ${semester5Decimal((first * (q ** days - 1)) / (q - 1))}\\ \\text{km}$\nc) $${first}\\cdot ${qText}^{n-1}>${limit}\\ \\Rightarrow\\ n-1>\\frac{\\log(${semester5Fraction(limit, first)})}{\\log(${qText})}\\approx ${semester5Decimal(Math.log(limit / first) / Math.log(q))}$\nAm ${n}. Tag.`
  ];
}

// Infinite geometric series: converges (|q| < 1) or not; value if it converges.
function generateSemester5InfiniteSeriesItem() {
  const divergent = Math.random() < 0.25;
  const [p, r] = divergent
    ? pick([[2, 1], [-1, 1], [3, 2], [-3, 2], [-2, 1], [4, 3]])
    : pick([[1, 2], [-1, 2], [1, 3], [-1, 3], [2, 3], [-2, 3], [3, 4], [1, 4], [-3, 4]]);
  // a_1 = c·r^3 makes the first four terms integers.
  const first = pick([1, 2, 3]) * r ** 3 * pick([1, 1, 1, -1]);
  const terms = [0, 1, 2, 3].map((index) => (first * p ** index) / r ** index);
  const series = `${semester5JoinSigned(terms.map(String))}+\\ldots`;
  const q = semester5SignedFraction(p, r);
  if (divergent) {
    return [`$${series}$`, `$q=\\frac{a_2}{a_1}=${q}$, $|q|\\ge 1$: Die Reihe divergiert, sie hat keinen Wert.`];
  }
  const qInBrackets = p < 0 ? `\\left(${q}\\right)` : q;
  return [
    `$${series}$`,
    `$q=\\frac{a_2}{a_1}=${q}$, $|q|<1$: Die Reihe konvergiert.\n$s=\\frac{a_1}{1-q}=\\frac{${first}}{1-${qInBrackets}}=${semester5SignedFraction(first * r, r - p)}$`
  ];
}

// Bouncing ball: height after some bounces, distance, total distance (infinite series), when below 1 cm.
function generateSemester5BouncingBall() {
  const height = pick([1, 1.5, 2, 2.5, 3]);
  const percent = pick([60, 70, 75, 80, 90]);
  const q = percent / 100;
  const bounce = randomInt(3, 6);
  const hText = semester5Decimal(height);
  const qText = semester5Decimal(q);
  const heightAfter = height * q ** bounce;
  const distanceUntil = height + (2 * height * q * (1 - q ** (bounce - 1))) / (1 - q);
  const total = height + (2 * height * q) / (1 - q);
  let n = 1;
  while (height * q ** n >= 0.01) n += 1;
  return [
    `Ein Ball fällt aus ${hText} m Höhe auf den Boden. Nach jedem Aufprall springt er auf ${percent} % der vorherigen Höhe zurück.\na) Wie hoch springt der Ball nach dem ${bounce}. Aufprall?\nb) Welche Strecke hat der Ball bis zum ${bounce}. Aufprall insgesamt zurückgelegt?\nc) Welche Strecke legt der Ball theoretisch insgesamt zurück, bis er liegen bleibt?\nd) Nach dem wievielten Aufprall springt der Ball zum ersten Mal weniger als 1 cm hoch?`,
    [
      `a) $${hText}\\cdot ${qText}^{${bounce}}\\approx ${semester5Decimal(heightAfter, 3)}\\ \\text{m}$`,
      `b) Jede Sprunghöhe wird zweimal durchlaufen (hinauf und hinunter): $${hText}+2\\cdot(${hText}\\cdot ${qText}+\\ldots+${hText}\\cdot ${qText}^{${bounce - 1}})=${hText}+2\\cdot ${hText}\\cdot ${qText}\\cdot\\frac{1-${qText}^{${bounce - 1}}}{1-${qText}}\\approx ${semester5Decimal(distanceUntil, 3)}\\ \\text{m}$`,
      `c) Unendliche geometrische Reihe: $${hText}+2\\cdot\\frac{${hText}\\cdot ${qText}}{1-${qText}}=${semester5Decimal(total, 3)}\\ \\text{m}$`,
      `d) $${hText}\\cdot ${qText}^n<0.01\\ \\Rightarrow\\ n>\\frac{\\log\\left(\\frac{0.01}{${hText}}\\right)}{\\log(${qText})}\\approx ${semester5Decimal(Math.log(0.01 / height) / Math.log(q))}$, also nach dem ${n}. Aufprall.`
    ].join("\n")
  ];
}

const semester5Exercises = [
  { id: "zerstauber", topic: "Stereometrie", label: "Tröpfchen im Zerstäuber", generate: generateSemester5Atomizer },
  { id: "gartenweg", topic: "Stereometrie", label: "Kies für einen Gartenweg", generate: generateSemester5GardenPath },
  { id: "pyramide", topic: "Stereometrie", label: "Fünfseitige Pyramide", generate: generateSemester5PentagonalPyramid },
  { id: "regentonne", topic: "Stereometrie", label: "Regentonne", generate: generateSemester5RainBarrel },
  { id: "geraderkegel", topic: "Stereometrie", label: "Gerader Kegel", generate: generateSemester5Cone },
  { id: "kegelstumpf", topic: "Stereometrie", label: "Kegelstumpf", generate: generateSemester5Frustum },
  { id: "kegelmantel", topic: "Stereometrie", label: "Kegelmantel", generate: generateSemester5ConeMantle },
  { id: "zweikugeln", topic: "Stereometrie", label: "Zwei sich berührende Kugeln", generate: generateSemester5TwoSpheres },
  { id: "vierfeldertafel", topic: "Wahrscheinlichkeitsrechnung", label: "Vierfeldertafel", generate: generateSemester5FourFieldTable },
  { id: "bayes", topic: "Wahrscheinlichkeitsrechnung", label: "Satz von Bayes", generate: generateSemester5Bayes },
  { id: "stochastisch_unabhaengig", topic: "Wahrscheinlichkeitsrechnung", label: "Baumdiagramm", generate: generateSemester5IndependentEvents },
  { id: "aufgabe_teilbarkeit", topic: "Wahrscheinlichkeitsrechnung", label: "Teilbarkeitswahrscheinlichkeit", generate: generateSemester5DivisibilityProbability },
  { id: "bedingte_wahrscheinlichkeit_worte", topic: "Wahrscheinlichkeitsrechnung", label: "Bedingte Wahrscheinlichkeiten in Worten", generate: generateSemester5ConditionalProbabilityWords },
  { id: "read_exponential", topic: "Exponential- und Logarithmenfunktionen", label: "Exponentialfunktion ablesen", generate: generateSemester5ReadExponential },
  { id: "read_logarithm", topic: "Exponential- und Logarithmenfunktionen", label: "Logarithmusfunktion ablesen", generate: generateSemester5ReadLogarithm },
  { id: "temperaturverlauf", topic: "Exponential- und Logarithmenfunktionen", label: "Erwärmen und Abkühlen (Temperaturverlauf)", generate: generateSemester5NewtonTemperature },
  { id: "folgen_glieder_grafisch", topic: "Folgen und Reihen", label: "Glieder berechnen, grafisch darstellen, Verhalten für grosse n", generate: generateSemester5SequenceTerms },
  { id: "folgen_rekursiv_glieder", topic: "Folgen und Reihen", label: "Rekursive Folge: Glieder berechnen, explizite Darstellung", generate: generateSemester5RecursiveSequenceTerms },
  { id: "folgen_monotonie_schranken", topic: "Folgen und Reihen", label: "Monotonie und Beschränktheit", generate: generateSemester5MonotonicBounded },
  { id: "folgen_arithmetisch_zwei_glieder", topic: "Folgen und Reihen", label: "Arithmetische Folge aus zwei Gliedern", generate: multiQuestion(generateSemester5ArithmeticTwoTermsItem, "Von einer arithmetischen Folge sind zwei Glieder gegeben. Bestimmen Sie die Differenz $d$, das erste Glied $a_1$ und die explizite Darstellung $a_n$. Berechnen Sie das gesuchte Glied und bestimmen Sie, das wievielte Glied den angegebenen Wert hat.", 3) },
  { id: "folgen_geometrisch_zwei_glieder", topic: "Folgen und Reihen", label: "Geometrische Folge aus zwei Gliedern", generate: multiQuestion(generateSemester5GeometricTwoTermsItem, "Von einer geometrischen Folge sind zwei Glieder gegeben. Bestimmen Sie den Quotienten $q$, das erste Glied $a_1$, die explizite Darstellung $a_n$ und das gesuchte Glied. Geben Sie alle Lösungen an.", 3) },
  { id: "reihen_summenzeichen_berechnen", topic: "Folgen und Reihen", label: "Summenzeichen: ausschreiben und berechnen", generate: multiQuestion(generateSemester5EvaluateSumItem, "Schreiben Sie die Summe aus und berechnen Sie ihren Wert.", 4) },
  { id: "reihen_summenzeichen_schreiben", topic: "Folgen und Reihen", label: "Summenzeichen: Summe kurz schreiben", generate: multiQuestion(generateSemester5WriteSumItem, "Schreiben Sie die Summe mit dem Summenzeichen. (Es gibt jeweils mehrere richtige Darstellungen, z. B. mit verschobenem Index.)", 4) },
  { id: "reihen_arithmetisch_anwendung", topic: "Folgen und Reihen", label: "Arithmetische Reihe (Anwendung)", generate: generateSemester5ArithmeticSeriesApplication },
  { id: "reihen_geometrisch_anwendung", topic: "Folgen und Reihen", label: "Geometrische Reihe (Anwendung)", generate: generateSemester5GeometricSeriesApplication },
  { id: "reihen_unendlich_geometrisch", topic: "Folgen und Reihen", label: "Unendliche geometrische Reihe", generate: multiQuestion(generateSemester5InfiniteSeriesItem, "Untersuchen Sie, ob die unendliche geometrische Reihe konvergiert, und berechnen Sie gegebenenfalls ihren Wert.", 4) },
  { id: "reihen_springender_ball", topic: "Folgen und Reihen", label: "Springender Ball (unendliche geometrische Reihe)", generate: generateSemester5BouncingBall },
  { id: "folgen_darstellung", topic: "Folgen und Reihen", label: "Rekursive und explizite Darstellung", generate: multiQuestion(generateSemester5SequenceRepresentation, "Bestimmen Sie je eine rekursive und eine explizite Darstellung zu der Folge.", 5) }
];
