"use strict";

const teacherNameInput = document.querySelector("#student-names");
const teacherGenerateButton = document.querySelector("#teacher-generate-button");
const teacherPdfButton = document.querySelector("#teacher-pdf-button");
const teacherOutput = document.querySelector("#teacher-output");
const selfAssessmentCheckbox = document.querySelector("#self-assessment");
const ratingGridCheckbox = document.querySelector("#rating-grid");

function populateTeacherExerciseSelector() {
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
}

function populateTeacherTopicSelector() {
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

function createTeacherDocument(students, selectedExercise, exerciseCount, includeSelfAssessment = false, includeRating = false) {
  const documentFragment = document.createDocumentFragment();
  const generatedByStudent = students.map((name) => ({
    name,
    exercises: Array.from({ length: exerciseCount }, () => selectedExercise.generate())
  }));
  const exerciseSections = document.createElement("div");
  exerciseSections.className = "teacher-exercise-sections";

  generatedByStudent.forEach((student) => {
    const sheet = document.createElement("section");
    sheet.className = "teacher-student-sheet";
    const heading = document.createElement("h2");
    heading.textContent = student.name;
    sheet.append(heading);
    if (includeRating) {
      // Grid for the teacher to tick: points 0 to 3, right under the name.
      const rating = document.createElement("p");
      rating.className = "teacher-rating-grid";
      rating.textContent = "0:☐ 1:☐ 2:☐ 3:☐";
      sheet.append(rating);
    }

    student.exercises.forEach(([exercise], exerciseIndex) => {
      const exerciseArticle = document.createElement("article");
      exerciseArticle.className = "teacher-exercise";
      const exerciseHeading = document.createElement("h3");
      exerciseHeading.textContent = `Aufgabe ${exerciseIndex + 1}`;
      const content = document.createElement("div");
      content.className = "rendered-output";
      renderMarkdown(content, exercise, selectedExercise.image);
      exerciseArticle.append(exerciseHeading, content);
      sheet.append(exerciseArticle);
    });

    if (includeSelfAssessment) {
      // Teacher-only: appended after the student's exercises, no entry in the answer key.
      const [assessment] = semester1FormalesAssessment();
      const assessmentArticle = document.createElement("article");
      assessmentArticle.className = "teacher-exercise teacher-self-assessment";
      const assessmentHeading = document.createElement("h3");
      assessmentHeading.textContent = "Formale Selbsteinschätzung";
      const content = document.createElement("div");
      content.className = "rendered-output";
      renderMarkdown(content, assessment);
      assessmentArticle.append(assessmentHeading, content);
      sheet.append(assessmentArticle);
    }

    exerciseSections.append(sheet);
  });
  documentFragment.append(exerciseSections);

  const answerKey = document.createElement("section");
  answerKey.className = "teacher-answer-key";
  const answerHeading = document.createElement("h2");
  answerHeading.textContent = "Lösungen";
  answerKey.append(answerHeading);

  generatedByStudent.forEach((student) => {
    const studentSolutions = document.createElement("section");
    studentSolutions.className = "teacher-student-solutions";
    const studentHeading = document.createElement("h3");
    studentHeading.textContent = student.name;
    studentSolutions.append(studentHeading);

    student.exercises.forEach(([, result], exerciseIndex) => {
      const solutionArticle = document.createElement("article");
      solutionArticle.className = "teacher-solution";
      const solutionHeading = document.createElement("h4");
      solutionHeading.textContent = `Aufgabe ${exerciseIndex + 1}`;
      const content = document.createElement("div");
      content.className = "rendered-output";
      renderMarkdown(content, result);
      solutionArticle.append(solutionHeading, content);
      studentSolutions.append(solutionArticle);
    });
    answerKey.append(studentSolutions);
  });
  documentFragment.append(answerKey);
  return documentFragment;
}

function generateTeacherDocument() {
  status.textContent = "";
  teacherOutput.replaceChildren();
  teacherPdfButton.disabled = true;
  const exerciseCount = Number(exerciseCountInput.value);
  if (!exerciseCountInput.checkValidity() || !Number.isInteger(exerciseCount)) {
    status.textContent = "Geben Sie eine ganze Zahl von 1 bis 10 ein.";
    exerciseCountInput.focus();
    return;
  }

  const studentNames = parseStudentNames(teacherNameInput.value);
  if (studentNames.length === 0) {
    status.textContent = "Geben Sie mindestens einen Namen ein.";
    teacherNameInput.focus();
    return;
  }

  const semester = semesters.find((item) => item.id === semesterSelector.value);
  const selectedExercise = semester.exercises.find((item) => item.id === selector.value);
  if (!selectedExercise) {
    status.textContent = "Wählen Sie eine Aufgabe, bevor Sie die Aufgaben generieren.";
    return;
  }

  try {
    const generatedDocument = createTeacherDocument(studentNames, selectedExercise, exerciseCount, selfAssessmentCheckbox.checked, ratingGridCheckbox.checked);
    teacherOutput.replaceChildren(generatedDocument);
    teacherPdfButton.disabled = false;
    status.textContent = `${exerciseCount} ${exerciseCount === 1 ? "Aufgabe" : "Aufgaben"} für ${studentNames.length} Schüler erstellt. Kontrollieren Sie die Aufgaben und klicken Sie dann auf «PDF erstellen».`;
  } catch (error) {
    teacherOutput.replaceChildren();
    status.textContent = `Die Aufgaben konnten nicht erstellt werden: ${error.message}`;
    console.error(error);
  }
}

for (const semester of semesters) {
  const option = document.createElement("option");
  option.value = semester.id;
  option.textContent = semester.label;
  semesterSelector.append(option);
}

populateTeacherTopicSelector();
populateTeacherExerciseSelector();
semesterSelector.addEventListener("change", () => {
  populateTeacherTopicSelector();
  populateTeacherExerciseSelector();
});
topicSelector?.addEventListener("change", populateTeacherExerciseSelector);
teacherGenerateButton.addEventListener("click", generateTeacherDocument);

// Fills the name box with random group names (one exercise sheet per group).
const groupCountInput = document.querySelector("#group-count");
document.querySelector("#insert-group-names-button").addEventListener("click", () => {
  const count = Number(groupCountInput.value);
  if (!Number.isInteger(count) || count < 1 || count > groupNames.length) {
    status.textContent = `Geben Sie eine Anzahl Gruppen von 1 bis ${groupNames.length} ein.`;
    groupCountInput.focus();
    return;
  }
  status.textContent = "";
  teacherNameInput.value = randomGroupNames(count).join(", ");
});
// Prints exactly the exercises shown on the page, without generating new ones.
teacherPdfButton.addEventListener("click", () => {
  if (!teacherOutput.hasChildNodes()) {
    status.textContent = "Generieren Sie zuerst die Aufgaben.";
    return;
  }
  window.print();
});
