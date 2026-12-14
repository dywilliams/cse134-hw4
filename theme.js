/*
 * Name: Dylan Williams
 * Repository: https://github.com/dywilliams/cse134-hw4
 * Theme switching with localStorage persistence (wrapped in try/catch)
 * and View Transition API integration respecting prefers-reduced-motion
 */

(function () {
  const STORAGE_KEY = "portfolio-theme";
  const root = document.documentElement;
  const toggleBtn = document.querySelector("#theme-toggle");

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        return saved;
      }
    } catch (error) {
      console.warn("Unable to read theme preference from localStorage.");
    }
    return "light";
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      console.warn("Unable to save theme preference to localStorage.");
    }
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }

    if (toggleBtn) {
      const isDark = theme === "dark";
      toggleBtn.textContent = isDark ? "Switch to Light Theme" : "Switch to Dark Theme";
      toggleBtn.setAttribute("aria-pressed", String(isDark));
    }
  }

  const initialTheme = getSavedTheme();
  applyTheme(initialTheme);

  if (toggleBtn) {
    // Unhide control only when JavaScript is active
    toggleBtn.hidden = false;

    toggleBtn.addEventListener("click", () => {
      const currentTheme = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const updateDOM = () => {
        applyTheme(nextTheme);
        saveTheme(nextTheme);
      };

      if (typeof document.startViewTransition === "function" && !prefersReducedMotion) {
        document.startViewTransition(updateDOM);
      } else {
        updateDOM();
      }
    });
  }
})();