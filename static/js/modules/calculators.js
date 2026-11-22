/**
 * Comic Radar OS - Publishing Calculators & SEO Synthesizer Module
 * - KDP Print Margin & Royalty Simulator
 * - Spine Width & Bleed Dimension Calculator
 * - 7-Keyword Safe SEO Synthesizer
 */

// ----------------- KDP PROFIT SIMULATOR -----------------
function initKDPSimulator() {
  const pInput = document.getElementById("simPriceInput");
  const pageInput = document.getElementById("simPageInput");
  const colorInput = document.getElementById("simColorInput");
  const bindInput = document.getElementById("simBindingInput");
  const unitsInput = document.getElementById("simUnitsInput");

  if (!pInput || !pageInput || !colorInput || !bindInput || !unitsInput) return;

  const recalc = () => {
    const price = parseFloat(pInput.value);
    const pages = parseInt(pageInput.value);
    const color = colorInput.value;
    const binding = bindInput.value;
    const units = parseInt(unitsInput.value);

    document.getElementById("simPriceVal").innerText = `$${price.toFixed(2)}`;
    document.getElementById("simPageVal").innerText = `${pages} Pages`;
    document.getElementById("simUnitsVal").innerText = `${units} copies / day`;

    let baseCost = 0.0;
    let perPageCost = 0.0;

    if (color === "Black & White") {
      baseCost = pages <= 108 ? 2.30 : 1.00;
      perPageCost = pages <= 108 ? 0.0 : 0.012;
    } else if (color === "Standard Color") {
      baseCost = 1.00;
      perPageCost = 0.036;
    } else {
      baseCost = pages <= 40 ? 3.65 : 0.85;
      perPageCost = pages <= 40 ? 0.0 : 0.070;
    }

    let printCost = baseCost + (pages * perPageCost);
    if (binding === "Hardcover") printCost += 4.00;

    const minPrice = printCost / 0.60;
    const royalty = Math.max(0.0, (0.60 * price) - printCost);
    const marginPct = price > 0 ? (royalty / price) * 100 : 0;
    const dailyProfit = royalty * units;
    const monthlyProfit = dailyProfit * 30;
    const retailShare = price * 0.40;

    document.getElementById("simRoyaltyPerBook").innerText = `$${royalty.toFixed(2)}`;
    document.getElementById("simMarginPct").innerText = `${marginPct.toFixed(1)}% Profit Margin`;
    document.getElementById("simMonthlyProfit").innerText = `$${Math.round(monthlyProfit).toLocaleString("en-US")} / mo`;
    document.getElementById("simDailyProfit").innerText = `~$${Math.round(dailyProfit).toLocaleString("en-US")} Net / Day`;
    document.getElementById("simPrintCost").innerText = `$${printCost.toFixed(2)}`;
    document.getElementById("simMinPrice").innerText = `$${minPrice.toFixed(2)}`;
    document.getElementById("simRetailShare").innerText = `$${retailShare.toFixed(2)}`;
  };

  [pInput, pageInput, colorInput, bindInput, unitsInput].forEach(el => {
    el.addEventListener("input", recalc);
  });

  recalc();
}

// ----------------- SPINE & TRIM CALCULATOR -----------------
function initSpineCalculator() {
  const pagesInput = document.getElementById("spinePagesInput");
  const paperInput = document.getElementById("spinePaperInput");
  const trimInput = document.getElementById("spineTrimInput");

  if (!pagesInput || !paperInput || !trimInput) return;

  const calcSpine = () => {
    const pages = parseInt(pagesInput.value) || 160;
    const paper = paperInput.value;
    const trim = trimInput.value;

    let multiplier = 0.002252;
    if (paper === "premium_color") multiplier = 0.002347;
    else if (paper === "bw_cream") multiplier = 0.0025;

    const spineWidthIn = pages * multiplier;
    const spineWidthMm = spineWidthIn * 25.4;

    let trimW = 6.0;
    let trimH = 9.0;
    if (trim === "5x7.5") { trimW = 5.0; trimH = 7.5; }
    else if (trim === "7x10") { trimW = 7.0; trimH = 10.0; }

    const totalW = (trimW * 2) + spineWidthIn + 0.25;
    const totalH = trimH + 0.25;

    document.getElementById("spineWidthResult").innerText = `${spineWidthIn.toFixed(3)} in`;
    document.getElementById("spineWidthMm").innerText = `${spineWidthMm.toFixed(2)} mm`;
    document.getElementById("totalCanvasResult").innerText = `${totalW.toFixed(3)}" x ${totalH.toFixed(3)}"`;
  };

  [pagesInput, paperInput, trimInput].forEach(el => {
    el.addEventListener("input", calcSpine);
    el.addEventListener("change", calcSpine);
  });

  calcSpine();
}

