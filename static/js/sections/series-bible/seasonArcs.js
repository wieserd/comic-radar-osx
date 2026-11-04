/**
 * Series Bible - Season-by-Season Arcs & Multi-Volume Roadmap (seasonArcs.js)
 * Module 8: Season-by-Season Serialization Roadmap per ARCHITECTURE_STANDARDS.md.
 * Part of Suite 2: Story Architecture & Plotting.
 * All text strictly in English.
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};

  function renderSeasonArcsUI(b) {
    if (!b) return;
    const sa = b.module_data?.season_arcs || {};
    const tropeContainer = document.getElementById("seasonArcsTropeBadges");

    if (tropeContainer && Array.isArray(b.tropes)) {
      tropeContainer.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    const container = document.getElementById("seasonCardsContainer");
    if (!container) return;
    const seasons = Array.isArray(sa.seasons) ? sa.seasons : [];
    if (seasons.length === 0) {
      container.innerHTML = `<div style="padding: 24px; color: var(--text-dim); text-align: center;">No seasons outlined. Click "Synthesize Arcs ⚡" or "Add Season +".</div>`;
      return;
    }

    container.innerHTML = seasons.map((s, idx) => {
      const color = s.accent || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-purple)' : 'var(--neon-gold)');
      return `
        <div class="glass-panel season-card-item" data-index="${idx}" style="padding: 22px; border-left: 4px solid ${color};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; flex: 1;">
              <span class="tag-pill" style="background: rgba(255,255,255,0.06); color: ${color}; font-weight: 800; border: 1px solid ${color}40;">
                <span contenteditable="true" data-field="season_num">${s.season_num || `Season ${idx+1}`}</span> (<span contenteditable="true" data-field="volumes">${s.volumes || ''}</span>)
              </span>
              <h3 contenteditable="true" data-field="title" style="font-size: 1.15rem; font-weight: 800; color: #fff; margin: 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15);">${s.title || 'Season Title'}</h3>
            </div>
            <div style="display: flex; align-items: center; gap: 10px;">
              <span contenteditable="true" data-field="chapters" style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono); outline: none;">${s.chapters || ''}</span>
              <button class="btn-subtle" style="padding: 2px 5px; color: #ef4444;" onclick="window.SeriesBible?.deleteSeasonCard(${idx})" title="Delete Season">
                <i data-lucide="x" style="width: 12px; height: 12px;"></i>
              </button>
            </div>
          </div>
          <div style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; display: flex; flex-direction: column; gap: 8px;">
            <div style="background: rgba(0,0,0,0.2); padding: 10px 14px; border-radius: 6px;">
              <strong style="color: #cbd5e1; display: block; font-size: 0.74rem; text-transform: uppercase;">Core Objective:</strong>
              <div contenteditable="true" data-field="core_objective" style="outline: none;">${s.core_objective || ''}</div>
            </div>
            <div style="background: rgba(0,0,0,0.2); padding: 10px 14px; border-radius: 6px; border-left: 2px solid ${color};">
              <strong style="color: ${color}; display: block; font-size: 0.74rem; text-transform: uppercase;">Season Finale Cliffhanger:</strong>
              <div contenteditable="true" data-field="cliffhanger" style="outline: none; color: #cbd5e1;">${s.cliffhanger || ''}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getSeasonArcsFromDOM() {
    const seasons = [];
    const seasonEls = document.querySelectorAll(".season-card-item");
    seasonEls.forEach((card, idx) => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      seasons.push({
        season_num: getField("season_num"),
        volumes: getField("volumes"),
        chapters: getField("chapters"),
        title: getField("title"),
        accent: idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-purple)' : 'var(--neon-gold)',
        core_objective: getField("core_objective"),
        cliffhanger: getField("cliffhanger")
      });
    });

    return {
      total_seasons: seasons.length,
      seasons
    };
  }

  async function saveSeasonArcs() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const sa = getSeasonArcsFromDOM();
    try {
      const res = await fetch("/api/series-bible/season-arcs/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, season_arcs: sa })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.season_arcs = data.season_arcs;
        alert(`✓ Season-by-Season Roadmap saved successfully to workspace.db!`);
      } else {
        alert("Error saving season arcs: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving season arcs: " + err.message);
    }
  }

  async function promptSynthesizeSeasonArcs() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/season-arcs/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          structure: currentBible.module_data?.story_structure || {}
        })
      });
      const data = await res.json();
      if (data.success && data.season_arcs) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.season_arcs = data.season_arcs;
        renderSeasonArcsUI(currentBible);
        alert("⚡ AI Season Roadmap Synthesized! Review multi-volume milestones and click 'Save Roadmap 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing season arcs: " + err.message);
    }
  }

  function addNewSeasonCard() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const curSa = getSeasonArcsFromDOM();
    curSa.seasons.push({
      season_num: `Season ${curSa.seasons.length + 1}`,
      volumes: "Vol --",
      chapters: "Chapters --",
      title: "New Season Arc",
      accent: "var(--neon-gold)",
      core_objective: "Primary seasonal ambition and narrative stakes.",
      cliffhanger: "Season finale climax or cliffhanger setting up the next volume."
    });
    currentBible.module_data.season_arcs = curSa;
    renderSeasonArcsUI(currentBible);
  }

  function deleteSeasonCard(idx) {
    const curSa = getSeasonArcsFromDOM();
    if (idx >= 0 && idx < curSa.seasons.length) {
      curSa.seasons.splice(idx, 1);
      const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
      if (currentBible) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.season_arcs = curSa;
        renderSeasonArcsUI(currentBible);
      }
    }
  }

  function copySeasonArcsMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const sa = getSeasonArcsFromDOM();

    const seasonsMd = (sa.seasons || []).map(s => `### ${s.season_num}: ${s.title} (${s.volumes} • ${s.chapters})
- **Core Objective:** ${s.core_objective}
- **Season Finale Cliffhanger:** ${s.cliffhanger}
`).join("\n");

    const md = `# ${currentBible.title}
*Season-by-Season Serialization & Multi-Volume Roadmap*

${seasonsMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Season Roadmap markdown copied to clipboard!"));
    }
  }

  // Register on window.SeriesBible
  Object.assign(SB, {
    renderSeasonArcsUI,
    saveSeasonArcs,
    promptSynthesizeSeasonArcs,
    addNewSeasonCard,
    deleteSeasonCard,
    copySeasonArcsMarkdown
  });

})(window);
