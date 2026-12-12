"use strict";

// Footer on every printed page: one line of text on the left. The page content is wrapped in a table whose (empty) footer
// is repeated by the browser on every printed page and reserves the space for the
// fixed footer, so the content never runs underneath it. On screen nothing changes.
document.addEventListener("DOMContentLoaded", () => {
  const main = document.querySelector("main.page");
  if (!main) return;

  const table = document.createElement("table");
  table.className = "print-layout";
  const body = table.createTBody();
  body.insertRow().insertCell().append(...main.childNodes);
  const spacer = document.createElement("div");
  spacer.className = "print-footer-space";
  table.createTFoot().insertRow().insertCell().append(spacer);
  main.append(table);

  const footer = document.createElement("footer");
  footer.className = "print-footer";
  const credit = document.createElement("span");
  credit.textContent = "made by Gregor Lüdi, Kantonsschule Enge";
  footer.append(credit);
  document.body.append(footer);
});
