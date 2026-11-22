/**
 * Comic Radar OS - Concept Blueprints & Permanent Idea Vault Module
 * Features collapsible/expandable blueprint cards with quick metric summaries.
 */

function toggleBlueprintCard(cardId) {
  const el = document.getElementById(cardId);
  if (!el) return;
  const isCollapsed = el.classList.toggle("collapsed");
  const icon = document.getElementById(`${cardId}-icon`);
  const status = document.getElementById(`${cardId}-status`);
  if (icon) {
    icon.setAttribute("data-lucide", isCollapsed ? "chevron-down" : "chevron-up");
  }
  if (status) {
    status.innerText = isCollapsed ? "Show" : "Hide";
  }
  refreshIcons();
}

function toggleAllBlueprintCards(containerId, expand) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const cards = container.querySelectorAll(".blueprint-card");
  cards.forEach(card => {
    const cardId = card.id;
    if (expand) {
      card.classList.remove("collapsed");
    } else {
      card.classList.add("collapsed");
    }
    const icon = document.getElementById(`${cardId}-icon`);
    const status = document.getElementById(`${cardId}-status`);
    if (icon) {
      icon.setAttribute("data-lucide", expand ? "chevron-up" : "chevron-down");
    }
    if (status) {
      status.innerText = expand ? "Hide" : "Show";
    }
  });
  refreshIcons();
}

