/**
 * Comic Radar OS - Creative Assets Screentone Lab Controller (screentoneLab.js)
 * Implements:
 * 1. Pattern Library front-and-center with expandable/collapsible family sections
 * 2. Real-time live-preview on slider drag (debounced instant rendering)
 * 3. High-res tile export (300 DPI / 600 DPI)
 * 4. Collapsible compact Customizer & Inspector drawer
 */

window.ScreentoneLab = (function () {
  let patterns = [];
  let activeFamilyFilter = "all";
  let activeCustomMode = "RGBA";
  let activeCustomizerTab = "compound";
  let currentCustomDataUri = null;
  let customizerOpen = false;
  let allSectionsCollapsed = false;
  let livePreviewTimer = null;
  let previewRequestId = 0;

  // Procedural random seeds for compound layer builder
  let compSeeds = {
    voronoi: 12,
    lightning: 44,
    starburst: 88,
    speed: 33,
    smoke: 55,
    aura: 55,
    horror: 101,
    splatter: 303
  };

  const FAMILY_CONFIG = {
    "Halftone Dots": {
      name: "Halftone Dots",
      japanese: "網点 (Amitsuki)",
      badgeColor: "var(--neon-purple)",
      borderLeft: "var(--neon-purple)"
    },
    "Lines & Hatches": {
      name: "Lines & Hatches",
      japanese: "線トーン (Sen-ami)",
      badgeColor: "var(--neon-cyan)",
      borderLeft: "var(--neon-cyan)"
    },
    "Crosshatching": {
      name: "Crosshatching",
      japanese: "カケアミ (Kakeami)",
      badgeColor: "#00f59b",
      borderLeft: "#00f59b"
    },
    "Organic & Textures": {
      name: "Organic & Textures",
      japanese: "砂子・ぼかし (Sunago & Bokashi)",
      badgeColor: "#ffaa00",
      borderLeft: "#ffaa00"
    },
    "Dynamic FX": {
      name: "Dynamic FX",
      japanese: "効果線 (Speed Burst & Shōjo)",
      badgeColor: "#ff5757",
      borderLeft: "#ff5757"
    },
    "Procedural Geometry": {
      name: "Procedural Geometry",
      japanese: "数理・幾何学 (Lightning & Voronoi)",
      badgeColor: "#00d2ff",
      borderLeft: "#00d2ff"
    },
    "Compound FX": {
      name: "Compound FX",
      japanese: "複合フラッシュ (Compound Scenes)",
      badgeColor: "#ff007f",
      borderLeft: "#ff007f"
    }
  };

  async function loadCatalog() {
    const container = document.getElementById("toneCatalogSections");

    try {
      const res = await fetch("/api/creative-assets/screentones");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      patterns = data.patterns || [];

      const countBadge = document.getElementById("toneCatalogCountBadge");
      if (countBadge) countBadge.textContent = `${patterns.length} Manga & Comic Archetypes`;

      // Populate pattern select dropdown
      populatePatternSelect();

      // Render library sections if container exists
      if (container) {
        renderCatalogSections();
      }

      // Schedule initial preview for live creator
      scheduleLivePreview();

      if (typeof refreshIcons === "function") refreshIcons();
    } catch (err) {
      console.error("[ScreentoneLab] Failed to load catalog:", err);
      if (container) {
        container.innerHTML = `
          <div style="color: #ff5757; padding: 30px; text-align: center;">
            Failed to load screentone catalog: ${err.message}
          </div>
        `;
      }
    }
  }

  function populatePatternSelect() {
    const sel = document.getElementById("toneCustomPatternSelect");
    if (!sel) return;
    sel.innerHTML = patterns.map(p => `
      <option value="${p.id}">${p.name} (${p.japanese_name})</option>
    `).join("");
  }

  function renderCatalogSections() {
    const container = document.getElementById("toneCatalogSections");
    if (!container) return;

    // Group patterns by family
    const groups = {};
    for (const fam of Object.keys(FAMILY_CONFIG)) {
      groups[fam] = [];
    }
    for (const p of patterns) {
      const fam = p.family || "Halftone Dots";
      if (!groups[fam]) groups[fam] = [];
      groups[fam].push(p);
    }

    let html = "";

    for (const [famName, famPatterns] of Object.entries(groups)) {
      if (activeFamilyFilter !== "all" && activeFamilyFilter !== famName) {
        continue;
      }
      if (!famPatterns.length) continue;

      const conf = FAMILY_CONFIG[famName] || {
        name: famName,
        japanese: "",
        badgeColor: "var(--neon-purple)",
        borderLeft: "var(--neon-purple)"
      };

      const sectionId = `tone-family-${famName.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase()}`;

      const cardsHtml = famPatterns.map(p => `
        <div class="glass-panel" style="padding: 14px; border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; justify-content: space-between; background: rgba(11, 17, 32, 0.65);">
          <div>
            <!-- Thumbnail Repeat Box -->
            <div style="width: 100%; height: 140px; border-radius: 6px; overflow: hidden; margin-bottom: 10px; background-color: #fff; background-image: url('${p.preview_url}'); background-repeat: repeat; background-size: 70px 70px; border: 1px solid rgba(0,0,0,0.18); box-shadow: inset 0 0 10px rgba(0,0,0,0.12); cursor: pointer;" onclick="window.ScreentoneLab.inspectPattern('${p.id}')" title="Click to inspect & customize">
            </div>

            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 4px;">
              <span style="font-size: 0.68rem; font-weight: 800; padding: 2px 6px; border-radius: 4px; background: rgba(255,255,255,0.06); color: ${conf.badgeColor}; font-family: var(--font-mono); text-transform: uppercase;">${p.family}</span>
              <span style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">${p.japanese_name}</span>
            </div>

            <h4 style="font-size: 0.92rem; font-weight: 800; color: #fff; margin: 4px 0 6px 0; line-height: 1.3;">${p.name}</h4>
            <p style="font-size: 0.76rem; color: var(--text-muted); margin: 0 0 8px 0; line-height: 1.4;">${p.description}</p>
          </div>

          <div style="border-top: 1px solid rgba(255,255,255,0.06); padding-top: 10px; margin-top: 8px;">
            <div style="font-size: 0.7rem; color: var(--neon-cyan); margin-bottom: 8px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
              <i data-lucide="tag" style="width: 11px; height: 11px; vertical-align: middle;"></i> ${p.recommended_use}
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px; margin-bottom: 6px;">
              <a href="/api/creative-assets/screentones/download/${p.id}?mode=RGBA&size=2300" class="btn-subtle" style="justify-content: center; text-decoration: none; padding: 5px 4px;" title="Download 2300×2300px High-Res Transparent Alpha PNG">
                <i data-lucide="download" style="width: 12px; height: 12px;"></i>
                <span>Alpha</span>
              </a>
              <a href="/api/creative-assets/screentones/download/${p.id}?mode=1&size=2300" class="btn-subtle" style="justify-content: center; text-decoration: none; padding: 5px 4px;" title="Download 2300×2300px Pure 1-Bit Print Safe PNG">
                <i data-lucide="printer" style="width: 12px; height: 12px;"></i>
                <span>1-Bit</span>
              </a>
              <a href="/api/creative-assets/screentones/download-svg/${p.id}" class="btn-subtle" style="justify-content: center; text-decoration: none; padding: 5px 4px; color: var(--neon-cyan); border-color: rgba(0,245,212,0.3);" title="Download Infinitely Scalable Vector SVG">
                <i data-lucide="shapes" style="width: 12px; height: 12px;"></i>
                <span>SVG</span>
              </a>
            </div>
            <button onclick="window.ScreentoneLab.inspectPattern('${p.id}')" class="btn-subtle" style="width: 100%; justify-content: center;" title="Customize pattern density, scale and live preview">
              <i data-lucide="sliders" style="width: 12px; height: 12px;"></i>
              <span>Customize & Live Preview</span>
            </button>
          </div>
        </div>
      `).join("");

      html += `
        <div class="asin-collapsible-section" id="${sectionId}" style="margin-bottom: 14px;">
          <!-- Collapsible Header -->
          <div class="asin-collapse-header" onclick="window.ScreentoneLab.toggleSection('${sectionId}')" style="border-left: 4px solid ${conf.borderLeft}; padding: 10px 16px; background: rgba(15, 23, 42, 0.75); border-radius: 8px; cursor: pointer; display: flex; justify-content: space-between; align-items: center;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-weight: 800; font-size: 0.95rem; color: #fff;">${conf.name}</span>
              <span style="font-size: 0.74rem; color: var(--text-dim); font-family: var(--font-mono);">${conf.japanese}</span>
              <span style="font-size: 0.7rem; font-weight: 800; padding: 2px 8px; border-radius: 4px; background: rgba(255,255,255,0.06); color: ${conf.badgeColor}; font-family: var(--font-mono);">${famPatterns.length} PATTERNS</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; color: var(--text-dim); font-size: 0.74rem; font-family: var(--font-mono);">
              <span class="collapse-label">COLLAPSE</span>
              <i data-lucide="chevron-down" class="section-chevron" style="width: 15px; height: 15px; transition: transform 0.2s;"></i>
            </div>
          </div>

          <!-- Collapsible Grid Body -->
          <div class="asin-collapse-body" style="padding-top: 12px;">
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px;">
              ${cardsHtml}
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = html;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  function toggleSection(sectionId) {
    const sec = document.getElementById(sectionId);
    if (!sec) return;
    const isCollapsed = sec.classList.toggle("collapsed");
    const chevron = sec.querySelector(".section-chevron");
    const label = sec.querySelector(".collapse-label");
    if (chevron) {
      chevron.style.transform = isCollapsed ? "rotate(-90deg)" : "rotate(0deg)";
    }
    if (label) {
      label.textContent = isCollapsed ? "EXPAND" : "COLLAPSE";
    }
  }

  function toggleAllSections() {
    allSectionsCollapsed = !allSectionsCollapsed;
    const sections = document.querySelectorAll("#toneCatalogSections .asin-collapsible-section");
    sections.forEach(sec => {
      sec.classList.toggle("collapsed", allSectionsCollapsed);
      const chevron = sec.querySelector(".section-chevron");
      const label = sec.querySelector(".collapse-label");
      if (chevron) chevron.style.transform = allSectionsCollapsed ? "rotate(-90deg)" : "rotate(0deg)";
      if (label) label.textContent = allSectionsCollapsed ? "EXPAND" : "COLLAPSE";
    });
    const toggleBtnText = document.getElementById("btnToggleAllSectionsText");
    if (toggleBtnText) {
      toggleBtnText.textContent = allSectionsCollapsed ? "Expand All" : "Collapse All";
    }
  }

  function filterFamily(family) {
    activeFamilyFilter = family;
    const pills = document.querySelectorAll("#toneFamilyPills button");
    pills.forEach(p => {
      p.classList.toggle("active", p.getAttribute("data-family") === family);
    });
    renderCatalogSections();
  }

  // --- COLLAPSIBLE CUSTOMIZER & LIVE DRAG PREVIEW ---
  function toggleCustomizer(forceState) {
    const box = document.getElementById("screentoneCustomizerBox");
    const btnText = document.getElementById("btnToggleCustomizerText");
    if (!box) return;

    if (forceState !== undefined) {
      customizerOpen = forceState;
    } else {
      customizerOpen = !customizerOpen;
    }

    box.style.display = customizerOpen ? "block" : "none";
    if (btnText) {
      btnText.textContent = customizerOpen ? "Hide Live Customizer" : "Open Live Customizer";
    }

    if (customizerOpen && !currentCustomDataUri) {
      if (activeCustomizerTab === "compound") {
        scheduleLivePreview();
      } else {
        const firstPat = patterns[0];
        if (firstPat) inspectPattern(firstPat.id);
      }
    }
    if (typeof refreshIcons === "function") refreshIcons();
  }

  function setCustomizerTab(tab) {
    activeCustomizerTab = tab;
    const btnComp = document.getElementById("btnTabCompound");
    const btnSing = document.getElementById("btnTabSingle");
    const boxComp = document.getElementById("boxCompoundControls");
    const boxSing = document.getElementById("boxSingleControls");

    if (btnComp) btnComp.classList.toggle("active", tab === "compound");
    if (btnSing) btnSing.classList.toggle("active", tab === "single");
    if (boxComp) boxComp.style.display = tab === "compound" ? "flex" : "none";
    if (boxSing) boxSing.style.display = tab === "single" ? "flex" : "none";

    scheduleLivePreview();
  }

  function rerollCompoundSeeds() {
    compSeeds.voronoi = Math.floor(Math.random() * 9999);
    compSeeds.lightning = Math.floor(Math.random() * 9999);
    compSeeds.starburst = Math.floor(Math.random() * 9999);
    compSeeds.speed = Math.floor(Math.random() * 9999);
    compSeeds.smoke = Math.floor(Math.random() * 9999);
    compSeeds.aura = Math.floor(Math.random() * 9999);
    scheduleLivePreview();
  }

  function onCompoundPresetSelect(presetId) {
    const bgSelect = document.getElementById("compBgSelect");
    const chkVoronoi = document.getElementById("compLayerVoronoi");
    const chkLightning = document.getElementById("compLayerLightning");
    const chkStarbursts = document.getElementById("compLayerStarbursts");
    const chkSpeed = document.getElementById("compLayerSpeedLines");
    const chkAura = document.getElementById("compLayerAura");
    const chkSmoke = document.getElementById("compLayerSmoke");

    if (presetId === "preset_inazuma_flash") {
      if (bgSelect) bgSelect.value = "black";
      if (chkVoronoi) chkVoronoi.checked = true;
      if (chkLightning) chkLightning.checked = true;
      if (chkStarbursts) chkStarbursts.checked = true;
      if (chkSpeed) chkSpeed.checked = false;
      if (chkAura) chkAura.checked = false;
      if (chkSmoke) chkSmoke.checked = false;
    } else if (presetId === "preset_dimensional_shatter") {
      if (bgSelect) bgSelect.value = "black";
      if (chkVoronoi) chkVoronoi.checked = true;
      if (chkLightning) chkLightning.checked = false;
      if (chkStarbursts) chkStarbursts.checked = true;
      if (chkSpeed) chkSpeed.checked = true;
      if (chkAura) chkAura.checked = false;
      if (chkSmoke) chkSmoke.checked = false;
    } else if (presetId === "preset_shonen_power_flare") {
      if (bgSelect) bgSelect.value = "transparent";
      if (chkVoronoi) chkVoronoi.checked = false;
      if (chkLightning) chkLightning.checked = true;
      if (chkStarbursts) chkStarbursts.checked = false;
      if (chkSpeed) chkSpeed.checked = true;
      if (chkAura) chkAura.checked = true;
      if (chkSmoke) chkSmoke.checked = false;
    } else if (presetId === "preset_horror_rashomon_void") {
      if (bgSelect) bgSelect.value = "black";
      if (chkVoronoi) chkVoronoi.checked = false;
      if (chkLightning) chkLightning.checked = false;
      if (chkStarbursts) chkStarbursts.checked = false;
      if (chkSpeed) chkSpeed.checked = false;
      if (chkAura) chkAura.checked = false;
      if (chkSmoke) chkSmoke.checked = true;
    }

    scheduleLivePreview();
  }

  function inspectPattern(patternId) {
    const pat = patterns.find(p => p.id === patternId);
    if (!pat) return;

    toggleCustomizer(true);

    if (patternId.startsWith("preset_")) {
      setCustomizerTab("compound");
      const compSel = document.getElementById("compPresetSelect");
      if (compSel) compSel.value = patternId;
      onCompoundPresetSelect(patternId);
    } else {
      setCustomizerTab("single");
      const sel = document.getElementById("toneCustomPatternSelect");
      if (sel) sel.value = patternId;

      const densitySlider = document.getElementById("toneDensitySlider");
      if (densitySlider) {
        densitySlider.value = pat.default_density || 0.30;
        onDensitySliderInput(densitySlider.value);
      }

      const freqSlider = document.getElementById("toneFreqSlider");
      if (freqSlider) {
        freqSlider.value = 24;
        onFreqSliderInput(freqSlider.value);
      }
    }

    const box = document.getElementById("screentoneCustomizerBox");
    if (box) {
      box.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    scheduleLivePreview();
  }

  function onCustomPatternChange() {
    scheduleLivePreview();
  }

  function onDensitySliderInput(val) {
    const lbl = document.getElementById("toneDensityLabel");
    if (lbl) lbl.textContent = `${Math.round(val * 100)}%`;
    scheduleLivePreview();
  }

  function onFreqSliderInput(val) {
    const lbl = document.getElementById("toneFreqLabel");
    if (lbl) lbl.textContent = `${val}`;
    scheduleLivePreview();
  }

  function setMode(mode) {
    activeCustomMode = mode;
    const btnRGBA = document.getElementById("btnModeRGBA");
    const btn1Bit = document.getElementById("btnMode1Bit");
    if (btnRGBA) btnRGBA.classList.toggle("active", mode === "RGBA");
    if (btn1Bit) btn1Bit.classList.toggle("active", mode === "1");
    scheduleLivePreview();
  }

  function scheduleLivePreview() {
    if (livePreviewTimer) clearTimeout(livePreviewTimer);
    livePreviewTimer = setTimeout(() => {
      renderLivePreview();
    }, 50);
  }

  async function renderLivePreview() {
    const previewBox = document.getElementById("toneSeamlessRepeatBox");
    const info = document.getElementById("tonePreviewInfo");
    const reqId = ++previewRequestId;

    try {
      if (activeCustomizerTab === "compound") {
        const bgChoice = document.getElementById("compBgSelect")?.value || "black";
        const payload = {
          background: bgChoice,
          enable_voronoi: document.getElementById("compLayerVoronoi")?.checked || false,
          voronoi_sites: parseInt(document.getElementById("compVoronoiSites")?.value || "55", 10),
          voronoi_width: 3.2,
          voronoi_seed: compSeeds.voronoi,
          enable_lightning: document.getElementById("compLayerLightning")?.checked || false,
          lightning_count: parseInt(document.getElementById("compLightningCount")?.value || "16", 10),
          lightning_width: 6.5,
          lightning_seed: compSeeds.lightning,
          enable_starbursts: document.getElementById("compLayerStarbursts")?.checked || false,
          starburst_count: parseInt(document.getElementById("compStarburstCount")?.value || "12", 10),
          starburst_seed: compSeeds.starburst,
          enable_speed_lines: document.getElementById("compLayerSpeedLines")?.checked || false,
          speed_lines_count: parseInt(document.getElementById("compSpeedCount")?.value || "120", 10),
          speed_lines_seed: compSeeds.speed,
          enable_aura: document.getElementById("compLayerAura")?.checked || false,
          aura_strands: parseInt(document.getElementById("compAuraStrands")?.value || "140", 10),
          aura_seed: compSeeds.aura,
          enable_smoke: document.getElementById("compLayerSmoke")?.checked || false,
          smoke_threshold: 0.52,
          smoke_seed: compSeeds.smoke,
          mode: activeCustomMode,
          size: 512,
          dpi: 300
        };

        const res = await fetch("/api/creative-assets/composite/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (reqId !== previewRequestId) return; // Discard stale response
        currentCustomDataUri = data.data_uri;

        if (previewBox) {
          if (bgChoice === "black") {
            previewBox.style.backgroundColor = "#000000";
          } else if (bgChoice === "white") {
            previewBox.style.backgroundColor = "#ffffff";
          } else {
            previewBox.style.backgroundColor = "#121526";
          }
          previewBox.style.backgroundImage = `url('${currentCustomDataUri}')`;
        }
        if (info) {
          info.textContent = `Compound FX Studio • Live Multi-Layer Stack (${activeCustomMode})`;
        }
      } else {
        const patternId = document.getElementById("toneCustomPatternSelect")?.value || "dot_screen_45";
        const density = parseFloat(document.getElementById("toneDensitySlider")?.value || "0.30");
        const frequency = parseInt(document.getElementById("toneFreqSlider")?.value || "24", 10);

        const res = await fetch("/api/creative-assets/screentones/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pattern_id: patternId,
            density: density,
            frequency: frequency,
            mode: activeCustomMode,
            size: 512,
            dpi: 300
          })
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (reqId !== previewRequestId) return; // Discard stale response
        currentCustomDataUri = data.data_uri;

        if (previewBox) {
          previewBox.style.backgroundColor = "#ffffff";
          previewBox.style.backgroundImage = `url('${currentCustomDataUri}')`;
        }
        if (info) {
          info.textContent = `${patternId} • Pitch locked • Sheet Export: 2300×2300px (${activeCustomMode})`;
        }
      }
    } catch (err) {
      console.warn("[ScreentoneLab] Live preview update skipped:", err.message);
    }
  }

  function setPreviewScale(scaleMode) {
    const box = document.getElementById("toneSeamlessRepeatBox");
    const btnRepeat = document.getElementById("btnPreviewRepeat");
    const btn1to1 = document.getElementById("btnPreview1to1");
    if (!box) return;

    if (scaleMode === "1to1") {
      box.style.backgroundSize = "auto";
      if (btn1to1) btn1to1.classList.add("active");
      if (btnRepeat) btnRepeat.classList.remove("active");
    } else {
      box.style.backgroundSize = "170px 170px";
      if (btnRepeat) btnRepeat.classList.add("active");
      if (btn1to1) btn1to1.classList.remove("active");
    }
  }

  async function downloadCustomTile(targetSize = 2300, targetDpi = 300) {
    if (activeCustomizerTab === "compound") {
      const payload = {
        background: document.getElementById("compBgSelect")?.value || "black",
        enable_voronoi: document.getElementById("compLayerVoronoi")?.checked || false,
        voronoi_sites: parseInt(document.getElementById("compVoronoiSites")?.value || "55", 10),
        voronoi_width: 3.2,
        voronoi_seed: compSeeds.voronoi,
        enable_lightning: document.getElementById("compLayerLightning")?.checked || false,
        lightning_count: parseInt(document.getElementById("compLightningCount")?.value || "16", 10),
        lightning_width: 6.5,
        lightning_seed: compSeeds.lightning,
        enable_starbursts: document.getElementById("compLayerStarbursts")?.checked || false,
        starburst_count: parseInt(document.getElementById("compStarburstCount")?.value || "12", 10),
        starburst_seed: compSeeds.starburst,
        enable_speed_lines: document.getElementById("compLayerSpeedLines")?.checked || false,
        speed_lines_count: parseInt(document.getElementById("compSpeedCount")?.value || "120", 10),
        speed_lines_seed: compSeeds.speed,
        enable_aura: document.getElementById("compLayerAura")?.checked || false,
        aura_strands: parseInt(document.getElementById("compAuraStrands")?.value || "140", 10),
        aura_seed: compSeeds.aura,
        enable_smoke: document.getElementById("compLayerSmoke")?.checked || false,
        smoke_threshold: 0.52,
        smoke_seed: compSeeds.smoke,
        mode: activeCustomMode,
        size: targetSize,
        dpi: targetDpi
      };

      try {
        const res = await fetch("/api/creative-assets/composite/download", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `manga_compound_fx_${targetSize}px_${targetDpi}dpi_${activeCustomMode.toLowerCase()}.png`;
        a.click();
        window.URL.revokeObjectURL(url);
      } catch (err) {
        alert("Failed to download compound screentone: " + err.message);
      }
    } else {
      const patternId = document.getElementById("toneCustomPatternSelect")?.value || "dot_screen_45";
      const density = parseFloat(document.getElementById("toneDensitySlider")?.value || "0.30");
      const frequency = parseInt(document.getElementById("toneFreqSlider")?.value || "24", 10);

      const downloadUrl = `/api/creative-assets/screentones/download/${patternId}?mode=${activeCustomMode}&size=${targetSize}&dpi=${targetDpi}&density=${density}&frequency=${frequency}`;
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `screentone_${patternId}_${targetSize}px_${targetDpi}dpi_${activeCustomMode.toLowerCase()}.png`;
      a.click();
    }
  }

  function downloadCustomSVG() {
    if (activeCustomizerTab === "compound") {
      const presetId = document.getElementById("compPresetSelect")?.value || "preset_inazuma_flash";
      const actualId = presetId === "custom" ? "preset_inazuma_flash" : presetId;
      const downloadUrl = `/api/creative-assets/screentones/download-svg/${actualId}`;
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `manga_compound_${actualId}_vector.svg`;
      a.click();
    } else {
      const patternId = document.getElementById("toneCustomPatternSelect")?.value || "dot_screen_45";
      const density = parseFloat(document.getElementById("toneDensitySlider")?.value || "0.30");
      const frequency = parseInt(document.getElementById("toneFreqSlider")?.value || "24", 10);

      const downloadUrl = `/api/creative-assets/screentones/download-svg/${patternId}?density=${density}&frequency=${frequency}`;
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `screentone_${patternId}_vector.svg`;
      a.click();
    }
  }

  function batchDownloadZip() {
    alert("All pre-rendered 300 DPI high-resolution screentones and compound FX sheets are available directly in your workspace ready for Clip Studio Paint, Photoshop, Illustrator, or Procreate!");
  }

  function openSaveModal() {
    const modal = document.getElementById("modalSaveScreentonePreset");
    if (!modal) return;
    const nameInput = document.getElementById("savePresetName");
    const catInput = document.getElementById("savePresetCategory");
    if (activeCustomizerTab === "compound") {
      const compPreset = document.getElementById("compPresetSelect")?.value || "custom";
      if (nameInput) nameInput.value = compPreset === "custom" ? "Custom Manga Compound Stack" : compPreset.replace("preset_", "").replace(/_/g, " ").toUpperCase();
      if (catInput) catInput.value = "manga_sfx";
    } else {
      const patId = document.getElementById("toneCustomPatternSelect")?.value || "dot_screen_45";
      const densityVal = document.getElementById("toneDensitySlider")?.value || "0.30";
      if (nameInput) nameInput.value = `Custom ${patId} (${Math.round(parseFloat(densityVal) * 100)}%)`;
      if (catInput) catInput.value = "basic_tone";
    }
    modal.style.display = "flex";
  }

  function closeSaveModal() {
    const modal = document.getElementById("modalSaveScreentonePreset");
    if (modal) modal.style.display = "none";
  }

  function appendSaveTag(tag) {
    const input = document.getElementById("savePresetTags");
    if (!input) return;
    const current = input.value.split(",").map(t => t.trim()).filter(Boolean);
    if (!current.includes(tag)) {
      current.push(tag);
      input.value = current.join(", ");
    }
  }

  async function submitSavePreset() {
    const name = document.getElementById("savePresetName")?.value || "Untitled Tone";
    const category = document.getElementById("savePresetCategory")?.value || "basic_tone";
    const tags = document.getElementById("savePresetTags")?.value || "";
    const notes = document.getElementById("savePresetNotes")?.value || "";

    let payload = {
      name,
      category,
      tags,
      notes,
      mode: activeCustomMode,
      preview_data_uri: currentCustomDataUri || ""
    };

    if (activeCustomizerTab === "compound") {
      payload.pattern_id = document.getElementById("compPresetSelect")?.value || "custom";
      payload.density = 0.5;
      payload.frequency = 24;
      payload.compound_config = {
        background: document.getElementById("compBgSelect")?.value || "black",
        enable_voronoi: document.getElementById("compLayerVoronoi")?.checked || false,
        voronoi_sites: parseInt(document.getElementById("compVoronoiSites")?.value || "55", 10),
        voronoi_seed: compSeeds.voronoi,
        enable_lightning: document.getElementById("compLayerLightning")?.checked || false,
        lightning_count: parseInt(document.getElementById("compLightningCount")?.value || "16", 10),
        lightning_seed: compSeeds.lightning,
        enable_starbursts: document.getElementById("compLayerStarbursts")?.checked || false,
        starburst_count: parseInt(document.getElementById("compStarburstCount")?.value || "12", 10),
        starburst_seed: compSeeds.starburst,
        enable_speed_lines: document.getElementById("compLayerSpeedLines")?.checked || false,
        speed_lines_count: parseInt(document.getElementById("compSpeedCount")?.value || "120", 10),
        speed_lines_seed: compSeeds.speed,
        enable_aura: document.getElementById("compLayerAura")?.checked || false,
        aura_strands: parseInt(document.getElementById("compAuraStrands")?.value || "140", 10),
        aura_seed: compSeeds.aura,
        enable_smoke: document.getElementById("compLayerSmoke")?.checked || false,
        smoke_seed: compSeeds.smoke
      };
    } else {
      payload.pattern_id = document.getElementById("toneCustomPatternSelect")?.value || "dot_screen_45";
      payload.density = parseFloat(document.getElementById("toneDensitySlider")?.value || "0.30");
      payload.frequency = parseInt(document.getElementById("toneFreqSlider")?.value || "24", 10);
    }

    try {
      const res = await fetch("/api/creative-assets/presets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      closeSaveModal();
      alert(`Success! Screentone preset "${name}" saved into your Python Screentone Library.`);
      if (window.ScreentonesPython?.loadLibrary) {
        window.ScreentonesPython.loadLibrary();
      }
    } catch (err) {
      alert("Failed to save preset: " + err.message);
    }
  }

  function loadPresetIntoCreator(presetData) {
    if (!presetData) return;
    if (typeof switchView === "function") {
      switchView("view-creative-assets-live", "Imprint Studio > Creative Assets > Live Screentones");
    }
    if (presetData.category === "manga_sfx" || presetData.compound_config) {
      setCustomizerTab("compound");
      const cfg = presetData.compound_config;
      if (cfg) {
        if (document.getElementById("compBgSelect")) document.getElementById("compBgSelect").value = cfg.background || "black";
        if (document.getElementById("compLayerVoronoi")) document.getElementById("compLayerVoronoi").checked = !!cfg.enable_voronoi;
        if (document.getElementById("compVoronoiSites")) document.getElementById("compVoronoiSites").value = cfg.voronoi_sites || 55;
        if (document.getElementById("compLayerLightning")) document.getElementById("compLayerLightning").checked = !!cfg.enable_lightning;
        if (document.getElementById("compLightningCount")) document.getElementById("compLightningCount").value = cfg.lightning_count || 16;
        if (document.getElementById("compLayerStarbursts")) document.getElementById("compLayerStarbursts").checked = !!cfg.enable_starbursts;
        if (document.getElementById("compStarburstCount")) document.getElementById("compStarburstCount").value = cfg.starburst_count || 12;
        if (document.getElementById("compLayerSpeedLines")) document.getElementById("compLayerSpeedLines").checked = !!cfg.enable_speed_lines;
        if (document.getElementById("compSpeedCount")) document.getElementById("compSpeedCount").value = cfg.speed_lines_count || 120;
        if (document.getElementById("compLayerAura")) document.getElementById("compLayerAura").checked = !!cfg.enable_aura;
        if (document.getElementById("compAuraStrands")) document.getElementById("compAuraStrands").value = cfg.aura_strands || 140;
        if (document.getElementById("compLayerSmoke")) document.getElementById("compLayerSmoke").checked = !!cfg.enable_smoke;
        if (cfg.voronoi_seed) compSeeds.voronoi = cfg.voronoi_seed;
        if (cfg.lightning_seed) compSeeds.lightning = cfg.lightning_seed;
        if (cfg.starburst_seed) compSeeds.starburst = cfg.starburst_seed;
        if (cfg.speed_lines_seed) compSeeds.speed = cfg.speed_lines_seed;
        if (cfg.aura_seed) compSeeds.aura = cfg.aura_seed;
        if (cfg.smoke_seed) compSeeds.smoke = cfg.smoke_seed;
      }
    } else {
      setCustomizerTab("single");
      if (document.getElementById("toneCustomPatternSelect")) document.getElementById("toneCustomPatternSelect").value = presetData.pattern_id;
      if (document.getElementById("toneDensitySlider")) {
        document.getElementById("toneDensitySlider").value = presetData.density || 0.30;
        onDensitySliderInput(presetData.density || 0.30);
      }
      if (document.getElementById("toneFreqSlider")) {
        document.getElementById("toneFreqSlider").value = presetData.frequency || 24;
        onFreqSliderInput(presetData.frequency || 24);
      }
    }
    scheduleLivePreview();
  }

  return {
    initView: loadCatalog,
    loadCatalog,
    filterFamily,
    toggleSection,
    toggleAllSections,
    toggleCustomizer,
    setCustomizerTab,
    rerollCompoundSeeds,
    onCompoundPresetSelect,
    inspectPattern,
    onCustomPatternChange,
    onDensitySliderInput,
    onFreqSliderInput,
    setMode,
    setPreviewScale,
    scheduleLivePreview,
    renderLivePreview,
    downloadCustomTile,
    downloadCustomSVG,
    batchDownloadZip,
    openSaveModal,
    closeSaveModal,
    appendSaveTag,
    submitSavePreset,
    loadPresetIntoCreator
  };
})();
