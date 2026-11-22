/**
 * Comic Radar OS - Pipeline Manager & Command Center Engine (static/js/modules/pipelineManager.js)
 * Implements Phase 2 of COMIC OS Architecture Restructure.
 * Manages the 8-stage publishing lifecycle, deliverable checkboxes, approvals,
 * and stage transitions across projects.
 */
window.PipelineManager = (function () {
  let activePipeline = null;
  let viewingStageNum = null;

  const STAGE_WORKSPACE_MAP = {
    1: { view: "view-opportunity-inbox", label: "Market Intelligence > Opportunity Inbox" },
    2: { view: "view-trope-dictionary", label: "Opportunity & Ideation > Trope Dictionary" },
    3: { view: "view-manga-profile", label: "Concept Development > Manga Genre Profile" },
    4: { view: "view-comic-strategy", label: "Validation & Strategy > Complete Comic Strategy" },
    5: { view: "view-concept-dossier", label: "Series Development > Concept & Core" },
    6: { view: "view-story-structure", label: "Story Development > Master Story Structure" },
    7: { view: "view-creative-assets-live", label: "Art & Production > Live Screentones" },
    8: { view: "view-kdp-seo-lab", label: "Publishing & Performance > KDP 7-Keyword Lab" }
  };

  async function loadActiveProjectPipeline(slug) {
    if (!slug) {
      slug = localStorage.getItem("comic_radar_active_project_slug") || "rewrite-the-gallows";
    }
    try {
      const res = await fetch(`/api/series-bible/pipeline/${slug}`);
      const data = await res.json();
      if (data.success && data.pipeline) {
        activePipeline = data.pipeline;
        viewingStageNum = data.pipeline.current_stage;
        renderPipelineTracker(data.pipeline);
      }
    } catch (err) {
      console.warn("[PipelineManager] Could not load pipeline for slug:", slug, err);
    }
  }

  function renderPipelineTracker(pipeline = activePipeline) {
    const container = document.getElementById("pipelineTrackerContainer");
    if (!container || !pipeline) return;

    const currentStage = pipeline.current_stage || 1;
    viewingStageNum = viewingStageNum || currentStage;
    const stages = pipeline.stages_catalog || [];
    const deliverablesMap = pipeline.deliverables || {};

    const statusBadgeColors = {
      "Approved": "background: rgba(16, 185, 129, 0.2); color: var(--neon-emerald); border: 1px solid rgba(16, 185, 129, 0.4);",
      "In Progress": "background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.35);",
      "In Review": "background: rgba(251, 191, 36, 0.15); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.35);",
      "Blocked": "background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.4);",
      "On Hold": "background: rgba(148, 163, 184, 0.2); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.4);"
    };

    const statusStyle = statusBadgeColors[pipeline.stage_status] || statusBadgeColors["In Progress"];

    container.innerHTML = `
      <div class="glass-panel" style="padding: 20px 22px; margin-bottom: 24px; border-left: 3px solid var(--neon-cyan); position: relative;">
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 6px; background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.74rem; font-weight: 700;">
              <i data-lucide="git-pull-request" style="width: 14px; height: 14px;"></i> PUBLISHING PIPELINE
            </div>
            <h3 style="font-size: 1.15rem; font-weight: 800; color: #fff; margin: 0;">
              Active Lifecycle: <span style="color: var(--neon-cyan);">${escapeHtml(pipeline.project_slug)}</span>
            </h3>
            <span class="tag-pill" style="${statusStyle} font-size: 0.72rem; text-transform: uppercase;">
              ${escapeHtml(pipeline.stage_status)}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim);">
              Pipeline Readiness: <strong style="color: var(--neon-cyan);">${pipeline.completion_pct}%</strong>
            </span>
            <button class="btn-subtle" onclick="window.PipelineManager?.advanceStagePrompt()" style="font-size: 0.74rem; padding: 4px 10px; display: inline-flex; align-items: center; gap: 5px;">
              <span>Advance Stage ➔</span>
            </button>
          </div>
        </div>

        <!-- 8-Stage Pipeline Visual Tracker Track -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(115px, 1fr)); gap: 8px; margin-bottom: 18px;">
          ${stages.map(st => {
            const isCurrent = st.stage === currentStage;
            const isPast = st.stage < currentStage;
            const isSelected = st.stage === viewingStageNum;
            const delivs = deliverablesMap[String(st.stage)] || [];
            const doneCount = delivs.filter(d => d.done).length;
            const totalCount = delivs.length;

            let borderColor = "rgba(255, 255, 255, 0.08)";
            let bg = "rgba(15, 23, 42, 0.5)";
            let numColor = "var(--text-dim)";
            let badgeIcon = "circle";

            if (isCurrent) {
              borderColor = "var(--neon-cyan)";
              bg = "rgba(0, 245, 212, 0.1)";
              numColor = "var(--neon-cyan)";
              badgeIcon = "loader-2";
            } else if (isPast) {
              borderColor = "rgba(16, 185, 129, 0.4)";
              bg = "rgba(16, 185, 129, 0.06)";
              numColor = "var(--neon-emerald)";
              badgeIcon = "check-circle";
            }

            if (isSelected && !isCurrent) {
              borderColor = "var(--neon-purple)";
              bg = "rgba(168, 85, 247, 0.12)";
            }

            return `
              <div onclick="window.PipelineManager?.selectStageView(${st.stage})" 
                   style="cursor: pointer; padding: 10px 10px; border-radius: 8px; background: ${bg}; border: 1px solid ${borderColor}; transition: all 0.2s ease; display: flex; flex-direction: column; justify-content: space-between; min-height: 74px;"
                   title="${escapeHtml(st.desc)}">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                  <span style="font-family: var(--font-mono); font-size: 0.68rem; font-weight: 700; color: ${numColor}; text-transform: uppercase;">
                    ${escapeHtml(st.key ? st.key.replace('_', ' ') : 'STAGE')}
                  </span>
                  <i data-lucide="${badgeIcon}" style="width: 12px; height: 12px; color: ${numColor};"></i>
                </div>
                <div style="font-size: 0.74rem; font-weight: 700; color: #fff; line-height: 1.25; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                  ${escapeHtml(st.name.replace(/^\d+\s*/, ''))}
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.65rem; color: var(--text-dim); font-family: var(--font-mono);">
                  <span>${doneCount}/${totalCount} done</span>
                  ${isCurrent ? '<span style="color: var(--neon-cyan); font-weight: 700;">ACTIVE</span>' : ''}
                </div>
              </div>
            `;
          }).join("")}
        </div>

        <!-- Selected Stage Deliverables & Next Action Sub-Card -->
        ${renderSelectedStageDrawer(pipeline, viewingStageNum)}
      </div>
    `;

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function renderSelectedStageDrawer(pipeline, stageNum) {
    const stageInfo = (pipeline.stages_catalog || []).find(s => s.stage === stageNum) || { name: `Stage 0${stageNum}`, desc: "" };
    const delivs = (pipeline.deliverables && pipeline.deliverables[String(stageNum)]) || [];
    const workspace = STAGE_WORKSPACE_MAP[stageNum] || { view: "view-project-manager", label: "Workspace" };
    const isCurrent = stageNum === pipeline.current_stage;

    return `
      <div style="background: rgba(10, 15, 28, 0.75); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px; padding: 14px 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
          <div>
            <div style="font-size: 0.88rem; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 6px;">
              <span style="color: var(--neon-cyan); font-family: var(--font-mono); text-transform: uppercase;">${escapeHtml(stageInfo.key ? stageInfo.key.replace('_', ' ') : 'STAGE')}:</span>
              <span>${escapeHtml(stageInfo.name.replace(/^\d+\s*/, ''))}</span>
              ${isCurrent ? '<span class="tag-pill" style="font-size: 0.62rem; background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.3);">CURRENT PROJECT STAGE</span>' : ''}
            </div>
            <div style="font-size: 0.76rem; color: var(--text-dim); margin-top: 2px;">${escapeHtml(stageInfo.desc)}</div>
          </div>
          <div style="display: flex; gap: 8px;">
            <button class="btn-subtle" onclick="window.PipelineManager?.openStageWorkspace(${stageNum})" style="font-size: 0.74rem; padding: 4px 10px; display: inline-flex; align-items: center; gap: 4px; color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.35);" title="Open primary workspace for this stage">
              <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
              <span>Open Stage Workspace</span>
            </button>
            ${isCurrent ? `
              <button class="btn-subtle" onclick="window.PipelineManager?.setStatusPrompt('In Review')" style="font-size: 0.74rem; padding: 4px 8px;">Request Review</button>
              <button class="btn-cyber" onclick="window.PipelineManager?.advanceStagePrompt()" style="font-size: 0.74rem; padding: 4px 10px; background: rgba(16, 185, 129, 0.2); border-color: var(--neon-emerald); color: var(--neon-emerald);">Approve & Advance ➔</button>
            ` : `
              <button class="btn-subtle" onclick="window.PipelineManager?.jumpToStage(${stageNum})" style="font-size: 0.74rem; padding: 4px 8px;">Set as Current Stage</button>
            `}
          </div>
        </div>

        <!-- Deliverables Checklist Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px; margin-bottom: 12px;">
          ${delivs.map(d => `
            <div style="background: rgba(15, 23, 42, 0.7); border: 1px solid ${d.done ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255, 255, 255, 0.08)'}; border-radius: 6px; padding: 10px 12px; display: flex; align-items: flex-start; gap: 10px;">
              <input type="checkbox" ${d.done ? 'checked' : ''} 
                     onchange="window.PipelineManager?.toggleDeliverable('${escapeHtml(pipeline.project_slug)}', ${stageNum}, '${escapeHtml(d.id)}', this.checked)"
                     style="margin-top: 3px; cursor: pointer; accent-color: var(--neon-emerald); width: 15px; height: 15px;">
              <div style="flex: 1; min-width: 0;">
                <div style="font-size: 0.82rem; font-weight: 700; color: ${d.done ? '#fff' : 'var(--text-muted)'}; text-decoration: ${d.done ? 'none' : 'none'};">
                  ${escapeHtml(d.name)}
                  ${d.required ? '<span style="color: #ef4444; font-size: 0.7rem; margin-left: 2px;" title="Required Deliverable">*</span>' : ''}
                </div>
                <div style="font-size: 0.72rem; color: var(--text-dim); margin-top: 2px;">${escapeHtml(d.notes || "")}</div>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- Next Action Corridor & Blockers Bar -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 0.78rem; border-top: 1px solid rgba(255, 255, 255, 0.06); padding-top: 8px;">
          <div style="color: var(--text-dim);">
            <strong style="color: var(--neon-gold);">Action Directive:</strong>
            <span style="color: #e2e8f0;">${escapeHtml(pipeline.next_action || "Fulfill stage deliverables.")}</span>
          </div>
          <div>
            ${pipeline.blockers && pipeline.blockers.length > 0 ? `
              <span style="color: #ef4444; font-weight: 700;">⚠️ ${pipeline.blockers.length} Active Blocker(s)</span>
            ` : `
              <span style="color: var(--neon-emerald); font-size: 0.72rem; font-family: var(--font-mono);">✓ No Critical Blockers</span>
            `}
          </div>
        </div>
      </div>
    `;
  }

  function selectStageView(stageNum) {
    viewingStageNum = stageNum;
    if (activePipeline) renderPipelineTracker(activePipeline);
  }

  async function toggleDeliverable(slug, stageNum, deliverableId, isDone) {
    try {
      const res = await fetch("/api/series-bible/pipeline/deliverable/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: slug,
          stage: stageNum,
          deliverable_id: deliverableId,
          done: isDone
        })
      });
      const data = await res.json();
      if (data.success && data.pipeline) {
        activePipeline = data.pipeline;
        renderPipelineTracker(data.pipeline);
        if (typeof showAppToast === "function") {
          showAppToast(`${isDone ? "✓ Completed" : "Reopened"} deliverable: ${deliverableId}`, "success");
        }
      }
    } catch (err) {
      console.error("[PipelineManager] toggleDeliverable error:", err);
    }
  }

  async function advanceStagePrompt() {
    if (!activePipeline) return;
    const curStage = activePipeline.current_stage;
    if (curStage >= 8) {
      if (typeof showAppToast === "function") {
        showAppToast("Series has reached the final stage (Stage 08: Publishing & Performance)!", "info");
      }
      return;
    }
    const nextStage = curStage + 1;
    const nextStageInfo = (activePipeline.stages_catalog || []).find(s => s.stage === nextStage);
    const nextName = nextStageInfo ? nextStageInfo.name : `Stage 0${nextStage}`;

    const confirmed = confirm(`Advance project "${activePipeline.project_slug}" to ${nextName}?\n\nThis will record the transition and update required stage deliverables.`);
    if (!confirmed) return;

    try {
      const res = await fetch("/api/series-bible/pipeline/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activePipeline.project_slug,
          stage: nextStage,
          status: "In Progress",
          action_note: `Approved and advanced to Stage 0${nextStage} (${nextName})`
        })
      });
      const data = await res.json();
      if (data.success && data.pipeline) {
        activePipeline = data.pipeline;
        viewingStageNum = nextStage;
        renderPipelineTracker(data.pipeline);
        if (typeof showAppToast === "function") {
          showAppToast(`✓ Advanced project to ${nextName}!`, "success");
        }
        if (window.ProjectManager && typeof window.ProjectManager.loadProjectsList === "function") {
          window.ProjectManager.loadProjectsList();
        }
      }
    } catch (err) {
      console.error("[PipelineManager] advanceStage error:", err);
    }
  }

  async function jumpToStage(stageNum) {
    if (!activePipeline) return;
    const stageInfo = (activePipeline.stages_catalog || []).find(s => s.stage === stageNum);
    const name = stageInfo ? stageInfo.name : `Stage 0${stageNum}`;

    const reason = prompt(`Set active project stage to ${name}?\nEnter transition reason or milestone note:`, "Manual stage transition");
    if (reason === null) return;

    try {
      const res = await fetch("/api/series-bible/pipeline/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activePipeline.project_slug,
          stage: stageNum,
          status: "In Progress",
          action_note: reason || `Switched stage to ${name}`
        })
      });
      const data = await res.json();
      if (data.success && data.pipeline) {
        activePipeline = data.pipeline;
        viewingStageNum = stageNum;
        renderPipelineTracker(data.pipeline);
        if (typeof showAppToast === "function") {
          showAppToast(`✓ Pipeline stage set to ${name}`, "success");
        }
        if (window.ProjectManager && typeof window.ProjectManager.loadProjectsList === "function") {
          window.ProjectManager.loadProjectsList();
        }
      }
    } catch (err) {
      console.error("[PipelineManager] jumpToStage error:", err);
    }
  }

  async function setStatusPrompt(newStatus) {
    if (!activePipeline) return;
    try {
      const res = await fetch("/api/series-bible/pipeline/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: activePipeline.project_slug,
          status: newStatus,
          action_note: `Stage status set to ${newStatus}`
        })
      });
      const data = await res.json();
      if (data.success && data.pipeline) {
        activePipeline = data.pipeline;
        renderPipelineTracker(data.pipeline);
        if (typeof showAppToast === "function") {
          showAppToast(`✓ Status updated to ${newStatus}`, "success");
        }
      }
    } catch (err) {
      console.error("[PipelineManager] setStatus error:", err);
    }
  }

  function openStageWorkspace(stageNum) {
    const target = STAGE_WORKSPACE_MAP[stageNum];
    if (target && typeof switchView === "function") {
      switchView(target.view, target.label);
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  return {
    loadActiveProjectPipeline,
    renderPipelineTracker,
    selectStageView,
    toggleDeliverable,
    advanceStagePrompt,
    jumpToStage,
    setStatusPrompt,
    openStageWorkspace
  };
})();
