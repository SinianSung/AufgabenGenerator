"use strict";

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

function semester7Number(value, digits = 2) {
  const rounded = Number(Number(value).toFixed(digits));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function semester7CleanSigns(text) {
  return text
    .replaceAll("+-", "-")
    .replaceAll("-+", "-")
    .replaceAll("--", "+");
}

function semester7Fraction(numerator, denominator) {
  if (denominator < 0) {
    numerator = -numerator;
    denominator = -denominator;
  }
  const divisor = gcd(numerator, denominator) || 1;
  numerator /= divisor;
  denominator /= divisor;
  if (numerator === 0) return "0";
  if (denominator === 1) return String(numerator);
  const sign = numerator < 0 ? "-" : "";
  return `${sign}\\frac{${Math.abs(numerator)}}{${denominator}}`;
}

// Shows a value as an exact fraction if it has a small denominator, otherwise as a decimal.
function semester7Rational(value, maxDenominator = 12) {
  for (let denominator = 1; denominator <= maxDenominator; denominator += 1) {
    const numerator = Math.round(value * denominator);
    if (Math.abs(value - numerator / denominator) < 1e-9) return semester7Fraction(numerator, denominator);
  }
  return semester7Number(value, 3);
}

// Joins terms [coefficient, variablePart] into a sum, omitting zero terms and coefficients 1.
function semester7Sum(terms, format = semester7Rational) {
  let text = "";
  for (const [coefficient, suffix] of terms) {
    let shown = format(Math.abs(coefficient));
    if (coefficient === 0 || shown === "0") continue;
    if (suffix && shown === "1") shown = "";
    const sign = coefficient < 0 ? "-" : text ? "+" : "";
    text += `${sign}${shown}${suffix}`;
  }
  return text || "0";
}

function semester7Decimal(digits) {
  return (value) => semester7Number(value, digits);
}

// "≈ value", switching to scientific notation for very large or very small values.
function semester7Approx(value, digits = 3) {
  const size = Math.abs(value);
  if (size !== 0 && (size >= 1e6 || size < 1e-3)) {
    const [mantissa, exponent] = value.toExponential(digits).split("e");
    return `\\approx ${mantissa}\\cdot 10^{${Number(exponent)}}`;
  }
  return `\\approx ${semester7Number(value, digits)}`;
}

// LaTeX for the square root of a non-negative integer, partially simplified (e.g. 2\sqrt{5}).
function semester7SqrtLatex(square) {
  const root = Math.round(Math.sqrt(square));
  if (root * root === square) return String(root);
  let outside = 1;
  for (let factor = Math.floor(Math.sqrt(square)); factor > 1; factor -= 1) {
    if (square % (factor * factor) === 0) {
      outside = factor;
      break;
    }
  }
  const inside = square / (outside * outside);
  return outside === 1 ? `\\sqrt{${inside}}` : `${outside}\\sqrt{${inside}}`;
}

// ---------------------------------------------------------------------------
// Vector helpers (vectors are arrays [x, y, z])
// ---------------------------------------------------------------------------

const semester7Vector = {
  add: (u, v) => u.map((value, index) => value + v[index]),
  sub: (u, v) => u.map((value, index) => value - v[index]),
  scale: (u, factor) => u.map((value) => value * factor),
  dot: (u, v) => u.reduce((sum, value, index) => sum + value * v[index], 0),
  cross: (u, v) => [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0]
  ],
  length: (u) => Math.hypot(...u),
  isZero: (u) => u.every((value) => Math.abs(value) < 1e-9),
  collinear: (u, v) => semester7Vector.isZero(semester7Vector.cross(u, v)),
  angle(u, v) {
    const cosine = semester7Vector.dot(u, v) / (semester7Vector.length(u) * semester7Vector.length(v));
    return Math.acos(Math.min(1, Math.max(-1, cosine))) * 180 / Math.PI;
  }
};

// Integer vectors with integer length (used for normal vectors and distances).
const semester7BaseVectors = [
  [0, 3, 4], [0, 5, 12], [0, 6, 8], [0, 9, 12], [1, 2, 2], [1, 4, 8], [2, 3, 6], [2, 4, 4],
  [2, 5, 14], [2, 6, 9], [2, 10, 11], [3, 4, 12], [3, 6, 6], [4, 4, 7], [4, 6, 12], [4, 8, 8],
  [5, 10, 10], [6, 6, 7], [0, 0, 3]
];

function semester7BaseVector() {
  const vector = [...pick(semester7BaseVectors)];
  shuffle(vector);
  return vector.map((value) => (Math.random() < 0.5 ? -value : value));
}

function semester7RandomVector(max = 10) {
  let vector;
  do {
    vector = [randomInt(-max, max), randomInt(-max, max), randomInt(-max, max)];
  } while (semester7Vector.isZero(vector));
  return vector;
}

function semester7RandomNonCollinear(u, max = 10) {
  let v;
  do {
    v = semester7RandomVector(max);
  } while (semester7Vector.collinear(u, v));
  return v;
}

// Random non-zero integer vector perpendicular to r.
function semester7RandomPerpendicular(r) {
  for (;;) {
    const chosen = randomInt(0, 2);
    if (r[chosen] === 0) continue;
    const [first, second] = [0, 1, 2].filter((index) => index !== chosen);
    const a = randomInt(-9, 9);
    const b = randomInt(-9, 9);
    const c = -(a * r[first] + b * r[second]) / r[chosen];
    if (!Number.isInteger(c)) continue;
    const result = [0, 0, 0];
    result[chosen] = c + 0;
    result[first] = a;
    result[second] = b;
    if (!semester7Vector.isZero(result)) return result;
  }
}

function semester7Point(name, point, format = semester7Decimal(2)) {
  return `${name}(${point.map(format).join("|")})`;
}

function semester7Column(vector, format = semester7Decimal(2)) {
  return `\\begin{pmatrix} ${vector.map(format).join(" \\\\ ")} \\end{pmatrix}`;
}

function semester7Line(name, point, direction, parameter = "t") {
  return `${name}: \\vec{r}=${semester7Column(point)}+${parameter}\\cdot ${semester7Column(direction)}`;
}

function semester7Plane(name, normal, constant) {
  const lhs = semester7Sum([[normal[0], "x"], [normal[1], "y"], [normal[2], "z"]], semester7Decimal(2));
  return `${name}: ${lhs}=${semester7Number(constant, 2)}`;
}

function semester7VectorLength(vector) {
  const square = semester7Vector.dot(vector, vector);
  const exact = semester7SqrtLatex(square);
  return /sqrt/.test(exact) ? `${exact}\\approx ${semester7Number(Math.sqrt(square), 2)}` : exact;
}

// ---------------------------------------------------------------------------
// Differentialrechnung
// ---------------------------------------------------------------------------

function generateSemester7CurveSketchExp() {
  const a = pick([1 / 2, 1, 1 / 4, 1 / 8, 1 / 3, -1 / 2, -1 / 3, -1 / 4, -1, 2, -2]);
  const b = randomNonzero(-10, 10);
  const c = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const exponent = semester7Sum([[c, "x"]]);
  const f = `(${semester7Sum([[a, "x"], [b, ""]])})\\cdot e^{${exponent}}`;
  const firstDerivative = `(${semester7Sum([[a * c, "x"], [a + b * c, ""]])})\\cdot e^{${exponent}}`;
  const secondDerivative = `(${semester7Sum([[a * c * c, "x"], [2 * a * c + b * c * c, ""]])})\\cdot e^{${exponent}}`;

  const zero = -b / a;
  const extremumX = -(a + b * c) / (a * c);
  const extremumY = -a / c * Math.exp(c * extremumX);
  const inflectionX = -(2 * a + b * c) / (a * c);
  const inflectionY = -2 * a / c * Math.exp(c * inflectionX);
  const extremumType = a * c > 0 ? "Minimum" : "Maximum";
  // Exact values: f(x_E) = -a/c · e^{c·x_E}, f(x_W) = -2a/c · e^{c·x_W}
  const exactValue = (factor, x) => semester7Sum([[factor, `e^{${semester7Rational(c * x)}}`]]);
  const extremumValue = `${exactValue(-a / c, extremumX)}${semester7Approx(extremumY)}`;
  const inflectionValue = `${exactValue(-2 * a / c, inflectionX)}${semester7Approx(inflectionY)}`;

  let limits;
  if (c > 0) {
    limits = `Für $x\\to -\\infty$ gilt $f(x)\\to 0$ (waagrechte Asymptote $y=0$), für $x\\to\\infty$ gilt $f(x)\\to ${a > 0 ? "" : "-"}\\infty$.`;
  } else {
    limits = `Für $x\\to\\infty$ gilt $f(x)\\to 0$ (waagrechte Asymptote $y=0$), für $x\\to -\\infty$ gilt $f(x)\\to ${a > 0 ? "-" : ""}\\infty$.`;
  }

  const exercise = `Erstellen Sie eine vollständige Kurvendiskussion für die Funktion $f(x)=${f}$.`;
  const result = [
    `Kurvendiskussion von $f(x)=${f}$`,
    "",
    "**Symmetrie:** keine Symmetrie",
    "**Definitionsbereich:** keine Polstellen, $\\mathbb{D}=\\mathbb{R}$",
    `**y-Achsenabschnitt:** $(0|f(0))=(0|${b})$`,
    `**Nullstellen:** $f(x)=0\\Leftrightarrow ${semester7Sum([[a, "x"], [b, ""]])}=0\\Leftrightarrow x=${semester7Rational(zero)}$, also $N(${semester7Rational(zero)}|0)$`,
    `**Ableitungen:** $f'(x)=${firstDerivative}$, $f''(x)=${secondDerivative}$`,
    `**Extremum:** $f'(x)=0\\Leftrightarrow x=${semester7Rational(extremumX)}$, $f(${semester7Rational(extremumX)})=${extremumValue}$. Wegen $f''(${semester7Rational(extremumX)})${a * c > 0 ? ">" : "<"}0$ ist es ein ${extremumType}.`,
    `**Wendepunkt:** $f''(x)=0\\Leftrightarrow x=${semester7Rational(inflectionX)}$, $f(${semester7Rational(inflectionX)})=${inflectionValue}$`,
    `**Verhalten im Unendlichen:** ${limits}`
  ].join("\n");
  return [exercise, result];
}

