"use strict";

const pick = (items) => items[randomInt(0, items.length - 1)];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomNonzero(min, max) {
  let value = 0;
  while (value === 0) value = randomInt(min, max);
  return value;
}

function gcd(a, b) {
  a = Math.abs(Math.trunc(a));
  b = Math.abs(Math.trunc(b));
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function simplifyFraction(a, b) {
  const divisor = gcd(a, b);
  const reducedB = b / divisor;
  const reducedA = a / divisor;
  const sign = reducedA * reducedB < 0 ? "-" : "";

  if (Math.abs(reducedB) === 1) {
    return Number.isInteger(reducedA) ? `${reducedA}.0` : String(reducedA);
  }
  return `${sign}\\frac{${Math.abs(reducedA)}}{${Math.abs(reducedB)}}`;
}

function formatRational(value) {
  for (const denominator of [1, 2, 3, 4]) {
    const numerator = Math.round(value * denominator);
    if (Math.abs(value - numerator / denominator) < 1e-10) {
      return denominator === 1 ? String(numerator) : simplifyFraction(numerator, denominator);
    }
  }
  return String(value);
}

function fixed(value, places) {
  return Number(value).toFixed(places);
}

function cleanSigns(text) {
  return text.replaceAll("+-", "-");
}

function domainForLinearRadicand(a, b) {
  const boundary = simplifyFraction(-b, a);
  if ((-b / a < 0 && b >= 0) || (-b / a > 0 && b < 0)) return `$[${boundary},\\infty[$`;
  if ((-b / a < 0 && b < 0) || (-b / a > 0 && b >= 0)) return `$]-\\infty,${boundary}]$`;
  return "$WTF$";
}

function biquadraticRootsResult(u, negativeB, discriminant, denominator, sign) {
  let result = "";
  if (u >= 0) {
    const root = Math.sqrt(u);
    result += `$x_1 = \\sqrt{\\frac{${negativeB}${sign}\\sqrt{D}}{${denominator}}} = ${fixed(root, 3)}$, `;
    result += `$x_2 = -\\sqrt{\\frac{${negativeB}${sign}\\sqrt{D}}{${denominator}}} = ${fixed(-root, 3)}$, `;
  } else {
    result += "keine reelle Lösung, ";
  }
  return result;
}

const parabolaCoefficients = [
  -1 / 2, 1 / 2, 1 / 4, -1 / 4, 1 / 3, -1, 3, 1, -1, 2 / 3,
  -2 / 3, 3 / 4, -3 / 4, 1, 1, 2, 2, -2, -1
];

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [items[i], items[j]] = [items[j], items[i]];
  }
}

function scheitelpunktStandard([u, v]) {
  const a = Number((pick([1 / 4, 1 / 3, 1 / 2, 3 / 4, 1, 3 / 2, 2, 3]) * pick([-1, 1])).toFixed(5));
  const c = Number((a * u ** 2 + v).toFixed(5));
  const b = Number((-2 * a * u).toFixed(5));
  const signB = b < 0 ? "-" : "+";
  const signC = c < 0 ? "-" : "+";
  return `$${a}x^2 ${signB}${Math.abs(b)}x${signC}${Math.abs(c)}$`;
}

function nullstellenStandard([x1, x2]) {
  const a = pick([1 / 4, 1 / 3, 1 / 2, 3 / 4, 1, 3 / 2, 2, 3]) * pick([-1, 1]);
  // formatPolynomial writes reduced fractions and leaves out "1x", "0x" and "+-".
  return formatPolynomial([a, -a * (x1 + x2), a * x1 * x2]);
}

