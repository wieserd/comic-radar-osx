/**
 * Comic Radar OS - Series Bible: Plot Architecture & Visuals (seriesBiblePlot.js)
 * Suite 2: Story Architecture & Plotting
 * - Module 7: Master Story Structure (4-Act Framework)
 * - Module 8: Season-by-Season Arcs & Multi-Volume Roadmap
 * - Module 9: Chapter Outline
 * - Module 10: Romance Progression
 * - Module 11: Visual Direction & Studio Aesthetics
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};
  const PLOT_STATE = { chapterActFilter: "ALL" };

  // ==========================================
  // MODULE 7: MASTER STORY STRUCTURE (4-ACT)
  // ==========================================

  function renderStoryStructureUI(b) {
    if (!b) return;
    const ss = b.module_data?.story_structure || {};
    const tropeContainer = document.getElementById("storyStructureTropeBadges");

    if (tropeContainer && Array.isArray(b.tropes)) {
      tropeContainer.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val || "";
    };

    setVal("ssFramework", ss.framework || "4-Act Kishōtenketsu Commercial Manga/Webtoon Structure");
    setVal("ssTotalChapters", ss.total_planned_chapters || "100");
    setVal("ssTargetVolumes", ss.target_volumes ? `${ss.target_volumes} Tankobons` : "6 Tankobons");

    const actsContainer = document.getElementById("storyActsContainer");
    if (!actsContainer) return;
    const acts = Array.isArray(ss.acts) ? ss.acts : [];
    if (acts.length === 0) {
      actsContainer.innerHTML = `<div style="grid-column: 1 / -1; color: var(--text-dim); text-align: center; padding: 24px;">No story acts mapped. Click "Synthesize Structure ⚡" or "Add Act +".</div>`;
      return;
    }

    const allChapters = b.module_data?.chapter_outline?.chapters || [];

    actsContainer.innerHTML = acts.map((a, idx) => {
      const color = a.accent || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-purple)' : idx === 2 ? 'var(--neon-pink)' : 'var(--neon-gold)');
      const actId = a.act_num || `Act ${idx + 1}`;
      const actChapters = allChapters.filter(ch => (ch.act_num || "Act I").trim().toLowerCase() === actId.trim().toLowerCase());

      return `
        <div class="glass-panel story-act-item" data-index="${idx}" style="padding: 22px; border-top: 4px solid ${color}; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
              <div style="font-size: 0.72rem; font-weight: 800; color: ${color}; font-family: var(--font-mono);">
                <span contenteditable="true" data-field="act_num">${a.act_num || `Act ${idx+1}`}</span> • <span contenteditable="true" data-field="phase">${a.phase || 'Phase'}</span> (<span contenteditable="true" data-field="chapters">${a.chapters || ''}</span>)
              </div>
              <button class="btn-subtle" style="padding: 2px 5px; color: #ef4444;" onclick="window.SeriesBible?.deleteStoryAct(${idx})" title="Delete Act">
                <i data-lucide="x" style="width: 12px; height: 12px;"></i>
              </button>
            </div>
            <h3 contenteditable="true" data-field="title" style="font-size: 1.15rem; font-weight: 800; color: #fff; margin-bottom: 10px; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15);">${a.title || 'Act Title'}</h3>
            <div style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.55; display: flex; flex-direction: column; gap: 8px;">
              <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px; border-left: 2px solid ${color};">
                <strong style="color: #cbd5e1; display: block; font-size: 0.74rem; text-transform: uppercase;">Inciting Incident / Reversal:</strong>
                <div contenteditable="true" data-field="inciting_incident" style="outline: none;">${a.inciting_incident || ''}</div>
              </div>
              <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px;">
                <strong style="color: #cbd5e1; display: block; font-size: 0.74rem; text-transform: uppercase;">Status Quo Shift / Climax:</strong>
                <div contenteditable="true" data-field="status_quo_shift" style="outline: none;">${a.status_quo_shift || ''}</div>
              </div>
            </div>

            <!-- Linked Chapters Rail -->
            <div style="margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.08);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 0.70rem; text-transform: uppercase; font-weight: 700; color: ${color}; letter-spacing: 0.5px;">
                  Chapters in ${actId} (${actChapters.length})
                </span>
                <button type="button" class="btn-subtle" onclick="window.SeriesBible?.addChapterToAct('${actId}', ${idx})" style="padding: 2px 7px; font-size: 0.68rem; display: inline-flex; align-items: center; gap: 3px;" title="Add a chapter beat to ${actId}">
                  <i data-lucide="plus" style="width: 10px; height: 10px;"></i>
                  <span>Add Chapter +</span>
                </button>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 5px;">
                ${actChapters.length === 0 ? `
                  <span style="font-size: 0.70rem; color: var(--text-dim); font-style: italic;">No chapters mapped. Click "Add Chapter +"</span>
                ` : actChapters.map(ch => `
                  <span onclick="window.SeriesBible?.navigateToChapter('${ch.num}')" class="tag-pill" style="cursor: pointer; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.12); font-size: 0.70rem; display: inline-flex; align-items: center; gap: 4px; padding: 2px 6px; transition: all 0.15s ease;" title="Click to open chapter beats in Module 09">
                    <strong style="color: ${color}; font-family: var(--font-mono);">${ch.num}</strong>
                    <span style="max-width: 110px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #e2e8f0;">${ch.title || 'Untitled'}</span>
                    <i data-lucide="arrow-up-right" style="width: 10px; height: 10px; opacity: 0.6;"></i>
                  </span>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getStoryStructureFromDOM() {
    const getVal = (id) => {
      const el = document.getElementById(id);
      return el ? el.innerText.trim() : "";
    };

    const acts = [];
    const actEls = document.querySelectorAll(".story-act-item");
    actEls.forEach((card, idx) => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      acts.push({
        act_num: getField("act_num"),
        phase: getField("phase"),
        chapters: getField("chapters"),
        title: getField("title"),
        accent: idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-purple)' : idx === 2 ? 'var(--neon-pink)' : 'var(--neon-gold)',
        inciting_incident: getField("inciting_incident"),
        status_quo_shift: getField("status_quo_shift")
      });
    });

    return {
      framework: getVal("ssFramework"),
      total_planned_chapters: parseInt(getVal("ssTotalChapters")) || 100,
      target_volumes: getVal("ssTargetVolumes"),
      acts
    };
  }

  async function saveStoryStructure() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const ss = getStoryStructureFromDOM();
    try {
      const res = await fetch("/api/series-bible/story-structure/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, story_structure: ss })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.story_structure = data.story_structure;
        alert(`✓ Master Story Structure saved successfully to workspace.db!`);
      } else {
        alert("Error saving story structure: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving story structure: " + err.message);
    }
  }

  async function promptSynthesizeStoryStructure() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/story-structure/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          logline: currentBible.logline || "",
          premise: currentBible.premise || ""
        })
      });
      const data = await res.json();
      if (data.success && data.story_structure) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.story_structure = data.story_structure;
        renderStoryStructureUI(currentBible);
        alert("⚡ AI Master Story Structure Synthesized! Review 4-Act beats and click 'Save Structure 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing story structure: " + err.message);
    }
  }

  function addNewStoryAct() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const curSs = getStoryStructureFromDOM();
    curSs.acts.push({
      act_num: `Act ${curSs.acts.length + 1}`,
      phase: "Milestone Phase",
      chapters: "Chapters --",
      title: "New Narrative Act",
      accent: "var(--neon-cyan)",
      inciting_incident: "Primary inciting event, tactical pivot, or confrontation.",
      status_quo_shift: "Resulting emotional or geopolitical shift in status quo."
    });
    currentBible.module_data.story_structure = curSs;
    renderStoryStructureUI(currentBible);
  }

  function deleteStoryAct(idx) {
    const curSs = getStoryStructureFromDOM();
    if (idx >= 0 && idx < curSs.acts.length) {
      curSs.acts.splice(idx, 1);
      const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
      if (currentBible) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.story_structure = curSs;
        renderStoryStructureUI(currentBible);
      }
    }
  }

  function copyStoryStructureMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const ss = getStoryStructureFromDOM();

    const actsMd = (ss.acts || []).map(a => `### ${a.act_num}: ${a.title} (${a.phase} • ${a.chapters})
- **Inciting Incident / Reversal:** ${a.inciting_incident}
- **Status Quo Shift / Climax:** ${a.status_quo_shift}
`).join("\n");

    const md = `# ${currentBible.title}
*Master Story Structure (4-Act Framework)*
- **Framework:** ${ss.framework}
- **Planned Chapters:** ${ss.total_planned_chapters}
- **Target Print Volumes:** ${ss.target_volumes}

${actsMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Master Story Structure markdown copied to clipboard!"));
    }
  }

  function addChapterToAct(actNum, actIndex) {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    if (!currentBible.module_data.chapter_outline) {
      currentBible.module_data.chapter_outline = { chapters: [] };
    }
    const outline = currentBible.module_data.chapter_outline;
    if (!Array.isArray(outline.chapters)) outline.chapters = [];
    const nextIdx = outline.chapters.length + 1;
    const padNum = nextIdx < 10 ? `0${nextIdx}` : `${nextIdx}`;
    const targetAct = actNum || `Act ${actIndex + 1}`;

    outline.chapters.push({
      num: `CH ${padNum}`,
      act_num: targetAct,
      title: `Chapter ${nextIdx} Beat`,
      page_target: "20 Pages (Serialized)",
      accent: "var(--neon-cyan)",
      scene_goal: `Primary objective for ${targetAct}.`,
      scene_turn: "Tactical reversal or dramatic complication.",
      cliffhanger: "Episode hook out."
    });

    renderStoryStructureUI(currentBible);
    renderChapterOutlineUI(currentBible);
    saveChapterOutline();
  }

  function navigateToChapter(chNum) {
    document.querySelector('[data-view="view-chapter-outline"]')?.click();
    PLOT_STATE.chapterActFilter = "ALL";
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (currentBible) renderChapterOutlineUI(currentBible);
    setTimeout(() => {
      const cards = document.querySelectorAll("#chapterCardsContainer .chapter-card");
      for (const card of cards) {
        const numEl = card.querySelector(".chapter-num-field");
        if (numEl && numEl.innerText.trim() === chNum) {
          card.scrollIntoView({ behavior: "smooth", block: "center" });
          const origBorder = card.style.borderLeftColor;
          card.style.transition = "box-shadow 0.3s ease, border-left-color 0.3s ease";
          card.style.boxShadow = "0 0 20px var(--neon-cyan)";
          card.style.borderLeftColor = "var(--neon-cyan)";
          setTimeout(() => {
            card.style.boxShadow = "";
            card.style.borderLeftColor = origBorder;
          }, 2000);
          break;
        }
      }
    }, 120);
  }

  // ==========================================
  // MODULE 8: SEASON-BY-SEASON ARCS
  // ==========================================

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

  // ==========================================
  // MODULE 9: CHAPTER-BY-CHAPTER OUTLINE
  // ==========================================

  function setChapterActFilter(actName) {
    PLOT_STATE.chapterActFilter = actName;
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (currentBible) renderChapterOutlineUI(currentBible);
  }

  function updateChapterAct(chapterIdx, newAct) {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const outline = getChapterOutlineFromDOM();
    if (outline.chapters[chapterIdx]) {
      outline.chapters[chapterIdx].act_num = newAct;
    }
    if (!currentBible.module_data) currentBible.module_data = {};
    currentBible.module_data.chapter_outline = outline;
    renderChapterOutlineUI(currentBible);
    renderStoryStructureUI(currentBible);
  }

  function renderChapterOutlineUI(b) {
    if (!b) return;
    const container = document.getElementById("chapterCardsContainer");
    if (!container) return;

    const outline = b.module_data?.chapter_outline || { chapters: [] };
    const chapters = outline.chapters || [];
    const ssActs = b.module_data?.story_structure?.acts || [
      { act_num: "Act I", phase: "Ki" },
      { act_num: "Act II", phase: "Shō" },
      { act_num: "Act III", phase: "Ten" },
      { act_num: "Act IV", phase: "Ketsu" }
    ];

    const badgesEl = document.getElementById("chapterOutlineTropeBadges");
    if (badgesEl && Array.isArray(b.tropes)) {
      badgesEl.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    // Render Act Filter Navigation Ribbon
    const filterTabsEl = document.getElementById("chapterActFilterTabs");
    if (filterTabsEl) {
      const activeFilter = PLOT_STATE.chapterActFilter || "ALL";
      const allCount = chapters.length;
      let tabsHtml = `
        <button type="button" class="btn-subtle" onclick="window.SeriesBible?.setChapterActFilter('ALL')" style="padding: 2px 8px; font-size: 0.70rem; ${activeFilter === 'ALL' ? 'background: rgba(0,245,212,0.2); border-color: var(--neon-cyan); color: #fff;' : ''}">
          All Chapters (${allCount})
        </button>
      `;
      ssActs.forEach((act, actIdx) => {
        const actName = act.act_num || `Act ${actIdx+1}`;
        const actCount = chapters.filter(c => (c.act_num || "Act I").trim().toLowerCase() === actName.trim().toLowerCase()).length;
        const isSel = activeFilter.trim().toLowerCase() === actName.trim().toLowerCase();
        tabsHtml += `
          <button type="button" class="btn-subtle" onclick="window.SeriesBible?.setChapterActFilter('${actName}')" style="padding: 2px 8px; font-size: 0.70rem; ${isSel ? 'background: rgba(168,85,247,0.25); border-color: var(--neon-purple); color: #fff;' : ''}">
            ${actName} (${actCount})
          </button>
        `;
      });
      filterTabsEl.innerHTML = tabsHtml;
    }

    // Filter chapters based on active filter
    const activeFilter = PLOT_STATE.chapterActFilter || "ALL";
    const filteredChapters = activeFilter === "ALL"
      ? chapters.map((ch, originalIdx) => ({ ch, originalIdx }))
      : chapters.map((ch, originalIdx) => ({ ch, originalIdx })).filter(item => (item.ch.act_num || "Act I").trim().toLowerCase() === activeFilter.trim().toLowerCase());

    if (filteredChapters.length === 0) {
      container.innerHTML = `
        <div style="padding: 30px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
          No chapters found for <strong>${activeFilter === 'ALL' ? 'this series' : activeFilter}</strong>. Click <strong>"Add Chapter +"</strong> to create one.
        </div>
      `;
      return;
    }

    container.innerHTML = filteredChapters.map(({ ch, originalIdx }) => {
      const chAct = ch.act_num || "Act I";
      return `
        <div class="glass-panel chapter-card" data-idx="${originalIdx}" data-act="${chAct}" style="padding: 18px 22px; border-left: 3px solid ${ch.accent || 'var(--neon-cyan)'}; margin-bottom: 4px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="tag-pill chapter-num-field" contenteditable="true" style="background: rgba(0, 245, 212, 0.15); color: ${ch.accent || 'var(--neon-cyan)'}; font-weight: 800; font-family: var(--font-mono); font-size: 0.76rem;">${ch.num || `CH ${originalIdx + 1}`}</span>

              <!-- Act Selector Dropdown -->
              <select class="chapter-act-selector" onchange="window.SeriesBible?.updateChapterAct(${originalIdx}, this.value)" title="Assign Chapter to Story Structure Act" style="background: rgba(15, 23, 42, 0.85); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.4); border-radius: 4px; padding: 2px 8px; font-size: 0.72rem; font-family: var(--font-mono); font-weight: 700; cursor: pointer; outline: none;">
                ${ssActs.map(a => {
                  const aName = a.act_num || "Act";
                  return `<option value="${aName}" ${chAct.trim().toLowerCase() === aName.trim().toLowerCase() ? 'selected' : ''}>${aName}</option>`;
                }).join("")}
              </select>

              <h4 class="chapter-title-field" contenteditable="true" style="font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.2);">${ch.title || 'Untitled Chapter'}</h4>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="chapter-target-field" contenteditable="true" style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); background: rgba(0,0,0,0.3); padding: 3px 8px; border-radius: 4px;">${ch.page_target || '20 Pages'}</span>
              <button class="btn-subtle" onclick="window.SeriesBible?.deleteChapterCard(${originalIdx})" title="Delete Chapter" style="padding: 3px 7px; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);">
                <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
              </button>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; font-size: 0.85rem;">
            <div style="background: rgba(0,0,0,0.25); padding: 10px 12px; border-radius: 6px;">
              <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--neon-cyan); letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Dramatic Objective (Scene Goal)</span>
              <div class="chapter-goal-field" contenteditable="true" style="color: var(--text-muted); line-height: 1.5; outline: none;">${ch.scene_goal || ''}</div>
            </div>
            <div style="background: rgba(0,0,0,0.25); padding: 10px 12px; border-radius: 6px;">
              <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--neon-purple); letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Tactical Reversal (Scene Turn)</span>
              <div class="chapter-turn-field" contenteditable="true" style="color: var(--text-muted); line-height: 1.5; outline: none;">${ch.scene_turn || ''}</div>
            </div>
            <div style="background: rgba(0,0,0,0.25); padding: 10px 12px; border-radius: 6px; border-left: 2px solid var(--neon-gold);">
              <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--neon-gold); letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Retention Cliffhanger (Hook Out)</span>
              <div class="chapter-cliff-field" contenteditable="true" style="color: var(--text-muted); line-height: 1.5; outline: none;">${ch.cliffhanger || ''}</div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getChapterOutlineFromDOM() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const allExistingChapters = (currentBible?.module_data?.chapter_outline?.chapters || []).slice();

    const cards = document.querySelectorAll("#chapterCardsContainer .chapter-card");
    cards.forEach(card => {
      const origIdxStr = card.getAttribute("data-idx");
      if (origIdxStr !== null) {
        const origIdx = parseInt(origIdxStr, 10);
        const numEl = card.querySelector(".chapter-num-field");
        const actEl = card.querySelector(".chapter-act-selector");
        const titleEl = card.querySelector(".chapter-title-field");
        const targetEl = card.querySelector(".chapter-target-field");
        const goalEl = card.querySelector(".chapter-goal-field");
        const turnEl = card.querySelector(".chapter-turn-field");
        const cliffEl = card.querySelector(".chapter-cliff-field");

        const updatedData = {
          num: numEl ? numEl.innerText.trim() : (allExistingChapters[origIdx]?.num || `CH ${origIdx + 1}`),
          act_num: actEl ? actEl.value : (card.getAttribute("data-act") || allExistingChapters[origIdx]?.act_num || "Act I"),
          title: titleEl ? titleEl.innerText.trim() : (allExistingChapters[origIdx]?.title || `Chapter ${origIdx + 1}`),
          page_target: targetEl ? targetEl.innerText.trim() : "20 Pages",
          accent: "var(--neon-cyan)",
          scene_goal: goalEl ? goalEl.innerText.trim() : "",
          scene_turn: turnEl ? turnEl.innerText.trim() : "",
          cliffhanger: cliffEl ? cliffEl.innerText.trim() : ""
        };

        if (origIdx >= 0 && origIdx < allExistingChapters.length) {
          allExistingChapters[origIdx] = updatedData;
        } else {
          allExistingChapters.push(updatedData);
        }
      }
    });

    return { chapters: allExistingChapters };
  }

  async function saveChapterOutline() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const outline = getChapterOutlineFromDOM();
    try {
      const res = await fetch("/api/series-bible/chapter-outline/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, chapter_outline: outline })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.chapter_outline = data.chapter_outline;
        renderStoryStructureUI(currentBible);
        alert("✓ Chapter Beat Outline saved successfully to workspace.db!");
      } else {
        alert("Error saving chapter outline: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving chapter outline: " + err.message);
    }
  }

  async function promptSynthesizeChapterOutline() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/chapter-outline/synthesize", {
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
      if (data.success && data.chapter_outline) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.chapter_outline = data.chapter_outline;
        renderChapterOutlineUI(currentBible);
        renderStoryStructureUI(currentBible);
        alert("⚡ AI Chapter Outline Synthesized! Review episode beats and click 'Save Outline 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing chapter outline: " + err.message);
    }
  }

  function addNewChapterCard() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const outline = getChapterOutlineFromDOM();
    const nextIdx = outline.chapters.length + 1;
    const padNum = nextIdx < 10 ? `0${nextIdx}` : `${nextIdx}`;
    const activeAct = (PLOT_STATE.chapterActFilter && PLOT_STATE.chapterActFilter !== "ALL") ? PLOT_STATE.chapterActFilter : "Act I";
    outline.chapters.push({
      num: `CH ${padNum}`,
      act_num: activeAct,
      title: `The Next Confrontation`,
      page_target: "20 Pages (Serialized)",
      accent: "var(--neon-cyan)",
      scene_goal: `Primary character goal for ${activeAct}.`,
      scene_turn: "Unexpected narrative complication or reveal.",
      cliffhanger: "High-retention ending beat compelling readers to buy the next chapter."
    });
    currentBible.module_data.chapter_outline = outline;
    renderChapterOutlineUI(currentBible);
    renderStoryStructureUI(currentBible);
  }

  function deleteChapterCard(idx) {
    const outline = getChapterOutlineFromDOM();
    if (idx >= 0 && idx < outline.chapters.length) {
      outline.chapters.splice(idx, 1);
      const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
      if (currentBible) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.chapter_outline = outline;
        renderChapterOutlineUI(currentBible);
        renderStoryStructureUI(currentBible);
      }
    }
  }

  function copyChapterOutlineMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const outline = getChapterOutlineFromDOM();

    const chsMd = (outline.chapters || []).map(ch => `### ${ch.num}: ${ch.title} (${ch.page_target})
- **Scene Objective:** ${ch.scene_goal}
- **Dramatic Turn:** ${ch.scene_turn}
- **Cliffhanger Hook:** ${ch.cliffhanger}
`).join("\n");

    const md = `# ${currentBible.title}
*Chapter-by-Chapter Beat Outline & Episode Pacing*

${chsMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Chapter Outline markdown copied to clipboard!"));
    }
  }

  // ==========================================
  // MODULE 10: ROMANCE PROGRESSION ENGINE
  // ==========================================

  function renderRomanceProgressionUI(b) {
    if (!b) return;
    const container = document.getElementById("romancePhasesContainer");
    if (!container) return;

    const romance = b.module_data?.romance_progression || { phases: [] };
    const phases = romance.phases || [];

    const badgesEl = document.getElementById("romanceTropeBadges");
    if (badgesEl && Array.isArray(b.tropes)) {
      badgesEl.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(244, 63, 94, 0.15); color: #fda4af; font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    if (phases.length === 0) {
      container.innerHTML = `
        <div style="padding: 30px; text-align: center; color: var(--text-muted); font-size: 0.9rem;">
          No romance trajectory phases found. Click <strong>"Synthesize Romance ⚡"</strong> to map the slow-burn matrix.
        </div>
      `;
      return;
    }

    container.innerHTML = phases.map((p, idx) => `
      <div class="glass-panel romance-phase-card" data-idx="${idx}" style="padding: 18px 22px; border-left: 3px solid ${p.accent || '#fda4af'}; margin-bottom: 4px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span class="tag-pill romance-phase-num" contenteditable="true" style="background: rgba(244, 63, 94, 0.15); color: ${p.accent || '#fda4af'}; font-weight: 800; font-family: var(--font-mono); font-size: 0.76rem;">${p.phase_num || `Phase ${idx + 1}`}</span>
            <h4 class="romance-title-field" contenteditable="true" style="font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.2);">${p.title || 'Untitled Phase'}</h4>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="tag-pill romance-distance-field" contenteditable="true" style="background: rgba(0,0,0,0.3); border: 1px solid rgba(244, 63, 94, 0.3); color: #fda4af; font-size: 0.72rem; font-family: var(--font-mono);">${p.distance || '5/10 Emotional Distance'}</span>
            <button class="btn-subtle" onclick="window.SeriesBible?.deleteRomancePhaseCard(${idx})" title="Delete Phase" style="padding: 3px 7px; color: #ef4444; border-color: rgba(239, 68, 68, 0.3);">
              <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
            </button>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px; font-size: 0.85rem;">
          <div style="background: rgba(0,0,0,0.25); padding: 10px 12px; border-radius: 6px;">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: #fda4af; letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Relational Dynamic & Behavioral Rules</span>
            <div class="romance-dynamic-field" contenteditable="true" style="color: var(--text-muted); line-height: 1.5; outline: none;">${p.dynamic || ''}</div>
          </div>
          <div style="background: rgba(0,0,0,0.25); padding: 10px 12px; border-radius: 6px; border-left: 2px solid var(--neon-gold);">
            <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--neon-gold); letter-spacing: 0.5px; display: block; margin-bottom: 4px;">Catalytic Turning Point (The Shift)</span>
            <div class="romance-catalyst-field" contenteditable="true" style="color: var(--text-muted); line-height: 1.5; outline: none;">${p.catalyst || ''}</div>
          </div>
        </div>
      </div>
    `).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getRomanceProgressionFromDOM() {
    const cards = document.querySelectorAll("#romancePhasesContainer .romance-phase-card");
    const phases = [];
    cards.forEach((card, idx) => {
      const numEl = card.querySelector(".romance-phase-num");
      const titleEl = card.querySelector(".romance-title-field");
      const distEl = card.querySelector(".romance-distance-field");
      const dynEl = card.querySelector(".romance-dynamic-field");
      const catEl = card.querySelector(".romance-catalyst-field");

      phases.push({
        phase_num: numEl ? numEl.innerText.trim() : `Phase ${idx + 1}`,
        title: titleEl ? titleEl.innerText.trim() : `Phase ${idx + 1}`,
        distance: distEl ? distEl.innerText.trim() : "5/10 Emotional Distance",
        accent: idx === 0 ? "var(--text-dim)" : idx === 1 ? "var(--neon-cyan)" : idx === 2 ? "var(--neon-purple)" : idx === 3 ? "var(--neon-gold)" : "#fda4af",
        dynamic: dynEl ? dynEl.innerText.trim() : "",
        catalyst: catEl ? catEl.innerText.trim() : ""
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
        alert("✓ Romance Slow-Burn Matrix saved successfully to workspace.db!");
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
          tropes: currentBible.tropes || []
        })
      });
      const data = await res.json();
      if (data.success && data.romance_progression) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.romance_progression = data.romance_progression;
        renderRomanceProgressionUI(currentBible);
        alert("⚡ AI Romance Progression Synthesized! Review slow-burn trajectory and click 'Save Romance 💾' to persist.");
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
    renderStoryStructureUI,
    saveStoryStructure,
    promptSynthesizeStoryStructure,
    addNewStoryAct,
    deleteStoryAct,
    copyStoryStructureMarkdown,
    renderSeasonArcsUI,
    saveSeasonArcs,
    promptSynthesizeSeasonArcs,
    addNewSeasonCard,
    deleteSeasonCard,
    copySeasonArcsMarkdown,
    renderChapterOutlineUI,
    saveChapterOutline,
    promptSynthesizeChapterOutline,
    addNewChapterCard,
    deleteChapterCard,
    copyChapterOutlineMarkdown,
    addChapterToAct,
    navigateToChapter,
    setChapterActFilter,
    updateChapterAct,
    renderRomanceProgressionUI,
    saveRomanceProgression,
    promptSynthesizeRomanceProgression,
    addNewRomancePhaseCard,
    deleteRomancePhaseCard,
    copyRomanceProgressionMarkdown
  });

})(window);
