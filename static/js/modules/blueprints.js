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

  container.innerHTML = blueprints.map((bp, idx) => {
    const cardId = `active-bp-card-${idx}`;
    const quickRoyalty = bp.est_royalty ? bp.est_royalty.split(" ")[0] : "KDP";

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

          <button class="btn-cyber" style="width:100%; justify-content:center; padding:7px 12px; font-size:0.78rem;" onclick="copyPitchSheet('${encodeURIComponent(bp.title)}', '${encodeURIComponent(bp.premise)}', '${encodeURIComponent(bp.format)}', '${encodeURIComponent(bp.price)}', '${encodeURIComponent(bp.est_royalty)}', '${encodeURIComponent(bp.target_velocity)}', '${encodeURIComponent(bp.strategy)}')">
            <i data-lucide="copy" style="width:13px; height:13px;"></i>
            <span>COPY PITCH SHEET</span>
          </button>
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
    loadVaultBlueprints();
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

async function loadVaultBlueprints() {
  const container = document.getElementById("vaultContainer");
  const countBadge = document.getElementById("vaultCountBadge");
  const search = document.getElementById("vaultSearchInput")?.value || "";
  const cat = document.getElementById("vaultCategoryFilter")?.value || "ALL";
  const favOnly = document.getElementById("vaultFavFilter")?.checked || false;

  if (!container) return;

  container.innerHTML = `<div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-dim);"><span class="spinner"></span> Querying Permanent Idea Vault...</div>`;

  try {
    const params = new URLSearchParams();
    if (cat !== "ALL") params.append("category", cat);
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

            <button class="btn-cyber" style="width:100%; justify-content:center; padding:7px 12px; font-size:0.78rem;" onclick="copyPitchSheet('${encodeURIComponent(bp.title)}', '${encodeURIComponent(bp.premise)}', '${encodeURIComponent(bp.format)}', '${encodeURIComponent(bp.price)}', '${encodeURIComponent(bp.est_royalty)}', '${encodeURIComponent(bp.target_velocity)}', '${encodeURIComponent(bp.strategy)}')">
              <i data-lucide="copy" style="width:13px; height:13px;"></i>
              <span>COPY PITCH SHEET</span>
            </button>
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

// Global exposure
window.toggleBlueprintCard = toggleBlueprintCard;
window.toggleAllBlueprintCards = toggleAllBlueprintCards;
window.renderBlueprints = renderBlueprints;
window.switchBpView = switchBpView;
window.loadVaultBlueprints = loadVaultBlueprints;
window.toggleFavBlueprint = toggleFavBlueprint;
