const semester2RandomInt = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

const semester2Choice = (items) => items[semester2RandomInt(0, items.length - 1)];

const semester2Gcd = (a, b) => {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
        [a, b] = [b, a % b];
    }
    return a;
};

const semester2PyFloat = (value) =>
    Number.isInteger(value) ? `${value}.0` : String(value);

const semester2SignText = (text) =>
    text.replaceAll("+-", "-").replaceAll("--", "+ ");

const semester2Gleichungssystem = () => {
    const variables = ["x", "y", "a", "b", "c", "d", "e", "m", "n", "p", "q"];
    const var1 = semester2Choice(variables);
    variables.splice(variables.indexOf(var1), 1);
    const var2 = semester2Choice(variables);
    const x = semester2RandomInt(-10, 10);
    const y = semester2RandomInt(-10, 10);
    const a1 = semester2RandomInt(-10, 10);
    const b1 = semester2RandomInt(-10, 10);
    const a2 = semester2RandomInt(-10, 10);
    const b2 = semester2RandomInt(-10, 10);
    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;
    const left1 = formatTerms([[a1, var1], [b1, var2]]);
    const left2 = formatTerms([[a2, var1], [b2, var2]]);
    const exercise = `$\\begin{array}{lcl} ${left1} & = & ${c1} \\\\ ${left2} & = & ${c2} \\end{array}$`;
    return [exercise, `$${var1} = ${x}$, $${var2} = ${y}$`];
};

const semester2GleichungssystemGraphisch = () => {
    const var1 = "x";
    const var2 = "y";
    let x = 0;
    while (x === 0) x = semester2RandomInt(-10, 10) / 2;
    const y = semester2RandomInt(-10, 10) / 2;
    const a1 = semester2RandomInt(-10, 10);
    let a2 = a1;
    while (a2 === a1) a2 = semester2RandomInt(-10, 10);
    const b1 = semester2RandomInt(-10, 10);
    const b2 = semester2RandomInt(-10, 10);
    const c1 = a1 * x + b1 * y;
    const c2 = a2 * x + b2 * y;
    const left1 = formatTerms([[2 * a1, var1], [2 * b1, var2]]);
    const left2 = formatTerms([[2 * a2, var1], [2 * b2, var2]]);
    const exercise = `$\\begin{array}{lcl} ${left1} & = & ${2 * c1} \\\\ ${left2} & = & ${2 * c2} \\end{array}$`;
    return [exercise, `$${var1} = ${x}$, $${var2} = ${y}$`];
};

