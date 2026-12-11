"use strict";

// Folgen visualisieren: explizite Formel a_n = ... (mit Parametern a, b, c) eingeben,
// die ersten Glieder erscheinen als Tabelle, im Koordinatensystem und auf der Zahlengeraden.
// Uses renderLatex and renderSequenceGraph from markdown.js.

const sequenceTermCount = 12;
const sequenceParameters = ["a", "b", "c"];
const sequenceFunctions = {
  sqrt: Math.sqrt,
  wurzel: Math.sqrt,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
  abs: Math.abs
};
const sequenceConstants = { pi: Math.PI, e: Math.E };

// --- Formula parser ---------------------------------------------------------
// Grammar: sum = product (("+"|"-") product)*; product = unary (("*"|"/"|implicit) unary)*;
// unary = ("-"|"+") unary | power; power = postfix ("^" unary)?; postfix = primary "!"*;
// primary = number | name | function "(" sum ")" | "(" sum ")" | "|" sum "|".

function tokenizeSequenceFormula(text) {
  const source = text
    .replace(/,/g, ".")
    .replace(/[·×]/g, "*")
    .replace(/:/g, "/")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/[−–]/g, "-");
  const tokens = [];
  let index = 0;
  while (index < source.length) {
    const character = source[index];
    if (/\s/.test(character)) {
      index += 1;
      continue;
    }
    const number = source.slice(index).match(/^(\d+\.?\d*|\.\d+)/);
    if (number) {
      tokens.push({ type: "number", value: Number(number[0]), text: number[0] });
      index += number[0].length;
      continue;
    }
    const name = source.slice(index).match(/^[A-Za-z]+/);
    if (name) {
      // Split names like "an" or "2pin" into known pieces: functions/constants first, then single letters.
      let word = name[0].toLowerCase();
      while (word) {
        const known = [...Object.keys(sequenceFunctions), ...Object.keys(sequenceConstants)]
          .sort((x, y) => y.length - x.length)
          .find((candidate) => word.startsWith(candidate));
        const piece = known || word[0];
        tokens.push({ type: "name", value: piece });
        word = word.slice(piece.length);
      }
      index += name[0].length;
      continue;
    }
    if ("+-*/^()!|".includes(character)) {
      tokens.push({ type: "symbol", value: character });
      index += 1;
      continue;
    }
    throw new Error(`Unbekanntes Zeichen «${character}».`);
  }
  return tokens;
}

function parseSequenceFormula(text) {
  const tokens = tokenizeSequenceFormula(text);
  if (!tokens.length) throw new Error("Bitte eine Formel eingeben.");
  let position = 0;
  let openBars = 0;
  const peek = () => tokens[position];
  const isSymbol = (value) => peek() && peek().type === "symbol" && peek().value === value;
  const expect = (value) => {
    if (!isSymbol(value)) throw new Error(`«${value}» fehlt.`);
    position += 1;
  };

  const parseSum = () => {
    let node = parseProduct();
    while (isSymbol("+") || isSymbol("-")) {
      const operator = peek().value;
      position += 1;
      node = { type: operator === "+" ? "add" : "sub", left: node, right: parseProduct() };
    }
    return node;
  };
  const startsFactor = () => {
    const token = peek();
    if (!token) return false;
    if (token.type === "number" || token.type === "name") return true;
    // "|" starts an absolute value only if no bar is open (otherwise it closes one).
    return token.type === "symbol" && (token.value === "(" || (token.value === "|" && openBars === 0));
  };
  const parseProduct = () => {
    let node = parseUnary();
    for (;;) {
      if (isSymbol("*") || isSymbol("/")) {
        const operator = peek().value;
        position += 1;
        node = { type: operator === "*" ? "mul" : "div", left: node, right: parseUnary() };
      } else if (startsFactor()) {
        node = { type: "mul", left: node, right: parseUnary(), implicit: true };
      } else {
        return node;
      }
    }
  };
  const parseUnary = () => {
    if (isSymbol("-")) {
      position += 1;
      return { type: "neg", value: parseUnary() };
    }
    if (isSymbol("+")) {
      position += 1;
      return parseUnary();
    }
    return parsePower();
  };
  const parsePower = () => {
    const base = parsePostfix();
    if (isSymbol("^")) {
      position += 1;
      return { type: "pow", base, exponent: parseUnary() };
    }
    return base;
  };
  const parsePostfix = () => {
    let node = parsePrimary();
    while (isSymbol("!")) {
      position += 1;
      node = { type: "factorial", value: node };
    }
    return node;
  };
  const parsePrimary = () => {
    const token = peek();
    if (!token) throw new Error("Die Formel ist unvollständig.");
    position += 1;
    if (token.type === "number") return { type: "number", value: token.value, text: token.text };
    if (token.type === "name") {
      if (Object.hasOwn(sequenceFunctions, token.value)) {
        if (!isSymbol("(")) throw new Error(`Nach «${token.value}» braucht es eine Klammer, z. B. ${token.value}(n).`);
        position += 1;
        const argument = parseSum();
        expect(")");
        return { type: "function", name: token.value, argument };
      }
      if (Object.hasOwn(sequenceConstants, token.value)) return { type: "constant", name: token.value };
      if (token.value === "n" || sequenceParameters.includes(token.value)) return { type: "variable", name: token.value };
      throw new Error(`Unbekannter Name «${token.value}». Erlaubt sind n, a, b, c, pi, e und Funktionen wie sqrt(…).`);
    }
    if (token.value === "(") {
      const inner = parseSum();
      expect(")");
      return { type: "group", value: inner };
    }
    if (token.value === "|") {
      openBars += 1;
      const inner = parseSum();
      openBars -= 1;
      expect("|");
      return { type: "function", name: "abs", argument: inner };
    }
    throw new Error(`Unerwartetes Zeichen «${token.value}».`);
  };

  const tree = parseSum();
  if (position < tokens.length) throw new Error(`Unerwartetes Zeichen «${tokens[position].value}».`);
  return tree;
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0 || value > 170) return NaN;
  let result = 1;
  for (let factor = 2; factor <= value; factor += 1) result *= factor;
  return result;
}

