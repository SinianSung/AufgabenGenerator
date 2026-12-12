"use strict";

const mathMlNamespace = "http://www.w3.org/1998/Math/MathML";

function renderMarkdown(container, source, image = null) {
  container.replaceChildren();
  let outputContainer = container;
  if (image) {
    const layout = document.createElement("div");
    layout.className = "exercise-image-layout";
    const text = document.createElement("div");
    text.className = "exercise-image-text";
    const illustration = document.createElement("img");
    illustration.className = "exercise-illustration";
    illustration.src = image.src;
    illustration.alt = image.alt;
    layout.append(text, illustration);
    container.append(layout);
    outputContainer = text;
  }
  const lines = source.split(/\r?\n/);
  let index = 0;

  while (index < lines.length) {
    if (!lines[index].trim()) {
      index += 1;
      continue;
    }

    const quadraticDirective = lines[index].match(/^\{\{quadratic-(grid|graph):(.+)\}\}$/);
    if (quadraticDirective) {
      const coefficients = quadraticDirective[2].split(",").map(Number);
      if (coefficients.length !== 3 || coefficients.some((value) => !Number.isFinite(value)) || coefficients[0] === 0) {
        throw new Error("Invalid quadratic graph data.");
      }
      const [a, b, c] = coefficients;
      outputContainer.append(quadraticDirective[1] === "grid"
        ? renderQuadraticGrid(a, b, c)
        : renderQuadraticFunctionGraph(a, b, c));
      index += 1;
      continue;
    }

    // Potenzfunktion y = a(x-u)^n + v: leeres Gitter oder Graph mit Punkt S(u|v),
    // z. B. {{power-graph:2,1,3,-1}} (a, u, n, v; n ganzzahlig, nicht 0)
    const powerDirective = lines[index].match(/^\{\{power-(grid|graph):(.+)\}\}$/);
    if (powerDirective) {
      const values = powerDirective[2].split(",").map(Number);
      const [a, u, n, v] = values;
      if (values.length !== 4 || values.some((value) => !Number.isFinite(value)) || a === 0 || !Number.isInteger(n) || n === 0) {
        throw new Error("Invalid power function graph data.");
      }
      outputContainer.append(renderPowerFunctionGraph(a, u, n, v, powerDirective[1] === "graph"));
      index += 1;
      continue;
    }

    const graphDirective = lines[index].match(/^\{\{linear-graph:(.+)\}\}$/);
    if (graphDirective) {
      const graphLines = graphDirective[1].split(";").map((line) => line.split(",").map(Number));
      if (graphLines.length !== 2 || graphLines.some((line) => line.length !== 6 || line.some((value) => !Number.isFinite(value)))) {
        throw new Error("Invalid linear graph data.");
      }
      outputContainer.append(renderLinearFunctionGraph(graphLines));
      index += 1;
      continue;
    }

    const exponentialDirective = lines[index].match(/^\{\{exponential-graph:(.+)\}\}$/);
    if (exponentialDirective) {
      const values = exponentialDirective[1].split(",").map(Number);
      const [v, x1, y1, x2, y2] = values;
      if (values.length !== 5 || values.some((value) => !Number.isFinite(value))
        || x1 === x2 || y1 === v || (y1 - v) * (y2 - v) <= 0) {
        throw new Error("Invalid exponential graph data.");
      }
      outputContainer.append(renderExponentialGraph(v, x1, y1, x2, y2));
      index += 1;
      continue;
    }

    const logarithmDirective = lines[index].match(/^\{\{logarithm-graph:(.+)\}\}$/);
    if (logarithmDirective) {
      const values = logarithmDirective[1].split(",").map(Number);
      const [x0, a, base, k1, k2] = values;
      if (values.length !== 5 || values.some((value) => !Number.isFinite(value))
        || a === 0 || base <= 0 || base === 1 || k1 === k2) {
        throw new Error("Invalid logarithm graph data.");
      }
      outputContainer.append(renderLogarithmGraph(x0, a, base, k1, k2));
      index += 1;
      continue;
    }

    const riemannDirective = lines[index].match(/^\{\{riemann-graph:(.+)\}\}$/);
    if (riemannDirective) {
      const parts = riemannDirective[1].split(",");
      const type = parts.pop();
      const values = parts.map(Number);
      if (values.length !== 6 || values.some((value) => !Number.isFinite(value)) || !["lower", "upper"].includes(type)) {
        throw new Error("Invalid Riemann graph data.");
      }
      outputContainer.append(renderRiemannGraph(...values, type));
      index += 1;
      continue;
    }

    // Zahlenfolge: Glieder a_1, a_2, ... (optional "; Grenzwert"), z. B. {{sequence-graph:0.4,0.8,1.2;}}
    const sequenceDirective = lines[index].match(/^\{\{sequence-graph:(.+)\}\}$/);
    if (sequenceDirective) {
      const [termText, limitText = ""] = sequenceDirective[1].split(";");
      const terms = termText.split(",").map(Number);
      const limit = limitText.trim() === "" ? null : Number(limitText);
      if (terms.length < 2 || terms.some((value) => !Number.isFinite(value)) || (limit !== null && !Number.isFinite(limit))) {
        throw new Error("Invalid sequence graph data.");
      }
      outputContainer.append(renderSequenceGraph(terms, limit));
      index += 1;
      continue;
    }

    // Vorzeichenschema auf dem Zahlenstrahl: Stellen; Vorzeichen der Bereiche; Beschriftungen;
    // optional markierte Bereiche (1/0) und Stellen offen "o" / geschlossen "x",
    // z. B. {{sign-line:-3,1.5;+,-,+;-3,3/2;0,1,0;x,o}} (ein Bereich mehr als Stellen).
    const signLineDirective = lines[index].match(/^\{\{sign-line:(.*)\}\}$/);
    if (signLineDirective) {
      const [pointText = "", signText = "", labelText = "", highlightText = "", styleText = ""] = signLineDirective[1].split(";");
      const points = pointText.trim() === "" ? [] : pointText.split(",").map(Number);
      const signs = signText.split(",").map((sign) => sign.trim());
      const labels = labelText.trim() === "" ? points.map((value) => String(Number(value.toFixed(2)))) : labelText.split(",");
      const highlights = highlightText.trim() === "" ? signs.map(() => false) : highlightText.split(",").map((value) => value.trim() === "1");
      const openPoints = styleText.trim() === "" ? points.map(() => false) : styleText.split(",").map((value) => value.trim() === "o");
      if (points.some((value) => !Number.isFinite(value)) || signs.length !== points.length + 1
        || signs.some((sign) => !["+", "-", "0"].includes(sign)) || labels.length !== points.length
        || highlights.length !== signs.length || openPoints.length !== points.length) {
        throw new Error("Invalid sign line data.");
      }
      outputContainer.append(renderSignNumberLine(points, signs, labels, highlights, openPoints));
      index += 1;
      continue;
    }

    // Vorzeichenschema eines Bruchs: Stellen (aufsteigend); Vorzeichen des Zählers (über dem Strahl, Z);
    // Vorzeichen des Nenners (unter dem Strahl, N); Beschriftungen; markierte Bereiche (1/0);
    // Stellen offen "o" / geschlossen "x", z. B. {{fraction-sign-line:0.5,2;-,+,+;-,-,+;1/2,2;1,0,1;x,o}}
    const fractionSignDirective = lines[index].match(/^\{\{fraction-sign-line:(.*)\}\}$/);
    if (fractionSignDirective) {
      const [pointText, numeratorText, denominatorText, labelText, highlightText, styleText] = fractionSignDirective[1].split(";");
      const points = pointText.split(",").map(Number);
      const numeratorSigns = numeratorText.split(",").map((sign) => sign.trim());
      const denominatorSigns = denominatorText.split(",").map((sign) => sign.trim());
      const labels = labelText.split(",");
      const highlights = highlightText.split(",").map((value) => value.trim() === "1");
      const openPoints = styleText.split(",").map((value) => value.trim() === "o");
      const intervals = points.length + 1;
      if (points.some((value) => !Number.isFinite(value))
        || [numeratorSigns, denominatorSigns, highlights].some((list) => list.length !== intervals)
        || [...numeratorSigns, ...denominatorSigns].some((sign) => !["+", "-"].includes(sign))
        || labels.length !== points.length || openPoints.length !== points.length) {
        throw new Error("Invalid fraction sign line data.");
      }
      outputContainer.append(renderSignNumberLine(points, numeratorSigns, labels, highlights, openPoints, denominatorSigns));
      index += 1;
      continue;
    }

    // Quader mit Vektoren (vektor3d.js), z. B. {{box-vectors:4,6,2;A;G;M_BC}} = Kantenlängen; Anfangspunkt; Endpunkte
    const boxVectorDirective = lines[index].match(/^\{\{box-vectors:(.+)\}\}$/);
    if (boxVectorDirective) {
      const scene = typeof parseBoxVectorScene === "function" ? parseBoxVectorScene(boxVectorDirective[1]) : null;
      if (!scene) throw new Error("Invalid box vector graph data.");
      outputContainer.append(createBoxVectorGraph(scene.size, scene.start.name, scene.ends.map((end) => end.name)));
      index += 1;
      continue;
    }

    if (isTableRow(lines[index])) {
      const tableLines = [];
      while (index < lines.length && isTableRow(lines[index])) {
        tableLines.push(lines[index]);
        index += 1;
      }
      appendMarkdownTable(outputContainer, tableLines);
      continue;
    }

    const paragraphLines = [];
    // A paragraph ends at a blank line, a table or a graph directive ({{...}} on its own line).
    while (index < lines.length && lines[index].trim() && !isTableRow(lines[index])
      && (paragraphLines.length === 0 || !/^\{\{.+\}\}$/.test(lines[index].trim()))) {
      paragraphLines.push(lines[index]);
      index += 1;
    }
    const paragraph = document.createElement("p");
    paragraphLines.forEach((line, lineIndex) => {
      if (lineIndex > 0) paragraph.append(document.createElement("br"));
      appendInlineMarkdown(paragraph, line);
    });
    outputContainer.append(paragraph);
  }
}

