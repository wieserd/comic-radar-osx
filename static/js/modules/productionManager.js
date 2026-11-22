/**
 * Comic Radar OS - Production Manager & Pre-flight Desk (productionManager.js)
 * Implements Phase 4 of the COMIC OS Publishing Operating System Restructure.
 * Manages Stage 07 Art & Production:
 * 1. Active Production Jobs stream with canonical Cast & Location badges.
 * 2. Page-level pipeline status board (Thumbnails -> Inks -> Tones -> Lettering -> QA -> Approved).
 * 3. Pre-flight and QA checklist with persistent database state.
 */
window.ProductionManager = (function () {
  let activeJobs = [];
  let currentSlug = null;
  let selectedJobId = null;

  const STATUS_PIPELINE = [
    "Thumbnails", "Pencils", "Inks", "Tones", "Lettering", "Editorial Review", "Approved"
  ];

  const STATUS_COLORS = {
    "Thumbnails": "background: rgba(148, 163, 184, 0.2); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.4);",
    "Pencils": "background: rgba(251, 191, 36, 0.15); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.4);",
    "Inks": "background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4);",
    "Tones": "background: rgba(168, 85, 247, 0.15); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.4);",
    "Lettering": "background: rgba(236, 72, 153, 0.15); color: #f472b6; border: 1px solid rgba(236, 72, 153, 0.4);",
    "Editorial Review": "background: rgba(245, 158, 11, 0.2); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.4);",
    "Approved": "background: rgba(16, 185, 129, 0.2); color: var(--neon-emerald); border: 1px solid rgba(16, 185, 129, 0.4);"
  };

  function getActiveSlug() {
    return localStorage.getItem("comic_radar_active_project_slug") || "rewrite-the-gallows";
  }

  function notifyUser(msg, type = "success") {
    if (typeof showAppToast === "function") {
      showAppToast(msg, type);
    } else if (typeof window.showToast === "function") {
      window.showToast(msg, type);
    } else {
      console.log(`[ProductionManager ${type}]`, msg);
    }
  }

  async function loadProductionDashboard(slug) {
    currentSlug = slug || getActiveSlug();
    const container = document.getElementById("view-production-checklist");
    if (!container) return;

    try {
      const res = await fetch(`/api/production/jobs/${currentSlug}`);
      const data = await res.json();
      activeJobs = data.jobs || [];

      if (!selectedJobId && activeJobs.length > 0) {
        selectedJobId = activeJobs[0].job_id;
      }

      renderProductionCommandCenter(container);
    } catch (err) {
      console.error("[ProductionManager] loadProductionDashboard error:", err);
      container.innerHTML = `<div class="glass-panel" style="padding: 24px; color: #ef4444;">Failed to load production data: ${err.message}</div>`;
    }
  }

  function renderProductionCommandCenter(container) {
    if (!container) return;

    const totalJobs = activeJobs.length;
    const totalPages = activeJobs.reduce((acc, j) => acc + (j.total_pages || 0), 0);
    const approvedPages = activeJobs.reduce((acc, j) => acc + (j.approved_pages || 0), 0);
    const overallPct = totalPages > 0 ? Math.round((approvedPages / totalPages) * 100) : 0;

    const currentJob = activeJobs.find(j => j.job_id === selectedJobId) || activeJobs[0];

    container.innerHTML = `
      <!-- Top Production HUD -->
      <div id="productionChecklistContainer" class="glass-panel card-primary-action" style="padding: 24px; margin-bottom: 22px; border-left: 4px solid var(--neon-purple); background: linear-gradient(135deg, rgba(168, 85, 247, 0.08) 0%, rgba(15, 23, 42, 0.85) 100%);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 18px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span class="tag-pill" style="background: rgba(168, 85, 247, 0.15); color: #c084fc; font-weight: 800; font-family: var(--font-mono); font-size: 0.74rem;">
                ART & PRODUCTION COMMAND CENTER
              </span>
              <span style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono);">
                SERIES: ${escapeHtml(currentSlug || 'Active Series')}
              </span>
            </div>
            <h2 style="font-size: 1.55rem; font-weight: 800; color: #fff; margin: 0 0 6px 0;">
              Production Jobs & Page-by-Page Preflight Desk
            </h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; max-width: 820px; line-height: 1.5;">
              Tracks script page breakdowns through Thumbnails, Pencils, Inks, Screentones, and Lettering directly tied to canonical Series Bible Cast and Locations.
            </p>
          </div>
          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
            <button onclick="window.ProductionManager?.loadProductionDashboard('${currentSlug}')" class="btn-subtle" style="font-size: 0.78rem; padding: 6px 12px; display: inline-flex; align-items: center; gap: 6px;">
              <i data-lucide="refresh-cw" style="width: 13px; height: 13px;"></i>
              <span>Refresh Jobs</span>
            </button>
            <button onclick="switchView('view-chapter-outline', 'Story Development > Chapter Outline')" class="btn-cyber" style="font-size: 0.78rem; padding: 6px 14px; background: rgba(0, 245, 212, 0.2); border-color: var(--neon-cyan); color: #fff; display: inline-flex; align-items: center; gap: 6px;">
              <i data-lucide="plus-circle" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
              <span>New Job from Script ➔</span>
            </button>
          </div>
        </div>

        <!-- Metrics HUD Strip -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-purple); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">Active Production Jobs</div>
            <div style="font-size: 1.45rem; font-weight: 900; color: #fff; font-family: var(--font-mono);">${totalJobs}</div>
            <div style="font-size: 0.72rem; color: var(--text-dim);">Approved from Story Dev</div>
          </div>
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-cyan); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">Total Pages in Production</div>
            <div style="font-size: 1.45rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">${totalPages}</div>
            <div style="font-size: 0.72rem; color: var(--text-dim);">Across all batches</div>
          </div>
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-emerald); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">Approved Publication Pages</div>
            <div style="font-size: 1.45rem; font-weight: 900; color: var(--neon-emerald); font-family: var(--font-mono);">${approvedPages}</div>
            <div style="font-size: 0.72rem; color: var(--neon-emerald);">${overallPct}% Complete</div>
          </div>
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-amber); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">Preflight Audit Status</div>
            <div style="font-size: 1.05rem; font-weight: 800; color: var(--neon-amber); margin-top: 4px;">CMYK 300 DPI QA</div>
            <div style="font-size: 0.72rem; color: var(--text-dim);">Japan Color 2001 Standard</div>
          </div>
        </div>
      </div>

      <!-- Main Production Split Layout -->
      <div style="display: grid; grid-template-columns: 320px 1fr; gap: 20px; align-items: start;">
        
        <!-- LEFT: Production Jobs Selector & Pre-flight Checklist -->
        <div style="display: flex; flex-direction: column; gap: 18px;">
          <!-- Jobs List -->
          <div class="glass-panel" style="padding: 18px;">
            <h3 style="font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0 0 12px 0; display: flex; align-items: center; gap: 6px;">
              <i data-lucide="layers" style="width: 16px; height: 16px; color: var(--neon-purple);"></i>
              Active Batches (${totalJobs})
            </h3>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${totalJobs === 0 ? `
                <div style="padding: 20px 10px; text-align: center; color: var(--text-muted); font-size: 0.84rem;">
                  No production jobs created yet.<br>Go to <strong>Stage 06 Chapter Outline</strong> and click <strong>Create Production Job ➔</strong> on any chapter!
                </div>
              ` : activeJobs.map(job => {
                const isSelected = job.job_id === (currentJob ? currentJob.job_id : '');
                return `
                  <div onclick="window.ProductionManager?.selectJob('${job.job_id}')" class="glass-panel" style="padding: 12px; cursor: pointer; border-left: 3px solid ${isSelected ? 'var(--neon-purple)' : 'rgba(255,255,255,0.1)'}; background: ${isSelected ? 'rgba(168, 85, 247, 0.12)' : 'rgba(15, 23, 42, 0.6)'}; transition: all 0.2s ease;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
                      <strong style="font-size: 0.88rem; color: #fff;">${escapeHtml(job.title)}</strong>
                      <span class="tag-pill" style="font-size: 0.68rem; ${STATUS_COLORS[job.status] || STATUS_COLORS['In Progress']}">${job.status}</span>
                    </div>
                    <div style="font-size: 0.74rem; color: var(--text-dim); margin-bottom: 8px; font-family: var(--font-mono);">
                      ${job.total_pages} Pages • ${job.approved_pages}/${job.total_pages} Approved (${job.progress_pct}%)
                    </div>
                    <div style="width: 100%; height: 4px; background: rgba(255,255,255,0.08); border-radius: 2px; overflow: hidden;">
                      <div style="width: ${job.progress_pct}%; height: 100%; background: var(--neon-emerald); transition: width 0.3s ease;"></div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <!-- Pre-flight Checklist Card -->
          <div class="glass-panel" style="padding: 18px;">
            <h3 style="font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0 0 10px 0; display: flex; align-items: center; gap: 6px;">
              <i data-lucide="check-square" style="width: 16px; height: 16px; color: var(--neon-emerald);"></i>
              Pre-flight & QA Checklist
            </h3>
            <p style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 12px;">
              Verification checkpoints for Job: <strong>${escapeHtml(currentJob ? currentJob.chapter_num : 'Active Job')}</strong>
            </p>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${(currentJob?.checklist || []).map(ch => `
                <label style="display: flex; align-items: flex-start; gap: 10px; padding: 8px 10px; background: rgba(0,0,0,0.25); border-radius: 6px; cursor: pointer;">
                  <input type="checkbox" ${ch.done ? 'checked' : ''} onchange="window.ProductionManager?.toggleCheck('${currentJob.job_id}', '${ch.task_id}', this.checked)" style="accent-color: var(--neon-emerald); width: 16px; height: 16px; margin-top: 2px;">
                  <div>
                    <strong style="font-size: 0.82rem; color: #fff; display: block;">${escapeHtml(ch.label)}</strong>
                    <span style="font-size: 0.74rem; color: var(--text-muted); line-height: 1.3;">${escapeHtml(ch.detail)}</span>
                  </div>
                </label>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- RIGHT: Selected Job Page Breakdown Matrix -->
        <div class="glass-panel" style="padding: 22px;">
          ${!currentJob ? `
            <div style="padding: 40px; text-align: center; color: var(--text-dim);">
              Select a production job or create one from Story Development.
            </div>
          ` : `
            <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.08);">
              <div>
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                  <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.74rem;">
                    ${escapeHtml(currentJob.chapter_num)}
                  </span>
                  <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">
                    ${escapeHtml(currentJob.title)}
                  </h3>
                </div>
                <div style="font-size: 0.80rem; color: var(--text-muted);">
                  ${escapeHtml(currentJob.notes || 'No extra notes')}
                </div>
              </div>
              <div style="display: flex; gap: 8px; align-items: center;">
                <button onclick="window.ProductionManager?.approveAllPages('${currentJob.job_id}')" class="btn-subtle" style="font-size: 0.74rem; padding: 5px 12px; color: var(--neon-emerald); border-color: rgba(16, 185, 129, 0.4);">
                  <i data-lucide="check-check" style="width: 13px; height: 13px;"></i> Approve All Pages
                </button>
              </div>
            </div>

            <!-- Page-by-Page Visual Cards Grid -->
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 14px;">
              ${(currentJob.pages || []).map(p => {
                const statusStyle = STATUS_COLORS[p.status] || STATUS_COLORS['Thumbnails'];
                const castBadges = (p.cast || []).map(c => `
                  <span style="font-size: 0.66rem; padding: 1px 5px; border-radius: 3px; background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan);">${escapeHtml(c)}</span>
                `).join("");

                return `
                  <div class="glass-panel" style="padding: 12px; border-top: 3px solid ${p.status === 'Approved' ? 'var(--neon-emerald)' : 'rgba(255,255,255,0.15)'}; background: rgba(15, 23, 42, 0.75);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                      <strong style="font-size: 0.86rem; color: #fff; font-family: var(--font-mono);">PAGE ${String(p.page_number).padStart(2, '0')}</strong>
                      <span class="tag-pill" style="font-size: 0.65rem; ${statusStyle}">${p.status}</span>
                    </div>

                    <!-- Cast & Location attribution -->
                    <div style="min-height: 42px; margin-bottom: 8px;">
                      ${p.location_name ? `
                        <div style="font-size: 0.70rem; color: var(--neon-purple); margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                          <i data-lucide="map-pin" style="width: 10px; height: 10px;"></i>
                          <span>${escapeHtml(p.location_name)}</span>
                        </div>
                      ` : ''}
                      <div style="display: flex; flex-wrap: wrap; gap: 3px;">
                        ${castBadges || '<span style="font-size: 0.66rem; color: var(--text-dim);">No cast tagged</span>'}
                      </div>
                    </div>

                    <!-- Status Selector Dropdown -->
                    <div style="margin-bottom: 8px;">
                      <select onchange="window.ProductionManager?.changePageStatus('${p.page_id}', this.value)" style="width: 100%; font-size: 0.72rem; padding: 3px 6px; background: rgba(0,0,0,0.4); color: #fff; border: 1px solid rgba(255,255,255,0.15); border-radius: 4px; cursor: pointer;">
                        ${STATUS_PIPELINE.map(st => `
                          <option value="${st}" ${st === p.status ? 'selected' : ''}>${st}</option>
                        `).join("")}
                      </select>
                    </div>

                    <!-- Screentone & Art Tools Link -->
                    <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.70rem; color: var(--text-dim); padding-top: 6px; border-top: 1px dashed rgba(255,255,255,0.08);">
                      <span>${p.panel_count || 5} Panels</span>
                      <a href="#" onclick="event.preventDefault(); switchView('view-creative-assets-live', 'Art & Production > Live Screentones');" style="color: var(--neon-cyan); text-decoration: none;">
                        Tones & FX ➔
                      </a>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          `}
        </div>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
  }

  function selectJob(jobId) {
    selectedJobId = jobId;
    const container = document.getElementById("view-production-checklist");
    renderProductionCommandCenter(container);
  }

  async function changePageStatus(pageId, newStatus) {
    try {
      const res = await fetch("/api/production/page/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page_id: pageId, status: newStatus })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.detail || "Status update failed");

      notifyUser(`Page updated to ${newStatus}`);
      await loadProductionDashboard(currentSlug);
    } catch (err) {
      console.error("changePageStatus error:", err);
      notifyUser("Failed to update page status: " + err.message, "error");
    }
  }

  async function approveAllPages(jobId) {
    const job = activeJobs.find(j => j.job_id === jobId);
    if (!job || !job.pages) return;

    if (!confirm(`Approve all ${job.pages.length} pages in ${job.chapter_num} for final preflight?`)) return;

    try {
      notifyUser("Approving batch pages...", "info");
      for (const p of job.pages) {
        if (p.status !== "Approved") {
          await fetch("/api/production/page/status", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ page_id: p.page_id, status: "Approved", approved_by: "Art Director" })
          });
        }
      }
      notifyUser(`✓ All pages in ${job.chapter_num} marked Approved! Pre-flight ready!`);

      // Refresh pipeline tracker
      if (window.PipelineManager?.loadActiveProjectPipeline) {
        window.PipelineManager.loadActiveProjectPipeline(currentSlug);
      }

      await loadProductionDashboard(currentSlug);
    } catch (err) {
      notifyUser("Error approving pages: " + err.message, "error");
    }
  }

  async function toggleCheck(jobId, taskId, isChecked) {
    try {
      await fetch("/api/production/checklist/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_slug: currentSlug || getActiveSlug(),
          job_id: jobId,
          task_id: taskId,
          done: isChecked
        })
      });
      notifyUser(isChecked ? "Checkpoint verified ✓" : "Checkpoint reopened");
    } catch (err) {
      console.error("toggleCheck error:", err);
    }
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  return {
    loadProductionDashboard,
    selectJob,
    changePageStatus,
    approveAllPages,
    toggleCheck
  };

})();
