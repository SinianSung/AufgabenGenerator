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
    while (index < lines.length && lines[index].trim() && !isTableRow(lines[index])) {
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

function createCoordinatePlane(bounds, graphClass, ariaLabel) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  const width = 520;
  const height = 420;
  const plot = { left: 48, right: 500, top: 40, bottom: 380 };
  const xRange = graphAxisRange(bounds.xMinimum, bounds.xMaximum);
  const yRange = graphAxisRange(bounds.yMinimum, bounds.yMaximum);
  const xPosition = (x) => plot.left + (x - xRange.minimum) / (xRange.maximum - xRange.minimum) * (plot.right - plot.left);
  const yPosition = (y) => plot.top + (yRange.maximum - y) / (yRange.maximum - yRange.minimum) * (plot.bottom - plot.top);

  svg.setAttribute("class", graphClass);
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", ariaLabel);

  const add = (name, attributes, parent = svg) => {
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
      const label = add("text", {
        x: xPosition(x), y: yPosition(0) + 17, "text-anchor": "middle",
        fill: "#263448", "font-size": 12
      });
      label.textContent = labelValue(x);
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
      const label = add("text", {
        x: xPosition(0) - 8, y: yPosition(y) + 4, "text-anchor": "end",
        fill: "#263448", "font-size": 12
      });
      label.textContent = labelValue(y);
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
  const xAxisLabel = add("text", {
    x: plot.right - 4, y: yPosition(0) - 8, "text-anchor": "end",
    fill: "#263448", "font-size": 14
  });
  xAxisLabel.textContent = "x";
  const yAxisLabel = add("text", {
    x: xPosition(0) + 8, y: plot.top + 13,
    fill: "#263448", "font-size": 14
  });
  yAxisLabel.textContent = "y";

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
    if (["left", "right", "limits", "quad", "qquad", "big", "Big", "bigg", "Bigg", "displaystyle"].includes(command)) {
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
    if (command === "leq") return mathToken("mo", "≤");
    if (command === "geq") return mathToken("mo", "≥");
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
    if (command === "pi") return mathToken("mi", "π");
    if (command === "alpha") return mathToken("mi", "α");
    if (command === "beta") return mathToken("mi", "β");
    if (command === "mu") return mathToken("mi", "μ");
    if (command === "theta") return mathToken("mi", "θ");
    if (command === "sigma") return mathToken("mi", "σ");
    if (command === "Delta") return mathToken("mi", "Δ");
    if (command === "lambda") return mathToken("mi", "λ");
    if (command === "varphi" || command === "phi") return mathToken("mi", "φ");
    if (command === "omega") return mathToken("mi", "ω");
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
