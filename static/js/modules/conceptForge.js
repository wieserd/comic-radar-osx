/**
 * Comic Radar OS - Trope Combinator & Strategic Concept Forge (conceptForge.js)
 * Enables selecting, stacking, and synthesizing narrative tropes into
 * actionable publication-ready comic playbooks ("To tackle this, you should make").
 */

(function (window) {
  "use strict";

  const state = {
    allTropes: [],
    categories: [],
    selectedSlugs: [],
    formatPref: "manga",
    currentPlaybook: null,
    searchQuery: "",
    selectedCategory: "ALL",
    isInitialized: false
  };

  function esc(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  async function init() {
    if (state.isInitialized && state.allTropes.length > 0) {
      renderActiveStack();
      renderCompanionSuggestions();
      renderCatalogShelf();
      return;
    }

    const shelf = document.getElementById("forgeCatalogShelf");
    if (shelf) {
      shelf.innerHTML = `<span style="font-size: 0.8rem; color: var(--text-dim);"><span class="spinner" style="width:14px; height:14px;"></span> Loading narrative trope knowledge base...</span>`;
    }

    try {
      const res = await fetch("/api/concept-forge/tropes");
      const data = await res.json();
      if (data.success) {
        state.allTropes = data.tropes || [];
        state.categories = data.categories || [];
        state.isInitialized = true;

        populateCategoryDropdown();
        renderActiveStack();
        renderCompanionSuggestions();
        renderCatalogShelf();
        renderInitialPrompt();
        renderDock();
      }
    } catch (err) {
      console.error("ConceptForge init error:", err);
      if (shelf) {
        shelf.innerHTML = `<span style="font-size: 0.8rem; color: var(--neon-pink);">Failed to connect to trope database.</span>`;
      }
    }
  }

  function populateCategoryDropdown() {
    const sel = document.getElementById("forgeCategoryFilter");
    if (!sel) return;
    const opts = ['<option value="ALL">All Trope Categories (' + state.allTropes.length + ')</option>'];
    state.categories.forEach(cat => {
      const count = state.allTropes.filter(t => t.category === cat).length;
      opts.push(`<option value="${esc(cat)}">${esc(cat)} (${count})</option>`);
    });
    sel.innerHTML = opts.join("");
  }

  function renderActiveStack() {
    const container = document.getElementById("forgeActiveStackPills");
    const countBadge = document.getElementById("forgeStackCountBadge");
    if (!container) return;

    if (countBadge) {
      countBadge.textContent = `${state.selectedSlugs.length} TROPES IN ACTIVE STACK`;
    }

    if (state.selectedSlugs.length === 0) {
      container.innerHTML = `
        <span style="font-size: 0.78rem; color: var(--text-dim); font-style: italic;">
          No tropes selected yet. Click any trope below or search to add to your stack.
        </span>
      `;
      return;
    }

    const pillsHtml = state.selectedSlugs.map(slug => {
      const t = state.allTropes.find(item => item.slug === slug);
      const label = t ? t.trope_name : slug;
      return `
        <span class="tag-pill" style="background: rgba(255, 190, 11, 0.16); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.4); font-size: 0.74rem; font-weight: 700; display: inline-flex; align-items: center; gap: 5px; padding: 3px 8px;" title="${esc(t?.why_it_pulls || '')}">
          <i data-lucide="bookmark" style="width: 11px; height: 11px;"></i>
          <span>${esc(label)}</span>
          <button type="button" onclick="ConceptForge.removeTrope('${esc(slug)}')" style="background: none; border: none; color: #fda4af; cursor: pointer; padding: 0 2px; font-weight: 900; font-size: 0.85rem;" title="Remove trope">×</button>
        </span>
      `;
    }).join("");

    container.innerHTML = pillsHtml;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  function renderCompanionSuggestions() {
    const section = document.getElementById("forgeCompanionSection");
    const container = document.getElementById("forgeCompanionPills");
    if (!section || !container) return;

    if (state.selectedSlugs.length === 0) {
      section.style.display = "none";
      return;
    }

    const selectedTropes = state.allTropes.filter(t => state.selectedSlugs.includes(t.slug));
    const selectedNames = new Set(selectedTropes.map(t => t.trope_name.toLowerCase()));

    const suggestedSet = new Set();
    selectedTropes.forEach(t => {
      (t.recommended_pairings || []).forEach(p => {
        if (p && !selectedNames.has(p.toLowerCase())) {
          suggestedSet.add(p);
        }
      });
    });

    const suggestions = Array.from(suggestedSet).slice(0, 6);
    if (suggestions.length === 0) {
      section.style.display = "none";
      return;
    }

    section.style.display = "block";
    container.innerHTML = suggestions.map(name => {
      const match = state.allTropes.find(t => t.trope_name.toLowerCase() === name.toLowerCase());
      const slug = match ? match.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      return `
        <button type="button" class="tag-pill" onclick="ConceptForge.selectTrope('${esc(slug)}')" style="background: rgba(0, 245, 212, 0.10); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3); font-size: 0.70rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; padding: 2px 7px;" title="Frequently paired with your selected tropes">
          <i data-lucide="plus" style="width: 10px; height: 10px;"></i>
          <span>${esc(name)}</span>
        </button>
      `;
    }).join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function renderCatalogShelf() {
    const shelf = document.getElementById("forgeCatalogShelf");
    if (!shelf) return;

    let filtered = state.allTropes;

    if (state.selectedCategory !== "ALL") {
      filtered = filtered.filter(t => t.category === state.selectedCategory);
    }

    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.trope_name.toLowerCase().includes(q) ||
        (t.why_it_pulls && t.why_it_pulls.toLowerCase().includes(q)) ||
        (t.category && t.category.toLowerCase().includes(q))
      );
    }

    if (filtered.length === 0) {
      shelf.innerHTML = `<span style="font-size: 0.78rem; color: var(--text-dim); padding: 8px;">No matching tropes found for "${esc(state.searchQuery)}".</span>`;
      return;
    }

    const html = filtered.slice(0, 80).map(t => {
      const isSelected = state.selectedSlugs.includes(t.slug);
      if (isSelected) {
        return `
          <button type="button" class="tag-pill" onclick="ConceptForge.removeTrope('${esc(t.slug)}')" style="background: rgba(255, 190, 11, 0.25); color: #fff; border: 1px solid var(--neon-gold); font-size: 0.70rem; font-weight: 700; cursor: pointer; padding: 2px 7px;" title="Selected - click to remove">
            ✓ ${esc(t.trope_name)}
          </button>
        `;
      } else {
        return `
          <button type="button" class="tag-pill" onclick="ConceptForge.selectTrope('${esc(t.slug)}')" style="background: rgba(255, 255, 255, 0.04); color: #cbd5e1; border: 1px solid rgba(255, 255, 255, 0.1); font-size: 0.70rem; cursor: pointer; padding: 2px 7px;" title="${esc(t.why_it_pulls || '')}">
            + ${esc(t.trope_name)}
          </button>
        `;
      }
    }).join("");

    shelf.innerHTML = html;
  }

  function renderInitialPrompt() {
    const container = document.getElementById("forgeResultsContainer");
    if (!container || state.currentPlaybook) return;

    container.innerHTML = `
      <div class="glass-panel" style="padding: 40px; text-align: center; color: var(--text-dim);">
        <i data-lucide="compass" style="width: 36px; height: 36px; margin-bottom: 12px; color: var(--neon-gold); opacity: 0.85;"></i>
        <h3 style="font-size: 1.15rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Ready to Forge Comic Concepts</h3>
        <p style="font-size: 0.86rem; color: var(--text-dim); max-width: 540px; margin: 0 auto 16px auto;">
          Select your desired tropes in the stack above, optionally enter an angle spark, and hit <strong>Forge Strategic Concept ⚡</strong> to synthesize a complete publishing playbook.
        </p>
        <button type="button" class="btn-cyber" onclick="ConceptForge.loadExampleStack()" style="font-size: 0.80rem; padding: 6px 14px;">
          <i data-lucide="zap" style="width: 14px; height: 14px; color: var(--neon-gold);"></i>
          <span>Try: "Villainess Reincarnation & Political Marriage" Demo</span>
        </button>
      </div>
    `;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  function renderDock() {
    const dock = document.getElementById("conceptStackDock");
    const countBadge = document.getElementById("dockTropeCountBadge");
    const preview = document.getElementById("dockTropePreview");
    if (!dock) return;

    if (state.selectedSlugs.length === 0) {
      dock.style.display = "none";
      return;
    }

    dock.style.display = "flex";
    if (countBadge) countBadge.textContent = String(state.selectedSlugs.length);

    if (preview) {
      const names = state.selectedSlugs.map(s => {
        const t = state.allTropes.find(item => item.slug === s);
        return t ? t.trope_name : s;
      });
      preview.textContent = names.join(" • ");
      preview.title = names.join(", ");
    }

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function resolveSlug(slugOrName) {
    if (!slugOrName) return "";
    const clean = String(slugOrName).trim().toLowerCase();
    const bySlug = state.allTropes.find(t => t.slug === clean);
    if (bySlug) return bySlug.slug;
    const byName = state.allTropes.find(t => t.trope_name.toLowerCase() === clean);
    if (byName) return byName.slug;
    return clean.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function isInStack(slugOrName) {
    const slug = resolveSlug(slugOrName);
    return state.selectedSlugs.includes(slug);
  }

  function toggleTrope(slugOrName, btnEl) {
    const slug = resolveSlug(slugOrName);
    if (!slug) return;

    const inStack = state.selectedSlugs.includes(slug);
    if (inStack) {
      state.selectedSlugs = state.selectedSlugs.filter(s => s !== slug);
    } else {
      state.selectedSlugs.push(slug);
    }

    renderActiveStack();
    renderCompanionSuggestions();
    renderCatalogShelf();
    renderDock();

    const nowIn = state.selectedSlugs.includes(slug);
    if (btnEl) {
      btnEl.classList.toggle("in-stack", nowIn);
      btnEl.classList.toggle("active", nowIn);
      const icon = btnEl.querySelector("i");
      const span = btnEl.querySelector("span");
      if (icon) {
        icon.setAttribute("data-lucide", nowIn ? "check" : (btnEl.id === "modalStackTropeBtn" ? "sparkles" : "plus"));
      }
      if (span) {
        if (btnEl.id === "modalStackTropeBtn") {
          span.textContent = nowIn ? "✓ IN STACK" : "+ STACK INTO FORGE ⚡";
        } else {
          span.textContent = nowIn ? "STACKED" : "STACK ⚡";
        }
      }
    }

    // Synchronize all visible buttons on page for this trope
    document.querySelectorAll(`.forge-stack-toggle[data-trope-slug="${slug}"]`).forEach(btn => {
      btn.classList.toggle("in-stack", nowIn);
      const icon = btn.querySelector("i");
      const span = btn.querySelector("span");
      if (icon) icon.setAttribute("data-lucide", nowIn ? "check" : "plus");
      if (span) span.textContent = nowIn ? "STACKED" : "STACK ⚡";
    });

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function openInForge() {
    if (typeof window.switchView === "function") {
      window.switchView("view-concept-blueprints", "Concept Blueprints & Idea Vault");
    } else {
      const nav = document.querySelector('[data-view="view-concept-blueprints"]');
      if (nav) nav.click();
    }

    if (typeof window.switchBpView === "function") {
      window.switchBpView("forge");
    }

    const consoleEl = document.getElementById("bpSubForge");
    if (consoleEl) {
      consoleEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function selectTrope(slug) {
    if (!slug) return;
    if (!state.selectedSlugs.includes(slug)) {
      state.selectedSlugs.push(slug);
    }
    renderActiveStack();
    renderCompanionSuggestions();
    renderCatalogShelf();
    renderDock();
  }

  function removeTrope(slug) {
    state.selectedSlugs = state.selectedSlugs.filter(s => s !== slug);
    renderActiveStack();
    renderCompanionSuggestions();
    renderCatalogShelf();
    renderDock();
  }

  function clearStack() {
    state.selectedSlugs = [];
    renderActiveStack();
    renderCompanionSuggestions();
    renderCatalogShelf();
    renderDock();
  }

  function loadExampleStack() {
    state.selectedSlugs = [
      "villainess-reincarnation",
      "arranged-marriage-of-convenience",
      "political-factions-court-intrigue"
    ];
    const sparkInput = document.getElementById("forgeAngleSparkInput");
    if (sparkInput) {
      sparkInput.value = "manga with villainess reincarnation and political marriage (she uses modern accounting to audit royal embezzlement)";
    }
    state.formatPref = "manga";
    setFormat("manga");
    renderActiveStack();
    renderCompanionSuggestions();
    renderCatalogShelf();
    synthesize();
  }

  function filterTropes(query) {
    state.searchQuery = query || "";
    renderCatalogShelf();
  }

  function filterCategory(cat) {
    state.selectedCategory = cat || "ALL";
    renderCatalogShelf();
  }

  function setFormat(fmtId) {
    state.formatPref = fmtId;
    ["manga", "webtoon", "graphic_novel"].forEach(id => {
      const btn = document.getElementById(`forgeFmt-${id}`);
      if (btn) {
        if (id === fmtId) {
          btn.classList.add("active");
          btn.style.borderColor = "var(--neon-gold)";
          btn.style.color = "#fff";
        } else {
          btn.classList.remove("active");
          btn.style.borderColor = "";
          btn.style.color = "";
        }
      }
    });
  }

  async function synthesize() {
    if (state.selectedSlugs.length === 0) {
      alert("Please select at least one trope from the catalog to forge a concept.");
      return;
    }

    const container = document.getElementById("forgeResultsContainer");
    const sparkInput = document.getElementById("forgeAngleSparkInput");
    const spark = sparkInput ? sparkInput.value.trim() : "";

    if (container) {
      container.innerHTML = `
        <div class="glass-panel" style="padding: 44px; text-align: center; color: var(--text-dim);">
          <span class="spinner" style="width: 28px; height: 28px; margin-bottom: 14px; border-top-color: var(--neon-gold);"></span>
          <h4 style="font-size: 1.05rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Synthesizing Strategic Publishing Playbook...</h4>
          <p style="font-size: 0.82rem; color: var(--text-dim); font-family: var(--font-mono);">
            Counter-engineering reader psychology, cliché traps, and Amazon bestseller comp evidence...
          </p>
        </div>
      `;
    }

    try {
      const res = await fetch("/api/concept-forge/synthesize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trope_slugs: state.selectedSlugs,
          angle_spark: spark,
          format_pref: state.formatPref
        })
      });

      const data = await res.json();
      if (data.success) {
        state.currentPlaybook = data;
        renderPlaybook(data);
      } else {
        if (container) {
          container.innerHTML = `
            <div class="glass-panel" style="padding: 30px; text-align: center; color: var(--neon-pink);">
              Error synthesizing playbook: ${esc(data.error || "Unknown error")}
            </div>
          `;
        }
      }
    } catch (err) {
      console.error("Synthesize error:", err);
      if (container) {
        container.innerHTML = `
          <div class="glass-panel" style="padding: 30px; text-align: center; color: var(--neon-pink);">
            Network telemetry fault while forging concept playbook.
          </div>
        `;
      }
    }
  }

  function renderPlaybook(p) {
    const container = document.getElementById("forgeResultsContainer");
    if (!container || !p) return;

    const fmt = p.format || {};
    const pb = p.playbook || {};
    const comps = p.comps || [];
    const stack = p.trope_stack || [];
    const kws = p.kdp_keywords || [];

    const tropeBadges = stack.map(t => `
      <span class="tag-pill" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.35); font-weight: 700;">
        ${esc(t.name)}
      </span>
    `).join("");

    const synergyCards = (pb.synergies || []).map(s => `
      <div style="background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 8px; padding: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
          <strong style="color: #fff; font-size: 0.84rem;">${esc(s.trope)}</strong>
          <span style="font-size: 0.68rem; font-family: var(--font-mono); color: var(--neon-cyan);">${esc(s.role)}</span>
        </div>
        <div style="font-size: 0.78rem; color: var(--text-dim); margin-bottom: 6px;">${esc(s.mechanic)}</div>
        <div style="font-size: 0.78rem; color: #cbd5e1; font-weight: 600;">⚡ ${esc(s.directive)}</div>
      </div>
    `).join("");

    const compCards = comps.map(c => `
      <div style="background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px; padding: 12px; display: flex; gap: 12px; align-items: center;">
        ${c.cover_url ? `<img src="${esc(c.cover_url)}" style="width: 48px; height: 68px; object-fit: cover; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);" alt="Cover">` : ''}
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; gap: 6px; align-items: center; margin-bottom: 3px;">
            <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-size: 0.68rem;">ASIN: ${esc(c.asin)}</span>
            <span class="tag-pill" style="background: rgba(251, 191, 36, 0.15); color: #fde68a; font-size: 0.68rem;">Peak BSR: #${esc(c.best_rank)}</span>
          </div>
          <div style="font-size: 0.84rem; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${esc(c.title)}</div>
          <div style="font-size: 0.74rem; color: var(--text-dim); margin-bottom: 4px;">by ${esc(c.author)}</div>
          <div style="font-size: 0.72rem; color: #cbd5e1; font-style: italic;">"${esc(c.note)}"</div>
        </div>
      </div>
    `).join("");

    const kwPills = kws.map(kw => `
      <span class="tag-pill" onclick="ConceptForge.copyText('${esc(kw)}')" style="background: rgba(255, 255, 255, 0.04); color: #cbd5e1; border: 1px solid rgba(255, 255, 255, 0.1); cursor: pointer; font-size: 0.72rem;" title="Click to copy keyword">
        🔍 ${esc(kw)}
      </span>
    `).join("");

    container.innerHTML = `
      <div class="glass-panel" style="padding: 24px; margin-bottom: 22px; border-left: 4px solid var(--neon-gold);">
        <!-- Top Action Bar -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 18px;">
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px; flex-wrap: wrap;">
              <span class="tag-pill" style="background: rgba(255, 190, 11, 0.2); color: var(--neon-gold); font-weight: 800; font-family: var(--font-mono);">
                ${esc(p.badge || 'TROPE FORGE MASTER CONCEPT')}
              </span>
              <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); font-weight: 700;">
                ${esc(p.synergy_score || '98% Synergy')}
              </span>
              <span style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono);">
                FORMAT: ${esc(fmt.label || 'Manga Tankobon')}
              </span>
            </div>
            <h2 style="font-size: 1.55rem; font-weight: 800; color: #fff; margin-bottom: 6px;">
              ${esc(p.title)}
            </h2>
            <div style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
              ${tropeBadges}
            </div>
          </div>

          <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
            <button type="button" class="btn-cyber" onclick="ConceptForge.promoteToStage03()" style="background: rgba(0, 245, 212, 0.25); border-color: var(--neon-cyan); color: #fff;" title="Promote to Concept Development">
              <i data-lucide="arrow-right-circle" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
              <span>PROMOTE TO CONCEPT DEV ➔</span>
            </button>
            <button type="button" id="forgeSaveVaultBtn" class="btn-cyber" onclick="ConceptForge.saveToVault()" style="background: rgba(16, 185, 129, 0.2); border-color: var(--neon-emerald); color: var(--neon-emerald);">
              <i data-lucide="archive" style="width: 14px; height: 14px;"></i>
              <span id="forgeSaveVaultText">SAVE TO PERMANENT VAULT 📦</span>
            </button>
            <button type="button" class="btn-subtle" onclick="ConceptForge.copyPitchMarkdown()" title="Copy Full Markdown Pitch Sheet">
              <i data-lucide="copy" style="width: 14px; height: 14px;"></i>
              <span>Copy Markdown</span>
            </button>
            <button type="button" class="btn-subtle" onclick="ConceptForge.pushToComicStrategy()" title="Open in 5-Pillar Comic Strategy Architect">
              <i data-lucide="arrow-up-right" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
              <span>Strategy Architect</span>
            </button>
          </div>
        </div>

        <!-- Metric Corridor Grid -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 20px;">
          <div style="background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px; padding: 12px;">
            <div style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono); margin-bottom: 2px;">TARGET CORRIDOR</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: #fff;">${esc(fmt.list_price || '$12.99 – $14.99')}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">${esc(fmt.trim || '5" x 7.5"')} • ${esc(fmt.pages || '192p')}</div>
          </div>
          <div style="background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px; padding: 12px;">
            <div style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono); margin-bottom: 2px;">EST. NET ROYALTY</div>
            <div style="font-size: 1.15rem; font-weight: 800; color: var(--neon-emerald);">${esc(fmt.net_royalty || '$3.94 – $5.14 / unit')}</div>
            <div style="font-size: 0.72rem; color: var(--text-muted);">Est. Print Cost: ${esc(fmt.est_print_cost || '$3.85')}</div>
          </div>
          <div style="background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px; padding: 12px;">
            <div style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono); margin-bottom: 2px;">RUN-RATE TARGET</div>
            <div style="font-size: 0.95rem; font-weight: 800; color: var(--neon-cyan);">${esc(fmt.velocity || 'Top 50 Manga')}</div>
          </div>
        </div>

        <!-- Section 1: High-Concept Logline & Core Premise -->
        <div style="background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 8px; padding: 18px; margin-bottom: 20px;">
          <div style="font-size: 0.74rem; font-family: var(--font-mono); text-transform: uppercase; color: var(--neon-gold); letter-spacing: 0.05em; margin-bottom: 6px;">
            ⚡ HIGH-CONCEPT LOGLINE
          </div>
          <blockquote style="font-size: 1.02rem; font-weight: 700; color: #fff; margin: 0 0 12px 0; line-height: 1.45; border-left: 3px solid var(--neon-gold); padding-left: 12px;">
            ${esc(p.logline)}
          </blockquote>
          <div style="font-size: 0.74rem; font-family: var(--font-mono); text-transform: uppercase; color: var(--text-dim); letter-spacing: 0.05em; margin-bottom: 4px;">
            CORE PREMISE & NARRATIVE ENGINE
          </div>
          <p style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6; margin: 0;">
            ${esc(p.premise)}
          </p>
        </div>

        <!-- Section 2: "To Tackle This, You Should Make" (Tactical Publishing Playbook) -->
        <div style="margin-bottom: 24px;">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
            <i data-lucide="crosshair" style="width: 16px; height: 16px; color: var(--neon-gold);"></i>
            <h3 style="font-size: 1.15rem; font-weight: 800; color: #fff; margin: 0;">
              "To Tackle This, You Should Make" (Tactical Publishing Playbook)
            </h3>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 14px; margin-bottom: 16px;">
            <!-- Cliché Trap to Avoid -->
            <div style="background: rgba(244, 63, 94, 0.08); border: 1px solid rgba(244, 63, 94, 0.35); border-radius: 8px; padding: 14px;">
              <div style="display: flex; align-items: center; gap: 6px; color: #fda4af; font-size: 0.80rem; font-weight: 800; text-transform: uppercase; font-family: var(--font-mono); margin-bottom: 6px;">
                <span>🚫 Cliché Trap to Avoid</span>
              </div>
              <p style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.5; margin: 0;">
                ${esc(pb.cliche_trap)}
              </p>
            </div>

            <!-- The Unmet Niche Craving -->
            <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.35); border-radius: 8px; padding: 14px;">
              <div style="display: flex; align-items: center; gap: 6px; color: var(--neon-emerald); font-size: 0.80rem; font-weight: 800; text-transform: uppercase; font-family: var(--font-mono); margin-bottom: 6px;">
                <span>🎯 Unmet Reader Craving (Goodreads / Reddit)</span>
              </div>
              <p style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.5; margin: 0;">
                ${esc(pb.niche_craving)}
              </p>
            </div>
          </div>

          <!-- Chapter 1 Pattern Interrupt -->
          <div style="background: rgba(255, 190, 11, 0.08); border: 1px solid rgba(255, 190, 11, 0.35); border-radius: 8px; padding: 14px; margin-bottom: 16px;">
            <div style="display: flex; align-items: center; gap: 6px; color: var(--neon-gold); font-size: 0.80rem; font-weight: 800; text-transform: uppercase; font-family: var(--font-mono); margin-bottom: 6px;">
              <i data-lucide="zap" style="width: 13px; height: 13px;"></i>
              <span>⚡ Chapter 1 Pattern Interrupt (The Hook)</span>
            </div>
            <p style="font-size: 0.85rem; color: #fff; line-height: 1.55; margin: 0;">
              ${esc(pb.chapter_1_interrupt)}
            </p>
          </div>

          <!-- Trope Synergy Mechanics -->
          <div>
            <div style="font-size: 0.74rem; font-family: var(--font-mono); text-transform: uppercase; color: var(--text-dim); margin-bottom: 8px;">
              Trope Synergy Mechanics & Directives:
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 10px;">
              ${synergyCards}
            </div>
          </div>
        </div>

        <!-- Section 3: Amazon Comp Evidence Radar -->
        <div style="margin-bottom: 22px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <div style="font-size: 0.78rem; font-family: var(--font-mono); text-transform: uppercase; color: var(--text-dim);">
              Amazon Bestseller Comp Evidence (Market Validation):
            </div>
            <span style="font-size: 0.72rem; color: var(--neon-cyan); font-family: var(--font-mono);">Real Charting ASINs</span>
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px;">
            ${compCards}
          </div>
        </div>

        <!-- Section 4: 7 KDP Backend Search Keywords -->
        <div>
          <div style="font-size: 0.74rem; font-family: var(--font-mono); text-transform: uppercase; color: var(--text-dim); margin-bottom: 6px;">
            Recommended 7 KDP Backend Search Keywords (Click to copy):
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${kwPills}
          </div>
        </div>
      </div>
    `;

    if (typeof refreshIcons === "function") refreshIcons();
  }

  async function saveToVault() {
    if (!state.currentPlaybook) {
      alert("No forged concept loaded to save.");
      return;
    }

    const btnText = document.getElementById("forgeSaveVaultText");
    if (btnText) btnText.textContent = "SAVING TO VAULT...";

    const p = state.currentPlaybook;
    try {
      const res = await fetch("/api/concept-forge/save-to-vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: p.title,
          badge: p.badge || "TROPE FORGE MASTER CONCEPT",
          logline: p.logline,
          premise: p.premise,
          format: p.format,
          playbook: p.playbook,
          trope_stack: p.trope_stack,
          comps: p.comps,
          kdp_keywords: p.kdp_keywords,
          angle_spark: p.angle_spark,
          export_markdown: p.export_markdown
        })
      });

      const data = await res.json();
      if (data.success) {
        if (btnText) btnText.textContent = "SAVED TO PERMANENT VAULT ✓";
      } else {
        alert("Failed to save to Idea Vault: " + (data.error || "Unknown error"));
        if (btnText) btnText.textContent = "SAVE TO PERMANENT VAULT 📦";
      }
    } catch (err) {
      console.error("saveToVault error:", err);
      alert("Network fault saving to Idea Vault.");
      if (btnText) btnText.textContent = "SAVE TO PERMANENT VAULT 📦";
    }
  }

  function copyPitchMarkdown() {
    if (!state.currentPlaybook || !state.currentPlaybook.export_markdown) {
      alert("No concept markdown available to copy.");
      return;
    }
    copyText(state.currentPlaybook.export_markdown, "Copied Complete Strategic Concept Pitch Sheet to clipboard!");
  }

  function pushToComicStrategy() {
    if (!state.currentPlaybook) return;
    const comps = state.currentPlaybook.comps || [];
    const compAsin = comps.length > 0 ? comps[0].asin : "";

    const nav = document.querySelector('[data-view="view-comic-strategy"]');
    if (nav) nav.click();

    if (compAsin) {
      const input = document.getElementById("strategyAsinInput");
      if (input) input.value = compAsin;
      if (typeof window.triggerStrategyGeneration === "function") {
        window.triggerStrategyGeneration();
      }
    }
  }

  async function promoteToStage03() {
    if (!state.currentPlaybook) {
      alert("Please synthesize a concept in the Forge first.");
      return;
    }
    const p = state.currentPlaybook;
    const slug = window.PipelineBridge?.getActiveSlug() || "active-series";
    const candId = "cand-" + Date.now();

    try {
      const saveRes = await fetch("/api/pipeline/candidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate_id: candId,
          project_slug: slug,
          working_title: p.title || "Forged Concept Candidate",
          logline: p.logline || "",
          premise: p.premise || "",
          genre: p.format?.medium || "Manga",
          core_hook: p.playbook?.chapter_1_interrupt || "",
          intended_audience: "Manga & Graphic Novel Readership",
          differentiation: p.playbook?.niche_craving || "",
          status: "Selected"
        })
      });
      const saveData = await saveRes.json();
      if (!saveData.success) throw new Error(saveData.message || "Failed to save candidate");

      await window.PipelineBridge?.promoteCandidateToConceptDev(candId, slug);
    } catch (err) {
      console.error("promoteToStage03 error:", err);
      alert("Failed to promote to Stage 03: " + err.message);
    }
  }

  function copyText(text, successMsg = "Copied to clipboard!") {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        alert(successMsg);
      });
    } else {
      const el = document.createElement("textarea");
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      alert(successMsg);
    }
  }

  // Global exposure
  window.ConceptForge = {
    init: init,
    selectTrope: selectTrope,
    removeTrope: removeTrope,
    clearStack: clearStack,
    loadExampleStack: loadExampleStack,
    filterTropes: filterTropes,
    filterCategory: filterCategory,
    setFormat: setFormat,
    synthesize: synthesize,
    saveToVault: saveToVault,
    promoteToStage03: promoteToStage03,
    copyPitchMarkdown: copyPitchMarkdown,
    pushToComicStrategy: pushToComicStrategy,
    copyText: copyText,
    isInStack: isInStack,
    toggleTrope: toggleTrope,
    openInForge: openInForge,
    renderDock: renderDock,
    getCurrentPlaybook: () => state.currentPlaybook
  };

})(window);
