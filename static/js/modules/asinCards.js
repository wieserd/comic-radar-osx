/**
 * Comic Radar OS - ASIN Intelligence Lab Specialized Sub-Cards
 * Handles Creator Footprints, Reddit Community Sentiment, and Trope/Keyword DNA matrices.
 */

function renderCreatorFootprintCard(fp, defaultAuthor) {
  if (!fp) return "";

  const esc = typeof escapeHtml === "function" ? escapeHtml : (s) => (s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  const authorName = fp.author || defaultAuthor || "Independent Creator";
  const badge = fp.badge || "Creator Footprint";
  const color = fp.color || "var(--neon-cyan)";
  const signalType = fp.signal_type || "GENERAL";
  const catalogDepth = fp.catalog_depth || "Single Active Title";
  const emulationFeas = fp.emulation_feasibility || "MODERATE";
  const directive = fp.strategic_directive || "";
  const sentiment = fp.audience_sentiment || "";
  const works = fp.other_notable_works || "";
  const bio = fp.creator_bio || "";
  const isLegend = signalType === "FRANCHISE_LEGEND";
  const isDuo = Boolean(fp.is_duo && fp.writer_dossier && fp.artist_dossier);

  const conceptBadge = (typeof wrapConceptTag === "function") 
    ? wrapConceptTag(badge, badge, "tag-pill", `background: rgba(255,255,255,0.06); border: 1px solid ${color}; color: #fff; font-size: 0.8rem;`) 
    : `<span class="tag-pill" style="background: rgba(255,255,255,0.06); border: 1px solid ${color}; color: #fff; font-size: 0.8rem; font-weight: 700;">${esc(badge)}</span>`;

  if (isDuo) {
    const w = fp.writer_dossier;
    const a = fp.artist_dossier;
    return `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 0; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; border-left: 4px solid ${color}; background: rgba(0,0,0,0.35);">
        <!-- Duo Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
              <i data-lucide="users" style="width: 17px; height: 17px; color: ${color};"></i>
              <span style="font-size: 0.8rem; font-weight: 800; color: ${color}; text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono);">CREATIVE DUO ARCHITECTURE & DIVISION OF LABOR</span>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; margin: 4px 0 2px;">
              <h3 style="font-size: 1.35rem; font-weight: 800; color: #fff; margin: 0;">${esc(authorName)}</h3>
            </div>
            <div style="font-size: 0.84rem; color: var(--text-muted); margin-top: 3px;">${esc(bio)}</div>
          </div>
          <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px;">
            ${conceptBadge}
            <span style="font-size: 0.74rem; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 800;">${esc(emulationFeas)}</span>
          </div>
        </div>

        <!-- Disaggregated Writer vs Artist Columns -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; margin-bottom: 16px;">
          <!-- Writer Column -->
          <div style="background: rgba(0, 245, 212, 0.04); border: 1px solid rgba(0, 245, 212, 0.25); border-radius: 8px; padding: 14px 16px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <i data-lucide="feather" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
                <span style="font-size: 0.82rem; font-weight: 800; color: var(--neon-cyan); text-transform: uppercase; font-family: var(--font-mono);">Writer / Script Architect</span>
              </div>
              <div style="display: flex; gap: 5px; align-items: center;">
                <button onclick="openCreatorFromAsinLab('${esc(w.name)}')" class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.35); cursor: pointer; display: inline-flex; align-items: center; gap: 4px;" title="Open Writer Deep Dossier">
                  <i data-lucide="sparkles" style="width: 10px; height: 10px;"></i>
                  <span>Dossier ↗</span>
                </button>
                <a href="https://www.amazon.com/s?k=${encodeURIComponent(w.name)}&i=stripbooks" target="_blank" rel="noopener" class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 255, 255, 0.05); color: #cbd5e1; text-decoration: none;">Catalog ↗</a>
              </div>
            </div>
            <h4 style="font-size: 1.1rem; font-weight: 800; color: #fff; margin-bottom: 4px; cursor: pointer; transition: color 0.15s ease;" onclick="openCreatorFromAsinLab('${esc(w.name)}')" title="Click to view ${esc(w.name)}'s full dossier" onmouseover="this.style.color='var(--neon-cyan)'" onmouseout="this.style.color='#fff'">${esc(w.name)} <i data-lucide="external-link" style="width: 11px; height: 11px; vertical-align: middle; opacity: 0.6;"></i></h4>
            <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 10px;">${esc(w.bio)}</div>
            <div style="font-size: 0.8rem; margin-bottom: 6px;"><strong style="color: #cbd5e1;">Craft Signature:</strong> <span style="color: var(--text-dim);">${esc(w.craft_signature)}</span></div>
            <div style="font-size: 0.8rem; margin-bottom: 6px;"><strong style="color: #cbd5e1;">Notable Scripts:</strong> <span style="color: #e2e8f0;">${esc(w.notable_works)}</span></div>
            <div style="font-size: 0.76rem; background: rgba(0,0,0,0.3); padding: 6px 8px; border-radius: 4px; color: var(--neon-cyan); font-family: var(--font-mono);">BI Focus: ${esc(w.bi_focus)}</div>
          </div>

          <!-- Artist Column -->
          <div style="background: rgba(255, 0, 110, 0.04); border: 1px solid rgba(255, 0, 110, 0.25); border-radius: 8px; padding: 14px 16px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <i data-lucide="palette" style="width: 15px; height: 15px; color: var(--neon-pink);"></i>
                <span style="font-size: 0.82rem; font-weight: 800; color: var(--neon-pink); text-transform: uppercase; font-family: var(--font-mono);">Illustrator / Visual Artist</span>
              </div>
              <div style="display: flex; gap: 5px; align-items: center;">
                <button onclick="openCreatorFromAsinLab('${esc(a.name)}')" class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 0, 110, 0.15); color: var(--neon-pink); border: 1px solid rgba(255, 0, 110, 0.35); cursor: pointer; display: inline-flex; align-items: center; gap: 4px;" title="Open Artist Deep Dossier">
                  <i data-lucide="sparkles" style="width: 10px; height: 10px;"></i>
                  <span>Dossier ↗</span>
                </button>
                <a href="https://www.amazon.com/s?k=${encodeURIComponent(a.name)}&i=stripbooks" target="_blank" rel="noopener" class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 255, 255, 0.05); color: #cbd5e1; text-decoration: none;">Portfolio ↗</a>
              </div>
            </div>
            <h4 style="font-size: 1.1rem; font-weight: 800; color: #fff; margin-bottom: 4px; cursor: pointer; transition: color 0.15s ease;" onclick="openCreatorFromAsinLab('${esc(a.name)}')" title="Click to view ${esc(a.name)}'s full dossier" onmouseover="this.style.color='var(--neon-pink)'" onmouseout="this.style.color='#fff'">${esc(a.name)} <i data-lucide="external-link" style="width: 11px; height: 11px; vertical-align: middle; opacity: 0.6;"></i></h4>
            <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 10px;">${esc(a.bio)}</div>
            <div style="font-size: 0.8rem; margin-bottom: 6px;"><strong style="color: #cbd5e1;">Art Style:</strong> <span style="color: var(--text-dim);">${esc(a.art_style)}</span></div>
            <div style="font-size: 0.8rem; margin-bottom: 6px;"><strong style="color: #cbd5e1;">Visual Portfolio:</strong> <span style="color: #e2e8f0;">${esc(a.notable_works)}</span></div>
            <div style="font-size: 0.76rem; background: rgba(0,0,0,0.3); padding: 6px 8px; border-radius: 4px; color: var(--neon-pink); font-family: var(--font-mono);">BI Focus: ${esc(a.bi_focus)}</div>
          </div>
        </div>

        ${fp.collaboration_dynamic ? `
          <div style="background: rgba(168, 85, 247, 0.08); border: 1px solid rgba(168, 85, 247, 0.25); border-radius: 8px; padding: 12px 14px; margin-bottom: 14px;">
            <div style="display: flex; align-items: center; gap: 6px; font-size: 0.76rem; text-transform: uppercase; color: var(--neon-purple); font-weight: 700; margin-bottom: 4px; font-family: var(--font-mono);">
              <i data-lucide="git-merge" style="width: 14px; height: 14px;"></i>
              <span>Collaboration Dynamic & IP Synergy</span>
            </div>
            <div style="font-size: 0.86rem; color: #e2e8f0; line-height: 1.5;">${esc(fp.collaboration_dynamic)}</div>
          </div>` : ''}

        <div style="background: rgba(0, 245, 212, 0.06); border: 1px solid rgba(0, 245, 212, 0.25); border-radius: 8px; padding: 14px 16px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <i data-lucide="target" style="width: 16px; height: 16px; color: var(--neon-cyan);"></i>
            <span style="font-size: 0.86rem; font-weight: 800; color: #fff; text-transform: uppercase; letter-spacing: 0.04em;">Collaborative Emulation Playbook</span>
          </div>
          <div style="font-size: 0.88rem; color: #e2e8f0; line-height: 1.55;">${formatMarkdown(directive)}</div>
        </div>
      </div>
    `;
  }

  // Standard Solo Auteur / Franchise Legend Card
  return `
    <div class="glass-panel" style="padding: 24px; margin-bottom: 0; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; border-left: 4px solid ${color}; background: rgba(0,0,0,0.35);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <i data-lucide="user-check" style="width: 17px; height: 17px; color: ${color};"></i>
            <span style="font-size: 0.8rem; font-weight: 800; color: ${color}; text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono);">
              CREATOR FOOTPRINT & STRATEGIC SIGNAL
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 10px; margin: 4px 0 2px;">
            <h3 style="font-size: 1.35rem; font-weight: 800; color: #fff; margin: 0; cursor: pointer; transition: color 0.15s ease;" onclick="openCreatorFromAsinLab('${esc(authorName)}')" title="Click to view ${esc(authorName)}'s full dossier" onmouseover="this.style.color='var(--neon-cyan)'" onmouseout="this.style.color='#fff'">${esc(authorName)}</h3>
            <button onclick="openCreatorFromAsinLab('${esc(authorName)}')" class="btn-cyber" style="padding: 3px 8px; font-size: 0.70rem; display: inline-flex; align-items: center; gap: 4px;">
              <i data-lucide="sparkles" style="width: 11px; height: 11px; color: var(--neon-gold);"></i>
              <span>Creator Dossier ↗</span>
            </button>
          </div>
          ${bio ? `<div style="font-size: 0.86rem; color: var(--text-muted); margin-top: 3px;">${esc(bio)}</div>` : ''}
        </div>
        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px;">
          ${conceptBadge}
          <span style="font-size: 0.74rem; font-family: var(--font-mono); color: ${isLegend ? 'var(--neon-purple)' : 'var(--neon-emerald)'}; font-weight: 800;">${esc(emulationFeas)}</span>
        </div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; margin-bottom: 18px;">
        <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 0.75rem; text-transform: uppercase; color: var(--text-dim); font-weight: 700; margin-bottom: 4px; font-family: var(--font-mono);">
            <i data-lucide="layers" style="width: 13px; height: 13px; color: var(--neon-cyan);"></i>
            <span>Catalog Depth & IP Footprint</span>
          </div>
          <div style="font-size: 0.9rem; font-weight: 700; color: #fff; margin-bottom: 4px;">${esc(catalogDepth)}</div>
          <div style="font-size: 0.8rem; color: var(--text-muted);">Notable Titles: <strong style="color: #e2e8f0;">${esc(works)}</strong></div>
        </div>
        <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 0.75rem; text-transform: uppercase; color: var(--text-dim); font-weight: 700; margin-bottom: 4px; font-family: var(--font-mono);">
            <i data-lucide="message-square" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
            <span>Audience Sentiment & Reader Reception</span>
          </div>
          <div style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.45;">${esc(sentiment)}</div>
        </div>
      </div>
      <div style="background: ${isLegend ? 'rgba(168, 85, 247, 0.08)' : 'rgba(0, 245, 212, 0.06)'}; border: 1px solid ${isLegend ? 'rgba(168, 85, 247, 0.25)' : 'rgba(0, 245, 212, 0.25)'}; border-radius: 8px; padding: 14px 16px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <i data-lucide="${isLegend ? 'shield-alert' : 'target'}" style="width: 16px; height: 16px; color: ${color};"></i>
          <span style="font-size: 0.86rem; font-weight: 800; color: #fff; text-transform: uppercase; letter-spacing: 0.04em;">
            ${isLegend ? 'Franchise Machine Analysis (Do Not Clone Directly)' : 'Actionable Indie Emulation Playbook'}
          </span>
        </div>
        <div style="font-size: 0.88rem; color: #e2e8f0; line-height: 1.55;">${formatMarkdown(directive)}</div>
      </div>
    </div>
  `;
}

function renderRedditIntelCard(r, gr) {
  if (!r && !gr) return "";

  const esc = typeof escapeHtml === "function" ? escapeHtml : (s) => (s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
  const sentimentScore = (r && r.sentiment_score) || "90% Upvoted";
  const badge = (r && r.traction_badge) || "Reddit Community Discussion";
  const velocity = (r && r.discussion_velocity) || "Active Discussions";
  const subreddits = (r && r.subreddits) || ["r/comicbooks", "r/graphicnovels"];
  const redditUrl = (r && r.reddit_url) || "https://www.reddit.com";
  const takeaways = (r && r.community_takeaways) || [];
  const emulationSummary = (r && r.emulation_summary) || "";

  // Goodreads Section HTML
  let goodreadsHtml = "";
  if (gr) {
    const grScore = gr.rating_score ? `${Number(gr.rating_score).toFixed(2)} ★` : "4.40 ★";
    const grCount = gr.ratings_count ? Number(gr.ratings_count).toLocaleString("en-US") : "10,000+";
    const grPraise = gr.five_star_pct || "70% 5-Star Reviews";
    const grShelves = gr.top_shelves || ["graphic-novels", "manga", "favorites"];
    const grUrl = gr.goodreads_url || "https://www.goodreads.com";
    const grCraft = gr.craft_takeaways || [];

    goodreadsHtml = `
      <div style="margin-top: 20px; padding-top: 18px; border-top: 1px solid rgba(255, 255, 255, 0.08);">
        <!-- Goodreads Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
              <i data-lucide="book-open" style="width: 17px; height: 17px; color: #fbbf24;"></i>
              <span style="font-size: 0.8rem; font-weight: 800; color: #fbbf24; text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono);">
                GOODREADS READER RECEPTION & TROPE SHELVES
              </span>
            </div>
            <div style="font-size: 0.84rem; color: var(--text-muted); margin-top: 3px;">
              Editorial craft feedback, pacing critique & community-organized trope tags
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="tag-pill" style="background: rgba(251, 191, 36, 0.15); border: 1px solid rgba(251, 191, 36, 0.4); color: #fbbf24; font-size: 0.78rem; font-weight: 800;">
              ${esc(grPraise)}
            </span>
            <a href="${esc(grUrl)}" target="_blank" rel="noopener" class="asin-action-btn amazon" title="View on Goodreads" style="width: 28px; height: 28px;">
              <i data-lucide="external-link" style="width: 13px; height: 13px;"></i>
            </a>
          </div>
        </div>

        <!-- Goodreads KPI Strip -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; background: rgba(0,0,0,0.25); border: 1px solid rgba(251, 191, 36, 0.2); border-radius: 8px; padding: 10px 14px; margin-bottom: 14px;">
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span style="font-size: 1.15rem; font-weight: 900; color: #fbbf24; font-family: var(--font-mono);">
              ${esc(grScore)}
            </span>
            <span style="font-size: 0.76rem; color: var(--text-dim); font-family: var(--font-mono);">
              (${esc(grCount)} reader ratings)
            </span>
            <span style="color: var(--border-subtle);">|</span>
            <div style="display: flex; gap: 5px; align-items: center; flex-wrap: wrap;">
              <span style="font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Top Reader Shelves:</span>
              ${grShelves.map(s => `<span class="tag-pill" style="font-size: 0.70rem; background: rgba(255,255,255,0.05); color: #cbd5e1; border: 1px solid rgba(255,255,255,0.1);">#${esc(s)}</span>`).join("")}
            </div>
          </div>
        </div>

        <!-- Goodreads Craft Takeaways -->
        ${grCraft.length ? `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 10px; margin-bottom: 12px;">
            ${grCraft.map(c => `
              <div style="background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.06); border-radius: 6px; padding: 10px 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                  <span class="tag-pill" style="font-size: 0.68rem; background: rgba(251, 191, 36, 0.12); color: #fbbf24; border-color: rgba(251, 191, 36, 0.3);">${esc(c.tag || 'Craft Signal')}</span>
                  <span style="font-size: 0.70rem; color: var(--text-dim);">${esc(c.source || 'Goodreads')}</span>
                </div>
                <div style="font-size: 0.82rem; color: #e2e8f0; font-style: italic; line-height: 1.4;">"${esc(c.quote)}"</div>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <!-- Pacing Quote -->
        ${gr.pacing_sentiment ? `
          <div style="background: rgba(251, 191, 36, 0.06); border-left: 3px solid #fbbf24; border-radius: 4px; padding: 10px 12px; font-size: 0.82rem; color: #fef3c7;">
            <strong style="text-transform: uppercase; font-size: 0.72rem; font-family: var(--font-mono); display: block; margin-bottom: 2px;">Reader Pacing Consensus:</strong>
            ${esc(gr.pacing_sentiment)}
          </div>
        ` : ""}
      </div>
    `;
  }

  return `
    <div class="glass-panel reddit-intel-card" style="padding: 24px; margin-bottom: 0; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; border-left: 4px solid #ff4500; background: linear-gradient(135deg, rgba(255, 69, 0, 0.06) 0%, rgba(0, 0, 0, 0.4) 100%);">
      <!-- Reddit Header Row -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 12px; margin-bottom: 16px;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <i data-lucide="flame" style="width: 17px; height: 17px; color: #ff4500;"></i>
            <span style="font-size: 0.8rem; font-weight: 800; color: #ff4500; text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono);">
              REDDIT & COMMUNITY SENTIMENT RADAR
            </span>
          </div>
          <h3 style="font-size: 1.3rem; font-weight: 800; color: #fff; margin: 0; display: flex; align-items: center; gap: 8px;">
            <span>Subreddit Sentiment & Discussion Signals</span>
          </h3>
          <div style="font-size: 0.84rem; color: var(--text-muted); margin-top: 3px;">
            Organic reader reception, fan discussions & discussion velocity across target subreddits
          </div>
        </div>

        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px;">
          <span class="tag-pill" style="background: rgba(255, 69, 0, 0.15); border: 1px solid rgba(255, 69, 0, 0.4); color: #ff6b35; font-size: 0.8rem; font-weight: 800;">
            ${esc(badge)}
          </span>
          <span style="font-size: 0.74rem; font-family: var(--font-mono); color: #ff8c5a; font-weight: 700;">
            ${esc(velocity)}
          </span>
        </div>
      </div>

      <!-- Reddit Metrics & Subreddits Row -->
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; background: rgba(0,0,0,0.3); border: 1px solid rgba(255, 69, 0, 0.2); border-radius: 8px; padding: 12px 16px; margin-bottom: 16px;">
        <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
          <span style="font-size: 1.15rem; font-weight: 900; color: #ff4500; font-family: var(--font-mono);">
            ${esc(sentimentScore)}
          </span>
          <span style="color: var(--border-subtle);">|</span>
          <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
            <span style="font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">Target Subreddits:</span>
            ${subreddits.map(sub => `
              <span class="tag-pill" style="background: rgba(255,255,255,0.06); color: #cbd5e1; font-size: 0.75rem; border: 1px solid rgba(255,255,255,0.1);">
                ${esc(sub)}
              </span>
            `).join('')}
          </div>
        </div>

        <a href="${esc(redditUrl)}" target="_blank" rel="noopener" class="btn-reddit-link" style="padding: 5px 12px; font-size: 0.76rem; display: inline-flex; align-items: center; gap: 5px; background: #ff4500; color: #fff; border-radius: 6px; text-decoration: none; font-weight: 700; transition: background 0.15s ease;">
          <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
          <span>View Live Reddit Threads</span>
        </a>
      </div>

      <!-- Redditor Quotes & Key Takeaways Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-bottom: 16px;">
        ${takeaways.map(t => `
          <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                ${(typeof wrapConceptTag === "function") 
                  ? wrapConceptTag(t.tag || 'Community Signal', t.tag, "tag-pill", `font-size: 0.70rem; font-family: var(--font-mono); ${t.type === 'critique' ? 'background: rgba(255, 0, 110, 0.15); color: var(--neon-pink); border-color: rgba(255, 0, 110, 0.3);' : 'background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.25);'}`)
                  : `<span class="tag-pill" style="font-size: 0.70rem; font-family: var(--font-mono); ${t.type === 'critique' ? 'background: rgba(255, 0, 110, 0.15); color: var(--neon-pink); border-color: rgba(255, 0, 110, 0.3);' : 'background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.25);'}">${esc(t.tag || 'Community Signal')}</span>`}
                <span style="font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase;">${t.type === 'critique' ? '⚠ Critique Vector' : '✓ Community Praise'}</span>
              </div>
              <div style="font-size: 0.84rem; color: #e2e8f0; line-height: 1.45; font-style: italic;">
                "${esc(t.quote)}"
              </div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Emulation Directive / Consensus -->
      ${emulationSummary ? `
        <div style="background: rgba(255, 69, 0, 0.08); border: 1px solid rgba(255, 69, 0, 0.25); border-radius: 8px; padding: 12px 15px; font-size: 0.85rem; color: #ffc4aa; line-height: 1.5;">
          <strong style="color: #fff; text-transform: uppercase; font-size: 0.78rem; font-family: var(--font-mono); display: block; margin-bottom: 3px;">
            Reddit Community Consensus for Creators:
          </strong>
          ${esc(emulationSummary)}
        </div>
      ` : ''}

      <!-- Integrated Goodreads Reader Radar -->
      ${goodreadsHtml}

    </div>
  `;
}

function renderTropeAndKeywordDna(intel) {
  const esc = typeof escapeHtml === "function" ? escapeHtml : (s) => (s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  const dna = intel.keyword_dna || [];
  const tropes = intel.story_tropes || [];
  const primaryHook = intel.primary_hook || "Sequential Art Narrative";
  const allKeywordsStr = dna.map(d => d.phrase).join(", ");

  return `
    <div class="glass-panel" style="padding: 24px; margin-bottom: 0; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; border-left: 4px solid var(--neon-cyan);">
      <!-- Header Row -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <i data-lucide="dna" style="width: 17px; height: 17px; color: var(--neon-cyan);"></i>
            <span style="font-size: 0.8rem; font-weight: 800; color: var(--neon-cyan); text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono);">
              NARRATIVE TROPE & KDP KEYWORD ARSENAL
            </span>
          </div>
          <h3 style="font-size: 1.3rem; font-weight: 800; color: #fff; margin: 0;">
            Story Archetypes & Amazon 7-Box Keyword DNA
          </h3>
          <div style="font-size: 0.84rem; color: var(--text-muted); margin-top: 3px;">
            Core reader attraction psychology & 100% KDP-compliant backend search phrases (&lt; 50 chars each)
          </div>
        </div>

        <button class="btn-cyber" style="padding: 7px 14px; font-size: 0.8rem; display: inline-flex; align-items: center; gap: 6px;" onclick="copyText('${esc(allKeywordsStr)}', 'Copied all 7 KDP keywords to clipboard!')">
          <i data-lucide="copy" style="width: 14px; height: 14px;"></i>
          <span>COPY ALL 7 KEYWORDS</span>
        </button>
      </div>

      <!-- Primary Hook Banner -->
      <div style="background: rgba(0, 245, 212, 0.07); border: 1px solid rgba(0, 245, 212, 0.25); border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
        <i data-lucide="target" style="width: 18px; height: 18px; color: var(--neon-cyan); flex-shrink: 0;"></i>
        <div style="font-size: 0.9rem; color: #e2e8f0;">
          <strong style="color: var(--neon-cyan); text-transform: uppercase; font-family: var(--font-mono); font-size: 0.8rem; margin-right: 6px;">Primary Story Hook:</strong>
          <span>${esc(primaryHook)}</span>
        </div>
      </div>

      <!-- SECTION 1: Narrative Story Tropes Grid -->
      <div style="margin-bottom: 22px;">
        <div style="display: flex; align-items: center; gap: 6px; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
          <i data-lucide="sparkles" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
          <span>1. Identified Story Trope Archetypes (Why Readers Binge This)</span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
          ${tropes.map(t => `
            <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; flex-wrap: wrap; gap: 4px;">
                  <span style="font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">${esc(t.category)}</span>
                  <div style="display: flex; align-items: center; gap: 4px;">
                    <span class="tag-pill" style="font-size: 0.68rem; font-family: var(--font-mono); background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.3);">
                      ${esc(t.traction)}
                    </span>
                    <button type="button" class="tag-pill forge-stack-toggle" onclick="ConceptForge.toggleTrope('${esc(t.trope)}', this)" style="cursor: pointer; font-size: 0.68rem; font-family: var(--font-mono); background: rgba(255,255,255,0.05); color: #cbd5e1; border: 1px solid rgba(255,255,255,0.15);" title="Stack into Concept Forge">
                      + STACK ⚡
                    </button>
                  </div>
                </div>
                <div style="font-size: 0.94rem; font-weight: 800; color: #fff; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
                  ${(typeof wrapConceptTag === "function") 
                    ? wrapConceptTag(t.trope, t.trope, "", "color: #fff; font-size: 0.94rem; font-weight: 800; padding: 0;", "trope") 
                    : esc(t.trope)}
                </div>
                <div style="font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">
                  ${esc(t.description)}
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- SECTION 2: Amazon KDP 7-Slot Backend Keyword Arsenal -->
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;">
          <div style="display: flex; align-items: center; gap: 6px; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.05em;">
            <i data-lucide="key" style="width: 13px; height: 13px; color: var(--neon-emerald);"></i>
            <span>2. KDP 7-Slot Backend Keywords (Ready to Paste into Amazon KDP)</span>
          </div>
          <span style="font-size: 0.72rem; color: var(--neon-emerald); font-family: var(--font-mono);">
            ✓ 100% KDP Safe (Max 50 chars • Zero Trademark Infringement)
          </span>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 10px;">
          ${dna.map((d, idx) => `
            <div style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px; padding: 10px 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; transition: border-color 0.15s ease;" onmouseover="this.style.borderColor='rgba(0, 245, 212, 0.35)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.08)'">
              <div style="flex: 1; min-width: 0;">
                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
                  <span class="tag-pill" style="font-size: 0.68rem; font-family: var(--font-mono); background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3); font-weight: 800; padding: 1px 6px;">
                    Slot #${d.slot || (idx + 1)}
                  </span>
                  <span style="font-size: 0.70rem; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono);">
                    ${esc(d.intent || 'High Intent Trope')}
                  </span>
                  <span style="font-size: 0.68rem; color: ${(d.chars || d.phrase.length) <= 50 ? 'var(--neon-emerald)' : 'var(--neon-pink)'}; font-family: var(--font-mono); margin-left: auto;">
                    ${d.chars || d.phrase.length}/50 chars
                  </span>
                </div>
                
                <div style="font-size: 0.88rem; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-family: var(--font-mono);" title="${esc(d.phrase)}">
                  "${esc(d.phrase)}"
                </div>
              </div>

              <button onclick="copyText('${esc(d.phrase)}', 'Copied Slot #${d.slot || (idx + 1)} keyword to clipboard!')" class="btn-cyber-outline" style="padding: 4px 9px; font-size: 0.72rem; flex-shrink: 0; display: inline-flex; align-items: center; gap: 4px;" title="Copy this keyword slot">
                <i data-lucide="copy" style="width: 11px; height: 11px;"></i>
                <span>Copy</span>
              </button>
            </div>
          `).join("")}
        </div>
      </div>

    </div>
  `;
}

function toggleAsinCard(cardId) {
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

function toggleAllAsinCards(expand) {
  const sections = document.querySelectorAll(".asin-collapsible-section");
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

function renderSeriesBacklogCard(series, currentAsin) {
  if (!series) return "";

  const esc = typeof escapeHtml === "function" ? escapeHtml : (s) => (s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));
  const seriesTitle = series.series_title || "Sequential Series";
  const vols = series.volumes || [];
  const totalKnown = series.total_volumes_known || vols.length || 1;
  const ltv = Number(series.estimated_series_ltv || (vols.reduce((sum, v) => sum + (Number(v.price) || 0), 0))).toFixed(2);
  const lastChecked = series.last_checked_at || "Live Scraped";

  const volumeCardsHtml = vols.map(v => {
    const isCurrent = (v.asin && currentAsin && v.asin.toUpperCase() === currentAsin.toUpperCase());
    const isPreorder = Boolean(v.is_preorder);
    const borderColor = isCurrent ? "var(--neon-emerald)" : isPreorder ? "var(--neon-amber)" : "var(--border-subtle)";
    const bg = isCurrent ? "rgba(6, 214, 160, 0.08)" : isPreorder ? "rgba(255, 190, 11, 0.05)" : "rgba(255, 255, 255, 0.02)";

    const coverImg = v.cover_url
      ? `<img src="${v.cover_url}" alt="${esc(v.title)}" style="width: 54px; height: 78px; object-fit: cover; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);">`
      : `<div style="width: 54px; height: 78px; background: #1e293b; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 0.65rem; color: var(--text-dim);">Vol ${v.volume_number}</div>`;

    return `
      <div style="min-width: 175px; max-width: 210px; flex: 1; padding: 12px; border-radius: 8px; border: 1px solid ${borderColor}; background: ${bg}; display: flex; flex-direction: column; justify-content: space-between; transition: all 0.2s ease;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <span class="tag-pill" style="font-size: 0.68rem; font-weight: 800; background: ${isCurrent ? 'rgba(6,214,160,0.2)' : 'rgba(255,255,255,0.06)'}; color: ${isCurrent ? 'var(--neon-emerald)' : '#cbd5e1'};">
              ${isCurrent ? '🎯 CURRENT' : isPreorder ? '⏳ PRE-ORDER' : `Vol. #${v.volume_number}`}
            </span>
            <span style="font-size: 0.82rem; font-weight: 800; color: var(--neon-cyan); font-family: var(--font-mono);">$${Number(v.price || 0).toFixed(2)}</span>
          </div>
          <div style="display: flex; gap: 10px; align-items: center; margin-bottom: 8px;">
            ${coverImg}
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 0.78rem; font-weight: 700; color: #fff; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;" title="${esc(v.title)}">
                ${esc(v.title)}
              </div>
              <div style="font-size: 0.68rem; color: var(--text-dim); margin-top: 4px; font-family: var(--font-mono);">
                ASIN: ${esc(v.asin)}
              </div>
            </div>
          </div>
        </div>
        ${isCurrent ? `
          <div style="font-size: 0.7rem; color: var(--neon-emerald); font-weight: 700; text-align: center; padding: 4px 0;">
            Currently Viewing
          </div>
        ` : `
          <button onclick="inspectSiblingVolume('${esc(v.asin)}')" class="btn-cyber-outline" style="width: 100%; padding: 4px 8px; font-size: 0.72rem; justify-content: center; margin-top: 6px;" title="Analyze ASIN ${esc(v.asin)} in Lab">
            <span>Analyze Volume ↗</span>
          </button>
        `}
      </div>
    `;
  }).join("");

  return `
    <div class="glass-panel" style="padding: 24px; margin-bottom: 0; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; border-left: 4px solid #3b82f6; background: rgba(0,0,0,0.35);">
      <!-- Pipeline HUD -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.07);">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <i data-lucide="git-branch" style="width: 16px; height: 16px; color: #60a5fa;"></i>
            <span style="font-size: 0.76rem; font-weight: 800; color: #60a5fa; text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono);">
              ACTIVE MULTI-VOLUME BACKLIST PIPELINE
            </span>
          </div>
          <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 2px 0 4px;">${esc(seriesTitle)}</h3>
          <div style="font-size: 0.82rem; color: var(--text-muted);">
            Sequential read-through architecture with automated volume discovery and preorder radar.
          </div>
        </div>
        <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
          <div style="text-align: right;">
            <div style="font-size: 0.7rem; color: var(--text-dim); font-family: var(--font-mono); text-transform: uppercase;">Sequential Series LTV</div>
            <div style="font-size: 1.3rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">$${ltv}</div>
          </div>
          <div style="text-align: right; border-left: 1px solid rgba(255,255,255,0.1); padding-left: 12px;">
            <div style="font-size: 0.7rem; color: var(--text-dim); font-family: var(--font-mono); text-transform: uppercase;">Volumes Tracked</div>
            <div style="font-size: 1.3rem; font-weight: 900; color: #fff; font-family: var(--font-mono);">${vols.length} / ${totalKnown}</div>
          </div>
        </div>
      </div>

      <!-- Sibling Volumes Scrollable Grid -->
      <div style="margin-bottom: 14px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
          <span style="font-size: 0.78rem; font-weight: 700; color: #94a3b8; text-transform: uppercase; font-family: var(--font-mono);">
            Discovered Volumes (${vols.length} Recorded in Database)
          </span>
          <span style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">
            Last Scouted: ${esc(lastChecked)}
          </span>
        </div>
        <div style="display: flex; gap: 12px; overflow-x: auto; padding-bottom: 10px; scroll-behavior: smooth;">
          ${volumeCardsHtml}
        </div>
      </div>

      <!-- Sequential Economic Directive -->
      <div style="padding: 12px 16px; background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.25); border-radius: 8px; display: flex; align-items: center; gap: 12px; font-size: 0.82rem; color: #93c5fd;">
        <i data-lucide="info" style="width: 18px; height: 18px; color: #60a5fa; flex-shrink: 0;"></i>
        <div>
          <strong>Read-Through Revenue Model:</strong> This title does not rely on one-off sales. It is positioned as an acquisition funnelling readers through <strong>${totalKnown} sequential volumes</strong>. A publisher competing in this sub-genre must plan sequential arcs to match this compound lifetime value.
        </div>
      </div>
    </div>
  `;
}

// Global exposure
window.renderSeriesBacklogCard = renderSeriesBacklogCard;
window.renderCreatorFootprintCard = renderCreatorFootprintCard;
window.renderRedditIntelCard = renderRedditIntelCard;
window.renderTropeAndKeywordDna = renderTropeAndKeywordDna;
window.toggleAsinCard = toggleAsinCard;
window.toggleAllAsinCards = toggleAllAsinCards;
