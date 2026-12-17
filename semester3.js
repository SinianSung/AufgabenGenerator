"use strict";

function generateKreisaufgaben() {
  const header = "\n\n| $r$   | $\\alpha$   | $U$   | $A$   | $U_{\\alpha}$   | $A_{\\alpha}$  |\n";
  const divider = "|:---:|:---:|:---:|:---:|:---:|:---:|\n";
  let exercise = `Lösen Sie die Aufgaben zeilenweise: ${header}${divider}`;
  let result = `${header}${divider}`;

  for (let i = 0; i < 9; i += 1) {
    const radius = randomInt(1, 20);
    const alpha = pick(Array.from({ length: 18 }, (_, index) => 15 * (index + 1)));
    const divisor = gcd(alpha, 360);
    const z = alpha / divisor;
    const n = 360 / divisor;
    const circumference = `${2 * radius}\\pi`;
    const area = `${radius ** 2}\\pi`;
    const uNumerator = Math.trunc((2 * radius * z) / gcd(2 * radius * z, n));
    const uDenominator = n / gcd(2 * radius * z, n);
    const aNumerator = Math.trunc((z * radius ** 2) / gcd(z * radius ** 2, n));
    const aDenominator = n / gcd(z * radius ** 2, n);
    const arcLength = uDenominator === 1 ? `${uNumerator}\\pi` : `\\frac{${uNumerator}}{${uDenominator}}\\pi`;
    const sectorArea = aDenominator === 1 ? `${aNumerator}\\pi` : `\\frac{${aNumerator}}{${aDenominator}}\\pi`;

    result += `| ${radius} | ${alpha}°   | $${circumference}$   | $${area}$  |$${arcLength}$  | $${sectorArea}$  |\n`;
    const cases = [
      `| ${radius} | ${alpha}°   |   |   |  |   |\n`,
      `| ${radius} |  |   |   |  | $${sectorArea}$ |\n`,
      `| ${radius} |  |   |   | $${arcLength}$  |   |\n`,
      `|  | ${alpha}° |   |   | $${arcLength}$  |   |\n`,
      `|  | ${alpha}° |   |   |  | $${sectorArea}$  |\n`,
      `|  |  |   | $${area}$ |  | $${sectorArea}$  |\n`,
      `|  |  |   | $${area}$ | $${arcLength}$  |  |\n`,
      `|  | | $${circumference}$ |   |  $${arcLength}$  |  |\n`,
      `|  | | $${circumference}$ |  |  |  $${sectorArea}$  |\n`,
      `|  |  |   |   | $${arcLength}$ | $${sectorArea}$  |\n`
    ];
    exercise += cases[i];
  }

  return [exercise, result];
}

function generateWurzelgleichungen() {
  let a = randomNonzero(-10, 10);
  const b = randomNonzero(-10, 10);
  let c = randomNonzero(-10, 10);
  let exercise;
  let domain;
  let result;

  if (Math.random() > 0.2) {
    exercise = a < 0
      ? `$\\sqrt{${b}-${Math.abs(a)} \\cdot x} = x+${c}$`
      : `$\\sqrt{${a} \\cdot x+${b}} = x+${c}$`;
    exercise = cleanSigns(exercise);
    domain = domainForLinearRadicand(a, b);
    const discriminant = (2 * c - a) ** 2 - 4 * (c * c - b);
    result = `$\\mathbb{D}$ = ${domain}, `;

    if (discriminant > 0) {
      const x1 = (-(2 * c - a) + Math.sqrt(discriminant)) / 2;
      const x2 = (-(2 * c - a) - Math.sqrt(discriminant)) / 2;
      if (a * x1 + b >= 0) {
        result += `$x=\\frac{${-(2 * c - a)}+\\sqrt{${discriminant}}}{2}=${fixed(x1, 3)}$, `;
      }
      if (a * x2 + b >= 0) {
        result += `$x=\\frac{${-(2 * c - a)}-\\sqrt{${discriminant}}}{2}=${fixed(x2, 3)}$, `;
      }
    } else if (discriminant === 0) {
      const x1 = (-(2 * c - a)) / 2;
      if (a * x1 + b >= 0) result += `$x=${simplifyFraction(-(2 * c - a), 2)}$`;
      else result += "keine Lösung,";
    } else {
      result += "keine Lösung,";
    }
  } else {
    c = Math.abs(c);
    exercise = a < 0
      ? `$\\sqrt{${b}-${Math.abs(a)} \\cdot x} = ${Math.abs(c)}$`
      : `$\\sqrt{${a} \\cdot x+${b}} = ${c}$`;
    exercise = cleanSigns(exercise);
    domain = domainForLinearRadicand(a, b);
    const x1 = (c ** 2 - b) / a;
    result = `$\\mathbb{D}$ = ${domain}, `;
    if (a * x1 + b >= 0) {
      result += `$x=${simplifyFraction(c ** 2 - b, a)} =${fixed(x1, 3)}$`;
    } else {
      result += "keine Lösung,";
    }
  }

  return [exercise, result];
}

