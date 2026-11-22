/**
 * Comic Radar OS - ASIN Intelligence & Forensic Reverse-Engineering Lab Module
 * Refactored & Decomposed per ARCHITECTURE_STANDARDS.md into static/js/sections/asin-lab/:
 *   - cards/hero-summary.js
 *   - cards/why-it-sells.js
 *   - cards/kdp-unit-economics.js
 *   - cards/direct-comps.js
 *   - cards/strategic-vectors.js
 *   - index.js (Section Orchestrator)
 *
 * This module re-exports all identifiers to guarantee 100% backward compatibility.
 * All text strictly in English.
 */

// If cards are already loaded, ensure window hooks are active:
if (typeof window.initAsinAnalyzer !== "function" && typeof initAsinAnalyzer === "function") {
  window.initAsinAnalyzer = initAsinAnalyzer;
}
if (typeof window.renderAsinResults !== "function" && typeof renderAsinResults === "function") {
  window.renderAsinResults = renderAsinResults;
}
if (typeof window.loadTopAsinsLaunchpad !== "function" && typeof loadTopAsinsLaunchpad === "function") {
  window.loadTopAsinsLaunchpad = loadTopAsinsLaunchpad;
}
if (typeof window.switchLaunchpadGroup !== "function" && typeof switchLaunchpadGroup === "function") {
  window.switchLaunchpadGroup = switchLaunchpadGroup;
}
if (typeof window.selectLaunchpadAsin !== "function" && typeof selectLaunchpadAsin === "function") {
  window.selectLaunchpadAsin = selectLaunchpadAsin;
}
if (typeof window.inspectSiblingVolume !== "function" && typeof inspectSiblingVolume === "function") {
  window.inspectSiblingVolume = inspectSiblingVolume;
}
if (typeof window.saveCurrentAsinSnapshot !== "function" && typeof saveCurrentAsinSnapshot === "function") {
  window.saveCurrentAsinSnapshot = saveCurrentAsinSnapshot;
}
if (typeof window.launchComicStrategyForAsin !== "function" && typeof launchComicStrategyForAsin === "function") {
  window.launchComicStrategyForAsin = launchComicStrategyForAsin;
}
if (typeof window.generateConceptFromAsin !== "function" && typeof generateConceptFromAsin === "function") {
  window.generateConceptFromAsin = generateConceptFromAsin;
}
if (typeof window.copyText !== "function" && typeof copyText === "function") {
  window.copyText = copyText;
}

// ---------------------------------------------------------------------------
// Project Comp Linking & Seed Handoffs
// ---------------------------------------------------------------------------

window.saveAsinToActiveProjectComp = async function (asin, title) {
  if (!asin) return;
  const activeSlug = localStorage.getItem("comic_radar_active_project_slug");
  if (!activeSlug) {
    if (confirm(`No active project is currently open.\n\nWould you like to forge a new project benchmarked against ${asin} (${title || "Target Comp"})?`)) {
      window.seedNewSeriesFromAsin(asin, title);
    }
    return;
  }

  try {
    if (typeof showAppToast === "function") {
      showAppToast(`Linking comp ${asin} to active project...`, "info");
    }
    const res = await fetch(`/api/series-bible/get/${encodeURIComponent(activeSlug)}`);
    const data = await res.json();
    if (!data.success || !data.bible) {
      throw new Error(data.message || "Failed to load active series bible");
    }

    const b = data.bible;
    b.module_data = b.module_data || {};
    b.module_data.market_comps = b.module_data.market_comps || [];

    const alreadyExists = b.module_data.market_comps.some(c => (typeof c === "string" ? c : c.asin) === asin);
    if (alreadyExists) {
      if (typeof showAppToast === "function") {
        showAppToast(`ASIN ${asin} is already saved in ${b.title}'s benchmark comps!`, "info");
      } else {
        alert(`ASIN ${asin} is already saved in ${b.title}'s benchmark comps!`);
      }
      return;
    }

    b.module_data.market_comps.push({
      asin: asin,
      title: title || "Competitor Benchmark",
      added_at: new Date().toISOString()
    });

    const saveRes = await fetch("/api/series-bible/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug: activeSlug,
        title: b.title,
        logline: b.logline || "",
        premise: b.premise || "",
        setting: b.setting || "",
        conflict: b.conflict || "",
        themes: b.themes || [],
        demographics: b.demographics || {},
        tropes: b.tropes || [],
        format_profile: b.format_profile || {},
        buyer_psychology: b.buyer_psychology || {},
        module_data: b.module_data
      })
    });

    const saveData = await saveRes.json();
    if (!saveData.success) throw new Error(saveData.message || "Save rejected");

    if (typeof showAppToast === "function") {
      showAppToast(`✓ Attached ASIN ${asin} to ${b.title} comps!`, "success");
    } else {
      alert(`✓ Attached ASIN ${asin} to ${b.title} comps!`);
    }

    if (window.SeriesBible && typeof window.SeriesBible.loadSelectedBible === "function") {
      window.SeriesBible.loadSelectedBible(activeSlug);
    }
  } catch (err) {
    console.error("saveAsinToActiveProjectComp error:", err);
    if (typeof showAppToast === "function") {
      showAppToast(`Error linking comp: ${err.message}`, "error");
    } else {
      alert(`Error linking comp: ${err.message}`);
    }
  }
};

window.seedNewSeriesFromAsin = function (asin, title, format) {
  if (window.ProjectManager?.openCreateModal) {
    window.ProjectManager.openCreateModal(true);
    setTimeout(() => {
      const titleEl = document.getElementById("createProjectTitle");
      const premiseEl = document.getElementById("createProjectPremise");
      const compsEl = document.getElementById("createProjectComps");
      if (titleEl && !titleEl.value) {
        titleEl.value = `Series Comp: ${title ? title.slice(0, 32) : asin}`;
      }
      if (premiseEl && !premiseEl.value) {
        premiseEl.value = `Commercial comic series benchmarked against ${title || asin} (ASIN: ${asin}). Target format: ${format || 'Manga'}.`;
      }
      if (compsEl && !compsEl.value) {
        compsEl.value = asin;
      }
    }, 250);
  }
};