const semester2FunctionalRelations = () => {
    const examples = [
        ["Ein Buch", "seine ISBN", "Funktion"],
        ["Prüfungsnote", "Punktzahl", "Funktion"],
        ["Person", "Geburtsdatum", "Funktion"],
        ["Land", "Hauptstadt", "Funktion"],
        ["Schüler", "Lieblingsfach", "Relation"],
        ["Auto", "Kennzeichen", "Funktion"],
        ["Stadt", "Partnerstädte", "Relation"],
        ["Mensch", "Handy-Nummer", "Relation"],
        ["Konto", "Kontostand", "Funktion"],
        ["Film", "Schauspieler", "Relation"],
        ["Computer", "MAC-Adresse", "Funktion"],
        ["Bild", "Tags", "Relation"],
        ["Lehrer", "Klassen", "Relation"],
        ["Patient", "Medikamente", "Relation"],
        ["Produkt", "Preis", "Funktion"],
        ["Vertrag", "Unterschriften", "Relation"],
        ["Gleichung", "Lösungen", "Relation"],
        ["Sprache", "Länder", "Relation"],
        ["Tier", "Art", "Funktion"],
        ["Tier", "Farbe", "Relation"],
        ["Artikel", "Artikelnummer", "Funktion"],
        ["Kurs", "Dozenten", "Relation"],
        ["Sportart", "Teams", "Relation"],
        ["Auto", "Fahrgestellnummer", "Funktion"],
        ["Sensor", "Messwert", "Funktion"],
        ["Rezept", "Zutaten", "Relation"],
        ["Gerät", "Seriennummer", "Funktion"],
        ["Stoff", "Aggregatzustände", "Relation"],
        ["Fluss", "Quellen", "Relation"],
        ["Land", "Sprachen", "Relation"],
        ["Berg", "Gipfelhöhe", "Funktion"],
        ["Haus", "Adresse", "Funktion"],
        ["Musiker", "Alben", "Relation"],
        ["Restaurant", "Speisen", "Relation"],
        ["Person", "Passnummer", "Funktion"],
        ["Schule", "Lehrpersonen", "Relation"],
        ["Firma", "Abteilungen", "Relation"],
        ["Gericht", "Zutaten", "Relation"],
        ["Buch", "Autoren", "Relation"],
        ["Software", "Version", "Funktion"],
        ["Staat", "Präsidenten", "Relation"],
        ["Wörter", "Definitionen", "Relation"],
        ["Schlüssel", "Schlüsselnummer", "Funktion"],
        ["Planet", "Masse", "Funktion"],
        ["Planet", "Monde", "Relation"],
        ["Thema", "Unterthemen", "Relation"],
        ["Podcast", "Folgen", "Relation"],
        ["Gericht", "Kalorien", "Funktion"],
        ["Stromkreis", "Spannung", "Funktion"],
        ["Material", "Dichte", "Funktion"],
        ["Sportler", "Disziplinen", "Relation"],
        ["Schüler", "Noten", "Relation"],
        ["Bibliothek", "Bücher", "Relation"],
        ["Institution", "Standorte", "Relation"],
        ["Flug", "Flugnummer", "Funktion"],
        ["Fluss", "Länge", "Funktion"],
        ["Währung", "Wechselkurse", "Relation"],
        ["Produkt", "Gewicht", "Funktion"],
        ["Lebensmittel", "Nährwerte", "Relation"],
        ["Stromverbraucher", "Leistungsaufnahme", "Funktion"],
        ["Gartenpflanze", "Wasserbedarf", "Relation"],
        ["Musikinstrument", "Tonhöhe", "Relation"],
        ["Messgerät", "Genauigkeitsklasse", "Funktion"],
        ["Baum", "Blattform", "Relation"],
        ["Rechteck", "Fläche", "Funktion"],
        ["Rechteck", "Diagonale", "Funktion"],
        ["Schüler", "Wohnort", "Relation"],
        ["Unternehmen", "Umsätze", "Relation"],
        ["Mineral", "Härtegrad", "Funktion"],
        ["Werkzeug", "Einsatzgebiete", "Relation"],
        ["App", "Downloads", "Relation"],
        ["Flasche", "Füllmenge", "Funktion"],
        ["Planet", "Entfernung zur Sonne", "Funktion"],
        ["Stern", "Spektralklasse", "Funktion"],
        ["Stern", "Planeten", "Relation"],
        ["Hund", "Rasse", "Funktion"],
        ["Hund", "Spitznamen", "Relation"],
        ["Chemikalie", "Gefahrenklassen", "Relation"],
        ["Programm", "Programmiersprache", "Funktion"],
        ["Straße", "Hausnummern", "Relation"],
        ["Sportteam", "Spieler", "Relation"],
        ["Flugzeug", "Sitzplätze", "Funktion"],
        ["Flugzeug", "Ziele", "Relation"],
        ["Schiff", "Tonnage", "Funktion"],
        ["Stadt", "Einwohnerzahl", "Funktion"],
        ["See", "Wassertiefe", "Funktion"],
        ["Wal", "Wanderwege", "Relation"],
        ["Frosch", "Rufarten", "Relation"],
        ["Lied", "Komponist", "Funktion"],
        ["Lied", "Interpretationen", "Relation"],
        ["Baustoff", "Wärmeleitfähigkeit", "Funktion"],
        ["Kunde", "Bestellungen", "Relation"],
        ["Farbe", "Wellenlänge", "Funktion"],
        ["Ereignis", "Teilnehmende", "Relation"],
        ["Fahrrad", "Rahmennummer", "Funktion"],
        ["Fahrrad", "Ausstattungen", "Relation"],
        ["Telefon", "IMEI", "Funktion"],
        ["Telefon", "Apps", "Relation"],
        ["Produkt", "Hersteller", "Funktion"],
        ["Instrument", "Klangfarben", "Relation"],
        ["Zahl", "Quadrat", "Funktion"],
        ["Zahl", "Teiler", "Relation"],
        ["Schrank", "Fächer", "Relation"],
        ["Dokument", "Versionen", "Relation"],
        ["Blume", "Farbe", "Relation"],
        ["Essen", "Preis", "Funktion"],
        ["Flug", "Sitzreihen", "Relation"],
        ["Zug", "Waggons", "Relation"],
        ["Zug", "Zugnummer", "Funktion"],
        ["Biene", "Blumenarten", "Relation"],
        ["Berg", "Koordinaten", "Funktion"],
        ["Ozean", "Strömungen", "Relation"],
        ["Wolke", "Typ", "Funktion"],
        ["Wolke", "Regenmengen", "Relation"],
        ["Wald", "Baumarten", "Relation"],
        ["Tunnel", "Länge", "Funktion"],
    ];
    const selected = [];
    for (let i = 0; i < 5; i++) {
        selected.push(examples.splice(semester2RandomInt(0, examples.length - 1), 1)[0]);
    }
    const exercise = selected
        .map(([input, output]) => `\n$f: ${input} \\to ${output}$ $\\hspace{5mm}$ ☐ \n`)
        .join("");
    const solution = selected.map((item) => item[2]).join(", ");
    return [exercise, solution];
};