function lineareSubstitutionGleichungen() {
  const a = randomNonzero(-5, 5);
  const b = randomNonzero(-10, 10);
  const c = randomInt(-10, 10);
  const discriminant = b ** 2 - 4 * a * c;
  const e = randomInt(1, 5);
  const f = randomInt(-10, 10);
  const exercise = cleanSigns(`$${a}\\cdot (${e}x+${f})^2 +${b}\\cdot (${e}x+${f})+${c}=0$`);
  let result = `$u = ${e}x+${f}, `;
  if (discriminant > 0) {
    const uValues = [(-b + Math.sqrt(discriminant)) / (2 * a), (-b - Math.sqrt(discriminant)) / (2 * a)];
    result += `u_1 =${uValues[0]}, u_2 =${uValues[1]}, `;
    result += `x_1 = ${(uValues[0] - f) / e}, x_2 = ${(uValues[1] - f) / e}$`;
  } else if (discriminant === 0) {
    const u = -b / (2 * a);
    result += `u = ${u}, x = ${(u - f) / e}$`;
  } else {
    result += "keine reelle Lösung.$";
  }

  return [exercise, cleanSigns(result)];
}

function biquadratischeGleichungen() {
  const a = randomNonzero(-5, 5);
  const b = randomInt(-10, 10);
  const c = randomInt(-10, 10);
  const discriminant = b ** 2 - 4 * a * c;
  const exercise = cleanSigns(`$${a}\\cdot x^4 +${b}\\cdot x^2+${c}=0$`);
  let result = "$u = x^2$, ";

  if (discriminant > 0) {
    const u1 = (-b + Math.sqrt(discriminant)) / (2 * a);
    const u2 = (-b - Math.sqrt(discriminant)) / (2 * a);
    result += `$D_u = ${discriminant}$, `;
    result += `$u_1 =\\frac{${-b}+\\sqrt{D}}{${2 * a}} =${fixed(u1, 3)}$, `;
    result += `$u_2 =\\frac{${-b}-\\sqrt{D}}{${2 * a}} =${fixed(u2, 3)}$, \n`;
    result += biquadraticRootsResult(u1, -b, discriminant, 2 * a, "+");
    result += biquadraticRootsResult(u2, -b, discriminant, 2 * a, "-");
  } else if (discriminant === 0) {
    const u1 = -b / (2 * a);
    result += `$D_u = ${discriminant}$, `;
    if (u1 >= 0) {
      const root = Math.sqrt(u1);
      result += `$x_1 = \\sqrt{${u1}} = ${fixed(root, 3)}$, `;
      result += `$x_2 = -\\sqrt{${u1}} = ${fixed(-root, 3)}$`;
    } else {
      result += "keine reelle Lösung.";
    }
  } else {
    result += `keine Lösung da $D_u = ${discriminant}$`;
  }

  return [exercise, cleanSigns(result)];
}

function dreipunkteParabel() {
  const a = pick(parabolaCoefficients);
  const b = randomInt(-5, 5);
  const c = randomInt(-5, 5);
  const availableX = Array.from({ length: 20 }, (_, index) => index - 10);
  const points = [];

  for (let i = 0; i < 3; i += 1) {
    const x = availableX.splice(randomInt(0, availableX.length - 1), 1)[0];
    points.push([x, a * x ** 2 + b * x + c]);
  }

  // The denominators of parabolaCoefficients are 1, 2, 3 or 4, so 12·y is always an integer.
  const [p, q, r] = points.map(([x, y], index) => `$${"PQR"[index]}(${x}|${fractionTex(Math.round(y * 12), 12)})$`);
  const exercise = `Bestimmen Sie die Parabel welche durch die drei Punkte ${p}, ${q} und ${r} geht.`;
  // formatPolynomial writes reduced fractions and leaves out "1x", "0x" and "+-".
  const result = `$y = ${formatPolynomial([a, b, c])}$`;
  return [exercise, result];
}

