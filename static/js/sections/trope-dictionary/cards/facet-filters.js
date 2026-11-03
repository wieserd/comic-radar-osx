/**
 * Trope Dictionary - Filter rows: TYPE (single), GENRE (multi, "any of"), AUDIENCE (single), SHOW (source).
 * Chip counts come from the server and are computed with all other active filters applied.
 */
(function () {
  const esc = (s) => (typeof escapeHtml === "function" ? escapeHtml(s) : String(s == null ? "" : s));

  const SHOW_OPTIONS = [
    ["all", "All"], ["builtin", "Built-in"], ["user", "My tropes"], ["discovered", "Discovered"],
    ["requested", "Requested"], ["duplicates", "Possible duplicates"],
  ];
  const AUDIENCE_COLORS = { "All ages": "var(--neon-emerald)", "Teen": "var(--neon-cyan)", "Mature": "var(--neon-gold)", "Adult (18+)": "var(--neon-pink)" };

  function chip({ facet, value, label, active, count, color }) {
    const dim = count === 0 && !active;
    return `
      <button class="launchpad-tab-btn ${active ? "active" : ""}" data-facet="${facet}" data-value="${esc(value)}"
              style="${dim ? "opacity: 0.35;" : ""} ${color && active ? `border-color: ${color};` : ""}" title="${count == null ? "" : `${count} trope(s)`}">
        ${esc(label)}${count == null ? "" : ` <span style="opacity: 0.6; font-family: var(--font-mono); font-size: 0.68rem;">${count}</span>`}
      </button>`;
  }

  function row(label, chipsHtml) {
    return `
      <div style="display: flex; align-items: flex-start; gap: 10px; margin-bottom: 8px;">
        <span style="min-width: 78px; padding-top: 6px; font-size: 0.7rem; font-weight: 800; color: var(--text-dim); font-family: var(--font-mono); letter-spacing: 0.05em;">${label}</span>
        <div class="launchpad-tabs" style="flex-wrap: wrap; flex: 1;">${chipsHtml}</div>
      </div>`;
  }

  /**
   * data: last search response (facet_lists, facets) - may be null for the Requested/Duplicates views.
   * st:   { type, genres: Set, audience, show, duplicateCount }
   */
  function renderTropeFacetFilters(data, st) {
    const lists = (data && data.facet_lists) || { types: [], genres: [], audiences: [] };
    const f = (data && data.facets) || { types: {}, genres: {}, audiences: {}, show: {} };
    const sourceView = st.show === "requested" || st.show === "duplicates";
    const count = (map, key) => (sourceView ? null : (map[key] ?? 0));
    const types = chip({ facet: "type", value: "", label: "All", active: !st.type }) +
      lists.types.map(t => chip({ facet: "type", value: t, label: t, active: st.type === t, count: count(f.types, t) })).join("");
    const genres = chip({ facet: "genre", value: "", label: "All", active: st.genres.size === 0 }) +
      lists.genres.map(g => chip({ facet: "genre", value: g, label: g, active: st.genres.has(g), count: count(f.genres, g) })).join("");
    const audiences = chip({ facet: "audience", value: "", label: "All", active: !st.audience }) +
      lists.audiences.map(a => chip({ facet: "audience", value: a, label: a, active: st.audience === a, count: count(f.audiences, a), color: AUDIENCE_COLORS[a] })).join("");
    const show = SHOW_OPTIONS.map(([v, label]) => chip({
      facet: "show", value: v, label, active: (st.show || "all") === v,
      count: v === "duplicates" ? st.duplicateCount : (["builtin", "user", "discovered"].includes(v) && !sourceView ? (f.show || {})[v] ?? 0 : null),
    })).join("");

    const active = [st.type, ...st.genres, st.audience].filter(Boolean);
    const activeLine = active.length ? `
      <div style="display: flex; align-items: center; gap: 10px; margin-top: 4px; font-size: 0.78rem; color: var(--text-muted);">
        <span>Filtered: ${active.map(esc).join(" · ")}${st.genres.size > 1 ? " <span style='color: var(--text-dim);'>(any of the selected genres)</span>" : ""}</span>
        <span class="toolbar-action-text" style="cursor: pointer;" data-facet="clear" data-value="">CLEAR FILTERS</span>
      </div>` : "";

    return row("TYPE", types) + row("GENRE", genres) + row("AUDIENCE", audiences) + row("SHOW", show) + activeLine;
  }

  window.renderTropeFacetFilters = renderTropeFacetFilters;
  window.TROPE_AUDIENCE_COLORS = AUDIENCE_COLORS;
})();
