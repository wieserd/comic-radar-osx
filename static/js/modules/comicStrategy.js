/**
 * Comic Radar OS - Complete Comic Strategy Architect Module
 * Orchestrates publication-ready 5-pillar master comic strategies counter-engineered from bestseller ASINs.
 */

window.currentComicStrategy = null;

async function buildStrategyForAsin(asin, preloadedIntel) {
  if (!asin) return;
  const cleanAsin = asin.trim().toUpperCase();

  // 1. Switch to Comic Strategy View
  const strategyNav = document.querySelector('[data-view="view-comic-strategy"]');
  if (strategyNav) strategyNav.click();

  // 2. Populate input
  const input = document.getElementById("strategyAsinInput");
  if (input) input.value = cleanAsin;

  const container = document.getElementById("strategyResultsContainer");
  if (!container) return;

  container.innerHTML = `
    <div class="glass-panel" style="padding: 40px; text-align: center; color: var(--text-dim);">
      <span class="spinner" style="width: 24px; height: 24px; margin-bottom: 12px;"></span>
      <div style="font-size: 1.1rem; font-weight: 800; color: #fff; margin-bottom: 6px;">Compiling Complete Comic Strategy for ASIN: ${cleanAsin}</div>
      <div style="font-size: 0.84rem; font-family: var(--font-mono);">Deconstructing narrative tropes, pricing sweetspots, and 6-month production milestones...</div>
    </div>
  `;

  try {
    const res = await fetch("/api/comic-strategy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        asin: cleanAsin,
        intel: preloadedIntel || null
      })
    });
    const data = await res.json();
    if (data.success && data.strategy) {
      window.currentComicStrategy = data.strategy;
      renderStrategyDossier(data.strategy, container);
    } else {
      container.innerHTML = `
        <div class="glass-panel" style="padding: 30px; text-align: center; color: var(--neon-pink);">
          <i data-lucide="alert-triangle" style="width: 28px; height: 28px; margin-bottom: 10px;"></i>
          <div style="font-size: 1.05rem; font-weight: 800; margin-bottom: 6px;">Failed to Compile Strategy</div>
          <div style="font-size: 0.85rem; color: var(--text-dim);">${data.error || "Could not analyze ASIN telemetry."}</div>
        </div>
      `;
      refreshIcons();
    }
  } catch (err) {
    container.innerHTML = `
      <div class="glass-panel" style="padding: 30px; text-align: center; color: var(--neon-pink);">
        <div style="font-size: 1rem; font-weight: 800; margin-bottom: 4px;">Network Telemetry Fault</div>
        <div style="font-size: 0.82rem;">${err.message}</div>
      </div>
    `;
  }
}

function triggerStrategyGeneration() {
  const input = document.getElementById("strategyAsinInput");
  const asin = input ? input.value.trim().toUpperCase() : "";
  if (!asin) {
    alert("Please enter a valid Amazon ASIN to generate a Complete Comic Strategy.");
    return;
  }
  buildStrategyForAsin(asin, null);
}