function generateSemester7Tangent() {
  const coefficients = [1 / 2, 1, 1 / 4, 1 / 8, 1 / 5, -1 / 2, -1 / 5, -1 / 4, -1, 2, -2];
  const nonzeroSmall = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5];
  const d2 = semester7Decimal(2);
  const d3 = semester7Decimal(3);
  const tangentLine = (m, q) => semester7Sum([[m, "x"], [q, ""]], d2);
  const exercises = [];
  const results = [];

  // Polynom
  {
    const a = pick(coefficients);
    const b = randomInt(-10, 10);
    const c = pick(nonzeroSmall);
    const d = pick(nonzeroSmall);
    const x0 = randomInt(-30, 30) / 10;
    const slope = 3 * a * x0 ** 2 + 2 * b * x0 + c;
    const y0 = a * x0 ** 3 + b * x0 ** 2 + c * x0 + d;
    const intercept = y0 - slope * x0;
    const f = semester7Sum([[a, "x^{3}"], [b, "x^{2}"], [c, "x"], [d, ""]], d3);
    const derivative = semester7Sum([[3 * a, "x^{2}"], [2 * b, "x"], [c, ""]], d3);
    exercises.push(`- Bestimmen Sie die Gleichung der Tangente an die Funktion $f(x)=${f}$ an der Stelle $x_0=${x0}$.`);
    results.push(`- $f'(x)=${derivative}$, $f(${x0})=${d2(y0)}$, $f'(${x0})=${d2(slope)}$, Tangente: $t(x)=${tangentLine(slope, intercept)}$`);
  }

  // Exponentialfunktion
  {
    const a = pick(coefficients);
    const b = randomNonzero(-4, 4) / 2;
    const x0 = randomNonzero(-3, 3);
    const slope = a * b * Math.exp(b * x0);
    const y0 = a * Math.exp(b * x0);
    const intercept = y0 - slope * x0;
    const exponent = semester7Sum([[b, "x"]], d2);
    exercises.push(`- Bestimmen Sie die Gleichung der Tangente an die Funktion $f(x)=${semester7Sum([[a, `e^{${exponent}}`]], d3)}$ an der Stelle $x_0=${x0}$.`);
    results.push(`- $f'(x)=${semester7Sum([[a * b, `e^{${exponent}}`]], d3)}$, $f(${x0})=${d2(y0)}$, $f'(${x0})=${d2(slope)}$, Tangente: $t(x)=${tangentLine(slope, intercept)}$`);
  }

  // Kettenregel
  {
    const a = pick(coefficients);
    const b = randomInt(1, 3);
    const c = pick(nonzeroSmall);
    const n = pick([2, 3, 4, 5]);
    const x0 = randomInt(-30, 30) / 10;
    const slope = a * n * b * (b * x0 + c) ** (n - 1);
    const y0 = a * (b * x0 + c) ** n;
    const intercept = y0 - slope * x0;
    const inner = semester7Sum([[b, "x"], [c, ""]]);
    const outerPower = n - 1 === 1 ? `(${inner})` : `(${inner})^{${n - 1}}`;
    exercises.push(`- Bestimmen Sie die Gleichung der Tangente an die Funktion $f(x)=${semester7Sum([[a, `(${inner})^{${n}}`]], d3)}$ an der Stelle $x_0=${x0}$.`);
    results.push(`- $f'(x)=${semester7Sum([[a * n * b, outerPower]], d3)}$, $f(${x0})=${d2(y0)}$, $f'(${x0})=${d2(slope)}$, Tangente: $t(x)=${tangentLine(slope, intercept)}$`);
  }

  return [exercises.join("\n"), results.join("\n")];
}

function generateSemester7RationalDomain() {
  const roman = ["", "I", "II", "III", "IV"];
  const factor = (root, exponent) => {
    const base = root === 0 ? "x" : semester7CleanSigns(`(x-${root})`);
    return exponent === 1 ? base : `${base}^{${exponent}}`;
  };

  const poleCount = randomInt(1, 3);
  const poles = [randomInt(-10, 10)];
  while (poles.length < poleCount) {
    const pole = randomInt(-5, 5);
    if (!poles.includes(pole)) poles.push(pole);
  }
  const zeroCount = randomInt(1, 3);
  const zeros = [];
  while (zeros.length < zeroCount) {
    const zero = randomInt(-5, 5);
    if (!zeros.includes(zero) && !poles.includes(zero)) zeros.push(zero);
  }
  const poleExponents = poles.map(() => randomInt(1, 4));
  const zeroExponents = zeros.map(() => randomInt(1, 4));

  const numerator = zeros.map((zero, index) => factor(zero, zeroExponents[index])).join("");
  const denominator = poles.map((pole, index) => factor(pole, poleExponents[index])).join("");
  const numeratorDegree = zeroExponents.reduce((sum, value) => sum + value, 0);
  const denominatorDegree = poleExponents.reduce((sum, value) => sum + value, 0);
  const degree = numeratorDegree - denominatorDegree;

  let asymptote;
  if (degree < 0) {
    asymptote = "waagrechte Asymptote $y=0$";
  } else if (degree === 0) {
    asymptote = "waagrechte Asymptote $y=1$";
  } else if (degree === 1) {
    const zeroSum = zeros.reduce((sum, zero, index) => sum + zero * zeroExponents[index], 0);
    const poleSum = poles.reduce((sum, pole, index) => sum + pole * poleExponents[index], 0);
    asymptote = `schiefe Asymptote $y=${semester7Sum([[1, "x"], [poleSum - zeroSum, ""]])}$`;
  } else {
    asymptote = `keine waagrechte oder schiefe Asymptote; für $x\\to\\pm\\infty$ verhält sich $f$ wie $y=x^{${degree}}$`;
  }

  const sortedPoles = [...poles].sort((x, y) => x - y);
  const exercise = `Bestimmen Sie den Definitionsbereich und die Nullstellen der Funktion $f(x)=\\frac{${numerator}}{${denominator}}$.`;
  const result = [
    `$\\mathbb{D}=\\mathbb{R}\\setminus\\{${sortedPoles.join(",")}\\}$`,
    `Polstellen: ${poles.map((pole, index) => `$x=${pole}$ (Grad ${roman[poleExponents[index]]})`).join(", ")}`,
    `Nullstellen: ${zeros.map((zero, index) => `$(${zero}|0)$ (Grad ${roman[zeroExponents[index]]})`).join(", ")}`,
    `Asymptote: ${asymptote}`
  ].join("\n");
  return [exercise, result];
}

