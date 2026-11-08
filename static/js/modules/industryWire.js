/**
 * Comic Radar OS - Industry Wire & Licensing Dispatches Controller
 * static/js/modules/industryWire.js
 *
 * Implements real-time publisher dispatches, licensing pickups,
 * wholesale distribution shifts, and creator counter-programming directives.
 */

window.IndustryWire = (function () {
  let wireData = null;
  let activeCategory = "ALL";
  let activePublisher = "ALL";
  let searchQuery = "";
  let searchTimer = null;

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ==========================================
  // 1. DATA FETCHING
  // ==========================================
  async function loadWire(forceRefresh = false) {
    const container = document.getElementById("wireDispatchesContainer");
    if (container && (!wireData || forceRefresh)) {
      container.innerHTML = `
        <div class="glass-panel" style="padding: 30px; text-align: center; color: var(--text-muted);">
          <i data-lucide="loader" class="spin" style="width: 24px; height: 24px; color: var(--neon-cyan); margin-bottom: 8px;"></i>
          <div>Connecting to Live Industry Wire...</div>
        </div>
      `;
      if (typeof refreshIcons === "function") refreshIcons();
    }

    try {
      const url = `/api/intelligence/industry-wire?category=${encodeURIComponent(activeCategory)}&publisher=${encodeURIComponent(activePublisher)}&search=${encodeURIComponent(searchQuery)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      wireData = data;

      renderHUD(data.metrics);
      renderDispatches(data.dispatches);
    } catch (err) {
      console.error("[IndustryWire] Failed to load wire feed:", err);
      if (container) {
        container.innerHTML = `
          <div class="glass-panel" style="padding: 24px; text-align: center; color: #ff5555; border-left: 4px solid #ff5555;">
            <i data-lucide="alert-circle" style="width: 24px; height: 24px; margin-bottom: 8px;"></i>
            <div>Failed to load Industry Wire: ${escapeHtml(err.message)}</div>
          </div>
        `;
        if (typeof refreshIcons === "function") refreshIcons();
      }
    }
  }

  async function syncWire() {
    const btn = document.getElementById("btnSyncWire");
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader" class="spin" style="width: 14px; height: 14px;"></i><span>Syncing Feeds...</span>`;
      if (typeof refreshIcons === "function") refreshIcons();
    }

    try {
      const res = await fetch("/api/intelligence/industry-wire/sync", { method: "POST" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      wireData = data.feed || data;

      renderHUD(wireData.metrics);
      renderDispatches(wireData.dispatches);
    } catch (err) {
      console.error("[IndustryWire] Failed to sync wire feed:", err);
      alert(`Sync failed: ${err.message}`);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="refresh-cw" style="width: 14px; height: 14px;"></i><span>Sync Wire Feed</span>`;
        if (typeof refreshIcons === "function") refreshIcons();
      }
    }
  }

  // ==========================================
  // 2. HUD RENDERING
  // ==========================================
  function renderHUD(metrics) {
    if (!metrics) return;

    const elImprints = document.getElementById("wireMetricImprints");
    if (elImprints) elImprints.textContent = `${metrics.tracked_imprints_count || 0}`;

    const elLicensing = document.getElementById("wireMetricLicensing");
    if (elLicensing) elLicensing.textContent = `${metrics.licensing_signals_count || 0}`;

    const elSolicitations = document.getElementById("wireMetricSolicitations");
    if (elSolicitations) elSolicitations.textContent = `${metrics.active_solicitations_count || 0}`;

    const elBookTrade = document.getElementById("wireMetricBookTrade");
    if (elBookTrade) elBookTrade.textContent = `${metrics.book_trade_ratio || "78%"}`;

    const elFiltered = document.getElementById("wireFilteredCount");
    if (elFiltered) elFiltered.textContent = `${metrics.filtered_dispatches_count || 0}`;
  }

  // ==========================================
  // 3. DISPATCHES STREAM RENDERING
  // ==========================================
  function renderDispatches(dispatches) {
    const container = document.getElementById("wireDispatchesContainer");
    if (!container) return;

    if (!dispatches || dispatches.length === 0) {
      container.innerHTML = `
        <div class="glass-panel" style="padding: 30px; text-align: center; color: var(--text-muted);">
          <i data-lucide="inbox" style="width: 24px; height: 24px; margin-bottom: 8px;"></i>
          <div>No industry dispatches found matching your filter criteria.</div>
        </div>
      `;
      if (typeof refreshIcons === "function") refreshIcons();
      return;
    }

    container.innerHTML = dispatches
      .map((d) => {
        const impactColor = d.impact_color || "var(--neon-cyan)";
        const tagsHtml = (d.tags || [])
          .map(
            (t) => `
            <span style="font-size: 0.7rem; font-family: var(--font-mono); color: var(--text-dim); background: rgba(255,255,255,0.05); padding: 2px 7px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.08);">
              #${escapeHtml(t)}
            </span>
          `
          )
          .join(" ");

        const dossierBtn = d.dossier_slug
          ? `
            <button 
              type="button" 
              onclick="window.IndustryWire?.jumpToPublisherDossier('${escapeHtml(d.publisher)}')" 
              class="btn-cyber" 
              style="padding: 4px 10px; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 4px;"
            >
              <i data-lucide="building" style="width: 12px; height: 12px;"></i>
              <span>Dossier</span>
            </button>
          `
          : "";

        return `
          <div class="glass-panel" style="padding: 20px; border-left: 4px solid ${impactColor}; transition: transform 0.15s, border-color 0.15s;">
            <!-- Header Row: Publisher, Impact Badge, Date -->
            <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 0.78rem; font-weight: 700; color: #fff; background: rgba(255,255,255,0.08); padding: 3px 9px; border-radius: 4px;">
                  ${escapeHtml(d.publisher)}
                </span>
                <span style="font-size: 0.7rem; font-family: var(--font-mono); font-weight: 700; color: ${impactColor}; background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: 4px; letter-spacing: 0.04em;">
                  ${escapeHtml(d.impact)}
                </span>
                <span style="font-size: 0.72rem; color: var(--text-dim); background: rgba(0,0,0,0.3); padding: 2px 6px; border-radius: 3px;">
                  ${escapeHtml(d.category)}
                </span>
              </div>
              <div style="font-size: 0.75rem; color: var(--text-dim); font-family: var(--font-mono);">
                <i data-lucide="calendar" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 3px;"></i>
                ${escapeHtml(d.date)}
              </div>
            </div>

            <!-- Headline -->
            <h3 style="font-size: 1.1rem; font-weight: 800; color: #fff; margin: 0 0 8px 0; line-height: 1.35;">
              ${escapeHtml(d.headline)}
            </h3>

            <!-- Source Link -->
            <div style="font-size: 0.75rem; color: var(--text-dim); margin-bottom: 12px;">
              <i data-lucide="link" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 3px; color: var(--neon-cyan);"></i>
              Source: <a href="${escapeHtml(d.source_url)}" target="_blank" rel="noopener noreferrer" style="color: var(--neon-cyan); text-decoration: none;">${escapeHtml(d.source_name)}</a>
            </div>

            <!-- Summary Text -->
            <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.5; margin: 0 0 14px 0;">
              ${escapeHtml(d.summary)}
            </p>

            <!-- Actionable Creator Directive Box -->
            <div style="padding: 12px 14px; background: rgba(0, 245, 212, 0.05); border: 1px solid rgba(0, 245, 212, 0.2); border-left: 3px solid var(--neon-cyan); border-radius: 6px; margin-bottom: 14px;">
              <div style="font-size: 0.72rem; font-family: var(--font-mono); font-weight: 800; color: var(--neon-cyan); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px;">
                <i data-lucide="crosshair" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 4px;"></i>
                Actionable Creator Directive
              </div>
              <div style="font-size: 0.82rem; color: #e2e8f0; line-height: 1.45;">
                ${escapeHtml(d.creator_takeaway)}
              </div>
            </div>

            <!-- Footer: Actions & Tags -->
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 10px;">
              <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                ${tagsHtml}
              </div>
              <div style="display: flex; gap: 8px; align-items: center;">
                <button 
                  type="button" 
                  onclick="window.IndustryWire?.jumpToCompetitorCalendar()" 
                  class="btn-subtle" 
                  style="padding: 4px 10px; font-size: 0.74rem; display: inline-flex; align-items: center; gap: 4px;"
                >
                  <i data-lucide="calendar" style="width: 12px; height: 12px;"></i>
                  <span>Release Calendar</span>
                </button>
                ${dossierBtn}
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  // ==========================================
  // 4. USER INTERACTIONS & FILTERS
  // ==========================================
  function filterCategory(cat) {
    activeCategory = cat;

    const pills = document.querySelectorAll("#wireCategoryPills .creator-role-tab");
    pills.forEach((p) => {
      if (p.getAttribute("data-cat") === cat) {
        p.classList.add("active");
      } else {
        p.classList.remove("active");
      }
    });

    loadWire();
  }

  function filterPublisher(pub) {
    activePublisher = pub;
    loadWire();
  }

  function onSearchInput(val) {
    searchQuery = val;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      loadWire();
    }, 250);
  }

  function jumpToPublisherDossier(name) {
    if (typeof switchView === "function") {
      switchView("view-publisher-dossier");
      setTimeout(() => {
        if (typeof searchPublisherDossier === "function") {
          searchPublisherDossier(name);
        } else if (typeof openPublisherDossier === "function") {
          openPublisherDossier(name);
        }
      }, 150);
    }
  }

  function jumpToCompetitorCalendar() {
    if (typeof switchView === "function") {
      switchView("view-competitor-calendar");
      setTimeout(() => {
        if (window.DecisionViews?.loadCompetitorCalendar) {
          window.DecisionViews.loadCompetitorCalendar();
        }
      }, 100);
    }
  }

  // Auto-init on DOMContentLoaded if active
  document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("view-industry-wire");
    if (section && section.classList.contains("active")) {
      loadWire();
    }
  });

  return {
    loadWire,
    syncWire,
    filterCategory,
    filterPublisher,
    onSearchInput,
    jumpToPublisherDossier,
    jumpToCompetitorCalendar,
  };
})();
