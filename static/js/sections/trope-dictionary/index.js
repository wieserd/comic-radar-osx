/**
 * Trope Dictionary - Section orchestrator (Deep Analysis > Trope Dictionary).
 * Search (debounced live typing; misses are only logged on explicit submit), category tabs incl.
 * "Discovered" and "Requested", grouped results (works, matches, related), dossier modal reuse.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));
  const state = { category: "All", query: "", initialized: false, debounce: null, requestId: 0, categories: [] };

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

  async function runTropeSearch(logMiss = false) {
    const container = document.getElementById("tropeDictResultContainer");
    if (!container) return;
    if (state.category === "Requested") return renderRequested(container);
    const reqId = ++state.requestId;
    const params = new URLSearchParams();
    if (state.query) params.set("q", state.query);
    if (state.category && state.category !== "All") params.set("category", state.category);
    if (logMiss && state.query) params.set("log", "1");
    try {
      const res = await fetch(`/api/trope-dictionary?${params.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (reqId !== state.requestId) return; // a newer search is in flight
      if (!res.ok || data.success !== true) {
        container.innerHTML = errorPanel(res.status, data);
        return;
      }
      state.categories = data.categories || [];
      renderCategoryTabs(state.categories);
      container.innerHTML = renderResults(data);
      if (!state.query && state.category === "All") {
        const pill = document.getElementById("tropeDictCountPill");
        if (pill) pill.innerText = `${(data.matches || []).length} TROPES INDEXED`;
      }
    } catch (err) {
      container.innerHTML = `<div class="glass-panel" style="padding: 30px; text-align: center; color: var(--text-dim);">Trope dictionary offline.</div>`;
    }
    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function renderRequested(container) {
    renderCategoryTabs(state.categories);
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

  function renderCategoryTabs(categories) {
    const tabs = document.getElementById("tropeDictCategoryTabs");
    if (!tabs) return;
    const all = [...new Set(["All", ...categories, "Discovered", "Requested"])];
    tabs.innerHTML = all.map(c => `
      <button class="launchpad-tab-btn ${c === state.category ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>
    `).join("");
    tabs.querySelectorAll("button").forEach(btn => {
      btn.onclick = () => { state.category = btn.getAttribute("data-cat"); runTropeSearch(); };
    });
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

  /** Called after create/edit/review so the current view reflects the change. */
  function reloadTropeDictionary() {
    runTropeSearch();
  }

  function initTropeDictionary() {
    if (!state.initialized) {
      const input = document.getElementById("tropeDictSearchInput");
      const btn = document.getElementById("tropeDictSearchBtn");
      const submit = () => {
        clearTimeout(state.debounce);
        state.query = (input?.value || "").trim();
        if (state.category === "Requested") state.category = "All";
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
      state.initialized = true;
    }
    runTropeSearch();
  }

  window.initTropeDictionary = initTropeDictionary;
  window.openTropeDossier = openTropeDossier;
  window.refreshTropeExamples = refreshTropeExamples;
  window.reloadTropeDictionary = reloadTropeDictionary;
  window.getTropeDictionaryCategories = () => state.categories.slice();
  window.getTropeDictionaryQuery = () => state.query;
})();
