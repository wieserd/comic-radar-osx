/**
 * Trope Dictionary - Section orchestrator (Deep Analysis > Trope Dictionary).
 * Search (debounced live typing; misses are only logged on explicit submit), filter rows (type, genre, audience, show) incl.
 * "Discovered" and "Requested", grouped results (works, matches, related), dossier modal reuse.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const state = { query: "", initialized: false, debounce: null, requestId: 0, categories: [],
                  type: "", genres: new Set(), audience: "", show: "all", duplicateCount: null, lastData: null };

  function errorPanel(status, data) {
    return `
      <div class="glass-panel" style="padding: 24px; border-left: 4px solid var(--neon-pink);">
        <div style="font-size: 0.8rem; font-weight: 800; color: var(--neon-pink); font-family: var(--font-mono); text-transform: uppercase; margin-bottom: 6px;">
          Trope Dictionary API unavailable (HTTP ${status})
        </div>
        <div style="font-size: 0.9rem; color: #e2e8f0;">
          ${status === 404
            ? "The server doesn't know this /api/trope-dictionary route yet. Restart the server (python server.py) and reload this page."
            : esc((data && (data.error || data.detail)) || "Unexpected server response.")}
        </div>
      </div>`;
  }

  function sectionHeading(icon, text, color = "var(--neon-gold)") {
    return `
      <div style="display: flex; align-items: center; gap: 6px; font-size: 0.78rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.05em; margin: 4px 0 12px;">
        <i data-lucide="${icon}" style="width: 13px; height: 13px; color: ${color};"></i>
        <span>${text}</span>
      </div>`;
  }

  function renderResults(data) {
    const parts = [];
    if (data.corrected) {
      parts.push(`<div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">Showing results for <strong style="color: var(--neon-cyan);">${esc(data.corrected)}</strong></div>`);
    }
    if ((data.works || []).length && typeof renderTropeWorksResults === "function") {
      parts.push(renderTropeWorksResults(data.works));
    }
    if (data.found) {
      if ((data.matches || []).length) parts.push(renderTropeGrid(data.matches, state.query));
    } else {
      parts.push(renderTropeNoMatch(data));
    }
    if ((data.related || []).length && state.query) {
      parts.push(`
        <div class="glass-panel" style="padding: 24px; margin-top: 16px; border-left: 4px solid var(--border-subtle);">
          ${sectionHeading("git-branch", `Related tropes (${data.related.length})`, "var(--text-dim)")}
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
            ${data.related.map(t => renderTropeCard(t)).join("")}
          </div>
        </div>`);
    }
    return parts.join("") || renderTropeNoMatch(data);
  }

  function renderFacets() {
    const el = document.getElementById("tropeDictFacets");
    if (el && typeof renderTropeFacetFilters === "function") el.innerHTML = renderTropeFacetFilters(state.lastData, state);
  }

  /** Applies a chip click (data-facet / data-value) to the filter state. */
  function onFacetClick(facet, value) {
    if (facet === "type") state.type = state.type === value ? "" : value;
    else if (facet === "audience") state.audience = state.audience === value ? "" : value;
    else if (facet === "genre") {
      if (!value) state.genres.clear();
      else if (state.genres.has(value)) state.genres.delete(value);
      else state.genres.add(value);
    } else if (facet === "show") state.show = value || "all";
    else if (facet === "clear") { state.type = ""; state.audience = ""; state.genres.clear(); }
    runTropeSearch();
  }

  async function refreshDuplicateCount() {
    try {
      const res = await fetch("/api/trope-dictionary/duplicates");
      const data = await res.json();
      state.duplicateCount = data.success ? (data.pairs || []).length : null;
    } catch (e) { state.duplicateCount = null; }
    renderFacets();
  }

  async function runTropeSearch(logMiss = false) {
    const container = document.getElementById("tropeDictResultContainer");
    if (!container) return;
    if (state.show === "requested") return renderRequested(container);
    if (state.show === "duplicates") return renderDuplicatesView(container);
    const reqId = ++state.requestId;
    const params = new URLSearchParams();
    if (state.query) params.set("q", state.query);
    if (state.type) params.set("type", state.type);
    if (state.genres.size) params.set("genre", [...state.genres].join(","));
    if (state.audience) params.set("audience", state.audience);
    if (state.show && state.show !== "all") params.set("show", state.show);
    if (logMiss && state.query) params.set("log", "1");
    try {
      const res = await fetch(`/api/trope-dictionary?${params.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (reqId !== state.requestId) return; // a newer search is in flight
      if (!res.ok || data.success !== true) {
        container.innerHTML = errorPanel(res.status, data);
        return;
      }
      // A search word like "horror" or "adult" was turned into a filter chip.
      if (data.applied_filter) {
        const { dimension, value } = data.applied_filter;
        if (dimension === "genre") state.genres.add(value);
        if (dimension === "type") state.type = value;
        if (dimension === "audience") state.audience = value;
        state.query = "";
        const input = document.getElementById("tropeDictSearchInput");
        if (input) input.value = "";
      }
      state.lastData = data;
      renderFacets();
      const note = data.applied_filter
        ? `<div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">"${esc(data.applied_filter.word)}" applied as ${esc(data.applied_filter.dimension)} filter: <strong style="color: var(--neon-cyan);">${esc(data.applied_filter.value)}</strong></div>`
        : "";
      container.innerHTML = note + renderResults(data);
      const noFilters = !state.query && !state.type && !state.genres.size && !state.audience && state.show === "all";
      if (noFilters) {
        const pill = document.getElementById("tropeDictCountPill");
        if (pill) pill.innerText = `${(data.matches || []).length} TROPES INDEXED`;
      }
    } catch (err) {
      container.innerHTML = `<div class="glass-panel" style="padding: 30px; text-align: center; color: var(--text-dim);">Trope dictionary offline.</div>`;
    }
    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function renderRequested(container) {
    renderFacets();
    try {
      const res = await fetch("/api/trope-dictionary/misses");
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success !== true) {
        container.innerHTML = errorPanel(res.status, data);
        return;
      }
      container.innerHTML = renderTropeRequestedTab(data.misses || []);
    } catch (err) {
      container.innerHTML = errorPanel(0, { error: "Network error loading requested tropes." });
    }
    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function renderDuplicatesView(container) {
    try {
      const res = await fetch("/api/trope-dictionary/duplicates");
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success !== true) {
        container.innerHTML = errorPanel(res.status, data);
        return;
      }
      state.duplicateCount = (data.pairs || []).length;
      renderFacets();
      container.innerHTML = renderTropeDuplicates(data.pairs || []);
    } catch (err) {
      container.innerHTML = errorPanel(0, { error: "Network error loading duplicates." });
    }
    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function openTropeDossier(slug) {
    try {
      const res = await fetch(`/api/trope-dictionary/${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (data.success && typeof showConceptModal === "function") {
        showConceptModal(data.dossier.title, data.dossier, "trope");
      }
    } catch (err) {
      console.error("openTropeDossier error:", err);
    }
  }

  async function refreshTropeExamples() {
    const el = document.getElementById("tropeDictRefreshExamples");
    if (el) el.innerText = "REFRESHING...";
    try {
      const res = await fetch("/api/trope-dictionary/refresh-examples", { method: "POST" });
      const data = await res.json();
      const total = Object.values(data.examples_per_trope || {}).reduce((a, b) => a + b, 0);
      if (el) el.innerText = `${total} EXAMPLES FROM ${data.scanned_items || 0} SCANNED TITLES`;
    } catch (err) {
      if (el) el.innerText = "REFRESH FAILED";
    }
  }

  /** Shows only the given slugs (e.g. right after an import). */
  async function showTropeSlugs(slugs, label = "Selected tropes") {
    const container = document.getElementById("tropeDictResultContainer");
    if (!container) return;
    state.show = "all"; state.type = ""; state.audience = ""; state.genres.clear();
    state.query = "";
    const input = document.getElementById("tropeDictSearchInput");
    if (input) input.value = "";
    const res = await fetch("/api/trope-dictionary");
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success !== true) { container.innerHTML = errorPanel(res.status, data); return; }
    const wanted = new Set(slugs || []);
    const list = (data.matches || []).filter(t => wanted.has(t.slug));
    state.lastData = data;
    renderFacets();
    container.innerHTML = `
      <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">
        ${esc(label)} (${list.length}) · <span class="toolbar-action-text" style="cursor: pointer;" onclick="reloadTropeDictionary()">SHOW ALL</span>
      </div>${renderTropeGrid(list, "")}`;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  /** Called after create/edit/review so the current view reflects the change. */
  function reloadTropeDictionary() {
    runTropeSearch();
    refreshDuplicateCount();
  }

  function initTropeDictionary() {
    if (!state.initialized) {
      const input = document.getElementById("tropeDictSearchInput");
      const btn = document.getElementById("tropeDictSearchBtn");
      const submit = () => {
        clearTimeout(state.debounce);
        state.query = (input?.value || "").trim();
        if (state.show === "requested" || state.show === "duplicates") state.show = "all";
        runTropeSearch(true);
      };
      if (input) {
        input.addEventListener("input", () => {
          clearTimeout(state.debounce);
          state.debounce = setTimeout(() => { state.query = input.value.trim(); runTropeSearch(false); }, 250);
        });
        input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
      }
      if (btn) btn.onclick = submit;
      const facets = document.getElementById("tropeDictFacets");
      if (facets) {
        facets.addEventListener("click", (e) => {
          const el = e.target.closest("[data-facet]");
          if (el) onFacetClick(el.getAttribute("data-facet"), el.getAttribute("data-value") || "");
        });
      }
      state.initialized = true;
    }
    runTropeSearch();
    refreshDuplicateCount();
  }

  window.initTropeDictionary = initTropeDictionary;
  window.openTropeDossier = openTropeDossier;
  window.refreshTropeExamples = refreshTropeExamples;
  window.reloadTropeDictionary = reloadTropeDictionary;
  window.showTropeSlugs = showTropeSlugs;
  window.getTropeDictionaryCategories = () => ((state.lastData && state.lastData.categories) || []).slice();
  window.getTropeFacetLists = () => (state.lastData && state.lastData.facet_lists) || null;
  window.getTropeDictionaryQuery = () => state.query;
})();
