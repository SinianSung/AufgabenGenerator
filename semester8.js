"use strict";

function semester8Comb(n, k) {
  if (k < 0 || k > n) return 0;
  let result = 1;
  for (let index = 1; index <= Math.min(k, n - k); index += 1) {
    result = result * (n - index + 1) / index;
  }
  return Math.round(result);
}

function generateSemester8EfronDice() {
  const dice = {
    A: "7, 7, 7, 7, 1, 1",
    B: "5, 5, 5, 5, 5, 5",
    C: "9, 9, 3, 3, 3, 3",
    D: "8, 8, 8, 2, 2, 2"
  };
  const tables = {
    A: "| $x_i$ | 1 | 7 |\n| --- | --- | --- |\n| $P(x_i)$ | 1/3 | 2/3 |",
    B: "| $y_i$ | 5 |\n| --- | --- |\n| $P(y_i)$ | 1 |",
    C: "| $z_i$ | 3 | 9 |\n| --- | --- | --- |\n| $P(z_i)$ | 2/3 | 1/3 |",
    D: "| $w_i$ | 2 | 8 |\n| --- | --- | --- |\n| $P(w_i)$ | 1/2 | 1/2 |"
  };
  const [first, second] = pick([["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]]);
  const exercise = `Sie erhalten zwei Würfel mit den folgenden Augenzahlen: ${first} = '${dice[first]}' und ${second} = '${dice[second]}'.\n- Erstellen Sie für jeden Würfel eine Wahrscheinlichkeitsverteilung.\n- Bestimmen Sie für jeden Würfel den Erwartungswert.\n- Bestimmen Sie zudem die Wahrscheinlichkeit $P(${first}>${second})$.`;
  const result = `Die Wahrscheinlichkeitsverteilungen sind:\n\n${first}:\n\n${tables[first]}\n\n${second}:\n\n${tables[second]}\n\n- $E(${first})=E(${second})=5$\n- $P(${first}>${second})=\\frac{2}{3}$`;
  return [exercise, result];
}

function generateSemester8Binomial() {
  const red = randomInt(2, 8);
  const blue = randomInt(2, 8);
  const [colour, otherColour] = pick([
    ["rote", "blaue"],
    ["blaue", "gelbe"],
    ["gelbe", "rote"],
    ["rote", "grüne"],
    ["grüne", "blaue"],
    ["gelbe", "grüne"],
    ["schwarze", "weisse"],
    ["weisse", "schwarze"]
  ]);
  const n = randomInt(8, 20);
  const total = red + blue;
  const p = red / total;
  const exactly = randomInt(0, n);
  const atMost = randomInt(0, n);
  const lower = randomInt(0, n - 1);
  const upper = randomInt(lower + 1, n);
  const atLeast = randomInt(0, n);

  const single = (k) => semester8Comb(n, k) * p ** k * (1 - p) ** (n - k);
  const sumRange = (from, to) => {
    let sum = 0;
    for (let k = from; k <= to; k += 1) sum += single(k);
    return sum;
  };
  const format = (value) => Number(value).toFixed(4);
  const pFraction = `\\left(\\frac{${red}}{${total}}\\right)`;
  const qFraction = `\\left(\\frac{${blue}}{${total}}\\right)`;
  const sumTerm = `\\binom{${n}}{i} ${pFraction}^{i} ${qFraction}^{${n}-i}`;

  const exercise = `In einer Urne befinden sich ${red} ${colour} und ${blue} ${otherColour} Kugeln. Es werden nacheinander ${n} Kugeln mit Zurücklegen gezogen.\n- Berechnen Sie die Wahrscheinlichkeit, genau ${exactly} ${colour} Kugeln zu ziehen.\n- Berechnen Sie die Wahrscheinlichkeit, höchstens ${atMost} ${colour} Kugeln zu ziehen.\n- Berechnen Sie die Wahrscheinlichkeit, zwischen ${lower} und ${upper} ${colour} Kugeln zu ziehen (inklusive).\n- Berechnen Sie die Wahrscheinlichkeit, mindestens ${atLeast} ${colour} Kugeln zu ziehen.`;

  const result = [
    `Die Anzahl $X$ der gezogenen ${colour}n Kugeln ist binomialverteilt: $X\\sim B\\left(${n},\\frac{${red}}{${total}}\\right)$`,
    `- Genau ${exactly}: $$P(X=${exactly})=\\binom{${n}}{${exactly}} ${pFraction}^{${exactly}} ${qFraction}^{${n - exactly}}\\approx ${format(single(exactly))}$$`,
    `- Höchstens ${atMost}: $$P(X\\leq ${atMost})=\\sum_{i=0}^{${atMost}} ${sumTerm}\\approx ${format(sumRange(0, atMost))}$$`,
    `- Zwischen ${lower} und ${upper} (inklusive): $$P(${lower}\\leq X\\leq ${upper})=\\sum_{i=${lower}}^{${upper}} ${sumTerm}\\approx ${format(sumRange(lower, upper))}$$`,
    `- Mindestens ${atLeast}: $$P(X\\geq ${atLeast})=\\sum_{i=${atLeast}}^{${n}} ${sumTerm}\\approx ${format(sumRange(atLeast, n))}$$`
  ].join("\n");
  return [exercise, result];
}

const semester8Exercises = [
  { id: "efron_wuerfel", topic: "Stochastik", label: "Efron-Würfel", generate: generateSemester8EfronDice },
  { id: "binomialaufgabe", topic: "Stochastik", label: "Binomialverteilung (Urne mit Zurücklegen)", generate: generateSemester8Binomial }
];
