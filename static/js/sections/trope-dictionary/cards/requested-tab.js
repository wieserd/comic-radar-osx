/**
 * Trope Dictionary - "Requested" tab: searches that found nothing, most frequent first.
 * Each term can become a new trope (opens the editor pre-filled) or be dismissed.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const jsArg = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  function renderTropeRequestedTab(misses) {
    if (!misses.length) {
      return `
        <div class="glass-panel" style="padding: 30px; text-align: center; color: var(--text-dim);">
          No requested tropes yet. Searches you submit (Enter or Search) that find nothing appear here.
        </div>`;
    }
    return `
      <div class="glass-panel" style="padding: 24px; border-left: 4px solid var(--neon-gold);">
        <div style="display: flex; align-items: center; gap: 6px; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px;">
          <i data-lucide="inbox" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
          <span>Searches with no result (${misses.length}) · most searched first</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${misses.map(m => `
            <div style="display: flex; align-items: center; gap: 12px; padding: 10px 14px; border: 1px solid var(--border-subtle); border-radius: 6px; background: rgba(0,0,0,0.3);">
              <span style="flex: 1; font-size: 0.92rem; color: #fff; font-weight: 700;">${esc(m.term)}</span>
              <span style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">${esc(m.hit_count)}× · last ${esc(String(m.last_seen || "").slice(0, 10))}</span>
              <span class="toolbar-action-text" style="cursor: pointer;" onclick="openTropeEditor(null, '${esc(jsArg(m.term))}')">CREATE TROPE</span>
              <span class="toolbar-action-text" style="cursor: pointer; color: var(--text-dim);" onclick="dismissTropeRequest('${esc(jsArg(m.term))}')">DISMISS</span>
            </div>
          `).join("")}
        </div>
      </div>`;
  }

  async function dismissTropeRequest(term) {
    await fetch("/api/trope-dictionary/misses/status", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ term, status: "dismissed" })
    });
    if (typeof reloadTropeDictionary === "function") reloadTropeDictionary();
  }

  window.renderTropeRequestedTab = renderTropeRequestedTab;
  window.dismissTropeRequest = dismissTropeRequest;
})();
