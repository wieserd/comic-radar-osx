/**
 * Comic Radar OS - Forensic Snapshots Module (snapshots.js)
 * Manages starred ASIN reports, timestamped intelligence snapshots,
 * Active Intel vs. Cold Storage, JSON Import, and Single/Batch JSON Export.
 * Fully localized in English.
 */

window.snapshotsState = {
  snapshots: [],
  isLoading: false,
  searchTerm: "",
  currentTab: "active", // "active" or "cold_storage"
  counts: { active: 0, cold_storage: 0, models: 0, total: 0 },
  selectedIds: new Set()
};

async function loadForensicSnapshotsHub() {
  const container = document.getElementById("forensicSnapshotsContainer");
  if (!container) return;

  const isCold = window.snapshotsState.currentTab === "cold_storage";
  const loadingMsg = isCold 
    ? "Accessing Cold Storage Chamber..." 
    : "Loading Active Forensic Snapshots...";

  container.innerHTML = `
    <div style="display: flex; justify-content: center; align-items: center; min-height: 240px; color: ${isCold ? '#93c5fd' : 'var(--neon-cyan)'}; font-family: var(--font-mono);">
      <div style="text-align: center;">
        <span class="spinner" style="width: 24px; height: 24px; margin-bottom: 12px; display: inline-block;"></span>
        <div style="font-size: 0.88rem; letter-spacing: 0.05em;">${loadingMsg}</div>
      </div>
    </div>
  `;

  try {
    const searchParam = window.snapshotsState.searchTerm ? `&search=${encodeURIComponent(window.snapshotsState.searchTerm)}` : "";
    const coldParam = isCold ? "1" : "0";
    const res = await fetch(`/api/snapshots?cold_storage=${coldParam}${searchParam}`);
    const data = await res.json();
    if (!data.success) {
      container.innerHTML = `<div class="error-box">Error loading snapshots: ${escapeHtml(data.error || "Unknown error")}</div>`;
      return;
    }

    window.snapshotsState.snapshots = data.snapshots || [];
    if (data.counts) {
      window.snapshotsState.counts = data.counts;
    }
    renderForensicSnapshots();
  } catch (err) {
    console.error("loadForensicSnapshotsHub error:", err);
    container.innerHTML = `<div class="error-box">Network telemetry fault accessing snapshot archives.</div>`;
  }
}

function switchSnapshotTab(tabName) {
  if (window.snapshotsState.currentTab === tabName) return;
  window.snapshotsState.currentTab = tabName;
  window.snapshotsState.selectedIds.clear();
  loadForensicSnapshotsHub();
}