function graphAxisRange(minimum, maximum, targetTicks = 8) {
  const rawStep = (maximum - minimum) / targetTicks;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const scaledStep = rawStep / magnitude;
  const multiplier = scaledStep <= 1 ? 1 : scaledStep <= 2 ? 2 : scaledStep <= 5 ? 5 : 10;
  const step = multiplier * magnitude;
  return {
    minimum: Math.floor(minimum / step) * step,
    maximum: Math.ceil(maximum / step) * step,
    step
  };
}

function getQuadraticGraphBounds(a, b, c) {
  const evaluate = (x) => a * x ** 2 + b * x + c;
  const vertexX = -b / (2 * a);
  const vertexY = evaluate(vertexX);
  const discriminant = b ** 2 - 4 * a * c;
  const xValues = [0, vertexX];
  if (discriminant >= 0) {
    const root = Math.sqrt(discriminant);
    xValues.push((-b - root) / (2 * a), (-b + root) / (2 * a));
  }

  const xMinimum = Math.min(...xValues);
  const xMaximum = Math.max(...xValues);
  const xPadding = Math.max(1, (xMaximum - xMinimum) * 0.1);
  const xRange = graphAxisRange(xMinimum - xPadding, xMaximum + xPadding);
  const yValues = [0, vertexY, evaluate(xRange.minimum), evaluate(xRange.maximum)];
  const yMinimum = Math.min(...yValues);
  const yMaximum = Math.max(...yValues);
  const yPadding = Math.max(1, (yMaximum - yMinimum) * 0.1);
  const yRange = graphAxisRange(yMinimum - yPadding, yMaximum + yPadding);

  return {
    xMinimum: xRange.minimum,
    xMaximum: xRange.maximum,
    yMinimum: yRange.minimum,
    yMaximum: yRange.maximum
  };
}

