/**
 * Creator Catalog HQ - Author Studio & Portfolio Directives Module (myReleases.js)
 * Manages user's personal comic/manga catalog across 7 diagnostic cards:
 * 1. Backlist Royalty & Revenue Forecaster
 * 2. Market Benchmark Matrix (Catalog vs Category)
 * 3. Algorithmic Diagnostic: Wins vs Bottlenecks
 * 4. Backlist Read-Through & LTV Funnel Simulator
 * 5. Prioritized Publisher Directives
 * 6. Per-Title Studio Cards & Experiment Logbook
 * 7. Ecosystem Integration Bridges
 */

window.myReleasesState = {
  books: [],
  audit: null,
  isLoading: false,
  directiveStatuses: {}
};

async function loadMyReleasesHub() {
  const container = document.getElementById("myReleasesHubContainer");
  if (!container) return;

  container.innerHTML = `
    <div style="display: flex; justify-content: center; align-items: center; min-height: 260px; color: var(--neon-cyan); font-family: var(--font-mono);">
      <div style="text-align: center;">
        <span class="spinner" style="width: 28px; height: 28px; margin-bottom: 12px; display: inline-block;"></span>
        <div style="font-size: 0.92rem; letter-spacing: 0.05em;">Connecting to Creator Catalog HQ...</div>
        <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 4px;">Computing live BSR, royalty forecast, benchmark variance & publisher directives</div>
      </div>
    </div>
  `;

  try {
    const res = await fetch("/api/my-books");
    const data = await res.json();
    if (!data.success) {
      container.innerHTML = `<div class="error-box">Error loading Creator Catalog: ${escapeHtml(data.error || "Unknown error")}</div>`;
      return;
    }

    window.myReleasesState.books = data.books || [];
    window.myReleasesState.audit = data.audit || null;
    renderMyReleasesHub();
  } catch (err) {
    console.error("loadMyReleasesHub error:", err);
    container.innerHTML = `<div class="error-box">Connection error while loading Creator Catalog HQ.</div>`;
  }
}

