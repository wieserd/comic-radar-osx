/**
 * Comic Radar OS - Publisher Share Matrix & Indie Distribution Controller
 * static/js/modules/publisherShare.js
 *
 * Implements interactive market share analysis comparing conglomerate Big 4
 * dominance against Creator-Owned & KDP Self-Published titles.
 */

window.PublisherShare = (function () {
  let shareData = null;
  let currentScope = "active"; // "active" (latest 120) or "all" (full historical telemetry)
  let currentCategory = "all";
  let activeSegmentFilter = "all";
  let searchQuery = "";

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
  async function loadMatrix(forceRefresh = false) {
    const btn = document.getElementById("btnRefreshPubShare");
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader" class="spin" style="width: 14px; height: 14px;"></i><span>Loading Share...</span>`;
      if (typeof refreshIcons === "function") refreshIcons();
    }

    const tbody = document.getElementById("pubTableBody");
    if (tbody && !shareData) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10" style="padding: 30px; text-align: center; color: var(--text-muted);">
            <i data-lucide="loader" class="spin" style="width: 20px; height: 20px; color: var(--neon-cyan); margin-bottom: 6px;"></i>
            <div>Computing Publisher Share Telemetry...</div>
          </td>
        </tr>
      `;
      if (typeof refreshIcons === "function") refreshIcons();
    }

    try {
      const url = `/api/intelligence/publisher-share?scope=${encodeURIComponent(currentScope)}&category_key=${encodeURIComponent(currentCategory)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      shareData = data;

      renderHUD(data.metrics);
      renderSegmentBar(data.segments);
      renderSegmentPills(data.segments, data.imprints);
      renderDirectives(data.directives);
      renderLeagueTable();
    } catch (err) {
      console.error("[PublisherShare] Failed to load publisher share matrix:", err);
      if (tbody) {
        tbody.innerHTML = `
          <tr>
            <td colspan="10" style="padding: 24px; text-align: center; color: #ff5555;">
              <i data-lucide="alert-circle" style="width: 20px; height: 20px; margin-bottom: 6px;"></i>
              <div>Failed to load Publisher Share Matrix: ${escapeHtml(err.message)}</div>
            </td>
          </tr>
        `;
        if (typeof refreshIcons === "function") refreshIcons();
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="refresh-cw" style="width: 14px; height: 14px;"></i><span>Refresh Share</span>`;
        if (typeof refreshIcons === "function") refreshIcons();
      }
    }
  }

  // ==========================================
  // 2. HUD RENDERING
  // ==========================================
  function renderHUD(metrics) {
    if (!metrics) return;

    // Conglomerate Big 4 Share
    const elBig4 = document.getElementById("pubMetricBig4Share");
    if (elBig4) elBig4.textContent = `${metrics.conglomerate_big4_share_pct || 0}%`;

    const elBig4Sub = document.getElementById("pubMetricBig4Sub");
    if (elBig4Sub) {
      elBig4Sub.textContent = `All Conglomerates: ${metrics.conglomerate_title_share_pct || 0}% titles (${metrics.conglomerate_volume_share_pct || 0}% volume)`;
    }

    // Indie & Creator-Owned Share (scaffoldIndieShare preserves original scaffold ID)
    const elIndie = document.getElementById("scaffoldIndieShare");
    if (elIndie) elIndie.textContent = `${metrics.indie_title_share_pct || 0}%`;

    const elIndieSub = document.getElementById("pubMetricIndieSub");
    if (elIndieSub) {
      elIndieSub.textContent = `${metrics.kdp_share_pct || 0}% KDP Self-Published • ${metrics.indie_volume_share_pct || 0}% daily volume share`;
    }

    // Manga & YA Drivers Share
    const mangaYASum = Math.round(((metrics.manga_share_pct || 0) + (metrics.ya_share_pct || 0)) * 10) / 10;
    const elMangaYA = document.getElementById("pubMetricMangaYAShare");
    if (elMangaYA) elMangaYA.textContent = `${mangaYASum}%`;

    const elMangaYASub = document.getElementById("pubMetricMangaYASub");
    if (elMangaYASub) {
      elMangaYASub.textContent = `Manga: ${metrics.manga_share_pct || 0}% • YA & Middle Grade: ${metrics.ya_share_pct || 0}%`;
    }

    // Pricing Umbrella Spread
    const elPricing = document.getElementById("pubMetricPricingSpread");
    if (elPricing) {
      const spread = metrics.pricing_umbrella_spread || 0;
      elPricing.textContent = `${spread >= 0 ? "+" : ""}$${spread.toFixed(2)}`;
    }

    const elPricingSub = document.getElementById("pubMetricPricingSub");
    if (elPricingSub) {
      elPricingSub.textContent = `Conglomerate ($${(metrics.conglomerate_avg_price || 0).toFixed(2)}) vs Indie ($${(metrics.indie_avg_price || 0).toFixed(2)})`;
    }
  }

  // ==========================================
  // 3. SEGMENT DISTRIBUTION BAR
  // ==========================================
  function renderSegmentBar(segments) {
    const bar = document.getElementById("pubSegmentBar");
    if (!bar) return;

    if (!segments || segments.length === 0) {
      bar.innerHTML = `<div style="width: 100%; text-align: center; color: var(--text-dim); font-size: 0.75rem;">No segment data available</div>`;
      return;
    }

    bar.innerHTML = segments
      .map((s) => {
        const widthPct = Math.max(2, s.title_share_pct);
        return `
          <div 
            title="${escapeHtml(s.label)}: ${s.title_share_pct}% (${s.title_count} titles)"
            onclick="window.PublisherShare?.filterSegment('${s.segment_key}')"
            style="width: ${widthPct}%; height: 100%; background: ${s.color}; cursor: pointer; transition: opacity 0.2s; position: relative;"
            onmouseover="this.style.opacity='0.8'"
            onmouseout="this.style.opacity='1.0'"
          ></div>
        `;
      })
      .join("");
  }

  // ==========================================
  // 4. SEGMENT PILLS
  // ==========================================
  function renderSegmentPills(segments, imprints) {
    const container = document.getElementById("pubSegmentPills");
    if (!container) return;

    const totalCount = imprints ? imprints.length : 0;
    const elPillAll = document.getElementById("pillCountAll");
    if (elPillAll) elPillAll.textContent = totalCount;

    let html = `
      <button type="button" class="creator-role-tab ${activeSegmentFilter === "all" ? "active" : ""}" onclick="window.PublisherShare?.filterSegment('all')" data-seg="all">
        All Imprints (${totalCount})
      </button>
    `;

    (segments || []).forEach((s) => {
      const isActive = activeSegmentFilter === s.segment_key ? "active" : "";
      html += `
        <button type="button" class="creator-role-tab ${isActive}" onclick="window.PublisherShare?.filterSegment('${s.segment_key}')" data-seg="${s.segment_key}" style="border-left: 2px solid ${s.color};">
          ${escapeHtml(s.label)} (${s.title_count})
        </button>
      `;
    });

    container.innerHTML = html;
  }

  // ==========================================
  // 5. STRATEGIC DIRECTIVES
  // ==========================================
  function renderDirectives(directives) {
    const container = document.getElementById("pubDirectivesGrid");
    if (!container) return;

    if (!directives || directives.length === 0) {
      container.innerHTML = `<div class="glass-panel" style="padding: 16px; color: var(--text-dim);">No directives available.</div>`;
      return;
    }

    container.innerHTML = directives
      .map((d) => `
        <div class="glass-panel" style="padding: 18px; border-left: 4px solid ${d.badge_color || "var(--neon-cyan)"}; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
              <span style="font-size: 0.7rem; font-family: var(--font-mono); font-weight: 700; color: ${d.badge_color || "var(--neon-cyan)"}; background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 4px; letter-spacing: 0.05em;">
                ${escapeHtml(d.badge)}
              </span>
              <i data-lucide="${escapeHtml(d.icon || "compass")}" style="width: 16px; height: 16px; color: ${d.badge_color || "var(--neon-cyan)"};"></i>
            </div>
            <h4 style="font-size: 0.95rem; font-weight: 700; color: #fff; margin: 0 0 6px 0;">
              ${escapeHtml(d.title)}
            </h4>
            <p style="font-size: 0.82rem; color: var(--text-muted); line-height: 1.45; margin: 0 0 10px 0;">
              ${escapeHtml(d.summary)}
            </p>
          </div>
          <div style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.08); border-radius: 6px; padding: 10px; font-size: 0.78rem; color: #e2e8f0; line-height: 1.4;">
            <strong style="color: var(--neon-cyan); display: inline-block; margin-bottom: 2px;">Action Directive:</strong><br>
            ${escapeHtml(d.action)}
          </div>
        </div>
      `)
      .join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  // ==========================================
  // 6. IMPRINT LEAGUE TABLE
  // ==========================================
  function renderLeagueTable() {
    const tbody = document.getElementById("pubTableBody");
    const countBadge = document.getElementById("pubTableCountBadge");
    if (!tbody || !shareData) return;

    let imprints = shareData.imprints || [];

    // Filter by Segment
    if (activeSegmentFilter !== "all") {
      imprints = imprints.filter((i) => i.segment === activeSegmentFilter);
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      imprints = imprints.filter((i) =>
        i.name.toLowerCase().includes(q) ||
        (i.parent_company && i.parent_company.toLowerCase().includes(q)) ||
        (i.segment_label && i.segment_label.toLowerCase().includes(q)) ||
        (i.top_title && i.top_title.toLowerCase().includes(q))
      );
    }

    if (countBadge) {
      countBadge.textContent = `${imprints.length} Imprint${imprints.length === 1 ? "" : "s"}`;
    }

    if (imprints.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="10" style="padding: 24px; text-align: center; color: var(--text-muted);">
            No publishing imprints found matching filter criteria.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = imprints
      .map((imp) => {
        const isCong = imp.is_conglomerate;
        const congBadge = isCong
          ? `<span style="font-size: 0.68rem; color: var(--neon-purple); background: rgba(168,85,247,0.15); padding: 1px 6px; border-radius: 3px; font-family: var(--font-mono); margin-left: 6px;">CONGLOMERATE</span>`
          : `<span style="font-size: 0.68rem; color: var(--neon-cyan); background: rgba(0,243,255,0.15); padding: 1px 6px; border-radius: 3px; font-family: var(--font-mono); margin-left: 6px;">INDEPENDENT</span>`;

        const actionBtn = imp.dossier_slug
          ? `
            <button 
              type="button" 
              onclick="window.PublisherShare?.jumpToDossier('${escapeHtml(imp.name)}')" 
              class="btn-cyber" 
              style="padding: 4px 10px; font-size: 0.72rem; display: inline-flex; align-items: center; gap: 4px;"
              title="Open Forensic Publisher Dossier"
            >
              <i data-lucide="book-open" style="width: 12px; height: 12px;"></i>
              <span>Dossier</span>
            </button>
          `
          : `
            <span style="font-size: 0.72rem; color: var(--text-dim); font-style: italic;">
              Self-Published
            </span>
          `;

        return `
          <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); transition: background 0.15s;" onmouseover="this.style.background='rgba(255,255,255,0.03)'" onmouseout="this.style.background='transparent'">
            <td style="padding: 10px 12px; font-family: var(--font-mono); color: var(--text-dim); font-size: 0.8rem;">
              ${imp.rank}
            </td>
            <td style="padding: 10px 12px;">
              <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 4px;">
                <strong style="color: #fff; font-size: 0.88rem;">${escapeHtml(imp.name)}</strong>
                ${congBadge}
              </div>
              <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 2px;">
                ${escapeHtml(imp.parent_company)} • ${escapeHtml(imp.tier_badge)}
              </div>
            </td>
            <td style="padding: 10px 12px;">
              <span style="font-size: 0.76rem; color: #cbd5e1; background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 4px;">
                ${escapeHtml(imp.segment_label)}
              </span>
            </td>
            <td style="padding: 10px 12px; text-align: right; font-family: var(--font-mono); font-weight: 700; color: #fff;">
              ${imp.title_count}
            </td>
            <td style="padding: 10px 12px; text-align: right; font-family: var(--font-mono); color: var(--neon-cyan);">
              ${imp.title_share_pct}%
            </td>
            <td style="padding: 10px 12px; text-align: right; font-family: var(--font-mono); color: var(--neon-green);">
              ${(imp.est_daily_units || 0).toLocaleString()} <span style="font-size: 0.7rem; color: var(--text-dim);">(${imp.volume_share_pct}%)</span>
            </td>
            <td style="padding: 10px 12px; text-align: right; font-family: var(--font-mono); color: #f59e0b;">
              $${(imp.avg_price || 0).toFixed(2)}
            </td>
            <td style="padding: 10px 12px; font-size: 0.78rem; color: var(--text-muted); max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(imp.dominant_format)}">
              ${escapeHtml(imp.dominant_format)}
            </td>
            <td style="padding: 10px 12px; font-size: 0.78rem; color: #cbd5e1; max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHtml(imp.top_title)}">
              ${escapeHtml(imp.top_title)}
            </td>
            <td style="padding: 10px 12px; text-align: center;">
              ${actionBtn}
            </td>
          </tr>
        `;
      })
      .join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  // ==========================================
  // 7. USER INTERACTIONS
  // ==========================================
  function setScope(scope) {
    if (currentScope === scope) return;
    currentScope = scope;

    const btnActive = document.getElementById("btnScopeActive");
    const btnAll = document.getElementById("btnScopeAll");

    if (btnActive && btnAll) {
      if (scope === "active") {
        btnActive.style.background = "var(--neon-cyan)";
        btnActive.style.color = "#000";
        btnAll.style.background = "transparent";
        btnAll.style.color = "var(--text-dim)";
      } else {
        btnAll.style.background = "var(--neon-cyan)";
        btnAll.style.color = "#000";
        btnActive.style.background = "transparent";
        btnActive.style.color = "var(--text-dim)";
      }
    }

    loadMatrix();
  }

  function onCategoryChange(cat) {
    currentCategory = cat;
    loadMatrix();
  }

  function filterSegment(segKey) {
    activeSegmentFilter = segKey;

    const pills = document.querySelectorAll("#pubSegmentPills .creator-role-tab");
    pills.forEach((p) => {
      if (p.getAttribute("data-seg") === segKey) {
        p.classList.add("active");
      } else {
        p.classList.remove("active");
      }
    });

    renderLeagueTable();
  }

  function onSearchInput(val) {
    searchQuery = val;
    renderLeagueTable();
  }

  function jumpToDossier(name) {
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

  // Auto-init hook on window load
  document.addEventListener("DOMContentLoaded", () => {
    const section = document.getElementById("view-publisher-share");
    if (section && section.classList.contains("active")) {
      loadMatrix();
    }
  });

  return {
    loadMatrix,
    setScope,
    onCategoryChange,
    filterSegment,
    onSearchInput,
    jumpToDossier,
  };
})();

// Register with DecisionViews namespace for navigation compatibility
if (window.DecisionViews) {
  window.DecisionViews.loadPublisherShareMatrix = function () {
    window.PublisherShare?.loadMatrix();
  };
}