// `step`: fixed grid spacing (e.g. 1 for reading off points), or { x, y } for each axis
// separately (null = automatic); otherwise chosen automatically.
function createCoordinatePlane(bounds, graphClass, ariaLabel, step = null, axisNames = ["x", "y"]) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  const width = 520;
  const height = 420;
  const plot = { left: 48, right: 500, top: 40, bottom: 380 };
  const xStep = step && typeof step === "object" ? step.x : step;
  const yStep = step && typeof step === "object" ? step.y : step;
  const xRange = xStep
    ? { minimum: bounds.xMinimum, maximum: bounds.xMaximum, step: xStep }
    : graphAxisRange(bounds.xMinimum, bounds.xMaximum);
  const yRange = yStep
    ? { minimum: bounds.yMinimum, maximum: bounds.yMaximum, step: yStep }
    : graphAxisRange(bounds.yMinimum, bounds.yMaximum);
  const xPosition = (x) => plot.left + (x - xRange.minimum) / (xRange.maximum - xRange.minimum) * (plot.right - plot.left);
  const yPosition = (y) => plot.top + (yRange.maximum - y) / (yRange.maximum - yRange.minimum) * (plot.bottom - plot.top);

  svg.setAttribute("class", graphClass);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", ariaLabel);

  const createElement = (name, attributes, parent) => {
    const element = document.createElementNS(namespace, name);
    for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
    parent.append(element);
    return element;
  };
  const tickValues = (range) => {
    const count = Math.round((range.maximum - range.minimum) / range.step);
    return Array.from({ length: count + 1 }, (_, index) => Number((range.minimum + index * range.step).toPrecision(10)));
  };
  const labelValue = (value) => Math.abs(value) < 1e-10 ? "0" : String(Number(value.toPrecision(5)));

  // Layers: grid and axes, then the plotted content (curves, points), then the labels on top.
  const gridLayer = createElement("g", {}, svg);
  const plotLayer = createElement("g", {}, svg);
  const labelLayer = createElement("g", {
    fill: "#263448",
    stroke: "#fff",
    "stroke-width": 4,
    "stroke-linejoin": "round",
    "paint-order": "stroke"
  }, svg);
  // Grid drawing below; callers add their content to the plot layer.
  let add = (name, attributes, parent = gridLayer) => createElement(name, attributes, parent);
  const addLabel = (text, attributes) => {
    const label = createElement("text", attributes, labelLayer);
    label.textContent = text;
    return label;
  };

  add("rect", {
    x: plot.left,
    y: plot.top,
    width: plot.right - plot.left,
    height: plot.bottom - plot.top,
    fill: "#fff",
    stroke: "#9aa9bd"
  });

  for (const x of tickValues(xRange)) {
    if (Math.abs(x) > 1e-10) {
      add("line", {
        x1: xPosition(x), y1: plot.top, x2: xPosition(x), y2: plot.bottom,
        stroke: "#dce4ef", "stroke-width": 1
      });
      addLabel(labelValue(x), {
        x: xPosition(x), y: yPosition(0) + 20, "text-anchor": "middle", "font-size": 15
      });
    }
    add("line", {
      x1: xPosition(x), y1: yPosition(0) - 4, x2: xPosition(x), y2: yPosition(0) + 4,
      stroke: "#263448", "stroke-width": 1
    });
  }

  for (const y of tickValues(yRange)) {
    if (Math.abs(y) > 1e-10) {
      add("line", {
        x1: plot.left, y1: yPosition(y), x2: plot.right, y2: yPosition(y),
        stroke: "#dce4ef", "stroke-width": 1
      });
      addLabel(labelValue(y), {
        x: xPosition(0) - 8, y: yPosition(y) + 5, "text-anchor": "end", "font-size": 15
      });
    }
    add("line", {
      x1: xPosition(0) - 4, y1: yPosition(y), x2: xPosition(0) + 4, y2: yPosition(y),
      stroke: "#263448", "stroke-width": 1
    });
  }

  add("line", {
    x1: plot.left, y1: yPosition(0), x2: plot.right, y2: yPosition(0),
    stroke: "#263448", "stroke-width": 2
  });
  add("line", {
    x1: xPosition(0), y1: plot.top, x2: xPosition(0), y2: plot.bottom,
    stroke: "#263448", "stroke-width": 2
  });
  // Axis names outside the plot area, so they never collide with tick labels.
  addLabel(axisNames[0], {
    x: plot.right + 6, y: yPosition(0) + 5, "font-size": 17, "font-style": "italic"
  });
  addLabel(axisNames[1], {
    x: xPosition(0), y: plot.top - 10, "text-anchor": "middle", "font-size": 17, "font-style": "italic"
  });

  add = (name, attributes, parent = plotLayer) => createElement(name, attributes, parent);
  return { svg, add, plot, xRange, yRange, xPosition, yPosition };
}

function renderLinearFunctionGraph(lines) {
  const graph = createCoordinatePlane(
    { xMinimum: -5, xMaximum: 5, yMinimum: -4, yMaximum: 4 },
    "linear-function-graph",
    "Koordinatensystem mit zwei linearen Funktionen"
  );
  const colors = ["#235db5", "#c43c35"];
  const { add, plot, xRange, yRange, xPosition, yPosition } = graph;

  lines.forEach(([slope, intercept, ax, ay, bx, by], index) => {
    const intersections = [];
    const addIntersection = (x, y) => {
      if (x < xRange.minimum - 1e-8 || x > xRange.maximum + 1e-8 || y < yRange.minimum - 1e-8 || y > yRange.maximum + 1e-8) return;
      if (!intersections.some(([knownX, knownY]) => Math.abs(knownX - x) < 1e-8 && Math.abs(knownY - y) < 1e-8)) {
        intersections.push([x, y]);
      }
    };
    addIntersection(xRange.minimum, slope * xRange.minimum + intercept);
    addIntersection(xRange.maximum, slope * xRange.maximum + intercept);
    if (slope !== 0) {
      addIntersection((yRange.minimum - intercept) / slope, yRange.minimum);
      addIntersection((yRange.maximum - intercept) / slope, yRange.maximum);
    }

    if (intersections.length >= 2) {
      const [[x1, y1], [x2, y2]] = intersections;
      add("line", {
        x1: xPosition(x1), y1: yPosition(y1), x2: xPosition(x2), y2: yPosition(y2),
        stroke: colors[index], "stroke-width": 2.5
      });
    }

    for (const [x, y] of [[ax, ay], [bx, by]]) {
      add("circle", {
        cx: xPosition(x), cy: yPosition(y), r: 4,
        fill: "#fff", stroke: colors[index], "stroke-width": 2
      });
    }

    add("line", {
      x1: plot.left + 10, y1: plot.top + 15 + index * 18,
      x2: plot.left + 34, y2: plot.top + 15 + index * 18,
      stroke: colors[index], "stroke-width": 2.5
    });
    const legend = add("text", {
      x: plot.left + 40, y: plot.top + 19 + index * 18,
      fill: "#263448", "font-size": 12
    });
    legend.textContent = `Gerade ${index + 1}`;
  });

  return graph.svg;
}

function renderQuadraticGrid(a, b, c) {
  return createCoordinatePlane(
    getQuadraticGraphBounds(a, b, c),
    "coordinate-plane",
    "Leeres Koordinatensystem zum Skizzieren einer Parabel"
  ).svg;
}

function renderQuadraticFunctionGraph(a, b, c) {
  const graph = createCoordinatePlane(
    getQuadraticGraphBounds(a, b, c),
    "coordinate-plane parabola-graph",
    "Graph der quadratischen Funktion"
  );
  const { add, xRange, xPosition, yPosition } = graph;
  const points = [];
  const sampleCount = 500;
  for (let index = 0; index <= sampleCount; index += 1) {
    const x = xRange.minimum + (xRange.maximum - xRange.minimum) * index / sampleCount;
    const y = a * x ** 2 + b * x + c;
    points.push(`${xPosition(x)},${yPosition(y)}`);
  }
  add("polyline", {
    class: "parabola-curve",
    points: points.join(" "),
    fill: "none",
    stroke: "#235db5",
    "stroke-width": 3
  });

  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX ** 2 + b * vertexX + c;
  add("circle", {
    class: "parabola-vertex",
    cx: xPosition(vertexX),
    cy: yPosition(vertexY),
    r: 4,
    fill: "#fff",
    stroke: "#c43c35",
    "stroke-width": 2
  });
  return graph.svg;
}

let graphClipCounter = 0;

// y-axis from -5 to 5, extended only if a marked value lies on or beyond that border.
function readingGraphYRange(values) {
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  return {
    yMinimum: lowest > -5 ? -5 : Math.floor(lowest) - 1,
    yMaximum: highest < 5 ? 5 : Math.ceil(highest) + 1
  };
}