function renderForensicSnapshots() {
  const container = document.getElementById("forensicSnapshotsContainer");
  if (!container) return;

  const snaps = window.snapshotsState.snapshots || [];
  const currentTab = window.snapshotsState.currentTab || "active";
  const isCold = currentTab === "cold_storage";
  const counts = window.snapshotsState.counts || { active: 0, cold_storage: 0, models: 0, total: 0 };
  const selectedCount = window.snapshotsState.selectedIds.size;
  const allVisibleSelected = snaps.length > 0 && snaps.every(s => window.snapshotsState.selectedIds.has(s.id));

  const html = `
    <!-- Hidden File Input for JSON Import -->
    <input type="file" id="snapshotImportFileInput" accept=".json" style="display:none;" onchange="handleSnapshotFileImport(event)">

    <!-- Segmented Navigation & Top Toolbar -->
    <div class="glass-panel" style="padding: 14px 18px; margin-bottom: 16px; border-radius: 12px; background: rgba(15, 23, 42, 0.65);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
        
        <!-- Left: Futuristic Cryo-Tabs -->
        <div style="display: flex; align-items: center; gap: 8px;">
          <button onclick="switchSnapshotTab('active')" 
            class="snapshot-tab-btn ${!isCold ? 'active-tab' : ''}" 
            title="Active snapshots in primary workspace stream">
            <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${!isCold ? 'var(--neon-cyan)' : 'var(--text-dim)'}; box-shadow: ${!isCold ? '0 0 8px var(--neon-cyan)' : 'none'};"></span>
            <span>ACTIVE INTEL</span>
            <span class="tag-pill" style="font-size: 0.68rem; padding: 1px 6px; background: rgba(0,0,0,0.3); color: inherit;">
              ${counts.active || 0}
            </span>
          </button>

          <button onclick="switchSnapshotTab('cold_storage')" 
            class="snapshot-tab-btn cold-tab ${isCold ? 'active-tab' : ''}" 
            title="Archived & stashed snapshots safely frozen in cold storage">
            <i data-lucide="snowflake" style="width: 14px; height: 14px; color: ${isCold ? '#93c5fd' : 'var(--text-dim)'};"></i>
            <span>COLD STORAGE</span>
            <span class="tag-pill" style="font-size: 0.68rem; padding: 1px 6px; background: rgba(0,0,0,0.3); color: inherit;">
              ${counts.cold_storage || 0}
            </span>
          </button>
        </div>

        <!-- Right: Import / Export / Search Controls -->
        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; flex: 1; min-width: 280px;">
          
          <!-- Search Input -->
          <div style="position: relative; flex: 1; min-width: 180px; max-width: 320px;">
            <input type="text" id="snapshotSearchInput" 
              placeholder="${isCold ? 'Search cold storage chamber...' : 'Filter active snapshots...'}" 
              value="${escapeHtml(window.snapshotsState.searchTerm)}"
              style="width: 100%; padding-left: 32px; font-size: 0.82rem; padding-top: 6px; padding-bottom: 6px;"
              oninput="handleSnapshotSearch(this.value)">
            <i data-lucide="search" style="position: absolute; left: 10px; top: 50%; transform: translateY(-50%); width: 13px; height: 13px; color: var(--text-dim);"></i>
          </div>

          <!-- Import JSON Action -->
          <button onclick="triggerSnapshotImport()" class="btn-cyber-outline" style="padding: 6px 12px; font-size: 0.78rem; display: inline-flex; align-items: center; gap: 5px;" title="Import forensic snapshots from a JSON file directly into Active Intel">
            <i data-lucide="upload" style="width: 13px; height: 13px; color: var(--neon-cyan);"></i>
            <span>Import JSON</span>
          </button>

          <!-- Export All Action -->
          <button onclick="exportAllSnapshots()" class="btn-cyber-outline" style="padding: 6px 12px; font-size: 0.78rem; display: inline-flex; align-items: center; gap: 5px;" title="Export all historical snapshots as a complete JSON archive">
            <i data-lucide="download" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
            <span>Export All</span>
          </button>

          <!-- Reload Button -->
          <button onclick="loadForensicSnapshotsHub()" class="btn-cyber-outline" style="padding: 6px 10px; font-size: 0.78rem;" title="Reload Snapshot Telemetry">
            <i data-lucide="refresh-cw" style="width: 13px; height: 13px;"></i>
          </button>
        </div>

      </div>
    </div>

    <!-- Batch Selection Toolbar (Appears when items are selected) -->
    ${selectedCount > 0 ? `
      <div class="snapshot-batch-bar">
        <div style="display: flex; align-items: center; gap: 10px;">
          <input type="checkbox" ${allVisibleSelected ? 'checked' : ''} onchange="toggleSelectAllVisible()" style="accent-color: var(--neon-cyan); width: 15px; height: 15px; cursor: pointer;">
          <span style="font-size: 0.82rem; font-weight: 700; color: #fff;">
            <strong style="color: var(--neon-cyan);">${selectedCount}</strong> snapshot(s) selected
          </span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
          <button onclick="exportSelectedSnapshots()" class="btn-cyber" style="padding: 5px 12px; font-size: 0.75rem; display: inline-flex; align-items: center; gap: 5px;" title="Export checked snapshots as JSON">
            <i data-lucide="download" style="width: 12px; height: 12px;"></i>
            <span>Export Selected (${selectedCount})</span>
          </button>

          <button onclick="batchToggleColdStorage()" class="${isCold ? 'btn-reheat-snapshot' : 'btn-cryo-toggle'}" style="padding: 5px 11px; font-size: 0.75rem;">
            <i data-lucide="${isCold ? 'flame' : 'snowflake'}" style="width: 12px; height: 12px;"></i>
            <span>${isCold ? 'Thaw to Active' : 'Freeze Selected'}</span>
          </button>

          <button onclick="batchDeleteSelected()" class="btn-cyber-outline" style="padding: 5px 10px; font-size: 0.75rem; border-color: rgba(255,0,110,0.3); color: var(--neon-pink);" title="Delete selected snapshots">
            <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
            <span>Delete</span>
          </button>

          <button onclick="clearSnapshotSelection()" class="btn-cyber-outline" style="padding: 5px 9px; font-size: 0.72rem; color: var(--text-dim);" title="Clear selection">
            <span>Deselect</span>
          </button>
        </div>
      </div>
    ` : ''}

    <!-- Snapshots List or Empty State -->
    ${snaps.length === 0 ? renderEmptySnapshotsState() : `
      <div style="display: flex; flex-direction: column; gap: 10px;">
        ${snaps.map(s => renderSnapshotCard(s, isCold)).join('')}
      </div>
    `}
  `;

  container.innerHTML = html;
  refreshIcons();
}

