/**
 * Comic Radar OS - Series Bible: World & Statecraft (seriesBibleWorld.js)
 * Module 4: World Atlas & Statecraft Architecture
 * Module 5: Political System & Succession Treaties
 * Module 6: Magic System & Arcane Mechanics
 */

(function (window) {
  "use strict";

  const SB = window.SeriesBible = window.SeriesBible || {};

  // ==========================================
  // MODULE 4: WORLDBUILDING & STATECRAFT CONTROLLER
  // ==========================================

  function renderWorldbuildingUI(b) {
    if (!b) return;
    const wb = b.module_data?.worldbuilding || {};
    const tropeContainer = document.getElementById("worldbuildingTropeBadges");

    if (tropeContainer && Array.isArray(b.tropes)) {
      tropeContainer.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    const peer = wb.peerage_succession || {};
    const mil = wb.military_doctrines || {};
    const ecc = wb.ecclesiastical_creed || {};
    const geo = wb.geography_chokepoints || {};

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val || "";
    };

    setVal("wbPeerageHierarchy", peer.hierarchy);
    setVal("wbSuccessionLaw", peer.succession_law);
    setVal("wbStrategicOpening", peer.strategic_opening);

    setVal("wbLegionAlpha", mil.legion_alpha);
    setVal("wbLegionBeta", mil.legion_beta);
    setVal("wbTacticalBalance", mil.tactical_balance);

    setVal("wbFaithName", ecc.faith_name);
    setVal("wbElectionRite", ecc.election_rite);
    setVal("wbHeresyThreat", ecc.heresy_threat);

    setVal("wbPrimaryPass", geo.primary_pass);
    setVal("wbNeutralPort", geo.neutral_port);
    setVal("wbSeasonalHazard", geo.seasonal_hazard);

    const terrContainer = document.getElementById("territoriesContainer");
    if (!terrContainer) return;
    const territories = Array.isArray(wb.territories) ? wb.territories : [];
    if (territories.length === 0) {
      terrContainer.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 24px; text-align: center; color: var(--text-dim);">
          No territories mapped. Click "Synthesize Atlas ⚡" or "Add Territory +" to populate.
        </div>
      `;
      return;
    }

    terrContainer.innerHTML = territories.map((t, idx) => `
      <div class="glass-panel territory-card-item" data-index="${idx}" style="padding: 16px; border-left: 3px solid ${idx === 0 ? 'var(--neon-pink)' : idx === 1 ? 'var(--neon-gold)' : idx === 2 ? '#f59e0b' : 'var(--neon-emerald)'}; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
            <h4 contenteditable="true" data-field="name" style="color: #fff; font-size: 0.95rem; font-weight: 800; margin: 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15);">${t.name || 'Unnamed Realm'}</h4>
            <button class="btn-subtle" style="padding: 2px 5px; color: #ef4444;" onclick="window.SeriesBible?.deleteTerritoryCard(${idx})" title="Delete Territory">
              <i data-lucide="x" style="width: 12px; height: 12px;"></i>
            </button>
          </div>
          <div style="font-size: 0.80rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 6px;">
            <div>
              <strong style="color: #cbd5e1; font-size: 0.72rem; text-transform: uppercase;">Capital / Stronghold:</strong>
              <div contenteditable="true" data-field="capital_city" style="outline: none;">${t.capital_city || ''}</div>
            </div>
            <div>
              <strong style="color: #cbd5e1; font-size: 0.72rem; text-transform: uppercase;">Dominant Faction:</strong>
              <div contenteditable="true" data-field="dominant_faction" style="outline: none; color: var(--neon-cyan);">${t.dominant_faction || ''}</div>
            </div>
            <div>
              <strong style="color: #cbd5e1; font-size: 0.72rem; text-transform: uppercase;">Terrain & Climate:</strong>
              <div contenteditable="true" data-field="climate" style="outline: none;">${t.climate || ''}</div>
            </div>
            <div>
              <strong style="color: #cbd5e1; font-size: 0.72rem; text-transform: uppercase;">Primary Export:</strong>
              <div contenteditable="true" data-field="primary_export" style="outline: none; color: var(--neon-gold);">${t.primary_export || ''}</div>
            </div>
            <div>
              <strong style="color: #cbd5e1; font-size: 0.72rem; text-transform: uppercase;">Defense & Vulnerability:</strong>
              <div contenteditable="true" data-field="defense_readiness" style="outline: none;">${t.defense_readiness || ''}</div>
            </div>
          </div>
        </div>
      </div>
    `).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function getWorldbuildingFromDOM() {
    const getVal = (id) => {
      const el = document.getElementById(id);
      return el ? el.innerText.trim() : "";
    };

    const territories = [];
    const terrEls = document.querySelectorAll(".territory-card-item");
    terrEls.forEach(card => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      territories.push({
        name: getField("name"),
        capital_city: getField("capital_city"),
        dominant_faction: getField("dominant_faction"),
        climate: getField("climate"),
        primary_export: getField("primary_export"),
        defense_readiness: getField("defense_readiness")
      });
    });

    return {
      peerage_succession: {
        hierarchy: getVal("wbPeerageHierarchy"),
        succession_law: getVal("wbSuccessionLaw"),
        strategic_opening: getVal("wbStrategicOpening")
      },
      military_doctrines: {
        legion_alpha: getVal("wbLegionAlpha"),
        legion_beta: getVal("wbLegionBeta"),
        tactical_balance: getVal("wbTacticalBalance")
      },
      ecclesiastical_creed: {
        faith_name: getVal("wbFaithName"),
        election_rite: getVal("wbElectionRite"),
        heresy_threat: getVal("wbHeresyThreat")
      },
      geography_chokepoints: {
        primary_pass: getVal("wbPrimaryPass"),
        neutral_port: getVal("wbNeutralPort"),
        seasonal_hazard: getVal("wbSeasonalHazard")
      },
      territories
    };
  }

  async function saveWorldbuilding() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const wb = getWorldbuildingFromDOM();
    try {
      const res = await fetch("/api/series-bible/worldbuilding/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, worldbuilding: wb })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.worldbuilding = data.worldbuilding;
        alert(`✓ Worldbuilding Atlas saved successfully to workspace.db!`);
      } else {
        alert("Error saving worldbuilding: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving worldbuilding: " + err.message);
    }
  }

  async function promptSynthesizeWorldbuilding() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/worldbuilding/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          setting: currentBible.setting || ""
        })
      });
      const data = await res.json();
      if (data.success && data.worldbuilding) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.worldbuilding = data.worldbuilding;
        renderWorldbuildingUI(currentBible);
        alert("⚡ AI Worldbuilding Atlas Synthesized! Review pillars and click 'Save Atlas 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing worldbuilding: " + err.message);
    }
  }

  function addNewTerritoryCard() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const curWb = getWorldbuildingFromDOM();
    curWb.territories.push({
      name: "New Territory / Province",
      capital_city: "Citadel / Haven",
      dominant_faction: "Local Ruling House",
      climate: "Geographic climate and terrain features.",
      primary_export: "Core trade commodity or tactical asset.",
      defense_readiness: "Garrison strength and tactical fortifications."
    });
    currentBible.module_data.worldbuilding = curWb;
    renderWorldbuildingUI(currentBible);
  }

  async function deleteTerritoryCard(idx) {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const curWb = getWorldbuildingFromDOM();
    if (idx >= 0 && idx < curWb.territories.length) {
      const name = curWb.territories[idx].name || "this territory";
      const confirmed = await window.appConfirm({
        title: "Remove Territory",
        message: `Are you sure you want to remove ${name}?`,
        confirmText: "Remove",
        cancelText: "Cancel",
        danger: true,
        icon: "trash-2"
      });
      if (confirmed) {
        curWb.territories.splice(idx, 1);
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.worldbuilding = curWb;
        renderWorldbuildingUI(currentBible);
      }
    }
  }

  function copyWorldbuildingMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const wb = getWorldbuildingFromDOM();
    const terrsMd = (wb.territories || []).map(t => `### ${t.name}
- **Capital:** ${t.capital_city}
- **Dominant Faction:** ${t.dominant_faction}
- **Climate & Terrain:** ${t.climate}
- **Primary Export:** ${t.primary_export}
- **Defense & Vulnerability:** ${t.defense_readiness}
`).join("\n");

    const md = `# ${currentBible.title}
*World Atlas & Statecraft Architecture*

## 1. Peerage Hierarchy & Succession Code
- **Hierarchy:** ${wb.peerage_succession.hierarchy}
- **Succession Law:** ${wb.peerage_succession.succession_law}
- **Strategic Opening:** ${wb.peerage_succession.strategic_opening}

## 2. Military Orders & Garrison Doctrines
- **Primary Legion:** ${wb.military_doctrines.legion_alpha}
- **Imperial / Rival Forces:** ${wb.military_doctrines.legion_beta}
- **Tactical Balance:** ${wb.military_doctrines.tactical_balance}

## 3. Ecclesiastical Creed & Faith
- **Orthodoxy:** ${wb.ecclesiastical_creed.faith_name}
- **Election Rite:** ${wb.ecclesiastical_creed.election_rite}
- **Heresy Weaponization:** ${wb.ecclesiastical_creed.heresy_threat}

## 4. Strategic Geography & Chokepoints
- **Primary Pass:** ${wb.geography_chokepoints.primary_pass}
- **Neutral Port:** ${wb.geography_chokepoints.neutral_port}
- **Seasonal Hazard:** ${wb.geography_chokepoints.seasonal_hazard}

## Geopolitical Provinces & Fortresses
${terrsMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Worldbuilding Atlas markdown copied to clipboard!"));
    }
  }

  // ==========================================
  // MODULE 5: POLITICAL SYSTEM & COURT STATECRAFT
  // ==========================================

  function renderPoliticalSystemUI(b) {
    if (!b) return;
    const ps = b.module_data?.political_system || {};
    const tropeContainer = document.getElementById("politicsTropeBadges");

    if (tropeContainer && Array.isArray(b.tropes)) {
      tropeContainer.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    const contract = ps.contract || {};
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val || "";
    };

    setVal("contractTitle", contract.title || "Strategic Accord");
    setVal("contractDuration", contract.duration || "Term Duration");
    setVal("contractJurisdiction", contract.jurisdiction || "Autonomous Realm Law");

    // Render Contract Clauses
    const clauseContainer = document.getElementById("contractClausesContainer");
    if (clauseContainer) {
      const clauses = Array.isArray(contract.clauses) ? contract.clauses : [];
      if (clauses.length === 0) {
        clauseContainer.innerHTML = `<div style="grid-column: 1 / -1; color: var(--text-dim); text-align: center; padding: 20px;">No treaty clauses defined. Click "Add Clause +" or "Synthesize Statecraft ⚡".</div>`;
      } else {
        clauseContainer.innerHTML = clauses.map((c, idx) => {
          const color = c.color || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-gold)' : idx === 2 ? 'var(--neon-pink)' : '#10b981');
          return `
            <div class="contract-clause-item" data-index="${idx}" style="background: rgba(0,0,0,0.3); padding: 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.06); border-left: 3px solid ${color}; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px;">
                  <strong contenteditable="true" data-field="title" style="color: ${color}; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15); font-size: 0.88rem;">${c.title || `Clause ${idx+1}`}</strong>
                  <button class="btn-subtle" style="padding: 2px 5px; color: #ef4444;" onclick="window.SeriesBible?.deleteContractClause(${idx})" title="Delete Clause">
                    <i data-lucide="x" style="width: 12px; height: 12px;"></i>
                  </button>
                </div>
                <div contenteditable="true" data-field="terms" style="color: var(--text-muted); outline: none; line-height: 1.5; font-size: 0.84rem;">${c.terms || ''}</div>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    // Render Court Factions
    const facContainer = document.getElementById("factionsContainer");
    if (facContainer) {
      const factions = Array.isArray(ps.factions) ? ps.factions : [];
      if (factions.length === 0) {
        facContainer.innerHTML = `<div style="grid-column: 1 / -1; color: var(--text-dim); text-align: center; padding: 20px;">No court factions registered.</div>`;
      } else {
        facContainer.innerHTML = factions.map((f, idx) => {
          const color = f.accent || (idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-pink)' : '#f59e0b');
          return `
            <div class="glass-panel faction-card-item" data-index="${idx}" style="padding: 22px; border-left: 3px solid ${color}; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                  <div>
                    <h4 contenteditable="true" data-field="name" style="font-size: 1.1rem; font-weight: 800; color: #fff; margin: 0 0 2px 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15);">${f.name || 'Faction Name'}</h4>
                    <span contenteditable="true" data-field="leader" style="font-size: 0.80rem; color: var(--text-dim); font-family: var(--font-mono); outline: none;">Leader: ${f.leader || ''}</span>
                  </div>
                  <button class="btn-subtle" style="padding: 2px 5px; color: #ef4444;" onclick="window.SeriesBible?.deleteFactionCard(${idx})" title="Delete Faction">
                    <i data-lucide="x" style="width: 12px; height: 12px;"></i>
                  </button>
                </div>
                <div style="font-size: 0.84rem; color: var(--text-muted); line-height: 1.5; margin-bottom: 12px;">
                  <strong style="color: #cbd5e1; display: block; font-size: 0.74rem; text-transform: uppercase;">Core Agenda:</strong>
                  <div contenteditable="true" data-field="agenda" style="outline: none;">${f.agenda || ''}</div>
                </div>
                <div style="font-size: 0.80rem; color: var(--text-dim); display: flex; flex-direction: column; gap: 6px;">
                  <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px;">
                    <strong style="color: ${color}; font-size: 0.72rem; text-transform: uppercase; display: block;">Key Strategic Leverage:</strong>
                    <div contenteditable="true" data-field="leverage" style="outline: none; color: #cbd5e1;">${f.leverage || ''}</div>
                  </div>
                  <div style="background: rgba(0,0,0,0.2); padding: 8px 10px; border-radius: 6px;">
                    <strong style="color: #ef4444; font-size: 0.72rem; text-transform: uppercase; display: block;">Critical Vulnerability:</strong>
                    <div contenteditable="true" data-field="vulnerability" style="outline: none; color: #cbd5e1;">${f.vulnerability || ''}</div>
                  </div>
                </div>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function getPoliticalSystemFromDOM() {
    const getVal = (id) => {
      const el = document.getElementById(id);
      return el ? el.innerText.trim() : "";
    };

    const clauses = [];
    const clauseEls = document.querySelectorAll(".contract-clause-item");
    clauseEls.forEach((card, idx) => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      clauses.push({
        title: getField("title"),
        color: idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-gold)' : idx === 2 ? 'var(--neon-pink)' : '#10b981',
        terms: getField("terms")
      });
    });

    const factions = [];
    const facEls = document.querySelectorAll(".faction-card-item");
    facEls.forEach((card, idx) => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      factions.push({
        name: getField("name"),
        leader: getField("leader"),
        accent: idx === 0 ? 'var(--neon-cyan)' : idx === 1 ? 'var(--neon-pink)' : '#f59e0b',
        agenda: getField("agenda"),
        leverage: getField("leverage"),
        vulnerability: getField("vulnerability")
      });
    });

    return {
      contract: {
        title: getVal("contractTitle"),
        duration: getVal("contractDuration"),
        jurisdiction: getVal("contractJurisdiction"),
        clauses
      },
      factions
    };
  }

  async function savePoliticalSystem() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const ps = getPoliticalSystemFromDOM();
    try {
      const res = await fetch("/api/series-bible/political-system/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, political_system: ps })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.political_system = data.political_system;
        alert(`✓ Political System & Treaties saved successfully to workspace.db!`);
      } else {
        alert("Error saving political system: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving political system: " + err.message);
    }
  }

  async function promptSynthesizePoliticalSystem() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/political-system/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          cast: currentBible.module_data?.character_bible || [],
          worldbuilding: currentBible.module_data?.worldbuilding || {}
        })
      });
      const data = await res.json();
      if (data.success && data.political_system) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.political_system = data.political_system;
        renderPoliticalSystemUI(currentBible);
        alert("⚡ AI Political System & Treaties Synthesized! Review clauses and click 'Save Politics 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing political system: " + err.message);
    }
  }

  function addNewContractClause() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const curPs = getPoliticalSystemFromDOM();
    curPs.contract.clauses.push({
      title: `Clause ${curPs.contract.clauses.length + 1}: New Stipulation`,
      color: "var(--neon-gold)",
      terms: "Specific contractual obligation, financial allocation, or defensive guarantee."
    });
    currentBible.module_data.political_system = curPs;
    renderPoliticalSystemUI(currentBible);
  }

  function deleteContractClause(idx) {
    const curPs = getPoliticalSystemFromDOM();
    if (idx >= 0 && idx < curPs.contract.clauses.length) {
      curPs.contract.clauses.splice(idx, 1);
      const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
      if (currentBible) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.political_system = curPs;
        renderPoliticalSystemUI(currentBible);
      }
    }
  }

  function addNewFactionCard() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const curPs = getPoliticalSystemFromDOM();
    curPs.factions.push({
      name: "New Power Bloc / Faction",
      leader: "Faction Representative",
      accent: "#f59e0b",
      agenda: "Primary political objective and long-term ambition.",
      leverage: "Core economic, military, or legal leverage point.",
      vulnerability: "Critical systemic weakness or supply dependency."
    });
    currentBible.module_data.political_system = curPs;
    renderPoliticalSystemUI(currentBible);
  }

  function deleteFactionCard(idx) {
    const curPs = getPoliticalSystemFromDOM();
    if (idx >= 0 && idx < curPs.factions.length) {
      curPs.factions.splice(idx, 1);
      const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
      if (currentBible) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.political_system = curPs;
        renderPoliticalSystemUI(currentBible);
      }
    }
  }

  function copyPoliticalSystemMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const ps = getPoliticalSystemFromDOM();
    const clausesMd = (ps.contract.clauses || []).map((c, i) => `### ${c.title}
> ${c.terms}
`).join("\n");

    const factionsMd = (ps.factions || []).map(f => `### ${f.name} (Leader: ${f.leader})
- **Core Agenda:** ${f.agenda}
- **Strategic Leverage:** ${f.leverage}
- **Vulnerability:** ${f.vulnerability}
`).join("\n");

    const md = `# ${currentBible.title}
*Political System & Court Statecraft Dossier*

## Strategic Treaty: ${ps.contract.title}
- **Duration / Term:** ${ps.contract.duration}
- **Jurisdiction:** ${ps.contract.jurisdiction}

${clausesMd}

## Court Factions & Power Blocs
${factionsMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Political System & Treaty markdown copied to clipboard!"));
    }
  }

  // ==========================================
  // MODULE 6: MAGIC SYSTEM & POWER CONSTRAINTS
  // ==========================================

  function renderMagicSystemUI(b) {
    if (!b) return;
    const ms = b.module_data?.magic_system || {};
    const tropeContainer = document.getElementById("magicTropeBadges");

    if (tropeContainer && Array.isArray(b.tropes)) {
      tropeContainer.innerHTML = b.tropes.map(t => `
        <span class="tag-pill" style="background: rgba(168, 85, 247, 0.15); color: var(--neon-purple); font-size: 0.72rem;">${t}</span>
      `).join("");
    }

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerText = val || "";
    };

    setVal("msSystemName", ms.system_name || "Magic & Arcane Rules");
    setVal("msEnergySource", ms.energy_source || "");
    setVal("msEnergyCost", ms.energy_cost || "");
    setVal("msSocietalRule", ms.societal_rule || "");
    setVal("msTechSynergy", ms.tech_synergy || "");

    // Laws
    const lawsContainer = document.getElementById("magicLawsContainer");
    if (lawsContainer) {
      const laws = Array.isArray(ms.laws) ? ms.laws : [];
      if (laws.length === 0) {
        lawsContainer.innerHTML = `<div style="grid-column: 1 / -1; color: var(--text-dim); text-align: center; padding: 20px;">No arcane limitations defined.</div>`;
      } else {
        lawsContainer.innerHTML = laws.map((l, idx) => {
          const color = l.accent || (idx === 0 ? 'var(--neon-pink)' : idx === 1 ? 'var(--neon-purple)' : 'var(--neon-cyan)');
          return `
            <div class="magic-law-item" data-index="${idx}" style="background: rgba(0,0,0,0.3); padding: 14px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.06); border-left: 3px solid ${color}; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <strong contenteditable="true" data-field="name" style="color: ${color}; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15); font-size: 0.88rem; display: block; margin-bottom: 6px;">${l.name || `Law ${idx+1}`}</strong>
                <div contenteditable="true" data-field="rule" style="color: var(--text-muted); outline: none; line-height: 1.5; font-size: 0.84rem;">${l.rule || ''}</div>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    // Disciplines
    const discContainer = document.getElementById("disciplinesContainer");
    if (discContainer) {
      const disciplines = Array.isArray(ms.disciplines) ? ms.disciplines : [];
      if (disciplines.length === 0) {
        discContainer.innerHTML = `<div style="grid-column: 1 / -1; color: var(--text-dim); text-align: center; padding: 20px;">No disciplines recorded. Click "Add Discipline +".</div>`;
      } else {
        discContainer.innerHTML = disciplines.map((d, idx) => `
          <div class="glass-panel discipline-card-item" data-index="${idx}" style="padding: 18px; border-left: 3px solid ${idx === 0 ? 'var(--neon-purple)' : idx === 1 ? 'var(--neon-gold)' : idx === 2 ? 'var(--neon-cyan)' : '#10b981'}; display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                <h4 contenteditable="true" data-field="name" style="color: #fff; font-size: 0.95rem; font-weight: 800; margin: 0; outline: none; border-bottom: 1px dashed rgba(255,255,255,0.15);">${d.name || 'Unnamed Discipline'}</h4>
                <button class="btn-subtle" style="padding: 2px 5px; color: #ef4444;" onclick="window.SeriesBible?.deleteArcaneArtCard(${idx})" title="Delete Discipline">
                  <i data-lucide="x" style="width: 12px; height: 12px;"></i>
                </button>
              </div>
              <div style="font-size: 0.80rem; color: var(--text-muted); display: flex; flex-direction: column; gap: 6px;">
                <div>
                  <strong style="color: #cbd5e1; font-size: 0.72rem; text-transform: uppercase;">Medium / Catalyst:</strong>
                  <div contenteditable="true" data-field="medium" style="outline: none;">${d.medium || ''}</div>
                </div>
                <div>
                  <strong style="color: #ef4444; font-size: 0.72rem; text-transform: uppercase;">Cost & Backlash:</strong>
                  <div contenteditable="true" data-field="cost_backlash" style="outline: none; color: #cbd5e1;">${d.cost_backlash || ''}</div>
                </div>
                <div>
                  <strong style="color: var(--neon-purple); font-size: 0.72rem; text-transform: uppercase;">Primary Practitioner:</strong>
                  <div contenteditable="true" data-field="practitioner" style="outline: none; color: #d8b4fe;">${d.practitioner || ''}</div>
                </div>
              </div>
            </div>
          </div>
        `).join("");
      }
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function getMagicSystemFromDOM() {
    const getVal = (id) => {
      const el = document.getElementById(id);
      return el ? el.innerText.trim() : "";
    };

    const laws = [];
    const lawEls = document.querySelectorAll(".magic-law-item");
    lawEls.forEach((card, idx) => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      laws.push({
        name: getField("name"),
        accent: idx === 0 ? 'var(--neon-pink)' : idx === 1 ? 'var(--neon-purple)' : 'var(--neon-cyan)',
        rule: getField("rule")
      });
    });

    const disciplines = [];
    const discEls = document.querySelectorAll(".discipline-card-item");
    discEls.forEach((card) => {
      const getField = (field) => {
        const el = card.querySelector(`[data-field="${field}"]`);
        return el ? el.innerText.trim() : "";
      };
      disciplines.push({
        name: getField("name"),
        medium: getField("medium"),
        cost_backlash: getField("cost_backlash"),
        practitioner: getField("practitioner")
      });
    });

    return {
      system_name: getVal("msSystemName"),
      energy_source: getVal("msEnergySource"),
      energy_cost: getVal("msEnergyCost"),
      societal_rule: getVal("msSocietalRule"),
      tech_synergy: getVal("msTechSynergy"),
      laws,
      disciplines
    };
  }

  async function saveMagicSystem() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    const slug = currentBible ? currentBible.slug : null;
    if (!slug) return;
    const ms = getMagicSystemFromDOM();
    try {
      const res = await fetch("/api/series-bible/magic-system/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, magic_system: ms })
      });
      const data = await res.json();
      if (data.success) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.magic_system = data.magic_system;
        alert(`✓ Magic System & Power Constraints saved successfully to workspace.db!`);
      } else {
        alert("Error saving magic system: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error saving magic system: " + err.message);
    }
  }

  async function promptSynthesizeMagicSystem() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    try {
      const res = await fetch("/api/series-bible/magic-system/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: currentBible.slug,
          title: currentBible.title,
          tropes: currentBible.tropes || [],
          setting: currentBible.setting || ""
        })
      });
      const data = await res.json();
      if (data.success && data.magic_system) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.magic_system = data.magic_system;
        renderMagicSystemUI(currentBible);
        alert("⚡ AI Magic System & Power Constraints Synthesized! Review rules and click 'Save Magic 💾' to persist.");
      }
    } catch (err) {
      alert("Error synthesizing magic system: " + err.message);
    }
  }

  function addNewArcaneArtCard() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    if (!currentBible.module_data) currentBible.module_data = {};
    const curMs = getMagicSystemFromDOM();
    curMs.disciplines.push({
      name: "New Arcane Discipline",
      medium: "Required catalyst or focusing tool",
      cost_backlash: "Specific physiological or environmental penalty",
      practitioner: "Primary practitioner guild or faction"
    });
    currentBible.module_data.magic_system = curMs;
    renderMagicSystemUI(currentBible);
  }

  function deleteArcaneArtCard(idx) {
    const curMs = getMagicSystemFromDOM();
    if (idx >= 0 && idx < curMs.disciplines.length) {
      curMs.disciplines.splice(idx, 1);
      const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
      if (currentBible) {
        if (!currentBible.module_data) currentBible.module_data = {};
        currentBible.module_data.magic_system = curMs;
        renderMagicSystemUI(currentBible);
      }
    }
  }

  function copyMagicSystemMarkdown() {
    const currentBible = SB.getCurrentBible ? SB.getCurrentBible() : null;
    if (!currentBible) return;
    const ms = getMagicSystemFromDOM();

    const lawsMd = (ms.laws || []).map(l => `- **${l.name}:** ${l.rule}`).join("\n");
    const discsMd = (ms.disciplines || []).map(d => `### ${d.name}
- **Catalyst / Medium:** ${d.medium}
- **Cost & Backlash:** ${d.cost_backlash}
- **Practitioners:** ${d.practitioner}
`).join("\n");

    const md = `# ${currentBible.title}
*Magic System & Power Constraints Codex*

## Magic Framework: ${ms.system_name}
- **Energy Source & Mechanism:** ${ms.energy_source}
- **Energy Cost & Depletion:** ${ms.energy_cost}
- **Societal & Legal Control:** ${ms.societal_rule}
- **Combat & Tech Synergy:** ${ms.tech_synergy}

## The 3 Iron Laws & Penalties
${lawsMd}

## Classified Disciplines & Practices
${discsMd}
`;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).then(() => alert("✓ Magic System Codex markdown copied to clipboard!"));
    }
  }

  // Register on window.SeriesBible
  Object.assign(SB, {
    renderWorldbuildingUI,
    saveWorldbuilding,
    promptSynthesizeWorldbuilding,
    addNewTerritoryCard,
    deleteTerritoryCard,
    copyWorldbuildingMarkdown,
    renderPoliticalSystemUI,
    savePoliticalSystem,
    promptSynthesizePoliticalSystem,
    addNewContractClause,
    deleteContractClause,
    addNewFactionCard,
    deleteFactionCard,
    copyPoliticalSystemMarkdown,
    renderMagicSystemUI,
    saveMagicSystem,
    promptSynthesizeMagicSystem,
    addNewArcaneArtCard,
    deleteArcaneArtCard,
    copyMagicSystemMarkdown
  });

})(window);
