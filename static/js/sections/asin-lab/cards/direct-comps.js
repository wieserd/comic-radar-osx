/**
 * ASIN Intelligence Lab - Card: Direct Market Comps & Niche Competitors
 * Displays top adjacent bestsellers sharing price points, format elasticity, and readership overlap.
 * All text strictly in English.
 */

function renderAsinDirectCompsCard(intel) {
  const comps = intel.comps || [];

  return `
    <div class="asin-collapsible-section" id="sec-comps">
      <div class="asin-collapse-header border-purple" onclick="toggleAsinCard('sec-comps')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="crosshair" style="width: 15px; height: 15px; color: var(--neon-purple);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Niche Competitors & Adjacent Bestsellers
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(168, 85, 247, 0.15); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.3);">
            ${comps.length} Bestsellers
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-comps-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-comps-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">Top direct competitors sharing price points, format elasticity, and readership overlap.</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
            ${comps.map(comp => `
              <div class="glass-panel" style="padding: 16px; display: flex; gap: 14px; align-items: center; background: rgba(0,0,0,0.35);">
                <img src="${comp.cover_url || ''}" alt="Cover" style="width: 52px; height: 75px; object-fit: cover; border-radius: 4px; box-shadow: 0 4px 10px rgba(0,0,0,0.5);">
                <div style="flex: 1; min-width: 0;">
                  <div style="font-size: 0.75rem; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 700;">${comp.rank} IN CATEGORY</div>
                  <div style="font-size: 0.92rem; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${comp.title}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;">by ${comp.author}</div>
                  <div style="font-size: 0.75rem; color: var(--neon-purple);">${comp.comp_reason}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

window.renderAsinDirectCompsCard = renderAsinDirectCompsCard;
