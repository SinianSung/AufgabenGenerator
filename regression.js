"use strict";

// Regressionsgerade erkunden: Punkte eingeben (oder im Diagramm ziehen), die Gerade der kleinsten
// Quadrate y = mx + q, Abweichungen und Quadrate, dazu optional eine eigene Gerade zum Vergleichen.
// Uses dataVizTicks, dataVizFormat and dataVizRound from daten.js and renderLatex from markdown.js.
//
// Regression: m = Sxy / Sxx, q = ȳ − m·x̄ (die Gerade geht immer durch den Mittelpunkt (x̄ | ȳ)).
// Korrelationskoeffizient r = Sxy / √(Sxx · Syy), Bestimmtheitsmass r².

const regColors = {
  point: "#235db5",
  line: "#d97706",
  own: "#6d28d9",
  residual: "#c43c35",
  squareFill: "rgb(196 60 53 / 14%)",
  mean: "#1c8a4a",
  ink: "#202b3c",
  grid: "#e6ebf2"
};
const regNamespace = "http://www.w3.org/2000/svg";
const regFrame = { width: 760, height: 520, left: 70, right: 736, top: 34, bottom: 456 };

// Ein Punkt pro Zeile: zwei Zahlen, getrennt durch Komma, Strichpunkt oder Leerraum; auch (x|y).
function regParse(text) {
  const points = [];
  const invalid = [];
  text.split(/\r?\n/).forEach((line, index) => {
    const tokens = line.replace(/[()|]/g, " ").split(/[,;\s]+/).filter(Boolean);
    if (tokens.length === 0) return;
    const numbers = tokens.map(Number);
    if (numbers.length === 2 && numbers.every(Number.isFinite)) points.push({ x: numbers[0], y: numbers[1] });
    else invalid.push(index + 1);
  });
  return { points, invalid };
}

function regStats(points) {
  const n = points.length;
  const stats = { n, line: null };
  if (n === 0) return stats;
  const mx = points.reduce((sum, p) => sum + p.x, 0) / n;
  const my = points.reduce((sum, p) => sum + p.y, 0) / n;
  const sxx = points.reduce((sum, p) => sum + (p.x - mx) ** 2, 0);
  const syy = points.reduce((sum, p) => sum + (p.y - my) ** 2, 0);
  const sxy = points.reduce((sum, p) => sum + (p.x - mx) * (p.y - my), 0);
  Object.assign(stats, { mx, my, sxx, syy, sxy });
  if (n >= 2 && sxx > 0) {
    const m = sxy / sxx;
    const q = my - m * mx;
    stats.line = { m, q };
    stats.r = syy > 0 ? Math.max(-1, Math.min(1, sxy / Math.sqrt(sxx * syy))) : NaN;
    stats.squares = regSquares(points, m, q);
  }
  return stats;
}

// Summe der quadrierten senkrechten Abweichungen zur Geraden y = mx + q
function regSquares(points, m, q) {
  return points.reduce((sum, p) => sum + (p.y - (m * p.x + q)) ** 2, 0);
}

function regStrength(r) {
  if (!Number.isFinite(r)) return "nicht definiert, weil alle y-Werte gleich sind";
  const size = Math.abs(r);
  const word = size >= 0.9 ? "sehr starker" : size >= 0.7 ? "starker" : size >= 0.4 ? "mittlerer" : size >= 0.2 ? "schwacher" : "praktisch kein";
  if (size < 0.2) return "praktisch kein linearer Zusammenhang";
  return `${word} ${r > 0 ? "positiver" : "negativer"} linearer Zusammenhang`;
}

// "y = 0.5x − 2" als LaTeX; "≈", wenn gerundet wurde
function regEquationLatex(m, q) {
  const mText = dataVizFormat(Math.abs(m));
  const qText = dataVizFormat(Math.abs(q));
  const exact = Math.abs(Number(dataVizFormat(m)) - m) < 1e-9 && Math.abs(Number(dataVizFormat(q)) - q) < 1e-9;
  let body = "";
  if (mText !== "0") body += `${m < 0 ? "-" : ""}${mText === "1" ? "" : mText}x`;
  if (qText !== "0") body += `${m < 0 && !body ? "-" : q < 0 ? "-" : body ? "+" : ""}${qText}`;
  if (!body) body = "0";
  return `y${exact ? "=" : "\\approx "}${body}`;
}