function generateSemester7SlopePosition() {
  // Teil 1: Polynom dritten Grades, f'(x) = target hat die Lösungen x0 und b/a.
  const target = pick([1 / 2, 1, 1 / 4, 1 / 8, 1 / 5, -1 / 2, -1 / 5, -1 / 4, -1, 2, -2]);
  const x0 = randomInt(-4, 4);
  const a = randomNonzero(-2, 2);
  let b = x0 * a;
  while (b / a === x0) b = randomInt(-2, 2);
  const c = randomInt(-5, 5);
  const linear = b * x0 + target;
  const polynomial = semester7Sum([[a / 3, "x^{3}"], [-(a * x0 + b) / 2, "x^{2}"], [linear, "x"], [c, ""]]);
  const derivative = semester7Sum([[a, "x^{2}"], [-(a * x0 + b), "x"], [linear, ""]]);
  const reduced = semester7Sum([[a, "x^{2}"], [-(a * x0 + b), "x"], [b * x0, ""]]);
  const secondSolution = semester7Fraction(b, a);

  // Teil 2: gebrochenrationale Funktion (px+q)/(rx+s) mit f'(x) = m.
  let p;
  let q;
  let r;
  let s;
  let numeratorDerivative;
  do {
    p = randomNonzero(-3, 3);
    q = randomInt(-5, 5);
    r = randomNonzero(-5, 5);
    s = randomInt(-5, 5);
    numeratorDerivative = p * s - q * r;
  } while (numeratorDerivative === 0);
  const m = Math.sign(numeratorDerivative) * randomInt(1, 5);
  const squareValue = numeratorDerivative / m;
  const root = Math.sqrt(squareValue);
  const x1 = (root - s) / r;
  const x2 = (-root - s) / r;
  const denominatorTerm = semester7Sum([[r, "x"], [s, ""]]);
  const rational = `\\frac{${semester7Sum([[p, "x"], [q, ""]])}}{${denominatorTerm}}`;

  const exercise = [
    `1. Bestimmen Sie die Stellen, an denen die Funktion $f(x)=${polynomial}$ die Steigung $${semester7Rational(target)}$ hat.`,
    `2. Bestimmen Sie die Stellen, an denen die Funktion $f(x)=${rational}$ die Steigung $${m}$ hat.`
  ].join("\n");
  const result = [
    `1. $f'(x)=${derivative}$. Aus $f'(x)=${semester7Rational(target)}$ folgt $${reduced}=0$, also $x_1=${x0}$ und $x_2=${secondSolution}$.`,
    `2. $f'(x)=\\frac{${numeratorDerivative}}{(${denominatorTerm})^{2}}$. Aus $f'(x)=${m}$ folgt $(${denominatorTerm})^{2}=${semester7Rational(squareValue)}$, also $x_1\\approx ${semester7Number(x1, 3)}$ und $x_2\\approx ${semester7Number(x2, 3)}$.`
  ].join("\n");
  return [exercise, result];
}

// ---------------------------------------------------------------------------
// Integralrechnung
// ---------------------------------------------------------------------------

function generateSemester7RiemannSum() {
  const xMinimum = randomInt(-2, 2);
  const xMaximum = xMinimum + randomInt(3, 5);
  const a = pick([1 / 2, 1 / 4, 1 / 8, 3 / 2, 3 / 4, 5 / 4]);
  const u = randomInt(xMinimum, xMaximum);
  const v = randomInt(1, 5);
  const intervals = randomInt(6, 12);
  const type = pick(["Untersumme", "Obersumme"]);
  const width = (xMaximum - xMinimum) / intervals;
  const evaluate = (x) => a * (x - u) ** 2 + v;

  let area = 0;
  for (let index = 0; index < intervals; index += 1) {
    const left = xMinimum + index * width;
    const right = left + width;
    const endpoints = [evaluate(left), evaluate(right)];
    let height;
    if (type === "Obersumme") height = Math.max(...endpoints);
    else height = left < u && u < right ? v : Math.min(...endpoints);
    area += height * width;
  }

  const square = u === 0 ? "x^{2}" : semester7CleanSigns(`(x-${u})^{2}`);
  const f = `f(x)=${semester7Rational(a)}${square}+${v}`;
  const exercise = `Bestimmen Sie die ${type} der Funktion $${f}$ auf dem Intervall $[${xMinimum},${xMaximum}]$. Teilen Sie das Intervall in ${intervals} gleich breite Teilintervalle auf.`;
  const heightRule = type === "Obersumme"
    ? "Für jedes Teilintervall wird der grösste Funktionswert als Rechteckshöhe verwendet."
    : "Für jedes Teilintervall wird der kleinste Funktionswert als Rechteckshöhe verwendet (enthält ein Teilintervall den Scheitel, ist dies der Scheitelwert).";
  const result = `Breite der Teilintervalle: $\\Delta x=${semester7Fraction(xMaximum - xMinimum, intervals)}$. ${heightRule}\nDie ${type} der Funktion $${f}$ beträgt $${semester7Approx(area)}$.\n\n{{riemann-graph:${a},${u},${v},${xMinimum},${xMaximum},${intervals},${type === "Obersumme" ? "upper" : "lower"}}}`;
  return [exercise, result];
}

// Monomial c·x^power with rational coefficient numerator/denominator, as {sign, body}.
function semester7Monomial(numerator, denominator, power) {
  if (denominator < 0) {
    numerator = -numerator;
    denominator = -denominator;
  }
  const divisor = gcd(numerator, denominator) || 1;
  numerator /= divisor;
  denominator /= divisor;
  const sign = numerator < 0 ? "-" : "+";
  numerator = Math.abs(numerator);

  if (power < 0) {
    const xPart = power === -1 ? "x" : `x^{${-power}}`;
    return { sign, body: `\\frac{${numerator}}{${denominator === 1 ? "" : denominator}${xPart}}` };
  }
  let xPart;
  if (power === 0.5) xPart = "\\sqrt{x}";
  else if (power === 1.5) xPart = "x^{\\frac{3}{2}}";
  else if (power === 1) xPart = "x";
  else if (power === 0) xPart = "";
  else xPart = `x^{${power}}`;
  let coefficient = denominator === 1 ? String(numerator) : `\\frac{${numerator}}{${denominator}}`;
  if (coefficient === "1" && xPart) coefficient = "";
  return { sign, body: `${coefficient}${xPart}` };
}

function semester7JoinMonomials(monomials) {
  return monomials
    .map((monomial, index) => (index === 0 && monomial.sign === "+" ? monomial.body : `${monomial.sign}${monomial.body}`))
    .join("");
}

// Three distinct power terms c·x^e with e in {-3, -2, 1/2, 1, 2, 3, 4} and their antiderivative.
function semester7PowerFunction() {
  const exponents = [-3, -2, 0.5, 1, 2, 3, 4];
  shuffle(exponents);
  const terms = exponents.slice(0, 3)
    .sort((x, y) => y - x)
    .map((exponent) => ({ coefficient: randomInt(2, 6), exponent }));

  const f = semester7JoinMonomials(terms.map(({ coefficient, exponent }) =>
    semester7Monomial(coefficient, 1, exponent)
  ));
  const antiderivative = semester7JoinMonomials(terms.map(({ coefficient, exponent }) =>
    exponent === 0.5
      ? semester7Monomial(2 * coefficient, 3, 1.5)
      : semester7Monomial(coefficient, exponent + 1, exponent + 1)
  ));
  const evaluate = (x) => terms.reduce(
    (sum, { coefficient, exponent }) => sum + coefficient / (exponent + 1) * x ** (exponent + 1),
    0
  );
  return { f, antiderivative, evaluate };
}

function generateSemester7IndefiniteIntegral() {
  const { f, antiderivative } = semester7PowerFunction();
  const exercise = `Bestimmen Sie das unbestimmte Integral.\n\n$$\\int ${f}\\,dx$$`;
  const result = `$$\\int ${f}\\,dx=${antiderivative}+C$$`;
  return [exercise, result];
}

function generateSemester7DefiniteIntegral() {
  const lower = randomInt(1, 5);
  const upper = lower + randomInt(1, 5);
  const { f, antiderivative, evaluate } = semester7PowerFunction();
  const value = evaluate(upper) - evaluate(lower);
  const exercise = `Bestimmen Sie den Wert des bestimmten Integrals.\n\n$$\\int_{${lower}}^{${upper}} ${f}\\,dx$$`;
  const result = `$$\\int_{${lower}}^{${upper}} ${f}\\,dx=\\Big[${antiderivative}\\Big]_{${lower}}^{${upper}}=F(${upper})-F(${lower})\\approx ${semester7Number(value, 3)}$$`;
  return [exercise, result];
}

function generateSemester7Antiderivative() {
  const xValue = randomInt(1, 10);
  const yValue = randomInt(-10, 10);
  const { f, antiderivative, evaluate } = semester7PowerFunction();
  const constant = yValue - evaluate(xValue);
  const exercise = `Bestimmen Sie die Stammfunktion $F(x)$ von $f(x)=${f}$, deren Graph durch den Punkt $P(${xValue}|${yValue})$ geht.`;
  const result = semester7CleanSigns(`$F(x)=${antiderivative}+${semester7Number(constant, 3)}$`);
  return [exercise, result];
}

// ---------------------------------------------------------------------------
// Stochastik
// ---------------------------------------------------------------------------

