/**
 * Comic Radar OS - Screentone Search Hub & Manga Sandbox Controller
 * static/js/modules/screentoneSearch.js
 * 
 * Manages:
 * 1. Cross-library search querying built-in, custom presets, uploaded SVGs, and manga backgrounds
 * 2. Multi-tag filtering chips
 * 3. Multi-layer Manga Panel Sandbox (Layer 0 Background + Layer 1 FX Screentone with Blend Modes)
 * 4. Comic Strip Layout Presets (3-Panel Widescreen, 2-Panel Versus, 4-Koma Vertical, 2x2 Page)
 * 5. 1-Click High-Res 300 DPI Composite PNG Strip Export & Panel Export
 * 6. LocalStorage Auto-Save & State Restoration
 */

window.ScreentoneSearch = (function () {
  let activeSource = "all";
  let activeTag = "";
  let searchTimer = null;
  let activePanel = 1;
  let activeTargetLayer = "base"; // "base" or "fx"
  let activeLayout = "3-panel";   // "3-panel", "2-panel", "4-koma", "2x2"
  let currentResults = [];

  const STORAGE_KEY = "comic_radar_sandbox_state_v2";

  // State for up to 4 comic panels (supports 2-panel, 3-panel widescreen, 4-koma, and 2x2 page)
  const panelState = {
    1: { baseImage: "", fxImage: "", fxBlend: "multiply" },
    2: { baseImage: "", fxImage: "", fxBlend: "multiply" },
    3: { baseImage: "", fxImage: "", fxBlend: "multiply" },
    4: { baseImage: "", fxImage: "", fxBlend: "multiply" }
  };

  const LAYOUT_CONFIGS = {
    "3-panel": {
      name: "3-Panel Widescreen Strip",
      exportLabel: "Export 3-Panel Strip (PNG)",
      panels: [1, 2, 3],
      labels: {
        1: "Panel 1: Impact Climax",
        2: "Panel 2: Dramatic Focus",
        3: "Panel 3: Atmosphere"
      },
      containerStyle: {
        display: "grid",
        gridTemplateColumns: "2fr 1fr 1fr",
        gap: "10px",
        height: "175px",
        maxWidth: "100%",
        margin: "0"
      },
      exportWidth: 2400,
      exportHeight: 750
    },
    "2-panel": {
      name: "2-Panel Confrontation Strip",
      exportLabel: "Export 2-Panel Versus (PNG)",
      panels: [1, 2],
      labels: {
        1: "Panel 1: Challenger / Before",
        2: "Panel 2: Rival / After"
      },
      containerStyle: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "12px",
        height: "190px",
        maxWidth: "100%",
        margin: "0"
      },
      exportWidth: 2400,
      exportHeight: 1000
    },
    "4-koma": {
      name: "4-Koma Vertical Manga Strip",
      exportLabel: "Export 4-Koma Strip (PNG)",
      panels: [1, 2, 3, 4],
      labels: {
        1: "Panel 1: Ki (Introduction)",
        2: "Panel 2: Shō (Development)",
        3: "Panel 3: Ten (Climax / Twist)",
        4: "Panel 4: Ketsu (Punchline / Result)"
      },
      containerStyle: {
        display: "grid",
        gridTemplateColumns: "1fr",
        gap: "8px",
        height: "auto",
        maxWidth: "340px",
        margin: "0 auto"
      },
      exportWidth: 800,
      exportHeight: 2600
    },
    "2x2": {
      name: "2×2 Comic Page Grid",
      exportLabel: "Export 2×2 Page (PNG)",
      panels: [1, 2, 3, 4],
      labels: {
        1: "Panel 1: Top-Left",
        2: "Panel 2: Top-Right",
        3: "Panel 3: Bottom-Left",
        4: "Panel 4: Bottom-Right"
      },
      containerStyle: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "10px",
        height: "340px",
        maxWidth: "580px",
        margin: "0 auto"
      },
      exportWidth: 1800,
      exportHeight: 1800
    }
  };

  async function initView() {
    loadSandboxFromStorage();
    applyLayoutDom(activeLayout);
    restorePanelDom();
    selectPanel(activePanel);
    setTargetLayer(activeTargetLayer);

    await Promise.all([
      loadTags(),
      executeSearch()
    ]);
  }

  // --- LOCALSTORAGE PERSISTENCE ---

  function saveSandboxToStorage() {
    try {
      const stateToSave = {
        activeLayout,
        activePanel,
        activeTargetLayer,
        panelState
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      // quota or private mode fallback
    }
  }

  function loadSandboxFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data && data.panelState) {
        for (let i = 1; i <= 4; i++) {
          if (data.panelState[i]) {
            Object.assign(panelState[i], data.panelState[i]);
          }
        }
        if (data.activeLayout && LAYOUT_CONFIGS[data.activeLayout]) {
          activeLayout = data.activeLayout;
        }
        if (data.activeTargetLayer) {
          activeTargetLayer = data.activeTargetLayer;
        }
        if (data.activePanel && data.activePanel >= 1 && data.activePanel <= 4) {
          activePanel = data.activePanel;
        }
        return true;
      }
    } catch (e) {
      // ignore
    }
    return false;
  }

  function restorePanelDom() {
    for (let i = 1; i <= 4; i++) {
      const state = panelState[i];
      const baseEl = document.getElementById(`sandboxPanel${i}-base`);
      const fxEl = document.getElementById(`sandboxPanel${i}-fx`);
      if (baseEl) {
        baseEl.style.backgroundImage = state.baseImage ? `url('${state.baseImage}')` : "none";
      }
      if (fxEl) {
        fxEl.style.backgroundImage = state.fxImage ? `url('${state.fxImage}')` : "none";
        fxEl.style.mixBlendMode = state.fxBlend || "multiply";
      }
    }
    syncLayerUi();
  }

  // --- LAYOUT PRESETS CONTROLLER ---

  function setLayout(layoutId) {
    if (!LAYOUT_CONFIGS[layoutId]) return;
    activeLayout = layoutId;
    applyLayoutDom(layoutId);

    // If active panel is outside this layout's panel set, return to Panel 1
    const config = LAYOUT_CONFIGS[layoutId];
    if (!config.panels.includes(activePanel)) {
      selectPanel(1);
    } else {
      selectPanel(activePanel);
    }

    saveSandboxToStorage();
    if (typeof showAppToast === "function") {
      showAppToast(`Switched layout to: ${config.name}`, "info");
    }
  }

  function applyLayoutDom(layoutId) {
    const config = LAYOUT_CONFIGS[layoutId];
    if (!config) return;

    // 1. Update Layout Pills active class
    const pills = document.querySelectorAll("#sandboxLayoutPills button");
    pills.forEach(p => {
      p.classList.toggle("active", p.getAttribute("data-layout") === layoutId);
    });

    // 2. Update Export Button Label
    const btnLabel = document.getElementById("sandboxExportStripBtnLabel");
    if (btnLabel) btnLabel.textContent = config.exportLabel;

    // 3. Update Container Grid Styles
    const container = document.getElementById("sandboxStripContainer");
    if (container) {
      Object.assign(container.style, config.containerStyle);
    }

    // 4. Show/Hide Panels according to layout config
    for (let i = 1; i <= 4; i++) {
      const panelEl = document.getElementById(`sandboxPanel${i}`);
      if (panelEl) {
        const isVisible = config.panels.includes(i);
        panelEl.style.display = isVisible ? "block" : "none";

        // In 4-koma vertical strip, enforce fixed height per panel
        if (layoutId === "4-koma") {
          panelEl.style.height = "130px";
        } else {
          panelEl.style.height = "auto";
        }
      }
    }

    // 5. Update panel labels
    updatePanelLabels();
  }

  function updatePanelLabels() {
    const config = LAYOUT_CONFIGS[activeLayout];
    if (!config) return;
    for (let i = 1; i <= 4; i++) {
      const label = document.getElementById(`sandboxPanel${i}-label`);
      if (label && config.labels[i]) {
        const isSelected = i === activePanel;
        label.textContent = `${config.labels[i]} ${isSelected ? '(Selected)' : ''}`;
      }
    }
  }

  // --- TAGS & SEARCH CONTROLLER ---

  async function loadTags() {
    const container = document.getElementById("universalTagChips");
    if (!container) return;

    try {
      const res = await fetch("/api/creative-assets/tags");
      if (!res.ok) return;
      const data = await res.json();
      const tags = data.tags || [];

      container.innerHTML = tags.map(t => `
        <span onclick="window.ScreentoneSearch.toggleTag('${t.tag}')"
              class="badge-tech ${activeTag === t.tag ? 'active' : ''}"
              style="cursor: pointer; font-size: 0.68rem; padding: 2px 7px; ${activeTag === t.tag ? 'background: #ff007f; color: #fff;' : ''}">
          #${t.tag} (${t.count})
        </span>
      `).join("");
    } catch (err) {
      console.warn("[ScreentoneSearch] Failed to load tags:", err);
    }
  }

  function setSource(source) {
    activeSource = source;
    const pills = document.querySelectorAll("#searchSourcePills button");
    pills.forEach(p => {
      p.classList.toggle("active", p.getAttribute("data-source") === source);
    });
    executeSearch();
  }

  function toggleTag(tag) {
    if (activeTag === tag) {
      activeTag = "";
    } else {
      activeTag = tag;
    }

    const notice = document.getElementById("selectedTagNotice");
    if (notice) {
      notice.textContent = activeTag ? `Filtering by #${activeTag}` : "";
    }

    const chips = document.querySelectorAll("#universalTagChips span");
    chips.forEach(c => {
      const isMatch = c.textContent.trim().startsWith(`#${activeTag}`);
      c.style.background = (isMatch && activeTag) ? "#ff007f" : "";
      c.style.color = (isMatch && activeTag) ? "#fff" : "";
    });

    executeSearch();
  }

  function onSearchInput(val) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      executeSearch();
    }, 280);
  }

  function resetFilters() {
    activeSource = "all";
    activeTag = "";
    const input = document.getElementById("universalSearchInput");
    if (input) input.value = "";
    const notice = document.getElementById("selectedTagNotice");
    if (notice) notice.textContent = "";

    const pills = document.querySelectorAll("#searchSourcePills button");
    pills.forEach(p => {
      p.classList.toggle("active", p.getAttribute("data-source") === "all");
    });

    loadTags();
    executeSearch();
  }

  async function executeSearch() {
    const query = document.getElementById("universalSearchInput")?.value || "";
    const stats = document.getElementById("searchResultsStats");
    const grid = document.getElementById("universalSearchResultsGrid");

    const params = new URLSearchParams();
    if (query.trim()) params.append("q", query.trim());
    if (activeTag) params.append("tag", activeTag);
    if (activeSource) params.append("source", activeSource);

    try {
      const res = await fetch(`/api/creative-assets/search?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      currentResults = data.results || [];

      if (stats) {
        stats.textContent = `${currentResults.length} matching asset${currentResults.length === 1 ? '' : 's'}`;
      }

      renderResults();
    } catch (err) {
      console.error("[ScreentoneSearch] Search query failed:", err);
      if (grid) {
        grid.innerHTML = `
          <div style="color: #ff5757; padding: 30px; text-align: center; grid-column: 1 / -1;">
            Failed to fetch search results: ${err.message}
          </div>
        `;
      }
    }
  }

  function renderResults() {
    const grid = document.getElementById("universalSearchResultsGrid");
    if (!grid) return;

    if (!currentResults.length) {
      grid.innerHTML = `
        <div style="color: var(--text-dim); padding: 40px; text-align: center; grid-column: 1 / -1;">
          No screentones match the active search criteria. Try removing tag filters or searching for terms like "halftone", "lightning", "action", or "shonen".
        </div>
      `;
      return;
    }

    grid.innerHTML = currentResults.map(item => `
      <div class="glass-panel" style="padding: 14px; border: 1px solid rgba(255, 0, 127, 0.2); background: rgba(11, 17, 32, 0.7); display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <!-- Thumbnail Preview -->
          <div style="width: 100%; height: 130px; border-radius: 6px; overflow: hidden; margin-bottom: 10px; background-color: #ffffff; background-image: url('${item.preview_url}'); background-repeat: repeat; background-size: ${item.type === 'background_svg' ? 'cover' : '70px 70px'}; background-position: center; border: 1px solid rgba(255,255,255,0.12);"
               title="Preview Pattern">
          </div>

          <!-- Titles -->
          <div style="margin-bottom: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 4px;">
              <h4 style="margin: 0; font-size: 0.88rem; font-weight: 700; color: #fff;">${item.title}</h4>
              <span class="badge-tech" style="font-size: 0.60rem; white-space: nowrap;">${item.source}</span>
            </div>
            ${item.japanese_name ? `<span style="font-size: 0.70rem; color: #c084fc; font-family: var(--font-mono);">${item.japanese_name}</span>` : ''}
          </div>

          <!-- Description / Category -->
          <p style="margin: 0 0 8px 0; font-size: 0.74rem; color: var(--text-dim); line-height: 1.35; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
            ${item.description || item.family || 'Manga screentone asset.'}
          </p>

          <!-- Tags -->
          <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 12px;">
            ${(item.tags || []).slice(0, 4).map(t => `<span class="badge-tech" style="font-size: 0.58rem; padding: 1px 4px;">#${t}</span>`).join('')}
          </div>
        </div>

        <!-- Action Row -->
        <div style="display: flex; flex-direction: column; gap: 6px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 10px;">
          <!-- 1-Click Apply to Sandbox -->
          <button type="button" onclick="window.ScreentoneSearch.applyToPanel('${item.preview_url}', '${item.type || item.source}')" class="btn-cyber" style="width: 100%; font-size: 0.72rem; padding: 5px 8px; justify-content: center;">
            <i data-lucide="layers" style="width: 12px; height: 12px; margin-right: 4px;"></i>
            <span>Apply to Active Panel</span>
          </button>

          <!-- Secondary Actions -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
            <button type="button" onclick="window.ScreentoneSearch.downloadHighResPng('${item.id}')" class="btn-preset" style="font-size: 0.68rem; padding: 4px 6px; justify-content: center;" title="Download 300 DPI high-res PNG">
              <i data-lucide="download" style="width: 11px; height: 11px; margin-right: 3px;"></i>
              <span>PNG (300DPI)</span>
            </button>
            <button type="button" onclick="window.ScreentoneSearch.copyDataUri('${item.id}')" class="btn-cyber-outline" style="font-size: 0.68rem; padding: 4px 6px; justify-content: center;" title="Copy base64 Data URI to clipboard">
              <i data-lucide="copy" style="width: 11px; height: 11px; margin-right: 3px;"></i>
              <span>Data URI</span>
            </button>
          </div>
        </div>
      </div>
    `).join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  // --- MANGA PANEL MULTI-LAYER SANDBOX ---

  function selectPanel(panelNum) {
    const config = LAYOUT_CONFIGS[activeLayout] || LAYOUT_CONFIGS["3-panel"];
    if (!config.panels.includes(panelNum)) {
      panelNum = config.panels[0] || 1;
    }

    activePanel = panelNum;
    for (let i = 1; i <= 4; i++) {
      const p = document.getElementById(`sandboxPanel${i}`);
      if (p) {
        const isSelected = i === panelNum;
        p.style.borderColor = isSelected ? "#ff007f" : "rgba(255,255,255,0.15)";
        p.style.borderWidth = isSelected ? "2px" : "1px";
      }
    }

    updatePanelLabels();

    const numEl = document.getElementById("sandboxActivePanelNum");
    if (numEl) numEl.textContent = String(panelNum);

    const select = document.getElementById("sandboxBlendSelect");
    if (select) select.value = panelState[panelNum].fxBlend || "multiply";

    syncLayerUi();
    saveSandboxToStorage();
  }

  function setTargetLayer(layer) {
    activeTargetLayer = layer;
    const btnBase = document.getElementById("sandboxBtnLayerBase");
    const btnFx = document.getElementById("sandboxBtnLayerFx");
    if (btnBase) btnBase.classList.toggle("active", layer === "base");
    if (btnFx) btnFx.classList.toggle("active", layer === "fx");
    saveSandboxToStorage();
  }

  function setBlendMode(mode) {
    panelState[activePanel].fxBlend = mode;
    const fxEl = document.getElementById(`sandboxPanel${activePanel}-fx`);
    if (fxEl) {
      fxEl.style.mixBlendMode = mode;
    }
    syncLayerUi();
    saveSandboxToStorage();
  }

  function applyToPanel(previewUrl, assetType = "") {
    if (!previewUrl) return;

    let targetLayer = activeTargetLayer;
    const lowerType = String(assetType).toLowerCase();

    // Auto-detect layer placement based on asset nature:
    if (lowerType.includes("background")) {
      targetLayer = "base";
    } else if (lowerType.includes("python") || lowerType.includes("screentone") || lowerType.includes("custom_svg") || lowerType.includes("tone")) {
      targetLayer = "fx";
    }

    if (targetLayer === "base") {
      panelState[activePanel].baseImage = previewUrl;
      const baseEl = document.getElementById(`sandboxPanel${activePanel}-base`);
      if (baseEl) {
        baseEl.style.backgroundImage = `url('${previewUrl}')`;
      }
    } else {
      panelState[activePanel].fxImage = previewUrl;
      const fxEl = document.getElementById(`sandboxPanel${activePanel}-fx`);
      if (fxEl) {
        fxEl.style.backgroundImage = `url('${previewUrl}')`;
        fxEl.style.mixBlendMode = panelState[activePanel].fxBlend || "multiply";
      }
    }

    syncLayerUi();
    saveSandboxToStorage();

    const targetPanel = document.getElementById(`sandboxPanel${activePanel}`);
    if (targetPanel) {
      targetPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function syncLayerUi() {
    for (let i = 1; i <= 4; i++) {
      const state = panelState[i];
      const badgeBase = document.getElementById(`sandboxPanel${i}-badge-base`);
      const badgeFx = document.getElementById(`sandboxPanel${i}-badge-fx`);
      if (badgeBase) badgeBase.style.display = state.baseImage ? "inline-block" : "none";
      if (badgeFx) badgeFx.style.display = state.fxImage ? "inline-block" : "none";
    }

    const curState = panelState[activePanel] || panelState[1];
    const statusBase = document.getElementById("sandboxActiveBaseStatus");
    const statusFx = document.getElementById("sandboxActiveFxStatus");
    if (statusBase) {
      statusBase.textContent = curState.baseImage ? "BG: Active" : "BG: None";
      statusBase.style.color = curState.baseImage ? "#ffaa00" : "var(--text-dim)";
    }
    if (statusFx) {
      statusFx.textContent = curState.fxImage ? `FX: Active (${curState.fxBlend})` : "FX: None";
      statusFx.style.color = curState.fxImage ? "var(--neon-cyan)" : "var(--text-dim)";
    }
  }

  function clearActivePanel() {
    panelState[activePanel].baseImage = "";
    panelState[activePanel].fxImage = "";
    const baseEl = document.getElementById(`sandboxPanel${activePanel}-base`);
    const fxEl = document.getElementById(`sandboxPanel${activePanel}-fx`);
    if (baseEl) baseEl.style.backgroundImage = "none";
    if (fxEl) fxEl.style.backgroundImage = "none";
    syncLayerUi();
    saveSandboxToStorage();
  }

  function clearSandboxPanels() {
    for (let i = 1; i <= 4; i++) {
      panelState[i].baseImage = "";
      panelState[i].fxImage = "";
      const baseEl = document.getElementById(`sandboxPanel${i}-base`);
      const fxEl = document.getElementById(`sandboxPanel${i}-fx`);
      if (baseEl) baseEl.style.backgroundImage = "none";
      if (fxEl) fxEl.style.backgroundImage = "none";
    }
    syncLayerUi();
    saveSandboxToStorage();
  }

  // --- 1-CLICK HIGH-RES CANVAS COMPOSITOR & EXPORT ---

  function loadHtmlImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawImageCover(ctx, img, x, y, w, h) {
    if (!img) return;
    const imgRatio = img.width / img.height;
    const targetRatio = w / h;
    let sWidth, sHeight, sx, sy;

    if (imgRatio > targetRatio) {
      sHeight = img.height;
      sWidth = img.height * targetRatio;
      sx = (img.width - sWidth) / 2;
      sy = 0;
    } else {
      sWidth = img.width;
      sHeight = img.width / targetRatio;
      sx = 0;
      sy = (img.height - sHeight) / 2;
    }
    ctx.drawImage(img, sx, sy, sWidth, sHeight, x, y, w, h);
  }

  async function renderCompositePanel(ctx, state, x, y, w, h) {
    // 1. Draw panel base background (white manga paper if no scenery background is loaded)
    ctx.fillStyle = state.baseImage ? "#0c1222" : "#ffffff";
    ctx.fillRect(x, y, w, h);

    // 2. Base Background Layer (Image)
    if (state.baseImage) {
      const baseImg = await loadHtmlImage(state.baseImage);
      if (baseImg) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        drawImageCover(ctx, baseImg, x, y, w, h);
        ctx.restore();
      }
    }

    // 3. FX Screentone Layer (Repeat Pattern or Overlay)
    if (state.fxImage) {
      const fxImg = await loadHtmlImage(state.fxImage);
      if (fxImg) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.globalCompositeOperation = state.fxBlend || "multiply";
        const pat = ctx.createPattern(fxImg, "repeat");
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fillRect(x, y, w, h);
        } else {
          drawImageCover(ctx, fxImg, x, y, w, h);
        }
        ctx.restore();
      }
    }

    // 4. Crisp Manga Ink Border Frame
    ctx.save();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#ffffff";
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.restore();
  }

  async function exportActivePanelPng() {
    const state = panelState[activePanel];
    if (!state.baseImage && !state.fxImage) {
      alert(`Panel ${activePanel} is empty. Apply a background or screentone first.`);
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      // 1920x1080 300 DPI 16:9 widescreen panel
      canvas.width = 1920;
      canvas.height = 1080;
      const ctx = canvas.getContext("2d");

      await renderCompositePanel(ctx, state, 0, 0, 1920, 1080);

      canvas.toBlob((blob) => {
        if (!blob) throw new Error("Canvas export failed");
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `manga_panel_${activePanel}_composite_300dpi.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
        if (typeof showAppToast === "function") {
          showAppToast(`Exported Panel ${activePanel} as 300 DPI Composite PNG!`, "success");
        }
      }, "image/png");
    } catch (err) {
      alert("Export failed: " + err.message);
    }
  }

  async function exportStripPng() {
    const config = LAYOUT_CONFIGS[activeLayout] || LAYOUT_CONFIGS["3-panel"];
    const activePanels = config.panels;
    const hasAnyContent = activePanels.some(i => panelState[i].baseImage || panelState[i].fxImage);

    if (!hasAnyContent) {
      alert(`All panels in the ${config.name} are empty. Apply backgrounds or screentones before exporting.`);
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = config.exportWidth;
      canvas.height = config.exportHeight;
      const ctx = canvas.getContext("2d");

      // Pitch black outer comic page background
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (activeLayout === "3-panel") {
        // 3-Panel Widescreen: 2400 x 750 (50% Climax, 25% Focus, 25% Atmosphere)
        const margin = 20;
        const gutter = 16;
        const panelH = canvas.height - (margin * 2);
        const totalW = canvas.width - (margin * 2) - (gutter * 2);
        const p1W = Math.round(totalW * 0.50);
        const p2W = Math.round(totalW * 0.25);
        const p3W = totalW - p1W - p2W;

        await renderCompositePanel(ctx, panelState[1], margin, margin, p1W, panelH);
        await renderCompositePanel(ctx, panelState[2], margin + p1W + gutter, margin, p2W, panelH);
        await renderCompositePanel(ctx, panelState[3], margin + p1W + gutter + p2W + gutter, margin, p3W, panelH);

      } else if (activeLayout === "2-panel") {
        // 2-Panel Versus: 2400 x 1000 (50% / 50% split confrontation)
        const margin = 24;
        const gutter = 20;
        const panelH = canvas.height - (margin * 2);
        const panelW = Math.round((canvas.width - (margin * 2) - gutter) / 2);

        await renderCompositePanel(ctx, panelState[1], margin, margin, panelW, panelH);
        await renderCompositePanel(ctx, panelState[2], margin + panelW + gutter, margin, panelW, panelH);

      } else if (activeLayout === "4-koma") {
        // 4-Koma Vertical Manga Strip: 800 x 2600 (Ki-Shō-Ten-Ketsu)
        const margin = 30;
        const gutter = 24;
        const panelW = canvas.width - (margin * 2);
        const totalH = canvas.height - (margin * 2) - (gutter * 3);
        const panelH = Math.round(totalH / 4);

        for (let i = 1; i <= 4; i++) {
          const y = margin + ((i - 1) * (panelH + gutter));
          await renderCompositePanel(ctx, panelState[i], margin, y, panelW, panelH);
        }

      } else if (activeLayout === "2x2") {
        // 2x2 Comic Page Grid: 1800 x 1800
        const margin = 30;
        const gutter = 20;
        const panelW = Math.round((canvas.width - (margin * 2) - gutter) / 2);
        const panelH = Math.round((canvas.height - (margin * 2) - gutter) / 2);

        await renderCompositePanel(ctx, panelState[1], margin, margin, panelW, panelH);
        await renderCompositePanel(ctx, panelState[2], margin + panelW + gutter, margin, panelW, panelH);
        await renderCompositePanel(ctx, panelState[3], margin, margin + panelH + gutter, panelW, panelH);
        await renderCompositePanel(ctx, panelState[4], margin + panelW + gutter, margin + panelH + gutter, panelW, panelH);
      }

      canvas.toBlob((blob) => {
        if (!blob) throw new Error("Canvas export failed");
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `manga_strip_${activeLayout}_composite_300dpi.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
        if (typeof showAppToast === "function") {
          showAppToast(`Exported ${config.name} as high-res 300 DPI PNG!`, "success");
        }
      }, "image/png");
    } catch (err) {
      alert("Failed to export comic strip: " + err.message);
    }
  }

  async function downloadHighResPng(id) {
    const item = currentResults.find(r => r.id === id);
    if (!item) return;

    if (item.svg_content) {
      try {
        if (typeof window.rasterizeSvgToPngBlob !== "function") {
          throw new Error("Rasterization engine not loaded.");
        }
        const isBg = item.type === "background_svg" || item.source === "Manga Background";
        const w = isBg ? 2560 : 2048;
        const h = isBg ? 1440 : 2048;
        const blob = await window.rasterizeSvgToPngBlob(item.svg_content, w, h);
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_300dpi.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
        if (typeof showAppToast === "function") {
          showAppToast(`Exported 300 DPI PNG: "${item.title}"`, "success");
        }
      } catch (err) {
        alert("Failed to export PNG: " + err.message);
      }
    } else if (item.download_url_2300) {
      window.open(item.download_url_2300, "_blank");
    }
  }

  function copyDataUri(id) {
    const item = currentResults.find(r => r.id === id);
    if (!item) return;
    const uri = item.preview_url || (item.svg_content ? `data:image/svg+xml;base64,{btoa(unescape(encodeURIComponent(item.svg_content)))}` : "");
    if (!uri) return;
    navigator.clipboard.writeText(uri).then(() => {
      if (typeof showAppToast === "function") {
        showAppToast("Data URI copied to clipboard!", "success");
      } else {
        alert("Data URI copied to clipboard!");
      }
    }).catch(err => alert("Copy failed: " + err.message));
  }

  return {
    initView,
    loadTags,
    setSource,
    toggleTag,
    onSearchInput,
    resetFilters,
    executeSearch,
    setLayout,
    selectPanel,
    setTargetLayer,
    setBlendMode,
    applyToPanel,
    clearActivePanel,
    clearSandboxPanels,
    exportActivePanelPng,
    exportStripPng,
    downloadHighResPng,
    copyDataUri
  };
})();
