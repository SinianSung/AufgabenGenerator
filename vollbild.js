"use strict";

// Vollbild-Knopf für Visualisierungen: <button data-fullscreen-target="#id">.
// Nutzt die Fullscreen-API; wo es sie für Elemente nicht gibt (iPhone), füllt das Element
// stattdessen das ganze Browserfenster (Klasse is-pseudo-fullscreen, Esc beendet).

document.addEventListener("DOMContentLoaded", () => {
  const buttons = [...document.querySelectorAll("[data-fullscreen-target]")];
  if (!buttons.length) return;
  const nativeSupported = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const currentFullscreen = () => document.fullscreenElement || document.webkitFullscreenElement || null;

  const isActive = (target) => currentFullscreen() === target || target.classList.contains("is-pseudo-fullscreen");

  // The CSS only uses the class is-fullscreen (set in both cases), not :fullscreen, because a
  // selector list with a pseudo-class an older browser does not know is dropped entirely.
  const updateButtons = () => {
    for (const button of buttons) {
      const target = document.querySelector(button.dataset.fullscreenTarget);
      const active = Boolean(target) && isActive(target);
      if (target) target.classList.toggle("is-fullscreen", active);
      button.textContent = active ? "Vollbild beenden" : "Vollbild";
      button.setAttribute("aria-pressed", String(active));
    }
    // Drawings that depend on their size can listen for this.
    window.dispatchEvent(new Event("resize"));
  };

  const leavePseudo = (target) => {
    target.classList.remove("is-pseudo-fullscreen");
    document.documentElement.classList.remove("has-pseudo-fullscreen");
  };

  for (const button of buttons) {
    button.addEventListener("click", async () => {
      const target = document.querySelector(button.dataset.fullscreenTarget);
      if (!target) return;
      if (isActive(target)) {
        if (currentFullscreen()) {
          await (document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen());
        } else {
          leavePseudo(target);
        }
      } else if (nativeSupported) {
        try {
          await (target.requestFullscreen ? target.requestFullscreen() : target.webkitRequestFullscreen());
        } catch (error) {
          target.classList.add("is-pseudo-fullscreen");
          document.documentElement.classList.add("has-pseudo-fullscreen");
        }
      } else {
        target.classList.add("is-pseudo-fullscreen");
        document.documentElement.classList.add("has-pseudo-fullscreen");
      }
      updateButtons();
    });
  }

  document.addEventListener("fullscreenchange", updateButtons);
  document.addEventListener("webkitfullscreenchange", updateButtons);
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const pseudo = document.querySelector(".is-pseudo-fullscreen");
    if (pseudo) {
      leavePseudo(pseudo);
      updateButtons();
    }
  });
});