const semester7Insurances = [
  { name: "Auto", damages: [0, 500, 1500, 4000, 10000, 30000], probabilities: [70, 12, 8, 5, 3, 2] },
  { name: "Velodiebstahl", damages: [0, 300, 800, 1500, 3000, 6000], probabilities: [82, 5, 4, 4, 3, 2] },
  { name: "Wasserschaden Wohnung", damages: [0, 1000, 3000, 8000, 20000, 50000], probabilities: [85, 5, 4, 3, 2, 1] },
  { name: "Smartphone", damages: [0, 150, 300, 600, 1000, 1500], probabilities: [60, 15, 10, 8, 5, 2] },
  { name: "Reiseannullation", damages: [0, 500, 1000, 2000, 4000, 8000], probabilities: [90, 3, 2, 2, 2, 1] },
  { name: "Hagelschaden Auto", damages: [0, 800, 2000, 5000, 10000, 18000], probabilities: [78, 8, 6, 4, 3, 1] },
  { name: "Einbruch", damages: [0, 2000, 5000, 10000, 20000, 50000], probabilities: [88, 4, 3, 2, 2, 1] },
  { name: "Hundehaftpflicht", damages: [0, 200, 1000, 5000, 15000, 50000], probabilities: [75, 8, 7, 5, 3, 2] },
  { name: "Skiunfall", damages: [0, 500, 2000, 8000, 20000, 60000], probabilities: [80, 6, 5, 4, 3, 2] },
  { name: "Sturmschaden Haus", damages: [0, 1500, 5000, 15000, 40000, 100000], probabilities: [87, 4, 3, 3, 2, 1] },
  { name: "Glasbruch", damages: [0, 300, 800, 1500, 3000, 8000], probabilities: [72, 10, 7, 5, 4, 2] },
  { name: "Zahnversicherung", damages: [0, 500, 1000, 2500, 5000, 10000], probabilities: [65, 10, 8, 7, 6, 4] },
  { name: "Motorradunfall", damages: [0, 1000, 3000, 8000, 20000, 40000], probabilities: [83, 5, 4, 3, 3, 2] },
  { name: "Brandschaden", damages: [0, 5000, 20000, 50000, 100000, 300000], probabilities: [95, 1, 1, 1, 1, 1] },
  { name: "Schmuckdiebstahl", damages: [0, 1000, 3000, 8000, 15000, 40000], probabilities: [92, 2, 2, 2, 1, 1] },
  { name: "Hausrat", damages: [0, 500, 2000, 5000, 15000, 50000], probabilities: [84, 5, 4, 3, 2, 2] },
  { name: "Freizeitsportunfall", damages: [0, 1000, 4000, 12000, 30000, 80000], probabilities: [81, 6, 5, 3, 3, 2] },
  { name: "Elektronikversicherung", damages: [0, 200, 600, 1200, 2500, 5000], probabilities: [68, 10, 8, 6, 5, 3] },
  { name: "Privathaftpflicht", damages: [0, 500, 2000, 10000, 50000, 200000], probabilities: [89, 3, 3, 2, 2, 1] },
  { name: "Überschwemmung", damages: [0, 5000, 15000, 40000, 100000, 300000], probabilities: [93, 2, 1, 1, 2, 1] }
];

function generateSemester7InsuranceExpectation() {
  const insurance = pick(semester7Insurances);
  const { damages, probabilities } = insurance;
  const expectation = damages.reduce((sum, damage, index) => sum + damage * probabilities[index] / 100, 0);
  const variance = damages.reduce((sum, damage, index) => sum + (damage - expectation) ** 2 * probabilities[index] / 100, 0);

  const table = [
    `| $x_i$ | ${damages.join(" | ")} |`,
    `| --- | ${damages.map(() => "---").join(" | ")} |`,
    `| $P(X=x_i)$ | ${probabilities.map((value) => value / 100).join(" | ")} |`
  ].join("\n");
  const exercise = `Eine Versicherungspolice für ${insurance.name} hat die folgenden Schadenswerte (in Euro) und Wahrscheinlichkeiten:\n\n${table}\n\nBerechnen Sie den Erwartungswert und die Standardabweichung der Schadenssumme.`;
  const result = [
    `Erwartungswert: $E(X)=\\sum x_i\\cdot P(X=x_i)=${expectation.toFixed(2)}$ Euro`,
    `Varianz: $Var(X)=\\sum (x_i-E(X))^{2}\\cdot P(X=x_i)=${variance.toFixed(2)}$ Euro²`,
    `Standardabweichung: $\\sigma=\\sqrt{Var(X)}=${Math.sqrt(variance).toFixed(2)}$ Euro`
  ].join("\n");
  return [exercise, result];
}

// Glücksspiel: Verteilung des Reingewinns X, E(X), Var(X), σ(X) und fairer Einsatz.
// 4 oder 5 Ausgänge: 3 oder 4 Gewinnstufen (je seltener, desto höher der Gewinn) und "nichts".
// X = Auszahlung − Einsatz. Die Zahlen sind so gewählt, dass der faire Einsatz und E(X) auf
// Rappen genau aufgehen.
const semester7GameScenarios = [
  {
    // Glücksrad: Farben der Gewinnstufen, die letzte Farbe gewinnt nichts
    kinds: ["rot", "blau", "grün", "gelb"],
    nothing: "weiss",
    intro: (n, counts, prizes, stake, kinds, nothing) => {
      const sectors = [...kinds, nothing].map((kind, index) => `${counts[index]} ${counts[index] === 1 ? "ist" : "sind"} ${kind}`);
      const payouts = kinds.map((kind, index) => `bei ${kind[0].toUpperCase()}${kind.slice(1)} CHF ${prizes[index]}`);
      return `Ein Glücksrad hat ${n} gleich grosse Sektoren: ${sectors.slice(0, -1).join(", ")} und ${sectors[sectors.length - 1]}. `
        + `Ausbezahlt werden ${payouts.join(", ")}, bei ${nothing[0].toUpperCase()}${nothing.slice(1)} nichts. Ein Dreh kostet CHF ${stake}.`;
    }
  },
  {
    // Urne: Kugelfarben der Gewinnstufen, die letzte Farbe gewinnt nichts
    kinds: ["golden", "silbern", "bronzen", "grün"],
    nothing: "schwarz",
    intro: (n, counts, prizes, stake, kinds, nothing) => {
      const balls = [...kinds, nothing].map((kind, index) => `${counts[index]} ${kind}e`);
      const payouts = kinds.map((kind, index) => `für eine ${kind}e CHF ${prizes[index]}`);
      return `In einer Urne liegen ${balls.slice(0, -1).join(", ")} und ${balls[balls.length - 1]} Kugeln. `
        + `Man zieht zufällig eine Kugel. Es gibt ${payouts.join(", ")} und für eine ${nothing}e nichts. Ein Zug kostet CHF ${stake}.`;
    }
  }
];

