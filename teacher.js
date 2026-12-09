"use strict";

const teacherNameInput = document.querySelector("#student-names");
const teacherPdfButton = document.querySelector("#teacher-pdf-button");
const teacherOutput = document.querySelector("#teacher-output");
const selfAssessmentCheckbox = document.querySelector("#self-assessment");

function populateTeacherExerciseSelector() {
  const semester = semesters.find((item) => item.id === semesterSelector.value);
  selector.replaceChildren();
  const selectedTopic = topicSelector?.value || "";
  const exercises = semester.exercises.filter((exercise) =>
    !selectedTopic || (exercise.topic || "Sonstige") === selectedTopic
  );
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
  const topics = [...new Set(semester.exercises.map((exercise) => exercise.topic || "Sonstige"))]
    .sort((a, b) => a.localeCompare(b, "de"));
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

function createTeacherDocument(students, selectedExercise, exerciseCount, includeSelfAssessment = false) {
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

    student.exercises.forEach(([exercise], exerciseIndex) => {
      const exerciseArticle = document.createElement("article");
      exerciseArticle.className = "teacher-exercise";
      const exerciseHeading = document.createElement("h3");
      exerciseHeading.textContent = `Exercise ${exerciseIndex + 1}`;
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
      assessmentArticle.className = "teacher-exercise";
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
  answerHeading.textContent = "Solutions";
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
      solutionHeading.textContent = `Exercise ${exerciseIndex + 1}`;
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
  const exerciseCount = Number(exerciseCountInput.value);
  if (!exerciseCountInput.checkValidity() || !Number.isInteger(exerciseCount)) {
    status.textContent = "Enter a whole number from 1 to 10.";
    exerciseCountInput.focus();
    return;
  }

  const studentNames = teacherNameInput.value.split(",").map((name) => name.trim()).filter(Boolean);
  if (studentNames.length === 0) {
    status.textContent = "Enter at least one student name.";
    teacherNameInput.focus();
    return;
  }

  const semester = semesters.find((item) => item.id === semesterSelector.value);
  const selectedExercise = semester.exercises.find((item) => item.id === selector.value);
  if (!selectedExercise) {
    status.textContent = "Choose an exercise before creating the PDF.";
    return;
  }

  try {
    const generatedDocument = createTeacherDocument(studentNames, selectedExercise, exerciseCount, selfAssessmentCheckbox.checked);
    teacherOutput.replaceChildren(generatedDocument);
    status.textContent = `Created ${exerciseCount} exercise${exerciseCount === 1 ? "" : "s"} for ${studentNames.length} student${studentNames.length === 1 ? "" : "s"}. Choose Save as PDF in the print dialog.`;
    window.print();
  } catch (error) {
    teacherOutput.replaceChildren();
    status.textContent = `Could not create the student exercises: ${error.message}`;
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
teacherPdfButton.addEventListener("click", generateTeacherDocument);
