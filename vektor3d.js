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
// scene: { size: [a, b, c], start: { name, point }, ends: [{ name, point }, ...] (ein oder zwei Endpunkte),
//          view: { mode, azimuth, elevation }, showAxes, dashHidden }
// Alle Vektoren beginnen im Anfangspunkt; bei zwei Vektoren wird der Winkel dazwischen eingezeichnet.
const vector3dVectorColors = ["#c2410c", "#0f766e"];

function renderVector3dScene(svg, scene) {
  const width = 600;
  const height = 520;
  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  const { size, start, ends, view } = scene;
  const { project, viewer } = vector3dProjection(view);
  const box = vector3dBoxVertices(size);
  const center3d = vector3dAverage(box);

  // Achsen reichen etwas über den Quader und alle Punkte hinaus (auch ins Negative, falls nötig).
  const coordinates = [...box, start.point, ...ends.map((end) => end.point)];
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

  // Anfangs- und Endpunkte; andere Punkte als Ecken (Mittelpunkte, eigene Punkte) farbig beschriftet
  const startScreen = toScreen(start.point);
  const markPoint = ({ name, point }, color) => {
    const screenPoint = toScreen(point);
    add("circle", { cx: screenPoint[0], cy: screenPoint[1], r: 5, fill: color, stroke: "#fff", "stroke-width": 1.5 }, pointLayer);
    if (!vector3dVertexNames.includes(name)) {
      addLabel(vector3dNameParts(name), outwardLabel(screenPoint, 20), { fill: color });
    }
  };
  markPoint(start, "#202b3c");
  ends.forEach((end, index) => markPoint(end, vector3dVectorColors[index]));

  // Winkel zwischen zwei Vektoren als Bogen in der von ihnen aufgespannten Ebene
  const directions = ends.map((end) => end.point.map((value, index) => value - start.point[index]));
  const lengths = directions.map((direction) => Math.hypot(...direction));
  if (ends.length === 2 && lengths.every((length) => length > 1e-9)) {
    const [u, v] = directions;
    const cosine = Math.max(-1, Math.min(1, vector3dDot(u, v) / (lengths[0] * lengths[1])));
    const angle = Math.acos(cosine);
    if (angle > 1e-6 && angle < Math.PI - 1e-6) {
      // Orthonormalbasis der Ebene: e1 in Richtung u, e2 senkrecht dazu in Richtung v
      const e1 = u.map((value) => value / lengths[0]);
      const w = v.map((value, index) => value / lengths[1] - cosine * e1[index]);
      const wLength = Math.hypot(...w);
      const e2 = w.map((value) => value / wLength);
      const radius = 0.3 * Math.min(...lengths);
      const arcPoint = (t, r = radius) => toScreen(start.point.map((value, index) => value + r * (Math.cos(t) * e1[index] + Math.sin(t) * e2[index])));
      const steps = 32;
      const arc = Array.from({ length: steps + 1 }, (_, step) => arcPoint(angle * step / steps));
      const angleColor = "#6d28d9";
      add("path", {
        d: `M ${startScreen.join(" ")} L ${arc.map((p) => p.join(" ")).join(" L ")} Z`,
        fill: "rgb(109 40 217 / 12%)", stroke: "none"
      }, vectorLayer);
      add("polyline", { points: arc.map((p) => p.join(",")).join(" "), fill: "none", stroke: angleColor, "stroke-width": 1.8 }, vectorLayer);
      // Rechter Winkel: Punkt im Bogen
      if (Math.abs(cosine) < 1e-9) {
        const [dotX, dotY] = arcPoint(angle / 2, radius * 0.55);
        add("circle", { cx: dotX, cy: dotY, r: 2.5, fill: angleColor }, vectorLayer);
      } else {
        addLabel("φ", arcPoint(angle / 2, radius * 0.6), { fill: angleColor, "font-style": "italic", "font-size": 16 });
      }
    }
  }

  ends.forEach((end, index) => {
    if (lengths[index] < 1e-9) return;
    const color = vector3dVectorColors[index];
    const endScreen = toScreen(end.point);
    const lineEnd = arrowHead(startScreen, endScreen, color, 16, vectorLayer);
    add("line", {
      x1: startScreen[0], y1: startScreen[1], x2: lineEnd[0], y2: lineEnd[1],
      stroke: color, "stroke-width": 3.2, "stroke-linecap": "round"
    }, vectorLayer);

    // Name des Vektors mit Pfeil darüber, neben der Mitte. Seite: vom anderen Vektor weg (der Winkel liegt
    // dazwischen), bei nur einem Vektor vom Quader weg.
    const dx = endScreen[0] - startScreen[0];
    const dy = endScreen[1] - startScreen[1];
    const length = Math.hypot(dx, dy);
    if (length <= 20) return;
    const mid = [(startScreen[0] + endScreen[0]) / 2, (startScreen[1] + endScreen[1]) / 2];
    let [px, py] = [-dy / length, dx / length];
    const other = ends.length === 2 && lengths[1 - index] > 1e-9 ? toScreen(ends[1 - index].point) : null;
    const pointsTowardOther = other && (other[0] - startScreen[0]) * px + (other[1] - startScreen[1]) * py > 0;
    const pointsIntoBox = !other && (mid[0] - centerScreen[0]) * px + (mid[1] - centerScreen[1]) * py < 0;
    if (pointsTowardOther || pointsIntoBox) [px, py] = [-px, -py];
    const nameParts = [...vector3dNameParts(start.name), ...vector3dNameParts(end.name)];
    const halfWidth = labelWidth(nameParts, 17) / 2;
    const labelPoint = [mid[0] + px * (22 + halfWidth * Math.abs(px) * 0.6), mid[1] + py * 22];
    addLabel(nameParts, labelPoint, { fill: color, "font-weight": 700 });
    const arrowY = labelPoint[1] - 14;
    add("line", {
      x1: labelPoint[0] - halfWidth, y1: arrowY, x2: labelPoint[0] + halfWidth - 3, y2: arrowY,
      stroke: color, "stroke-width": 1.5
    }, labelLayer);
    arrowHead([labelPoint[0] - halfWidth, arrowY], [labelPoint[0] + halfWidth + 2, arrowY], color, 7, labelLayer);
  });
}

