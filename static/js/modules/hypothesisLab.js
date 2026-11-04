/**
 * Comic Radar OS - Competitive Hypothesis & Model Synthesis Lab
 * Links N benchmark snapshots to author releases, attributes inherited DNA,
 * and maintains an empirical retrospective post-mortem archive.
 */

let currentHypoTab = "builder";
let allModelSnapshots = [];
let selectedSnapshotIds = new Set();
let allMyBooks = [];

async function initHypothesisLab() {
  await Promise.all([
    loadHypothesisModels(),
    loadHypothesisMyBooks(),
    loadHypothesisArchive()
  ]);
  renderHypoBuilder();
  if (typeof refreshIcons === "function") refreshIcons();
}

function switchHypoTab(tab) {
  currentHypoTab = tab;
  const btnBuilder = document.getElementById("btnTabHypoBuilder");
  const btnArchive = document.getElementById("btnTabHypoArchive");
  const subBuilder = document.getElementById("hypoSubBuilder");
  const subArchive = document.getElementById("hypoSubArchive");

  if (tab === "builder") {
    if (btnBuilder) btnBuilder.classList.add("active");
    if (btnArchive) btnArchive.classList.remove("active");
    if (subBuilder) subBuilder.style.display = "block";
    if (subArchive) subArchive.style.display = "none";
    renderHypoBuilder();
  } else {
    if (btnArchive) btnArchive.classList.add("active");
    if (btnBuilder) btnBuilder.classList.remove("active");
    if (subArchive) subArchive.style.display = "block";
    if (subBuilder) subBuilder.style.display = "none";
    loadHypothesisArchive();
  }
}

async function loadHypothesisModels() {
  try {
    const res = await fetch("/api/snapshots?include_all=1");
    const data = await res.json();
    if (data.success && data.snapshots) {
      allModelSnapshots = data.snapshots;
      renderModelSelector();
    }
  } catch (err) {
    console.error("loadHypothesisModels error:", err);
  }
}

async function loadHypothesisMyBooks() {
  try {
    const res = await fetch("/api/my-books");
    const data = await res.json();
    if (data.success && data.books) {
      allMyBooks = data.books;
      renderMyBooksDropdown();
    }
  } catch (err) {
    console.error("loadHypothesisMyBooks error:", err);
  }
}

function renderMyBooksDropdown() {
  const select = document.getElementById("hypoTargetBookSelect");
  if (!select) return;
  const currentVal = select.value;

  let html = `<option value="">-- Select from My Releases Portfolio (or type below) --</option>`;
  allMyBooks.forEach(b => {
    html += `<option value="${escapeHtml(b.asin)}">${escapeHtml(b.title || b.asin)} (ASIN: ${escapeHtml(b.asin)})</option>`;
  });
  select.innerHTML = html;
  if (currentVal) select.value = currentVal;
}