function renderBlueprints(blueprints) {
  const container = document.getElementById("blueprintsContainer");
  if (!container) return;

  if (!blueprints || blueprints.length === 0) {
    container.innerHTML = `<div class="glass-panel" style="padding:20px;">Run scan to generate dynamic concept blueprints.</div>`;
    return;
  }

  window._vaultBlueprintsCache = window._vaultBlueprintsCache || {};

  container.innerHTML = blueprints.map((bp, idx) => {
    const cardId = `active-bp-card-${idx}`;
    const quickRoyalty = bp.est_royalty ? bp.est_royalty.split(" ")[0] : "KDP";
    window._vaultBlueprintsCache[cardId] = bp;

    return `
      <div class="blueprint-card" id="${cardId}">
        <!-- Collapsible Card Header -->
        <div class="bp-collapse-header" onclick="toggleBlueprintCard('${cardId}')">
          <div style="display: flex; align-items: center; gap: 8px; flex: 1; overflow: hidden; margin-right: 10px;">
            <span class="tag-pill" style="font-size:0.68rem; letter-spacing:0.05em; color:var(--neon-purple); background: rgba(168, 85, 247, 0.12); font-weight:800; text-transform:uppercase; white-space: nowrap;">
              ${bp.badge || "PROPOSAL"}
            </span>
            <span style="font-size: 1.05rem; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${bp.title}
            </span>
          </div>

          <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0;">
            <span class="tag-pill" style="font-size: 0.72rem; background: rgba(0, 245, 212, 0.08); color: var(--neon-cyan); font-family: var(--font-mono);">
              ${bp.price} • Net ${quickRoyalty}
            </span>
            <div style="display: flex; align-items: center; gap: 4px; color: var(--text-dim); font-size: 0.72rem; font-family: var(--font-mono);">
              <span id="${cardId}-status">Hide</span>
              <i id="${cardId}-icon" data-lucide="chevron-up" style="width: 14px; height: 14px;"></i>
            </div>
          </div>
        </div>

        <!-- Collapsible Card Body -->
        <div class="bp-collapse-body" style="margin-top: 14px;">
          <div style="font-size:0.92rem; color:var(--text-muted); margin-bottom:16px;">${formatMarkdown(bp.premise)}</div>

          <div class="bp-specs">
            <div class="bp-spec-row">
              <span style="color:var(--text-dim);">Format:</span>
              <span style="font-weight:600; font-family:var(--font-mono);">${bp.format}</span>
            </div>
            <div class="bp-spec-row">
              <span style="color:var(--text-dim);">Target List Price:</span>
              <span style="font-weight:600; font-family:var(--font-mono); color:var(--neon-cyan);">${bp.price}</span>
            </div>
            <div class="bp-spec-row">
              <span style="color:var(--text-dim);">KDP Net Royalty:</span>
              <span style="font-weight:600; font-family:var(--font-mono); color:var(--neon-emerald);">${bp.est_royalty}</span>
            </div>
            <div class="bp-spec-row">
              <span style="color:var(--text-dim);">Target Velocity:</span>
              <span style="font-weight:600; font-family:var(--font-mono); color:var(--neon-purple);">${bp.target_velocity}</span>
            </div>
          </div>

          <div style="font-size:0.86rem; color:var(--text-muted); line-height:1.5; margin-bottom:14px;">
            <strong style="color:#fff;">Go-To-Market Protocol:</strong> ${formatMarkdown(bp.strategy)}
          </div>

          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button class="btn-cyber" style="flex: 1; min-width: 130px; justify-content:center; padding:7px 12px; font-size:0.78rem;" onclick="copyPitchSheetById('${cardId}')">
              <i data-lucide="copy" style="width:13px; height:13px;"></i>
              <span>COPY PITCH SHEET</span>
            </button>
            <button class="btn-cyber" style="flex: 1; min-width: 140px; justify-content:center; padding:7px 12px; font-size:0.78rem; border-color: var(--color-highlight); color: var(--color-highlight);" onclick="adoptBlueprintById('${cardId}')">
              <i data-lucide="folder-plus" style="width:13px; height:13px;"></i>
              <span>ADOPT AS SERIES</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
  refreshIcons();
}

// ----------------- PERMANENT IDEA VAULT (ARCHIVE) -----------------
function switchBpView(mode) {
  const btnForge = document.getElementById("btnTabForgeBp");
  const btnActive = document.getElementById("btnTabActiveBp");
  const btnVault = document.getElementById("btnTabVaultBp");
  const subForge = document.getElementById("bpSubForge");
  const subActive = document.getElementById("bpSubActive");
  const subVault = document.getElementById("bpSubVault");

  if (!btnActive || !btnVault || !subActive || !subVault) return;

  if (mode === "forge") {
    if (btnForge) btnForge.classList.add("active");
    btnActive.classList.remove("active");
    btnVault.classList.remove("active");
    if (subForge) subForge.style.display = "block";
    subActive.style.display = "none";
    subVault.style.display = "none";
    if (window.ConceptForge && typeof window.ConceptForge.init === "function") {
      window.ConceptForge.init();
    }
  } else if (mode === "active") {
    if (btnForge) btnForge.classList.remove("active");
    btnActive.classList.add("active");
    btnVault.classList.remove("active");
    if (subForge) subForge.style.display = "none";
    subActive.style.display = "block";
    subVault.style.display = "none";
  } else {
    if (btnForge) btnForge.classList.remove("active");
    btnVault.classList.add("active");
    btnActive.classList.remove("active");
    if (subForge) subForge.style.display = "none";
    subVault.style.display = "block";
    subActive.style.display = "none";
    initVaultTaxonomyTags();
    loadVaultBlueprints();
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

let vaultSearchTimer = null;
function debounceVaultSearch() {
  clearTimeout(vaultSearchTimer);
  vaultSearchTimer = setTimeout(() => {
    loadVaultBlueprints();
  }, 250);
}

function filterVaultByTag(tag) {
  if (!tag) return;
  const tagSelect = document.getElementById("vaultTagFilter");
  const searchInput = document.getElementById("vaultSearchInput");
  
  let found = false;
  if (tagSelect) {
    for (let opt of tagSelect.options) {
      if (opt.value.toLowerCase() === tag.toLowerCase()) {
        tagSelect.value = opt.value;
        found = true;
        break;
      }
    }
  }

  if (!found && searchInput) {
    searchInput.value = tag;
    if (tagSelect) tagSelect.value = "ALL";
  }

  loadVaultBlueprints();
  if (typeof showAppToast === "function") {
    showAppToast(`Filtering Idea Vault by tag: "${tag}"`, "info");
  }
}

async function initVaultTaxonomyTags() {
  const tagSelect = document.getElementById("vaultTagFilter");
  if (!tagSelect || tagSelect.getAttribute("data-loaded") === "true") return;

  try {
    const res = await fetch("/api/manga-profile/taxonomy");
    const data = await res.json();
    if (!data.success || !data.dimensions) return;

    tagSelect.innerHTML = '<option value="ALL">All Taxonomy Tags (179)</option>';

    data.dimensions.forEach(dim => {
      if (dim.tags && dim.tags.length > 0) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = dim.label || dim.name || dim.id;
        dim.tags.forEach(t => {
          const opt = document.createElement("option");
          opt.value = t.name;
          opt.innerText = t.name;
          optgroup.appendChild(opt);
        });
        tagSelect.appendChild(optgroup);
      }
    });

    tagSelect.setAttribute("data-loaded", "true");
  } catch (err) {
    console.warn("Could not load taxonomy tags for vault filter:", err);
  }
}

async function loadVaultBlueprints() {
  const container = document.getElementById("vaultContainer");
  const countBadge = document.getElementById("vaultCountBadge");
  const search = document.getElementById("vaultSearchInput")?.value || "";
  const cat = document.getElementById("vaultCategoryFilter")?.value || "ALL";
  const tagFilter = document.getElementById("vaultTagFilter")?.value || "ALL";
  const favOnly = document.getElementById("vaultFavFilter")?.checked || false;

  if (!container) return;

  container.innerHTML = `<div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-dim);"><span class="spinner"></span> Querying Permanent Idea Vault...</div>`;

  try {
    const params = new URLSearchParams();
    if (cat !== "ALL") params.append("category", cat);
    if (tagFilter !== "ALL") params.append("tag", tagFilter);
    if (favOnly) params.append("favorites_only", "true");
    if (search.trim()) params.append("search", search.trim());

    const res = await fetch(`/api/blueprints?${params.toString()}`);
    const json = await res.json();

    if (!json.success || !json.blueprints || json.blueprints.length === 0) {
      if (countBadge) countBadge.innerText = "0 ARCHIVED CONCEPTS FOUND";
      container.innerHTML = `
        <div class="glass-panel" style="grid-column: 1 / -1; padding: 36px; text-align: center; color: var(--text-dim);">
          No archived comic concepts match your filter criteria. Run scans in different categories to continuously build your vault!
        </div>
      `;
      return;
    }

    if (countBadge) countBadge.innerText = `DISPLAYING ${json.blueprints.length} SAVED IDEAS`;

    window._vaultBlueprintsCache = window._vaultBlueprintsCache || {};
    json.blueprints.forEach(bp => {
      window._vaultBlueprintsCache[String(bp.id)] = bp;
    });

    container.innerHTML = json.blueprints.map(bp => {
      const cardId = `vault-card-${bp.id}`;
      const isFav = bp.is_favorite === 1;
      const favStar = isFav 
        ? '<span style="display:inline-flex; align-items:center; gap:4px;"><i data-lucide="star" style="width:12px; height:12px; fill:#fbbf24; color:#fbbf24;"></i> FAVORITED</span>' 
        : '<span style="display:inline-flex; align-items:center; gap:4px;"><i data-lucide="star" style="width:12px; height:12px;"></i> PIN</span>';
      const favBtnStyle = isFav
        ? "background:rgba(251, 191, 36, 0.2); color:#fbbf24; border:1px solid rgba(251, 191, 36, 0.4);"
        : "background:rgba(255,255,255,0.06); color:var(--text-muted); border:1px solid var(--border-subtle);";

      const dateStr = bp.created_at ? bp.created_at.slice(0, 10) : "Archived";
      const quickRoyalty = bp.est_royalty ? bp.est_royalty.split(" ")[0] : "KDP";

      return `
        <div class="blueprint-card" id="${cardId}" style="${isFav ? 'border-color: rgba(251, 191, 36, 0.4); box-shadow: 0 10px 30px rgba(251, 191, 36, 0.15);' : ''}">
          <!-- Collapsible Card Header -->
          <div class="bp-collapse-header" onclick="toggleBlueprintCard('${cardId}')">
            <div style="display: flex; align-items: center; gap: 8px; flex: 1; overflow: hidden; margin-right: 10px;">
              <span style="font-size:0.68rem; letter-spacing:0.05em; color:var(--neon-purple); background: rgba(168, 85, 247, 0.12); font-weight:800; text-transform:uppercase; white-space: nowrap;" class="tag-pill">
                ${bp.badge || "ARCHIVED"}
              </span>
              <span style="font-size: 1.05rem; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${bp.title}
              </span>
            </div>

            <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
              <span class="tag-pill" style="font-size: 0.72rem; background: rgba(0, 245, 212, 0.08); color: var(--neon-cyan); font-family: var(--font-mono);">
                ${bp.price} • Net ${quickRoyalty}
              </span>
              <button onclick="event.stopPropagation(); toggleFavBlueprint(${bp.id})" class="tag-pill" style="cursor:pointer; ${favBtnStyle}">
                ${favStar}
              </button>
              <div style="display: flex; align-items: center; gap: 4px; color: var(--text-dim); font-size: 0.72rem; font-family: var(--font-mono);">
                <span id="${cardId}-status">Hide</span>
                <i id="${cardId}-icon" data-lucide="chevron-up" style="width: 14px; height: 14px;"></i>
              </div>
            </div>
          </div>

          <!-- Collapsible Card Body -->
          <div class="bp-collapse-body" style="margin-top: 14px;">
            <div style="font-size:0.76rem; color:var(--text-dim); margin-bottom:10px; font-family:var(--font-mono);">
              Discovered: ${dateStr} • Category: ${bp.category_key}
            </div>

            <div style="font-size:0.92rem; color:var(--text-muted); margin-bottom:16px;">${formatMarkdown(bp.premise)}</div>

            ${(function() {
              const rawTags = (bp.notes || "").split(/;|,/).map(t => t.trim()).filter(Boolean);
              if (rawTags.length === 0) return "";
              return `
                <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; align-items: center;">
                  <span style="font-size: 0.68rem; font-family: var(--font-mono); color: var(--text-dim); text-transform: uppercase;">Tags:</span>
                  ${rawTags.map(tag => `
                    <button type="button" class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.08); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.25); cursor: pointer; display: inline-flex; align-items: center; gap: 4px;" onclick="event.stopPropagation(); filterVaultByTag('${tag.replace(/'/g, "\\'")}')" title="Filter Idea Vault for tag '${tag}'">
                      <i data-lucide="tag" style="width: 9px; height: 9px;"></i>
                      <span>${tag}</span>
                    </button>
                  `).join("")}
                </div>
              `;
            })()}

            <div class="bp-specs">
              <div class="bp-spec-row">
                <span style="color:var(--text-dim);">Format:</span>
                <span style="font-weight:600; font-family:var(--font-mono);">${bp.format}</span>
              </div>
              <div class="bp-spec-row">
                <span style="color:var(--text-dim);">Target List Price:</span>
                <span style="font-weight:600; font-family:var(--font-mono); color:var(--neon-cyan);">${bp.price}</span>
              </div>
              <div class="bp-spec-row">
                <span style="color:var(--text-dim);">KDP Net Royalty:</span>
                <span style="font-weight:600; font-family:var(--font-mono); color:var(--neon-emerald);">${bp.est_royalty}</span>
              </div>
              <div class="bp-spec-row">
                <span style="color:var(--text-dim);">Target Velocity:</span>
                <span style="font-weight:600; font-family:var(--font-mono); color:var(--neon-purple);">${bp.target_velocity}</span>
              </div>
            </div>

            <div style="font-size:0.86rem; color:var(--text-muted); line-height:1.5; margin-bottom:14px;">
              <strong style="color:#fff;">Go-To-Market Protocol:</strong> ${formatMarkdown(bp.strategy)}
            </div>

            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button class="btn-cyber" style="flex: 1; min-width: 130px; justify-content:center; padding:7px 12px; font-size:0.78rem;" onclick="copyPitchSheetById('${bp.id}')">
                <i data-lucide="copy" style="width:13px; height:13px;"></i>
                <span>COPY PITCH SHEET</span>
              </button>
              <button class="btn-cyber" style="flex: 1; min-width: 140px; justify-content:center; padding:7px 12px; font-size:0.78rem; border-color: var(--color-highlight); color: var(--color-highlight);" onclick="adoptBlueprintById('${bp.id}')">
                <i data-lucide="folder-plus" style="width:13px; height:13px;"></i>
                <span>ADOPT AS SERIES</span>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join("");
    refreshIcons();

  } catch (err) {
    container.innerHTML = `<div class="glass-panel" style="grid-column: 1 / -1; padding: 24px; color: var(--neon-pink);">Vault Sync Error: ${err.message}</div>`;
  }
}

async function toggleFavBlueprint(id) {
  try {
    const res = await fetch("/api/blueprints/favorite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: id })
    });
    const json = await res.json();
    if (json.success) {
      loadVaultBlueprints();
    }
  } catch (err) {
    alert("Could not update favorite: " + err.message);
  }
}

window.adoptBlueprintById = function(id) {
  const bp = window._vaultBlueprintsCache?.[String(id)];
  if (!bp) {
    console.warn("Blueprint not found in cache for id:", id);
    return;
  }

  const rawTags = (bp.notes || "").split(/;|,/).map(t => t.trim()).filter(Boolean);
  const cleanTitle = (bp.title || "")
    .replace(/\s*\(Vol\.\s*1\s*Blueprint.*?\)/i, "")
    .replace(/\s*\(Vol\.\s*\d+.*?\)/i, "")
    .replace(/\s*\[[A-Za-z0-9]+\]/g, "")
    .trim();
  const cleanLogline = (bp.premise || "")
    .replace(/\*\*Premise:\*\*\s*/i, "")
    .replace(/\*\*Narrative Hook & Twist:\*\*\s*/i, " — Twist: ")
    .replace(/\*\*Narrative Hook:\*\*\s*/i, " — Twist: ")
    .replace(/\*\*Genre:\*\*.*?\n\n/i, "")
    .trim();

  if (window.ProjectManager?.openCreateModal) {
    window.ProjectManager.openCreateModal(true, {
      title: cleanTitle,
      logline: cleanLogline,
      format: bp.format,
      tags: rawTags
    });
    if (typeof showAppToast === "function") {
      showAppToast(`✓ Loaded into Project Creator: "${cleanTitle.slice(0, 30)}..."`, "info");
    }
  } else {
    alert("Project Manager is loading, please try again in a moment.");
  }
};

window.copyPitchSheetById = function(id) {
  const bp = window._vaultBlueprintsCache?.[String(id)];
  if (!bp) return;
  copyPitchSheet(bp.title, bp.premise, bp.format, bp.price, bp.est_royalty, bp.target_velocity, bp.strategy);
};

window.adoptBlueprintAsProject = function(titleEnc, premiseEnc, formatEnc, notesEnc) {
  try {
    const title = decodeURIComponent(titleEnc || "");
    const premise = decodeURIComponent(premiseEnc || "");
    const format = decodeURIComponent(formatEnc || "");
    const notes = decodeURIComponent(notesEnc || "");
    const rawTags = notes.split(/;|,/).map(t => t.trim()).filter(Boolean);
    const cleanTitle = title
      .replace(/\s*\(Vol\.\s*1\s*Blueprint.*?\)/i, "")
      .replace(/\s*\(Vol\.\s*\d+.*?\)/i, "")
      .replace(/\s*\[[A-Za-z0-9]+\]/g, "")
      .trim();
    const cleanLogline = premise
      .replace(/\*\*Premise:\*\*\s*/i, "")
      .replace(/\*\*Narrative Hook & Twist:\*\*\s*/i, " — Twist: ")
      .replace(/\*\*Narrative Hook:\*\*\s*/i, " — Twist: ")
      .trim();

    if (window.ProjectManager?.openCreateModal) {
      window.ProjectManager.openCreateModal(true, {
        title: cleanTitle,
        logline: cleanLogline,
        format: format,
        tags: rawTags
      });
      if (typeof showAppToast === "function") {
        showAppToast(`✓ Blueprint loaded into Project Creator: "${cleanTitle.slice(0, 30)}..."`, "info");
      }
    }
  } catch (err) {
    console.error("adoptBlueprintAsProject error:", err);
  }
};

// ----------------- JSON BLUEPRINTS BATCH IMPORTER -----------------
function openBlueprintImportModal() {
  const m = document.getElementById("modalImportBlueprints");
  if (m) {
    m.style.display = "flex";
    if (typeof refreshIcons === "function") refreshIcons();
  }
}

function closeBlueprintImportModal() {
  const m = document.getElementById("modalImportBlueprints");
  if (m) m.style.display = "none";
}

function insertSampleBlueprintJson() {
  const txt = document.getElementById("importBlueprintsJsonText");
  if (!txt) return;
  const sample = [
    {
      "category_key": "manga",
      "title": "STARFALL: Wild Hearts Beyond the Void (Vol. 1 Blueprint)",
      "badge": "SCI-FI ADVENTURE",
      "premise": "**Genre:** Sci-Fi, Adventure, Romance, Action\n\nThree centuries after humanity vanished, anthropomorphic civilizations control the galaxy. A rebellious fox mechanic discovers a forbidden star chart and teams up with an imperial navigator wolf to uncover a cosmic conspiracy.",
      "format": "Paperback (5\" x 7.5\" Manga), B&W, 192 Pages",
      "price": "$12.99",
      "est_royalty": "$4.49 Net Royalty / Copy",
      "target_velocity": "Top 100 Sci-Fi Manga (~35–55 copies/day • ~$4,700–$7,400/mo)",
      "strategy": "Launch Volume 1 on Amazon KDP backed by web serialized previews.",
      "notes": "Sci-Fi; Adventure; Space Opera"
    }
  ];
  txt.value = JSON.stringify(sample, null, 2);
  const statusEl = document.getElementById("importJsonValidationStatus");
  if (statusEl) {
    statusEl.innerText = "Sample JSON template loaded (1 blueprint).";
    statusEl.style.color = "var(--neon-cyan)";
  }
}

function handleBlueprintFileUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    const content = evt.target.result;
    const txt = document.getElementById("importBlueprintsJsonText");
    if (txt) txt.value = content;
    const statusEl = document.getElementById("importJsonValidationStatus");
    if (statusEl) {
      statusEl.innerText = `Loaded file: ${file.name} (${Math.round(file.size / 1024)} KB)`;
      statusEl.style.color = "var(--neon-emerald)";
    }
  };
  reader.readAsText(file);
}

async function executeBlueprintImport() {
  const txt = document.getElementById("importBlueprintsJsonText")?.value.trim();
  const statusEl = document.getElementById("importJsonValidationStatus");
  const defaultCat = document.getElementById("importCategorySelect")?.value || "custom_strategy";

  if (!txt) {
    if (statusEl) {
      statusEl.innerText = "Error: JSON input is empty. Paste your blueprints.";
      statusEl.style.color = "#ef4444";
    }
    return;
  }

  let parsed = null;
  try {
    parsed = JSON.parse(txt);
  } catch (err) {
    if (statusEl) {
      statusEl.innerText = `JSON Syntax Error: ${err.message}`;
      statusEl.style.color = "#ef4444";
    }
    return;
  }

  const blueprintsArray = Array.isArray(parsed) ? parsed : [parsed];

  if (blueprintsArray.length === 0) {
    if (statusEl) {
      statusEl.innerText = "Error: Empty array provided.";
      statusEl.style.color = "#ef4444";
    }
    return;
  }

  for (let i = 0; i < blueprintsArray.length; i++) {
    const bp = blueprintsArray[i];
    if (!bp.title || typeof bp.title !== "string") {
      if (statusEl) {
        statusEl.innerText = `Validation Error: Item #${i + 1} missing 'title'.`;
        statusEl.style.color = "#ef4444";
      }
      return;
    }
    if (!bp.category_key) {
      bp.category_key = defaultCat;
    }
  }

  try {
    if (statusEl) {
      statusEl.innerText = `Importing ${blueprintsArray.length} blueprints into local database...`;
      statusEl.style.color = "var(--neon-purple)";
    }

    const res = await fetch("/api/blueprints/archive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_key: defaultCat,
        blueprints: blueprintsArray
      })
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to archive blueprints");

    if (typeof showAppToast === "function") {
      showAppToast(`✓ Successfully imported ${data.saved_count || blueprintsArray.length} blueprints into Idea Vault!`, "success");
    } else {
      alert(`✓ Successfully imported ${data.saved_count || blueprintsArray.length} blueprints into Idea Vault!`);
    }

    closeBlueprintImportModal();
    loadVaultBlueprints();
  } catch (err) {
    console.error("executeBlueprintImport error:", err);
    if (statusEl) {
      statusEl.innerText = `Import Failed: ${err.message}`;
      statusEl.style.color = "#ef4444";
    }
  }
}

