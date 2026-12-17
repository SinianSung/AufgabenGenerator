"use strict";

// Lineare Funktionen visualisieren, wahlweise in der Grundform y = mx + q oder in der
// Punkt-Steigungs-Form y = m(x − u) + v durch den Punkt P(u|v), mit Schiebereglern.
// Uses createCoordinatePlane, addClippedCurve and renderLatex from markdown.js.

const linearDefaults = { m: 1, q: 0, u: 2, v: 2 };
// Parameters shown (and written to the address) in each form.
const linearForms = { grund: ["m", "q"], punkt: ["m", "u", "v"] };
const linearBounds = { xMinimum: -10, xMaximum: 10, yMinimum: -8, yMaximum: 8 };

// Rounds away floating point noise (and turns -0 into 0).
function linearClean(value) {
  return Math.round(value * 1e9) / 1e9 + 0;
}

// Number with at most `digits` decimals.
function linearNumber(value, digits = 2) {
  return String(Number(value.toFixed(digits)) + 0);
}

// True if linearNumber shows the value without rounding it.
function linearIsExact(value, digits = 2) {
  return Math.abs(Number(value.toFixed(digits)) - value) < 1e-9;
}

// "=3" or "\approx 0.33"
function linearEquals(value) {
  return `${linearIsExact(value) ? "=" : "\\approx "}${linearNumber(value)}`;
}

// LaTeX for a sum of terms [[coefficient, variable], ...]: no "1x", no "+-", no zero terms.
function linearSumLatex(terms) {
  let latex = "";
  for (const [coefficient, variable] of terms) {
    const shown = linearNumber(Math.abs(coefficient), 4);
    if (shown === "0") continue;
    const sign = coefficient < 0 ? "-" : latex ? "+" : "";
    latex += `${sign}${variable && shown === "1" ? "" : shown}${variable}`;
  }
  return latex || "0";
}

// LaTeX for y = mx + q, with "≈" if a number had to be rounded.
function linearStandardLatex(m, q) {
  const exact = [m, q].every((value) => linearIsExact(value, 4));
  return `y${exact ? "=" : "\\approx "}${linearSumLatex([[m, "x"], [q, ""]])}`;
}

// LaTeX for y = m(x − u) + v, with "≈" if a number had to be rounded.
function linearPointLatex(m, u, v) {
  const exact = [m, u, v].every((value) => linearIsExact(value, 4));
  const equals = exact ? "=" : "\\approx ";
  const slope = linearNumber(m, 4);
  if (slope === "0") return `y${equals}${linearNumber(v, 4)}`;
  const difference = linearSumLatex([[1, "x"], [-u, ""]]);
  const factor = slope === "1" ? "" : slope === "-1" ? "-" : slope;
  // Brackets are only needed if something is subtracted and there is a factor.
  const product = difference === "x" ? `${factor}x` : factor ? `${factor}(${difference})` : difference;
  const rest = linearSumLatex([[v, ""]]);
  const tail = rest === "0" ? "" : rest.startsWith("-") ? rest : `+${rest}`;
  return `y${equals}${product}${tail}`;
}

// Hint if the line does not cross the fixed coordinate system.
function linearViewNote(m, q) {
  const { xMinimum, xMaximum, yMinimum, yMaximum } = linearBounds;
  // Visible if its values on the shown x-range reach into the shown y-range.
  const ends = [m * xMinimum + q, m * xMaximum + q];
  const visible = Math.max(...ends) >= yMinimum && Math.min(...ends) <= yMaximum;
  return visible ? "" : "Die Gerade liegt ausserhalb des Ausschnitts.";
}