function scheitelpunktsformSkizzieren() {
  const a = pick(parabolaCoefficients);
  let u = 0;
  let v = 0;
  while (u === 0 && v === 0) {
    u = randomInt(-4, 4);
    v = randomInt(-4, 4);
  }
  const b = -2 * a * u;
  const c = a * u ** 2 + v;
  const graphData = [a, b, c].join(",");
  const formula = cleanSigns(`y=${formatRational(a)}(x-${u})^2+${v}`).replaceAll("-+", "-").replaceAll("--", "+");
  const exercise = `Skizzieren Sie den Graphen der Parabel $${formula}$\n\n{{quadratic-grid:${graphData}}}`;
  const result = `Scheitelpunkt: $S(${u}|${v})$.\n\n{{quadratic-graph:${graphData}}}`;
  return [exercise, result];
}

function nullpunktsformSkizzieren() {
  let a;
  let x1;
  let x2;
  // The graph shows -5 to 5: the vertex (y = -a(x1-x2)²/4) must lie clearly inside.
  do {
    a = pick(parabolaCoefficients);
    x1 = randomInt(-6, 6) / 2;
    x2 = randomInt(-6, 6) / 2;
  } while (x1 === x2 || Math.abs(a) * (x1 - x2) ** 2 / 4 > 4.5);
  const b = -a * (x1 + x2);
  const c = a * x1 * x2;
  const graphData = [a, b, c].join(",");
  const formula = cleanSigns(`y=${formatRational(a)}(x-${x1})(x-${x2})`).replaceAll("-+", "-").replaceAll("--", "+");
  const exercise = `Skizzieren Sie den Graphen der Parabel $${formula}$\n\n{{quadratic-grid:${graphData}}}`;
  const result = `Nullstellen: $x_1=${x1}$ und $x_2=${x2}$.\n\n{{quadratic-graph:${graphData}}}`;
  return [exercise, result];
}

function wordParabola() {
  const words = ["gerade", "vektor", "matrix", "kreise", "punkte", "knoten", "ziffer", "linien", "radius", "summen", "kurven", "zahlen", "winkel", "wurzel"];
  const word = pick(words);
  const numbers = Array.from(word, (letter) => letter.charCodeAt(0) - 96);
  shuffle(numbers);
  const exercise = [
    "Bestimmen Sie die Nullstellen der quadratischen Funktionen. Die Werte der Nullstellen codieren ein Lösungswort. a=1, b=2,.. ",
    `$f: y = ${nullstellenStandard([numbers[0], numbers[1]])}$`,
    `$g: y = ${nullstellenStandard([numbers[2], numbers[3]])}$`,
    `$h: y = ${nullstellenStandard([numbers[4], numbers[5]])}$`,
    "Alle Nullstellen sind ganzzahlige Werte. Das Lösungswort ist ein Anagramm der Buchstaben. Doppelte Nullstellen zählen als zwei Buchstaben."
  ].join("\n");
  return [exercise, `Die Schnittpunkte sind [${numbers.join(", ")}]. Das Lösungswort ist **${word.toUpperCase()}**.`];
}