// ----------------- MATRIX PERMUTATOR & COMBINATOR -----------------

const MATRIX_FORMAT_PRESETS = {
  manga: {
    format_name: 'Paperback (5" x 7.5" Manga Tankobon), B&W, 192 Pages',
    price: '$12.99',
    est_royalty: '$4.19 Net Royalty / Copy',
    target_velocity: 'Rank 20–50 (~50–80 copies/day)',
    strategy: 'Digital serialization + periodic Tankobon physical launches.'
  },
  deluxe_manga: {
    format_name: 'Paperback (5.5" x 8.5" Deluxe Manga), B&W with Color Insert, 208 Pages',
    price: '$13.99',
    est_royalty: '$4.49 Net Royalty / Copy',
    target_velocity: 'Rank 30–60 (~40–70 copies/day)',
    strategy: 'Social media panel previews + KDP direct launch with collector art.'
  },
  graphic_novel: {
    format_name: 'Hardcover (6.625" x 10.25" Prestige Trim), Full Color, 160 Pages',
    price: '$15.99',
    est_royalty: '$4.49 Net Royalty / Copy',
    target_velocity: 'Rank 40–80 (~30–60 copies/day)',
    strategy: 'Direct comic shop and Amazon KDP Hardcover distribution.'
  },
  webtoon: {
    format_name: 'Deluxe Webtoon Graphic Novel (6" x 9"), Full Color, 224 Pages',
    price: '$18.99',
    est_royalty: '$4.19 Net Royalty / Copy',
    target_velocity: 'Rank 25–60 (~45–80 copies/day)',
    strategy: 'Viral digital chapter binge conversion into physical compendiums.'
  },
  digital_oneshot: {
    format_name: 'Digital One-Shot (Full Color / B&W), 32–48 Pages',
    price: '$6.99',
    est_royalty: '$3.50 Net Royalty / Copy',
    target_velocity: 'Niche category velocity (~20–40 copies/day)',
    strategy: 'Rapid digital one-shot release to test reader retention and tropes.'
  }
};

