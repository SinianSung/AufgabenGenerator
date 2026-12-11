"use strict";

// Gerade im Raum g: r = p + t·v als drehbare 3D-Darstellung in SVG.
// Verwendet aus vektor3d.js: vector3dSvgNamespace, vector3dProjection, enableVector3dRotation,
// vector3dFormatNumber.

const line3dColors = {
  line: "#235db5",
  support: "#c2410c",   // Stützvektor
  direction: "#0f766e", // Richtungsvektor
  trace: "#6d28d9",     // Spurpunkte
  axis: "#526785"
};

// Spurpunkte: Schnittpunkte der Geraden mit den Koordinatenebenen.
// Liegt die Gerade parallel zu einer Ebene, gibt es keinen (oder unendlich viele, wenn sie darin liegt).
const line3dPlanes = [
  { name: "S_xy", plane: "xy", axis: 2, label: "x-y-Ebene" },
  { name: "S_xz", plane: "xz", axis: 1, label: "x-z-Ebene" },
  { name: "S_yz", plane: "yz", axis: 0, label: "y-z-Ebene" }
];

function line3dTracePoints(p, v) {
  return line3dPlanes.map((entry) => {
    const { axis } = entry;
    if (Math.abs(v[axis]) < 1e-12) {
      return { ...entry, t: null, point: null, inPlane: Math.abs(p[axis]) < 1e-12 };
    }
    const t = -p[axis] / v[axis];
    const point = p.map((value, index) => (index === axis ? 0 : value + t * v[index]));
    return { ...entry, t, point, inPlane: false };
  });
}

