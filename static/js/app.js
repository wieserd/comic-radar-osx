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

document.addEventListener("DOMContentLoaded", () => {
  runBootLoadingSequence();
  initSidebar();
  initViewRouting();
  initSubTabs();
  initControls();
  initKDPSimulator();
  initSpineCalculator();
  initAsinAnalyzer();
  if (typeof initGenreResearch === "function") initGenreResearch();
  if (typeof initIndustryNews === "function") initIndustryNews();
  if (typeof ConceptForge !== "undefined" && typeof ConceptForge.init === "function") ConceptForge.init();
  refreshIcons();
  loadData();
});

// ----------------- BOOT LOADING SEQUENCE -----------------
function runBootLoadingSequence() {
  const overlay = document.getElementById("systemBootOverlay");
  const bar = document.getElementById("bootProgressBar");
  const status = document.getElementById("bootStatusText");
  const percent = document.getElementById("bootPercentText");
  if (!overlay || !bar) return;

  const phases = [
    { target: 28, label: "BOOTING NEURAL TELEMETRY CORE...", wait: 120 },
    { target: 62, label: "CALIBRATING BSR CORRIDORS & ROYALTIES...", wait: 200 },
    { target: 88, label: "CONNECTING TO KDP RADAR MATRIX...", wait: 180 },
    { target: 100, label: "SYSTEM READY: TELEMETRY ONLINE", wait: 200 }
  ];

  let current = 0;
  let phaseIdx = 0;

  function nextPhase() {
    if (phaseIdx >= phases.length) {
      setTimeout(() => {
        overlay.classList.add("dismissed");
      }, 300);
      return;
    }

    const { target, label, wait } = phases[phaseIdx];
    if (status) status.innerText = label;

    const interval = setInterval(() => {
      if (current < target) {
        current += 3;
        if (current > target) current = target;
        bar.style.width = `${current}%`;
        if (percent) percent.innerText = `${current}%`;
      } else {
        clearInterval(interval);
        phaseIdx++;
        setTimeout(nextPhase, wait);
      }
    }, 18);
  }

  nextPhase();

  // Safety fallback: ensure screen is always dismissed within 2.5s max
  setTimeout(() => {
    if (overlay && !overlay.classList.contains("dismissed")) {
      overlay.classList.add("dismissed");
    }
  }, 2500);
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
  
  if (statusMsg) {
    statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="radar" style="width:14px; height:14px; color:var(--neon-cyan);"></i> Radar beam active: Crawling Amazon.com bestsellers... (Takes ~10-15s)</span>`;
    refreshIcons();
  }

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
      await loadData(catSelect.value);
    } else {
      if (statusMsg) {
        statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="alert-triangle" style="width:14px; height:14px; color:var(--neon-pink);"></i> Scan throttled: ${result.error}</span>`;
        refreshIcons();
      }
      alert("Amazon Scan Warning: " + result.error);
    }
  } catch (err) {
    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="alert-triangle" style="width:14px; height:14px; color:var(--neon-pink);"></i> Network fault during scan: ${err.message}</span>`;
      refreshIcons();
    }
  } finally {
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
    badge.style.background = "rgba(0, 245, 212, 0.15)";
    badge.style.color = "var(--neon-cyan)";
    badge.style.borderColor = "rgba(0, 245, 212, 0.45)";
    badge.innerHTML = `<i data-lucide="refresh-cw" class="icon-spin" style="width: 12px; height: 12px;"></i><span>RADAR ACTIVE • Crawling Amazon.com...</span>`;
    caption.innerText = "CRAWLING BESTSELLERS • ESTIMATING ROYALTIES • HARVESTING TROPES (10-15s)";
    if (hint) {
      hint.innerHTML = `<i data-lucide="loader-2" class="icon-spin" style="width: 13px; height: 13px; color: var(--neon-cyan);"></i><span>Please stand by • Ingesting telemetry stream</span>`;
    }
  } else if (statusOrData && statusOrData.has_data) {
    if (radarBtn) radarBtn.classList.remove("is-scanning");
    badge.style.background = "rgba(16, 185, 129, 0.14)";
    badge.style.color = "var(--neon-emerald)";
    badge.style.borderColor = "rgba(16, 185, 129, 0.38)";
    badge.innerHTML = `<i data-lucide="check-circle" style="width: 12px; height: 12px;"></i><span>TELEMETRY ONLINE • Scanned: ${esc(statusOrData.scanned_at || "Recent")}</span>`;
    caption.innerText = "System Ready: Click radar core to re-scan or select a module to begin";
    if (hint) {
      hint.innerHTML = `<i data-lucide="mouse-pointer-click" style="width: 13px; height: 13px; color: var(--neon-emerald);"></i><span>Radar Armed • Click core to re-scan bestsellers</span>`;
    }
  } else {
    if (radarBtn) radarBtn.classList.remove("is-scanning");
    badge.style.background = "rgba(245, 158, 11, 0.14)";
    badge.style.color = "var(--neon-amber)";
    badge.style.borderColor = "rgba(245, 158, 11, 0.38)";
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