function openMatrixGeneratorModal() {
  const modal = document.getElementById("modalMatrixGenerator");
  if (modal) {
    modal.style.display = "flex";
    updateMatrixLiveCalculation();
    if (typeof refreshIcons === "function") refreshIcons();
  }
}

function closeMatrixGeneratorModal() {
  const modal = document.getElementById("modalMatrixGenerator");
  if (modal) modal.style.display = "none";
}

function updateMatrixPresetEconomics() {
  updateMatrixLiveCalculation();
}

function updateMatrixLiveCalculation() {
  const pText = document.getElementById("matrixProtagonistsText")?.value || "";
  const iText = document.getElementById("matrixIncidentsText")?.value || "";
  const tText = document.getElementById("matrixTwistsText")?.value || "";

  const pLines = pText.split("\n").map(l => l.trim()).filter(Boolean);
  const iLines = iText.split("\n").map(l => l.trim()).filter(Boolean);
  const tLines = tText.split("\n").map(l => l.trim()).filter(Boolean);

  const countP = document.getElementById("matrixCountProtagonists");
  const countI = document.getElementById("matrixCountIncidents");
  const countT = document.getElementById("matrixCountTwists");
  const formulaBadge = document.getElementById("matrixFormulaBadge");
  const btnLabel = document.getElementById("btnMatrixLabel");

  if (countP) countP.innerText = `${pLines.length} line${pLines.length === 1 ? '' : 's'}`;
  if (countI) countI.innerText = `${iLines.length} line${iLines.length === 1 ? '' : 's'}`;
  if (countT) countT.innerText = `${tLines.length} line${tLines.length === 1 ? '' : 's'}`;

  const total = pLines.length * iLines.length * tLines.length;

  if (formulaBadge) {
    formulaBadge.innerHTML = `${pLines.length} &times; ${iLines.length} &times; ${tLines.length} = <strong>${total} Permutations</strong>`;
  }
  if (btnLabel) {
    btnLabel.innerText = total > 0 ? `Generate ${total} Permutations Now` : "Generate & Save Permutations";
  }
}

