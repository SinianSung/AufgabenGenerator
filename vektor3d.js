"use strict";

// Quader mit Vektor als 3D-Darstellung in SVG (ohne externe Bibliothek).
// Koordinatensystem: rechtshändig, x zum Betrachter, y nach rechts, z nach oben.
// Quader ABCDEFGH mit A im Ursprung und Kantenlängen a (x), b (y), c (z):
// Grundfläche ABCD, Deckfläche EFGH (E über A usw.).
// Punktnamen mit Index werden als "M_AB" geschrieben und als M mit tiefgestelltem AB dargestellt.

const vector3dSvgNamespace = "http://www.w3.org/2000/svg";
const vector3dVertexNames = ["A", "B", "C", "D", "E", "F", "G", "H"];
// Kanten als Paare von Eckenindizes
const vector3dBoxEdges = [[0, 1], [1, 2], [2, 3], [0, 3], [4, 5], [5, 6], [6, 7], [4, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
// Seitenflächen mit Eckenindizes (im Umlauf), Name und äusserer Normalen
const vector3dBoxFaces = [
  { vertices: [0, 1, 2, 3], name: "ABCD", normal: [0, 0, -1] },
  { vertices: [4, 5, 6, 7], name: "EFGH", normal: [0, 0, 1] },
  { vertices: [1, 2, 6, 5], name: "BCGF", normal: [1, 0, 0] },
  { vertices: [0, 3, 7, 4], name: "ADHE", normal: [-1, 0, 0] },
  { vertices: [2, 3, 7, 6], name: "CDHG", normal: [0, 1, 0] },
  { vertices: [0, 1, 5, 4], name: "ABFE", normal: [0, -1, 0] }
];

function vector3dBoxVertices([a, b, c]) {
  return [
    [0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0],
    [0, 0, c], [a, 0, c], [a, b, c], [0, b, c]
  ];
}

const vector3dAverage = (points) => [0, 1, 2].map((index) => points.reduce((sum, point) => sum + point[index], 0) / points.length);

// Benannte Punkte des Quaders in Gruppen: Ecken, Mittelpunkt, Kantenmittelpunkte, Seitenmittelpunkte.
// Jeder Punkt: { name, description, point }
function vector3dNamedPointGroups(size) {
  const vertices = vector3dBoxVertices(size);
  return [
    {
      label: "Ecken",
      points: vertices.map((point, index) => ({ name: vector3dVertexNames[index], description: vector3dVertexNames[index], point }))
    },
    {
      label: "Mittelpunkt des Quaders",
      points: [{ name: "M", description: "M (Mittelpunkt des Quaders)", point: vector3dAverage(vertices) }]
    },
    {
      label: "Mittelpunkte der Kanten",
      points: vector3dBoxEdges.map(([i, j]) => {
        const edge = vector3dVertexNames[i] + vector3dVertexNames[j];
        return { name: `M_${edge}`, description: `Mitte der Kante ${edge}`, point: vector3dAverage([vertices[i], vertices[j]]) };
      })
    },
    {
      label: "Mittelpunkte der Seitenflächen",
      points: vector3dBoxFaces.map((face) => ({
        name: `M_${face.name}`,
        description: `Mitte der Fläche ${face.name}`,
        point: vector3dAverage(face.vertices.map((vertex) => vertices[vertex]))
      }))
    }
  ];
}

function vector3dNamedPoints(size) {
  const points = {};
  for (const group of vector3dNamedPointGroups(size)) {
    for (const { name, point } of group.points) points[name] = point;
  }
  return points;
}

// "M_AB" -> [["M", false], ["AB", true]] (Text, tiefgestellt?)
function vector3dNameParts(name) {
  const [base, subscript] = name.split("_");
  return subscript ? [[base, false], [subscript, true]] : [[base, false]];
}

// "M_AB" -> "M_{AB}" für LaTeX
function vector3dTexName(name) {
  const [base, subscript] = name.split("_");
  return subscript ? `${base}_{${subscript}}` : base;
}

const vector3dDot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];

// Projektion auf die Bildebene (Einheiten, y nach oben) und Richtung zum Betrachter.
// "oblique": Schrägbild (Kavalierprojektion, x-Achse unter 45° mit Verkürzung 1/2).
// "rotate": senkrechte Parallelprojektion mit Drehwinkel (azimuth) und Neigung (elevation).
function vector3dProjection(view) {
  if (view.mode === "oblique") {
    const k = 0.5 * Math.SQRT1_2;
    return {
      project: ([x, y, z]) => [y - k * x, z - k * x],
      viewer: [1, k, k]
    };
  }
  const phi = view.azimuth * Math.PI / 180;
  const theta = view.elevation * Math.PI / 180;
  const [sinPhi, cosPhi, sinTheta, cosTheta] = [Math.sin(phi), Math.cos(phi), Math.sin(theta), Math.cos(theta)];
  return {
    project: ([x, y, z]) => [-sinPhi * x + cosPhi * y, -sinTheta * (cosPhi * x + sinPhi * y) + cosTheta * z],
    viewer: [cosTheta * cosPhi, cosTheta * sinPhi, sinTheta]
  };
}

// Zeichnet die Szene neu in `svg`.
// scene: { size: [a, b, c], start: { name, point }, end: { name, point }, view: { mode, azimuth, elevation }, showAxes, dashHidden }
function renderVector3dScene(svg, scene) {
  const width = 600;
  const height = 520;
  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const { size, start, end, view } = scene;
  const { project, viewer } = vector3dProjection(view);
  const box = vector3dBoxVertices(size);
  const center3d = vector3dAverage(box);

  // Achsen reichen etwas über den Quader und alle Punkte hinaus (auch ins Negative, falls nötig).
  const coordinates = [...box, start.point, end.point];
  const axisMaximum = Math.ceil(Math.max(...coordinates.flat())) + 1;
  const axisMinimum = Math.min(0, Math.floor(Math.min(...coordinates.flat())) - 1);
  const axisMinimumFor = (index) => Math.min(...coordinates.map((point) => point[index])) < 0 ? axisMinimum : 0;

  // Massstab aus der umgebenden Kugel: bleibt beim Drehen konstant, nichts ragt aus dem Bild.
  const boundsMinimum = [0, 1, 2].map((index) => Math.min(axisMinimumFor(index), ...coordinates.map((point) => point[index])));
  const middle = [0, 1, 2].map((index) => (boundsMinimum[index] + axisMaximum) / 2);
  const radius = Math.hypot(...[0, 1, 2].map((index) => (axisMaximum - boundsMinimum[index]) / 2));
  const scale = (Math.min(width, height) / 2 - 30) / radius;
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
  const faceLayer = layer();
  const hiddenLayer = layer();
  const axisLayer = layer();
  const edgeLayer = layer();
  const vectorLayer = layer();
  const pointLayer = layer();
  const labelLayer = add("g", {
    fill: "#202b3c", stroke: "#fff", "stroke-width": 4, "stroke-linejoin": "round", "paint-order": "stroke",
    "font-family": "Segoe UI, Arial, sans-serif"
  });
  // Beschriftung; Teile mit Index (z. B. M_AB) werden tiefgestellt.
  const addLabel = (text, [x, y], attributes = {}) => {
    const label = add("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central", "font-size": 17, ...attributes }, labelLayer);
    const parts = Array.isArray(text) ? text : [[String(text), false]];
    let lowered = false;
    for (const [content, subscript] of parts) {
      const span = add("tspan", {}, label);
      if (subscript !== lowered) span.setAttribute("dy", subscript ? "0.35em" : "-0.35em");
      if (subscript) span.setAttribute("font-size", "0.7em");
      span.textContent = content;
      lowered = subscript;
    }
    return label;
  };
  // Grobe Breite einer Beschriftung in Pixeln (für den Pfeil über dem Vektornamen)
  const labelWidth = (parts, fontSize) => parts.reduce((sum, [content, subscript]) => sum + content.length * fontSize * (subscript ? 0.42 : 0.62), 0);
  const arrowHead = (from, to, color, headSize, parent) => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const length = Math.hypot(dx, dy);
    if (length < headSize * 1.2) return to;
    const [ux, uy] = [dx / length, dy / length];
    const base = [to[0] - ux * headSize, to[1] - uy * headSize];
    const half = headSize * 0.4;
    add("polygon", {
      points: [to, [base[0] - uy * half, base[1] + ux * half], [base[0] + uy * half, base[1] - ux * half]].map((p) => p.join(",")).join(" "),
      fill: color,
      stroke: "none"
    }, parent);
    return base;
  };

  // Flächen, die zum Betrachter zeigen, leicht einfärben
  for (const face of vector3dBoxFaces) {
    if (vector3dDot(face.normal, viewer) <= 1e-9) continue;
    add("polygon", {
      points: face.vertices.map((vertex) => toScreen(box[vertex]).join(",")).join(" "),
      fill: "rgb(35 93 181 / 6%)"
    }, faceLayer);
  }

  // Kante ist sichtbar, wenn mindestens eine angrenzende Fläche zum Betrachter zeigt.
  for (const [i, j] of vector3dBoxEdges) {
    const visible = vector3dBoxFaces.some((face) =>
      face.vertices.includes(i) && face.vertices.includes(j)
      && vector3dDot(face.normal, viewer) > -1e-9);
    const [x1, y1] = toScreen(box[i]);
    const [x2, y2] = toScreen(box[j]);
    add("line", {
      x1, y1, x2, y2,
      stroke: visible ? "#202b3c" : "#7d8ba0",
      "stroke-width": visible ? 2 : 1.4,
      "stroke-dasharray": visible || !scene.dashHidden ? "none" : "6 5",
      "stroke-linecap": "round"
    }, visible ? edgeLayer : hiddenLayer);
  }

  // Koordinatenachsen mit Pfeilspitze, Einheitsstrichen und Beschriftung
  if (scene.showAxes) {
    ["x", "y", "z"].forEach((axisName, axis) => {
      const unit = [0, 0, 0];
      unit[axis] = 1;
      const pointOnAxis = (t) => unit.map((component) => component * t);
      const from = toScreen(pointOnAxis(axisMinimumFor(axis)));
      const to = toScreen(pointOnAxis(axisMaximum + 0.6));
      const lineEnd = arrowHead(from, to, "#526785", 11, axisLayer);
      add("line", { x1: from[0], y1: from[1], x2: lineEnd[0], y2: lineEnd[1], stroke: "#526785", "stroke-width": 1.3 }, axisLayer);

      // Striche senkrecht zur Achsenrichtung auf dem Bildschirm
      const origin = toScreen([0, 0, 0]);
      const one = toScreen(unit);
      const dx = one[0] - origin[0];
      const dy = one[1] - origin[1];
      const length = Math.hypot(dx, dy);
      if (length > 8) {
        const [px, py] = [-dy / length, dx / length];
        for (let t = axisMinimumFor(axis); t <= axisMaximum; t += 1) {
          if (t === 0) continue;
          const [tx, ty] = toScreen(pointOnAxis(t));
          add("line", { x1: tx - px * 4, y1: ty - py * 4, x2: tx + px * 4, y2: ty + py * 4, stroke: "#526785", "stroke-width": 1.3 }, axisLayer);
          addLabel(t, [tx + px * 13, ty + py * 13], { "font-size": 11, fill: "#526785" });
        }
      }
      addLabel(axisName, toScreen(pointOnAxis(axisMaximum + 1.1)), { "font-style": "italic", "font-size": 18, fill: "#526785" });
    });
  }

  // Beschriftungen vom Quadermittelpunkt weg nach aussen versetzt
  const centerScreen = toScreen(center3d);
  const outwardLabel = (screenPoint, distance = 15) => {
    let dx = screenPoint[0] - centerScreen[0];
    let dy = screenPoint[1] - centerScreen[1];
    const length = Math.hypot(dx, dy);
    if (length < 1) [dx, dy] = [0.7, -0.7];
    else [dx, dy] = [dx / length, dy / length];
    return [screenPoint[0] + dx * distance, screenPoint[1] + dy * distance];
  };

  // Ecken sind immer beschriftet
  box.forEach((point, index) => {
    const screenPoint = toScreen(point);
    add("circle", { cx: screenPoint[0], cy: screenPoint[1], r: 3, fill: "#202b3c" }, pointLayer);
    addLabel(vector3dVertexNames[index], outwardLabel(screenPoint));
  });

  // Anfangs- und Endpunkt; andere Punkte als Ecken (Mittelpunkte, eigene Punkte) in Vektorfarbe beschriftet
  const vectorColor = "#c2410c";
  const startScreen = toScreen(start.point);
  const endScreen = toScreen(end.point);
  for (const { name, point } of [start, end]) {
    const screenPoint = toScreen(point);
    add("circle", { cx: screenPoint[0], cy: screenPoint[1], r: 5, fill: vectorColor, stroke: "#fff", "stroke-width": 1.5 }, pointLayer);
    if (!vector3dVertexNames.includes(name)) {
      addLabel(vector3dNameParts(name), outwardLabel(screenPoint, 20), { fill: vectorColor });
    }
  }

  const isZeroVector = start.point.every((value, index) => value === end.point[index]);
  if (isZeroVector) return;
  const lineEnd = arrowHead(startScreen, endScreen, vectorColor, 16, vectorLayer);
  add("line", {
    x1: startScreen[0], y1: startScreen[1], x2: lineEnd[0], y2: lineEnd[1],
    stroke: vectorColor, "stroke-width": 3.2, "stroke-linecap": "round"
  }, vectorLayer);

  // Name des Vektors mit Pfeil darüber, neben der Mitte auf der vom Quader abgewandten Seite
  const dx = endScreen[0] - startScreen[0];
  const dy = endScreen[1] - startScreen[1];
  const length = Math.hypot(dx, dy);
  if (length <= 20) return;
  const mid = [(startScreen[0] + endScreen[0]) / 2, (startScreen[1] + endScreen[1]) / 2];
  let [px, py] = [-dy / length, dx / length];
  if ((mid[0] - centerScreen[0]) * px + (mid[1] - centerScreen[1]) * py < 0) [px, py] = [-px, -py];
  const nameParts = [...vector3dNameParts(start.name), ...vector3dNameParts(end.name)];
  const halfWidth = labelWidth(nameParts, 17) / 2;
  const labelPoint = [mid[0] + px * (22 + halfWidth * Math.abs(px) * 0.6), mid[1] + py * 22];
  addLabel(nameParts, labelPoint, { fill: vectorColor, "font-weight": 700 });
  const arrowY = labelPoint[1] - 14;
  add("line", {
    x1: labelPoint[0] - halfWidth, y1: arrowY, x2: labelPoint[0] + halfWidth - 3, y2: arrowY,
    stroke: vectorColor, "stroke-width": 1.5
  }, labelLayer);
  arrowHead([labelPoint[0] - halfWidth, arrowY], [labelPoint[0] + halfWidth + 2, arrowY], vectorColor, 7, labelLayer);
}

