/**
 * Comic Radar OS - ASIN Intelligence & Forensic Reverse-Engineering Lab Module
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
        const proceed = confirm(`Checksum mismatch on ${check.type}:\nExpected check digit '${check.expected}' instead of '${check.actual}'.\n\nAuto-fix to ${check.autoFix} and proceed?`);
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

// Map legacy emojis or return clean Lucide icon names
function getWhyIcon(icon) {
  if (!icon) return "check-circle-2";
  const m = { "💵": "dollar-sign", "🎯": "target", "💎": "gem", "🚪": "log-in", "🔒": "lock", "📖": "book-open", "⭐": "star", "🔥": "flame", "📊": "bar-chart-2" };
  for (const [k, v] of Object.entries(m)) { if (icon.includes(k) || icon === v) return v; }
  return icon;
}

function resolveWhatToDo(item) {
  if (item && item.what_to_do) {
    if (typeof item.what_to_do === "object") {
      return { strategy: item.what_to_do.strategy || "Strategic Action Playbook", explanation: item.what_to_do.explanation || item.what_to_do.strategy || "" };
    }
    return { strategy: "Strategic Action Playbook", explanation: String(item.what_to_do) };
  }
  const title = ((item && item.title) || "").toLowerCase();
  const badge = ((item && item.badge) || "").toUpperCase();

  if (title.includes("pricing") || title.includes("price") || badge.includes("PRICE") || badge.includes("MARGIN")) {
    return { strategy: "Impulse Parity & Value Stacking", explanation: "Match category price corridors to eliminate reader friction. Deliver superior perceived value on the detail page by bundling an exclusive prologue, sketchbook, or creator commentary." };
  }
  if (title.includes("funnel") || title.includes("series") || title.includes("volume 1") || title.includes("continuation") || title.includes("sequel") || title.includes("omnibus") || badge.includes("FUNNEL") || badge.includes("LTV")) {
    return { strategy: "Sequential Funnel & Backlist Monetization", explanation: "Treat entry volumes as acquisition loss-leaders. Insert an instant 1-click pre-order QR code and 5-page cliffhanger preview on the final page to monetize binge reading into backlist sales." };
  }
  if (title.includes("moat") || title.includes("proof") || title.includes("authority") || title.includes("breakout") || badge.includes("PROOF") || badge.includes("AUTHORITY") || badge.includes("SIGNAL")) {
    return { strategy: "Longtail Trope Flanking Attack", explanation: "Avoid competing on broad head keywords against authoritative review moats. Target high-intent longtail sub-tropes where reader intent converts without heavy review dependence." };
  }
  return { strategy: "Market Positioning Execution", explanation: "Emulate the core visual and thematic hooks of this title while differentiating with tighter pacing, sharper cliffhangers, and targeted retail packaging." };
}

function renderAsinResults(intel, container) {
  window.currentAsinReport = intel;
  const p = intel.product;
  const why = intel.why_it_sells || [];
  const dna = intel.keyword_dna || [];
  const kdp = intel.kdp_summary || {};
  const pubOffset = kdp.publisher_offset || {
    unit_print_cost: kdp.print_cost || 1.14, short_run_print_cost: 2.04,
    publisher_net_margin: kdp.unit_royalty || 4.34, publisher_margin_pct: kdp.margin_pct || 39.6,
    paper_spec: kdp.is_manga ? "50–65gsm Manga Werkdruck / Bulky Offset" : "85–100gsm Coated Graphic Stock",
    publisher_gross_per_unit: ((p.price || 10.95) * 0.5),
    est_daily_net: (kdp.est_daily_units || 25) * (kdp.unit_royalty || 4.34),
    est_monthly_net: (kdp.est_monthly_royalty || 3255)
  };
  const kdpPod = kdp.kdp_pod || {
    unit_print_cost: 3.30, unit_royalty: 3.27, margin_pct: 29.9,
    color_mode: kdp.is_manga ? "Black & White" : "Standard Color",
    est_daily_royalty: (kdp.est_daily_units || 25) * 3.27,
    est_monthly_royalty: ((kdp.est_daily_units || 25) * 3.27) * 30
  };
  const comps = intel.comps || [];
  const vulns = intel.vulnerabilities || [];

  const coverHtml = p.cover_url
    ? `<img src="${p.cover_url}" alt="${p.title}" style="width: 130px; height: 185px; object-fit: cover; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.6); border: 1px solid rgba(255,255,255,0.15);">`
    : `<div style="width: 130px; height: 185px; background: #1e293b; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: var(--text-dim); font-size: 0.8rem;">No Cover</div>`;

  const starsHtml = p.rating ? `<span style="display:inline-flex; align-items:center; gap:3px; color:var(--neon-amber);"><i data-lucide="star" style="width:12px; height:12px; fill:#fbbf24; stroke:#fbbf24;"></i> ${p.rating}</span>` : "No rating";
  const revsHtml = p.reviews_count ? `(${Number(p.reviews_count).toLocaleString("en-US")} reviews)` : "(0 reviews)";

  // Parse individual creators for clickable dossier navigation
  const authorParts = (p.author || "Unknown Creator")
    .split(/,|\band\b|&/i)
    .map(s => s.trim())
    .filter(Boolean);

  const authorLinksHtml = authorParts.map(name => `
    <a href="javascript:void(0)" onclick="openCreatorFromAsinLab('${escapeHtml(name.replace(/'/g, "\\'"))}')" 
       style="color: var(--neon-cyan); text-decoration: none; font-weight: 700; border-bottom: 1px dotted var(--neon-cyan); transition: color 0.15s ease;" 
       onmouseover="this.style.color='#fff'" onmouseout="this.style.color='var(--neon-cyan)'"
       title="Open Creator Deep Dossier for ${escapeHtml(name)}">
      ${escapeHtml(name)} <i data-lucide="sparkles" style="width: 10px; height: 10px; vertical-align: middle; margin-left: 1px;"></i>
    </a>
  `).join("<span style='color: var(--text-dim); margin: 0 4px;'>•</span>");

  // Language & International Edition Switcher
  const langIntel = intel.language_intelligence || {};
  const curLang = langIntel.current || { name: p.language || "English", flag: "🌐", code: p.language_code || "en" };
  const langPillHtml = `<span class="tag-pill language-pill" style="background: rgba(244, 63, 94, 0.15); color: #fda4af; border: 1px solid rgba(244, 63, 94, 0.3); font-weight: 700;" title="Detected language: ${escapeHtml(curLang.name)} (${curLang.code})">${curLang.flag || '🌐'} ${escapeHtml(curLang.name)}</span>`;

  let editionsBarHtml = "";
  if (langIntel.editions && langIntel.editions.length > 0) {
    const editionChips = langIntel.editions.map(ed => {
      if (ed.is_current) {
        return `
          <span class="edition-chip current" style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; background: rgba(0, 245, 212, 0.12); border: 1px solid var(--neon-cyan); border-radius: 6px; font-size: 0.76rem; font-weight: 700; color: #fff;" title="Currently displaying ${ed.name} edition (${ed.asin})">
            <span>${ed.flag} ${ed.name}</span>
            <span style="color: var(--neon-cyan); font-size: 0.68rem; font-family: var(--font-mono);">(Current)</span>
          </span>
        `;
      } else if (ed.available && ed.asin) {
        return `
          <button type="button" class="edition-chip available" onclick="selectLaunchpadAsin('${ed.asin}')" style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(0, 245, 212, 0.35); border-radius: 6px; font-size: 0.76rem; font-weight: 600; color: #cbd5e1; cursor: pointer; transition: all 0.15s ease;" onmouseover="this.style.borderColor='var(--neon-cyan)'; this.style.color='#fff'; this.style.transform='translateY(-1px)';" onmouseout="this.style.borderColor='rgba(0, 245, 212, 0.35)'; this.style.color='#cbd5e1'; this.style.transform='none';" title="Switch to ${ed.name} edition (${ed.asin})">
            <span>${ed.flag} ${ed.name}</span>
            <span style="color: var(--neon-cyan); font-size: 0.70rem; font-family: var(--font-mono); font-weight: 700;">${ed.asin} ↗</span>
          </button>
        `;
      } else {
        return `
          <span class="edition-chip unavailable" style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 6px; font-size: 0.76rem; color: var(--text-dim); opacity: 0.65; cursor: not-allowed;" title="${escapeHtml(ed.reason || ed.name + ' version not cataloged')}">
            <span>${ed.flag} ${ed.name}</span>
            <span style="color: var(--neon-pink); font-size: 0.76rem; font-weight: 900; margin-left: 2px;">✕</span>
          </span>
        `;
      }
    }).join("");

    editionsBarHtml = `
      <div class="glass-panel" style="padding: 10px 16px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; border-left: 3px solid var(--neon-cyan);">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="globe" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.78rem; font-weight: 700; color: #cbd5e1; text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.04em;">
            Language Editions ${langIntel.is_manga ? '<span style="color: var(--neon-purple); font-size: 0.70rem; font-weight: 600; text-transform: none; margin-left: 4px;">• Manga</span>' : ''}:
          </span>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center;">
          ${editionChips}
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <!-- 1. Hero Product Summary -->
    <div class="glass-panel" style="padding: 24px; margin-bottom: 20px; display: flex; gap: 24px; flex-wrap: wrap; align-items: center;">
      <div>${coverHtml}</div>
      <div style="flex: 1; min-width: 280px;">
        <div style="display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; align-items: center;">
          <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3); font-family: var(--font-mono); cursor: pointer;" onclick="copyText('${p.asin}', 'ASIN ${p.asin} copied!')" title="Click to copy ASIN">ASIN: ${p.asin}</span>
          ${intel.isbn13_formatted ? `<span class="tag-pill" style="background: rgba(168, 85, 247, 0.15); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.3); font-family: var(--font-mono); cursor: pointer;" onclick="copyText('${intel.isbn13}', 'ISBN ${intel.isbn13_formatted} copied!')" title="Click to copy ISBN-13">ISBN-13: ${intel.isbn13_formatted}</span>` : ''}
          ${langPillHtml}
          <span class="tag-pill format">${p.format}</span>
          <span class="tag-pill" style="background: rgba(168, 85, 247, 0.15); color: var(--neon-purple);">${p.page_count} Pages</span>
          <span class="tag-pill" style="background: rgba(251, 191, 36, 0.15); color: #fde68a;">BSR: #${p.bsr_rank}</span>
        </div>
        <h2 style="font-size: 1.4rem; font-weight: 800; color: #fff; margin-bottom: 6px; line-height: 1.35;">${p.title}</h2>
        <div style="font-size: 0.92rem; color: var(--text-muted); margin-bottom: 12px;">
          by ${authorLinksHtml} • Publisher: <em>${p.publisher}</em>
        </div>
        <div style="display: flex; gap: 16px; align-items: center; justify-content: space-between; flex-wrap: wrap;">
          <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap;">
            <span style="font-size: 1.45rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">$${Number(p.price).toFixed(2)}</span>
            <span style="font-size: 0.9rem; color: var(--text-muted); display:inline-flex; align-items:center; gap:6px;">${starsHtml} ${revsHtml}</span>
          </div>
          <!-- Unified Icon-Only Action Deck -->
          <div class="asin-action-deck" role="toolbar" aria-label="Book Actions">
            <button id="starSnapshotBtn" onclick="saveCurrentAsinSnapshot()" class="asin-action-btn star" title="Star title & save permanent Forensic Snapshot" aria-label="Save Forensic Snapshot">
              <i data-lucide="star"></i>
            </button>
            <a href="${p.url}" target="_blank" rel="noopener" class="asin-action-btn amazon" title="View on Amazon (${p.asin})" aria-label="View on Amazon">
              <i data-lucide="external-link"></i>
            </a>
            <button onclick="generateConceptFromAsin('${p.asin}', event)" class="asin-action-btn concept" title="Generate Comic Concept Blueprint" aria-label="Generate Comic Concept Blueprint">
              <i data-lucide="sparkles"></i>
            </button>
            <button onclick="launchComicStrategyForAsin('${p.asin}')" class="asin-action-btn strategy" title="Build Complete Comic Strategy" aria-label="Build Complete Comic Strategy">
              <i data-lucide="compass"></i>
            </button>
            <button onclick="copyText('${p.asin}', 'ASIN ${p.asin} copied to clipboard!')" class="asin-action-btn copy" title="Copy ASIN (${p.asin})" aria-label="Copy ASIN">
              <i data-lucide="copy"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 1B. International Edition Switcher Bar -->
    ${editionsBarHtml}

    <!-- Master Collapse / Expand Bar -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 8px 14px; background: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-subtle); border-radius: 8px; flex-wrap: wrap; gap: 8px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <i data-lucide="layers" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
        <span style="font-size: 0.78rem; font-weight: 700; color: #cbd5e1; text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.04em;">
          Forensic Dossier Sections (7 Modules)
        </span>
      </div>
      <div style="display: flex; align-items: center; gap: 8px;">
        <button onclick="toggleAllAsinCards(false)" class="toolbar-action-text" title="Collapse All Sections">COLLAPSE</button>
        <span class="toolbar-action-divider">+</span>
        <button onclick="toggleAllAsinCards(true)" class="toolbar-action-text" title="Expand All Sections">EXPAND</button>
      </div>
    </div>

    <!-- 1B. Creator Footprint & Strategic Emulation Signal -->
    <div class="asin-collapsible-section" id="sec-creator">
      <div class="asin-collapse-header border-cyan" onclick="toggleAsinCard('sec-creator')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="user-check" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Creator: <strong style="color: var(--neon-cyan);">${escapeHtml(p.author || "Independent Creator")}</strong>
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">
            ${(intel.creator_footprint && intel.creator_footprint.badge) || "Creator Signal"}
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-creator-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-creator-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        ${renderCreatorFootprintCard(intel.creator_footprint, p.author)}
      </div>
    </div>

    <!-- 1B2. Series Backlog & Volume Pipeline -->
    ${intel.series_telemetry && intel.series_telemetry.volumes && intel.series_telemetry.volumes.length ? `
    <div class="asin-collapsible-section" id="sec-series-backlog">
      <div class="asin-collapse-header border-cyan" onclick="toggleAsinCard('sec-series-backlog')" style="border-left-color: #3b82f6;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="git-branch" style="width: 15px; height: 15px; color: #60a5fa;"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Series Pipeline: <strong style="color: #60a5fa;">${escapeHtml(intel.series_telemetry.series_title || "Multi-Volume Series")}</strong>
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(59, 130, 246, 0.15); color: #93c5fd; border: 1px solid rgba(59, 130, 246, 0.35);">
            ${intel.series_telemetry.volumes.length} Volumes Discovered
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-series-backlog-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-series-backlog-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        ${typeof renderSeriesBacklogCard === "function" ? renderSeriesBacklogCard(intel.series_telemetry, p.asin) : ""}
      </div>
    </div>
    ` : ""}

    <!-- 1C. Reader Community Sentiment (Reddit & Goodreads) -->
    <div class="asin-collapsible-section" id="sec-reddit">
      <div class="asin-collapse-header border-orange" onclick="toggleAsinCard('sec-reddit')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="message-square" style="width: 15px; height: 15px; color: #ff5722;"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Reader Sentiment & Community Reception (Reddit + Goodreads)
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 69, 0, 0.15); color: #ff6b35; border: 1px solid rgba(255, 69, 0, 0.4);">
            ${(intel.reddit_intel && intel.reddit_intel.sentiment_score) || "Community Signals"}
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-reddit-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-reddit-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        ${renderRedditIntelCard(intel.reddit_intel, intel.goodreads_intel)}
      </div>
    </div>

    <!-- 2. "Why It Sells" Forensic Breakdown -->
    <div class="asin-collapsible-section" id="sec-why">
      <div class="asin-collapse-header border-cyan" onclick="toggleAsinCard('sec-why')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="cpu" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            "Why It Sells" Diagnostic Breakdown
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">
            ${why.length} Drivers
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-why-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-why-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">Core algorithmic conversion drivers and reader acquisition dynamics.</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
            ${why.map(item => {
              const playbook = resolveWhatToDo(item);
              return `
                <div class="strategy-card">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span class="nav-icon" style="color:var(--neon-cyan); display:flex; align-items:center;"><i data-lucide="${getWhyIcon(item.icon)}" style="width:16px; height:16px;"></i></span>
                      <span style="font-weight: 700; color: #fff; font-size: 0.95rem;">${item.title}</span>
                    </div>
                    <span class="strat-badge">${item.badge}</span>
                  </div>
                  <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55;">${formatMarkdown(item.text)}</div>
                  <div class="why-what-to-do-box" style="margin-top: 14px; padding: 12px 14px; background: rgba(251, 191, 36, 0.08); border: 1px solid rgba(251, 191, 36, 0.35); border-left: 3px solid #fbbf24; border-radius: 6px;">
                    <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 5px;">
                      <i data-lucide="zap" style="width: 14px; height: 14px; color: #fbbf24; fill: #fbbf24;"></i>
                      <span style="font-size: 0.74rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #fbbf24; font-family: var(--font-mono);">WHAT TO DO • STRATEGIC PLAYBOOK</span>
                    </div>
                    <div style="font-weight: 700; color: #fef08a; font-size: 0.84rem; margin-bottom: 4px;">${escapeHtml(playbook.strategy)}</div>
                    <div style="font-size: 0.82rem; color: #e2e8f0; line-height: 1.5;">${formatMarkdown(playbook.explanation)}</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Semantic Trope & KDP Keyword DNA Engine -->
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
        ${renderTropeAndKeywordDna(intel)}
      </div>
    </div>

    <!-- 4. Unit Economics & Publisher Cashflow -->
    <div class="asin-collapsible-section" id="sec-econ">
      <div class="asin-collapse-header border-emerald" onclick="toggleAsinCard('sec-econ')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="dollar-sign" style="width: 15px; height: 15px; color: var(--neon-emerald);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Unit Economics & Publisher Cashflow
          </span>
          <span id="econ-header-pill" class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-emerald); border: 1px solid rgba(0, 245, 212, 0.3);">
            $${Number(pubOffset.publisher_net_margin || 4.34).toFixed(2)} Net/Unit (${pubOffset.publisher_margin_pct || 40}%)
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-econ-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-econ-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          
          <!-- Benchmark Switcher Pills -->
          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; padding-bottom: 14px; border-bottom: 1px solid rgba(255,255,255,0.08);">
            <div>
              <span style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); font-family: var(--font-mono); font-weight: 700;">Manufacturing Model Benchmark:</span>
            </div>
            <div style="display: inline-flex; gap: 8px; background: rgba(15, 23, 42, 0.6); padding: 4px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1);">
              <button type="button" id="btn-econ-offset" onclick="toggleEconBenchmark('offset')" style="padding: 5px 12px; font-size: 0.75rem; font-weight: 700; border-radius: 6px; border: 1px solid var(--neon-emerald); background: rgba(16, 185, 129, 0.18); color: #fff; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s ease;">
                <i data-lucide="building" style="width: 12px; height: 12px; color: var(--neon-emerald);"></i>
                <span>Commercial Offset (Publisher Standard)</span>
              </button>
              <button type="button" id="btn-econ-pod" onclick="toggleEconBenchmark('pod')" style="padding: 5px 12px; font-size: 0.75rem; font-weight: 600; border-radius: 6px; border: 1px solid transparent; background: transparent; color: var(--text-muted); cursor: pointer; display: inline-flex; align-items: center; gap: 6px; transition: all 0.15s ease;">
                <i data-lucide="printer" style="width: 12px; height: 12px;"></i>
                <span>KDP Print-on-Demand (Indie POD)</span>
              </button>
            </div>
          </div>

          <!-- View 1: Commercial Offset (Publisher Standard) -->
          <div id="econ-view-offset">
            <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 14px; display: flex; align-items: center; gap: 6px;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--neon-emerald);"></span>
              <span>Based on <strong>5,000–20,000 unit bulk offset run</strong> on ${escapeHtml(pubOffset.paper_spec || '50–65gsm bulk paper')} • ${p.page_count} pages • 50% distributor trade wholesale discount.</span>
            </p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 20px;">
              <div class="sim-stat-box" style="margin-bottom:0; border-left-color: var(--neon-emerald);">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Bulk Offset Print Cost</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: #fff; font-family: var(--font-mono);">$${Number(pubOffset.unit_print_cost || 1.14).toFixed(2)}</div>
                <div style="font-size: 0.72rem; color: var(--text-dim);">~$${Number(pubOffset.short_run_print_cost || 2.04).toFixed(2)} short run (1k–2.5k)</div>
              </div>
              <div class="sim-stat-box" style="margin-bottom:0; border-left-color: var(--neon-emerald);">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Publisher Net Margin</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-emerald); font-family: var(--font-mono);">$${Number(pubOffset.publisher_net_margin || 4.34).toFixed(2)}</div>
                <div style="font-size: 0.72rem; color: var(--neon-emerald);">${pubOffset.publisher_margin_pct || 40}% Profit Margin ($${Number(pubOffset.publisher_gross_per_unit || 5.48).toFixed(2)} wholesale net)</div>
              </div>
              <div class="sim-stat-box purple" style="margin-bottom:0;">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Est. Daily Volume</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono);">~${kdp.est_daily_units || 25} <span style="font-size: 0.85rem; font-weight: 400;">units/day</span></div>
                <div style="font-size: 0.72rem; color: var(--text-dim);">~$${Number(kdp.est_daily_revenue || 350).toLocaleString("en-US", { maximumFractionDigits: 0 })} Retail Gross / Day</div>
              </div>
              <div class="sim-stat-box" style="margin-bottom:0; border-left-color: var(--neon-cyan);">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Est. Monthly Publisher Net</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">$${Number(pubOffset.est_monthly_net || 3255).toLocaleString("en-US", { maximumFractionDigits: 0 })} / mo</div>
                <div style="font-size: 0.72rem; color: var(--neon-cyan);">Net publisher cashflow run-rate</div>
              </div>
            </div>
          </div>

          <!-- View 2: KDP Print-on-Demand (Indie POD Alternative) -->
          <div id="econ-view-pod" style="display: none;">
            <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 14px; display: flex; align-items: center; gap: 6px;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--neon-cyan);"></span>
              <span>Amazon KDP Print-on-Demand model (60% list royalty - KDP print fee) • ${escapeHtml(kdpPod.color_mode || 'Black & White')} interior • ${p.page_count} pages.</span>
            </p>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 20px;">
              <div class="sim-stat-box" style="margin-bottom:0; border-left-color: var(--neon-cyan);">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">KDP POD Print Cost</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: #fff; font-family: var(--font-mono);">$${Number(kdpPod.unit_print_cost || 3.30).toFixed(2)}</div>
                <div style="font-size: 0.72rem; color: var(--text-dim);">${escapeHtml(kdpPod.color_mode || 'Black & White')} POD interior</div>
              </div>
              <div class="sim-stat-box" style="margin-bottom:0; border-left-color: var(--neon-emerald);">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Indie Net Royalty / Book</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-emerald); font-family: var(--font-mono);">$${Number(kdpPod.unit_royalty || 3.27).toFixed(2)}</div>
                <div style="font-size: 0.72rem; color: var(--neon-emerald);">${kdpPod.margin_pct || 30}% Profit Margin (60% rate)</div>
              </div>
              <div class="sim-stat-box purple" style="margin-bottom:0;">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Est. Daily Volume</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono);">~${kdp.est_daily_units || 25} <span style="font-size: 0.85rem; font-weight: 400;">units/day</span></div>
                <div style="font-size: 0.72rem; color: var(--text-dim);">~$${Number(kdp.est_daily_revenue || 350).toLocaleString("en-US", { maximumFractionDigits: 0 })} Retail Gross / Day</div>
              </div>
              <div class="sim-stat-box" style="margin-bottom:0; border-left-color: var(--neon-cyan);">
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted);">Est. Monthly Royalty</div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">$${Number(kdpPod.est_monthly_royalty || 2453).toLocaleString("en-US", { maximumFractionDigits: 0 })} / mo</div>
                <div style="font-size: 0.72rem; color: var(--neon-cyan);">Net indie self-publishing royalty</div>
              </div>
            </div>
          </div>

          <!-- Comparative Breakdown Table -->
          <div style="overflow-x: auto; margin-bottom: 16px; border: 1px solid rgba(255,255,255,0.08); border-radius: 8px;">
            <table style="width: 100%; border-collapse: collapse; font-size: 0.80rem; text-align: left;">
              <thead>
                <tr style="background: rgba(15, 23, 42, 0.7); border-bottom: 1px solid rgba(255,255,255,0.1);">
                  <th style="padding: 10px 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase; font-family: var(--font-mono); font-size: 0.72rem;">Metric</th>
                  <th style="padding: 10px 12px; color: var(--neon-emerald); font-weight: 700; text-transform: uppercase; font-family: var(--font-mono); font-size: 0.72rem;">🏢 Commercial Offset (Publisher Standard)</th>
                  <th style="padding: 10px 12px; color: var(--neon-cyan); font-weight: 700; text-transform: uppercase; font-family: var(--font-mono); font-size: 0.72rem;">🖨️ Amazon KDP POD (Indie Alternative)</th>
                </tr>
              </thead>
              <tbody style="color: #cbd5e1;">
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.04);">
                  <td style="padding: 8px 12px; font-weight: 600; color: var(--text-main);">Unit Manufacturing Cost</td>
                  <td style="padding: 8px 12px; color: #fff; font-family: var(--font-mono); font-weight: 700;">$${Number(pubOffset.unit_print_cost || 1.14).toFixed(2)} <span style="font-size: 0.70rem; color: var(--text-dim);">(Bulk run)</span></td>
                  <td style="padding: 8px 12px; color: #fff; font-family: var(--font-mono);">$${Number(kdpPod.unit_print_cost || 3.30).toFixed(2)} <span style="font-size: 0.70rem; color: var(--text-dim);">(${escapeHtml(kdpPod.color_mode || 'B&W')})</span></td>
                </tr>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); background: rgba(255,255,255,0.015);">
                  <td style="padding: 8px 12px; font-weight: 600; color: var(--text-main);">Distribution Structure</td>
                  <td style="padding: 8px 12px;">50% Trade Wholesale Discount (Diamond / PRH / Amazon)</td>
                  <td style="padding: 8px 12px;">60% List Price Distribution Royalty</td>
                </tr>
                <tr style="border-bottom: 1px solid rgba(255,255,255,0.04);">
                  <td style="padding: 8px 12px; font-weight: 600; color: var(--text-main);">Net Cashflow / Unit</td>
                  <td style="padding: 8px 12px; color: var(--neon-emerald); font-family: var(--font-mono); font-weight: 700;">$${Number(pubOffset.publisher_net_margin || 4.34).toFixed(2)} <span style="font-size: 0.70rem;">(${pubOffset.publisher_margin_pct || 40}% margin)</span></td>
                  <td style="padding: 8px 12px; color: var(--neon-emerald); font-family: var(--font-mono);">$${Number(kdpPod.unit_royalty || 3.27).toFixed(2)} <span style="font-size: 0.70rem;">(${kdpPod.margin_pct || 30}% margin)</span></td>
                </tr>
                <tr>
                  <td style="padding: 8px 12px; font-weight: 600; color: var(--text-main);">Est. Monthly Net Run-Rate</td>
                  <td style="padding: 8px 12px; color: var(--neon-cyan); font-family: var(--font-mono); font-weight: 700;">$${Number(pubOffset.est_monthly_net || 3255).toLocaleString("en-US", { maximumFractionDigits: 0 })} / mo</td>
                  <td style="padding: 8px 12px; color: var(--neon-cyan); font-family: var(--font-mono);">$${Number(kdpPod.est_monthly_royalty || 2453).toLocaleString("en-US", { maximumFractionDigits: 0 })} / mo</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Industry Production Forensic Note -->
          <div style="background: rgba(0, 245, 212, 0.04); border-left: 3px solid var(--neon-cyan); border-radius: 4px; padding: 10px 14px; font-size: 0.78rem; line-height: 1.5; color: #94a3b8;">
            <strong style="color: #e2e8f0;"><i data-lucide="info" style="width: 12px; height: 12px; vertical-align: middle; margin-right: 4px; color: var(--neon-cyan);"></i> Industry Production Reality:</strong>
            Major commercial publishing houses (Viz Media, Kodansha, Dark Horse, Image Comics, Glénat, Carlsen) <strong>never utilize KDP Print-on-Demand</strong>. They print 5,000–20,000+ unit bulk offset runs on specialized high-bulk lightweight paper (50–65 gsm), driving unit print cost down to <strong>~$0.85 – $1.25</strong>. Books are sold to distributors at wholesale (~50% discount). KDP POD is shown above as an alternative for indie self-publishing comparison.
          </div>

        </div>
      </div>
    </div>

    <!-- 5. Niche Competitors & Comps ("Next Bestsellers") -->
    <div class="asin-collapsible-section" id="sec-comps">
      <div class="asin-collapse-header border-purple" onclick="toggleAsinCard('sec-comps')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="crosshair" style="width: 15px; height: 15px; color: var(--neon-purple);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Niche Competitors & Adjacent Bestsellers
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(168, 85, 247, 0.15); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.3);">
            ${comps.length} Bestsellers
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-comps-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-comps-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">Top direct competitors sharing price points, format elasticity, and readership overlap.</p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
            ${comps.map(comp => `
              <div class="glass-panel" style="padding: 16px; display: flex; gap: 14px; align-items: center; background: rgba(0,0,0,0.35);">
                <img src="${comp.cover_url || ''}" alt="Cover" style="width: 52px; height: 75px; object-fit: cover; border-radius: 4px; box-shadow: 0 4px 10px rgba(0,0,0,0.5);">
                <div style="flex: 1; min-width: 0;">
                  <div style="font-size: 0.75rem; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 700;">${comp.rank} IN CATEGORY</div>
                  <div style="font-size: 0.92rem; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${comp.title}</div>
                  <div style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 4px;">by ${comp.author}</div>
                  <div style="font-size: 0.75rem; color: var(--neon-purple);">${comp.comp_reason}</div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </div>

    <!-- 6. Strategic Creator Vulnerabilities & Takeaways -->
    <div class="asin-collapsible-section" id="sec-vulns">
      <div class="asin-collapse-header border-amber" onclick="toggleAsinCard('sec-vulns')">
        <div style="display: flex; align-items: center; gap: 8px;">
          <i data-lucide="zap" style="width: 15px; height: 15px; color: var(--neon-amber);"></i>
          <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">
            Strategic Attack Vectors for Your Comic
          </span>
          <span class="tag-pill" style="font-size: 0.68rem; background: rgba(255, 190, 11, 0.12); color: var(--neon-gold); border: 1px solid rgba(255, 190, 11, 0.3);">
            ${vulns.length || 6} Actionable Vectors
          </span>
        </div>
        <div style="display: flex; align-items: center; gap: 6px;">
          <span id="sec-vulns-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">Hide</span>
          <i id="sec-vulns-icon" data-lucide="chevron-up" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
        </div>
      </div>
      <div class="asin-collapse-body">
        <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
          <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">
            Six counter-engineering directives to exploit this bestseller's commercial, aesthetic, and pacing vulnerabilities:
          </p>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px;">
            ${vulns.map((v, idx) => {
              const isObj = typeof v === 'object' && v !== null;
              const title = isObj ? (v.title || `Vector ${idx + 1}`) : `Vector ${idx + 1}: ${v.split(':')[0] || 'Strategic Directive'}`;
              const badge = isObj ? (v.badge || 'ACTION VECTOR') : 'ACTION VECTOR';
              const icon = isObj ? (v.icon || 'zap') : 'zap';
              const text = isObj ? (v.text || '') : (v.includes(':') ? v.split(':').slice(1).join(':').trim() : v);

              return `
                <div class="strategy-card" style="border-left: 3px solid var(--neon-amber);">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; flex-wrap: wrap; gap: 6px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span class="nav-icon" style="color:var(--neon-amber); display:flex; align-items:center;"><i data-lucide="${icon}" style="width:16px; height:16px;"></i></span>
                      <span style="font-weight: 700; color: #fff; font-size: 0.95rem;">${escapeHtml(title)}</span>
                    </div>
                    <span class="strat-badge" style="background: rgba(255, 190, 11, 0.15); color: var(--neon-gold); border-color: rgba(255, 190, 11, 0.35);">${escapeHtml(badge)}</span>
                  </div>
                  <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55;">${formatMarkdown(text)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    </div>
  `;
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

function toggleEconBenchmark(mode) {
  const viewOffset = document.getElementById("econ-view-offset");
  const viewPod = document.getElementById("econ-view-pod");
  const btnOffset = document.getElementById("btn-econ-offset");
  const btnPod = document.getElementById("btn-econ-pod");
  const headerPill = document.getElementById("econ-header-pill");
  const intel = window.currentAsinReport;
  const kdp = (intel && intel.kdp_summary) || {};
  const pubOffset = kdp.publisher_offset || {};
  const kdpPod = kdp.kdp_pod || {};

  const isPod = mode === "pod";
  if (viewOffset) viewOffset.style.display = isPod ? "none" : "block";
  if (viewPod) viewPod.style.display = isPod ? "block" : "none";

  if (btnOffset) {
    btnOffset.style.border = isPod ? "1px solid transparent" : "1px solid var(--neon-emerald)";
    btnOffset.style.background = isPod ? "transparent" : "rgba(16, 185, 129, 0.18)";
    btnOffset.style.color = isPod ? "var(--text-muted)" : "#fff";
  }
  if (btnPod) {
    btnPod.style.border = isPod ? "1px solid var(--neon-cyan)" : "1px solid transparent";
    btnPod.style.background = isPod ? "rgba(0, 245, 212, 0.18)" : "transparent";
    btnPod.style.color = isPod ? "#fff" : "var(--text-muted)";
  }
  if (headerPill) {
    headerPill.innerHTML = isPod 
      ? `$${Number(kdpPod.unit_royalty || 3.27).toFixed(2)} Royalty/Unit (${kdpPod.margin_pct || 30}%)`
      : `$${Number(pubOffset.publisher_net_margin || 4.34).toFixed(2)} Net/Unit (${pubOffset.publisher_margin_pct || 40}%)`;
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

// Global exposure
window.loadTopAsinsLaunchpad = loadTopAsinsLaunchpad;
window.switchLaunchpadGroup = switchLaunchpadGroup;
window.selectLaunchpadAsin = selectLaunchpadAsin;
window.inspectSiblingVolume = inspectSiblingVolume;
window.toggleEconBenchmark = toggleEconBenchmark;
window.initAsinAnalyzer = initAsinAnalyzer;
window.renderAsinResults = renderAsinResults;
window.saveCurrentAsinSnapshot = saveCurrentAsinSnapshot;
window.launchComicStrategyForAsin = launchComicStrategyForAsin;
window.generateConceptFromAsin = generateConceptFromAsin;
window.copyText = copyText;