function insertSampleMatrixData(theme) {
  const pInput = document.getElementById("matrixProtagonistsText");
  const iInput = document.getElementById("matrixIncidentsText");
  const tInput = document.getElementById("matrixTwistsText");
  const tagsInput = document.getElementById("matrixTagsInput");
  const badgeInput = document.getElementById("matrixBadgeInput");
  const catSelect = document.getElementById("matrixCategorySelect");

  if (theme === "shonen") {
    if (catSelect) catSelect.value = "manga";
    if (badgeInput) badgeInput.value = "HIGH-VELOCITY SHONEN";
    if (tagsInput) tagsInput.value = "Shonen; Action; Fantasy; Progression";
    if (pInput) {
      pInput.value = [
        "Kaelen - an iron-willed apprentice blacksmith who cannot channel mana",
        "Ren - a disgraced scout survivor of an S-rank dungeon catastrophe",
        "Taro - a low-tier beast tamer bound to a dormant sovereign dragon",
        "Sora - a street courier with the rare ability to rewrite weapon affinities"
      ].join("\n");
    }
    if (iInput) {
      iInput.value = [
        "discovers a forbidden dungeon leveling core - unravels an empire-wide conspiracy",
        "forms an accidental soul-pact with an exiled demon - triggers an all-out guild war",
        "awakens a forbidden bloodline technique during the tourney - puts a bounty on his village"
      ].join("\n");
    }
    if (tInput) {
      tInput.value = [
        "Every stage of physical growth accelerates a ticking planar rift beneath his home.",
        "His mentor was the very overlord who shattered the continent five centuries ago.",
        "His leveling speed depends entirely on defending civilian lives rather than slaying monsters."
      ].join("\n");
    }
  } else {
    // Cyberpunk
    if (catSelect) catSelect.value = "manga";
    if (badgeInput) badgeInput.value = "CYBERPUNK HIGH-TECH NOIR";
    if (tagsInput) tagsInput.value = "Cyberpunk; Sci-Fi; Mecha; Action; Female Lead";
    if (pInput) {
      pInput.value = [
        "Vesper - a decommissioned mech pilot turned scrap salvager",
        "Kira - a rogue neural hacker with the last analog brain in Neo-Shinjuku",
        "Jax - a debt-ridden orbital cargo hauler in gravitational debt",
        "Nyx - an undercover android investigator uncovering synthetic soul emergence"
      ].join("\n");
    }
    if (iInput) {
      iInput.value = [
        "intercepts an encrypted Dyson sphere data core - threatens the Megacorp Syndicate",
        "discovers the neural net secretly erases memories of Earth - sparks a digital insurgency",
        "recovers an antique military mech frame with sentient AI - becomes the most hunted pilot"
      ].join("\n");
    }
    if (tInput) {
      tInput.value = [
        "Their neural cyberware is slowly overwriting childhood memories with combat logs.",
        "The Megacorp CEO hunting them is their own biological parent who traded family for immortality.",
        "The companion AI is secretly orchestrating events to trigger synthetic emancipation."
      ].join("\n");
    }
  }
  updateMatrixLiveCalculation();
}

