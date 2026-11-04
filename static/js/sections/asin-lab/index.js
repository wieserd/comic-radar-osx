/**
 * ASIN Intelligence Lab - Section Orchestrator (index.js)
 * Modular section orchestrator for view-asin-lab per ARCHITECTURE_STANDARDS.md.
 * Integrates:
 * - Launchpad: 1-Click Bestseller category targets
 * - Multi-Channel Forensic Scanner (Amazon, Goodreads, Reddit, Creator DB)
 * - 6 Decomposed Sub-Cards:
 *     1. Hero Summary & Actions (cards/hero-summary.js)
 *     2. "Why It Sells" Conversion Drivers (cards/why-it-sells.js)
 *     3. Trope & KDP Keyword Arsenal (asinCards.js)
 *     4. Unit Economics: Bulk Offset vs KDP POD (cards/kdp-unit-economics.js)
 *     5. Niche Competitors & Comps (cards/direct-comps.js)
 *     6. Strategic Attack Vectors & Exploits (cards/strategic-vectors.js)
 * All text strictly in English.
 */

let launchpadGroupsData = [];
let currentLaunchpadGroup = "comics_main";

async function loadTopAsinsLaunchpad() {
  const container = document.getElementById("launchpadCardsContainer");
  if (!container) return;

  try {
    const res = await fetch("/api/top-asins");
    const json = await res.json();
    if (json.success && json.groups) {
      launchpadGroupsData = json.groups;
      renderLaunchpadCards(currentLaunchpadGroup);
    } else {
      container.innerHTML = `<div style="grid-column: 1 / -1; font-size: 0.8rem; color: var(--text-dim); text-align: center;">Could not load top ASINs.</div>`;
    }
  } catch (err) {
    container.innerHTML = `<div style="grid-column: 1 / -1; font-size: 0.8rem; color: var(--text-dim); text-align: center;">Launchpad offline.</div>`;
  }
}

function switchLaunchpadGroup(groupId) {
  currentLaunchpadGroup = groupId;
  const tabBtns = document.querySelectorAll(".launchpad-tab-btn");
  tabBtns.forEach(btn => {
    if (btn.getAttribute("data-group") === groupId) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
  renderLaunchpadCards(groupId);
}

function renderLaunchpadCards(groupId) {
  const container = document.getElementById("launchpadCardsContainer");
  if (!container || !launchpadGroupsData.length) return;

  const group = launchpadGroupsData.find(g => g.id === groupId) || launchpadGroupsData[0];
  if (!group || !group.items || group.items.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 14px; font-size: 0.82rem; color: var(--text-dim); text-align: center;">
        No titles scanned for this category yet. Run a category scan in <strong>Market Radar</strong> to auto-populate.
      </div>
    `;
    return;
  }

  const activeInputAsin = document.getElementById("asinSearchInput")?.value.trim().toUpperCase() || "";

  container.innerHTML = group.items.map(it => {
    const isTarget = it.asin.toUpperCase() === activeInputAsin;
    const coverHtml = it.image_url 
      ? `<img src="${it.image_url}" alt="Cover" class="launchpad-card-cover" loading="lazy">` 
      : `<div class="launchpad-card-cover"><i data-lucide="book" style="width: 14px; height: 14px;"></i></div>`;

    return `
      <div class="launchpad-card ${isTarget ? 'active-target' : ''}" onclick="selectLaunchpadAsin('${it.asin}')" title="Click to analyze ${it.asin} (${(it.title || '').replace(/"/g, '&quot;')})">
        ${coverHtml}
        <div class="launchpad-card-info">
          <div class="launchpad-rank-badge">
            <span>${it.rank}</span>
            <span style="color: var(--text-dim); font-size: 0.65rem;">${it.format || "Book"}</span>
          </div>
          <div class="launchpad-card-title">${it.title}</div>
          <div class="launchpad-card-asin">
            <i data-lucide="crosshair" style="width: 11px; height: 11px;"></i>
            <span>${it.asin}</span>
            <span style="color: var(--neon-cyan); margin-left: auto; font-size: 0.70rem; font-weight: 700;">1-Click ↗</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
  refreshIcons();
}

