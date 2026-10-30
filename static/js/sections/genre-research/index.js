/**
 * Genre Research - Section Orchestrator (index.js)
 * 1:1 Section Hub for view-genre-research.
 * Implements Gold Standard: Pure Collapsible Cards, Zero Numbers, Modular Architecture.
 */

const GENRE_CARD_REGISTRY = [
  { id: "card-genre-market-velocity", title: "Market Velocity & Chart Distribution", render: (d) => window.renderGenreMarketVelocityCard && window.renderGenreMarketVelocityCard(d.market_velocity) },
  { id: "card-genre-trope-dna", title: "Narrative Tropes & Storytelling DNA Heatmap", render: (d) => window.renderGenreTropeDnaCard && window.renderGenreTropeDnaCard(d.trope_dna) },
  { id: "card-genre-pricing-corridor", title: "Pricing Sweetspot Corridor & Unit Economics", render: (d) => window.renderGenrePricingCorridorCard && window.renderGenrePricingCorridorCard(d.pricing_corridor) },
  { id: "card-genre-format-packaging", title: "Format Anatomy & Packaging Standards", render: (d) => window.renderGenreFormatPackagingCard && window.renderGenreFormatPackagingCard(d.format_packaging) },
  { id: "card-genre-series-funnel", title: "Series Funnel & Volume 1 Hook Dynamics", render: (d) => window.renderGenreSeriesFunnelCard && window.renderGenreSeriesFunnelCard(d.series_funnel) },
  { id: "card-genre-attack-directives", title: "Strategic Attack Directives & Indie Exploit Gaps", render: (d) => window.renderGenreAttackDirectivesCard && window.renderGenreAttackDirectivesCard(d.attack_directives) }
];

window.currentGenreData = null;

// ----------------- KPI HUD UPDATES -----------------
function updateGenreKPIs(kpi) {
  if (!kpi) return;
  const priceEl = document.getElementById("genreKpiPrice");
  const trimEl = document.getElementById("genreKpiTrim");
  const pagesEl = document.getElementById("genreKpiPages");
  const vol1El = document.getElementById("genreKpiVol1");
  const royaltyEl = document.getElementById("genreKpiRoyalty");
  const vulnCountEl = document.getElementById("genreKpiVulnCount");

  if (priceEl) priceEl.innerText = kpi.median_price || "$14.99";
  if (trimEl) trimEl.innerText = kpi.dominant_trim || '5" x 7.5"';
  if (pagesEl) pagesEl.innerText = kpi.avg_pages || "192 Pages";
  if (vol1El) vol1El.innerText = kpi.vol1_share || "44%";
  if (royaltyEl) royaltyEl.innerText = `${kpi.net_royalty_per_copy || "$4.20"} / copy`;
  if (vulnCountEl) vulnCountEl.innerText = kpi.vulnerability_count || "0";
}

