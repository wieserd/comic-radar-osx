/**
 * Comic Radar OS - Decision Intelligence Views Controller (decisionIntelligenceViews.js)
 * Implements client-side rendering & interaction for:
 * 1. Competitor Release Calendar & Clashing Analysis (/api/intelligence/competitor-calendar)
 * 2. Multi-Region FX & International Format Economics (/api/intelligence/international/...)
 * 3. Consolidated Opportunity Inbox & Saved Searches (/api/intelligence/inbox & /searches)
 * 4. Weekly Market Intelligence Digests (/api/intelligence/reports/weekly/...)
 */

window.DecisionViews = (function () {
  let calendarData = null;
  let activeCalendarFilter = "all";

  let internationalFormats = null;

  let inboxData = null;
  let activeInboxPriority = "all";

  let savedSearches = [];
  let weeklyDigests = [];
  let activeDigest = null;

  // ==========================================
  // 1. COMPETITOR RELEASE CALENDAR
  // ==========================================
  async function syncCompetitorCalendar() {
    const btn = document.getElementById("btnRefreshCalendar");
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<i data-lucide="loader" class="spin" style="width: 14px; height: 14px;"></i><span>Syncing Market...</span>`;
      if (typeof refreshIcons === "function") refreshIcons();
    }

    try {
      const res = await fetch("/api/intelligence/competitor-calendar/sync", { method: "POST" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      calendarData = data.calendar || data;

      document.getElementById("calMetricTotalReleases").textContent =
        calendarData.total_competitor_releases_tracked ?? 0;
      document.getElementById("calMetricAvgPerMonth").textContent =
        (calendarData.average_releases_per_month ?? 0) + "/mo";
      document.getElementById("calMetricClashes").textContent =
        calendarData.clashing_warnings?.length ?? 0;
      document.getElementById("calMetricGaps").textContent =
        calendarData.release_gap_opportunities?.length ?? 0;

      renderCalendarGaps(calendarData.release_gap_opportunities || []);
      renderCalendarClashes(calendarData.clashing_warnings || []);
      renderPublisherPills(calendarData.publisher_market_share || {});
      renderCalendarTimeline();

      if (typeof showToast === "function") {
        showToast("Market Solicitations Synchronized • Radar Updated", "success");
      }
    } catch (err) {
      console.error("[DecisionViews] Error syncing competitor calendar:", err);
      await loadCompetitorCalendar();
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="refresh-cw" style="width: 14px; height: 14px;"></i><span>Sync Schedule</span>`;
        if (typeof refreshIcons === "function") refreshIcons();
      }
    }
  }

  async function loadCompetitorCalendar() {
    const timelineEl = document.getElementById("calTimelineContainer");
    if (!timelineEl) return;

    try {
      const res = await fetch("/api/intelligence/competitor-calendar");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      calendarData = await res.json();

      // Render Metrics HUD
      document.getElementById("calMetricTotalReleases").textContent =
        calendarData.total_competitor_releases_tracked ?? 0;
      document.getElementById("calMetricAvgPerMonth").textContent =
        (calendarData.average_releases_per_month ?? 0) + "/mo";
      document.getElementById("calMetricClashes").textContent =
        calendarData.clashing_warnings?.length ?? 0;
      document.getElementById("calMetricGaps").textContent =
        calendarData.release_gap_opportunities?.length ?? 0;

      // Render Gap Directives
      renderCalendarGaps(calendarData.release_gap_opportunities || []);

      // Render Clashing Directives
      renderCalendarClashes(calendarData.clashing_warnings || []);

      // Render Publisher Filter Pills
      renderPublisherPills(calendarData.publisher_market_share || {});

      // Render Timeline Stream
      renderCalendarTimeline();

      if (typeof refreshIcons === "function") refreshIcons();
    } catch (err) {
      console.error("[DecisionViews] Error loading competitor calendar:", err);
      timelineEl.innerHTML = `
        <div class="glass-panel" style="padding: 24px; text-align: center; color: #ff5757;">
          <i data-lucide="alert-circle" style="width: 24px; height: 24px; margin-bottom: 6px;"></i>
          <div>Failed to load competitor release calendar: ${err.message}</div>
        </div>
      `;
      if (typeof refreshIcons === "function") refreshIcons();
    }
  }

  function renderCalendarGaps(gaps) {
    const el = document.getElementById("calLaunchGapsContainer");
    if (!el) return;
    if (!gaps.length) {
      el.innerHTML = `<div style="font-size: 0.82rem; color: var(--text-dim); font-style: italic;">No sparse gaps detected in 90-day window.</div>`;
      return;
    }
    el.innerHTML = gaps.map(g => `
      <div style="padding: 10px 12px; border-radius: 6px; background: rgba(0,245,155,0.08); border: 1px solid rgba(0,245,155,0.25); display: flex; justify-content: space-between; align-items: center; gap: 10px;">
        <div>
          <span style="font-weight: 800; font-family: var(--font-mono); color: #00f59b; font-size: 0.85rem;">${g.month}</span>
          <div style="font-size: 0.8rem; color: #e2e8f0; margin-top: 2px;">${g.opportunity}</div>
        </div>
        <span style="font-size: 0.7rem; font-weight: 800; padding: 3px 8px; border-radius: 4px; background: rgba(0,245,155,0.2); color: #00f59b; font-family: var(--font-mono); white-space: nowrap;">PRIME WINDOW</span>
      </div>
    `).join("");
  }

  function renderCalendarClashes(clashes) {
    const el = document.getElementById("calClashesContainer");
    if (!el) return;
    if (!clashes.length) {
      el.innerHTML = `<div style="font-size: 0.82rem; color: var(--text-dim); font-style: italic;">Zero congested clashing windows detected.</div>`;
      return;
    }
    el.innerHTML = clashes.map(c => `
      <div style="padding: 10px 12px; border-radius: 6px; background: rgba(255,170,0,0.08); border: 1px solid rgba(255,170,0,0.25); display: flex; justify-content: space-between; align-items: center; gap: 10px;">
        <div>
          <span style="font-weight: 800; font-family: var(--font-mono); color: #ffaa00; font-size: 0.85rem;">${c.month} (${c.release_count} Releases)</span>
          <div style="font-size: 0.8rem; color: #e2e8f0; margin-top: 2px;">${c.warning}</div>
        </div>
        <span style="font-size: 0.7rem; font-weight: 800; padding: 3px 8px; border-radius: 4px; background: rgba(255,170,0,0.2); color: #ffaa00; font-family: var(--font-mono); white-space: nowrap;">HIGH RISK</span>
      </div>
    `).join("");
  }

  function renderPublisherPills(publishers) {
    const container = document.getElementById("calPublisherPills");
    if (!container) return;
    let html = `<button type="button" class="creator-role-tab ${activeCalendarFilter === 'all' ? 'active' : ''}" onclick="window.DecisionViews.filterCalendar('all')">All Imprints</button>`;
    for (const [pub, count] of Object.entries(publishers)) {
      const active = activeCalendarFilter === pub ? "active" : "";
      html += `<button type="button" class="creator-role-tab ${active}" onclick="window.DecisionViews.filterCalendar('${pub.replace(/'/g, "\\'")}')">${pub} (${count})</button>`;
    }
    container.innerHTML = html;
  }

  function filterCalendar(pub) {
    activeCalendarFilter = pub;
    if (calendarData) {
      renderPublisherPills(calendarData.publisher_market_share || {});
      renderCalendarTimeline();
    }
  }

  function renderCalendarTimeline() {
    const timelineEl = document.getElementById("calTimelineContainer");
    if (!timelineEl || !calendarData) return;

    const timeline = calendarData.timeline || [];
    if (!timeline.length) {
      timelineEl.innerHTML = `<div class="glass-panel" style="padding: 24px; text-align: center; color: var(--text-muted);">No releases found on calendar horizon.</div>`;
      return;
    }

    timelineEl.innerHTML = timeline.map(bin => {
      // Filter items by publisher if needed
      const filteredItems = bin.releases.filter(item => {
        if (activeCalendarFilter === "all") return true;
        return item.publisher === activeCalendarFilter;
      });

      if (!filteredItems.length && activeCalendarFilter !== "all") {
        return "";
      }

      let badgeColor = "var(--neon-cyan)";
      let badgeBg = "rgba(0, 245, 212, 0.12)";
      let statusLabel = "NORMAL DENSITY";

      if (bin.density_status === "heavy_clashing") {
        badgeColor = "#ffaa00";
        badgeBg = "rgba(255, 170, 0, 0.15)";
        statusLabel = "HEAVY CLASHING RISK";
      } else if (bin.density_status === "underserved_gap") {
        badgeColor = "#00f59b";
        badgeBg = "rgba(0, 245, 155, 0.15)";
        statusLabel = "PRIME RELEASE GAP";
      } else if (bin.density_status === "preorder_queue") {
        badgeColor = "var(--neon-purple)";
        badgeBg = "rgba(168, 85, 247, 0.15)";
        statusLabel = "PRE-ORDER QUEUE";
      }

      const cardsHtml = filteredItems.map(item => `
        <div class="glass-panel competitor-calendar-card" 
             onclick="window.DecisionViews.inspectCompetitorAsin('${item.asin}')"
             style="padding: 14px; border: 1px solid rgba(255,255,255,0.08); display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; transition: transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease;"
             onmouseover="this.style.borderColor='var(--neon-cyan)'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 16px rgba(0,245,212,0.15)';"
             onmouseout="this.style.borderColor='rgba(255,255,255,0.08)'; this.style.transform='none'; this.style.boxShadow='none';"
             title="Click to run ASIN Intelligence on ${item.title.replace(/"/g, '&quot;')} (${item.asin})">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px;">
              <span style="font-size: 0.72rem; padding: 2px 6px; border-radius: 4px; background: rgba(255,255,255,0.06); color: var(--neon-cyan); font-family: var(--font-mono);">${item.format}</span>
              <span style="font-size: 0.74rem; font-weight: 700; color: #fff; font-family: var(--font-mono);">$${item.price.toFixed(2)}</span>
            </div>
            <h4 style="font-size: 0.92rem; font-weight: 700; color: #fff; margin: 0 0 4px 0; line-height: 1.3;" title="${item.title.replace(/"/g, '&quot;')}">${item.title}</h4>
            <div style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 8px;">${item.publisher}</div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono); border-top: 1px solid rgba(255,255,255,0.05); padding-top: 8px; margin-top: 8px;">
            <span>${item.publication_date ? item.publication_date : (item.volume_number ? 'Vol. ' + item.volume_number : 'BSR #' + (item.bsr_rank || 'Unranked'))}</span>
            <span style="display: inline-flex; align-items: center; gap: 4px; color: var(--neon-cyan); font-weight: 700;">
              <i data-lucide="microscope" style="width: 12px; height: 12px;"></i> ASIN Lab
            </span>
          </div>
        </div>
      `).join("");

      return `
        <div class="glass-panel" style="padding: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <h3 style="font-size: 1.2rem; font-weight: 800; color: #fff; margin: 0; font-family: var(--font-mono);">${bin.month}</h3>
              <span style="font-size: 0.75rem; font-weight: 800; padding: 3px 8px; border-radius: 4px; background: ${badgeBg}; color: ${badgeColor}; font-family: var(--font-mono);">${statusLabel}</span>
            </div>
            <span style="font-size: 0.8rem; color: var(--text-dim); font-family: var(--font-mono);">${filteredItems.length} Title${filteredItems.length === 1 ? '' : 's'}</span>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px;">
            ${cardsHtml}
          </div>
        </div>
      `;
    }).join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function inspectCompetitorAsin(asin) {
    if (!asin) return;
    
    // 1. Switch to Comic Intelligence (ASIN Lab) view
    if (typeof switchView === "function") {
      switchView("view-asin-lab", "Deep Analysis > Comic Intelligence");
    } else if (typeof window.switchView === "function") {
      window.switchView("view-asin-lab", "Deep Analysis > Comic Intelligence");
    } else {
      const labNav = document.querySelector('.nav-link[data-view="view-asin-lab"]');
      if (labNav) labNav.click();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });

    // 2. Populate ASIN, trigger ISBN validation, and execute analysis
    setTimeout(() => {
      if (typeof window.selectLaunchpadAsin === "function") {
        window.selectLaunchpadAsin(asin);
      } else {
        const input = document.getElementById("asinSearchInput");
        const badge = document.getElementById("activeTargetBadge");
        const btn = document.getElementById("asinAnalyzeBtn");
        if (input) {
          input.value = asin;
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (badge) badge.innerText = asin;
        if (btn) {
          btn.disabled = false;
          btn.click();
        }
      }
    }, 100);
  }

  // ==========================================
  // 2. INTERNATIONAL MARKETS & FX
  // ==========================================
  async function loadInternationalFormats() {
    const catalogEl = document.getElementById("intlFormatsCatalog");
    if (!catalogEl) return;

    try {
      const res = await fetch("/api/intelligence/international/formats");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      internationalFormats = data.formats || {};

      renderFormatsCatalog(internationalFormats);
      updateIntlFormatOptions();
      if (typeof refreshIcons === "function") refreshIcons();
    } catch (err) {
      console.error("[DecisionViews] Error loading international formats:", err);
      catalogEl.innerHTML = `<div style="color: #ff5757; font-size: 0.85rem;">Failed to load technical specifications: ${err.message}</div>`;
    }
  }

  function renderFormatsCatalog(formats) {
    const catalogEl = document.getElementById("intlFormatsCatalog");
    if (!catalogEl) return;

    const cards = [];
    for (const [region, archetypes] of Object.entries(formats)) {
      for (const [archKey, spec] of Object.entries(archetypes)) {
        cards.push(`
          <div class="glass-panel" style="padding: 16px; border-left: 3px solid var(--neon-purple);">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px;">
              <span style="font-size: 0.7rem; font-weight: 800; padding: 2px 6px; border-radius: 4px; background: rgba(168,85,247,0.15); color: #c084fc; font-family: var(--font-mono); text-transform: uppercase;">${region}</span>
              <span style="font-size: 0.74rem; font-family: var(--font-mono); color: var(--neon-cyan);">${spec.trim_size}</span>
            </div>
            <h4 style="font-size: 0.98rem; font-weight: 700; color: #fff; margin: 0 0 6px 0;">${spec.name}</h4>
            <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 10px; line-height: 1.4;">
              <div>• Typical Length: ${spec.page_count_typical} pages (${spec.color})</div>
              <div>• Domestic MSRP: ${spec.domestic_currency} ${spec.typical_domestic_msrp}</div>
              <div>• Localized US MSRP: $${spec.us_localized_msrp.toFixed(2)}</div>
            </div>
            <div style="font-size: 0.74rem; color: var(--text-dim); font-family: var(--font-mono);">
              Target Print: ~$${spec.typical_print_cost_usd.toFixed(2)} / unit
            </div>
          </div>
        `);
      }
    }
    catalogEl.innerHTML = cards.join("");
  }

  function updateIntlFormatOptions() {
    const regionSelect = document.getElementById("intlSourceRegion");
    const formatSelect = document.getElementById("intlSourceFormat");
    if (!regionSelect || !formatSelect || !internationalFormats) return;

    const region = regionSelect.value;
    const archetypes = internationalFormats[region] || {};
    formatSelect.innerHTML = Object.entries(archetypes).map(([key, spec]) => `
      <option value="${key}">${spec.name}</option>
    `).join("");
  }

  async function submitIntlEvaluation(e) {
    if (e && e.preventDefault) e.preventDefault();
    const resultBox = document.getElementById("intlSimulationResults");
    if (!resultBox) return;

    const payload = {
      title: document.getElementById("intlTitle")?.value || "Untitled",
      source_region: document.getElementById("intlSourceRegion")?.value || "japan",
      source_format: document.getElementById("intlSourceFormat")?.value || "tankobon",
      target_region: document.getElementById("intlTargetRegion")?.value || "us",
      domestic_units_sold: parseInt(document.getElementById("intlDomesticUnits")?.value || "35000", 10),
      genre: document.getElementById("intlGenre")?.value || "Fantasy"
    };

    try {
      const res = await fetch("/api/intelligence/international/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      resultBox.style.display = "block";
      document.getElementById("intlResultTitle").textContent = `${data.title} (${data.adaptation_profile?.source_region?.toUpperCase()} → ${data.adaptation_profile?.target_region?.toUpperCase()})`;

      const verdict = data.strategic_verdict || "ANALYZED";
      const badge = document.getElementById("intlVerdictBadge");
      badge.textContent = verdict;
      if (verdict.includes("STRONG") || verdict.includes("BUY")) {
        badge.style.background = "rgba(0,245,155,0.2)";
        badge.style.color = "#00f59b";
      } else if (verdict.includes("CONDITIONAL")) {
        badge.style.background = "rgba(255,170,0,0.2)";
        badge.style.color = "#ffaa00";
      } else {
        badge.style.background = "rgba(255,87,87,0.2)";
        badge.style.color = "#ff5757";
      }

      const econ = data.commercial_economics || {};
      document.getElementById("intlResultMSRP").textContent = `$${(econ.target_retail_price_usd || 14.99).toFixed(2)}`;
      document.getElementById("intlResultAdaptationCost").textContent = `$${(econ.total_adaptation_cost_usd || 0).toLocaleString()}`;
      document.getElementById("intlResultBreakEven").textContent = `${(econ.break_even_units || 0).toLocaleString()} units`;
      document.getElementById("intlResultNetReturn").textContent = `$${(econ.net_publisher_margin_usd || 0).toLocaleString()}`;

      document.getElementById("intlResultDirectives").innerHTML = `
        <strong>Strategic Publishing Directive:</strong> ${data.publishing_directive || "Standard publishing corridor applies."}
        <br><span style="color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.78rem;">Arbitrage Index: ${(data.arbitrage_index || 0).toFixed(1)} / 100</span>
      `;

      if (typeof refreshIcons === "function") refreshIcons();
    } catch (err) {
      console.error("[DecisionViews] Evaluation failed:", err);
      alert(`Simulation failed: ${err.message}`);
    }
  }

  // ==========================================
  // 3. OPPORTUNITY INBOX & SAVED SEARCHES
  // ==========================================
  async function loadOpportunityInbox() {
    const feedEl = document.getElementById("inboxAlertsFeed");
    const searchesEl = document.getElementById("savedSearchesList");
    if (!feedEl) return;

    try {
      // 1. Fetch inbox signals
      const inboxRes = await fetch("/api/intelligence/inbox");
      if (inboxRes.ok) {
        const d = await inboxRes.json();
        inboxData = d.inbox || {};
        renderInboxFeed();
      }

      // 2. Fetch saved searches
      const searchRes = await fetch("/api/intelligence/searches");
      if (searchRes.ok) {
        const s = await searchRes.json();
        savedSearches = s.searches || [];
        renderSavedSearches();
      }

      // Render Metrics
      document.getElementById("inboxMetricTotal").textContent = inboxData?.alerts?.length ?? 0;
      document.getElementById("inboxMetricCritical").textContent = inboxData?.critical_count ?? 0;
      document.getElementById("inboxMetricHigh").textContent =
        (inboxData?.alerts || []).filter(a => a.priority === "high").length;
      document.getElementById("inboxMetricSavedSearches").textContent = savedSearches.length;

      if (typeof refreshIcons === "function") refreshIcons();
    } catch (err) {
      console.error("[DecisionViews] Error loading opportunity inbox:", err);
    }
  }

  function filterInbox(priority) {
    activeInboxPriority = priority;
    const pills = document.querySelectorAll("#inboxFilterPills button");
    pills.forEach(p => {
      p.classList.toggle("active", p.getAttribute("data-prio") === priority);
    });
    renderInboxFeed();
  }

  function renderInboxFeed() {
    const feedEl = document.getElementById("inboxAlertsFeed");
    if (!feedEl || !inboxData) return;

    const alerts = inboxData.alerts || [];
    const filtered = alerts.filter(a => {
      if (activeInboxPriority === "all") return true;
      return (a.priority || "").toLowerCase() === activeInboxPriority;
    });

    if (!filtered.length) {
      feedEl.innerHTML = `<div style="color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 30px;">No alerts matching priority filter.</div>`;
      return;
    }

    feedEl.innerHTML = filtered.map(item => {
      let borderLeft = "3px solid var(--neon-cyan)";
      let badgeBg = "rgba(0,245,212,0.15)";
      let badgeColor = "var(--neon-cyan)";

      if (item.priority === "critical") {
        borderLeft = "3px solid #ff5757";
        badgeBg = "rgba(255,87,87,0.18)";
        badgeColor = "#ff5757";
      } else if (item.priority === "high") {
        borderLeft = "3px solid #ffaa00";
        badgeBg = "rgba(255,170,0,0.18)";
        badgeColor = "#ffaa00";
      }

      return `
        <div class="glass-panel" style="padding: 14px; border-left: ${borderLeft};">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 0.7rem; font-weight: 800; padding: 2px 6px; border-radius: 4px; background: ${badgeBg}; color: ${badgeColor}; font-family: var(--font-mono); text-transform: uppercase;">${item.priority}</span>
              <span style="font-size: 0.74rem; color: var(--text-dim); font-family: var(--font-mono);">${(item.alert_type || '').replace(/_/g, ' ').toUpperCase()}</span>
            </div>
            <span style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">${item.asin || ''}</span>
          </div>
          <h4 style="font-size: 0.94rem; font-weight: 700; color: #fff; margin: 0 0 4px 0;">${item.headline || item.title}</h4>
          <p style="font-size: 0.83rem; color: var(--text-muted); margin: 0 0 8px 0; line-height: 1.4;">${item.message || ''}</p>
          ${item.directive ? `
            <div style="font-size: 0.78rem; padding: 6px 10px; border-radius: 4px; background: rgba(0,0,0,0.3); color: var(--neon-cyan); font-family: var(--font-mono);">
              Directive: ${item.directive}
            </div>
          ` : ''}
          <div style="display: flex; justify-content: flex-end; margin-top: 10px;">
            <button type="button" class="btn-subtle" onclick="window.PipelineBridge?.promoteOpportunityToIdeation('${item.asin || ''}', '${(item.headline || item.title || '').replace(/'/g, "\\'")}', '${(item.message || '').replace(/'/g, "\\'")}', 'Manga / Graphic Novel')" style="padding: 4px 10px; font-size: 0.72rem; display: inline-flex; align-items: center; gap: 5px; color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.35);">
              <i data-lucide="git-pull-request" style="width: 12px; height: 12px;"></i>
              <span>Promote to Ideation ➔</span>
            </button>
          </div>
        </div>
      `;
    }).join("");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  function renderSavedSearches() {
    const listEl = document.getElementById("savedSearchesList");
    if (!listEl) return;

    if (!savedSearches.length) {
      listEl.innerHTML = `<div style="color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 20px;">No saved searches yet. Click "+ New Preset" to save your custom filter criteria.</div>`;
      return;
    }

    listEl.innerHTML = savedSearches.map(s => `
      <div class="glass-panel" style="padding: 12px; border: 1px solid rgba(168, 85, 247, 0.25);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <h4 style="font-size: 0.9rem; font-weight: 700; color: #fff; margin: 0;">${s.name}</h4>
          <button onclick="window.DecisionViews.deleteSavedSearch(${s.id})" class="btn-subtle" style="padding: 2px 6px; font-size: 0.7rem; color: #ff5757; border-color: rgba(255,87,87,0.3);" title="Delete Preset">
            <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
          </button>
        </div>
        <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 6px;">
          ${s.query_text ? `Keyword: "${s.query_text}" • ` : ''}
          ${s.trope_filter ? `Trope: ${s.trope_filter} • ` : ''}
          Rank: #${s.min_rank || 1} - #${s.max_rank || 5000}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.7rem; color: var(--text-dim); font-family: var(--font-mono);">
          <span>${s.category_key || 'comics_main'}</span>
          <span>${(s.created_at || '').substring(0, 10)}</span>
        </div>
      </div>
    `).join("");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  function toggleSaveSearchForm() {
    const box = document.getElementById("savedSearchFormBox");
    if (box) {
      box.style.display = box.style.display === "none" ? "block" : "none";
    }
  }

  async function submitSavedSearch(e) {
    if (e && e.preventDefault) e.preventDefault();
    const payload = {
      name: document.getElementById("searchName")?.value || "Saved Search",
      query_text: document.getElementById("searchQueryText")?.value || "",
      category_key: "comics_main",
      min_rank: parseInt(document.getElementById("searchMinRank")?.value || "0", 10),
      max_rank: parseInt(document.getElementById("searchMaxRank")?.value || "0", 10),
      min_price: parseFloat(document.getElementById("searchMinPrice")?.value || "0.0"),
      max_price: parseFloat(document.getElementById("searchMaxPrice")?.value || "0.0"),
      trope_filter: document.getElementById("searchTrope")?.value || ""
    };

    try {
      const res = await fetch("/api/intelligence/searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      toggleSaveSearchForm();
      await loadOpportunityInbox();
    } catch (err) {
      alert(`Failed to save search preset: ${err.message}`);
    }
  }

  async function deleteSavedSearch(id) {
    if (!confirm("Delete this saved search preset?")) return;
    try {
      const res = await fetch(`/api/intelligence/searches/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadOpportunityInbox();
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    }
  }

  // ==========================================
  // 4. WEEKLY INTELLIGENCE DIGESTS
  // ==========================================
  async function loadWeeklyReports() {
    const archiveEl = document.getElementById("digestArchiveList");
    if (!archiveEl) return;

    try {
      const res = await fetch("/api/intelligence/reports/weekly");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      weeklyDigests = data.digests || [];

      renderDigestArchiveList();

      // If we have digests and none is active, pick the first
      if (weeklyDigests.length && !activeDigest) {
        await selectDigest(weeklyDigests[0].id);
      }
    } catch (err) {
      console.error("[DecisionViews] Error loading weekly digests:", err);
      archiveEl.innerHTML = `<div style="color: #ff5757; font-size: 0.8rem;">Failed to load archive: ${err.message}</div>`;
    }
  }

  function renderDigestArchiveList() {
    const archiveEl = document.getElementById("digestArchiveList");
    if (!archiveEl) return;

    if (!weeklyDigests.length) {
      archiveEl.innerHTML = `<div style="color: var(--text-muted); font-size: 0.82rem; text-align: center; padding: 20px;">No digests generated yet. Click "Synthesize Weekly Digest" to compile your first report.</div>`;
      return;
    }

    archiveEl.innerHTML = weeklyDigests.map(d => {
      const isSelected = activeDigest && activeDigest.id === d.id;
      return `
        <div onclick="window.DecisionViews.selectDigest(${d.id})" class="glass-panel" style="padding: 10px 12px; cursor: pointer; border: 1px solid ${isSelected ? 'var(--neon-emerald)' : 'rgba(255,255,255,0.06)'}; background: ${isSelected ? 'rgba(16,185,129,0.1)' : 'transparent'};">
          <div style="font-weight: 700; color: #fff; font-size: 0.88rem;">${d.week_label}</div>
          <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 2px;">${(d.generated_at || '').substring(0, 16)}</div>
        </div>
      `;
    }).join("");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function selectDigest(id) {
    try {
      const res = await fetch(`/api/intelligence/reports/weekly/${id}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      activeDigest = data.digest;

      renderActiveDigest();
      renderDigestArchiveList();
    } catch (err) {
      alert(`Failed to load digest: ${err.message}`);
    }
  }

  function renderActiveDigest() {
    const paneTitle = document.getElementById("activeDigestTitle");
    const paneMeta = document.getElementById("activeDigestMeta");
    const paneBody = document.getElementById("activeDigestBody");
    if (!paneTitle || !paneBody || !activeDigest) return;

    paneTitle.textContent = activeDigest.title || `Weekly Digest (${activeDigest.week_label})`;
    paneMeta.textContent = `Generated: ${activeDigest.generated_at} • Status: COMPLETED`;

    const payload = activeDigest.payload || {};
    const movers = payload.top_velocity_movers || [];
    const calendar = payload.competitor_calendar || {};
    const gaps = calendar.release_gap_opportunities || [];
    const clashes = calendar.clashing_warnings || [];

    paneBody.innerHTML = `
      <div style="margin-bottom: 20px; font-size: 0.95rem; line-height: 1.6; color: #cbd5e1; white-space: pre-line; background: rgba(0,0,0,0.25); padding: 16px; border-radius: 8px;">
        ${activeDigest.summary_markdown || "No markdown summary recorded."}
      </div>

      <!-- Top Velocity Movers -->
      <h3 style="font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0 0 10px 0;">Market Velocity Leaders (Top Movers)</h3>
      <div style="overflow-x: auto; margin-bottom: 24px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.84rem; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); color: var(--text-dim);">
              <th style="padding: 8px;">ASIN</th>
              <th style="padding: 8px;">Peak BSR</th>
              <th style="padding: 8px;">Est. Daily Units</th>
              <th style="padding: 8px;">Est. Monthly Units</th>
              <th style="padding: 8px;">Velocity Tier</th>
            </tr>
          </thead>
          <tbody>
            ${movers.map(m => `
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.05); color: #fff;">
                <td style="padding: 8px; font-family: var(--font-mono); color: var(--neon-cyan);">${m.asin}</td>
                <td style="padding: 8px; font-family: var(--font-mono);">#${m.best_bsr}</td>
                <td style="padding: 8px;">${m.estimated_daily_units}</td>
                <td style="padding: 8px; font-weight: 700;">${m.estimated_monthly_units.toLocaleString()}</td>
                <td style="padding: 8px;"><span style="font-size: 0.72rem; padding: 2px 6px; border-radius: 4px; background: rgba(0,245,212,0.12); color: var(--neon-cyan);">${m.velocity_tier}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Competitor Clashing & Launch Windows -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
        <div class="glass-panel" style="padding: 14px; border-left: 3px solid #00f59b;">
          <h4 style="font-size: 0.88rem; font-weight: 700; color: #00f59b; margin: 0 0 8px 0;">Prime Launch Windows</h4>
          ${gaps.length ? gaps.map(g => `<div style="font-size: 0.8rem; color: #e2e8f0; margin-bottom: 4px;">• <strong>${g.month}:</strong> ${g.opportunity}</div>`).join('') : '<div style="font-size: 0.8rem; color: var(--text-dim);">No gaps identified.</div>'}
        </div>
        <div class="glass-panel" style="padding: 14px; border-left: 3px solid #ffaa00;">
          <h4 style="font-size: 0.88rem; font-weight: 700; color: #ffaa00; margin: 0 0 8px 0;">Clashing Risk Warnings</h4>
          ${clashes.length ? clashes.map(c => `<div style="font-size: 0.8rem; color: #e2e8f0; margin-bottom: 4px;">• <strong>${c.month}:</strong> ${c.warning}</div>`).join('') : '<div style="font-size: 0.8rem; color: var(--text-dim);">No major clashing risks.</div>'}
        </div>
      </div>
    `;

    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function triggerWeeklyDigest() {
    const btn = document.getElementById("btnGenerateWeeklyReport");
    if (btn) btn.disabled = true;
    try {
      const res = await fetch("/api/intelligence/reports/weekly/generate", { method: "POST" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      await loadWeeklyReports();
      alert(`Weekly Market Digest synthesized successfully (${data.week_label || 'Current Week'})!`);
    } catch (err) {
      alert(`Synthesis failed: ${err.message}`);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function copyActiveDigestMarkdown() {
    if (!activeDigest || !activeDigest.summary_markdown) {
      alert("No active digest selected.");
      return;
    }
    navigator.clipboard.writeText(activeDigest.summary_markdown).then(() => {
      alert("Executive Digest Markdown copied to clipboard!");
    }).catch(err => {
      alert(`Copy failed: ${err.message}`);
    });
  }

  function downloadActiveDigestJSON() {
    if (!activeDigest) {
      alert("No active digest selected.");
      return;
    }
    const blob = new Blob([JSON.stringify(activeDigest, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `comic_radar_digest_${activeDigest.week_label || 'export'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return {
    loadCompetitorCalendar,
    syncCompetitorCalendar,
    inspectCompetitorAsin,
    filterCalendar,
    loadInternationalFormats,
    updateIntlFormatOptions,
    submitIntlEvaluation,
    loadOpportunityInbox,
    filterInbox,
    toggleSaveSearchForm,
    submitSavedSearch,
    deleteSavedSearch,
    loadWeeklyReports,
    selectDigest,
    triggerWeeklyDigest,
    copyActiveDigestMarkdown,
    downloadActiveDigestJSON
  };
})();
