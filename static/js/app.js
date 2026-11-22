/**
 * Comic Radar OS - Main Application Orchestrator & Controller
 * Coordinates modular engines:
 * - modules/utils.js
 * - modules/navigation.js
 * - modules/calculators.js
 * - modules/blueprints.js
 * - modules/asinLab.js
 * - modules/dashboard.js
 */

window.currentData = null;

document.addEventListener("DOMContentLoaded", async () => {
  await runBootLoadingSequence();
});

// ----------------- REAL SYSTEM BOOT LOADING ORCHESTRATOR -----------------
async function runBootLoadingSequence() {
  const overlay = document.getElementById("systemBootOverlay");
  const bar = document.getElementById("bootProgressBar");
  const status = document.getElementById("bootStatusText");
  const percent = document.getElementById("bootPercentText");
  const logEl = document.getElementById("bootLogSubsystems");

  function setProgress(pct, statusLabel, logMsg, logColor = "var(--text-dim)") {
    if (bar) bar.style.width = `${pct}%`;
    if (percent) percent.innerText = `${pct}%`;
    if (status && statusLabel) status.innerText = statusLabel;
    if (logEl && logMsg) {
      const span = document.createElement("span");
      span.style.color = logColor;
      span.innerText = logMsg;
      logEl.appendChild(span);
      while (logEl.children.length > 3) {
        logEl.removeChild(logEl.firstChild);
      }
    }
  }

  // Safety fallback: ensure screen is always dismissed within 3.5s max
  const safetyTimeout = setTimeout(() => {
    if (overlay && !overlay.classList.contains("dismissed")) {
      overlay.classList.add("dismissed");
    }
  }, 3500);

  try {
    // Stage 1: UI Shell & View Routing (20%)
    setProgress(15, "MOUNTING WORKSPACE SHELL...", "[CORE] Initializing sidebar & view routers", "var(--text-dim)");
    initSidebar();
    initViewRouting();
    initSubTabs();
    initControls();
    setProgress(30, "INITIALIZING FINANCIAL LABS...", "[UI] Navigation & event listeners mounted", "var(--neon-cyan)");

    // Stage 2: Calculators & Simulation Engines (45%)
    initKDPSimulator();
    initSpineCalculator();
    initAsinAnalyzer();
    setProgress(50, "INDEXING TROPE & CREATIVE LABS...", "[CALC] KDP margin & spine calculators ready", "var(--neon-purple)");

    // Stage 3: Creative Blueprints & Series Hub (70%)
    if (typeof ConceptForge !== "undefined" && typeof ConceptForge.init === "function") ConceptForge.init();
    if (typeof initGenreResearch === "function") initGenreResearch();
    if (typeof initIndustryNews === "function") initIndustryNews();
    if (window.ProjectManager && typeof window.ProjectManager.loadProjectsList === "function") {
      await window.ProjectManager.loadProjectsList();
    }
    if (window.MangaProfile && typeof window.MangaProfile.initView === "function") {
      window.MangaProfile.initView();
    }
    setProgress(75, "CONNECTING TO DATABASE & SERIES HUB...", "[DB] workspace.db verified • Projects loaded", "var(--neon-emerald)");

    // Stage 4: Category Data & BSR Telemetry (90% -> 100%)
    refreshIcons();
    setProgress(88, "FETCHING LIVE CATEGORY TELEMETRY...", "[NET] Ingesting Amazon BSR cache & radar", "var(--neon-gold)");
    await loadData();
    setProgress(100, "SYSTEM READY: TELEMETRY ONLINE", "[SYS] All 11 narrative modules & radar ready", "var(--neon-emerald)");

    // Smooth exit
    setTimeout(() => {
      clearTimeout(safetyTimeout);
      if (overlay) overlay.classList.add("dismissed");
    }, 250);

  } catch (err) {
    console.error("Error during real boot sequence:", err);
    setProgress(100, "INITIALIZATION COMPLETE (FALLBACK)", "[WARN] Boot completed with warnings", "var(--neon-amber)");
    setTimeout(() => {
      clearTimeout(safetyTimeout);
      if (overlay) overlay.classList.add("dismissed");
    }, 200);
  }
}

