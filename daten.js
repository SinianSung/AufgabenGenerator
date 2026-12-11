"use strict";

// Daten visualisieren: Stapelpunkte auf dem Zahlenstrahl, darüber wahlweise ein Boxplot oder ein
// Histogramm mit derselben Skala; optional Mittelwert und Standardabweichung.
// Quartile nach der Schulmethode: Median der unteren bzw. oberen Hälfte (bei ungerader Anzahl ohne
// den Median). Ausreisser liegen mehr als 1.5 · IQR unter Q1 oder über Q3; die Whisker reichen bis
// zum kleinsten bzw. grössten Wert, der kein Ausreisser ist.
// Standardabweichung der Stichprobe: s = √( Σ(x − x̄)² / (n − 1) ).

const dataVizColors = {
  point: "#235db5",
  outlier: "#c43c35",
  mean: "#6d28d9",
  ink: "#202b3c",
  muted: "#526785",
  boxFill: "rgb(35 93 181 / 12%)",
  bar: "rgb(35 93 181 / 78%)",
  spreadFill: "rgb(109 40 217 / 9%)"
};
const dataVizNamespace = "http://www.w3.org/2000/svg";

// Zahlen aus dem Text: getrennt durch Komma, Strichpunkt oder Leerraum; Dezimalpunkt.
function dataVizParse(text) {
  const values = [];
  const invalid = [];
  for (const token of text.split(/[,;\s]+/)) {
    if (!token) continue;
    const value = Number(token);
    if (Number.isFinite(value)) values.push(value);
    else invalid.push(token);
  }
  return { values, invalid };
}

