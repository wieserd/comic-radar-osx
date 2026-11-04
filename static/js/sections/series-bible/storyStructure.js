/**
 * Series Bible - Master Story Structure (4-Act Framework) (storyStructure.js)
 * Module 7: Master Story Structure per ARCHITECTURE_STANDARDS.md.
 * Part of Suite 2: Story Architecture & Plotting.
 * All text strictly in English.
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};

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
    if (typeof SB.renderChapterOutlineUI === "function") {
      SB.renderChapterOutlineUI(currentBible);
    }
    if (typeof SB.saveChapterOutline === "function") {
      SB.saveChapterOutline();
    }
  }

  function navigateToChapter(chNum) {
    document.querySelector('[data-view="view-chapter-outline"]')?.click();
    if (typeof SB.setChapterActFilter === "function") {
      SB.setChapterActFilter("ALL");
    }
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (currentBible && typeof SB.renderChapterOutlineUI === "function") {
      SB.renderChapterOutlineUI(currentBible);
    }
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

  // Register on window.SeriesBible
  Object.assign(SB, {
    renderStoryStructureUI,
    saveStoryStructure,
    promptSynthesizeStoryStructure,
    addNewStoryAct,
    deleteStoryAct,
    copyStoryStructureMarkdown,
    addChapterToAct,
    navigateToChapter
  });

})(window);