// Red curve y = evaluate(x) through the given x values, clipped to the plot area
// (exponential and logarithm curves leave it very quickly on one side).
function addClippedCurve(graph, evaluate, xValues) {
  const { add, plot, xPosition, yPosition } = graph;
  graphClipCounter += 1;
  const clipId = `graph-clip-${graphClipCounter}`;
  const clip = add("clipPath", { id: clipId }, add("defs", {}));
  add("rect", { x: plot.left, y: plot.top, width: plot.right - plot.left, height: plot.bottom - plot.top }, clip);

  const points = xValues.map((x) => {
    const y = Math.max(Math.min(evaluate(x), 1e4), -1e4); // avoid huge SVG coordinates
    return `${xPosition(x)},${yPosition(y)}`;
  });
  add("polyline", {
    points: points.join(" "),
    fill: "none",
    stroke: "#c43c35",
    "stroke-width": 2.5,
    "clip-path": `url(#${clipId})`
  });
}

function addGraphPoints(graph, points) {
  for (const [x, y] of points) {
    graph.add("circle", { cx: graph.xPosition(x), cy: graph.yPosition(y), r: 4.5, fill: "#111" });
  }
}

// Power function y = a(x-u)^n + v on a grid from -5 to 5 in both directions (unit steps),
// with the point S(u|v) and, less prominent, the points at x = u - 1 and x = u + 1.
// For negative n the asymptotes x = u and y = v are drawn dashed and the curve in two
// branches. withGraph = false gives the empty grid for the exercise.
function renderPowerFunctionGraph(a, u, n, v, withGraph) {
  const graph = createCoordinatePlane(
    { xMinimum: -5, xMaximum: 5, yMinimum: -5, yMaximum: 5 },
    withGraph ? "coordinate-plane power-graph" : "coordinate-plane",
    withGraph ? "Graph einer Potenzfunktion mit dem Punkt S" : "Leeres Koordinatensystem zum Zeichnen einer Potenzfunktion",
    1
  );
  if (!withGraph) return graph.svg;

  const { add, plot, xRange, xPosition, yPosition } = graph;
  const evaluate = (x) => a * (x - u) ** n + v;
  const { minimum, maximum } = xRange;
  if (n > 0) {
    addClippedCurve(graph, evaluate, Array.from({ length: 801 }, (_, index) => minimum + (maximum - minimum) * index / 800));
  } else {
    for (const [x1, y1, x2, y2] of [
      [xPosition(u), plot.top, xPosition(u), plot.bottom],
      [plot.left, yPosition(v), plot.right, yPosition(v)]
    ]) {
      add("line", { x1, y1, x2, y2, stroke: "#235db5", "stroke-width": 2, "stroke-dasharray": "8 5" });
    }
    // Each branch from right next to the pole outwards, dense near the pole (steep part).
    const nearest = 1e-4;
    for (const [side, farthest] of [[-1, u - minimum], [1, maximum - u]]) {
      if (farthest <= nearest) continue;
      const xValues = Array.from({ length: 601 }, (_, index) => u + side * nearest * (farthest / nearest) ** (index / 600));
      addClippedCurve(graph, evaluate, xValues);
    }
  }

  // Neighbouring points (u ± 1 | v ± a): smaller and grey
  for (const x of [u - 1, u + 1]) {
    add("circle", { cx: xPosition(x), cy: yPosition(evaluate(x)), r: 3.5, fill: "#7d8ba0", stroke: "#fff", "stroke-width": 1.5 });
  }

  // S(u|v): on the curve for n > 0, intersection of the asymptotes for n < 0
  add("circle", { cx: xPosition(u), cy: yPosition(v), r: 5, fill: n > 0 ? "#111" : "#fff", stroke: "#111", "stroke-width": 2 });
  const label = add("text", {
    x: xPosition(u) + 9, y: yPosition(v) - 9, "font-size": 17, "font-weight": 700, fill: "#111",
    stroke: "#fff", "stroke-width": 4, "stroke-linejoin": "round", "paint-order": "stroke"
  });
  label.textContent = "S";
  return graph.svg;
}

// Graph of f(x) = a·log_b(x - x0) with the asymptote x = x0 and the points
// (x0 + b^k1 | a·k1), (x0 + b^k2 | a·k2), on a grid with unit steps.
function renderLogarithmGraph(x0, a, base, k1, k2) {
  const evaluate = (x) => a * Math.log(x - x0) / Math.log(base);
  const points = [[x0 + base ** k1, a * k1], [x0 + base ** k2, a * k2]];
  const xs = [0, x0, ...points.map(([x]) => x)];
  const xMinimum = Math.floor(Math.min(...xs)) - 1;
  const xMaximum = Math.ceil(Math.max(...xs)) + 1;
  const graph = createCoordinatePlane(
    { xMinimum, xMaximum, ...readingGraphYRange(points.map(([, y]) => y)) },
    "coordinate-plane logarithm-graph",
    "Graph einer Logarithmusfunktion mit senkrechter Asymptote und zwei markierten Punkten",
    1
  );
  graph.add("line", {
    x1: graph.xPosition(x0), y1: graph.plot.top, x2: graph.xPosition(x0), y2: graph.plot.bottom,
    stroke: "#235db5", "stroke-width": 2, "stroke-dasharray": "8 5"
  });
  // Draw from right next to the asymptote: distances from x0 spaced logarithmically
  // (dense near the asymptote, where the curve is steep); clipping cuts it at the plot edge.
  const nearest = 1e-6;
  const farthest = xMaximum - x0;
  const xValues = Array.from({ length: 801 }, (_, index) => x0 + nearest * (farthest / nearest) ** (index / 800));
  addClippedCurve(graph, evaluate, xValues);
  addGraphPoints(graph, points);
  return graph.svg;
}

// Graph of f(x) = a·b^x + v through (x1|y1) and (x2|y2), with the asymptote y = v,
// on a grid with unit steps so the points can be read off.
function renderExponentialGraph(v, x1, y1, x2, y2) {
  const base = ((y2 - v) / (y1 - v)) ** (1 / (x2 - x1));
  const factor = (y1 - v) / base ** x1;
  const evaluate = (x) => factor * base ** x + v;
  const graph = createCoordinatePlane(
    {
      xMinimum: Math.min(base > 1 ? -10 : -5, Math.floor(Math.min(x1, x2)) - 1),
      xMaximum: Math.max(base > 1 ? 5 : 10, Math.ceil(Math.max(x1, x2)) + 1),
      ...readingGraphYRange([v, y1, y2])
    },
    "coordinate-plane exponential-graph",
    "Graph einer Exponentialfunktion mit Asymptote und zwei markierten Punkten",
    1
  );
  graph.add("line", {
    x1: graph.plot.left, y1: graph.yPosition(v), x2: graph.plot.right, y2: graph.yPosition(v),
    stroke: "#235db5", "stroke-width": 2, "stroke-dasharray": "8 5"
  });
  const { minimum, maximum } = graph.xRange;
  addClippedCurve(graph, evaluate, Array.from({ length: 601 }, (_, index) => minimum + (maximum - minimum) * index / 600));
  addGraphPoints(graph, [[x1, y1], [x2, y2]]);
  return graph.svg;
}

