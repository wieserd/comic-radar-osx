/**
 * Series Project Manager - DNA Modal & Trope Architect (projectDnaModal.js)
 * Manages in-app project creation/editing modals, Trope Dictionary search,
 * autocomplete, and DNA persistence per ARCHITECTURE_STANDARDS.md.
 * Part of Project Manager module suite.
 * Strictly < 1,000 lines. All text strictly in English.
 */

(function (window) {
  "use strict";

  const PM = window.ProjectManager = window.ProjectManager || {};

  let dictionaryTropesCache = [];
  let currentSearchQuery = "";
  let searchDebounceTimer = null;
  let selectedTropes = ["Contract Marriage", "Villainess", "Slow Burn"];
  let currentEditingSlug = null;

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
    if (window.showAppToast) {
      window.showAppToast(`✓ Added trope: ${tropeName}`, "info");
    }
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
      if (window.showAppToast) {
        window.showAppToast(`✓ Trope "${name}" registered in Trope Dictionary & added to project!`, "success");
      }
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

  async function openCreateModal(isAIForged = true, initialData = null) {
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

    if (titleEl) titleEl.value = initialData?.title || "";
    if (loglineEl) loglineEl.value = initialData?.logline || "";
    if (autoForgeEl) autoForgeEl.checked = isAIForged;

    if (initialData?.format) {
      const formatEl = document.getElementById("modalProjectFormat");
      if (formatEl) {
        const fmt = String(initialData.format).toLowerCase();
        if (fmt.includes("manga")) formatEl.value = "manga";
        else if (fmt.includes("graphic novel")) formatEl.value = "graphic_novel";
        else if (fmt.includes("comic")) formatEl.value = "comic";
      }
    }

    if (initialData?.tags && Array.isArray(initialData.tags) && initialData.tags.length > 0) {
      selectedTropes = initialData.tags.slice(0, 5);
    } else {
      selectedTropes = ["Contract Marriage", "Villainess", "Slow Burn"];
    }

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

    const allProjects = PM.getAllProjects ? PM.getAllProjects() : [];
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
      if (window.showAppToast) {
        window.showAppToast(`Could not load project '${slug}' for editing.`, "error");
      }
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
      if (window.showAppToast) window.showAppToast("Please enter a project title.", "warning");
      if (titleEl) titleEl.focus();
      return;
    }

    if (selectedTropes.length === 0) {
      if (window.showAppToast) window.showAppToast("Please select at least one trope from the Trope Dictionary.", "warning");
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
      if (window.showAppToast) window.showAppToast(`Saving changes for "${title}"...`, "info");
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
          if (typeof PM.loadProjectsList === "function") {
            await PM.loadProjectsList();
          }
          if (window.SeriesBible && typeof window.SeriesBible.loadSelectedBible === "function") {
            if (window.SeriesBible.getCurrentSlug && window.SeriesBible.getCurrentSlug() === editingSlug) {
              window.SeriesBible.loadSelectedBible(editingSlug);
            }
          }
          if (typeof PM.updateHeaderActiveProject === "function") {
            PM.updateHeaderActiveProject();
          }
          if (window.showAppToast) window.showAppToast(`✓ Project DNA updated: ${title}`, "success");
        } else {
          if (window.showAppToast) window.showAppToast("Error saving project: " + (data.error || "Unknown error"), "error");
        }
      } catch (err) {
        if (window.showAppToast) window.showAppToast("Error saving project: " + err.message, "error");
      }
      return;
    }

    closeCreateModal();
    if (window.showAppToast) window.showAppToast(`⚡ Forging architecture for "${title}"...`, "info");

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
        closeCreateModal();
        const pendingCover = window.ProjectCovers?.getModalPendingCoverFile();
        if (pendingCover) {
          await window.ProjectCovers?.uploadProjectCover(data.project.slug, pendingCover);
        }
        if (typeof PM.loadProjectsList === "function") {
          await PM.loadProjectsList();
        }
        if (typeof PM.openProject === "function") {
          PM.openProject(data.project.slug, "bible");
        } else if (typeof PM.setActiveProject === "function") {
          PM.setActiveProject(data.project.slug, true);
        }
        if (window.showAppToast) window.showAppToast(`✓ Project "${data.project.title}" created with 11 narrative modules!`, "success");
      } else {
        if (window.showAppToast) window.showAppToast("Error creating project: " + (data.error || "Unknown error"), "error");
      }
    } catch (err) {
      if (window.showAppToast) window.showAppToast("Error creating project: " + err.message, "error");
    }
  }

  // Register on window.ProjectManager
  Object.assign(PM, {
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
    loadDictionaryTropes
  });

})(window);
