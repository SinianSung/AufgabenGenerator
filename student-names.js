"use strict";

// Parses the student names typed or pasted by the teacher. Also accepts a Python list
// (["Alex", "Sam"]) and ";" as delimiter instead of ",".
function parseStudentNames(text) {
  return text
    .replace(/;/g, ",")
    .replace(/[\[\]"]/g, "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

// Group names, shared by the group page and the teacher page.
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

// Fisher-Yates shuffle on a copy.
function shuffled(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Random selection of `count` different group names.
function randomGroupNames(count) {
  return shuffled(groupNames).slice(0, count);
}
