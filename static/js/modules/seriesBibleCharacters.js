/**
 * Comic Radar OS - Series Bible: Characters & Relational Web (seriesBibleCharacters.js)
 * Module 2: Character Bible & Primary Cast
 * Module 3: Relational Matrix & Faction Loyalties
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};

  // ==========================================
  // MODULE 2: CHARACTER BIBLE & CAST CONTROLLER
  // ==========================================

  function renderCharacterBibleUI(b) {
    if (!b) return;
    const container = document.getElementById("characterCardsContainer");
    const tropeContainer = document.getElementById("characterBibleTropeBadges");

    if (tropeContainer && Array.isArray(b.tropes)) {
      tropeContainer.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(168, 85, 247, 0.15); color: #d8b4fe; font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    if (!container) return;
    const cast = (b.module_data && Array.isArray(b.module_data.character_bible)) ? b.module_data.character_bible : [];
    if (cast.length === 0) {
      container.innerHTML = `
        <div class="glass-panel" style="grid-column: 1 / -1; padding: 40px; text-align: center;">
          <i data-lucide="users" style="width: 36px; height: 36px; color: var(--neon-purple); margin-bottom: 12px;"></i>
          <h3 style="color: #fff; margin: 0 0 6px 0;">No Cast Members Defined</h3>
          <p style="color: var(--text-muted); font-size: 0.88rem; max-width: 500px; margin: 0 auto 18px auto;">
            Synthesize the core 5-role cast (Protagonist, Lead, Antagonist, Rival, Ally) based on your series premise and tropes.
          </p>
          <div style="display: flex; gap: 10px; justify-content: center;">
            <button class="btn-cyber" style="background: rgba(168, 85, 247, 0.2); border-color: var(--neon-purple); color: #d8b4fe;" onclick="window.SeriesBible?.promptSynthesizeCast()">
              <i data-lucide="wand-2" style="width: 14px; height: 14px;"></i>
              <span>Synthesize Cast DNA ⚡</span>
            </button>
            <button class="btn-subtle" onclick="window.SeriesBible?.addNewCharacterCard()">
              <i data-lucide="plus" style="width: 14px; height: 14px;"></i>
              <span>Add Character Manually</span>
            </button>
          </div>
        </div>
      `;
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    container.innerHTML = cast.map((c, idx) => {
      const accent = c.color_accent || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-gold)' : idx === 2 ? 'var(--neon-pink)' : idx === 3 ? '#f59e0b' : '#10b981');
      return `
      <div class="glass-panel character-card-item" data-index="${idx}" style="padding: 22px; border-top: 4px solid ${accent}; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; gap: 8px;">
            <div style="flex: 1;">
              <div contenteditable="true" data-field="role" style="display: inline-block; padding: 2px 8px; border-radius: 4px; background: rgba(255,255,255,0.08); color: ${accent}; font-weight: 800; font-size: 0.72rem; font-family: var(--font-mono); outline: none; margin-bottom: 4px;">
                ${c.role || 'CHARACTER'}
              </div>
              <h3 contenteditable="true" data-field="name" style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 4px 0 2px 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15); padding-bottom: 2px;">
                ${c.name || 'Unnamed Character'}
              </h3>
              <div contenteditable="true" data-field="title_age" style="font-size: 0.80rem; color: var(--text-dim); font-family: var(--font-mono); outline: none;">
                ${c.title_age || 'Age: -- • Status / Vocation'}
              </div>
            </div>
            <button class="btn-subtle" style="padding: 4px 8px; color: #ef4444;" title="Delete Character" onclick="window.SeriesBible?.deleteCharacterCard(${idx})">
              <i data-lucide="trash-2" style="width: 13px; height: 13px;"></i>
            </button>
          </div>

          <div style="font-size: 0.86rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 10px;">
            <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px; border-left: 2px solid ${accent};">
              <strong style="color: #cbd5e1; display: block; font-size: 0.76rem; text-transform: uppercase; margin-bottom: 2px;">External Goal:</strong>
              <div contenteditable="true" data-field="external_goal" style="outline: none; line-height: 1.5;">${c.external_goal || ''}</div>
            </div>

            <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px; border-left: 2px solid rgba(255,255,255,0.2);">
              <strong style="color: #cbd5e1; display: block; font-size: 0.76rem; text-transform: uppercase; margin-bottom: 2px;">Internal Wound / Trauma:</strong>
              <div contenteditable="true" data-field="internal_wound" style="outline: none; line-height: 1.5;">${c.internal_wound || ''}</div>
            </div>

            <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px; border-left: 2px solid rgba(255,255,255,0.2);">
              <strong style="color: #cbd5e1; display: block; font-size: 0.76rem; text-transform: uppercase; margin-bottom: 2px;">Distinct Dialogue Voice:</strong>
              <div contenteditable="true" data-field="voice" style="outline: none; line-height: 1.5;">${c.voice || ''}</div>
            </div>

            <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px; border-left: 2px solid ${accent};">
              <strong style="color: ${accent}; display: block; font-size: 0.76rem; text-transform: uppercase; margin-bottom: 2px;">Visual Signature:</strong>
              <div contenteditable="true" data-field="visual_signature" style="outline: none; line-height: 1.5;">${c.visual_signature || ''}</div>
            </div>
          </div>
        </div>
      </div>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getCastFromDOM() {
    const container = document.getElementById("characterCardsContainer");
    if (!container) return [];
    const cardEls = container.querySelectorAll(".character-card-item");
    const cast = [];
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    cardEls.forEach((card, idx) => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      const existing = (currentBible?.module_data?.character_bible || [])[idx] || {};
      cast.push({
        id: existing.id || `char-${Date.now()}-${idx}`,
        role: getField("role") || "CHARACTER",
        role_type: existing.role_type || "supporting",
        name: getField("name") || "Unnamed Character",
        title_age: getField("title_age") || "",
        color_accent: existing.color_accent || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-gold)' : idx === 2 ? 'var(--neon-pink)' : idx === 3 ? '#f59e0b' : '#10b981'),
        external_goal: getField("external_goal"),
        internal_wound: getField("internal_wound"),
        voice: getField("voice"),
        visual_signature: getField("visual_signature")
      });
    });
    return cast;
  }

  async function saveCharacterBible() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const cast = getCastFromDOM();
    try {
      const res = await fetch("/api/series-bible/character-bible/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, cast })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.character_bible = data.cast;
        alert(`✓ Character Bible (${cast.length} characters) saved successfully to workspace.db!`);
      } else {
        alert("Error saving cast: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving character bible: " + err.message);
    }
  }

  async function promptSynthesizeCast() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const confirmed = await window.appConfirm({
      title: "Synthesize Cast DNA",
      message: `Synthesize a fresh cast DNA profile for "${currentBible.title}" based on its core tropes and premise?`,
      confirmText: "Synthesize Cast ⚡",
      cancelText: "Cancel",
      danger: false,
      icon: "wand-2"
    });
    if (!confirmed) return;

    try {
      const res = await fetch("/api/series-bible/character-bible/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          logline: currentBible.logline || "",
          premise: currentBible.premise || ""
        })
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.cast)) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.character_bible = data.cast;
        renderCharacterBibleUI(currentBible);
        alert("⚡ AI Cast DNA Synthesized! Review character profiles and click 'Save Cast 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing cast: " + err.message);
    }
  }

  function addNewCharacterCard() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    if (!Array.isArray(currentBible.module_data.character_bible)) {
      currentBible.module_data.character_bible = [];
    }
    const currentCast = getCastFromDOM();
    currentCast.push({
      id: `char-${Date.now()}`,
      role: "SUPPORTING • ALLY / RIVAL",
      role_type: "supporting",
      name: "New Character Name",
      title_age: "Age: -- • Title & Vocation",
      color_accent: "var(--neon-purple)",
      external_goal: "Primary narrative goal and external motivation.",
      internal_wound: "Formative trauma or hidden psychological vulnerability.",
      voice: "Distinct speech cadence, vocabulary, and verbal habits.",
      visual_signature: "Distinguishing physical features, silhouette, and costume palette."
    });
    currentBible.module_data.character_bible = currentCast;
    renderCharacterBibleUI(currentBible);
  }

  async function deleteCharacterCard(idx) {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const currentCast = getCastFromDOM();
    if (idx >= 0 && idx < currentCast.length) {
      const targetName = currentCast[idx].name || "this character";
      const confirmed = await window.appConfirm({
        title: "Delete Character",
        message: `Are you sure you want to delete ${targetName}?`,
        confirmText: "Delete",
        cancelText: "Cancel",
        danger: true,
        icon: "trash-2"
      });
      if (confirmed) {
        currentCast.splice(idx, 1);
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.character_bible = currentCast;
        renderCharacterBibleUI(currentBible);
      }
    }
  }

  function copyCastMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const cast = getCastFromDOM();
    if (cast.length === 0) {
      alert("No characters to export.");
      return;
    }

    const castMd = cast.map(c => `### ${c.name} (${c.role})
- **Age / Vocation:** ${c.title_age}
- **External Goal:** ${c.external_goal}
- **Internal Wound:** ${c.internal_wound}
- **Dialogue Voice:** ${c.voice}
- **Visual Signature:** ${c.visual_signature}
`).join("\n---\n\n");

    const md = `# ${currentBible.title}
*Character Bible & Primary Cast Dossier*

${castMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Character Bible markdown copied to clipboard!"));
    }
  }

  // ==========================================
  // MODULE 3: CHARACTER RELATIONSHIPS CONTROLLER
  // ==========================================

  function renderRelationshipsUI(b) {
    if (!b) return;
    const tbody = document.getElementById("relationshipRowsContainer");
    const tropeContainer = document.getElementById("relationshipsTropeBadges");

    if (tropeContainer && Array.isArray(b.tropes)) {
      tropeContainer.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    if (!tbody) return;
    const rels = (b.module_data && Array.isArray(b.module_data.relationships)) ? b.module_data.relationships : [];
    if (rels.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="padding: 30px; text-align: center; color: var(--text-dim);">
            No relationship dynamics recorded. Click "Synthesize Web ⚡" or "Add Pair +" to create.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rels.map((r, idx) => {
      const color = r.type_color || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-pink)' : idx === 2 ? '#f59e0b' : idx === 3 ? 'var(--neon-purple)' : '#10b981');
      return `
        <tr class="relationship-row-item" data-index="${idx}" style="border-bottom: 1px solid rgba(255,255,255,0.04);">
          <td style="padding: 12px 14px; font-weight: 700; color: #fff;">
            <div contenteditable="true" data-field="pair" style="outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15);">${r.pair || 'Character A ↔ Character B'}</div>
          </td>
          <td style="padding: 12px 14px;">
            <span class="tag-pill" contenteditable="true" data-field="dynamic_type" style="background: rgba(255,255,255,0.06); color: ${color}; outline: none; border: 1px solid ${color}40; display: inline-block;">
              ${r.dynamic_type || 'Dynamic'}
            </span>
          </td>
          <td style="padding: 12px 14px; color: var(--text-muted);">
            <div contenteditable="true" data-field="public_pretense" style="outline: none; line-height: 1.4;">${r.public_pretense || ''}</div>
          </td>
          <td style="padding: 12px 14px; color: #cbd5e1;">
            <div contenteditable="true" data-field="private_reality" style="outline: none; line-height: 1.4;">${r.private_reality || ''}</div>
          </td>
          <td style="padding: 12px 14px; color: ${color};">
            <div contenteditable="true" data-field="betrayal_trigger" style="outline: none; line-height: 1.4;">${r.betrayal_trigger || ''}</div>
          </td>
          <td style="padding: 12px 14px; text-align: center;">
            <button class="btn-subtle" style="padding: 3px 6px; color: #ef4444;" title="Delete Pair" onclick="window.SeriesBible?.deleteRelationshipRow(${idx})">
              <i data-lucide="x" style="width: 13px; height: 13px;"></i>
            </button>
          </td>
        </tr>
      `;
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getRelationshipsFromDOM() {
    const tbody = document.getElementById("relationshipRowsContainer");
    if (!tbody) return [];
    const rowEls = tbody.querySelectorAll(".relationship-row-item");
    const rels = [];
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    rowEls.forEach((row, idx) => {
      const getField = (field) => {
        const el = row.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      const existing = (currentBible?.module_data?.relationships || [])[idx] || {};
      rels.push({
        pair: getField("pair") || "Character A ↔ Character B",
        dynamic_type: getField("dynamic_type") || "Dynamic",
        type_color: existing.type_color || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-pink)' : idx === 2 ? '#f59e0b' : idx === 3 ? 'var(--neon-purple)' : '#10b981'),
        public_pretense: getField("public_pretense"),
        private_reality: getField("private_reality"),
        betrayal_trigger: getField("betrayal_trigger")
      });
    });
    return rels;
  }

  async function saveRelationships() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const rels = getRelationshipsFromDOM();
    try {
      const res = await fetch("/api/series-bible/relationships/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, relationships: rels })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.relationships = data.relationships;
        alert(`✓ Relational Matrix (${rels.length} dynamics) saved successfully to workspace.db!`);
      } else {
        alert("Error saving relationships: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving relationships: " + err.message);
    }
  }

  async function promptSynthesizeRelationships() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const curCast = currentBible.module_data?.character_bible || [];
    try {
      const res = await fetch("/api/series-bible/relationships/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          cast: curCast
        })
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.relationships)) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.relationships = data.relationships;
        renderRelationshipsUI(currentBible);
        alert("⚡ AI Relational Matrix Synthesized! Review dynamics and click 'Save Relationships 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing relationships: " + err.message);
    }
  }

  function addNewRelationshipRow() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    if (!Array.isArray(currentBible.module_data.relationships)) {
      currentBible.module_data.relationships = [];
    }
    const currentRels = getRelationshipsFromDOM();
    currentRels.push({
      pair: "Character A ↔ Character B",
      dynamic_type: "Uneasy Alliance",
      type_color: "var(--neon-cyan)",
      public_pretense: "Formal decorum or distant neutrality.",
      private_reality: "Strategic trade-offs and covert mutual reliance.",
      betrayal_trigger: "Breach of confidentiality or unauthorized resource seizure."
    });
    currentBible.module_data.relationships = currentRels;
    renderRelationshipsUI(currentBible);
  }

  async function deleteRelationshipRow(idx) {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const currentRels = getRelationshipsFromDOM();
    if (idx >= 0 && idx < currentRels.length) {
      const targetPair = currentRels[idx].pair || "this pair";
      const confirmed = await window.appConfirm({
        title: "Remove Relationship",
        message: `Are you sure you want to remove dynamic for ${targetPair}?`,
        confirmText: "Remove",
        cancelText: "Cancel",
        danger: true,
        icon: "trash-2"
      });
      if (confirmed) {
        currentRels.splice(idx, 1);
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.relationships = currentRels;
        renderRelationshipsUI(currentBible);
      }
    }
  }

  function copyRelationshipsMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const rels = getRelationshipsFromDOM();
    if (rels.length === 0) {
      alert("No relationship dynamics to export.");
      return;
    }

    const rowsMd = rels.map(r => `| ${r.pair} | ${r.dynamic_type} | ${r.public_pretense} | ${r.private_reality} | ${r.betrayal_trigger} |`).join("\n");

    const md = `# ${currentBible.title}
*Relational Matrix & Faction Loyalties*

| Character Pair | Dynamic Type | Public Pretense | Private Reality & Leverage | Betrayal Trigger |
| :--- | :--- | :--- | :--- | :--- |
${rowsMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Relational Matrix markdown copied to clipboard!"));
    }
  }

  // Register on window.SeriesBible
  Object.assign(SB, {
    renderCharacterBibleUI,
    saveCharacterBible,
    promptSynthesizeCast,
    addNewCharacterCard,
    deleteCharacterCard,
    copyCastMarkdown,
    renderRelationshipsUI,
    saveRelationships,
    promptSynthesizeRelationships,
    addNewRelationshipRow,
    deleteRelationshipRow,
    copyRelationshipsMarkdown
  });

})(window);