const semester2DefinitionsbereichBruchterme = () => {
    let z1 = 0;
    while (z1 === 0) z1 = semester2RandomInt(-5, 5);
    const z2 = semester2RandomInt(1, 10);
    let z3 = 0;
    while (z3 === 0) z3 = semester2RandomInt(-5, 5);
    const z4 = semester2RandomInt(1, 10);
    const n1 = semester2RandomInt(1, 8);
    const n2 = semester2RandomInt(1, 12);
    const n3 = semester2RandomInt(1, 12);
    const n4 = semester2RandomInt(1, 12);
    const exercise = semester2SignText(
        `$\\frac{${z1}x^2+${z2}}{x-${n1}}$ ,$\\hspace{20mm}$ $\\frac{${z3}x+${z4}}{x^2-${n2}x}$ ,$\\hspace{20mm}$  $\\frac{${z4}x+${z3}}{${n3}x-${n4}}$ `,
    );
    const solution = ` $\\mathbb{D}=\\mathbb{R}\\setminus \\{${n1}\\}$ , $\\mathbb{D}=\\mathbb{R}\\setminus \\{0, ${n2}\\}$, $\\mathbb{D}=\\mathbb{R}\\setminus \\{0, \\frac{${n4}}{${n3}}\\}$ `;
    return [exercise, solution];
};

const semester2BruchtermeKuerzen = () => [
    "$\\frac{21bc}{3bd}$ ,$\\hspace{20mm}$ $\\frac{8k+12}{8k-16}$ ,$\\hspace{20mm}$ $\\frac{e^2-4}{2e+4}$ ",
    "$\\frac{7c}{ d}$ , $\\frac{2k+3}{2k-4}$ , $\\frac{e-2}{2}$ ",
];

const semester2ContfracToFrac = (sequence) => {
    let numerator = 1;
    let denominator = 0;
    let previousNumerator = 0;
    let previousDenominator = 1;
    for (const value of sequence) {
        [previousNumerator, previousDenominator, numerator, denominator] = [
            numerator,
            denominator,
            numerator * value + previousNumerator,
            denominator * value + previousDenominator,
        ];
    }
    return [numerator, denominator];
};

const semester2GetContFracLatex = (sequence) => {
    let latex = "$$ ";
    let closingBraces = "";
    for (const item of sequence.slice(0, -1)) {
        latex += ` ${item}+ \\frac{ 1 }{`;
        closingBraces += "}";
    }
    latex += `${sequence[sequence.length - 1]}`;
    return `${latex}${closingBraces}$$`;
};

const semester2Kettenbruch = () => {
    const sequence = Array.from({ length: 5 }, () => semester2RandomInt(1, 7));
    const [numerator, denominator] = semester2ContfracToFrac(sequence);
    return [
        semester2GetContFracLatex(sequence),
        ` $\\frac{${numerator}}{${denominator}}$`,
    ];
};

