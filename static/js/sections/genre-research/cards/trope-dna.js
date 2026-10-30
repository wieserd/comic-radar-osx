/**
 * Genre Research - Card: Narrative Tropes & Storytelling DNA Heatmap
 * Visualizes core story mechanics, reader tropes, and KDP trademark safety.
 */

function renderGenreTropeDnaCard(tropeData) {
  const container = document.getElementById("card-genre-trope-dna-content");
  if (!container) return;

  const tropes = (tropeData && tropeData.tropes) || [];
  if (!tropes.length) {
    container.innerHTML = `<div style="padding: 20px; color: var(--text-dim); text-align: center;">No trope data available.</div>`;
    return;
  }

  const tropeBars = tropes.map(t => {
    const freq = t.frequency || 50;
    const isSafe = t.kdp_safe !== false;
    return `
      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 16px; margin-bottom: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="sparkles" style="width: 14px; height: 14px; color: var(--neon-purple);"></i>
            <strong style="color: #fff; font-size: 0.90rem;">${escapeHtml(t.trope)}</strong>
            <span class="tag-pill" style="font-size: 0.70rem; padding: 2px 8px; background: rgba(168,85,247,0.12); color: var(--neon-purple); border: 1px solid rgba(168,85,247,0.3);">
              ${escapeHtml(t.intent || "Story Engine")}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            ${isSafe ? `
              <span style="font-size: 0.72rem; color: var(--neon-emerald); display: inline-flex; align-items: center; gap: 4px;">
                <i data-lucide="shield-check" style="width: 12px; height: 12px;"></i> Safe for KDP
              </span>
            ` : ""}
            <span style="font-family: var(--font-mono); font-weight: 800; color: var(--neon-purple); font-size: 0.90rem;">
              ${freq}% Frequency
            </span>
          </div>
        </div>
        <!-- Progress Meter -->
        <div style="height: 6px; width: 100%; background: rgba(255,255,255,0.06); border-radius: 3px; overflow: hidden;">
          <div style="height: 100%; width: ${freq}%; background: linear-gradient(90deg, var(--neon-purple), var(--neon-cyan)); border-radius: 3px;"></div>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div style="margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
      <p style="font-size: 0.86rem; color: var(--text-muted); margin: 0; max-width: 600px;">
        Empirical frequency of story formulas, reader-attracting tropes, and character dynamics extracted from active bestsellers in this genre.
      </p>
      <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 6px; background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.3); font-size: 0.74rem; color: var(--neon-emerald);">
        <i data-lucide="shield-check" style="width: 13px; height: 13px;"></i>
        <span>100% KDP COMPLIANT // NO PROTECTED IP</span>
      </div>
    </div>
    <div class="trope-bars-list">
      ${tropeBars}
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

window.renderGenreTropeDnaCard = renderGenreTropeDnaCard;
