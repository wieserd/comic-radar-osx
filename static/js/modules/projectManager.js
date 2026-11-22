/**
 * Comic Radar OS - Series Project Manager (projectManager.js)
 * Manages project creation, branching/cloning, active workspace state,
 * project grid visualization, and global synchronization across all views.
 * Modal DNA & Trope Forge decomposed into projectDnaModal.js per ARCHITECTURE_STANDARDS.md.
 * Strictly < 1,000 lines. All text strictly in English.
 */

(function (window) {
  "use strict";

  const PM = window.ProjectManager = window.ProjectManager || {};

  let allProjects = [];

  // ==========================================
  // 1. NON-BLOCKING CYBER TOAST SYSTEM
  // ==========================================

  window.showAppToast = function (message, type = "success") {
    const container = document.getElementById("appToastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = "app-toast-item glass-panel";
    
    let borderColor = "var(--neon-emerald)";
    let iconName = "check-circle";
    let iconColor = "var(--neon-emerald)";

    if (type === "info" || message.includes("⚡")) {
      borderColor = "var(--neon-cyan)";
      iconName = "zap";
      iconColor = "var(--neon-cyan)";
    } else if (type === "warning") {
      borderColor = "var(--neon-gold)";
      iconName = "alert-triangle";
      iconColor = "var(--neon-gold)";
    } else if (type === "error") {
      borderColor = "#ef4444";
      iconName = "x-circle";
      iconColor = "#ef4444";
    }

    toast.style.cssText = `
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 18px;
      background: rgba(15, 23, 42, 0.95);
      border-left: 4px solid ${borderColor};
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      border-right: 1px solid rgba(255, 255, 255, 0.1);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
      color: #fff;
      font-size: 0.85rem;
      min-width: 280px;
      max-width: 420px;
      pointer-events: auto;
      transition: all 0.3s ease;
      opacity: 0;
      transform: translateY(15px);
    `;

    toast.innerHTML = `
      <i data-lucide="${iconName}" style="width: 16px; height: 16px; color: ${iconColor}; flex-shrink: 0;"></i>
      <span style="flex: 1; line-height: 1.4;">${message}</span>
    `;

    container.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    // Trigger animation in
    setTimeout(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateY(0)";
    }, 20);

    // Auto dismiss after 2.8s
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-10px)";
      setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 2800);
  };

  // Safe wrapper for alerts across legacy views
  window.appAlert = window.showAppToast;

  // ==========================================
  // 2. PROJECT LISTING & GRID RENDERING
  // ==========================================

  async function loadProjectsList() {
    try {
      const res = await fetch("/api/series-bible/list");
      const data = await res.json();
      if (data.success && Array.isArray(data.bibles)) {
        allProjects = data.bibles;
        renderProjectsGrid(data.bibles);
        renderStandbyRecentProjects();
        updateSidebarProjectCount(data.bibles.length);
        updateHeaderActiveProject();
        const isProjectOpened = sessionStorage.getItem("comic_radar_project_opened") === "true";
        if (isProjectOpened) {
          const curBible = window.SeriesBible?.getCurrentBible ? window.SeriesBible.getCurrentBible() : null;
          const storedSlug = localStorage.getItem("comic_radar_active_project_slug");
          const activeSlug = curBible ? curBible.slug : (storedSlug || (data.bibles[0]?.slug));
          if (activeSlug && window.PipelineManager && typeof window.PipelineManager.loadActiveProjectPipeline === "function") {
            window.PipelineManager.loadActiveProjectPipeline(activeSlug);
          }
        }
      }
    } catch (err) {
      console.error("Error loading projects list:", err);
    }
  }

  function renderStandbyRecentProjects() {
    const grid = document.getElementById("standbyRecentProjectsGrid");
    const countBadge = document.getElementById("standbyProjectCountBadge");
    if (countBadge) countBadge.innerText = allProjects.length;
    if (!grid) return;

    if (!allProjects || allProjects.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 20px; text-align: center; color: var(--text-dim); font-size: 0.8rem; font-family: var(--font-mono);">
          <p style="margin-bottom: 8px;">No projects found in local workspace.</p>
          <button class="btn-cyber" onclick="window.ProjectManager.openCreateModal(true)" style="padding: 5px 12px; font-size: 0.76rem;">
            <i data-lucide="plus-circle" style="width: 13px; height: 13px;"></i> Create First Project
          </button>
        </div>`;
      if (typeof refreshIcons === "function") refreshIcons();
      return;
    }

    const realProjects = allProjects.filter(p => !p.slug.startsWith("phase4-test-") && !p.slug.startsWith("phase3-proj-"));
    const recentItems = realProjects.slice(0, 4);
    if (countBadge) countBadge.innerText = realProjects.length;
    grid.innerHTML = recentItems.map(p => {
      const coverHtml = p.cover_image
        ? `<img src="${p.cover_image}" alt="${p.title}" style="width: 36px; height: 48px; object-fit: cover; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15); flex-shrink: 0;">`
        : `<div style="width: 36px; height: 48px; border-radius: 4px; background: rgba(80,21,34,0.35); border: 1px solid rgba(165,35,56,0.4); display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><i data-lucide="book-open" style="width: 16px; height: 16px; color: #F04455;"></i></div>`;
      
      const updatedStr = p.updated_at ? p.updated_at.split(" ")[0] : "Recently";
      const genreStr = (p.format_profile_json && p.format_profile_json.format) ? p.format_profile_json.format : "Manga / Comic";

      return `
        <div class="glass-panel" onclick="window.ProjectManager.openProject('${p.slug}')" style="cursor: pointer; padding: 10px 12px; display: flex; align-items: center; gap: 10px; border-radius: 8px; border: 1px solid var(--border-subtle); background: var(--bg-surface); transition: all 0.2s ease;" onmouseover="this.style.borderColor='var(--neon-cyan)'; this.style.transform='translateY(-2px)';" onmouseout="this.style.borderColor='var(--border-subtle)'; this.style.transform='none';">
          ${coverHtml}
          <div style="flex: 1; min-width: 0;">
            <div style="font-weight: 700; font-size: 0.82rem; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.title}</div>
            <div style="font-size: 0.68rem; color: var(--neon-cyan); font-family: var(--font-mono); margin-top: 2px;">${genreStr}</div>
            <div style="font-size: 0.64rem; color: var(--text-dim); font-family: var(--font-mono); margin-top: 3px;">Updated: ${updatedStr}</div>
          </div>
          <i data-lucide="chevron-right" style="width: 14px; height: 14px; color: var(--text-dim); flex-shrink: 0;"></i>
        </div>
      `;
    }).join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function updateSidebarProjectCount(count) {
    const badge = document.getElementById("sidebarProjectCount");
    if (badge) badge.innerText = count || 1;
  }

  function updateHeaderActiveProject() {
    const isProjectOpened = sessionStorage.getItem("comic_radar_project_opened") === "true";
    if (!isProjectOpened) {
      const headerTitleEl = document.getElementById("headerActiveProjectTitle");
      if (headerTitleEl) headerTitleEl.innerText = "No Active Project";
      const sidebarTitleEl = document.getElementById("sidebarActiveProjectTitle");
      if (sidebarTitleEl) sidebarTitleEl.innerText = "No Project Selected";
      const headerCoverEl = document.getElementById("headerActiveProjectCover");
      const headerIconEl = document.getElementById("headerActiveProjectIcon");
      if (headerCoverEl) headerCoverEl.style.display = "none";
      if (headerIconEl) headerIconEl.style.display = "inline-block";
      const sidebarCoverEl = document.getElementById("sidebarActiveProjectCover");
      const sidebarIconEl = document.getElementById("sidebarActiveProjectPlaceholderIcon");
      if (sidebarCoverEl) sidebarCoverEl.style.display = "none";
      if (sidebarIconEl) sidebarIconEl.style.display = "block";
      return;
    }

    const curBible = window.SeriesBible?.getCurrentBible ? window.SeriesBible.getCurrentBible() : null;
    const storedSlug = localStorage.getItem("comic_radar_active_project_slug");
    const matchedProject = storedSlug ? allProjects.find(p => p.slug === storedSlug) : null;
    const activeProject = curBible || matchedProject;
    if (!activeProject) return;
    const curTitle = activeProject.title || "Untitled Project";
    const coverUrl = activeProject.cover_image || "";
    
    // 1. Top Bar Header Pill
    const headerTitleEl = document.getElementById("headerActiveProjectTitle");
    if (headerTitleEl) headerTitleEl.innerText = curTitle;

    const headerCoverEl = document.getElementById("headerActiveProjectCover");
    const headerIconEl = document.getElementById("headerActiveProjectIcon");
    if (headerCoverEl && headerIconEl) {
      if (coverUrl) {
        headerCoverEl.src = coverUrl;
        headerCoverEl.style.display = "inline-block";
        headerIconEl.style.display = "none";
      } else {
        headerCoverEl.style.display = "none";
        headerIconEl.style.display = "inline-block";
      }
    }

    // 2. Global Sidebar Active Project Mini-Card
    const sidebarTitleEl = document.getElementById("sidebarActiveProjectTitle");
    if (sidebarTitleEl) sidebarTitleEl.innerText = curTitle;

    const sidebarCoverEl = document.getElementById("sidebarActiveProjectCover");
    const sidebarIconEl = document.getElementById("sidebarActiveProjectPlaceholderIcon");
    if (sidebarCoverEl && sidebarIconEl) {
      if (coverUrl) {
        sidebarCoverEl.src = coverUrl;
        sidebarCoverEl.style.display = "block";
        sidebarIconEl.style.display = "none";
      } else {
        sidebarCoverEl.style.display = "none";
        sidebarIconEl.style.display = "block";
      }
    }

    // 3. Project Manager Ribbon
    const pmActiveEl = document.getElementById("pmActiveProjectTitle");
    if (pmActiveEl) {
      pmActiveEl.innerText = curTitle;
      pmActiveEl.title = curTitle;
    }

    // 4. All 11 Narrative Module Header Badges
    document.querySelectorAll(".module-active-project-title").forEach(el => {
      el.innerText = curTitle;
    });

    document.querySelectorAll(".module-active-project-cover").forEach(el => {
      if (coverUrl) {
        el.src = coverUrl;
        el.style.display = "inline-block";
      } else {
        el.style.display = "none";
      }
    });

    document.querySelectorAll(".module-active-project-dot").forEach(el => {
      el.style.display = coverUrl ? "none" : "inline-block";
    });
  }

  function renderProjectsGrid(projects = allProjects) {
    const container = document.getElementById("projectsGridContainer");
    if (!container) return;

    const curBible = window.SeriesBible?.getCurrentBible ? window.SeriesBible.getCurrentBible() : null;
    const storedSlug = localStorage.getItem("comic_radar_active_project_slug");
    const activeSlug = curBible ? curBible.slug : (storedSlug || (projects[0]?.slug || "rewrite-the-gallows"));

    // Update Ribbon Counters
    const countEl = document.getElementById("pmTotalProjectsCount");
    if (countEl) countEl.innerText = projects.length;

    const tropeDepthEl = document.getElementById("pmTropeStackDepth");
    const activeProj = projects.find(p => p.slug === activeSlug) || projects[0];
    if (tropeDepthEl && activeProj) {
      tropeDepthEl.innerText = `${(activeProj.tropes || []).length} Tropes`;
    }

    if (projects.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: var(--text-muted);">
          No active projects. Click "Forge Project from Tropes ⚡" above to create your first series!
        </div>
      `;
      return;
    }

    container.innerHTML = projects.map(p => {
      const isActive = p.slug === activeSlug;
      const completed = p.modules_completed || 11;
      const total = p.total_modules || 11;
      const pct = Math.min(100, Math.round((completed / total) * 100));
      const formatLabel = p.format_profile?.label || "Manga Tankobon";
      const pipeStage = p.pipeline ? p.pipeline.current_stage : 5;
      const pipeStatus = p.pipeline ? p.pipeline.stage_status : "In Progress";
      const tropeBadges = (p.tropes || []).slice(0, 4).map(t => `
        <span class="tag-pill" style="background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); font-size: 0.70rem;">${t}</span>
      `).join("");

      return `
        <div class="glass-panel" style="padding: 22px; border-left: 3px solid ${isActive ? 'var(--neon-emerald)' : 'rgba(255,255,255,0.15)'}; display: flex; flex-direction: column; justify-content: space-between; position: relative;">
          <div>
            <!-- Active Badge & Format -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px;">
              <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span class="tag-pill" style="background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.68rem;">
                  ${formatLabel}
                </span>
                <span class="tag-pill" style="background: rgba(168, 85, 247, 0.12); color: #c084fc; border: 1px solid rgba(168, 85, 247, 0.3); font-size: 0.68rem; font-family: var(--font-mono);">
                  Stage 0${pipeStage} • ${pipeStatus}
                </span>
              </div>
              ${isActive ? `
                <span style="display: inline-flex; align-items: center; justify-content: center; height: 22px; box-sizing: border-box; padding: 0 8px; font-size: 0.68rem; font-weight: 600; border-radius: 6px; background: rgba(16, 185, 129, 0.15); color: var(--neon-emerald); border: 1px solid rgba(16, 185, 129, 0.35); text-transform: none; letter-spacing: normal; margin: 0; cursor: default;">
                  <span style="font-size: 0.55rem; line-height: 1; margin-right: 4px;">●</span> Active
                </span>
              ` : `
                <button class="btn-subtle" onclick="window.ProjectManager.setActiveProject('${p.slug}', false)" style="display: inline-flex; align-items: center; justify-content: center; height: 22px; box-sizing: border-box; padding: 0 8px; font-size: 0.68rem; font-weight: 600; border-radius: 6px; text-transform: none; letter-spacing: normal; margin: 0;">
                  Set Active
                </button>
              `}
            </div>

            <!-- Card Main Content (Cover Artwork + Details) -->
            <div style="display: flex; gap: 14px; margin-bottom: 12px; align-items: flex-start;">
              <!-- 2:3 Ratio Cover Art Slot -->
              <div style="position: relative; width: 60px; height: 86px; border-radius: 6px; overflow: hidden; background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.12); flex-shrink: 0; box-shadow: 0 4px 14px rgba(0,0,0,0.4); cursor: pointer;" onclick="window.ProjectManager.triggerProjectCoverUpload('${p.slug}')" title="Click to upload or change cover artwork">
                ${p.cover_image ? `
                  <img src="${p.cover_image}" alt="${p.title}" style="width: 100%; height: 100%; object-fit: cover;">
                  <div style="position: absolute; bottom: 0; left: 0; right: 0; background: rgba(0,0,0,0.75); text-align: center; padding: 2px 0; font-size: 0.55rem; color: #fff; font-family: var(--font-mono);">CHANGE</div>
                ` : `
                  <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; padding: 4px; box-sizing: border-box; text-align: center; border: 1px dashed rgba(168, 85, 247, 0.4);">
                    <i data-lucide="camera" style="width: 14px; height: 14px; color: #c084fc;"></i>
                    <span style="font-size: 0.55rem; color: var(--text-dim); font-family: var(--font-mono); line-height: 1;">UPLOAD COVER</span>
                  </div>
                `}
              </div>
              <div style="flex: 1; min-width: 0;">
                <!-- Title & Logline -->
                <h4 onclick="window.ProjectManager.openEditModal('${p.slug}')" style="font-size: 1.12rem; font-weight: 800; color: #fff; margin: 0 0 6px 0; line-height: 1.3; cursor: pointer; transition: color 0.15s ease;" onmouseover="this.style.color='var(--neon-cyan)'" onmouseout="this.style.color='#fff'" title="Click to edit project DNA & tropes">
                  ${p.title} <i data-lucide="pencil" style="width: 11px; height: 11px; vertical-align: middle; opacity: 0.5; margin-left: 4px;"></i>
                </h4>
                <p style="font-size: 0.81rem; color: var(--text-muted); line-height: 1.45; margin: 0 0 10px 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                  ${p.logline || "Narrative series architecture in development."}
                </p>
                <!-- Tropes -->
                <div style="display: flex; gap: 5px; flex-wrap: wrap;">
                  ${tropeBadges}
                  ${(p.tropes || []).length > 4 ? `<span style="font-size: 0.68rem; color: var(--text-dim); align-self: center;">+${p.tropes.length - 4} more</span>` : ''}
                </div>
              </div>
            </div>
          </div>

          <div>
            <!-- 11-Module Completion Progress Bar -->
            <div style="margin-bottom: 16px; background: rgba(0,0,0,0.3); padding: 8px 12px; border-radius: 6px;">
              <div style="display: flex; justify-content: space-between; font-size: 0.72rem; margin-bottom: 4px;">
                <span style="color: var(--text-dim);">Narrative Architecture</span>
                <strong style="color: ${pct === 100 ? 'var(--neon-emerald)' : 'var(--neon-cyan)'};">${completed}/${total} Modules (${pct}%)</strong>
              </div>
              <div style="width: 100%; height: 5px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden;">
                <div style="width: ${pct}%; height: 100%; background: ${pct === 100 ? 'var(--neon-emerald)' : 'var(--neon-cyan)'}; transition: width 0.4s ease;"></div>
              </div>
            </div>

            <!-- Card Actions -->
            <div style="display: flex; gap: 6px; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 12px;">
              <button class="btn-cyber" onclick="window.ProjectManager.setActiveProject('${p.slug}', true)" style="flex: 1; padding: 6px 10px; font-size: 0.78rem; background: rgba(0, 245, 212, 0.12); border-color: var(--neon-cyan); color: var(--neon-cyan);">
                <i data-lucide="folder-open" style="width: 13px; height: 13px;"></i>
                <span>Open Workspace</span>
              </button>
              <button class="btn-subtle" onclick="window.ProjectManager.openEditModal('${p.slug}')" title="Edit Project DNA & Tropes" style="padding: 6px 8px; color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.3);">
                <i data-lucide="edit-3" style="width: 13px; height: 13px;"></i>
              </button>
              <button class="btn-subtle" onclick="window.ProjectManager.cloneProject('${p.slug}')" title="Branch / Duplicate Project" style="padding: 6px 8px;">
                <i data-lucide="copy" style="width: 13px; height: 13px;"></i>
              </button>
              <button class="btn-subtle" onclick="window.ProjectManager.exportFullDossier('${p.slug}')" title="Export Full Master Dossier" style="padding: 6px 8px;">
                <i data-lucide="download" style="width: 13px; height: 13px;"></i>
              </button>
              ${p.slug !== 'rewrite-the-gallows' ? `
                <button class="btn-subtle" onclick="window.ProjectManager.deleteProject('${p.slug}')" title="Delete Project" style="padding: 6px 8px; color: #ef4444; border-color: rgba(239, 68, 68, 0.25);">
                  <i data-lucide="trash-2" style="width: 13px; height: 13px;"></i>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  // ==========================================
  // 3. SET ACTIVE PROJECT & GLOBAL SYNCHRONIZATION
  // ==========================================

  function setActiveProject(slug, navigateToDossier = false) {
    if (!slug) return;
    sessionStorage.setItem("comic_radar_project_opened", "true");
    localStorage.setItem("comic_radar_active_project_slug", slug);
    if (window.Navigation?.exitStandbyMode) {
      window.Navigation.exitStandbyMode(navigateToDossier ? "bible" : "market");
    }
    if (window.SeriesBible && typeof window.SeriesBible.loadSelectedBible === "function") {
      window.SeriesBible.loadSelectedBible(slug);
    }
    if (window.PipelineManager && typeof window.PipelineManager.loadActiveProjectPipeline === "function") {
      window.PipelineManager.loadActiveProjectPipeline(slug);
    }
    
    // Update local header & grid
    setTimeout(() => {
      renderProjectsGrid();
      updateHeaderActiveProject();
      renderStandbyRecentProjects();
    }, 150);

    const proj = allProjects.find(p => p.slug === slug);
    const title = proj ? proj.title : slug;
    window.showAppToast(`✓ Active project switched to: ${title}`, "info");

    if (navigateToDossier) {
      if (typeof window.switchView === "function") {
        window.switchView("view-concept-dossier", "Series Bible > Concept & Narrative Core");
      } else {
        openManagerView("view-concept-dossier");
      }
    }
  }

  function openManagerView(targetView = "view-project-manager") {
    if (typeof window.switchView === "function") {
      window.switchView(targetView, "Project Workspace > Management Hub");
      return;
    }
    const navLink = document.querySelector(`.nav-link[data-view="${targetView}"]`);
    if (navLink) {
      navLink.click();
    } else {
      // Direct fallback
      document.querySelectorAll(".view-panel").forEach(p => p.classList.remove("active"));
      const el = document.getElementById(targetView);
      if (el) el.classList.add("active");
    }
  }

  function openProject(slug, stage = "bible") {
    if (!slug) return;
    sessionStorage.setItem("comic_radar_project_opened", "true");
    localStorage.setItem("comic_radar_active_project_slug", slug);
    setActiveProject(slug, stage === "bible");
  }

  function closeProjectToStandby() {
    sessionStorage.removeItem("comic_radar_project_opened");
    localStorage.removeItem("comic_radar_active_project_slug");
    if (window.SeriesBible && typeof window.SeriesBible.clearActiveBible === "function") {
      window.SeriesBible.clearActiveBible();
    }
    updateHeaderActiveProject();
    if (window.Navigation?.enterStandbyMode) {
      window.Navigation.enterStandbyMode();
    }
    renderStandbyRecentProjects();
    window.showAppToast(`Radar Standby Mode: Ready`, "info");
  }

  function openAllProjectsModal() {
    if (window.Navigation?.exitStandbyMode) {
      window.Navigation.exitStandbyMode("market");
    }
    openManagerView("view-project-manager");
  }

  // ==========================================
  // 4. CLONE & DELETE ACTIONS
  // ==========================================

  async function cloneProject(slug) {
    if (!slug) return;
    window.showAppToast(`Duplicating project branch...`, "info");
    try {
      const res = await fetch("/api/series-bible/projects/clone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug })
      });
      const data = await res.json();
      if (data.success && data.project) {
        await loadProjectsList();
        setActiveProject(data.project.slug, false);
        window.showAppToast(`✓ Project branch created: ${data.project.title}`, "success");
      } else {
        window.showAppToast("Failed to duplicate: " + (data.error || "Unknown error"), "error");
      }
    } catch (err) {
      window.showAppToast("Error cloning project: " + err.message, "error");
    }
  }

  async function deleteProject(slug) {
    if (!slug || slug === "rewrite-the-gallows") {
      window.showAppToast("The benchmark flagship project cannot be deleted.", "warning");
      return;
    }

    const confirmed = await window.appConfirm({
      title: "Delete Series Project",
      message: `Are you sure you want to delete project '${slug}'? This action cannot be undone.`,
      confirmText: "Delete Project",
      cancelText: "Cancel",
      danger: true,
      icon: "trash-2"
    });
    if (!confirmed) return;

    try {
      const res = await fetch(`/api/series-bible/delete/${slug}`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        await loadProjectsList();
        setActiveProject("rewrite-the-gallows", false);
        window.showAppToast(`✓ Project deleted successfully.`, "info");
      } else {
        window.showAppToast("Error deleting project", "error");
      }
    } catch (err) {
      window.showAppToast("Error deleting project: " + err.message, "error");
    }
  }

  async function exportFullDossier(slug) {
    if (!slug) return;
    try {
      const res = await fetch(`/api/series-bible/get/${slug}`);
      const data = await res.json();
      if (data.success && data.bible) {
        const b = data.bible;
        
        const md = `# ${b.title}
*Master 11-Module Series Bible & Commercial Imprint Dossier*

## Commercial Logline
> ${b.logline}

## Narrative Premise
${b.premise}

## Setting & Atmosphere
${b.setting}

## Central Conflict & Stakes
${b.conflict}

## Core Tropes
${(b.tropes || []).map(t => `- ${t}`).join("\n")}

## Publishing Format & Corridors
- **Format:** ${b.format_profile?.label || "Manga Tankobon"} (${b.format_profile?.trim || '5" x 7.5"'})
- **Target Demographic:** ${b.demographics?.target_demographic || "General Readers"}
- **Tone Corridor:** ${b.demographics?.tone_corridor || "High-Stakes Dramatic Progression"}

---
*Exported from Imprint Studio • Comic Radar OS*
`;

        if (navigator.clipboard) {
          navigator.clipboard.writeText(md).then(() => {
            window.showAppToast("✓ Full Master Dossier copied to clipboard!", "success");
          });
        }
      }
    } catch (err) {
      window.showAppToast("Error exporting dossier: " + err.message, "error");
    }
  }

  // ==========================================
  // INITIALIZATION & REGISTRATION
  // ==========================================

  Object.assign(PM, {
    loadProjectsList,
    renderProjectsGrid,
    renderStandbyRecentProjects,
    openProject,
    closeProjectToStandby,
    openAllProjectsModal,
    setActiveProject,
    openManagerView,
    cloneProject,
    deleteProject,
    exportFullDossier,
    updateHeaderActiveProject,
    getAllProjects: () => allProjects,
    triggerActiveCoverUpload: (...args) => window.ProjectCovers?.triggerActiveCoverUpload(...args),
    triggerProjectCoverUpload: (...args) => window.ProjectCovers?.triggerProjectCoverUpload(...args),
    handleGlobalCoverFileSelected: (...args) => window.ProjectCovers?.handleGlobalCoverFileSelected(...args),
    handleModalCoverFileSelected: (...args) => window.ProjectCovers?.handleModalCoverFileSelected(...args),
    clearModalCover: (...args) => window.ProjectCovers?.clearModalCover(...args)
  });

  // Auto-init on page load
  document.addEventListener("DOMContentLoaded", () => {
    loadProjectsList();
  });

})(window);
