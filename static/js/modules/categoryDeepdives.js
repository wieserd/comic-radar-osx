/**
 * Comic Radar OS - Category Multi-Matrix Deep-Dives Module
 * 6 Expandable/Collapsible Deep-Dive Cards:
 * 1. Pricing Corridor & KDP Unit Economics
 * 2. Format & Packaging Anatomy
 * 3. Market Concentration & Vulnerability Targets
 * 4. Trope & Narrative Saturation Heatmap
 * 5. Review Velocity & Social Proof Barrier
 * 6. Cross-Category Multi-Matrix
 */

let currentDeepdiveCategory = "comics_main";
let allCardsExpanded = false;

async function initCategoryDeepdives(categoryKey = null) {
  if (categoryKey) currentDeepdiveCategory = categoryKey;
  await loadCategoryDeepdiveData(currentDeepdiveCategory);
}

async function loadCategoryDeepdiveData(catKey) {
  currentDeepdiveCategory = catKey;
  const container = document.getElementById("deepdiveCardsContainer");
  const catTitle = document.getElementById("deepdiveCatTitle");
  const catBadge = document.getElementById("deepdiveCatBadge");
  const select = document.getElementById("deepdiveCategorySelect");

  if (select && select.value !== catKey) {
    select.value = catKey;
  }

  if (container) {
    container.innerHTML = `<div style="grid-column: 1 / -1; padding: 36px; text-align: center; color: var(--text-dim);"><span class="spinner"></span> Synthesizing Category Deep-Dive Telemetry...</div>`;
  }

  try {
    const res = await fetch(`/api/category-deepdive?category=${catKey}`);
    const json = await res.json();

    if (!json.success || !json.data || !json.data.has_data) {
      if (container) {
        container.innerHTML = `
          <div class="glass-panel" style="padding: 40px; text-align: center; color: var(--text-dim);">
            <i data-lucide="compass" style="width: 32px; height: 32px; color: var(--neon-cyan); margin-bottom: 12px;"></i>
            <h3 style="color: #fff; font-size: 1.15rem; margin-bottom: 6px;">No Scan Telemetry for "${escapeHtml(json.data?.category_name || catKey)}"</h3>
            <p style="font-size: 0.88rem; color: var(--text-dim); max-width: 520px; margin: 0 auto 16px auto;">
              Run a scan in <strong>Market Radar > Bestseller Intelligence</strong> for this category first to unlock deep-dive matrix analytics.
            </p>
          </div>
        `;
      }
      if (typeof refreshIcons === "function") refreshIcons();
      return;
    }

    const d = json.data;
    if (catTitle) catTitle.innerText = d.category_name;
    if (catBadge) catBadge.innerText = `${d.total_books} CHARTING TITLES ANALYZED`;

    renderDeepdiveCards(d);
    if (typeof refreshIcons === "function") refreshIcons();
  } catch (err) {
    console.error("loadCategoryDeepdiveData error:", err);
    if (container) {
      container.innerHTML = `<div style="padding: 24px; color: var(--neon-pink); text-align: center;">Telemetry communication error loading category deep-dive.</div>`;
    }
  }
}