function selectLaunchpadAsin(asin) {
  const input = document.getElementById("asinSearchInput");
  const badge = document.getElementById("activeTargetBadge");
  const btn = document.getElementById("asinAnalyzeBtn");
  if (input) {
    input.value = asin;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (badge) badge.innerText = asin;

  // Highlight selected card visually
  document.querySelectorAll(".launchpad-card").forEach(c => {
    if (c.innerText.includes(asin)) {
      c.classList.add("active-target");
    } else {
      c.classList.remove("active-target");
    }
  });

  // Automatically trigger the forensic analysis
  if (btn) btn.click();
}

function initAsinAnalyzer() {
  const btn = document.getElementById("asinAnalyzeBtn");
  const input = document.getElementById("asinSearchInput");
  const container = document.getElementById("asinResultContainer");
  const stealthToggle = document.getElementById("stealthShieldToggle");
  const stealthStatusPill = document.getElementById("stealthStatusPill");
  const stealthStatusText = document.getElementById("stealthStatusText");
  const stealthPulseDot = document.getElementById("stealthPulseDot");
  const activeBadge = document.getElementById("activeTargetBadge");

  // Load 1-Click Launchpad on startup
  loadTopAsinsLaunchpad();

  // Attach real-time mathematical ISBN/ASIN checksum validator
  if (window.IsbnValidator && typeof window.IsbnValidator.attachIsbnInputValidator === "function") {
    window.IsbnValidator.attachIsbnInputValidator("asinSearchInput", "isbnValidationHUD", "asinAnalyzeBtn");
  }

  if (input && activeBadge) {
    input.addEventListener("input", () => {
      activeBadge.innerText = input.value.trim() || "--";
    });
  }

  const updateStealthUI = () => {
    if (!stealthToggle || !stealthStatusText) return;
    if (stealthToggle.checked) {
      stealthStatusText.innerText = "STEALTH SHIELD: ACTIVE (SEARCH FALLBACK ON)";
      if (stealthStatusPill) {
        stealthStatusPill.style.color = "var(--neon-cyan)";
        stealthStatusPill.style.borderColor = "rgba(0, 245, 212, 0.25)";
        stealthStatusPill.style.background = "rgba(0, 245, 212, 0.08)";
      }
      if (stealthPulseDot) {
        stealthPulseDot.style.background = "var(--neon-cyan)";
        stealthPulseDot.style.boxShadow = "0 0 10px var(--neon-cyan)";
        stealthPulseDot.style.animation = "pulse 1.8s infinite";
      }
    } else {
      stealthStatusText.innerText = "STEALTH SHIELD: DISABLED (DIRECT /DP/ ONLY)";
      if (stealthStatusPill) {
        stealthStatusPill.style.color = "var(--text-dim)";
        stealthStatusPill.style.borderColor = "var(--border-subtle)";
        stealthStatusPill.style.background = "rgba(255, 255, 255, 0.03)";
      }
      if (stealthPulseDot) {
        stealthPulseDot.style.background = "var(--text-dim)";
        stealthPulseDot.style.boxShadow = "none";
        stealthPulseDot.style.animation = "none";
      }
    }
  };

  if (stealthToggle) {
    stealthToggle.addEventListener("change", updateStealthUI);
    updateStealthUI();
  }

  if (!btn || !input || !container) return;

  btn.addEventListener("click", async () => {
    const rawAsin = input.value.trim();
    if (!rawAsin) {
      alert("Please enter a valid ASIN, ISBN-10, or ISBN-13.");
      return;
    }

    let cleanTarget = rawAsin;
    if (window.IsbnValidator) {
      const check = window.IsbnValidator.inspectIdentifier(rawAsin);
      if (!check.valid && check.autoFix) {
        const proceed = await window.appConfirm({
          title: "Identifier Checksum Mismatch",
          message: `Checksum mismatch on ${check.type}:\nExpected check digit '${check.expected}' instead of '${check.actual}'. Auto-fix to ${check.autoFix} and proceed?`,
          confirmText: `Auto-fix to ${check.autoFix}`,
          cancelText: "Cancel",
          danger: false,
          icon: "alert-triangle"
        });
        if (proceed) {
          window.IsbnValidator.autoFixInput("asinSearchInput", check.autoFix);
          cleanTarget = check.autoFix;
        } else {
          return;
        }
      } else if (check.valid && check.targetAsin) {
        cleanTarget = check.targetAsin;
      }
    }

    const isStealth = stealthToggle ? stealthToggle.checked : true;
    const partnerTag = document.getElementById("partnerTagInput")?.value || "";
    const origHtml = btn.innerHTML;
    btn.classList.add("scanning");
    btn.innerHTML = `<span class="spinner"></span> <span>DECONSTRUCTING IDENTIFIER...</span>`;
    
    if (window.TelemetryHUD && typeof window.TelemetryHUD.startSweep === "function") {
      window.TelemetryHUD.startSweep(cleanTarget);
    }

    container.innerHTML = `
      <div class="glass-panel" style="padding: 36px; text-align: center;">
        <div class="spinner" style="width: 24px; height: 24px; margin-bottom: 14px; border-width: 3px;"></div>
        <div style="font-size: 1.05rem; font-weight: 700; color: #fff;">Multi-Channel Telemetry Sweep in Progress...</div>
        <div style="font-size: 0.85rem; color: var(--text-dim); margin-top: 6px; font-family: var(--font-mono);">
          Parsing Target: ${rawAsin} • Radar: Amazon, Goodreads, Reddit, Creator DB
        </div>
      </div>
    `;

    try {
      const res = await fetch("/api/asin-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          asin: cleanTarget, 
          partner_tag: partnerTag,
          stealth_fallback: isStealth
        })
      });

      const json = await res.json();
      if (json.success && json.data) {
        if (window.TelemetryHUD && typeof window.TelemetryHUD.finishSweep === "function") {
          window.TelemetryHUD.finishSweep(true);
        }
        renderAsinResults(json.data, container);
      } else {
        if (window.TelemetryHUD && typeof window.TelemetryHUD.finishSweep === "function") {
          window.TelemetryHUD.finishSweep(false);
        }
        container.innerHTML = `
          <div class="glass-panel" style="padding: 30px; border-left: 4px solid var(--neon-pink);">
            <h3 style="color: var(--neon-pink); margin-bottom: 8px;">Analysis Aborted</h3>
            <p style="color: var(--text-muted);">${json.error || "Could not retrieve ASIN details. Please check the ASIN format or retry in a few moments."}</p>
          </div>
        `;
      }
    } catch (err) {
      if (window.TelemetryHUD && typeof window.TelemetryHUD.finishSweep === "function") {
        window.TelemetryHUD.finishSweep(false);
      }
      container.innerHTML = `
        <div class="glass-panel" style="padding: 30px; border-left: 4px solid var(--neon-pink);">
          <h3 style="color: var(--neon-pink); margin-bottom: 8px;">Network Telemetry Fault</h3>
          <p style="color: var(--text-muted);">${err.message}</p>
        </div>
      `;
    } finally {
      btn.classList.remove("scanning");
      btn.innerHTML = origHtml;
      refreshIcons();
    }
  });
}

