"use strict";

const maxGroups = groupNames.length;

const groupNameInput = document.querySelector("#student-names");
const groupSizeInput = document.querySelector("#group-size");
const groupsButton = document.querySelector("#groups-button");
const groupsOutput = document.querySelector("#groups-output");
const groupsStatus = document.querySelector("#status");

function createGroupCard(title, members, className) {
  const card = document.createElement("article");
  card.className = `group-card ${className}`;
  const heading = document.createElement("h2");
  heading.textContent = title;
  const list = document.createElement("ul");
  for (const member of members) {
    const item = document.createElement("li");
    item.textContent = member;
    list.append(item);
  }
  card.append(heading, list);
  return card;
}

function assignGroups() {
  groupsStatus.textContent = "";
  groupsOutput.replaceChildren();

  const students = parseStudentNames(groupNameInput.value);
  const size = Number(groupSizeInput.value);

  if (!Number.isInteger(size) || size < 2) {
    groupsStatus.textContent = "Die Gruppengrösse muss eine ganze Zahl ab 2 sein.";
    groupSizeInput.focus();
    return;
  }
  if (students.length < size) {
    groupsStatus.textContent = `Für Gruppen mit ${size} Schülern braucht es mindestens ${size} Namen.`;
    groupNameInput.focus();
    return;
  }

  const groupCount = Math.min(Math.floor(students.length / size), maxGroups);
  if (Math.floor(students.length / size) > maxGroups) {
    groupsStatus.textContent = `Es gibt höchstens ${maxGroups} Gruppen; die übrigen Schüler sind Joker.`;
  }

  const order = shuffled(students);
  const names = randomGroupNames(groupCount);
  const grid = document.createElement("div");
  grid.className = "groups-grid";
  names.forEach((name, index) => {
    grid.append(createGroupCard(name, order.slice(index * size, (index + 1) * size), ""));
  });

  const groups = names.map((name, index) => ({
    title: name,
    members: order.slice(index * size, (index + 1) * size),
  }));
  const jokers = order.slice(groupCount * size);
  if (jokers.length > 0) {
    const jokerTitle = "Joker – Gruppe frei wählen";
    grid.append(createGroupCard(jokerTitle, jokers, "joker-card"));
    groups.push({ title: jokerTitle, members: jokers });
  }
  groupsOutput.append(grid, createCopyBox(names, groupsToMarkdown(groups)));
}

async function copyText(text, fallbackField) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback: execCommand copies the selection, so put the text in the field briefly.
    const original = fallbackField.value;
    fallbackField.value = text;
    fallbackField.select();
    document.execCommand("copy");
    fallbackField.value = original;
  }
}

function groupsToMarkdown(groups) {
  return groups
    .map(({ title, members }) => [`## ${title}`, ...members.map((member) => `- ${member}`)].join("\n"))
    .join("\n\n");
}

// Group names as a comma-separated list, ready to paste into the teacher page
// (one exercise sheet per group), plus a button that copies the whole grouping
// as Markdown without showing it.
function createCopyBox(names, markdown) {
  const box = document.createElement("div");
  box.className = "controls group-copy-box";
  const label = document.createElement("label");
  label.htmlFor = "group-name-list";
  label.textContent = "Gruppennamen für den Aufgaben-Generator (ganze Klasse)";
  const text = document.createElement("textarea");
  text.id = "group-name-list";
  text.readOnly = true;
  text.rows = 2;
  text.value = names.join(", ");
  const feedback = document.createElement("span");
  feedback.className = "copy-feedback";
  feedback.setAttribute("role", "status");
  const createButton = (caption, getText, message) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = caption;
    button.addEventListener("click", async () => {
      await copyText(getText(), text);
      feedback.textContent = message;
    });
    return button;
  };
  const actions = document.createElement("div");
  actions.className = "group-copy-actions";
  actions.append(
    createButton("Kopieren", () => text.value, "Kopiert ✓"),
    createButton("Gruppeneinteilung als Markdown kopieren", () => markdown, "Markdown kopiert ✓"),
    feedback,
  );
  box.append(label, text, actions);
  return box;
}

groupsButton.addEventListener("click", assignGroups);