// `base` is the point [x, y] on the line at which the slope triangle starts.
function renderLinearExplorerGraph(m, q, base, options) {
  const graph = createCoordinatePlane(
    linearBounds,
    "coordinate-plane linear-graph",
    "Graph der linearen Funktion im Koordinatensystem",
    { x: 2, y: 2 }
  );
  const { svg, add, xPosition, yPosition } = graph;
  const { xMinimum, xMaximum, yMinimum, yMaximum } = linearBounds;
  const namespace = "http://www.w3.org/2000/svg";
  const inside = (x, y) => x >= xMinimum && x <= xMaximum && y >= yMinimum && y <= yMaximum;
  const line = (value, style) => addClippedCurve(graph, value, [xMinimum, xMaximum], style);

  if (options.reference) {
    line((x) => x, { stroke: "#8b98ab", "stroke-width": 2, "stroke-dasharray": "3 4" });
  }
  line((x) => m * x + q, { stroke: "#235db5", "stroke-width": 3 });

  if (options.triangle) {
    const [x, y] = base;
    const corners = [[x, y], [x + 1, y], [x + 1, y + m]];
    if (corners.every((corner) => inside(...corner))) {
      add("path", {
        d: `M ${corners.map(([cx, cy]) => `${xPosition(cx)},${yPosition(cy)}`).join(" L ")}`,
        fill: "none", stroke: "#7a4bb5", "stroke-width": 2.5
      });
      const label = (text, attributes) => {
        add("text", {
          fill: "#7a4bb5", "font-size": 15, "font-weight": 700,
          stroke: "#fff", "stroke-width": 4, "stroke-linejoin": "round", "paint-order": "stroke",
          ...attributes
        }).textContent = text;
      };
      // "1" on the far side of the line, "m" beside the vertical leg.
      label("1", { x: xPosition(x + 0.5), y: yPosition(y) + (m >= 0 ? 17 : -7), "text-anchor": "middle" });
      if (m !== 0) label(linearNumber(m), { x: xPosition(x + 1) + 6, y: yPosition(y + m / 2) + 5 });
    }
  }

  const point = (x, y, color, title) => {
    if (!inside(x, y)) return;
    const circle = add("circle", { cx: xPosition(x), cy: yPosition(y), r: 5.5, fill: color, stroke: "#fff", "stroke-width": 1.5 });
    const tooltip = document.createElementNS(namespace, "title");
    tooltip.textContent = `${title} (${linearNumber(x)} | ${linearNumber(y)})`;
    circle.append(tooltip);
  };
  if (options.points) {
    // A horizontal line has no single zero to mark.
    if (m !== 0) point(linearClean(-q / m), 0, "#c43c35", "Nullstelle");
    point(0, q, "#1c8a4a", "y-Achsenabschnitt");
    if (options.showPoint) point(base[0], base[1], "#d97706", "Punkt P");
  }
  return svg;
}

// Rows of the property list as [term, LaTeX or null, text].
function describeLinear(m, q, u, v, form) {
  const direction = m > 0 ? "steigend" : m < 0 ? "fallend" : "konstant (waagrecht)";
  const angle = Math.atan(m) * 180 / Math.PI;
  const zero = m === 0 ? null : linearClean(-q / m);

  return [
    ["Steigung", `m${linearEquals(m)}`, direction],
    ["Steigungswinkel", `\\alpha${linearEquals(angle)}°`, ""],
    ...(form === "punkt" ? [["Punkt P", `P(${linearNumber(u)}|${linearNumber(v)})`, ""]] : []),
    // The other form than the one being edited.
    form === "punkt"
      ? ["Grundform", linearStandardLatex(m, q), ""]
      : ["Punkt-Steigungs-Form", linearPointLatex(m, u, m * u + q), ""],
    ["Nullstelle", zero === null ? null : `x${linearEquals(zero)}`,
      zero !== null ? "" : q === 0 ? "Jedes x ist eine Nullstelle." : "keine"],
    ["y-Achsenabschnitt", `(0|${linearNumber(q)})`, ""]
  ];
}