function renderSnapshotCard(s, isCold) {
  const asin = s.asin || "";
  const title = s.title || "Unknown Title";
  const author = s.author || "Unknown Creator";
  const price = s.price || 0.0;
  const rating = s.rating || 0.0;
  const reviews = s.reviews_count || 0;
  const bsr = s.bsr_rank || "--";
  const coverUrl = s.image_url || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80";
  const timestamp = s.snapshot_at || "";
  const notes = s.notes || "";
  const isModel = !!s.is_model;
  const isSelected = window.snapshotsState.selectedIds.has(s.id);

  return `
    <div class="glass-panel snapshot-compact-card ${isCold ? 'frozen' : ''}" style="${isSelected ? 'border-color: var(--neon-cyan) !important;' : ''}">
      
      <!-- Main Horizontal Row -->
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;">
        
        <!-- Left: Checkbox + Cover + Metadata -->
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 280px;">
          
          <!-- Selection Checkbox -->
          <input type="checkbox" ${isSelected ? 'checked' : ''} 
            onchange="toggleSnapshotSelection(${s.id})" 
            style="accent-color: var(--neon-cyan); width: 16px; height: 16px; cursor: pointer; flex-shrink: 0;" 
            title="Select snapshot for batch actions">

          <!-- Compact Cover -->
          <div style="width: 46px; height: 65px; flex-shrink: 0; position: relative;">
            <img src="${escapeHtml(coverUrl)}" alt="Cover" style="width: 100%; height: 100%; object-fit: cover; border-radius: 4px; border: 1px solid rgba(255,255,255,0.15); box-shadow: 0 2px 8px rgba(0,0,0,0.45);">
            ${isCold ? `
              <div style="position: absolute; top: 2px; right: 2px; background: rgba(15, 23, 42, 0.85); border-radius: 3px; padding: 2px; line-height: 1;" title="Frozen in Cold Storage">
                <i data-lucide="snowflake" style="width: 10px; height: 10px; color: #93c5fd;"></i>
              </div>
            ` : ''}
          </div>

          <!-- Info & Metrics -->
          <div style="flex: 1; min-width: 200px;">
            <div style="display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-bottom: 2px;">
              <h4 style="font-size: 0.95rem; font-weight: 800; color: #fff; margin: 0; line-height: 1.25;">
                ${escapeHtml(title)}
              </h4>
              <span style="font-size: 0.8rem; color: var(--text-muted);">
                by <strong style="color: #e2e8f0;">${escapeHtml(author)}</strong>
              </span>
            </div>

            <!-- Telemetry Pills Row -->
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-top: 4px;">
              <span class="tag-pill" style="background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.35); font-size: 0.70rem; font-family: var(--font-mono); font-weight: 700; padding: 2px 7px;">
                📅 ${formatSnapshotDate(timestamp)}
              </span>
              <span class="tag-pill" style="background: rgba(0, 245, 212, 0.08); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.25); font-size: 0.70rem; font-family: var(--font-mono); font-weight: 800; padding: 2px 7px;">
                BSR #${bsr}
              </span>
              <span class="tag-pill" style="background: rgba(255, 255, 255, 0.05); color: #fff; font-size: 0.70rem; font-weight: 700; padding: 2px 7px;">
                ${formatCurrency(price)}
              </span>
              <span class="tag-pill" style="background: rgba(255, 255, 255, 0.03); color: var(--text-muted); font-size: 0.70rem; padding: 2px 6px;">
                ${escapeHtml(s.format || "Paperback")}
              </span>
              ${isCold ? `
                <span class="tag-pill" style="background: rgba(96, 165, 250, 0.16); color: #93c5fd; border: 1px solid rgba(96, 165, 250, 0.4); font-size: 0.70rem; font-family: var(--font-mono); font-weight: 800; padding: 2px 7px;">
                  ❄️ COLD STORAGE
                </span>
              ` : ''}
              ${isModel ? `
                <span class="tag-pill" style="background: rgba(168, 85, 247, 0.2); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.5); font-size: 0.70rem; font-weight: 800; padding: 2px 7px;">
                  ⭐ MODEL BOOK
                </span>
              ` : ''}
              ${rating ? `
                <span style="font-size: 0.72rem; color: var(--neon-gold); font-weight: 700; display: inline-flex; align-items: center; gap: 3px;">
                  ★ ${rating.toFixed(1)} <span style="color: var(--text-dim); font-size: 0.68rem;">(${reviews})</span>
                </span>
              ` : ''}
            </div>
          </div>
        </div>

        <!-- Right: Actions + Cold Storage + Export -->
        <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0; flex-wrap: wrap;">
          
          <!-- Cold Storage Freeze / Thaw Toggle Button (Symbol only) -->
          ${isCold ? `
            <button onclick="toggleSnapshotColdStorage(${s.id})" class="btn-snapshot-action" style="border-color: rgba(255, 140, 0, 0.4); background: rgba(255, 107, 0, 0.15);" title="Thaw snapshot and restore to Active Intel stream">
              <i data-lucide="flame" style="width: 13px; height: 13px; color: #ffb703;"></i>
            </button>
          ` : `
            <button onclick="toggleSnapshotColdStorage(${s.id})" class="btn-snapshot-action" title="Move to Cold Storage (Freeze)">
              <i data-lucide="snowflake" style="width: 13px; height: 13px; color: #93c5fd;"></i>
            </button>
          `}

          <!-- Model Toggle Button (Book symbol only) -->
          <button onclick="toggleSnapshotModel(${s.id})" class="btn-snapshot-action" style="${isModel ? 'border-color: var(--neon-purple); background: rgba(168, 85, 247, 0.25); color: #fff;' : ''}" title="${isModel ? 'Tagged as Benchmark Model Book (Click to unset)' : 'Tag as Benchmark Model Book for Hypotheses'}">
            <i data-lucide="book" style="width: 13px; height: 13px; ${isModel ? 'color: var(--neon-purple); fill: currentColor;' : 'color: #c084fc;'}"></i>
          </button>

          <!-- Restore in Lab Button (Zap symbol only) -->
          <button onclick="openSnapshotInLab(${s.id})" class="btn-snapshot-action" title="Restore complete forensic dossier into ASIN Lab">
            <i data-lucide="zap" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
          </button>

          <!-- Single Export JSON Button (Download symbol only) -->
          <button onclick="exportSingleSnapshot(${s.id})" class="btn-snapshot-action" title="Export this snapshot as JSON">
            <i data-lucide="download" style="width: 13px; height: 13px; color: var(--neon-cyan);"></i>
          </button>

          <!-- External Amazon Link -->
          <a href="https://www.amazon.com/dp/${escapeHtml(asin)}" target="_blank" rel="noopener" title="Open live Amazon listing" style="color: var(--text-dim); display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 6px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); transition: all 0.15s ease;" onmouseover="this.style.color='#fff'; this.style.borderColor='rgba(255,255,255,0.2)'" onmouseout="this.style.color='var(--text-dim)'; this.style.borderColor='rgba(255,255,255,0.08)'">
            <i data-lucide="external-link" style="width: 12px; height: 12px;"></i>
          </a>

          <!-- Delete Snapshot -->
          <button onclick="deleteSnapshot(${s.id})" title="Delete this snapshot" style="background: rgba(255, 0, 110, 0.06); border: 1px solid rgba(255, 0, 110, 0.15); color: var(--text-dim); cursor: pointer; width: 28px; height: 28px; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; transition: all 0.15s ease;" onmouseover="this.style.color='var(--neon-pink)'; this.style.borderColor='var(--neon-pink)'; this.style.background='rgba(255, 0, 110, 0.15)'" onmouseout="this.style.color='var(--text-dim)'; this.style.borderColor='rgba(255, 0, 110, 0.15)'; this.style.background='rgba(255, 0, 110, 0.06)'">
            <i data-lucide="trash-2" style="width: 12px; height: 12px;"></i>
          </button>
        </div>

      </div>

      <!-- Collapsible Slimline Notes Bar -->
      <details style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 6px; margin-top: 4px;">
        <summary class="snapshot-note-toggle">
          <i data-lucide="edit-3" style="width: 12px; height: 12px; color: var(--neon-gold);"></i>
          <span>${notes ? `Note: "${escapeHtml(notes.length > 60 ? notes.slice(0, 57) + '...' : notes)}"` : 'Add strategic notes...'}</span>
          <span id="snapSaveStatus-${s.id}" style="font-size: 0.70rem; color: var(--text-dim); font-family: var(--font-mono); margin-left: auto;"></span>
        </summary>
        <div style="margin-top: 6px; display: flex; gap: 8px; align-items: center;">
          <input type="text" id="snapNotesInput-${s.id}" value="${escapeHtml(notes)}" placeholder="e.g. 'Adopt high-contrast neon cover style for Volume 3. Viral Reddit breakout...'" style="flex: 1; padding: 5px 10px; font-size: 0.8rem; background: rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1); border-radius: 4px; color: #fff;" onblur="saveSnapshotNotes(${s.id})" onkeydown="if(event.key==='Enter') saveSnapshotNotes(${s.id})">
          <button onclick="saveSnapshotNotes(${s.id})" class="btn-cyber-outline" style="padding: 4px 10px; font-size: 0.74rem;">Save</button>
        </div>
      </details>

    </div>
  `;
}

