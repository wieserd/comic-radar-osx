/**
 * Genre Research - Card: Market Velocity & Chart Distribution
 * Displays live charting titles in the active genre with 28x28 action buttons.
 */

function renderGenreMarketVelocityCard(velocityData) {
  const container = document.getElementById("card-genre-market-velocity-content");
  if (!container) return;

  const items = (velocityData && velocityData.items) || [];
  if (!items.length) {
    container.innerHTML = `
      <div style="padding: 24px; text-align: center; color: var(--text-dim); font-size: 0.88rem;">
        No active titles found matching this genre filter. Run a scan or select a different genre preset.
      </div>
    `;
    return;
  }

  const rows = items.map(it => {
    const title = it.title || "Untitled";
    const author = it.author || "Unknown Creator";
    const rank = it.rank ? `#${it.rank}` : "--";
    const price = it.price ? `$${Number(it.price).toFixed(2)}` : "--";
    const rating = it.rating ? `${Number(it.rating).toFixed(1)} ★` : "--";
    const reviews = it.reviews_count ? Number(it.reviews_count).toLocaleString("en-US") : "0";
    const asin = it.asin || "";
    const imgUrl = it.image_url || "";
    const url = it.url || (asin ? `https://www.amazon.com/dp/${asin}` : "#");

    return `
      <div class="stream-item-card" style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; background: rgba(0,0,0,0.25); border: 1px solid var(--border-subtle); border-radius: 8px; margin-bottom: 8px; gap: 12px; flex-wrap: wrap;">
        <div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 260px;">
          <span style="font-family: var(--font-mono); font-weight: 800; font-size: 0.95rem; color: var(--neon-cyan); min-width: 36px;">
            ${rank}
          </span>
          ${imgUrl ? `<img src="${imgUrl}" alt="${escapeHtml(title)}" style="width: 38px; height: 52px; object-fit: cover; border-radius: 4px; border: 1px solid var(--border-subtle);" loading="lazy">` : ""}
          <div style="flex: 1; min-width: 0;">
            <div style="font-weight: 700; color: #fff; font-size: 0.90rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(title)}">
              ${escapeHtml(title)}
            </div>
            <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 2px;">
              By <strong style="color: var(--text-muted);">${escapeHtml(author)}</strong> • ${rating} (${reviews} reviews)
            </div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="text-align: right; min-width: 75px;">
            <div style="font-family: var(--font-mono); font-weight: 800; color: var(--neon-emerald); font-size: 0.95rem;">
              ${price}
            </div>
            <div style="font-size: 0.72rem; color: var(--text-dim);">
              ${it.format || "Paperback"}
            </div>
          </div>
          <!-- Uniform 28x28 Action Buttons -->
          <div class="asin-symbol-btn-row">
            <button class="asin-symbol-btn star" title="Star Competitor Snapshot" onclick="quickStarAsin('${asin}', '${escapeJsStr(title)}', '${escapeJsStr(author)}', '${price}')">
              <i data-lucide="star" style="width: 14px; height: 14px;"></i>
            </button>
            <button class="asin-symbol-btn analyze" title="Inspect in ASIN Lab" onclick="jumpToAsinLab('${asin}')">
              <i data-lucide="zap" style="width: 14px; height: 14px;"></i>
            </button>
            <a href="${url}" target="_blank" rel="noopener" class="asin-symbol-btn amazon" title="View on Amazon">
              <i data-lucide="external-link" style="width: 14px; height: 14px;"></i>
            </a>
          </div>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px;">
      <div style="font-size: 0.82rem; color: var(--text-dim); font-family: var(--font-mono);">
        SHOWING TOP ${items.length} ACTIVE CHARTING TITLES IN GENRE
      </div>
      <div style="position: relative; width: 220px;">
        <input type="text" id="genreMarketFilterInput" placeholder="Filter titles or creators..." style="width: 100%; padding: 6px 10px 6px 28px; font-size: 0.80rem;" oninput="filterGenreMarketCards(this.value)">
        <i data-lucide="search" style="position: absolute; left: 8px; top: 50%; transform: translateY(-50%); width: 13px; height: 13px; color: var(--text-dim);"></i>
      </div>
    </div>
    <div id="genreMarketCardsList">
      ${rows}
    </div>
  `;

  if (typeof refreshIcons === "function") refreshIcons();
}

function filterGenreMarketCards(query) {
  const q = (query || "").toLowerCase().trim();
  const list = document.getElementById("genreMarketCardsList");
  if (!list) return;
  const cards = list.querySelectorAll(".stream-item-card");
  cards.forEach(card => {
    const text = card.innerText.toLowerCase();
    card.style.display = text.includes(q) ? "flex" : "none";
  });
}

function escapeJsStr(str) {
  if (!str) return "";
  return String(str).replace(/'/g, "\\'").replace(/"/g, '\\"');
}

async function quickStarAsin(asin, title, author, price) {
  if (!asin) return;
  try {
    const numPrice = parseFloat(String(price || "12.99").replace(/[^0-9.]/g, "")) || 12.99;
    const res = await fetch("/api/snapshots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        asin: asin.trim().toUpperCase(),
        title: title || "Tracked Bestseller",
        author: author || "Independent Creator",
        price: numPrice,
        source: "Genre Market Velocity"
      })
    });
    const d = await res.json();
    if (d.success) {
      if (typeof showToast === "function") {
        showToast(`★ Starred ASIN ${asin} to Forensic Snapshots!`, "success");
      }
    }
  } catch (e) {
    console.error("[quickStarAsin] Error saving snapshot:", e);
  }
}

window.renderGenreMarketVelocityCard = renderGenreMarketVelocityCard;
window.filterGenreMarketCards = filterGenreMarketCards;
window.quickStarAsin = quickStarAsin;
