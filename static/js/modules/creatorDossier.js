/**
 * Comic Radar OS - Author & Artist Intelligence Dossier Module (creatorDossier.js)
 * Twin-Engine Architecture:
 * 1. Deep Dossier Lab (6-Card ASIN Lab style forensic deep-dive for ANY creator)
 * 2. Bestseller Creator Radar (Directory of authors & artists mined from active scans)
 * Fully localized in English.
 */

let allCreatorsData = [];
let currentCreatorDossier = null;
let currentCreatorRole = "ALL";
let currentSearchQuery = "";
let currentCreatorTab = "deep_dossier"; // "deep_dossier" or "bestseller_radar"
let starredCreatorsSet = new Set();
let starredCreatorsList = [];
let activeCreatorRequestId = 0;
window.pendingCreatorTarget = null;

const LANDMARK_PRESETS = [
  "Akira Toriyama",
  "Eiichiro Oda",
  "Kentaro Miura",
  "Junji Ito",
  "Neil Gaiman",
  "Brian K. Vaughan",
  "Jim Lee",
  "Scott Snyder"
];

// ==========================================
// 1. TAB MANAGEMENT & INITIALIZATION
// ==========================================

async function loadStarredCreators() {
  try {
    const res = await fetch("/api/creators/favorites");
    const data = await res.json();
    if (data.success && data.favorites) {
      starredCreatorsList = data.favorites;
      starredCreatorsSet = new Set(data.favorites.map(f => f.name.toLowerCase()));
    }
  } catch (err) {
    console.error("loadStarredCreators error:", err);
  }
}

function switchCreatorTab(tabName, creatorToLoad = null) {
  currentCreatorTab = tabName;
  const tabDeep = document.getElementById("creatorDeepDossierTab");
  const tabRadar = document.getElementById("creatorBestsellerRadarTab");
  const btnDeep = document.getElementById("btnTabDeepDossier");
  const btnRadar = document.getElementById("btnTabBestsellerRadar");

  if (tabName === "deep_dossier") {
    if (tabDeep) tabDeep.style.display = "block";
    if (tabRadar) tabRadar.style.display = "none";
    if (btnDeep) btnDeep.classList.add("active-tab");
    if (btnRadar) btnRadar.classList.remove("active-tab");

    const target = creatorToLoad || window.pendingCreatorTarget;
    if (target) {
      loadCreatorDeepDossier(target);
    } else if (!currentCreatorDossier) {
      loadCreatorDeepDossier("Akira Toriyama");
    }
  } else {
    if (tabDeep) tabDeep.style.display = "none";
    if (tabRadar) tabRadar.style.display = "block";
    if (btnDeep) btnDeep.classList.remove("active-tab");
    if (btnRadar) btnRadar.classList.add("active-tab");

    if (allCreatorsData.length === 0) {
      loadCreatorsRadar();
    }
  }
}

async function initCreatorsModule() {
  await loadStarredCreators();
  renderQuickPillRow();
  if (currentCreatorTab === "deep_dossier" && !currentCreatorDossier) {
    const target = window.pendingCreatorTarget || "Akira Toriyama";
    await loadCreatorDeepDossier(target);
  }
  loadCreatorsRadar();
}