function generateSemester7GameExpectation() {
  const money = (value) => (Number.isInteger(value) ? String(value) : value.toFixed(2));
  const parenthesize = (value) => (value < 0 ? `(${money(value)})` : money(value));
  // Pro Gewinnstufe: mögliche Anzahl (Sektoren/Kugeln) und mögliche Auszahlung, absteigend
  const tiers = [
    { counts: [1], prizes: [20, 25, 30, 40, 50] },
    { counts: [1, 2], prizes: [8, 10, 12, 15] },
    { counts: [2, 3], prizes: [3, 4, 5, 6] },
    { counts: [2, 3, 4], prizes: [1, 2] }
  ];
  const winningTiers = pick([3, 4]); // 4 oder 5 Ausgänge
  let n;
  let counts;
  let prizes;
  let stake;
  let fairStake;
  for (let attempt = 0; attempt < 1000; attempt += 1) {
    n = pick([10, 12, 16, 20, 24]);
    const winCounts = tiers.slice(0, winningTiers).map((tier) => pick(tier.counts));
    const nothing = n - winCounts.reduce((sum, count) => sum + count, 0);
    if (nothing < n / 3) continue; // "nichts" ist der häufigste Ausgang
    counts = [...winCounts, nothing];
    prizes = tiers.slice(0, winningTiers).map((tier) => pick(tier.prizes));
    const payoutTimesN = winCounts.reduce((sum, count, index) => sum + count * prizes[index], 0);
    // Fairer Einsatz = E(Auszahlung) muss auf Rappen genau sein.
    if ((payoutTimesN * 100) % n !== 0) continue;
    fairStake = payoutTimesN / n;
    // Meistens ist das Spiel günstig für den Veranstalter (Einsatz über dem fairen Einsatz).
    const options = [1, 2, 3, 4, 5, 6].filter((value) => Math.abs(value - fairStake) > 1e-9);
    const preferred = options.filter((value) => value > fairStake);
    const choices = preferred.length && Math.random() < 0.8 ? preferred : options;
    stake = pick(choices);
    break;
  }

  const scenario = pick(semester7GameScenarios);
  const kinds = scenario.kinds.slice(0, winningTiers);
  const values = [...prizes.map((prize) => prize - stake), -stake];
  const probabilities = counts.map((count) => count / n);
  const probabilityTex = counts.map((count) => semester7Fraction(count, n));
  const expectation = fairStake - stake; // exakt auf Rappen
  const expectationSquare = values.reduce((sum, value, index) => sum + value * value * probabilities[index], 0);
  const variance = expectationSquare - expectation ** 2;
  const sigma = Math.sqrt(variance);
  const approxOrEqual = (value) => (Math.abs(value * 100 - Math.round(value * 100)) < 1e-9 ? `=${money(Number(value.toFixed(2)))}` : `\\approx ${value.toFixed(2)}`);

  const exercise = [
    scenario.intro(n, counts, prizes, stake, kinds, scenario.nothing),
    "",
    "$X$ bezeichnet den Reingewinn eines Spielers (Auszahlung minus Einsatz) in CHF.",
    "a) Stellen Sie die Wahrscheinlichkeitsverteilung von $X$ als Tabelle auf.",
    "b) Berechnen Sie den Erwartungswert $E(X)$. Ist das Spiel günstig für den Veranstalter?",
    "c) Berechnen Sie die Varianz $Var(X)$ und die Standardabweichung $\\sigma(X)$.",
    "d) Bei welchem Einsatz wäre das Spiel fair?"
  ].join("\n");

  const table = [
    `| Ausgang | ${[...kinds, scenario.nothing].join(" | ")} |`,
    `| --- | ${values.map(() => "---").join(" | ")} |`,
    `| $x_i$ | ${values.map(money).join(" | ")} |`,
    `| $P(X=x_i)$ | ${probabilityTex.map((tex) => `$${tex}$`).join(" | ")} |`
  ].join("\n");
  const products = values.map((value, index) => `${parenthesize(value)}\\cdot ${probabilityTex[index]}`).join("+");
  const squares = values.map((value, index) => `${parenthesize(value)}^2\\cdot ${probabilityTex[index]}`).join("+");
  const verdict = expectation < 0
    ? `Das Spiel ist günstig für den Veranstalter: Im Mittel verliert ein Spieler CHF ${money(-expectation)} pro Spiel.`
    : `Das Spiel ist ungünstig für den Veranstalter: Im Mittel gewinnt ein Spieler CHF ${money(expectation)} pro Spiel.`;
  const payoutSum = prizes.map((prize, index) => `${prize}\\cdot ${probabilityTex[index]}`).join("+");

  const result = [
    "a)",
    "",
    table,
    "",
    `b) $E(X)=${products}=${money(expectation)}$`,
    verdict,
    "",
    `c) $E(X^2)=${squares}${approxOrEqual(expectationSquare)}$`,
    `$Var(X)=E(X^2)-E(X)^2${approxOrEqual(variance)}$, $\\sigma(X)=\\sqrt{Var(X)}\\approx ${sigma.toFixed(2)}$`,
    "",
    `d) Fair heisst $E(X)=0$, also Einsatz $=E(\\text{Auszahlung})=${payoutSum}=${money(fairStake)}$. Der faire Einsatz beträgt CHF ${money(fairStake)}.`
  ].join("\n");
  return [exercise, result];
}

// intro(size, oneIn) describes packing and defect rate; goodAcc/goodDat: "nur ..." in accusative / dative.
const semester7Packages = [
  { intro: (s, n) => `In einer Fabrik werden Glühbirnen in Packungen zu ${s} Stück verpackt. Erfahrungsgemäss ist eine von ${n} Glühbirnen defekt.`, unit: "Packung", units: "Packungen", goodAcc: "funktionierende Glühbirnen", goodDat: "funktionierenden Glühbirnen", sizes: [4, 6, 8], buyers: "Kunden" },
  { intro: (s, n) => `In einem Gemüsebetrieb werden Tomaten in Schalen zu ${s} Stück verkauft. Erfahrungsgemäss ist eine von ${n} Tomaten faul.`, unit: "Schale", units: "Schalen", goodAcc: "einwandfreie Tomaten", goodDat: "einwandfreien Tomaten", sizes: [6, 8, 10], buyers: "Kundinnen" },
  { intro: (s, n) => `Batterien werden in Blisterpackungen zu ${s} Stück verkauft. Erfahrungsgemäss ist eine von ${n} Batterien bereits beim Kauf leer.`, unit: "Packung", units: "Packungen", goodAcc: "volle Batterien", goodDat: "vollen Batterien", sizes: [4, 8, 12], buyers: "Kunden" },
  { intro: (s, n) => `Eine Gärtnerei verkauft Tulpenzwiebeln in Netzen zu ${s} Stück. Erfahrungsgemäss keimt eine von ${n} Zwiebeln nicht.`, unit: "Netz", units: "Netze", goodAcc: "keimfähige Zwiebeln", goodDat: "keimfähigen Zwiebeln", sizes: [10, 12, 15], buyers: "Hobbygärtner" },
  { intro: (s, n) => `Eine Molkerei verpackt Joghurtbecher in Kartons zu ${s} Stück. Erfahrungsgemäss ist einer von ${n} Bechern undicht.`, unit: "Karton", units: "Kartons", goodAcc: "dichte Becher", goodDat: "dichten Bechern", sizes: [4, 6, 8], buyers: "Läden" },
  { intro: (s, n) => `Weingläser werden in Kartons zu ${s} Stück geliefert. Erfahrungsgemäss kommt eines von ${n} Gläsern zerbrochen an.`, unit: "Karton", units: "Kartons", goodAcc: "heile Gläser", goodDat: "heilen Gläsern", sizes: [6, 12], buyers: "Restaurants" },
  { intro: (s, n) => `Ein Obsthof verkauft Äpfel in Tüten zu ${s} Stück. Erfahrungsgemäss ist einer von ${n} Äpfeln wurmstichig.`, unit: "Tüte", units: "Tüten", goodAcc: "einwandfreie Äpfel", goodDat: "einwandfreien Äpfeln", sizes: [6, 8, 10], buyers: "Kunden" },
  { intro: (s, n) => `Feuerwerksraketen werden in Sets zu ${s} Stück verkauft. Erfahrungsgemäss ist eine von ${n} Raketen ein Blindgänger.`, unit: "Set", units: "Sets", goodAcc: "funktionierende Raketen", goodDat: "funktionierenden Raketen", sizes: [5, 10, 15], buyers: "Kunden" },
  { intro: (s, n) => `Kerzen werden in Packungen zu ${s} Stück verkauft. Erfahrungsgemäss ist eine von ${n} Kerzen gebrochen.`, unit: "Packung", units: "Packungen", goodAcc: "unbeschädigte Kerzen", goodDat: "unbeschädigten Kerzen", sizes: [4, 10, 12], buyers: "Kundinnen" },
  { intro: (s, n) => `Eine Bäckerei verkauft Gipfeli in Tüten zu ${s} Stück. Erfahrungsgemäss ist eines von ${n} Gipfeli verbrannt.`, unit: "Tüte", units: "Tüten", goodAcc: "einwandfreie Gipfeli", goodDat: "einwandfreien Gipfeli", sizes: [5, 6, 8], buyers: "Kunden" }
];

function semester7Binomial(n, k) {
  let result = 1;
  for (let i = 1; i <= k; i += 1) result = result * (n - k + i) / i;
  return Math.round(result);
}

function generateSemester7PackageBinomial() {
  const product = pick(semester7Packages);
  const size = pick(product.sizes);
  const oneIn = pick([8, 10, 12, 15, 20, 25]);
  const packages = randomInt(8, 15);
  const k = randomInt(2, Math.min(5, packages - 2));
  const q = 1 / oneIn;
  const p = (1 - q) ** size;
  const coefficient = semester7Binomial(packages, k);
  const probB = coefficient * p ** k * (1 - p) ** (packages - k);
  const article = { Packung: "eine", Schale: "eine", Tüte: "eine", Netz: "ein", Set: "ein", Karton: "ein" }[product.unit];
  const articleAccUnit = product.unit === "Karton" ? "einen" : article;

  const exercise = [
    product.intro(size, oneIn),
    "",
    `a) Mit welcher Wahrscheinlichkeit enthält ${article} ${product.unit} nur ${product.goodAcc}?`,
    `b) ${packages} ${product.units} werden an ${packages} ${product.buyers} verkauft. Mit welcher Wahrscheinlichkeit erhalten genau ${k} ${product.buyers} je ${articleAccUnit} ${product.unit} mit nur ${product.goodDat}?`
  ].join("\n");
  const result = [
    `a) $p=\\left(1-\\frac{1}{${oneIn}}\\right)^{${size}}=\\left(\\frac{${oneIn - 1}}{${oneIn}}\\right)^{${size}}\\approx ${p.toFixed(4)}$`,
    `b) $P(X=${k})=\\binom{${packages}}{${k}}\\cdot ${p.toFixed(4)}^{${k}}\\cdot ${(1 - p).toFixed(4)}^{${packages - k}}=${coefficient}\\cdot ${p.toFixed(4)}^{${k}}\\cdot ${(1 - p).toFixed(4)}^{${packages - k}}\\approx ${probB.toFixed(4)}$`
  ].join("\n");
  return [exercise, result];
}