// Ausschnitt der Achsen: Daten plus etwas Rand, auf schöne Teilstriche erweitert
function regView(points) {
  const range = (values) => {
    const low = Math.min(...values);
    const high = Math.max(...values);
    const pad = (high - low || Math.abs(high) || 1) * 0.07;
    return dataVizTicks(low - pad, high + pad, 8);
  };
  return { x: range(points.map((p) => p.x)), y: range(points.map((p) => p.y)) };
}

// options: { residuals, squares, mean, own: { m, q } | null }
function renderRegression(svg, points, stats, view, options) {
  const { width, height, left, right, top, bottom } = regFrame;
  const x = (value) => left + (value - view.x.start) / (view.x.end - view.x.start) * (right - left);
  const y = (value) => bottom - (value - view.y.start) / (view.y.end - view.y.start) * (bottom - top);

  svg.replaceChildren();
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const add = (name, attributes, text = null, parent = svg) => {
    const element = document.createElementNS(regNamespace, name);
    for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
    if (text !== null) element.textContent = text;
    parent.append(element);
    return element;
  };
  const withTooltip = (element, text) => {
    const title = document.createElementNS(regNamespace, "title");
    title.textContent = text;
    element.append(title);
    return element;
  };

  const clip = add("clipPath", { id: "regression-clip" });
  add("rect", { x: left, y: top, width: right - left, height: bottom - top }, null, clip);

  // Gitter und Teilstriche
  for (const tick of view.x.ticks) {
    add("line", { x1: x(tick), y1: top, x2: x(tick), y2: bottom, stroke: regColors.grid, "stroke-width": 1 });
    add("line", { x1: x(tick), y1: bottom, x2: x(tick), y2: bottom + 6, stroke: regColors.ink, "stroke-width": 1.3 });
    add("text", { x: x(tick), y: bottom + 24, "text-anchor": "middle", "font-size": 14, fill: regColors.ink }, dataVizFormat(tick));
  }
  for (const tick of view.y.ticks) {
    add("line", { x1: left, y1: y(tick), x2: right, y2: y(tick), stroke: regColors.grid, "stroke-width": 1 });
    add("line", { x1: left - 6, y1: y(tick), x2: left, y2: y(tick), stroke: regColors.ink, "stroke-width": 1.3 });
    add("text", { x: left - 10, y: y(tick) + 5, "text-anchor": "end", "font-size": 14, fill: regColors.ink }, dataVizFormat(tick));
  }
  add("line", { x1: left, y1: bottom, x2: right, y2: bottom, stroke: regColors.ink, "stroke-width": 2 });
  add("line", { x1: left, y1: top, x2: left, y2: bottom, stroke: regColors.ink, "stroke-width": 2 });
  // Achsennamen: ein einzelner Buchstabe kursiv, ein Text ("Körpergrösse (cm)") gerade
  const [xName, yName] = options.names;
  const nameStyle = (name) => (name.length === 1 ? "italic" : "normal");
  add("text", { x: right, y: bottom + 46, "text-anchor": "end", "font-size": 16, "font-style": nameStyle(xName), fill: regColors.ink }, xName);
  add("text", { x: 8, y: top - 14, "text-anchor": "start", "font-size": 16, "font-style": nameStyle(yName), fill: regColors.ink }, yName);

  const layer = add("g", { "clip-path": "url(#regression-clip)" });
  // Die Abweichungen gehören zur eigenen Geraden, wenn es sie gibt, sonst zur Regressionsgeraden.
  const shown = options.own || stats.line;
  if (shown) {
    for (const p of points) {
      const lineY = y(shown.m * p.x + shown.q);
      const pointY = y(p.y);
      if (options.squares) {
        const side = Math.abs(pointY - lineY);
        const toRight = x(p.x) + side <= right;
        add("rect", {
          x: toRight ? x(p.x) : x(p.x) - side, y: Math.min(pointY, lineY), width: side, height: side,
          fill: regColors.squareFill, stroke: regColors.residual, "stroke-width": 0.8
        }, null, layer);
      }
      if (options.residuals) {
        add("line", { x1: x(p.x), y1: pointY, x2: x(p.x), y2: lineY, stroke: regColors.residual, "stroke-width": 2 }, null, layer);
      }
    }
  }
  const drawLine = (line, color, dash) => {
    const attributes = {
      x1: x(view.x.start), y1: y(line.m * view.x.start + line.q), x2: x(view.x.end), y2: y(line.m * view.x.end + line.q),
      stroke: color, "stroke-width": 3.5, "stroke-linecap": "round"
    };
    if (dash) attributes["stroke-dasharray"] = dash;
    withTooltip(add("line", attributes, null, layer), `y = ${dataVizFormat(line.m)}x + ${dataVizFormat(line.q)}`);
  };
  if (stats.line) drawLine(stats.line, regColors.line);
  if (options.own) drawLine(options.own, regColors.own, "10 6");

  if (options.mean && stats.n > 0) {
    withTooltip(add("path", {
      d: `M ${x(stats.mx) - 8} ${y(stats.my)} h 16 M ${x(stats.mx)} ${y(stats.my) - 8} v 16`,
      stroke: regColors.mean, "stroke-width": 3.5, "stroke-linecap": "round"
    }, null, layer), `Mittelpunkt (x̄ | ȳ) = (${dataVizFormat(stats.mx)} | ${dataVizFormat(stats.my)})`);
  }

  // Punkte: unsichtbarer grosser Kreis zum Anfassen, darüber der sichtbare Punkt
  points.forEach((p, index) => {
    const group = add("g", { class: "reg-point", "data-index": index });
    const residual = shown ? p.y - (shown.m * p.x + shown.q) : null;
    withTooltip(add("circle", { cx: x(p.x), cy: y(p.y), r: 16, fill: "transparent", class: "reg-hit" }, null, group),
      `Punkt ${index + 1}: (${dataVizFormat(p.x)} | ${dataVizFormat(p.y)})${residual === null ? "" : `, Abweichung ${dataVizFormat(residual)}`}`);
    add("circle", { cx: x(p.x), cy: y(p.y), r: 6.5, fill: regColors.point, stroke: "#fff", "stroke-width": 2, "pointer-events": "none" }, null, group);
  });
}

