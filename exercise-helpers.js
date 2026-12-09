"use strict";

// Shared helpers for the exercise generators. Loaded before the semester files.

// --- Formatting terms -------------------------------------------------------

// Number as LaTeX: integers as is, simple fractions as \frac (e.g. 0.5 -> \frac{1}{2}).
function formatCoefficientValue(value) {
  if (Number.isInteger(value)) return String(value);
  for (let denominator = 2; denominator <= 12; denominator += 1) {
    const numerator = Math.round(value * denominator);
    if (Math.abs(value - numerator / denominator) < 1e-9) return `\\frac{${numerator}}{${denominator}}`;
  }
  return String(Number(value.toFixed(4)));
}

// Sum of terms [[coefficient, variable part], ...] without "1x", "+0y" or "+-":
// formatTerms([[1, "m"], [-5, "p"]]) -> "m-5p".
function formatTerms(terms) {
  let text = "";
  for (const [coefficient, variablePart] of terms) {
    if (coefficient === 0) continue;
    const absolute = Math.abs(coefficient);
    const number = variablePart && absolute === 1 ? "" : formatCoefficientValue(absolute);
    const sign = coefficient < 0 ? "-" : text ? "+" : "";
    text += `${sign}${number}${variablePart}`;
  }
  return text || "0";
}

// Polynomial from coefficients [highest power, ..., constant]: [2, 0, -3] -> "2x^2-3".
function formatPolynomial(coefficients, variable = "x") {
  const degree = coefficients.length - 1;
  return formatTerms(coefficients.map((coefficient, index) => {
    const power = degree - index;
    return [coefficient, power === 0 ? "" : power === 1 ? variable : `${variable}^${power}`];
  }));
}

// --- Several questions in one exercise --------------------------------------

const multiQuestionLabels = ["a", "b", "c", "d", "e", "f", "g", "h"];

// "$$...$$" would put each formula on its own line; keep it next to the label but
// render it at full size (fractions etc.) with \displaystyle.
function inlineDisplayMath(text) {
  return text.replace(/\$\$([\s\S]+?)\$\$/g, (_, formula) => `$\\displaystyle ${formula.trim()}$`);
}

function labelMultiQuestionItem(label, text) {
  const body = inlineDisplayMath(String(text).trim());
  // Graphs ({{...}}) and tables (|...|) are only recognised at the start of a line.
  return /^(\{\{|\|)/.test(body) ? `${label})\n${body}` : `${label}) ${body}`;
}

function joinMultiQuestionItems(items) {
  // Multi-line items get a blank line between them so each stays its own block.
  return items.join(items.some((item) => item.includes("\n")) ? "\n\n" : "\n");
}

// Turns a generator for one question into one for `count` questions a), b), c), ...
// with a shared instruction and all solutions in one result.
function multiQuestion(generate, instruction, count = 5) {
  return function generateMultiQuestion() {
    const pairs = Array.from({ length: count }, () => generate());
    const questions = pairs.map(([question], index) => labelMultiQuestionItem(multiQuestionLabels[index], question));
    const answers = pairs.map(([, answer], index) => labelMultiQuestionItem(multiQuestionLabels[index], answer));
    return [`${instruction}\n\n${joinMultiQuestionItems(questions)}`, joinMultiQuestionItems(answers)];
  };
}