// ---------- Testseite ----------

function vector3dFormatNumber(value) {
  const rounded = Number(value.toFixed(3));
  return Object.is(rounded, -0) ? "0" : String(rounded);
}

// √n vereinfachen (n ganzzahlig): z. B. 48 -> "4\sqrt{3}"
function vector3dSimplifiedRoot(n) {
  let outside = 1;
  let inside = n;
  for (let factor = 2; factor * factor <= inside; factor += 1) {
    while (inside % (factor * factor) === 0) {
      inside /= factor * factor;
      outside *= factor;
    }
  }
  if (inside === 1) return String(outside);
  return outside === 1 ? `\\sqrt{${inside}}` : `${outside}\\sqrt{${inside}}`;
}

function vector3dSolutionMarkdown(start, end) {
  const format = vector3dFormatNumber;
  const components = end.point.map((value, index) => value - start.point[index]);
  const name = `\\vec{${vector3dTexName(start.name)}${vector3dTexName(end.name)}}`;
  const point = ({ name: pointName, point: [x, y, z] }) => `$${vector3dTexName(pointName)} = (${format(x)},\\ ${format(y)},\\ ${format(z)})$`;
  // Zeile für Zeile "Endpunkt − Anfangspunkt", negative Subtrahenden in Klammern
  const difference = end.point.map((value, index) => {
    const subtrahend = start.point[index];
    return `${format(value)} - ${subtrahend < 0 ? `(${format(subtrahend)})` : format(subtrahend)}`;
  });
  const squares = components.map((value) => value < 0 ? `(${format(value)})^2` : `${format(value)}^2`).join(" + ");
  const sumOfSquares = components.reduce((sum, value) => sum + value * value, 0);
  const lengthValue = Math.sqrt(sumOfSquares);
  let length = `|${name}| = \\sqrt{${squares}} = \\sqrt{${format(sumOfSquares)}}`;
  if (Number.isInteger(sumOfSquares)) {
    const simplified = vector3dSimplifiedRoot(sumOfSquares);
    if (simplified !== `\\sqrt{${sumOfSquares}}`) length += ` = ${simplified}`;
  }
  if (!Number.isInteger(lengthValue)) length += ` \\approx ${format(Math.round(lengthValue * 100) / 100)}`;

  return [
    `${point(start)}, ${point(end)}`,
    `$${name} = \\begin{pmatrix} ${difference.join(" \\\\ ")} \\end{pmatrix} = \\begin{pmatrix} ${components.map(format).join(" \\\\ ")} \\end{pmatrix}$`,
    `$${length}$`
  ].join("\n\n");
}

