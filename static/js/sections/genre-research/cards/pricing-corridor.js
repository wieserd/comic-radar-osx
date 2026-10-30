/**
 * Genre Research - Card: Pricing Corridor & Unit Economics Yield
 * Deconstructs list price floors, sweetspots, print costs, and net royalties.
 */

function renderGenrePricingCorridorCard(pricingData) {
  const container = document.getElementById("card-genre-pricing-corridor-content");
  if (!container) return;

  const p = pricingData || {
    floor: 11.99,
    sweetspot_min: 13.99,
    sweetspot_max: 16.99,
    deluxe_ceiling: 29.99,
    median: 14.99,
    print_cost: 4.50,
    net_royalty: 4.49,
    margin_pct: 30.0
  };

  container.innerHTML = `
    <!-- Top 4 Pricing Corridor Gauges -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 20px;">
      <div class="sim-stat-box" style="margin-bottom: 0;">
        <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">
          Category Entry Floor
        </div>
        <div style="font-size: 1.8rem; font-weight: 900; color: #fff; font-family: var(--font-mono); margin: 4px 0;">
          $${Number(p.floor).toFixed(2)}
        </div>
        <div style="font-size: 0.76rem; color: var(--text-dim);">
          Loss-leader onramp threshold
        </div>
      </div>

      <div class="sim-stat-box" style="margin-bottom: 0; border-color: rgba(16,185,129,0.35); background: rgba(16,185,129,0.06);">
        <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--neon-emerald); font-weight: 700;">
          Sweetspot Corridor
        </div>
        <div style="font-size: 1.8rem; font-weight: 900; color: var(--neon-emerald); font-family: var(--font-mono); margin: 4px 0;">
          $${Number(p.sweetspot_min).toFixed(2)} - $${Number(p.sweetspot_max).toFixed(2)}
        </div>
        <div style="font-size: 0.76rem; color: var(--text-dim);">
          Max conversion & margin intersection
        </div>
      </div>

      <div class="sim-stat-box" style="margin-bottom: 0;">
        <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">
          Median List Price
        </div>
        <div style="font-size: 1.8rem; font-weight: 900; color: var(--neon-cyan); font-family: var(--font-mono); margin: 4px 0;">
          $${Number(p.median).toFixed(2)}
        </div>
        <div style="font-size: 0.76rem; color: var(--text-dim);">
          Median active bestseller price
        </div>
      </div>

      <div class="sim-stat-box purple" style="margin-bottom: 0;">
        <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">
          Deluxe Collector Ceiling
        </div>
        <div style="font-size: 1.8rem; font-weight: 900; color: var(--neon-purple); font-family: var(--font-mono); margin: 4px 0;">
          $${Number(p.deluxe_ceiling).toFixed(2)}
        </div>
        <div style="font-size: 0.76rem; color: var(--text-dim);">
          Hardcover / Omnibus upper ceiling
        </div>
      </div>
    </div>

    <!-- Unit Economics Breakdown Box -->
    <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 18px 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 8px;">
        <strong style="color: #fff; font-size: 0.92rem; display: flex; align-items: center; gap: 8px;">
          <i data-lucide="calculator" style="width: 15px; height: 15px; color: var(--neon-emerald);"></i>
          <span>KDP Print-on-Demand Unit Economics (At $${Number(p.median).toFixed(2)} Median Price)</span>
        </strong>
        <span class="tag-pill" style="background: rgba(16,185,129,0.15); color: var(--neon-emerald); font-family: var(--font-mono); font-size: 0.74rem;">
          ${p.margin_pct || 30}% Net Author Margin
        </span>
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px;">
        <div style="padding: 10px 12px; background: rgba(255,255,255,0.02); border-radius: 6px; border: 1px solid rgba(255,255,255,0.05);">
          <div style="font-size: 0.74rem; color: var(--text-dim); text-transform: uppercase;">Estimated Print Cost</div>
          <div style="font-family: var(--font-mono); font-size: 1.25rem; font-weight: 800; color: #fff; margin-top: 4px;">
            $${Number(p.print_cost).toFixed(2)}
          </div>
          <div style="font-size: 0.72rem; color: var(--text-dim); margin-top: 2px;">Standard KDP interior formula</div>
        </div>

        <div style="padding: 10px 12px; background: rgba(255,255,255,0.02); border-radius: 6px; border: 1px solid rgba(255,255,255,0.05);">
          <div style="font-size: 0.74rem; color: var(--text-dim); text-transform: uppercase;">Amazon 40% Retail Share</div>
          <div style="font-family: var(--font-mono); font-size: 1.25rem; font-weight: 800; color: #fff; margin-top: 4px;">
            $${(Number(p.median) * 0.40).toFixed(2)}
          </div>
          <div style="font-size: 0.72rem; color: var(--text-dim); margin-top: 2px;">Marketplace distribution cut</div>
        </div>

        <div style="padding: 10px 12px; background: rgba(16,185,129,0.08); border-radius: 6px; border: 1px solid rgba(16,185,129,0.25);">
          <div style="font-size: 0.74rem; color: var(--neon-emerald); text-transform: uppercase; font-weight: 700;">Net Author Royalty</div>
          <div style="font-family: var(--font-mono); font-size: 1.25rem; font-weight: 900; color: var(--neon-emerald); margin-top: 4px;">
            $${Number(p.net_royalty).toFixed(2)} / copy
          </div>
          <div style="font-size: 0.72rem; color: var(--text-dim); margin-top: 2px;">60% KDP rule after print cost</div>
        </div>
      </div>
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

window.renderGenrePricingCorridorCard = renderGenrePricingCorridorCard;
