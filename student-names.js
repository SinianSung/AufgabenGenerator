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