function renderModelSelector() {
  const container = document.getElementById("hypoModelsPickerList");
  if (!container) return;

  if (allModelSnapshots.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 20px; text-align: center; color: var(--text-dim); background: rgba(0,0,0,0.2); border-radius: 8px;">
        No Forensic Snapshots found. Save competitor analyses in <strong>ASIN Intelligence Lab</strong> first to link them as models.
      </div>
    `;
    return;
  }

  container.innerHTML = allModelSnapshots.map(s => {
    const isChecked = selectedSnapshotIds.has(s.id);
    const isModel = !!s.is_model;
    return `
      <div class="glass-panel" style="padding: 10px 12px; display: flex; align-items: center; gap: 12px; border-color: ${isChecked ? 'var(--neon-purple)' : 'var(--border-subtle)'}; background: ${isChecked ? 'rgba(168, 85, 247, 0.09)' : 'rgba(17, 24, 39, 0.5)'};">
        <input type="checkbox" id="chk-snap-${s.id}" ${isChecked ? 'checked' : ''} onchange="toggleModelSelection(${s.id})" style="accent-color: var(--neon-purple); width: 16px; height: 16px; cursor: pointer;">
        ${s.image_url ? `<img src="${s.image_url}" alt="" style="width: 32px; height: 46px; object-fit: cover; border-radius: 4px; flex-shrink: 0;">` : ''}
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <strong style="font-size: 0.82rem; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block;">${escapeHtml(s.title)}</strong>
            ${isModel ? `<span style="font-size: 0.62rem; color: var(--neon-purple); border: 1px solid rgba(168,85,247,0.4); padding: 1px 4px; border-radius: 3px; font-weight: 700;">MODEL</span>` : ''}
            ${s.is_cold_storage ? `<span style="font-size: 0.60rem; color: #93c5fd; border: 1px solid rgba(96,165,250,0.3); padding: 1px 4px; border-radius: 3px; font-weight: 700;">❄️ COLD</span>` : ''}
          </div>
          <div style="font-size: 0.72rem; color: var(--text-dim); display: flex; gap: 8px; margin-top: 2px;">
            <span>ASIN: ${escapeHtml(s.asin)}</span>
            <span>BSR: #${s.bsr_rank || 'N/A'}</span>
            <span>${s.price ? '$' + Number(s.price).toFixed(2) : ''}</span>
          </div>
        </div>
      </div>
    `;
  }).join("");

  renderAttributionFields();
  if (typeof refreshIcons === "function") refreshIcons();
}

function toggleModelSelection(snapshotId) {
  if (selectedSnapshotIds.has(snapshotId)) {
    selectedSnapshotIds.delete(snapshotId);
  } else {
    selectedSnapshotIds.add(snapshotId);
  }
  renderModelSelector();
}

function renderAttributionFields() {
  const container = document.getElementById("hypoAttributionContainer");
  const countBadge = document.getElementById("hypoSelectedCountBadge");
  if (!container) return;

  if (countBadge) {
    countBadge.innerText = `${selectedSnapshotIds.size} MODELS LINKED`;
  }

  if (selectedSnapshotIds.size === 0) {
    container.innerHTML = `
      <div style="padding: 24px; text-align: center; color: var(--text-dim); border: 1px dashed rgba(255,255,255,0.1); border-radius: 8px;">
        No model snapshots selected yet. Check one or more competitor books above to attribute inherited features.
      </div>
    `;
    return;
  }

  const selectedModels = allModelSnapshots.filter(s => selectedSnapshotIds.has(s.id));
  container.innerHTML = selectedModels.map(m => {
    return `
      <div class="glass-panel" style="padding: 14px; margin-bottom: 12px; border-color: rgba(168, 85, 247, 0.3);">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="dna" style="width: 14px; height: 14px; color: var(--neon-purple);"></i>
            <strong style="color: #fff; font-size: 0.86rem;">DNA Borrowed From: ${escapeHtml(m.title)}</strong>
            <span style="font-size: 0.70rem; color: var(--neon-cyan); font-family: var(--font-mono);">(BSR #${m.bsr_rank || 'N/A'})</span>
          </div>
          <button onclick="toggleModelSelection(${m.id})" class="btn-cyber-outline" style="font-size: 0.68rem; padding: 2px 8px; color: var(--text-dim);">Unlink</button>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px;">
          <div>
            <label style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-bottom: 4px;">Story Tropes & Narrative Hook</label>
            <input type="text" class="hypo-attr-trope" data-snap-id="${m.id}" placeholder="e.g. Enemies to lovers, high-stakes tournament" style="width: 100%; font-size: 0.8rem; padding: 6px 10px;">
          </div>
          <div>
            <label style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-bottom: 4px;">Packaging, Price & Format</label>
            <input type="text" class="hypo-attr-format" data-snap-id="${m.id}" placeholder="e.g. $13.99 paperback, 160 pages" style="width: 100%; font-size: 0.8rem; padding: 6px 10px;">
          </div>
          <div>
            <label style="font-size: 0.72rem; color: var(--text-muted); display: block; margin-bottom: 4px;">Visual Style & Cover Palette</label>
            <input type="text" class="hypo-attr-visual" data-snap-id="${m.id}" placeholder="e.g. Minimalist duotone, neon typography" style="width: 100%; font-size: 0.8rem; padding: 6px 10px;">
          </div>
        </div>
      </div>
    `;
  }).join("");

  if (typeof refreshIcons === "function") refreshIcons();
}

function renderHypoBuilder() {
  renderMyBooksDropdown();
  renderModelSelector();
}

async function submitHypothesisForm() {
  const title = document.getElementById("hypoTitleInput")?.value?.trim() || "";
  const myBookSelect = document.getElementById("hypoTargetBookSelect")?.value?.trim() || "";
  const myBookCustom = document.getElementById("hypoTargetCustomInput")?.value?.trim() || "";
  const myBookAsin = myBookSelect || myBookCustom;
  const twist = document.getElementById("hypoTwistInput")?.value?.trim() || "";
  const rationale = document.getElementById("hypoRationaleInput")?.value?.trim() || "";

  if (!title) {
    alert("Please enter a Hypothesis Project Title.");
    return;
  }

  const linkedIds = Array.from(selectedSnapshotIds);
  const attributions = {};

  linkedIds.forEach(id => {
    const tropeInput = document.querySelector(`.hypo-attr-trope[data-snap-id="${id}"]`);
    const formatInput = document.querySelector(`.hypo-attr-format[data-snap-id="${id}"]`);
    const visualInput = document.querySelector(`.hypo-attr-visual[data-snap-id="${id}"]`);

    attributions[id] = {
      tropes: tropeInput?.value?.trim() || "",
      format: formatInput?.value?.trim() || "",
      visual: visualInput?.value?.trim() || ""
    };
  });

  const payload = {
    title,
    my_book_asin: myBookAsin,
    linked_snapshot_ids: linkedIds,
    attributions,
    unique_twist: twist,
    hypothesis_text: rationale,
    status: "active",
    retrospective_notes: ""
  };

  try {
    const res = await fetch("/api/hypotheses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data.success) {
      // Clear form
      const tInput = document.getElementById("hypoTitleInput");
      if (tInput) tInput.value = "";
      const twInput = document.getElementById("hypoTwistInput");
      if (twInput) twInput.value = "";
      const rInput = document.getElementById("hypoRationaleInput");
      if (rInput) rInput.value = "";
      selectedSnapshotIds.clear();
      renderModelSelector();

      // Switch to archive
      switchHypoTab("archive");
    } else {
      alert("Error saving hypothesis: " + (data.error || "Unknown"));
    }
  } catch (err) {
    console.error("submitHypothesisForm error:", err);
    alert("Network telemetry error saving hypothesis.");
  }
}

async function loadHypothesisArchive() {
  const container = document.getElementById("hypoArchiveList");
  const countBadge = document.getElementById("hypoArchiveCountBadge");
  const filterStatus = document.getElementById("hypoStatusFilter")?.value || "ALL";

  if (!container) return;
  container.innerHTML = `<div style="padding: 24px; text-align: center; color: var(--text-dim);"><span class="spinner"></span> Loading empirical hypothesis vault...</div>`;

  try {
    const params = new URLSearchParams();
    if (filterStatus !== "ALL") params.append("status", filterStatus);

    const res = await fetch(`/api/hypotheses?${params.toString()}`);
    const data = await res.json();

    if (!data.success || !data.hypotheses || data.hypotheses.length === 0) {
      if (countBadge) countBadge.innerText = "0 EXPERIMENTS ARCHIVED";
      container.innerHTML = `
        <div class="glass-panel" style="padding: 36px; text-align: center; color: var(--text-dim);">
          No hypotheses found in this view. Use the Hypothesis Builder to construct your first strategy linking competitor models!
        </div>
      `;
      return;
    }

    if (countBadge) {
      countBadge.innerText = `${data.hypotheses.length} STRATEGIC EXPERIMENTS ARCHIVED`;
    }

    container.innerHTML = data.hypotheses.map(h => renderHypothesisCard(h)).join("");
    if (typeof refreshIcons === "function") refreshIcons();
  } catch (err) {
    console.error("loadHypothesisArchive error:", err);
    container.innerHTML = `<div style="padding: 20px; color: var(--neon-pink); text-align: center;">Error loading hypothesis vault.</div>`;
  }
}

function renderHypothesisCard(h) {
  const statusColors = {
    active: { bg: "rgba(0, 245, 212, 0.12)", border: "rgba(0, 245, 212, 0.4)", text: "var(--neon-cyan)", label: "ACTIVE EXPERIMENT" },
    validated: { bg: "rgba(16, 185, 129, 0.15)", border: "rgba(16, 185, 129, 0.4)", text: "var(--neon-emerald)", label: "VALIDATED WIN ✓" },
    falsified: { bg: "rgba(244, 63, 94, 0.15)", border: "rgba(244, 63, 94, 0.4)", text: "var(--neon-pink)", label: "FALSIFIED / LESSON" },
    inconclusive: { bg: "rgba(251, 191, 36, 0.15)", border: "rgba(251, 191, 36, 0.4)", text: "var(--neon-amber)", label: "INCONCLUSIVE" }
  };
  const sc = statusColors[h.status] || statusColors.active;

  const models = h.models_preview || [];
  const attrs = h.attributions || {};

  return `
    <div class="glass-panel" style="padding: 20px; margin-bottom: 18px; border-radius: 12px; position: relative;">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; flex-wrap: wrap;">
        <div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <h3 style="color: #fff; font-size: 1.15rem; font-weight: 800;">${escapeHtml(h.title)}</h3>
            <span style="font-size: 0.68rem; font-weight: 800; font-family: var(--font-mono); padding: 3px 8px; border-radius: 4px; background: ${sc.bg}; border: 1px solid ${sc.border}; color: ${sc.text};">
              ${sc.label}
            </span>
          </div>
          <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 4px; display: flex; gap: 12px;">
            <span>Target ASIN: <strong style="color: var(--neon-cyan);">${escapeHtml(h.my_book_asin || 'Work In Progress')}</strong></span>
            <span>Created: ${escapeHtml(h.created_at || '')}</span>
          </div>
        </div>

        <!-- Quick Status Switcher & Delete -->
        <div style="display: flex; align-items: center; gap: 6px;">
          <button onclick="updateHypoStatus(${h.id}, 'validated')" class="btn-cyber-outline" style="font-size: 0.72rem; padding: 4px 8px; color: var(--neon-emerald); border-color: rgba(16,185,129,0.3);" title="Mark as Validated Win">Win ✓</button>
          <button onclick="updateHypoStatus(${h.id}, 'falsified')" class="btn-cyber-outline" style="font-size: 0.72rem; padding: 4px 8px; color: var(--neon-pink); border-color: rgba(244,63,94,0.3);" title="Mark as Falsified Lesson">Lesson</button>
          <button onclick="updateHypoStatus(${h.id}, 'active')" class="btn-cyber-outline" style="font-size: 0.72rem; padding: 4px 8px; color: var(--neon-cyan); border-color: rgba(0,245,212,0.3);" title="Reset to Active Experiment">Active</button>
          <button onclick="deleteHypothesis(${h.id})" title="Delete hypothesis" style="background: transparent; border: none; color: var(--text-dim); cursor: pointer; padding: 4px;">
            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
          </button>
        </div>
      </div>

      <!-- Linked Models Row -->
      <div style="margin-top: 14px; background: rgba(0,0,0,0.3); border-radius: 8px; padding: 12px;">
        <span style="font-size: 0.70rem; font-weight: 800; color: var(--neon-purple); letter-spacing: 0.08em; text-transform: uppercase;">LINKED BENCHMARK MODELS (${models.length})</span>
        <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-top: 8px;">
          ${models.length === 0 ? '<span style="font-size: 0.76rem; color: var(--text-dim);">No models linked</span>' : models.map(m => {
            const mAttrs = attrs[m.id] || {};
            return `
              <div style="display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 6px; padding: 6px 10px;">
                ${m.image_url ? `<img src="${m.image_url}" alt="" style="width: 24px; height: 34px; object-fit: cover; border-radius: 3px;">` : ''}
                <div style="font-size: 0.74rem;">
                  <strong style="color: #fff; display: block; max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(m.title)}</strong>
                  <span style="color: var(--neon-cyan); font-family: var(--font-mono); font-size: 0.68rem;">BSR #${m.bsr_rank || 'N/A'}</span>
                  ${mAttrs.tropes ? `<div style="color: var(--neon-purple); font-size: 0.68rem;">🧬 ${escapeHtml(mAttrs.tropes)}</div>` : ''}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <!-- Core Twist & Hypothesis Text -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-top: 12px;">
        ${h.unique_twist ? `
          <div style="background: rgba(255,255,255,0.02); border-left: 2px solid var(--neon-cyan); padding: 8px 12px; border-radius: 0 6px 6px 0;">
            <span style="font-size: 0.68rem; text-transform: uppercase; color: var(--neon-cyan); font-weight: 800;">My Unique Differentiator / Twist</span>
            <p style="font-size: 0.82rem; color: #fff; margin-top: 3px;">${escapeHtml(h.unique_twist)}</p>
          </div>
        ` : ''}
        ${h.hypothesis_text ? `
          <div style="background: rgba(255,255,255,0.02); border-left: 2px solid var(--neon-purple); padding: 8px 12px; border-radius: 0 6px 6px 0;">
            <span style="font-size: 0.68rem; text-transform: uppercase; color: var(--neon-purple); font-weight: 800;">Formulated Hypothesis & Rationale</span>
            <p style="font-size: 0.82rem; color: #fff; margin-top: 3px;">${escapeHtml(h.hypothesis_text)}</p>
          </div>
        ` : ''}
      </div>

      <!-- Retrospective / Post-Mortem Notes Box -->
      <div style="margin-top: 14px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 10px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <span style="font-size: 0.72rem; font-weight: 700; color: var(--neon-gold); display: flex; align-items: center; gap: 4px;">
            <i data-lucide="book-open" style="width: 12px; height: 12px;"></i>
            Empirical Post-Mortem & Living Retrospective
          </span>
          <span id="hypoNoteStatus-${h.id}" style="font-size: 0.68rem; color: var(--text-dim); font-family: var(--font-mono);"></span>
        </div>
        <div style="display: flex; gap: 8px;">
          <input type="text" id="hypoRetrospective-${h.id}" value="${escapeHtml(h.retrospective_notes || '')}" placeholder="What worked? What failed? Record empirical learnings (e.g. 'Cover increased CTR, but price was too high until discounted')..." style="flex: 1; font-size: 0.8rem; padding: 6px 10px; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; color: #fff;" onkeydown="if(event.key==='Enter') saveHypoRetrospective(${h.id})">
          <button onclick="saveHypoRetrospective(${h.id})" class="btn-cyber-outline" style="padding: 4px 12px; font-size: 0.76rem;">Save Note</button>
        </div>
      </div>
    </div>
  `;
}

async function updateHypoStatus(id, newStatus) {
  try {
    const res = await fetch(`/api/hypotheses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus })
    });
    const data = await res.json();
    if (data.success) {
      loadHypothesisArchive();
    }
  } catch (err) {
    console.error("updateHypoStatus error:", err);
  }
}

async function saveHypoRetrospective(id) {
  const input = document.getElementById(`hypoRetrospective-${id}`);
  const statusSpan = document.getElementById(`hypoNoteStatus-${id}`);
  if (!input) return;
  const val = input.value.trim();

  if (statusSpan) statusSpan.innerText = "Saving...";
  try {
    const res = await fetch(`/api/hypotheses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ retrospective_notes: val })
    });
    const data = await res.json();
    if (data.success && statusSpan) {
      statusSpan.innerText = "SAVED ✓";
      setTimeout(() => { if (statusSpan) statusSpan.innerText = ""; }, 2500);
    }
  } catch (err) {
    console.error("saveHypoRetrospective error:", err);
    if (statusSpan) statusSpan.innerText = "ERROR";
  }
}

async function deleteHypothesis(id) {
  const confirmed = await window.appConfirm({
    title: "Delete Hypothesis",
    message: "Are you sure you want to delete this hypothesis?",
    confirmText: "Delete",
    cancelText: "Cancel",
    danger: true,
    icon: "trash-2"
  });
  if (!confirmed) return;
  try {
    const res = await fetch(`/api/hypotheses/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      loadHypothesisArchive();
    }
  } catch (err) {
    console.error("deleteHypothesis error:", err);
  }
}

// Global exposure
window.initHypothesisLab = initHypothesisLab;
window.switchHypoTab = switchHypoTab;
window.loadHypothesisModels = loadHypothesisModels;
window.toggleModelSelection = toggleModelSelection;
window.submitHypothesisForm = submitHypothesisForm;
window.loadHypothesisArchive = loadHypothesisArchive;
window.updateHypoStatus = updateHypoStatus;
window.saveHypoRetrospective = saveHypoRetrospective;
window.deleteHypothesis = deleteHypothesis;