function dataVizMedian(sorted) {
  const n = sorted.length;
  if (n === 0) return NaN;
  const middle = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function dataVizSummary(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const median = dataVizMedian(sorted);
  const lowerHalf = sorted.slice(0, Math.floor(n / 2));
  const upperHalf = sorted.slice(Math.ceil(n / 2));
  const q1 = lowerHalf.length ? dataVizMedian(lowerHalf) : median;
  const q3 = upperHalf.length ? dataVizMedian(upperHalf) : median;
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const isOutlier = (value) => value < lowerFence || value > upperFence;
  const inside = sorted.filter((value) => !isOutlier(value));
  const mean = sorted.reduce((sum, value) => sum + value, 0) / n;
  const sd = n > 1 ? Math.sqrt(sorted.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (n - 1)) : 0;
  return {
    n,
    sorted,
    min: sorted[0],
    max: sorted[n - 1],
    q1,
    median,
    q3,
    whiskerLow: inside[0],
    whiskerHigh: inside[inside.length - 1],
    mean,
    sd,
    isOutlier,
    outliers: sorted.filter(isOutlier)
  };
}

const dataVizFormat = (value) => {
  const rounded = Number(value.toFixed(3));
  return Object.is(rounded, -0) ? "0" : String(rounded);
};
const dataVizRound = (value) => Number(value.toPrecision(12));

// "Schöne" Teilung der Achse mit etwa `target` Abschnitten (Schritt 1, 2 oder 5 · 10^k)
function dataVizTicks(minimum, maximum, target = 10) {
  const span = maximum - minimum || 1;
  const rough = span / target;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((factor) => factor * magnitude).find((candidate) => candidate >= rough);
  const start = dataVizRound(Math.floor(minimum / step) * step);
  const end = dataVizRound(Math.ceil(maximum / step) * step);
  const ticks = [];
  for (let value = start; value <= end + step / 2; value += step) ticks.push(dataVizRound(value));
  return { start, end, ticks };
}

// Mögliche Klassenbreiten (1, 2, 2.5, 5 · 10^k) passend zur Spannweite; bei ganzen Zahlen mindestens 1.
// Vorschlag nach Sturges: etwa log₂(n) + 1 Klassen.
function dataVizClassWidths(summary) {
  const range = summary.max - summary.min || 1;
  const integers = summary.sorted.every(Number.isInteger);
  const widths = [];
  for (let exponent = -3; exponent <= 6; exponent += 1) {
    for (const factor of [1, 2, 2.5, 5]) {
      const width = dataVizRound(factor * 10 ** exponent);
      if (width >= range / 40 && width <= range * 1.01 && (!integers || width >= 1)) widths.push(width);
    }
  }
  if (widths.length === 0) widths.push(integers ? Math.max(1, Math.ceil(range)) : dataVizRound(range));
  const target = range / (Math.ceil(Math.log2(summary.n)) + 1);
  const suggested = widths.find((width) => width >= target) ?? widths[widths.length - 1];
  return { widths, suggested };
}

// Klassen [a, a + w): Anfang bei einem Vielfachen von w
function dataVizClasses(summary, width) {
  const first = dataVizRound(Math.floor(summary.min / width) * width);
  const count = Math.floor((summary.max - first) / width + 1e-9) + 1;
  const classes = Array.from({ length: count }, (_, index) => ({
    from: dataVizRound(first + index * width),
    to: dataVizRound(first + (index + 1) * width),
    count: 0
  }));
  for (const value of summary.sorted) {
    const index = Math.min(count - 1, Math.floor((value - first) / width + 1e-9));
    classes[index].count += 1;
  }
  return classes;
}

// options: { mode: "box" | "histogram", classWidth, showMean, showSpread }
function renderDataViz(svg, summary, options) {
  const width = 760;
  const left = 40;
  const right = width - 40;
  const chartTop = 10;
  const histogram = options.mode === "histogram";
  const topHeight = histogram ? 170 : 96;
  const classes = histogram ? dataVizClasses(summary, options.classWidth) : [];

  // Stapel: gleiche Werte übereinander
  const stacks = new Map();
  for (const value of summary.sorted) {
    const key = dataVizFormat(value);
    stacks.set(key, [...(stacks.get(key) || []), value]);
  }
  const tallest = Math.max(...[...stacks.values()].map((stack) => stack.length));
  const spacing = Math.max(6, Math.min(18, 300 / tallest));
  const radius = Math.max(2.5, Math.min(7, spacing / 2 - 1));
  const dotsTop = chartTop + topHeight + 22;
  const axisY = dotsTop + tallest * spacing + 8;
  const showStatsLabels = options.showMean || options.showSpread;
  const height = axisY + (showStatsLabels ? 64 : 44);

  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

  // Skala: alle Werte, die Klassengrenzen und x̄ ± s
  const domain = [summary.min, summary.max];
  if (histogram) domain.push(classes[0].from, classes[classes.length - 1].to);
  if (options.showMean) domain.push(summary.mean);
  if (options.showSpread) domain.push(summary.mean - summary.sd, summary.mean + summary.sd);
  const { start, end, ticks } = dataVizTicks(Math.min(...domain), Math.max(...domain));
  const x = (value) => left + (value - start) / (end - start || 1) * (right - left);

  const add = (name, attributes, text = null) => {
    const element = document.createElementNS(dataVizNamespace, name);
    for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
    if (text !== null) element.textContent = text;
    svg.append(element);
    return element;
  };
  const withTooltip = (element, text) => {
    const title = document.createElementNS(dataVizNamespace, "title");
    title.textContent = text;
    element.append(title);
    return element;
  };
  // Ausreisser als rote Raute (Form + Farbe, damit sie nicht nur an der Farbe erkennbar sind)
  const outlierMark = (cx, cy, r, text) => withTooltip(add("path", {
    d: `M ${cx} ${cy - r * 1.35} L ${cx + r * 1.35} ${cy} L ${cx} ${cy + r * 1.35} L ${cx - r * 1.35} ${cy} Z`,
    fill: dataVizColors.outlier, stroke: "#fff", "stroke-width": 1.5, class: "data-mark"
  }), text);

  // Hilfslinien senkrecht bei den Teilstrichen (sehr hell)
  for (const tick of ticks) {
    add("line", { x1: x(tick), y1: chartTop, x2: x(tick), y2: axisY, stroke: "#e6ebf2", "stroke-width": 1 });
  }

  // Standardabweichung: Band von x̄ − s bis x̄ + s
  if (options.showSpread && summary.sd > 0) {
    const low = x(summary.mean - summary.sd);
    const high = x(summary.mean + summary.sd);
    withTooltip(add("rect", {
      x: low, y: chartTop, width: high - low, height: axisY - chartTop, fill: dataVizColors.spreadFill, class: "data-mark"
    }), `x̄ ± s: ${dataVizFormat(summary.mean - summary.sd)} bis ${dataVizFormat(summary.mean + summary.sd)} (s = ${dataVizFormat(summary.sd)})`);
    for (const edge of [low, high]) {
      add("line", { x1: edge, y1: chartTop, x2: edge, y2: axisY + 6, stroke: dataVizColors.mean, "stroke-width": 1.2, "stroke-dasharray": "3 4" });
    }
  }

  if (histogram) {
    // Histogramm: Säulen mit 2 px Abstand, Anzahl über der Säule
    const barsBottom = chartTop + topHeight;
    const maxCount = Math.max(...classes.map((item) => item.count));
    const maxBarHeight = topHeight - 28;
    for (const { from, to, count } of classes) {
      if (count === 0) continue;
      const barHeight = count / maxCount * maxBarHeight;
      const x1 = x(from) + 1;
      const barWidth = Math.max(x(to) - x(from) - 2, 1);
      withTooltip(add("rect", {
        x: x1, y: barsBottom - barHeight, width: barWidth, height: barHeight, rx: 2, fill: dataVizColors.bar, class: "data-mark"
      }), `[${dataVizFormat(from)}; ${dataVizFormat(to)}): ${count} ${count === 1 ? "Wert" : "Werte"}`);
      add("text", { x: x1 + barWidth / 2, y: barsBottom - barHeight - 6, "text-anchor": "middle", "font-size": 12, fill: dataVizColors.ink }, String(count));
    }
    add("line", { x1: x(classes[0].from), y1: barsBottom, x2: x(classes[classes.length - 1].to), y2: barsBottom, stroke: dataVizColors.ink, "stroke-width": 1.5 });
  } else {
    // Boxplot
    const boxHeight = 40;
    const boxCenter = chartTop + topHeight / 2 + 6;
    const top = boxCenter - boxHeight / 2;
    const bottom = boxCenter + boxHeight / 2;
    add("line", { x1: x(summary.whiskerLow), y1: boxCenter, x2: x(summary.q1), y2: boxCenter, stroke: dataVizColors.ink, "stroke-width": 2 });
    add("line", { x1: x(summary.q3), y1: boxCenter, x2: x(summary.whiskerHigh), y2: boxCenter, stroke: dataVizColors.ink, "stroke-width": 2 });
    for (const [value, name] of [[summary.whiskerLow, "Kleinster Wert ohne Ausreisser"], [summary.whiskerHigh, "Grösster Wert ohne Ausreisser"]]) {
      withTooltip(add("line", {
        x1: x(value), y1: boxCenter - 12, x2: x(value), y2: boxCenter + 12, stroke: dataVizColors.ink, "stroke-width": 2, class: "data-mark"
      }), `${name}: ${dataVizFormat(value)}`);
    }
    withTooltip(add("rect", {
      x: x(summary.q1), y: top, width: Math.max(x(summary.q3) - x(summary.q1), 1), height: boxHeight,
      rx: 3, fill: dataVizColors.boxFill, stroke: dataVizColors.ink, "stroke-width": 2, class: "data-mark"
    }), `Q1 = ${dataVizFormat(summary.q1)}, Median = ${dataVizFormat(summary.median)}, Q3 = ${dataVizFormat(summary.q3)}`);
    withTooltip(add("line", {
      x1: x(summary.median), y1: top, x2: x(summary.median), y2: bottom, stroke: dataVizColors.ink, "stroke-width": 3.5, class: "data-mark"
    }), `Median: ${dataVizFormat(summary.median)}`);
    for (const value of new Set(summary.outliers)) {
      outlierMark(x(value), boxCenter, 6, `Ausreisser: ${dataVizFormat(value)}`);
    }
    // Beschriftung Q1, Median, Q3 über der Box (wenn genug Platz dazwischen ist)
    const boxLabels = [[summary.q1, "Q₁"], [summary.median, "Me"], [summary.q3, "Q₃"]];
    boxLabels.forEach(([value, label], index) => {
      const tooClose = boxLabels.some(([other], otherIndex) => otherIndex < index && Math.abs(x(other) - x(value)) < 26);
      if (!tooClose) add("text", { x: x(value), y: top - 8, "text-anchor": "middle", "font-size": 13, fill: dataVizColors.muted }, label);
    });
  }

  // Stapelpunkte
  for (const stack of stacks.values()) {
    stack.forEach((value, index) => {
      const cx = x(value);
      const cy = axisY - 10 - radius - index * spacing;
      const text = `${summary.isOutlier(value) ? "Ausreisser" : "Wert"}: ${dataVizFormat(value)}${stack.length > 1 ? ` (${stack.length}×)` : ""}`;
      if (summary.isOutlier(value)) {
        outlierMark(cx, cy, radius, text);
      } else {
        withTooltip(add("circle", { cx, cy, r: radius, fill: dataVizColors.point, stroke: "#fff", "stroke-width": 1.5, class: "data-mark" }), text);
      }
    });
  }

  // Mittelwert: gestrichelte Linie durch die ganze Grafik
  if (options.showMean) {
    withTooltip(add("line", {
      x1: x(summary.mean), y1: chartTop, x2: x(summary.mean), y2: axisY + 6,
      stroke: dataVizColors.mean, "stroke-width": 2.5, "stroke-dasharray": "8 5", class: "data-mark"
    }), `Mittelwert x̄ = ${dataVizFormat(summary.mean)}`);
  }

  // Zahlenstrahl
  add("line", { x1: left - 14, y1: axisY, x2: right + 16, y2: axisY, stroke: dataVizColors.ink, "stroke-width": 2 });
  add("path", { d: `M ${right + 24} ${axisY} l -10 -5 v 10 z`, fill: dataVizColors.ink });
  for (const tick of ticks) {
    add("line", { x1: x(tick), y1: axisY - 6, x2: x(tick), y2: axisY + 6, stroke: dataVizColors.ink, "stroke-width": 1.3 });
    add("text", { x: x(tick), y: axisY + 24, "text-anchor": "middle", "font-size": 14, fill: dataVizColors.ink }, dataVizFormat(tick));
  }

  // Beschriftung von x̄ und x̄ ± s unter dem Zahlenstrahl (Text in Textfarbe, ohne Überlappung)
  if (showStatsLabels) {
    const labels = [];
    if (options.showMean) labels.push([summary.mean, `x̄ = ${dataVizFormat(summary.mean)}`]);
    if (options.showSpread && summary.sd > 0) {
      labels.push([summary.mean - summary.sd, "x̄ − s"], [summary.mean + summary.sd, "x̄ + s"]);
      if (!options.showMean) labels.push([summary.mean, `s = ${dataVizFormat(summary.sd)}`]);
    }
    const placed = [];
    for (const [value, text] of labels) {
      const position = x(value);
      const halfWidth = text.length * 3.6;
      if (placed.some(([other, otherHalf]) => Math.abs(other - position) < halfWidth + otherHalf + 6)) continue;
      placed.push([position, halfWidth]);
      add("text", { x: position, y: axisY + 48, "text-anchor": "middle", "font-size": 13, "font-weight": 600, fill: dataVizColors.ink }, text);
    }
  }
}

// Zufallsdaten: ganze Zahlen, ungefähr normalverteilt, oft mit einem oder zwei Ausreissern
function dataVizRandomValues() {
  const count = 15 + Math.floor(Math.random() * 21);
  const center = 20 + Math.floor(Math.random() * 61);
  const spread = 3 + Math.random() * 8;
  const normal = () => {
    const u = 1 - Math.random();
    const v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const values = Array.from({ length: count }, () => Math.round(center + spread * normal()));
  const outlierCount = [0, 1, 1, 2, 2, 3][Math.floor(Math.random() * 6)];
  for (let index = 0; index < outlierCount; index += 1) {
    const side = Math.random() < 0.5 ? -1 : 1;
    values.push(Math.round(center + side * spread * (3.5 + Math.random() * 2)));
  }
  return values;
}

// Bedienung der Seite daten.html
document.addEventListener("DOMContentLoaded", () => {
  const svg = document.getElementById("data-scene");
  if (!svg) return;
  const input = document.getElementById("data-input");
  const message = document.getElementById("data-message");
  const modeSelect = document.getElementById("chart-mode");
  const widthControl = document.getElementById("class-width-control");
  const widthSlider = document.getElementById("class-width");
  const widthOutput = document.getElementById("class-width-value");
  const meanCheckbox = document.getElementById("show-mean");
  const spreadCheckbox = document.getElementById("show-spread");
  const legendItems = {
    outlier: document.getElementById("legend-outlier"),
    mean: document.getElementById("legend-mean"),
    spread: document.getElementById("legend-spread")
  };
  // Gewählte Klassenbreite; null = Vorschlag verwenden (z. B. nach neuen Zufallsdaten)
  let chosenWidth = null;
  let widths = [];

  const draw = () => {
    const { values, invalid } = dataVizParse(input.value);
    message.textContent = invalid.length ? `Nicht erkannt und ignoriert: ${invalid.join(", ")}` : "";
    input.setAttribute("aria-invalid", invalid.length ? "true" : "false");
    const histogram = modeSelect.value === "histogram";
    widthControl.hidden = !histogram;
    if (values.length === 0) {
      svg.replaceChildren();
      svg.hidden = true;
      if (!invalid.length) message.textContent = "Geben Sie mindestens eine Zahl ein.";
      return;
    }
    svg.hidden = false;
    const summary = dataVizSummary(values);

    // Klassenbreite: gewählte behalten, wenn sie zu den Daten passt, sonst Vorschlag
    const classWidths = dataVizClassWidths(summary);
    widths = classWidths.widths;
    const classWidth = widths.includes(chosenWidth) ? chosenWidth : classWidths.suggested;
    widthSlider.max = String(widths.length - 1);
    widthSlider.value = String(widths.indexOf(classWidth));
    widthOutput.textContent = dataVizFormat(classWidth);

    renderDataViz(svg, summary, {
      mode: modeSelect.value,
      classWidth,
      showMean: meanCheckbox.checked,
      showSpread: spreadCheckbox.checked
    });
    legendItems.outlier.hidden = summary.outliers.length === 0;
    legendItems.mean.hidden = !meanCheckbox.checked;
    legendItems.spread.hidden = !spreadCheckbox.checked;
    svg.setAttribute("aria-label", `${histogram ? "Histogramm" : "Boxplot"} und Stapelpunkte von ${summary.n} Werten, `
      + `Median ${dataVizFormat(summary.median)}, Mittelwert ${dataVizFormat(summary.mean)}, `
      + `Standardabweichung ${dataVizFormat(summary.sd)}, ${summary.outliers.length} Ausreisser`);
  };

  input.addEventListener("input", draw);
  modeSelect.addEventListener("change", draw);
  meanCheckbox.addEventListener("change", draw);
  spreadCheckbox.addEventListener("change", draw);
  widthSlider.addEventListener("input", () => {
    chosenWidth = widths[Number(widthSlider.value)];
    draw();
  });
  document.getElementById("random-data").addEventListener("click", () => {
    input.value = dataVizRandomValues().join(", ");
    chosenWidth = null;
    draw();
  });
  draw();
});