function renderEmptySnapshotsState() {
  const currentTab = window.snapshotsState.currentTab || "active";
  const isCold = currentTab === "cold_storage";
  const counts = window.snapshotsState.counts || {};
  const hasSearch = !!window.snapshotsState.searchTerm;

  if (isCold) {
    return `
      <div class="scaffold-card" style="text-align: center; padding: 48px 24px; border-color: rgba(96, 165, 250, 0.25); background: linear-gradient(135deg, rgba(15, 23, 42, 0.6) 0%, rgba(30, 58, 138, 0.15) 100%);">
        <div style="display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: rgba(96, 165, 250, 0.1); border: 1px solid rgba(96, 165, 250, 0.35); margin-bottom: 16px;">
          <i data-lucide="snowflake" style="width: 30px; height: 30px; color: #93c5fd;"></i>
        </div>
        <h3 style="font-size: 1.3rem; font-weight: 800; color: #fff; margin-bottom: 8px;">
          ${hasSearch ? 'No Matching Snapshots in Cold Storage' : 'Cold Storage Chamber is Empty'}
        </h3>
        <p style="color: var(--text-muted); font-size: 0.92rem; max-width: 540px; margin: 0 auto 20px; line-height: 1.5;">
          ${hasSearch 
            ? 'Try adjusting your search filter or switch back to the Active Intel stream.' 
            : 'Cold Storage lets you safely stash competitor snapshots out of your main stream until ready for synthesis. Click <strong>Freeze</strong> on any active snapshot to move it here.'}
        </p>
        <button onclick="switchSnapshotTab('active')" class="btn-cyber-outline" style="padding: 8px 18px; font-size: 0.82rem;">
          <i data-lucide="arrow-left" style="width: 14px; height: 14px;"></i>
          <span>RETURN TO ACTIVE INTEL</span>
        </button>
      </div>
    `;
  }

  return `
    <div class="scaffold-card" style="text-align: center; padding: 48px 24px;">
      <div style="display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 50%; background: rgba(255, 190, 11, 0.1); border: 1px solid rgba(255, 190, 11, 0.3); margin-bottom: 16px;">
        <i data-lucide="star" style="width: 32px; height: 32px; color: var(--neon-gold); fill: rgba(255, 190, 11, 0.3);"></i>
      </div>
      <h3 style="font-size: 1.3rem; font-weight: 800; color: #fff; margin-bottom: 8px;">
        ${hasSearch ? 'No Active Snapshots Match Your Query' : 'No Active Intel Snapshots'}
      </h3>
      <p style="color: var(--text-muted); font-size: 0.92rem; max-width: 560px; margin: 0 auto 20px; line-height: 1.5;">
        ${hasSearch 
          ? 'Try clearing your search query or check if the target was frozen in Cold Storage.' 
          : 'When reverse-engineering any title in the <strong>ASIN Intelligence Lab</strong>, click the <strong style="color: var(--neon-gold);">★ Star icon</strong> next to the ASIN pills to freeze that title\'s complete telemetry into a permanent snapshot.'}
      </p>

      <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
        <button onclick="switchToAsinLab()" class="btn-cyber" style="padding: 8px 18px; font-size: 0.82rem;">
          <i data-lucide="microscope" style="width: 14px; height: 14px;"></i>
          <span>GO TO ASIN LAB</span>
        </button>

        <button onclick="triggerSnapshotImport()" class="btn-cyber-outline" style="padding: 8px 18px; font-size: 0.82rem; border-color: rgba(0, 245, 212, 0.4); color: var(--neon-cyan);">
          <i data-lucide="upload" style="width: 14px; height: 14px;"></i>
          <span>IMPORT JSON FILE</span>
        </button>

        ${counts.cold_storage > 0 ? `
          <button onclick="switchSnapshotTab('cold_storage')" class="btn-cyber-outline" style="padding: 8px 18px; font-size: 0.82rem; border-color: rgba(96, 165, 250, 0.4); color: #93c5fd;">
            <i data-lucide="snowflake" style="width: 14px; height: 14px;"></i>
            <span>VIEW COLD STORAGE (${counts.cold_storage})</span>
          </button>
        ` : ''}
      </div>
    </div>
  `;
}

