/**
 * Creator Catalog HQ - Card Renderers & Empty State (myReleasesCards.js)
 * Modular card templates for user's comic/manga portfolio per ARCHITECTURE_STANDARDS.md.
 * Part of Creator Catalog HQ suite.
 * Strictly < 1,000 lines. All text strictly in English.
 */

(function (window) {
  "use strict";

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
              <span class="tag-pill" style="background: rgba(6, 214, 160, 0.12); color: var(--neon-emerald); border-color: rgba(6, 214, 160, 0.3); font-size: 0.76rem;" title="${b.confidence_label || 'Empirical velocity'}">
                ~${dailyUnits} Units/Day ($${monthlyRoyalty.toFixed(2)}/mo)
              </span>
              ${b.confidence_pct ? `
                <span class="tag-pill" style="background: rgba(168, 85, 247, 0.12); color: #c084fc; border-color: rgba(168, 85, 247, 0.3); font-size: 0.74rem;" title="${b.confidence_label || ''}">
                  ${b.confidence_pct}% Confidence
                </span>
              ` : ''}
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

  window.MyReleasesCards = {
    renderBookStudioCard,
    renderEmptyState
  };

})(window);
