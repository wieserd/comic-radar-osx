/**
 * ASIN Intelligence Lab - Card: Hero Summary & Overview Deck
 * Renders cover, core metadata, international edition switcher, master toggle bar,
 * creator footprint, series backlog pipeline, and reddit/community sentiment.
 * All text strictly in English.
 */

function renderAsinHeroSummary(intel) {
  const p = intel.product;
  const coverHtml = p.cover_url
    ? `<img src="${p.cover_url}" alt="${p.title}" style="width: 130px; height: 185px; object-fit: cover; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.6); border: 1px solid rgba(255,255,255,0.15);">`
    : `<div style="width: 130px; height: 185px; background: #1e293b; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--text-dim); font-size: 0.8rem;">No Cover</div>`;

  const starsHtml = p.rating ? `<span style="display:inline-flex; align-items:center; gap:3px; color:var(--neon-amber);"><i data-lucide="star" style="width:12px; height:12px; fill:#fbbf24; stroke:#fbbf24;"></i> ${p.rating}</span>` : "No rating";
  const revsHtml = p.reviews_count ? `(${Number(p.reviews_count).toLocaleString("en-US")} reviews)` : "(0 reviews)";

  // Parse individual creators for clickable dossier navigation
  const authorParts = (p.author || "Unknown Creator")
    .split(/,|\band\b|&/i)
    .map(s => s.trim())
    .filter(Boolean);

  const authorLinksHtml = authorParts.map(name => `
    <a href="javascript:void(0)" onclick="openCreatorFromAsinLab('${escapeHtml(name.replace(/'/g, "\\'"))}')" 
       style="color: var(--neon-cyan); text-decoration: none; font-weight: 700; border-bottom: 1px dotted var(--neon-cyan); transition: color 0.15s ease;" 
       onmouseover="this.style.color='#fff'" onmouseout="this.style.color='var(--neon-cyan)'"
       title="Open Creator Deep Dossier for ${escapeHtml(name)}">
      ${escapeHtml(name)} <i data-lucide="sparkles" style="width: 10px; height: 10px; vertical-align: middle; margin-left: 1px;"></i>
    </a>
  `).join("<span style='color: var(--text-dim); margin: 0 4px;'>•</span>");

  // Language & International Edition Switcher
  const langIntel = intel.language_intelligence || {};
  const curLang = langIntel.current || { name: p.language || "English", flag: "🌐", code: p.language_code || "en" };
  const langPillHtml = `<span class="tag-pill language-pill" style="background: rgba(244, 63, 94, 0.15); color: #fda4af; border: 1px solid rgba(244, 63, 94, 0.3); font-weight: 700;" title="Detected language: ${escapeHtml(curLang.name)} (${curLang.code})">${curLang.flag || '🌐'} ${escapeHtml(curLang.name)}</span>`;

  let editionsBarHtml = "";
  if (langIntel.editions && langIntel.editions.length > 0) {
    const editionChips = langIntel.editions.map(ed => {
      if (ed.is_current) {
        return `
          <span class="edition-chip current" style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; background: rgba(0, 245, 212, 0.12); border: 1px solid var(--neon-cyan); border-radius: 6px; font-size: 0.76rem; font-weight: 700; color: #fff;" title="Currently displaying ${ed.name} edition (${ed.asin})">
            <span>${ed.flag} ${ed.name}</span>
            <span style="color: var(--neon-cyan); font-size: 0.68rem; font-family: var(--font-mono);">(Current)</span>
          </span>
        `;
      } else if (ed.available && ed.asin) {
        return `
          <button type="button" class="edition-chip available" onclick="selectLaunchpadAsin('${ed.asin}')" style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(0, 245, 212, 0.35); border-radius: 6px; font-size: 0.76rem; font-weight: 600; color: #cbd5e1; cursor: pointer; transition: all 0.15s ease;" onmouseover="this.style.borderColor='var(--neon-cyan)'; this.style.color='#fff'; this.style.transform='translateY(-1px)';" onmouseout="this.style.borderColor='rgba(0, 245, 212, 0.35)'; this.style.color='#cbd5e1'; this.style.transform='none';" title="Switch to ${ed.name} edition (${ed.asin})">
            <span>${ed.flag} ${ed.name}</span>
            <span style="color: var(--neon-cyan); font-size: 0.70rem; font-family: var(--font-mono); font-weight: 700;">${ed.asin} ↗</span>
          </button>
        `;
      } else {
        return `
          <span class="edition-chip unavailable" style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 6px; font-size: 0.76rem; color: var(--text-dim); opacity: 0.65; cursor: not-allowed;" title="${escapeHtml(ed.reason || ed.name + ' version not cataloged')}">
            <span>${ed.flag} ${ed.name}</span>
            <span style="color: var(--neon-pink); font-size: 0.76rem; font-weight: 900; margin-left: 2px;">✕</span>
          </span>
        `;
      }
    }).join("");

    editionsBarHtml = `
      <div class="glass-panel" style="padding: 10px 16px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; border-left: 3px solid var(--neon-cyan);">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="globe" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.78rem; font-weight: 700; color: #cbd5e1; text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.04em;">
            Language Editions ${langIntel.is_manga ? '<span style="color: var(--neon-purple); font-size: 0.70rem; font-weight: 600; text-transform: none; margin-left: 4px;">• Manga</span>' : ''}:
          </span>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          ${editionChips}
        </div>
      </div>
    `;
  }

  return `
    <!-- 1. Hero Product Summary -->
    <div class="glass-panel" style="padding: 24px; margin-bottom: 20px; display: flex; gap: 24px; flex-wrap: wrap; align-items: center;">
      <div>${coverHtml}</div>
      <div style="flex: 1; min-width: 280px;">
        <div style="display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; align-items: center;">
          <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3); font-family: var(--font-mono); cursor: pointer;" onclick="copyText('${p.asin}', 'ASIN ${p.asin} copied!')" title="Click to copy ASIN">ASIN: ${p.asin}</span>
          ${intel.isbn13_formatted ? `<span class="tag-pill" style="background: rgba(168, 85, 247, 0.15); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.3); font-family: var(--font-mono); cursor: pointer;" onclick="copyText('${intel.isbn13}', 'ISBN ${intel.isbn13_formatted} copied!')" title="Click to copy ISBN-13">ISBN-13: ${intel.isbn13_formatted}</span>` : ''}
          ${langPillHtml}
          <span class="tag-pill format">${p.format}</span>
          <span class="tag-pill" style="background: rgba(168, 85, 247, 0.15); color: var(--neon-purple);">${p.page_count} Pages</span>
          <span class="tag-pill" style="background: rgba(251, 191, 36, 0.15); color: #fde68a;">BSR: #${p.bsr_rank}</span>
        </div>
        <h2 style="font-size: 1.4rem; font-weight: 800; color: #fff; margin-bottom: 6px; line-height: 1.35;">${p.title}</h2>
        <div style="font-size: 0.92rem; color: var(--text-muted); margin-bottom: 12px;">
          by ${authorLinksHtml} • Publisher: <em>${p.publisher}</em>
        </div>
        <div style="display: flex; gap: 16px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
          <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
            <span style="font-size: 1.45rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">$${Number(p.price).toFixed(2)}</span>
            <span style="font-size: 0.9rem; color: var(--text-muted); display:inline-flex; align-items:center; gap:6px;">${starsHtml} ${revsHtml}</span>
          </div>
          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
            <button onclick="window.saveAsinToActiveProjectComp('${p.asin}', '${escapeHtml((p.title||'').replace(/'/g, "\\'"))}')" class="btn-subtle" style="font-size: 0.74rem; padding: 4px 10px; display: inline-flex; align-items: center; gap: 5px; color: var(--color-highlight); border-color: var(--color-highlight);" title="Save this ASIN as a Target Benchmark Comp for Active Series">
              <i data-lucide="bookmark-plus" style="width: 13px; height: 13px;"></i>
              <span>Save Comp to Active Project</span>
            </button>
            <!-- Unified Icon-Only Action Deck -->
            <div class="asin-action-deck" role="toolbar" aria-label="Book Actions">
            <button id="starSnapshotBtn" onclick="saveCurrentAsinSnapshot()" class="asin-action-btn star" title="Star title & save permanent Forensic Snapshot" aria-label="Save Forensic Snapshot">
              <i data-lucide="star"></i>
            </button>
            <button onclick="window.saveAsinToActiveProjectComp('${p.asin}', '${escapeHtml((p.title||'').replace(/'/g, "\\'"))}')" class="asin-action-btn bookmark" title="Attach ASIN as Comp Benchmark for Active Series" aria-label="Attach to Project Comps">
              <i data-lucide="bookmark-plus"></i>
            </button>
            <button onclick="window.seedNewSeriesFromAsin('${p.asin}', '${escapeHtml((p.title||'').replace(/'/g, "\\'"))}', '${escapeHtml((p.format||'Manga').replace(/'/g, "\\'"))}')" class="asin-action-btn seed" title="Seed New Series Blueprint from this Comp" aria-label="Seed Series Blueprint">
              <i data-lucide="folder-plus"></i>
            </button>
            <a href="${p.url}" target="_blank" rel="noopener" class="asin-action-btn amazon" title="View on Amazon (${p.asin})" aria-label="View on Amazon">
              <i data-lucide="external-link"></i>
            </a>
            <button onclick="generateConceptFromAsin('${p.asin}', event)" class="asin-action-btn concept" title="Generate Comic Concept Blueprint" aria-label="Generate Comic Concept Blueprint">
              <i data-lucide="sparkles"></i>
            </button>
            <button onclick="launchComicStrategyForAsin('${p.asin}')" class="asin-action-btn strategy" title="Build Complete Comic Strategy" aria-label="Build Complete Comic Strategy">
              <i data-lucide="compass"></i>
            </button>
            <button onclick="copyText('${p.asin}', 'ASIN ${p.asin} copied to clipboard!')" class="asin-action-btn copy" title="Copy ASIN (${p.asin})" aria-label="Copy ASIN">
              <i data-lucide="copy"></i>
            </button>
          </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 1B. International Edition Switcher Bar -->
    ${editionsBarHtml}

    <!-- Master Collapse / Expand Bar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 8px 14px; background: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-subtle); border-radius: 8px; flex-wrap: wrap; gap: 8px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <i data-lucide="layers" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
        <span style="font-size: 0.78rem; font-weight: 700; color: #cbd5e1; text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.04em;">
          Forensic Dossier Sections (7 Modules)
        </span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <button onclick="toggleAllAsinCards(false)" class="toolbar-action-text" title="Collapse All Sections">COLLAPSE</button>
        <span class="toolbar-action-divider">+</span>
        <button onclick="toggleAllAsinCards(true)" class="toolbar-action-text" title="Expand All Sections">EXPAND</button>
      </div>
    </div>

    <!-- 1B. Creator Footprint & Strategic Emulation Signal -->
    <div class="asin-collapsible-section" id="sec-creator">
      <div class="asin-collapse-header border-cyan" onclick="toggleAsinCard('sec-creator')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="user-check" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Creator: <strong style="color: var(--neon-cyan);">${escapeHtml(p.author || "Independent Creator")}</strong>
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">
            ${(intel.creator_footprint && intel.creator_footprint.badge) || "Creator Signal"}
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-creator-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-creator-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        ${typeof renderCreatorFootprintCard === "function" ? renderCreatorFootprintCard(intel.creator_footprint, p.author) : ""}
      </div>
    </div>

    <!-- 1B2. Series Backlog & Volume Pipeline -->
    ${intel.series_telemetry && intel.series_telemetry.volumes && intel.series_telemetry.volumes.length ? `
    <div class="asin-collapsible-section" id="sec-series-backlog">
      <div class="asin-collapse-header border-cyan" onclick="toggleAsinCard('sec-series-backlog')" style="border-left-color: #3b82f6;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="git-branch" style="width: 15px; height: 15px; color: #60a5fa;"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Series Pipeline: <strong style="color: #60a5fa;">${escapeHtml(intel.series_telemetry.series_title || "Multi-Volume Series")}</strong>
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(59, 130, 246, 0.15); color: #93c5fd; border: 1px solid rgba(59, 130, 246, 0.35);">
            ${intel.series_telemetry.volumes.length} Volumes Discovered
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-series-backlog-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-series-backlog-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        ${typeof renderSeriesBacklogCard === "function" ? renderSeriesBacklogCard(intel.series_telemetry, p.asin) : ""}
      </div>
    </div>
    ` : ""}

    <!-- 1C. Reader Community Sentiment (Reddit & Goodreads) -->
    <div class="asin-collapsible-section" id="sec-reddit">
      <div class="asin-collapse-header border-orange" onclick="toggleAsinCard('sec-reddit')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="message-square" style="width: 15px; height: 15px; color: #ff5722;"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Reader Sentiment & Community Reception (Reddit + Goodreads)
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 69, 0, 0.15); color: #ff6b35; border: 1px solid rgba(255, 69, 0, 0.4);">
            ${(intel.reddit_intel && intel.reddit_intel.sentiment_score) || "Community Signals"}
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-reddit-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-reddit-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        ${typeof renderRedditIntelCard === "function" ? renderRedditIntelCard(intel.reddit_intel, intel.goodreads_intel) : ""}
      </div>
    </div>
  `;
}

window.renderAsinHeroSummary = renderAsinHeroSummary;
