/**
 * Trope Dictionary - Possible duplicates: user/discovered tropes that strongly overlap a built-in trope.
 * Nothing is merged automatically; each pair is decided here (Merge / Keep both / Link as pairing).
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const jsArg = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  function side(t, label) {
    return `
      <div style="flex: 1; min-width: 220px; cursor: pointer;" onclick="openTropeDossier('${esc(jsArg(t.slug))}')" title="Open dossier">
        <div style="font-size: 0.68rem; color: var(--text-dim); font-family: var(--font-mono);">${label} · ${esc(t.trope_type)} · ${esc(t.audience)}</div>
        <div style="font-size: 0.92rem; font-weight: 800; color: #fff;">${esc(t.trope_name)}</div>
        <div style="font-size: 0.78rem; color: #cbd5e1; line-height: 1.4;">${esc(t.description)}</div>
      </div>`;
  }

  function renderTropeDuplicates(pairs) {
    if (!pairs.length) {
      return `<div class="glass-panel" style="padding: 30px; text-align: center; color: var(--text-dim);">No possible duplicates. Your tropes don't strongly overlap built-in ones.</div>`;
    }
    return `
      <div class="glass-panel" style="padding: 24px; border-left: 4px solid var(--neon-purple);">
        <div style="font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase; margin-bottom: 12px;">
          ${pairs.length} possible duplicate${pairs.length === 1 ? "" : "s"} · Merge folds your trope into the built-in one (its name becomes a search alias)
        </div>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${pairs.map(p => {
            const a = esc(jsArg(p.trope.slug)), b = esc(jsArg(p.match.slug));
            return `
              <div style="border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px; background: rgba(0,0,0,0.3);">
                <div style="display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-start;">
                  ${side(p.trope, p.trope.source === "discovered" ? "DISCOVERED" : "YOUR TROPE")}
                  <div style="padding-top: 18px; color: var(--text-dim); font-family: var(--font-mono); font-size: 0.75rem;">≈ ${Math.round(p.score * 100)}%</div>
                  ${side(p.match, "BUILT-IN")}
                </div>
                <div style="display: flex; justify-content: flex-end; gap: 16px; margin-top: 10px;">
                  <span class="toolbar-action-text" style="cursor: pointer;" onclick="resolveTropeDuplicate('${a}', '${b}', 'merge')">MERGE</span>
                  <span class="toolbar-action-text" style="cursor: pointer;" onclick="resolveTropeDuplicate('${a}', '${b}', 'pair')">LINK AS PAIRING</span>
                  <span class="toolbar-action-text" style="cursor: pointer; color: var(--text-dim);" onclick="resolveTropeDuplicate('${a}', '${b}', 'keep')">KEEP BOTH</span>
                </div>
              </div>`;
          }).join("")}
        </div>
      </div>`;
  }

  async function resolveTropeDuplicate(slug, other, action) {
    if (action === "merge") {
      const ok = await window.appConfirm({
        title: "Merge Trope Duplicate",
        message: "Merge this trope into the built-in one? Its name becomes a search alias and the separate entry is hidden.",
        confirmText: "Merge Trope",
        cancelText: "Cancel",
        danger: false,
        icon: "merge"
      });
      if (!ok) return;
    }
    const res = await fetch("/api/trope-dictionary/duplicates/resolve", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug, other, action })
    });
    const data = await res.json().catch(() => ({}));
    if (!data.success) alert("Could not apply this action.");
    if (typeof reloadTropeDictionary === "function") reloadTropeDictionary();
  }

  window.renderTropeDuplicates = renderTropeDuplicates;
  window.resolveTropeDuplicate = resolveTropeDuplicate;
})();
