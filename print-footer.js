"use strict";

// Footer on every printed page: "made by Gregor Lüdi" on the left, a QR code to the
// website on the right. The page content is wrapped in a table whose (empty) footer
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
  credit.textContent = "made by Gregor Lüdi";
  const qr = document.createElement("img");
  qr.src = "qr-code.svg";
  qr.alt = "QR-Code: https://siniansung.github.io/AufgabenGenerator/index.html";
  qr.width = 40;    
  footer.append(credit, qr);
  document.body.append(footer);
});
    