document.addEventListener("DOMContentLoaded", () => {
  const svg = document.getElementById("vector-scene");
  const sizeSelects = ["a", "b", "c"].map((edge) => document.getElementById(`size-${edge}`));
  const viewSelect = document.getElementById("view-mode");
  const axesCheckbox = document.getElementById("show-axes");
  const hiddenCheckbox = document.getElementById("dash-hidden");
  const solution = document.getElementById("vector-solution");
  const defaultView = { mode: "rotate", azimuth: 30, elevation: 20 };
  const view = { ...defaultView };

  const size = () => sizeSelects.map((select) => Number(select.value));
  const namedPoints = () => vector3dNamedPoints(size());

  // Punktauswahl: benannter Punkt (Ecke, Mittelpunkt) oder eigener Punkt mit Koordinaten
  const pointControls = ["start", "end"].map((role) => ({
    customName: role === "start" ? "P" : "Q",
    select: document.getElementById(`${role}-select`),
    inputs: ["x", "y", "z"].map((axis) => document.getElementById(`${role}-${axis}`))
  }));

  for (const control of pointControls) {
    for (const group of vector3dNamedPointGroups(size())) {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group.label;
      for (const { name, description } of group.points) optgroup.append(new Option(description, name));
      control.select.append(optgroup);
    }
    const custom = document.createElement("optgroup");
    custom.label = "Eigener Punkt";
    custom.append(new Option(`${control.customName} (Koordinaten eingeben)`, "custom"));
    control.select.append(custom);
  }

  const fillInputs = (control) => {
    const point = namedPoints()[control.select.value];
    if (point) control.inputs.forEach((input, index) => { input.value = vector3dFormatNumber(point[index]); });
  };
  const readPoint = (control) => {
    const values = control.inputs.map((input) => Number(input.value));
    return values.every(Number.isFinite) ? values : [0, 0, 0];
  };
  // Stimmen eingetippte Koordinaten mit einem benannten Punkt überein, wird dieser ausgewählt.
  const matchNamedPoint = (control) => {
    const point = readPoint(control);
    const match = Object.entries(namedPoints()).find(([, named]) => named.every((value, index) => Math.abs(value - point[index]) < 1e-9));
    control.select.value = match ? match[0] : "custom";
  };

  const draw = () => {
    const [start, end] = pointControls.map((control) => ({
      name: control.select.value === "custom" ? control.customName : control.select.value,
      point: readPoint(control)
    }));
    renderVector3dScene(svg, {
      size: size(),
      start,
      end,
      view,
      showAxes: axesCheckbox.checked,
      dashHidden: hiddenCheckbox.checked
    });
    renderMarkdown(solution, vector3dSolutionMarkdown(start, end));
  };

  for (const control of pointControls) {
    control.select.addEventListener("change", () => {
      fillInputs(control);
      draw();
    });
    control.inputs.forEach((input) => input.addEventListener("input", () => {
      matchNamedPoint(control);
      draw();
    }));
  }
  // Neue Kantenlängen: benannte Punkte wandern mit, eigene Punkte behalten ihre Koordinaten.
  sizeSelects.forEach((select) => select.addEventListener("change", () => {
    pointControls.forEach(fillInputs);
    draw();
  }));
  viewSelect.addEventListener("change", () => {
    view.mode = viewSelect.value;
    draw();
  });
  axesCheckbox.addEventListener("change", draw);
  hiddenCheckbox.addEventListener("change", draw);

  document.getElementById("random-points").addEventListener("click", () => {
    const names = Object.keys(namedPoints());
    const first = names[Math.floor(Math.random() * names.length)];
    let second = first;
    while (second === first) second = names[Math.floor(Math.random() * names.length)];
    pointControls[0].select.value = first;
    pointControls[1].select.value = second;
    pointControls.forEach(fillInputs);
    draw();
  });
  document.getElementById("reset-view").addEventListener("click", () => {
    Object.assign(view, defaultView);
    viewSelect.value = view.mode;
    draw();
  });

  // Drehen mit Maus oder Finger (wechselt in die drehbare Ansicht)
  let drag = null;
  const rotateBy = (deltaAzimuth, deltaElevation) => {
    if (view.mode !== "rotate") {
      view.mode = "rotate";
      viewSelect.value = "rotate";
    }
    view.azimuth = (view.azimuth + deltaAzimuth) % 360;
    view.elevation = Math.max(-89, Math.min(89, view.elevation + deltaElevation));
    draw();
  };
  svg.addEventListener("pointerdown", (event) => {
    drag = { x: event.clientX, y: event.clientY };
    svg.setPointerCapture(event.pointerId);
    svg.classList.add("dragging");
  });
  svg.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const deltaX = event.clientX - drag.x;
    const deltaY = event.clientY - drag.y;
    drag = { x: event.clientX, y: event.clientY };
    rotateBy(-deltaX * 0.5, deltaY * 0.5);
  });
  const endDrag = () => {
    drag = null;
    svg.classList.remove("dragging");
  };
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);
  // Drehen mit den Pfeiltasten, wenn die Grafik den Fokus hat
  svg.addEventListener("keydown", (event) => {
    const steps = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
    if (!steps[event.key]) return;
    event.preventDefault();
    rotateBy(...steps[event.key]);
  });

  pointControls[0].select.value = "A";
  pointControls[1].select.value = "G";
  pointControls.forEach(fillInputs);
  draw();
});