// ----------------- KDP 7-KEYWORD LAB -----------------
function renderSeoLab(keywords) {
  const container = document.getElementById("kdpKeywordSlots");
  const kwList = keywords || (window.currentData ? window.currentData.keywords : null);
  if (!container || !kwList) return;

  // Filter out any trademarked terms to guarantee 100% KDP compliance
  const safeTropes = kwList.filter(k => !k.is_trademark).slice(0, 7);

  if (safeTropes.length === 0) {
    container.innerHTML = `<div style="padding:16px; color:var(--text-dim);">No trademark-free tropes extracted. Please scan with KDP Safe Mode enabled.</div>`;
    return;
  }

  container.innerHTML = safeTropes.map((t, idx) => `
    <div style="background:rgba(0,0,0,0.3); border:1px solid var(--border-subtle); border-radius:8px; padding:12px 16px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--neon-purple); font-weight:700; margin-right:10px;">BOX ${idx + 1}</span>
        <strong style="color:#fff;" id="kdpBoxText${idx}">${t.keyword} comic graphic novel</strong>
        <span class="tag-pill" style="background:rgba(16,185,129,0.15); color:#34d399; margin-left:8px; font-size:0.7rem; display:inline-flex; align-items:center; gap:4px;">
          <i data-lucide="shield-check" style="width:11px; height:11px;"></i> Safe
        </span>
      </div>
      <span style="font-size:0.78rem; font-family:var(--font-mono); color:var(--neon-cyan);">${t.count} Top Bestsellers</span>
    </div>
  `).join("");
  refreshIcons();
}

function copyAll7Keywords() {
  const items = [];
  for (let i = 0; i < 7; i++) {
    const el = document.getElementById(`kdpBoxText${i}`);
    if (el) items.push(el.innerText);
  }
  if (items.length > 0) {
    navigator.clipboard.writeText(items.join("\n"));
    alert("Copied all 7 KDP Backend Keywords to clipboard!\n\n" + items.join("\n"));
  } else {
    alert("No keywords available to copy. Please run a scan first.");
  }
}

// ----------------- KDP PROFIT MATRIX & PROJECT BINDING -----------------
window.syncKdpSimulatorWithProject = async function () {
  const activeSlug = localStorage.getItem("comic_radar_active_project_slug");
  if (!activeSlug) {
    if (typeof showAppToast === "function") {
      showAppToast("No active project open. Select or create a project first.", "warning");
    } else {
      alert("No active project open. Select or create a project first.");
    }
    return;
  }

  try {
    if (typeof showAppToast === "function") {
      showAppToast("Reading specs from active Series Bible...", "info");
    }
    const res = await fetch(`/api/series-bible/get/${encodeURIComponent(activeSlug)}`);
    const data = await res.json();
    if (!data.success || !data.bible) {
      throw new Error(data.message || "Failed to load series bible");
    }

    const b = data.bible;
    let pageCount = 192;
    let colorMode = "Black & White";
    let listPrice = 12.99;
    let binding = "Paperback";

    // 1. Calculate pages from chapter outline if available
    const chOutline = b.module_data?.chapter_outline || b.chapter_outline;
    if (chOutline && Array.isArray(chOutline.chapters) && chOutline.chapters.length > 0) {
      const totalPages = chOutline.chapters.reduce((sum, ch) => sum + (parseInt(ch.page_target, 10) || 20), 0);
      if (totalPages > 0) pageCount = totalPages;
    } else if (b.format_profile?.page_count) {
      pageCount = parseInt(b.format_profile.page_count, 10) || pageCount;
    }

    // 2. Format / Color mode
    const fmt = (b.format_profile?.format || b.format || "").toLowerCase();
    if (fmt.includes("graphic novel") || fmt.includes("webtoon") || fmt.includes("color")) {
      colorMode = "Standard Color";
      listPrice = 14.99;
    } else {
      colorMode = "Black & White";
      listPrice = 12.99;
    }

    // 3. Price from buyer psychology if available
    if (b.buyer_psychology?.target_price) {
      const parsedPrice = parseFloat(String(b.buyer_psychology.target_price).replace(/[^0-9.]/g, ""));
      if (!isNaN(parsedPrice) && parsedPrice >= 4.99 && parsedPrice <= 49.99) {
        listPrice = parsedPrice;
      }
    }

    // Populate inputs
    const pInput = document.getElementById("simPriceInput");
    const pageInput = document.getElementById("simPageInput");
    const colorInput = document.getElementById("simColorInput");
    const bindInput = document.getElementById("simBindingInput");

    if (pInput) { pInput.value = listPrice; pInput.dispatchEvent(new Event("input")); }
    if (pageInput) { pageInput.value = pageCount; pageInput.dispatchEvent(new Event("input")); }
    if (colorInput) { colorInput.value = colorMode; colorInput.dispatchEvent(new Event("change")); }
    if (bindInput) { bindInput.value = binding; bindInput.dispatchEvent(new Event("change")); }

    if (typeof showAppToast === "function") {
      showAppToast(`✓ Synced KDP specs with ${b.title}: ${pageCount} pgs, ${colorMode}, $${listPrice.toFixed(2)}`, "success");
    } else {
      alert(`✓ Synced KDP specs with ${b.title}: ${pageCount} pgs, ${colorMode}, $${listPrice.toFixed(2)}`);
    }
  } catch (err) {
    console.error("syncKdpSimulatorWithProject error:", err);
    if (typeof showAppToast === "function") {
      showAppToast(`Sync error: ${err.message}`, "error");
    } else {
      alert(`Sync error: ${err.message}`);
    }
  }
};
