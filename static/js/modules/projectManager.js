/**
 * Comic Radar OS - Series Project Manager (projectManager.js)
 * Manages project creation, branching/cloning, active workspace state,
 * in-app modal DNA forge, and non-blocking toast notifications.
 * Strictly < 1,000 lines.
 */

(function (window) {
  "use strict";

  const PM = window.ProjectManager = window.ProjectManager || {};

  const PRESET_TROPES = [
    "Contract Marriage", "Villainess", "Reincarnation", "Slow Burn",
    "Enemies to Lovers", "Progression LitRPG", "Dungeon Break", "Dark Fantasy",
    "Rivalry", "Hidden Identity", "Secret Royal", "Found Family", "Revenge", "Time Loop"
  ];

  let selectedTropes = ["Contract Marriage", "Villainess", "Slow Burn"];
  let allProjects = [];
  let currentEditingSlug = null;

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
        updateSidebarProjectCount(data.bibles.length);
        updateHeaderActiveProject();
      }
    } catch (err) {
      console.error("Error loading projects list:", err);
    }
  }

  function updateSidebarProjectCount(count) {
    const badge = document.getElementById("sidebarProjectCount");
    if (badge) badge.innerText = count || 1;
  }

  function updateHeaderActiveProject() {
    const curBible = window.SeriesBible?.getCurrentBible ? window.SeriesBible.getCurrentBible() : null;
    const storedSlug = localStorage.getItem("comic_radar_active_project_slug");
    const matchedProject = storedSlug ? allProjects.find(p => p.slug === storedSlug) : null;
    const activeProject = curBible || matchedProject || allProjects[0];
    const curTitle = activeProject ? activeProject.title : "Rewrite the Gallows";
    const coverUrl = activeProject ? (activeProject.cover_image || "") : "";
    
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
      const tropeBadges = (p.tropes || []).slice(0, 4).map(t => `
        <span class="tag-pill" style="background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); font-size: 0.70rem;">${t}</span>
      `).join("");

      return `
        <div class="glass-panel" style="padding: 22px; border-left: 3px solid ${isActive ? 'var(--neon-emerald)' : 'rgba(255,255,255,0.15)'}; display: flex; flex-direction: column; justify-content: space-between; position: relative;">
          <div>
            <!-- Active Badge & Format -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; gap: 8px;">
              <span class="tag-pill" style="background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.68rem;">
                ${formatLabel}
              </span>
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
    localStorage.setItem("comic_radar_active_project_slug", slug);
    if (window.SeriesBible && typeof window.SeriesBible.loadSelectedBible === "function") {
      window.SeriesBible.loadSelectedBible(slug);
    }
    
    // Update local header & grid
    setTimeout(() => {
      renderProjectsGrid();
      updateHeaderActiveProject();
    }, 150);

    const proj = allProjects.find(p => p.slug === slug);
    const title = proj ? proj.title : slug;
    window.showAppToast(`✓ Active project switched to: ${title}`, "info");

    if (navigateToDossier) {
      openManagerView("view-concept-dossier");
    }
  }

  function openManagerView(targetView = "view-project-manager") {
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

  // ==========================================
  // 4. IN-APP MODAL: CONNECTED TROPE ARCHITECT
  // ==========================================

  let dictionaryTropesCache = [];
  let currentSearchQuery = "";
  let searchDebounceTimer = null;

  async function loadDictionaryTropes() {
    try {
      const res = await fetch("/api/trope-dictionary");
      const data = await res.json();
      if (data && Array.isArray(data.matches)) {
        dictionaryTropesCache = data.matches;
      }
    } catch (err) {
      console.warn("Could not preload Trope Dictionary:", err);
    }
  }

  function renderSelectedTropeBadges() {
    const container = document.getElementById("modalSelectedTropesContainer");
    const countEl = document.getElementById("modalSelectedTropeCount");
    if (!container) return;

    if (countEl) {
      countEl.innerText = `${selectedTropes.length} Tropes Selected`;
    }

    if (selectedTropes.length === 0) {
      container.innerHTML = `
        <span style="font-size: 0.78rem; color: var(--text-dim); font-style: italic;">
          No tropes selected yet. Search the Trope Dictionary or choose below to define your narrative DNA.
        </span>
      `;
      return;
    }

    container.innerHTML = selectedTropes.map(t => `
      <span class="tag-pill" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); font-size: 0.76rem; font-family: var(--font-mono); display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border: 1px solid rgba(255, 190, 11, 0.35);">
        <span>${t}</span>
        <button type="button" onclick="window.ProjectManager.removeSelectedTrope('${t.replace(/'/g, "\\'")}')" style="background: transparent; border: none; color: #ef4444; cursor: pointer; padding: 0; font-size: 0.8rem; line-height: 1;" title="Remove Trope">✕</button>
      </span>
    `).join("");
  }

  function renderPopularTropeChips() {
    const container = document.getElementById("modalTropeChipsContainer");
    if (!container) return;

    const popular = dictionaryTropesCache.length > 0
      ? dictionaryTropesCache.slice(0, 16)
      : [
          { trope_name: "Contract Marriage" },
          { trope_name: "Villainess" },
          { trope_name: "Reincarnation" },
          { trope_name: "Slow Burn" },
          { trope_name: "Enemies to Lovers" },
          { trope_name: "Progression LitRPG" },
          { trope_name: "Dungeon Break" },
          { trope_name: "Dark Fantasy" },
          { trope_name: "Rivalry" },
          { trope_name: "Hidden Identity" },
          { trope_name: "Secret Royal" },
          { trope_name: "Found Family" }
        ];

    container.innerHTML = popular.map(p => {
      const name = p.trope_name;
      const isSel = selectedTropes.includes(name);
      return `
        <button type="button" onclick="window.ProjectManager.toggleTropeChip('${name.replace(/'/g, "\\'")}')" style="
          background: ${isSel ? 'rgba(0, 245, 212, 0.2)' : 'rgba(0, 0, 0, 0.35)'};
          color: ${isSel ? 'var(--neon-cyan)' : 'var(--text-muted)'};
          border: 1px solid ${isSel ? 'var(--neon-cyan)' : 'rgba(255,255,255,0.1)'};
          padding: 3px 9px;
          border-radius: 16px;
          font-size: 0.72rem;
          font-family: var(--font-mono);
          cursor: pointer;
          transition: all 0.2s ease;
        ">
          ${isSel ? '✓ ' : '+ '}${name}
        </button>
      `;
    }).join("");
  }

  function toggleTropeChip(tropeName) {
    if (selectedTropes.includes(tropeName)) {
      selectedTropes = selectedTropes.filter(t => t !== tropeName);
    } else {
      selectedTropes.push(tropeName);
    }
    renderSelectedTropeBadges();
    renderPopularTropeChips();
  }

  function removeSelectedTrope(tropeName) {
    selectedTropes = selectedTropes.filter(t => t !== tropeName);
    renderSelectedTropeBadges();
    renderPopularTropeChips();
  }

  function selectTropeFromDictionary(tropeName) {
    if (!selectedTropes.includes(tropeName)) {
      selectedTropes.push(tropeName);
    }
    clearTropeSearch();
    renderSelectedTropeBadges();
    renderPopularTropeChips();
    window.showAppToast(`✓ Added trope: ${tropeName}`, "info");
  }

  async function searchTropeDictionary(query) {
    const dropdown = document.getElementById("modalTropeAutocomplete");
    const clearBtn = document.getElementById("modalClearTropeSearchBtn");
    if (!dropdown) return;

    currentSearchQuery = (query || "").trim();
    if (!currentSearchQuery) {
      dropdown.style.display = "none";
      if (clearBtn) clearBtn.style.display = "none";
      return;
    }

    if (clearBtn) clearBtn.style.display = "block";
    dropdown.style.display = "block";

    try {
      const res = await fetch(`/api/trope-dictionary?q=${encodeURIComponent(currentSearchQuery)}`);
      const data = await res.json();
      const matches = data.matches || [];

      if (matches.length > 0) {
        dropdown.innerHTML = matches.slice(0, 6).map(m => {
          const isAlreadySelected = selectedTropes.includes(m.trope_name);
          return `
            <div onclick="window.ProjectManager.selectTropeFromDictionary('${m.trope_name.replace(/'/g, "\\'")}')" style="
              padding: 8px 10px;
              border-radius: 6px;
              cursor: pointer;
              transition: background 0.15s ease;
              display: flex;
              justify-content: space-between;
              align-items: center;
              border-bottom: 1px solid rgba(255, 255, 255, 0.05);
            " onmouseover="this.style.background='rgba(0, 245, 212, 0.1)'" onmouseout="this.style.background='transparent'">
              <div>
                <strong style="color: #fff; font-size: 0.84rem; display: block;">${m.trope_name}</strong>
                <span style="font-size: 0.72rem; color: var(--text-dim);">${m.description ? m.description.slice(0, 68) + '...' : (m.narrative_role || 'Commercial Trope')}</span>
              </div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <span class="tag-pill" style="font-size: 0.65rem; background: rgba(168, 85, 247, 0.15); color: #c084fc;">${m.category || 'Trope'}</span>
                ${isAlreadySelected ? '<span style="color: var(--neon-emerald); font-size: 0.76rem;">✓ Added</span>' : '<button class="btn-subtle" style="padding: 2px 6px; font-size: 0.68rem;">+ Select</button>'}
              </div>
            </div>
          `;
        }).join("");
      } else {
        const safeQuery = currentSearchQuery.replace(/"/g, '&quot;');
        dropdown.innerHTML = `
          <div style="padding: 14px 12px; text-align: center;">
            <div style="color: var(--neon-gold); font-size: 0.82rem; font-weight: 700; margin-bottom: 5px;">
              ⚠️ Trope "${safeQuery}" not found in Trope Dictionary
            </div>
            <p style="font-size: 0.74rem; color: var(--text-muted); line-height: 1.4; margin: 0 0 10px 0;">
              To ensure data continuity, all project tropes must exist in the Trope Dictionary with full reader appeal and narrative mechanics.
            </p>
            <button type="button" class="btn-cyber" onclick="window.ProjectManager.launchTropeEditorForUnknown('${safeQuery.replace(/'/g, "\\'")}')" style="font-size: 0.76rem; padding: 5px 12px; background: rgba(255, 190, 11, 0.15); border-color: var(--neon-gold); color: var(--neon-gold);">
              <i data-lucide="plus-circle" style="width: 12px; height: 12px;"></i>
              <span>+ Add to Trope Dictionary</span>
            </button>
          </div>
        `;
        if (window.lucide) window.lucide.createIcons();
      }
    } catch (err) {
      dropdown.innerHTML = `<div style="padding: 10px; color: #ef4444; font-size: 0.76rem;">Error querying Trope Dictionary: ${err.message}</div>`;
    }
  }

  function clearTropeSearch() {
    const input = document.getElementById("modalTropeSearchInput");
    const dropdown = document.getElementById("modalTropeAutocomplete");
    const clearBtn = document.getElementById("modalClearTropeSearchBtn");
    if (input) input.value = "";
    if (dropdown) dropdown.style.display = "none";
    if (clearBtn) clearBtn.style.display = "none";
    currentSearchQuery = "";
  }

  function launchTropeEditorForUnknown(term) {
    clearTropeSearch();
    const modal = document.getElementById("projectCreateModal");
    if (modal) modal.style.display = "none";

    window._tropeEditorReturnToModal = function (savedTrope) {
      if (modal) modal.style.display = "flex";
      const name = savedTrope.trope_name || term;
      if (!selectedTropes.includes(name)) {
        selectedTropes.push(name);
      }
      loadDictionaryTropes().then(() => {
        renderSelectedTropeBadges();
        renderPopularTropeChips();
      });
      window.showAppToast(`✓ Trope "${name}" registered in Trope Dictionary & added to project!`, "success");
    };

    if (typeof window.openTropeEditor === "function") {
      window.openTropeEditor(null, term);
    } else {
      alert("Trope Editor module not ready.");
    }
  }

  function initTropeSearchListeners() {
    const searchInput = document.getElementById("modalTropeSearchInput");
    if (searchInput && !searchInput.dataset.hasListener) {
      searchInput.dataset.hasListener = "true";
      searchInput.addEventListener("input", (e) => {
        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
          searchTropeDictionary(e.target.value);
        }, 220);
      });
      document.addEventListener("click", (e) => {
        const dropdown = document.getElementById("modalTropeAutocomplete");
        if (dropdown && !dropdown.contains(e.target) && e.target !== searchInput) {
          dropdown.style.display = "none";
        }
      });
    }
  }

  async function openCreateModal(isAIForged = true) {
    currentEditingSlug = null;
    const modal = document.getElementById("projectCreateModal");
    if (!modal) return;
    modal.style.display = "flex";

    const badgeText = document.getElementById("modalForgeModeText");
    const badgeIcon = document.getElementById("modalForgeModeIcon");
    const headerTitle = document.getElementById("modalForgeHeaderTitle");
    const subtitle = document.getElementById("modalForgeHeaderSubtitle");
    const autoForgeContainer = document.getElementById("modalAutoForgeContainer");
    const submitText = document.getElementById("modalForgeSubmitText");
    const submitIcon = document.getElementById("modalForgeSubmitIcon");

    if (badgeText) badgeText.innerText = "PROJECT ARCHITECT & DNA FORGE";
    if (badgeIcon) badgeIcon.setAttribute("data-lucide", "sparkles");
    if (headerTitle) headerTitle.innerText = "Forge New Series Project";
    if (subtitle) subtitle.innerText = "Create a unified workspace spanning all 11 narrative modules and commercial publishing specs.";
    if (autoForgeContainer) autoForgeContainer.style.display = "flex";
    if (submitText) submitText.innerText = "Forge Project Architecture 🚀";
    if (submitIcon) submitIcon.setAttribute("data-lucide", "wand-2");

    const titleEl = document.getElementById("modalProjectTitle");
    const loglineEl = document.getElementById("modalProjectLogline");
    const autoForgeEl = document.getElementById("modalAutoForgeAll");

    if (titleEl) titleEl.value = "";
    if (loglineEl) loglineEl.value = "";
    if (autoForgeEl) autoForgeEl.checked = isAIForged;

    selectedTropes = ["Contract Marriage", "Villainess", "Slow Burn"];

    clearTropeSearch();
    window.ProjectCovers?.resetModalCoverUI();
    await loadDictionaryTropes();
    renderSelectedTropeBadges();
    renderPopularTropeChips();
    initTropeSearchListeners();

    if (window.lucide) window.lucide.createIcons();
    if (titleEl) titleEl.focus();
  }

  async function openEditModal(slug) {
    if (!slug) return;
    currentEditingSlug = slug;

    let proj = allProjects.find(p => p.slug === slug);
    if (!proj) {
      try {
        const res = await fetch(`/api/series-bible/get/${slug}`);
        const data = await res.json();
        if (data.success && data.bible) {
          proj = data.bible;
        }
      } catch (err) {
        console.warn("Could not fetch project for editing:", err);
      }
    }
    if (!proj) {
      window.showAppToast(`Could not load project '${slug}' for editing.`, "error");
      return;
    }

    const modal = document.getElementById("projectCreateModal");
    if (!modal) return;
    modal.style.display = "flex";

    const badgeText = document.getElementById("modalForgeModeText");
    const badgeIcon = document.getElementById("modalForgeModeIcon");
    const headerTitle = document.getElementById("modalForgeHeaderTitle");
    const subtitle = document.getElementById("modalForgeHeaderSubtitle");
    const autoForgeContainer = document.getElementById("modalAutoForgeContainer");
    const submitText = document.getElementById("modalForgeSubmitText");
    const submitIcon = document.getElementById("modalForgeSubmitIcon");

    if (badgeText) badgeText.innerText = "PROJECT DNA EDITOR";
    if (badgeIcon) badgeIcon.setAttribute("data-lucide", "edit-3");
    if (headerTitle) headerTitle.innerText = `Edit Project DNA • ${proj.title}`;
    if (subtitle) subtitle.innerText = "Modify narrative title, commercial logline, target format, and active trope DNA.";
    if (autoForgeContainer) autoForgeContainer.style.display = "none";
    if (submitText) submitText.innerText = "Save Project Changes ✓";
    if (submitIcon) submitIcon.setAttribute("data-lucide", "check-circle");

    const titleEl = document.getElementById("modalProjectTitle");
    const loglineEl = document.getElementById("modalProjectLogline");
    const formatEl = document.getElementById("modalProjectFormat");
    const toneEl = document.getElementById("modalProjectTone");

    if (titleEl) titleEl.value = proj.title || "";
    if (loglineEl) loglineEl.value = proj.logline || proj.premise || "";
    if (formatEl && proj.format_profile) {
      const lbl = (proj.format_profile.label || "").toLowerCase();
      if (lbl.includes("webtoon")) formatEl.value = "webtoon";
      else if (lbl.includes("graphic")) formatEl.value = "graphic-novel";
      else if (lbl.includes("light")) formatEl.value = "light-novel";
      else formatEl.value = "tankobon";
    }
    if (toneEl && proj.demographics && proj.demographics.tone_corridor) {
      toneEl.value = proj.demographics.tone_corridor;
    }

    selectedTropes = Array.isArray(proj.tropes) ? [...proj.tropes] : [];

    clearTropeSearch();
    window.ProjectCovers?.setModalCoverUI(proj.cover_image || "");
    await loadDictionaryTropes();
    renderSelectedTropeBadges();
    renderPopularTropeChips();
    initTropeSearchListeners();

    if (window.lucide) window.lucide.createIcons();
    if (titleEl) titleEl.focus();
  }

  function closeCreateModal() {
    const modal = document.getElementById("projectCreateModal");
    if (modal) modal.style.display = "none";
    currentEditingSlug = null;
    clearTropeSearch();
  }

  async function submitCreateProject() {
    const titleEl = document.getElementById("modalProjectTitle");
    const loglineEl = document.getElementById("modalProjectLogline");
    const formatEl = document.getElementById("modalProjectFormat");
    const toneEl = document.getElementById("modalProjectTone");
    const autoForgeEl = document.getElementById("modalAutoForgeAll");

    const title = titleEl ? titleEl.value.trim() : "";
    if (!title) {
      window.showAppToast("Please enter a project title.", "warning");
      if (titleEl) titleEl.focus();
      return;
    }

    if (selectedTropes.length === 0) {
      window.showAppToast("Please select at least one trope from the Trope Dictionary.", "warning");
      const searchInput = document.getElementById("modalTropeSearchInput");
      if (searchInput) searchInput.focus();
      return;
    }

    const logline = loglineEl ? loglineEl.value.trim() : "";
    const formatVal = formatEl ? formatEl.value : "tankobon";
    const tone = toneEl ? toneEl.value : "Commercial High-Engagement";
    const autoForge = autoForgeEl ? autoForgeEl.checked : true;

    const formatProfiles = {
      tankobon: { label: "Manga Tankobon (Softcover)", trim: '5" x 7.5" Tankobon Trim', pages: "192–208 Pages", price: "$12.99 – $14.99" },
      webtoon: { label: "Webtoon Vertical Scroll", trim: "800px Vertical Scroll", pages: "60–75 Panels / Ep", price: "Free-to-Read / Coins" },
      "graphic-novel": { label: "US Graphic Novel", trim: '6.625" x 10.25" Standard', pages: "128–160 Pages", price: "$16.99 – $19.99" },
      "light-novel": { label: "Light Novel", trim: '5.5" x 8.5" Trade', pages: "240–280 Pages", price: "$13.99 – $15.99" }
    };

    if (currentEditingSlug) {
      // EDIT MODE SAVE
      const editingSlug = currentEditingSlug;
      closeCreateModal();
      window.showAppToast(`Saving changes for "${title}"...`, "info");
      try {
        const res = await fetch("/api/series-bible/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: editingSlug,
            title,
            logline,
            premise: logline,
            tropes: selectedTropes,
            format_profile: formatProfiles[formatVal] || formatProfiles.tankobon,
            demographics: { tone_corridor: tone }
          })
        });
        const data = await res.json();
        if (data.success && data.bible) {
          const pendingCover = window.ProjectCovers?.getModalPendingCoverFile();
          const coverCleared = window.ProjectCovers?.isModalCoverCleared();
          if (pendingCover) {
            await window.ProjectCovers?.uploadProjectCover(editingSlug, pendingCover);
          } else if (coverCleared) {
            await window.ProjectCovers?.removeProjectCover(editingSlug);
          }
          await loadProjectsList();
          if (window.SeriesBible && typeof window.SeriesBible.loadSelectedBible === "function") {
            if (window.SeriesBible.getCurrentSlug && window.SeriesBible.getCurrentSlug() === editingSlug) {
              window.SeriesBible.loadSelectedBible(editingSlug);
            }
          }
          updateHeaderActiveProject();
          window.showAppToast(`✓ Project DNA updated: ${title}`, "success");
        } else {
          window.showAppToast("Error saving project: " + (data.error || "Unknown error"), "error");
        }
      } catch (err) {
        window.showAppToast("Error saving project: " + err.message, "error");
      }
      return;
    }

    closeCreateModal();
    window.showAppToast(`⚡ Forging architecture for "${title}"...`, "info");

    try {
      const res = await fetch("/api/series-bible/projects/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          logline,
          tropes: selectedTropes,
          format_profile: formatProfiles[formatVal] || formatProfiles.tankobon,
          tone,
          auto_forge: autoForge
        })
      });

      const data = await res.json();
      if (data.success && data.project) {
        const pendingCover = window.ProjectCovers?.getModalPendingCoverFile();
        if (pendingCover) {
          await window.ProjectCovers?.uploadProjectCover(data.project.slug, pendingCover);
        }
        await loadProjectsList();
        setActiveProject(data.project.slug, true);
        window.showAppToast(`✓ Project "${data.project.title}" created with 11 narrative modules!`, "success");
      } else {
        window.showAppToast("Error creating project: " + (data.error || "Unknown error"), "error");
      }
    } catch (err) {
      window.showAppToast("Error creating project: " + err.message, "error");
    }
  }

  // ==========================================
  // 5. CLONE & DELETE ACTIONS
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
        const mod = b.module_data || {};
        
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
    setActiveProject,
    openManagerView,
    openCreateModal,
    openEditModal,
    closeCreateModal,
    toggleTropeChip,
    renderSelectedTropeBadges,
    renderPopularTropeChips,
    selectTropeFromDictionary,
    removeSelectedTrope,
    searchTropeDictionary,
    clearTropeSearch,
    launchTropeEditorForUnknown,
    submitCreateProject,
    cloneProject,
    deleteProject,
    exportFullDossier,
    updateHeaderActiveProject,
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
