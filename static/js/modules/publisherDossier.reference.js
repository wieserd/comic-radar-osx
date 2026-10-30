/**
 * Comic Radar - Publisher Dossier Module (publisherDossier.js)
 * Twin-Engine Architecture:
 * 1. Deep Publisher Dossier (6-Card ASIN Lab standard forensic deep-dive)
 * 2. Bestseller Publisher Radar (Directory of comic, manga & indie publishers)
 * Fully localized in English.
 */

let allPublishersData = [];
let currentPublisherDossier = null;
let currentPublisherCategory = "ALL";
let currentPublisherSearch = "";
let currentPublisherTab = "deep_dossier"; // "deep_dossier" or "bestseller_radar"
let starredPublishersSet = new Set();
let starredPublishersList = [];
let filterOnlyStarredPublishers = false;

const LANDMARK_PUBLISHER_PRESETS = [
  "VIZ Media",
  "Marvel Comics",
  "DC Comics",
  "Image Comics",
  "Kodansha USA",
  "Dark Horse"
];

// ==========================================
// 1. STARRED & FAVORITES MANAGEMENT
// ==========================================

async function loadStarredPublishers() {
  try {
    const res = await fetch("/api/publishers/favorites");
    const data = await res.json();
    if (data.success && data.favorites) {
      starredPublishersList = data.favorites;
      starredPublishersSet = new Set(data.favorites.map(f => f.name.toLowerCase()));
    }
  } catch (err) {
    console.error("loadStarredPublishers error:", err);
  }
}

async function togglePublisherStar(publisherName, category = "Comic", tier = "Major") {
  try {
    const res = await fetch("/api/publishers/favorites/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: publisherName, category, tier })
    });
    const data = await res.json();
    if (data.success && data.result) {
      const isStarred = data.result.is_starred;
      const lower = publisherName.toLowerCase();
      if (isStarred) {
        starredPublishersSet.add(lower);
      } else {
        starredPublishersSet.delete(lower);
      }
      updatePublisherStarButtons(publisherName, isStarred);
      loadStarredPublishers();
      if (currentPublisherTab === "bestseller_radar") {
        renderPublisherRadarGrid();
      }
    }
  } catch (err) {
    console.error("togglePublisherStar error:", err);
  }
}

function updatePublisherStarButtons(name, isStarred) {
  const norm = name.toLowerCase();
  document.querySelectorAll(`[data-pub-star="${norm}"]`).forEach(btn => {
    btn.innerHTML = isStarred
      ? '<i data-lucide="star" style="width: 15px; height: 15px; fill: var(--neon-gold); color: var(--neon-gold);"></i>'
      : '<i data-lucide="star" style="width: 15px; height: 15px; color: var(--text-dim);"></i>';
  });
  if (typeof refreshIcons === "function") refreshIcons();
}

// ==========================================
// 2. TAB MANAGEMENT & SWITCHING
// ==========================================

