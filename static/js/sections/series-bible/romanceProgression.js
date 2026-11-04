/**
 * Series Bible - Romance Trajectory & Slow-Burn Progression Matrix (romanceProgression.js)
 * Module 10: Romance Progression Engine per ARCHITECTURE_STANDARDS.md.
 * Part of Suite 2: Story Architecture & Plotting.
 * All text strictly in English.
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};

  function renderRomanceProgressionUI(b) {
    if (!b) return;
    const container = document.getElementById("romancePhasesContainer");
    if (!container) return;

    const romance = b.module_data?.romance_progression || { phases: [] };
    const phases = romance.phases || [];

    const badgesEl = document.getElementById("romanceTropeBadges");
    if (badgesEl && Array.isArray(b.tropes)) {
      badgesEl.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(244, 63, 94, 0.15); color: #fb7185; font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    if (phases.length === 0) {
      container.innerHTML = `
        <div style="padding: 30px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
          No romance milestones mapped yet. Click <strong>"Synthesize Romance ⚡"</strong> or <strong>"Add Phase +"</strong>.
        </div>
      `;
      return;
    }

    container.innerHTML = phases.map((p, idx) => {
      const color = p.accent || (idx === 0 ? '#f43f5e' : idx === 1 ? '#ec4899' : idx === 2 ? '#d946ef' : '#a855f7');
      return `
        <div class="glass-panel romance-phase-card" data-idx="${idx}" style="padding: 20px 24px; border-left: 4px solid ${color}; margin-bottom: 8px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="tag-pill romance-phase-num" contenteditable="true" style="background: rgba(244, 63, 94, 0.15); color: ${color}; font-weight: 800; font-family: var(--font-mono); font-size: 0.76rem;">${p.phase_num || `Phase ${idx + 1}`}</span>
              <h4 class="romance-title-field" contenteditable="true" style="font-size: 1.10rem; font-weight: 800; color: #fff; margin: 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.2);">${p.title || 'Untitled Phase'}</h4>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="romance-distance-field" contenteditable="true" style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); background: rgba(0,0,0,0.3); padding: 3px 8px; border-radius: 4px;">${p.distance || 'Emotional Distance'}</span>
              <button class="btn-subtle" onclick="window.SeriesBible?.deleteRomancePhaseCard(${idx})" title="Delete Phase" style="padding: 3px 7px; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);">
                <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
              </button>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; font-size: 0.85rem;">
            <div style="background: rgba(0,0,0,0.25); padding: 12px 14px; border-radius: 6px;">
              <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: #fb7185; letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Relational Dynamic & Subtext</span>
              <div class="romance-dynamic-field" contenteditable="true" style="color: var(--text-muted); line-height: 1.5; outline: none;">${p.dynamic || ''}</div>
            </div>
            <div style="background: rgba(0,0,0,0.25); padding: 12px 14px; border-radius: 6px; border-left: 2px solid ${color};">
              <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--neon-gold); letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Catalytic Shift or Barrier Break</span>
              <div class="romance-catalyst-field" contenteditable="true" style="color: var(--text-muted); line-height: 1.5; outline: none;">${p.catalyst || ''}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getRomanceProgressionFromDOM() {
    const phases = [];
    const cards = document.querySelectorAll("#romancePhasesContainer .romance-phase-card");
    cards.forEach((card, idx) => {
      const getField = (cls) => {
        const el = card.querySelector(`.${cls}`);
        return el ? el.innerText.trim() : "";
      };
      phases.push({
        phase_num: getField("romance-phase-num") || `Phase ${idx + 1}`,
        title: getField("romance-title-field") || "Milestone",
        distance: getField("romance-distance-field") || "Emotional Distance",
        accent: idx === 0 ? '#f43f5e' : idx === 1 ? '#ec4899' : idx === 2 ? '#d946ef' : '#a855f7',
        dynamic: getField("romance-dynamic-field"),
        catalyst: getField("romance-catalyst-field")
      });
    });

    return { phases };
  }

  async function saveRomanceProgression() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const romance = getRomanceProgressionFromDOM();
    try {
      const res = await fetch("/api/series-bible/romance-progression/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, romance_progression: romance })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.romance_progression = data.romance_progression;
        alert(`✓ Romance Progression saved successfully to workspace.db!`);
      } else {
        alert("Error saving romance progression: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving romance progression: " + err.message);
    }
  }

  async function promptSynthesizeRomanceProgression() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/romance-progression/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          premise: currentBible.premise || ""
        })
      });
      const data = await res.json();
      if (data.success && data.romance_progression) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.romance_progression = data.romance_progression;
        renderRomanceProgressionUI(currentBible);
        alert("⚡ AI Romance Progression Synthesized! Review milestones and click 'Save Romance 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing romance progression: " + err.message);
    }
  }

  function addNewRomancePhaseCard() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const romance = getRomanceProgressionFromDOM();
    const nextIdx = romance.phases.length + 1;
    romance.phases.push({
      phase_num: `Phase ${nextIdx}`,
      title: "New Emotional Milestone",
      distance: "3/10 Emotional Distance",
      accent: "#fda4af",
      dynamic: "Emotional vulnerability, testing unspoken loyalties under pressure.",
      catalyst: "A shared crisis forces emotional honesty."
    });
    currentBible.module_data.romance_progression = romance;
    renderRomanceProgressionUI(currentBible);
  }

  function deleteRomancePhaseCard(idx) {
    const romance = getRomanceProgressionFromDOM();
    if (idx >= 0 && idx < romance.phases.length) {
      romance.phases.splice(idx, 1);
      const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
      if (currentBible) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.romance_progression = romance;
        renderRomanceProgressionUI(currentBible);
      }
    }
  }

  function copyRomanceProgressionMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const romance = getRomanceProgressionFromDOM();

    const phasesMd = (romance.phases || []).map(p => `### ${p.phase_num}: ${p.title} (${p.distance})
- **Relational Dynamic:** ${p.dynamic}
- **Catalytic Shift:** ${p.catalyst}
`).join("\n");

    const md = `# ${currentBible.title}
*Romance Trajectory & Slow-Burn Progression Matrix*

${phasesMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Romance Trajectory markdown copied to clipboard!"));
    }
  }

  // Register on window.SeriesBible
  Object.assign(SB, {
    renderRomanceProgressionUI,
    saveRomanceProgression,
    promptSynthesizeRomanceProgression,
    addNewRomancePhaseCard,
    deleteRomancePhaseCard,
    copyRomanceProgressionMarkdown
  });

})(window);