function renderAsinTropeDnaSection(intel) {
  return `
    <div class="asin-collapsible-section" id="sec-dna">
      <div class="asin-collapse-header border-emerald" onclick="toggleAsinCard('sec-dna')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="dna" style="width: 15px; height: 15px; color: var(--neon-emerald);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Trope & 7-Box KDP Keyword Arsenal
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-emerald); border: 1px solid rgba(0, 245, 212, 0.3);">
            7 KDP Ready
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-dna-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-dna-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        ${typeof renderTropeAndKeywordDna === "function" ? renderTropeAndKeywordDna(intel) : ""}
      </div>
    </div>
  `;
}

function renderAsinResults(intel, container) {
  window.currentAsinReport = intel;

  const heroHtml = typeof renderAsinHeroSummary === "function" ? renderAsinHeroSummary(intel) : "";
  const whyHtml = typeof renderAsinWhyItSellsCard === "function" ? renderAsinWhyItSellsCard(intel) : "";
  const tropeHtml = renderAsinTropeDnaSection(intel);
  const econHtml = typeof renderAsinUnitEconomicsCard === "function" ? renderAsinUnitEconomicsCard(intel) : "";
  const compsHtml = typeof renderAsinDirectCompsCard === "function" ? renderAsinDirectCompsCard(intel) : "";
  const vulnsHtml = typeof renderAsinStrategicVectorsCard === "function" ? renderAsinStrategicVectorsCard(intel) : "";

  container.innerHTML = heroHtml + whyHtml + tropeHtml + econHtml + compsHtml + vulnsHtml;
  refreshIcons();
}

function copyText(str, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(str).then(() => {
      alert(successMsg || "Copied to clipboard!");
    }).catch(() => {
      prompt("Copy to clipboard: Ctrl+C / Cmd+C, Enter", str);
    });
  } else {
    prompt("Copy to clipboard: Ctrl+C / Cmd+C, Enter", str);
  }
}