// ----------------- SELECTION & BATCH ACTIONS -----------------

function toggleSnapshotSelection(id) {
  if (window.snapshotsState.selectedIds.has(id)) {
    window.snapshotsState.selectedIds.delete(id);
  } else {
    window.snapshotsState.selectedIds.add(id);
  }
  renderForensicSnapshots();
}

function toggleSelectAllVisible() {
  const snaps = window.snapshotsState.snapshots || [];
  const allSelected = snaps.length > 0 && snaps.every(s => window.snapshotsState.selectedIds.has(s.id));
  if (allSelected) {
    window.snapshotsState.selectedIds.clear();
  } else {
    snaps.forEach(s => window.snapshotsState.selectedIds.add(s.id));
  }
  renderForensicSnapshots();
}

function clearSnapshotSelection() {
  window.snapshotsState.selectedIds.clear();
  renderForensicSnapshots();
}

async function batchToggleColdStorage() {
  const ids = Array.from(window.snapshotsState.selectedIds);
  if (ids.length === 0) return;

  for (const id of ids) {
    try {
      await fetch(`/api/snapshots/${id}/toggle-cold-storage`, { method: "POST" });
    } catch (e) {
      console.error("batchToggleColdStorage error for id:", id, e);
    }
  }
  window.snapshotsState.selectedIds.clear();
  await loadForensicSnapshotsHub();
}

