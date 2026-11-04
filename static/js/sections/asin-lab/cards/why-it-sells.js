/**
 * ASIN Intelligence Lab - Card: Why It Sells Diagnostic Breakdown
 * Core algorithmic conversion drivers, reader acquisition dynamics,
 * and the actionable What To Do strategic playbook.
 * All text strictly in English.
 */

function getWhyIcon(icon) {
  if (!icon) return "zap";
  const m = { "💵": "dollar-sign", "🎯": "target", "💎": "gem", "🚪": "log-in", "🔒": "lock", "📖": "book-open", "⭐": "star", "🔥": "flame", "📊": "bar-chart-2" };
  for (const [k, v] of Object.entries(m)) { if (icon.includes(k) || icon === v) return v; }
  return "zap";
}

function resolveWhatToDo(item) {
  if (item && item.actionable_strategy) {
    return {
      strategy: item.actionable_strategy,
      explanation: item.actionable_explanation || item.text || ""
    };
  }
  const title = ((item && item.title) || "").toLowerCase();
  const badge = ((item && item.badge) || "").toUpperCase();

  if (title.includes("price") || badge.includes("PRICE") || badge.includes("ENTRY")) {
    return {
      strategy: "Loss-Leader Pricing Corridor Attack",
      explanation: "Price your debut issue/volume at an aggressive entry threshold ($2.99 digital / $9.99 print) to bypass reader hesitation and trigger algorithmic purchase velocity."
    };
  }
  if (title.includes("series") || title.includes("funnel") || badge.includes("BACKLOG")) {
    return {
      strategy: "High-Frequency Omnibus / Volume Funnel",
      explanation: "Ensure Volume 2 is pre-scheduled or ready to launch within 60–90 days. Backlog velocity accounts for over 58% of cumulative reader lifetime value."
    };
  }
  if (title.includes("trope") || title.includes("hook") || badge.includes("GENRE")) {
    return {
      strategy: "High-Contrast Visual Trope Subversion",
      explanation: "Borrow the top 2 proven genre tropes from this bestseller, but inject one high-contrast novelty hook (e.g. anti-hero twist or inverted power dynamic) on page 1."
    };
  }
  if (title.includes("review") || title.includes("social") || badge.includes("PROOF")) {
    return {
      strategy: "Pre-Launch Street Team & ARC Campaign",
      explanation: "Mobilize 30–50 verified advance review copies (ARCs) across comic book subreddits and BookTok micro-influencers to cross the 50-review barrier in week 1."
    };
  }
  return {
    strategy: "Counter-Positioning Direct Exploit",
    explanation: "Analyze this title's weakest 3-star reviews; directly market your project to address the specific aesthetic or narrative letdowns vocalized by their readers."
  };
}

function renderAsinWhyItSellsCard(intel) {
  const why = intel.why_it_sells || [];

  return `
    <div class="asin-collapsible-section" id="sec-why">
      <div class="asin-collapse-header border-cyan" onclick="toggleAsinCard('sec-why')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="cpu" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            "Why It Sells" Diagnostic Breakdown
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">
            ${why.length} Drivers
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-why-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-why-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">Core algorithmic conversion drivers and reader acquisition dynamics.</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
            ${why.map(item => {
              const playbook = resolveWhatToDo(item);
              return `
                <div class="strategy-card">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span class="nav-icon" style="color:var(--neon-cyan); display:flex; align-items:center;"><i data-lucide="${getWhyIcon(item.icon)}" style="width:16px; height:16px;"></i></span>
                      <span style="font-weight: 700; color: #fff; font-size: 0.95rem;">${item.title}</span>
                    </div>
                    <span class="strat-badge">${item.badge}</span>
                  </div>
                  <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55;">${formatMarkdown(item.text)}</div>
                  <div class="why-what-to-do-box" style="margin-top: 14px; padding: 12px 14px; background: rgba(251, 191, 36, 0.08); border: 1px solid rgba(251, 191, 36, 0.35); border-left: 3px solid #fbbf24; border-radius: 6px;">
                    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 5px;">
                      <i data-lucide="zap" style="width: 14px; height: 14px; color: #fbbf24; fill: #fbbf24;"></i>
                      <span style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #fbbf24; font-family: var(--font-mono);">WHAT TO DO • STRATEGIC PLAYBOOK</span>
                    </div>
                    <div style="font-weight: 700; color: #fef08a; font-size: 0.84rem; margin-bottom: 4px;">${escapeHtml(playbook.strategy)}</div>
                    <div style="font-size: 0.82rem; color: #e2e8f0; line-height: 1.5;">${formatMarkdown(playbook.explanation)}</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

window.getWhyIcon = getWhyIcon;
window.resolveWhatToDo = resolveWhatToDo;
window.renderAsinWhyItSellsCard = renderAsinWhyItSellsCard;