function parabelChallenge() {
  const x = randomInt(1, 20);
  const y = randomInt(1, 20);
  const vx = randomInt(-5, 5);
  const vy = randomInt(-5, 5);
  const ux = randomInt(-5, 5);
  const uy = randomInt(-5, 5);
  const s0 = randomInt(1, 5);
  const s1 = randomInt(-5, -1);
  const t0 = randomInt(1, 5);
  const t1 = randomInt(-5, -1);
  const vertices = {
    A: [x + s0 * vx, y + s0 * vy],
    B: [x + s1 * vx, y + s1 * vy],
    C: [x + t0 * ux, y + t0 * uy],
    D: [x + t1 * ux, y + t1 * uy]
  };
  const exercise = [
    "Gegeben sind 4 Parabeln $A,B,C$ und $D$. Bestimmen Sie die Scheitelpunkte der vier Parabeln. ",
    "Verbindet man die Scheitelpunkte der Parabeln $A$ und $B$ und die Scheitelpunkte der Parabeln $C$ und $D$ mit Geraden $g_{AB}$ und $g_{CD}$, so erhält man einen Schnittpunkt. Bestimmen Sie die Koordinaten des Schnittpunktes. ",
    ...Object.entries(vertices).map(([name, point]) => `${name}: y = ${scheitelpunktStandard(point)} `)
  ].join("\n");
  const xText = Math.abs(x) > 9 ? String(x) : `0${x}`;
  const yText = Math.abs(y) > 9 ? String(y) : `0${y}`;
  const result = [
    `Schnittpunkt: (${xText}, ${yText}) , Lösungscode = ${xText}${yText} `,
    ...Object.entries(vertices).map(([name, point]) => `${name}: (${point[0]}, ${point[1]}) ,`)
  ].join("\n").replace(/,$/, "");
  return [exercise, result];
}

function additionsverfahren() {
  const a = randomNonzero(-5, 5);
  const b = randomNonzero(-5, 5);
  const n = randomNonzero(-5, 5);
  const c = randomNonzero(-10, 10);
  const d = a * n;
  const e = randomNonzero(-5, 5);
  const f = randomNonzero(-10, 10);
  const exercise = `Lösen Sie das Gleichungssystem: \n$${a}x + ${b}y = ${c}$ \n$${d}x + ${e}y = ${f}$ \n`;
  const determinant = a * e - b * d;
  const dx = c * e - b * f;
  const dy = a * f - c * d;
  let result;

  if (determinant !== 0) {
    const x = dx / determinant;
    const y = dy / determinant;
    result = `Die Lösung des Gleichungssystems ist: $x=${simplifyFraction(dx, determinant)}=${fixed(x, 3)}, y=${simplifyFraction(dy, determinant)}=${fixed(y, 3)}$`;
  } else if (dx === 0 && dy === 0) {
    result = "Das Gleichungssystem hat unendlich viele Lösungen.";
  } else {
    result = "Das Gleichungssystem hat keine Lösung.";
  }
  return [exercise, result];
}

function generateSemester3QuadraticCompleteValue() {
  const a = randomInt(1, 6);
  const b = randomInt(1, 16);
  const c = randomInt(-10, 10);
  const exercise = `$${formatPolynomial([a, b, c])}=0$`;
  const divisor = gcd(b * b, 4 * a * a);
  const numerator = b * b / divisor;
  const denominator = 4 * a * a / divisor;
  return [exercise, denominator === 1 ? `$${numerator}$` : `$\\frac{${numerator}}{${denominator}}$`];
}

function generateSemester3QuadraticComplete() {
  const x1 = randomInt(-5, 10);
  let x2 = x1;
  while (x2 === x1) x2 = randomInt(-5, 10);
  const a = pick([-1, -2, -3, 1, 2, 3, 4, 5, 6, 7]);
  const exercise = `$${formatPolynomial([a, -(x1 + x2) * a, x1 * x2 * a])}=0$`;
  return [exercise, `$x_1=${x1}, x_2=${x2}$`];
}

function generateSemester3QuadraticFormula() {
  const coefficientOptions = [1 / 2, 1 / 4, 1 / 8, 1 / 3, 3 / 2, 1, 2, 5 / 2, 3];
  const a = pick(coefficientOptions);
  const b = randomInt(-5, 10);
  let c = randomInt(-10, 10);
  while (b * b - 4 * a * c < 0) c = randomInt(-10, 10);
  const discriminant = b * b - 4 * a * c;
  const exercise = `$${formatPolynomial([a, b, c])}=0$`;
  const roots = Math.sqrt(discriminant);
  if (Number.isInteger(roots)) {
    const x1 = (-b + roots) / (2 * a);
    const x2 = (-b - roots) / (2 * a);
    return [exercise, `$D=${formatRational(discriminant)},\\ x_1=${formatRational(x1)},\\ x_2=${formatRational(x2)}$`];
  }
  return [exercise, `$D=${formatRational(discriminant)},\\ x_{1,2}=\\frac{${b === 0 ? "" : -b}\\pm\\sqrt{${formatRational(discriminant)}}}{${formatRational(2 * a)}}$`];
}