async function batchDeleteSelected() {
  const ids = Array.from(window.snapshotsState.selectedIds);
  if (ids.length === 0) return;

  const confirmed = await window.appConfirm({
    title: "Delete Snapshots",
    message: `Are you sure you want to delete ${ids.length} selected snapshot(s)?`,
    confirmText: "Delete Snapshots",
    cancelText: "Cancel",
    danger: true,
    icon: "trash-2"
  });
  if (!confirmed) return;

  for (const id of ids) {
    try {
      await fetch(`/api/snapshots/${id}`, { method: "DELETE" });
    } catch (e) {
      console.error("batchDeleteSelected error for id:", id, e);
    }
  }
  window.snapshotsState.selectedIds.clear();
  await loadForensicSnapshotsHub();
}

// ----------------- JSON EXPORT & IMPORT -----------------

function downloadJsonFile(obj, filename) {
  const jsonStr = JSON.stringify(obj, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function exportSingleSnapshot(id) {
  try {
    const res = await fetch(`/api/snapshots/export?ids=${id}`);
    const data = await res.json();
    const snap = (data.snapshots && data.snapshots[0]) || null;
    const asin = snap ? snap.asin : `snapshot_${id}`;
    const filename = `snapshot_${asin}_${new Date().toISOString().slice(0,10)}.json`;
    downloadJsonFile(data, filename);
  } catch (err) {
    console.error("exportSingleSnapshot error:", err);
    alert("Error exporting snapshot JSON.");
  }
}

async function exportSelectedSnapshots() {
  const ids = Array.from(window.snapshotsState.selectedIds);
  if (ids.length === 0) return;
  try {
    const res = await fetch(`/api/snapshots/export?ids=${ids.join(",")}`);
    const data = await res.json();
    const filename = `snapshots_selected_${ids.length}_items_${new Date().toISOString().slice(0,10)}.json`;
    downloadJsonFile(data, filename);
  } catch (err) {
    console.error("exportSelectedSnapshots error:", err);
    alert("Error exporting selected snapshots.");
  }
}

async function exportAllSnapshots() {
  try {
    const res = await fetch("/api/snapshots/export");
    const data = await res.json();
    const filename = `all_forensic_snapshots_${new Date().toISOString().slice(0,10)}.json`;
    downloadJsonFile(data, filename);
  } catch (err) {
    console.error("exportAllSnapshots error:", err);
    alert("Error exporting all snapshots.");
  }
}

function triggerSnapshotImport() {
  const input = document.getElementById("snapshotImportFileInput");
  if (input) {
    input.value = "";
    input.click();
  }
}

async function handleSnapshotFileImport(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      const res = await fetch("/api/snapshots/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed)
      });
      const data = await res.json();
      if (data.success) {
        alert(`Successfully imported ${data.imported_count} snapshot(s) directly into Active Intel.`);
        window.snapshotsState.currentTab = "active";
        window.snapshotsState.selectedIds.clear();
        await loadForensicSnapshotsHub();
      } else {
        alert(`Import error: ${data.error || (data.errors && data.errors.join(", ")) || "Unknown error"}`);
      }
    } catch (err) {
      console.error("handleSnapshotFileImport parse/upload error:", err);
      alert("Invalid JSON file or network failure.");
    }
  };
  reader.readAsText(file);
}

