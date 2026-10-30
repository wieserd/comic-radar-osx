/**
 * Industry News - Card: Emerging Demographic Waves & Genre Crossovers
 * Maps consumer demographic surges, cross-medium migrations, and niche growth.
 * Minimalist SOURCE link with hover tooltip.
 */

function renderDemographicWavesCard(waves) {
  const container = document.getElementById("sec-news-demographic-content");
  if (!container) return;

  const list = waves || [];
  if (!list.length) {
    container.innerHTML = `<div style="padding: 20px; color: var(--text-dim); text-align: center;">No demographic wave data available.</div>`;
    return;
  }

  const itemsHtml = list.map(w => {
    return `
      <div class="strategy-card">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; gap: 8px;">
          <span style="font-weight: 700; color: #fff; font-size: 0.95rem;">${escapeHtml(w.demographic)}</span>
          <span class="strat-badge">
            ${escapeHtml(w.growth_rate)}
          </span>
        </div>
        <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55; margin-bottom: 12px;">
          ${escapeHtml(w.insight)}
        </div>
        <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid var(--border-subtle); padding: 8px 12px; border-radius: 6px; margin-top: auto;">
          <strong style="color: #fff; font-size: 0.76rem; text-transform: uppercase;">Genres Unlocked:</strong>
          <span style="font-size: 0.82rem; color: var(--text-muted); margin-left: 4px;">${escapeHtml(w.genres_unlocked)}</span>
        </div>
        <div style="display: flex; justify-content: flex-end; align-items: center; margin-top: 10px; padding-top: 8px; border-top: 1px dotted var(--border-subtle);">
          <a href="${escapeHtml(w.source_url || '#')}" target="_blank" rel="noopener noreferrer" style="color: var(--neon-cyan); text-decoration: none; display: inline-flex; align-items: center; gap: 4px; font-weight: 700; font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase;" title="Source: ${escapeHtml(w.source_name || 'Industry Report')}">
            <span>SOURCE</span>
            <i data-lucide="external-link" style="width: 11px; height: 11px;"></i>
          </a>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">
      Shifts in readership age groups, female reader surges in graphic novels, webtoon reader conversion, and cross-genre migrations.
    </p>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
      ${itemsHtml}
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

window.renderDemographicWavesCard = renderDemographicWavesCard;
