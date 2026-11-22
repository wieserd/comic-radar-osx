/**
 * Comic Radar OS - Help, Tutorials & Workflow Academy (helpTutorials.js)
 * Manages tab switching, interactive tutorial accordions, search filtering,
 * and quick workflow navigation for the Publisher OS Academy.
 * Strictly < 1,000 lines. All text strictly in English.
 */

window.HelpTutorials = (function () {
  "use strict";

  function switchTab(tabKey) {
    // Hide all tabs
    const tabs = ["philosophy", "workflow", "tutorials", "tools", "faq"];
    tabs.forEach(t => {
      const el = document.getElementById(`helpTab${capitalize(t)}`);
      const btn = document.getElementById(`btnHelpTab${capitalize(t)}`);
      if (el) el.style.display = (t === tabKey) ? "block" : "none";
      if (btn) {
        if (t === tabKey) {
          btn.classList.add("active");
        } else {
          btn.classList.remove("active");
        }
      }
    });

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function toggleTutorial(tutId) {
    const body = document.getElementById(`tutBody-${tutId}`);
    const icon = document.getElementById(`tutIcon-${tutId}`);
    if (!body) return;

    const isHidden = body.style.display === "none" || body.style.display === "";
    if (isHidden) {
      body.style.display = "block";
      if (icon) icon.style.transform = "rotate(180deg)";
    } else {
      body.style.display = "none";
      if (icon) icon.style.transform = "rotate(0deg)";
    }

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function filterTutorials(query) {
    const q = (query || "").toLowerCase().trim();
    const cards = document.querySelectorAll(".tutorial-card");
    cards.forEach(card => {
      const text = card.innerText.toLowerCase();
      if (!q || text.includes(q)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  }

  function capitalize(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  return {
    switchTab,
    toggleTutorial,
    filterTutorials
  };
})();
