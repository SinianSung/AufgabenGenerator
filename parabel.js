"use strict";

// Quadratische Funktionen visualisieren, wahlweise in der Grundform y = ax² + bx + c oder in der
// Scheitelpunktform y = a(x − u)² + v, mit Schiebereglern für die Parameter.
// Uses createCoordinatePlane and renderLatex from markdown.js.

const parabolaDefaults = { a: 1, b: 0, c: 0, u: 0, v: 0 };
// Parameters shown (and written to the address) in each form.
const parabolaForms = { grund: ["a", "b", "c"], scheitel: ["a", "u", "v"] };
const parabolaBounds = { xMinimum: -10, xMaximum: 10, yMinimum: -8, yMaximum: 8 };

// Rounds away floating point noise (and turns -0 into 0).
function parabolaClean(value) {
  return Math.round(value * 1e9) / 1e9 + 0;
}

// Number with at most `digits` decimals.
function parabolaNumber(value, digits = 2) {
  return String(Number(value.toFixed(digits)) + 0);
}

// True if parabolaNumber shows the value without rounding it.
function parabolaIsExact(value, digits = 2) {
  return Math.abs(Number(value.toFixed(digits)) - value) < 1e-9;
}

// "=3" or "\approx 0.33"
function parabolaEquals(value) {
  return `${parabolaIsExact(value) ? "=" : "\\approx "}${parabolaNumber(value)}`;
}

// LaTeX for a sum of terms [[coefficient, variable], ...]: no "1x", no "+-", no zero terms.
function parabolaSumLatex(terms, digits = 2) {
  let latex = "";
  for (const [coefficient, variable] of terms) {
    if (coefficient === 0) continue;
    const shown = parabolaNumber(Math.abs(coefficient), digits);
    const sign = coefficient < 0 ? "-" : latex ? "+" : "";
    latex += `${sign}${variable && shown === "1" ? "" : shown}${variable}`;
  }
  return latex || "0";
}

// LaTeX for y = a(x − u)² + v, with "≈" if a number had to be rounded.
function parabolaVertexLatex(a, u, v, digits = 2) {
  if (a === 0) return `y${parabolaIsExact(v, digits) ? "=" : "\\approx "}${parabolaNumber(v, digits)}`;
  const shownU = Number(parabolaNumber(u, digits));
  const square = shownU === 0 ? "x^2" : `(${parabolaSumLatex([[1, "x"], [-shownU, ""]], digits)})^2`;
  const factor = a === 1 ? "" : a === -1 ? "-" : parabolaNumber(a, 4);
  const rest = parabolaSumLatex([[Number(parabolaNumber(v, digits)), ""]], digits);
  const tail = rest === "0" ? "" : rest.startsWith("-") ? rest : `+${rest}`;
  const exact = parabolaIsExact(a, 4) && parabolaIsExact(u, digits) && parabolaIsExact(v, digits);
  return `y${exact ? "=" : "\\approx "}${factor}${square}${tail}`;
}

// LaTeX for y = ax² + bx + c, with "≈" if a number had to be rounded.
function parabolaStandardLatex(a, b, c) {
  const exact = [a, b, c].every((value) => parabolaIsExact(value, 4));
  return `y${exact ? "=" : "\\approx "}${parabolaSumLatex([[a, "x^2"], [b, "x"], [c, ""]], 4)}`;
}

// Everything that can be said about y = ax² + bx + c.
function analyzeParabola(a, b, c) {
  if (a === 0) {
    const zeros = b === 0 ? [] : [parabolaClean(-c / b)];
    return { isLine: true, zeros };
  }
  const x = parabolaClean(-b / (2 * a));
  const y = parabolaClean(c - (b * b) / (4 * a));
  const discriminant = parabolaClean(b * b - 4 * a * c);
  let zeros = [];
  if (discriminant === 0) zeros = [x];
  else if (discriminant > 0) {
    const offset = Math.sqrt(discriminant) / (2 * Math.abs(a));
    zeros = [parabolaClean(-b / (2 * a) - offset), parabolaClean(-b / (2 * a) + offset)];
  }
  return { isLine: false, vertex: { x, y }, discriminant, zeros };
}