function generateSemester3BinomEquation() {
  const a = pick([-10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const b = Math.random() < 0.05 ? -randomInt(1, 6) : randomInt(1, 16);
  const exercise = Math.random() >= 0.5
    ? cleanSigns(`$(x+${a})^2-${b}=0$`)
    : cleanSigns(`$(x+${a})^2=${b}$`);
  if (b < 0) return [exercise, "keine Lösung"];
  const root = Math.sqrt(b);
  const x1 = -a + root;
  const x2 = -a - root;
  return [exercise, `$x_{1,2}=-${a}\\pm\\sqrt{${b}},\\ x_1=${x1.toFixed(3)},\\ x_2=${x2.toFixed(3)}$`];
}

// Vieta: one solution is given, find the missing parameter (linear coefficient or
// constant) and the second solution. Built as k*(q1*x - p1)*(q2*x - p2).
function generateSemester3VietaParameter() {
  const randomRoot = () => {
    const denominator = pick([1, 1, 1, 2, 3]);
    const range = denominator === 1 ? 12 : 5;
    let numerator = randomNonzero(-range, range);
    while (gcd(numerator, denominator) !== 1) numerator = randomNonzero(-range, range);
    return [numerator, denominator];
  };
  const [p1, q1] = randomRoot();
  let [p2, q2] = randomRoot();
  while (p1 * q2 === p2 * q1) [p2, q2] = randomRoot();
  const k = pick([1, 1, 1, 2]);
  const a = k * q1 * q2;
  const b = -k * (p1 * q2 + p2 * q1);
  const c = k * p1 * p2;
  const x1 = formatRational(p1 / q1);
  const x2 = formatRational(p2 / q2);

  if (Math.random() < 0.5) {
    const name = pick(["p", "b", "k", "\\varphi"]);
    const exercise = `$${formatTerms([[a, "x^2"], [1, `${name}${name.startsWith("\\") ? " " : ""}x`], [c, ""]])}=0,\\quad x_1=${x1}$`;
    return [exercise, `$${name}=${b},\\ x_2=${x2}$`];
  }
  const name = pick(["q", "c", "k"]);
  const exercise = `$${formatTerms([[a, "x^2"], [b, "x"], [1, name]])}=0,\\quad x_1=${x1}$`;
  return [exercise, `$${name}=${c},\\ x_2=${x2}$`];
}

// --- Quadratische Gleichungen mit Parametern (Fallunterscheidung) ---------------

// Reduced fraction as LaTeX: fractionTex(-6, 8) -> "-\frac{3}{4}", fractionTex(8, 4) -> "2".
function fractionTex(numerator, denominator) {
  if (denominator < 0) [numerator, denominator] = [-numerator, -denominator];
  const divisor = gcd(numerator, denominator) || 1;
  const n = numerator / divisor;
  const d = denominator / divisor;
  if (d === 1) return String(n);
  return `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`;
}

// Parameter in the constant term: kx^2 + bx + a = 0.
function parameterInConstant() {
  const name = pick(["a", "k", "c", "q"]);
  const k = pick([1, 1, 1, 2, 3]);
  const b = randomNonzero(-8, 8);
  const discriminant = formatTerms([[b * b, ""], [-4 * k, name]]);
  const critical = fractionTex(b * b, 4 * k);
  const exercise = `$${formatTerms([[k, "x^2"], [b, "x"], [1, name]])}=0$`;
  const result = [
    `$D=${discriminant}$`,
    `$${name}<${critical}$: zwei Lösungen $x_{1,2}=\\frac{${-b}\\pm\\sqrt{${discriminant}}}{${2 * k}}$`,
    `$${name}=${critical}$: eine Lösung $x=${fractionTex(-b, 2 * k)}$`,
    `$${name}>${critical}$: keine Lösung`
  ].join("\n");
  return [exercise, result];
}

// Parameter as leading coefficient: tx^2 + bx + c = 0 (t = 0 gives a linear equation).
function parameterInLeadingCoefficient() {
  const name = pick(["t", "a", "k"]);
  const b = randomNonzero(-8, 8);
  const c = randomNonzero(-9, 9);
  const discriminant = formatTerms([[b * b, ""], [-4 * c, name]]);
  const critical = fractionTex(b * b, 4 * c);
  const twoSolutions = c > 0 ? `${name}<${critical}` : `${name}>${critical}`;
  const noSolution = c > 0 ? `${name}>${critical}` : `${name}<${critical}`;
  const exercise = `$${formatTerms([[1, `${name}x^2`], [b, "x"], [c, ""]])}=0$`;
  const result = [
    `$${name}=0$: lineare Gleichung, $x=${fractionTex(-c, b)}$`,
    `$${name}\\neq0$: $D=${discriminant}$`,
    `$${twoSolutions},\\ ${name}\\neq0$: zwei Lösungen $x_{1,2}=\\frac{${-b}\\pm\\sqrt{${discriminant}}}{2${name}}$`,
    `$${name}=${critical}$: eine Lösung $x=${fractionTex(-2 * c, b)}$`,
    `$${noSolution}$: keine Lösung`
  ].join("\n");
  return [exercise, result];
}

// Parameter in the linear term: x^2 + ux + c = 0.
function parameterInLinearTerm() {
  const name = pick(["u", "p", "b", "m"]);
  const s = randomInt(1, 6);
  const c = Math.random() < 0.2 ? -s * s : s * s;
  const exercise = `$${formatTerms([[1, "x^2"], [1, `${name}x`], [c, ""]])}=0$`;
  const discriminant = formatTerms([[1, `${name}^2`], [-4 * c, ""]]);
  const solutions = `$x_{1,2}=\\frac{-${name}\\pm\\sqrt{${discriminant}}}{2}$`;
  if (c < 0) {
    return [exercise, `$D=${discriminant}>0$ für alle $${name}$: immer zwei Lösungen ${solutions}`];
  }
  const result = [
    `$D=${discriminant}$`,
    `$${name}<-${2 * s}$ oder $${name}>${2 * s}$: zwei Lösungen ${solutions}`,
    `$${name}=${2 * s}$: eine Lösung $x=${-s}$; $${name}=-${2 * s}$: eine Lösung $x=${s}$`,
    `$-${2 * s}<${name}<${2 * s}$: keine Lösung`
  ].join("\n");
  return [exercise, result];
}

// Two parameters, built from the solutions x1 = p1*M + q1*N and x2 = p2*M + q2*N,
// expanded and with some terms moved to the right-hand side (e.g. x^2-mn=m^2+nx).
function parameterTwoParameters() {
  const [M, N] = pick([["m", "n"], ["a", "b"], ["p", "q"], ["r", "s"]]);
  const randomRoot = () => {
    let root = [0, 0];
    while (root[0] === 0 && root[1] === 0) root = [randomInt(-2, 2), randomInt(-2, 2)];
    return root;
  };
  const [p1, q1] = randomRoot();
  let [p2, q2] = randomRoot();
  while (p1 === p2 && q1 === q2) [p2, q2] = randomRoot();

  const terms = [
    [-(p1 + p2), `${M}x`],
    [-(q1 + q2), `${N}x`],
    [p1 * p2, `${M}^2`],
    [p1 * q2 + p2 * q1, `${M}${N}`],
    [q1 * q2, `${N}^2`]
  ].filter(([coefficient]) => coefficient !== 0);
  const left = [[1, "x^2"]];
  const right = [];
  for (const [coefficient, variable] of terms) {
    if (Math.random() < 0.5) left.push([coefficient, variable]);
    else right.push([-coefficient, variable]);
  }
  const exercise = `$${formatTerms(left)}=${formatTerms(right)}$`;

  const x1 = formatTerms([[p1, M], [q1, N]]);
  const x2 = formatTerms([[p2, M], [q2, N]]);
  // x1 = x2  <=>  dp*M + dq*N = 0
  const dp = p1 - p2;
  const dq = q1 - q2;
  let condition;
  let doubleRoot;
  if (dq === 0) {
    condition = `${M}=0`;
    doubleRoot = formatTerms([[q1, N]]);
  } else if (dp === 0) {
    condition = `${N}=0`;
    doubleRoot = formatTerms([[p1, M]]);
  } else {
    condition = `${N}=${formatTerms([[-dp / dq, M]])}`;
    doubleRoot = formatTerms([[p1 - q1 * dp / dq, M]]);
  }
  const result = [
    `$(${formatTerms([[1, "x"], [-p1, M], [-q1, N]])})(${formatTerms([[1, "x"], [-p2, M], [-q2, N]])})=0$`,
    `$x_1=${x1},\\ x_2=${x2}$`,
    `Für $${condition}$ nur eine Lösung: $x=${doubleRoot}$`
  ].join("\n");
  return [exercise, result];
}

// Four parts a)-d) like the textbook: parameter in constant, leading coefficient,
// linear term, and two parameters.
function generateSemester3ParameterEquations() {
  const types = [parameterInConstant, parameterInLeadingCoefficient, parameterInLinearTerm, parameterTwoParameters];
  let index = 0;
  return multiQuestion(() => types[index++](), "Lösen Sie die Parametergleichungen mit Fallunterscheidung nach $x$ auf.", 4)();
}

const semester3Exercises = [
  { id: "generate_kreisaufgaben", topic: "Kreisfiguren", label: "Kreisberechnungen", generate: generateKreisaufgaben },
  { id: "generate_wurzelgleichungen", topic: "Quadratische Gleichungen", label: "Wurzelgleichungen", generate: multiQuestion(generateWurzelgleichungen, "Lösen Sie die Gleichung.") },
  { id: "lineare_substitution_gleichungen", topic: "Quadratische Gleichungen", label: "Gleichungen mit linearer Substitution", generate: multiQuestion(lineareSubstitutionGleichungen, "Lösen Sie die Gleichung mit einer Substitution.", 2) },
  { id: "biquadratische_gleichungen", topic: "Quadratische Gleichungen", label: "Biquadratische Gleichungen", generate: multiQuestion(biquadratischeGleichungen, "Lösen Sie die Gleichung.") },
  { id: "dreipunkte_parabel", topic: "Quadratische Funktionen", label: "Parabel durch drei Punkte", generate: dreipunkteParabel },
  { id: "scheitelpunktsform_skizzieren", topic: "Quadratische Funktionen", label: "Skizzieren in Scheitelpunktform", generate: scheitelpunktsformSkizzieren },
  { id: "nullpunktsform_skizzieren", topic: "Quadratische Funktionen", label: "Skizzieren in Nullstellenform", generate: nullpunktsformSkizzieren },
  { id: "wortparabel", topic: "Quadratische Funktionen", label: "Parabel-Worträtsel", generate: wordParabola },
  { id: "parabel_challenge", topic: "Quadratische Funktionen", label: "Parabelaufgabe", generate: parabelChallenge },
  { id: "3_03_quadratisches_erganzen_wert", topic: "Quadratische Gleichungen", label: "Quadratisches Ergänzen – Wert", generate: multiQuestion(generateSemester3QuadraticCompleteValue, "Bestimmen Sie die quadratische Ergänzung.") },
  { id: "3_04_quadratisch_erganzen", topic: "Quadratische Gleichungen", label: "Quadratisches Ergänzen – Gleichung lösen", generate: multiQuestion(generateSemester3QuadraticComplete, "Lösen Sie die Gleichung durch quadratisches Ergänzen.", 2) },
  { id: "3_05_quadratische_gleichungen", topic: "Quadratische Gleichungen", label: "Quadratische Gleichungen", generate: multiQuestion(generateSemester3QuadraticFormula, "Lösen Sie die Gleichung.") },
  { id: "3_06_vieta_1", topic: "Quadratische Gleichungen", label: "Vieta I", generate: multiQuestion(generateSemester3VietaParameter, "Bestimmen Sie den Parameter und die zweite Lösung $x_2$, wenn eine Lösung gegeben ist.", 4) },
  { id: "3_07_parametergleichungen", topic: "Quadratische Gleichungen", label: "Quadratische Gleichungen mit Parametern", generate: generateSemester3ParameterEquations },
  { id: "3_02_binom_gleichungen", topic: "Quadratische Gleichungen", label: "Binom-Gleichungen", generate: multiQuestion(generateSemester3BinomEquation, "Lösen Sie die Gleichung.") },
  { id: "additionsverfahren", topic: "Gleichungssysteme", label: "Lineares Gleichungssystem mit Additionsverfahren lösen", generate: additionsverfahren }
];
