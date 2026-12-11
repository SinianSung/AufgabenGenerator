function semester1Choice(values) {
    return values[Math.floor(Math.random() * values.length)];
}

function semester1Int(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function semester1Uniform(min, max) {
    return Math.random() * (max - min) + min;
}

function semester1Gcd(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b !== 0) {
        const remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

function semester1Fixed(value, digits) {
    return Number(value).toFixed(digits);
}

function semester1FixLatex(text) {
    return text.replace(/\+\-|-\+|--|\+\+/g, (match) => ({
        "+-": "-",
        "-+": "-",
        "--": "+",
        "++": "+"
    })[match]);
}

function semester1Combination(n, k) {
    let result = 1;
    for (let i = 1; i <= k; i += 1) {
        result = result * (n - i + 1) / i;
    }
    return Math.round(result);
}

function semester1PrintSet(values) {
    return `{${values.join(", ")}}`;
}

function semester1GenerateMengenAufgaben() {
    const numericBase = Array.from({ length: 21 }, (_, index) => index);
    const letterBase = "abcdefghijklmopqrst".split("");
    const base = semester1Uniform(0, 1) > 0.5 ? numericBase : letterBase;
    const makeSet = () => {
        const values = new Set();
        const count = semester1Int(8, 12);
        for (let i = 0; i < count; i += 1) {
            values.add(semester1Choice(base));
        }
        return [...values].sort((a, b) => base.indexOf(a) - base.indexOf(b));
    };
    const A = makeSet();
    const B = makeSet();
    const common = A.filter((item) => B.includes(item));
    const difference = A.filter((item) => !B.includes(item));
    const aAndNotB = difference;
    const complementIntersection = base.filter((item) => !common.includes(item));
    const aAndComplementB = A.filter((item) => !B.includes(item));
    const setNotation = (items) => `\\{${semester1PrintSet(items)}\\}`;
    const exercise = `Gegeben sind die Mengen $\\mathbb{A} = ${setNotation(A)}$, $\\mathbb{B} = ${setNotation(B)}$ \nBestimmen Sie die Mengen $\\mathbb{A}\\cap \\mathbb{B}$ , $\\mathbb{A}\\setminus\\mathbb{B}$,  $\\mathbb{A}\\cap\\overline{\\mathbb{B}}$ und $\\overline{\\mathbb{A}\\cap\\mathbb{B}}$\n`;
    const intersectionAnswer = common.length === 0
        ? "$\\varnothing$"
        : `$\\mathbb{A}\\cap \\mathbb{B} = ${setNotation(common)}$`;
    const solution = `${intersectionAnswer}, $\\mathbb{A}\\setminus\\mathbb{B} = ${setNotation(aAndNotB)}$ und $\\mathbb{A}\\cap\\overline{\\mathbb{B}} = ${setNotation(aAndComplementB)}$$\\overline{\\mathbb{A}\\cap\\mathbb{B}} = ${setNotation(complementIntersection)}$`;
    return [exercise, solution];
}

function semester1GenerateProofRational() {
    const p = semester1Choice([3, 5, 7, 11, 13, 17, 19, 23]);
    return [
        `Für jede Primzahl $p$ gilt $\\sqrt p\\notin\\mathbb{Q}$. Wie müsste man den Beweis für $\\sqrt 2$ anpassen um diese Behauptung zu beweisen? Benutzen Sie für den Beweis $p=${p}$.`,
        "Beweis verläuft analog für ein Vielfaches der Zahl p"
    ];
}

function semester1GenerateBruchdarstellung() {
    const labels = ["a", "b", "c", "d", "e"];
    const exerciseLines = ["Schreiben Sie die periodische Dezimalzahl als vollständig gekürzten Bruch."];
    const solutionLines = [];
    for (const label of labels) {
        const [question, answer] = semester1BruchdarstellungEinzeln();
        exerciseLines.push(`${label}) ${question}`);
        // Both parts are single "$...$" formulas; merge them into one.
        solutionLines.push(`${label}) $${question.slice(1, -1)}=${answer.slice(1, -1)}$`);
    }
    return [exerciseLines.join("\n"), solutionLines.join("\n")];
}

function semester1BruchdarstellungEinzeln() {
    const vor = semester1Choice([0, 0, 1, 2, 3, 4, 5, 6]);
    const nonRepeating = semester1Uniform(0, 1) < 0.7 ? "" : semester1Int(1, 500);
    const digits = semester1Choice([1, 2, 3, 4]);
    const repeating = semester1Int(10 ** (digits - 1), 10 ** digits);
    const exponent = String(nonRepeating).length;
    const repeatDigits = String(repeating).length;
    const exercise = semester1FixLatex(`$${vor}.${nonRepeating}\\overline{${repeating}}$`);
    const denominator = Number("9".repeat(repeatDigits) + "0".repeat(exponent));
    const small = vor * 10 ** exponent + (nonRepeating === "" ? 0 : nonRepeating);
    const large = vor * 10 ** (exponent + repeatDigits)
        + (nonRepeating === "" ? 0 : nonRepeating * 10 ** repeatDigits)
        + repeating;
    const numerator = large - small;
    const divisor = semester1Gcd(numerator, denominator);
    const solution = divisor === 1
        ? `$\\frac{${numerator}}{${denominator}}$`
        : `$\\frac{${numerator}}{${denominator}}=\\frac{${numerator / divisor}}{${denominator / divisor}}$`;
    return [exercise, semester1FixLatex(solution)];
}

function semester1GenerateIntervallsaufgaben() {
    const a = semester1Int(-10, 10);
    const b = a + semester1Int(1, 10);
    let exercise;
    let solution;
    if (semester1Choice([0, 1]) === 0) {
        const z1 = semester1Choice(["<", "\\leq"]);
        const z2 = semester1Choice(["<", "\\leq"]);
        exercise = `$\\{ x\\in \\mathbb{R} \\mid ${a}${z1} x ${z2}${b} \\}$`;
        const left = z1 === "<" ? "]" : "[";
        const right = z2 === "<" ? "[" : "]";
        solution = `${left}${a},${b}${right}`;
    } else {
        const relation = semester1Choice(["<", "\\leq", ">", "\\geq"]);
        exercise = `$\\{  x\\in \\mathbb{R} \\mid x${relation}${a} \\}$`;
        if (relation === "<") solution = `$]-\\infty,${a}[$`;
        else if (relation === "\\leq") solution = `$]-\\infty,${a}]$`;
        else if (relation === ">") solution = `$]${a},\\infty[$`;
        else solution = `$[${a},\\infty[$`;
    }
    return semester1Uniform(0, 1) > 0.5 ? [solution, exercise] : [exercise, solution];
}

function semester1GenerateAbsolutAufgaben() {
    const a = semester1Int(-5, 5);
    const b = semester1Int(-3, 12);
    const exercise = `$\\mid x-${a}\\mid \\leq ${b}$`.replace("--", "+");
    // Graphical solution: sign of |x-a| - b on the number line; the inequality
    // holds where the term is negative or zero.
    // The solution set is highlighted on the number line.
    if (b < 0) return [exercise, "keine Lösung\n{{sign-line:;+;;0;}}"];
    if (b === 0) return [exercise, `$x=${a}$\n{{sign-line:${a};+,+;${a};0,0;x}}`];
    return [exercise, `$[${a - b},${a + b}]$\n{{sign-line:${a - b},${a + b};+,-,+;;0,1,0;x,x}}`];
}

// |ax+b| < c, <=, > or >= c with solution set and the sign of |ax+b| - c on the number line.
function semester1GenerateBetragsungleichungenSchwer() {
    const a = semester1Choice([-5, -4, -3, -2, -1, 2, 3, 4, 5]);
    const b = semester1Choice([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]);
    const random = semester1Uniform(0, 1);
    const c = random < 0.08 ? 0 : random < 0.16 ? -semester1Int(1, 5) : semester1Int(1, 9);
    const relation = semester1Choice(["<", "\\leq", ">", "\\geq"]);
    const inner = formatTerms([[a, "x"], [b, ""]]);
    const exercise = `$\\mid ${inner}\\mid ${relation} ${c}$`;
    const lessThan = relation === "<" || relation === "\\leq";
    // Number line: the solution set is highlighted, excluded boundary points are open rings.
    const pointStyle = relation === "<" || relation === ">" ? "o" : "x";

    if (c < 0) {
        const set = lessThan ? "\\{\\}" : "\\mathbb{R}";
        return [exercise, `$\\mathbb{L}=${set}$\n{{sign-line:;+;;${lessThan ? 0 : 1};}}`];
    }
    if (c === 0) {
        // Only the zero of ax+b, x0 = -b/a, gives |ax+b| = 0.
        const x0 = semester1FractionTex(-b, a);
        const sets = { "<": "\\{\\}", "\\leq": `\\{${x0}\\}`, ">": `\\mathbb{R}\\setminus\\{${x0}\\}`, "\\geq": "\\mathbb{R}" };
        const highlight = lessThan ? "0,0" : "1,1";
        return [exercise, `$\\mathbb{L}=${sets[relation]}$\n`
            + `{{sign-line:${-b / a};+,+;${semester1FractionLabel(-b, a)};${highlight};${pointStyle}}}`];
    }

    // ax+b = -c  or  ax+b = c, boundaries in ascending order.
    const bounds = [[-c - b, a], [c - b, a]].sort((p, q) => p[0] / p[1] - q[0] / q[1]);
    const [low, high] = bounds.map(([n, d]) => semester1FractionTex(n, d));
    const sets = {
        "<": `]${low},${high}[`,
        "\\leq": `[${low},${high}]`,
        ">": `]-\\infty,${low}[\\cup]${high},\\infty[`,
        "\\geq": `]-\\infty,${low}]\\cup[${high},\\infty[`
    };
    const points = bounds.map(([n, d]) => n / d).join(",");
    const labels = bounds.map(([n, d]) => semester1FractionLabel(n, d)).join(",");
    const highlight = lessThan ? "0,1,0" : "1,0,1";
    return [exercise, `$\\mathbb{L}=${sets[relation]}$\n`
        + `{{sign-line:${points};+,-,+;${labels};${highlight};${pointStyle},${pointStyle}}}`];
}

function semester1GenerateBetragsgleichungen() {
    const coefficients = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7];
    const a = semester1Choice(coefficients);
    const b = semester1Choice(coefficients);
    let c = semester1Int(1, 7);
    if (semester1Uniform(0, 1) < 0.05) c = -c;
    const exercise = `$\\mid ${a}x+${b} \\mid= ${c}$`.replace("+-", "-");
    // Graphical solution: sign of |ax+b| - c on the number line
    // (negative between the two solutions, positive outside).
    if (c < 0) return [exercise, "keine Lösungen\n{{sign-line:;+;}}"];
    // ax+b = -c  or  ax+b = c, solutions in ascending order.
    const solutions = [[-c - b, a], [c - b, a]].sort((p, q) => p[0] / p[1] - q[0] / q[1]);
    const solutionText = solutions.map(([n, d]) => `$x=${semester1FractionTex(n, d)}$`).join(", ");
    const points = solutions.map(([n, d]) => n / d).join(",");
    const labels = solutions.map(([n, d]) => semester1FractionLabel(n, d)).join(",");
    return [exercise, `${solutionText}\n{{sign-line:${points};+,-,+;${labels}}}`];
}

// Reduced fraction n/d: [sign, |numerator|, denominator].
function semester1ReducedFraction(numerator, denominator) {
    if (denominator < 0) [numerator, denominator] = [-numerator, -denominator];
    const divisor = semester1Gcd(numerator, denominator) || 1;
    return [numerator < 0 ? -1 : 1, Math.abs(numerator) / divisor, denominator / divisor];
}

// Reduced fraction as LaTeX: (-14, 6) -> "-\frac{7}{3}", (6, 3) -> "2".
function semester1FractionTex(numerator, denominator) {
    const [sign, n, d] = semester1ReducedFraction(numerator, denominator);
    const text = d === 1 ? String(n) : `\\frac{${n}}{${d}}`;
    return sign < 0 && n !== 0 ? `-${text}` : text;
}

// Reduced fraction as plain text for graph labels: (-14, 6) -> "−7/3", (6, 3) -> "2".
function semester1FractionLabel(numerator, denominator) {
    const [sign, n, d] = semester1ReducedFraction(numerator, denominator);
    const text = d === 1 ? String(n) : `${n}/${d}`;
    return sign < 0 && n !== 0 ? `−${text}` : text;
}

function semester1GenerateQuotientPotenzen() {
    const numeratorOptions = [-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const denominatorOptions = [-10, -9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const originalNumerator = semester1Choice(numeratorOptions);
    let originalDenominator = originalNumerator;
    while (Math.abs(originalDenominator) === Math.abs(originalNumerator)) {
        originalDenominator = semester1Choice(denominatorOptions);
    }
    const exponent = semester1Choice([-4, -3, -2, -1, 2, 3, 4]);
    const exercise = `$\\left(\\frac{${originalNumerator}}{${originalDenominator}}\\right)^{${exponent}}$`;
    const divisor = semester1Gcd(originalNumerator, originalDenominator);
    const numerator = originalNumerator / divisor;
    const denominator = originalDenominator / divisor;
    const power = Math.abs(exponent);
    const sign = numerator * denominator < 0 && power % 2 === 1 ? "-" : "";
    let solution;
    if (exponent > 0) {
        const top = Math.abs(numerator) ** power;
        const bottom = Math.abs(denominator) ** power;
        solution = `$${sign}\\frac{${Math.abs(numerator)}^{${power}}}{${Math.abs(denominator)}^{${power}}} = ${sign}\\frac{${top}}{${bottom}}$`;
    } else {
        const top = Math.abs(denominator) ** power;
        const bottom = Math.abs(numerator) ** power;
        solution = bottom === 1
            ? `$${sign}\\frac{${Math.abs(denominator)}^{${power}}}{${Math.abs(numerator)}^{${power}}} =${sign}${top}$`
            : `$${sign}\\frac{${Math.abs(denominator)}^{${power}}}{${Math.abs(numerator)}^{${power}}} =${sign}\\frac{${top}}{${bottom}}$`;
    }
    return [exercise, solution];
}

function semester1GenerateAufgabenFraction() {
    const denominatorTop = semester1Choice([1, 2, 3, 4, 5, 6, 8, 9, 10, 12]);
    let numeratorTop = denominatorTop;
    while (numeratorTop === denominatorTop) numeratorTop = semester1Int(1, 11);
    const denominatorBottom = semester1Int(1, 12);
    const numeratorBottom = semester1Int(1, 11);
    const numerator = numeratorTop * denominatorBottom;
    const denominator = denominatorTop * numeratorBottom;
    const divisor = semester1Gcd(numerator, denominator);
    // Show the top as a decimal only when that is exact (e.g. 4.5, 0.125, not 0.333 for 1/3).
    const topValue = numeratorTop / denominatorTop;
    const topIsExactDecimal = Math.abs(topValue * 1000 - Math.round(topValue * 1000)) < 1e-9;
    const exercise = semester1Uniform(0, 1) > 0.5 || !topIsExactDecimal
        ? `$\\frac{\\hspace{2mm}\\frac{${numeratorTop}}{${denominatorTop}}\\hspace{2mm}}{\\frac{${numeratorBottom}}{${denominatorBottom}}}$`
        : `$\\frac{${Number(topValue.toFixed(3))}}{\\frac{${numeratorBottom}}{${denominatorBottom}}}$`;
    return [exercise, `$\\frac{${numerator / divisor}}{${denominator / divisor}}$`];
}

function semester1GenerateSummation() {
    const minimum = semester1Choice([0, 1, 2, 3, 4, 5]);
    const maximum = minimum + semester1Choice([1, 2, 3, 4, 5]);
    const option = semester1Int(0, 5);
    const parameter = semester1Choice([2, 3, 4, 5]);
    const formulas = [
        "k",
        "k^2",
        "k^3",
        `${parameter}^k`,
        `${parameter}\\cdot k`,
        `\\frac{${parameter}}{k}`
    ];
    let sum = 0;
    let terms = "";
    for (let i = minimum; i <= maximum; i += 1) {
        if (option === 0) {
            sum += i;
            terms += `${i} + `;
        } else if (option === 1) {
            sum += i ** 2;
            terms += `${i}^2 + `;
        } else if (option === 2) {
            sum += i ** 3;
            terms += `${i}^3 + `;
        } else if (option === 3) {
            sum += parameter ** i;
            terms += `${parameter}^{${i}} + `;
        } else if (option === 4) {
            sum += parameter * i;
            terms += `${parameter}\\cdot ${i} + `;
        } else if (i !== 0) {
            sum += parameter / i;
            terms += `\\frac{${parameter}}{${i}} + `;
        } else {
            return [`$\\sum\\limits_{k=${minimum}}^{${maximum}} ${formulas[option]}=$\n`, "keine Lösung"];
        }
    }
    const solution = `$${terms.slice(0, -2)} = ${sum.toFixed(2)}$`;
    return [`$\\sum\\limits_{k=${minimum}}^{${maximum}} ${formulas[option]}=$\n`, solution];
}

function semester1GanzzahligeExponenten() {
    const base = semester1Choice([2, 3, 4, 5, 6, 7, 8, 9, 10, 10]);
    const exponentOptions = [2, 3, 4, 5, 6, 7, 8, -2, -3, -4, -5, -6, -7];
    const exponent1 = semester1Choice(exponentOptions);
    const exponent2 = semester1Choice(exponentOptions);
    const product = exponent1 * exponent2;
    const exercise = `$(${base}^{${exponent1}})^{${exponent2}}$`;
    const solution = product === 0
        ? "1"
        : product > 0
            ? `$${base}^{${product}}$`
            : `$\\frac{1}{${base}^{${Math.abs(product)}}}$`;
    return [exercise, solution];
}

function semester1GeneratePotenzenVereinfachen(operation) {
    const base = semester1Choice([2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 2]);
    let exponent1;
    let exponent2;
    do {
        exponent1 = semester1Int(-5, 10);
        exponent2 = semester1Int(-5, 10);
    } while (exponent1 * exponent2 === 0 && exponent1 === exponent2);
    if (operation === "mul") {
        const sum = exponent1 + exponent2;
        return [
            `$${base}^{${exponent1}} \\cdot ${base}^{${exponent2}}$`,
            sum === 0 ? "$1$" : `$${base}^{${sum}}$`
        ];
    }
    const difference = exponent1 - exponent2;
    return [
        `$\\frac{${base}^{${exponent1}} }{${base}^{${exponent2}}}$`,
        difference === 0 ? "$1$" : `$${base}^{${difference}}$`
    ];
}

function semester1GenerateBinomLehrsatz() {
    const n = semester1Int(3, 6);
    const a = semester1Int(1, 5);
    let b = a;
    while (Math.abs(b) === a) b = semester1Choice([-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]);
    let expansion = "";
    for (let i = 0; i <= n; i += 1) {
        const coefficient = semester1Combination(n, i) * a ** (n - i) * b ** i;
        if (i === n) expansion += `${coefficient}\\cdot y^{${i}} +`;
        else if (i === 0) expansion += `${coefficient}x^{${n - i}} +`;
        else expansion += `${coefficient}\\cdot x^{${n - i}} y^{${i}} +`;
    }
    let exercise;
    if (a === 1 && b === 1) exercise = semester1FixLatex(`$\\left(x+y\\right)^{${n}}$`);
    else if (a === 1) exercise = semester1FixLatex(`$\\left(x+${b}y\\right)^{${n}}$`);
    else if (b === 1) exercise = semester1FixLatex(`$\\left(${a}x+y\\right)^{${n}}$`);
    else exercise = semester1FixLatex(`$\\left(${a}x+${b}y\\right)^{${n}}$`);
    const solution = semester1FixLatex(`${exercise.slice(0, -1)}=${expansion.slice(0, -2)}$`);
    return [exercise, solution];
}

function semester1GeneratePolynomgrad() {
    const selectedTerms = [];
    for (let i = 0; i < 3; i += 1) {
        const a = semester1Int(1, 10);
        const degree = semester1Int(1, 4);
        const options = degree === 1
            ? ["x", `(x-${a})`, `(${a}-x)`, `(x+${a})`]
            : [`x^${degree}`, `(x-${a})^${degree}`, `(x+${a})^${degree}`, `(${a}-x)^${degree}`];
        selectedTerms.push([semester1Choice(options), degree]);
    }
    let degree = 0;
    let exercise;
    if (semester1Uniform(0, 1) > 0.5) {
        exercise = `${selectedTerms.map(([term, termDegree]) => {
            degree += termDegree;
            return `${term}\\cdot `;
        }).join("")}`;
        exercise = `$${exercise.slice(0, -6)}$`;
    } else {
        const numerator = selectedTerms.slice(0, 2).map(([term, termDegree]) => {
            degree += termDegree;
            return `${term}\\cdot `;
        }).join("");
        const [denominator, denominatorDegree] = selectedTerms[2];
        degree -= denominatorDegree;
        exercise = `$\\frac{${numerator.slice(0, -6)}}{${denominator}}$`;
    }
    const variable = semester1Choice(["x", "y", "z", "a", "\\phi", "w", "\\alpha", "u", "v", "p"]);
    exercise = exercise.split("x").join(variable);
    return [exercise, `$Grad = ${degree}$`];
}

function semester1StrahlensatzAufgabe() {
    const sa = semester1Int(6, 78);
    const sb = semester1Int(4, 56);
    const ab = semester1Int(1 + sa - sb, sa + sb - 1);
    let sd = sa;
    while (sa === sd) sd = semester1Int(4, 34);
    const sc = Number((sb * sd / sa).toFixed(2));
    const cd = Number((sd * ab / sa).toFixed(2));
    if (semester1Uniform(0, 1) > 0.5) {
        return [
            `In der Figur sind die Strecken $\\overline{SA} =${sa}$, $\\overline{SB} =${sb}$,$\\overline{AB} =${ab}$ und $\\overline{SD} =${sd}$ gegeben. Bestimmen Sie die anderen Strecken.`,
            `$\\overline{SC} =${sc}$, $\\overline{CD} =${cd}$`
        ];
    }
    return [
        `In der Figur sind die Strecken $\\overline{AB} =${ab}$, $\\overline{CD} =${cd}$,$\\overline{SC} =${sc}$ und $\\overline{SA} =${sa}$ gegeben. Bestimmen Sie die anderen Strecken.`,
        `$\\overline{SB} =${sb}$, $\\overline{SD} =${sd}$`
    ];
}

function semester1GenerateStrahlensatz() {
    const header = "\n\n| $a$   | $b$ | $c$ | $e$   | $f$   | $a'$  | $b'$  | $c'$ |\n";
    const separator = "|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|\n";
    const cases = [
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ | $${b.toFixed(2)}$   |    | $${e.toFixed(2)}$  |  | $${ap.toFixed(2)}$  |  |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ | $${b.toFixed(2)}$   |    | $${e.toFixed(2)}$  |  |  |  $${bp.toFixed(2)}$ |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ | $${b.toFixed(2)}$   |    | $${e.toFixed(2)}$  |  |  |  |$${cp.toFixed(2)}$ |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ | $${b.toFixed(2)}$   |    |  | $${f.toFixed(2)}$  | $${ap.toFixed(2)}$  |  |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ | $${b.toFixed(2)}$   |    |  | $${f.toFixed(2)}$  |  | $${bp.toFixed(2)}$ |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ | $${b.toFixed(2)}$   |    |  | $${f.toFixed(2)}$  |  |  |$${cp.toFixed(2)}$ |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ |   |  $${c.toFixed(2)}$   | $${e.toFixed(2)}$  |  | $${ap.toFixed(2)}$  |  |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ |  |  $${c.toFixed(2)}$   | $${e.toFixed(2)}$  |  |  |  $${bp.toFixed(2)}$ |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ |  | $${c.toFixed(2)}$    | $${e.toFixed(2)}$  |  |  |  |$${cp.toFixed(2)}$ |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ |  | $${c.toFixed(2)}$    |  | $${f.toFixed(2)}$  | $${ap.toFixed(2)}$  |  |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ |    | $${c.toFixed(2)}$    |  | $${f.toFixed(2)}$  |  | $${bp.toFixed(2)}$ |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| $${a.toFixed(2)}$ | |  $${c.toFixed(2)}$   |  |  $${f.toFixed(2)}$  |  |  |$${cp.toFixed(2)}$ |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| |  $${b.toFixed(2)}$   |  $${c.toFixed(2)}$   | $${e.toFixed(2)}$  |  | $${ap.toFixed(2)}$  |  |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `|  |  $${b.toFixed(2)}$  |  $${c.toFixed(2)}$   | $${e.toFixed(2)}$  |  |  |  $${bp.toFixed(2)}$ |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `||  $${b.toFixed(2)}$  | $${c.toFixed(2)}$    | $${e.toFixed(2)}$  |  |  |  |$${cp.toFixed(2)}$ |\n`,
        (a, b, c, e, f, ap, bp, cp) => `|  |  $${b.toFixed(2)}$  | $${c.toFixed(2)}$    |  | $${f.toFixed(2)}$  | $${ap.toFixed(2)}$  |  |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `| |   $${b.toFixed(2)}$   | $${c.toFixed(2)}$    |  | $${f.toFixed(2)}$  |  | $${bp.toFixed(2)}$ |  |\n`,
        (a, b, c, e, f, ap, bp, cp) => `||  $${b.toFixed(2)}$  |  $${c.toFixed(2)}$   |  |  $${f.toFixed(2)}$  |  |  |$${cp.toFixed(2)}$ |\n`
    ];
    const allChoices = Array.from({ length: cases.length }, (_, index) => index);
    let exercise = `Lösen Sie die Aufgaben zeilenweise:\n ${header}${separator}`;
    let solution = `${header}${separator}`;
    for (let i = 0; i < 6; i += 1) {
        const a = semester1Int(1, 20);
        let aPrime = a;
        while (a === aPrime) aPrime = semester1Int(1, 20);
        const b = semester1Int(1, 10);
        const c = a + b;
        const e = semester1Int(2, 8);
        const f = e * c / a;
        const bPrime = b * aPrime / a;
        const cPrime = aPrime + bPrime;
        const row = `| $${a.toFixed(2)}$ | $${b.toFixed(2)}$   | $${c.toFixed(2)}$   | $${e.toFixed(2)}$  | $${f.toFixed(2)}$  | $${aPrime.toFixed(2)}$  | $${bPrime.toFixed(2)}$ | $${cPrime.toFixed(2)}$ |\n`;
        const choiceIndex = Math.floor(Math.random() * allChoices.length);
        const caseIndex = allChoices.splice(choiceIndex, 1)[0];
        exercise += cases[caseIndex](a, b, c, e, f, aPrime, bPrime, cPrime);
        solution += row;
    }
    return [exercise, solution];
}

function semester1GenerateAddFractions() {
    const numerator1 = semester1Choice([-5, -4, -3, -2, 1, 2, 3, 4, 5, 6, 8]);
    const denominator1 = semester1Int(2, 10);
    const numerator2 = semester1Choice([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    let denominator2 = denominator1;
    while (Math.abs(denominator2) === Math.abs(denominator1)) denominator2 = semester1Int(2, 6);
    const sign1 = numerator1 * denominator1 < 0 ? "-" : "";
    const sign2 = numerator2 * denominator2 < 0 ? "-" : "+";
    const exercise = `$${sign1}\\frac{${Math.abs(numerator1)}}{${Math.abs(denominator1)}} ${sign2}\\frac{${Math.abs(numerator2)}}{${Math.abs(denominator2)}}$`;
    const numerator = numerator1 * denominator2 + numerator2 * denominator1;
    const denominator = denominator1 * denominator2;
    const divisor = semester1Gcd(numerator, denominator);
    const reducedNumerator = numerator / divisor;
    const reducedDenominator = denominator / divisor;
    const sign = reducedNumerator * reducedDenominator < 0 ? "-" : "";
    const solution = Math.abs(reducedDenominator) === 1
        ? `$${sign}${Math.abs(reducedNumerator)}$`
        : `$${sign}\\frac{${Math.abs(reducedNumerator)}}{${Math.abs(reducedDenominator)}}$`;
    return [exercise, solution];
}

function semester1GenerateZahlmengen() {
    let exercise = "";
    let solution = "";
    for (const name of ["A", "B", "C", "D"]) {
        const a = semester1Int(2, 7);
        const b = semester1Int(1, a - 1);
        const c = semester1Int(60, 139);
        if (name === "A") {
            exercise += `$\\mathbb{${name}} = \\{ x \\mid x = ${a}n \\land n\\in\\mathbb{N} \\}$\n`;
            solution += `$\\mathbb{${name}} = \\{${[1, 2, 3, 4].map((i) => a * i).join(",")},\\ldots\\}$\n`;
        } else if (name === "B") {
            exercise += `$\\mathbb{${name}} = \\{ x \\mid x = ${a}n +${b} \\land n\\in\\mathbb{N} \\}$\n`;
            solution += `$\\mathbb{${name}} = \\{${[1, 2, 3, 4].map((i) => a * i + b).join(",")},\\ldots\\}$\n`;
        } else if (name === "C") {
            exercise += `$\\mathbb{${name}} = \\{ x \\mid \\frac{x}{${a}} \\in\\mathbb{N} \\}$\n`;
            solution += `$\\mathbb{${name}} = \\{${[1, 2, 3, 4].map((i) => a * i).join(",")},\\ldots\\}$\n`;
        } else {
            exercise += `$\\mathbb{${name}} = \\{ n \\mid n^{${a}}<${c} \\land n\\in\\mathbb{N} \\}$\n`;
            const values = [];
            for (let i = 1; i ** a < c; i += 1) values.push(i);
            solution += `$\\mathbb{${name}} = \\{${values.join(",")}\\}$\n`;
        }
    }
    return [exercise, solution];
}

function semester1GenerateVenndiagramm() {
    const subsets = {
        rest: semester1Int(1, 5),
        abc: semester1Int(0, 5)
    };
    subsets.ab = subsets.abc + semester1Int(0, 5);
    subsets.bc = subsets.abc + semester1Int(0, 5);
    subsets.ac = subsets.abc + semester1Int(0, 5);
    subsets.a = semester1Int(2, 6);
    subsets.b = semester1Int(2, 6);
    subsets.c = semester1Int(2, 6);
    const total = subsets.rest - 2 * subsets.abc + subsets.ab + subsets.bc
        + subsets.ac + subsets.a + subsets.b + subsets.c;
    const traits = [
        ["Mathematik", "Französisch", "Biologie"],
        ["Fussball", "Handball", "Leichtathletik"],
        ["Deutsch", "Französisch", "Englisch"],
        ["Biologie", "Physik", "Chemie"],
        ["Spanisch", "Italienisch", "Russisch"],
        ["Geschichte", "Wirtschaft und Recht", "Sport"]
    ];
    const [first, second, third] = semester1Choice(traits);
    const exercise = `${total} Schüler:innen konnten die Kurse ${first}, ${second} und ${third} wählen. `
        + `${subsets.a} haben jeweils nur ${first} gewählt, ${subsets.b} nur ${second} und ${subsets.c} nur den Kurs ${third}. `
        + `${subsets.ab} haben die Kurse ${first} und ${second} gewählt. ${subsets.ac} haben die Kurse ${first} und ${third} gewählt. ${subsets.bc} haben die Kurse ${second} und ${third} gewählt. `
        + ` Es haben sich ${subsets.abc} für alle drei Kurse angemeldet.\n`
        + `- Wie viele Schüler:innen besuchen den ${second}-Kurs.\n`
        + "- Wie viele Schüler:innen haben keinen Kurs belegt.\n"
        + `- Wie viele Schüler:innen besuchen den ${third}- oder den ${first}-Kurs.\n`;
    const solution = `Die Anzahlen sind: \n- ${second}-Kurs: ${subsets.b + subsets.ab + subsets.bc - subsets.abc}\n`
        + `- kein Kurs: ${subsets.rest}\n`
        + `- ${third} oder ${first}: ${subsets.a + subsets.c + subsets.ab + subsets.bc - 2 * subsets.abc + subsets.ac}`;
    return [exercise, solution];
}

function semester1ScientificNotation() {
    const labels = ["a", "b", "c", "d", "e"];
    const exerciseLines = ["Schreiben Sie die Zahl in wissenschaftlicher Darstellung (auf drei signifikante Stellen gerundet)."];
    const solutionLines = [];
    for (const label of labels) {
        const [number, answer] = semester1ScientificNotationEinzeln();
        exerciseLines.push(`${label}) $${number}$`);
        solutionLines.push(`${label}) $${number}\\approx ${answer}$`);
    }
    return [exerciseLines.join("\n"), solutionLines.join("\n")];
}

// Returns [decimal number, rounded scientific notation] as LaTeX without "$".
function semester1ScientificNotationEinzeln() {
    let digits = String(semester1Int(1, 9));
    for (let i = 0; i < 10; i += 1) digits += String(semester1Int(0, 9));
    let exponent = semester1Int(-10, 10);
    const integerPart = digits.slice(0, exponent + 1);
    const fractionPart = digits.slice(exponent + 1);
    const number = exponent < 0
        ? `0.${"0".repeat(Math.abs(exponent + 1))}${digits}`
        : fractionPart ? `${integerPart}.${fractionPart}` : integerPart;
    let significand = Number(`${digits[0]}.${digits.slice(1, 6)}`);
    if (Number(significand.toFixed(2)) >= 10) {
        // e.g. 9.996 rounds to 10.00 -> 1.00 with the next power of ten
        significand /= 10;
        exponent += 1;
    }
    const rounded = significand.toFixed(2);
    const answer = exponent === 0 ? rounded : `${rounded}\\cdot 10^{${exponent}}`;
    return [number, answer];
}

function semester1KlammernAusmultiplizieren() {
    const numbers = [-7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const labels = ["a", "b", "c", "d", "e"];
    const exerciseLines = ["Multiplizieren Sie die Klammern aus und vereinfachen Sie."];
    const solutionLines = [];
    for (const label of labels) {
        const a = semester1Choice(numbers);
        let b = a;
        while (b === a) b = semester1Choice(numbers);
        const A = semester1Choice(numbers);
        const B = semester1Choice(numbers);
        const product = `(${formatPolynomial([a, A])})(${formatPolynomial([b, B])})`;
        const expanded = formatPolynomial([a * b, a * B + b * A, A * B]);
        exerciseLines.push(`${label}) $${product}$`);
        solutionLines.push(`${label}) $${product}=${expanded}$`);
    }
    return [exerciseLines.join("\n"), solutionLines.join("\n")];
}

function semester1DreieckMitHypothenuse() {
    const k = semester1Int(2, 10);
    const m = semester1Choice([2, 3, 5, 6, 7, 8]);
    const n = m * (k ** 2 + 1);
    const unit = semester1Choice(["mm", "cm", "m"]);
    return [
        `In einem rechtwinkligen Dreieck misst die Hypotenuse $${k ** 2 + 1}\\sqrt{${m}} ${unit}$. Die eine Kathete ist ${k}-mal so lang wie die andere Kathete. Berechnen Sie die kürzere Kathete`,
        `$a = ${k}\\sqrt{${n}} ${unit} \\approx ${semester1Fixed(Math.sqrt(n), 2)}, b = \\sqrt{${n}} ${unit} \\approx ${semester1Fixed(Math.sqrt(n), 2)}$`
    ];
}

function semester1Leiteraufgabe() {
    const c = semester1Uniform(200, 400);
    const d = semester1Uniform(40, 80);
    const h = Math.sqrt(c ** 2 - d ** 2);
    if (semester1Uniform(0, 1) > 0.5) {
        return [
            `Eine Leiter der Länge $${semester1Fixed(c / 100, 2)}m$ steht an einer Wand. Der Fuss der Leiter ist ${semester1Fixed(d, 1)} cm von der Wand entfernt. Wie hoch reicht die Leiter?`,
            `$h = ${semester1Fixed(h / 100, 2)}m$`
        ];
    }
    return [
        `Eine Leiter der Länge $${semester1Fixed(c / 100, 2)}m$ steht an einer Wand. Die Leiter reicht  ${semester1Fixed(h / 100, 2)} m hoch. Wie weit ist der Fuss der Leiter von der Wand entfernt?`,
        `$h = ${semester1Fixed(d, 2)}cm$`
    ];
}

function semester1AufgabeHalm() {
    const length = semester1Int(180, 250);
    let distance = 0;
    let height = 0;
    while (2 * height < length - distance) {
        distance = semester1Int(1, Math.floor(length / 2) - 5);
        height = (length ** 2 - distance ** 2) / (2 * length);
    }
    if (semester1Uniform(0, 1) > 0.5) {
        return [
            `Ein ${(length / 100).toFixed(2)} m langer, senkrecht stehender Stock wird so geknickt, dass seine Spitze den Boden erreicht und zwar  ${distance} Zentimeter vom Fusspunkt entfernt. Auf welcher Höhe befindet sich die Knickstelle?`,
            `$x=${height.toFixed(2)} cm$`
        ];
    }
    return [
        `${(length / 100).toFixed(2)} m langer, senkrecht stehender Stock wird so geknickt, dass seine Spitze den Boden erreicht. Der Knick befindet sich ${height.toFixed(2)} cm über dem Boden. Wie weit ist die Spitze des geknickten Stockes vom Fusspunkt entfernt?`,
        `$a=${distance.toFixed(2)} cm$`
    ];
}

function semester1FlaecheGleichseitigesDreieck() {
    const a = semester1Int(10, 60);
    const area = a ** 2 * Math.sqrt(3) / 4;
    const inradius = a / (Math.sqrt(3) * 2);
    const circumradius = a / Math.sqrt(3);
    const variant = semester1Uniform(0, 1);
    let exercise;
    if (variant < 0.5) {
        exercise = `Berechnen Sie den Flächeninhalt eines gleichseitigen Dreiecks mit der Seitenlänge ${a} cm`;
    } else if (variant < 0.75) {
        exercise = `Berechnen Sie den Flächeninhalt eines gleichseitigen Dreiecks mit dem Inkreiradius  ${inradius.toFixed(2)} cm`;
    } else {
        exercise = `Berechnen Sie den Flächeninhalt eines gleichseitigen Dreiecks mit dem Umkreisradius ${circumradius.toFixed(2)} cm`;
    }
    const solution = `$s = ${a.toFixed(2)}, A =\\frac{a^2\\cdot \\sqrt{3}}4{} = ${area.toFixed(2)} cm^2$`;
    return [exercise, solution];
}

function semester1FlaecheGleichschenkligesDreieck() {
    const base = semester1Int(42, 70);
    const difference = semester1Int(5, 20);
    const side = base - difference;
    const perimeter = 2 * side + base;
    const height = Math.sqrt(side ** 2 - (base / 2) ** 2);
    const area = Math.round(base / 2 * height * 100) / 100;
    return [
        `Der Umfang eines gleichschenkligen Dreiecks, dessen Basis ${difference} cm länger ist als einer der Schenkel, misst ${perimeter} cm. Berechnen Sie den Flächeninhalt des Dreiecks`,
        `$A = ${area.toFixed(2)} cm^2$`
    ];
}

function semester1ThreeQuartercircles() {
    const radius = semester1Int(10, 30);
    return [
        `Gegeben ist der Radius r = ${radius} cm.  Bestimmen Sie x. Die ganze Figur ist  ein Rechteck.`,
        `x = ${(1.5 * radius).toFixed(2)} `
    ];
}

function semester1AufgabeKreissehne() {
    const radius = semester1Int(3, 60);
    const distance = semester1Int(1, radius - 1);
    const radicand = radius ** 2 - distance ** 2;
    const chord = 2 * Math.sqrt(radicand);
    return [
        `Berechnen Sie die Länge einer Sehne s  im Kreis mit dem Radius r = ${radius} cm,  wenn ihr Abstand vom Kreismittelpunkt  h = ${distance} cm ist`,
        `$s=2\\cdot\\sqrt{${radicand}} =${chord.toFixed(2)} cm$`
    ];
}

function semester1ExaktTrig() {
    const a = semester1Int(1, 10);
    const b = a + semester1Int(1, 10);
    const func = semester1Choice(["sin", "cos", "tan"]);
    const exercise = `$\\${func}(\\alpha) = \\frac{${a}}{${b}}$`;
    let solution;
    if (func === "tan") {
        solution = `$\\sin(\\alpha) = \\frac{${a} \\cdot\\sqrt{${b ** 2 + a ** 2}}}{${a ** 2 + b ** 2}}$, $\\cos(\\alpha) = \\frac{\\sqrt{${b ** 2 + a ** 2}}}{${a ** 2 + b ** 2}}$`;
    } else {
        const other = func === "sin" ? "cos" : "sin";
        solution = `$\\${other}(\\alpha) = \\frac{\\sqrt{${b ** 2 - a ** 2}}}{${b}}$, $\\tan(\\alpha) = \\frac{${a} \\cdot \\sqrt{${b ** 2 - a ** 2}}}{${b ** 2 - a ** 2}}$`;
    }
    return [exercise, solution];
}

function semester1AufgabeTrigDreieck() {
    let exercise = "Berechnen Sie die fehlenden Größen mit Hilfe der Trigonometrie. \n\n";
    exercise += "| $a$ | $b$ | $c$ | $\\alpha$ | $\\beta$  |\n";
    exercise += "| :---: | :---: | :---:  | :---:  | :---:  |\n";
    let solution = "Lösungen: \n\n";
    solution += "| $a$ | $b$ | $c$ | $\\alpha$ | $\\beta$  |\n";
    solution += "| :---: | :---: | :---:  | :---:  | :---:  |\n";
    const unit = semester1Choice(["cm", "mm", "dm", "mm"]);
    const cases = ["a__u_", "a___v", "_b_u_", "_b__v", "__cu_", "__c_v"];
    for (const pattern of cases) {
        const alpha = semester1Int(5, 82);
        const beta = 90 - alpha;
        const a = semester1Int(10, 120);
        const b = Math.round(a * Math.tan(beta * Math.PI / 180) * 100) / 100;
        const c = Math.round(a / Math.sin(alpha * Math.PI / 180) * 100) / 100;
        solution += `| ${a.toFixed(2)} ${unit}| ${b.toFixed(2)} ${unit}| ${c.toFixed(2)} ${unit}| ${alpha.toFixed(2)}°  |${beta.toFixed(2)}° |\n`;
        const shownA = pattern.includes("a") ? a : " ";
        const shownB = pattern.includes("b") ? b : " ";
        const shownC = pattern.includes("c") ? c : " ";
        const shownAlpha = pattern.includes("u") ? alpha : " ";
        const shownBeta = pattern.includes("v") ? beta : " ";
        exercise += `| ${shownA} ${shownA === " " ? "" : unit}| ${shownB} ${shownB === " " ? "" : unit}| ${shownC} ${shownC === " " ? "" : unit} |${shownAlpha}${shownAlpha === " " ? "" : "°"}  |${shownBeta}${shownBeta === " " ? "" : "°"} |\n`;
    }
    return [exercise, solution];
}

function semester1TrigonometrischeFunktionBestimmen() {
    const cases = [
        ["a", "\\alpha", "c", "Sinus: $c = \\frac{ a}{ \\sin(\\alpha)}$"],
        ["b", "\\alpha", "c", "Cosinus: $c = \\frac{ b}{ \\cos(\\alpha)}$"],
        ["a", "\\alpha", "b", "Tangens: $b = \\frac{ a}{ \\tan(\\alpha)}$"],
        ["b", "\\alpha", "a", "Tangens: $a = b \\cdot \\tan(\\alpha)$"],
        ["b", "\\beta", "c", "Sinus: $c = \\frac{ b}{ sin(\\beta)}$"],
        ["a", "\\beta", "c", "Cosinus: $c = \\frac{ a}{ cos(\\beta)}$"],
        ["a", "b", "\\alpha", "Tangens:  $\\alpha = \\arctan(\\frac{ a}{ b })$"],
        ["a", "c", "\\alpha", "Sinus:  $\\alpha = \\arcsin(\\frac{ a}{ c })$"],
        ["a", "b", "\\beta", "Tangens:  $\\beta = \\arctan(\\frac{ b}{ a })$"],
        ["a", "c", "\\beta", "Sinus:  $\\beta = \\arccos(\\frac{ b}{ c })$"]
    ];
    const selected = semester1Choice(cases);
    return [
        `Gegeben: ${selected[0]} und $${selected[1]}$. Gesucht: $${selected[2]}$`,
        ` ${selected[3]} `
    ];
}

function semester1FaktorisierenTeilsummen() {
    const availableOptions = [-7, -6, -5, -4, -3, -2, 1, 2, 3, 4, 5, 6, 7, 8];
    const availableVariables = ["x", "y", "r", "s", "t", "u", "v", "q"];
    const variables = [];
    const parameters = [];
    for (let i = 0; i < 4; i += 1) {
        variables.push(availableVariables.splice(Math.floor(Math.random() * availableVariables.length), 1)[0]);
        parameters.push(availableOptions.splice(Math.floor(Math.random() * availableOptions.length), 1)[0]);
    }
    const [v0, v1, v2, v3] = variables;
    const [p0, p1, p2, p3] = parameters;
    let exercise;
    if (semester1Uniform(0, 1) > 0.3) {
        exercise = `$${p0 * p2} ${v0}${v2}-${p0 * p1 * p2}${v1}${v2}+${p0 * p3} ${v0}${v3}-${p0 * p1 * p3}${v1}${v3}$`;
    } else {
        exercise = `$${p0 * p2} ${v0}${v2}+${p0 * p3} ${v0}${v3}-${p0 * p1 * p2}${v1}${v2} -${p0 * p1 * p3}${v1}${v3}$`;
    }
    const solution = `$${p0}\\cdot(${v0}-${p1}${v1})\\cdot(${p2}${v2}-${p3}${v3})$`;
    return [semester1FixLatex(exercise), semester1FixLatex(solution)];
}

function semester1FaktorisierenTeilsummenBinom() {
    const availableOptions = [-7, -6, -5, -4, -3, -2, 1, 2, 3, 4, 5, 6, 7, 8];
    const availableVariables = ["x", "y", "r", "s", "t", "u", "v", "q"];
    const variables = [];
    const parameters = [];
    for (let i = 0; i < 3; i += 1) {
        variables.push(availableVariables.splice(Math.floor(Math.random() * availableVariables.length), 1)[0]);
        parameters.push(availableOptions.splice(Math.floor(Math.random() * availableOptions.length), 1)[0]);
    }
    const [v0, v1] = variables;
    const [p0, p1, p2] = parameters;
    const exercise = `$${p0 * p2 ** 2} ${v0}^2+${2 * p0 * p1}${v0}${v1}+${p0}${v1}^2-${p0 * p1 ** 2}$`;
    const solution = `$${p0}\\cdot(${p1}${v0}+${v1}+${p2})\\cdot(${p1}${v0}+${v1}-${p2})$`;
    return [semester1FixLatex(exercise), semester1FixLatex(solution)];
}

function semester1GenerateEinfachPartiellRadizieren() {
    let radicand = 1;
    let factor = 1;
    let value = 1;
    for (const prime of [2, 3, 5]) {
        const exponent = semester1Int(0, 4);
        factor *= prime ** Math.floor(exponent / 2);
        radicand *= prime ** (exponent % 2);
        value *= prime ** exponent;
    }
    if (semester1Uniform(0, 1) > 0.6) {
        const prime = semester1Choice([7, 11, 13]);
        radicand *= prime;
        value *= prime;
    }
    return [
        `$\\sqrt{${value}}$`,
        radicand === 1 ? `$${factor}$` : `$${factor}\\sqrt{${radicand}}$`
    ];
}

function semester1GeneratePartiellRadizieren() {
    const root = semester1Int(2, 5);
    const availableVariables = ["x", "y", "a", "c", "n", "m", 2, 3, 4];
    const factors = [];
    for (let i = 0, count = semester1Int(2, 3); i < count; i += 1) {
        const variable = availableVariables.splice(
            Math.floor(Math.random() * availableVariables.length), 1
        )[0];
        factors.push([variable, root * semester1Int(1, 2), semester1Int(0, root - 1)]);
    }
    let exercise = `$\\sqrt[${root}]{`;
    let solution = "$";
    for (const [variable, power, remainder] of factors) {
        exercise += `${variable}^{${power + remainder}}`;
        solution += Math.floor(power / root) === 1
            ? `${variable}`
            : `${variable}^{${Math.floor(power / root)}}`;
    }
    exercise += "}$";
    solution += `\\cdot \\sqrt[${root}]{`;
    for (const [variable, power, remainder] of factors) {
        if (remainder === 1) solution += `${variable}`;
        else if (remainder > 1) solution += `${variable}^{${remainder}}`;
    }
    solution += "}$";
    return [exercise, solution];
}

function semester1GenerateAufgabeDreieck() {
    const alpha = Math.round((semester1Uniform(0, 1) * 80 + 5) * 100) / 100;
    const beta = Math.round((90 - alpha) * 100) / 100;
    const a = Math.round((semester1Uniform(0, 1) * 100 + 10) * 100) / 100;
    const c = Math.round(a / Math.sin(alpha * Math.PI / 180) * 100) / 100;
    const b = Math.round(c * Math.cos(alpha * Math.PI / 180) * 100) / 100;
    const values = { "\\alpha": alpha, "\\beta": beta, a, b, c };
    let exercise;
    if (semester1Uniform(0, 1) < 0.7) {
        const angle = semester1Choice(["\\alpha", "\\beta"]);
        const side = semester1Choice(["a", "b", "c"]);
        exercise = `Gegeben sind: $${angle} = ${values[angle]}°$ und $${side} = ${values[side]} ${semester1Choice(["mm", "cm", "m"])}$`;
    } else {
        const side1 = semester1Choice(["a", "b", "c"]);
        const remaining = ["a", "b", "c"].filter((side) => side !== side1);
        const side2 = semester1Choice(remaining);
        exercise = `Gegeben sind: $${side1} = ${values[side1]}$ und $${side2} = ${values[side2]} ${semester1Choice(["mm", "cm", "m"])}$`;
    }
    return [exercise, `$\\alpha=${alpha}, \\beta= ${beta}, a=${a}, b=${b}, c=${c}$\n`];
}

function semester1GenerateSimplePythagoras() {
    const a = semester1Int(10, 70);
    let b = a;
    while (b === a) b = semester1Int(10, 70);
    const c = a ** 2 + b ** 2;
    const option = semester1Choice(["a", "b", "c"]);
    if (option === "a") {
        return [`Bestimmen Sie die fehlende Seite im Dreieck mit $a=${a}, b=${b}$`, `$c=\\sqrt{${c}} = ${Math.sqrt(c).toFixed(2)}$`];
    }
    if (option === "b") {
        return [`Bestimmen Sie die fehlende Seite im Dreieck mit $b=${b}, c=${Math.sqrt(c).toFixed(2)}$`, `$a= ${a.toFixed(2)}$`];
    }
    return [`Bestimmen Sie die fehlende Seite im Dreieck mit $a=${a}, c=${Math.sqrt(c).toFixed(2)}$`, `$b= ${b.toFixed(2)}$`];
}

function semester1UmrechnungBogenmass() {
    const factor = semester1Int(1, 23);
    const alpha = 15 * factor;
    const divisor = semester1Gcd(12, factor);
    const denominator = 12 / divisor;
    const numerator = factor / divisor;
    const radians = alpha * Math.PI / 180;
    const solution = numerator === 1
        ? `$\\alpha = \\frac{\\pi}{${denominator}} = ${radians.toFixed(3)}$ rad`
        : `$\\alpha = \\frac{${numerator}\\pi}{${denominator}} = ${radians.toFixed(3)}$ rad`;
    const exercise = `$\\alpha = ${alpha}$°`;
    return semester1Choice([0, 1]) === 0 ? [exercise, solution] : [solution, exercise];
}

function semester1Steigungsaufgabe() {
    const alpha = semester1Int(1, 340) / 4;
    const percent = Math.tan(alpha * Math.PI / 180);
    const angle = semester1Choice(["alpha", "beta", "gamma", "delta", "theta", "kappa", "mu", "omega", "tau"]);
    const exercise = `$\\${angle} = ${alpha}°$`;
    const solution = `$\\${angle} = ${(percent * 100).toFixed(1)}\\%$`;
    return semester1Uniform(0, 1) > 0.5 ? [exercise, solution] : [solution, exercise];
}

function semester1SquareFree() {
    const symbol = semester1Choice(["a", "b", "c", "x", "y", "p"]);
    const a = semester1Int(2, 9);
    const b = semester1Choice([2, 3, 5, 6, 11]);
    const c = semester1Choice([2, 3, 4, 5, 6, 8, 9, 10]);
    const n = semester1Int(1, 6);
    let radicand;
    let simplification;
    if (n === 1) {
        radicand = `${b * c * c} ${symbol}`;
        simplification = `${a * c} \\sqrt{ ${b} ${symbol} }`;
    } else if (n % 2 === 0) {
        radicand = `${b * c * c} ${symbol}^${n}`;
        simplification = n === 2
            ? `${a * c} ${symbol} \\sqrt{ ${b}  }`
            : `${a * c}  ${symbol}^${n / 2} \\sqrt{ ${b}  }`;
    } else {
        radicand = `${b * c * c} ${symbol}^${n}`;
        simplification = n === 3
            ? `${a * c} ${symbol} \\sqrt{ ${b} ${symbol} }`
            : `${a * c} ${symbol}^${(n - 1) / 2} \\sqrt{ ${b} ${symbol} }`;
    }
    return [`$${a}\\sqrt{ ${radicand} }$`, `$${simplification}$`];
}

function semester1NormalFraction() {
    const a = semester1Int(1, 9);
    const c = semester1Choice([2, 3, 5, 6, 7, 10]);
    const b = c + semester1Choice([1, 2, 3, 5, 6, 7]);
    const isPlus = semester1Choice([true, false]);
    const divisor = semester1Gcd(a, b - c);
    const sign = isPlus ? "+" : "-";
    const reverseSign = isPlus ? "-" : "+";
    const exercise = `\\frac{ ${a} }{ \\sqrt{ ${b} } ${sign} \\sqrt{ ${c} }  }`;
    let simplified;
    if (Math.floor(a / divisor) === 1) {
        simplified = Math.floor((b - c) / divisor) === 1
            ? `\\sqrt{ ${b} }  ${reverseSign} \\sqrt{ ${c} }`
            : `\\frac{ \\sqrt{ ${b} }  ${reverseSign} \\sqrt{ ${c} } }{ ${Math.floor((b - c) / divisor)}  }`;
    } else {
        simplified = Math.floor((b - c) / divisor) === 1
            ? `${Math.floor(a / divisor)}(\\sqrt{ ${b} } ${reverseSign} \\sqrt{ ${c} } )`
            : `\\frac{ ${Math.floor(a / divisor)} (\\sqrt{ ${b} } ${reverseSign} \\sqrt{ ${c} } ) }{ ${Math.floor((b - c) / divisor)}  }`;
    }
    return [`$${exercise}$`, `$${simplified}$`];
}

function semester1SimpleFraction() {
    const a = semester1Int(1, 9);
    const b = semester1Choice([2, 3, 5, 6, 11]);
    const c = semester1Choice([2, 3, 5, 6, 7, 10]);
    const divisor = semester1Gcd(a, b * c);
    const exercise = `\\frac{ ${a} }{ ${b} \\sqrt{ ${c} }  }`;
    const simplified = Math.floor(a / divisor) === 1
        ? `\\frac{ \\sqrt{ ${c} }  }{ ${b * c / divisor}  }`
        : `\\frac{ ${Math.floor(a / divisor)} \\sqrt{ ${c} }  }{ ${b * c / divisor}  }`;
    return [`$${exercise}$`, `$${simplified}$`];
}

function semester1Streckungsaufgaben() {
    // Paare, die ungefähr geometrisch ähnlich gebaut sind, sodass das Modell m ~ l³ realistische Werte liefert.
    // Richtwerte (Länge in cm, Masse in kg):
    // [Objekt 1, Objekt 2, Grösse (Bezeichnung, Geschlecht), l1, m1, l2, typische Masse von Objekt 2, realer Bereich, Plural]
    const pairs = [
        ["eine Hausmaus", "eine Wanderratte", ["Kopf-Rumpf-Länge", "f"], 8.5, 0.02, 22, 0.3, "200–500 g", "Tiere"],
        ["ein Goldhamster", "ein Feldhamster", ["Kopf-Rumpf-Länge", "f"], 17, 0.14, 25, 0.4, "200–500 g", "Tiere"],
        ["ein Eichhörnchen", "ein Alpenmurmeltier", ["Kopf-Rumpf-Länge", "f"], 22, 0.3, 50, 4.5, "3–7 kg", "Tiere"],
        ["ein Zwergpudel", "ein Grosspudel", ["Widerristhöhe", "f"], 32, 5, 55, 25, "20–30 kg", "Hunde"],
        ["ein Zwergschnauzer", "ein Riesenschnauzer", ["Widerristhöhe", "f"], 33, 6, 65, 40, "35–50 kg", "Hunde"],
        ["ein Kojote", "ein Wolf", ["Schulterhöhe", "f"], 55, 13, 80, 40, "30–50 kg", "Tiere"],
        ["ein Rotfuchs", "ein Wolf", ["Kopf-Rumpf-Länge", "f"], 65, 7, 120, 40, "30–50 kg", "Tiere"],
        ["ein Leopard", "ein Löwe", ["Kopf-Rumpf-Länge", "f"], 130, 55, 190, 190, "120–250 kg", "Tiere"],
        ["ein Amerikanischer Schwarzbär", "ein Braunbär", ["Kopf-Rumpf-Länge", "f"], 160, 100, 230, 300, "150–400 kg", "Tiere"],
        ["ein Shetlandpony", "ein Kaltblutpferd", ["Stockmass", "n"], 100, 180, 165, 850, "700–1000 kg", "Tiere"],
        ["ein Asiatischer Elefant", "ein Afrikanischer Elefant", ["Schulterhöhe", "f"], 270, 4000, 320, 6000, "4–7 t", "Tiere"],
        ["ein Königspinguin", "ein Kaiserpinguin", ["Körpergrösse", "f"], 95, 14, 115, 30, "20–40 kg", "Tiere"],
        ["ein Wachtelei", "ein Hühnerei", ["Länge", "f"], 3.5, 0.011, 5.8, 0.06, "50–70 g", "Eier"],
        ["ein Hühnerei", "ein Straussenei", ["Länge", "f"], 5.8, 0.06, 16, 1.4, "1.2–1.8 kg", "Eier"]
    ];
    const [object1, object2, [measure, measureGender], baseLength1, baseMass1, baseLength2, typicalMass2, realRange, plural] = semester1Choice(pairs);

    const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
    // Auf 3 signifikante Stellen runden, ohne überflüssige Nullen
    const round3 = (value) => Number(value.toPrecision(3));
    const roundLength = (value) => value < 20 ? Math.round(value * 10) / 10 : Math.round(value);
    // Passende Einheit (g, kg oder t) für eine Masse in kg
    const massUnit = (kg) => kg < 1 ? { unit: "g", factor: 0.001 } : kg >= 1000 ? { unit: "t", factor: 1000 } : { unit: "kg", factor: 1 };
    const formatMass = (kg) => {
        const { unit, factor } = massUnit(kg);
        return `${round3(kg / factor)} ${unit}`;
    };
    const texMass = (kg) => {
        const { unit, factor } = massUnit(kg);
        return `${round3(kg / factor)}\\ \\text{${unit}}`;
    };
    // Artikel passend zum Geschlecht der Grösse (die Schulterhöhe / das Stockmass)
    const article = measureGender === "n"
        ? { nominative: "ein", dative: "einem", question: "Welches" }
        : { nominative: "eine", dative: "einer", question: "Welche" };

    // Objekt 1 als Ganzes etwas grösser oder kleiner machen: Länge × s, Masse × s³ (plus kleine individuelle Abweichung)
    const s = semester1Uniform(0.92, 1.08);
    const length1 = roundLength(baseLength1 * s);
    const mass1 = round3(baseMass1 * s ** 3 * semester1Uniform(0.95, 1.05));
    const intro = `${capitalize(object1)} hat ${article.nominative} ${measure} von ${length1} cm und wiegt ${formatMass(mass1)}.`;
    const assumption = `Nehmen Sie an, dass die beiden ${plural} geometrisch ähnlich sind und dieselbe Dichte haben.`;

    if (semester1Uniform(0, 1) > 0.5) {
        // Gegeben: Länge von Objekt 2 -> gesucht: Masse von Objekt 2
        const length2 = roundLength(baseLength2 * semester1Uniform(0.95, 1.05));
        const k = length2 / length1;
        const mass2 = mass1 * k ** 3;
        return [
            `${intro} Wie schwer ist ${object2} mit ${article.dative} ${measure} von ${length2} cm? ${assumption}`,
            `$k = \\frac{${length2}}{${length1}} \\approx ${round3(k)}$, $m_2 = m_1 \\cdot k^3 \\approx ${texMass(mass1)} \\cdot ${round3(k)}^3 \\approx ${texMass(mass2)}$\n\nZum Vergleich: In Wirklichkeit sind etwa ${realRange} typisch.`
        ];
    }

    // Gegeben: Masse von Objekt 2 -> gesucht: Länge von Objekt 2
    const mass2 = round3(typicalMass2 * semester1Uniform(0.9, 1.1));
    const k = Math.cbrt(mass2 / mass1);
    const length2 = length1 * k;
    // Für den Quotienten beide Massen in der Einheit von m1 angeben
    const factor1 = massUnit(mass1).factor;
    return [
        `${intro} ${article.question} ${measure} hat ${object2} mit einem Gewicht von ${formatMass(mass2)}? ${assumption}`,
        `$k = \\sqrt[3]{\\frac{m_2}{m_1}} = \\sqrt[3]{\\frac{${round3(mass2 / factor1)}}{${round3(mass1 / factor1)}}} \\approx ${round3(k)}$, $l_2 = l_1 \\cdot k \\approx ${length1}\\ \\text{cm} \\cdot ${round3(k)} \\approx ${round3(length2)}\\ \\text{cm}$\n\nZum Vergleich: In Wirklichkeit sind etwa ${baseLength2} cm typisch.`
    ];
}

function semester1FormalesAssessment() {
    return [
        "Füllen Sie die Selbsteinschätzung aus.\n\n| Aussage | 🟩 | 🟨 | 🟥|\n|:---|:---:|:---:|:---:|\n| Ich verstehe den Lösungsweg. | ☐ | ☐ | ☐ |\n| Ich könnte eine ähnliche Aufgabe selbst lösen. | ☐ | ☐ | ☐ |\n| Ich könnte den Lösungsweg jemand anderem erklären. | ☐ | ☐ | ☐ |\n",
        "Selbsteinschätzung"
    ];
}

const semester1Exercises = [
    { id: "1_01_mengenoperationen", topic: "Grundlagen", label: "Mengenoperationen", generate: semester1GenerateMengenAufgaben },
    { id: "1_02_beweis_rational", topic: "Grundlagen", label: "Beweis der Irrationalität", generate: semester1GenerateProofRational },
    { id: "1_03_quotientendarstellung", topic: "Grundlagen", label: "Periodische Dezimalzahl als Bruch", generate: semester1GenerateBruchdarstellung },
    { id: "1_04_wissenschaftliche darstellung", topic: "Grundlagen", label: "Wissenschaftliche Darstellung", generate: semester1ScientificNotation },
    { id: "1_05_venn-diagramm", topic: "Grundlagen", label: "Venn-Diagramm", generate: semester1GenerateVenndiagramm },
    { id: "1_06_zahlmengen", topic: "Grundlagen", label: "Zahlmengen", generate: semester1GenerateZahlmengen },
    { id: "1_07_intervall_schreibweise", topic: "Grundlagen", label: "Intervallschreibweise", generate: multiQuestion(semester1GenerateIntervallsaufgaben, "Schreiben Sie die Menge als Intervall bzw. das Intervall als Menge.") },
    { id: "1_08_quotienten_addieren", topic: "Grundlagen", label: "Brüche addieren", generate: multiQuestion(semester1GenerateAddFractions, "Berechnen Sie und kürzen Sie das Ergebnis vollständig.") },
    { id: "1_09_quotienten_potenz", topic: "Grundlagen", label: "Quotienten potenzieren", generate: multiQuestion(semester1GenerateQuotientPotenzen, "Berechnen Sie.") },
    { id: "1_10_quotienten_vereinfachen", topic: "Grundlagen", label: "Doppelbrüche vereinfachen", generate: multiQuestion(semester1GenerateAufgabenFraction, "Vereinfachen Sie den Doppelbruch.") },
    { id: "1_11_betrags_gleichungen", topic: "Grundlagen", label: "Betragsungleichungen", generate: multiQuestion(semester1GenerateAbsolutAufgaben, "Lösen Sie die Ungleichung.") },
    { id: "1_13_betragsungleichungen_schwer", topic: "Grundlagen", label: "Betragsungleichungen (schwer)", generate: multiQuestion(semester1GenerateBetragsungleichungenSchwer, "Lösen Sie die Ungleichung. Geben Sie die Lösungsmenge an.") },
    { id: "1_12_betrags_gleichungen_schwer", topic: "Grundlagen", label: "Betragsgleichungen", generate: multiQuestion(semester1GenerateBetragsgleichungen, "Lösen Sie die Gleichung.") },
    { id: "1_13_summation", topic: "Terme", label: "Summationen", generate: multiQuestion(semester1GenerateSummation, "Berechnen Sie die Summe.") },
    { id: "1_14_grad_terme", topic: "Terme", label: "Grad eines Terms", generate: multiQuestion(semester1GeneratePolynomgrad, "Bestimmen Sie den Grad des Terms.") },
    { id: "1_22_binomischer_lehrsatz", topic: "Terme", label: "Binomischer Lehrsatz", generate: multiQuestion(semester1GenerateBinomLehrsatz, "Multiplizieren Sie mit dem binomischen Lehrsatz aus.", 2) },
    { id: "1_25_summen_faktorisieren", topic: "Terme", label: "Klammern ausmultiplizieren", generate: semester1KlammernAusmultiplizieren },
    { id: "1_28_potenzen_vereinfachen_mul", topic: "Terme", label: "Potenzen multiplizieren", generate: multiQuestion(() => semester1GeneratePotenzenVereinfachen("mul"), "Vereinfachen Sie.") },
    { id: "1_29_potenzen_vereinfachen_div", topic: "Terme", label: "Potenzen dividieren", generate: multiQuestion(() => semester1GeneratePotenzenVereinfachen("div"), "Vereinfachen Sie.") },
    { id: "1_30_potenzen_vereinfachen_exp", topic: "Terme", label: "Potenzen potenzieren", generate: multiQuestion(semester1GanzzahligeExponenten, "Vereinfachen Sie.") },
    { id: "1_31_partiel_radizieren", topic: "Terme", label: "Partielles Radizieren", generate: multiQuestion(semester1GeneratePartiellRadizieren, "Ziehen Sie die Wurzel teilweise (partielles Radizieren).") },
    { id: "1_32_einfaches_partielles_radizieren", topic: "Terme", label: "Einfaches partielles Radizieren", generate: multiQuestion(semester1GenerateEinfachPartiellRadizieren, "Vereinfachen Sie die Wurzel.") },
    { id: "1_33_quadratfreie_wurzeln", topic: "Terme", label: "Quadratfreie Wurzeln", generate: multiQuestion(semester1SquareFree, "Vereinfachen Sie die Wurzel so weit wie möglich.") },
    { id: "1_34_teilsummen_faktorisieren", topic: "Terme", label: "Teilsummen faktorisieren", generate: multiQuestion(semester1FaktorisierenTeilsummen, "Faktorisieren Sie den Term.") },
    { id: "1_35_teilsummen_faktorisieren_binom", topic: "Terme", label: "Teilsummen binomisch faktorisieren", generate: multiQuestion(semester1FaktorisierenTeilsummenBinom, "Faktorisieren Sie den Term.") },
    { id: "1_36_wurzelbrueche_einfach", topic: "Terme", label: "Wurzelbrüche einfach", generate: multiQuestion(semester1SimpleFraction, "Machen Sie den Nenner rational.") },
    { id: "1_37_wurzelbrueche", topic: "Terme", label: "Wurzelbrüche", generate: multiQuestion(semester1NormalFraction, "Machen Sie den Nenner rational.") },
    { id: "1_50_einfaches_dreieck", topic: "Ebene Geometrie", label: "Satz des Pythagoras", generate: semester1GenerateSimplePythagoras, image: { src: "images/konventionelles_rechtwinkliges_dreieck.png", alt: "Right-angled triangle labeled a, b and c" } },
    { id: "1_51_hypo mit kfacher kathete", topic: "Ebene Geometrie", label: "Hypotenuse mit mehrfacher Kathete", generate: semester1DreieckMitHypothenuse, image: { src: "images/konventionelles_rechtwinkliges_dreieck.png", alt: "Right-angled triangle labeled a, b and c" } },
    { id: "1_52_leiteraufgabe", topic: "Ebene Geometrie", label: "Leiteraufgabe", generate: semester1Leiteraufgabe, image: { src: "images/pythagoras_ladder.svg", alt: "A ladder leaning against a wall forms a right triangle" } },
    { id: "1_53_pythagoras_knickstelle", topic: "Ebene Geometrie", label: "Pythagoras an der Knickstelle", generate: semester1AufgabeHalm, image: { src: "images/pythagoras_broken_stick.svg", alt: "A bent stick forms a right triangle with the ground" } },
    { id: "1_54_flaeche_gleichseitiges_dreieck", topic: "Ebene Geometrie", label: "Fläche gleichseitiges Dreieck", generate: semester1FlaecheGleichseitigesDreieck },
    { id: "1_55_gleichschenkliges_dreieck", topic: "Ebene Geometrie", label: "Fläche gleichschenkliges Dreieck", generate: semester1FlaecheGleichschenkligesDreieck },
    { id: "1_56_three_quartercircles", topic: "Ebene Geometrie", label: "Drei Viertelkreise", generate: semester1ThreeQuartercircles, image: { src: "images/pythagoras_three_quartercircles.jpg", alt: "Rechteck mit drei sich berührenden Viertelkreisen, Radien x und r" } },
    { id: "1_57_kreissehne", topic: "Ebene Geometrie", label: "Kreissehne", generate: semester1AufgabeKreissehne, image: { src: "images/kreissehne.png", alt: "Kreis mit Radius r, Sehne s und Abstand h vom Mittelpunkt" } },
    { id: "1_58_streckungsaufgabe", topic: "Ebene Geometrie", label: "Streckungsaufgaben", generate: semester1Streckungsaufgaben },
    { id: "1_59_strahlensatz", topic: "Ebene Geometrie", label: "Strahlensatz-Tabelle", generate: semester1GenerateStrahlensatz },
    { id: "1_61_strahlensatzaufgabe_kreuz", topic: "Ebene Geometrie", label: "Strahlensatzaufgabe", generate: semester1StrahlensatzAufgabe, image: { src: "images/strahlensatz_kreuz.png", alt: "Zwei Geraden schneiden sich in S; A und D liegen auf der einen, B und C auf der anderen Geraden; AB ist parallel zu CD" } },
    { id: "1_62_umrechnung_bogenmass", topic: "Trigonometrie", label: "Bogenmass umrechnen", generate: multiQuestion(semester1UmrechnungBogenmass, "Rechnen Sie den Winkel ins Bogenmass bzw. ins Gradmass um.") },
    { id: "1_63_rechtwinkligesDreieck", topic: "Trigonometrie", label: "Rechtwinkliges Dreieck", generate: semester1GenerateAufgabeDreieck, image: { src: "images/konventionelles_rechtwinkliges_dreieck.png", alt: "Right-angled triangle labeled a, b and c" } },
    { id: "1_64_trigonometrische_funktion_bestimmen", topic: "Trigonometrie", label: "Trigonometrische Funktion bestimmen", generate: multiQuestion(semester1TrigonometrischeFunktionBestimmen, "Rechtwinkliges Dreieck: Mit welcher trigonometrischen Funktion berechnen Sie die gesuchte Grösse?"), image: { src: "images/konventionelles_rechtwinkliges_dreieck.png", alt: "Right-angled triangle labeled a, b and c" } },
    { id: "1_65_trig_dreieck_mit_winkel", topic: "Trigonometrie", label: "Trigonometrisches Dreieck mit Winkel", generate: semester1AufgabeTrigDreieck },
    { id: "1_66_steigung_bestimmen", topic: "Trigonometrie", label: "Steigung bestimmen", generate: multiQuestion(semester1Steigungsaufgabe, "Rechnen Sie den Steigungswinkel in die Steigung in Prozent um bzw. umgekehrt.") },
    { id: "1_67_trig_exakte_werte", topic: "Trigonometrie", label: "Exakte trigonometrische Werte", generate: multiQuestion(semester1ExaktTrig, "Bestimmen Sie die exakten Werte der übrigen trigonometrischen Funktionen.") }
];

const semester1Omitted = [
    { id: "1_16_vereinfachen_einsetzen", label: "Term vereinfachen und einsetzen", reason: "Requires SymPy for symbolic expansion and substitution." },
    { id: "1_17_polynomdivision", label: "Polynomdivision", reason: "Uses NumPy polynomial arithmetic." },
    { id: "1_38_wurzelbrueche_schwer", label: "Schwere Wurzelbrüche", reason: "Requires SymPy to expand and format radical expressions." },
    { id: "generate_binom_brueche_kuerzen", label: "Binombrüche kürzen", reason: "The Python generator is unfinished and returns no exercise." },
    { id: "intervallrechnen", label: "Intervallrechnen", reason: "The Python function only calculates unused values and returns no exercise." },
    { id: "1_60_strahlensatz2", label: "Strahlensatz 2", reason: "The Python generator returns an empty solution." },
    { id: "streckungsfaktor", label: "Streckungsfaktor", reason: "The Python generator returns an unfinished prompt and empty solution." },
    { id: "streckungsaufgabe", label: "Streckungsaufgabe", reason: "The Python generator contains only pass and has no output." },
    { id: "gewichtsmaximum", label: "Gewichtsmaximum", reason: "The Python generator has missing data for most cases and a placeholder solution." }
];