document.addEventListener("DOMContentLoaded", () => {
  const graphContainer = document.querySelector("#linear-graph");
  if (!graphContainer) return;
  const names = Object.keys(linearDefaults);
  const formRadios = [...document.querySelectorAll("input[name=form]")];
  const sliders = Object.fromEntries(names.map((name) => [name, document.querySelector(`#slider-${name}`)]));
  const inputs = Object.fromEntries(names.map((name) => [name, document.querySelector(`#value-${name}`)]));
  const options = Object.fromEntries(["points", "triangle", "reference"].map((name) => [name, document.querySelector(`#show-${name}`)]));
  const equation = document.querySelector("#linear-equation");
  const note = document.querySelector("#linear-note");
  const properties = document.querySelector("#linear-properties");
  const values = { ...linearDefaults };
  let form = "grund";

  const update = () => {
    // In the point-slope form q follows from m and the point.
    if (form === "punkt") values.q = linearClean(values.v - values.m * values.u);
    const { m, q, u, v } = values;
    const latex = form === "punkt" ? linearPointLatex(m, u, v) : linearStandardLatex(m, q);
    equation.replaceChildren(renderLatex(`\\displaystyle ${latex}`, "block"));
    note.textContent = linearViewNote(m, q);
    graphContainer.replaceChildren(renderLinearExplorerGraph(m, q, form === "punkt" ? [u, v] : [0, q], {
      points: options.points.checked,
      triangle: options.triangle.checked,
      reference: options.reference.checked,
      showPoint: form === "punkt"
    }));
    properties.replaceChildren(...describeLinear(m, q, u, v, form).flatMap(([term, formula, text]) => {
      const title = document.createElement("dt");
      title.textContent = term;
      title.dataset.term = term;
      const detail = document.createElement("dd");
      if (formula) detail.append(renderLatex(formula));
      if (text) {
        const hint = document.createElement("div");
        hint.textContent = text;
        detail.append(hint);
      }
      return [title, detail];
    }));

    const address = new URL(window.location.href);
    for (const name of names) address.searchParams.delete(name);
    address.searchParams.delete("form");
    if (form === "punkt") address.searchParams.set("form", form);
    for (const name of linearForms[form]) address.searchParams.set(name, String(values[name]));
    window.history.replaceState(null, "", address);
  };

  // Sets a value everywhere; `source` is the field being typed in and is left alone.
  const setValue = (name, value, source = null) => {
    values[name] = value;
    sliders[name].value = String(value);
    if (source !== inputs[name]) inputs[name].value = linearNumber(value, 4);
  };

  // Shows the sliders of one form.
  const showForm = (next) => {
    form = next;
    for (const radio of formRadios) radio.checked = radio.value === form;
    for (const name of names) sliders[name].parentElement.hidden = !linearForms[form].includes(name);
  };

  // Changes the form without changing the graph: P keeps its x-value and moves onto the line.
  const convertTo = (next) => {
    if (next === "punkt") setValue("v", linearClean(values.m * values.u + values.q));
    else setValue("q", values.q);
    showForm(next);
  };

  // Start from the address (?m=...&q=... or ?form=punkt&m=...&u=...&v=...), so a line can be shared as a link.
  const query = new URLSearchParams(window.location.search);
  for (const name of names) {
    const value = Number(query.get(name) ?? NaN);
    setValue(name, query.get(name) && Number.isFinite(value) ? value : linearDefaults[name]);
  }

  showForm(query.get("form") === "punkt" ? "punkt" : "grund");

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
      inputs[name].value = linearNumber(values[name], 4);
    });
  }
  for (const checkbox of Object.values(options)) checkbox.addEventListener("change", update);

  const infoToggle = document.querySelector("#toggle-info");
  infoToggle.addEventListener("click", () => {
    properties.hidden = !properties.hidden;
    document.querySelector("#linear-card").classList.toggle("info-collapsed", properties.hidden);
    infoToggle.setAttribute("aria-expanded", String(!properties.hidden));
    infoToggle.textContent = properties.hidden ? "Infos einblenden" : "Infos ausblenden";
  });
  update();
});