// Beispiele mit Achsenbeschriftung; "Punkte" als Text wie in der Eingabe
const regExamples = [
  {
    names: ["Körpergrösse (cm)", "Schuhgrösse"],
    points: "152, 36\n158, 37\n162, 38\n165, 39\n168, 39\n170, 41\n173, 41\n175, 42\n178, 43\n181, 44\n185, 45"
  },
  {
    names: ["Aussentemperatur (°C)", "Heizöl (Liter pro Tag)"],
    points: "-5, 42\n-2, 38\n0, 33\n3, 30\n6, 25\n9, 22\n12, 15\n15, 11\n18, 6\n20, 5"
  },
  {
    names: ["x", "y"],
    points: "1, 2\n2, 4.1\n3, 5.9\n4, 8.2\n5, 9.8\n6, 12.1\n7, 14\n8, 3"
  },
  {
    names: ["x", "y"],
    points: "1, 5\n2, 2\n3, 6\n4, 3\n5, 5\n6, 2.5\n7, 6\n8, 3.5\n9, 5.5\n10, 4"
  }
];

// Zufallsdaten: Punkte um eine Gerade, mal eng, mal weit gestreut
function regRandomPoints() {
  const count = 8 + Math.floor(Math.random() * 10);
  const spanX = [10, 12, 20][Math.floor(Math.random() * 3)];
  const slope = (0.5 + Math.random() * 2.5) * (Math.random() < 0.7 ? 1 : -1);
  const intercept = Math.round(5 + Math.random() * 25);
  const noise = (0.05 + Math.random() * 0.4) * Math.abs(slope) * spanX;
  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const xs = Array.from({ length: count }, () => Math.round(Math.random() * spanX));
  return xs.map((value) => ({ x: value, y: Number((intercept + slope * value + noise * normal()).toFixed(1)) }));
}

