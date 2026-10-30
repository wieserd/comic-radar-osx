/**
 * Genre Research - Card: Format Anatomy & Packaging Standards
 * Deconstructs physical trim sizes, bindings, page counts, and color modes.
 */

function renderGenreFormatPackagingCard(packagingData) {
  const container = document.getElementById("card-genre-format-packaging-content");
  if (!container) return;

  const pkg = packagingData || {
    dominant_trim: '5" x 7.5" Standard Manga',
    dominant_binding: "Paperback (Softcover Tankobon)",
    avg_pages: 192,
    paperback_pct: 78,
    hardcover_pct: 14,
    omnibus_pct: 8,
    color_mode: "Black & White Interior (Cream Paper)"
  };

  const pb = pkg.paperback_pct || 70;
  const hc = pkg.hardcover_pct || 20;
  const om = pkg.omnibus_pct || 10;

  container.innerHTML = `
    <!-- Top Packaging Specification Grid -->
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; margin-bottom: 20px;">
      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px 16px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <i data-lucide="book" style="width: 15px; height: 15px; color: var(--neon-gold);"></i>
          <span style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);">Dominant Trim Size</span>
        </div>
        <div style="font-size: 1.15rem; font-weight: 800; color: #fff;">
          ${escapeHtml(pkg.dominant_trim)}
        </div>
        <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 4px;">
          Industry standard physical dimensions
        </div>
      </div>

      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px 16px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <i data-lucide="layers" style="width: 15px; height: 15px; color: var(--neon-cyan);"></i>
          <span style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);">Average Page Count</span>
        </div>
        <div style="font-size: 1.15rem; font-weight: 800; color: var(--neon-cyan); font-family: var(--font-mono);">
          ${pkg.avg_pages} Pages
        </div>
        <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 4px;">
          Typical Volume 1 length
        </div>
      </div>

      <div style="background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px 16px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
          <i data-lucide="palette" style="width: 15px; height: 15px; color: var(--neon-purple);"></i>
          <span style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: var(--text-muted);">Recommended Color Mode</span>
        </div>
        <div style="font-size: 1.05rem; font-weight: 800; color: #fff;">
          ${escapeHtml(pkg.color_mode)}
        </div>
        <div style="font-size: 0.74rem; color: var(--text-dim); margin-top: 4px;">
          Optimal KDP paper stock & cost balance
        </div>
      </div>
    </div>

    <!-- Binding Mix Distribution Bar -->
    <div style="background: rgba(0,0,0,0.3); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 16px 20px;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; flex-wrap: wrap; gap: 8px;">
        <span style="font-size: 0.84rem; font-weight: 800; color: #fff; text-transform: uppercase;">
          Market Binding Format Breakdown
        </span>
        <div style="display: flex; gap: 12px; font-size: 0.74rem; font-family: var(--font-mono);">
          <span style="color: var(--neon-cyan);">● Paperback (${pb}%)</span>
          <span style="color: var(--neon-purple);">● Hardcover (${hc}%)</span>
          <span style="color: var(--neon-gold);">● Omnibus (${om}%)</span>
        </div>
      </div>

      <div style="height: 12px; width: 100%; border-radius: 6px; overflow: hidden; display: flex; background: rgba(255,255,255,0.05);">
        <div style="width: ${pb}%; background: var(--neon-cyan); height: 100%;" title="Paperback: ${pb}%"></div>
        <div style="width: ${hc}%; background: var(--neon-purple); height: 100%;" title="Hardcover: ${hc}%"></div>
        <div style="width: ${om}%; background: var(--neon-gold); height: 100%;" title="Omnibus: ${om}%"></div>
      </div>

      <div style="font-size: 0.76rem; color: var(--text-dim); margin-top: 10px;">
        💡 <strong>Publisher Rule:</strong> Launch Volume 1 in softcover Paperback first to lower onboarding friction; follow with a deluxe Hardcover edition after achieving $> 50$ reviews.
      </div>
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

window.renderGenreFormatPackagingCard = renderGenreFormatPackagingCard;
