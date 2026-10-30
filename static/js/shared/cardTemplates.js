/**
 * Comic Radar OS - Universal Card & Section Design Templates
 * Extracted from the ASIN Intelligence Lab gold standard.
 * 
 * Provides unified, reusable builder functions for:
 * 1. Collapsible Section Shells (.asin-collapsible-section)
 * 2. Strategy Grid Cards ("Why It Sells" archetype)
 * 3. KPI Metric Stat Boxes (Unit Economics & Cashflow archetype)
 * 4. Competitor / Book Comp Cards (Adjacent Bestsellers archetype)
 * 5. Action Vector Directives (Strategic Attack Vectors archetype)
 * 6. Master Collapse / Expand Control Toolbars
 */

(function (window) {
  "use strict";

  // Safe HTML Escaper fallback
  const esc = (s) => {
    if (typeof window.escapeHtml === "function") return window.escapeHtml(s);
    if (s == null) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  // Safe Markdown Formatter fallback
  const fmt = (s) => {
    if (typeof window.formatMarkdown === "function") return window.formatMarkdown(s);
    if (!s) return "";
    return esc(s)
      .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#fff;">$1</strong>')
      .replace(/\*(.*?)\*/g, "<em>$1</em>");
  };

  const CardTemplates = {
    /**
     * 1. Master Collapsible Section Shell
     * Standard outer frame matching ASIN Intelligence Lab.
     */
    collapsibleSection({
      id,
      color = "cyan", // cyan, emerald, purple, amber, orange, blue
      icon = "layers",
      title = "",
      badge = "",
      badgeStyle = "",
      description = "",
      bodyHtml = "",
      isExpanded = true,
      onToggle = null
    }) {
      const colorBorderClass = `border-${color}`;
      const colorVar = `var(--neon-${color === "orange" ? "amber" : color}, #00f5d4)`;
      const initialHideText = isExpanded ? "Hide" : "Expand";
      const initialChevron = isExpanded ? "chevron-up" : "chevron-down";
      const initialDisplay = isExpanded ? "block" : "none";
      const toggleFn = onToggle || `CardTemplates.toggleSection('${esc(id)}')`;

      return `
        <div class="asin-collapsible-section" id="${esc(id)}">
          <div class="asin-collapse-header ${colorBorderClass}" onclick="${toggleFn}" style="cursor: pointer;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <i data-lucide="${esc(icon)}" style="width: 15px; height: 15px; color: ${colorVar};"></i>
              <span style="font-size: 0.88rem; font-weight: 800; color: #fff;">${title}</span>
              ${badge ? `
                <span class="tag-pill" style="font-size: 0.68rem; background: rgba(0, 245, 212, 0.08); color: ${colorVar}; border: 1px solid rgba(0, 245, 212, 0.25); ${badgeStyle}">
                  ${esc(badge)}
                </span>
              ` : ""}
            </div>
            <div style="display: flex; align-items: center; gap: 6px;">
              <span id="${esc(id)}-status" style="font-size: 0.72rem; color: var(--text-dim); font-family: var(--font-mono);">${initialHideText}</span>
              <i id="${esc(id)}-icon" data-lucide="${initialChevron}" style="width: 15px; height: 15px; color: var(--text-dim);"></i>
            </div>
          </div>
          <div class="asin-collapse-body" id="${esc(id)}-body" style="display: ${initialDisplay};">
            <div class="glass-panel" style="padding: 20px; border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; margin-bottom: 0;">
              ${description ? `<p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">${description}</p>` : ""}
              ${bodyHtml}
            </div>
          </div>
        </div>
      `;
    },

    /**
     * Universal Toggle Engine for Collapsible Sections
     */
    toggleSection(sectionId, forceState = null) {
      const section = document.getElementById(sectionId);
      if (!section) return;

      const body = document.getElementById(`${sectionId}-body`) || section.querySelector(".asin-collapse-body");
      const status = document.getElementById(`${sectionId}-status`);
      const icon = document.getElementById(`${sectionId}-icon`);

      if (!body) return;

      const isCurrentlyOpen = body.style.display !== "none";
      const shouldOpen = forceState !== null ? forceState : !isCurrentlyOpen;

      body.style.display = shouldOpen ? "block" : "none";
      if (status) status.innerText = shouldOpen ? "Hide" : "Expand";
      if (icon) {
        icon.setAttribute("data-lucide", shouldOpen ? "chevron-up" : "chevron-down");
        if (typeof window.refreshIcons === "function") window.refreshIcons();
      }
    },

    /**
     * 2. Strategy Card ("Why It Sells" Archetype)
     * Compact, high-information card with headline, badge, body text, and optional directive/source.
     */
    strategyCard({
      icon = null,
      title = "",
      badge = "",
      badgeColor = null,
      text = "",
      directive = null,
      directiveColor = "rgba(0, 245, 212, 0.9)",
      sourceUrl = null,
      sourceName = null
    }) {
      const badgeStyle = badgeColor ? `style="border-color: ${badgeColor}; color: ${badgeColor};"` : "";

      return `
        <div class="strategy-card" style="display: flex; flex-direction: column; height: 100%; justify-content: space-between;">
          <div>
            <!-- Card Header: Title on Left, Badge on Right -->
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; gap: 8px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                ${icon ? `<span class="nav-icon" style="color:var(--neon-cyan); display:flex; align-items:center;"><i data-lucide="${esc(icon)}" style="width:16px; height:16px;"></i></span>` : ""}
                <span style="font-weight: 700; color: #fff; font-size: 0.95rem; line-height: 1.35;">${title}</span>
              </div>
              ${badge ? `<span class="strat-badge" ${badgeStyle}>${esc(badge)}</span>` : ""}
            </div>

            <!-- Card Body Narrative -->
            <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55; margin-bottom: 12px;">
              ${fmt(text)}
            </div>
          </div>

          <!-- Bottom Footer: Directive Box & Source Link -->
          ${directive || sourceUrl ? `
            <div style="margin-top: auto; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.06);">
              ${directive ? `
                <div style="background: rgba(0, 245, 212, 0.04); border-left: 3px solid ${directiveColor}; padding: 7px 11px; border-radius: 4px; font-size: 0.80rem; color: #e2e8f0; margin-bottom: ${sourceUrl ? "8px" : "0"};">
                  ${fmt(directive)}
                </div>
              ` : ""}
              ${sourceUrl ? `
                <div style="display: flex; justify-content: flex-end; align-items: center;">
                  <a href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer" class="source-link-btn" title="${esc(sourceName || sourceUrl)}" style="font-size: 0.70rem; color: var(--neon-cyan); opacity: 0.85; text-decoration: none; font-family: var(--font-mono); display: inline-flex; align-items: center; gap: 3px;">
                    <span>SOURCE</span>
                    <i data-lucide="external-link" style="width: 10px; height: 10px;"></i>
                  </a>
                </div>
              ` : ""}
            </div>
          ` : ""}
        </div>
      `;
    },

    /**
     * Responsive Grid Container for Strategy Cards
     */
    strategyGrid(cardsHtmlArray, minColWidth = "320px") {
      const items = Array.isArray(cardsHtmlArray) ? cardsHtmlArray.join("") : cardsHtmlArray;
      return `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(${minColWidth}, 1fr)); gap: 16px;">
          ${items}
        </div>
      `;
    },

    /**
     * 3. KPI Telemetry Stat Box (Unit Economics Archetype)
     */
    kpiStatBox({
      label = "",
      value = "$0.00",
      subtext = "",
      color = "cyan", // cyan, emerald, purple, amber, gold
      customBorder = null
    }) {
      const borderStyle = customBorder ? `border-left-color: ${customBorder};` : "";
      const extraClass = color === "purple" ? "purple" : "";
      const valueColor = `var(--neon-${color === "gold" ? "amber" : color}, #fff)`;

      return `
        <div class="sim-stat-box ${extraClass}" style="margin-bottom: 0; ${borderStyle}">
          <div style="font-size: 0.74rem; text-transform: uppercase; color: var(--text-muted); font-family: var(--font-mono); letter-spacing: 0.04em;">
            ${esc(label)}
          </div>
          <div style="font-size: 1.55rem; font-weight: 900; color: ${valueColor}; font-family: var(--font-mono); margin: 3px 0;">
            ${value}
          </div>
          <div style="font-size: 0.74rem; color: var(--text-dim);">
            ${subtext}
          </div>
        </div>
      `;
    },

    /**
     * Responsive Grid for KPI Stat Boxes
     */
    kpiGrid(boxesHtmlArray, minColWidth = "200px") {
      const items = Array.isArray(boxesHtmlArray) ? boxesHtmlArray.join("") : boxesHtmlArray;
      return `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(${minColWidth}, 1fr)); gap: 14px;">
          ${items}
        </div>
      `;
    },

    /**
     * 4. Competitor / Adjacent Book Comp Card
     */
    bookCompCard({
      coverUrl = "",
      rankText = "TOP 100",
      title = "",
      author = "",
      compReason = "",
      price = null,
      onClick = null
    }) {
      const clickAttr = onClick ? `onclick="${onClick}" style="cursor: pointer;"` : "";
      const cover = coverUrl
        ? `<img src="${esc(coverUrl)}" alt="Cover" style="width: 52px; height: 75px; object-fit: cover; border-radius: 4px; box-shadow: 0 4px 10px rgba(0,0,0,0.5); flex-shrink: 0;">`
        : `<div style="width: 52px; height: 75px; background: #1e293b; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: var(--text-dim); font-size: 0.65rem; flex-shrink: 0;">No Cover</div>`;

      return `
        <div class="glass-panel" ${clickAttr} style="padding: 14px 16px; display: flex; gap: 14px; align-items: center; background: rgba(0,0,0,0.35); border: 1px solid rgba(255,255,255,0.08); transition: transform 0.15s ease, border-color 0.15s ease;">
          ${cover}
          <div style="flex: 1; min-width: 0;">
            <div style="font-size: 0.70rem; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 700; text-transform: uppercase;">
              ${esc(rankText)}
            </div>
            <div style="font-size: 0.90rem; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 2px;" title="${esc(title)}">
              ${esc(title)}
            </div>
            <div style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              by ${esc(author)}
            </div>
            <div style="font-size: 0.73rem; color: var(--neon-purple); font-weight: 600;">
              ${compReason ? esc(compReason) : (price ? `$${Number(price).toFixed(2)}` : "")}
            </div>
          </div>
        </div>
      `;
    },

    /**
     * 5. Strategic Action Vectors Checklist / Callout Card
     */
    actionVectorsCard({
      vectors = [],
      color = "amber",
      title = "Strategic Action Vectors"
    }) {
      const colorVar = `var(--neon-${color === "orange" ? "amber" : color}, #fbbf24)`;
      const listItems = vectors.map(v => `<li>${fmt(v)}</li>`).join("");

      return `
        <div class="scaffold-card" style="border-top-left-radius: 0; border-top-right-radius: 0; border-top: none; border-left: 4px solid ${colorVar}; margin-bottom: 0;">
          ${title ? `<div style="font-size: 0.82rem; font-weight: 800; color: ${colorVar}; font-family: var(--font-mono); text-transform: uppercase; margin-bottom: 10px;">${esc(title)}</div>` : ""}
          <ul style="padding-left: 20px; color: #cbd5e1; font-size: 0.90rem; line-height: 1.6; display: flex; flex-direction: column; gap: 8px;">
            ${listItems}
          </ul>
        </div>
      `;
    },

    /**
     * 6. Master Collapse / Expand Bar
     */
    masterToolbar({
      title = "Diagnostic Dossier Sections",
      countText = null,
      sectionSelector = ".asin-collapsible-section"
    }) {
      return `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding: 8px 14px; background: rgba(15, 23, 42, 0.6); border: 1px solid var(--border-subtle); border-radius: 8px; flex-wrap: wrap; gap: 8px;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <i data-lucide="layers" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
            <span style="font-size: 0.78rem; font-weight: 700; color: #cbd5e1; text-transform: uppercase; font-family: var(--font-mono); letter-spacing: 0.04em;">
              ${esc(title)} ${countText ? `(${esc(countText)})` : ""}
            </span>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button onclick="CardTemplates.toggleAll('${esc(sectionSelector)}', false)" class="toolbar-action-text" title="Collapse All Sections">
              COLLAPSE
            </button>
            <span class="toolbar-action-divider">+</span>
            <button onclick="CardTemplates.toggleAll('${esc(sectionSelector)}', true)" class="toolbar-action-text" title="Expand All Sections">
              EXPAND
            </button>
          </div>
        </div>
      `;
    },

    /**
     * Toggle All Sections Matching Selector
     */
    toggleAll(selector, forceState) {
      document.querySelectorAll(selector).forEach(sec => {
        if (sec.id) CardTemplates.toggleSection(sec.id, forceState);
      });
    }
  };

  // Expose globally
  window.CardTemplates = CardTemplates;

})(window);
