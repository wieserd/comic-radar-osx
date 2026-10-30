/**
 * Comic Radar OS - Shared Utilities & Formatting Helpers
 */

// Safely escapes special HTML characters to prevent XSS and rendering crashes
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Formats a number as USD currency string ($XX.XX)
function formatCurrency(val) {
  const num = Number(val);
  if (isNaN(num)) return "$0.00";
  return "$" + num.toFixed(2);
}

// Lightweight inline markdown formatter for bold, italic, code
function formatMarkdown(text) {
  if (!text) return "";
  return String(text)
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, "<code style='background:rgba(255,255,255,0.1); padding:2px 6px; border-radius:4px; font-family:var(--font-mono); font-size:0.9em;'>$1</code>");
}

// Global helper to safely re-render Lucide vector icons
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

// Global window exposure
if (typeof window !== "undefined") {
  window.escapeHtml = escapeHtml;
  window.formatCurrency = formatCurrency;
  window.formatMarkdown = formatMarkdown;
  window.refreshIcons = refreshIcons;
}

// Copy Markdown Project Pitch Sheet to Clipboard
function copyPitchSheet(title, premise, format, price, royalty, velocity, strategy) {
  const pitchMarkdown = `# Comic Project Pitch Sheet: ${decodeURIComponent(title)}

## Core Premise
${decodeURIComponent(premise)}

## Publishing Specifications
- **Format:** ${decodeURIComponent(format)}
- **Recommended List Price:** ${decodeURIComponent(price)}
- **Estimated KDP Royalty / Copy:** ${decodeURIComponent(royalty)}
- **Target Sales Velocity:** ${decodeURIComponent(velocity)}

## Go-To-Market & Launch Strategy
${decodeURIComponent(strategy)}

---
*Calibrated via Comic Radar: The Strategic Operating System for Comic & Manga Publishers*
`;

  navigator.clipboard.writeText(pitchMarkdown).then(() => {
    alert("Copied full Markdown Comic Pitch Sheet to clipboard!\nReady to paste into Notion, Scrivener or Docs.");
  }).catch(() => {
    // Fallback for older browsers
    const ta = document.createElement("textarea");
    ta.value = pitchMarkdown;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    alert("Copied full Markdown Comic Pitch Sheet to clipboard!");
  });
}
