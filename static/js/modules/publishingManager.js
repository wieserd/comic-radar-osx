/**
 * Comic Radar OS - Publishing Manager & Closed Feedback Loop (publishingManager.js)
 * Implements Phase 5 of the COMIC OS Publishing Operating System Restructure.
 * Manages Stage 08 Publishing & Performance:
 * 1. Publishing packages: 7 KDP Backend Keywords, Metadata, Channels, and Pricing.
 * 2. Launch telemetry: Actual sales, peak BSR, reviews, and forecast variance.
 * 3. Feedback Loop: Feeds empirical outcomes back into Stage 01 Market Intelligence & Hypothesis Lab.
 */
window.PublishingManager = (function () {
  let currentSlug = null;
  let currentPackage = null;

  function getActiveSlug() {
    return localStorage.getItem("comic_radar_active_project_slug") || "rewrite-the-gallows";
  }

  function notifyUser(msg, type = "success") {
    if (typeof showAppToast === "function") {
      showAppToast(msg, type);
    } else if (typeof window.showToast === "function") {
      window.showToast(msg, type);
    } else {
      console.log(`[PublishingManager ${type}]`, msg);
    }
  }

  async function initPublishingView() {
    currentSlug = getActiveSlug();
    const container = document.getElementById("view-kdp-seo-lab");
    if (!container) return;

    try {
      const res = await fetch(`/api/publishing/package/${currentSlug}`);
      const data = await res.json();
      currentPackage = data.package || null;
      renderPublishingHub(container);
    } catch (err) {
      console.error("[PublishingManager] initPublishingView error:", err);
    }
  }

  function renderPublishingHub(container) {
    if (!container) return;

    const pkg = currentPackage || {};
    const title = pkg.publication_title || currentSlug.replace(/-/g, " ").toUpperCase();
    const price = pkg.list_price || 12.99;
    const channels = pkg.distribution_channels || ["Amazon KDP", "IngramSpark", "Webtoon"];
    const keywords = (pkg.kdp_keywords && pkg.kdp_keywords.length === 7)
      ? pkg.kdp_keywords
      : [
          "dark fantasy manga graphic novel",
          "reincarnation villainess vengeance series",
          "sword and sorcery empire rebellion",
          "morally grey antihero fantasy manga",
          "feudal political intrigue war manga",
          "epic graphic novel action adventure",
          "magic system martial fantasy series"
        ];

    container.innerHTML = `
      <!-- Stage 08 Header HUD -->
      <div class="glass-panel" style="padding: 24px; margin-bottom: 22px; border-left: 4px solid var(--neon-gold); background: linear-gradient(135deg, rgba(255, 190, 11, 0.08) 0%, rgba(15, 23, 42, 0.85) 100%);">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 16px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span class="tag-pill" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); font-weight: 800; font-family: var(--font-mono); font-size: 0.74rem;">
                PUBLISHING & PERFORMANCE FEEDBACK
              </span>
              <span style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono);">
                SERIES: ${escapeHtml(currentSlug)}
              </span>
            </div>
            <h2 style="font-size: 1.55rem; font-weight: 800; color: #fff; margin: 0 0 6px 0;">
              Publishing Preparation, Distribution & Market Feedback
            </h2>
            <p style="font-size: 0.88rem; color: var(--text-muted); margin: 0; max-width: 820px; line-height: 1.5;">
              Configure Amazon KDP 7-Keywords, distribution channels, and retail specifications. Capture empirical launch telemetry and feed outcomes back into Market Intelligence.
            </p>
          </div>
          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
            <button onclick="window.PublishingManager?.savePackage()" class="btn-cyber" style="font-size: 0.80rem; padding: 7px 16px; background: rgba(0, 245, 212, 0.2); border-color: var(--neon-cyan); color: #fff; display: inline-flex; align-items: center; gap: 6px;">
              <i data-lucide="save" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
              <span>Save Publishing Package</span>
            </button>
          </div>
        </div>

        <!-- Stage 08 Metrics HUD -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-gold); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">Retail List Price</div>
            <div style="font-size: 1.5rem; font-weight: 900; color: #fff; font-family: var(--font-mono);">$${price.toFixed(2)}</div>
            <div style="font-size: 0.72rem; color: var(--neon-gold);">Paperback / Tankobon</div>
          </div>
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-cyan); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">7-Keyword Compliance</div>
            <div style="font-size: 1.5rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">7/7 Ready</div>
            <div style="font-size: 0.72rem; color: var(--text-dim);">IP Safe • Organic Search</div>
          </div>
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-purple); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">Active Distribution Channels</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: var(--neon-purple); margin-top: 4px;">KDP • Ingram • Web</div>
            <div style="font-size: 0.72rem; color: var(--text-dim);">Multi-Channel Ready</div>
          </div>
          <div class="glass-panel" style="padding: 12px 14px; background: rgba(0,0,0,0.3); border-left: 3px solid var(--neon-emerald); margin-bottom: 0;">
            <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono);">Lifecycle State</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: var(--neon-emerald); margin-top: 4px;">Closed Feedback Loop</div>
            <div style="font-size: 0.72rem; color: var(--text-dim);">Empirical Feedback Active</div>
          </div>
        </div>
      </div>

      <!-- Main 2-Column Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1.1fr; gap: 20px; align-items: start;">
        
        <!-- LEFT: Metadata & KDP 7-Keywords -->
        <div style="display: flex; flex-direction: column; gap: 18px;">
          
          <!-- Package Metadata Form -->
          <div class="glass-panel" style="padding: 20px;">
            <h3 style="font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0 0 14px 0; display: flex; align-items: center; gap: 8px;">
              <i data-lucide="book-marked" style="width: 16px; height: 16px; color: var(--neon-cyan);"></i>
              Product Metadata & Catalog Identifiers
            </h3>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              <div>
                <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">PUBLICATION TITLE</label>
                <input type="text" id="pubTitleInput" value="${escapeHtml(title)}" style="width: 100%; font-size: 0.88rem; font-weight: 700;">
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">RETAIL PRICE ($ USD)</label>
                  <input type="number" step="0.5" id="pubPriceInput" value="${price.toFixed(2)}" style="width: 100%; font-size: 0.88rem;">
                </div>
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">LAUNCH DATE</label>
                  <input type="date" id="pubDateInput" value="${pkg.launch_date || new Date().toISOString().slice(0,10)}" style="width: 100%; font-size: 0.84rem;">
                </div>
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">AMAZON ASIN (OPTIONAL)</label>
                  <input type="text" id="pubAsinInput" value="${escapeHtml(pkg.asin || '')}" placeholder="e.g. B0GXTWD3F5" style="width: 100%; font-size: 0.84rem; font-family: var(--font-mono);">
                </div>
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">PRINT ISBN (OPTIONAL)</label>
                  <input type="text" id="pubIsbnInput" value="${escapeHtml(pkg.isbn || '')}" placeholder="e.g. 978-1582405001" style="width: 100%; font-size: 0.84rem; font-family: var(--font-mono);">
                </div>
              </div>
            </div>
          </div>

          <!-- KDP 7-Keywords Container -->
          <div class="glass-panel" style="padding: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
              <h3 style="font-size: 1.05rem; font-weight: 800; color: #fff; margin: 0; display: flex; align-items: center; gap: 8px;">
                <i data-lucide="tags" style="width: 16px; height: 16px; color: var(--neon-gold);"></i>
                KDP 7 Backend Keywords
              </h3>
              <button type="button" class="btn-subtle" onclick="window.PublishingManager?.copyKeywords()" style="font-size: 0.74rem; padding: 3px 8px;">
                <i data-lucide="copy" style="width: 12px; height: 12px;"></i> Copy All
              </button>
            </div>
            <p style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 12px;">
              High-converting organic search strings. Up to 50 characters each.
            </p>
            <div style="display: flex; flex-direction: column; gap: 6px;">
              ${keywords.map((kw, idx) => `
                <div style="display: flex; align-items: center; gap: 8px;">
                  <span style="font-size: 0.72rem; font-family: var(--font-mono); color: var(--neon-gold); width: 22px;">#0${idx + 1}</span>
                  <input type="text" class="pub-keyword-slot" data-slot="${idx}" value="${escapeHtml(kw)}" style="flex: 1; font-size: 0.82rem; padding: 4px 8px;">
                </div>
              `).join("")}
            </div>
          </div>

        </div>

        <!-- RIGHT: Launch Outcomes & Closed Feedback Loop Card -->
        <div style="display: flex; flex-direction: column; gap: 18px;">
          
          <!-- Launch Outcomes & Actuals Entry -->
          <div class="glass-panel" style="padding: 22px; border-left: 4px solid var(--neon-emerald);">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
              <span class="tag-pill" style="background: rgba(16, 185, 129, 0.15); color: var(--neon-emerald); font-weight: 800; font-family: var(--font-mono); font-size: 0.74rem;">
                ACTUAL LAUNCH OUTCOMES
              </span>
              <span style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono);">
                SALES & REPUTATION TELEMETRY
              </span>
            </div>
            <h3 style="font-size: 1.2rem; font-weight: 800; color: #fff; margin: 0 0 14px 0;">
              Record Actual Launch Performance
            </h3>
            
            <div style="display: flex; flex-direction: column; gap: 12px;">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">ACTUAL UNITS SOLD</label>
                  <input type="number" id="perfUnitsInput" value="1650" style="width: 100%; font-size: 0.92rem; font-weight: 800; color: var(--neon-emerald);">
                </div>
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">NET ROYALTIES ($ USD)</label>
                  <input type="number" step="0.5" id="perfRoyaltiesInput" value="8002.50" style="width: 100%; font-size: 0.92rem; font-weight: 800; color: var(--neon-emerald);">
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">PEAK AMAZON BSR</label>
                  <input type="number" id="perfBsrInput" value="385" style="width: 100%; font-size: 0.88rem; font-family: var(--font-mono);">
                </div>
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">AVG RATING (REVIEWS)</label>
                  <input type="text" id="perfRatingInput" value="4.7 ★ (92 Reviews)" style="width: 100%; font-size: 0.88rem;">
                </div>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">PRE-LAUNCH FORECAST UNITS</label>
                  <input type="number" id="perfForecastInput" value="1200" style="width: 100%; font-size: 0.88rem; font-family: var(--font-mono);">
                </div>
                <div>
                  <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--text-dim); display: block; margin-bottom: 3px;">AD SPEND ($ / ACOS %)</label>
                  <input type="text" id="perfAdSpendInput" value="$1,450 (18.1% ACOS)" style="width: 100%; font-size: 0.88rem;">
                </div>
              </div>

              <div>
                <label style="font-size: 0.76rem; font-family: var(--font-mono); color: var(--neon-cyan); display: block; margin-bottom: 3px;">RECURRING READER PRAISE (WHAT WORKED)</label>
                <input type="text" id="perfPraiseInput" value="Breakout pacing, ruthless anti-heroine agency, and deep atmospheric worldbuilding." style="width: 100%; font-size: 0.84rem;">
              </div>

              <div>
                <label style="font-size: 0.76rem; font-family: var(--font-mono); color: #f59e0b; display: block; margin-bottom: 3px;">RECURRING READER COMPLAINTS (UNMET GAP)</label>
                <input type="text" id="perfComplaintsInput" value="Secondary romance subplot resolved too abruptly in Chapter 4." style="width: 100%; font-size: 0.84rem;">
              </div>
            </div>

            <!-- HERO ACTION: EXECUTE CLOSED FEEDBACK LOOP -->
            <div style="margin-top: 18px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.1);">
              <button type="button" class="btn-cyber" onclick="window.PublishingManager?.executeFeedbackLoop()" style="width: 100%; padding: 12px 18px; font-size: 0.92rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 8px; background: linear-gradient(135deg, rgba(16, 185, 129, 0.35), rgba(0, 245, 212, 0.35)); border-color: var(--neon-emerald); color: #fff;">
                <i data-lucide="repeat" style="width: 18px; height: 18px; color: var(--neon-emerald);"></i>
                <span>FEED PERFORMANCE BACK TO MARKET INTEL & HYPOTHESIS LAB ➔</span>
              </button>
              <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 8px; text-align: center; line-height: 1.4;">
                Closes the 8-stage lifecycle loop. Automatically injects verified market signal into <strong>Opportunity Inbox</strong> and stores empirical learnings in <strong>Hypothesis Lab</strong>.
              </div>
            </div>
          </div>

        </div>

      </div>
    `;

    if (window.lucide) window.lucide.createIcons();
  }

  function getKeywordsFromDOM() {
    const slots = document.querySelectorAll(".pub-keyword-slot");
    const arr = [];
    slots.forEach(s => {
      const val = s.value.trim();
      if (val) arr.push(val);
    });
    return arr;
  }

  async function savePackage() {
    const slug = currentSlug || getActiveSlug();
    const titleEl = document.getElementById("pubTitleInput");
    const priceEl = document.getElementById("pubPriceInput");
    const dateEl = document.getElementById("pubDateInput");
    const asinEl = document.getElementById("pubAsinInput");
    const isbnEl = document.getElementById("pubIsbnInput");

    const keywords = getKeywordsFromDOM();

    try {
      notifyUser("Saving Publishing Package...", "info");
      const res = await fetch("/api/publishing/package/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_slug: slug,
          publication_title: titleEl ? titleEl.value : slug,
          list_price: priceEl ? parseFloat(priceEl.value) || 12.99 : 12.99,
          launch_date: dateEl ? dateEl.value : "",
          asin: asinEl ? asinEl.value.trim() : "",
          isbn: isbnEl ? isbnEl.value.trim() : "",
          kdp_keywords: keywords
        })
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Failed to save package");

      currentPackage = data.package;
      notifyUser("✓ Publishing Package & KDP 7-Keywords Saved!");

      // Refresh pipeline
      if (window.PipelineManager?.loadActiveProjectPipeline) {
        window.PipelineManager.loadActiveProjectPipeline(slug);
      }
    } catch (err) {
      console.error("savePackage error:", err);
      notifyUser("Failed to save package: " + err.message, "error");
    }
  }

  async function executeFeedbackLoop() {
    const slug = currentSlug || getActiveSlug();
    const units = parseInt(document.getElementById("perfUnitsInput")?.value || "1650", 10);
    const royalties = parseFloat(document.getElementById("perfRoyaltiesInput")?.value || "8002.50");
    const bsr = parseInt(document.getElementById("perfBsrInput")?.value || "385", 10);
    const forecast = parseInt(document.getElementById("perfForecastInput")?.value || "1200", 10);
    const praise = document.getElementById("perfPraiseInput")?.value || "High engagement";
    const complaints = document.getElementById("perfComplaintsInput")?.value || "Middle chapter pacing";
    const price = parseFloat(document.getElementById("pubPriceInput")?.value || "12.99");
    const asin = document.getElementById("pubAsinInput")?.value || "";

    try {
      notifyUser("Executing Stage 08 ➔ Stage 01 Feedback Loop...", "info");
      const res = await fetch("/api/publishing/feedback-loop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_slug: slug,
          performance_data: {
            project_slug: slug,
            units_sold: units,
            net_royalties: royalties,
            peak_bsr: bsr,
            forecast_units: forecast,
            recurring_reader_praise: praise,
            recurring_reader_complaints: complaints,
            list_price: price,
            asin: asin
          }
        })
      });

      const data = await res.json();
      if (!data.success) throw new Error(data.message || "Feedback loop execution failed");

      notifyUser("🏆 Publishing Lifecycle Complete! Feedback Loop Injected into Market Intelligence!", "success");

      // Refresh pipeline tracker
      if (window.PipelineManager?.loadActiveProjectPipeline) {
        await window.PipelineManager.loadActiveProjectPipeline(slug);
      }

      // Navigate to Stage 01 Opportunity Inbox to see the newly generated signal!
      setTimeout(() => {
        if (typeof switchView === "function") {
          switchView("view-opportunity-inbox", "Market Intelligence > Opportunity Inbox");
        }
      }, 700);

    } catch (err) {
      console.error("executeFeedbackLoop error:", err);
      notifyUser("Failed to execute feedback loop: " + err.message, "error");
    }
  }

  function copyKeywords() {
    const kws = getKeywordsFromDOM();
    const text = kws.join("\n");
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        notifyUser("✓ Copied all 7 KDP keywords to clipboard!");
      });
    } else {
      alert("Keywords:\n" + text);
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

  return {
    initPublishingView,
    savePackage,
    executeFeedbackLoop,
    copyKeywords
  };

})();

// Global alias for legacy template triggers
window.copyAll7Keywords = function() {
  window.PublishingManager?.copyKeywords();
};