// scene: { p, v, view, showAxes, showTraces }
function renderLine3dScene(svg, scene) {
  const width = 600;
  const height = 520;
  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const { p, v, view } = scene;
  const { project } = vector3dProjection(view);
  const at = (t) => p.map((value, index) => value + t * v[index]);
  const vLength = Math.hypot(...v);

  // Spurpunkte; sehr weit entfernte werden nur in der Rechnung genannt, nicht gezeichnet.
  const traces = scene.showTraces
    ? line3dTracePoints(p, v).filter((trace) => trace.point && trace.point.every((value) => Math.abs(value) <= 20))
    : [];

  // Gezeichneter Abschnitt der Geraden: über Stützpunkt, Spitze des Richtungsvektors und Spurpunkte hinaus.
  const ts = [0, 1, ...traces.map((trace) => trace.t)];
  const margin = vLength > 0 ? 1.5 / vLength : 0;
  const tStart = Math.min(...ts) - margin;
  const tEnd = Math.max(...ts) + margin;
  const lineStart = at(tStart);
  const lineEnd = at(tEnd);

  // Achsen pro Richtung: von 0 (oder darunter, falls nötig) bis über alle Punkte hinaus.
  const coordinates = [[0, 0, 0], p, at(1), lineStart, lineEnd, ...traces.map((trace) => trace.point)];
  const axisMin = [0, 1, 2].map((index) => {
    const lowest = Math.min(...coordinates.map((point) => point[index]));
    return lowest < 0 ? Math.floor(lowest) - 1 : 0;
  });
  const axisMax = [0, 1, 2].map((index) => Math.max(2, Math.ceil(Math.max(...coordinates.map((point) => point[index]))) + 1));

  // Massstab aus der umgebenden Kugel: bleibt beim Drehen konstant.
  const middle = [0, 1, 2].map((index) => (axisMin[index] + axisMax[index]) / 2);
  const radius = Math.hypot(...[0, 1, 2].map((index) => (axisMax[index] - axisMin[index]) / 2 + 0.6));
  const scale = (Math.min(width, height) / 2 - 24) / radius;
  const [middleX, middleY] = project(middle);
  const toScreen = (point) => {
    const [x, y] = project(point);
    return [width / 2 + scale * (x - middleX), height / 2 - scale * (y - middleY)];
  };

  const add = (name, attributes, parent = svg) => {
    const element = document.createElementNS(vector3dSvgNamespace, name);
    for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
    parent.append(element);
    return element;
  };
  const layer = () => add("g", {});
  const planeLayer = layer();
  const axisLayer = layer();
  const lineLayer = layer();
  const vectorLayer = layer();
  const pointLayer = layer();
  const labelLayer = add("g", {
    fill: "#202b3c", stroke: "#fff", "stroke-width": 4, "stroke-linejoin": "round", "paint-order": "stroke",
    "font-family": "Segoe UI, Arial, sans-serif"
  });
  // Beschriftung; Teile mit Index (z. B. S_xy) werden tiefgestellt.
  const addLabel = (text, [x, y], attributes = {}) => {
    const label = add("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 17, ...attributes }, labelLayer);
    const [base, subscript] = String(text).split("_");
    const main = add("tspan", {}, label);
    main.textContent = base;
    if (subscript) {
      const sub = add("tspan", { dy: "0.35em", "font-size": "0.7em" }, label);
      sub.textContent = subscript;
    }
    return label;
  };
  const arrowHead = (from, to, color, headSize, parent) => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const length = Math.hypot(dx, dy);
    if (length < headSize * 1.2) return to;
    const [ux, uy] = [dx / length, dy / length];
    const base = [to[0] - ux * headSize, to[1] - uy * headSize];
    const half = headSize * 0.4;
    add("polygon", {
      points: [to, [base[0] - uy * half, base[1] + ux * half], [base[0] + uy * half, base[1] - ux * half]].map((point) => point.join(",")).join(" "),
      fill: color
    }, parent);
    return base;
  };
  // Vektorpfeil mit Name (Pfeil über dem Buchstaben) neben der Mitte
  const drawVector = (from3d, to3d, color, name) => {
    const from = toScreen(from3d);
    const to = toScreen(to3d);
    const end = arrowHead(from, to, color, 16, vectorLayer);
    add("line", { x1: from[0], y1: from[1], x2: end[0], y2: end[1], stroke: color, "stroke-width": 3.2, "stroke-linecap": "round" }, vectorLayer);
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const length = Math.hypot(dx, dy);
    if (length <= 20) return;
    const [px, py] = [-dy / length, dx / length];
    const labelPoint = [(from[0] + to[0]) / 2 + px * 20, (from[1] + to[1]) / 2 + py * 20];
    addLabel(name, labelPoint, { fill: color, "font-weight": 700, "font-style": "italic" });
    const arrowY = labelPoint[1] - 13;
    add("line", { x1: labelPoint[0] - 6, y1: arrowY, x2: labelPoint[0] + 4, y2: arrowY, stroke: color, "stroke-width": 1.5 }, labelLayer);
    arrowHead([labelPoint[0] - 6, arrowY], [labelPoint[0] + 8, arrowY], color, 6, labelLayer);
  };

  // Koordinatenebenen (nur mit Spurpunkten), sehr hell
  if (scene.showTraces) {
    const planeCorners = {
      xy: [[axisMin[0], axisMin[1], 0], [axisMax[0], axisMin[1], 0], [axisMax[0], axisMax[1], 0], [axisMin[0], axisMax[1], 0]],
      xz: [[axisMin[0], 0, axisMin[2]], [axisMax[0], 0, axisMin[2]], [axisMax[0], 0, axisMax[2]], [axisMin[0], 0, axisMax[2]]],
      yz: [[0, axisMin[1], axisMin[2]], [0, axisMax[1], axisMin[2]], [0, axisMax[1], axisMax[2]], [0, axisMin[1], axisMax[2]]]
    };
    for (const corners of Object.values(planeCorners)) {
      add("polygon", {
        points: corners.map((corner) => toScreen(corner).join(",")).join(" "),
        fill: "rgb(109 40 217 / 5%)", stroke: "rgb(109 40 217 / 25%)", "stroke-width": 1
      }, planeLayer);
    }
  }

  // Koordinatenachsen mit Pfeilspitze, Einheitsstrichen und Beschriftung
  if (scene.showAxes) {
    ["x", "y", "z"].forEach((axisName, axis) => {
      const unit = [0, 0, 0];
      unit[axis] = 1;
      const pointOnAxis = (t) => unit.map((component) => component * t);
      const from = toScreen(pointOnAxis(axisMin[axis]));
      const to = toScreen(pointOnAxis(axisMax[axis] + 0.6));
      const end = arrowHead(from, to, line3dColors.axis, 11, axisLayer);
      add("line", { x1: from[0], y1: from[1], x2: end[0], y2: end[1], stroke: line3dColors.axis, "stroke-width": 1.3 }, axisLayer);
      const origin = toScreen([0, 0, 0]);
      const one = toScreen(unit);
      const dx = one[0] - origin[0];
      const dy = one[1] - origin[1];
      const length = Math.hypot(dx, dy);
      if (length > 8) {
        const [px, py] = [-dy / length, dx / length];
        for (let t = axisMin[axis]; t <= axisMax[axis]; t += 1) {
          if (t === 0) continue;
          const [tx, ty] = toScreen(pointOnAxis(t));
          add("line", { x1: tx - px * 4, y1: ty - py * 4, x2: tx + px * 4, y2: ty + py * 4, stroke: line3dColors.axis, "stroke-width": 1.3 }, axisLayer);
          addLabel(t, [tx + px * 13, ty + py * 13], { "font-size": 11, fill: line3dColors.axis });
        }
      }
      addLabel(axisName, toScreen(pointOnAxis(axisMax[axis] + 1.1)), { "font-style": "italic", "font-size": 18, fill: line3dColors.axis });
    });
  }

  // Gerade g
  const [x1, y1] = toScreen(lineStart);
  const [x2, y2] = toScreen(lineEnd);
  add("line", { x1, y1, x2, y2, stroke: line3dColors.line, "stroke-width": 2.4, "stroke-linecap": "round" }, lineLayer);
  const gLength = Math.hypot(x2 - x1, y2 - y1);
  if (gLength > 1) {
    const [px, py] = [-(y2 - y1) / gLength, (x2 - x1) / gLength];
    addLabel("g", [x2 + px * 16 - (x2 - x1) / gLength * 4, y2 + py * 16 - (y2 - y1) / gLength * 4],
      { fill: line3dColors.line, "font-style": "italic", "font-weight": 700, "font-size": 19 });
  }

  // Stützvektor vom Ursprung zum Stützpunkt P, Richtungsvektor ab P
  if (Math.hypot(...p) > 1e-9) drawVector([0, 0, 0], p, line3dColors.support, "p");
  if (vLength > 1e-9) drawVector(p, at(1), line3dColors.direction, "v");

  // Ursprung und Stützpunkt
  const origin = toScreen([0, 0, 0]);
  add("circle", { cx: origin[0], cy: origin[1], r: 3, fill: "#202b3c" }, pointLayer);
  addLabel("O", [origin[0] - 12, origin[1] + 12], { "font-size": 15 });
  const supportPoint = toScreen(p);
  add("circle", { cx: supportPoint[0], cy: supportPoint[1], r: 5.5, fill: line3dColors.support, stroke: "#fff", "stroke-width": 1.5 }, pointLayer);
  addLabel("P", [supportPoint[0] + 14, supportPoint[1] - 14], { fill: line3dColors.support, "font-weight": 700 });

  // Spurpunkte
  for (const trace of traces) {
    const point = toScreen(trace.point);
    add("circle", { cx: point[0], cy: point[1], r: 5.5, fill: line3dColors.trace, stroke: "#fff", "stroke-width": 1.5 }, pointLayer);
    addLabel(trace.name, [point[0] - 18, point[1] - 14], { fill: line3dColors.trace, "font-weight": 700 });
  }
}