// Graph of f(x) = a(x-u)^2 + v on [xMinimum, xMaximum] with the rectangles of the
// lower ("lower") or upper ("upper") Riemann sum for the given number of intervals.
function renderRiemannGraph(a, u, v, xMinimum, xMaximum, intervals, type) {
  const evaluate = (x) => a * (x - u) ** 2 + v;
  const width = (xMaximum - xMinimum) / intervals;
  const heights = Array.from({ length: intervals }, (_, index) => {
    const left = xMinimum + index * width;
    const right = left + width;
    const endpoints = [evaluate(left), evaluate(right)];
    if (type === "upper") return Math.max(...endpoints);
    return left < u && u < right ? v : Math.min(...endpoints);
  });
  const yMaximum = Math.max(evaluate(xMinimum), evaluate(xMaximum), ...heights);
  const graph = createCoordinatePlane(
    { xMinimum: Math.min(0, xMinimum), xMaximum: Math.max(0, xMaximum), yMinimum: 0, yMaximum: yMaximum * 1.1 },
    "coordinate-plane riemann-graph",
    type === "upper" ? "Graph der Funktion mit Obersumme" : "Graph der Funktion mit Untersumme"
  );
  const { add, xPosition, yPosition } = graph;

  heights.forEach((height, index) => {
    const left = xMinimum + index * width;
    add("rect", {
      x: xPosition(left),
      y: yPosition(height),
      width: xPosition(left + width) - xPosition(left),
      height: yPosition(0) - yPosition(height),
      fill: "rgba(232, 150, 40, 0.45)",
      stroke: "#263448",
      "stroke-width": 1
    });
  });

  const points = [];
  const sampleCount = 300;
  for (let index = 0; index <= sampleCount; index += 1) {
    const x = xMinimum + (xMaximum - xMinimum) * index / sampleCount;
    points.push(`${xPosition(x)},${yPosition(evaluate(x))}`);
  }
  add("polyline", {
    points: points.join(" "),
    fill: "none",
    stroke: "#235db5",
    "stroke-width": 2.5
  });
  return graph.svg;
}

// Sequence a_1, ..., a_N: the points (n | a_n) in a coordinate system and the same
// terms on a number line below it; an optional limit is drawn as a dashed line.
// Terms that are not finite numbers (undefined for this n) are left out.
// Number line with the given points (e.g. solutions) and the sign of a term in each
// interval: "+" above the line, "−" below it. Highlighted intervals (the solution set)
// get a coloured band; open points (excluded values) are drawn as rings.
// With belowSigns (fraction sign chart): `signs` are the numerator's signs (above the
// line, marked Z) and `belowSigns` the denominator's (below the line, marked N).
function renderSignNumberLine(points, signs, labels, highlights = signs.map(() => false),
  openPoints = points.map(() => false), belowSigns = null) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  const width = 520;
  const height = 110;
  const left = 30;
  const right = 480;
  const axisY = 52;
  svg.setAttribute("class", "coordinate-plane sign-number-line");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", `Vorzeichen auf dem Zahlenstrahl: ${signs.join(" ")}`);
  const create = (name, attributes, text = null) => {
    const element = document.createElementNS(namespace, name);
    for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
    if (text !== null) element.textContent = text;
    svg.append(element);
    return element;
  };

  // Points are spread evenly (a sign chart, not to scale), keeping their order.
  // Points must already be in ascending order when highlights/open points are given.
  const sorted = points.map((value, index) => ({ value, label: labels[index], open: openPoints[index] }))
    .sort((a, b) => a.value - b.value);
  const xOf = (index) => left + (index + 1) * (right - left) / (sorted.length + 1);
  const boundaries = [left, ...sorted.map((_, index) => xOf(index)), right];

  // Solution set: coloured band on the axis (outer intervals run to the line ends).
  highlights.forEach((highlighted, index) => {
    if (!highlighted) return;
    const x1 = index === 0 ? left - 12 : boundaries[index];
    const x2 = index === highlights.length - 1 ? right + 12 : boundaries[index + 1];
    create("rect", { x: x1, y: axisY - 6, width: x2 - x1, height: 12, rx: 3, fill: "#f2a024", "fill-opacity": 0.75 });
  });

  create("line", { x1: left - 12, y1: axisY, x2: right + 14, y2: axisY, stroke: "#263448", "stroke-width": 2 });
  create("path", { d: `M ${right + 22} ${axisY} l -10 -5 v 10 z`, fill: "#263448" });
  create("text", { x: right + 22, y: axisY + 24, "text-anchor": "middle", "font-size": 15, "font-style": "italic", fill: "#263448" }, "x");

  if (belowSigns) {
    // Fraction: the numerator's sign (with a small Z) always above the line, the
    // denominator's sign (with a small N) always below it.
    const signText = (sign, letter, x) => {
      const text = create("text", {
        x, y: letter === "Z" ? axisY - 14 : axisY + 34, "text-anchor": "middle",
        "font-size": 26, "font-weight": 700, fill: sign === "+" ? "#2e7d32" : "#c43c35"
      }, sign === "+" ? "+" : "−");
      const index = document.createElementNS(namespace, "tspan");
      index.setAttribute("font-size", 14);
      index.setAttribute("fill", "#263448");
      index.textContent = letter;
      text.append(index);
    };
    signs.forEach((sign, index) => {
      const x = (boundaries[index] + boundaries[index + 1]) / 2;
      signText(sign, "Z", x);
      signText(belowSigns[index], "N", x);
    });
  }

  if (!belowSigns) signs.forEach((sign, index) => {
    const x = (boundaries[index] + boundaries[index + 1]) / 2;
    if (sign === "+") {
      create("text", { x, y: axisY - 14, "text-anchor": "middle", "font-size": 26, "font-weight": 700, fill: "#2e7d32" }, "+");
    } else if (sign === "-") {
      create("text", { x, y: axisY + 34, "text-anchor": "middle", "font-size": 26, "font-weight": 700, fill: "#c43c35" }, "−");
    } else {
      create("text", { x, y: axisY - 14, "text-anchor": "middle", "font-size": 20, fill: "#263448" }, "0");
    }
  });

  sorted.forEach(({ label, open }, index) => {
    const x = xOf(index);
    create("line", { x1: x, y1: axisY - 30, x2: x, y2: axisY + 30, stroke: "#235db5", "stroke-width": 1.5, "stroke-dasharray": "5 3" });
    create("circle", open
      ? { cx: x, cy: axisY, r: 5.5, fill: "#fff", stroke: "#235db5", "stroke-width": 2.5 }
      : { cx: x, cy: axisY, r: 5, fill: "#235db5" });
    create("text", { x, y: axisY + 50, "text-anchor": "middle", "font-size": 15, fill: "#235db5" }, label.trim());
  });
  return svg;
}

