/**
 * Trope Dictionary - Editor modal (create / edit) and discovered-trope review (accept / merge / dismiss).
 * Saved tropes are stored with source='user' and are never overwritten by re-seeding.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const MODAL_ID = "tropeEditorModal";

  function getModal() {
    let el = document.getElementById(MODAL_ID);
    if (!el) {
      el = document.createElement("div");
      el.id = MODAL_ID;
      el.className = "concept-modal-backdrop";
      el.onclick = (e) => { if (e.target === el) closeTropeEditor(); };
      document.body.appendChild(el);
    }
    return el;
  }

  function closeTropeEditor() {
    const el = document.getElementById(MODAL_ID);
    if (el) el.classList.remove("active");
  }

  const field = (id, label, value, opts = {}) => `
    <label style="display: block; margin-bottom: 12px;">
      <span style="display: block; font-size: 0.72rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 4px;">${label}</span>
      ${opts.multiline
        ? `<textarea id="${id}" rows="${opts.rows || 3}" style="width: 100%; font-size: 0.88rem;" placeholder="${esc(opts.placeholder || "")}">${esc(value || "")}</textarea>`
        : `<input id="${id}" type="text" value="${esc(value || "")}" ${opts.list ? `list="${opts.list}"` : ""} style="width: 100%; font-size: 0.9rem;" placeholder="${esc(opts.placeholder || "")}">`}
    </label>`;

  async function getFacetLists() {
    let lists = typeof getTropeFacetLists === "function" ? getTropeFacetLists() : null;
    if (!lists) {
      try { lists = (await (await fetch("/api/trope-dictionary")).json()).facet_lists; } catch (e) { lists = null; }
    }
    return lists || { types: [], genres: [], audiences: [] };
  }

  const label = (text) => `<span style="display: block; font-size: 0.72rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 4px;">${text}</span>`;

  /** Type (required, one), genres (any; none = Cross-genre), audience (one). */
  function facetFields(lists, d) {
    const genres = new Set(d.genres || []);
    return `
      <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 12px;">
        <label style="flex: 1; min-width: 200px;">${label("Type *")}
          <select id="teType" style="width: 100%; font-size: 0.9rem;">
            <option value="">Choose…</option>
            ${lists.types.map(t => `<option value="${esc(t)}" ${t === d.trope_type ? "selected" : ""}>${esc(t)}</option>`).join("")}
          </select>
        </label>
        <label style="flex: 1; min-width: 200px;">${label("Audience")}
          <select id="teAudience" style="width: 100%; font-size: 0.9rem;">
            ${lists.audiences.map(a => `<option value="${esc(a)}" ${a === (d.audience || "Teen") ? "selected" : ""}>${esc(a)}</option>`).join("")}
          </select>
        </label>
      </div>
      <div style="margin-bottom: 12px;">${label("Genres (none selected = Cross-genre)")}
        <div style="display: flex; flex-wrap: wrap; gap: 6px 14px;">
          ${lists.genres.filter(g => g !== "Cross-genre").map(g => `
            <label style="font-size: 0.82rem; color: #e2e8f0; display: inline-flex; align-items: center; gap: 4px; cursor: pointer;">
              <input type="checkbox" class="teGenre" value="${esc(g)}" ${genres.has(g) ? "checked" : ""}> ${esc(g)}
            </label>`).join("")}
        </div>
      </div>`;
  }

  function casesToText(cases) {
    return (cases || []).map(c => [c.work, c.creator, c.detail].filter(v => v != null).join(" | ")).join("\n");
  }

  function textToCases(text) {
    return String(text || "").split("\n").map(l => l.trim()).filter(Boolean).map(l => {
      const [work, creator, ...rest] = l.split("|").map(s => s.trim());
      return { work, creator: creator || "", detail: rest.join(" | ") };
    }).filter(c => c.work);
  }

  /** slug=null creates a new trope; fromMiss pre-fills the name from a Requested search term. */
  async function openTropeEditor(slug = null, fromMiss = null) {
    let d = {};
    if (slug) {
      const res = await fetch(`/api/trope-dictionary/${encodeURIComponent(slug)}`);
      const data = await res.json().catch(() => ({}));
      if (!data.success) return alert(data.error || "Could not load trope.");
      d = data.dossier;
    }
    if (typeof closeConceptModal === "function") closeConceptModal();
    const lists = await getFacetLists();
    const name = slug ? d.trope_name : (fromMiss ? fromMiss.replace(/\b\w/g, c => c.toUpperCase()) : "");
    const modal = getModal();
    modal.innerHTML = `
      <div class="concept-modal-dialog glass-panel" style="border-left: 4px solid var(--neon-gold); max-height: 88vh; overflow-y: auto;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;">
          <h2 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">${slug ? "Edit trope" : "New trope"}</h2>
          <button onclick="closeTropeEditor()" class="btn-cyber-outline" style="padding: 6px 10px; font-size: 0.78rem;"><i data-lucide="x" style="width: 14px; height: 14px;"></i></button>
        </div>
        ${slug && d.source === "seed" ? `<div style="font-size: 0.8rem; color: var(--neon-gold); margin-bottom: 12px;">Saving makes this a user-edited trope: future built-in updates will no longer overwrite it.</div>` : ""}
        ${field("teName", "Trope name *", name)}
        ${facetFields(lists, d)}
        ${field("teRole", "Narrative role", d.narrative_role || "", { placeholder: "e.g. Story Framework" })}
        ${field("teIntent", "Reader appeal (buyer intent)", d.buyer_search_intent || "", { placeholder: "e.g. Escapism & Discovery" })}
        ${field("teDesc", "What it means", d.description || "", { multiline: true })}
        ${field("teWhy", "Why it pulls readers", (d.source === "discovered" ? "" : d.why_it_pulls) || "", { multiline: true })}
        ${field("teAction", "How to use it in your comic", (d.source === "discovered" ? "" : d.action_vector) || "", { multiline: true })}
        ${field("teAliases", "Alternative names / search terms (comma-separated)", (d.aliases || []).join(", ") || (fromMiss || ""))}
        ${field("teCases", "Case studies (one per line: Work | Creator | Why it's an example)", casesToText(d.case_studies), { multiline: true, rows: 4, placeholder: "One Piece | Eiichiro Oda | Island-by-island world with unique cultures" })}
        ${field("tePairings", "Pairs well with (comma-separated trope names)", (d.recommended_pairings || []).join(", "))}
        ${field("teKeywords", "KDP keywords (comma-separated)", (d.kdp_keywords || []).join(", "))}
        <div id="teError" style="color: var(--neon-pink); font-size: 0.85rem; min-height: 1.2em; margin-bottom: 8px;"></div>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button class="btn-cyber-outline" onclick="closeTropeEditor()">Cancel</button>
          <button class="btn-cyber" id="teSaveBtn"><i data-lucide="save" style="width: 14px; height: 14px;"></i><span>SAVE TROPE</span></button>
        </div>
      </div>`;
    modal.classList.add("active");
    document.getElementById("teSaveBtn").onclick = () => saveTrope(slug, fromMiss);
    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function saveTrope(slug, fromMiss) {
    const v = (id) => (document.getElementById(id)?.value || "").trim();
    const payload = {
      trope_name: v("teName"), narrative_role: v("teRole"),
      trope_type: v("teType"), audience: v("teAudience"),
      genres: Array.from(document.querySelectorAll("#tropeEditorModal .teGenre:checked")).map(el => el.value),
      buyer_search_intent: v("teIntent"), description: v("teDesc"), why_it_pulls: v("teWhy"),
      action_vector: v("teAction"), aliases: v("teAliases"), case_studies: textToCases(v("teCases")),
      recommended_pairings: v("tePairings"), kdp_keywords: v("teKeywords"),
    };
    if (fromMiss) payload.from_miss = fromMiss;
    const errEl = document.getElementById("teError");
    if (!payload.trope_name) { errEl.innerText = "Trope name is required."; return; }
    if (!payload.trope_type) { errEl.innerText = "Please choose a type."; return; }
    const res = await fetch(slug ? `/api/trope-dictionary/${encodeURIComponent(slug)}` : "/api/trope-dictionary", {
      method: slug ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) { errEl.innerText = data.error || `Save failed (HTTP ${res.status}).`; return; }
    closeTropeEditor();
    if (typeof reloadTropeDictionary === "function") reloadTropeDictionary();
    document.dispatchEvent(new CustomEvent("trope-dictionary-saved", { detail: data.dossier || payload }));
    if (window._tropeEditorReturnToModal) {
      const returnFn = window._tropeEditorReturnToModal;
      window._tropeEditorReturnToModal = null;
      returnFn(data.dossier || payload);
      return;
    }
    if (typeof showConceptModal === "function") showConceptModal(data.dossier.title, data.dossier, "trope");
  }

  async function reviewTrope(slug, action, targetSlug = null) {
    const res = await fetch(`/api/trope-dictionary/${encodeURIComponent(slug)}/review`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, target_slug: targetSlug })
    });
    const data = await res.json().catch(() => ({}));
    if (!data.success) return alert(`Could not ${action} this trope.`);
    if (typeof closeConceptModal === "function") closeConceptModal();
    closeTropeEditor();
    if (typeof reloadTropeDictionary === "function") reloadTropeDictionary();
  }

  async function openTropeMergePicker(slug) {
    const res = await fetch("/api/trope-dictionary");
    const data = await res.json().catch(() => ({}));
    const options = (data.matches || []).filter(t => t.slug !== slug && t.source !== "discovered")
      .sort((a, b) => a.trope_name.localeCompare(b.trope_name));
    if (typeof closeConceptModal === "function") closeConceptModal();
    const modal = getModal();
    modal.innerHTML = `
      <div class="concept-modal-dialog glass-panel" style="border-left: 4px solid var(--neon-purple); max-width: 520px;">
        <h2 style="font-size: 1.15rem; font-weight: 800; color: #fff; margin: 0 0 8px;">Merge into existing trope</h2>
        <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">
          The discovered name becomes a search alias of the chosen trope, and its example ASINs move over.
        </div>
        <select id="teMergeTarget" style="width: 100%; font-size: 0.9rem; margin-bottom: 14px;">
          ${options.map(t => `<option value="${esc(t.slug)}">${esc(t.trope_name)} · ${esc(t.category)}</option>`).join("")}
        </select>
        <div style="display: flex; justify-content: flex-end; gap: 10px;">
          <button class="btn-cyber-outline" onclick="closeTropeEditor()">Cancel</button>
          <button class="btn-cyber" id="teMergeBtn">MERGE</button>
        </div>
      </div>`;
    modal.classList.add("active");
    document.getElementById("teMergeBtn").onclick = () => reviewTrope(slug, "merge", document.getElementById("teMergeTarget").value);
  }

  window.openTropeEditor = openTropeEditor;
  window.closeTropeEditor = closeTropeEditor;
  window.reviewTrope = reviewTrope;
  window.openTropeMergePicker = openTropeMergePicker;
})();
