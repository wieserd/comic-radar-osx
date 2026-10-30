/**
 * Comic Radar - Scaffold Views Engine (scaffoldViews.js)
 * Implements high-fidelity architectural previews for new modules in:
 * - Market Radar (Industry Wire)
 * - Competitor Spy (Publisher Deep Dossiers)
 * - Finance & Economics (Offset vs. POD Batch Cost Simulator)
 * - Creation & Editorial (Issue Pacing Blueprint, Production Checklist)
 */

const ScaffoldViews = (function () {
  function ensureScaffoldContainer(viewId, breadcrumb, titleText, subtitleText) {
    let container = document.getElementById(viewId);
    if (!container) {
      const mainWrapper = document.querySelector(".main-wrapper");
      if (!mainWrapper) return null;
      container = document.createElement("section");
      container.id = viewId;
      container.className = "view-panel";
      mainWrapper.appendChild(container);
    }
    return container;
  }

  // 1. Industry Wire & Publisher Dispatches
  function renderIndustryWire() {
    const el = ensureScaffoldContainer("view-industry-wire");
    if (!el || el.getAttribute("data-rendered") === "true") return;

    el.innerHTML = `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 24px; border-left: 4px solid var(--neon-cyan);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; background: rgba(0, 245, 212, 0.1); border: 1px solid rgba(0, 245, 212, 0.25); color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.72rem; margin-bottom: 8px;">
              <i data-lucide="newspaper" style="width: 13px; height: 13px;"></i> MACRO INDUSTRY DISPATCHES
            </div>
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Industry Wire & Publisher Dispatches</h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 780px;">
              Live feed of solicitations, licensing pickups (Viz, Kodansha, Yen Press), and distribution shakeups from Diamond, Lunar, and Penguin Random House.
            </p>
          </div>
          <div style="display: flex; gap: 10px;">
            <button class="glass-panel" style="padding: 7px 14px; font-size: 0.8rem; color: var(--neon-cyan); cursor: pointer;" onclick="alert('Industry Wire telemetries sync every 6 hours via public publisher feeds.')">
              <i data-lucide="refresh-cw" style="width: 14px; height: 14px; vertical-align: middle;"></i> Sync Wire Feed
            </button>
          </div>
        </div>
      </div>

      <div class="metrics-hud" style="margin-bottom: 24px;">
        <div class="glass-panel metric-card" style="border-left: 3px solid var(--neon-cyan);">
          <div class="metric-label">Tracked Imprints</div>
          <div class="metric-value" style="color: var(--neon-cyan);">18</div>
          <div class="metric-subtitle">Big-5 & Top Manga Houses</div>
        </div>
        <div class="glass-panel metric-card" style="border-left: 3px solid var(--neon-purple);">
          <div class="metric-label">Licensing Signals (30d)</div>
          <div class="metric-value" style="color: var(--neon-purple);">42</div>
          <div class="metric-subtitle">Manga & Manhwa Localizations</div>
        </div>
        <div class="glass-panel metric-card" style="border-left: 3px solid #ffaa00;">
          <div class="metric-label">Solicitation Volume</div>
          <div class="metric-value" style="color: #ffaa00;">1,280</div>
          <div class="metric-subtitle">Active Pre-Orders Tracked</div>
        </div>
        <div class="glass-panel metric-card" style="border-left: 3px solid #00f59b;">
          <div class="metric-label">Market Sentiment</div>
          <div class="metric-value" style="color: #00f59b;">BULLISH</div>
          <div class="metric-subtitle">Graphic Novel Shelf Expansion</div>
        </div>
      </div>

      <div class="asin-collapsible-section" style="border-left: 4px solid var(--neon-cyan); margin-bottom: 18px;">
        <div class="asin-collapsible-header" onclick="this.parentElement.classList.toggle('collapsed')">
          <div class="asin-header-left">
            <span class="asin-section-badge" style="background: rgba(0,245,212,0.12); color: var(--neon-cyan); border: 1px solid rgba(0,245,212,0.3);">DISPATCHES</span>
            <span class="asin-section-title">Latest Publisher Strategic Announcements</span>
          </div>
          <div class="asin-header-right">
            <span class="asin-section-count">3 Dispatches</span>
            <i data-lucide="chevron-down" class="asin-chevron-icon"></i>
          </div>
        </div>
        <div class="asin-collapsible-body">
          <div style="display: flex; flex-direction: column; gap: 12px;">
            <div class="glass-panel" style="padding: 14px; border-left: 3px solid var(--neon-purple);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-weight: 700; color: #fff;">Viz Media Expands Simultaneous Shonen Jump Print Editions</span>
                <span style="font-size: 0.75rem; color: var(--text-dim); font-family: var(--font-mono);">2 HOURS AGO</span>
              </div>
              <p style="font-size: 0.84rem; color: var(--text-muted); margin-bottom: 8px;">Accelerating omnibus tankobon formats to counter fan scanlation cycle. Implication: Standard single-issue trim size faces margin pressure vs. omnibus editions.</p>
              <span style="font-size: 0.72rem; padding: 2px 8px; border-radius: 4px; background: rgba(184,41,247,0.15); color: var(--neon-purple); font-family: var(--font-mono);">MANGA SECTOR</span>
            </div>
            <div class="glass-panel" style="padding: 14px; border-left: 3px solid var(--neon-cyan);">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <span style="font-weight: 700; color: #fff;">Image Comics Direct-Market Solicitations Surge for Dark Fantasy</span>
                <span style="font-size: 0.75rem; color: var(--text-dim); font-family: var(--font-mono);">YESTERDAY</span>
              </div>
              <p style="font-size: 0.84rem; color: var(--text-muted); margin-bottom: 8px;">Creator-owned creator imprints shift 34% more title allocation toward prestige softcovers over monthly singles.</p>
              <span style="font-size: 0.72rem; padding: 2px 8px; border-radius: 4px; background: rgba(0,245,212,0.15); color: var(--neon-cyan); font-family: var(--font-mono);">INDIE DIRECT</span>
            </div>
          </div>
        </div>
      </div>
    `;
    el.setAttribute("data-rendered", "true");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  // 2. Publisher Deep Dossiers
  function renderPublisherDossiers() {
    const el = ensureScaffoldContainer("view-publisher-dossiers");
    if (!el || el.getAttribute("data-rendered") === "true") return;

    el.innerHTML = `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 24px; border-left: 4px solid var(--neon-purple);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; background: rgba(184, 41, 247, 0.1); border: 1px solid rgba(184, 41, 247, 0.25); color: var(--neon-purple); font-family: var(--font-mono); font-size: 0.72rem; margin-bottom: 8px;">
              <i data-lucide="building" style="width: 13px; height: 13px;"></i> COMPETITOR DOSSIER ARCHITECT
            </div>
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Publisher Deep Dossiers</h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 780px;">
              In-depth strategic profiles on major publishing powerhouses and indie imprints: Marvel, DC, Image, Dark Horse, Viz Media, Kodansha, and Yen Press.
            </p>
          </div>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px;">
        <div class="glass-panel" style="padding: 18px; border-left: 3px solid var(--neon-cyan);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <strong style="color: #fff; font-size: 1.05rem;">Viz Media</strong>
            <span style="font-size: 0.72rem; padding: 2px 8px; border-radius: 4px; background: rgba(0,245,212,0.15); color: var(--neon-cyan); font-family: var(--font-mono);">TIER 1 MANGA</span>
          </div>
          <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 12px;">Dominates Top 100 with Shonen Jump titles. Average list price: $9.99–$14.99.</div>
          <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim);">
            <span>Top Title: Chainsaw Man</span>
            <span style="color: var(--neon-cyan);">32.4% Share</span>
          </div>
        </div>
        <div class="glass-panel" style="padding: 18px; border-left: 3px solid #ff4444;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <strong style="color: #fff; font-size: 1.05rem;">Marvel Comics</strong>
            <span style="font-size: 0.72rem; padding: 2px 8px; border-radius: 4px; background: rgba(255,68,68,0.15); color: #ff6666; font-family: var(--font-mono);">BIG 2 COMIC</span>
          </div>
          <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 12px;">Heavy omnibus & trade paperback focus. Average TPB price: $17.99–$24.99.</div>
          <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim);">
            <span>Top Title: Ultimate Spider-Man</span>
            <span style="color: #ff6666;">18.2% Share</span>
          </div>
        </div>
        <div class="glass-panel" style="padding: 18px; border-left: 3px solid var(--neon-purple);">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <strong style="color: #fff; font-size: 1.05rem;">Image Comics</strong>
            <span style="font-size: 0.72rem; padding: 2px 8px; border-radius: 4px; background: rgba(184,41,247,0.15); color: var(--neon-purple); font-family: var(--font-mono);">CREATOR OWNED</span>
          </div>
          <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 12px;">Aggressive $9.99 Vol. 1 loss-leader pricing strategy for reader onboarding.</div>
          <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim);">
            <span>Top Title: Saga / Spawn</span>
            <span style="color: var(--neon-purple);">9.8% Share</span>
          </div>
        </div>
      </div>
    `;
    el.setAttribute("data-rendered", "true");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  // 3. Offset vs. POD Batch Cost Simulator
  function renderBatchCostSimulator() {
    const el = ensureScaffoldContainer("view-batch-cost-simulator");
    if (!el || el.getAttribute("data-rendered") === "true") return;

    el.innerHTML = `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 24px; border-left: 4px solid #00f59b;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; background: rgba(0, 245, 155, 0.1); border: 1px solid rgba(0, 245, 155, 0.25); color: #00f59b; font-family: var(--font-mono); font-size: 0.72rem; margin-bottom: 8px;">
              <i data-lucide="boxes" style="width: 13px; height: 13px;"></i> UNIT ECONOMICS & LOGISTICS
            </div>
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Offset vs. POD Batch Cost Simulator</h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 780px;">
              Compare Amazon KDP Print-on-Demand unit royalties against 500, 1,000, and 2,500 offset print-run quotes for Kickstarter & convention batches.
            </p>
          </div>
        </div>
      </div>

      <div class="asin-collapsible-section" style="border-left: 4px solid #00f59b; margin-bottom: 18px;">
        <div class="asin-collapsible-header" onclick="this.parentElement.classList.toggle('collapsed')">
          <div class="asin-header-left">
            <span class="asin-section-badge" style="background: rgba(0,245,155,0.12); color: #00f59b; border: 1px solid rgba(0,245,155,0.3);">SIMULATION</span>
            <span class="asin-section-title">Comparative Unit Margin Matrix (120 Pages, Standard Trim)</span>
          </div>
          <div class="asin-header-right">
            <span class="asin-section-count">4 Production Tiers</span>
            <i data-lucide="chevron-down" class="asin-chevron-icon"></i>
          </div>
        </div>
        <div class="asin-collapsible-body">
          <table style="width: 100%; border-collapse: collapse; font-size: 0.86rem;">
            <thead>
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.1); text-align: left; color: var(--text-dim); font-family: var(--font-mono);">
                <th style="padding: 10px;">Method</th>
                <th style="padding: 10px;">Quantity</th>
                <th style="padding: 10px;">Unit Print Cost</th>
                <th style="padding: 10px;">Freight / Unit</th>
                <th style="padding: 10px;">List Price</th>
                <th style="padding: 10px; color: #00f59b;">Net Margin / Copy</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td style="padding: 10px; color: #fff; font-weight: 600;">Amazon KDP POD</td>
                <td style="padding: 10px; font-family: var(--font-mono);">1 (Zero Upfront)</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$4.65</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$0.00</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$14.99</td>
                <td style="padding: 10px; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 700;">$4.34 (29%)</td>
              </tr>
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td style="padding: 10px; color: #fff; font-weight: 600;">Short-Run Digital</td>
                <td style="padding: 10px; font-family: var(--font-mono);">500 Units</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$2.95</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$0.45</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$14.99</td>
                <td style="padding: 10px; font-family: var(--font-mono); color: #00f59b; font-weight: 700;">$11.59 (77%)</td>
              </tr>
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.05);">
                <td style="padding: 10px; color: #fff; font-weight: 600;">Offset Sheet-Fed</td>
                <td style="padding: 10px; font-family: var(--font-mono);">1,000 Units</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$2.10</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$0.35</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$14.99</td>
                <td style="padding: 10px; font-family: var(--font-mono); color: #00f59b; font-weight: 700;">$12.54 (83%)</td>
              </tr>
              <tr>
                <td style="padding: 10px; color: #fff; font-weight: 600;">Offset Web-Fed</td>
                <td style="padding: 10px; font-family: var(--font-mono);">2,500 Units</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$1.45</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$0.25</td>
                <td style="padding: 10px; font-family: var(--font-mono);">$14.99</td>
                <td style="padding: 10px; font-family: var(--font-mono); color: #00f59b; font-weight: 700;">$13.29 (88%)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
    el.setAttribute("data-rendered", "true");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  // 4. Issue Pacing & Chapter Blueprint
  function renderIssuePacing() {
    const el = ensureScaffoldContainer("view-issue-pacing");
    if (!el || el.getAttribute("data-rendered") === "true") return;

    el.innerHTML = `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 24px; border-left: 4px solid var(--neon-cyan);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; background: rgba(0, 245, 212, 0.1); border: 1px solid rgba(0, 245, 212, 0.25); color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.72rem; margin-bottom: 8px;">
              <i data-lucide="layers" style="width: 13px; height: 13px;"></i> STORY ARCHITECT & PACING
            </div>
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Issue Pacing & Chapter Blueprint</h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 780px;">
              Structural beat sheet for 22-page standard comic book issues and 180-page manga tankobon chapters. Plan page turns, splash placement, and cliffhangers.
            </p>
          </div>
        </div>
      </div>

      <div class="asin-collapsible-section" style="border-left: 4px solid var(--neon-cyan); margin-bottom: 18px;">
        <div class="asin-collapsible-header" onclick="this.parentElement.classList.toggle('collapsed')">
          <div class="asin-header-left">
            <span class="asin-section-badge" style="background: rgba(0,245,212,0.12); color: var(--neon-cyan); border: 1px solid rgba(0,245,212,0.3);">PACING TEMPLATE</span>
            <span class="asin-section-title">22-Page Golden Age / Modern Single Issue Rhythm</span>
          </div>
          <div class="asin-header-right">
            <span class="asin-section-count">4 Core Acts</span>
            <i data-lucide="chevron-down" class="asin-chevron-icon"></i>
          </div>
        </div>
        <div class="asin-collapsible-body">
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
            <div class="glass-panel" style="padding: 14px; border-left: 2px solid var(--neon-cyan);">
              <div style="font-weight: 700; color: #fff; margin-bottom: 4px;">Act I: Hook (Pages 1–5)</div>
              <p style="font-size: 0.8rem; color: var(--text-muted);">Page 1 cold open. Page 2-3 double-page establishment or major incident. First page turn reveals the stakes.</p>
            </div>
            <div class="glass-panel" style="padding: 14px; border-left: 2px solid var(--neon-purple);">
              <div style="font-weight: 700; color: #fff; margin-bottom: 4px;">Act II: Escalation (Pages 6–12)</div>
              <p style="font-size: 0.8rem; color: var(--text-muted);">Complication arises. Pacing accelerates: 5–7 panels per page. Midpoint turn at Page 11.</p>
            </div>
            <div class="glass-panel" style="padding: 14px; border-left: 2px solid #ffaa00;">
              <div style="font-weight: 700; color: #fff; margin-bottom: 4px;">Act III: Crisis (Pages 13–18)</div>
              <p style="font-size: 0.8rem; color: var(--text-muted);">Action set piece or dramatic collapse. Page 17 climax splash panel.</p>
            </div>
            <div class="glass-panel" style="padding: 14px; border-left: 2px solid #ff4444;">
              <div style="font-weight: 700; color: #fff; margin-bottom: 4px;">Act IV: Cliffhanger (Pages 19–22)</div>
              <p style="font-size: 0.8rem; color: var(--text-muted);">Immediate aftermath. Final page 22 must feature an unresolved hook to ensure issue #2 pre-orders.</p>
            </div>
          </div>
        </div>
      </div>
    `;
    el.setAttribute("data-rendered", "true");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  // 5. Production & Asset Checklist
  function renderProductionChecklist() {
    const el = ensureScaffoldContainer("view-production-checklist");
    if (!el || el.getAttribute("data-rendered") === "true") return;

    el.innerHTML = `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 24px; border-left: 4px solid var(--neon-purple);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 6px; background: rgba(184, 41, 247, 0.1); border: 1px solid rgba(184, 41, 247, 0.25); color: var(--neon-purple); font-family: var(--font-mono); font-size: 0.72rem; margin-bottom: 8px;">
              <i data-lucide="check-square" style="width: 13px; height: 13px;"></i> PRE-FLIGHT VERIFICATION
            </div>
            <h2 style="font-size: 1.5rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Production & Asset Readiness Checklist</h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); max-width: 780px;">
              Comprehensive QA audit before committing files to print: Bleed boundaries, CMYK rich black calibration, lettering clearances, and barcode safe zones.
            </p>
          </div>
        </div>
      </div>

      <div class="asin-collapsible-section" style="border-left: 4px solid var(--neon-purple); margin-bottom: 18px;">
        <div class="asin-collapsible-header" onclick="this.parentElement.classList.toggle('collapsed')">
          <div class="asin-header-left">
            <span class="asin-section-badge" style="background: rgba(184,41,247,0.12); color: var(--neon-purple); border: 1px solid rgba(184,41,247,0.3);">PRE-FLIGHT AUDIT</span>
            <span class="asin-section-title">Core Milestone Deliverables</span>
          </div>
          <div class="asin-header-right">
            <span class="asin-section-count">5 Checkpoints</span>
            <i data-lucide="chevron-down" class="asin-chevron-icon"></i>
          </div>
        </div>
        <div class="asin-collapsible-body">
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <label style="display: flex; align-items: center; gap: 12px; padding: 10px; background: rgba(255,255,255,0.02); border-radius: 8px; cursor: pointer;">
              <input type="checkbox" checked style="accent-color: var(--neon-cyan); width: 17px; height: 17px;">
              <div><strong style="color: #fff;">Resolution & Color Profile:</strong> <span style="color: var(--text-muted); font-size: 0.84rem;">Strict 300+ DPI CMYK (Japan Color 2001 or GRACoL 2013). Zero RGB elements.</span></div>
            </label>
            <label style="display: flex; align-items: center; gap: 12px; padding: 10px; background: rgba(255,255,255,0.02); border-radius: 8px; cursor: pointer;">
              <input type="checkbox" checked style="accent-color: var(--neon-cyan); width: 17px; height: 17px;">
              <div><strong style="color: #fff;">Bleed & Trim Margins:</strong> <span style="color: var(--text-muted); font-size: 0.84rem;">0.125" (3.2mm) bleed on outer edges. Live dialogue kept 0.25" away from the trim line.</span></div>
            </label>
            <label style="display: flex; align-items: center; gap: 12px; padding: 10px; background: rgba(255,255,255,0.02); border-radius: 8px; cursor: pointer;">
              <input type="checkbox" style="accent-color: var(--neon-cyan); width: 17px; height: 17px;">
              <div><strong style="color: #fff;">Gutter Safety for Graphic Novels:</strong> <span style="color: var(--text-muted); font-size: 0.84rem;">Inner margin extra 0.375" clearance to account for perfect-bound spine pinch.</span></div>
            </label>
            <label style="display: flex; align-items: center; gap: 12px; padding: 10px; background: rgba(255,255,255,0.02); border-radius: 8px; cursor: pointer;">
              <input type="checkbox" style="accent-color: var(--neon-cyan); width: 17px; height: 17px;">
              <div><strong style="color: #fff;">Barcode & Trade Dress Safe Zone:</strong> <span style="color: var(--text-muted); font-size: 0.84rem;">EAN-13 / Bookland barcode isolated with 100% white quiet zone on back cover.</span></div>
            </label>
            <label style="display: flex; align-items: center; gap: 12px; padding: 10px; background: rgba(255,255,255,0.02); border-radius: 8px; cursor: pointer;">
              <input type="checkbox" style="accent-color: var(--neon-cyan); width: 17px; height: 17px;">
              <div><strong style="color: #fff;">Lettering Outlines & Black Calibration:</strong> <span style="color: var(--text-muted); font-size: 0.84rem;">All dialogue text converted to outlines; 100% K black (not 4-color rich black) to avoid ghosting.</span></div>
            </label>
          </div>
        </div>
      </div>
    `;
    el.setAttribute("data-rendered", "true");
    if (typeof refreshIcons === "function") refreshIcons();
  }

  return {
    renderIndustryWire,
    renderPublisherDossiers,
    renderBatchCostSimulator,
    renderIssuePacing,
    renderProductionChecklist
  };
})();

window.ScaffoldViews = ScaffoldViews;