// Gleichung und Spurpunkte als Markdown/LaTeX
function line3dInfoMarkdown(p, v, showTraces) {
  const format = vector3dFormatNumber;
  const column = (vector) => `\\begin{pmatrix} ${vector.map(format).join(" \\\\ ")} \\end{pmatrix}`;
  const lines = [`$g:\\ \\vec{r} = ${column(p)} + t \\cdot ${column(v)}$`];
  if (Math.hypot(...v) < 1e-12) {
    lines.push("Der Richtungsvektor darf nicht der Nullvektor sein.");
    return lines.join("\n\n");
  }
  if (showTraces) {
    for (const trace of line3dTracePoints(p, v)) {
      const name = trace.name.replace("_", "_{") + "}";
      if (trace.point) {
        lines.push(`$${name} = (${trace.point.map(format).join(",\\ ")})$ für $t = ${format(trace.t)}$ (${trace.label})`);
      } else if (trace.inPlane) {
        lines.push(`$${name}$: Die Gerade liegt in der ${trace.label}.`);
      } else {
        lines.push(`$${name}$: keiner, die Gerade ist parallel zur ${trace.label}.`);
      }
    }
  }
  return lines.join("\n\n");
}

// Bedienung der Seite gerade3d.html
document.addEventListener("DOMContentLoaded", () => {
  const svg = document.getElementById("line-scene");
  if (!svg) return;
  const pointInputs = ["x", "y", "z"].map((axis) => document.getElementById(`p-${axis}`));
  const directionInputs = ["x", "y", "z"].map((axis) => document.getElementById(`v-${axis}`));
  const axesCheckbox = document.getElementById("show-axes");
  const tracesCheckbox = document.getElementById("show-traces");
  const info = document.getElementById("line-info");
  const defaultView = { mode: "rotate", azimuth: 30, elevation: 20 };
  const view = { ...defaultView };

  const read = (inputs) => inputs.map((input) => {
    const value = Number(input.value);
    return Number.isFinite(value) ? value : 0;
  });

  const draw = () => {
    const p = read(pointInputs);
    const v = read(directionInputs);
    renderLine3dScene(svg, { p, v, view, showAxes: axesCheckbox.checked, showTraces: tracesCheckbox.checked });
    renderMarkdown(info, line3dInfoMarkdown(p, v, tracesCheckbox.checked));
  };

  [...pointInputs, ...directionInputs].forEach((input) => input.addEventListener("input", draw));
  axesCheckbox.addEventListener("change", draw);
  tracesCheckbox.addEventListener("change", draw);

  // Zufällige Gerade: ganzzahlige Werte, Richtungsvektor meist ohne Nullkomponente
  document.getElementById("random-line").addEventListener("click", () => {
    const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    let v;
    do {
      v = [0, 1, 2].map(() => randomInt(-3, 3));
    } while (v.every((value) => value === 0) || (v.includes(0) && Math.random() < 0.7));
    const p = [0, 1, 2].map(() => randomInt(-2, 4));
    pointInputs.forEach((input, index) => { input.value = p[index]; });
    directionInputs.forEach((input, index) => { input.value = v[index]; });
    draw();
  });
  document.getElementById("reset-view").addEventListener("click", () => {
    Object.assign(view, defaultView);
    draw();
  });

  enableVector3dRotation(svg, view, null, draw);
  draw();
});
