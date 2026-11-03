/**
 * Comic Radar OS - Movers & Shakers Module
 * Client controller for tracking rank velocity, daily sales surges,
 * and evergreen anchor titles across consecutive crawl snapshots.
 */

let currentMoversCategory = "comics_main";
let currentMoversSubTab = "climbers";
let moversCache = null;
let isMoversScanning = false;

function initMoversShakers() {
  if (!moversCache || moversCache.category_key !== currentMoversCategory) {
    loadMoversData(currentMoversCategory);
  }
}

function switchMoversCategory(categoryKey) {
  if (!categoryKey || categoryKey === currentMoversCategory) return;
  currentMoversCategory = categoryKey;

  // Update Category Pills UI
  const pills = document.querySelectorAll("#moversCategoryPills button");
  pills.forEach(btn => {
    if (btn.getAttribute("data-cat") === categoryKey) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  loadMoversData(categoryKey);
}

function switchMoversSubTab(subTabKey) {
  currentMoversSubTab = subTabKey;

  const tabDefs = [
    { id: "tab-btn-climbers", key: "climbers", color: "var(--neon-emerald)", bg: "rgba(16, 185, 129, 0.15)", border: "rgba(16, 185, 129, 0.4)" },
    { id: "tab-btn-entrants", key: "entrants", color: "#fbbf24", bg: "rgba(251, 191, 36, 0.15)", border: "rgba(251, 191, 36, 0.4)" },
    { id: "tab-btn-evergreen", key: "evergreen", color: "var(--neon-cyan)", bg: "rgba(0, 245, 212, 0.15)", border: "rgba(0, 245, 212, 0.4)" },
    { id: "tab-btn-fallers", key: "fallers", color: "var(--neon-pink)", bg: "rgba(244, 63, 94, 0.15)", border: "rgba(244, 63, 94, 0.4)" },
    { id: "tab-btn-grid", key: "grid", color: "#e2e8f0", bg: "rgba(255, 255, 255, 0.12)", border: "rgba(255, 255, 255, 0.3)" }
  ];

  tabDefs.forEach(def => {
    const btn = document.getElementById(def.id);
    if (!btn) return;
    if (def.key === subTabKey) {
      btn.classList.add("active");
      btn.style.color = def.color;
      btn.style.background = def.bg;
      btn.style.borderColor = def.border;
    } else {
      btn.classList.remove("active");
      btn.style.color = "";
      btn.style.background = "";
      btn.style.borderColor = "";
    }
  });

  renderMoversCards(subTabKey);
  if (window.lucide && typeof lucide.createIcons === "function") {
    lucide.createIcons();
  }
}

async function loadMoversData(categoryKey) {
  const container = document.getElementById("moversContentContainer");
  if (container) {
    container.innerHTML = `
      <div class="glass-panel" style="padding: 40px; text-align: center;">
        <div class="spinner" style="width: 24px; height: 24px; margin-bottom: 12px; border-width: 3px;"></div>
        <div style="font-size: 1rem; color: #fff; font-weight: 700;">Loading Movers & Shakers Telemetry...</div>
      </div>
    `;
  }

  try {
    const res = await fetch(`/api/movers-shakers?category=${encodeURIComponent(categoryKey)}`);
    const json = await res.json();

    if (!json.success || !json.data) {
      throw new Error(json.error || "Failed to retrieve movers telemetry.");
    }

    moversCache = json.data;

    // Update Counts in Sub-Tabs
    const summary = moversCache.summary || {};
    const setElemText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setElemText("countClimbers", summary.climbers_count || (moversCache.climbers ? moversCache.climbers.length : 0));
    setElemText("countEntrants", summary.new_entrants_count || (moversCache.new_entrants ? moversCache.new_entrants.length : 0));
    setElemText("countEvergreen", summary.evergreen_count || (moversCache.evergreen ? moversCache.evergreen.length : 0));
    setElemText("countFallers", summary.fallers_count || (moversCache.fallers ? moversCache.fallers.length : 0));
    setElemText("countAll", summary.tracked_items_count || (moversCache.all_items ? moversCache.all_items.length : 0));

    // Update Timestamp Pill
    const tsEl = document.getElementById("moversTimestampPill");
    if (tsEl) {
      const latestTs = moversCache.latest_scan_time ? moversCache.latest_scan_time.replace("T", " ").substring(0, 19) : "N/A";
      const prevTs = moversCache.previous_scan_time ? moversCache.previous_scan_time.replace("T", " ").substring(0, 19) : "Initial Capture";
      tsEl.innerHTML = `Latest: <strong style="color: #fff;">${latestTs}</strong> • Baseline: <span style="color: var(--neon-cyan);">${prevTs}</span> (${moversCache.scans_count || 1} scans)`;
    }

    renderMoversHero(moversCache);
    renderMoversCards(currentMoversSubTab);

    if (window.lucide && typeof lucide.createIcons === "function") {
      lucide.createIcons();
    }
  } catch (err) {
    console.error("[MoversShakers] Load Error:", err);
    if (container) {
      container.innerHTML = `
        <div class="glass-panel" style="padding: 30px; text-align: center; border-left: 4px solid var(--neon-pink);">
          <div style="font-size: 1rem; font-weight: 700; color: var(--neon-pink); margin-bottom: 6px;">Telemetry Extraction Failed</div>
          <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 14px;">${escapeHtml(err.message)}</p>
          <button onclick="loadMoversData('${categoryKey}')" class="btn-cyber" style="padding: 6px 14px; font-size: 0.8rem;">Retry Extraction</button>
        </div>
      `;
    }
  }
}

function renderMoversHero(data) {
  const container = document.getElementById("moversHeroMetricsStrip");
  if (!container) return;

  const summary = data.summary || {};
  const topClimber = summary.top_climber;
  const topNewcomer = summary.top_newcomer;
  const volatility = summary.volatility_score || 0.0;
  const scansCount = data.scans_count || 0;

  const climberText = topClimber 
    ? `<div style="font-weight: 800; color: #fff; font-size: 0.95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(topClimber.title)}">${escapeHtml(topClimber.title)}</div>
       <div style="font-size: 0.76rem; color: var(--neon-emerald); font-family: var(--font-mono); margin-top: 4px; font-weight: 700;">+${topClimber.delta} Spots (Now #${topClimber.rank}) • Est. ~${topClimber.est_daily_sales} sales/day</div>`
    : `<div style="color: var(--text-dim); font-size: 0.85rem;">No rank climb recorded yet</div>`;

  const newcomerText = topNewcomer
    ? `<div style="font-weight: 800; color: #fff; font-size: 0.95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(topNewcomer.title)}">${escapeHtml(topNewcomer.title)}</div>
       <div style="font-size: 0.76rem; color: #fbbf24; font-family: var(--font-mono); margin-top: 4px; font-weight: 700;">Chart Rank #${topNewcomer.rank} • Est. ~${topNewcomer.est_daily_sales} sales/day</div>`
    : `<div style="color: var(--text-dim); font-size: 0.85rem;">No new entrants in latest scan</div>`;

  container.innerHTML = `
    <!-- Metric 1: Top Climber -->
    <div class="glass-panel" style="padding: 16px; border-left: 3px solid var(--neon-emerald); background: rgba(16, 185, 129, 0.04);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <span style="font-size: 0.72rem; font-weight: 800; color: var(--neon-emerald); text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.05em;">Top Velocity Climber</span>
        <i data-lucide="trending-up" style="width: 15px; height: 15px; color: var(--neon-emerald);"></i>
      </div>
      ${climberText}
    </div>

    <!-- Metric 2: Breakout New Entrant -->
    <div class="glass-panel" style="padding: 16px; border-left: 3px solid #fbbf24; background: rgba(251, 191, 36, 0.04);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <span style="font-size: 0.72rem; font-weight: 800; color: #fbbf24; text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.05em;">Top New Entrant</span>
        <i data-lucide="sparkles" style="width: 15px; height: 15px; color: #fbbf24;"></i>
      </div>
      ${newcomerText}
    </div>

    <!-- Metric 3: Category Volatility -->
    <div class="glass-panel" style="padding: 16px; border-left: 3px solid var(--neon-cyan); background: rgba(0, 245, 212, 0.04);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <span style="font-size: 0.72rem; font-weight: 800; color: var(--neon-cyan); text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.05em;">Volatility Velocity</span>
        <i data-lucide="activity" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
      </div>
      <div style="font-size: 1.35rem; font-weight: 800; color: #fff; font-family: var(--font-mono);">
        ±${volatility} <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 500;">ranks/title</span>
      </div>
      <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 4px;">
        Average spot movement between consecutive intervals
      </div>
    </div>

    <!-- Metric 4: Snapshot Interval Coverage -->
    <div class="glass-panel" style="padding: 16px; border-left: 3px solid var(--neon-purple); background: rgba(168, 85, 247, 0.04);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <span style="font-size: 0.72rem; font-weight: 800; color: var(--neon-purple); text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.05em;">Telemetry Intervals</span>
        <i data-lucide="database" style="width: 15px; height: 15px; color: var(--neon-purple);"></i>
      </div>
      <div style="font-size: 1.35rem; font-weight: 800; color: #fff; font-family: var(--font-mono);">
        ${scansCount} <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 500;">Scans Saved</span>
      </div>
      <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 4px;">
        ${summary.tracked_items_count || 0} active titles indexed in live_telemetry.db
      </div>
    </div>
  `;
}

function renderMoversCards(subTab) {
  const container = document.getElementById("moversContentContainer");
  if (!container || !moversCache) return;

  let items = [];
  let tabTitle = "";
  let tabDesc = "";

  if (subTab === "climbers") {
    items = moversCache.climbers || [];
    tabTitle = "Top Velocity Climbers";
    tabDesc = "Titles demonstrating positive rank acceleration compared to the previous telemetry snapshot.";
  } else if (subTab === "entrants") {
    items = moversCache.new_entrants || [];
    tabTitle = "New Chart Entrants";
    tabDesc = "Fresh releases or viral surges breaking into the charted Top 100 for the first time in this interval.";
  } else if (subTab === "evergreen") {
    items = moversCache.evergreen || [];
    tabTitle = "Evergreen Anchors";
    tabDesc = "Consistent top-tier performers maintaining rank stability (Top 50) across multiple successive crawl cycles.";
  } else if (subTab === "fallers") {
    items = moversCache.fallers || [];
    tabTitle = "Volatility Retractions";
    tabDesc = "Titles experiencing rank cooling or post-launch fatigue in this interval.";
  } else {
    items = moversCache.all_items || [];
    tabTitle = "Complete Velocity Telemetry";
    tabDesc = "Full category crawl dataset indexed by current chart rank.";
  }

  if (!items.length) {
    container.innerHTML = `
      <div class="glass-panel" style="padding: 48px; text-align: center; border-radius: 12px;">
        <i data-lucide="search" style="width: 38px; height: 38px; color: var(--text-dim); margin-bottom: 12px;"></i>
        <div style="font-size: 1.1rem; font-weight: 800; color: #fff; margin-bottom: 6px;">No Titles in This Section</div>
        <p style="color: var(--text-muted); font-size: 0.85rem; max-width: 520px; margin: 0 auto 18px auto; line-height: 1.5;">
          ${escapeHtml(tabDesc)} Run a new crawl capture using the button above to register consecutive velocity deltas.
        </p>
      </div>
    `;
    return;
  }

  const cardsHtml = items.map(item => {
    const asin = item.asin || "";
    const title = item.title || "Untitled Comic";
    const author = item.author || "Unknown Creator";
    const rank = item.rank || 0;
    const price = item.formatted_price || `$${Number(item.price || 12.99).toFixed(2)}`;
    const rating = item.rating ? `${Number(item.rating).toFixed(1)} ★` : "--";
    const reviews = item.reviews_count ? Number(item.reviews_count).toLocaleString("en-US") : "0";
    const imageUrl = item.image_url || "";
    const amazonUrl = item.url || (asin ? `https://www.amazon.com/dp/${asin}` : "#");
    const delta = item.delta || 0;
    const estSales = item.est_daily_sales || 0;
    const surgeUnits = item.sales_surge_units || 0;

    // Delta Badge Styling
    let badgeHtml = "";
    if (subTab === "evergreen" || item.scans_held > 1) {
      badgeHtml = `<span style="display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 6px; font-size: 0.72rem; font-weight: 800; font-family: var(--font-mono); background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.35);">
        <i data-lucide="anchor" style="width: 12px; height: 12px;"></i> Avg #${item.avg_rank || rank} (${item.scans_held || 2} scans)
      </span>`;
    } else if (item.status === "climber") {
      badgeHtml = `<span style="display: inline-flex; align-items: center; gap: 3px; padding: 3px 8px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; font-family: var(--font-mono); background: rgba(16, 185, 129, 0.18); color: var(--neon-emerald); border: 1px solid rgba(16, 185, 129, 0.4);">
        <i data-lucide="arrow-up" style="width: 12px; height: 12px;"></i> +${delta}
      </span>`;
    } else if (item.status === "new_entrant") {
      badgeHtml = `<span style="display: inline-flex; align-items: center; gap: 3px; padding: 3px 8px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; font-family: var(--font-mono); background: rgba(251, 191, 36, 0.18); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.4);">
        <i data-lucide="sparkles" style="width: 12px; height: 12px;"></i> NEW
      </span>`;
    } else if (item.status === "faller") {
      badgeHtml = `<span style="display: inline-flex; align-items: center; gap: 3px; padding: 3px 8px; border-radius: 6px; font-size: 0.74rem; font-weight: 800; font-family: var(--font-mono); background: rgba(244, 63, 94, 0.18); color: var(--neon-pink); border: 1px solid rgba(244, 63, 94, 0.4);">
        <i data-lucide="arrow-down" style="width: 12px; height: 12px;"></i> ${delta}
      </span>`;
    } else {
      badgeHtml = `<span style="display: inline-flex; align-items: center; gap: 3px; padding: 3px 8px; border-radius: 6px; font-size: 0.72rem; font-weight: 700; font-family: var(--font-mono); background: rgba(255, 255, 255, 0.05); color: var(--text-dim); border: 1px solid rgba(255, 255, 255, 0.1);">
        = 0
      </span>`;
    }

    return `
      <div class="glass-panel" style="padding: 16px; border-radius: 10px; display: flex; flex-direction: column; justify-content: space-between; gap: 14px; background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(255,255,255,0.08); transition: transform 0.18s, border-color 0.18s;">
        <!-- Card Top Bar: Rank & Delta -->
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-family: var(--font-mono); font-weight: 900; font-size: 1.1rem; color: #fff; min-width: 38px;">
                #${rank}
              </span>
              ${badgeHtml}
            </div>
            <span style="font-size: 0.76rem; color: var(--neon-cyan); font-family: var(--font-mono); font-weight: 700;">
              ${price}
            </span>
          </div>

          <!-- Body: Image + Info -->
          <div style="display: flex; gap: 12px;">
            ${imageUrl 
              ? `<img src="${imageUrl}" alt="${escapeHtml(title)}" style="width: 54px; height: 76px; object-fit: cover; border-radius: 6px; border: 1px solid rgba(255,255,255,0.12); flex-shrink: 0;" loading="lazy">` 
              : `<div style="width: 54px; height: 76px; border-radius: 6px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; color: var(--text-dim); flex-shrink: 0;"><i data-lucide="book" style="width: 18px; height: 18px;"></i></div>`}
            
            <div style="flex: 1; min-width: 0;">
              <div style="font-weight: 800; font-size: 0.88rem; color: #fff; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 4px;" title="${escapeHtml(title)}">
                ${escapeHtml(title)}
              </div>
              <div style="font-size: 0.76rem; color: var(--text-dim); margin-bottom: 4px;">
                By <strong style="color: #cbd5e1;">${escapeHtml(author)}</strong>
              </div>
              <div style="font-size: 0.74rem; color: var(--text-dim);">
                <span style="color: #fbbf24;">${rating}</span> (${reviews})
              </div>
            </div>
          </div>
        </div>

        <!-- Sales Velocity & Action Buttons -->
        <div>
          <!-- Velocity Strip -->
          <div style="padding: 8px 10px; background: rgba(0, 0, 0, 0.3); border-radius: 6px; border: 1px solid rgba(255,255,255,0.05); margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
            <div style="font-size: 0.74rem; color: var(--text-muted); font-family: var(--font-mono);">
              Est. Sales: <strong style="color: #fff;">~${estSales}</strong> /day
            </div>
            ${surgeUnits > 0 ? `
              <div style="font-size: 0.70rem; font-weight: 800; color: var(--neon-emerald); font-family: var(--font-mono); background: rgba(16, 185, 129, 0.12); padding: 2px 6px; border-radius: 4px;">
                +${surgeUnits} surge
              </div>
            ` : (item.prev_rank ? `
              <div style="font-size: 0.70rem; color: var(--text-dim); font-family: var(--font-mono);">
                Prev: #${item.prev_rank}
              </div>
            ` : `
              <div style="font-size: 0.70rem; color: #fbbf24; font-family: var(--font-mono);">
                Fresh
              </div>
            `)}
          </div>

          <!-- Bottom Action Buttons: Uniform 34x34 design system -->
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <span style="font-size: 0.70rem; color: var(--text-dim); font-family: var(--font-mono);">
              ASIN: <strong style="color: var(--text-muted);">${asin || "N/A"}</strong>
            </span>
            <div style="display: flex; align-items: center; gap: 8px;">
              ${asin ? `
                <button onclick="copyText('${asin}', 'Copied ASIN ${asin} to clipboard!')" class="asin-action-btn copy" title="Copy ASIN (${asin})" aria-label="Copy ASIN">
                  <i data-lucide="copy"></i>
                </button>
                <button onclick="jumpToAsinLab('${asin}')" class="asin-action-btn analyze" title="Inspect ${asin} in ASIN Intelligence Lab" aria-label="Inspect in ASIN Lab">
                  <i data-lucide="zap"></i>
                </button>
              ` : ""}
              <a href="${amazonUrl}" target="_blank" rel="noopener" class="asin-action-btn amazon" title="View on Amazon" aria-label="View on Amazon">
                <i data-lucide="external-link"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px;">
      <div>
        <h2 style="font-size: 1.1rem; font-weight: 800; color: #fff; margin: 0 0 2px 0;">
          ${tabTitle} (${items.length})
        </h2>
        <span style="font-size: 0.78rem; color: var(--text-dim);">
          ${tabDesc}
        </span>
      </div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 14px;">
      ${cardsHtml}
    </div>
  `;
}

async function triggerMoversScan() {
  if (isMoversScanning) return;
  isMoversScanning = true;

  const btn = document.getElementById("btnMoversTriggerScan");
  const txt = document.getElementById("btnMoversScanText");
  if (btn) btn.disabled = true;
  if (txt) txt.textContent = "Extracting Snapshot...";

  try {
    const res = await fetch("/api/movers-shakers/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: currentMoversCategory })
    });
    const json = await res.json();

    if (!json.success || !json.data) {
      throw new Error(json.error || "Failed to trigger category snapshot scan.");
    }

    moversCache = json.data;
    loadMoversData(currentMoversCategory);

    if (typeof showToast === "function") {
      showToast("✓ Captured new category snapshot! Fresh rank velocity deltas computed.", "success");
    }
  } catch (err) {
    console.error("[MoversShakers] Trigger Scan Error:", err);
    alert(`Snapshot crawl failed: ${err.message}`);
  } finally {
    isMoversScanning = false;
    if (btn) btn.disabled = false;
    if (txt) txt.textContent = "Capture New Scan Snapshot";
    if (window.lucide && typeof lucide.createIcons === "function") {
      lucide.createIcons();
    }
  }
}

// Global Exports
window.initMoversShakers = initMoversShakers;
window.switchMoversCategory = switchMoversCategory;
window.switchMoversSubTab = switchMoversSubTab;
window.loadMoversData = loadMoversData;
window.triggerMoversScan = triggerMoversScan;
