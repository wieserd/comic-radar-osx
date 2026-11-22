/**
 * Manga Genre Profile Generator Client Module
 * static/js/modules/mangaProfile.js
 * 
 * Handles orthogonal taxonomy browsing, synonym discovery, character tag binding,
 * live soft consistency validation, 14-section concept generation, and Section 11.1 Markdown export.
 */

window.MangaProfile = (function () {
  let taxonomyDimensions = [
    { id: "character_concept", name: "Character Concept", selection_model: "multi" },
    { id: "relationship_theme", name: "Relationship / Theme", selection_model: "multi" },
    { id: "narrative_genre", name: "Narrative Genre", selection_model: "multi" },
    { id: "erotic_content", name: "Erotic Content Level", selection_model: "single" },
    { id: "setting", name: "Setting", selection_model: "multi" },
    { id: "target_demographic", name: "Target Demographic", selection_model: "multi" },
    { id: "content_rating", name: "Content Rating & Advisories", selection_model: "multi" },
    { id: "format", name: "Format & Publishing Structure", selection_model: "multi" },
    { id: "tone", name: "Tone & Emotional Atmosphere", selection_model: "multi" },
    { id: "visual_style", name: "Visual Style & Art Direction", selection_model: "multi" }
  ];
  let allTags = [];
  let currentSearchQuery = "";

  // Working Profile State
  const state = {
    projectId: null,
    title: "",
    notes: "",
    profile: {
      character_concept: [],
      relationship_theme: [],
      narrative_genre: [],
      erotic_content: "non_erotic",
      setting: []
    },
    metadata: {
      target_demographic: [],
      content_rating: [],
      tone: [],
      format: [],
      visual_style: []
    },
    characters: [
      { name: "Primary Lead", role: "Protagonist", tags: [], notes: "Central figure driving the narrative goal." },
      { name: "Deuteragonist / Foil", role: "Foil / Romantic Partner", tags: [], notes: "Interpersonal foil with contrasting worldview." }
    ],
    latestConcept: null,
    latestMarkdown: "",
    warnings: []
  };

  const DIM_COLORS = {
    character_concept: { border: "rgba(0, 245, 212, 0.4)", bg: "rgba(0, 245, 212, 0.12)", text: "var(--neon-cyan)" },
    relationship_theme: { border: "rgba(168, 85, 247, 0.4)", bg: "rgba(168, 85, 247, 0.12)", text: "#c084fc" },
    narrative_genre: { border: "rgba(56, 189, 248, 0.4)", bg: "rgba(56, 189, 248, 0.12)", text: "#38bdf8" },
    erotic_content: { border: "rgba(244, 63, 94, 0.4)", bg: "rgba(244, 63, 94, 0.12)", text: "#f43f5e" },
    setting: { border: "rgba(251, 191, 36, 0.4)", bg: "rgba(251, 191, 36, 0.12)", text: "#fbbf24" },
    target_demographic: { border: "rgba(148, 163, 184, 0.4)", bg: "rgba(148, 163, 184, 0.12)", text: "#cbd5e1" },
    content_rating: { border: "rgba(239, 68, 68, 0.4)", bg: "rgba(239, 68, 68, 0.12)", text: "#fca5a5" },
    tone: { border: "rgba(168, 85, 247, 0.4)", bg: "rgba(168, 85, 247, 0.12)", text: "#d8b4fe" },
    format: { border: "rgba(45, 212, 191, 0.4)", bg: "rgba(45, 212, 191, 0.12)", text: "#5eead4" },
    visual_style: { border: "rgba(244, 114, 182, 0.4)", bg: "rgba(244, 114, 182, 0.12)", text: "#f472b6" },
  };

  async function initView() {
    await fetchTaxonomy();
    renderDimensions(currentSearchQuery);
    renderCharacters();
    validateProfile();
    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function fetchTaxonomy() {
    try {
      const res = await fetch("/api/manga-profile/taxonomy");
      if (!res.ok) throw new Error("Failed to load taxonomy from server");
      const data = await res.json();
      if (data.dimensions && data.dimensions.length) {
        taxonomyDimensions = data.dimensions;
      }
      if (data.tags && data.tags.length) {
        allTags = data.tags;
      }

      const countPill = document.getElementById("mangaProfileTaxonomyCount");
      if (countPill) {
        countPill.innerText = `${taxonomyDimensions.length} DIMENSIONS • ${allTags.length} TAGS`;
      }
    } catch (err) {
      console.error("[MangaProfile] Error fetching taxonomy:", err);
    }
  }

  function renderDimensions(searchQuery = "") {
    const q = (searchQuery || "").trim().toLowerCase();

    taxonomyDimensions.forEach(dim => {
      const container = document.getElementById(`dim-container-${dim.id}`);
      if (!container) return;

      const dimTags = allTags.filter(t => t.dimension_id === dim.id);

      if (!dimTags.length) {
        container.innerHTML = `<span style="font-size: 0.72rem; color: var(--text-dim); font-style: italic;">No tags registered yet.</span>`;
        return;
      }

      container.innerHTML = dimTags.map(tag => {
        const isSelected = isTagSelected(dim.id, tag.slug);
        const col = DIM_COLORS[dim.id] || DIM_COLORS.character_concept;

        // Search match detection
        const isSearchMatch = q && (
          tag.name.toLowerCase().includes(q) ||
          tag.slug.toLowerCase().includes(q) ||
          (tag.synonyms || []).some(s => s.toLowerCase().includes(q)) ||
          (tag.definition || "").toLowerCase().includes(q)
        );

        let activeStyle = "";
        if (isSelected) {
          activeStyle = `background: ${col.bg}; border-color: ${col.border}; color: ${col.text}; box-shadow: 0 0 10px ${col.bg}; font-weight: 700;`;
        } else {
          activeStyle = "background: rgba(15, 23, 42, 0.75); border-color: rgba(255, 255, 255, 0.14); color: #94a3b8;";
        }

        if (q) {
          if (isSearchMatch) {
            activeStyle += " outline: 2px solid var(--neon-cyan); opacity: 1; transform: scale(1.03);";
          } else {
            activeStyle += " opacity: 0.35;";
          }
        }

        const synCount = (tag.synonyms && tag.synonyms.length) ? `• Synonyms: ${tag.synonyms.join(", ")}` : "";

        return `
          <button type="button" 
                  class="manga-tag-chip" 
                  data-dim="${dim.id}" 
                  data-slug="${tag.slug}"
                  onclick="window.MangaProfile.toggleTag('${dim.id}', '${tag.slug}')"
                  title="${escapeHtml(tag.definition || tag.name)} ${escapeHtml(synCount)}"
                  style="cursor: pointer; padding: 5px 11px; border-radius: 6px; border: 1px solid; font-size: 0.78rem; font-family: var(--font-mono); transition: all 0.15s ease; display: inline-flex; align-items: center; gap: 5px; ${activeStyle}">
            <span>${escapeHtml(tag.name)}</span>
            ${isSelected ? '<i data-lucide="check" style="width: 11px; height: 11px;"></i>' : ''}
          </button>
        `;
      }).join("");

      updateDimensionBadge(dim.id);
    });

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function isTagSelected(dimId, slug) {
    if (dimId in state.profile) {
      const val = state.profile[dimId];
      return Array.isArray(val) ? val.includes(slug) : val === slug;
    }
    if (dimId in state.metadata) {
      const val = state.metadata[dimId];
      return Array.isArray(val) ? val.includes(slug) : val === slug;
    }
    return false;
  }

  function toggleTag(dimId, slug) {
    const dim = taxonomyDimensions.find(d => d.id === dimId);
    const isSingle = dim && dim.selection_model === "single";

    let targetBag = (dimId in state.profile) ? state.profile : state.metadata;

    if (isSingle) {
      targetBag[dimId] = slug;
    } else {
      if (!Array.isArray(targetBag[dimId])) targetBag[dimId] = [];
      const idx = targetBag[dimId].indexOf(slug);
      if (idx >= 0) {
        targetBag[dimId].splice(idx, 1);
      } else {
        targetBag[dimId].push(slug);
      }
    }

    renderDimensions(currentSearchQuery);
    if (currentSearchQuery) {
      executeSearch();
    }
    validateProfile();
  }

  function updateDimensionBadge(dimId) {
    const badge = document.getElementById(`badge-count-${dimId}`);
    if (!badge) return;

    const val = (dimId in state.profile) ? state.profile[dimId] : state.metadata[dimId];
    if (Array.isArray(val)) {
      badge.innerText = `${val.length} Selected`;
    } else {
      const tag = allTags.find(t => t.slug === val);
      badge.innerText = tag ? tag.name : (val || "Default");
    }
  }

  function handleSearchInput(query) {
    currentSearchQuery = (query || "").trim();
    executeSearch();
  }

  function executeSearch() {
    const input = document.getElementById("mangaProfileSearchInput");
    const q = (currentSearchQuery || (input ? input.value : "")).trim().toLowerCase();
    currentSearchQuery = q;

    const resultsBox = document.getElementById("mangaProfileSearchResultsBox");
    const hitsContainer = document.getElementById("mangaProfileQuickSearchHits");

    if (!q) {
      if (resultsBox) resultsBox.style.display = "none";
      if (hitsContainer) hitsContainer.innerHTML = "";
      renderDimensions("");
      return;
    }

    const matches = allTags.filter(t => {
      const nameMatch = t.name.toLowerCase().includes(q);
      const slugMatch = t.slug.toLowerCase().includes(q);
      const synMatch = (t.synonyms || []).some(s => s.toLowerCase().includes(q));
      const defMatch = (t.definition || "").toLowerCase().includes(q);
      return nameMatch || slugMatch || synMatch || defMatch;
    });

    // 1. Update live dimension matrix highlighting
    renderDimensions(q);

    // 2. Render Search Results Drawer
    if (resultsBox) {
      resultsBox.style.display = "block";
      if (!matches.length) {
        resultsBox.innerHTML = `
          <div style="font-size: 0.80rem; color: var(--text-dim); padding: 8px 0; font-style: italic;">
            No taxonomy terms found matching "${escapeHtml(q)}". You can click <strong>+ Custom Tag</strong> above to register it!
          </div>
        `;
      } else {
        resultsBox.innerHTML = `
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <span style="font-size: 0.74rem; font-family: var(--font-mono); font-weight: 700; color: var(--neon-cyan);">
              FOUND ${matches.length} MATCHING TERMS FOR "${escapeHtml(q).toUpperCase()}" (Click to toggle):
            </span>
            <button type="button" class="btn-subtle" onclick="window.MangaProfile.clearSearch()" style="padding: 2px 7px; font-size: 0.68rem;">Close Results</button>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px;">
            ${matches.map(m => {
              const isSel = isTagSelected(m.dimension_id, m.slug);
              const col = DIM_COLORS[m.dimension_id] || DIM_COLORS.character_concept;
              const synList = (m.synonyms && m.synonyms.length) ? m.synonyms.join(", ") : "None";

              return `
                <div onclick="window.MangaProfile.toggleTag('${m.dimension_id}', '${m.slug}')"
                     style="cursor: pointer; background: rgba(15, 23, 42, 0.85); border: 1px solid ${isSel ? col.border : 'rgba(255,255,255,0.12)'}; box-shadow: ${isSel ? '0 0 10px ' + col.bg : 'none'}; border-radius: 6px; padding: 10px 12px; transition: all 0.15s ease;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <strong style="color: ${isSel ? col.text : '#fff'}; font-size: 0.86rem;">${escapeHtml(m.name)}</strong>
                    <span style="font-size: 0.66rem; font-family: var(--font-mono); padding: 1px 6px; border-radius: 4px; background: ${col.bg}; color: ${col.text}; border: 1px solid ${col.border};">
                      ${escapeHtml(m.dimension_id.replace('_', ' '))}
                    </span>
                  </div>
                  <div style="font-size: 0.74rem; color: #cbd5e1; line-height: 1.35; margin-bottom: 5px;">
                    ${escapeHtml(m.definition || "No definition provided.")}
                  </div>
                  <div style="font-size: 0.68rem; color: var(--text-dim); font-family: var(--font-mono);">
                    <strong>Synonyms:</strong> ${escapeHtml(synList)}
                  </div>
                  <div style="margin-top: 6px; font-size: 0.70rem; font-weight: 700; color: ${isSel ? 'var(--neon-emerald)' : 'var(--text-muted)'}; display: flex; align-items: center; gap: 4px;">
                    <i data-lucide="${isSel ? 'check-circle' : 'plus-circle'}" style="width: 12px; height: 12px;"></i>
                    <span>${isSel ? 'Selected in Profile' : 'Click to Add'}</span>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `;
      }
    }

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function clearSearch() {
    const input = document.getElementById("mangaProfileSearchInput");
    if (input) input.value = "";
    currentSearchQuery = "";
    const resultsBox = document.getElementById("mangaProfileSearchResultsBox");
    if (resultsBox) resultsBox.style.display = "none";
    const hitsContainer = document.getElementById("mangaProfileQuickSearchHits");
    if (hitsContainer) hitsContainer.innerHTML = "";
    renderDimensions("");
  }

  async function validateProfile() {
    try {
      const titleInput = document.getElementById("mangaProfileWorkingTitle");
      const notesInput = document.getElementById("mangaProfileUserNotes");
      if (titleInput) state.title = titleInput.value;
      if (notesInput) state.notes = notesInput.value;

      const res = await fetch("/api/manga-profile/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: state.title,
          notes: state.notes,
          profile: state.profile,
          metadata: state.metadata
        })
      });

      if (!res.ok) return;
      const data = await res.json();
      state.warnings = data.warnings || [];
      renderWarnings();
    } catch (err) {
      console.warn("[MangaProfile] Validation error:", err);
    }
  }

  function renderWarnings() {
    const list = document.getElementById("mangaProfileWarningsList");
    const badge = document.getElementById("mangaProfileCoherenceBadge");
    if (!list || !badge) return;

    if (!state.warnings.length) {
      badge.innerText = "HARMONIC";
      badge.style.background = "rgba(16, 185, 129, 0.15)";
      badge.style.color = "#10b981";
      badge.style.borderColor = "rgba(16, 185, 129, 0.3)";
      list.innerHTML = `<div style="color: var(--text-dim); font-style: italic;">All active dimensions maintain structural consistency. Creative freedom preserved without blocking.</div>`;
      return;
    }

    badge.innerText = `${state.warnings.length} ADVISORY`;
    badge.style.background = "rgba(251, 191, 36, 0.15)";
    badge.style.color = "#fbbf24";
    badge.style.borderColor = "rgba(251, 191, 36, 0.35)";

    list.innerHTML = state.warnings.map(w => {
      return `
        <div style="background: rgba(251, 191, 36, 0.08); border-left: 3px solid #fbbf24; padding: 6px 10px; border-radius: 4px;">
          <strong style="color: #fbbf24; font-size: 0.75rem; text-transform: uppercase;">${escapeHtml(w.title || w.code)}</strong>
          <div style="color: #e2e8f0; font-size: 0.74rem; margin-top: 2px;">${escapeHtml(w.message)}</div>
        </div>
      `;
    }).join("");
  }

  function renderCharacters() {
    const rosterList = document.getElementById("mangaProfileCharacterRosterList");
    if (!rosterList) return;

    if (!state.characters.length) {
      rosterList.innerHTML = `<div style="color: var(--text-dim); font-size: 0.76rem; font-style: italic;">No characters defined. Default lead and foil will be generated.</div>`;
      return;
    }

    rosterList.innerHTML = state.characters.map((char, idx) => {
      const charConceptTags = state.profile.character_concept || [];
      const tagsBadges = (char.tags && char.tags.length)
        ? char.tags.map(t => `<span style="padding: 1px 6px; border-radius: 4px; font-size: 0.68rem; background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan);">${escapeHtml(t)}</span>`).join(" ")
        : `<span style="font-size: 0.68rem; color: var(--text-dim);">Inherits general concepts (${charConceptTags.length})</span>`;

      return `
        <div style="background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 6px; padding: 8px 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <strong style="color: #fff; font-size: 0.82rem;">${escapeHtml(char.name)}</strong>
            <span style="font-size: 0.70rem; color: var(--neon-cyan); font-family: var(--font-mono);">${escapeHtml(char.role)}</span>
          </div>
          <div style="margin-top: 4px; display: flex; gap: 4px; flex-wrap: wrap; align-items: center;">
            ${tagsBadges}
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 6px;">
            <span style="font-size: 0.72rem; color: var(--text-dim); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px;">${escapeHtml(char.notes)}</span>
            <button type="button" class="btn-subtle" onclick="window.MangaProfile.removeCharacter(${idx})" style="padding: 1px 5px; font-size: 0.65rem; color: #f87171;">Remove</button>
          </div>
        </div>
      `;
    }).join("");
  }

  function addCharacterPrompt() {
    const name = prompt("Character Name (e.g. Kira Vance, Lord Kaelen):");
    if (!name || !name.trim()) return;
    const role = prompt("Role (e.g. Protagonist, Deuteragonist, Foil, Mentor):", "Protagonist");
    const notes = prompt("Concept Notes / Occupation:", "Navigating the central conflict.");

    state.characters.push({
      name: name.trim(),
      role: (role || "Cast").trim(),
      tags: [...(state.profile.character_concept || [])],
      notes: (notes || "").trim()
    });

    renderCharacters();
  }

  function removeCharacter(idx) {
    state.characters.splice(idx, 1);
    renderCharacters();
  }

  async function triggerGeneration() {
    const container = document.getElementById("mangaProfileConceptContainer");
    if (!container) return;

    const titleInput = document.getElementById("mangaProfileWorkingTitle");
    const notesInput = document.getElementById("mangaProfileUserNotes");
    if (titleInput && titleInput.value.trim()) state.title = titleInput.value.trim();
    if (notesInput) state.notes = notesInput.value.trim();

    container.innerHTML = `
      <div style="text-align: center; padding: 40px 10px; color: var(--neon-cyan);">
        <i data-lucide="loader-2" class="spin-animation" style="width: 28px; height: 28px; margin-bottom: 8px;"></i>
        <p style="font-size: 0.88rem; font-weight: 600;">Synthesizing 14-Section Concept Brief...</p>
        <p style="font-size: 0.76rem; color: var(--text-dim);">Applying orthogonal character bindings, narrative arc kishōtenketsu, and Section 11.1 serialization.</p>
      </div>
    `;
    if (typeof refreshIcons === "function") refreshIcons();

    try {
      const res = await fetch("/api/manga-profile/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: state.title || "Untitled Manga Project",
          notes: state.notes,
          profile: state.profile,
          metadata: state.metadata,
          characters: state.characters
        })
      });

      if (!res.ok) throw new Error("Concept generation failed");
      const concept = await res.json();
      state.latestConcept = concept;

      renderConceptBrief(concept);

      // Pre-fetch Markdown export
      fetchMarkdownExport();

      // Feedback: Toaster notification
      if (typeof showAppToast === "function") {
        showAppToast("Concept generated", "success");
      } else if (typeof window.showToast === "function") {
        window.showToast("Concept generated", "success");
      }

      // Feedback: Illuminate concept card for 10 seconds and scroll into view
      const conceptCard = document.getElementById("mangaProfileConceptCard");
      if (conceptCard) {
        conceptCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        conceptCard.classList.add("concept-card-illuminated");
        if (conceptCard._lightUpTimeout) {
          clearTimeout(conceptCard._lightUpTimeout);
        }
        conceptCard._lightUpTimeout = setTimeout(() => {
          conceptCard.classList.remove("concept-card-illuminated");
        }, 10000);
      }
    } catch (err) {
      console.error("[MangaProfile] Generation error:", err);
      container.innerHTML = `<div style="color: #f87171; padding: 20px; font-size: 0.82rem;">Failed to generate concept: ${escapeHtml(err.message)}</div>`;
    }
  }

  function renderConceptBrief(concept) {
    const container = document.getElementById("mangaProfileConceptContainer");
    if (!container) return;

    const sec = concept.sections || {};
    const title = concept.working_title || concept.title || "Manga Project";

    const sectionsList = [
      { key: "working_title", title: "1. Working Title", content: title },
      { key: "premise", title: "2. One-Sentence Premise", content: concept.premise || sec.logline },
      { key: "world_and_setting", title: "4. World and Setting", content: concept.world_and_setting || sec.setting_and_worldbuilding },
      { key: "relationship_configuration", title: "6. Relationship Configuration", content: concept.relationship_configuration },
      { key: "central_themes", title: "7. Central Themes", content: Array.isArray(concept.central_themes) ? concept.central_themes.map(t => `• ${t}`).join("\n") : concept.central_themes },
      { key: "narrative_structure", title: "8. Narrative Structure", content: concept.narrative_structure || sec.narrative_pacing },
      { key: "tone_and_atmosphere", title: "9. Tone and Atmosphere", content: concept.tone_and_atmosphere },
      { key: "conflict", title: "10. Conflict Engine", content: concept.conflict || sec.core_conflict },
      { key: "character_development", title: "11. Character Development", content: concept.character_development },
      { key: "suggested_story_arc", title: "12. Suggested Story Arc", content: Array.isArray(concept.suggested_story_arc) ? concept.suggested_story_arc.map(s => `• ${s}`).join("\n") : concept.suggested_story_arc },
      { key: "consistency_notes", title: "14. Consistency Notes", content: Array.isArray(concept.consistency_notes) ? concept.consistency_notes.map(n => `• ${n}`).join("\n") : concept.consistency_notes },
    ];

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 14px;">
        <div style="border-bottom: 1px solid rgba(255, 255, 255, 0.1); padding-bottom: 10px;">
          <span style="font-size: 0.68rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--neon-cyan);">ACTIVE BRIEF</span>
          <h4 style="font-size: 1.15rem; font-weight: 800; color: #fff; margin-top: 2px;">${escapeHtml(title)}</h4>
        </div>
        ${sectionsList.map(s => `
          <div style="background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 6px; padding: 10px 12px;">
            <div style="font-size: 0.72rem; text-transform: uppercase; font-family: var(--font-mono); color: #c084fc; font-weight: 700; margin-bottom: 4px;">${escapeHtml(s.title)}</div>
            <div style="font-size: 0.80rem; color: #e2e8f0; line-height: 1.5; white-space: pre-line;">${escapeHtml(s.content || "N/A")}</div>
          </div>
        `).join("")}
      </div>
    `;

    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function fetchMarkdownExport() {
    try {
      const res = await fetch("/api/manga-profile/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: state.title || "Untitled Manga Project",
          profile: state.profile,
          metadata: state.metadata,
          characters: state.characters,
          concept: state.latestConcept
        })
      });
      if (res.ok) {
        const data = await res.json();
        state.latestMarkdown = data.markdown || "";
      }
    } catch (err) {
      console.warn("[MangaProfile] Markdown export fetch error:", err);
    }
  }

  function exportMarkdownModal() {
    if (!state.latestMarkdown) {
      fetchMarkdownExport().then(() => openMarkdownModalUI());
    } else {
      openMarkdownModalUI();
    }
  }

  function openMarkdownModalUI() {
    const modal = document.getElementById("mangaProfileMarkdownExportModal");
    const textarea = document.getElementById("mangaProfileMarkdownExportText");
    if (!modal || !textarea) return;
    textarea.value = state.latestMarkdown || "# Generating Markdown...";
    modal.style.display = "flex";
  }

  function closeMarkdownModal() {
    const modal = document.getElementById("mangaProfileMarkdownExportModal");
    if (modal) modal.style.display = "none";
  }

  function copyMarkdownToClipboard() {
    if (!state.latestMarkdown) return;
    navigator.clipboard.writeText(state.latestMarkdown).then(() => {
      if (typeof window.showToast === "function") {
        window.showToast("Markdown copied to clipboard!");
      } else {
        alert("Section 11.1 Markdown copied to clipboard!");
      }
    });
  }

  function downloadMarkdownFile() {
    if (!state.latestMarkdown) return;
    const blob = new Blob([state.latestMarkdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const filename = `${(state.title || "manga_genre_profile").toLowerCase().replace(/[^a-z0-9_]+/g, "_")}.md`;
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function saveCurrentProject() {
    try {
      const titleInput = document.getElementById("mangaProfileWorkingTitle");
      const notesInput = document.getElementById("mangaProfileUserNotes");
      if (titleInput && titleInput.value.trim()) state.title = titleInput.value.trim();
      if (notesInput) state.notes = notesInput.value.trim();

      const projId = state.projectId || `proj-${Date.now().toString(36)}`;
      const res = await fetch("/api/manga-profile/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_id: projId,
          title: state.title || "Manga Project",
          notes: state.notes,
          profile: state.profile,
          metadata: state.metadata,
          characters: state.characters,
          concept: state.latestConcept
        })
      });

      if (!res.ok) throw new Error("Save project failed");
      const data = await res.json();
      state.projectId = data.project?.id || projId;

      if (typeof window.showToast === "function") {
        window.showToast(`Saved project "${state.title || 'Manga Project'}" to workspace database!`);
      } else {
        alert("Project saved successfully!");
      }
    } catch (err) {
      console.error("[MangaProfile] Save project error:", err);
      alert("Failed to save project: " + err.message);
    }
  }

  async function sendToConceptAndCore() {
    const titleInput = document.getElementById("mangaProfileWorkingTitle");
    const notesInput = document.getElementById("mangaProfileUserNotes");
    if (titleInput && titleInput.value.trim()) state.title = titleInput.value.trim();
    if (notesInput) state.notes = notesInput.value.trim();

    // 1. If concept hasn't been generated yet, synthesize it first
    if (!state.latestConcept) {
      if (typeof showAppToast === "function") {
        showAppToast("⚡ Synthesizing 14-Section Concept Brief before bridging...", "info");
      }
      await triggerGeneration();
    }
    const concept = state.latestConcept;
    if (!concept) {
      if (typeof showAppToast === "function") {
        showAppToast("Could not generate concept brief for Series Bible.", "error");
      }
      return;
    }

    // 2. Extract selected tags across all dimensions for tropes/badges
    const allSelectedTags = [];
    const extractTags = (collection) => {
      if (!collection) return;
      Object.values(collection).forEach(val => {
        if (Array.isArray(val)) {
          val.forEach(item => {
            const found = allTags.find(x => x.slug === item || x.name === item);
            const name = found ? found.name : item;
            if (name && !allSelectedTags.includes(name)) allSelectedTags.push(name);
          });
        } else if (val && typeof val === "string") {
          const found = allTags.find(x => x.slug === val || x.name === val);
          const name = found ? found.name : val;
          if (name && !allSelectedTags.includes(name)) allSelectedTags.push(name);
        }
      });
    };
    extractTags(state.profile);
    extractTags(state.metadata);

    const title = state.title || concept.working_title || concept.title || "Untitled Manga Project";
    const slug = (state.projectId || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).slice(0, 64);

    // 3. Format themes
    const themesList = Array.isArray(concept.central_themes)
      ? concept.central_themes.map((th, idx) => ({
          title: `Thematic Anchor ${idx + 1}`,
          desc: th
        }))
      : [
          { title: "Thematic Anchor 1", desc: concept.central_themes || "Emotional authenticity & agency" }
        ];

    // 4. Resolve demographics and tone
    const demoArray = (state.metadata?.target_demographic || []).map(s => {
      const t = allTags.find(x => x.slug === s);
      return t ? t.name : s;
    });
    const toneArray = (state.metadata?.tone || []).map(s => {
      const t = allTags.find(x => x.slug === s);
      return t ? t.name : s;
    });

    const payload = {
      title: title,
      slug: slug,
      logline: concept.premise || (concept.sections && concept.sections.logline) || "",
      premise: (concept.premise || "") + (concept.world_and_setting ? "\n\n" + concept.world_and_setting : ""),
      setting: concept.world_and_setting || (concept.sections && concept.sections.setting_and_worldbuilding) || "",
      conflict: concept.conflict || (concept.sections && concept.sections.core_conflict) || "",
      themes: themesList,
      demographics: {
        target_demographic: demoArray.join(", ") || "Manga & Graphic Novel Readership",
        tone_corridor: toneArray.join(" • ") || "Dramatic & Emotional Sincerity"
      },
      tropes: allSelectedTags.length > 0 ? allSelectedTags : ["Orthogonal Manga", "Multi-Dimensional"],
      format_profile: {
        format: (state.metadata?.format || []).join(", ") || "Serialized Manga",
        target_audience: demoArray.join(", ") || "General Readership"
      },
      buyer_psychology: {
        why_it_sells: `High reader appetite for orthogonal ${allSelectedTags.slice(0, 3).join(", ")} dynamics without stereotyping.`,
        cliche_trap: "Avoid predictable character stereotyping; maintain strict character autonomy and balanced relationship pacing.",
        niche_craving: "Satisfies audience appetite for nuanced emotional sincerity, earned vulnerability, and rich atmospheric setting."
      },
      module_data: {
        character_bible: concept.main_character_concepts || [],
        chapter_outline: concept.chapter_outline || [],
        narrative_structure: concept.narrative_structure || "",
        relationship_configuration: concept.relationship_configuration || "",
        consistency_notes: concept.consistency_notes || []
      }
    };

    try {
      const res = await fetch("/api/series-bible/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.bible) {
        // Also persist in background to Manga projects DB
        saveCurrentProject().catch(() => {});

        if (window.SeriesBible) {
          if (typeof window.SeriesBible.fetchSavedBibles === "function") {
            await window.SeriesBible.fetchSavedBibles();
          }
          if (typeof window.SeriesBible.loadSelectedBible === "function") {
            await window.SeriesBible.loadSelectedBible(data.bible.slug);
          }
        }

        if (typeof showAppToast === "function") {
          showAppToast("✓ Bridged to Concept & Core as Active Series!", "success");
        } else if (typeof window.showToast === "function") {
          window.showToast("✓ Bridged to Concept & Core as Active Series!", "success");
        }

        if (typeof switchView === "function") {
          switchView("view-concept-dossier", "Series Bible > Concept & Narrative Core");
        }
      } else {
        throw new Error(data.error || "Save to Series Bible failed");
      }
    } catch (err) {
      console.error("[MangaProfile] sendToConceptAndCore error:", err);
      if (typeof showAppToast === "function") {
        showAppToast("Failed to bridge concept: " + err.message, "error");
      } else {
        alert("Failed to bridge concept: " + err.message);
      }
    }
  }

  async function promoteToStage04Validation() {
    if (!state.latestConcept) {
      if (typeof showAppToast === "function") {
        showAppToast("⚡ Synthesizing 14-Section Concept Brief before promoting...", "info");
      }
      await triggerGeneration();
    }
    const concept = state.latestConcept;
    if (!concept) {
      alert("No concept available to promote. Please click Generate Concept first.");
      return;
    }
    const title = state.title || concept.working_title || concept.title || "Untitled Manga Project";
    const slug = (state.projectId || title.toLowerCase().replace(/[^a-z0-9]+/g, "-")).slice(0, 64);

    const dossier = {
      title: title,
      working_title: title,
      slug: slug,
      logline: concept.premise || (concept.sections && concept.sections.logline) || "",
      premise: (concept.premise || "") + (concept.world_and_setting ? "\n\n" + concept.world_and_setting : ""),
      setting: concept.world_and_setting || (concept.sections && concept.sections.setting_and_worldbuilding) || "",
      conflict: concept.conflict || (concept.sections && concept.sections.core_conflict) || "",
      themes: concept.central_themes || ["Identity & Agency"],
      sections: concept.sections || {}
    };

    if (window.PipelineBridge?.promoteConceptToValidation) {
      await window.PipelineBridge.promoteConceptToValidation(dossier, slug);
    }
  }

  function toggleMetadataSection() {
    const drawer = document.getElementById("mangaProfileMetadataDrawer");
    const chevron = document.getElementById("mangaProfileMetadataChevron");
    if (!drawer) return;
    const isOpen = drawer.style.display !== "none";
    drawer.style.display = isOpen ? "none" : "block";
    if (chevron) {
      chevron.style.transform = isOpen ? "rotate(0deg)" : "rotate(180deg)";
    }
  }

  function openCustomTagModal() {
    const modal = document.getElementById("mangaProfileCustomTagModal");
    if (modal) modal.style.display = "flex";
  }

  function closeCustomTagModal() {
    const modal = document.getElementById("mangaProfileCustomTagModal");
    if (modal) modal.style.display = "none";
  }

  async function submitCustomTag() {
    const dimSelect = document.getElementById("mangaCustomTagDimSelect");
    const nameInput = document.getElementById("mangaCustomTagNameInput");
    const defInput = document.getElementById("mangaCustomTagDefInput");
    const synsInput = document.getElementById("mangaCustomTagSynonymsInput");

    if (!nameInput || !nameInput.value.trim()) {
      alert("Tag Name is required.");
      return;
    }

    const dimId = dimSelect ? dimSelect.value : "character_concept";
    const name = nameInput.value.trim();
    const definition = defInput ? defInput.value.trim() : "";
    const rawSyns = synsInput ? synsInput.value : "";
    const synonyms = rawSyns.split(",").map(s => s.trim()).filter(Boolean);

    try {
      const res = await fetch("/api/manga-profile/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dimension_id: dimId,
          name: name,
          definition: definition,
          synonyms: synonyms
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Registration failed");
      }

      await fetchTaxonomy();
      renderDimensions();
      closeCustomTagModal();

      if (nameInput) nameInput.value = "";
      if (defInput) defInput.value = "";
      if (synsInput) synsInput.value = "";

      if (typeof window.showToast === "function") {
        window.showToast(`Custom tag "${name}" registered successfully!`);
      }
    } catch (err) {
      alert("Error adding custom tag: " + err.message);
    }
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Auto-initialize when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initView();
    });
  } else {
    initView();
  }

  return {
    initView,
    toggleTag,
    handleSearchInput,
    executeSearch,
    clearSearch,
    validateProfile,
    triggerGeneration,
    exportMarkdownModal,
    closeMarkdownModal,
    copyMarkdownToClipboard,
    downloadMarkdownFile,
    saveCurrentProject,
    sendToConceptAndCore,
    promoteToStage04Validation,
    addCharacterPrompt,
    removeCharacter,
    toggleMetadataSection,
    openCustomTagModal,
    closeCustomTagModal,
    submitCustomTag
  };
})();