// ----------------- CONTROLS & LISTENERS -----------------
function initControls() {
  const catSelect = document.getElementById("categorySelect");
  const scanBtn = document.getElementById("scanBtn");
  const partnerTagInput = document.getElementById("partnerTagInput");

  if (catSelect) {
    catSelect.addEventListener("change", () => {
      loadData(catSelect.value);
    });
  }

  if (scanBtn) {
    scanBtn.addEventListener("click", () => {
      triggerScan();
    });
  }

  if (partnerTagInput) {
    partnerTagInput.addEventListener("input", () => {
      const display = document.getElementById("settingsTagDisplay");
      if (display) display.innerText = partnerTagInput.value || "None configured";
    });
  }

  const tmToggle = document.getElementById("tmFilterToggle");
  if (tmToggle && catSelect) {
    tmToggle.addEventListener("change", () => {
      loadData(catSelect.value);
    });
  }

  // Permanent Idea Vault Listeners
  const vaultSearch = document.getElementById("vaultSearchInput");
  const vaultCat = document.getElementById("vaultCategoryFilter");
  const vaultFav = document.getElementById("vaultFavFilter");

  if (vaultSearch) vaultSearch.addEventListener("input", loadVaultBlueprints);
  if (vaultCat) vaultCat.addEventListener("change", loadVaultBlueprints);
  if (vaultFav) vaultFav.addEventListener("change", loadVaultBlueprints);
}

// ----------------- API DATA FETCHING -----------------
async function loadData(categoryKey = null) {
  const catSelect = document.getElementById("categorySelect");
  const cat = categoryKey || (catSelect ? catSelect.value : "comics_main");
  const statusMsg = document.getElementById("statusMessage");
  const exportBtn = document.getElementById("exportCsvBtn");
  const tmToggle = document.getElementById("tmFilterToggle");
  const filterTrademarks = tmToggle ? tmToggle.checked : true;
  
  if (exportBtn) {
    exportBtn.href = `/api/export-csv?category=${cat}`;
  }

  if (statusMsg) {
    statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="refresh-cw" class="icon-spin" style="width:13px; height:13px;"></i> Synchronizing node for <span style="color:var(--neon-cyan);">${cat}</span>...</span>`;
    refreshIcons();
  }

  try {
    const res = await fetch(`/api/data?category=${cat}&filter_trademarks=${filterTrademarks}`);
    const data = await res.json();
    window.currentData = data;
    updateStandbyTelemetryStatus(data);

    if (!data.has_data) {
      if (statusMsg) {
        statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="alert-circle" style="width:14px; height:14px; color:var(--neon-amber);"></i> No scan data found for this category. Click <strong style="color:var(--neon-cyan);">SCAN RADAR</strong> to perform initial scan.</span>`;
        refreshIcons();
      }
      resetDashboardEmpty();
      return;
    }

    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="check-circle" style="width:13px; height:13px; color:var(--neon-emerald);"></i> ONLINE • Scanned: <span style="color:#fff;">${data.scanned_at}</span> (Amazon.com)</span>`;
      refreshIcons();
    }
    renderDashboard(data);
  } catch (err) {
    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="alert-triangle" style="width:14px; height:14px; color:var(--neon-pink);"></i> Connection error: ${err.message}</span>`;
      refreshIcons();
    }
  }
}

