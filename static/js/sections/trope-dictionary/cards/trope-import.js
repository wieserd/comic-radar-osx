/**
 * Trope Dictionary - JSON import dialog.
 * Select/drop up to 100 tropes (individual .json files; a file may also contain a list of tropes).
 * Files are read in the browser and validated by the server (preview) before anything is saved.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const MODAL_ID = "tropeImportModal";
  const MAX_TROPES = 100;
  const MAX_FILE_BYTES = 256 * 1024;
  const POLICY_LABELS = { skip: "Skip", overwrite: "Overwrite", fill: "Fill gaps", copy: "Import as copy" };
  const STATUS_STYLE = {
    new: ["NEW", "var(--neon-emerald)"], existing: ["EXISTS", "var(--neon-gold)"],
    duplicate: ["DUPLICATE", "var(--text-dim)"], invalid: ["INVALID", "var(--neon-pink)"],
  };
  const st = { files: [], preview: null, policy: "skip", overrides: {}, result: null, busy: false, error: "",
               tab: "files", pasteText: "", pasteCount: 0 };

  function getModal() {
    let el = document.getElementById(MODAL_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = MODAL_ID;
      el.className = "concept-modal-backdrop";
      el.onclick = (e) => { if (e.target === el && !st.busy) closeTropeImport(); };
      document.body.appendChild(el);
    }
    return el;
  }

  function closeTropeImport() {
    document.getElementById(MODAL_ID)?.classList.remove("active");
  }

  function openTropeImport() {
    Object.assign(st, { files: [], preview: null, policy: "skip", overrides: {}, result: null, busy: false, error: "",
                        tab: "files", pasteText: "", pasteCount: 0 });
    if (typeof closeConceptModal === "function") closeConceptModal();
    getModal().classList.add("active");
    render();
  }

  /** Counts tropes per file client-side (for the 100 limit); the server re-validates everything. */
  function countTropes(text) {
    try {
      const d = JSON.parse(text);
      if (Array.isArray(d)) return Math.max(d.length, 1);
      if (d && Array.isArray(d.tropes)) return Math.max(d.tropes.length, 1);
      return 1;
    } catch (e) { return 1; }
  }

  /** Removes ```json ... ``` code fences that come along when copying from chat tools or docs. */
  function stripFences(text) {
    const t = String(text || "").trim();
    const m = t.match(/^```[a-zA-Z]*\s*\n([\s\S]*?)\n?```$/);
    return (m ? m[1] : t).trim();
  }

  /** Returns "" if valid JSON, otherwise a readable error with line/column when the browser reports a position. */
  function pasteError(text) {
    const t = stripFences(text);
    if (!t) return "";
    try { JSON.parse(t); return ""; } catch (e) {
      const msg = String(e.message || "Invalid JSON");
      const lc = msg.match(/line (\d+) column (\d+)/);
      if (lc) return `Invalid JSON at line ${lc[1]}, column ${lc[2]}.`;
      const pos = msg.match(/position (\d+)/);
      if (pos) {
        const before = t.slice(0, Number(pos[1]));
        const line = before.split("\n").length;
        const col = before.length - before.lastIndexOf("\n");
        return `Invalid JSON at line ${line}, column ${col}.`;
      }
      return `Invalid JSON: ${msg}`;
    }
  }

  function updatePasteStatus() {
    const ta = document.getElementById("tiPaste");
    const errEl = document.getElementById("tiPasteError");
    const btn = document.getElementById("tiPasteAdd");
    if (!ta) return;
    st.pasteText = ta.value;
    const err = pasteError(ta.value);
    const tooBig = new Blob([ta.value]).size > MAX_FILE_BYTES;
    if (errEl) {
      errEl.style.color = err || tooBig ? "var(--neon-pink)" : "var(--neon-emerald)";
      errEl.innerText = tooBig ? "Pasted text is larger than 256 KB." : err
        || (stripFences(ta.value) ? `Valid JSON · ${countTropes(stripFences(ta.value))} trope(s)` : "");
    }
    if (btn) btn.disabled = !!err || tooBig || !stripFences(ta.value);
  }

  function addPasted() {
    const text = stripFences(st.pasteText);
    if (!text || pasteError(text)) return;
    st.pasteCount += 1;
    st.files.push({ filename: `pasted-${st.pasteCount}.json`, content: text, tropes: countTropes(text) });
    st.pasteText = "";
    st.error = "";
    const total = totalTropes();
    if (total > MAX_TROPES) st.error = `${total} tropes selected. The maximum is ${MAX_TROPES} per import; remove some entries.`;
    st.preview = null; st.result = null; st.overrides = {};
    render();
    if (total <= MAX_TROPES) runPreview();
  }

  async function insertTemplate() {
    try {
      const res = await fetch("/api/trope-dictionary/import/template");
      const tpl = await res.json();
      const ta = document.getElementById("tiPaste");
      if (ta) { ta.value = JSON.stringify(tpl, null, 2); ta.focus(); updatePasteStatus(); }
    } catch (e) { st.error = "Could not load the template."; render(); }
  }

  async function addFiles(fileList) {
    st.error = "";
    const incoming = Array.from(fileList || []).filter(f => /\.json$/i.test(f.name));
    const skipped = Array.from(fileList || []).length - incoming.length;
    for (const f of incoming) {
      if (st.files.some(x => x.filename === f.name)) continue;
      if (f.size > MAX_FILE_BYTES) { st.error = `${f.name} is larger than 256 KB and was not added.`; continue; }
      const content = await f.text();
      st.files.push({ filename: f.name, content, tropes: countTropes(content) });
    }
    if (skipped) st.error = `${skipped} non-.json file(s) ignored.`;
    const total = st.files.reduce((a, f) => a + f.tropes, 0);
    if (total > MAX_TROPES) st.error = `${total} tropes selected. The maximum is ${MAX_TROPES} per import; remove some files.`;
    st.preview = null; st.result = null; st.overrides = {};
    render();
    if (total && total <= MAX_TROPES) runPreview();
  }

  function removeFile(name) {
    st.files = st.files.filter(f => f.filename !== name);
    st.preview = null; st.result = null; st.overrides = {}; st.error = "";
    render();
    if (st.files.length && totalTropes() <= MAX_TROPES) runPreview();
  }

  const totalTropes = () => st.files.reduce((a, f) => a + f.tropes, 0);
  const payloadFiles = () => st.files.map(f => ({ filename: f.filename, content: f.content }));

  async function runPreview() {
    st.busy = true; render();
    try {
      const res = await fetch("/api/trope-dictionary/import/preview", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ files: payloadFiles() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) st.error = data.error || `Preview failed (HTTP ${res.status}).`;
      else st.preview = data;
    } catch (e) { st.error = "Network error during preview."; }
    st.busy = false; render();
  }

  function importableCount() {
    if (!st.preview) return 0;
    return st.preview.rows.filter(r => r.status === "new" ||
      (r.status === "existing" && (st.overrides[r.row_id] || st.policy) !== "skip")).length;
  }

  async function runCommit() {
    st.busy = true; render();
    try {
      const res = await fetch("/api/trope-dictionary/import/commit", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: payloadFiles(), policy: st.policy, overrides: st.overrides })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) st.error = data.error || `Import failed (HTTP ${res.status}). Nothing was saved.`;
      else { st.result = data; if (typeof reloadTropeDictionary === "function") reloadTropeDictionary(); }
    } catch (e) { st.error = "Network error during import. Nothing was saved."; }
    st.busy = false; render();
  }

  function downloadReport() {
    if (!st.result) return;
    const blob = new Blob([JSON.stringify({ created_at: new Date().toISOString(), ...st.result }, null, 2)], { type: "application/json" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "import-report.json" });
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function showImported() {
    if (!st.result) return;
    closeTropeImport();
    if (typeof showTropeSlugs === "function") showTropeSlugs(st.result.imported_slugs, "Imported tropes");
  }

  function previewTable() {
    const rows = st.preview.rows;
    const c = st.preview.counts;
    return `
      <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 12px 0;">
        <span style="font-size: 0.8rem; font-family: var(--font-mono); color: var(--text-muted);">
          ${c.new} new · ${c.existing} existing · ${c.duplicate} duplicate · ${c.invalid} invalid
        </span>
        ${c.existing ? `
          <label style="margin-left: auto; font-size: 0.8rem; color: var(--text-muted);">Existing tropes:
            <select id="tiPolicy" style="font-size: 0.8rem; margin-left: 6px;">
              ${Object.entries(POLICY_LABELS).map(([k, v]) => `<option value="${k}" ${k === st.policy ? "selected" : ""}>${v}</option>`).join("")}
            </select>
          </label>` : ""}
      </div>
      <div style="max-height: 38vh; overflow-y: auto; border: 1px solid var(--border-subtle); border-radius: 6px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 0.8rem;">
          <thead><tr style="text-align: left; color: var(--text-dim); font-family: var(--font-mono); font-size: 0.7rem;">
            <th style="padding: 6px 8px;">FILE</th><th>TROPE</th><th>STATUS</th><th>ACTION / NOTES</th></tr></thead>
          <tbody>
            ${rows.map(r => {
              const [label, color] = STATUS_STYLE[r.status];
              const notes = [...r.errors.map(e => `<div style="color: var(--neon-pink);">${esc(e)}</div>`),
                             ...r.warnings.map(w => `<div style="color: var(--text-dim);">${esc(w)}</div>`)].join("");
              const select = r.status === "existing" ? `
                <select data-row="${r.row_id}" class="tiRowPolicy" style="font-size: 0.75rem; margin-bottom: 2px;">
                  ${Object.entries(POLICY_LABELS).map(([k, v]) => `<option value="${k}" ${k === (st.overrides[r.row_id] || st.policy) ? "selected" : ""}>${v}</option>`).join("")}
                </select><div style="color: var(--text-dim);">exists as ${esc(r.existing_source)} trope</div>` : "";
              return `<tr style="border-top: 1px solid var(--border-subtle); vertical-align: top;">
                <td style="padding: 6px 8px; font-family: var(--font-mono); color: var(--text-muted);">${esc(r.file)}${r.index ? ` #${r.index + 1}` : ""}</td>
                <td style="padding: 6px 4px; color: #fff;">${esc(r.trope_name || "—")}<div style="color: var(--text-dim); font-family: var(--font-mono); font-size: 0.7rem;">${esc(r.slug || "")}</div></td>
                <td style="padding: 6px 4px;"><span class="tag-pill" style="font-size: 0.66rem; color: ${color}; border: 1px solid ${color};">${label}</span></td>
                <td style="padding: 6px 4px;">${select}${notes}</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  }

  function resultBlock() {
    const s = st.result.summary;
    return `
      <div style="padding: 16px; border: 1px solid var(--neon-emerald); border-radius: 8px; margin: 12px 0; background: rgba(6, 214, 160, 0.06);">
        <div style="font-size: 1rem; font-weight: 800; color: var(--neon-emerald); margin-bottom: 4px;">Import complete</div>
        <div style="font-size: 0.9rem; color: #e2e8f0;">${s.imported} imported · ${s.updated} updated · ${s.skipped} skipped · ${s.invalid} invalid</div>
      </div>
      <div style="display: flex; justify-content: flex-end; gap: 10px;">
        <button class="btn-cyber-outline" onclick="downloadTropeImportReport()">Download report</button>
        ${st.result.imported_slugs.length ? `<button class="btn-cyber" onclick="showImportedTropes()">Show imported</button>` : ""}
        <button class="btn-cyber-outline" onclick="closeTropeImport()">Close</button>
      </div>`;
  }

  function render() {
    const modal = getModal();
    const total = totalTropes();
    const n = importableCount();
    modal.innerHTML = `
      <div class="concept-modal-dialog glass-panel" style="border-left: 4px solid var(--neon-cyan); max-width: 860px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <h2 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">Import tropes from JSON</h2>
          <button onclick="closeTropeImport()" class="btn-cyber-outline" style="padding: 6px 10px; font-size: 0.78rem;" ${st.busy ? "disabled" : ""}><i data-lucide="x" style="width: 14px; height: 14px;"></i></button>
        </div>
        <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 12px;">
          Upload files or paste JSON: one trope, or a list of tropes. Up to ${MAX_TROPES} tropes per import, 256 KB per file or paste.
          <a href="/api/trope-dictionary/import/template" download style="color: var(--neon-cyan);">Download template</a>
        </div>
        ${st.result ? resultBlock() : `
          <div class="launchpad-tabs" style="display: inline-flex; margin-bottom: 10px;">
            <button class="launchpad-tab-btn ${st.tab === "files" ? "active" : ""}" data-tab="files">Files</button>
            <button class="launchpad-tab-btn ${st.tab === "paste" ? "active" : ""}" data-tab="paste">Paste JSON</button>
          </div>
          ${st.tab === "files" ? `
          <div id="tiDrop" style="border: 2px dashed var(--border-subtle); border-radius: 8px; padding: 22px; text-align: center; color: var(--text-dim); cursor: pointer;">
            <i data-lucide="upload" style="width: 20px; height: 20px; color: var(--neon-cyan);"></i>
            <div style="margin-top: 6px; font-size: 0.88rem;">Drop .json files here or <span style="color: var(--neon-cyan);">choose files</span></div>
            <input id="tiInput" type="file" accept=".json,application/json" multiple style="display: none;">
          </div>` : `
          <textarea id="tiPaste" rows="10" spellcheck="false" placeholder='{ "trope_name": "...", "description": "..." }  or  [ {...}, {...} ]'
                    style="width: 100%; font-family: var(--font-mono); font-size: 0.8rem;">${esc(st.pasteText)}</textarea>
          <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 6px;">
            <span id="tiPasteError" style="font-size: 0.8rem;"></span>
            <div style="display: flex; gap: 14px; align-items: center;">
              <span class="toolbar-action-text" style="cursor: pointer;" id="tiTemplate">INSERT TEMPLATE</span>
              <button class="btn-cyber-outline" id="tiPasteAdd" style="padding: 5px 12px; font-size: 0.78rem;" disabled>Add to import</button>
            </div>
          </div>`}
          <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; align-items: center;">
            <span style="font-size: 0.75rem; font-family: var(--font-mono); color: ${total > MAX_TROPES ? "var(--neon-pink)" : "var(--text-muted)"};">${total} / ${MAX_TROPES} TROPES · ${st.files.length} ENTRIES</span>
            ${st.files.map(f => `<span class="tag-pill" style="font-size: 0.72rem;">${esc(f.filename)}${f.tropes > 1 ? ` (${f.tropes})` : ""}
              <span style="cursor: pointer; margin-left: 4px; color: var(--neon-pink);" data-remove="${esc(f.filename)}">×</span></span>`).join("")}
          </div>
          ${st.error ? `<div style="color: var(--neon-pink); font-size: 0.85rem; margin-top: 10px;">${esc(st.error)}</div>` : ""}
          ${st.busy ? `<div style="margin-top: 12px; font-size: 0.85rem; color: var(--text-muted);"><span class="spinner" style="width: 12px; height: 12px; margin-right: 6px;"></span>Working...</div>` : ""}
          ${st.preview && !st.busy ? previewTable() : ""}
          <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 14px;">
            <button class="btn-cyber-outline" onclick="closeTropeImport()">Cancel</button>
            <button class="btn-cyber" id="tiCommit" ${!st.preview || !n || st.busy || total > MAX_TROPES ? "disabled" : ""}>
              <i data-lucide="download" style="width: 14px; height: 14px;"></i><span>IMPORT ${n} TROPE${n === 1 ? "" : "S"}</span>
            </button>
          </div>`}
      </div>`;
    wire();
    if (typeof refreshIcons === "function") refreshIcons();
  }

  function wire() {
    const drop = document.getElementById("tiDrop");
    const input = document.getElementById("tiInput");
    if (drop && input) {
      drop.onclick = () => input.click();
      input.onchange = () => addFiles(input.files);
      drop.ondragover = (e) => { e.preventDefault(); drop.style.borderColor = "var(--neon-cyan)"; };
      drop.ondragleave = () => { drop.style.borderColor = "var(--border-subtle)"; };
      drop.ondrop = (e) => { e.preventDefault(); addFiles(e.dataTransfer.files); };
    }
    document.querySelectorAll(`#${MODAL_ID} [data-remove]`).forEach(el => {
      el.onclick = (e) => { e.stopPropagation(); removeFile(el.getAttribute("data-remove")); };
    });
    const pol = document.getElementById("tiPolicy");
    if (pol) pol.onchange = () => { st.policy = pol.value; st.overrides = {}; render(); };
    document.querySelectorAll(`#${MODAL_ID} .tiRowPolicy`).forEach(sel => {
      sel.onchange = () => { st.overrides[sel.getAttribute("data-row")] = sel.value; render(); };
    });
    document.querySelectorAll(`#${MODAL_ID} [data-tab]`).forEach(btn => {
      btn.onclick = () => { st.tab = btn.getAttribute("data-tab"); render(); };
    });
    const paste = document.getElementById("tiPaste");
    if (paste) {
      paste.oninput = updatePasteStatus;   // no full re-render while typing (keeps focus and cursor)
      paste.onkeydown = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter") addPasted(); };
      updatePasteStatus();
    }
    const addBtn = document.getElementById("tiPasteAdd");
    if (addBtn) addBtn.onclick = addPasted;
    const tplBtn = document.getElementById("tiTemplate");
    if (tplBtn) tplBtn.onclick = insertTemplate;
    const commit = document.getElementById("tiCommit");
    if (commit) commit.onclick = runCommit;
  }

  window.openTropeImport = openTropeImport;
  window.closeTropeImport = closeTropeImport;
  window.downloadTropeImportReport = downloadReport;
  window.showImportedTropes = showImported;
})();