// The curriculum: semesters and their topics, in teaching order. An exercise is shown in
// the semester whose list contains its topic, no matter which semesterN.js file defines it.
const curriculum = [
  { id: "semester1", label: "Semester 1", topics: ["Grundlagen", "Terme", "Ebene Geometrie", "Trigonometrie"] },
  { id: "semester2", label: "Semester 2", topics: ["Gleichungen", "Bruchterme", "Funktionen I", "Statistik"] },
  { id: "semester3", label: "Semester 3", topics: ["Kreisfiguren", "Quadratische Gleichungen", "Gleichungssysteme", "Quadratische Funktionen"] },
  { id: "semester4", label: "Semester 4", topics: ["Trigonometrie II", "Potenzfunktionen", "Logarithmen und Exponentialfunktionen", "Stereometrie"] },
  { id: "semester5", label: "Semester 5", topics: ["Wahrscheinlichkeitsrechnung", "Exponential- und Logarithmenfunktionen", "Folgen und Reihen", "Grenzwerte"] },
  { id: "semester6", label: "Semester 6", topics: ["Funktionen III", "Grundlagen Differentialrechnungen", "Anwendungen Differentialrechnungen"] },
  { id: "maturjahr", label: "Maturjahr", topics: ["Integralrechnung", "Vektoralgebra", "Vektorgeometrie", "Stochastik", "Ausbau Differentialrechnung"] }
];

const exerciseFiles = [
  ["semester1", semester1Exercises],
  ["semester2", semester2Exercises],
  ["semester3", semester3Exercises],
  ["semester4", semester4Exercises],
  ["semester5", semester5Exercises],
  ["semester6", semester6Exercises],
  ["maturjahr", semester7Exercises],
  ["maturjahr", semester8Exercises]
];

function placeholderExercise(semesterId, topic) {
  return {
    id: `platzhalter_${semesterId}_${topic}`,
    topic,
    label: `${topic}: noch keine Aufgabe`,
    placeholder: true,
    generate: () => [`*Für das Thema «${topic}» gibt es noch keine Aufgabe.*`, "–"]
  };
}

const semesters = curriculum.map(({ id, label, topics }) => ({ id, label, topics: [...topics], exercises: [] }));

for (const [fileSemesterId, exercises] of exerciseFiles) {
  for (const exercise of exercises) {
    let semester = semesters.find((item) => item.topics.includes(exercise.topic));
    if (!semester) {
      // Topic missing from the curriculum: keep it in its file's semester, listed after the others.
      console.warn(`Thema «${exercise.topic}» (${exercise.id}) steht nicht im Lehrplan.`);
      semester = semesters.find((item) => item.id === fileSemesterId);
      const topic = exercise.topic || "Sonstige";
      if (!semester.topics.includes(topic)) semester.topics.push(topic);
    }
    semester.exercises.push(exercise);
  }
}

for (const semester of semesters) {
  for (const topic of semester.topics) {
    if (!semester.exercises.some((exercise) => (exercise.topic || "Sonstige") === topic)) {
      semester.exercises.push(placeholderExercise(semester.id, topic));
    }
  }
}

// Exercises of a semester (optionally one topic), in curriculum topic order, then in the
// order of aufgaben-reihenfolge.js; exercises not listed there follow by label.
function semesterExercisesInOrder(semester, selectedTopic = "") {
  const topicIndex = (exercise) => semester.topics.indexOf(exercise.topic || "Sonstige");
  const manualOrder = typeof exerciseOrder === "object" && exerciseOrder ? exerciseOrder : {};
  const orderIndex = (exercise) => {
    const position = (manualOrder[exercise.topic || "Sonstige"] || []).indexOf(exercise.id);
    return position === -1 ? Infinity : position;
  };
  const byOrder = (a, b) => {
    const [first, second] = [orderIndex(a), orderIndex(b)];
    if (first === second) return 0;
    return first < second ? -1 : 1;
  };
  return semester.exercises
    .filter((exercise) => !selectedTopic || (exercise.topic || "Sonstige") === selectedTopic)
    .sort((a, b) => topicIndex(a) - topicIndex(b) || byOrder(a, b) || a.label.localeCompare(b.label, "de", { numeric: true }));
}

