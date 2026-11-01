/**
 * Trope Dictionary - "Not found" panel: classification ("this is a genre/format, not a trope")
 * plus "Did you mean" chips and category neighbours.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const jsArg = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  function chip(t) {
    return `<span class="tag-pill" onclick="openTropeDossier('${esc(jsArg(t.slug))}')" title="${esc(t.description || "")}"
                  style="cursor: pointer; font-size: 0.8rem; padding: 5px 10px;">${esc(t.trope_name)}</span>`;
  }

  function renderTropeNoMatch(res) {
    const alts = res.alternatives || [];
    const neighbours = (res.category_neighbours || []).filter(n => !alts.some(a => a.slug === n.slug));
    const cls = res.classification;
    return `
      <div class="glass-panel" style="padding: 24px; border-left: 4px solid var(--neon-gold);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <i data-lucide="search-x" style="width: 17px; height: 17px; color: var(--neon-gold);"></i>
          <span style="font-size: 0.8rem; font-weight: 800; color: var(--neon-gold); text-transform: uppercase; letter-spacing: 0.05em; font-family: var(--font-mono);">
            ${cls ? `NOT A TROPE: ${esc(cls.kind)}` : "NO EXACT MATCH"}
          </span>
        </div>
        <div style="font-size: 0.95rem; color: #e2e8f0; margin-bottom: 16px;">${esc(res.message || "")}</div>
        ${alts.length ? `
          <div style="margin-bottom: 14px;">
            <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 8px;">Did you mean:</div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">${alts.map(chip).join("")}</div>
          </div>` : ""}
        ${neighbours.length ? `
          <div>
            <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 8px;">
              ${res.category_hint ? `Tropes in ${esc(res.category_hint)}:` : "Most-used tropes:"}
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
              ${neighbours.map(n => (typeof renderTropeCard === "function" ? renderTropeCard(n) : chip(n))).join("")}
            </div>
          </div>` : ""}
      </div>
    `;
  }

  window.renderTropeNoMatch = renderTropeNoMatch;
})();