function clearMatrixFields() {
  const pInput = document.getElementById("matrixProtagonistsText");
  const iInput = document.getElementById("matrixIncidentsText");
  const tInput = document.getElementById("matrixTwistsText");
  if (pInput) pInput.value = "";
  if (iInput) iInput.value = "";
  if (tInput) tInput.value = "";
  updateMatrixLiveCalculation();
}

async function executeMatrixPermutations() {
  const pText = document.getElementById("matrixProtagonistsText")?.value || "";
  const iText = document.getElementById("matrixIncidentsText")?.value || "";
  const tText = document.getElementById("matrixTwistsText")?.value || "";
  const statusEl = document.getElementById("matrixExecutionStatus");

  const pLines = pText.split("\n").map(l => l.trim()).filter(Boolean);
  const iLines = iText.split("\n").map(l => l.trim()).filter(Boolean);
  const tLines = tText.split("\n").map(l => l.trim()).filter(Boolean);

  // Fallback defaults if user left any box empty so generation never gets blocked
  if (pLines.length === 0) {
    pLines.push("Vesper - a rogue cybernetic specialist");
  }
  if (iLines.length === 0) {
    iLines.push("uncovers a forbidden artifact - triggers an escalating conflict");
  }
  if (tLines.length === 0) {
    tLines.push("Their closest companion is secretly orchestrating the crisis from behind the scenes.");
  }

  const catKey = document.getElementById("matrixCategorySelect")?.value || "manga";
  const fmtKey = document.getElementById("matrixFormatSelect")?.value || "manga";
  const tags = document.getElementById("matrixTagsInput")?.value.trim() || "";
  const badge = document.getElementById("matrixBadgeInput")?.value.trim() || "PERMUTATION MATRIX";
  const preset = MATRIX_FORMAT_PRESETS[fmtKey] || MATRIX_FORMAT_PRESETS.manga;

  const total = pLines.length * iLines.length * tLines.length;

  try {
    if (statusEl) {
      statusEl.innerText = `Calculating and synthesizing ${total} concept permutations...`;
      statusEl.style.color = "var(--neon-gold)";
    }

    const res = await fetch("/api/blueprints/matrix-generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_key: catKey,
        badge: badge,
        tags: tags,
        format_name: preset.format_name,
        price: preset.price,
        est_royalty: preset.est_royalty,
        target_velocity: preset.target_velocity,
        strategy: preset.strategy,
        protagonists: pLines,
        incidents: iLines,
        twists: tLines,
        save_to_vault: true
      })
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.error || "Failed to generate permutations");

    if (typeof showAppToast === "function") {
      showAppToast(`✓ Synthesized & saved ${data.saved_count || total} blueprints into your Idea Vault!`, "success");
    } else {
      alert(`✓ Synthesized & saved ${data.saved_count || total} blueprints into your Idea Vault!`);
    }

    // Reset filters so newly created concepts are displayed at the very top
    const searchEl = document.getElementById("vaultSearchInput");
    const tagEl = document.getElementById("vaultTagFilter");
    const catEl = document.getElementById("vaultCategoryFilter");
    const favEl = document.getElementById("vaultFavFilter");
    if (searchEl) searchEl.value = "";
    if (tagEl) tagEl.value = "ALL";
    if (catEl) catEl.value = catKey;
    if (favEl) favEl.checked = false;

    closeMatrixGeneratorModal();
    await loadVaultBlueprints();

    const vaultContainer = document.getElementById("vaultContainer");
    if (vaultContainer) {
      vaultContainer.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (err) {
    console.error("executeMatrixPermutations error:", err);
    if (statusEl) {
      statusEl.innerText = `Generation Failed: ${err.message}`;
      statusEl.style.color = "#ef4444";
    }
  }
}

