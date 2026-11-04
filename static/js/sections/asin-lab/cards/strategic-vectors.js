/**
 * ASIN Intelligence Lab - Card: Strategic Attack Vectors & Vulnerabilities
 * Counter-engineering directives to exploit commercial, aesthetic, and pacing vulnerabilities.
 * All text strictly in English.
 */

function renderAsinStrategicVectorsCard(intel) {
  const vulns = intel.vulnerabilities || [];

  return `
    <div class="asin-collapsible-section" id="sec-vulns">
      <div class="asin-collapse-header border-amber" onclick="toggleAsinCard('sec-vulns')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="zap" style="width: 15px; height: 15px; color: var(--neon-amber);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Strategic Attack Vectors for Your Comic
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.3);">
            ${vulns.length || 6} Actionable Vectors
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-vulns-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-vulns-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">
            Six counter-engineering directives to exploit this bestseller's commercial, aesthetic, and pacing vulnerabilities:
          </p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
            ${vulns.map((v, idx) => {
              const isObj = typeof v === 'object' && v !== null;
              const title = isObj ? (v.title || `Vector ${idx + 1}`) : `Vector ${idx + 1}: ${v.split(':')[0] || 'Strategic Directive'}`;
              const badge = isObj ? (v.badge || 'ACTION VECTOR') : 'ACTION VECTOR';
              const icon = isObj ? (v.icon || 'zap') : 'zap';
              const text = isObj ? (v.text || '') : (v.includes(':') ? v.split(':').slice(1).join(':').trim() : v);

              return `
                <div class="strategy-card" style="border-left: 3px solid var(--neon-amber);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 6px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span class="nav-icon" style="color:var(--neon-amber); display:flex; align-items:center;"><i data-lucide="${icon}" style="width:16px; height:16px;"></i></span>
                      <span style="font-weight: 700; color: #fff; font-size: 0.95rem;">${escapeHtml(title)}</span>
                    </div>
                    <span class="strat-badge" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); border-color: rgba(255, 190, 11, 0.35);">${escapeHtml(badge)}</span>
                  </div>
                  <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55;">${formatMarkdown(text)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

window.renderAsinStrategicVectorsCard = renderAsinStrategicVectorsCard;
