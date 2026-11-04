/**
 * Trope Dictionary - Example ASIN strip (minimal) + modal extras.
 * Example ASINs are real: from bestseller scans or ASIN Lab runs (never hand-typed).
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const jsArg = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  const SOURCE_LABELS = { scan: "Charted in scan", asin_lab: "ASIN Lab", curated: "Curated" };

  function renderTropeExampleAsins(examples) {
    const list = Array.isArray(examples) ? examples.slice(0, 3) : [];
    if (!list.length) {
      return `<div style="font-size: 0.8rem; color: var(--text-dim);">No charting examples yet. Run a category scan or analyze an ASIN with this trope.</div>`;
    }
    return `
      <div style="display: flex; flex-direction: column; gap: 6px;">
        ${list.map(ex => `
          <div class="trope-example-asin" onclick="openAsinInLab('${esc(jsArg(ex.asin))}')" title="Open ${esc(ex.asin)} in the ASIN Lab"
               style="display: flex; align-items: center; gap: 10px; padding: 6px 10px; border: 1px solid var(--border-subtle); border-radius: 6px; background: rgba(0,0,0,0.3); cursor: pointer;">
            ${ex.cover_url
              ? `<img src="${esc(ex.cover_url)}" alt="" loading="lazy" style="width: 22px; height: 32px; object-fit: cover; border-radius: 2px;">`
              : `<i data-lucide="book" style="width: 14px; height: 14px; color: var(--text-dim);"></i>`}
            <span style="flex: 1; min-width: 0; font-size: 0.8rem; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${esc(ex.title || "Untitled")}</span>
            ${ex.best_rank ? `<span style="font-size: 0.7rem; color: var(--text-dim); font-family: var(--font-mono);">#${esc(ex.best_rank)}</span>` : ""}
            <span style="font-size: 0.72rem; color: var(--neon-cyan); font-family: var(--font-mono);">${esc(ex.asin)} ↗</span>
          </div>
        `).join("")}
      </div>
      <div style="font-size: 0.68rem; color: var(--text-dim); margin-top: 4px; font-family: var(--font-mono);">
        SOURCE: ${[...new Set(list.map(e => SOURCE_LABELS[e.source] || e.source))].map(esc).join(" · ")}
      </div>
    `;
  }

  /** Extra block appended to the concept modal for Trope Dictionary dossiers only. */
  function renderTropeDossierExtras(dossier) {
    if (!dossier || !Array.isArray(dossier.example_asins)) return "";
    const pairings = dossier.recommended_pairings || [];
    const scanned = dossier.works_in_scans || [];
    const slugArg = esc(jsArg(dossier.slug));
    const isDiscovered = dossier.source === "discovered";
    return `
      ${pairings.length ? `
        <div style="margin-top: 14px;">
          <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 6px;">Pairs Well With:</div>
          <div style="display: flex; flex-wrap: wrap; gap: 6px;">
            ${pairings.map(p => `<span class="tag-pill" style="cursor: pointer;" onclick="showConceptModal('${esc(jsArg(p))}', null, 'trope')">${esc(p)}</span>`).join("")}
          </div>
        </div>` : ""}
      <div style="margin-top: 14px;">
        <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 6px; display: flex; align-items: center; gap: 6px;">
          <i data-lucide="crosshair" style="width: 13px; height: 13px; color: var(--neon-cyan);"></i>
          <span>Best-Practice ASINs:</span>
        </div>
        ${renderTropeExampleAsins(dossier.example_asins)}
      </div>
      ${scanned.length ? `
        <div style="margin-top: 10px; font-size: 0.78rem; color: var(--text-dim);">
          Case-study works in your scans:
          ${scanned.map(w => `<span class="tag-pill" style="cursor: pointer; font-family: var(--font-mono); font-size: 0.7rem;" onclick="openAsinInLab('${esc(jsArg(w.asin))}')" title="${esc(w.title)}">${esc(w.work)} · ${esc(w.asin)} ↗</span>`).join(" ")}
        </div>` : ""}
      <div style="display: flex; justify-content: flex-end; align-items: center; gap: 14px; margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--border-subtle);">
        <span style="margin-right: auto; font-size: 0.7rem; color: var(--text-dim); font-family: var(--font-mono);">SOURCE: ${esc(String(dossier.source || "seed").toUpperCase())}</span>
        ${isDiscovered ? `
          <span class="toolbar-action-text" style="cursor: pointer; color: var(--neon-emerald);" onclick="reviewTrope('${slugArg}', 'accept')">ACCEPT</span>
          <span class="toolbar-action-text" style="cursor: pointer;" onclick="openTropeMergePicker('${slugArg}')">MERGE INTO…</span>
          <span class="toolbar-action-text" style="cursor: pointer; color: var(--neon-pink);" onclick="reviewTrope('${slugArg}', 'dismiss')">DISMISS</span>` : ""}
        ${dossier.source === "user" ? `<span class="toolbar-action-text" style="cursor: pointer; color: var(--neon-pink);" onclick="confirmDeleteUserTrope('${slugArg}')">DELETE</span>` : ""}
        <a class="toolbar-action-text" style="cursor: pointer; text-decoration: none;" href="/api/trope-dictionary/${encodeURIComponent(dossier.slug)}/export" download="${esc(dossier.slug)}.json">EXPORT JSON</a>
        <span class="toolbar-action-text" style="cursor: pointer;" onclick="openTropeEditor('${slugArg}')">EDIT</span>
      </div>
    `;
  }

  /** Switches to the ASIN Lab and runs the analysis for the given ASIN. */
  function openAsinInLab(asin) {
    if (!asin) return;
    if (typeof closeConceptModal === "function") closeConceptModal();
    const nav = document.querySelector('[data-view="view-asin-lab"]');
    if (nav) nav.click();
    else if (typeof switchView === "function") switchView("view-asin-lab", "Deep Analysis > ASIN Intelligence Lab");
    setTimeout(() => {
      if (typeof selectLaunchpadAsin === "function") selectLaunchpadAsin(asin);
    }, 50);
  }

  /** Confirms and hides a user trope from the dictionary */
  async function confirmDeleteUserTrope(slug) {
    const ok = await window.appConfirm({
      title: "Hide Trope Entry",
      message: "Are you sure you want to hide this trope from the dictionary?",
      confirmText: "Hide Trope",
      cancelText: "Cancel",
      danger: true,
      icon: "trash-2"
    });
    if (ok && typeof reviewTrope === "function") {
      reviewTrope(slug, 'dismiss');
    }
  }

  window.renderTropeExampleAsins = renderTropeExampleAsins;
  window.renderTropeDossierExtras = renderTropeDossierExtras;
  window.openAsinInLab = openAsinInLab;
  window.confirmDeleteUserTrope = confirmDeleteUserTrope;
})();
