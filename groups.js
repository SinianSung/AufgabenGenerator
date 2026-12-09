"use strict";

const groupNames = [
  "Strategic Owls",
  "Joyful Otters",
  "Daring Foxes",
  "Brilliant Octopuses",
  "Nimble Squirrels",
  "Majestic Bison",
  "Clever Raccoons",
  "Soaring Falcons",
  "Curious Hedgehogs",
  "Fearless Lynxes",
  "Wise Dolphins",
  "Mighty Badgers",
  "Swift Hummingbirds"
];
const maxGroups = groupNames.length;

const groupNameInput = document.querySelector("#student-names");
const groupSizeInput = document.querySelector("#group-size");
const groupsButton = document.querySelector("#groups-button");
const groupsOutput = document.querySelector("#groups-output");
const groupsStatus = document.querySelector("#status");

// Fisher-Yates shuffle on a copy.
function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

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

  const students = groupNameInput.value.split(",").map((name) => name.trim()).filter(Boolean);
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
  const names = shuffled(groupNames).slice(0, groupCount);
  const grid = document.createElement("div");
  grid.className = "groups-grid";
  names.forEach((name, index) => {
    grid.append(createGroupCard(name, order.slice(index * size, (index + 1) * size), ""));
  });

  const jokers = order.slice(groupCount * size);
  if (jokers.length > 0) {
    grid.append(createGroupCard("Joker – Gruppe frei wählen", jokers, "joker-card"));
  }
  groupsOutput.append(grid);
}

groupsButton.addEventListener("click", assignGroups);
