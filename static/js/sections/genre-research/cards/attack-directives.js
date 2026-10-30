/**
 * Genre Research - Card: Strategic Attack Directives & Indie Exploit Gaps
 * Actionable directives, underserved reader niches, and vulnerable competitor targets.
 */

function renderGenreAttackDirectivesCard(attackData) {
  const container = document.getElementById("card-genre-attack-directives-content");
  if (!container) return;

  const directives = (attackData && attackData.directives) || [];
  const targets = (attackData && attackData.vulnerable_targets) || [];

  const directiveBoxes = directives.map(d => {
    return `
      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px 18px; margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 8px;">
          <strong style="color: #fff; font-size: 0.95rem; display: flex; align-items: center; gap: 8px;">
            <i data-lucide="target" style="width: 15px; height: 15px; color: var(--neon-pink);"></i>
            <span>${escapeHtml(d.pillar)}</span>
          </strong>
          <span class="tag-pill" style="background: rgba(244,63,94,0.12); color: var(--neon-pink); border: 1px solid rgba(244,63,94,0.3); font-size: 0.72rem;">
            ${escapeHtml(d.badge)}
          </span>
        </div>
        <p style="font-size: 0.86rem; color: var(--text-muted); margin: 0; line-height: 1.5;">
          ${escapeHtml(d.body)}
        </p>
      </div>
    `;
  }).join("");

  const targetRows = targets.length ? targets.map(t => {
    const asin = t.asin || "";
    const title = t.title || "Target";
    const author = t.author || "Unknown";
    const rank = t.rank ? `#${t.rank}` : "--";
    const reviews = t.reviews_count ? `${t.reviews_count} reviews` : "Low reviews";
    const reason = t.reason || "Vulnerable competitor with low social proof barrier.";

    return `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 8px; margin-bottom: 8px; gap: 12px; flex-wrap: wrap;">
        <div style="flex: 1; min-width: 240px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-family: var(--font-mono); font-weight: 800; color: var(--neon-pink); font-size: 0.88rem;">${rank}</span>
            <strong style="color: #fff; font-size: 0.88rem;">${escapeHtml(title)}</strong>
          </div>
          <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 2px;">
            By ${escapeHtml(author)} • <span style="color: var(--neon-amber); font-weight: 700;">${reviews}</span>
          </div>
          <div style="font-size: 0.76rem; color: var(--text-muted); margin-top: 4px;">
            ${escapeHtml(reason)}
          </div>
        </div>
        <button class="btn-cyber-outline" style="padding: 6px 14px; font-size: 0.76rem; display: flex; align-items: center; gap: 6px;" onclick="jumpToAsinLab('${asin}')">
          <i data-lucide="zap" style="width: 12px; height: 12px;"></i>
          <span>Deconstruct in ASIN Lab ↗</span>
        </button>
      </div>
    `;
  }).join("") : `
    <div style="padding: 16px; color: var(--text-dim); text-align: center; font-size: 0.82rem;">
      No vulnerable targets detected under 150 reviews currently.
    </div>
  `;

  container.innerHTML = `
    <!-- Strategic Directives -->
    <div style="margin-bottom: 20px;">
      <h4 style="font-size: 0.90rem; font-weight: 800; color: #fff; text-transform: uppercase; margin-bottom: 12px; letter-spacing: 0.05em;">
        Indie Exploitation Playbooks
      </h4>
      ${directiveBoxes}
    </div>

    <!-- Vulnerable Targets -->
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
        <h4 style="font-size: 0.90rem; font-weight: 800; color: #fff; text-transform: uppercase; margin: 0; letter-spacing: 0.05em;">
          Vulnerable Competitor Targets (< 180 Reviews in Top Ranks)
        </h4>
        <span style="font-size: 0.74rem; color: var(--text-dim);">
          Titles with high chart rank but weak social-proof defense
        </span>
      </div>
      ${targetRows}
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

window.renderGenreAttackDirectivesCard = renderGenreAttackDirectivesCard;