function renderQuickPillRow() {
  const container = document.getElementById("creatorQuickPillRow");
  if (!container) return;

  const starredHtml = starredCreatorsList.length > 0 ? `
    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px; flex-wrap: wrap; width: 100%;">
      <span style="font-size: 0.72rem; font-weight: 800; color: var(--neon-gold); font-family: var(--font-mono); display: inline-flex; align-items: center; gap: 4px;">
        <i data-lucide="star" style="width: 11px; height: 11px; fill: #fbbf24; stroke: #fbbf24;"></i> STARRED FAVORITES:
      </span>
      ${starredCreatorsList.map(fav => {
        const isCurrent = currentCreatorDossier && currentCreatorDossier.author.toLowerCase() === fav.name.toLowerCase();
        return `
          <button onclick="loadCreatorDeepDossier('${escapeHtml(fav.name)}')" 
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
      ${LANDMARK_PRESETS.map(name => {
        const isCurrent = currentCreatorDossier && currentCreatorDossier.author.toLowerCase() === name.toLowerCase();
        return `
          <button onclick="loadCreatorDeepDossier('${name}')" 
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
  refreshIcons();
}

// ==========================================
// 2. TAB 1: CREATOR DEEP DOSSIER (6 CARDS)
// ==========================================

function executeCreatorSearch() {
  const input = document.getElementById("creatorOmniInput");
  if (!input) return;
  const name = input.value.trim();
  if (name) {
    loadCreatorDeepDossier(name);
  }
}

async function loadCreatorDeepDossier(creatorName) {
  const targetName = (creatorName || "").trim();
  if (!targetName) return;

  // Clear pending target flag if it matches this load
  if (window.pendingCreatorTarget === targetName) {
    window.pendingCreatorTarget = null;
  }

  const container = document.getElementById("creatorDeepDossierResults");
  const input = document.getElementById("creatorOmniInput");
  if (input) input.value = targetName;

  // Invalidate any previously in-flight requests
  const thisRequestId = ++activeCreatorRequestId;

  if (container) {
    container.innerHTML = `
      <div style="display: flex; justify-content: center; align-items: center; min-height: 280px; color: var(--neon-cyan); font-family: var(--font-mono);">
        <div style="text-align: center;">
          <span class="spinner" style="width: 28px; height: 28px; margin-bottom: 12px; display: inline-block;"></span>
          <div style="font-size: 0.9rem; letter-spacing: 0.05em;">Synthesizing 6-card forensic dossier for "${escapeHtml(targetName)}"...</div>
          <div style="font-size: 0.76rem; color: var(--text-dim); margin-top: 4px;">Mining Reddit discourse, storytelling DNA, and KDP unit economics</div>
        </div>
      </div>
    `;
  }

  try {
    const res = await fetch(`/api/creator-dossier?name=${encodeURIComponent(targetName)}`);
    const data = await res.json();

    // Stale request guard: if a newer search was requested while waiting, discard this stale response!
    if (thisRequestId !== activeCreatorRequestId) {
      return;
    }

    if (!data.success || !data.dossier) {
      if (container) {
        container.innerHTML = `<div class="error-box">Could not generate dossier: ${escapeHtml(data.error || "Unknown error")}</div>`;
      }
      return;
    }

    currentCreatorDossier = data.dossier;
    renderCreatorDeepDossier(data.dossier);
    renderQuickPillRow();
  } catch (err) {
    if (thisRequestId !== activeCreatorRequestId) return;
    console.error("loadCreatorDeepDossier error:", err);
    if (container) {
      container.innerHTML = `<div class="error-box">Network telemetry fault compiling creator dossier.</div>`;
    }
  }
}

function renderCreatorDeepDossier(d) {
  const container = document.getElementById("creatorDeepDossierResults");
  if (!container) return;

  const prof = d.profile || {};
  const reddit = d.reddit_intel || {};
  const why = d.why_it_sells || [];
  const dna = d.creative_dna || {};
  const catalog = d.catalog_anatomy || {};
  const emu = d.emulation_strategy || {};
  const isStarred = starredCreatorsSet.has((d.author || "").toLowerCase());

  container.innerHTML = `
    <!-- Hero Dossier Header -->
    <div class="glass-panel" style="padding: 22px; margin-bottom: 20px; border-radius: 12px; background: rgba(15, 23, 42, 0.75);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple)); display: flex; align-items: center; justify-content: center; color: #000; box-shadow: 0 0 18px rgba(0, 245, 212, 0.35);">
            <i data-lucide="sparkles" style="width: 24px; height: 24px;"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <h2 style="font-size: 1.6rem; font-weight: 800; color: #fff; margin: 0;">${escapeHtml(d.author)}</h2>
              <span class="tag-pill" style="font-size: 0.76rem; background: rgba(168, 85, 247, 0.18); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.4); font-weight: 800;">
                ${escapeHtml(prof.primary_role || "Creator")}
              </span>
            </div>
            <div style="font-size: 0.8rem; color: var(--text-dim); font-family: var(--font-mono); margin-top: 3px;">
              DOMINANT IMPRINT: ${escapeHtml(prof.publisher || "Global Bestseller")} • FORMAT: ${escapeHtml(prof.dominant_format || "Paperback")}
            </div>
          </div>
        </div>

        <!-- Master Actions -->
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <button id="starCreatorBtn" onclick="toggleStarCurrentCreator()" class="tag-pill" 
            style="padding: 6px 13px; font-size: 0.78rem; font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.2s ease; 
                   background: ${isStarred ? 'rgba(255, 190, 11, 0.2)' : 'rgba(255, 255, 255, 0.06)'}; 
                   border: 1px solid ${isStarred ? 'var(--neon-gold)' : 'rgba(255, 255, 255, 0.2)'}; 
                   color: ${isStarred ? 'var(--neon-gold)' : '#fff'};"
            title="${isStarred ? 'Remove from favorites' : 'Star this creator'}">
            <i data-lucide="star" style="width: 14px; height: 14px; fill: ${isStarred ? '#fbbf24' : 'none'}; stroke: ${isStarred ? '#fbbf24' : 'currentColor'};"></i>
            <span>${isStarred ? 'STARRED FAVORITE' : 'STAR CREATOR'}</span>
          </button>

          <button onclick="toggleAllCreatorCards()" class="btn-cyber-outline" style="padding: 6px 12px; font-size: 0.76rem;">
            <i data-lucide="chevrons-down-up" style="width: 13px; height: 13px;"></i>
            <span id="creatorMasterToggleText">Expand All</span>
          </button>

          <button onclick="generateConceptFromCreator('${escapeHtml(d.author.replace(/'/g, "\\'"))}', '${escapeHtml((emu.suggested_concept_prompt || '').replace(/'/g, "\\'"))}')" 
            class="btn-cyber" style="padding: 6px 14px; font-size: 0.76rem;">
            <i data-lucide="zap" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
            <span>Concept from Creator ↗</span>
          </button>

          <a href="https://www.amazon.com/s?k=${encodeURIComponent(d.author)}&i=stripbooks" target="_blank" rel="noopener" class="btn-amazon" style="font-size: 0.76rem; padding: 6px 12px;">
            <span>Amazon Page ↗</span>
          </a>
        </div>
      </div>

      <!-- Quick Metrics HUD -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px;">
        <div class="sim-stat-box" style="margin-bottom: 0;">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Catalog Footprint</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: #fff; font-family: var(--font-mono);">${prof.title_count || 1} <span style="font-size: 0.82rem; font-weight: 400; color: var(--text-dim);">titles</span></div>
          <div style="font-size: 0.70rem; color: var(--neon-cyan);">Detected releases</div>
        </div>

        <div class="sim-stat-box" style="margin-bottom: 0; border-left-color: var(--neon-amber);">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Peak BSR Rank</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: var(--neon-amber); font-family: var(--font-mono);">#${prof.peak_rank || 15}</div>
          <div style="font-size: 0.70rem; color: var(--text-dim);">Historical high watermark</div>
        </div>

        <div class="sim-stat-box purple" style="margin-bottom: 0;">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Est. Daily Volume</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono);">~${prof.est_daily_sales || 200} <span style="font-size: 0.82rem; font-weight: 400;">units/day</span></div>
          <div style="font-size: 0.70rem; color: var(--text-dim);">Combined velocity</div>
        </div>

        <div class="sim-stat-box" style="margin-bottom: 0; border-left-color: var(--neon-emerald);">
          <div style="font-size: 0.70rem; text-transform: uppercase; color: var(--text-muted);">Est. Monthly Royalties</div>
          <div style="font-size: 1.55rem; font-weight: 900; color: var(--neon-emerald); font-family: var(--font-mono);">$${Math.round(prof.est_monthly_royalty || 0).toLocaleString("en-US")} <span style="font-size: 0.80rem; font-weight: 400;">/ mo</span></div>
          <div style="font-size: 0.70rem; color: var(--neon-emerald);">Est. run-rate</div>
        </div>
      </div>
    </div>

    <!-- The 6 Diagnostic Collapsible Cards -->
    <div style="display: flex; flex-direction: column; gap: 14px;">
      
      <!-- CARD 1: PROFILE & CRAFT DIVISION -->
      ${renderCreatorCardHtml("c-card-1", "user-check", "border-cyan", "Forensic Profile & Craft Division", "Core craft role & division of labor", `
        <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.6;">
          <div style="background: rgba(0, 245, 212, 0.08); border-left: 3px solid var(--neon-cyan); padding: 10px 14px; border-radius: 4px; margin-bottom: 14px;">
            <strong style="color: var(--neon-cyan);">${escapeHtml(prof.primary_role)}:</strong> Maintains signature narrative command, pacing rhythms, and high visual recognition across all published works.
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
            <div style="background: rgba(0,0,0,0.3); padding: 12px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Primary Publisher Imprint</span>
              <div style="font-weight: 700; color: #fff; font-size: 0.95rem; margin-top: 2px;">${escapeHtml(prof.publisher)}</div>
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

      <!-- CARD 2: REDDIT COMMUNITY INTEL & SENTIMENT RADAR -->
      ${renderCreatorCardHtml("c-card-2", "flame", "border-orange", "Reddit Community Intel & Sentiment Radar", "Subreddit discussions, fan praise & critique vectors", `
        <div class="glass-panel reddit-intel-card" style="padding: 20px; border-left: 4px solid #ff4500; background: linear-gradient(135deg, rgba(255, 69, 0, 0.08) 0%, rgba(0, 0, 0, 0.4) 100%);">
          <!-- Top Reddit Signal Row -->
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

          <!-- Reader Quotes & Takeaways -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-bottom: 14px;">
            ${(reddit.community_takeaways || []).map(t => `
              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span class="tag-pill" style="font-size: 0.70rem; font-family: var(--font-mono); ${t.type === 'critique' ? 'background: rgba(255, 0, 110, 0.15); color: var(--neon-pink); border-color: rgba(255, 0, 110, 0.3);' : 'background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.25);'}">
                    ${escapeHtml(t.tag || 'Community Signal')}
                  </span>
                  <span style="font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase;">
                    ${t.type === 'critique' ? '⚠ Critique Vector' : '✓ Community Praise'}
                  </span>
                </div>
                <div style="font-size: 0.84rem; color: #e2e8f0; line-height: 1.45; font-style: italic;">
                  "${escapeHtml(t.quote)}"
                </div>
              </div>
            `).join("")}
          </div>

          <!-- Emulation Summary -->
          <div style="font-size: 0.84rem; color: var(--text-muted); line-height: 1.5; border-top: 1px solid rgba(255, 69, 0, 0.2); padding-top: 10px;">
            <strong style="color: #ff8c5a;">Strategic Community Takeaway:</strong> ${escapeHtml(reddit.emulation_summary || "")}
          </div>
        </div>
      `)}

      <!-- CARD 3: WHY THEIR WORK SELLS -->
      ${renderCreatorCardHtml("c-card-3", "cpu", "border-cyan", "'Why Their Work Sells' Diagnostic Breakdown", "4 core commercial drivers and reader acquisition dynamics", `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
          ${why.map(item => {
            const whatToDo = item.what_to_do || {
              strategy: "Emulate Creator Advantage",
              explanation: "Deconstruct their narrative pacing and visual framing to integrate their signature retention mechanics into your title."
            };
            const stratTitle = typeof whatToDo === "object" ? (whatToDo.strategy || "Recommended Strategic Action") : "Recommended Strategic Action";
            const stratText = typeof whatToDo === "object" ? (whatToDo.explanation || "") : whatToDo;
            return `
              <div class="strategy-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                  <span style="font-weight: 700; color: #fff; font-size: 0.92rem;">${escapeHtml(item.title)}</span>
                  <span class="strat-badge">${escapeHtml(item.badge)}</span>
                </div>
                <div style="font-size: 0.86rem; color: #cbd5e1; line-height: 1.5;">${escapeHtml(item.text)}</div>
                <div class="why-what-to-do-box" style="margin-top: 14px; padding: 12px 14px; background: rgba(251, 191, 36, 0.08); border: 1px solid rgba(251, 191, 36, 0.35); border-left: 3px solid #fbbf24; border-radius: 6px;">
                  <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 5px;">
                    <i data-lucide="zap" style="width: 14px; height: 14px; color: #fbbf24; fill: #fbbf24;"></i>
                    <span style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #fbbf24; font-family: var(--font-mono);">WHAT TO DO • STRATEGIC PLAYBOOK</span>
                  </div>
                  <div style="font-weight: 700; color: #fef08a; font-size: 0.84rem; margin-bottom: 4px;">${escapeHtml(stratTitle)}</div>
                  <div style="font-size: 0.82rem; color: #e2e8f0; line-height: 1.5;">${escapeHtml(stratText)}</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `)}

      <!-- CARD 4: SIGNATURE TROPE & CREATIVE DNA ARSENAL -->
      ${renderCreatorCardHtml("c-card-4", "dna", "border-emerald", "Signature Trope & Creative DNA Arsenal", "Trademark tropes, recurring archetypes, and 7-box KDP keywords", `
        <div style="display: flex; flex-direction: column; gap: 16px;">
          <!-- Tropes Section -->
          <div>
            <span style="font-size: 0.78rem; font-weight: 700; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono); margin-bottom: 8px; display: block;">
              Dominant Narrative Tropes:
            </span>
            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${(dna.trademark_tropes || []).map(t => `
                <div style="background: rgba(0,0,0,0.3); padding: 10px 14px; border-radius: 6px; border: 1px solid var(--border-subtle);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <strong style="color: #fff; font-size: 0.88rem;">${escapeHtml(t.trope)}</strong>
                    <span style="font-size: 0.75rem; font-family: var(--font-mono); color: var(--neon-emerald); font-weight: 800;">${t.pct}% Dominance</span>
                  </div>
                  <div style="font-size: 0.82rem; color: var(--text-muted);">${escapeHtml(t.desc)}</div>
                </div>
              `).join("")}
            </div>
          </div>

          <!-- Archetype & KDP Keywords -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
            <div style="background: rgba(0,0,0,0.3); padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono); display: block; margin-bottom: 4px;">
                Signature Character Dynamic:
              </span>
              <p style="font-size: 0.85rem; color: #cbd5e1; margin: 0; line-height: 1.5;">${escapeHtml(dna.character_archetypes || "")}</p>
            </div>

            <div style="background: rgba(0,0,0,0.3); padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">
                  7-Box KDP Target Keywords:
                </span>
                <button onclick="copyCreatorKdpKeywords()" class="tag-pill" style="background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border: 1px solid rgba(0,245,212,0.3); cursor: pointer; font-size: 0.68rem;">Copy All</button>
              </div>
              <div id="creatorKeywordsContainer" style="display: flex; flex-wrap: wrap; gap: 5px;">
                ${(dna.kdp_keywords || []).map(kw => `
                  <span class="tag-pill" style="background: rgba(255,255,255,0.05); color: #fff; font-size: 0.72rem; border: 1px solid rgba(255,255,255,0.12);">${escapeHtml(kw)}</span>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      `)}

      <!-- CARD 5: ACTIVE CATALOG & PACKAGING ANATOMY -->
      ${renderCreatorCardHtml("c-card-5", "book-marked", "border-purple", "Active Catalog & Packaging Anatomy", "Charting releases, format mix, and price corridors", `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <!-- Format & Price Corridor Stats -->
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; background: rgba(0,0,0,0.3); padding: 12px 16px; border-radius: 8px;">
            <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
              <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Format Mix:</span>
              ${Object.entries(catalog.format_distribution || {}).map(([fmt, pct]) => `
                <span class="tag-pill" style="font-size: 0.72rem; background: rgba(168, 85, 247, 0.12); color: var(--neon-purple); border: 1px solid rgba(168,85,247,0.3);">${escapeHtml(fmt)}: ${pct}%</span>
              `).join("")}
            </div>
            <div style="font-size: 0.8rem; color: var(--text-muted); font-family: var(--font-mono);">
              Pricing Corridor: <strong style="color: #fff;">$${catalog.price_corridor ? catalog.price_corridor.low.toFixed(2) : '9.99'}</strong> - <strong style="color: var(--neon-cyan);">$${catalog.price_corridor ? catalog.price_corridor.median.toFixed(2) : '14.99'}</strong> - <strong style="color: var(--neon-gold);">$${catalog.price_corridor ? catalog.price_corridor.high.toFixed(2) : '29.99'}</strong>
            </div>
          </div>

          <!-- Catalog List -->
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${(catalog.books || []).map(b => `
              <div class="glass-panel" style="padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
                <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 240px;">
                  ${b.image_url ? `<img src="${escapeHtml(b.image_url)}" style="width: 38px; height: 54px; object-fit: cover; border-radius: 4px;">` : `<div style="width: 38px; height: 54px; background: #1e293b; border-radius: 4px; display:flex; align-items:center; justify-content:center; font-size:8px; color:var(--text-dim);">No Cover</div>`}
                  <div>
                    <div style="display: flex; gap: 6px; align-items: center; margin-bottom: 2px;">
                      <span class="tag-pill" style="background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); font-family: var(--font-mono); font-weight: 800; font-size: 0.68rem;">#${b.rank || 50}</span>
                      <span class="tag-pill" style="font-size: 0.68rem; background: rgba(255,255,255,0.05);">${escapeHtml(b.format || "Paperback")}</span>
                    </div>
                    <h5 style="font-size: 0.90rem; font-weight: 700; color: #fff; margin: 0;">${escapeHtml(b.title)}</h5>
                    <div style="font-size: 0.76rem; color: var(--text-dim); margin-top: 2px;">
                      $${Number(b.price || 12.99).toFixed(2)} • ★ ${b.rating || 4.8} (${b.reviews_count || 100} revs)
                    </div>
                  </div>
                </div>

                <div class="asin-action-deck" role="toolbar" aria-label="Book Actions">
                  <button onclick="jumpToAsinLab('${b.asin}')" class="asin-action-btn analyze" title="Inspect ${b.asin} in ASIN Intelligence Lab" aria-label="Inspect in ASIN Lab">
                    <i data-lucide="zap"></i>
                  </button>
                  ${b.asin ? `<a href="https://www.amazon.com/dp/${b.asin}" target="_blank" rel="noopener" class="asin-action-btn amazon" title="View on Amazon (${b.asin})" aria-label="View on Amazon"><i data-lucide="external-link"></i></a>` : ''}
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `)}

      <!-- CARD 6: STEAL LIKE AN ARTIST & COUNTER-STRATEGY -->
      ${renderCreatorCardHtml("c-card-6", "target", "border-gold", "'Steal Like an Artist' & Counter-Strategy", "Actionable craft techniques to adopt vs market whitespace to exploit", `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <!-- What to Steal -->
          <div>
            <span style="font-size: 0.78rem; font-weight: 700; color: var(--neon-cyan); text-transform: uppercase; font-family: var(--font-mono); display: block; margin-bottom: 8px;">
              ✓ High-Impact Craft Techniques to Adopt:
            </span>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${(emu.what_to_steal || []).map(tip => `
                <div style="background: rgba(0, 245, 212, 0.05); border-left: 3px solid var(--neon-cyan); padding: 8px 12px; border-radius: 4px; font-size: 0.84rem; color: #e2e8f0;">
                  ${escapeHtml(tip)}
                </div>
              `).join("")}
            </div>
          </div>

          <!-- Vulnerability / Whitespace -->
          <div>
            <span style="font-size: 0.78rem; font-weight: 700; color: var(--neon-pink); text-transform: uppercase; font-family: var(--font-mono); display: block; margin-bottom: 8px;">
              🎯 Market Whitespace & Competitor Vulnerability to Exploit:
            </span>
            <div style="background: rgba(255, 0, 110, 0.06); border-left: 3px solid var(--neon-pink); padding: 10px 14px; border-radius: 4px; font-size: 0.85rem; color: #f1f5f9; line-height: 1.5;">
              ${escapeHtml(emu.vulnerability_gap || "")}
            </div>
          </div>

          <!-- Suggested Concept Generation Button -->
          <div style="margin-top: 4px; display: flex; justify-content: flex-end;">
            <button onclick="generateConceptFromCreator('${escapeHtml(d.author.replace(/'/g, "\\'"))}', '${escapeHtml((emu.suggested_concept_prompt || '').replace(/'/g, "\\'"))}')" 
              class="btn-cyber" style="padding: 8px 18px; font-size: 0.82rem;">
              <i data-lucide="zap" style="width: 14px; height: 14px; color: var(--neon-gold);"></i>
              <span>⚡ Generate Concept in ${escapeHtml(d.author)}'s Tradition</span>
            </button>
          </div>
        </div>
      `)}

    </div>
  `;

  refreshIcons();
}

function renderCreatorCardHtml(id, icon, borderClass, title, subtitle, bodyHtml) {
  return `
    <div class="deepdive-card open" id="${id}">
      <div class="deepdive-card-header ${borderClass}" onclick="toggleCreatorCard('${id}')">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div class="deepdive-icon-box">
            <i data-lucide="${icon}" style="width: 16px; height: 16px;"></i>
          </div>
          <div>
            <h4 style="font-size: 0.98rem; font-weight: 800; color: #fff; margin: 0;">${title}</h4>
            <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 1px;">${subtitle}</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="chevron-down" class="deepdive-chevron"></i>
        </div>
      </div>
      <div class="deepdive-card-body">
        ${bodyHtml}
      </div>
    </div>
  `;
}

function toggleCreatorCard(cardId) {
  const card = document.getElementById(cardId);
  if (!card) return;
  card.classList.toggle("open");
}

let allCreatorCardsExpanded = true;
function toggleAllCreatorCards() {
  allCreatorCardsExpanded = !allCreatorCardsExpanded;
  const cards = document.querySelectorAll("#creatorDeepDossierResults .deepdive-card");
  cards.forEach(c => {
    if (allCreatorCardsExpanded) c.classList.add("open");
    else c.classList.remove("open");
  });
  const text = document.getElementById("creatorMasterToggleText");
  if (text) text.innerText = allCreatorCardsExpanded ? "Collapse All" : "Expand All";
}

function copyCreatorKdpKeywords() {
  if (!currentCreatorDossier) return;
  const kws = currentCreatorDossier.creative_dna?.kdp_keywords || [];
  if (kws.length === 0) return;
  navigator.clipboard.writeText(kws.join(", ")).then(() => {
    alert("Copied 7 KDP Keywords to clipboard!");
  }).catch(() => {
    alert(kws.join(", "));
  });
}

function generateConceptFromCreator(author, prompt) {
  const stratNav = document.querySelector('[data-view="view-comic-strategy"]');
  if (stratNav) stratNav.click();
  const input = document.getElementById("stratCustomPrompt");
  if (input) {
    input.value = prompt || `Create a competitive comic concept inspired by ${author}'s storytelling and visual pacing.`;
  }
}

// ==========================================
// 3. TAB 2: BESTSELLER CREATOR RADAR (DIRECTORY)
// ==========================================

async function loadCreatorsRadar() {
  const listContainer = document.getElementById("creatorSuggestionsList");
  if (!listContainer) return;

  listContainer.innerHTML = `
    <div style="grid-column: 1 / -1; padding: 20px; text-align: center; color: var(--text-dim); font-size: 0.85rem;">
      <span class="spinner" style="width: 14px; height: 14px; margin-right: 6px;"></span> Aggregating active bestseller authors & artists from scans...
    </div>
  `;

  try {
    const res = await fetch("/api/creators");
    const json = await res.json();
    if (json.success && json.creators) {
      allCreatorsData = json.creators;
      applyCreatorFilters();
    } else {
      listContainer.innerHTML = `<div style="grid-column: 1 / -1; color: var(--text-dim); font-size: 0.85rem;">No creator telemetry found. Run category scans to mine authors.</div>`;
    }
  } catch (err) {
    listContainer.innerHTML = `<div style="grid-column: 1 / -1; color: var(--neon-pink); font-size: 0.85rem;">Failed to load creator radar: ${err.message}</div>`;
  }
}

function filterCreatorsByRole(role) {
  currentCreatorRole = role || "ALL";
  document.querySelectorAll(".creator-role-tab").forEach(tab => {
    if (tab.getAttribute("data-role") === currentCreatorRole) tab.classList.add("active");
    else tab.classList.remove("active");
  });
  applyCreatorFilters();
}

function filterCreatorsList(searchQuery) {
  currentSearchQuery = (searchQuery || "").trim().toLowerCase();
  applyCreatorFilters();
}

function applyCreatorFilters() {
  let filtered = allCreatorsData;

  if (currentCreatorRole !== "ALL") {
    filtered = filtered.filter(c => {
      if (currentCreatorRole === "STARRED") {
        return starredCreatorsSet.has((c.author || "").toLowerCase());
      }
      const pRole = (c.primary_role || "").toUpperCase();
      const roles = (c.roles || []).map(r => String(r).toUpperCase());
      if (currentCreatorRole === "WRITER") return pRole.includes("WRITER") || roles.includes("WRITER");
      if (currentCreatorRole === "ARTIST") return pRole.includes("ARTIST") || roles.includes("ARTIST");
      if (currentCreatorRole === "SOLO_AUTEUR") return pRole.includes("SOLO") || roles.includes("SOLO");
      return true;
    });
  }

  if (currentSearchQuery) {
    filtered = filtered.filter(c => {
      const nameMatch = c.author.toLowerCase().includes(currentSearchQuery);
      const collabMatch = (c.collaborators || []).some(col => col.toLowerCase().includes(currentSearchQuery));
      return nameMatch || collabMatch;
    });
  }

  renderCreatorSuggestions(filtered);
}

function renderCreatorSuggestions(creators) {
  const container = document.getElementById("creatorSuggestionsList");
  const countBadge = document.getElementById("creatorsCountBadge");
  if (!container) return;

  if (countBadge) {
    countBadge.innerText = `${creators.length} CREATORS IN BESTSELLER RADAR`;
  }

  if (creators.length === 0) {
    container.innerHTML = `<div style="grid-column: 1 / -1; padding: 16px; color: var(--text-dim); font-size: 0.84rem; text-align: center;">No creators matched your search or role filter.</div>`;
    return;
  }

  container.innerHTML = creators.slice(0, 36).map(c => {
    const isStarred = starredCreatorsSet.has((c.author || "").toLowerCase());
    let roleLabel = c.primary_role || "Creator";
    let roleBg = "rgba(0, 245, 212, 0.12)";
    let roleColor = "var(--neon-cyan)";
    if (roleLabel.includes("Writer")) {
      roleBg = "rgba(0, 245, 212, 0.12)";
      roleColor = "var(--neon-cyan)";
      roleLabel = "✍ Writer";
    } else if (roleLabel.includes("Artist")) {
      roleBg = "rgba(255, 0, 110, 0.12)";
      roleColor = "var(--neon-pink)";
      roleLabel = "🎨 Artist";
    } else if (roleLabel.includes("Solo")) {
      roleBg = "rgba(168, 85, 247, 0.12)";
      roleColor = "var(--neon-purple)";
      roleLabel = "⭐ Solo Auteur";
    }

    return `
      <div class="creator-chip" style="cursor: default; ${isStarred ? 'border-color: rgba(255, 190, 11, 0.4); background: rgba(255, 190, 11, 0.05);' : ''}">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <div style="display: flex; align-items: center; gap: 6px; overflow: hidden; max-width: 65%;">
            <button onclick="toggleStarCreator('${escapeHtml(c.author.replace(/'/g, "\\'"))}', '${escapeHtml(c.primary_role || 'Creator')}', '${escapeHtml(c.publisher || '')}')" 
              style="background: transparent; border: none; cursor: pointer; padding: 0; line-height: 1; color: ${isStarred ? 'var(--neon-gold)' : 'var(--text-dim)'};" 
              title="${isStarred ? 'Remove from favorites' : 'Star this creator'}">
              <i data-lucide="star" style="width: 14px; height: 14px; fill: ${isStarred ? '#fbbf24' : 'none'}; stroke: ${isStarred ? '#fbbf24' : 'currentColor'};"></i>
            </button>
            <span style="font-weight: 700; color: #fff; font-size: 0.86rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(c.author)}">${escapeHtml(c.author)}</span>
          </div>
          <span class="tag-pill" style="font-size: 0.65rem; background: ${roleBg}; color: ${roleColor}; font-weight: 700;">
            ${roleLabel}
          </span>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: var(--text-dim); margin-bottom: 8px;">
          <span>${c.title_count} Charting (Peak #${c.peak_rank})</span>
          <span style="color: var(--neon-emerald); font-family: var(--font-mono);">~$${Math.round(c.est_monthly_royalty).toLocaleString("en-US")}/mo</span>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 6px;">
          <button onclick="openCreatorInDeepDossier('${escapeHtml(c.author.replace(/'/g, "\\'"))}')" class="btn-cyber" style="padding: 4px 10px; font-size: 0.72rem;">
            <i data-lucide="microscope" style="width: 12px; height: 12px;"></i>
            <span>Deep Dossier ↗</span>
          </button>
        </div>
      </div>
    `;
  }).join("");
  refreshIcons();
}

async function toggleStarCurrentCreator() {
  if (!currentCreatorDossier || !currentCreatorDossier.author) return;
  const name = currentCreatorDossier.author;
  const role = currentCreatorDossier.profile?.primary_role || "Creator";
  const pub = currentCreatorDossier.profile?.publisher || "";
  await toggleStarCreator(name, role, pub);
}

async function toggleStarCreator(name, role = "Creator", publisher = "") {
  try {
    const res = await fetch("/api/creators/favorites/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, primary_role: role, publisher })
    });
    const data = await res.json();
    if (data.success) {
      if (data.is_starred) {
        starredCreatorsSet.add(name.toLowerCase());
        if (!starredCreatorsList.find(f => f.name.toLowerCase() === name.toLowerCase())) {
          starredCreatorsList.push({ name, primary_role: role, publisher });
        }
      } else {
        starredCreatorsSet.delete(name.toLowerCase());
        starredCreatorsList = starredCreatorsList.filter(f => f.name.toLowerCase() !== name.toLowerCase());
      }

      // Re-render hero star button if currently viewing this creator
      if (currentCreatorDossier && currentCreatorDossier.author.toLowerCase() === name.toLowerCase()) {
        renderCreatorDeepDossier(currentCreatorDossier);
      }
      renderQuickPillRow();

      // If in bestseller radar, re-filter/re-render suggestions list
      if (allCreatorsData.length > 0) {
        applyCreatorFilters();
      }
    }
  } catch (err) {
    console.error("toggleStarCreator error:", err);
  }
}

function cleanCreatorQueryName(authorName) {
  if (!authorName) return "";
  let clean = String(authorName).trim();
  clean = clean.replace(/^by\s+/i, "").trim();

  // If format is like "高橋 留美子 (Rumiko Takahashi)", extract the romanized name if present
  const romanMatch = clean.match(/^[^\(]+\(([A-Za-z\s\.\-\'\’]+)\)$/);
  if (romanMatch && romanMatch[1] && romanMatch[1].trim().length > 2) {
    const candidate = romanMatch[1].trim();
    if (!/^(author|writer|artist|illustrator|penciller|mangaka|creator)$/i.test(candidate)) {
      return candidate;
    }
  }

  // Strip role qualifiers like (Author), (Illustrator), (Writer), (Artist)
  clean = clean.replace(/\s*\((?:Author|Writer|Artist|Illustrator|Penciller|Mangaka|Creator|Script|Art)\)/gi, "").trim();
  clean = clean.replace(/\s*\([^)]*\)$/, "").trim();

  if (clean.includes(",") && !clean.includes("Jr.") && !clean.includes("Sr.")) {
    const parts = clean.split(",");
    if (parts.length > 1 && parts[0].trim().length > 2) {
      clean = parts[0].trim();
    }
  }
  return clean;
}

function openCreatorInDeepDossier(authorName) {
  const cleanName = cleanCreatorQueryName(authorName) || "Akira Toriyama";
  switchCreatorTab("deep_dossier", cleanName);
}

function openCreatorFromAsinLab(authorName) {
  const cleanName = cleanCreatorQueryName(authorName) || "Akira Toriyama";
  window.pendingCreatorTarget = cleanName;

  if (typeof switchView === "function") {
    switchView("view-creator-dossier");
  } else {
    const creatorLink = document.querySelector('.nav-link[data-view="view-creator-dossier"]');
    if (creatorLink) creatorLink.click();
  }

  switchCreatorTab("deep_dossier", cleanName);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function jumpToAsinLab(asin) {
  const asinLink = document.querySelector('.nav-link[data-view="view-asin-lab"]');
  if (asinLink) asinLink.click();
  const input = document.getElementById("asinSearchInput");
  const btn = document.getElementById("asinAnalyzeBtn");
  if (input) input.value = asin;
  if (btn) btn.click();
}

// Global exposure
window.switchCreatorTab = switchCreatorTab;
window.initCreatorsModule = initCreatorsModule;
window.loadCreatorsRadar = loadCreatorsRadar;
window.filterCreatorsByRole = filterCreatorsByRole;
window.filterCreatorsList = filterCreatorsList;
window.executeCreatorSearch = executeCreatorSearch;
window.loadCreatorDeepDossier = loadCreatorDeepDossier;
window.renderCreatorDeepDossier = renderCreatorDeepDossier;
window.toggleCreatorCard = toggleCreatorCard;
window.toggleAllCreatorCards = toggleAllCreatorCards;
window.copyCreatorKdpKeywords = copyCreatorKdpKeywords;
window.generateConceptFromCreator = generateConceptFromCreator;
window.openCreatorInDeepDossier = openCreatorInDeepDossier;
window.openCreatorFromAsinLab = openCreatorFromAsinLab;
window.jumpToAsinLab = jumpToAsinLab;
window.cleanCreatorQueryName = cleanCreatorQueryName;
window.toggleStarCurrentCreator = toggleStarCurrentCreator;
window.toggleStarCreator = toggleStarCreator;
