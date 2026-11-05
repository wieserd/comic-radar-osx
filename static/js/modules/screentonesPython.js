/**
 * Comic Radar OS - Screentones (Python Created) Controller
 * static/js/modules/screentonesPython.js
 * 
 * Manages:
 * 1. 36 Core Manga Archetypes + User-Saved Custom Presets
 * 2. Real-time tag filtering & tag cloud
 * 3. Card-level tag editing & database updates
 * 4. 1-click downloads & opening back in Live Studio
 */

window.ScreentonesPython = (function () {
  let patterns = [];
  let presets = [];
  let activeCategory = "all";
  let activeTag = "";
  let searchQuery = "";

  async function initView() {
    await Promise.all([
      loadLibrary(),
      loadTags()
    ]);
  }

  async function loadLibrary() {
    const grid = document.getElementById("pythonPatternsGrid");
    const countBadge = document.getElementById("pythonCatalogBadgeCount");

    try {
      const [catRes, presetRes] = await Promise.all([
        fetch("/api/creative-assets/screentones"),
        fetch("/api/creative-assets/presets")
      ]);

      if (catRes.ok) {
        const catData = await catRes.json();
        patterns = catData.patterns || [];
      }
      if (presetRes.ok) {
        const presetData = await presetRes.json();
        presets = presetData.presets || [];
      }

      if (countBadge) {
        countBadge.textContent = `${patterns.length} Core Archetypes + ${presets.length} Custom Presets`;
      }

      renderGrid();
    } catch (err) {
      console.error("[ScreentonesPython] Failed to load library:", err);
      if (grid) {
        grid.innerHTML = `
          <div style="color: #ff5757; padding: 30px; text-align: center; grid-column: 1 / -1;">
            Failed to load Python screentone library: ${err.message}
          </div>
        `;
      }
    }
  }

  async function loadTags() {
    const cloud = document.getElementById("pythonTagCloud");
    if (!cloud) return;

    try {
      const res = await fetch("/api/creative-assets/tags");
      if (!res.ok) return;
      const data = await res.json();
      const tags = data.tags || [];

      cloud.innerHTML = tags.map(t => `
        <span onclick="window.ScreentonesPython.filterTag('${t.tag}')"
              class="badge-tech ${activeTag === t.tag ? 'active' : ''}"
              style="cursor: pointer; font-size: 0.70rem; padding: 2px 7px; ${activeTag === t.tag ? 'background: #00d2ff; color: #05070f;' : ''}">
          #${t.tag} (${t.count})
        </span>
      `).join("");
    } catch (err) {
      console.warn("[ScreentonesPython] Failed to load tags:", err);
    }
  }

  function renderGrid() {
    const grid = document.getElementById("pythonPatternsGrid");
    if (!grid) return;

    let items = [];

    // 1. Core Patterns
    if (activeCategory !== "custom_presets") {
      for (const p of patterns) {
        const fam = p.family || "Basic Tone";
        const isSfx = fam === "Procedural Geometry" || fam === "Compound FX" || fam === "Dynamic FX";
        const cat = isSfx ? "manga_sfx" : "basic_tone";

        if (activeCategory !== "all" && activeCategory !== cat) continue;

        // Tags
        const tags = [fam.toLowerCase().replace(/\s+/g, "-")];
        if (p.id.includes("dot")) tags.push("halftone");
        if (p.id.includes("kakeami") || p.id.includes("hatch")) tags.push("kakeami", "shadow");
        if (p.id.includes("lightning")) tags.push("lightning", "action", "shonen");
        if (p.id.includes("voronoi")) tags.push("shatter", "glass");
        if (p.id.includes("starburst")) tags.push("starburst", "impact");
        if (p.id.includes("smoke")) tags.push("smoke", "organic");
        if (p.id.includes("aura")) tags.push("aura", "shonen");
        if (p.id.includes("scales") || p.id.includes("cells")) tags.push("organic");

        // Filter tag
        if (activeTag && !tags.includes(activeTag)) continue;

        // Search query
        if (searchQuery) {
          const match = `${p.name} ${p.japanese_name || ''} ${p.description || ''} ${tags.join(' ')}`.toLowerCase();
          if (!match.includes(searchQuery)) continue;
        }

        items.push({
          id: p.id,
          name: p.name,
          japanese_name: p.japanese_name,
          family: fam,
          category: cat,
          description: p.description,
          tags: tags,
          preview_url: `/static/assets/screentones/screentone_${p.id}_transparent.png?v=20261105b`,
          download_2300: `/api/creative-assets/screentones/download/${p.id}?size=2300`,
          download_512: `/api/creative-assets/screentones/download/${p.id}?size=512`,
          download_svg: `/api/creative-assets/screentones/download-svg/${p.id}`,
          is_custom: false
        });
      }
    }

    // 2. User Presets
    if (activeCategory === "all" || activeCategory === "custom_presets") {
      for (const cp of presets) {
        if (activeCategory === "custom_presets" || activeCategory === "all") {
          const cpTags = cp.tag_list || [];
          if (activeTag && !cpTags.includes(activeTag)) continue;

          if (searchQuery) {
            const match = `${cp.name} ${cp.notes || ''} ${cpTags.join(' ')}`.toLowerCase();
            if (!match.includes(searchQuery)) continue;
          }

          items.push({
            id: cp.id,
            name: cp.name,
            japanese_name: "カスタム (Custom)",
            family: "Custom Presets",
            category: cp.category,
            description: cp.notes || "User-customized screentone preset.",
            tags: cpTags,
            preview_url: cp.preview_data_uri || "/static/assets/screentones/screentone_dot_screen_45_transparent.png",
            download_2300: `/api/creative-assets/screentones/download/${cp.pattern_id}?density=${cp.density}&frequency=${cp.frequency}&size=2300`,
            download_512: `/api/creative-assets/screentones/download/${cp.pattern_id}?density=${cp.density}&frequency=${cp.frequency}&size=512`,
            download_svg: `/api/creative-assets/screentones/download-svg/${cp.pattern_id}?density=${cp.density}&frequency=${cp.frequency}`,
            is_custom: true,
            preset_raw: cp
          });
        }
      }
    }

    if (!items.length) {
      grid.innerHTML = `
        <div style="color: var(--text-dim); padding: 40px; text-align: center; grid-column: 1 / -1;">
          No screentones match the active filter or search query.
        </div>
      `;
      return;
    }

    grid.innerHTML = items.map(item => `
      <div class="glass-panel" style="padding: 14px; border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; justify-content: space-between; background: rgba(11, 17, 32, 0.65);">
        <div>
          <!-- Thumbnail Repeat Box -->
          <div style="width: 100%; height: 140px; border-radius: 6px; overflow: hidden; margin-bottom: 10px; background-color: #ffffff; background-image: url('${item.preview_url}'); background-repeat: repeat; background-size: 70px 70px; border: 1px solid rgba(0,0,0,0.18); box-shadow: inset 0 0 10px rgba(0,0,0,0.08); cursor: pointer;"
               onclick="window.ScreentonesPython.openInLiveStudio('${item.id}')"
               title="Click to open in Live Studio">
          </div>

          <!-- Titles & Japanese Name -->
          <div style="margin-bottom: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 4px;">
              <h4 style="margin: 0; font-size: 0.88rem; font-weight: 700; color: #fff; line-height: 1.2;">${item.name}</h4>
              <span class="badge-tech" style="font-size: 0.62rem; white-space: nowrap; ${item.is_custom ? 'background: rgba(0, 245, 155, 0.15); color: #00f59b;' : ''}">
                ${item.is_custom ? 'User Preset' : item.family}
              </span>
            </div>
            ${item.japanese_name ? `<span style="font-size: 0.72rem; color: #c084fc; font-family: var(--font-mono);">${item.japanese_name}</span>` : ''}
          </div>

          <!-- Description -->
          <p style="font-size: 0.73rem; color: var(--text-dim); line-height: 1.35; margin: 0 0 8px 0;">
            ${item.description}
          </p>

          <!-- Tag Pills -->
          <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 10px;">
            ${item.tags.map(t => `
              <span onclick="window.ScreentonesPython.filterTag('${t}')" style="font-size: 0.62rem; padding: 1px 5px; border-radius: 3px; background: rgba(255,255,255,0.06); color: var(--neon-cyan); cursor: pointer;">#${t}</span>
            `).join("")}
            ${item.is_custom ? `
              <button onclick="window.ScreentonesPython.openTagModal('${item.id}', '${item.tags.join(',')}')" class="btn-subtle" style="padding: 1px 4px; font-size: 0.60rem;">+ tag</button>
            ` : ''}
          </div>
        </div>

        <!-- Quick Actions & Downloads -->
        <div>
          <button type="button" onclick="window.ScreentoneSearch?.applyToPanel('${item.preview_url}', 'screentone'); if (typeof showAppToast === 'function') showAppToast('Applied to Manga Sandbox!', 'info');" class="btn-cyber" style="width: 100%; font-size: 0.70rem; padding: 4px 6px; justify-content: center; margin-bottom: 6px;" title="Apply this pattern to active panel in Manga Sandbox">
            <i data-lucide="layers" style="width: 11px; height: 11px; margin-right: 4px;"></i>
            <span>Apply to Manga Sandbox</span>
          </button>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 6px;">
            <a href="${item.download_2300}" download class="btn-cyber" style="justify-content: center; font-size: 0.70rem; padding: 5px 8px;" title="Full Print Sheet (2300×2300px @ 300 DPI)">
              <i data-lucide="download" style="width: 12px; height: 12px;"></i>
              <span>2300px</span>
            </a>
            <a href="${item.download_512}" download class="btn-subtle" style="justify-content: center; font-size: 0.70rem; padding: 5px 8px;" title="Brush Tile (512×512px)">
              <i data-lucide="grid" style="width: 12px; height: 12px;"></i>
              <span>Tile 512px</span>
            </a>
          </div>

          <div style="display: grid; grid-template-columns: 1fr auto; gap: 6px;">
            <a href="${item.download_svg}" download class="btn-subtle" style="justify-content: center; font-size: 0.70rem; padding: 4px 6px; color: var(--neon-cyan);" title="Scalable Vector SVG">
              <i data-lucide="shapes" style="width: 11px; height: 11px;"></i>
              <span>Vector SVG</span>
            </a>
            <button onclick="window.ScreentonesPython.openInLiveStudio('${item.id}')" class="btn-subtle" style="font-size: 0.70rem; padding: 4px 8px;" title="Open in Live Creator">
              <i data-lucide="sliders" style="width: 11px; height: 11px;"></i>
              <span>Edit</span>
            </button>
            ${item.is_custom ? `
              <button onclick="window.ScreentonesPython.deletePreset('${item.id}')" class="btn-subtle" style="color: #ff5757; padding: 4px 6px;" title="Delete Preset">✕</button>
            ` : ''}
          </div>
        </div>
      </div>
    `).join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function filterCategory(cat) {
    activeCategory = cat;
    const pills = document.querySelectorAll("#pythonCategoryPills button");
    pills.forEach((p, idx) => {
      const cats = ["all", "basic_tone", "manga_sfx", "custom_presets"];
      p.classList.toggle("active", cats[idx] === cat);
    });
    renderGrid();
  }

  function filterTag(tag) {
    activeTag = activeTag === tag ? "" : tag;
    loadTags();
    renderGrid();
  }

  function clearTagFilter() {
    activeTag = "";
    loadTags();
    renderGrid();
  }

  function onSearchInput(val) {
    searchQuery = (val || "").trim().toLowerCase();
    renderGrid();
  }

  function openTagModal(presetId, currentTags) {
    const modal = document.getElementById("modalEditPythonTags");
    const idInput = document.getElementById("editTagPresetId");
    const tagInput = document.getElementById("editTagInput");
    if (!modal) return;
    if (idInput) idInput.value = presetId;
    if (tagInput) tagInput.value = currentTags || "";
    modal.style.display = "flex";
  }

  function closeTagModal() {
    const modal = document.getElementById("modalEditPythonTags");
    if (modal) modal.style.display = "none";
  }

  async function saveTags() {
    const presetId = document.getElementById("editTagPresetId")?.value;
    const tags = document.getElementById("editTagInput")?.value || "";
    if (!presetId) return;

    try {
      const res = await fetch(`/api/creative-assets/presets/${presetId}/tags`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tags })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      closeTagModal();
      await Promise.all([loadLibrary(), loadTags()]);
    } catch (err) {
      alert("Failed to update tags: " + err.message);
    }
  }

  async function deletePreset(presetId) {
    if (!confirm("Are you sure you want to delete this custom screentone preset?")) return;
    try {
      const res = await fetch(`/api/creative-assets/presets/${presetId}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await Promise.all([loadLibrary(), loadTags()]);
    } catch (err) {
      alert("Failed to delete preset: " + err.message);
    }
  }

  function openInLiveStudio(id) {
    const custom = presets.find(p => p.id === id);
    if (custom) {
      if (window.ScreentoneLab?.loadPresetIntoCreator) {
        window.ScreentoneLab.loadPresetIntoCreator(custom);
      }
      return;
    }
    if (window.ScreentoneLab?.inspectPattern) {
      if (typeof switchView === "function") {
        switchView("view-creative-assets-live", "Imprint Studio > Creative Assets > Live Screentones");
      }
      window.ScreentoneLab.inspectPattern(id);
    }
  }

  return {
    initView,
    loadLibrary,
    loadTags,
    filterCategory,
    filterTag,
    clearTagFilter,
    onSearchInput,
    openTagModal,
    closeTagModal,
    saveTags,
    deletePreset,
    openInLiveStudio
  };
})();
