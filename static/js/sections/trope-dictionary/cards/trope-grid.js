/**
 * Trope Dictionary - Results grid (trope cards, same visual language as the ASIN Lab trope grid).
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const jsArg = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  function tropeCard(t) {
    const freq = Math.max(0, Math.min(100, Number(t.frequency_score) || 0));
    const discovered = t.source === "discovered";
    const inStack = window.ConceptForge && typeof window.ConceptForge.isInStack === "function" ? window.ConceptForge.isInStack(t.slug) : false;
    const stackBtn = `
      <button type="button" class="tag-pill forge-stack-toggle ${inStack ? 'in-stack' : ''}" 
              data-trope-slug="${esc(t.slug)}"
              onclick="event.stopPropagation(); ConceptForge.toggleTrope('${esc(jsArg(t.slug))}', this)" 
              style="font-size: 0.68rem; font-family: var(--font-mono); cursor: pointer; padding: 2px 7px; border: 1px solid ${inStack ? 'var(--neon-gold)' : 'rgba(255,255,255,0.15)'}; background: ${inStack ? 'rgba(255,190,11,0.22)' : 'rgba(255,255,255,0.05)'}; color: ${inStack ? 'var(--neon-gold)' : '#cbd5e1'}; font-weight: 700;" 
              title="${inStack ? 'In Active Concept Stack — click to remove' : 'Add to Concept Stack ⚡'}">
        <i data-lucide="${inStack ? 'check' : 'plus'}" style="width: 10px; height: 10px; vertical-align: middle;"></i>
        <span>${inStack ? 'STACKED' : 'STACK ⚡'}</span>
      </button>
    `;

    return `
      <div class="trope-dict-card" onclick="openTropeDossier('${esc(jsArg(t.slug))}')" title="Open dossier: ${esc(t.trope_name)}"
           style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px; display: flex; flex-direction: column; justify-content: space-between; cursor: pointer; transition: border-color 0.2s ease;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; flex-wrap: wrap; gap: 4px;">
            <span style="font-size: 0.72rem; color: var(--neon-cyan); text-transform: uppercase; font-family: var(--font-mono);">${esc(t.trope_type || t.category)}</span>
            <div style="display: flex; align-items: center; gap: 4px;">
              ${discovered
                ? `<span class="tag-pill" style="font-size: 0.68rem; font-family: var(--font-mono); color: var(--neon-purple); border: 1px solid var(--neon-purple);">DISCOVERED</span>`
                : t.source === "user"
                ? `<span class="tag-pill" style="font-size: 0.68rem; font-family: var(--font-mono); color: var(--neon-gold); border: 1px solid var(--neon-gold);">USER · ${freq}/100</span>`
                : `<span class="tag-pill" style="font-size: 0.68rem; font-family: var(--font-mono); background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.3);">${freq}/100</span>`}
              ${stackBtn}
            </div>
          </div>
          <div style="font-size: 0.94rem; font-weight: 800; color: #fff; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
            <span>${esc(t.trope_name)}</span>
            <i data-lucide="info" style="width: 11px; height: 11px; color: var(--neon-cyan);"></i>
          </div>
          <div style="font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">${esc(t.description)}</div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-top: 10px;">
          ${(t.genres && t.genres.length ? t.genres : ["Cross-genre"]).map(g =>
            `<span style="font-size: 0.66rem; padding: 1px 6px; border-radius: 4px; background: rgba(255,255,255,0.06); color: var(--text-muted);">${esc(g)}</span>`).join("")}
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 0.7rem; font-family: var(--font-mono); color: var(--text-dim);">
          <span style="color: ${(window.TROPE_AUDIENCE_COLORS || {})[t.audience] || "var(--text-dim)"};">${esc(t.audience || "")}</span>
          ${t.kdp_safe && t.audience !== "Adult (18+)"
            ? `<span style="color: var(--neon-emerald);">KDP-SAFE</span>`
            : `<span style="color: var(--neon-pink);" title="Explicit or restricted content: check Amazon KDP content guidelines">KDP: RESTRICTED CONTENT</span>`}
        </div>
      </div>
    `;
  }

  function renderTropeGrid(matches, query) {
    const list = Array.isArray(matches) ? matches : [];
    const heading = query ? `${list.length} trope${list.length === 1 ? "" : "s"} matching "${esc(query)}"` : `${list.length} tropes in the dictionary`;
    return `
      <div class="glass-panel" style="padding: 24px; border-left: 4px solid var(--neon-cyan);">
        <div style="display: flex; align-items: center; gap: 6px; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px;">
          <i data-lucide="book-a" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
          <span>${heading}</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
          ${list.map(tropeCard).join("")}
        </div>
      </div>
    `;
  }

  window.renderTropeGrid = renderTropeGrid;
  window.renderTropeCard = tropeCard;
})();