function renderSequenceGraph(terms, limit = null) {
  const subscript = (number) => String(number).replace(/\d/g, (digit) => "₀₁₂₃₄₅₆₇₈₉"[digit]);
  const definedTerms = terms.filter((value) => Number.isFinite(value));
  const shown = limit === null ? definedTerms : [...definedTerms, limit];
  const lowest = Math.min(0, ...shown);
  const highest = Math.max(0, ...shown);
  const padding = Math.max((highest - lowest) * 0.1, 0.1);
  const allZero = lowest === 0 && highest === 0;
  const graph = createCoordinatePlane(
    {
      xMinimum: 0,
      xMaximum: terms.length + 1,
      yMinimum: lowest < 0 ? lowest - padding : allZero ? -1 : 0,
      yMaximum: highest > 0 ? highest + padding : allZero ? 1 : 0
    },
    "coordinate-plane sequence-graph",
    "Glieder der Folge als Punkte im Koordinatensystem",
    { x: 1, y: null },
    ["n", "aₙ"]
  );
  const { add, plot, xPosition, yPosition, yRange } = graph;
  const pointColor = "#c43c35";
  const limitColor = "#235db5";

  if (limit !== null) {
    add("line", {
      x1: plot.left, y1: yPosition(limit), x2: plot.right, y2: yPosition(limit),
      stroke: limitColor, "stroke-width": 2, "stroke-dasharray": "8 5"
    });
  }
  terms.forEach((value, index) => {
    if (!Number.isFinite(value)) return;
    add("circle", { cx: xPosition(index + 1), cy: yPosition(value), r: 4.5, fill: pointColor });
  });

  // Number line with the same scale as the y-axis.
  const namespace = "http://www.w3.org/2000/svg";
  const line = document.createElementNS(namespace, "svg");
  const width = 520;
  const height = 100;
  const left = 30;
  const right = 490;
  const axisY = 62;
  const position = (value) => left + (value - yRange.minimum) / (yRange.maximum - yRange.minimum) * (right - left);
  line.setAttribute("class", "coordinate-plane sequence-number-line");
  line.setAttribute("viewBox", `0 0 ${width} ${height}`);
  line.setAttribute("role", "img");
  line.setAttribute("aria-label", "Glieder der Folge auf der Zahlengeraden");
  const create = (name, attributes, text = null) => {
    const element = document.createElementNS(namespace, name);
    for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
    if (text !== null) element.textContent = text;
    line.append(element);
    return element;
  };

  create("line", { x1: left - 12, y1: axisY, x2: right + 14, y2: axisY, stroke: "#263448", "stroke-width": 2 });
  create("path", { d: `M ${right + 22} ${axisY} l -10 -5 v 10 z`, fill: "#263448" });
  const tickCount = Math.round((yRange.maximum - yRange.minimum) / yRange.step);
  for (let index = 0; index <= tickCount; index += 1) {
    const value = Number((yRange.minimum + index * yRange.step).toPrecision(10));
    const x = position(value);
    create("line", { x1: x, y1: axisY - 6, x2: x, y2: axisY + 6, stroke: "#263448", "stroke-width": Math.abs(value) < 1e-10 ? 2 : 1 });
    create("text", { x, y: axisY + 24, "text-anchor": "middle", "font-size": 14, fill: "#263448" },
      Math.abs(value) < 1e-10 ? "0" : String(Number(value.toPrecision(5))));
  }
  if (limit !== null) {
    create("line", {
      x1: position(limit), y1: axisY - 22, x2: position(limit), y2: axisY + 10,
      stroke: limitColor, "stroke-width": 2, "stroke-dasharray": "5 3"
    });
  }
  // Labels a_1, a_2, ... above the points in two rows; a label that would overlap is left out.
  const rows = [[], []];
  terms.forEach((value, index) => {
    if (!Number.isFinite(value)) return;
    const x = position(value);
    create("circle", { cx: x, cy: axisY, r: 4.5, fill: pointColor });
    const row = rows.findIndex((placed) => placed.every((other) => Math.abs(other - x) > 24));
    if (row === -1) return;
    rows[row].push(x);
    create("text", {
      x, y: axisY - 14 - row * 20, "text-anchor": "middle", "font-size": 14, "font-style": "italic", fill: pointColor
    }, `a${subscript(index + 1)}`);
  });

  const figure = document.createElement("div");
  figure.className = "sequence-figure";
  figure.append(graph.svg, line);
  return figure;
}

function isTableRow(line) {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|");
}

function splitTableRow(line) {
  return line.trim().slice(1, -1).split("|").map((cell) => cell.trim());
}

function appendMarkdownTable(container, lines) {
  const rows = lines.map(splitTableRow);
  const hasHeader = rows.length > 1 && rows[1].every((cell) => /^:?-{3,}:?$/.test(cell));
  const table = document.createElement("table");

  if (hasHeader) {
    const header = document.createElement("thead");
    const row = document.createElement("tr");
    rows[0].forEach((cell, cellIndex) => {
      const th = document.createElement("th");
      th.style.textAlign = tableAlignment(rows[1][cellIndex]);
      appendInlineMarkdown(th, cell);
      row.append(th);
    });
    header.append(row);
    table.append(header);
  }

  const body = document.createElement("tbody");
  const bodyRows = hasHeader ? rows.slice(2) : rows;
  bodyRows.forEach((cells) => {
    const row = document.createElement("tr");
    cells.forEach((cell) => {
      const td = document.createElement("td");
      appendInlineMarkdown(td, cell);
      row.append(td);
    });
    table.append(row);
  });
  table.append(body);
  container.append(table);
}

function tableAlignment(separator) {
  if (separator.startsWith(":") && separator.endsWith(":")) return "center";
  if (separator.endsWith(":")) return "right";
  return "left";
}

function appendInlineMarkdown(parent, text) {
  let index = 0;
  let plainText = "";

  const flushText = () => {
    if (plainText) {
      parent.append(document.createTextNode(plainText));
      plainText = "";
    }
  };

  while (index < text.length) {
    if (text.startsWith("**", index)) {
      const end = text.indexOf("**", index + 2);
      if (end !== -1) {
        flushText();
        const strong = document.createElement("strong");
        strong.textContent = text.slice(index + 2, end);
        parent.append(strong);
        index = end + 2;
        continue;
      }
    }

    if (text.startsWith("$$", index)) {
      const end = text.indexOf("$$", index + 2);
      if (end !== -1) {
        flushText();
        parent.append(renderLatex(text.slice(index + 2, end), "block"));
        index = end + 2;
        continue;
      }
    }

    if (text.startsWith("\\[", index)) {
      const end = text.indexOf("\\]", index + 2);
      if (end !== -1) {
        flushText();
        parent.append(renderLatex(text.slice(index + 2, end), "block"));
        index = end + 2;
        continue;
      }
    }

    if (text.startsWith("\\(", index)) {
      const end = text.indexOf("\\)", index + 2);
      if (end !== -1) {
        flushText();
        parent.append(renderLatex(text.slice(index + 2, end)));
        index = end + 2;
        continue;
      }
    }

    if (text[index] === "$") {
      const end = text.indexOf("$", index + 1);
      if (end !== -1) {
        flushText();
        const formula = text.slice(index + 1, end);
        try {
          parent.append(renderLatex(formula));
        } catch (error) {
          parent.append(document.createTextNode(text.slice(index, end + 1)));
        }
        index = end + 1;
        continue;
      }
    }

    if (text[index] === "\\") {
      const command = text.slice(index).match(/^\\([A-Za-z]+)/);
      if (command && bareMathCommands.has(command[1])) {
        flushText();
        parent.append(renderLatex(command[0]));
        index += command[0].length;
        continue;
      }
    }

    plainText += text[index];
    index += 1;
  }
  flushText();
}

