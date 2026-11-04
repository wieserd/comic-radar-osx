/**
 * Comic Radar OS - Theme Manager (themeManager.js)
 * Manages instant toggling and persistence between Cyberpunk Dark and Milk Glass Light themes.
 */
(function (window) {
  "use strict";

  const STORAGE_KEY = "comic_radar_theme";
  const ThemeManager = {};

  function getSavedTheme() {
    return localStorage.getItem(STORAGE_KEY) || "dark";
  }

  function applyTheme(theme) {
    const isLight = theme === "light";
    document.documentElement.setAttribute("data-theme", isLight ? "light" : "dark");
    try {
      localStorage.setItem(STORAGE_KEY, isLight ? "light" : "dark");
    } catch (e) {
      console.warn("Could not save theme to localStorage", e);
    }
    updateUI(isLight);
    window.dispatchEvent(new CustomEvent("comic_radar_theme_change", { detail: { theme: isLight ? "light" : "dark" } }));
  }

  function updateUI(isLight) {
    const iconEl = document.getElementById("themeToggleIcon");
    const textEl = document.getElementById("themeToggleText");
    const btn = document.getElementById("themeToggleBtn");

    if (iconEl) {
      iconEl.setAttribute("data-lucide", isLight ? "moon" : "sun");
    }
    if (textEl) {
      textEl.innerText = isLight ? "Dark" : "Light";
    }
    if (btn) {
      btn.title = isLight ? "Switch to Cyber Dark Mode" : "Switch to Milk Glass Light Mode";
    }

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || getSavedTheme();
    const next = current === "light" ? "dark" : "light";
    applyTheme(next);
  }

  function init() {
    const saved = getSavedTheme();
    applyTheme(saved);
  }

  ThemeManager.getSavedTheme = getSavedTheme;
  ThemeManager.applyTheme = applyTheme;
  ThemeManager.toggleTheme = toggleTheme;
  ThemeManager.init = init;

  window.ThemeManager = ThemeManager;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