async function triggerScan() {
  const catSelect = document.getElementById("categorySelect");
  const scanBtn = document.getElementById("scanBtn");
  const partnerTagInput = document.getElementById("partnerTagInput");
  const pagesSelect = document.getElementById("scanPagesSelect");
  const statusMsg = document.getElementById("statusMessage");

  if (!catSelect || !scanBtn) return;

  const originalText = scanBtn.innerHTML;
  scanBtn.classList.add("scanning");
  scanBtn.innerHTML = `<span class="spinner"></span> <span>SCANNING...</span>`;
  updateStandbyTelemetryStatus({ is_scanning: true });

  const scanStages = [
    "Radar active: Connecting to Amazon bestseller index...",
    "Extracting ASIN pricing corridors & BSR velocity...",
    "Cross-referencing trope signatures & market demand...",
    "Synthesizing catalog telemetry into workspace.db..."
  ];
  let stageIdx = 0;

  if (statusMsg) {
    statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="radar" class="icon-spin" style="width:14px; height:14px; color:var(--neon-cyan);"></i> ${scanStages[0]}</span>`;
    refreshIcons();
  }

  const stageTimer = setInterval(() => {
    stageIdx = (stageIdx + 1) % scanStages.length;
    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="radar" class="icon-spin" style="width:14px; height:14px; color:var(--neon-cyan);"></i> ${scanStages[stageIdx]}</span>`;
      refreshIcons();
    }
  }, 2600);

  try {
    const res = await fetch("/api/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_key: catSelect.value,
        pages: parseInt(pagesSelect ? pagesSelect.value : "2") || 2,
        partner_tag: partnerTagInput ? partnerTagInput.value.trim() : ""
      })
    });

    const result = await res.json();
    if (result.success) {
      if (statusMsg) {
        statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="check-circle" style="width:13px; height:13px; color:var(--neon-emerald);"></i> Radar scan successful: ${result.item_count} bestsellers captured.</span>`;
        refreshIcons();
      }
      if (window.showAppToast) {
        window.showAppToast(`✓ Radar scan captured ${result.item_count} bestsellers!`, "success");
      }
      await loadData(catSelect.value);
    } else {
      if (statusMsg) {
        statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="alert-triangle" style="width:14px; height:14px; color:var(--neon-pink);"></i> Scan throttled: ${result.error}</span>`;
        refreshIcons();
      }
      if (window.showAppToast) {
        window.showAppToast("Amazon Scan Warning: " + result.error, "warning");
      } else {
        alert("Amazon Scan Warning: " + result.error);
      }
    }
  } catch (err) {
    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="alert-triangle" style="width:14px; height:14px; color:var(--neon-pink);"></i> Network fault during scan: ${err.message}</span>`;
      refreshIcons();
    }
  } finally {
    clearInterval(stageTimer);
    scanBtn.classList.remove("scanning");
    scanBtn.innerHTML = originalText;
    updateStandbyTelemetryStatus(window.currentData);
    refreshIcons();
  }
}

// ----------------- STANDBY RADAR TELEMETRY CONTROLLER -----------------
function updateStandbyTelemetryStatus(statusOrData) {
  const badge = document.getElementById("standbyTelemetryBadge");
  const caption = document.getElementById("standbyCaptionText");
  const radarBtn = document.getElementById("standbyRadarBtn");
  const hint = document.getElementById("standbyClickHint");

  if (!badge || !caption) return;

  const esc = typeof escapeHtml === "function" ? escapeHtml : (s) => (s == null ? "" : String(s));

  if (statusOrData && statusOrData.is_scanning) {
    if (radarBtn) radarBtn.classList.add("is-scanning");
    badge.style.background = "rgba(240, 68, 85, 0.15)";
    badge.style.color = "var(--neon-cyan)";
    badge.style.borderColor = "rgba(240, 68, 85, 0.45)";
    badge.innerHTML = `<i data-lucide="refresh-cw" class="icon-spin" style="width: 12px; height: 12px;"></i><span>RADAR ACTIVE • Crawling Amazon.com...</span>`;
    caption.innerText = "CRAWLING BESTSELLERS • ESTIMATING ROYALTIES • HARVESTING TROPES (10-15s)";
    if (hint) {
      hint.innerHTML = `<i data-lucide="loader-2" class="icon-spin" style="width: 13px; height: 13px; color: var(--neon-cyan);"></i><span>Please stand by • Ingesting telemetry stream</span>`;
    }
  } else if (statusOrData && statusOrData.has_data) {
    if (radarBtn) radarBtn.classList.remove("is-scanning");
    badge.style.background = "rgba(46, 204, 113, 0.14)";
    badge.style.color = "var(--status-success, #2ECC71)";
    badge.style.borderColor = "rgba(46, 204, 113, 0.38)";
    badge.innerHTML = `<i data-lucide="check-circle" style="width: 12px; height: 12px;"></i><span>TELEMETRY ONLINE • Scanned: ${esc(statusOrData.scanned_at || "Recent")}</span>`;
    caption.innerText = "System Ready: Click radar core to re-scan or select a module to begin";
    if (hint) {
      hint.innerHTML = `<i data-lucide="mouse-pointer-click" style="width: 13px; height: 13px; color: var(--status-success, #2ECC71);"></i><span>Radar Armed • Click core to re-scan bestsellers</span>`;
    }
  } else {
    if (radarBtn) radarBtn.classList.remove("is-scanning");
    badge.style.background = "rgba(243, 156, 18, 0.14)";
    badge.style.color = "var(--status-warning, #F39C12)";
    badge.style.borderColor = "rgba(243, 156, 18, 0.38)";
    badge.innerHTML = `<i data-lucide="alert-triangle" style="width: 12px; height: 12px;"></i><span>DATABASE EMPTY • No scan data found</span>`;
    caption.innerText = "No telemetry ingested yet: Click radar core to run initial scan";
    if (hint) {
      hint.innerHTML = `<i data-lucide="mouse-pointer-click" style="width: 13px; height: 13px; color: var(--neon-cyan);"></i><span>CLICK RADAR CORE TO START FIRST SCAN (TOP 100)</span>`;
    }
  }
  refreshIcons();
}

function triggerStandbyScan() {
  const radarBtn = document.getElementById("standbyRadarBtn");
  if (radarBtn && radarBtn.classList.contains("is-scanning")) return;
  triggerScan();
}

// ----------------- RENDER PIPELINE -----------------
function renderDashboard(data) {
  if (typeof renderBlueprints === "function") renderBlueprints(data.blueprints);
  if (typeof renderCoverVault === "function") renderCoverVault();
  if (typeof renderSeoLab === "function") renderSeoLab(data.keywords);
  if (typeof initCategoryDeepdives === "function") initCategoryDeepdives();
  refreshIcons();

  // Settings & Scaffolding sync
  const indieDisplay = document.getElementById("scaffoldIndieShare");
  if (indieDisplay && data.kpi) {
    indieDisplay.innerText = `${data.kpi.indie_pct || 0}%`;
  }
}

function resetDashboardEmpty() {
  const blueprintsContainer = document.getElementById("blueprintsContainer");
  if (blueprintsContainer) blueprintsContainer.innerHTML = "";
}

function renderCoverVault() {
  const grid = document.getElementById("coverVaultGrid");
  if (!grid || !window.currentData || !window.currentData.items) return;

  grid.innerHTML = window.currentData.items.map(item => {
    if (!item.image_url) return "";
    return `
      <div class="cover-vault-item">
        <div class="cover-vault-rank">#${item.rank}</div>
        <a href="${item.url || '#'}" target="_blank" rel="noopener" title="${typeof escapeHtml === 'function' ? escapeHtml(item.title) : item.title}">
          <img src="${item.image_url}" alt="${typeof escapeHtml === 'function' ? escapeHtml(item.title) : item.title}" loading="lazy">
        </a>
      </div>
    `;
  }).join("");
}

window.renderDashboard = renderDashboard;
window.resetDashboardEmpty = resetDashboardEmpty;
window.renderCoverVault = renderCoverVault;
window.triggerStandbyScan = triggerStandbyScan;
window.updateStandbyTelemetryStatus = updateStandbyTelemetryStatus;