// Hint if the graph's important part is not visible in the fixed coordinate system.
function parabolaViewNote(a, b, c) {
  const { xMinimum, xMaximum, yMinimum, yMaximum } = parabolaBounds;
  if (a === 0) {
    // A line is visible if its values on the shown x-range reach into the shown y-range.
    const ends = [b * xMinimum + c, b * xMaximum + c];
    const visible = Math.max(...ends) >= yMinimum && Math.min(...ends) <= yMaximum;
    return visible ? "" : "Die Gerade liegt ausserhalb des Ausschnitts.";
  }
  const { x, y } = analyzeParabola(a, b, c).vertex;
  const inside = x >= xMinimum && x <= xMaximum && y >= yMinimum && y <= yMaximum;
  return inside ? "" : `Der Scheitelpunkt (${parabolaNumber(x)} | ${parabolaNumber(y)}) liegt ausserhalb des Ausschnitts.`;
}

function renderParabolaGraph(a, b, c, options) {
  const graph = createCoordinatePlane(
    parabolaBounds,
    "coordinate-plane parabola-graph",
    "Graph der Funktion im Koordinatensystem",
    { x: 2, y: 2 }
  );
  const { svg, add, plot, xPosition, yPosition } = graph;
  const namespace = "http://www.w3.org/2000/svg";

  // Curves and points must not leave the coordinate system.
  const clip = document.createElementNS(namespace, "clipPath");
  clip.id = "parabola-clip";
  const clipRect = document.createElementNS(namespace, "rect");
  clipRect.setAttribute("x", plot.left);
  clipRect.setAttribute("y", plot.top);
  clipRect.setAttribute("width", plot.right - plot.left);
  clipRect.setAttribute("height", plot.bottom - plot.top);
  clip.append(clipRect);
  svg.prepend(clip);

  const curve = (value, attributes) => {
    const steps = 800;
    const points = [];
    for (let index = 0; index <= steps; index += 1) {
      const x = parabolaBounds.xMinimum + (index / steps) * (parabolaBounds.xMaximum - parabolaBounds.xMinimum);
      // Far outside points are limited so the SVG path stays well-behaved.
      const y = Math.max(-1000, Math.min(1000, value(x)));
      points.push(`${xPosition(x).toFixed(2)},${yPosition(y).toFixed(2)}`);
    }
    add("path", { d: `M ${points.join(" L ")}`, fill: "none", "clip-path": "url(#parabola-clip)", ...attributes });
  };

  const inside = (x, y) => x >= parabolaBounds.xMinimum && x <= parabolaBounds.xMaximum
    && y >= parabolaBounds.yMinimum && y <= parabolaBounds.yMaximum;
  const point = (x, y, color, label) => {
    if (!inside(x, y)) return;
    const circle = add("circle", { cx: xPosition(x), cy: yPosition(y), r: 5.5, fill: color, stroke: "#fff", "stroke-width": 1.5 });
    const title = document.createElementNS(namespace, "title");
    title.textContent = `${label} (${parabolaNumber(x)} | ${parabolaNumber(y)})`;
    circle.append(title);
  };

  if (options.reference) {
    curve((x) => x * x, { stroke: "#8b98ab", "stroke-width": 2, "stroke-dasharray": "3 4" });
  }
  const analysis = analyzeParabola(a, b, c);
  if (options.axis && !analysis.isLine) {
    const { x } = analysis.vertex;
    if (x >= parabolaBounds.xMinimum && x <= parabolaBounds.xMaximum) {
      add("line", {
        x1: xPosition(x), y1: plot.top, x2: xPosition(x), y2: plot.bottom,
        stroke: "#7a4bb5", "stroke-width": 2, "stroke-dasharray": "8 5"
      });
    }
  }
  curve((x) => a * x * x + b * x + c, { stroke: "#235db5", "stroke-width": 3 });

  if (options.points) {
    // Line with b = c = 0 and a = 0 lies on the x-axis: no single zeros to mark.
    for (const zero of analysis.zeros) point(zero, 0, "#c43c35", "Nullstelle");
    point(0, c, "#1c8a4a", "y-Achsenabschnitt");
    if (!analysis.isLine) point(analysis.vertex.x, analysis.vertex.y, "#d97706", "Scheitelpunkt");
  }
  return svg;
}

