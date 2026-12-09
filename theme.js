"use strict";

// Light/dark theme with a menu in the top-right corner. The choice is stored in
// localStorage and shared by all pages. Loaded without "defer" so the theme is set
// before the page is drawn (no white flash).
(function () {
  const storageKey = "aufgabenGeneratorTheme";
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function readChoice() {
    try {
      return localStorage.getItem(storageKey) || "system";
    } catch (error) {
      return "system";
    }
  }

  function saveChoice(choice) {
    try {
      localStorage.setItem(storageKey, choice);
    } catch (error) {
      // Storage unavailable: the theme still applies until the page is reloaded.
    }
  }

  function applyTheme(choice) {
    const dark = choice === "dark" || (choice === "system" && darkQuery.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }

  applyTheme(readChoice());
  darkQuery.addEventListener("change", () => applyTheme(readChoice()));

  document.addEventListener("DOMContentLoaded", () => {
    const menu = document.createElement("div");
    menu.className = "theme-menu";
    const label = document.createElement("label");
    label.htmlFor = "theme-select";
    label.textContent = "Darstellung";
    const select = document.createElement("select");
    select.id = "theme-select";
    for (const [value, text] of [["system", "System"], ["light", "Hell"], ["dark", "Dunkel"]]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      select.append(option);
    }
    select.value = readChoice();
    select.addEventListener("change", () => {
      saveChoice(select.value);
      applyTheme(select.value);
    });
    menu.append(label, select);
    // Inside the navigation bar if the page has one, otherwise top right.
    const nav = document.querySelector(".site-nav");
    if (nav) nav.append(menu);
    else document.body.prepend(menu);
  });
})();