// ----------------- STANDARD ACTIONS -----------------

async function toggleSnapshotColdStorage(snapshotId) {
  try {
    const res = await fetch(`/api/snapshots/${snapshotId}/toggle-cold-storage`, { method: "POST" });
    const data = await res.json();
    if (data.success) {
      if (data.counts) {
        window.snapshotsState.counts = data.counts;
      }
      await loadForensicSnapshotsHub();
    }
  } catch (err) {
    console.error("toggleSnapshotColdStorage error:", err);
  }
}

function formatSnapshotDate(dtStr) {
  if (!dtStr) return "UNKNOWN TIME";
  try {
    const d = new Date(dtStr.replace(" ", "T"));
    if (isNaN(d.getTime())) return dtStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) +
      " • " + d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return dtStr;
  }
}

let searchDebounceTimer = null;
function handleSnapshotSearch(val) {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    window.snapshotsState.searchTerm = val.trim();
    loadForensicSnapshotsHub();
  }, 250);
}

async function saveSnapshotNotes(id) {
  const input = document.getElementById(`snapNotesInput-${id}`);
  const status = document.getElementById(`snapSaveStatus-${id}`);
  if (!input) return;

  const notes = input.value;
  if (status) {
    status.innerText = "Saving...";
    status.style.color = "var(--neon-cyan)";
  }

  try {
    const res = await fetch(`/api/snapshots/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes })
    });
    const data = await res.json();
    if (data.success && status) {
      status.innerText = "Saved ✓";
      status.style.color = "var(--neon-emerald)";
      setTimeout(() => {
        if (status) {
          status.innerText = "Saved";
          status.style.color = "var(--text-dim)";
        }
      }, 2500);
    }
  } catch (err) {
    console.error("saveSnapshotNotes error:", err);
    if (status) {
      status.innerText = "Save error";
      status.style.color = "var(--neon-pink)";
    }
  }
}

async function deleteSnapshot(id) {
  const snap = (window.snapshotsState && window.snapshotsState.snapshots) 
    ? window.snapshotsState.snapshots.find(x => x.id === id) 
    : null;
  const title = snap ? snap.title : "this snapshot";
  const confirmed = await window.appConfirm({
    title: "Delete Snapshot",
    message: `Are you sure you want to delete the snapshot for "${title}"?`,
    confirmText: "Delete Snapshot",
    cancelText: "Cancel",
    danger: true,
    icon: "trash-2"
  });
  if (!confirmed) return;

  try {
    const res = await fetch(`/api/snapshots/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      window.snapshotsState.selectedIds.delete(id);
      await loadForensicSnapshotsHub();
    } else {
      alert("Could not delete snapshot.");
    }
  } catch (err) {
    console.error("deleteSnapshot error:", err);
    alert("Network error deleting snapshot.");
  }
}