function evaluateSequenceTree(node, variables) {
  const evaluate = (child) => evaluateSequenceTree(child, variables);
  switch (node.type) {
    case "number": return node.value;
    case "constant": return sequenceConstants[node.name];
    case "variable": return variables[node.name];
    case "group": return evaluate(node.value);
    case "neg": return -evaluate(node.value);
    case "add": return evaluate(node.left) + evaluate(node.right);
    case "sub": return evaluate(node.left) - evaluate(node.right);
    case "mul": return evaluate(node.left) * evaluate(node.right);
    case "div": return evaluate(node.left) / evaluate(node.right);
    case "pow": return evaluate(node.base) ** evaluate(node.exponent);
    case "factorial": return factorial(evaluate(node.value));
    case "function": return sequenceFunctions[node.name](evaluate(node.argument));
    default: return NaN;
  }
}

function sequenceTreeUsesName(node, name) {
  if (!node || typeof node !== "object") return false;
  if (node.type === "variable" && node.name === name) return true;
  return ["left", "right", "value", "base", "exponent", "argument"].some((key) => sequenceTreeUsesName(node[key], name));
}

// --- Formula as LaTeX (for the display above the table) --------------------

function sequenceTreeToLatex(node) {
  const latex = sequenceTreeToLatex;
  const isSum = (child) => child.type === "add" || child.type === "sub";
  const wrap = (child, condition) => (condition ? `(${latex(child)})` : latex(child));
  switch (node.type) {
    case "number": return node.text;
    case "constant": return node.name === "pi" ? "\\pi" : "e";
    case "variable": return node.name;
    case "group": return node.value.type === "div" ? latex(node.value) : `(${latex(node.value)})`;
    case "neg": return `-${wrap(node.value, isSum(node.value))}`;
    case "add": return `${latex(node.left)}+${latex(node.right)}`;
    case "sub": return `${latex(node.left)}-${wrap(node.right, isSum(node.right))}`;
    case "mul": {
      const left = wrap(node.left, isSum(node.left));
      const right = wrap(node.right, isSum(node.right) || node.right.type === "neg");
      // "2n", "3a", "2(n+1)", "n(n+1)": write without a dot like in the input.
      const juxtapose = node.implicit && !(node.left.type === "number" && node.right.type === "number");
      return juxtapose ? `${left}${right}` : `${left}\\cdot ${right}`;
    }
    case "div": {
      const strip = (child) => (child.type === "group" ? child.value : child);
      return `\\frac{${latex(strip(node.left))}}{${latex(strip(node.right))}}`;
    }
    case "pow": {
      const base = node.base;
      const simple = base.type === "variable" || base.type === "constant"
        || (base.type === "group" && base.value.type !== "div")
        || (base.type === "number");
      const baseLatex = simple ? latex(base) : `(${latex(base)})`;
      const exponent = node.exponent.type === "group" ? node.exponent.value : node.exponent;
      return `${baseLatex}^{${latex(exponent)}}`;
    }
    case "factorial": {
      const simple = ["number", "variable", "group"].includes(node.value.type);
      return `${simple ? latex(node.value) : `(${latex(node.value)})`}!`;
    }
    case "function": {
      const inner = node.argument.type === "group" ? node.argument.value : node.argument;
      if (node.name === "sqrt" || node.name === "wurzel") return `\\sqrt{${latex(inner)}}`;
      if (node.name === "abs") return `|${latex(inner)}|`;
      return `\\${node.name}(${latex(inner)})`;
    }
    default: return "?";
  }
}

// --- Values -------------------------------------------------------------------

// Exact fraction for values like 0.4 or 1/3 (denominator up to 1000), otherwise null.
function sequenceFractionLatex(value) {
  if (!Number.isFinite(value) || Math.abs(value) > 1e9) return null;
  for (let denominator = 1; denominator <= 1000; denominator += 1) {
    const numerator = Math.round(value * denominator);
    if (Math.abs(value * denominator - numerator) < 1e-9 * Math.max(1, Math.abs(numerator))) {
      if (denominator === 1) return String(numerator);
      const sign = numerator < 0 ? "-" : "";
      return `${sign}\\frac{${Math.abs(numerator)}}{${denominator}}`;
    }
  }
  return null;
}