// ---------------------------------------------------------------------------
// Vektoralgebra
// ---------------------------------------------------------------------------

function generateSemester7VectorCombination() {
  const a = semester7RandomVector();
  const b = semester7RandomVector();
  const m = randomInt(1, 5);
  const n = randomInt(1, 6);
  const combination = semester7Vector.add(semester7Vector.scale(a, m), semester7Vector.scale(b, -n));
  const exercise = `Gegeben sind die Vektoren $\\vec{a}=${semester7Column(a)}$ und $\\vec{b}=${semester7Column(b)}$. Bestimmen Sie $${m}\\vec{a}-${n}\\vec{b}$.`;
  const result = `$${m}\\vec{a}-${n}\\vec{b}=${semester7Column(combination)}$`;
  return [exercise, result];
}

function generateSemester7VectorMagnitude() {
  const a = semester7RandomVector();
  const b = semester7RandomVector();
  const m = randomInt(1, 5);
  const n = randomInt(1, 6);
  const combination = semester7Vector.add(semester7Vector.scale(a, m), semester7Vector.scale(b, -n));
  const exercise = `Gegeben sind die Vektoren $\\vec{a}=${semester7Column(a)}$ und $\\vec{b}=${semester7Column(b)}$. Bestimmen Sie den Betrag von $${m}\\vec{a}-${n}\\vec{b}$.`;
  const result = `$${m}\\vec{a}-${n}\\vec{b}=${semester7Column(combination)}$, $|${m}\\vec{a}-${n}\\vec{b}|=${semester7VectorLength(combination)}$`;
  return [exercise, result];
}

function generateSemester7VectorDecomposition() {
  const random2d = () => {
    let vector;
    do {
      vector = [randomInt(-10, 10), randomInt(-10, 10)];
    } while (vector[0] === 0 && vector[1] === 0);
    return vector;
  };
  const a = random2d();
  let b;
  do {
    b = random2d();
  } while (a[0] * b[1] - a[1] * b[0] === 0);
  const n = randomNonzero(-10, 10);
  const m = randomNonzero(-10, 10);
  const r = [n * a[0] + m * b[0], n * a[1] + m * b[1]];
  const exercise = `Zerlegen Sie den Vektor $\\vec{r}=${semester7Column(r)}$ in die beiden Richtungen $\\vec{a}=${semester7Column(a)}$ und $\\vec{b}=${semester7Column(b)}$.`;
  const result = semester7CleanSigns(`$\\vec{r}=${n}\\vec{a}+${m}\\vec{b}$`);
  return [exercise, result];
}

function generateSemester7DotProductAngle() {
  const n = randomInt(5, 15);
  const s = randomInt(1, n - 1);
  const theta = Math.acos(s / n) * 180 / Math.PI;
  const exercise = `Bestimmen Sie den Winkel $\\theta$ zwischen den Vektoren $\\vec{a}$ und $\\vec{b}$ mit $\\vec{a}\\cdot(\\vec{a}-${n}\\vec{b})=0$ und $(\\vec{a}-${s}\\vec{b})\\cdot(\\vec{a}+${s}\\vec{b})=0$.`;
  const result = `Aus der zweiten Gleichung folgt $|\\vec{a}|^{2}=${s * s}|\\vec{b}|^{2}$, also $|\\vec{a}|=${s}|\\vec{b}|$. Aus der ersten folgt $\\vec{a}\\cdot\\vec{b}=\\frac{|\\vec{a}|^{2}}{${n}}$. Damit ist $\\cos(\\theta)=\\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}|\\cdot|\\vec{b}|}=\\frac{${s}}{${n}}$ und $\\theta\\approx ${theta.toFixed(2)}^\\circ$.`;
  return [exercise, result];
}

function generateSemester7DotProductBasics() {
  const a = semester7RandomVector();
  const b = semester7RandomVector();
  const angle = semester7Vector.angle(a, b);
  const exercise = `Bestimmen Sie den Winkel zwischen $\\vec{a}=${semester7Column(a)}$ und $\\vec{b}=${semester7Column(b)}$.`;
  const result = `$|\\vec{a}|=${semester7VectorLength(a)}$, $|\\vec{b}|=${semester7VectorLength(b)}$, $\\vec{a}\\cdot\\vec{b}=${semester7Vector.dot(a, b)}$, $\\alpha\\approx ${angle.toFixed(2)}^\\circ$`;
  return [exercise, result];
}

// Quader ABCDEFGH mit zwei Vektoren von einem gemeinsamen Anfangspunkt; Grafik und Punktnamen aus vektor3d.js
function generateSemester7BoxVectors() {
  // Gerade Kantenlängen, damit auch alle Kanten- und Flächenmittelpunkte ganzzahlige Koordinaten haben
  let size;
  do {
    size = [pick([2, 4, 6, 8]), pick([2, 4, 6, 8]), pick([2, 4, 6])];
  } while (new Set(size).size === 1);
  const points = vector3dNamedPoints(size);
  const names = Object.keys(points);
  const vertices = names.filter((name) => vector3dVertexNames.includes(name));
  const midpoints = names.filter((name) => !vector3dVertexNames.includes(name));
  // Je etwa zur Hälfte Ecken und Mittelpunkte
  const pickPoint = () => pick(Math.random() < 0.5 ? vertices : midpoints);

  let start;
  let end1;
  let end2;
  let u;
  let v;
  do {
    [start, end1, end2] = [pickPoint(), pickPoint(), pickPoint()];
    u = semester7Vector.sub(points[end1], points[start]);
    v = semester7Vector.sub(points[end2], points[start]);
  } while (new Set([start, end1, end2]).size < 3 || semester7Vector.collinear(u, v));

  const tex = vector3dTexName;
  const nameU = `\\vec{${tex(start)}${tex(end1)}}`;
  const nameV = `\\vec{${tex(start)}${tex(end2)}}`;
  const describe = (name) => {
    if (name === "M") return "$M$ ist der Mittelpunkt des Quaders.";
    const subscript = name.split("_")[1];
    return subscript.length === 2
      ? `$${tex(name)}$ ist die Mitte der Kante $${subscript}$.`
      : `$${tex(name)}$ ist der Mittelpunkt der Seitenfläche $${subscript}$.`;
  };
  const descriptions = [...new Set([start, end1, end2])].filter((name) => midpoints.includes(name)).map(describe);

  const exercise = [
    `Der Quader $ABCDEFGH$ hat die Ecke $A$ im Ursprung und die Kantenlängen $\\overline{AB}=${size[0]}$ ($x$-Richtung), $\\overline{AD}=${size[1]}$ ($y$-Richtung) und $\\overline{AE}=${size[2]}$ ($z$-Richtung). ${descriptions.join(" ")}`.trim(),
    "",
    `{{box-vectors:${size.join(",")};${start};${end1};${end2}}}`,
    "",
    `a) Bestimmen Sie die Koordinaten der Punkte $${tex(start)}$, $${tex(end1)}$ und $${tex(end2)}$ sowie die Vektoren $${nameU}$ und $${nameV}$.`,
    "b) Berechnen Sie die Längen der beiden Vektoren.",
    `c) Berechnen Sie den Winkel $\\varphi$ zwischen $${nameU}$ und $${nameV}$.`
  ].join("\n");

  const dot = semester7Vector.dot(u, v);
  const cosine = dot / (semester7Vector.length(u) * semester7Vector.length(v));
  const angle = semester7Vector.angle(u, v);
  const exactLength = (vector) => semester7SqrtLatex(semester7Vector.dot(vector, vector));
  const result = [
    `a) $${semester7Point(tex(start), points[start])}$, $${semester7Point(tex(end1), points[end1])}$, $${semester7Point(tex(end2), points[end2])}$; $${nameU}=${semester7Column(u)}$, $${nameV}=${semester7Column(v)}$`,
    `b) $|${nameU}|=${semester7VectorLength(u)}$, $|${nameV}|=${semester7VectorLength(v)}$`,
    `c) $\\cos(\\varphi)=\\frac{${nameU}\\cdot ${nameV}}{|${nameU}|\\cdot|${nameV}|}=\\frac{${dot}}{${exactLength(u)}\\cdot ${exactLength(v)}}${dot === 0 ? "=0" : `\\approx ${semester7Number(cosine, 4)}`}$, also $\\varphi${dot === 0 ? "=90" : `\\approx ${angle.toFixed(2)}`}^\\circ$`
  ].join("\n");
  return [exercise, result];
}