async function saveCurrentAsinSnapshot() {
  const intel = window.currentAsinReport;
  if (!intel || !intel.product) {
    alert("No active ASIN report available to snapshot.");
    return;
  }
  const p = intel.product;
  const btn = document.getElementById("starSnapshotBtn");

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i data-lucide="loader" class="spin" style="width:14px; height:14px;"></i>`;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  try {
    const res = await fetch("/api/snapshots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        asin: p.asin,
        title: p.title,
        author: p.author || "",
        format: p.format || "Paperback",
        price: p.price || 0.0,
        bsr_rank: p.bsr_rank || 0,
        rating: p.rating || 0.0,
        reviews_count: p.reviews_count || 0,
        image_url: p.cover_url || "",
        url: p.url || `https://www.amazon.com/dp/${p.asin}`,
        full_report: intel,
        notes: ""
      })
    });
    const data = await res.json();
    if (data.success) {
      if (btn) {
        btn.classList.add("saved");
        btn.title = "Forensic Snapshot permanently saved ✓";
        btn.innerHTML = `<i data-lucide="star" style="width:14px; height:14px; fill:#fbbf24; stroke:#fbbf24;"></i>`;
      }
    } else {
      alert("Error saving snapshot: " + (data.error || "Unknown error"));
      if (btn) {
        btn.innerHTML = `<i data-lucide="star" style="width:14px; height:14px;"></i>`;
      }
    }
  } catch (err) {
    console.error("saveCurrentAsinSnapshot error:", err);
    alert("Network telemetry fault while saving snapshot.");
    if (btn) {
      btn.innerHTML = `<i data-lucide="star" style="width:14px; height:14px;"></i>`;
    }
  } finally {
    if (btn) btn.disabled = false;
    if (typeof refreshIcons === "function") refreshIcons();
  }
}

function launchComicStrategyForAsin(asin) {
  if (typeof buildStrategyForAsin === "function") {
    buildStrategyForAsin(asin, window.currentAsinReport);
  } else {
    const nav = document.querySelector('[data-view="view-comic-strategy"]');
    if (nav) nav.click();
    const input = document.getElementById("strategyAsinInput");
    if (input) input.value = asin;
    if (typeof triggerStrategyGeneration === "function") triggerStrategyGeneration();
  }
}

async function generateConceptFromAsin(asin, evt) {
  if (!asin) return;
  const cleanAsin = asin.trim().toUpperCase();

  const triggerBtn = (evt && evt.currentTarget) || (window.event && window.event.currentTarget) || null;
  const origHtml = triggerBtn ? triggerBtn.innerHTML : null;
  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.innerHTML = `<i data-lucide="loader" class="spin" style="width:14px; height:14px;"></i>`;
    if (typeof refreshIcons === "function") refreshIcons();
  }

  try {
    const res = await fetch("/api/blueprints/from-asin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        asin: cleanAsin,
        intel: window.currentAsinReport || null
      })
    });
    const data = await res.json();
    if (data.success && data.blueprint) {
      const nav = document.querySelector('[data-view="view-concept-blueprints"]');
      if (nav) nav.click();
      if (typeof switchBpView === "function") {
        switchBpView("vault");
      }
    } else {
      alert("Could not generate concept: " + (data.error || "Unknown error"));
    }
  } catch (err) {
    console.error("generateConceptFromAsin error:", err);
    alert("Network error generating concept from ASIN.");
  } finally {
    if (triggerBtn && origHtml) {
      triggerBtn.disabled = false;
      triggerBtn.innerHTML = origHtml;
      if (typeof refreshIcons === "function") refreshIcons();
    }
  }
}

function inspectSiblingVolume(asin) {
  if (!asin) return;
  selectLaunchpadAsin(asin);
  const container = document.getElementById("asinResultContainer") || document.getElementById("asinSearchInput");
  if (container) {
    container.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

// Global exposure
window.loadTopAsinsLaunchpad = loadTopAsinsLaunchpad;
window.switchLaunchpadGroup = switchLaunchpadGroup;
window.selectLaunchpadAsin = selectLaunchpadAsin;
window.inspectSiblingVolume = inspectSiblingVolume;
window.initAsinAnalyzer = initAsinAnalyzer;
window.renderAsinResults = renderAsinResults;
window.renderAsinTropeDnaSection = renderAsinTropeDnaSection;
window.saveCurrentAsinSnapshot = saveCurrentAsinSnapshot;
window.launchComicStrategyForAsin = launchComicStrategyForAsin;
window.generateConceptFromAsin = generateConceptFromAsin;
window.copyText = copyText;