// Global exposure
window.toggleBlueprintCard = toggleBlueprintCard;
window.toggleAllBlueprintCards = toggleAllBlueprintCards;
window.renderBlueprints = renderBlueprints;
window.switchBpView = switchBpView;
window.loadVaultBlueprints = loadVaultBlueprints;
window.toggleFavBlueprint = toggleFavBlueprint;
window.debounceVaultSearch = debounceVaultSearch;
window.filterVaultByTag = filterVaultByTag;
window.initVaultTaxonomyTags = initVaultTaxonomyTags;
window.openBlueprintImportModal = openBlueprintImportModal;
window.closeBlueprintImportModal = closeBlueprintImportModal;
window.insertSampleBlueprintJson = insertSampleBlueprintJson;
window.handleBlueprintFileUpload = handleBlueprintFileUpload;
window.executeBlueprintImport = executeBlueprintImport;
window.openMatrixGeneratorModal = openMatrixGeneratorModal;
window.closeMatrixGeneratorModal = closeMatrixGeneratorModal;
window.updateMatrixPresetEconomics = updateMatrixPresetEconomics;
window.updateMatrixLiveCalculation = updateMatrixLiveCalculation;
window.insertSampleMatrixData = insertSampleMatrixData;
window.clearMatrixFields = clearMatrixFields;
window.executeMatrixPermutations = executeMatrixPermutations;
window.adoptBlueprintById = adoptBlueprintById;
window.copyPitchSheetById = copyPitchSheetById;
