/**
 * Comic Radar OS - Series Bible & Narrative Architecture Engine (seriesBibleScaffolds.js)
 * Coordinates the 11 Imprint Studio narrative development modules:
 * Global State, Series Switcher, and Module 1 (Concept & Narrative Core)
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};

  const ACTIVE_SLUG_STORAGE_KEY = "comic_radar_active_project_slug";

  const STATE = {
    currentSlug: null,
    currentBible: null,
    biblesList: []
  };

  async function init() {
    await fetchSavedBibles();
  }

  async function fetchSavedBibles() {
    try {
      const res = await fetch("/api/series-bible/list");
      const data = await res.json();
      if (data.success && Array.isArray(data.bibles)) {
        STATE.biblesList = data.bibles;
        const isProjectOpened = sessionStorage.getItem("comic_radar_project_opened") === "true";
        if (isProjectOpened && data.bibles.length > 0) {
          const stored = localStorage.getItem(ACTIVE_SLUG_STORAGE_KEY);
          const match = stored ? data.bibles.find(b => b.slug === stored) : null;
          if (match) {
            await loadSelectedBible(match.slug);
          }
        }
      }
    } catch (err) {
      console.warn("Could not fetch series bibles:", err);
    }
  }

  function clearActiveBible() {
    STATE.currentSlug = null;
    STATE.currentBible = null;
    localStorage.removeItem(ACTIVE_SLUG_STORAGE_KEY);
  }

  function syncActiveProjectUI(bible) {
    if (!bible) return;
    const title = bible.title || "Untitled Project";
    const slug = bible.slug || "rewrite-the-gallows";

    // 1. Persist to browser storage as global Single Source of Truth
    localStorage.setItem(ACTIVE_SLUG_STORAGE_KEY, slug);

    // 2. Update all 11 narrative module sub-bar badges simultaneously
    document.querySelectorAll(".module-active-project-title").forEach(el => {
      el.innerText = title;
    });

    // 3. Update top sticky header active project pill
    const headerTitleEl = document.getElementById("headerActiveProjectTitle");
    if (headerTitleEl) headerTitleEl.innerText = title;

    // 4. Update Project Manager indicator if present
    const pmActiveEl = document.getElementById("pmActiveProjectTitle");
    if (pmActiveEl) {
      pmActiveEl.innerText = title;
      pmActiveEl.title = title;
    }

    // 5. Update Concept Dossier trope badges
    const dossierTropes = document.getElementById("dossierTropeBadges");
    if (dossierTropes && Array.isArray(bible.tropes)) {
      dossierTropes.innerHTML = bible.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    // 6. Refresh icons
    if (window.lucide) window.lucide.createIcons();
  }

  async function loadSelectedBible(slug) {
    if (!slug) return;
    STATE.currentSlug = slug;
    try {
      const res = await fetch(`/api/series-bible/get/${slug}`);
      const data = await res.json();
      if (data.success && data.bible) {
        STATE.currentBible = data.bible;
        syncActiveProjectUI(data.bible);
        renderDossierUI(data.bible);
        if (typeof SB.renderCharacterBibleUI === "function") SB.renderCharacterBibleUI(data.bible);
        if (typeof SB.renderRelationshipsUI === "function") SB.renderRelationshipsUI(data.bible);
        if (typeof SB.renderWorldbuildingUI === "function") SB.renderWorldbuildingUI(data.bible);
        if (typeof SB.renderPoliticalSystemUI === "function") SB.renderPoliticalSystemUI(data.bible);
        if (typeof SB.renderMagicSystemUI === "function") SB.renderMagicSystemUI(data.bible);
        if (typeof SB.renderStoryStructureUI === "function") SB.renderStoryStructureUI(data.bible);
        if (typeof SB.renderSeasonArcsUI === "function") SB.renderSeasonArcsUI(data.bible);
        if (typeof SB.renderChapterOutlineUI === "function") SB.renderChapterOutlineUI(data.bible);
        if (typeof SB.renderRomanceProgressionUI === "function") SB.renderRomanceProgressionUI(data.bible);
        if (typeof SB.renderVisualDirectionUI === "function") SB.renderVisualDirectionUI(data.bible);
        if (window.ProjectManager && typeof window.ProjectManager.renderProjectsGrid === "function") {
          window.ProjectManager.renderProjectsGrid();
        }
      }
    } catch (err) {
      console.error("Error loading series bible:", err);
    }
  }

  // ==========================================
  // MODULE 1: CONCEPT & NARRATIVE CORE
  // ==========================================

  function renderDossierUI(b) {
    if (!b) return;

    const loglineEl = document.getElementById("dossierLogline");
    const settingEl = document.getElementById("dossierSetting");
    const premiseEl = document.getElementById("dossierPremise");
    const conflictEl = document.getElementById("dossierConflict");
    const themesEl = document.getElementById("dossierThemesContainer");
    const tropesEl = document.getElementById("dossierTropeBadges");
    const whyEl = document.getElementById("dossierWhyItSells");
    const trapEl = document.getElementById("dossierClicheTrap");
    const nicheEl = document.getElementById("dossierNicheCraving");
    const demoEl = document.getElementById("dossierDemographics");

    if (loglineEl) loglineEl.innerText = b.logline || "";
    if (settingEl) settingEl.innerText = b.setting || "";
    if (premiseEl) premiseEl.innerText = b.premise || "";
    if (conflictEl) conflictEl.innerText = b.conflict || "";

    if (tropesEl && Array.isArray(b.tropes)) {
      tropesEl.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    if (themesEl && Array.isArray(b.themes)) {
      themesEl.innerHTML = b.themes.map((th, i) => {
        const title = typeof th === "object" && th ? (th.title || "Thematic Anchor") : "Theme";
        const desc = typeof th === "object" && th ? (th.desc || th.content || "") : String(th || "");
        return `
        <div style="background: rgba(0,0,0,0.25); padding: 10px 14px; border-radius: 6px; border-left: 2px solid ${i === 0 ? 'var(--neon-cyan)' : i === 1 ? 'var(--neon-purple)' : 'var(--neon-gold)'};">
          <strong style="color: #fff;">${i + 1}. ${title}:</strong> ${desc}
        </div>
      `;
      }).join("");
    }

    if (b.buyer_psychology) {
      if (whyEl) whyEl.innerText = b.buyer_psychology.why_it_sells || "";
      if (trapEl) trapEl.innerText = b.buyer_psychology.cliche_trap || "";
      if (nicheEl) nicheEl.innerText = b.buyer_psychology.niche_craving || "";
    }

    if (b.demographics && demoEl) {
      demoEl.innerHTML = `
        <div><strong>Target Readership:</strong> ${b.demographics.target_demographic || "Comic & Manga Readers"}</div>
        <div><strong>Tone Corridor:</strong> ${b.demographics.tone_corridor || "High-Stakes Dramatic Progression"}</div>
      `;
    }

    if (window.lucide) window.lucide.createIcons();
  }

  async function saveCurrentDossier() {
    if (!STATE.currentBible) return;

    const loglineEl = document.getElementById("dossierLogline");
    const settingEl = document.getElementById("dossierSetting");
    const premiseEl = document.getElementById("dossierPremise");
    const conflictEl = document.getElementById("dossierConflict");

    const payload = {
      ...STATE.currentBible,
      logline: loglineEl ? loglineEl.innerText.trim() : STATE.currentBible.logline,
      setting: settingEl ? settingEl.innerText.trim() : STATE.currentBible.setting,
      premise: premiseEl ? premiseEl.innerText.trim() : STATE.currentBible.premise,
      conflict: conflictEl ? conflictEl.innerText.trim() : STATE.currentBible.conflict
    };

    try {
      const res = await fetch("/api/series-bible/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        STATE.currentBible = data.bible;
        alert(`✓ Series Bible "${data.bible.title}" saved successfully to workspace.db!`);
      }
    } catch (err) {
      alert("Error saving series bible: " + err.message);
    }
  }

  function promptSynthesizeVariation() {
    const modal = document.getElementById("conceptSynthesizeModal");
    if (modal) {
      modal.style.display = "flex";
      const input = document.getElementById("modalSparkInput");
      if (input) input.focus();
    } else {
      submitSynthesizeVariation();
    }
  }

  function closeSynthesizeModal() {
    const modal = document.getElementById("conceptSynthesizeModal");
    if (modal) modal.style.display = "none";
  }

  async function submitSynthesizeVariation() {
    closeSynthesizeModal();
    const curTitle = STATE.currentBible ? STATE.currentBible.title : "";
    const input = document.getElementById("modalSparkInput");
    const spark = input ? input.value.trim() : "What if she can read the secret trade ledgers of the royal family?";

    if (window.showAppToast) window.showAppToast(`⚡ Re-calculating concept DNA for "${curTitle}"...`, "info");

    try {
      const res = await fetch("/api/series-bible/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: curTitle,
          tropes: STATE.currentBible ? STATE.currentBible.tropes : ["Villainess", "Reincarnation", "Political Marriage"],
          spark: spark,
          format_pref: "manga"
        })
      });

      const data = await res.json();
      if (data.success && data.concept) {
        STATE.currentBible = data.concept;
        renderDossierUI(data.concept);
        if (window.showAppToast) {
          window.showAppToast("⚡ AI Concept DNA Synthesized! Click 'Save Dossier 💾' to persist.", "success");
        }
      }
    } catch (err) {
      if (window.showAppToast) {
        window.showAppToast("Error synthesizing concept: " + err.message, "error");
      }
    }
  }

  function copyPitchMarkdown() {
    if (!STATE.currentBible) return;
    const b = STATE.currentBible;
    const themesMd = (b.themes || []).map((t, i) => `${i + 1}. **${t.title}**: ${t.desc}`).join("\n");

    const md = `# ${b.title}
*Series Concept & Narrative Pitch Sheet*

## Commercial Logline
> ${b.logline}

## Atmospheric Setting
${b.setting}

## Narrative Premise
${b.premise}

## Central Conflict & Stakes
${b.conflict}

## Core Thematic Pillars
${themesMd}

## Buyer Psychology & Market Strategy
- **Why It Sells:** ${b.buyer_psychology?.why_it_sells || ""}
- **Cliché Trap to Avoid:** ${b.buyer_psychology?.cliche_trap || ""}
- **Niche Reader Craving:** ${b.buyer_psychology?.niche_craving || ""}
- **Target Demographic:** ${b.demographics?.target_demographic || ""}
- **Format:** ${b.format_profile?.label || "Manga Tankobon"} (${b.format_profile?.trim || '5" x 7.5"'})
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => {
        alert("✓ Full Pitch Markdown copied to clipboard!");
      });
    } else {
      const el = document.createElement("textarea");
      el.value = md;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      alert("✓ Full Pitch Markdown copied to clipboard!");
    }
  }

  async function exportConceptForgeToSeriesBible(forgeData) {
    if (!forgeData) return;
    const tropes = (forgeData.trope_stack || []).map(t => t.name || t);
    const title = forgeData.title || "Untitled Comic Concept";
    const logline = forgeData.logline || "";
    const premise = forgeData.premise || "";

    const payload = {
      title: title,
      slug: (forgeData.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).slice(0, 64),
      logline: logline,
      premise: premise,
      setting: "A high-stakes commercial setting tailored to " + tropes.join(", "),
      conflict: "External Deadline vs. Internal Character Flaws",
      tropes: tropes,
      format_profile: forgeData.format || {},
      buyer_psychology: {
        why_it_sells: forgeData.playbook?.niche_craving || "High reader demand for this trope combination.",
        cliche_trap: forgeData.playbook?.cliche_trap || "Avoid predictable plot loops.",
        niche_craving: forgeData.playbook?.niche_craving || "Competency and tight pacing."
      }
    };

    try {
      const res = await fetch("/api/series-bible/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        await fetchSavedBibles();
        await loadSelectedBible(data.bible.slug);
      }
    } catch (err) {
      console.warn("Could not auto-save forge concept:", err);
    }

    if (typeof switchView === "function") {
      switchView("view-concept-dossier", "Series Bible > Concept & Narrative Core");
    }
  }

  // Auto-init on page load
  document.addEventListener("DOMContentLoaded", init);

  // Extend window.SeriesBible
  Object.assign(SB, {
    init,
    fetchSavedBibles,
    loadSelectedBible,
    syncActiveProjectUI,
    renderDossierUI,
    saveCurrentDossier,
    promptSynthesizeVariation,
    closeSynthesizeModal,
    submitSynthesizeVariation,
    copyPitchMarkdown,
    exportConceptForgeToSeriesBible,
    clearActiveBible,
    getCurrentBible: () => STATE.currentBible,
    getCurrentSlug: () => STATE.currentSlug
  });

})(window);
