/**
 * Comic Radar OS - Series Bible Visual & Art Direction Module (seriesBibleVisual.js)
 * Manages Module 11: Visual & Art Direction Bible
 * - Color Keys & Palette Contrast
 * - Costume & Wardrobe Evolution
 * - Architectural Atmosphere & Environments
 * - Panel Choreography, Screentone Density & Vertical Eye Pacing
 * Strictly < 1,000 lines.
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};

  // ==========================================
  // MODULE 11: VISUAL & ART DIRECTION BIBLE
  // ==========================================

  function renderVisualDirectionUI(b) {
    if (!b) return;

    const vis = b.module_data?.visual_direction || {};

    const badgesEl = document.getElementById("visualDirectionTropeBadges");
    if (badgesEl && Array.isArray(b.tropes)) {
      badgesEl.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    const capEl = document.getElementById("visualCapitalPalette");
    const northEl = document.getElementById("visualNorthernPalette");
    const heroineEl = document.getElementById("visualHeroineEvolution");
    const leadEl = document.getElementById("visualLeadEvolution");
    const bastionEl = document.getElementById("visualBastionAesthetic");
    const courtEl = document.getElementById("visualCourtAesthetic");
    const pacingEl = document.getElementById("visualPacingStyle");
    const contrastEl = document.getElementById("visualActionContrast");

    if (vis.color_palette) {
      if (capEl) capEl.innerText = vis.color_palette.capital_palette || "";
      if (northEl) northEl.innerText = vis.color_palette.northern_palette || "";
    }
    if (vis.costume_evolution) {
      if (heroineEl) heroineEl.innerText = vis.costume_evolution.heroine_evolution || "";
      if (leadEl) leadEl.innerText = vis.costume_evolution.lead_evolution || "";
    }
    if (vis.environments) {
      if (bastionEl) bastionEl.innerText = vis.environments.bastion_aesthetic || "";
      if (courtEl) courtEl.innerText = vis.environments.court_aesthetic || "";
    }
    if (vis.panel_choreography) {
      if (pacingEl) pacingEl.innerText = vis.panel_choreography.pacing_style || "";
      if (contrastEl) contrastEl.innerText = vis.panel_choreography.action_contrast || "";
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function getVisualDirectionFromDOM() {
    const capEl = document.getElementById("visualCapitalPalette");
    const northEl = document.getElementById("visualNorthernPalette");
    const heroineEl = document.getElementById("visualHeroineEvolution");
    const leadEl = document.getElementById("visualLeadEvolution");
    const bastionEl = document.getElementById("visualBastionAesthetic");
    const courtEl = document.getElementById("visualCourtAesthetic");
    const pacingEl = document.getElementById("visualPacingStyle");
    const contrastEl = document.getElementById("visualActionContrast");

    return {
      color_palette: {
        capital_palette: capEl ? capEl.innerText.trim() : "",
        northern_palette: northEl ? northEl.innerText.trim() : ""
      },
      costume_evolution: {
        heroine_evolution: heroineEl ? heroineEl.innerText.trim() : "",
        lead_evolution: leadEl ? leadEl.innerText.trim() : ""
      },
      environments: {
        bastion_aesthetic: bastionEl ? bastionEl.innerText.trim() : "",
        court_aesthetic: courtEl ? courtEl.innerText.trim() : ""
      },
      panel_choreography: {
        pacing_style: pacingEl ? pacingEl.innerText.trim() : "",
        action_contrast: contrastEl ? contrastEl.innerText.trim() : ""
      }
    };
  }

  async function saveVisualDirection() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const visuals = getVisualDirectionFromDOM();
    try {
      const res = await fetch("/api/series-bible/visual-direction/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, visual_direction: visuals })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.visual_direction = data.visual_direction;
        alert("✓ Visual & Art Direction Bible saved successfully to workspace.db!");
      } else {
        alert("Error saving visual direction: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving visual direction: " + err.message);
    }
  }

  async function promptSynthesizeVisualDirection() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/visual-direction/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          setting: currentBible.setting || ""
        })
      });
      const data = await res.json();
      if (data.success && data.visual_direction) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.visual_direction = data.visual_direction;
        renderVisualDirectionUI(currentBible);
        alert("⚡ AI Visual & Art Direction Synthesized! Review 4 style pillars and click 'Save Visuals 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing visual direction: " + err.message);
    }
  }

  function copyVisualDirectionMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const visuals = getVisualDirectionFromDOM();

    const md = `# ${currentBible.title}
*Visual & Art Direction Bible*

## 1. Color Keys & Palette Contrast
- **Capital / Urban Palette:** ${visuals.color_palette?.capital_palette || ""}
- **Northern / Frontier Palette:** ${visuals.color_palette?.northern_palette || ""}

## 2. Costume & Wardrobe Evolution
- **Lead Heroine Wardrobe:** ${visuals.costume_evolution?.heroine_evolution || ""}
- **Male Lead / Counterpart Wardrobe:** ${visuals.costume_evolution?.lead_evolution || ""}

## 3. Architectural Atmosphere & Environments
- **Fortress / Frontier Bastion:** ${visuals.environments?.bastion_aesthetic || ""}
- **Imperial Court / Institution:** ${visuals.environments?.court_aesthetic || ""}

## 4. Panel Choreography & Screentones
- **Scroll Pacing & Micro-Expressions:** ${visuals.panel_choreography?.pacing_style || ""}
- **Action Contrast & Focal Speed Lines:** ${visuals.panel_choreography?.action_contrast || ""}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Visual Direction markdown copied to clipboard!"));
    }
  }

  // Register on window.SeriesBible
  Object.assign(SB, {
    renderVisualDirectionUI,
    saveVisualDirection,
    promptSynthesizeVisualDirection,
    copyVisualDirectionMarkdown
  });

})(window);