function sequenceDecimal(value) {
  if (!Number.isFinite(value)) return "–";
  if (Math.abs(value) >= 1e6) return value.toExponential(4).replace("e+", "·10^");
  return String(Number(value.toFixed(4)));
}

// --- Page -------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  const formulaInput = document.querySelector("#sequence-formula");
  if (!formulaInput) return;
  const limitInput = document.querySelector("#sequence-limit");
  const parameterInputs = Object.fromEntries(sequenceParameters.map((name) => [name, document.querySelector(`#parameter-${name}`)]));
  const message = document.querySelector("#sequence-message");
  const formulaDisplay = document.querySelector("#sequence-formula-display");
  const graphContainer = document.querySelector("#sequence-graph");
  const tableBody = document.querySelector("#sequence-table tbody");

  // Start from the address (?formel=...&a=...), so a sequence can be shared as a link.
  const query = new URLSearchParams(window.location.search);
  if (query.get("formel")) formulaInput.value = query.get("formel");
  if (query.get("grenzwert")) limitInput.value = query.get("grenzwert");
  for (const name of sequenceParameters) {
    if (query.get(name) !== null && Number.isFinite(Number(query.get(name)))) parameterInputs[name].value = query.get(name);
  }

  const showMessage = (text) => {
    message.textContent = text;
    message.hidden = !text;
  };

  const update = () => {
    const variables = Object.fromEntries(sequenceParameters.map((name) => [name, Number(parameterInputs[name].value) || 0]));
    let tree;
    try {
      tree = parseSequenceFormula(formulaInput.value);
    } catch (error) {
      showMessage(error.message);
      formulaInput.setAttribute("aria-invalid", "true");
      return;
    }
    formulaInput.removeAttribute("aria-invalid");

    let limit = null;
    if (limitInput.value.trim()) {
      try {
        limit = evaluateSequenceTree(parseSequenceFormula(limitInput.value), { ...variables, n: NaN });
      } catch (error) {
        limit = NaN;
      }
    }

    const terms = Array.from({ length: sequenceTermCount }, (_, index) => {
      const value = evaluateSequenceTree(tree, { ...variables, n: index + 1 });
      return Number.isFinite(value) ? value : NaN;
    });

    const notes = [];
    if (!sequenceTreeUsesName(tree, "n")) notes.push("Die Formel enthält kein n: Alle Glieder sind gleich.");
    const undefinedTerms = terms.map((value, index) => (Number.isFinite(value) ? null : `a${index + 1}`)).filter(Boolean);
    if (undefinedTerms.length) notes.push(`Nicht definiert: ${undefinedTerms.join(", ")}.`);
    if (limit !== null && !Number.isFinite(limit)) {
      notes.push("Der Grenzwert ist keine Zahl und wird nicht eingezeichnet.");
      limit = null;
    }
    showMessage(notes.join(" "));

    const parameterValues = sequenceParameters
      .filter((name) => sequenceTreeUsesName(tree, name))
      .map((name) => `${name}=${variables[name]}`);
    formulaDisplay.replaceChildren(renderLatex(
      `\\displaystyle a_n=${sequenceTreeToLatex(tree)}${parameterValues.length ? `\\quad\\text{mit }${parameterValues.join(",\\ ")}` : ""}`,
      "block"
    ));

    tableBody.replaceChildren(...terms.map((value, index) => {
      const row = document.createElement("tr");
      const nCell = document.createElement("td");
      nCell.textContent = String(index + 1);
      const exactCell = document.createElement("td");
      const fraction = sequenceFractionLatex(value);
      if (fraction !== null) exactCell.append(renderLatex(`\\displaystyle ${fraction}`));
      else exactCell.textContent = Number.isFinite(value) ? "–" : "nicht definiert";
      const decimalCell = document.createElement("td");
      decimalCell.textContent = sequenceDecimal(value);
      row.append(nCell, exactCell, decimalCell);
      return row;
    }));

    graphContainer.replaceChildren();
    if (terms.some((value) => Number.isFinite(value))) {
      graphContainer.append(renderSequenceGraph(terms, limit));
    }

    const address = new URL(window.location.href);
    address.search = "";
    address.searchParams.set("formel", formulaInput.value);
    for (const name of sequenceParameters) {
      if (sequenceTreeUsesName(tree, name)) address.searchParams.set(name, String(variables[name]));
    }
    if (limitInput.value.trim()) address.searchParams.set("grenzwert", limitInput.value);
    window.history.replaceState(null, "", address);
  };

  formulaInput.addEventListener("input", update);
  limitInput.addEventListener("input", update);
  for (const input of Object.values(parameterInputs)) input.addEventListener("input", update);
  for (const button of document.querySelectorAll("[data-example]")) {
    button.addEventListener("click", () => {
      formulaInput.value = button.dataset.example;
      limitInput.value = button.dataset.limit || "";
      update();
      formulaInput.focus();
    });
  }
  update();
});