// (px+q)/(rx+s) compared with 0, solved only graphically: sign chart with the numerator's
// signs above the number line, the denominator's signs below and the solution set highlighted.
const semester2BruchungleichungGrafisch = () => {
    const relation = semester2Choice(["<", "\\leq", ">", "\\geq"]);
    const coefficient = () => (Math.random() < 0.2 ? -1 : 1) * semester2RandomInt(2, 12);
    const constant = () => semester2Choice([-10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const p = coefficient();
    const q = constant();
    const r = coefficient();
    let s = constant();
    while (q * r === s * p) s = constant(); // zero and pole must differ
    const exercise = `$$${semester2LinearFractionTex(p, q, r, s)} ${relation} 0$$`;
    return [exercise, semester2FractionSignChart(p, q, r, s, relation)];
};

// Harder version: a number k != 0 on the right-hand side. Bringing k to the left and
// using a common denominator gives again a linear fraction compared with 0:
// (px+q)/(rx+s) - k = ((p-kr)x + (q-ks)) / (rx+s).
const semester2BruchungleichungGrafischSchwer = () => {
    const relation = semester2Choice(["<", "\\leq", ">", "\\geq"]);
    const nonzero = (max) => (Math.random() < 0.5 ? -1 : 1) * semester2RandomInt(1, max);
    let p, q, r, s, k, newP, newQ;
    do {
        p = nonzero(6);
        q = nonzero(9);
        r = nonzero(6);
        s = nonzero(9);
        k = nonzero(4);
        newP = p - k * r;
        newQ = q - k * s;
        // The new numerator must contain x, and its zero must differ from the pole.
    } while (newP === 0 || newQ * r === s * newP || q * r === s * p);
    const exercise = `$$${semester2LinearFractionTex(p, q, r, s)} ${relation} ${k}$$`;
    const kTerm = k < 0 ? `+${-k}` : `-${k}`;
    const steps = `$${semester2LinearFractionTex(p, q, r, s)}${kTerm} ${relation} 0`
        + ` \\Leftrightarrow ${semester2LinearFractionTex(newP, newQ, r, s)} ${relation} 0$`;
    return [exercise, `${steps}\n${semester2FractionSignChart(newP, newQ, r, s, relation)}`];
};

// LaTeX for (px+q)/(rx+s).
const semester2LinearFractionTex = (p, q, r, s) =>
    `\\frac{${formatTerms([[p, "x"], [q, ""]])}}{${formatTerms([[r, "x"], [s, ""]])}}`;

// Sign chart of (px+q)/(rx+s) <relation> 0: zero of the numerator and of the denominator,
// the signs of both in each interval, the solution set highlighted.
const semester2FractionSignChart = (p, q, r, s, relation) => {
    const strict = relation === "<" || relation === ">";
    const zero = { value: -q / p, label: semester2FractionLabel(-q, p), open: strict };
    const pole = { value: -s / r, label: semester2FractionLabel(-s, r), open: true };
    const [low, high] = zero.value < pole.value ? [zero, pole] : [pole, zero];

    // Sign of each factor in the three intervals, using a test value in each.
    const tests = [low.value - 1, (low.value + high.value) / 2, high.value + 1];
    const numeratorSigns = tests.map((x) => (p * x + q > 0 ? "+" : "-"));
    const denominatorSigns = tests.map((x) => (r * x + s > 0 ? "+" : "-"));
    const wantPositive = relation === ">" || relation === "\\geq";
    const highlights = numeratorSigns.map((sign, index) => ((sign === denominatorSigns[index]) === wantPositive ? 1 : 0));

    return `{{fraction-sign-line:${low.value},${high.value};${numeratorSigns.join(",")};${denominatorSigns.join(",")};`
        + `${low.label},${high.label};${highlights.join(",")};${low.open ? "o" : "x"},${high.open ? "o" : "x"}}}`;
};

// Reduced fraction as plain text for graph labels: (4, 6) -> "2/3", (6, 3) -> "2".
const semester2FractionLabel = (numerator, denominator) => {
    if (denominator < 0) [numerator, denominator] = [-numerator, -denominator];
    const divisor = semester2Gcd(numerator, denominator) || 1;
    const n = numerator / divisor;
    const d = denominator / divisor;
    const text = d === 1 ? String(Math.abs(n)) : `${Math.abs(n)}/${d}`;
    return n < 0 ? `−${text}` : text;
};

const semester2Round5 = (number) =>
    Math.round(Math.round(number * 20) / 20 * 100) / 100;

const semester2GetTwoValues = (options) => {
    const first = semester2Choice(options);
    let second = first;
    while (first === second) second = semester2Choice(options);
    return [first, second];
};

const semester2ZinsaufgabeGenerieren = () => {
    const capitalA = semester2RandomInt(1000, 39999);
    const capitalB = semester2RandomInt(1000, 99999);
    const total = capitalA + capitalB;
    const [rateA, rateB] = semester2GetTwoValues([
        0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 4.5,
    ]);
    const interest = semester2Round5(capitalA * rateA / 100 + capitalB * rateB / 100);
    return [
        `Ein Kapital von ${total} CHF wird in zwei Teile aufgeteilt. Der eine Teil wird zu ${rateA}% verzinst, der andere Teil zu ${rateB}%. Der Zinsertrag nach einem Jahr beträgt insgesamt ${semester2PyFloat(interest)} CHF. Wie wurde das Geld aufgeteilt?`,
        `Das Kapital wird aufgeteilt in ${capitalA} und ${capitalB} CHF.`,
    ];
};

const semester2LeistungsaufgabeGenerieren = () => {
    const [durationA, durationB] = semester2GetTwoValues(
        Array.from({ length: 90 }, (_, i) => i + 10),
    );
    const delay = semester2RandomInt(1, Math.floor(Math.min(durationA, durationB) / 3) * 2);
    const [unitName, unitShort] = semester2Choice([
        ["Minuten", "min"],
        ["Stunden", "h"],
        ["Tage", "d"],
    ]);
    const duration = (durationA * durationB + durationA * delay) / (durationA + durationB);
    return [
        `A hat für eine Arbeit ${durationA}${unitShort}, B hat für die gleiche Arbeit ${durationB}${unitShort}. Für den nächsten Auftrag arbeiten A und B zusammen. B kann aber erst nach ${delay} ${unitName} mithelfen. Wie lange dauert es bis die Arbeit erledigt ist?`,
        `Die Arbeit ist nach ${duration.toFixed(2)} ${unitShort} erledigt.`,
    ];
};

const semester2GenerateMixingTask = () => {
    if (semester2Choice([0, 1]) === 0) {
        const c1 = semester2RandomInt(5, 20);
        const c2 = semester2RandomInt(30, 60);
        const targetConcentration = semester2RandomInt(c1 + 1, c2 - 1);
        const targetVolume = semester2Choice([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
        const x = (targetConcentration * targetVolume - c2 * targetVolume) / (c1 - c2);
        const y = targetVolume - x;
        return [
            `Es sollen ${targetVolume} Liter einer ${targetConcentration}%‑Lösung hergestellt werden. Dafür stehen eine ${c1}%‑Lösung und eine ${c2}%‑Lösung zur Verfügung.\nWie viel Liter der ${c1}%‑Lösung und wie viel Liter der ${c2}%‑Lösung werden benötigt?`,
            `Gleichung: $\\frac{${targetConcentration}}{100} \\cdot ${targetVolume} = \\frac{${c1} }{100} x + \\frac{${c2}}{100} ( ${targetVolume.toFixed(2)} - x )$\nLösung: ${x.toFixed(2)} Liter der ${c1}%‑Lösung und ${y.toFixed(2)} Liter der ${c2}%‑Lösung.`,
        ];
    }
    const p1 = semester2RandomInt(10, 50);
    const p2 = semester2RandomInt(50, 100);
    const targetPrice = semester2RandomInt(p1 + 1, p2 - 1);
    const targetMass = semester2Choice([10, 20, 30, 40, 50]);
    const x = (targetPrice * targetMass - p2 * targetMass) / (p1 - p2);
    const y = targetMass - x;
    return [
        `Ein Händler möchte ${targetMass} kg einer Mischung herstellen, die ${targetPrice} CHF/kg kosten soll. Dafür stehen zwei Sorten mit Preisen von ${p1} CHF/kg und ${p2} CHF/kg zur Verfügung. \nWie viele Kilogramm jeder Sorte müssen gemischt werden?`,
        `Gleichung: $${p1} \\cdot x + ${p2} \\cdot ( ${targetMass} - x ) = ${targetPrice} \\cdot ${targetMass}$\nLösung: ${x.toFixed(2)} kg der Sorte 1 und ${y.toFixed(2)} kg der Sorte 2.`,
    ];
};

const semester2GenerateNumberRiddle = () => {
    const solution = semester2RandomInt(-10, 30);
    const a = semester2RandomInt(1, 10);
    const k = semester2Choice([2, 3, 4]);
    const left = semester2Choice([
        `Vermindert man die gesuchte Zahl um ${a}`,
        `Zieht man von der gesuchten Zahl ${a} ab`,
        `Nimmt man ${a} weniger als die gesuchte Zahl`,
    ]);
    const b = solution * (1 - k) - a;
    const right = semester2Choice([
        `erhält man ${b} mehr als das ${k}-fache der Zahl`,
        `so ist das Ergebnis um ${b} grösser als das ${k}-fache der Zahl`,
    ]);
    return [
        `${left}, ${right}.`,
        `$x - ${a} = ${k}x + ${b}$ \\Rightarrow x = ${solution}`,
    ];
};

const semester2BruchtermeAddieren = () => {
    const choices = [-5, -4, -3, -2, -1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8];
    const values = Array.from({ length: 6 }, () => semester2Choice(choices));
    const exercise = `$$\\frac{${values[0]}}{${formatPolynomial([values[1], values[2]])}} + \\frac{${formatPolynomial([values[3], values[4]])}}{${formatPolynomial([values[5] * values[1], values[5] * values[2], 0])}}$$`;
    return [exercise, semester2BruchtermeSolution(values)];
};

// v0/(v1x+v2) + (v3x+v4)/(v5x(v1x+v2)) = ((v0*v5+v3)x+v4) / (v5x(v1x+v2))
const semester2BruchtermeSolution = (values) => {
    const numerator = formatPolynomial([values[0] * values[5] + values[3], values[4]]);
    const denominator = `${formatTerms([[values[5], "x"]])}(${formatPolynomial([values[1], values[2]])})`;
    return `$\\frac{${numerator}}{${denominator}}$`;
};

const semester2BruchtermeAddierenSchwer = () => {
    const choices = [-5, -4, -3, -2, -1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8];
    const values = Array.from({ length: 8 }, () => semester2Choice(choices));
    const firstDenominator = formatPolynomial([values[1] * values[3], values[2] * values[3] + values[1] * values[4], values[2] * values[4]]);
    const secondNumerator = formatPolynomial([values[3], values[4]]);
    const secondDenominator = formatPolynomial([values[5] * values[1], values[5] * values[2], 0]);
    const exercise = `$$\\frac{${values[0]}}{${firstDenominator}} + \\frac{${secondNumerator}}{${secondDenominator}}$$`;
    // v0/((v1x+v2)(v3x+v4)) + (v3x+v4)/(v5x(v1x+v2)), common denominator v5x(v1x+v2)(v3x+v4):
    // numerator v0*v5*x + (v3x+v4)^2
    const [v0, v1, v2, v3, v4, v5] = values;
    const numerator = formatPolynomial([v3 * v3, 2 * v3 * v4 + v0 * v5, v4 * v4]);
    const denominator = `${formatTerms([[v5, "x"]])}(${formatPolynomial([v1, v2])})(${formatPolynomial([v3, v4])})`;
    return [exercise, `$\\frac{${numerator}}{${denominator}}$`];
};

const semester2FallunterscheidungLinear = () => {
    const b = semester2RandomInt(1, 12);
    const c = semester2RandomInt(1, 12);
    const variable = semester2Choice(["u", "v", "w", "n", "k"]);
    const exercise = `$${variable}\\cdot x+${c} = ${variable}+${b}\\cdot x$`;
    let solution = `$x = \\frac{${variable}-${c}}{${variable}-${b}}$\n`.replaceAll("+-", "-");
    solution += b === c
        ? `Fallunterscheidung: ${variable} = ${b}: unendliche viele Lösungen`
        : `Fallunterscheidung: ${variable} = ${b}: keine Lösungen`;
    return [exercise, solution];
};

const semester2ParametergleichungLinear = () => {
    const [var1, var2] = semester2Choice([
        ["p", "q"],
        ["m", "n"],
        ["r", "s"],
        ["u", "v"],
    ]);
    return [
        `$(x-${var1}-${var2})^2 + ${var2}^2 = (x+${var1})^2-2${var1}${var2}$`,
        `$x = ${var2}$`,
    ];
};

const semester2GetRange = (sex, measurements) => {
    let minimums;
    let maximums;
    if (sex === "weiblichen") {
        minimums = {
            f: (measurements.f - 0.1) * 2.32 + 61.41,
            t: (measurements.t - 0.1) * 2.53 + 72.57,
            h: (measurements.h - 0.1) * 3.14 + 64.98,
            r: (measurements.r - 0.1) * 3.88 + 73.5,
        };
        maximums = {
            f: (measurements.f + 0.1) * 2.32 + 61.41,
            t: (measurements.t + 0.1) * 2.53 + 72.57,
            h: (measurements.h + 0.1) * 3.14 + 64.98,
            r: (measurements.r + 0.1) * 3.88 + 73.5,
        };
    } else {
        minimums = {
            f: (measurements.f - 0.1) * 2.24 + 69.09,
            t: (measurements.t - 0.1) * 2.39 + 81.69,
            h: (measurements.h - 0.1) * 2.97 + 73.57,
            r: (measurements.r - 0.1) * 3.65 + 80.41,
        };
        maximums = {
            f: (measurements.f + 0.1) * 2.24 + 69.09,
            t: (measurements.t + 0.1) * 2.39 + 81.69,
            h: (measurements.h + 0.1) * 2.97 + 73.57,
            r: (measurements.r + 0.1) * 3.65 + 80.41,
        };
    }
    return [Math.min(...Object.values(minimums)), Math.max(...Object.values(maximums))];
};

const semester2ForensicHumansize = () => {
    const sex = semester2Choice(["weiblichen", "männlichen"]);
    const age = semester2RandomInt(30, 60);
    const measurements = { f: 0, t: 0, h: 0, r: 0 };
    let size;
    let estimates;
    if (sex === "weiblichen") {
        size = 166 + semester2RandomInt(-10, 10) / 4;
        measurements.f = (size - 61.41) / 2.32 * (1 + (Math.random() * 2 - 1) / 100);
        measurements.t = (size - 72.57) / 2.53 * (1 + (Math.random() * 2 - 1) / 100);
        measurements.h = (size - 64.98) / 3.14 * (1 + (Math.random() * 2 - 1) / 100);
        measurements.r = (size - 73.5) / 3.88 * (1 + (Math.random() * 2 - 1) / 100);
        estimates = {
            f: measurements.f * 2.32 + 61.41,
            t: measurements.t * 2.53 + 72.57,
            h: measurements.h * 3.14 + 64.98,
            r: measurements.r * 3.88 + 73.5,
        };
    } else {
        size = 177 + semester2RandomInt(-10, 10) / 2;
        measurements.f = (size - 69.09) / 2.24 * (1 + (Math.random() * 4 - 2) / 100);
        measurements.t = (size - 81.69) / 2.39 * (1 + (Math.random() * 4 - 2) / 100);
        measurements.h = (size - 73.57) / 2.97 * (1 + (Math.random() * 4 - 2) / 100);
        measurements.r = (size - 80.41) / 3.65 * (1 + (Math.random() * 4 - 2) / 100);
        estimates = {
            f: measurements.f * 2.24 + 69.09,
            t: measurements.t * 2.39 + 81.69,
            h: measurements.h * 2.97 + 73.57,
            r: measurements.r * 3.65 + 80.41,
        };
    }
    const reduction = 0.06 * (age - 30);
    let [minimum, maximum] = semester2GetRange(sex, measurements);
    const mean = (estimates.f + estimates.t + estimates.r + estimates.h) / 4;
    minimum -= reduction;
    maximum -= reduction;
    const exercise = `Es wurden von einer ${sex} Leiche Knochen gefunden. Die Messungen der Knochen ergaben die folgenden Werte:\n Femur: ${measurements.f.toFixed(1)}cm, Tibia: ${measurements.t.toFixed(1)}cm, Humerus: ${measurements.h.toFixed(1)}cm, Radius: ${measurements.r.toFixed(1)}cm \n Bestimmen Sie die geschätzte Körpergrösse der Person. Die Messungen haben eine Genauigkeit von $\\pm 1mm$. In welchem Bereich befindet sich die Grösse des Opfers wenn man das Alter von ${age} Jahren berücksichtigt?`;
    const solution = `Tatsächliche Grösse: ${semester2PyFloat(size)}, Mittelwert: ${(mean - reduction).toFixed(1)}cm, [${minimum.toFixed(1)}, ${maximum.toFixed(1)}]\n Femur: ${estimates.f.toFixed(1)}cm,  Tibia: ${estimates.t.toFixed(1)}cm, Humerus: ${estimates.h.toFixed(1)}cm, Radius: ${estimates.r.toFixed(1)}cm `;
    return [exercise, solution];
};

const semester2Bruchgleichungen2 = () => {
    const n = semester2RandomInt(1, 5);
    const m = n + semester2RandomInt(1, 4);
    const a = semester2RandomInt(1, 10);
    const b = semester2RandomInt(2, 10);
    const p = semester2RandomInt(1, a + b - 1);
    const exercise = `$$\\frac{${a}x}{x-${n}} + \\frac{${b}(x-${m})}{x-${n}} = ${p}$$`;
    const numerator = b * m - n * p;
    const denominator = a + b - p;
    const divisor = semester2Gcd(denominator, numerator);
    let solution;
    if (numerator === 0) solution = "$$x=0$$";
    else if (denominator === 0) solution = "Keine Lösung";
    else if (denominator / divisor === 1) solution = `$$x = ${numerator / divisor}$$`;
    else solution = `$$x = \\frac{${numerator / divisor}}{${denominator / divisor}}$$`;
    return [exercise, solution];
};

const semester2Bruchgleichungen3 = () => {
    const n = semester2RandomInt(1, 5);
    const m = n + semester2RandomInt(1, 4);
    const a = semester2RandomInt(1, 10);
    const b = semester2RandomInt(2, 10);
    const p = a + b;
    const exercise = `$$\\frac{${a}x}{x-${n}} + \\frac{${b}x}{x-${m}} = ${p}$$`;
    const numerator = m * n * (a + b);
    const denominator = a * n + b * m;
    const divisor = semester2Gcd(numerator, denominator);
    let solution;
    if (numerator === 0) solution = "$$x=0$$";
    else if (denominator === 0) solution = "Keine Lösung";
    else if (denominator / divisor === 1) solution = `$$x = ${numerator / divisor}$$`;
    else solution = `$$x = \\frac{${numerator / divisor}}{${denominator / divisor}}$$`;
    return [exercise, solution];
};

const semester2Funktionsdarstellung = () => {
    const m = semester2RandomInt(-5, 5);
    const q = semester2RandomInt(-10, 10) / 2;
    const linearOffset = q < 0
        ? ` - ${semester2PyFloat(-q)}`
        : q > 0
            ? ` + ${semester2PyFloat(q)}`
            : "";
    const exercises = [
        `$y = ${m}x${linearOffset}$`,
        `$y = ${semester2PyFloat(m / 10)}x^2$`.replaceAll("+-", "-").replaceAll("+0.0", "").replaceAll("-0.0", ""),
        `$y=\\frac{${m}}{x}$`,
    ];
    return [
        semester2Choice(exercises),
        `Steigung: ${m}, y-Achsenabschnitt: ${semester2PyFloat(q)}`,
    ];
};

const semester2ReadLinfunction = () => {
    const xValues = Array.from({ length: 19 }, (_, index) => (index - 9) / 2);
    const yValues = Array.from({ length: 15 }, (_, index) => (index - 7) / 2);
    const lines = [];

    for (let index = 0; index < 2; index += 1) {
        const ax = semester2Choice(xValues);
        const ay = semester2Choice(yValues);
        let bx = ax;
        let by = ay;
        while (bx === ax || by === ay) {
            bx = semester2Choice(xValues);
            by = semester2Choice(yValues);
        }
        const m = (by - ay) / (bx - ax);
        const q = ay - m * ax;
        lines.push({ m, q, ax, ay, bx, by });
    }

    const graphData = lines
        .map((line) => [line.m, line.q, line.ax, line.ay, line.bx, line.by].join(","))
        .join(";");
    const exercise = `Lesen Sie die Funktionsterme der beiden Geraden aus dem Diagramm ab.\n\n{{linear-graph:${graphData}}}`;
    const result = lines.map((line, index) => {
        const m = Number(line.m.toFixed(3));
        const q = Number(line.q.toFixed(3));
        const offset = q < 0
            ? ` - ${Math.abs(q).toFixed(3)}`
            : q > 0
                ? ` + ${q.toFixed(3)}`
                : "";
        return `Gerade ${index + 1}: $y=${m.toFixed(3)}\\cdot x${offset}$`;
    }).join("\n");
    return [exercise, result];
};

const semester2DrawLinfunction = () => {
    const qValues = [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3];
    const mValues = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 12];
    const lines = [];
    const equations = [];

    for (let index = 0; index < 2; index += 1) {
        const q = semester2Choice(qValues);
        let m = semester2Choice(mValues);
        if (index === 1) m *= -1;
        const divisor = semester2Gcd(6, m);
        m /= divisor;
        const denominator = 6 / divisor;
        const slope = m / denominator;

        let equation;
        if (denominator === 1 && m !== 0) {
            equation = q === 0
                ? `$y=${m}x$`
                : `$y=${m}x${q < 0 ? `-${semester2PyFloat(-q)}` : `+${semester2PyFloat(q)}`} $`;
        } else if (m === 0) {
            equation = `$y=${semester2PyFloat(q)}$`;
        } else {
            const fraction = `\\frac{${m}}{${denominator}}`;
            equation = q === 0
                ? `$y=${fraction}\\cdot x$`
                : `$y=${fraction}\\cdot x${q < 0 ? `-${semester2PyFloat(-q)}` : `+${semester2PyFloat(q)}`} $`;
        }
        equations.push(equation);

        let ax = 0;
        let ay = q;
        let bx = 0;
        let by = q;
        for (let x = -5; x <= 5; x += 1) {
            const y = slope * x + q;
            if (y >= -4 && y <= 4) {
                if (bx === ax && by === ay) {
                    ax = x;
                    ay = y;
                } else if (x !== ax) {
                    bx = x;
                    by = y;
                    break;
                }
            }
        }
        lines.push({ m: slope, q, ax, ay, bx, by });
    }

    const graphData = lines
        .map((line) => [line.m, line.q, line.ax, line.ay, line.bx, line.by].join(","))
        .join(";");
    const exercise = `Skizzieren Sie die beiden Funktionen:\n${equations.join(",  ")}`;
    const solution = `${equations.join("\n")}\n\n{{linear-graph:${graphData}}}`;
    return [exercise, solution];
};

const semester2Exercises = [
    { id: "gleichungssystem", topic: "Gleichungssysteme", label: "Lineares Gleichungssystem lösen", generate: multiQuestion(semester2Gleichungssystem, "Lösen Sie das Gleichungssystem.") },
    { id: "gleichungssystem_graphisch", topic: "Gleichungssysteme", label: "Gleichungssystem grafisch lösen", generate: multiQuestion(semester2GleichungssystemGraphisch, "Lösen Sie das Gleichungssystem grafisch.") },
    { id: "functional_relations", topic: "Funktionen I", label: "Funktion oder Relation erkennen", generate: semester2FunctionalRelations },
    { id: "definitionsbereich_bruchterme", topic: "Bruchterme", label: "Definitionsbereich von Bruchtermen", generate: semester2DefinitionsbereichBruchterme },
    { id: "bruchterme_kuerzen", topic: "Bruchterme", label: "Bruchterme kürzen", generate: semester2BruchtermeKuerzen },
    { id: "bruchungleichungen_grafisch", topic: "Bruchterme", label: "Bruchungleichungen grafisch (einfach)", generate: multiQuestion(semester2BruchungleichungGrafisch, "Lösen Sie die Ungleichung grafisch mit einem Vorzeichenschema auf dem Zahlenstrahl.", 4) },
    { id: "bruchungleichungen_grafisch_schwer", topic: "Bruchterme", label: "Bruchungleichungen grafisch (schwer)", generate: multiQuestion(semester2BruchungleichungGrafischSchwer, "Bringen Sie alles auf eine Seite und lösen Sie die Ungleichung grafisch mit einem Vorzeichenschema auf dem Zahlenstrahl.", 4) },
    { id: "kettenbruch", topic: "Bruchterme", label: "Kettenbruch vereinfachen", generate: multiQuestion(semester2Kettenbruch, "Vereinfachen Sie den Kettenbruch.") },
    { id: "zinsaufgabe_generieren", topic: "Gleichungen", label: "Zinsaufgabe", generate: semester2ZinsaufgabeGenerieren },
    { id: "leistungsaufgabe_generieren", topic: "Gleichungen", label: "Leistungsaufgabe", generate: semester2LeistungsaufgabeGenerieren },
    { id: "generate_mixing_task", topic: "Gleichungen", label: "Mischungsaufgabe", generate: semester2GenerateMixingTask },
    { id: "generate_number_riddle", topic: "Gleichungen", label: "Zahlenrätsel", generate: semester2GenerateNumberRiddle },
    { id: "bruchterme_addieren", topic: "Bruchterme", label: "Bruchterme addieren", generate: multiQuestion(semester2BruchtermeAddieren, "Addieren Sie die Bruchterme und vereinfachen Sie.") },
    { id: "bruchterme_addieren_schwer", topic: "Bruchterme", label: "Bruchterme addieren (schwierig)", generate: multiQuestion(semester2BruchtermeAddierenSchwer, "Addieren Sie die Bruchterme und vereinfachen Sie.") },
    { id: "fallunterscheidung_linear", topic: "Gleichungen", label: "Lineare Gleichung mit Fallunterscheidung", generate: multiQuestion(semester2FallunterscheidungLinear, "Lösen Sie die Gleichung nach x auf. Unterscheiden Sie die Fälle.") },
    { id: "parametergleichung_linear", topic: "Gleichungen", label: "Lineare Parametergleichung", generate: multiQuestion(semester2ParametergleichungLinear, "Lösen Sie die Gleichung nach x auf.") },
    { id: "forensic_humansize", topic: "Funktionen I", label: "Körpergrösse aus Knochenmassen schätzen", generate: semester2ForensicHumansize },
    { id: "bruchgleichungen_2", topic: "Gleichungen", label: "Bruchgleichungen (Typ 2)", generate: multiQuestion(semester2Bruchgleichungen2, "Lösen Sie die Gleichung.") },
    { id: "bruchgleichungen_3", topic: "Gleichungen", label: "Bruchgleichungen (Typ 3)", generate: multiQuestion(semester2Bruchgleichungen3, "Lösen Sie die Gleichung.") },
    { id: "funktionsdarstellung", topic: "Funktionen I", label: "Funktionsterm darstellen", generate: multiQuestion(semester2Funktionsdarstellung, "Stellen Sie die Funktion grafisch dar.") },
    { id: "generate_read_linfunction", topic: "Funktionen I", label: "Lineare Funktionen ablesen", generate: semester2ReadLinfunction },
    { id: "generate_draw_linfunction", topic: "Funktionen I", label: "Lineare Funktionen zeichnen", generate: semester2DrawLinfunction },
];

const semester2Omitted = [
    {
        id: "funktionstypen",
        label: "Funktionstypen erkennen",
        reason: "The Python function only defines examples and returns no exercise/result pair.",
    },
];
