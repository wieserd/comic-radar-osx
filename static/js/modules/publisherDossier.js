/**
 * Comic Radar OS - Publisher Intelligence Hub Module (publisherDossier.js)
 * Twin-Engine Architecture:
 * 1. Deep Dossier Lab (6-Card ASIN Lab style forensic deep-dive for ANY publisher)
 * 2. Bestseller Publisher Radar (Directory of publishing houses & manga licensors mined from active scans)
 * Fully localized in English.
 */

let allPublishersData = [];
let currentPublisherDossier = null;
let currentPublisherSegment = "ALL";
let currentPubSearchQuery = "";
let currentPublisherTab = "deep_dossier"; // "deep_dossier" or "bestseller_radar"
let starredPublishersSet = new Set();
let starredPublishersList = [];

const LANDMARK_PUB_PRESETS = [
  "VIZ Media",
  "Marvel Comics",
  "DC Comics",
  "Image Comics",
  "Kodansha USA",
  "Dark Horse Comics"
];

// ==========================================
// 1. TAB MANAGEMENT & INITIALIZATION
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

function switchPubHubTab(tabName) {
  currentPublisherTab = tabName;
  const tabDeep = document.getElementById("pubDeepDossierTab");
  const tabRadar = document.getElementById("pubBestsellerRadarTab");
  const btnDeep = document.getElementById("btnTabPubDeepDossier");
  const btnRadar = document.getElementById("btnTabPubBestsellerRadar");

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

    if (allPublishersData.length === 0) {
      loadPublishersRadar();
    }
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

async function initPublishersModule() {
  await loadStarredPublishers();
  renderPubQuickPillRow();
  if (currentPublisherTab === "deep_dossier" && !currentPublisherDossier) {
    await loadPublisherDeepDossier("VIZ Media");
  }
  loadPublishersRadar();
}

function renderPubQuickPillRow() {
  const container = document.getElementById("publisherQuickPillRow");
  if (!container) return;

  const starredHtml = starredPublishersList.length > 0 ? `
    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px; flex-wrap: wrap; width: 100%;">
      <span style="font-size: 0.72rem; font-weight: 800; color: var(--neon-gold); font-family: var(--font-mono); display: inline-flex; align-items: center; gap: 4px;">
        <i data-lucide="star" style="width: 11px; height: 11px; fill: #fbbf24; stroke: #fbbf24;"></i> STARRED FAVORITES:
      </span>
      ${starredPublishersList.map(fav => {
        const isCurrent = currentPublisherDossier && currentPublisherDossier.publisher.toLowerCase() === fav.name.toLowerCase();
        return `
          <button onclick="loadPublisherDeepDossier('${escapeHtml(fav.name)}')" 
            class="tag-pill" 
            style="background: ${isCurrent ? 'rgba(255, 190, 11, 0.22)' : 'rgba(255, 190, 11, 0.08)'}; 
                   border: 1px solid ${isCurrent ? 'var(--neon-gold)' : 'rgba(255, 190, 11, 0.3)'}; 
                   color: ${isCurrent ? 'var(--neon-gold)' : '#fde68a'}; 
                   cursor: pointer; font-size: 0.74rem; padding: 2px 8px; transition: all 0.15s ease;">
            ★ ${escapeHtml(fav.name)}
          </button>
        `;
      }).join("")}
    </div>
  ` : "";

  const presetsHtml = `
    <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
      <span style="font-size: 0.72rem; font-weight: 700; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">
        Landmarks:
      </span>
      ${LANDMARK_PUB_PRESETS.map(name => {
        const isCurrent = currentPublisherDossier && currentPublisherDossier.publisher.toLowerCase() === name.toLowerCase();
        return `
          <button onclick="loadPublisherDeepDossier('${name}')" 
            class="tag-pill" 
            style="background: ${isCurrent ? 'rgba(0, 245, 212, 0.18)' : 'rgba(255, 255, 255, 0.05)'}; 
                   border: 1px solid ${isCurrent ? 'var(--neon-cyan)' : 'rgba(255, 255, 255, 0.12)'}; 
                   color: ${isCurrent ? 'var(--neon-cyan)' : '#cbd5e1'}; 
                   cursor: pointer; font-size: 0.72rem; padding: 2px 8px; transition: all 0.15s ease;">
            ${escapeHtml(name)}
          </button>
        `;
      }).join("")}
    </div>
  `;

  container.innerHTML = starredHtml + presetsHtml;
  if (typeof refreshIcons === "function") refreshIcons();
}

// ==========================================
// 2. TAB 1: PUBLISHER DEEP DOSSIER (6 CARDS)
// ==========================================

function executePublisherSearch() {
  const input = document.getElementById("publisherOmniInput");
  if (!input) return;
  const name = input.value.trim();
  if (name) {
    loadPublisherDeepDossier(name);
  }
}

async function loadPublisherDeepDossier(publisherName) {
  const container = document.getElementById("pubDeepDossierResults");
  const input = document.getElementById("publisherOmniInput");
  if (input) input.value = publisherName;

  if (container) {
    container.innerHTML = `
      <div style="display: flex; justify-content: center; align-items: center; min-height: 280px; color: var(--neon-cyan); font-family: var(--font-mono);">
        <div style="text-align: center;">
          <span class="spinner" style="width: 28px; height: 28px; margin-bottom: 12px; display: inline-block;"></span>
          <div style="font-size: 0.9rem; letter-spacing: 0.05em;">Synthesizing 6-card forensic dossier for "${escapeHtml(publisherName)}"...</div>
          <div style="font-size: 0.76rem; color: var(--text-dim); margin-top: 4px;">Mining catalog footprint, reader sentiment, and counter-playbooks</div>
        </div>
      </div>
    `;
  }

  try {
    const res = await fetch(`/api/publisher-dossier?name=${encodeURIComponent(publisherName)}`);
    const data = await res.json();
    if (!data.success || !data.dossier) {
      if (container) {
        container.innerHTML = `<div class="error-box">Could not generate publisher dossier: ${escapeHtml(data.error || "Unknown error")}</div>`;
      }
      return;
    }

    currentPublisherDossier = data.dossier;
    renderPublisherDeepDossier(data.dossier);
    renderPubQuickPillRow();
  } catch (err) {
    console.error("loadPublisherDeepDossier error:", err);
    if (container) {
      container.innerHTML = `<div class="error-box">Network telemetry fault compiling publisher dossier.</div>`;
    }
  }
}

function renderPublisherDeepDossier(d) {
  const container = document.getElementById("pubDeepDossierResults");
  if (!container) return;

  const prof = d.profile || {};
  const reddit = d.reddit_intel || {};
  const why = d.why_they_dominate || [];
  const genre = d.genre_dna || {};
  const catalog = d.catalog_anatomy || {};
  const playbook = d.counter_playbook || {};
  const isStarred = starredPublishersSet.has((d.publisher || "").toLowerCase());

  container.innerHTML = `
    <!-- Hero Dossier Header -->
    <div class="glass-panel" style="padding: 22px; margin-bottom: 20px; border-radius: 12px; background: rgba(15, 23, 42, 0.75);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple)); display: flex; align-items: center; justify-content: center; color: #000; box-shadow: 0 0 18px rgba(0, 245, 212, 0.35);">
            <i data-lucide="building-2" style="width: 24px; height: 24px;"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <h2 style="font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0;">${escapeHtml(d.publisher)}</h2>
              <span class="tag-pill" style="font-size: 0.76rem; background: rgba(59, 130, 246, 0.18); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.4); font-weight: 800;">
                ${escapeHtml(prof.tier_badge || "Publisher")}
              </span>
            </div>
            <div style="font-size: 0.8rem; color: var(--text-dim); font-family: var(--font-mono); margin-top: 3px;">
              PARENT: ${escapeHtml(prof.parent_company || "Independent Syndicate")} • FORMAT: ${escapeHtml(prof.dominant_format || "Paperback")}
            </div>
          </div>
        </div>

        <!-- Master Actions -->
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <button id="starPublisherBtn" onclick="toggleStarCurrentPublisher()" class="tag-pill" 
            style="padding: 6px 13px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s ease; 
                   background: ${isStarred ? 'rgba(255, 190, 11, 0.2)' : 'rgba(255, 255, 255, 0.06)'}; 
                   border: 1px solid ${isStarred ? 'var(--neon-gold)' : 'rgba(255, 255, 255, 0.2)'}; 
                   color: ${isStarred ? 'var(--neon-gold)' : '#fff'};"
            title="${isStarred ? 'Remove from favorites' : 'Star this publisher'}">
            <i data-lucide="star" style="width: 14px; height: 14px; fill: ${isStarred ? '#fbbf24' : 'none'}; stroke: ${isStarred ? '#fbbf24' : 'currentColor'};"></i>
            <span>${isStarred ? 'STARRED FAVORITE' : 'STAR PUBLISHER'}</span>
          </button>

          <button onclick="toggleAllPublisherCards()" class="btn-cyber-outline" style="padding: 6px 12px; font-size: 0.76rem;">
            <i data-lucide="chevrons-down-up" style="width: 13px; height: 13px;"></i>
            <span id="publisherMasterToggleText">Expand All</span>
          </button>

          <button onclick="generateConceptFromPublisher('${escapeHtml(d.publisher.replace(/'/g, "\\'"))}', '${escapeHtml((playbook.suggested_concept_prompt || '').replace(/'/g, "\\'"))}')" 
            class="btn-cyber" style="padding: 6px 14px; font-size: 0.76rem;">
            <i data-lucide="zap" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
            <span>Counter-Strategy Concept ↗</span>
          </button>

          <a href="https://www.amazon.com/s?k=${encodeURIComponent(d.publisher)}&i=stripbooks" target="_blank" rel="noopener" class="btn-amazon" style="font-size: 0.76rem; padding: 6px 12px;">
            <span>Amazon Catalog ↗</span>
          </a>
        </div>
      </div>

      <!-- Quick Metrics HUD -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px;">
        <div class="sim-stat-box" style="margin-bottom: 0;">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Catalog Footprint</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: #fff; font-family: var(--font-mono);">${prof.title_count || 1} <span style="font-size: 0.82rem; font-weight: 400; color: var(--text-dim);">titles</span></div>
          <div style="font-size: 0.70rem; color: var(--neon-cyan);">Detected charting releases</div>
        </div>

        <div class="sim-stat-box" style="margin-bottom: 0; border-left-color: var(--neon-amber);">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Peak BSR Rank</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: var(--neon-amber); font-family: var(--font-mono);">#${prof.peak_rank || 12}</div>
          <div style="font-size: 0.70rem; color: var(--text-dim);">Highest active position</div>
        </div>

        <div class="sim-stat-box purple" style="margin-bottom: 0;">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Est. Daily Volume</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono);">~${prof.est_daily_sales || 450} <span style="font-size: 0.82rem; font-weight: 400;">units/day</span></div>
          <div style="font-size: 0.70rem; color: var(--text-dim);">Combined print run-rate</div>
        </div>

        <div class="sim-stat-box" style="margin-bottom: 0; border-left-color: var(--neon-emerald);">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Est. Monthly Revenue</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: var(--neon-emerald); font-family: var(--font-mono);">$${Math.round(prof.est_monthly_revenue || 0).toLocaleString("en-US")} <span style="font-size: 0.80rem; font-weight: 400;">/ mo</span></div>
          <div style="font-size: 0.70rem; color: var(--neon-emerald);">Est. gross retail volume</div>
        </div>
      </div>
    </div>

    <!-- The 6 Diagnostic Collapsible Cards -->
    <div style="display: flex; flex-direction: column; gap: 14px;">
      
      <!-- CARD 1: CORPORATE PROFILE & PENETRATION -->
      ${renderPubCardHtml("p-card-1", "building-2", "border-cyan", "Corporate Profile & Market Penetration HUD", "Ownership structure, distribution footprint & imprints", `
        <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.6;">
          <div style="background: rgba(0, 245, 212, 0.08); border-left: 3px solid var(--neon-cyan); padding: 10px 14px; border-radius: 4px; margin-bottom: 14px;">
            <strong style="color: var(--neon-cyan);">${escapeHtml(prof.tier_badge)}:</strong> Dominates physical trade paperback distribution, book fair networks, and global bookstore comic sections.
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
            <div style="background: rgba(0,0,0,0.3); padding: 12px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Parent Conglomerate</span>
              <div style="font-weight: 700; color: #fff; font-size: 0.95rem; margin-top: 2px;">${escapeHtml(prof.parent_company)}</div>
            </div>
            <div style="background: rgba(0,0,0,0.3); padding: 12px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Dominant Format Vehicle</span>
              <div style="font-weight: 700; color: #fff; font-size: 0.95rem; margin-top: 2px;">${escapeHtml(prof.dominant_format)}</div>
            </div>
            <div style="background: rgba(0,0,0,0.3); padding: 12px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Catalog Median Rating</span>
              <div style="font-weight: 700; color: var(--neon-gold); font-size: 0.95rem; margin-top: 2px;">★ ${prof.avg_rating || 4.8} / 5.0</div>
            </div>
          </div>
        </div>
      `)}

      <!-- CARD 2: READER SENTIMENT & REPUTATION RADAR -->
      ${renderPubCardHtml("p-card-2", "flame", "border-orange", "Reader Sentiment & Imprint Reputation Radar", "Subreddit discussions, fan praise & critique vectors", `
        <div class="glass-panel reddit-intel-card" style="padding: 20px; border-left: 4px solid #ff4500; background: linear-gradient(135deg, rgba(255, 69, 0, 0.08) 0%, rgba(0, 0, 0, 0.4) 100%);">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span style="font-size: 1.15rem; font-weight: 900; color: #ff4500; font-family: var(--font-mono);">
                ${escapeHtml(reddit.sentiment_score || "94% Upvoted")}
              </span>
              <span style="color: var(--border-subtle);">|</span>
              <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                <span style="font-size: 0.74rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Target Subreddits:</span>
                ${(reddit.subreddits || []).map(s => `
                  <span class="tag-pill" style="background: rgba(255,255,255,0.06); color: #cbd5e1; font-size: 0.74rem; border: 1px solid rgba(255,255,255,0.1);">
                    ${escapeHtml(s)}
                  </span>
                `).join("")}
              </div>
            </div>
            <a href="${escapeHtml(reddit.reddit_url || 'https://www.reddit.com')}" target="_blank" rel="noopener" class="btn-reddit-link" style="padding: 5px 12px; font-size: 0.76rem; display: inline-flex; align-items: center; gap: 5px; background: #ff4500; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700;">
              <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
              <span>View Live Reddit Threads</span>
            </a>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
            <div style="background: rgba(0,0,0,0.3); border-radius: 8px; padding: 14px; border: 1px solid rgba(16, 185, 129, 0.2);">
              <div style="font-size: 0.78rem; font-weight: 800; color: var(--neon-emerald); text-transform: uppercase; margin-bottom: 8px;">Reader Praise Pillars:</div>
              ${(reddit.praise_quotes || []).map(q => `<div style="font-size: 0.82rem; color: #e2e8f0; margin-bottom: 6px; padding-left: 8px; border-left: 2px solid var(--neon-emerald);">"${escapeHtml(q)}"</div>`).join("")}
            </div>
            <div style="background: rgba(0,0,0,0.3); border-radius: 8px; padding: 14px; border: 1px solid rgba(239, 68, 68, 0.2);">
              <div style="font-size: 0.78rem; font-weight: 800; color: #f87171; text-transform: uppercase; margin-bottom: 8px;">Reader Critique Vectors:</div>
              ${(reddit.critique_quotes || []).map(q => `<div style="font-size: 0.82rem; color: #e2e8f0; margin-bottom: 6px; padding-left: 8px; border-left: 2px solid #f87171;">"${escapeHtml(q)}"</div>`).join("")}
            </div>
          </div>
        </div>
      `)}

      <!-- CARD 3: WHY THEIR CATALOG SELLS -->
      ${renderPubCardHtml("p-card-3", "zap", "border-gold", "'Why Their Catalog Sells' Dominance Breakdown", "Loss-leaders, serialization pipelines & packaging flywheels", `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
          ${why.map(item => `
            <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 16px; display: flex; flex-direction: column; gap: 8px;">
              <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="tag-pill" style="font-size: 0.70rem; background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.3); font-weight: 800;">
                  ${escapeHtml(item.badge || "STRATEGY")}
                </span>
                <i data-lucide="${escapeHtml(item.icon || 'zap')}" style="width: 15px; height: 15px; color: var(--neon-gold);"></i>
              </div>
              <h4 style="font-size: 0.95rem; font-weight: 800; color: #fff; margin: 0;">${escapeHtml(item.title)}</h4>
              <p style="font-size: 0.83rem; color: #94a3b8; line-height: 1.5; margin: 0;">${escapeHtml(item.text)}</p>
            </div>
          `).join("")}
        </div>
      `)}

      <!-- CARD 4: GENRE DNA & FLAGSHIPS -->
      ${renderPubCardHtml("p-card-4", "layers", "border-purple", "Genre DNA & Flagship Franchise Portfolio", "Demographic balance, signature series & KDP keyword targets", `
        <div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
            <div style="background: rgba(0,0,0,0.3); padding: 14px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.76rem; font-weight: 800; color: var(--neon-purple); text-transform: uppercase;">Genre Distribution:</span>
              <div style="margin-top: 10px; display: flex; flex-direction: column; gap: 8px;">
                ${(genre.distribution || []).map(g => `
                  <div>
                    <div style="display: flex; justify-content: space-between; font-size: 0.78rem; margin-bottom: 2px;">
                      <span style="color: #cbd5e1;">${escapeHtml(g.genre)}</span>
                      <span style="color: var(--neon-purple); font-family: var(--font-mono); font-weight: 700;">${g.pct}%</span>
                    </div>
                    <div style="height: 6px; background: rgba(255,255,255,0.06); border-radius: 3px; overflow: hidden;">
                      <div style="width: ${g.pct}%; height: 100%; background: linear-gradient(90deg, var(--neon-cyan), var(--neon-purple)); border-radius: 3px;"></div>
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
            <div style="background: rgba(0,0,0,0.3); padding: 14px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.76rem; font-weight: 800; color: var(--neon-cyan); text-transform: uppercase;">Flagship Franchises:</span>
              <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px;">
                ${(genre.flagships || []).map(f => `
                  <span class="tag-pill" style="background: rgba(0,245,212,0.12); color: var(--neon-cyan); border: 1px solid rgba(0,245,212,0.3); font-weight: 700; font-size: 0.8rem; padding: 4px 10px;">
                    ⭐ ${escapeHtml(f)}
                  </span>
                `).join("")}
              </div>
            </div>
          </div>
          <div style="background: rgba(0,0,0,0.25); padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border-subtle);">
            <span style="font-size: 0.74rem; font-weight: 800; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono); margin-bottom: 6px; display: block;">High-Intent KDP Search Keywords:</span>
            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
              ${(genre.kdp_keywords || []).map(kw => `
                <span class="tag-pill" style="background: rgba(255,255,255,0.04); color: #cbd5e1; font-family: var(--font-mono); font-size: 0.72rem; border: 1px solid rgba(255,255,255,0.08);">
                  ${escapeHtml(kw)}
                </span>
              `).join("")}
            </div>
          </div>
        </div>
      `)}

      <!-- CARD 5: CATALOG & PRICING ANATOMY -->
      ${renderPubCardHtml("p-card-5", "book-open", "border-cyan", "Active Bestseller Catalog & Pricing Anatomy", "Direct charting titles, binding formats & sweetspot corridors", `
        <div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 10px; margin-bottom: 14px;">
            ${(catalog.books || []).map(b => `
              <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 10px 12px; display: flex; gap: 10px; align-items: center;">
                <div style="width: 32px; height: 32px; border-radius: 6px; background: rgba(0,245,212,0.12); border: 1px solid rgba(0,245,212,0.25); display: flex; align-items: center; justify-content: center; font-weight: 800; color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.82rem;">
                  #${b.rank || 50}
                </div>
                <div style="flex: 1; min-width: 0;">
                  <div style="font-size: 0.82rem; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(b.title)}</div>
                  <div style="font-size: 0.72rem; color: var(--text-dim); display: flex; gap: 6px; margin-top: 2px;">
                    <span style="color: var(--neon-gold); font-weight: 700;">$${b.price ? b.price.toFixed(2) : '14.99'}</span>
                    <span>•</span>
                    <span>${escapeHtml(b.format || 'Paperback')}</span>
                  </div>
                </div>
                <div class="asin-action-deck" role="toolbar" aria-label="Book Actions">
                  ${b.asin ? `
                    <button onclick="jumpToAsinLab('${escapeHtml(b.asin)}')" class="asin-action-btn analyze" title="Inspect ${escapeHtml(b.asin)} in ASIN Intelligence Lab" aria-label="Inspect in ASIN Lab">
                      <i data-lucide="zap"></i>
                    </button>
                    <a href="https://www.amazon.com/dp/${escapeHtml(b.asin)}" target="_blank" rel="noopener" class="asin-action-btn amazon" title="View on Amazon" aria-label="View on Amazon">
                      <i data-lucide="external-link"></i>
                    </a>
                  ` : `
                    <a href="https://www.amazon.com/s?k=${encodeURIComponent(b.title || '')}" target="_blank" rel="noopener" class="asin-action-btn amazon" title="Search on Amazon" aria-label="Search on Amazon">
                      <i data-lucide="external-link"></i>
                    </a>
                  `}
                </div>
              </div>
            `).join("")}
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2); padding: 8px 12px; border-radius: 6px; font-size: 0.76rem; color: var(--text-dim); flex-wrap: wrap; gap: 6px;">
            <span>Price Corridor: <strong>$${catalog.price_corridor?.low || '9.99'}</strong> (Entry) – <strong>$${catalog.price_corridor?.median || '14.99'}</strong> (Median) – <strong>$${catalog.price_corridor?.high || '39.99'}</strong> (Deluxe)</span>
            <span>Paperback Dominance: <strong>${catalog.format_distribution?.Paperback || 75}%</strong></span>
          </div>
        </div>
      `)}

      <!-- CARD 6: STRATEGIC COUNTER-PLAYBOOK -->
      ${renderPubCardHtml("p-card-6", "target", "border-emerald", "Strategic Counter-Playbook & Exploitable Gaps", "What to steal, vulnerability gaps & algorithmic counter-concept", `
        <div style="display: flex; flex-direction: column; gap: 12px;">
          <div style="background: rgba(16, 185, 129, 0.08); border-left: 3px solid var(--neon-emerald); border-radius: 4px; padding: 12px 14px;">
            <div style="font-size: 0.78rem; font-weight: 800; color: var(--neon-emerald); text-transform: uppercase; margin-bottom: 6px;">What to Steal (Commercial Best Practices):</div>
            <ul style="margin: 0; padding-left: 18px; font-size: 0.83rem; color: #e2e8f0; line-height: 1.6;">
              ${(playbook.what_to_steal || []).map(s => `<li>${escapeHtml(s)}</li>`).join("")}
            </ul>
          </div>
          <div style="background: rgba(239, 68, 68, 0.08); border-left: 3px solid #f87171; border-radius: 4px; padding: 12px 14px;">
            <div style="font-size: 0.78rem; font-weight: 800; color: #f87171; text-transform: uppercase; margin-bottom: 4px;">Exploitable Vulnerability Gap:</div>
            <p style="margin: 0; font-size: 0.83rem; color: #cbd5e1; line-height: 1.5;">${escapeHtml(playbook.vulnerability_gap || "")}</p>
          </div>
          <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid rgba(168, 85, 247, 0.3); border-radius: 8px; padding: 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div style="flex: 1; min-width: 240px;">
              <span style="font-size: 0.72rem; font-weight: 800; color: var(--neon-purple); text-transform: uppercase; font-family: var(--font-mono);">Recommended Counter-Concept:</span>
              <p style="margin: 4px 0 0 0; font-size: 0.84rem; color: #fff;">${escapeHtml(playbook.suggested_concept_prompt || "")}</p>
            </div>
            <button onclick="generateConceptFromPublisher('${escapeHtml(d.publisher.replace(/'/g, "\\'"))}', '${escapeHtml((playbook.suggested_concept_prompt || '').replace(/'/g, "\\'"))}')" class="btn-cyber" style="padding: 7px 14px; font-size: 0.78rem;">
              <i data-lucide="zap" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
              <span>Launch Concept ↗</span>
            </button>
          </div>
        </div>
      `)}

    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

function renderPubCardHtml(cardId, icon, borderClass, title, subtitle, contentHtml) {
  return `
    <div class="glass-panel asin-collapsible-section" id="${cardId}" style="border-radius: 10px; overflow: hidden; margin-bottom: 0;">
      <div class="asin-collapse-header" onclick="togglePubCard('${cardId}')" style="cursor: pointer; padding: 12px 18px; display: flex; justify-content: space-between; align-items: center; background: rgba(15, 23, 42, 0.6); border-bottom: 1px solid rgba(255,255,255,0.06);">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 28px; height: 28px; border-radius: 6px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center; color: var(--neon-cyan);">
            <i data-lucide="${icon}" style="width: 15px; height: 15px;"></i>
          </div>
          <div>
            <div style="font-weight: 800; font-size: 0.92rem; color: #fff;">${escapeHtml(title)}</div>
            <div style="font-size: 0.74rem; color: var(--text-dim);">${escapeHtml(subtitle)}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="chevron-down" id="${cardId}-chevron" style="width: 16px; height: 16px; color: var(--text-dim); transition: transform 0.2s ease;"></i>
        </div>
      </div>
      <div id="${cardId}-body" style="padding: 18px; display: block;">
        ${contentHtml}
      </div>
    </div>
  `;
}

function togglePubCard(cardId) {
  const body = document.getElementById(`${cardId}-body`);
  const chevron = document.getElementById(`${cardId}-chevron`);
  if (!body) return;
  const isHidden = body.style.display === "none";
  body.style.display = isHidden ? "block" : "none";
  if (chevron) {
    chevron.style.transform = isHidden ? "rotate(0deg)" : "rotate(-90deg)";
  }
}

let pubAllCardsExpanded = true;
function toggleAllPublisherCards() {
  pubAllCardsExpanded = !pubAllCardsExpanded;
  const cardIds = ["p-card-1", "p-card-2", "p-card-3", "p-card-4", "p-card-5", "p-card-6"];
  cardIds.forEach(id => {
    const body = document.getElementById(`${id}-body`);
    const chevron = document.getElementById(`${id}-chevron`);
    if (body) body.style.display = pubAllCardsExpanded ? "block" : "none";
    if (chevron) chevron.style.transform = pubAllCardsExpanded ? "rotate(0deg)" : "rotate(-90deg)";
  });
  const txt = document.getElementById("publisherMasterToggleText");
  if (txt) txt.innerText = pubAllCardsExpanded ? "Collapse All" : "Expand All";
}

async function toggleStarCurrentPublisher() {
  if (!currentPublisherDossier) return;
  const name = currentPublisherDossier.publisher;
  try {
    const res = await fetch("/api/publishers/favorites/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    const data = await res.json();
    if (data.success) {
      if (data.is_starred) {
        starredPublishersSet.add(name.toLowerCase());
      } else {
        starredPublishersSet.delete(name.toLowerCase());
      }
      await loadStarredPublishers();
      renderPubQuickPillRow();
      
      const btn = document.getElementById("starPublisherBtn");
      if (btn) {
        btn.innerHTML = data.is_starred 
          ? '<i data-lucide="star" style="width: 14px; height: 14px; fill: #fbbf24; stroke: #fbbf24;"></i><span>STARRED FAVORITE</span>'
          : '<i data-lucide="star" style="width: 14px; height: 14px; fill: none; stroke: currentColor;"></i><span>STAR PUBLISHER</span>';
        btn.style.color = data.is_starred ? "var(--neon-gold)" : "#fff";
        btn.style.borderColor = data.is_starred ? "var(--neon-gold)" : "rgba(255,255,255,0.2)";
        btn.style.background = data.is_starred ? "rgba(255, 190, 11, 0.2)" : "rgba(255,255,255,0.06)";
        if (typeof refreshIcons === "function") refreshIcons();
      }
      loadPublishersRadar();
    }
  } catch (err) {
    console.error("toggleStarCurrentPublisher error:", err);
  }
}

function generateConceptFromPublisher(pubName, promptText) {
  const strategyInput = document.getElementById("strategyAsinInput");
  if (strategyInput) {
    strategyInput.value = promptText || `Counter-strategy against ${pubName}`;
  }
  const link = document.querySelector('a[data-view="view-comic-strategy"]');
  if (link) {
    link.click();
    setTimeout(() => {
      if (typeof generateStrategyFromAsin === "function") {
        generateStrategyFromAsin();
      }
    }, 200);
  }
}

// ==========================================
// 3. TAB 2: BESTSELLER PUBLISHER RADAR
// ==========================================

async function loadPublishersRadar() {
  const container = document.getElementById("pubBestsellerRadarList");
  if (!container) return;

  try {
    const res = await fetch(`/api/publishers?query=${encodeURIComponent(currentPubSearchQuery)}&segment=${encodeURIComponent(currentPublisherSegment)}`);
    const data = await res.json();
    if (data.success && data.publishers) {
      allPublishersData = data.publishers;
      renderPublishersRadarGrid(data.publishers);
    }
  } catch (err) {
    console.error("loadPublishersRadar error:", err);
  }
}

function renderPublishersRadarGrid(publishers) {
  const container = document.getElementById("pubBestsellerRadarList");
  if (!container) return;

  if (publishers.length === 0) {
    container.innerHTML = `<div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-dim);">No publishers found matching segment and search filter.</div>`;
    return;
  }

  container.innerHTML = publishers.map(p => {
    const isStarred = starredPublishersSet.has(p.name.toLowerCase());
    return `
      <div class="glass-panel" style="padding: 14px 16px; border-radius: 8px; border: 1px solid var(--border-subtle); display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: all 0.15s ease;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 6px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-family: var(--font-mono); font-weight: 900; color: var(--neon-cyan); font-size: 1.05rem;">#${p.radar_rank || 1}</span>
              <strong style="color: #fff; font-size: 0.95rem;">${escapeHtml(p.name)}</strong>
            </div>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3);">
              ${escapeHtml(p.segment_label || p.segment)}
            </span>
          </div>

          <div style="font-size: 0.74rem; color: var(--text-dim); display: flex; gap: 10px; flex-wrap: wrap;">
            <span>Top Rank: <strong style="color: var(--neon-amber);">#${p.top_rank}</strong></span>
            <span>Daily Vol: <strong style="color: var(--neon-purple);">~${p.est_daily_sales} u/d</strong></span>
            <span>Avg Price: <strong style="color: var(--neon-emerald);">$${p.avg_price ? p.avg_price.toFixed(2) : '14.99'}</strong></span>
          </div>

          ${p.flagships && p.flagships.length > 0 ? `
            <div style="font-size: 0.72rem; color: #94a3b8; margin-top: 6px;">
              Key Franchises: <span style="color: #cbd5e1;">${escapeHtml(p.flagships.join(", "))}</span>
            </div>
          ` : ''}
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px;">
          <span style="font-size: 0.70rem; color: var(--text-dim); font-family: var(--font-mono);">${p.title_count} Active Titles</span>
          <div style="display: flex; gap: 6px; align-items: center;">
            <button onclick="toggleStarPublisherDirect('${escapeHtml(p.name)}')" class="btn-snapshot-action" title="${isStarred ? 'Remove from favorites' : 'Star publisher'}">
              <i data-lucide="star" style="width: 12px; height: 12px; ${isStarred ? 'fill: #fbbf24; stroke: #fbbf24;' : 'color: var(--text-dim);'}"></i>
            </button>
            <button onclick="openPublisherDossier('${escapeHtml(p.name)}')" class="btn-cyber" style="padding: 4px 10px; font-size: 0.72rem;">
              <span>Deep Dossier ↗</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  if (typeof refreshIcons === "function") refreshIcons();
}

function filterPublishersBySegment(seg) {
  currentPublisherSegment = seg;
  document.querySelectorAll(".pub-segment-tab").forEach(tab => {
    if (tab.getAttribute("data-segment") === seg) {
      tab.classList.add("active");
    } else {
      tab.classList.remove("active");
    }
  });
  loadPublishersRadar();
}

function filterPublishersList(query) {
  currentPubSearchQuery = query;
  loadPublishersRadar();
}

async function toggleStarPublisherDirect(name) {
  try {
    const res = await fetch("/api/publishers/favorites/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name })
    });
    const data = await res.json();
    if (data.success) {
      if (data.is_starred) starredPublishersSet.add(name.toLowerCase());
      else starredPublishersSet.delete(name.toLowerCase());
      await loadStarredPublishers();
      renderPubQuickPillRow();
      loadPublishersRadar();
    }
  } catch (err) {
    console.error("toggleStarPublisherDirect error:", err);
  }
}

function openPublisherDossier(name) {
  switchPubHubTab("deep_dossier");
  loadPublisherDeepDossier(name);
}

// Global exports
window.initPublishersModule = initPublishersModule;
window.initPublisherDossierModule = initPublishersModule;
window.switchPubHubTab = switchPubHubTab;
window.executePublisherSearch = executePublisherSearch;
window.loadPublisherDeepDossier = loadPublisherDeepDossier;
window.loadPublishersRadar = loadPublishersRadar;
window.filterPublishersBySegment = filterPublishersBySegment;
window.filterPublishersList = filterPublishersList;
window.toggleStarCurrentPublisher = toggleStarCurrentPublisher;
window.toggleStarPublisherDirect = toggleStarPublisherDirect;
window.toggleAllPublisherCards = toggleAllPublisherCards;
window.togglePubCard = togglePubCard;
window.generateConceptFromPublisher = generateConceptFromPublisher;
window.openPublisherDossier = openPublisherDossier;
