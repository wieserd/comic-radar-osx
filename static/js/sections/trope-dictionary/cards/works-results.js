/**
 * Trope Dictionary - Works results (search by title or creator, e.g. "One Piece", "Oda").
 * Each work lists the tropes it exemplifies; if the work charted in your scans, its ASIN opens the ASIN Lab.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const jsArg = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  function workCard(w) {
    const scan = w.scan;
    return `
      <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; margin-bottom: 8px;">
          <div>
            <div style="font-size: 0.98rem; font-weight: 800; color: #fff;">${esc(w.work)}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${esc(w.creator || "Creator unknown")}</div>
          </div>
          ${scan ? `<span class="tag-pill" onclick="openAsinInLab('${esc(jsArg(scan.asin))}')" title="Charted in your scans: ${esc(scan.title)}"
                     style="cursor: pointer; font-family: var(--font-mono); font-size: 0.7rem; color: var(--neon-cyan);">${esc(scan.asin)} ↗</span>` : ""}
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${(w.tropes || []).map(t => `
            <span class="tag-pill" onclick="openTropeDossier('${esc(jsArg(t.slug))}')" title="${esc(t.detail || "")}" style="cursor: pointer; font-size: 0.76rem;">${esc(t.trope_name)}</span>
          `).join("")}
        </div>
      </div>`;
  }

  function renderTropeWorksResults(works) {
    return `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 16px; border-left: 4px solid var(--neon-gold);">
        <div style="display: flex; align-items: center; gap: 6px; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px;">
          <i data-lucide="library" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
          <span>Matching works (${works.length}) · click a trope to open it</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px;">
          ${works.map(workCard).join("")}
        </div>
      </div>`;
  }

  window.renderTropeWorksResults = renderTropeWorksResults;
})();
