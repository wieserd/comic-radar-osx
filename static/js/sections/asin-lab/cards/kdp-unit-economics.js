/**
 * ASIN Intelligence Lab - Card: Unit Economics & Cashflow Benchmark
 * Side-by-side comparative analysis of Commercial Offset runs vs Indie KDP POD.
 * All text strictly in English.
 */

function toggleEconBenchmark(mode) {
  const viewOffset = document.getElementById("econ-view-offset");
  const viewPod = document.getElementById("econ-view-pod");
  const btnOffset = document.getElementById("btn-econ-offset");
  const btnPod = document.getElementById("btn-econ-pod");
  const pill = document.getElementById("econ-header-pill");
  const intel = window.currentAsinReport;
  const kdp = (intel && intel.kdp_summary) || {};
  const pubOffset = kdp.publisher_offset || {};
  const kdpPod = kdp.kdp_pod || {};

  if (!viewOffset || !viewPod) return;

  if (mode === 'pod') {
    viewOffset.style.display = "none";
    viewPod.style.display = "block";

    if (btnOffset) {
      btnOffset.style.border = "1px solid transparent";
      btnOffset.style.background = "transparent";
      btnOffset.style.color = "var(--text-muted)";
    }
    if (btnPod) {
      btnPod.style.border = "1px solid var(--neon-cyan)";
      btnPod.style.background = "rgba(0, 245, 212, 0.18)";
      btnPod.style.color = "#fff";
    }
    if (pill) {
      pill.innerHTML = `$${Number(kdpPod.unit_royalty || 3.27).toFixed(2)} Net/Unit (${kdpPod.margin_pct || 30}% KDP POD)`;
      pill.style.color = "var(--neon-cyan)";
    }
  } else {
    viewOffset.style.display = "block";
    viewPod.style.display = "none";

    if (btnOffset) {
      btnOffset.style.border = "1px solid var(--neon-emerald)";
      btnOffset.style.background = "rgba(16, 185, 129, 0.18)";
      btnOffset.style.color = "#fff";
    }
    if (btnPod) {
      btnPod.style.border = "1px solid transparent";
      btnPod.style.background = "transparent";
      btnPod.style.color = "var(--text-muted)";
    }
    if (pill) {
      pill.innerHTML = `$${Number(pubOffset.publisher_net_margin || 4.34).toFixed(2)} Net/Unit (${pubOffset.publisher_margin_pct || 40}% Bulk Offset)`;
      pill.style.color = "var(--neon-emerald)";
    }
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

function renderAsinUnitEconomicsCard(intel) {
  const p = intel.product;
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

  return `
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
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); display: flex; justify-content: space-between;">
                  <span>Est. Daily Volume</span>
                  ${kdp.velocity_model ? `<span style="color: var(--neon-cyan); font-weight: 700;">${kdp.velocity_model.confidence_pct}% Conf.</span>` : ''}
                </div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono);">~${kdp.est_daily_units || 25} <span style="font-size: 0.85rem; font-weight: 400;">units/day</span></div>
                <div style="font-size: 0.72rem; color: var(--text-dim);">${kdp.velocity_model ? kdp.velocity_model.confidence_label : ('~$' + Number(kdp.est_daily_revenue || 350).toLocaleString("en-US", { maximumFractionDigits: 0 }) + ' Retail Gross / Day')}</div>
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
                <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-muted); display: flex; justify-content: space-between;">
                  <span>Est. Daily Volume</span>
                  ${kdp.velocity_model ? `<span style="color: var(--neon-cyan); font-weight: 700;">${kdp.velocity_model.confidence_pct}% Conf.</span>` : ''}
                </div>
                <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono);">~${kdp.est_daily_units || 25} <span style="font-size: 0.85rem; font-weight: 400;">units/day</span></div>
                <div style="font-size: 0.72rem; color: var(--text-dim);">${kdp.velocity_model ? kdp.velocity_model.confidence_label : ('~$' + Number(kdp.est_daily_revenue || 350).toLocaleString("en-US", { maximumFractionDigits: 0 }) + ' Retail Gross / Day')}</div>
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
  `;
}

window.toggleEconBenchmark = toggleEconBenchmark;
window.renderAsinUnitEconomicsCard = renderAsinUnitEconomicsCard;
