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
  const probability = (red / total) ** 2;
  const exercise = `In einer Urne befinden sich ${red} rote und ${blue} blaue Kugeln. Es wird zweimal mit Zurücklegen gezogen. Berechnen Sie die Wahrscheinlichkeit, dass beide Kugeln rot sind.`;
  return [exercise, `Wahrscheinlichkeit: $\\left(\\frac{${red}}{${total}}\\right)^2=${semester5Round(probability, 4)}$. Die Ziehungen sind unabhängig, weil zurückgelegt wird.`];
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

const semester5Exercises = [
  { id: "zerstauber", topic: "Stereometrie", label: "Tröpfchen im Zerstäuber", generate: generateSemester5Atomizer },
  { id: "gartenweg", topic: "Stereometrie", label: "Kies für einen Gartenweg", generate: generateSemester5GardenPath },
  { id: "pyramide", topic: "Stereometrie", label: "Fünfseitige Pyramide", generate: generateSemester5PentagonalPyramid },
  { id: "regentonne", topic: "Stereometrie", label: "Regentonne", generate: generateSemester5RainBarrel },
  { id: "geraderkegel", topic: "Stereometrie", label: "Gerader Kegel", generate: generateSemester5Cone },
  { id: "kegelstumpf", topic: "Stereometrie", label: "Kegelstumpf", generate: generateSemester5Frustum },
  { id: "kegelmantel", topic: "Stereometrie", label: "Kegelmantel", generate: generateSemester5ConeMantle },
  { id: "zweikugeln", topic: "Stereometrie", label: "Zwei sich berührende Kugeln", generate: generateSemester5TwoSpheres },
  { id: "urne_einfach", topic: "Wahrscheinlichkeit", label: "Ziehen ohne Zurücklegen", generate: generateSemester5UrnWithoutReplacement },
  { id: "vierfeldertafel", topic: "Wahrscheinlichkeit", label: "Vierfeldertafel", generate: generateSemester5FourFieldTable },
  { id: "bayes", topic: "Wahrscheinlichkeit", label: "Satz von Bayes", generate: generateSemester5Bayes },
  { id: "stochastisch_unabhaengig", topic: "Wahrscheinlichkeit", label: "Stochastisch unabhängige Ereignisse", generate: generateSemester5IndependentEvents },
  { id: "aufgabe_teilbarkeit", topic: "Wahrscheinlichkeit", label: "Teilbarkeitswahrscheinlichkeit", generate: generateSemester5DivisibilityProbability }
];
