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

// Drawing without replacement from a large delivery: exact (hypergeometric) probability
// in a), approximation by the binomial distribution in b).
function generateSemester8BinomialApproximation() {
  const total = 10 * randomInt(30, 200); // N: 300 ... 2000, so n/N stays below 5 %
  const defective = 10 * randomInt(1, Math.floor(total * 0.2 / 10)); // D: at most 20 % of N
  const drawn = randomInt(5, 12); // n
  const atMost = randomInt(1, 3); // k
  const good = total - defective;

  // P(X = i) without replacement, as a product of ratios (no huge binomial coefficients)
  const hypergeometric = (i) => {
    let probability = semester8Comb(drawn, i);
    for (let j = 0; j < i; j += 1) probability *= (defective - j) / (total - j);
    for (let j = 0; j < drawn - i; j += 1) probability *= (good - j) / (total - i - j);
    return probability;
  };
  const p = defective / total;
  const binomial = (i) => semester8Comb(drawn, i) * p ** i * (1 - p) ** (drawn - i);
  const cumulative = (probabilityOf) => {
    let sum = 0;
    for (let i = 0; i <= atMost; i += 1) sum += probabilityOf(i);
    return sum;
  };
  const exact = cumulative(hypergeometric);
  const approximation = cumulative(binomial);

  const divisor = gcd(defective, total);
  const pText = `\\frac{${defective / divisor}}{${total / divisor}}\\approx ${Number(p.toFixed(4))}`;
  const share = Number((drawn / total * 100).toFixed(2));
  // Range of P(defective) at the last draw: all n-1 earlier parts defective ... all good
  const pLowest = Number(((defective - (drawn - 1)) / (total - (drawn - 1))).toFixed(4));
  const pHighest = Number((defective / (total - (drawn - 1))).toFixed(4));
  const format = (value) => value.toFixed(4);

  const exercise = [
    `Einer Warenlieferung von ${total} gleichartigen Teilen, unter denen sich genau ${defective} fehlerhafte Teile befinden, werden ${drawn} Teile ohne Zurücklegen entnommen.`,
    `a) Berechnen Sie die Wahrscheinlichkeit, dass sich höchstens ${atMost} fehlerhafte Teile darunter befinden.`,
    `b) Begründen Sie, dass man die Zufallsgrösse $X$, die die zufällige Anzahl der fehlerhaften Teile unter den ${drawn} herausgegriffenen angibt, näherungsweise als binomialverteilt ansehen kann. Geben Sie die Parameter dieser Binomialverteilung an. Berechnen Sie die unter a) gesuchte Wahrscheinlichkeit unter der Modellannahme Binomialverteilung.`
  ].join("\n");

  const result = [
    `a) $X$ ist hypergeometrisch verteilt (Ziehen ohne Zurücklegen):`,
    `$$P(X\\leq ${atMost})=\\sum_{i=0}^{${atMost}} \\frac{\\binom{${defective}}{i}\\binom{${good}}{${drawn}-i}}{\\binom{${total}}{${drawn}}}\\approx ${format(exact)}$$`,
    "",
    `b) Es werden nur ${drawn} von ${total} Teilen entnommen (${share} %). Die Wahrscheinlichkeit, ein fehlerhaftes Teil zu ziehen, ändert sich dadurch kaum: Sie liegt bei jedem Zug zwischen $${pLowest}$ und $${pHighest}$, also nahezu konstant bei $p=${pText}$. Die Züge sind daher näherungsweise unabhängig, und $X$ ist näherungsweise binomialverteilt.`,
    `Parameter: $n=${drawn}$, $p=${pText}$, also $X\\sim B\\left(${drawn},\\frac{${defective / divisor}}{${total / divisor}}\\right)$.`,
    `$$P(X\\leq ${atMost})\\approx\\sum_{i=0}^{${atMost}} \\binom{${drawn}}{i}\\left(\\frac{${defective / divisor}}{${total / divisor}}\\right)^{i}\\left(\\frac{${(total - defective) / divisor}}{${total / divisor}}\\right)^{${drawn}-i}\\approx ${format(approximation)}$$`,
    `Abweichung vom exakten Wert aus a): $${format(Math.abs(approximation - exact))}$`
  ].join("\n");
  return [exercise, result];
}

const semester8Exercises = [
  { id: "efron_wuerfel", topic: "Stochastik", label: "Efron-Würfel", generate: generateSemester8EfronDice },
  { id: "binomialaufgabe", topic: "Stochastik", label: "Binomialverteilung (Urne mit Zurücklegen)", generate: generateSemester8Binomial },
  { id: "binomial_naeherung_warenlieferung", topic: "Stochastik", label: "Binomialverteilung als Näherung (Warenlieferung)", generate: generateSemester8BinomialApproximation }
];