// Bedienung der Seite regression.html
document.addEventListener("DOMContentLoaded", () => {
  const svg = document.getElementById("regression-scene");
  if (!svg) return;
  const $ = (id) => document.getElementById(id);
  const input = $("regression-input");
  const message = $("regression-message");
  const equation = $("regression-equation");
  const properties = $("regression-properties");
  const card = $("regression-card");
  const options = { residuals: $("show-residuals"), squares: $("show-squares"), mean: $("show-mean"), own: $("show-own") };
  const own = { row: $("own-line-controls"), m: $("own-m"), q: $("own-q"), mNumber: $("own-m-number"), qNumber: $("own-q-number") };

  let points = [];
  let stats = { n: 0, line: null };
  let dragView = null;
  let dragIndex = null;
  let axisNames = ["x", "y"];

  const niceStep = (size) => 10 ** Math.floor(Math.log10(size));
  const ownLine = () => (options.own.checked ? { m: Number(own.mNumber.value) || 0, q: Number(own.qNumber.value) || 0 } : null);

  // Reglerbereiche passend zu den Daten, so dass auch die Regressionsgerade einstellbar ist
  const updateOwnRanges = () => {
    if (!stats.line) return;
    const spanX = Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x));
    const spanY = Math.max(...points.map((p) => p.y)) - Math.min(...points.map((p) => p.y));
    const maxX = Math.max(...points.map((p) => Math.abs(p.x)));
    const slopeRange = Math.max(3 * spanY / spanX, 1.5 * Math.abs(stats.line.m));
    const interceptRange = 2 * spanY + slopeRange * maxX + Math.abs(stats.line.q - stats.my);
    const slopeStep = niceStep(slopeRange / 100);
    const interceptStep = niceStep(interceptRange / 100);
    Object.assign(own.m, { min: -slopeRange, max: slopeRange, step: slopeStep });
    Object.assign(own.q, { min: stats.my - interceptRange, max: stats.my + interceptRange, step: interceptStep });
    // The browser may have moved a slider when its range changed: the number fields hold the real values.
    own.m.value = own.mNumber.value;
    own.q.value = own.qNumber.value;
  };

  const setOwn = (m, q) => {
    own.mNumber.value = String(dataVizRound(m));
    own.qNumber.value = String(dataVizRound(q));
    own.m.value = String(m);
    own.q.value = String(q);
  };
  // Start mit einer waagrechten Geraden durch ȳ: bewusst schlecht, damit man sie verbessern kann
  const resetOwn = () => {
    if (stats.line) setOwn(0, stats.my);
  };

  const row = (term, text, latex = null) => {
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
  };

  const draw = () => {
    const { points: parsed, invalid } = regParse(input.value);
    points = parsed;
    message.textContent = invalid.length
      ? `Zeile ${invalid.join(", ")}: Pro Zeile werden genau zwei Zahlen erwartet, zum Beispiel 3, 4.5. Die Zeile wird ignoriert.`
      : "";
    input.setAttribute("aria-invalid", invalid.length ? "true" : "false");
    stats = regStats(points);

    const canFit = Boolean(stats.line);
    own.row.hidden = !options.own.checked || !canFit;
    options.own.disabled = !canFit;
    if (points.length === 0) {
      svg.replaceChildren();
      svg.hidden = true;
      equation.replaceChildren();
      properties.replaceChildren();
      if (!invalid.length) message.textContent = "Geben Sie mindestens zwei Punkte ein.";
      return;
    }
    svg.hidden = false;
    updateOwnRanges();
    const own_ = canFit ? ownLine() : null;
    renderRegression(svg, points, stats, dragView || regView(points), {
      residuals: options.residuals.checked,
      squares: options.squares.checked,
      mean: options.mean.checked,
      own: own_,
      names: axisNames
    });
    svg.setAttribute("aria-label", `Streudiagramm mit ${points.length} Punkten`
      + (canFit ? `, Regressionsgerade y = ${dataVizFormat(stats.line.m)}x + ${dataVizFormat(stats.line.q)}` : ""));

    // Gleichung und Kennzahlen
    if (canFit) equation.replaceChildren(renderLatex(`\\displaystyle ${regEquationLatex(stats.line.m, stats.line.q)}`, "block"));
    else equation.replaceChildren();
    const rows = [row("Anzahl Punkte", String(stats.n))];
    if (stats.n >= 1) {
      rows.push(row("Mittelpunkt", `(x̄ | ȳ) = (${dataVizFormat(stats.mx)} | ${dataVizFormat(stats.my)})`));
    }
    if (canFit) {
      rows.push(
        row("Korrelation r", `r = ${Number.isFinite(stats.r) ? dataVizFormat(stats.r) : "–"}: ${regStrength(stats.r)}`),
        row("Bestimmtheitsmass", Number.isFinite(stats.r) ? `r² = ${dataVizFormat(stats.r ** 2)}: ${Number((stats.r ** 2 * 100).toFixed(1))} % der Streuung von y erklärt die Gerade.` : "r² = –"),
        row("Abweichungsquadrate", `Σd² = ${dataVizFormat(stats.squares)} (Regressionsgerade)`)
      );
      if (own_) {
        const ownSquares = regSquares(points, own_.m, own_.q);
        const verdict = ownSquares <= stats.squares + 1e-9 ? "Das ist die beste Gerade." : `${dataVizFormat(ownSquares / stats.squares)}-mal so gross wie bei der Regressionsgeraden.`;
        rows.push(row("Eigene Gerade", `Σd² = ${dataVizFormat(ownSquares)}. ${stats.squares > 0 ? verdict : ""}`));
      }
    } else if (points.length >= 2) {
      rows.push(row("Regressionsgerade", "Alle x-Werte sind gleich: Es gibt keine Gerade y = mx + q durch diese Punkte."));
    } else {
      rows.push(row("Regressionsgerade", "Dafür braucht es mindestens zwei Punkte."));
    }
    properties.replaceChildren(...rows.flat());
  };

  // Punkte im Diagramm ziehen
  const toData = (event) => {
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(svg.getScreenCTM().inverse());
    const { left, right, top, bottom } = regFrame;
    const fractionX = Math.max(0, Math.min(1, (local.x - left) / (right - left)));
    const fractionY = Math.max(0, Math.min(1, (bottom - local.y) / (bottom - top)));
    return {
      x: dragView.x.start + fractionX * (dragView.x.end - dragView.x.start),
      y: dragView.y.start + fractionY * (dragView.y.end - dragView.y.start)
    };
  };
  const writePoints = () => {
    const spanX = dragView.x.end - dragView.x.start;
    const spanY = dragView.y.end - dragView.y.start;
    const digits = (span) => Math.max(0, Math.min(4, 2 - Math.floor(Math.log10(span))));
    input.value = points.map((p) => `${p.x.toFixed(digits(spanX))}, ${p.y.toFixed(digits(spanY))}`).join("\n");
  };
  svg.addEventListener("pointerdown", (event) => {
    const group = event.target.closest(".reg-point");
    if (!group) return;
    dragIndex = Number(group.dataset.index);
    dragView = regView(points);
    svg.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  svg.addEventListener("pointermove", (event) => {
    if (dragIndex === null) return;
    points[dragIndex] = toData(event);
    writePoints();
    // Die Eingabe enthält jetzt gerundete Werte; der Ausschnitt bleibt während des Ziehens gleich.
    draw();
  });
  const endDrag = () => {
    if (dragIndex === null) return;
    dragIndex = null;
    dragView = null;
    draw();
  };
  svg.addEventListener("pointerup", endDrag);
  svg.addEventListener("pointercancel", endDrag);

  // Eigene Eingabe: die Achsen heissen wieder x und y (beim Ziehen bleiben die Namen).
  input.addEventListener("input", () => {
    axisNames = ["x", "y"];
    draw();
  });
  for (const button of document.querySelectorAll("[data-example]")) {
    button.addEventListener("click", () => {
      const example = regExamples[Number(button.dataset.example)];
      input.value = example.points;
      axisNames = example.names;
      stats = regStats(regParse(input.value).points);
      resetOwn();
      draw();
    });
  }
  for (const checkbox of [options.residuals, options.squares, options.mean]) checkbox.addEventListener("change", draw);
  options.own.addEventListener("change", () => {
    if (options.own.checked) resetOwn();
    draw();
  });
  // Regler und Zahlenfelder der eigenen Geraden bleiben im Gleichschritt
  for (const [slider, number] of [[own.m, own.mNumber], [own.q, own.qNumber]]) {
    slider.addEventListener("input", () => {
      number.value = String(dataVizRound(Number(slider.value)));
      draw();
    });
    number.addEventListener("input", () => {
      if (Number.isFinite(Number(number.value)) && number.value !== "") slider.value = number.value;
      draw();
    });
  }
  $("best-line").addEventListener("click", () => {
    if (!stats.line) return;
    setOwn(stats.line.m, stats.line.q);
    draw();
  });
  $("random-points").addEventListener("click", () => {
    input.value = regRandomPoints().map((p) => `${p.x}, ${p.y}`).join("\n");
    axisNames = ["x", "y"];
    stats = regStats(regParse(input.value).points);
    resetOwn();
    draw();
  });

  const infoToggle = $("toggle-info");
  infoToggle.addEventListener("click", () => {
    properties.hidden = !properties.hidden;
    card.classList.toggle("info-collapsed", properties.hidden);
    infoToggle.setAttribute("aria-expanded", String(!properties.hidden));
    infoToggle.textContent = properties.hidden ? "Infos einblenden" : "Infos ausblenden";
  });

  draw();
  resetOwn();
});
