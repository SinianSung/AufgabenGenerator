"use strict";

function semester6CleanSigns(text) {
  return text
    .replaceAll("+-", "-")
    .replaceAll("-+", "-")
    .replaceAll("++", "+")
    .replaceAll("--", "+");
}

function generateSemester6InverseFunction() {
  const a = pick([-3, -2, -1, 1, 1, 2, 2, 3, 3, 4, 4, 5]);
  const b = randomInt(-5, 5);
  const c = randomInt(-5, 5);
  const n = randomInt(2, 6);

  const factor = a === 1 ? "" : a === -1 ? "-" : `${a}\\cdot `;
  const base = b === 0 ? "x" : `(x-${b})`;
  const shift = c === 0 ? "" : `+${c}`;
  const exercise = semester6CleanSigns(
    `Bestimmen Sie die Umkehrfunktion von $f(x)=${factor}${base}^{${n}}${shift}$.`
  );

  const numerator = c === 0 ? "x" : `x-${c}`;
  let radicand = `\\frac{${numerator}}{${a}}`;
  if (a === 1) radicand = numerator;
  if (a === -1) radicand = c === 0 ? "-x" : `${c}-x`;
  const root = n === 2 ? `\\sqrt{${radicand}}` : `\\sqrt[${n}]{${radicand}}`;
  const inverse = semester6CleanSigns(`$f^{-1}(x)=${root}${b === 0 ? "" : `+${b}`}$`);

  let result = inverse;
  if (n % 2 === 0) {
    const relation = a > 0 ? "\\geq" : "\\leq";
    result += semester6CleanSigns(
      `\n\nDa $n=${n}$ gerade ist, ist $f$ nur nach Einschränkung umkehrbar, z. B. auf $x\\geq ${b}$. Dann gilt die Umkehrfunktion für $x${relation} ${c}$.`
    );
  }
  return [exercise, result];
}

const semester6Exercises = [
  { id: "aufgabe_umkehrfunktion", topic: "Potenzfunktionen", label: "Umkehrfunktion einer Potenzfunktion", generate: generateSemester6InverseFunction }
];
