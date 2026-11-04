/**
 * Series Bible - Chapter-by-Chapter Beat Outline & Episode Pacing (chapterOutline.js)
 * Module 9: Chapter Outline & Scene Beats per ARCHITECTURE_STANDARDS.md.
 * Part of Suite 2: Story Architecture & Plotting.
 * All text strictly in English.
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};
  const PLOT_STATE = { chapterActFilter: "ALL" };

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
    if (typeof SB.renderStoryStructureUI === "function") {
      SB.renderStoryStructureUI(currentBible);
    }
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
        if (typeof SB.renderStoryStructureUI === "function") {
          SB.renderStoryStructureUI(currentBible);
        }
        alert(`✓ Chapter Beat Outline saved successfully to workspace.db!`);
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
        if (typeof SB.renderStoryStructureUI === "function") {
          SB.renderStoryStructureUI(currentBible);
        }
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
    if (typeof SB.renderStoryStructureUI === "function") {
      SB.renderStoryStructureUI(currentBible);
    }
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
        if (typeof SB.renderStoryStructureUI === "function") {
          SB.renderStoryStructureUI(currentBible);
        }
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

  // Register on window.SeriesBible
  Object.assign(SB, {
    renderChapterOutlineUI,
    saveChapterOutline,
    promptSynthesizeChapterOutline,
    addNewChapterCard,
    deleteChapterCard,
    copyChapterOutlineMarkdown,
    setChapterActFilter,
    updateChapterAct
  });

})(window);