const bareMathCommands = new Set(["Rightarrow"]);

const greekLetters = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ϵ", varepsilon: "ε", zeta: "ζ", eta: "η",
  theta: "θ", iota: "ι", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", rho: "ρ",
  sigma: "σ", tau: "τ", upsilon: "υ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω"
};

function mathElement(name) {
  return document.createElementNS(mathMlNamespace, name);
}

function mathToken(name, text) {
  const node = mathElement(name);
  node.textContent = text;
  return node;
}

function renderLatex(source, display = "inline") {
  const math = mathElement("math");
  math.setAttribute("display", display);
  // Inline formula at display size (full-size fractions), e.g. "$\displaystyle \frac{1}{x}$".
  if (/^\s*\\displaystyle\b/.test(source)) math.setAttribute("displaystyle", "true");
  const row = mathElement("mrow");
  row.append(new LatexParser(source).parse());
  math.append(row);
  return math;
}

class LatexParser {
  constructor(source) {
    this.source = source.replace(/\\limits\b/g, "");
    this.index = 0;
  }

  parse() {
    return this.parseSequence(false);
  }

  parseSequence(stopAtBrace) {
    const row = mathElement("mrow");
    while (this.index < this.source.length) {
      this.skipWhitespace();
      if (this.index >= this.source.length) break;
      if (this.source[this.index] === "}") {
        if (stopAtBrace) {
          this.index += 1;
          break;
        }
        this.index += 1;
        continue;
      }

      const base = this.parsePrimary();
      if (!base) continue;
      if (base.localName === "mo" && (base.textContent === "-" || base.textContent === "+")) {
        const previous = row.lastElementChild;
        if (!previous || (previous.localName === "mo" && previous.textContent !== ")")) {
          base.setAttribute("form", "prefix");
        }
      }
      row.append(this.parseScripts(base));
    }
    return row;
  }

  // Index of the ")" matching the "(" at `start`, or -1 (e.g. for half-open intervals).
  findClosingParenthesis(start) {
    let parenDepth = 0;
    let braceDepth = 0;
    for (let position = start; position < this.source.length; position += 1) {
      const character = this.source[position];
      if (character === "\\") {
        // Skip a command name (so "\right)" still closes) or a single escaped symbol like "\{".
        if (/[A-Za-z]/.test(this.source[position + 1] || "")) {
          while (/[A-Za-z]/.test(this.source[position + 1] || "")) position += 1;
        } else {
          position += 1;
        }
      } else if (character === "{") {
        braceDepth += 1;
      } else if (character === "}") {
        braceDepth -= 1;
        if (braceDepth < 0) return -1;
      } else if (braceDepth === 0 && character === "(") {
        parenDepth += 1;
      } else if (braceDepth === 0 && character === ")") {
        parenDepth -= 1;
        if (parenDepth === 0) return position;
      }
    }
    return -1;
  }

  parsePrimary() {
    const character = this.source[this.index];
    if (character === "{") {
      this.index += 1;
      return this.parseSequence(true);
    }
    if (character === "(") {
      const end = this.findClosingParenthesis(this.index);
      if (end !== -1) {
        // Group "( ... )" so that a following exponent applies to the whole bracket.
        const group = mathElement("mrow");
        group.append(
          mathToken("mo", "("),
          new LatexParser(this.source.slice(this.index + 1, end)).parse(),
          mathToken("mo", ")")
        );
        this.index = end + 1;
        return group;
      }
    }
    if (character === "\\") return this.parseCommand();
    if (/[0-9]/.test(character)) return this.parseNumber();
    if (/[A-Za-z]/.test(character)) {
      this.index += 1;
      return mathToken("mi", character);
    }
    this.index += 1;
    if ("+-=<>|".includes(character)) return mathToken("mo", character);
    if ("(),[]:".includes(character) || character === "°") return mathToken("mo", character);
    if (character === ".") return mathToken("mn", character);
    return mathToken("mtext", character);
  }