function renderMyReleasesHub() {
  const container = document.getElementById("myReleasesHubContainer");
  if (!container) return;

  const { books, audit } = window.myReleasesState;

  if (!books || books.length === 0) {
    container.innerHTML = renderEmptyState();
    refreshIcons();
    return;
  }

  const metrics = audit?.metrics || {};
  const benchmarks = audit?.benchmarks || {};
  const wins = audit?.wins || [];
  const bottlenecks = audit?.bottlenecks || [];
  const vulnerabilities = audit?.vulnerabilities || [];
  const directives = audit?.directives || [];
  const funnel = audit?.read_through_funnel || {};
  const bookAudits = audit?.book_audits || [];

  const healthScore = metrics.portfolio_health_score || 70;
  const healthColor = healthScore >= 75 ? "var(--neon-emerald)" : (healthScore >= 50 ? "var(--neon-gold)" : "var(--neon-pink)");

  const html = `
    <!-- ========================================== -->
    <!-- EXECUTIVE HUD: PORTFOLIO TELEMETRY & HEALTH -->
    <!-- ========================================== -->
    <div class="metrics-hud">
      
      <div class="glass-panel metric-card blue">
        <div class="metric-label" style="display: flex; align-items: center; gap: 5px;">
          <i data-lucide="book-open" style="width: 12px; height: 12px; color: var(--neon-cyan);"></i>
          <span>Active Releases</span>
        </div>
        <div class="metric-value" style="color: var(--neon-cyan);">
          ${books.length} <span style="font-size: 0.82rem; font-weight: 500; color: var(--text-muted); font-family: var(--font-sans);">Titles</span>
        </div>
        <div class="metric-sub">Registered in Portfolio</div>
      </div>

      <div class="glass-panel metric-card">
        <div class="metric-label" style="display: flex; align-items: center; gap: 5px;">
          <i data-lucide="dollar-sign" style="width: 12px; height: 12px; color: var(--neon-emerald);"></i>
          <span>Est. Monthly Royalties</span>
        </div>
        <div class="metric-value" style="color: var(--neon-emerald);">
          $${Number(metrics.total_monthly_royalty || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </div>
        <div class="metric-sub">~$${Number(metrics.total_annual_royalty || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}/year projected</div>
      </div>

      <div class="glass-panel metric-card purple">
        <div class="metric-label" style="display: flex; align-items: center; gap: 5px;">
          <i data-lucide="zap" style="width: 12px; height: 12px; color: var(--neon-purple);"></i>
          <span>Daily Sales Velocity</span>
        </div>
        <div class="metric-value" style="color: #fff;">
          ~${metrics.total_daily_units || 0} <span style="font-size: 0.82rem; font-weight: 500; color: var(--text-muted); font-family: var(--font-sans);">Units/Day</span>
        </div>
        <div class="metric-sub">Across all catalog ASINs</div>
      </div>

      <div class="glass-panel metric-card amber">
        <div class="metric-label" style="display: flex; align-items: center; gap: 5px;">
          <i data-lucide="star" style="width: 12px; height: 12px; color: var(--neon-gold); fill: #fbbf24;"></i>
          <span>Average Star Rating</span>
        </div>
        <div class="metric-value" style="color: var(--neon-gold);">
          ${metrics.avg_rating ? metrics.avg_rating.toFixed(1) + ' ★' : '–'}
        </div>
        <div class="metric-sub">Benchmark: ${benchmarks.bench_rating || 4.5} ★</div>
      </div>

      <div class="glass-panel metric-card ${healthScore >= 75 ? 'blue' : (healthScore >= 50 ? 'amber' : 'pink')}">
        <div class="metric-label" style="display: flex; align-items: center; gap: 5px;">
          <i data-lucide="activity" style="width: 12px; height: 12px; color: ${healthColor};"></i>
          <span>Portfolio Health Index</span>
        </div>
        <div class="metric-value" style="color: ${healthColor};">
          ${healthScore}%
        </div>
        <div class="metric-sub">${healthScore >= 75 ? 'Optimal Setup' : (healthScore >= 50 ? 'Moderate Optimization' : 'Action Required')}</div>
      </div>

    </div>

    <!-- ========================================== -->
    <!-- MASTER COLLAPSE / EXPAND BAR               -->
    <!-- ========================================== -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 8px 14px; background: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-subtle); border-radius: 8px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <i data-lucide="layers" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
        <span style="font-size: 0.78rem; font-weight: 700; color: #cbd5e1; text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.04em;">
          Creator Catalog Diagnostics (7 Forensic Modules)
        </span>
      </div>
      <div style="display: flex; gap: 8px;">
        <button onclick="toggleAllCatalogCards(false)" class="btn-cyber-outline" style="padding: 3px 10px; font-size: 0.72rem; display: inline-flex; align-items: center; gap: 5px;">
          <i data-lucide="minimize-2" style="width: 12px; height: 12px;"></i>
          <span>Minimize All</span>
        </button>
        <button onclick="toggleAllCatalogCards(true)" class="btn-cyber-outline" style="padding: 3px 10px; font-size: 0.72rem; display: inline-flex; align-items: center; gap: 5px;">
          <i data-lucide="maximize-2" style="width: 12px; height: 12px;"></i>
          <span>Expand All</span>
        </button>
      </div>
    </div>

    <!-- ========================================== -->
    <!-- 7-CARD ARCHITECTURE DECK                   -->
    <!-- ========================================== -->
    <div style="display: flex; flex-direction: column; gap: 20px;">

      <!-- MODULE 1: BACKLIST ROYALTY & REVENUE FORECASTER -->
      <div class="asin-collapsible-section" id="cat-sec-royalty">
        <div class="asin-collapse-header border-emerald" onclick="toggleCatalogCard('cat-sec-royalty')">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="dollar-sign" style="width: 15px; height: 15px; color: var(--neon-emerald);"></i>
            <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
              Module 1: Backlist Royalty & Revenue Forecaster
            </span>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(6, 214, 160, 0.15); color: var(--neon-emerald); border: 1px solid rgba(6, 214, 160, 0.35); font-family: var(--font-mono);">
              Annual Run-Rate: ~$${Number(metrics.total_annual_royalty || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span id="cat-sec-royalty-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
            <i id="cat-sec-royalty-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
          </div>
        </div>
        <div class="asin-collapse-body">
          <div class="glass-panel" style="padding: 22px; margin-bottom: 0; border-top: none; border-top-left-radius: 0; border-top-right-radius: 0; border-left: 4px solid var(--neon-emerald); background: rgba(0,0,0,0.35);">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px;">
              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
                <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-dim); font-family: var(--font-mono); margin-bottom: 4px;">Paperback POD (KDP Standard)</div>
                <div style="font-size: 1.25rem; font-weight: 800; color: #fff; margin-bottom: 4px;">
                  ~$${Number((metrics.total_monthly_royalty || 0) * 0.68).toFixed(2)} <span style="font-size: 0.8rem; color: var(--neon-cyan); font-weight: 600;">(68% of Total)</span>
                </div>
                <div style="font-size: 0.82rem; color: var(--text-muted);">High-margin physical trade paperback sales on Amazon.com & global marketplaces.</div>
              </div>

              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
                <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-dim); font-family: var(--font-mono); margin-bottom: 4px;">Digital / Kindle Unlimited</div>
                <div style="font-size: 1.25rem; font-weight: 800; color: #fff; margin-bottom: 4px;">
                  ~$${Number((metrics.total_monthly_royalty || 0) * 0.22).toFixed(2)} <span style="font-size: 0.8rem; color: var(--neon-purple); font-weight: 600;">(22% of Total)</span>
                </div>
                <div style="font-size: 0.82rem; color: var(--text-muted);">Instant e-book downloads, comiXology storefronts, and KENP page read allocations.</div>
              </div>

              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
                <div style="font-size: 0.78rem; text-transform: uppercase; color: var(--text-dim); font-family: var(--font-mono); margin-bottom: 4px;">Hardcover / Deluxe Editions</div>
                <div style="font-size: 1.25rem; font-weight: 800; color: #fff; margin-bottom: 4px;">
                  ~$${Number((metrics.total_monthly_royalty || 0) * 0.10).toFixed(2)} <span style="font-size: 0.8rem; color: var(--neon-gold); font-weight: 600;">(10% of Total)</span>
                </div>
                <div style="font-size: 0.82rem; color: var(--text-muted);">Collector-grade omnibuses and deluxe editions with higher per-unit margins.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MODULE 2: CATEGORY BENCHMARK MATRIX -->
      <div class="asin-collapsible-section" id="cat-sec-benchmarks">
        <div class="asin-collapse-header border-cyan" onclick="toggleCatalogCard('cat-sec-benchmarks')">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="crosshair" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
            <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
              Module 2: Category Benchmark Matrix (My Catalog vs Market Medians)
            </span>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">
              Top 100 Category Comparison
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span id="cat-sec-benchmarks-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
            <i id="cat-sec-benchmarks-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
          </div>
        </div>
        <div class="asin-collapse-body">
          <div class="glass-panel" style="padding: 22px; margin-bottom: 0; border-top: none; border-top-left-radius: 0; border-top-right-radius: 0; border-left: 4px solid var(--neon-cyan); background: rgba(0,0,0,0.35);">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span style="font-size: 0.76rem; color: var(--text-dim); text-transform: uppercase;">Average Price</span>
                  <span style="font-size: 0.72rem; color: var(--neon-cyan); font-weight: 700;">${metrics.avg_price >= 11.5 && metrics.avg_price <= 16.5 ? '✓ SWEETSPOT' : 'DIFFERENTIAL'}</span>
                </div>
                <div style="font-size: 1.3rem; font-weight: 800; color: #fff;">$${(metrics.avg_price || 0).toFixed(2)}</div>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">Category Benchmark: <strong>$${(benchmarks.bench_price || 13.99).toFixed(2)}</strong></div>
              </div>

              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span style="font-size: 0.76rem; color: var(--text-dim); text-transform: uppercase;">Review Volume</span>
                  <span style="font-size: 0.72rem; color: ${metrics.avg_reviews >= 50 ? 'var(--neon-emerald)' : 'var(--neon-pink)'}; font-weight: 700;">
                    ${metrics.avg_reviews >= 50 ? '✓ SOLID' : '⚠ DEFICIT'}
                  </span>
                </div>
                <div style="font-size: 1.3rem; font-weight: 800; color: #fff;">${metrics.avg_reviews || 0} <span style="font-size: 0.8rem; color: var(--text-dim); font-weight: 500;">reviews/title</span></div>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">Category Benchmark: <strong>${benchmarks.bench_reviews || 120} reviews</strong></div>
              </div>

              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span style="font-size: 0.76rem; color: var(--text-dim); text-transform: uppercase;">Star Rating</span>
                  <span style="font-size: 0.72rem; color: ${metrics.avg_rating >= 4.4 ? 'var(--neon-gold)' : 'var(--text-dim)'}; font-weight: 700;">
                    ${metrics.avg_rating >= 4.4 ? '★ ELITE PROOF' : 'STANDARD'}
                  </span>
                </div>
                <div style="font-size: 1.3rem; font-weight: 800; color: var(--neon-gold);">${metrics.avg_rating ? metrics.avg_rating.toFixed(1) + ' ★' : '–'}</div>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">Category Benchmark: <strong>${benchmarks.bench_rating || 4.5} ★</strong></div>
              </div>

              <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <span style="font-size: 0.76rem; color: var(--text-dim); text-transform: uppercase;">Median BSR Rank</span>
                  <span style="font-size: 0.72rem; color: var(--neon-purple); font-weight: 700;">ORGANIC DEPTH</span>
                </div>
                <div style="font-size: 1.3rem; font-weight: 800; color: #fff;">#${Number(metrics.median_bsr || 15000).toLocaleString("en-US")}</div>
                <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 2px;">Category Benchmark: <strong>#${Number(benchmarks.bench_bsr || 15000).toLocaleString("en-US")}</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MODULE 3: ALGORITHMIC DIAGNOSTIC MATRIX -->
      <div class="asin-collapsible-section" id="cat-sec-diagnostic">
        <div class="asin-collapse-header border-purple" onclick="toggleCatalogCard('cat-sec-diagnostic')">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="activity" style="width: 15px; height: 15px; color: var(--neon-purple);"></i>
            <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
              Module 3: Algorithmic Diagnostic (Wins vs Bottlenecks vs Vulnerabilities)
            </span>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(168, 85, 247, 0.15); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.3);">
              ${wins.length} Wins // ${bottlenecks.length} Gaps
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span id="cat-sec-diagnostic-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
            <i id="cat-sec-diagnostic-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
          </div>
        </div>
        <div class="asin-collapse-body">
          <div class="glass-panel" style="padding: 22px; margin-bottom: 0; border-top: none; border-top-left-radius: 0; border-top-right-radius: 0; border-left: 4px solid var(--neon-purple); background: rgba(0,0,0,0.35);">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
              <!-- WINS -->
              <div style="background: rgba(6, 214, 160, 0.04); border: 1px solid rgba(6, 214, 160, 0.25); border-radius: 8px; padding: 16px;">
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 12px;">
                  <i data-lucide="check-circle" style="width: 16px; height: 16px; color: var(--neon-emerald);"></i>
                  <span style="font-size: 0.84rem; font-weight: 800; color: var(--neon-emerald); text-transform: uppercase; font-family: var(--font-mono);">
                    Catalog Wins & Moats (${wins.length})
                  </span>
                </div>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                  ${wins.length > 0 ? wins.map(w => `
                    <div style="background: rgba(0,0,0,0.3); border-radius: 6px; padding: 10px 12px; border-left: 2px solid var(--neon-emerald);">
                      <div style="font-size: 0.88rem; font-weight: 700; color: #fff; margin-bottom: 3px;">${escapeHtml(w.title)}</div>
                      <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">${escapeHtml(w.desc)}</div>
                    </div>
                  `).join('') : '<div style="color: var(--text-dim); font-size: 0.82rem;">Add more releases to detect cross-catalog competitive moats.</div>'}
                </div>
              </div>

              <!-- BOTTLENECKS -->
              <div style="background: rgba(255, 0, 110, 0.04); border: 1px solid rgba(255, 0, 110, 0.25); border-radius: 8px; padding: 16px;">
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 12px;">
                  <i data-lucide="alert-triangle" style="width: 16px; height: 16px; color: var(--neon-pink);"></i>
                  <span style="font-size: 0.84rem; font-weight: 800; color: var(--neon-pink); text-transform: uppercase; font-family: var(--font-mono);">
                    Bottlenecks & Friction Points (${bottlenecks.length})
                  </span>
                </div>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                  ${bottlenecks.length > 0 ? bottlenecks.map(b => `
                    <div style="background: rgba(0,0,0,0.3); border-radius: 6px; padding: 10px 12px; border-left: 2px solid var(--neon-pink);">
                      <div style="font-size: 0.88rem; font-weight: 700; color: #fff; margin-bottom: 3px;">${escapeHtml(b.title)}</div>
                      <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">${escapeHtml(b.desc)}</div>
                    </div>
                  `).join('') : '<div style="color: var(--text-dim); font-size: 0.82rem;">No severe conversion bottlenecks identified across catalog.</div>'}
                </div>
              </div>

              <!-- VULNERABILITIES -->
              <div style="background: rgba(255, 190, 11, 0.04); border: 1px solid rgba(255, 190, 11, 0.25); border-radius: 8px; padding: 16px;">
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 12px;">
                  <i data-lucide="shield-alert" style="width: 16px; height: 16px; color: var(--neon-gold);"></i>
                  <span style="font-size: 0.84rem; font-weight: 800; color: var(--neon-gold); text-transform: uppercase; font-family: var(--font-mono);">
                    Vulnerabilities & Whitespace (${vulnerabilities.length})
                  </span>
                </div>
                <div style="display: flex; flex-direction: column; gap: 10px;">
                  ${vulnerabilities.length > 0 ? vulnerabilities.map(v => `
                    <div style="background: rgba(0,0,0,0.3); border-radius: 6px; padding: 10px 12px; border-left: 2px solid var(--neon-gold);">
                      <div style="font-size: 0.88rem; font-weight: 700; color: #fff; margin-bottom: 3px;">${escapeHtml(v.title)}</div>
                      <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.45;">${escapeHtml(v.desc)}</div>
                    </div>
                  `).join('') : '<div style="color: var(--text-dim); font-size: 0.82rem;">Catalog demonstrates stable defensive resistance.</div>'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- MODULE 4: BACKLIST READ-THROUGH & LTV FUNNEL SIMULATOR -->
      <div class="asin-collapsible-section" id="cat-sec-funnel">
        <div class="asin-collapse-header border-gold" onclick="toggleCatalogCard('cat-sec-funnel')">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="git-merge" style="width: 15px; height: 15px; color: var(--neon-gold);"></i>
            <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
              Module 4: Backlist Read-Through & LTV Funnel Simulator
            </span>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.35); font-family: var(--font-mono);">
              Est. Reader LTV: $${Number(funnel.est_reader_ltv || 0).toFixed(2)}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span id="cat-sec-funnel-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
            <i id="cat-sec-funnel-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
          </div>
        </div>
        <div class="asin-collapse-body">
          <div class="glass-panel" style="padding: 22px; margin-bottom: 0; border-top: none; border-top-left-radius: 0; border-top-right-radius: 0; border-left: 4px solid var(--neon-gold); background: rgba(0,0,0,0.35);">
            <div style="margin-bottom: 16px; font-size: 0.86rem; color: #e2e8f0; line-height: 1.5; background: rgba(0,0,0,0.3); padding: 12px 14px; border-radius: 8px; border: 1px solid var(--border-subtle);">
              <strong style="color: var(--neon-gold);">Strategic Insight:</strong> ${escapeHtml(funnel.recommendation || '')}
            </div>

            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${(funnel.stages || []).map((s, idx) => `
                <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="tag-pill" style="font-family: var(--font-mono); font-size: 0.72rem; background: rgba(255,255,255,0.06); color: #fff;">
                      STEP 0${idx + 1}
                    </span>
                    <span style="font-size: 0.94rem; font-weight: 800; color: #fff;">${escapeHtml(s.stage)}</span>
                  </div>
                  <div style="display: flex; align-items: center; gap: 16px;">
                    <div style="font-size: 0.82rem; color: var(--text-dim);">${escapeHtml(s.dropoff)}</div>
                    <div style="font-size: 0.95rem; font-family: var(--font-mono); font-weight: 800; color: var(--neon-emerald); min-width: 90px; text-align: right;">
                      +$${Number(s.est_royalty_per_reader || 0).toFixed(2)} / reader
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- MODULE 5: PRIORITIZED PUBLISHER DIRECTIVES -->
      <div class="asin-collapsible-section" id="cat-sec-directives">
        <div class="asin-collapse-header border-cyan" onclick="toggleCatalogCard('cat-sec-directives')">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="compass" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
            <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
              Module 5: Prioritized Publisher Directives
            </span>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">
              ${directives.length} Tactical Directives
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span id="cat-sec-directives-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
            <i id="cat-sec-directives-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
          </div>
        </div>
        <div class="asin-collapse-body">
          <div class="glass-panel" style="padding: 22px; margin-bottom: 0; border-top: none; border-top-left-radius: 0; border-top-right-radius: 0; border-left: 4px solid var(--neon-cyan); background: rgba(0,0,0,0.35);">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px;">
              ${directives.map((dir, idx) => {
                const isDone = window.myReleasesState.directiveStatuses[idx] === "DONE";
                const isHigh = dir.priority === "HIGH";
                return `
                  <div style="background: rgba(0,0,0,0.35); border: 1px solid ${isDone ? 'rgba(6, 214, 160, 0.4)' : 'var(--border-subtle)'}; border-radius: 8px; padding: 14px 16px; display: flex; flex-direction: column; justify-content: space-between; opacity: ${isDone ? '0.7' : '1'}; transition: all 0.2s ease;">
                    <div>
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <span class="tag-pill" style="font-size: 0.70rem; ${isHigh ? 'background: rgba(255,0,110,0.18); color: var(--neon-pink); border-color: rgba(255,0,110,0.4);' : 'background: rgba(0,245,212,0.12); color: var(--neon-cyan); border-color: rgba(0,245,212,0.3);'}">
                          ${escapeHtml(dir.priority)} PRIORITY
                        </span>
                        <span style="font-size: 0.74rem; font-family: var(--font-mono); color: var(--neon-gold);">${escapeHtml(dir.impact || '')}</span>
                      </div>
                      <h4 style="font-size: 0.96rem; font-weight: 800; color: #fff; margin-bottom: 6px; ${isDone ? 'text-decoration: line-through;' : ''}">
                        ${idx + 1}. ${escapeHtml(dir.title)}
                      </h4>
                      <p style="font-size: 0.83rem; color: var(--text-muted); line-height: 1.45; margin-bottom: 12px;">
                        ${escapeHtml(dir.action)}
                      </p>
                    </div>
                    <div style="border-top: 1px dashed var(--border-subtle); padding-top: 8px; display: flex; justify-content: space-between; align-items: center;">
                      <span style="font-size: 0.74rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">${escapeHtml(dir.badge || '')}</span>
                      <button onclick="toggleDirectiveStatus(${idx})" class="tag-pill" style="cursor: pointer; font-size: 0.70rem; background: ${isDone ? 'rgba(6, 214, 160, 0.2)' : 'rgba(255,255,255,0.06)'}; color: ${isDone ? 'var(--neon-emerald)' : '#cbd5e1'}; border: 1px solid ${isDone ? 'var(--neon-emerald)' : 'rgba(255,255,255,0.12)'};">
                        ${isDone ? '✓ Completed' : '○ Mark as Done'}
                      </button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- MODULE 6: PER-TITLE STUDIO CARDS & EXPERIMENT LOGBOOK -->
      <div class="asin-collapsible-section" id="cat-sec-titles">
        <div class="asin-collapse-header border-pink" onclick="toggleCatalogCard('cat-sec-titles')">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="book-open" style="width: 15px; height: 15px; color: var(--neon-pink);"></i>
            <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
              Module 6: Personal Releases & Campaign Logbook
            </span>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 0, 110, 0.12); color: var(--neon-pink); border: 1px solid rgba(255, 0, 110, 0.3);">
              ${bookAudits.length} Registered Titles
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span id="cat-sec-titles-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
            <i id="cat-sec-titles-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
          </div>
        </div>
        <div class="asin-collapse-body">
          <div class="glass-panel" style="padding: 22px; margin-bottom: 0; border-top: none; border-top-left-radius: 0; border-top-right-radius: 0; border-left: 4px solid var(--neon-pink); background: rgba(0,0,0,0.35);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; flex-wrap: wrap; gap: 8px;">
              <div style="font-size: 0.82rem; color: var(--text-dim);">
                Track marketing campaigns, TikTok promotions, Kickstarter backer loops, and cover iterations per title
              </div>
              <button onclick="syncMyCatalog()" class="btn-cyber-outline" style="font-size: 0.78rem; padding: 6px 12px;">
                <i data-lucide="refresh-cw" style="width: 12px; height: 12px;"></i>
                <span>Refresh Live BSR</span>
              </button>
            </div>
            <div style="display: flex; flex-direction: column; gap: 18px;">
              ${bookAudits.map(b => renderBookStudioCard(b)).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- MODULE 7: ECOSYSTEM INTELLIGENCE BRIDGES -->
      <div class="asin-collapsible-section" id="cat-sec-ecosystem">
        <div class="asin-collapse-header border-purple" onclick="toggleCatalogCard('cat-sec-ecosystem')">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="layers" style="width: 15px; height: 15px; color: var(--neon-purple);"></i>
            <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
              Module 7: Ecosystem Intelligence Bridges
            </span>
            <span class="tag-pill" style="font-size: 0.68rem; background: rgba(168, 85, 247, 0.15); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.3);">
              Workflow Integrations
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <span id="cat-sec-ecosystem-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
            <i id="cat-sec-ecosystem-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
          </div>
        </div>
        <div class="asin-collapse-body">
          <div class="glass-panel" style="padding: 22px; margin-bottom: 0; border-top: none; border-top-left-radius: 0; border-top-right-radius: 0; border-left: 4px solid var(--neon-purple); background: rgba(0,0,0,0.35);">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px;">
              <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="font-size: 0.92rem; font-weight: 800; color: #fff; margin-bottom: 4px;">Competitor Comp Extraction</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 12px;">
                    Find rival books ranking directly next to your ASINs and reverse-engineer their review friction points.
                  </div>
                </div>
                <button onclick="document.querySelector('[data-view=\\'view-asin-lab\\']')?.click()" class="btn-cyber-outline" style="font-size: 0.76rem; padding: 6px 10px; width: 100%;">
                  <i data-lucide="microscope" style="width: 13px; height: 13px;"></i>
                  <span>Launch ASIN Intelligence Lab</span>
                </button>
              </div>

              <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="font-size: 0.92rem; font-weight: 800; color: #fff; margin-bottom: 4px;">Sequel & Spinoff Blueprinting</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 12px;">
                    Synthesize high-concept pitch blueprints for Volume 2 sequels, side-stories, or deluxe boxset releases.
                  </div>
                </div>
                <button onclick="document.querySelector('[data-view=\\'view-comic-strategy\\']')?.click()" class="btn-cyber-outline" style="font-size: 0.76rem; padding: 6px 10px; width: 100%;">
                  <i data-lucide="zap" style="width: 13px; height: 13px;"></i>
                  <span>Open Comic Strategy Engine</span>
                </button>
              </div>

              <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px; display: flex; flex-direction: column; justify-content: space-between;">
                <div>
                  <div style="font-size: 0.92rem; font-weight: 800; color: #fff; margin-bottom: 4px;">Export Diagnostic Portfolio</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; margin-bottom: 12px;">
                    Download your full Creator Catalog HQ diagnostic data as a standardized JSON audit report.
                  </div>
                </div>
                <button onclick="exportPortfolioReport()" class="btn-cyber" style="font-size: 0.76rem; padding: 6px 10px; width: 100%;">
                  <i data-lucide="download" style="width: 13px; height: 13px;"></i>
                  <span>Export Portfolio JSON</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  `;

  container.innerHTML = html;
  refreshIcons();
}

function renderBookStudioCard(b) {
  const asin = b.asin || "";
  const title = b.title || "Untitled Graphic Novel";
  const author = b.author || "Indie Author";
  const price = b.price || 0.0;
  const rating = b.rating || 0.0;
  const reviews = b.reviews || 0;
  const bsr = b.bsr_rank || "--";
  const monthlyRoyalty = b.est_monthly_royalty || 0.0;
  const dailyUnits = b.est_daily_units || 0;
  const coverUrl = b.cover_url || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80";
  const notes = b.notes || "";
  const milestone = b.milestone || { target_reviews: 50, progress_pct: 30, reviews_needed: 20 };

  return `
    <div class="glass-panel" style="padding: 18px; border-radius: 10px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); display: flex; flex-direction: column; gap: 14px;">
      <div style="display: flex; gap: 16px; flex-wrap: wrap;">
        
        <!-- Cover Thumbnail -->
        <div style="width: 95px; flex-shrink: 0; text-align: center;">
          <img src="${escapeHtml(coverUrl)}" alt="Cover" style="width: 100%; height: 135px; object-fit: cover; border-radius: 6px; border: 1px solid rgba(255,255,255,0.15); box-shadow: 0 4px 14px rgba(0,0,0,0.5);">
          <div style="margin-top: 5px; font-family: var(--font-mono); font-size: 0.70rem; color: var(--neon-cyan);">${escapeHtml(asin)}</div>
        </div>

        <!-- Book Details & Telemetry -->
        <div style="flex: 1; min-width: 260px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 4px;">
            <h4 style="font-size: 1.05rem; font-weight: 800; color: #fff; line-height: 1.3; margin: 0;">
              ${escapeHtml(title)}
            </h4>
            <button onclick="removeMyBook('${escapeHtml(asin)}', '${escapeHtml(title)}')" title="Remove title from portfolio" style="background: transparent; border: none; color: var(--text-dim); cursor: pointer; padding: 4px;" onmouseover="this.style.color='var(--neon-pink)'" onmouseout="this.style.color='var(--text-dim)'">
              <i data-lucide="trash-2" style="width: 15px; height: 15px;"></i>
            </button>
          </div>

          <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 10px;">
            by <strong style="color: #fff;">${escapeHtml(author)}</strong>
          </div>

          <!-- Quick Telemetry Badges -->
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
            <span class="tag-pill" style="background: rgba(255,255,255,0.06); color: #fff; font-size: 0.76rem; font-weight: 700;">
              $${price.toFixed(2)}
            </span>
            <span class="tag-pill" style="background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); border-color: rgba(255, 190, 11, 0.3); font-size: 0.76rem;">
              ${rating ? rating.toFixed(1) + ' ★' : 'No Rating'} (${reviews} reviews)
            </span>
            <span class="tag-pill" style="background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.3); font-family: var(--font-mono); font-size: 0.76rem;">
              BSR #${bsr}
            </span>
            <span class="tag-pill" style="background: rgba(6, 214, 160, 0.12); color: var(--neon-emerald); border-color: rgba(6, 214, 160, 0.3); font-size: 0.76rem;">
              ~${dailyUnits} Units/Day ($${monthlyRoyalty.toFixed(2)}/mo)
            </span>
          </div>

          <!-- Milestone Progress Bar -->
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 6px; padding: 8px 10px; margin-bottom: 10px;">
            <div style="display: flex; justify-content: space-between; font-size: 0.72rem; color: var(--text-dim); margin-bottom: 4px; font-family: var(--font-mono);">
              <span>ROAD TO ${milestone.target_reviews} REVIEWS</span>
              <span style="color: var(--neon-cyan); font-weight: 700;">${milestone.progress_pct}% (${milestone.reviews_needed} needed for A10 boost)</span>
            </div>
            <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.08); border-radius: 3px; overflow: hidden;">
              <div style="width: ${milestone.progress_pct}%; height: 100%; background: linear-gradient(90deg, var(--neon-cyan), var(--neon-emerald));"></div>
            </div>
          </div>

          <!-- Action Links -->
          <div style="display: flex; gap: 12px; align-items: center; font-size: 0.78rem;">
            <a href="javascript:void(0)" onclick="openMyBookInAsinLab('${escapeHtml(asin)}')" style="color: var(--neon-cyan); text-decoration: none; font-weight: 700; display: inline-flex; align-items: center; gap: 4px;">
              <i data-lucide="microscope" style="width: 12px; height: 12px;"></i>
              <span>Analyze in ASIN Lab</span>
            </a>
            <span style="color: var(--border-subtle);">|</span>
            <a href="https://www.amazon.com/dp/${escapeHtml(asin)}" target="_blank" rel="noopener" style="color: var(--text-dim); text-decoration: none; display: inline-flex; align-items: center; gap: 4px;">
              <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
              <span>Open on Amazon ↗</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Findings & Campaign Experiment Logbook -->
      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 6px; padding: 10px 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <label for="notes-${escapeHtml(asin)}" style="font-size: 0.78rem; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 5px;">
            <i data-lucide="edit-3" style="width: 12px; height: 12px; color: var(--neon-purple);"></i>
            <span>Campaign Logbook & Strategy Learnings:</span>
          </label>
          <span id="saveStatus-${escapeHtml(asin)}" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">
            ${notes ? 'Saved' : 'No notes recorded'}
          </span>
        </div>
        <textarea id="notesInput-${escapeHtml(asin)}" 
          placeholder="e.g. 'TikTok promo drove 45 pre-orders. Cover A/B test showed higher CTR with high-contrast title typography. Volume 2 Kickstarter planned for next quarter...'"
          style="width: 100%; min-height: 60px; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 6px; padding: 8px; color: #e2e8f0; font-size: 0.82rem; line-height: 1.45; resize: vertical; box-sizing: border-box;"
          onblur="saveBookNotes('${escapeHtml(asin)}')"
        >${escapeHtml(notes)}</textarea>
        <div style="display: flex; justify-content: flex-end; margin-top: 6px;">
          <button onclick="saveBookNotes('${escapeHtml(asin)}')" class="btn-cyber-outline" style="padding: 3px 8px; font-size: 0.70rem;">
            <span>Save Logbook Notes</span>
          </button>
        </div>
      </div>

    </div>
  `;
}

function renderEmptyState() {
  return `
    <div class="scaffold-card" style="text-align: center; padding: 48px 24px; border-top: 3px solid var(--neon-cyan);">
      <div style="display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: rgba(0, 245, 212, 0.1); border: 1px solid rgba(0, 245, 212, 0.3); margin-bottom: 16px;">
        <i data-lucide="book-open-check" style="width: 32px; height: 32px; color: var(--neon-cyan);"></i>
      </div>
      <h3 style="font-size: 1.45rem; font-weight: 800; color: #fff; margin-bottom: 8px;">
        Welcome to Creator Catalog HQ
      </h3>
      <p style="color: var(--text-muted); font-size: 0.94rem; max-width: 620px; margin: 0 auto 24px; line-height: 1.55;">
        Register your published comic, manga, or graphic novel ASINs above. The diagnostic engine benchmarks your catalog against active bestsellers, synthesizes <strong>Wins vs. Bottlenecks</strong>, simulates <strong>Series Read-Through LTV</strong>, and generates prioritized <strong>Publisher Directives</strong>.
      </p>

      <div style="background: rgba(0,0,0,0.35); border: 1px dashed var(--border-subtle); border-radius: 8px; padding: 18px; max-width: 560px; margin: 0 auto; text-align: left;">
        <div style="font-size: 0.78rem; font-weight: 800; color: var(--neon-cyan); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.04em;">
          Quick-Start with Sample Indie Bestsellers:
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button onclick="quickAddSample('1638493650')" class="tag-pill" style="cursor: pointer; background: rgba(0,245,212,0.12); color: #fff; border: 1px solid rgba(0,245,212,0.3); font-size: 0.74rem;">
            + Dungeon Crawler Carl (1638493650)
          </button>
          <button onclick="quickAddSample('1984860854')" class="tag-pill" style="cursor: pointer; background: rgba(114,9,183,0.15); color: #fff; border: 1px solid rgba(114,9,183,0.3); font-size: 0.74rem;">
            + Lore Olympus (1984860854)
          </button>
          <button onclick="quickAddSample('1975319435')" class="tag-pill" style="cursor: pointer; background: rgba(255,0,110,0.12); color: #fff; border: 1px solid rgba(255,0,110,0.3); font-size: 0.74rem;">
            + Solo Leveling Vol 1 (1975319435)
          </button>
        </div>
      </div>
    </div>
  `;
}

// ----------------- USER ACTIONS & CONTROLS -----------------

async function addMyBook() {
  const asinInput = document.getElementById("myBookAsinInput");
  const notesInput = document.getElementById("myBookNotesInput");
  const addBtn = document.getElementById("myBookAddBtn");

  if (!asinInput) return;
  const asin = asinInput.value.trim().toUpperCase();
  const notes = notesInput ? notesInput.value.trim() : "";

  if (!asin) {
    alert("Please enter a valid 10-character Amazon ASIN or ISBN-10.");
    asinInput.focus();
    return;
  }

  if (addBtn) {
    addBtn.disabled = true;
    addBtn.innerHTML = `<span class="spinner" style="width: 13px; height: 13px; margin-right: 6px;"></span> Registering...`;
  }

  try {
    const res = await fetch("/api/my-books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ asin, notes })
    });
    const data = await res.json();
    if (!data.success) {
      alert("Error: " + (data.error || "Could not register title."));
    } else {
      asinInput.value = "";
      if (notesInput) notesInput.value = "";
      await loadMyReleasesHub();
    }
  } catch (err) {
    console.error("addMyBook error:", err);
    alert("Network error while adding title.");
  } finally {
    if (addBtn) {
      addBtn.disabled = false;
      addBtn.innerHTML = `<i data-lucide="plus" style="width: 14px; height: 14px;"></i><span>+ REGISTER TITLE</span>`;
      refreshIcons();
    }
  }
}

async function quickAddSample(asin) {
  const asinInput = document.getElementById("myBookAsinInput");
  if (asinInput) asinInput.value = asin;
  await addMyBook();
}

async function removeMyBook(asin, title) {
  if (!confirm(`Are you sure you want to remove "${title || asin}" from your Creator Catalog?`)) {
    return;
  }

  try {
    const res = await fetch(`/api/my-books/${encodeURIComponent(asin)}`, {
      method: "DELETE"
    });
    const data = await res.json();
    if (data.success) {
      await loadMyReleasesHub();
    } else {
      alert("Could not remove title.");
    }
  } catch (err) {
    console.error("removeMyBook error:", err);
    alert("Network error while removing title.");
  }
}

async function saveBookNotes(asin) {
  const notesInput = document.getElementById(`notesInput-${asin}`);
  const statusEl = document.getElementById(`saveStatus-${asin}`);
  if (!notesInput) return;

  const notes = notesInput.value;
  if (statusEl) {
    statusEl.innerText = "Saving...";
    statusEl.style.color = "var(--neon-cyan)";
  }

  try {
    const res = await fetch("/api/my-books/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ asin, notes })
    });
    const data = await res.json();
    if (data.success && statusEl) {
      statusEl.innerText = "Saved ✓";
      statusEl.style.color = "var(--neon-emerald)";
      setTimeout(() => {
        if (statusEl) {
          statusEl.innerText = "Saved";
          statusEl.style.color = "var(--text-dim)";
        }
      }, 2500);
    }
  } catch (err) {
    console.error("saveBookNotes error:", err);
    if (statusEl) {
      statusEl.innerText = "Error saving";
      statusEl.style.color = "var(--neon-pink)";
    }
  }
}

async function syncMyCatalog() {
  try {
    const res = await fetch("/api/my-books/sync", { method: "POST" });
    const data = await res.json();
    if (data.success) {
      await loadMyReleasesHub();
    }
  } catch (err) {
    console.error("syncMyCatalog error:", err);
    alert("Error refreshing catalog telemetry.");
  }
}

function openMyBookInAsinLab(asin) {
  const labNav = document.querySelector('[data-view="view-asin-lab"]');
  if (labNav) {
    labNav.click();
    const searchInput = document.getElementById("asinSearchInput");
    if (searchInput) {
      searchInput.value = asin;
    }
    if (typeof analyzeAsin === "function") {
      analyzeAsin(asin);
    }
  }
}

function toggleDirectiveStatus(idx) {
  const current = window.myReleasesState.directiveStatuses[idx];
  window.myReleasesState.directiveStatuses[idx] = current === "DONE" ? "PENDING" : "DONE";
  renderMyReleasesHub();
}

function exportPortfolioReport() {
  const audit = window.myReleasesState.audit;
  const books = window.myReleasesState.books;
  const exportData = {
    exported_at: new Date().toISOString(),
    catalog_title: "Creator Catalog HQ Diagnostic Report",
    total_titles: books.length,
    books: books,
    audit: audit
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Creator_Catalog_HQ_Report_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function toggleCatalogCard(cardId) {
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
  refreshIcons();
}

function toggleAllCatalogCards(expand) {
  const sections = document.querySelectorAll("#myReleasesHubContainer .asin-collapsible-section");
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
  refreshIcons();
}

// Global exposure
window.loadMyReleasesHub = loadMyReleasesHub;
window.renderMyReleasesHub = renderMyReleasesHub;
window.addMyBook = addMyBook;
window.quickAddSample = quickAddSample;
window.removeMyBook = removeMyBook;
window.saveBookNotes = saveBookNotes;
window.syncMyCatalog = syncMyCatalog;
window.openMyBookInAsinLab = openMyBookInAsinLab;
window.toggleDirectiveStatus = toggleDirectiveStatus;
window.exportPortfolioReport = exportPortfolioReport;
window.toggleCatalogCard = toggleCatalogCard;
window.toggleAllCatalogCards = toggleAllCatalogCards;