// ----------------- COLLAPSIBLE CARDS CONTROLS -----------------
function toggleGenreCard(cardId) {
  const section = document.getElementById(cardId);
  if (!section) return;

  const isCollapsed = section.classList.toggle("collapsed");
  const statusEl = document.getElementById(`${cardId}-status`);
  const iconEl = document.getElementById(`${cardId}-icon`);

  if (statusEl) statusEl.innerText = isCollapsed ? "Show" : "Hide";
  if (iconEl) {
    iconEl.setAttribute("data-lucide", isCollapsed ? "chevron-down" : "chevron-up");
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

function toggleAllGenreCards() {
  const container = document.getElementById("genreCardsContainer");
  if (!container) return;
  const sections = container.querySelectorAll(".asin-collapsible-section");
  if (!sections.length) return;

  const allCollapsed = Array.from(sections).every(s => s.classList.contains("collapsed"));
  const shouldCollapse = !allCollapsed;

  sections.forEach(sec => {
    if (shouldCollapse) {
      sec.classList.add("collapsed");
    } else {
      sec.classList.remove("collapsed");
    }
    const id = sec.id;
    const statusEl = document.getElementById(`${id}-status`);
    const iconEl = document.getElementById(`${id}-icon`);
    if (statusEl) statusEl.innerText = shouldCollapse ? "Show" : "Hide";
    if (iconEl) iconEl.setAttribute("data-lucide", shouldCollapse ? "chevron-down" : "chevron-up");
  });

  const masterText = document.getElementById("masterToggleGenreText");
  const masterIcon = document.getElementById("masterToggleGenreIcon");
  if (masterText) masterText.innerText = shouldCollapse ? "Expand All" : "Collapse All";
  if (masterIcon) masterIcon.setAttribute("data-lucide", shouldCollapse ? "chevron-down" : "chevron-up");

  if (typeof refreshIcons === "function") refreshIcons();
}

// ----------------- DATA FETCHING & ORCHESTRATION -----------------
async function loadGenreResearch(genreKey = "shonen_battle", customQuery = null) {
  const statusMsg = document.getElementById("genreStatusMessage");
  const activeBadge = document.getElementById("genreActiveTargetBadge");
  const headingTitle = document.getElementById("genreHeadingTitle");

  if (statusMsg) {
    statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px;"><i data-lucide="refresh-cw" class="icon-spin" style="width:13px; height:13px;"></i> Reverse-engineering genre telemetry...</span>`;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  try {
    let url = `/api/genre-research?genre=${encodeURIComponent(genreKey)}`;
    if (customQuery) {
      url += `&q=${encodeURIComponent(customQuery)}`;
    }
    const res = await fetch(url);
    const data = await res.json();
    window.currentGenreData = data;

    if (activeBadge) activeBadge.innerText = data.genre_name || genreKey;
    if (headingTitle) headingTitle.innerText = `${data.genre_name} // Forensic Intelligence`;

    updateGenreKPIs(data.kpi);

    // Render all 6 diagnostic cards
    GENRE_CARD_REGISTRY.forEach(card => {
      try {
        card.render(data);
      } catch (err) {
        console.error(`Error rendering genre card ${card.id}:`, err);
      }
    });

    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px; color:var(--neon-emerald);"><i data-lucide="check-circle" style="width:13px; height:13px;"></i> GENRE TELEMETRY ONLINE // ${data.kpi.total_active_comps} COMPS PROFILED</span>`;
      if (typeof refreshIcons === "function") refreshIcons();
    }
  } catch (err) {
    console.error("Genre research loading failed:", err);
    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px; color:var(--neon-pink);"><i data-lucide="alert-triangle" style="width:13px; height:13px;"></i> Diagnostic error: ${err.message}</span>`;
      if (typeof refreshIcons === "function") refreshIcons();
    }
  }
}

function switchGenrePreset(genreKey) {
  document.querySelectorAll(".genre-preset-btn").forEach(btn => {
    if (btn.getAttribute("data-genre") === genreKey) btn.classList.add("active");
    else btn.classList.remove("active");
  });

  const searchInput = document.getElementById("genreSearchInput");
  if (searchInput) {
    const activeBtn = document.querySelector(`.genre-preset-btn[data-genre="${genreKey}"]`);
    if (activeBtn) searchInput.value = activeBtn.innerText.replace(/^[^\w]+/, "").trim();
  }

  loadGenreResearch(genreKey);
}

function executeGenreSearch() {
  const input = document.getElementById("genreSearchInput");
  const query = input ? input.value.trim() : "";
  if (!query) return;

  loadGenreResearch("custom", query);
}

function initGenreResearch() {
  const btn = document.getElementById("genreAnalyzeBtn");
  const input = document.getElementById("genreSearchInput");

  if (btn) {
    btn.onclick = executeGenreSearch;
  }
  if (input) {
    input.onkeydown = (e) => {
      if (e.key === "Enter") executeGenreSearch();
    };
  }

  // Load initial shonen_battle preset if not loaded
  if (!window.currentGenreData) {
    loadGenreResearch("shonen_battle");
  }
}

// Global exposure
window.initGenreResearch = initGenreResearch;
window.loadGenreResearch = loadGenreResearch;
window.switchGenrePreset = switchGenrePreset;
window.executeGenreSearch = executeGenreSearch;
window.toggleGenreCard = toggleGenreCard;
window.toggleAllGenreCards = toggleAllGenreCards;
