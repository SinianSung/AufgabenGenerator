"use strict";

// Vollbild-Knopf für Visualisierungen: <button data-fullscreen-target="#id">.
// Nutzt die Fullscreen-API; wo es sie für Elemente nicht gibt (iPhone), füllt das Element
// stattdessen das ganze Browserfenster (Klasse is-pseudo-fullscreen, Esc beendet).

document.addEventListener("DOMContentLoaded", () => {
  const buttons = [...document.querySelectorAll("[data-fullscreen-target]")];
  if (!buttons.length) return;
  const nativeSupported = Boolean(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const currentFullscreen = () => document.fullscreenElement || document.webkitFullscreenElement || null;

  // Icons: four corners pointing outwards (open) or inwards (close).
  const icon = (path) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"`
    + ` fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const enterIcon = icon("M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5");
  const leaveIcon = icon("M9 4v5H4M15 4v5h5M20 15h-5v5M4 15h5v5");

  const isActive = (target) => currentFullscreen() === target || target.classList.contains("is-pseudo-fullscreen");

  // The CSS only uses the class is-fullscreen (set in both cases), not :fullscreen, because a
  // selector list with a pseudo-class an older browser does not know is dropped entirely.
  const updateButtons = () => {
    for (const button of buttons) {
      const target = document.querySelector(button.dataset.fullscreenTarget);
      const active = Boolean(target) && isActive(target);
      if (target) target.classList.toggle("is-fullscreen", active);
      const label = active ? "Vollbild beenden" : "Vollbild";
      button.innerHTML = active ? leaveIcon : enterIcon;
      button.setAttribute("aria-label", label);
      button.title = label;
      button.classList.add("fullscreen-button");
    }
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

  updateButtons();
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