function switchPublisherTab(tabName) {
  currentPublisherTab = tabName;
  const tabDeep = document.getElementById("publisherDeepDossierTab");
  const tabRadar = document.getElementById("publisherBestsellerRadarTab");
  const btnDeep = document.getElementById("btnTabPublisherDeep");
  const btnRadar = document.getElementById("btnTabPublisherRadar");

  if (tabName === "deep_dossier") {
    if (tabDeep) tabDeep.style.display = "block";
    if (tabRadar) tabRadar.style.display = "none";
    if (btnDeep) btnDeep.classList.add("active-tab");
    if (btnRadar) btnRadar.classList.remove("active-tab");

    if (!currentPublisherDossier) {
      loadPublisherDeepDossier("VIZ Media");
    }
  } else {
    if (tabDeep) tabDeep.style.display = "none";
    if (tabRadar) tabRadar.style.display = "block";
    if (btnDeep) btnDeep.classList.remove("active-tab");
    if (btnRadar) btnRadar.classList.add("active-tab");

    loadPublisherRadarData();
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

// ==========================================
// 3. ENGINE 1: BESTSELLER PUBLISHER RADAR
// ==========================================

async function loadPublisherRadarData() {
  const grid = document.getElementById("publisherRadarGrid");
  if (!grid) return;

  grid.innerHTML = `<div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: var(--text-dim); font-family: var(--font-mono);">SYNCING PUBLISHER RADAR...</div>`;

  try {
    const url = `/api/publishers/radar?category=${encodeURIComponent(currentPublisherCategory)}&search=${encodeURIComponent(currentPublisherSearch)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.success && data.publishers) {
      allPublishersData = data.publishers;
      renderPublisherRadarGrid();
    } else {
      grid.innerHTML = `<div style="grid-column: 1 / -1; padding: 30px; text-align: center; color: var(--text-dim);">No publishers found matching filters.</div>`;
    }
  } catch (err) {
    grid.innerHTML = `<div style="grid-column: 1 / -1; padding: 30px; text-align: center; color: var(--neon-pink);">Failed to load publisher telemetry.</div>`;
  }
}

function renderPublisherRadarGrid() {
  const grid = document.getElementById("publisherRadarGrid");
  const countBadge = document.getElementById("publisherRadarCountBadge");
  if (!grid) return;

  let filtered = allPublishersData;
  if (filterOnlyStarredPublishers) {
    filtered = filtered.filter(p => starredPublishersSet.has(p.name.toLowerCase()));
  }

  if (countBadge) {
    countBadge.innerText = `${filtered.length} IMPRINTS MONITORED`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 40px; text-align: center; color: var(--text-dim);">
        <i data-lucide="building-2" style="width: 32px; height: 32px; margin-bottom: 10px; color: var(--text-dim);"></i>
        <div>No publishers match current search criteria.</div>
      </div>
    `;
    if (typeof refreshIcons === "function") refreshIcons();
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const isStarred = starredPublishersSet.has(p.name.toLowerCase());
    return `
      <div class="glass-panel" style="padding: 20px; border-left: 3px solid ${p.category === 'Manga' ? 'var(--neon-cyan)' : p.category === 'Indie' ? 'var(--neon-purple)' : '#ff4444'}; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
            <div>
              <span class="tag-pill" style="font-size: 0.68rem; font-family: var(--font-mono); margin-bottom: 6px; display: inline-block;">
                ${escapeHtml(p.tier_badge)}
              </span>
              <h3 style="font-size: 1.15rem; font-weight: 800; color: #fff; margin: 0;">${escapeHtml(p.name)}</h3>
              <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 2px;">${escapeHtml(p.parent_company)}</div>
            </div>
            <button onclick="togglePublisherStar('${escapeHtml(p.name)}', '${escapeHtml(p.category)}', '${escapeHtml(p.tier_badge)}')" data-pub-star="${escapeHtml(p.name.toLowerCase())}" style="background: none; border: none; cursor: pointer; padding: 4px;" title="Favorite Publisher">
              <i data-lucide="star" style="width: 16px; height: 16px; ${isStarred ? 'fill: var(--neon-gold); color: var(--neon-gold);' : 'color: var(--text-dim);'}"></i>
            </button>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 14px 0; background: rgba(0,0,0,0.3); padding: 10px; border-radius: 6px; border: 1px solid var(--border-subtle); font-size: 0.76rem; font-family: var(--font-mono);">
            <div><span style="color: var(--text-dim);">Market Share:</span> <strong style="color: var(--neon-cyan);">${p.market_share_pct}%</strong></div>
            <div><span style="color: var(--text-dim);">Chart Titles:</span> <strong style="color: #fff;">${p.active_titles_count}</strong></div>
            <div><span style="color: var(--text-dim);">Sweetspot:</span> <strong style="color: var(--neon-emerald);">${escapeHtml(p.pricing_sweetspot)}</strong></div>
            <div><span style="color: var(--text-dim);">Format:</span> <strong style="color: #cbd5e1;">${escapeHtml(p.dominant_format.split('&')[0].trim())}</strong></div>
          </div>

          <div style="margin-bottom: 14px;">
            <span style="font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono); display: block; margin-bottom: 4px;">Top Franchises:</span>
            <div style="display: flex; gap: 5px; flex-wrap: wrap;">
              ${(p.lead_franchises || []).slice(0, 3).map(f => `
                <span class="tag-pill" style="font-size: 0.70rem; background: rgba(255,255,255,0.04); color: #cbd5e1; border: 1px solid rgba(255,255,255,0.08);">${escapeHtml(f)}</span>
              `).join("")}
            </div>
          </div>
        </div>

        <button onclick="selectAndLoadPublisher('${escapeHtml(p.name)}')" class="btn-cyber-outline" style="width: 100%; font-size: 0.8rem; padding: 7px 14px; justify-content: center;">
          <i data-lucide="microscope" style="width: 13px; height: 13px;"></i>
          <span>Inspect Dossier ↗</span>
        </button>
      </div>
    `;
  }).join("");

  if (typeof refreshIcons === "function") refreshIcons();
}

function selectAndLoadPublisher(name) {
  switchPublisherTab("deep_dossier");
  loadPublisherDeepDossier(name);
}

// ==========================================
// 4. ENGINE 2: DEEP PUBLISHER DOSSIER (6 CARDS)
// ==========================================

async function loadPublisherDeepDossier(name) {
  const container = document.getElementById("publisherDossierContent");
  if (!container) return;

  container.innerHTML = `<div style="padding: 50px; text-align: center; color: var(--text-dim); font-family: var(--font-mono);">INITIALIZING FORENSIC DOSSIER FOR ${escapeHtml(name.toUpperCase())}...</div>`;

  try {
    const res = await fetch(`/api/publishers/dossier?name=${encodeURIComponent(name)}`);
    const data = await res.json();
    if (data.success && data.cards) {
      currentPublisherDossier = data;
      renderPublisherDeepDossier(data);
    } else {
      container.innerHTML = `<div style="padding: 40px; text-align: center; color: var(--neon-pink);">Publisher dossier offline.</div>`;
    }
  } catch (err) {
    container.innerHTML = `<div style="padding: 40px; text-align: center; color: var(--neon-pink);">Error connecting to dossier generator.</div>`;
  }
}

function renderPublisherDeepDossier(d) {
  const container = document.getElementById("publisherDossierContent");
  if (!container) return;

  const isStarred = starredPublishersSet.has(d.publisher.toLowerCase());

  container.innerHTML = `
    <!-- Top Hero Section -->
    <div class="glass-panel" style="padding: 24px; margin-bottom: 24px; border-left: 4px solid var(--neon-cyan);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 20px;">
        <div>
          <div style="display: inline-flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span class="scaffold-badge" style="background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3); margin: 0;">
              ${escapeHtml(d.tier_badge)}
            </span>
            <span class="tag-pill" style="font-size: 0.72rem; background: rgba(255,255,255,0.06); color: #cbd5e1; border: 1px solid rgba(255,255,255,0.1);">
              ${escapeHtml(d.category)} Sector
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 12px;">
            <h1 style="font-size: 2rem; font-weight: 900; color: #fff; margin: 0;">${escapeHtml(d.publisher)}</h1>
            <button onclick="togglePublisherStar('${escapeHtml(d.publisher)}', '${escapeHtml(d.category)}', '${escapeHtml(d.tier_badge)}')" data-pub-star="${escapeHtml(d.publisher.toLowerCase())}" style="background: none; border: none; cursor: pointer; padding: 4px;" title="Favorite Publisher">
              <i data-lucide="star" style="width: 20px; height: 20px; ${isStarred ? 'fill: var(--neon-gold); color: var(--neon-gold);' : 'color: var(--text-dim);'}"></i>
            </button>
          </div>
          <p style="font-size: 0.88rem; color: var(--text-muted); margin-top: 4px;">Parent Conglomerate: <strong style="color: #fff;">${escapeHtml(d.parent_company)}</strong> &bull; Dominant Format: <span style="color: var(--neon-cyan);">${escapeHtml(d.dominant_format)}</span></p>
        </div>

        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          ${LANDMARK_PUBLISHER_PRESETS.map(preset => `
            <button onclick="loadPublisherDeepDossier('${preset}')" class="glass-panel" style="padding: 6px 12px; font-size: 0.76rem; font-family: var(--font-mono); color: ${preset === d.publisher ? 'var(--neon-cyan)' : 'var(--text-dim)'}; border-color: ${preset === d.publisher ? 'var(--neon-cyan)' : 'var(--border-subtle)'}; cursor: pointer;">
              ${preset}
            </button>
          `).join("")}
        </div>
      </div>

      <!-- KPI HUD -->
      <div class="metrics-hud" style="margin-bottom: 0;">
        <div class="glass-panel metric-card" style="border-left: 3px solid var(--neon-cyan);">
          <div class="metric-label">Market Volume Share</div>
          <div class="metric-value" style="color: var(--neon-cyan);">${d.market_share_pct}%</div>
          <div class="metric-subtitle">${escapeHtml(d.kpis.top20_penetration || 'Top 100 Benchmark')}</div>
        </div>
        <div class="glass-panel metric-card" style="border-left: 3px solid var(--neon-emerald);">
          <div class="metric-label">Median TPB Price</div>
          <div class="metric-value" style="color: var(--neon-emerald);">${escapeHtml(d.median_tpb_price)}</div>
          <div class="metric-subtitle">Sweetspot: ${escapeHtml(d.pricing_sweetspot)}</div>
        </div>
        <div class="glass-panel metric-card" style="border-left: 3px solid var(--neon-purple);">
          <div class="metric-label">Active Chart Titles</div>
          <div class="metric-value" style="color: var(--neon-purple);">${d.active_titles_count}</div>
          <div class="metric-subtitle">Vol 1 Onramp: ${escapeHtml(d.kpis.vol1_onramp_pct || '35%')}</div>
        </div>
        <div class="glass-panel metric-card" style="border-left: 3px solid var(--neon-gold);">
          <div class="metric-label">Est. Daily Revenue</div>
          <div class="metric-value" style="color: var(--neon-gold);">${escapeHtml(d.kpis.est_daily_rev || '$12,000')}</div>
          <div class="metric-subtitle">Run-Rate Across Bestsellers</div>
        </div>
      </div>
    </div>

    <!-- Master Collapse / Expand Bar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; background: rgba(15, 23, 42, 0.4); border: 1px solid rgba(255, 255, 255, 0.06); padding: 8px 14px; border-radius: 8px; flex-wrap: wrap; gap: 8px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span class="tag-pill" style="font-size: 0.72rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">
          6 DIAGNOSTIC MODULES
        </span>
        <span style="font-size: 0.8rem; color: var(--text-dim); font-family: var(--font-mono);">
          Strategic Publisher Intelligence Deck
        </span>
      </div>
      <button id="masterTogglePublisherBtn" onclick="toggleAllPublisherCards()" class="asin-collapse-toggle-btn">
        <span id="masterTogglePublisherText">Collapse All</span>
        <i id="masterTogglePublisherIcon" data-lucide="chevron-up" style="width: 14px; height: 14px;"></i>
      </button>
    </div>

    <!-- The 6 Collapsible Cards Deck -->
    <div style="display: flex; flex-direction: column; gap: 16px;">
      ${renderPublisherCollapsibleCard("pub-card-1", "bar-chart-2", "border-cyan", "Module 1: " + d.cards.card_footprint.title, d.cards.card_footprint.badge, d.cards.card_footprint)}
      ${renderPublisherCollapsibleCard("pub-card-2", "dollar-sign", "border-emerald", "Module 2: " + d.cards.card_pricing.title, d.cards.card_pricing.badge, d.cards.card_pricing)}
      ${renderPublisherCollapsibleCard("pub-card-3", "layers", "border-gold", "Module 3: " + d.cards.card_format.title, d.cards.card_format.badge, d.cards.card_format)}
      ${renderPublisherCollapsibleCard("pub-card-4", "users", "border-purple", "Module 4: " + d.cards.card_talent.title, d.cards.card_talent.badge, d.cards.card_talent)}
      ${renderPublisherCollapsibleCard("pub-card-5", "calendar", "border-amber", "Module 5: " + d.cards.card_cadence.title, d.cards.card_cadence.badge, d.cards.card_cadence)}
      ${renderPublisherCollapsibleCard("pub-card-6", "crosshair", "border-pink", "Module 6: " + d.cards.card_counter.title, d.cards.card_counter.badge, d.cards.card_counter)}
    </div>

    <!-- Sample Bestseller Titles Showcase -->
    <div class="asin-collapsible-section" id="pub-card-titles" style="margin-top: 24px;">
      <div class="asin-collapse-header border-cyan" onclick="togglePublisherCard('pub-card-titles')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="book-open" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">Representative Charting Titles (${d.sample_titles ? d.sample_titles.length : 0})</span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0,245,212,0.1); color: var(--neon-cyan); border: 1px solid rgba(0,245,212,0.3);">1-Click Forensics</span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="pub-card-titles-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="pub-card-titles-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 18px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none;">
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px;">
            ${(d.sample_titles || []).map(t => `
              <div class="glass-panel" style="padding: 14px; background: rgba(0,0,0,0.35);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span style="font-size: 0.74rem; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 700;">Rank #${t.rank}</span>
                  <span style="font-size: 0.74rem; font-family: var(--font-mono); color: var(--neon-emerald); font-weight: 700;">$${t.price}</span>
                </div>
                <div style="font-weight: 700; color: #fff; font-size: 0.90rem; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</div>
                <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.76rem; color: var(--text-dim); font-family: var(--font-mono);">
                  <span>ASIN: ${t.asin}</span>
                  <button onclick="jumpToAsinFromPublisher('${t.asin}')" style="background: none; border: none; color: var(--neon-cyan); cursor: pointer; font-size: 0.74rem; font-weight: 700; padding: 0;">Analyze ↗</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

function renderPublisherCollapsibleCard(cardId, icon, borderClass, title, badge, cardData) {
  return `
    <div class="asin-collapsible-section" id="${cardId}">
      <div class="asin-collapse-header ${borderClass}" onclick="togglePublisherCard('${cardId}')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="${icon}" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">${escapeHtml(title)}</span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0,245,212,0.1); color: var(--neon-cyan); border: 1px solid rgba(0,245,212,0.3);">${escapeHtml(badge)}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="${cardId}-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="${cardId}-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 18px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          <div style="display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap;">
            ${(cardData.chips || []).map(m => `
              <div style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 6px; padding: 4px 8px; font-size: 0.72rem; font-family: var(--font-mono);">
                <span style="color: var(--text-dim); text-transform: uppercase;">${escapeHtml(m.label)}:</span>
                <strong style="color: ${m.color}; margin-left: 4px;">${escapeHtml(m.value)}</strong>
              </div>
            `).join("")}
          </div>
          <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.6; margin-bottom: 14px;">
            ${cardData.body}
          </div>
          ${cardData.directive ? `
            <div style="background: rgba(0,245,212,0.05); border-left: 3px solid var(--neon-cyan); padding: 10px 14px; border-radius: 0 6px 6px 0; font-size: 0.84rem; color: var(--text-muted);">
              <strong style="color: var(--neon-cyan);">Publisher Tactical Directive:</strong> ${escapeHtml(cardData.directive)}
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function togglePublisherCard(cardId) {
  const sec = document.getElementById(cardId);
  if (!sec) return;
  const isCollapsed = sec.classList.toggle("collapsed");
  const statusEl = document.getElementById(`${cardId}-status`);
  const iconEl = document.getElementById(`${cardId}-icon`);
  if (statusEl) statusEl.innerText = isCollapsed ? "Show" : "Hide";
  if (iconEl) iconEl.setAttribute("data-lucide", isCollapsed ? "chevron-down" : "chevron-up");
  if (typeof refreshIcons === "function") refreshIcons();
}

function toggleAllPublisherCards() {
  const sections = document.querySelectorAll("#publisherDossierContent .asin-collapsible-section");
  if (!sections.length) return;
  const allCollapsed = Array.from(sections).every(s => s.classList.contains("collapsed"));
  const shouldCollapse = !allCollapsed;

  sections.forEach(sec => {
    if (shouldCollapse) sec.classList.add("collapsed");
    else sec.classList.remove("collapsed");
    const id = sec.id;
    const statusEl = document.getElementById(`${id}-status`);
    const iconEl = document.getElementById(`${id}-icon`);
    if (statusEl) statusEl.innerText = shouldCollapse ? "Show" : "Hide";
    if (iconEl) iconEl.setAttribute("data-lucide", shouldCollapse ? "chevron-down" : "chevron-up");
  });

  const masterText = document.getElementById("masterTogglePublisherText");
  const masterIcon = document.getElementById("masterTogglePublisherIcon");
  if (masterText) masterText.innerText = shouldCollapse ? "Expand All" : "Collapse All";
  if (masterIcon) masterIcon.setAttribute("data-lucide", shouldCollapse ? "chevron-down" : "chevron-up");
  if (typeof refreshIcons === "function") refreshIcons();
}

function jumpToAsinFromPublisher(asin) {
  const navLink = document.querySelector('.nav-link[data-view="view-asin-lab"]');
  if (navLink) navLink.click();
  const input = document.getElementById("asinSearchInput");
  const btn = document.getElementById("asinAnalyzeBtn");
  if (input) input.value = asin;
  if (btn) btn.click();
}

// ==========================================
// 5. MODULE CONTAINER MOUNTING & INIT
// ==========================================

function initPublisherDossierModule() {
  let container = document.getElementById("view-publisher-dossier");
  if (!container) {
    const mainWrapper = document.querySelector(".main-wrapper");
    if (!mainWrapper) return;
    container = document.createElement("section");
    container.id = "view-publisher-dossier";
    container.className = "view-panel";
    mainWrapper.appendChild(container);
  }

  if (container.getAttribute("data-initialized") === "true") return;

  container.innerHTML = `
    <!-- Top Action Bar & Tabs Header -->
    <div style="margin-bottom: 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
        <div>
          <span class="scaffold-badge" style="background: rgba(184, 41, 247, 0.15); color: var(--neon-purple); border-color: rgba(184, 41, 247, 0.3);">
            COMPETITOR SPY // PUBLISHER INTELLIGENCE
          </span>
          <h2 style="font-size: 1.55rem; font-weight: 800; color: #fff; margin-top: 4px;">Publisher Dossier</h2>
        </div>
        <div style="display: flex; gap: 8px;">
          <button id="btnTabPublisherDeep" class="glass-panel active-tab" onclick="switchPublisherTab('deep_dossier')" style="padding: 8px 16px; font-size: 0.82rem; cursor: pointer;">
            <i data-lucide="microscope" style="width: 14px; height: 14px; vertical-align: middle;"></i> Deep Publisher Dossier (6 Cards)
          </button>
          <button id="btnTabPublisherRadar" class="glass-panel" onclick="switchPublisherTab('bestseller_radar')" style="padding: 8px 16px; font-size: 0.82rem; cursor: pointer;">
            <i data-lucide="radar" style="width: 14px; height: 14px; vertical-align: middle;"></i> Bestseller Publisher Radar
          </button>
        </div>
      </div>
    </div>

    <!-- TAB 1: DEEP PUBLISHER DOSSIER -->
    <div id="publisherDeepDossierTab" style="display: block;">
      <div id="publisherDossierContent"></div>
    </div>

    <!-- TAB 2: BESTSELLER PUBLISHER RADAR -->
    <div id="publisherBestsellerRadarTab" style="display: none;">
      <!-- Filter Bar -->
      <div class="filters-bar" style="margin-bottom: 20px;">
        <input type="text" id="publisherSearchInput" placeholder="Instant Search Imprint or Franchise..." style="flex: 2; min-width: 220px;" oninput="onPublisherSearchInput(this.value)">
        <select id="publisherCategorySelect" onchange="onPublisherCategoryChange(this.value)">
          <option value="ALL">All Sectors</option>
          <option value="MANGA">Manga Powerhouses</option>
          <option value="COMIC">Big 2 Superhero</option>
          <option value="INDIE">Indie & Creator-Owned</option>
        </select>
        <button id="publisherStarredFilterBtn" onclick="togglePublisherStarredFilter()" class="glass-panel" style="padding: 8px 14px; font-size: 0.82rem; color: var(--neon-gold); cursor: pointer; display: flex; align-items: center; gap: 6px;">
          <i data-lucide="star" style="width: 14px; height: 14px;"></i>
          <span id="publisherStarredFilterText">All Imprints</span>
        </button>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
        <span id="publisherRadarCountBadge" style="font-size: 0.82rem; font-family: var(--font-mono); color: var(--text-dim);">
          CALIBRATING RADAR...
        </span>
      </div>

      <div id="publisherRadarGrid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 16px;"></div>
    </div>
  `;

  container.setAttribute("data-initialized", "true");
  loadStarredPublishers();
  loadPublisherDeepDossier("VIZ Media");
  if (typeof refreshIcons === "function") refreshIcons();
}

function onPublisherSearchInput(val) {
  currentPublisherSearch = val.trim();
  loadPublisherRadarData();
}

function onPublisherCategoryChange(val) {
  currentPublisherCategory = val;
  loadPublisherRadarData();
}

function togglePublisherStarredFilter() {
  filterOnlyStarredPublishers = !filterOnlyStarredPublishers;
  const btnText = document.getElementById("publisherStarredFilterText");
  const btn = document.getElementById("publisherStarredFilterBtn");
  if (btnText) btnText.innerText = filterOnlyStarredPublishers ? "Starred Only" : "All Imprints";
  if (btn) {
    if (filterOnlyStarredPublishers) {
      btn.style.borderColor = "var(--neon-gold)";
      btn.style.background = "rgba(255, 190, 11, 0.15)";
    } else {
      btn.style.borderColor = "var(--border-subtle)";
      btn.style.background = "";
    }
  }
  renderPublisherRadarGrid();
}

function escapeHtml(text) {
  if (!text) return "";
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Global exposure
window.initPublisherDossierModule = initPublisherDossierModule;
window.switchPublisherTab = switchPublisherTab;
window.loadPublisherDeepDossier = loadPublisherDeepDossier;
window.loadPublisherRadarData = loadPublisherRadarData;
window.togglePublisherCard = togglePublisherCard;
window.toggleAllPublisherCards = toggleAllPublisherCards;
window.togglePublisherStar = togglePublisherStar;
window.selectAndLoadPublisher = selectAndLoadPublisher;
window.jumpToAsinFromPublisher = jumpToAsinFromPublisher;
window.onPublisherSearchInput = onPublisherSearchInput;
window.onPublisherCategoryChange = onPublisherCategoryChange;
window.togglePublisherStarredFilter = togglePublisherStarredFilter;
