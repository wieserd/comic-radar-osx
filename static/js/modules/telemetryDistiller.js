/**
 * Comic Radar OS - Live Telemetry Distiller Frontend Module (telemetryDistiller.js)
 * Analyzes scrape telemetry from live_telemetry.db and distills high-velocity
 * creators and publishers into the 4-tier institutional knowledge base.
 */

window.DistillerState = {
  creators: [],
  publishers: [],
  summary: {},
  activeDomain: "creators",
  isLoading: false
};

async function loadTelemetryDistiller() {
  const container = document.getElementById("distillerCardsContainer");
  const statusText = document.getElementById("distillerStatusText");
  if (statusText) statusText.innerText = "ANALYZING LIVE TELEMETRY CRAWLS...";

  if (container) {
    container.innerHTML = `
      <div style="text-align: center; padding: 40px; color: var(--text-muted); font-family: var(--font-mono);">
        <i data-lucide="loader" style="width: 24px; height: 24px; animation: spin 1s linear infinite; margin-bottom: 8px;"></i>
        <div>ANALYZING LIVE TELEMETRY CRAWL DATABASE...</div>
      </div>
    `;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  try {
    const res = await fetch("/api/distiller/candidates");
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to analyze telemetry.");

    window.DistillerState.creators = data.creator_candidates || [];
    window.DistillerState.publishers = data.publisher_candidates || [];
    window.DistillerState.summary = data.telemetry_summary || {};

    // Update KPI HUD
    const s = window.DistillerState.summary;
    const elItems = document.getElementById("distillerTotalItems");
    const elCreators = document.getElementById("distillerTotalCreators");
    const elUncatCreators = document.getElementById("distillerUncatalogedCreators");
    const elPublishers = document.getElementById("distillerTotalPublishers");
    const elCoverage = document.getElementById("distillerCoveragePct");

    if (elItems) elItems.innerText = s.total_scanned_items?.toLocaleString() || "0";
    if (elCreators) elCreators.innerText = s.total_creators_detected?.toLocaleString() || "0";
    if (elUncatCreators) elUncatCreators.innerText = s.creators_uncataloged?.toLocaleString() || "0";
    if (elPublishers) elPublishers.innerText = s.total_publishers_candidate?.toLocaleString() || "0";
    if (elCoverage) elCoverage.innerText = `${s.knowledge_coverage_pct || 0}%`;

    // Update tab badges
    const tabC = document.getElementById("distillerCreatorCountTab");
    const tabP = document.getElementById("distillerPublisherCountTab");
    if (tabC) tabC.innerText = window.DistillerState.creators.length;
    if (tabP) tabP.innerText = window.DistillerState.publishers.length;

    if (statusText) {
      statusText.innerText = `ONLINE // ${s.creators_uncataloged} UNCATALOGED CREATORS DISCOVERED`;
    }

    filterDistillerCandidates();
  } catch (err) {
    console.error("Telemetry Distiller Load Error:", err);
    if (container) {
      container.innerHTML = `
        <div style="padding: 24px; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px; color: #ef4444; font-family: var(--font-mono); text-align: center;">
          <i data-lucide="alert-triangle" style="width: 24px; height: 24px; margin-bottom: 6px;"></i>
          <div>TELEMETRY ANALYSIS FAILED: ${err.message}</div>
        </div>
      `;
      if (typeof refreshIcons === "function") refreshIcons();
    }
  }
}

function switchDistillerDomain(domain) {
  window.DistillerState.activeDomain = domain;
  const btnC = document.getElementById("btnDistillerTabCreators");
  const btnP = document.getElementById("btnDistillerTabPublishers");

  if (domain === "creators") {
    if (btnC) btnC.classList.add("active");
    if (btnP) btnP.classList.remove("active");
  } else {
    if (btnP) btnP.classList.add("active");
    if (btnC) btnC.classList.remove("active");
  }

  filterDistillerCandidates();
}

function filterDistillerCandidates() {
  const domain = window.DistillerState.activeDomain;
  const rawList = domain === "creators" ? window.DistillerState.creators : window.DistillerState.publishers;
  const query = (document.getElementById("distillerSearchInput")?.value || "").toLowerCase().trim();
  const uncatOnly = document.getElementById("distillerUncatalogedOnly")?.checked ?? true;

  const filtered = rawList.filter(item => {
    if (uncatOnly && item.is_cataloged) return false;
    if (query && !item.name.toLowerCase().includes(query)) return false;
    return true;
  });

  renderDistillerCards(filtered, domain);
}

function renderDistillerCards(items, domain) {
  const container = document.getElementById("distillerCardsContainer");
  if (!container) return;

  if (!items || items.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 48px 20px; background: rgba(15, 23, 42, 0.4); border: 1px dashed var(--border-subtle); border-radius: 8px;">
        <i data-lucide="check-circle" style="width: 32px; height: 32px; color: #10b981; margin-bottom: 8px;"></i>
        <div style="font-weight: 700; color: #f8fafc; font-size: 1.05rem;">All Filtered ${domain === "creators" ? "Creators" : "Publishers"} Are Distilled</div>
        <p style="color: var(--text-muted); font-size: 0.85rem; max-width: 480px; margin: 6px auto 0;">
          All candidates matching your active filters are already registered in the institutional knowledge base. Run new scans or uncheck "UNCATALOGED ONLY" to inspect cataloged records.
        </p>
      </div>
    `;
    if (typeof refreshIcons === "function") refreshIcons();
    return;
  }

  let html = `<div style="display: flex; flex-direction: column; gap: 14px;">`;

  items.forEach((it, idx) => {
    const cardId = `distill-card-${domain}-${idx}`;
    const isCataloged = it.is_cataloged;

    const urgencyColor = it.urgency_badge === "CRITICAL" ? "#ef4444" : it.urgency_badge === "HIGH" ? "#f59e0b" : "#3b82f6";
    const statusBadge = isCataloged
      ? `<span style="font-size: 0.68rem; font-weight: 700; font-family: var(--font-mono); color: #10b981; background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.3); padding: 2px 8px; border-radius: 4px;">✓ IN KNOWLEDGE BASE</span>`
      : `<span style="font-size: 0.68rem; font-weight: 700; font-family: var(--font-mono); color: ${urgencyColor}; background: rgba(245, 158, 11, 0.15); border: 1px solid ${urgencyColor}44; padding: 2px 8px; border-radius: 4px;">⚡ UNCATALOGED CANDIDATE</span>`;

    html += `
      <div class="asin-collapsible-section" id="${cardId}" style="border: 1px solid var(--border-subtle); background: rgba(15, 23, 42, 0.7); border-radius: 8px; overflow: hidden;">
        <!-- Card Header -->
        <div class="asin-collapse-header" onclick="toggleDistillerCard('${cardId}')" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; cursor: pointer; background: rgba(30, 41, 59, 0.5); user-select: none;">
          <div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <div style="font-size: 1.05rem; font-weight: 800; color: #fff;">
              ${escapeHtml(it.name)}
            </div>
            ${statusBadge}
            ${it.urgency_label ? `<span style="font-size: 0.72rem; color: #94a3b8; font-family: var(--font-mono);">${it.urgency_label}</span>` : ""}
          </div>
          <div style="display: flex; align-items: center; gap: 18px;">
            <div style="text-align: right; font-family: var(--font-mono); font-size: 0.75rem;">
              <span style="color: var(--text-muted);">PEAK:</span> <strong style="color: var(--neon-cyan);">#${it.peak_rank}</strong>
              <span style="color: var(--text-muted); margin-left: 10px;">TITLES:</span> <strong style="color: #fff;">${it.book_count}</strong>
              ${it.est_monthly_revenue ? `<span style="color: var(--text-muted); margin-left: 10px;">MO. REV:</span> <strong style="color: #10b981;">$${Math.round(it.est_monthly_revenue).toLocaleString()}</strong>` : ""}
            </div>
            <i data-lucide="chevron-down" class="collapse-icon" style="width: 16px; height: 16px; color: var(--text-muted); transition: transform 0.2s;"></i>
          </div>
        </div>

        <!-- Card Body -->
        <div class="asin-collapse-body" style="padding: 16px; display: block; border-top: 1px solid rgba(255, 255, 255, 0.05);">
          <!-- Metrics Row -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 10px; margin-bottom: 16px;">
            <div style="background: rgba(2, 6, 23, 0.5); padding: 10px; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.04);">
              <div style="font-size: 0.68rem; color: var(--text-muted); font-family: var(--font-mono); text-transform: uppercase;">Est. Monthly Sales</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-top: 2px;">${(it.est_monthly_sales || 0).toLocaleString()} units</div>
            </div>
            <div style="background: rgba(2, 6, 23, 0.5); padding: 10px; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.04);">
              <div style="font-size: 0.68rem; color: var(--text-muted); font-family: var(--font-mono); text-transform: uppercase;">Average Price</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: #fff; margin-top: 2px;">$${it.avg_price || it.median_price || "14.99"}</div>
            </div>
            <div style="background: rgba(2, 6, 23, 0.5); padding: 10px; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.04);">
              <div style="font-size: 0.68rem; color: var(--text-muted); font-family: var(--font-mono); text-transform: uppercase;">Average Rating</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: #f59e0b; margin-top: 2px;">★ ${it.avg_rating || "4.8"}</div>
            </div>
            ${it.distillation_score !== undefined ? `
            <div style="background: rgba(2, 6, 23, 0.5); padding: 10px; border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.04);">
              <div style="font-size: 0.68rem; color: var(--text-muted); font-family: var(--font-mono); text-transform: uppercase;">Distillation Score</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: var(--neon-cyan); margin-top: 2px;">${it.distillation_score}/100</div>
            </div>
            ` : ""}
          </div>

          <!-- Sample Titles in Telemetry -->
          ${it.sample_titles && it.sample_titles.length > 0 ? `
          <div style="margin-bottom: 16px;">
            <div style="font-size: 0.72rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; font-family: var(--font-mono); margin-bottom: 8px;">
              Detected Telemetry Titles (${it.sample_titles.length})
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 8px;">
              ${it.sample_titles.map(b => `
                <div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px; background: rgba(2, 6, 23, 0.6); border: 1px solid rgba(255, 255, 255, 0.04); border-radius: 6px;">
                  ${b.image_url ? `<img src="${b.image_url}" style="width: 32px; height: 44px; object-fit: cover; border-radius: 3px;" alt="cover">` : `<div style="width: 32px; height: 44px; background: #1e293b; border-radius: 3px;"></div>`}
                  <div style="overflow: hidden; flex: 1;">
                    <div style="font-size: 0.8rem; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(b.title)}">
                      ${escapeHtml(b.title)}
                    </div>
                    <div style="font-size: 0.72rem; color: #94a3b8; font-family: var(--font-mono); margin-top: 2px;">
                      Rank #${b.rank || "--"} • $${b.price || "--"} • ${b.format || "Paperback"}
                    </div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
          ` : ""}

          <!-- Action Footer -->
          <div style="display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, 0.05);">
            ${isCataloged ? `
              <button onclick="viewDistilledDossier('${escapeHtml(it.name)}', '${domain}')" class="btn-preset" style="font-size: 0.75rem; padding: 6px 14px; font-family: var(--font-mono); display: inline-flex; align-items: center; gap: 6px; color: var(--neon-cyan);">
                <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
                VIEW ${domain === "creators" ? "CREATOR" : "PUBLISHER"} DOSSIER
              </button>
            ` : `
              <button id="btnDistill-${domain}-${idx}" onclick="executeDistillation('${escapeHtml(it.name)}', '${escapeHtml(it.slug || it.name)}', '${domain}', '${cardId}')" class="btn-preset active" style="font-size: 0.78rem; padding: 7px 16px; font-family: var(--font-mono); display: inline-flex; align-items: center; gap: 6px; background: rgba(0, 245, 212, 0.15); border-color: var(--neon-cyan); color: var(--neon-cyan);">
                <i data-lucide="sparkles" style="width: 14px; height: 14px;"></i>
                <span>DISTILL TO KNOWLEDGE BASE</span>
              </button>
            `}
          </div>
        </div>
      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
  if (typeof refreshIcons === "function") refreshIcons();
}

function toggleDistillerCard(cardId) {
  const card = document.getElementById(cardId);
  if (!card) return;
  const body = card.querySelector(".asin-collapse-body");
  const icon = card.querySelector(".collapse-icon");
  if (!body) return;

  const isHidden = body.style.display === "none";
  body.style.display = isHidden ? "block" : "none";
  if (icon) {
    icon.style.transform = isHidden ? "rotate(0deg)" : "rotate(-90deg)";
  }
}

function toggleAllDistillerCards(expand) {
  const container = document.getElementById("distillerCardsContainer");
  if (!container) return;
  container.querySelectorAll(".asin-collapse-body").forEach(body => {
    body.style.display = expand ? "block" : "none";
  });
  container.querySelectorAll(".collapse-icon").forEach(icon => {
    icon.style.transform = expand ? "rotate(0deg)" : "rotate(-90deg)";
  });
}

async function executeDistillation(name, slugOrKey, domain, cardId) {
  const endpoint = domain === "creators" ? "/api/distiller/distill-creator" : "/api/distiller/distill-publisher";
  const payload = domain === "creators" ? { name: name } : { key: slugOrKey };

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Distillation failed.");

    // Update in local state
    const list = domain === "creators" ? window.DistillerState.creators : window.DistillerState.publishers;
    const item = list.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (item) {
      item.is_cataloged = true;
    }

    // Refresh UI
    filterDistillerCandidates();

    if (typeof showToast === "function") {
      showToast(`✓ Distilled '${name}' into ${domain === "creators" ? "knowledge_creators.db" : "knowledge_publishers.db"}!`, "success");
    }
  } catch (err) {
    console.error("Distillation error:", err);
    alert(`Distillation failed: ${err.message}`);
  }
}

function viewDistilledDossier(name, domain) {
  if (domain === "creators") {
    if (typeof switchView === "function") switchView("view-creator-dossier");
    setTimeout(() => {
      if (typeof searchCreatorDossier === "function") searchCreatorDossier(name);
    }, 150);
  } else {
    if (typeof switchView === "function") switchView("view-publisher-dossier");
    setTimeout(() => {
      if (typeof searchPublisherDossier === "function") searchPublisherDossier(name);
    }, 150);
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Global initialization hook
function initTelemetryDistiller() {
  loadTelemetryDistiller();
}

window.initTelemetryDistiller = initTelemetryDistiller;
window.loadTelemetryDistiller = loadTelemetryDistiller;
window.switchDistillerDomain = switchDistillerDomain;
window.filterDistillerCandidates = filterDistillerCandidates;
window.toggleDistillerCard = toggleDistillerCard;
window.toggleAllDistillerCards = toggleAllDistillerCards;
window.executeDistillation = executeDistillation;
window.viewDistilledDossier = viewDistilledDossier;