// Rows of the property list as [term, LaTeX or null, text].
function describeParabola(a, b, c, form) {
  const analysis = analyzeParabola(a, b, c);
  const zerosLatex = analysis.zeros.length === 2
    ? `x_1${parabolaEquals(analysis.zeros[0])},\\quad x_2${parabolaEquals(analysis.zeros[1])}`
    : analysis.zeros.length === 1 ? `x${parabolaEquals(analysis.zeros[0])}` : null;
  const intercept = ["y-Achsenabschnitt", `(0|${parabolaNumber(c)})`, ""];

  if (analysis.isLine) {
    const everywhere = b === 0 && c === 0;
    return [
      ["Form", null, "a = 0: keine Parabel, sondern eine Gerade."],
      ["Nullstellen", zerosLatex, everywhere ? "Jedes x ist eine Nullstelle." : zerosLatex ? "" : "keine"],
      intercept
    ];
  }

  const { vertex, discriminant } = analysis;
  const size = Math.abs(a);
  const shape = size === 1 ? "gleiche Form wie die Normalparabel" : size > 1 ? "gestreckt (schmaler)" : "gestaucht (breiter)";
  const count = discriminant > 0 ? "zwei Nullstellen" : discriminant === 0 ? "eine (doppelte) Nullstelle" : "keine Nullstelle";

  return [
    ["Öffnung", null, `nach ${a > 0 ? "oben" : "unten"}, ${shape}`],
    ["Scheitelpunkt", `S(${parabolaNumber(vertex.x)}|${parabolaNumber(vertex.y)})`, ""],
    // The other form than the one being edited.
    form === "scheitel"
      ? ["Grundform", parabolaStandardLatex(a, b, c), ""]
      : ["Scheitelpunktform", parabolaVertexLatex(a, vertex.x, vertex.y), ""],
    ["Symmetrieachse", `x${parabolaEquals(vertex.x)}`, ""],
    ["Diskriminante", `D=b^2-4ac${parabolaEquals(discriminant)}`, count],
    ["Nullstellen", zerosLatex, zerosLatex ? "" : "keine"],
    intercept
  ];
}

