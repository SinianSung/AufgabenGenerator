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
  { id: "folgen_darstellung", topic: "Folgen und Reihen", label: "Rekursive und explizite Darstellung", generate: multiQuestion(generateSemester5SequenceRepresentation, "Bestimmen Sie je eine rekursive und eine explizite Darstellung zu der Folge.", 5) }
];