function generateSemester7CrossProduct() {
  const u = semester7RandomVector();
  const v = semester7RandomVector();
  const exercise = `Bestimmen Sie das Vektorprodukt $${semester7Column(u)}\\times ${semester7Column(v)}$.`;
  const result = `$\\vec{u}\\times\\vec{v}=${semester7Column(semester7Vector.cross(u, v))}$`;
  return [exercise, result];
}

function generateSemester7Parallelogram() {
  const A = semester7RandomVector();
  const v = semester7RandomVector();
  const u = semester7RandomNonCollinear(v);
  const B = semester7Vector.add(A, u);
  const D = semester7Vector.add(A, v);
  const C = semester7Vector.add(D, u);
  const angle = semester7Vector.angle(u, v);
  const cross = semester7Vector.cross(u, v);
  const exercise = `Die drei Punkte $${semester7Point("A", A)}$, $${semester7Point("B", B)}$ und $${semester7Point("D", D)}$ sind Eckpunkte des Parallelogramms $ABCD$. Bestimmen Sie den Punkt $C$ und die Fläche des Parallelogramms.`;
  const result = `Wegen $\\vec{BC}=\\vec{AD}=${semester7Column(v)}$ ist $${semester7Point("C", C)}$. Der Winkel ist $\\angle BAD\\approx ${angle.toFixed(2)}^\\circ$. Mit $\\vec{AB}\\times\\vec{AD}=${semester7Column(cross)}$ ist die Fläche $A=|\\vec{AB}\\times\\vec{AD}|=${semester7VectorLength(cross)}$.`;
  return [exercise, result];
}

function generateSemester7TriangleAngle() {
  let A;
  let B;
  let C;
  do {
    A = semester7RandomVector();
    B = semester7RandomVector();
    C = semester7RandomVector();
  } while (semester7Vector.collinear(semester7Vector.sub(A, B), semester7Vector.sub(C, B)));
  const BA = semester7Vector.sub(A, B);
  const BC = semester7Vector.sub(C, B);
  const angle = semester7Vector.angle(BA, BC);
  const exercise = `Skizzieren Sie das Dreieck $ABC$ mit $${semester7Point("A", A)}$, $${semester7Point("B", B)}$ und $${semester7Point("C", C)}$. Bestimmen Sie den Winkel $\\angle ABC$.`;
  const result = `$\\vec{BA}=${semester7Column(BA)}$, $\\vec{BC}=${semester7Column(BC)}$, $\\angle ABC\\approx ${angle.toFixed(2)}^\\circ$`;
  return [exercise, result];
}

function generateSemester7AngleBisector() {
  const n = randomInt(2, 10);
  const B = semester7RandomVector();
  const u = semester7RandomVector();
  const v = semester7RandomNonCollinear(u);
  const A = semester7Vector.add(B, u);
  const C = semester7Vector.add(B, v);
  const w = semester7Vector.add(
    semester7Vector.scale(u, semester7Vector.length(v)),
    semester7Vector.scale(v, semester7Vector.length(u))
  );
  const wLength = semester7Vector.length(w);
  const P = semester7Vector.add(B, semester7Vector.scale(w, n / wLength));
  const exercise = `Bestimmen Sie die Koordinaten des Punktes $P$, der auf der Winkelhalbierenden des Winkels $\\angle ABC$ liegt und den Abstand ${n} von $B$ hat.\n$${semester7Point("A", A)}$, $${semester7Point("B", B)}$, $${semester7Point("C", C)}$`;
  const result = [
    `Mit $\\vec{u}=\\vec{BA}=${semester7Column(u)}$ und $\\vec{v}=\\vec{BC}=${semester7Column(v)}$ ist $|\\vec{u}|=${semester7VectorLength(u)}$ und $|\\vec{v}|=${semester7VectorLength(v)}$.`,
    `Richtungsvektor der Winkelhalbierenden: $\\vec{w}=|\\vec{v}|\\cdot\\vec{u}+|\\vec{u}|\\cdot\\vec{v}\\approx ${semester7Column(w)}$ mit $|\\vec{w}|\\approx ${wLength.toFixed(3)}$.`,
    `$\\vec{OP}=\\vec{OB}+\\frac{${n}}{|\\vec{w}|}\\cdot\\vec{w}$, also $${semester7Point("P", P)}$ (gerundet).`
  ].join("\n");
  return [exercise, result];
}

// ---------------------------------------------------------------------------
// Vektorgeometrie
// ---------------------------------------------------------------------------

function generateSemester7SkewLines() {
  const n = semester7BaseVector();
  const u = semester7RandomPerpendicular(n);
  let v;
  do {
    v = semester7RandomPerpendicular(n);
  } while (semester7Vector.collinear(u, v));

  const F1 = [randomInt(-10, 10), randomInt(-10, 10), randomInt(-10, 10)];
  const distanceFactor = randomInt(1, 3);
  const F2 = semester7Vector.add(F1, semester7Vector.scale(n, distanceFactor));
  const A = semester7Vector.sub(F1, semester7Vector.scale(u, randomInt(2, 3)));
  const t0 = randomInt(2, 9);
  const B = semester7Vector.sub(F2, semester7Vector.scale(v, t0));
  const D = semester7Vector.dot(n, F1);
  const foot = semester7Vector.sub(B, semester7Vector.scale(n, distanceFactor));
  const nLength = semester7Vector.length(n);

  const exercise = `Gegeben sind die Geraden $${semester7Line("g", B, v, "t")}$ und $${semester7Line("h", A, u, "s")}$. Zeigen Sie, dass die Geraden windschief zueinander sind, und bestimmen Sie den minimalen Abstand der Geraden.`;
  const result = [
    "Die Richtungsvektoren sind nicht kollinear und das Gleichungssystem $g=h$ hat keine Lösung, also sind die Geraden windschief.",
    `Das Vektorprodukt der Richtungsvektoren ist $${semester7Column(semester7Vector.cross(v, u))}$, also ist $\\vec{n}=${semester7Column(n)}$ ein Normalenvektor.`,
    `Die Hilfsebene durch $h$, parallel zu $g$, lautet $${semester7Plane("E", n, D)}$.`,
    `Die Hilfsgerade durch $B$ senkrecht zu $E$ ist $${semester7Line("l", B, n, "t")}$. Sie durchstösst $E$ für $t=${-distanceFactor}$ im Punkt $${semester7Point("F", foot)}$.`,
    `Abstand: $d=${distanceFactor}\\cdot|\\vec{n}|=${distanceFactor}\\cdot ${semester7Number(nLength)}=${semester7Number(distanceFactor * nLength)}$`
  ].join("\n");
  return [exercise, result];
}

function generateSemester7PointReflection() {
  const F = [randomInt(-9, 9), randomInt(-9, 9), randomInt(-9, 9)];
  const n = semester7BaseVector();
  const D = semester7Vector.dot(n, F);
  const t = pick([-3, -2, -1, 1, 2, 3, 4]);
  const A = semester7Vector.add(F, semester7Vector.scale(n, t));
  const mirrored = semester7Vector.sub(F, semester7Vector.scale(n, t));
  const exercise = `Spiegeln Sie den Punkt $${semester7Point("A", A)}$ an der Ebene $${semester7Plane("E", n, D)}$.`;
  const result = `Mit der Hilfsgeraden $${semester7Line("h", A, n, "t")}$ erhält man durch Einsetzen in die Ebene $E$ den Wert $t=${-t}$ und damit den Durchstosspunkt $${semester7Point("F", F)}$.\nVerdoppelt man den t-Wert ($t=${-2 * t}$), erhält man den Spiegelpunkt $${semester7Point("A'", mirrored)}$.`;
  return [exercise, result];
}

function generateSemester7LineIntersection() {
  const F = semester7RandomVector();
  const u = semester7RandomVector();
  const v = semester7RandomNonCollinear(u);
  const t0 = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  const s0 = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  const A = semester7Vector.sub(F, semester7Vector.scale(v, t0));
  const B = semester7Vector.sub(F, semester7Vector.scale(u, s0));
  let angle = semester7Vector.angle(u, v);
  if (angle > 90) angle = 180 - angle;
  const exercise = `Bestimmen Sie den Schnittpunkt und den Schnittwinkel der Geraden $${semester7Line("g", A, v, "t")}$ und $${semester7Line("h", B, u, "s")}$.`;
  const result = `Schnittpunkt (für $t=${t0}$, $s=${s0}$): $${semester7Point("S", F)}$, Schnittwinkel: $\\varphi\\approx ${angle.toFixed(2)}^\\circ$`;
  return [exercise, result];
}