document.addEventListener("DOMContentLoaded", () => {
  const graphContainer = document.querySelector("#parabola-graph");
  if (!graphContainer) return;
  const names = Object.keys(parabolaDefaults);
  const formRadios = [...document.querySelectorAll("input[name=form]")];
  const formHint = document.querySelector("#form-hint");
  const sliders = Object.fromEntries(names.map((name) => [name, document.querySelector(`#slider-${name}`)]));
  const inputs = Object.fromEntries(names.map((name) => [name, document.querySelector(`#value-${name}`)]));
  const options = Object.fromEntries(["points", "axis", "reference"].map((name) => [name, document.querySelector(`#show-${name}`)]));
  const equation = document.querySelector("#parabola-equation");
  const note = document.querySelector("#parabola-note");
  const properties = document.querySelector("#parabola-properties");
  const values = { ...parabolaDefaults };
  let form = "grund";

  const update = () => {
    // The parameters of the chosen form are the input; the others follow from them.
    if (form === "scheitel") {
      const { a, u, v } = values;
      values.b = parabolaClean(-2 * a * u);
      values.c = parabolaClean(a * u * u + v);
    }
    const { a, b, c, u, v } = values;
    const latex = form === "scheitel" ? parabolaVertexLatex(a, u, v, 4) : parabolaStandardLatex(a, b, c);
    equation.replaceChildren(renderLatex(`\\displaystyle ${latex}`, "block"));
    // A sloped line has no vertex form.
    const sloped = form === "grund" && a === 0 && b !== 0;
    formRadios.find((radio) => radio.value === "scheitel").disabled = sloped;
    formHint.textContent = sloped ? "Eine Gerade hat keine Scheitelpunktform." : "";
    note.textContent = parabolaViewNote(a, b, c);
    graphContainer.replaceChildren(renderParabolaGraph(a, b, c, {
      points: options.points.checked,
      axis: options.axis.checked,
      reference: options.reference.checked
    }));
    properties.replaceChildren(...describeParabola(a, b, c, form).flatMap(([term, latex, text]) => {
      const title = document.createElement("dt");
      title.textContent = term;
      title.dataset.term = term;
      const detail = document.createElement("dd");
      if (latex) detail.append(renderLatex(latex));
      if (text) {
        const note = document.createElement("div");
        note.textContent = text;
        detail.append(note);
      }
      return [title, detail];
    }));

    const address = new URL(window.location.href);
    for (const name of names) address.searchParams.delete(name);
    address.searchParams.delete("form");
    if (form === "scheitel") address.searchParams.set("form", form);
    for (const name of parabolaForms[form]) address.searchParams.set(name, String(values[name]));
    window.history.replaceState(null, "", address);
  };

  // Sets a value everywhere; `source` is the field being typed in and is left alone.
  const setValue = (name, value, source = null) => {
    values[name] = value;
    sliders[name].value = String(value);
    if (source !== inputs[name]) inputs[name].value = parabolaNumber(value, 4);
  };

  // Shows the sliders of one form.
  const showForm = (next) => {
    form = next;
    for (const radio of formRadios) radio.checked = radio.value === form;
    for (const name of names) sliders[name].parentElement.hidden = !parabolaForms[form].includes(name);
  };

  // Changes the form without changing the graph.
  const convertTo = (next) => {
    const { a, b, c } = values;
    if (next === "scheitel") {
      // Unrounded, so that switching back gives exactly the same b and c.
      setValue("u", a === 0 ? 0 : -b / (2 * a) + 0);
      setValue("v", a === 0 ? c : c - (b * b) / (4 * a));
    } else {
      setValue("b", b);
      setValue("c", c);
    }
    showForm(next);
  };

  // Start from the address (?a=...&b=...&c=... or ?form=scheitel&a=...&u=...&v=...), so a parabola can be shared as a link.
  const query = new URLSearchParams(window.location.search);
  for (const name of names) {
    const value = Number(query.get(name) ?? NaN);
    setValue(name, query.get(name) && Number.isFinite(value) ? value : parabolaDefaults[name]);
  }

  showForm(query.get("form") === "scheitel" ? "scheitel" : "grund");

  for (const radio of formRadios) {
    radio.addEventListener("change", () => {
      convertTo(radio.value);
      update();
    });
  }
  for (const name of names) {
    sliders[name].addEventListener("input", () => {
      setValue(name, Number(sliders[name].value));
      update();
    });
    inputs[name].addEventListener("input", () => {
      // While the field is empty or incomplete ("-"), keep the last value.
      if (inputs[name].value === "" || !Number.isFinite(Number(inputs[name].value))) return;
      setValue(name, Number(inputs[name].value), inputs[name]);
      update();
    });
    inputs[name].addEventListener("change", () => {
      inputs[name].value = parabolaNumber(values[name], 4);
    });
  }
  for (const checkbox of Object.values(options)) checkbox.addEventListener("change", update);

  const infoToggle = document.querySelector("#toggle-info");
  infoToggle.addEventListener("click", () => {
    properties.hidden = !properties.hidden;
    document.querySelector("#parabola-card").classList.toggle("info-collapsed", properties.hidden);
    infoToggle.setAttribute("aria-expanded", String(!properties.hidden));
    infoToggle.textContent = properties.hidden ? "Infos einblenden" : "Infos ausblenden";
  });
  update();
});