function renderDeepdiveCards(d) {
  const container = document.getElementById("deepdiveCardsContainer");
  if (!container) return;

  const p = d.pricing_corridor || {};
  const f = d.format_anatomy || {};
  const m = d.market_concentration || {};
  const t = d.tropes_heatmap || {};
  const r = d.review_velocity || {};
  const c = d.cross_matrix || [];

  container.innerHTML = `
    <!-- CARD 1: PRICING CORRIDOR & KDP UNIT ECONOMICS -->
    <div class="deepdive-card ${allCardsExpanded ? 'open' : ''}" id="dd-card-pricing">
      <div class="deepdive-card-header" onclick="toggleDeepdiveCard('dd-card-pricing')">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
          <div class="deepdive-card-icon" style="background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.3);">
            <i data-lucide="calculator"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <strong style="color: #fff; font-size: 0.96rem;">Pricing Corridor & KDP Unit Economics</strong>
              <span class="deepdive-pill" style="color: var(--neon-cyan); background: rgba(0,245,212,0.1); border-color: rgba(0,245,212,0.3);">MEDIAN $${Number(p.median || 13.99).toFixed(2)}</span>
            </div>
            <span style="font-size: 0.74rem; color: var(--text-dim);">Golden sweetspot: ${escapeHtml(p.sweetspot_corridor || '$11.99 – $17.99')} (Span: $${p.min} – $${p.max})</span>
          </div>
        </div>
        <i data-lucide="chevron-down" class="deepdive-chevron"></i>
      </div>
      <div class="deepdive-card-body">
        <p style="font-size: 0.84rem; color: var(--text-muted); margin-bottom: 14px;">${escapeHtml(p.strategic_advice || '')}</p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px; margin-bottom: 14px;">
          ${(p.brackets || []).map(b => `
            <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 10px 12px;">
              <div style="display: flex; justify-content: space-between; font-size: 0.76rem; margin-bottom: 4px;">
                <span style="color: #fff; font-weight: 700;">${escapeHtml(b.name)}</span>
                <span style="color: var(--neon-cyan); font-family: var(--font-mono); font-weight: 800;">${b.pct}%</span>
              </div>
              <div style="font-size: 0.70rem; color: var(--text-dim);">Ex: $${Number(b.ex_price).toFixed(2)} &bull; Net Royalty: <strong style="color:var(--neon-emerald);">$${Number(b.royalty).toFixed(2)}</strong>/copy</div>
            </div>
          `).join("")}
        </div>
        <div style="display: flex; justify-content: flex-end;">
          <a class="nav-link" data-view="view-kdp-profit-matrix" onclick="switchToKdpMatrix()" style="padding: 6px 14px; font-size: 0.78rem; display: inline-flex; align-items: center; gap: 6px; background: rgba(0,245,212,0.1); border: 1px solid rgba(0,245,212,0.3); color: var(--neon-cyan); border-radius: 6px; cursor: pointer;">
            <span>Simulate in KDP Profit Matrix ↗</span>
          </a>
        </div>
      </div>
    </div>

    <!-- CARD 2: FORMAT & PACKAGING ANATOMY -->
    <div class="deepdive-card ${allCardsExpanded ? 'open' : ''}" id="dd-card-format">
      <div class="deepdive-card-header" onclick="toggleDeepdiveCard('dd-card-format')">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
          <div class="deepdive-card-icon" style="background: rgba(168, 85, 247, 0.12); color: var(--neon-purple); border-color: rgba(168, 85, 247, 0.3);">
            <i data-lucide="book-open"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <strong style="color: #fff; font-size: 0.96rem;">Format & Packaging Anatomy</strong>
              <span class="deepdive-pill" style="color: var(--neon-purple); background: rgba(168,85,247,0.1); border-color: rgba(168,85,247,0.3);">${escapeHtml(f.dominant_format || 'Paperback')} (${f.dominant_pct}%)</span>
            </div>
            <span style="font-size: 0.74rem; color: var(--text-dim);">Hardcover Premium: +$${Number(f.hardcover_premium || 0).toFixed(2)} vs Softcover</span>
          </div>
        </div>
        <i data-lucide="chevron-down" class="deepdive-chevron"></i>
      </div>
      <div class="deepdive-card-body">
        <p style="font-size: 0.84rem; color: var(--text-muted); margin-bottom: 14px;">${escapeHtml(f.playbook || '')}</p>
        <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px;">
          ${(f.breakdown || []).map(b => `
            <div style="flex: 1; min-width: 140px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 10px;">
              <span style="font-size: 0.74rem; color: var(--text-dim); text-transform: uppercase;">${escapeHtml(b.format)}</span>
              <div style="font-size: 1.25rem; font-weight: 800; color: #fff; font-family: var(--font-mono); margin-top: 2px;">${b.pct}%</div>
              <span style="font-size: 0.70rem; color: var(--text-muted);">${b.count} titles</span>
            </div>
          `).join("")}
        </div>
        <div style="display: flex; justify-content: flex-end;">
          <a class="nav-link" data-view="view-spine-calculator" onclick="switchToSpineCalc()" style="padding: 6px 14px; font-size: 0.78rem; display: inline-flex; align-items: center; gap: 6px; background: rgba(168,85,247,0.1); border: 1px solid rgba(168,85,247,0.3); color: var(--neon-purple); border-radius: 6px; cursor: pointer;">
            <span>Calculate Spine & Trim Specs ↗</span>
          </a>
        </div>
      </div>
    </div>

    <!-- CARD 3: MARKET CONCENTRATION & VULNERABILITY TARGETS -->
    <div class="deepdive-card ${allCardsExpanded ? 'open' : ''}" id="dd-card-concentration">
      <div class="deepdive-card-header" onclick="toggleDeepdiveCard('dd-card-concentration')">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
          <div class="deepdive-card-icon" style="background: rgba(244, 63, 94, 0.12); color: var(--neon-pink); border-color: rgba(244, 63, 94, 0.3);">
            <i data-lucide="shield-alert"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <strong style="color: #fff; font-size: 0.96rem;">Market Concentration & Vulnerability Targets</strong>
              <span class="deepdive-pill" style="color: ${m.moat_color || 'var(--neon-cyan)'}; background: rgba(0,0,0,0.3); border-color: ${m.moat_color || 'var(--neon-cyan)'};">${escapeHtml(m.moat_level || 'Moderate')}</span>
            </div>
            <span style="font-size: 0.74rem; color: var(--text-dim);">Indie Share: ${m.indie_pct}% &bull; Big-5 / Manga Giants: ${m.corp_pct}%</span>
          </div>
        </div>
        <i data-lucide="chevron-down" class="deepdive-chevron"></i>
      </div>
      <div class="deepdive-card-body">
        <div style="margin-bottom: 12px;">
          <span style="font-size: 0.74rem; font-weight: 800; color: var(--neon-pink); text-transform: uppercase;">Vulnerable Charting Competitors (Top 50 with Soft Social Proof)</span>
          <p style="font-size: 0.80rem; color: var(--text-dim); margin-top: 2px;">These bestsellers rank high but defend weak review moats (< 250 reviews) or ratings (< 4.4★). Prime targets to out-compete.</p>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 10px;">
          ${(m.vulnerable_titles || []).map(v => `
            <div style="background: rgba(0,0,0,0.3); border: 1px solid rgba(244,63,94,0.25); border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="color: var(--neon-cyan); font-family: var(--font-mono); font-weight: 800; font-size: 0.78rem;">#${v.rank}</span>
                  <strong style="color: #fff; font-size: 0.80rem; display: block; max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(v.title)}</strong>
                </div>
                <div style="font-size: 0.70rem; color: var(--text-dim); margin-top: 2px;">${v.rating}★ &bull; ${v.reviews_count} revs &bull; <span style="color:var(--neon-pink);">${v.reason}</span></div>
              </div>
              <button onclick="deepdiveInspectAsin('${v.asin}')" class="btn-cyber-outline" style="font-size: 0.68rem; padding: 3px 8px; flex-shrink: 0;" title="Open in ASIN Lab">Spy ↗</button>
            </div>
          `).join("")}
        </div>
      </div>
    </div>

    <!-- CARD 4: TROPE & NARRATIVE SATURATION HEATMAP -->
    <div class="deepdive-card ${allCardsExpanded ? 'open' : ''}" id="dd-card-tropes">
      <div class="deepdive-card-header" onclick="toggleDeepdiveCard('dd-card-tropes')">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
          <div class="deepdive-card-icon" style="background: rgba(251, 191, 36, 0.12); color: var(--neon-gold); border-color: rgba(251, 191, 36, 0.3);">
            <i data-lucide="flame"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <strong style="color: #fff; font-size: 0.96rem;">Trope & Narrative Saturation Heatmap</strong>
              <span class="deepdive-pill" style="color: var(--neon-gold); background: rgba(251,191,36,0.1); border-color: rgba(251,191,36,0.3);">LEADER: ${escapeHtml(t.dominant_trope || 'Action')}</span>
            </div>
            <span style="font-size: 0.74rem; color: var(--text-dim);">Saturated: ${escapeHtml(t.saturated_trope || '')}</span>
          </div>
        </div>
        <i data-lucide="chevron-down" class="deepdive-chevron"></i>
      </div>
      <div class="deepdive-card-body">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px;">
          <div>
            <span style="font-size: 0.74rem; font-weight: 800; color: #fff; text-transform: uppercase;">Top 8 Charting Themes</span>
            <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px;">
              ${(t.top_tropes || []).map(tr => `
                <span class="tag-pill" style="font-size: 0.74rem; padding: 4px 8px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); color: #fff;">
                  ${escapeHtml(tr.trope)} <strong style="color: var(--neon-cyan);">${tr.pct}%</strong>
                </span>
              `).join("")}
            </div>
          </div>
          <div>
            <span style="font-size: 0.74rem; font-weight: 800; color: var(--neon-cyan); text-transform: uppercase;">Underserved Whitespace Mashups</span>
            <div style="margin-top: 8px; display: flex; flex-direction: column; gap: 6px;">
              ${(t.whitespace_pairs || []).map(w => `
                <div style="background: rgba(0,0,0,0.3); border: 1px solid rgba(0,245,212,0.2); border-radius: 6px; padding: 8px 10px;">
                  <strong style="color: var(--neon-cyan); font-size: 0.78rem;">${escapeHtml(w.mashup)}</strong>
                  <p style="font-size: 0.70rem; color: var(--text-dim); margin-top: 2px;">${escapeHtml(w.rationale)}</p>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CARD 5: REVIEW VELOCITY & SOCIAL PROOF BARRIER -->
    <div class="deepdive-card ${allCardsExpanded ? 'open' : ''}" id="dd-card-reviews">
      <div class="deepdive-card-header" onclick="toggleDeepdiveCard('dd-card-reviews')">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
          <div class="deepdive-card-icon" style="background: rgba(16, 185, 129, 0.12); color: var(--neon-emerald); border-color: rgba(16, 185, 129, 0.3);">
            <i data-lucide="star"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <strong style="color: #fff; font-size: 0.96rem;">Review Velocity & Social Proof Barrier</strong>
              <span class="deepdive-pill" style="color: var(--neon-emerald); background: rgba(16,185,129,0.1); border-color: rgba(16,185,129,0.3);">MEDIAN ${r.median_reviews || 350} REVIEWS</span>
            </div>
            <span style="font-size: 0.74rem; color: var(--text-dim);">${escapeHtml(r.barrier_rating || '')} &bull; Avg Rating: ${r.avg_rating}★</span>
          </div>
        </div>
        <i data-lucide="chevron-down" class="deepdive-chevron"></i>
      </div>
      <div class="deepdive-card-body">
        <span style="font-size: 0.74rem; font-weight: 800; color: var(--neon-emerald); text-transform: uppercase;">Fast-Moving Breakout Outliers (< 350 Reviews in Top 40)</span>
        <p style="font-size: 0.80rem; color: var(--text-dim); margin-top: 2px; margin-bottom: 10px;">These titles bypassed the standard review wall through launch velocity, TikTok virality, or pre-orders.</p>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px;">
          ${(r.breakout_outliers || []).map(b => `
            <div style="background: rgba(0,0,0,0.3); border: 1px solid rgba(16,185,129,0.25); border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center;">
              <div>
                <div style="display: flex; align-items: center; gap: 6px;">
                  <span style="color: var(--neon-cyan); font-family: var(--font-mono); font-weight: 800; font-size: 0.78rem;">#${b.rank}</span>
                  <strong style="color: #fff; font-size: 0.80rem; display: block; max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(b.title)}</strong>
                </div>
                <div style="font-size: 0.70rem; color: var(--text-dim); margin-top: 2px;">Only <strong style="color:var(--neon-emerald);">${b.reviews_count} reviews</strong> (${b.rating}★)</div>
              </div>
              <button onclick="deepdiveInspectAsin('${b.asin}')" class="btn-cyber-outline" style="font-size: 0.68rem; padding: 3px 8px; flex-shrink: 0;">Analyze ↗</button>
            </div>
          `).join("")}
        </div>
      </div>
    </div>

    <!-- CARD 6: CROSS-CATEGORY MULTI-MATRIX -->
    <div class="deepdive-card ${allCardsExpanded ? 'open' : ''}" id="dd-card-cross">
      <div class="deepdive-card-header" onclick="toggleDeepdiveCard('dd-card-cross')">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
          <div class="deepdive-card-icon" style="background: rgba(56, 189, 248, 0.12); color: var(--neon-blue); border-color: rgba(56, 189, 248, 0.3);">
            <i data-lucide="git-compare"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <strong style="color: #fff; font-size: 0.96rem;">Cross-Category Comparative Matrix</strong>
              <span class="deepdive-pill" style="color: var(--neon-blue); background: rgba(56,189,248,0.1); border-color: rgba(56,189,248,0.3);">${c.length} CATEGORIES BENCHMARKED</span>
            </div>
            <span style="font-size: 0.74rem; color: var(--text-dim);">Side-by-side market comparison across Comics, Manga, Kindle & Trades</span>
          </div>
        </div>
        <i data-lucide="chevron-down" class="deepdive-chevron"></i>
      </div>
      <div class="deepdive-card-body">
        <div style="overflow-x: auto;">
          <table class="radar-table" style="font-size: 0.82rem; margin: 0;">
            <thead>
              <tr>
                <th>Category</th>
                <th>Median Price</th>
                <th>Dominant Format</th>
                <th>Indie Share</th>
                <th>Sample Size</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${c.map(row => `
                <tr style="${row.key === d.category_key ? 'background: rgba(0,245,212,0.08); font-weight:700;' : ''}">
                  <td>
                    <span style="color: ${row.key === d.category_key ? 'var(--neon-cyan)' : '#fff'};">${escapeHtml(row.name)}</span>
                    ${row.key === d.category_key ? ' <span style="font-size:0.65rem; color:var(--neon-cyan);">(ACTIVE)</span>' : ''}
                  </td>
                  <td style="font-family: var(--font-mono); color: var(--neon-emerald);">${row.median_price}</td>
                  <td>${escapeHtml(row.dominant_format)}</td>
                  <td style="color: var(--neon-purple); font-family: var(--font-mono);">${row.indie_share}</td>
                  <td style="color: var(--text-dim);">${row.total_charting} books</td>
                  <td>
                    ${row.key !== d.category_key ? `<button onclick="loadCategoryDeepdiveData('${row.key}')" class="btn-cyber-outline" style="font-size:0.70rem; padding: 2px 8px;">Switch ↗</button>` : '<span style="color:var(--text-dim); font-size:0.72rem;">Loaded</span>'}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

function toggleDeepdiveCard(cardId) {
  const card = document.getElementById(cardId);
  if (card) {
    card.classList.toggle("open");
  }
}

function toggleAllDeepdiveCards() {
  allCardsExpanded = !allCardsExpanded;
  const cards = document.querySelectorAll(".deepdive-card");
  cards.forEach(c => {
    if (allCardsExpanded) {
      c.classList.add("open");
    } else {
      c.classList.remove("open");
    }
  });

  const btnText = document.getElementById("toggleAllDeepdivesText");
  if (btnText) {
    btnText.innerText = allCardsExpanded ? "COLLAPSE ALL" : "EXPAND ALL";
  }
}

function deepdiveInspectAsin(asin) {
  const labNav = document.querySelector('[data-view="view-asin-lab"]');
  if (labNav) labNav.click();
  const input = document.getElementById("asinSearchInput");
  if (input) input.value = asin;
  const analyzeBtn = document.getElementById("asinAnalyzeBtn");
  if (analyzeBtn) analyzeBtn.click();
}

function switchToKdpMatrix() {
  const nav = document.querySelector('[data-view="view-kdp-profit-matrix"]');
  if (nav) nav.click();
}

function switchToSpineCalc() {
  const nav = document.querySelector('[data-view="view-spine-calculator"]');
  if (nav) nav.click();
}

// Global exposure
window.initCategoryDeepdives = initCategoryDeepdives;
window.loadCategoryDeepdiveData = loadCategoryDeepdiveData;
window.toggleDeepdiveCard = toggleDeepdiveCard;
window.toggleAllDeepdiveCards = toggleAllDeepdiveCards;
window.deepdiveInspectAsin = deepdiveInspectAsin;
window.switchToKdpMatrix = switchToKdpMatrix;
window.switchToSpineCalc = switchToSpineCalc;