function generateSemester7PointLineDistance() {
  const n = semester7BaseVector();
  const P = semester7RandomVector();
  const v = semester7RandomPerpendicular(n);
  const s = randomInt(2, 7);
  const F = semester7Vector.add(P, semester7Vector.scale(n, s));
  const t = randomInt(-9, -2);
  const B = semester7Vector.add(F, semester7Vector.scale(v, t));
  const A = semester7Vector.add(F, semester7Vector.scale(v, t + 1));
  const AB = semester7Vector.sub(B, A);
  const distance = s * semester7Vector.length(n);
  const exercise = `Gegeben sind die Punkte $${semester7Point("A", A)}$ und $${semester7Point("B", B)}$. Bestimmen Sie die Gerade $g$ durch $A$ und $B$ sowie den Abstand des Punktes $${semester7Point("P", P)}$ von $g$.`;
  const result = `$${semester7Line("g", A, AB, "t")}$. Der Punkt auf $g$ mit dem kleinsten Abstand zu $P$ ist der Fusspunkt $${semester7Point("F", F)}$ (für $t=${t + 1}$). Der Abstand beträgt $d=|\\vec{PF}|=${semester7Number(distance)}$.`;
  return [exercise, result];
}

function generateSemester7PiercingPoint() {
  let n = semester7BaseVector();
  const F = semester7RandomVector();
  let D = semester7Vector.dot(n, F);
  const divisor = gcd(gcd(gcd(n[0], n[1]), n[2]), D) || 1;
  n = n.map((value) => value / divisor);
  D /= divisor;
  let v;
  do {
    v = semester7RandomVector();
  } while (semester7Vector.dot(n, v) === 0);
  const t = randomInt(2, 9);
  const A = semester7Vector.sub(F, semester7Vector.scale(v, t));
  const exercise = `Gegeben sind die Gerade $${semester7Line("g", A, v, "t")}$ und die Ebene $${semester7Plane("E", n, D)}$. Bestimmen Sie den Durchstosspunkt der Geraden durch die Ebene.`;
  const result = `Einsetzen der Geraden in die Ebenengleichung ergibt $t=${t}$. Durchstosspunkt: $${semester7Point("F", F)}$`;
  return [exercise, result];
}

function generateSemester7LineTracePoints() {
  const P = semester7RandomVector();
  const d = semester7RandomVector();
  const planes = ["yz", "xz", "xy"];
  const coordinateNames = ["x", "y", "z"];
  const parts = [];
  for (let index = 0; index < 3; index += 1) {
    if (d[index] === 0) {
      parts.push(P[index] === 0
        ? `Die Gerade liegt in der ${planes[index]}-Ebene.`
        : `Die Gerade ist parallel zur ${planes[index]}-Ebene und hat mit ihr keinen Spurpunkt.`);
      continue;
    }
    const point = P.map((value, coordinate) => semester7Fraction(value * d[index] - P[index] * d[coordinate], d[index]));
    parts.push(`${coordinateNames[index]}-Koordinate $=0$: $t=${semester7Fraction(-P[index], d[index])}$, $S_{${planes[index]}}(${point.join("|")})$`);
  }
  const exercise = `Bestimmen Sie die Spurpunkte der Geraden $${semester7Line("g", P, d, "t")}$.`;
  const result = `Man setzt jeweils eine Koordinate der Geraden gleich 0, löst nach $t$ auf und setzt $t$ in die Geradengleichung ein.\n${parts.join("\n")}`;
  return [exercise, result];
}

function generateSemester7PlaneTracePoints() {
  const A = semester7RandomVector();
  const n = semester7RandomVector();
  const D = semester7Vector.dot(n, A);
  const axes = ["x", "y", "z"];
  const parts = axes.map((axis, index) => {
    if (n[index] === 0) return `Die Ebene ist parallel zur ${axis}-Achse und hat keinen Spurpunkt auf ihr.`;
    const point = [0, 0, 0].map((_, coordinate) => (coordinate === index ? semester7Fraction(D, n[index]) : "0"));
    return `$S_{${axis}}(${point.join("|")})$`;
  });
  const exercise = `Bestimmen Sie die Spurpunkte (Schnittpunkte mit den Koordinatenachsen) der Ebene $${semester7Plane("E", n, D)}$.`;
  const result = `Man setzt jeweils zwei der drei Koordinaten gleich 0.\n${parts.join("\n")}`;
  return [exercise, result];
}

const semester7Exercises = [
  { id: "generate_kurvendiskussion_exp", topic: "Anwendungen Differentialrechnungen", label: "Kurvendiskussion einer Exponentialfunktion", generate: generateSemester7CurveSketchExp },
  { id: "generate_ableitung_tangente", topic: "Grundlagen Differentialrechnungen", label: "Tangentengleichungen", generate: generateSemester7Tangent },
  { id: "steigung_bestimmen", topic: "Grundlagen Differentialrechnungen", label: "Stellen mit gegebener Steigung", generate: generateSemester7SlopePosition },
  { id: "gebrochenrational_definitionsbereich", topic: "Ausbau Differentialrechnung", label: "Definitionsbereich und Nullstellen", generate: generateSemester7RationalDomain },
  { id: "riemannsumme", topic: "Integralrechnung", label: "Ober- und Untersummen", generate: generateSemester7RiemannSum },
  { id: "generate_stammfunktion", topic: "Integralrechnung", label: "Stammfunktion durch einen Punkt", generate: generateSemester7Antiderivative },
  { id: "generate_bestimmtes_integral", topic: "Integralrechnung", label: "Bestimmtes Integral", generate: generateSemester7DefiniteIntegral },
  { id: "generate_unbestimmtes_integral", topic: "Integralrechnung", label: "Unbestimmtes Integral", generate: generateSemester7IndefiniteIntegral },
  { id: "erwartungswert_versicherung", topic: "Stochastik", label: "Erwartungswert einer Versicherung", generate: generateSemester7InsuranceExpectation },
  { id: "gluecksspiel_erwartungswert", topic: "Stochastik", label: "Glücksspiel: Erwartungswert, Varianz, fairer Einsatz", generate: generateSemester7GameExpectation },
  { id: "binomial_verpackung", topic: "Stochastik", label: "Binomialverteilung: einwandfreie Packungen", generate: generateSemester7PackageBinomial },
  { id: "vektoren", topic: "Vektoralgebra", label: "Linearkombination von Vektoren", generate: generateSemester7VectorCombination },
  { id: "aufgabe_parallelogram", topic: "Vektoralgebra", label: "Parallelogramm", generate: generateSemester7Parallelogram },
  { id: "aufgabe_betrag", topic: "Vektoralgebra", label: "Betrag eines Vektors", generate: generateSemester7VectorMagnitude },
  { id: "aufgabe_vektor_zerlegen", topic: "Vektoralgebra", label: "Vektor zerlegen (2D)", generate: generateSemester7VectorDecomposition },
  { id: "skalarprodukt_winkel", topic: "Vektoralgebra", label: "Winkel aus Skalarprodukt-Gleichungen", generate: generateSemester7DotProductAngle },
  { id: "dreiecke_zeichnen", topic: "Vektoralgebra", label: "Dreieck skizzieren und Winkel bestimmen", generate: generateSemester7TriangleAngle, image: { src: "images/koordinaten3d.png", alt: "Dreidimensionales Koordinatensystem" } },
  { id: "aufgabe_vektorprodukt", topic: "Vektoralgebra", label: "Vektorprodukt", generate: generateSemester7CrossProduct },
  { id: "skalarprodukt_basics", topic: "Vektoralgebra", label: "Winkel zwischen zwei Vektoren", generate: generateSemester7DotProductBasics },
  { id: "vektoren_im_quader", topic: "Vektoralgebra", label: "Vektoren im Quader (Längen und Winkel)", generate: generateSemester7BoxVectors },
  { id: "winkelhalbierende", topic: "Vektoralgebra", label: "Punkt auf der Winkelhalbierenden", generate: generateSemester7AngleBisector },
  { id: "aufgabe_spurpunkte_geraden", topic: "Vektorgeometrie", label: "Spurpunkte einer Geraden", generate: generateSemester7LineTracePoints },
  { id: "aufgabe_spurpunkte_ebenen", topic: "Vektorgeometrie", label: "Spurpunkte einer Ebene", generate: generateSemester7PlaneTracePoints },
  { id: "aufgabe_abstand_gerade_punkt", topic: "Vektorgeometrie", label: "Abstand Punkt–Gerade", generate: generateSemester7PointLineDistance },
  { id: "aufgabe_schnittpunkt", topic: "Vektorgeometrie", label: "Schnittpunkt und Schnittwinkel zweier Geraden", generate: generateSemester7LineIntersection },
  { id: "aufgabe_windschief", topic: "Vektorgeometrie", label: "Abstand windschiefer Geraden", generate: generateSemester7SkewLines },
  { id: "aufgabe_punktspiegeln", topic: "Vektorgeometrie", label: "Punkt an einer Ebene spiegeln", generate: generateSemester7PointReflection },
  { id: "aufgabe_durchstosspunkt", topic: "Vektorgeometrie", label: "Durchstosspunkt Gerade–Ebene", generate: generateSemester7PiercingPoint }
];
