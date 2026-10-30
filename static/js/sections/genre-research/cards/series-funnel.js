/**
 * Genre Research - Card: Series Funnel & Volume 1 Hook Dynamics
 * Analyzes reader continuation rates, volume onramps, and backlist retention.
 */

function renderGenreSeriesFunnelCard(funnelData) {
  const container = document.getElementById("card-genre-series-funnel-content");
  if (!container) return;

  const f = funnelData || {
    vol1_share: 46,
    continuation_rate: 78,
    standalone_share: 8,
    onramp_directive: "Price Volume 1 as a loss-leader onramp; price Volumes 2+ higher to capture backlist series binge yield."
  };

  container.innerHTML = `
    <!-- Top 3 Funnel Telemetry Boxes -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
      <div class="sim-stat-box" style="margin-bottom: 0;">
        <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">
          Volume 1 Reader Onramp Share
        </div>
        <div style="font-size: 2.0rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono); margin: 4px 0;">
          ${f.vol1_share}%
        </div>
        <div style="font-size: 0.76rem; color: var(--text-dim);">
          Share of charting titles introducing a series
        </div>
      </div>

      <div class="sim-stat-box" style="margin-bottom: 0; border-color: rgba(251,191,36,0.3); background: rgba(251,191,36,0.06);">
        <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--neon-gold); font-weight: 700;">
          Series Continuation Rate
        </div>
        <div style="font-size: 2.0rem; font-weight: 900; color: var(--neon-gold); font-family: var(--font-mono); margin: 4px 0;">
          ${f.continuation_rate}%
        </div>
        <div style="font-size: 0.76rem; color: var(--text-dim);">
          Readers who purchase Volume 2 after finishing Volume 1
        </div>
      </div>

      <div class="sim-stat-box purple" style="margin-bottom: 0;">
        <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">
          Standalone Graphic Novel Share
        </div>
        <div style="font-size: 2.0rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono); margin: 4px 0;">
          ${f.standalone_share}%
        </div>
        <div style="font-size: 0.76rem; color: var(--text-dim);">
          Single-volume self-contained stories
        </div>
      </div>
    </div>

    <!-- Funnel Strategic Directive Box -->
    <div style="background: rgba(0,0,0,0.3); border-left: 4px solid var(--neon-gold); border-radius: 0 8px 8px 0; padding: 16px 20px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
        <i data-lucide="compass" style="width: 16px; height: 16px; color: var(--neon-gold);"></i>
        <strong style="color: #fff; font-size: 0.90rem;">Strategic Funnel Directive for Indie Creators:</strong>
      </div>
      <p style="font-size: 0.86rem; color: var(--text-muted); margin: 0; line-height: 1.5;">
        ${escapeHtml(f.onramp_directive)}
      </p>
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

window.renderGenreSeriesFunnelCard = renderGenreSeriesFunnelCard;