// Grafik für die Aufgaben im Generator: Quader im Schrägbild mit Vektoren vom Punkt `startName`
// zu den Punkten `endNames` (Namen wie "A", "M", "M_AB", "M_ABCD").
// Darunter ein Link zur drehbaren 3D-Ansicht (ohne Lösungen).
function createBoxVectorGraph(size, startName, endNames) {
  const points = vector3dNamedPoints(size);
  const figure = document.createElement("figure");
  figure.className = "box-vector-figure";
  const svg = document.createElementNS(vector3dSvgNamespace, "svg");
  svg.setAttribute("class", "coordinate-plane box-vector-graph");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Quader ABCDEFGH im Koordinatensystem mit den Vektoren von ${startName} nach ${endNames.join(" und ")}`);
  renderVector3dScene(svg, {
    size,
    start: { name: startName, point: points[startName] },
    ends: endNames.map((name) => ({ name, point: points[name] })),
    view: { mode: "oblique" },
    showAxes: true,
    dashHidden: true
  });
  const caption = document.createElement("figcaption");
  const link = document.createElement("a");
  link.href = boxVectorViewerUrl(size, startName, endNames);
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Szene in 3D ansehen und drehen";
  caption.append(link);
  figure.append(svg, caption);
  return figure;
}

// Link zur drehbaren 3D-Ansicht derselben Szene (vektor3d-ansicht.html), absolut, damit er auch im PDF funktioniert
function boxVectorViewerUrl(size, startName, endNames) {
  const scene = [size.join(","), startName, ...endNames].join(";");
  return new URL(`vektor3d-ansicht.html?szene=${encodeURIComponent(scene)}`, document.baseURI).href;
}

// Szene aus "4,6,2;A;G;M_BC" (Kantenlängen; Anfangspunkt; Endpunkte) lesen; null, wenn ungültig
function parseBoxVectorScene(text) {
  const [sizeText, startName, ...endNames] = String(text || "").split(";");
  const size = (sizeText || "").split(",").map(Number);
  if (size.length !== 3 || size.some((value) => !(value > 0 && value <= 50)) || endNames.length === 0) return null;
  const points = vector3dNamedPoints(size);
  if (![startName, ...endNames].every((name) => Object.hasOwn(points, name))) return null;
  return {
    size,
    start: { name: startName, point: points[startName] },
    ends: endNames.map((name) => ({ name, point: points[name] }))
  };
}

// Drehen mit Maus, Finger oder Pfeiltasten. `view` wird verändert, danach `redraw()` aufgerufen.
// Wer in einer anderen Darstellung zieht, wechselt in die drehbare Ansicht (`viewSelect` wird nachgeführt).
function enableVector3dRotation(svg, view, viewSelect, redraw) {
  let drag = null;
  const rotateBy = (deltaAzimuth, deltaElevation) => {
    if (view.mode !== "rotate") {
      view.mode = "rotate";
      if (viewSelect) viewSelect.value = "rotate";
    }
    view.azimuth = (view.azimuth + deltaAzimuth) % 360;
    view.elevation = Math.max(-89, Math.min(89, view.elevation + deltaElevation));
    redraw();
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
  svg.addEventListener("keydown", (event) => {
    const steps = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };
    if (!steps[event.key]) return;
    event.preventDefault();
    rotateBy(...steps[event.key]);
  });
}

// Bedienung der Ansichtsseite vektor3d-ansicht.html: nur die Szene aus der Adresse, ohne Rechnung
document.addEventListener("DOMContentLoaded", () => {
  const svg = document.getElementById("viewer-scene");
  if (!svg) return;
  const scene = parseBoxVectorScene(new URLSearchParams(window.location.search).get("szene"));
  const message = document.getElementById("viewer-message");
  if (!scene) {
    message.textContent = "Diese Adresse enthält keine gültige Szene. Bitte öffnen Sie den Link aus der Aufgabe.";
    svg.hidden = true;
    return;
  }
  const viewSelect = document.getElementById("view-mode");
  const axesCheckbox = document.getElementById("show-axes");
  const defaultView = { mode: "rotate", azimuth: 30, elevation: 20 };
  const view = { ...defaultView };
  const draw = () => renderVector3dScene(svg, { ...scene, view, showAxes: axesCheckbox.checked, dashHidden: true });

  const [a, b, c] = scene.size;
  message.textContent = `Quader ABCDEFGH mit den Kantenlängen AB = ${a}, AD = ${b} und AE = ${c}. `
    + "Ziehen mit der Maus oder dem Finger dreht den Quader.";

  // Die Auswahl Drehbar/Schrägbild ist optional (die Seiten haben sie nicht mehr).
  if (viewSelect) viewSelect.addEventListener("change", () => {
    view.mode = viewSelect.value;
    draw();
  });
  axesCheckbox.addEventListener("change", draw);
  document.getElementById("reset-view").addEventListener("click", () => {
    Object.assign(view, defaultView);
    if (viewSelect) viewSelect.value = view.mode;
    draw();
  });
  enableVector3dRotation(svg, view, viewSelect, draw);
  draw();
});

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

// Betrag als LaTeX: "\sqrt{4^2 + 0^2 + 3^2} = \sqrt{25} = 5"; dazu die kürzeste Form für weitere Rechnungen
function vector3dLength(components) {
  const format = vector3dFormatNumber;
  const squares = components.map((value) => value < 0 ? `(${format(value)})^2` : `${format(value)}^2`).join(" + ");
  const sumOfSquares = Number(components.reduce((sum, value) => sum + value * value, 0).toFixed(9));
  const value = Math.sqrt(sumOfSquares);
  let short = `\\sqrt{${format(sumOfSquares)}}`;
  let steps = `\\sqrt{${squares}} = ${short}`;
  if (Number.isInteger(sumOfSquares)) {
    const simplified = vector3dSimplifiedRoot(sumOfSquares);
    if (simplified !== short) {
      steps += ` = ${simplified}`;
      short = simplified;
    }
  }
  if (!Number.isInteger(value)) steps += ` \\approx ${format(Math.round(value * 100) / 100)}`;
  return { steps, short, value };
}

// Rechnung zu den Vektoren vom Anfangspunkt zu einem oder zwei Endpunkten (mit Winkel)
function vector3dSolutionMarkdown(start, ends) {
  const format = vector3dFormatNumber;
  const texName = vector3dTexName;
  const point = ({ name, point: [x, y, z] }) => `$${texName(name)} = (${format(x)},\\ ${format(y)},\\ ${format(z)})$`;
  const parenthesize = (value) => value < 0 ? `(${format(value)})` : format(value);
  const vectors = ends.map((end) => ({
    name: `\\vec{${texName(start.name)}${texName(end.name)}}`,
    end,
    components: end.point.map((value, index) => Number((value - start.point[index]).toFixed(9)))
  }));

  const lines = [[start, ...ends].map(point).join(", ")];
  for (const { name, end, components } of vectors) {
    // Zeile für Zeile "Endpunkt − Anfangspunkt", negative Subtrahenden in Klammern
    const difference = end.point.map((value, index) => `${format(value)} - ${parenthesize(start.point[index])}`);
    lines.push(`$${name} = \\begin{pmatrix} ${difference.join(" \\\\ ")} \\end{pmatrix} = \\begin{pmatrix} ${components.map(format).join(" \\\\ ")} \\end{pmatrix}$`);
  }
  for (const vector of vectors) {
    vector.length = vector3dLength(vector.components);
    lines.push(`$|${vector.name}| = ${vector.length.steps}$`);
  }

  if (vectors.length === 2) {
    const [u, v] = vectors;
    if (u.length.value === 0 || v.length.value === 0) {
      lines.push("Mindestens ein Vektor ist der Nullvektor; der Winkel ist nicht definiert.");
    } else {
      const products = u.components.map((value, index) => `${parenthesize(value)} \\cdot ${parenthesize(v.components[index])}`).join(" + ");
      const dot = Number(vector3dDot(u.components, v.components).toFixed(9));
      const cosine = Math.max(-1, Math.min(1, dot / (u.length.value * v.length.value)));
      const degrees = Math.acos(cosine) * 180 / Math.PI;
      const roundedDegrees = Math.round(degrees * 100) / 100;
      lines.push(`$\\cos\\varphi = \\frac{${u.name} \\cdot ${v.name}}{|${u.name}| \\cdot |${v.name}|} = \\frac{${products}}{${u.length.short} \\cdot ${v.length.short}} = \\frac{${format(dot)}}{${u.length.short} \\cdot ${v.length.short}}${dot === 0 ? " = 0" : ` \\approx ${format(Math.round(cosine * 10000) / 10000)}`}$`);
      lines.push(`$\\varphi ${Math.abs(degrees - roundedDegrees) < 1e-9 ? "=" : "\\approx"} ${format(roundedDegrees)}°$`);
    }
  }
  return lines.join("\n\n");
}

// Bedienung der Seite vektor3d.html (auf anderen Seiten wird nur renderVector3dScene verwendet)
document.addEventListener("DOMContentLoaded", () => {
  const svg = document.getElementById("vector-scene");
  if (!svg) return;
  const sizeSelects = ["a", "b", "c"].map((edge) => document.getElementById(`size-${edge}`));
  const viewSelect = document.getElementById("view-mode");
  const axesCheckbox = document.getElementById("show-axes");
  const hiddenCheckbox = document.getElementById("dash-hidden");
  const secondVectorCheckbox = document.getElementById("second-vector");
  const end2Fieldset = document.getElementById("end2-fieldset");
  const solution = document.getElementById("vector-solution");
  const defaultView = { mode: "rotate", azimuth: 30, elevation: 20 };
  const view = { ...defaultView };

  const size = () => sizeSelects.map((select) => Number(select.value));
  const namedPoints = () => vector3dNamedPoints(size());

  // Punktauswahl: benannter Punkt (Ecke, Mittelpunkt) oder eigener Punkt mit Koordinaten
  const pointControls = [["start", "P"], ["end", "Q"], ["end2", "R"]].map(([role, customName]) => ({
    customName,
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
    end2Fieldset.disabled = !secondVectorCheckbox.checked;
    const [start, ...ends] = pointControls
      .slice(0, secondVectorCheckbox.checked ? 3 : 2)
      .map((control) => ({
        name: control.select.value === "custom" ? control.customName : control.select.value,
        point: readPoint(control)
      }));
    renderVector3dScene(svg, {
      size: size(),
      start,
      ends,
      view,
      showAxes: axesCheckbox.checked,
      dashHidden: hiddenCheckbox.checked
    });
    // Optional: Rechnung neben der Szene (nur wenn die Seite ein Feld dafür hat)
    if (solution) renderMarkdown(solution, vector3dSolutionMarkdown(start, ends));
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
  // Die Auswahl Drehbar/Schrägbild ist optional (die Seiten haben sie nicht mehr).
  if (viewSelect) viewSelect.addEventListener("change", () => {
    view.mode = viewSelect.value;
    draw();
  });
  axesCheckbox.addEventListener("change", draw);
  hiddenCheckbox.addEventListener("change", draw);
  secondVectorCheckbox.addEventListener("change", draw);

  // Zufälliger Anfangspunkt und verschiedene Endpunkte; bei zwei Vektoren nicht auf einer Geraden
  document.getElementById("random-points").addEventListener("click", () => {
    const points = namedPoints();
    const names = Object.keys(points);
    const pick = () => names[Math.floor(Math.random() * names.length)];
    const count = secondVectorCheckbox.checked ? 3 : 2;
    let chosen;
    for (let attempt = 0; attempt < 200; attempt += 1) {
      chosen = Array.from({ length: count }, pick);
      if (new Set(chosen).size < count) continue;
      if (count === 2) break;
      const [s, q, r] = chosen.map((name) => points[name]);
      const u = q.map((value, index) => value - s[index]);
      const v = r.map((value, index) => value - s[index]);
      const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (Math.hypot(...cross) > 1e-9) break;
    }
    chosen.forEach((name, index) => { pointControls[index].select.value = name; });
    pointControls.forEach(fillInputs);
    draw();
  });
  document.getElementById("reset-view").addEventListener("click", () => {
    Object.assign(view, defaultView);
    if (viewSelect) viewSelect.value = view.mode;
    draw();
  });

  enableVector3dRotation(svg, view, viewSelect, draw);

  pointControls[0].select.value = "A";
  pointControls[1].select.value = "G";
  pointControls[2].select.value = "C";
  pointControls.forEach(fillInputs);
  draw();
});