const semesterSelector = document.querySelector("#semester-select");
const topicSelector = document.querySelector("#topic-select");
const selector = document.querySelector("#exercise-select");
const exerciseCountInput = document.querySelector("#exercise-count");
const generateButton = document.querySelector("#generate-button");
const pdfButton = document.querySelector("#pdf-button");
const outputsContainer = document.querySelector("#outputs-container");
const printResultsContainer = document.querySelector("#print-results");
const status = document.querySelector("#status");

if (semesterSelector && selector && exerciseCountInput && generateButton && pdfButton && outputsContainer && printResultsContainer && status) {
  for (const semester of semesters) {
    const option = document.createElement("option");
    option.value = semester.id;
    option.textContent = semester.label;
    semesterSelector.append(option);
  }

  function populateTopicSelector() {
    if (!topicSelector) return;
    const semester = semesters.find((item) => item.id === semesterSelector.value);
    const topics = semester.topics;
    topicSelector.replaceChildren();
    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "Alle Themen";
    topicSelector.append(allOption);
    for (const topic of topics) {
      const option = document.createElement("option");
      option.value = topic;
      option.textContent = topic;
      topicSelector.append(option);
    }
  }

  function populateExerciseSelector() {
    const semester = semesters.find((item) => item.id === semesterSelector.value);
    selector.replaceChildren();
    const selectedTopic = topicSelector?.value || "";
    const exercises = semesterExercisesInOrder(semester, selectedTopic);
    for (const exercise of exercises) {
      const option = document.createElement("option");
      option.value = exercise.id;
      option.textContent = exercise.label;
      selector.append(option);
    }
    generateButton.disabled = exercises.length === 0;
  }

  // Last generated exercises (Markdown source), for the Markdown download
  let lastGenerated = null;

  function generateSelectedExercise() {
    const count = getExerciseCount();
    if (count === null) return;

    try {
      const generatedOutputs = document.createDocumentFragment();
      const semester = semesters.find((item) => item.id === semesterSelector.value);
      const selectedExercise = semester.exercises.find((item) => item.id === selector.value);
      if (!selectedExercise) throw new Error("Für dieses Semester ist keine Aufgabe ausgewählt.");
      const items = [];
      for (let index = 0; index < count; index += 1) {
        const generated = selectedExercise.generate();
        items.push(generated);
        generatedOutputs.append(createExerciseOutput(index + 1, generated[0], generated[1], selectedExercise.image));
      }
      outputsContainer.replaceChildren(generatedOutputs);
      lastGenerated = { exercise: selectedExercise, items };
      status.textContent = "";
    } catch (error) {
      lastGenerated = null;
      outputsContainer.replaceChildren();
      status.textContent = `Die Aufgabe konnte nicht erstellt werden: ${error.message}`;
      console.error(error);
    }
  }

  function getExerciseCount() {
    const count = Number(exerciseCountInput.value);
    if (!exerciseCountInput.checkValidity() || !Number.isInteger(count)) {
      status.textContent = "Geben Sie eine ganze Zahl von 1 bis 10 ein.";
      exerciseCountInput.focus();
      return null;
    }
    return count;
  }

  function createExerciseOutput(number, exercise, result, image) {
    const outputPair = document.createDocumentFragment();
    const exerciseCard = document.createElement("article");
    exerciseCard.className = "output-card exercise-card";
    const exerciseHeading = document.createElement("h2");
    exerciseHeading.textContent = `Aufgabe ${number}`;
    const exerciseContent = document.createElement("div");
    exerciseContent.className = "rendered-output";
    renderMarkdown(exerciseContent, exercise, image);
    exerciseCard.append(exerciseHeading, exerciseContent);

    const resultFoldout = document.createElement("details");
    resultFoldout.className = "result-foldout";
    const resultSummary = document.createElement("summary");
    resultSummary.textContent = `Lösung ${number}`;
    const resultCard = document.createElement("article");
    resultCard.className = "output-card result-card";
    const resultHeading = document.createElement("h2");
    resultHeading.textContent = `Lösung ${number}`;
    const resultContent = document.createElement("div");
    resultContent.className = "rendered-output";
    renderMarkdown(resultContent, result);
    resultCard.append(resultHeading, resultContent);
    resultFoldout.append(resultSummary, resultCard);

    outputPair.append(exerciseCard, resultFoldout);
    return outputPair;
  }

  // All exercises, then all solutions, as one Markdown document. Headings start at level 3
  // (### title and "Lösungen", #### each exercise/solution), so the text fits into a document
  // that already has its own # and ## headings.
  function generatedMarkdown({ exercise, items }) {
    const parts = [`### ${exercise.label}`, ""];
    if (exercise.image) {
      parts.push(`![${exercise.image.alt}](${new URL(exercise.image.src, document.baseURI).href})`, "");
    }
    items.forEach(([question], index) => parts.push(`#### Aufgabe ${index + 1}`, "", question.trim(), ""));
    parts.push("### Lösungen", "");
    items.forEach(([, solution], index) => parts.push(`#### Lösung ${index + 1}`, "", solution.trim(), ""));
    return parts.join("\n");
  }

  // Same Markdown to the clipboard. The Clipboard API needs a secure context; elsewhere
  // (e.g. some file:// previews) a hidden text field with execCommand("copy") is used.
  async function copyMarkdown() {
    if (!lastGenerated) {
      status.textContent = "Generieren Sie zuerst Aufgaben.";
      return;
    }
    const markdown = generatedMarkdown(lastGenerated);
    let copied = false;
    try {
      await navigator.clipboard.writeText(markdown);
      copied = true;
    } catch {
      const field = document.createElement("textarea");
      field.value = markdown;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.append(field);
      field.select();
      copied = document.execCommand("copy");
      field.remove();
    }
    status.textContent = copied
      ? "Markdown in die Zwischenablage kopiert."
      : "Kopieren nicht möglich: Der Browser erlaubt hier keinen Zugriff auf die Zwischenablage.";
  }

  generateButton.addEventListener("click", generateSelectedExercise);
  document.querySelector("#copy-markdown-button")?.addEventListener("click", copyMarkdown);
  pdfButton.addEventListener("click", () => {
    if (getExerciseCount() === null) return;
    const resultsHeading = document.createElement("h1");
    resultsHeading.textContent = "Lösungen";
    printResultsContainer.replaceChildren(resultsHeading);
    for (const resultCard of outputsContainer.querySelectorAll(".result-card")) {
      printResultsContainer.append(resultCard.cloneNode(true));
    }
    // On the printout the page title is the name of the exercise (also the suggested PDF file name).
    const pageTitle = document.querySelector("main h1");
    const originalHeading = pageTitle?.textContent;
    const originalDocumentTitle = document.title;
    if (pageTitle && lastGenerated) {
      pageTitle.textContent = lastGenerated.exercise.label;
      document.title = lastGenerated.exercise.label;
    }
    window.addEventListener("afterprint", () => {
      printResultsContainer.replaceChildren();
      if (pageTitle && lastGenerated) {
        pageTitle.textContent = originalHeading;
        document.title = originalDocumentTitle;
      }
    }, { once: true });
    window.print();
  });
  semesterSelector.addEventListener("change", () => {
    populateTopicSelector();
    populateExerciseSelector();
    generateSelectedExercise();
  });
  topicSelector?.addEventListener("change", () => {
    populateExerciseSelector();
    generateSelectedExercise();
  });
  selector.addEventListener("change", generateSelectedExercise);
  exerciseCountInput.addEventListener("change", generateSelectedExercise);
  populateTopicSelector();
  populateExerciseSelector();
  generateSelectedExercise();
}