  parseCommand() {
    this.index += 1;
    const start = this.index;
    while (/[A-Za-z]/.test(this.source[this.index] || "")) this.index += 1;
    let command = this.source.slice(start, this.index);
    if (!command) {
      command = this.source[this.index] || "";
      this.index += 1;
    }

    if (command === "frac") {
      const fraction = mathElement("mfrac");
      fraction.append(this.parseArgument(), this.parseArgument());
      return fraction;
    }
    if (command === "sqrt") {
      this.skipWhitespace();
      if (this.source[this.index] === "[") {
        const end = this.source.indexOf("]", this.index);
        const degree = new LatexParser(this.source.slice(this.index + 1, end)).parse();
        this.index = end + 1;
        const root = mathElement("mroot");
        root.append(this.parseArgument(), degree);
        return root;
      }
      const root = mathElement("msqrt");
      root.append(this.parseArgument());
      return root;
    }
    if (command === "binom") {
      const binomial = mathElement("mfrac");
      binomial.setAttribute("linethickness", "0");
      binomial.append(this.parseArgument(), this.parseArgument());
      const row = mathElement("mrow");
      row.append(mathToken("mo", "("), binomial, mathToken("mo", ")"));
      return row;
    }
    if (command === "vec") {
      const vector = mathElement("mover");
      vector.setAttribute("accent", "true");
      vector.append(this.parseArgument(), mathToken("mo", "→"));
      return vector;
    }
    if (command === "text" || command === "mathrm") {
      // Upright text inside a formula, e.g. P(\text{rot}); taken literally up to the closing brace.
      this.skipWhitespace();
      if (this.source[this.index] === "{") {
        const end = this.source.indexOf("}", this.index);
        const content = this.source.slice(this.index + 1, end === -1 ? undefined : end);
        this.index = end === -1 ? this.source.length : end + 1;
        return mathToken("mtext", content);
      }
    }
    if (command === "mathbb") {
      const style = mathElement("mstyle");
      style.setAttribute("mathvariant", "double-struck");
      style.append(this.parseArgument());
      return style;
    }
    if (command === "overline") {
      // A border spans the full width of the content (the "¯" accent does not stretch reliably).
      const overline = mathElement("mrow");
      overline.setAttribute("class", "math-overline");
      overline.append(this.parseArgument());
      return overline;
    }
    if (command === "bar") {
      const overline = mathElement("mover");
      overline.setAttribute("accent", "true");
      overline.append(this.parseArgument(), mathToken("mo", "¯"));
      return overline;
    }
    if (command === "begin") {
      const environment = this.parseArgument().textContent;
      if (environment === "array") {
        const columns = this.parseArgument().textContent;
        return this.parseArray(columns);
      }
      if (environment === "pmatrix" || environment === "matrix") {
        const matrix = this.parseArray("c", environment);
        if (environment === "matrix") return matrix;
        const row = mathElement("mrow");
        row.append(mathToken("mo", "("), matrix, mathToken("mo", ")"));
        return row;
      }
      return mathToken("mtext", `\\begin{${environment}}`);
    }
    if (command === "hspace") {
      const space = mathElement("mspace");
      space.setAttribute("width", this.parseArgument().textContent);
      return space;
    }
    if (command === "quad" || command === "qquad") {
      const space = mathElement("mspace");
      space.setAttribute("width", command === "quad" ? "1em" : "2em");
      return space;
    }
    if (["left", "right", "limits", "big", "Big", "bigg", "Bigg", "displaystyle"].includes(command)) {
      return mathElement("mspace");
    }
    if (command === "int") return mathToken("mo", "∫");
    if (command === "Leftrightarrow") return mathToken("mo", "⇔");
    if (command === "sim") return mathToken("mo", "∼");
    if (command === "angle") return mathToken("mo", "∠");
    if (command === "circ") return mathToken("mo", "∘");
    if (command === "cdot") return mathToken("mo", "·");
    if (command === "cap") return mathToken("mo", "∩");
    if (command === "cup") return mathToken("mo", "∪");
    if (command === "setminus") return mathToken("mo", "∖");
    if (command === "in") return mathToken("mo", "∈");
    if (command === "notin") return mathToken("mo", "∉");
    if (command === "mid") return mathToken("mo", "|");
    if (command === "land") return mathToken("mo", "∧");
    if (command === "lor") return mathToken("mo", "∨");
    if (command === "ldots") return mathToken("mo", "…");
    if (command === "leq" || command === "le") return mathToken("mo", "≤");
    if (command === "geq" || command === "ge") return mathToken("mo", "≥");
    if (command === "neq") return mathToken("mo", "≠");
    if (command === "approx") return mathToken("mo", "≈");
    if (command === "Rightarrow") return mathToken("mo", "⇒");
    if (command === "to") return mathToken("mo", "→");
    if (command === "pm") return mathToken("mo", "±");
    if (command === "times") return mathToken("mo", "×");
    if (command === "sum") return mathToken("mo", "∑");
    if (["sin", "cos", "tan", "arcsin", "arccos", "arctan", "log", "ln", "exp"].includes(command)) {
      const functionName = mathToken("mi", command);
      functionName.setAttribute("mathvariant", "normal");
      return functionName;
    }
    if (Object.hasOwn(greekLetters, command)) return mathToken("mi", greekLetters[command]);
    if (command === "%") return mathToken("mo", "%");
    if (command === " ") {
      const space = mathElement("mspace");
      space.setAttribute("width", "0.25em");
      return space;
    }
    if (command === "infty") return mathToken("mo", "∞");
    if (command === ",") return mathElement("mspace");
    if (command === "{") return mathToken("mo", "{");
    if (command === "}") return mathToken("mo", "}");
    return mathToken("mtext", `\\${command}`);
  }

  parseArray(columns, environment = "array") {
    const endMarker = `\\end{${environment}}`;
    const table = mathElement("mtable");
    const alignment = Array.from(columns)
      .filter((column) => column === "l" || column === "c" || column === "r")
      .map((column) => ({ l: "left", c: "center", r: "right" })[column]);
    if (alignment.length) table.setAttribute("columnalign", alignment.join(" "));

    let cells = [];
    let cellStart = this.index;
    let depth = 0;
    while (this.index < this.source.length) {
      if (depth === 0 && this.source.startsWith(endMarker, this.index)) {
        cells.push(this.source.slice(cellStart, this.index));
        this.index += endMarker.length;
        this.appendArrayRow(table, cells);
        return table;
      }

      const character = this.source[this.index];
      if (character === "{") depth += 1;
      else if (character === "}") depth -= 1;

      if (depth === 0 && character === "&") {
        cells.push(this.source.slice(cellStart, this.index));
        this.index += 1;
        cellStart = this.index;
        continue;
      }
      if (depth === 0 && this.source.startsWith("\\\\", this.index)) {
        cells.push(this.source.slice(cellStart, this.index));
        this.index += 2;
        this.appendArrayRow(table, cells);
        cells = [];
        cellStart = this.index;
        continue;
      }
      this.index += 1;
    }

    cells.push(this.source.slice(cellStart));
    this.appendArrayRow(table, cells);
    return table;
  }

  appendArrayRow(table, cells) {
    const row = mathElement("mtr");
    for (const cell of cells) {
      const cellNode = mathElement("mtd");
      cellNode.append(new LatexParser(cell.trim()).parse());
      row.append(cellNode);
    }
    table.append(row);
  }

  parseArgument() {
    this.skipWhitespace();
    if (this.source[this.index] === "{") {
      this.index += 1;
      return this.parseSequence(true);
    }
    return this.parseScripts(this.parsePrimary());
  }

  parseScripts(base) {
    let subscript = null;
    let superscript = null;
    while (this.source[this.index] === "_" || this.source[this.index] === "^") {
      const scriptType = this.source[this.index];
      this.index += 1;
      const script = this.parseArgument();
      if (scriptType === "_") subscript = script;
      else superscript = script;
    }

    // Limits of a sum sign go below and above it (beside it in small inline formulas, via movablelimits).
    if (base.localName === "mo" && base.textContent === "∑" && (subscript || superscript)) {
      const combined = mathElement(subscript && superscript ? "munderover" : subscript ? "munder" : "mover");
      combined.append(base);
      if (subscript) combined.append(subscript);
      if (superscript) combined.append(superscript);
      return combined;
    }
    if (subscript && superscript) {
      const combined = mathElement("msubsup");
      combined.append(base, subscript, superscript);
      return combined;
    }
    if (subscript) {
      const combined = mathElement("msub");
      combined.append(base, subscript);
      return combined;
    }
    if (superscript) {
      const combined = mathElement("msup");
      combined.append(base, superscript);
      return combined;
    }
    return base;
  }

  parseNumber() {
    const start = this.index;
    while (/[0-9]/.test(this.source[this.index] || "")) this.index += 1;
    if (this.source[this.index] === "." && /[0-9]/.test(this.source[this.index + 1] || "")) {
      this.index += 1;
      while (/[0-9]/.test(this.source[this.index] || "")) this.index += 1;
    }
    return mathToken("mn", this.source.slice(start, this.index));
  }

  skipWhitespace() {
    while (/\s/.test(this.source[this.index] || "")) this.index += 1;
  }
}