function renderStrategyDossier(s, container) {
  if (!s || !container) return;
  const m = s.metadata || {};
  const n = s.pillar_narrative || {};
  const v = s.pillar_visual || {};
  const p = s.pillar_production || {};
  const e = s.pillar_economics || {};
  const l = s.pillar_launch || {};

  container.innerHTML = `
    <!-- Commercial Greenlight Signoff Card (Stage 04 -> Stage 05) -->
    <div class="glass-panel" style="padding: 18px 22px; margin-bottom: 22px; border-left: 4px solid var(--neon-emerald); background: linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(15, 23, 42, 0.85) 100%);">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <span class="tag-pill" style="background: rgba(16, 185, 129, 0.15); color: var(--neon-emerald); font-weight: 800; font-family: var(--font-mono); font-size: 0.74rem;">
              DELIVERABLE: COMMERCIAL GREENLIGHT
            </span>
            <span style="font-size: 0.78rem; color: var(--text-dim); font-family: var(--font-mono);">
              FORMAL IMPRINT AUTHORIZATION
            </span>
          </div>
          <h3 style="font-size: 1.18rem; font-weight: 800; color: #fff; margin: 0 0 4px 0;">
            Approve Publishing Blueprint & Promote to Series Bible
          </h3>
          <p style="font-size: 0.84rem; color: var(--text-muted); margin: 0; max-width: 650px;">
            Formal sign-off completes validation deliverables, unlocks Series Development, and seeds the canonical Series Bible foundation.
          </p>
        </div>
        <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
          <select id="greenlightDecisionSelect" class="input-cyber" style="font-size: 0.82rem; padding: 6px 10px; min-width: 150px; background: rgba(15, 23, 42, 0.9);">
            <option value="Approved">Decision: Approved 🚀</option>
            <option value="Needs Revision">Needs Revision ↩</option>
            <option value="On Hold">On Hold ⏸</option>
            <option value="Rejected">Rejected ✕</option>
          </select>
          <button type="button" class="btn-cyber" onclick="triggerCommercialGreenlight()" style="padding: 8px 18px; font-size: 0.84rem; font-weight: 800; background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(0, 245, 212, 0.3)); border-color: var(--neon-emerald); color: #fff;">
            <i data-lucide="check-circle-2" style="width: 15px; height: 15px; color: var(--neon-emerald);"></i>
            <span>SUBMIT GREENLIGHT SIGN-OFF ➔</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Top Master Strategy HUD -->
    <div class="glass-panel" style="padding: 24px; margin-bottom: 22px; border-left: 4px solid var(--neon-cyan);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 18px;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <span class="tag-pill" style="background: rgba(0, 245, 212, 0.12); color: var(--neon-cyan); font-weight: 800; font-family: var(--font-mono);">
              5-PILLAR MASTER STRATEGY
            </span>
            <span style="font-size: 0.8rem; color: var(--text-dim); font-family: var(--font-mono);">
              COUNTER-ENGINEERED COMP
            </span>
          </div>
          <h2 style="font-size: 1.55rem; font-weight: 800; color: #fff; margin-bottom: 4px;">
            ${m.comp_title || "Bestselling Comic"}
          </h2>
          <div style="font-size: 0.85rem; color: var(--text-muted); font-family: var(--font-mono);">
            TARGET COMP: ASIN ${m.comp_asin} • BY: ${m.comp_author} • PEAK CATEGORY BSR: #${m.comp_rank}
          </div>
        </div>

        <!-- Action Buttons -->
        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
          <button onclick="saveStrategyToVault()" id="saveStrategyVaultBtn" class="btn-cyber" style="padding: 8px 14px; font-size: 0.82rem;">
            <i data-lucide="archive" style="width: 14px; height: 14px; color: var(--neon-purple);"></i>
            <span id="saveStrategyVaultText">SAVE TO IDEA VAULT</span>
          </button>
          <button onclick="copyStrategyMarkdown()" class="btn-cyber-outline" style="padding: 8px 14px; font-size: 0.82rem;">
            <i data-lucide="copy" style="width: 14px; height: 14px;"></i>
            <span>COPY FULL PITCH DECK</span>
          </button>
          <button onclick="window.print()" class="btn-cyber-outline" style="padding: 8px 12px; font-size: 0.82rem;" title="Print or Save PDF">
            <i data-lucide="printer" style="width: 14px; height: 14px;"></i>
          </button>
        </div>
      </div>

      <!-- Quick Metrics Strip -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
        <div class="sim-stat-box" style="margin-bottom: 0;">
          <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted);">Recommended Price</div>
          <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono);">${e.list_price}</div>
          <div style="font-size: 0.72rem; color: var(--text-dim);">${p.trim_size || "Paperback"}</div>
        </div>
        <div class="sim-stat-box" style="margin-bottom: 0; border-left-color: var(--neon-emerald);">
          <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted);">Net Profit / Copy</div>
          <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-emerald); font-family: var(--font-mono);">${e.net_royalty}</div>
          <div style="font-size: 0.72rem; color: var(--neon-emerald);">${e.margin_pct} Profit Margin</div>
        </div>
        <div class="sim-stat-box purple" style="margin-bottom: 0;">
          <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted);">Creator Framework</div>
          <div style="font-size: 1.05rem; font-weight: 800; color: var(--neon-purple); line-height: 1.4; margin-top: 4px;">${p.creator_model || "Creator Pipeline"}</div>
        </div>
        <div class="sim-stat-box" style="margin-bottom: 0; border-left-color: var(--neon-amber);">
          <div style="font-size: 0.72rem; text-transform: uppercase; color: var(--text-muted);">Target Volume 1 Velocity</div>
          <div style="font-size: 1.6rem; font-weight: 900; color: var(--neon-amber); font-family: var(--font-mono);">${(e.monthly_projections && e.monthly_projections.velocity_60) ? e.monthly_projections.velocity_60.net_profit : "$5,000"}</div>
          <div style="font-size: 0.72rem; color: var(--text-dim);">Est. Monthly Net at 60 units/day</div>
        </div>
      </div>
    </div>

    <!-- 5-PILLAR STRATEGY DOSSIER GRID -->
    <div style="display: flex; flex-direction: column; gap: 20px;">

      <!-- PILLAR 1: NARRATIVE ARCHITECTURE -->
      <div class="glass-panel" style="padding: 22px; border-left: 4px solid var(--neon-cyan);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
          <i data-lucide="book-open" style="width: 18px; height: 18px; color: var(--neon-cyan);"></i>
          <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">1. Narrative Architecture & Script Pacing</h3>
        </div>
        <div style="background: rgba(0, 245, 212, 0.05); border: 1px solid rgba(0, 245, 212, 0.2); border-radius: 8px; padding: 12px 16px; margin-bottom: 14px;">
          <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--neon-cyan); font-weight: 800; font-family: var(--font-mono); margin-bottom: 4px;">High-Concept Logline</div>
          <div style="font-size: 0.95rem; font-weight: 700; color: #fff;">${n.logline || ""}</div>
        </div>
        <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.6; margin-bottom: 16px;">${n.premise || ""}</div>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-bottom: 14px;">
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
            <div style="font-size: 0.76rem; text-transform: uppercase; color: var(--neon-emerald); font-weight: 800; font-family: var(--font-mono); margin-bottom: 8px;">✓ Tropes to Emulate</div>
            ${(n.tropes_to_emulate || []).map(t => `
              <div style="font-size: 0.82rem; margin-bottom: 6px;"><strong style="color: #fff;">${t.trope}:</strong> <span style="color: var(--text-dim);">${t.rationale}</span></div>
            `).join("")}
          </div>
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
            <div style="font-size: 0.76rem; text-transform: uppercase; color: var(--neon-pink); font-weight: 800; font-family: var(--font-mono); margin-bottom: 8px;">⚠ Clichés to Invert</div>
            ${(n.cliches_to_invert || []).map(c => `
              <div style="font-size: 0.82rem; margin-bottom: 6px;"><span style="color: var(--neon-pink); text-decoration: line-through;">${c.cliche}</span> ➔ <span style="color: #e2e8f0;">${c.inversion}</span></div>
            `).join("")}
          </div>
        </div>

        <div style="background: rgba(168, 85, 247, 0.08); border: 1px solid rgba(168, 85, 247, 0.25); border-radius: 8px; padding: 10px 14px; font-size: 0.85rem; color: #e2e8f0;">
          <strong style="color: var(--neon-purple); text-transform: uppercase; font-family: var(--font-mono); font-size: 0.76rem; display: block; margin-bottom: 2px;">Volume 1 Ending Cliffhanger Protocol:</strong>
          ${n.volume_one_cliffhanger || ""}
        </div>
      </div>

      <!-- PILLAR 2: CREATIVE DIRECTION & VISUAL STYLE -->
      <div class="glass-panel" style="padding: 22px; border-left: 4px solid var(--neon-pink);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
          <i data-lucide="palette" style="width: 18px; height: 18px; color: var(--neon-pink);"></i>
          <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">2. Creative Direction & Visual Style</h3>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px;">
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
            <div style="font-size: 0.76rem; text-transform: uppercase; color: var(--neon-pink); font-weight: 800; font-family: var(--font-mono); margin-bottom: 4px;">Linework & Inking Style</div>
            <div style="font-size: 0.86rem; color: #e2e8f0; line-height: 1.5;">${v.linework_style || ""}</div>
          </div>
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px;">
            <div style="font-size: 0.76rem; text-transform: uppercase; color: var(--neon-pink); font-weight: 800; font-family: var(--font-mono); margin-bottom: 4px;">Character Silhouette Rule</div>
            <div style="font-size: 0.86rem; color: #e2e8f0; line-height: 1.5;">${v.character_silhouette_rule || ""}</div>
          </div>
        </div>
        <div style="background: rgba(255, 0, 110, 0.06); border: 1px solid rgba(255, 0, 110, 0.2); border-radius: 8px; padding: 12px 14px; margin-top: 14px; font-size: 0.86rem; color: #f1f5f9;">
          <strong style="color: var(--neon-pink); text-transform: uppercase; font-family: var(--font-mono); font-size: 0.76rem; display: block; margin-bottom: 3px;">Cover Conversion Directive:</strong>
          ${v.cover_conversion_directive || ""}
        </div>
      </div>

      <!-- PILLAR 3: PRODUCTION & CREATOR PIPELINE -->
      <div class="glass-panel" style="padding: 22px; border-left: 4px solid var(--neon-purple);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
          <i data-lucide="layers" style="width: 18px; height: 18px; color: var(--neon-purple);"></i>
          <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">3. Production & Creator Pipeline</h3>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px;">
          <span class="tag-pill" style="font-size: 0.8rem; background: rgba(168, 85, 247, 0.12); color: var(--neon-purple); border: 1px solid rgba(168, 85, 247, 0.3);">Format: ${p.trim_size || "Paperback"}</span>
          <span class="tag-pill" style="font-size: 0.8rem; background: rgba(255, 255, 255, 0.06); color: #fff; border: 1px solid var(--border-subtle);">Length: ${p.page_count || "160 Pages"}</span>
          <span class="tag-pill" style="font-size: 0.8rem; background: rgba(0, 245, 212, 0.1); color: var(--neon-cyan); border: 1px solid rgba(0, 245, 212, 0.3);">Pipeline: ${p.creator_model || "Production Model"}</span>
        </div>
        <div style="font-size: 0.84rem; font-weight: 800; color: var(--text-dim); text-transform: uppercase; font-family: var(--font-mono); margin-bottom: 8px;">6-Month Production Milestone Schedule:</div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
          ${(p.milestone_schedule || []).map(ms => `
            <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 10px 12px;">
              <div style="font-size: 0.74rem; font-weight: 800; color: var(--neon-purple); font-family: var(--font-mono); margin-bottom: 4px;">${ms.month}</div>
              <div style="font-size: 0.80rem; color: #cbd5e1; line-height: 1.45;">${ms.milestone}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- PILLAR 4: UNIT ECONOMICS & PRICING MODEL -->
      <div class="glass-panel" style="padding: 22px; border-left: 4px solid var(--neon-emerald);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
          <i data-lucide="calculator" style="width: 18px; height: 18px; color: var(--neon-emerald);"></i>
          <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">4. KDP Unit Economics & Sweetspot Pricing</h3>
        </div>
        <div style="font-size: 0.86rem; color: #e2e8f0; margin-bottom: 14px;">${e.pricing_strategy || ""}</div>
        <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; overflow: hidden; margin-bottom: 10px;">
          <table style="width: 100%; border-collapse: collapse; font-size: 0.84rem;">
            <thead>
              <tr style="background: rgba(255,255,255,0.04); border-bottom: 1px solid var(--border-subtle); color: var(--text-dim); text-align: left;">
                <th style="padding: 10px 14px;">Sales Velocity Tier</th>
                <th style="padding: 10px 14px;">Daily Volume</th>
                <th style="padding: 10px 14px;">Monthly Volume</th>
                <th style="padding: 10px 14px; color: var(--neon-emerald);">Est. Net Monthly Royalty</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.04);">
                <td style="padding: 10px 14px; font-weight: 700; color: #fff;">Base Steady-State</td>
                <td style="padding: 10px 14px;">30 copies/day</td>
                <td style="padding: 10px 14px;">900 copies</td>
                <td style="padding: 10px 14px; font-weight: 800; color: var(--neon-emerald); font-family: var(--font-mono);">${(e.monthly_projections && e.monthly_projections.velocity_30) ? e.monthly_projections.velocity_30.net_profit : ""}</td>
              </tr>
              <tr style="border-bottom: 1px solid rgba(255,255,255,0.04);">
                <td style="padding: 10px 14px; font-weight: 700; color: #fff;">Algorithm Category Rank (~Top 50)</td>
                <td style="padding: 10px 14px;">60 copies/day</td>
                <td style="padding: 10px 14px;">1,800 copies</td>
                <td style="padding: 10px 14px; font-weight: 800; color: var(--neon-emerald); font-family: var(--font-mono);">${(e.monthly_projections && e.monthly_projections.velocity_60) ? e.monthly_projections.velocity_60.net_profit : ""}</td>
              </tr>
              <tr>
                <td style="padding: 10px 14px; font-weight: 700; color: #fff;">Breakout Bestseller (~Top 15)</td>
                <td style="padding: 10px 14px;">90 copies/day</td>
                <td style="padding: 10px 14px;">2,700 copies</td>
                <td style="padding: 10px 14px; font-weight: 800; color: var(--neon-emerald); font-family: var(--font-mono);">${(e.monthly_projections && e.monthly_projections.velocity_90) ? e.monthly_projections.velocity_90.net_profit : ""}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- PILLAR 5: GO-TO-MARKET & LAUNCH PROTOCOL -->
      <div class="glass-panel" style="padding: 22px; border-left: 4px solid var(--neon-amber);">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
          <i data-lucide="rocket" style="width: 18px; height: 18px; color: var(--neon-amber);"></i>
          <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">5. Go-to-Market & Launch Roadmap</h3>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; margin-bottom: 16px;">
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
            <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--neon-amber); font-weight: 800; font-family: var(--font-mono); margin-bottom: 4px;">Phase 1: Audience Seeding</div>
            <div style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.5;">${l.phase1_seeding || ""}</div>
          </div>
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
            <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--neon-amber); font-weight: 800; font-family: var(--font-mono); margin-bottom: 4px;">Phase 2: Kickstarter Crowdfunding</div>
            <div style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.5;">${l.phase2_crowdfunding || ""}</div>
          </div>
          <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px;">
            <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--neon-amber); font-weight: 800; font-family: var(--font-mono); margin-bottom: 4px;">Phase 3: Amazon KDP Algorithm Surge</div>
            <div style="font-size: 0.84rem; color: #cbd5e1; line-height: 1.5;">${l.phase3_amazon_surge || ""}</div>
          </div>
        </div>

        <div style="background: rgba(0,0,0,0.4); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 16px;">
          <div style="font-size: 0.76rem; text-transform: uppercase; color: var(--neon-cyan); font-weight: 800; font-family: var(--font-mono); margin-bottom: 8px;">Target Amazon 7-Box Backend Keywords:</div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            ${(l.backend_keywords || []).map(kw => `
              <span class="tag-pill" style="font-size: 0.75rem; background: rgba(0, 245, 212, 0.08); color: #e2e8f0; border: 1px solid rgba(0, 245, 212, 0.25); font-family: var(--font-mono);">${kw}</span>
            `).join("")}
          </div>
        </div>
      </div>

    </div>
  `;
  refreshIcons();
}

async function saveStrategyToVault() {
  const s = window.currentComicStrategy;
  if (!s) {
    alert("No active strategy loaded to save.");
    return;
  }
  const m = s.metadata || {};
  const n = s.pillar_narrative || {};
  const p = s.pillar_production || {};
  const e = s.pillar_economics || {};
  const l = s.pillar_launch || {};

  const btnText = document.getElementById("saveStrategyVaultText");
  if (btnText) btnText.innerText = "SAVING...";

  const bp = {
    badge: "5-PILLAR MASTER STRATEGY",
    title: `Counter-Engineered: ${m.comp_title || "Comic"} Strategy`,
    premise: `${n.logline || ""} | Core Premise: ${n.premise || ""}`,
    format: `${p.trim_size || "Paperback"} • ${p.page_count || "160 Pages"}`,
    price: e.list_price || "$14.99",
    est_royalty: `${e.net_royalty || "$5.00"} Net Royalty / Copy (${e.margin_pct || "35%"})`,
    target_velocity: `${(e.monthly_projections && e.monthly_projections.velocity_60) ? e.monthly_projections.velocity_60.net_profit : "$5,000"}/mo run-rate at 60 units/day`,
    strategy: `${l.phase1_seeding || ""} ➔ ${l.phase2_crowdfunding || ""} ➔ ${l.phase3_amazon_surge || ""}`
  };

  try {
    const res = await fetch("/api/blueprints/archive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_key: "custom_strategy",
        blueprints: [bp]
      })
    });
    const data = await res.json();
    if (data.success) {
      if (btnText) btnText.innerText = "SAVED TO VAULT ✓";
    } else {
      alert("Could not save to Idea Vault.");
      if (btnText) btnText.innerText = "SAVE TO IDEA VAULT";
    }
  } catch (err) {
    console.error("saveStrategyToVault error:", err);
    alert("Network error saving to Idea Vault.");
    if (btnText) btnText.innerText = "SAVE TO IDEA VAULT";
  }
}

function copyStrategyMarkdown() {
  const s = window.currentComicStrategy;
  if (!s || !s.pitch_sheet_markdown) {
    alert("No strategy markdown available.");
    return;
  }
  if (typeof copyText === "function") {
    copyText(s.pitch_sheet_markdown, "Copied complete 5-Pillar Comic Strategy Markdown to clipboard!");
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(s.pitch_sheet_markdown).then(() => {
      alert("Copied complete 5-Pillar Comic Strategy Markdown to clipboard!");
    });
  }
}

function triggerCommercialGreenlight() {
  const sel = document.getElementById("greenlightDecisionSelect");
  const decision = sel ? sel.value : "Approved";
  const slug = window.PipelineBridge?.getActiveSlug() || "rewrite-the-gallows";
  window.PipelineBridge?.approveCommercialGreenlight(slug, decision, "", window.currentComicStrategy);
}

// Global exposure
window.buildStrategyForAsin = buildStrategyForAsin;
window.triggerStrategyGeneration = triggerStrategyGeneration;
window.renderStrategyDossier = renderStrategyDossier;
window.saveStrategyToVault = saveStrategyToVault;
window.copyStrategyMarkdown = copyStrategyMarkdown;
window.triggerCommercialGreenlight = triggerCommercialGreenlight;
