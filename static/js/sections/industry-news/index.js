/**
 * Industry News - Section Orchestrator (index.js)
 * 1:1 Section Hub for view-industry-news.
 * Exact structural and behavioral symmetry with ASIN Intelligence Lab.
 */

const INDUSTRY_NEWS_CARD_REGISTRY = [
  { id: "sec-news-pivots", title: "Strategic Pivots & Business Model Shifts", render: (d) => window.renderStrategicPivotsCard && window.renderStrategicPivotsCard(d.strategic_pivots) },
  { id: "sec-news-expansions", title: "Catalog & Line Expansions", render: (d) => window.renderCatalogExpansionsCard && window.renderCatalogExpansionsCard(d.catalog_expansions) },
  { id: "sec-news-territory", title: "Global Territory & Localization Radar", render: (d) => window.renderTerritoryLocalizationCard && window.renderTerritoryLocalizationCard(d.territory_localization) },
  { id: "sec-news-retail", title: "Distribution Channels & Retail Shelf-Space Battle", render: (d) => window.renderRetailDistributionCard && window.renderRetailDistributionCard(d.retail_distribution) },
  { id: "sec-news-format", title: "Format Packaging Standards & Material Drift", render: (d) => window.renderNewsFormatPackagingCard && window.renderNewsFormatPackagingCard(d.format_packaging) },
  { id: "sec-news-demographic", title: "Emerging Demographic Waves & Genre Crossovers", render: (d) => window.renderDemographicWavesCard && window.renderDemographicWavesCard(d.demographic_waves) }
];

window.currentIndustryNewsData = null;

// ----------------- COLLAPSIBLE CARDS CONTROLS (Identical to ASIN Lab) -----------------
function toggleIndustryNewsCard(cardId) {
  const el = document.getElementById(cardId);
  if (!el) return;
  const isCollapsed = el.classList.toggle("collapsed");
  const icon = document.getElementById(`${cardId}-icon`);
  const status = document.getElementById(`${cardId}-status`);
  if (icon) {
    icon.setAttribute("data-lucide", isCollapsed ? "chevron-down" : "chevron-up");
  }
  if (status) {
    status.innerText = isCollapsed ? "Show" : "Hide";
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

function toggleAllIndustryNewsCards(expand) {
  const container = document.getElementById("industryNewsCardsContainer");
  if (!container) return;
  const sections = container.querySelectorAll(".asin-collapsible-section");
  sections.forEach(el => {
    const cardId = el.id;
    if (expand) {
      el.classList.remove("collapsed");
    } else {
      el.classList.add("collapsed");
    }
    const icon = document.getElementById(`${cardId}-icon`);
    const status = document.getElementById(`${cardId}-status`);
    if (icon) {
      icon.setAttribute("data-lucide", expand ? "chevron-up" : "chevron-down");
    }
    if (status) {
      status.innerText = expand ? "Hide" : "Show";
    }
  });
  if (typeof refreshIcons === "function") refreshIcons();
}

// ----------------- DATA FETCHING & ORCHESTRATION -----------------
async function loadIndustryNews() {
  const statusMsg = document.getElementById("industryNewsStatusMsg");

  if (statusMsg) {
    statusMsg.innerHTML = `<span class="pulse-dot"></span><span>GLOBAL PULSE: SYNCHRONIZING...</span>`;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  try {
    const res = await fetch("/api/industry-news");
    const data = await res.json();
    window.currentIndustryNewsData = data;

    // Render all 6 diagnostic cards
    INDUSTRY_NEWS_CARD_REGISTRY.forEach(card => {
      try {
        card.render(data);
      } catch (err) {
        console.error(`Error rendering industry news card ${card.id}:`, err);
      }
    });

    if (statusMsg) {
      statusMsg.innerHTML = `<span class="pulse-dot"></span><span>GLOBAL PULSE: ACTIVE // 6 SECTORS ONLINE</span>`;
      if (typeof refreshIcons === "function") refreshIcons();
    }
  } catch (err) {
    console.error("Industry news loading failed:", err);
    if (statusMsg) {
      statusMsg.innerHTML = `<span style="display:inline-flex; align-items:center; gap:6px; color:var(--neon-pink);"><i data-lucide="alert-triangle" style="width:13px; height:13px;"></i> Telemetry error: ${err.message}</span>`;
      if (typeof refreshIcons === "function") refreshIcons();
    }
  }
}

function initIndustryNews() {
  if (!window.currentIndustryNewsData) {
    loadIndustryNews();
  }
}

// Global exposure
window.initIndustryNews = initIndustryNews;
window.loadIndustryNews = loadIndustryNews;
window.toggleIndustryNewsCard = toggleIndustryNewsCard;
window.toggleAllIndustryNewsCards = toggleAllIndustryNewsCards;