async function openSnapshotInLab(snapshotId) {
  try {
    const res = await fetch(`/api/snapshots/${snapshotId}`);
    const data = await res.json();
    if (!data.success || !data.snapshot) {
      alert("Snapshot could not be loaded.");
      return;
    }

    const snap = data.snapshot;
    const report = snap.full_report;
    if (!report || !report.product) {
      alert("This snapshot does not contain complete report telemetry.");
      return;
    }

    // Switch to ASIN Lab View
    const labNav = document.querySelector('[data-view="view-asin-lab"]');
    if (labNav) labNav.click();

    // Populate search input
    const searchInput = document.getElementById("asinSearchInput");
    if (searchInput) searchInput.value = snap.asin;
    const targetBadge = document.getElementById("activeTargetBadge");
    if (targetBadge) targetBadge.innerText = snap.asin;

    // Render report into ASIN Lab container
    const container = document.getElementById("asinResultContainer") || document.getElementById("asinReportContainer");
    const renderFn = typeof renderAsinResults === "function" ? renderAsinResults : window.renderAsinResults;
    if (container && renderFn) {
      window.currentAsinReport = report;
      renderFn(report, container);

      // Add a snapshot restoration banner at the top
      const banner = document.createElement("div");
      banner.style.cssText = "background: rgba(255, 190, 11, 0.15); border: 1px solid rgba(255, 190, 11, 0.4); border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;";
      banner.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px; color: var(--neon-gold); font-size: 0.88rem; font-weight: 700;">
          <i data-lucide="bookmark" style="width: 16px; height: 16px;"></i>
          <span>Restored Forensic Snapshot from ${formatSnapshotDate(snap.snapshot_at)}</span>
        </div>
        <div style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono);">ID: #${snap.id} • ASIN: ${snap.asin}</div>
      `;
      container.insertBefore(banner, container.firstChild);
      refreshIcons();

      // Update Star Button state
      const starBtn = document.getElementById("starSnapshotBtn");
      const starBtnText = document.getElementById("starSnapshotBtnText");
      if (starBtn) {
        starBtn.style.background = "rgba(0, 245, 212, 0.15)";
        starBtn.style.borderColor = "rgba(0, 245, 212, 0.4)";
        starBtn.style.color = "var(--neon-emerald)";
        starBtn.title = `Snapshot Saved on ${formatSnapshotDate(snap.snapshot_at)}`;
      }
      if (starBtnText) {
        starBtnText.innerText = "SAVED";
      }
    }
  } catch (err) {
    console.error("openSnapshotInLab error:", err);
    alert("Error opening snapshot in Lab.");
  }
}

function switchToAsinLab() {
  const labNav = document.querySelector('[data-view="view-asin-lab"]');
  if (labNav) labNav.click();
}

async function toggleSnapshotModel(snapshotId) {
  try {
    const res = await fetch(`/api/snapshots/${snapshotId}/toggle-model`, { method: "POST" });
    const data = await res.json();
    if (data.success) {
      if (typeof loadForensicSnapshotsHub === "function") {
        loadForensicSnapshotsHub();
      }
      if (typeof loadHypothesisModels === "function") {
        loadHypothesisModels();
      }
    }
  } catch (err) {
    console.error("toggleSnapshotModel error:", err);
  }
}

// Global exposure
window.loadForensicSnapshotsHub = loadForensicSnapshotsHub;
window.switchSnapshotTab = switchSnapshotTab;
window.renderForensicSnapshots = renderForensicSnapshots;
window.toggleSnapshotColdStorage = toggleSnapshotColdStorage;
window.saveSnapshotNotes = saveSnapshotNotes;
window.deleteSnapshot = deleteSnapshot;
window.openSnapshotInLab = openSnapshotInLab;
window.switchToAsinLab = switchToAsinLab;
window.handleSnapshotSearch = handleSnapshotSearch;
window.toggleSnapshotModel = toggleSnapshotModel;
window.toggleSnapshotSelection = toggleSnapshotSelection;
window.toggleSelectAllVisible = toggleSelectAllVisible;
window.clearSnapshotSelection = clearSnapshotSelection;
window.batchToggleColdStorage = batchToggleColdStorage;
window.batchDeleteSelected = batchDeleteSelected;
window.exportSingleSnapshot = exportSingleSnapshot;
window.exportSelectedSnapshots = exportSelectedSnapshots;
window.exportAllSnapshots = exportAllSnapshots;
window.triggerSnapshotImport = triggerSnapshotImport;
window.handleSnapshotFileImport = handleSnapshotFileImport;
