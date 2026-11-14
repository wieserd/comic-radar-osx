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

// ==========================================
// UNIVERSAL IN-APP TOAST SYSTEM (Zero System Alerts)
// ==========================================
function showAppToast(message, type = "info") {
  let container = document.getElementById("appToastContainer");
  if (!container && document.body) {
    container = document.createElement("div");
    container.id = "appToastContainer";
    container.style.cssText = "position: fixed; bottom: 24px; right: 24px; z-index: 999999; display: flex; flex-direction: column; gap: 10px; pointer-events: none;";
    document.body.appendChild(container);
  }
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "app-toast-item glass-panel";

  const msg = String(message || "");
  let borderColor = "var(--neon-cyan)";
  let iconName = "info";
  let iconColor = "var(--neon-cyan)";

  if (type === "success" || msg.includes("✓") || msg.toLowerCase().includes("copied") || msg.toLowerCase().includes("saved")) {
    borderColor = "var(--neon-emerald)";
    iconName = "check-circle";
    iconColor = "var(--neon-emerald)";
  } else if (type === "warning" || msg.toLowerCase().includes("warning") || msg.includes("⚠️")) {
    borderColor = "var(--neon-gold)";
    iconName = "alert-triangle";
    iconColor = "var(--neon-gold)";
  } else if (type === "error" || msg.toLowerCase().includes("error") || msg.toLowerCase().includes("failed")) {
    borderColor = "#ef4444";
    iconName = "x-circle";
    iconColor = "#ef4444";
  } else if (msg.includes("⚡") || msg.toLowerCase().includes("synthesiz")) {
    borderColor = "var(--neon-cyan)";
    iconName = "zap";
    iconColor = "var(--neon-cyan)";
  }

  toast.style.cssText = `
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 18px;
    background: rgba(15, 23, 42, 0.95);
    border-left: 4px solid ${borderColor};
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
    color: #fff;
    font-size: 0.85rem;
    min-width: 280px;
    max-width: 440px;
    pointer-events: auto;
    transition: all 0.3s ease;
    opacity: 0;
    transform: translateY(15px);
  `;

  toast.innerHTML = `
    <i data-lucide="${iconName}" style="width: 16px; height: 16px; color: ${iconColor}; flex-shrink: 0;"></i>
    <span style="flex: 1; line-height: 1.4;">${msg}</span>
  `;

  container.appendChild(toast);
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }

  setTimeout(() => {
    toast.style.opacity = "1";
    toast.style.transform = "translateY(0)";
  }, 20);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-10px)";
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 2900);
}

// Universal In-App Confirmation Modal
function appConfirm(options = {}) {
  return new Promise((resolve) => {
    let modal = document.getElementById("appConfirmModal");
    if (!modal) {
      resolve(true);
      return;
    }

    const titleEl = document.getElementById("appConfirmTitle");
    const msgEl = document.getElementById("appConfirmMessage");
    const cancelBtn = document.getElementById("appConfirmCancelBtn");
    const actionBtn = document.getElementById("appConfirmActionBtn");
    const iconContainer = document.getElementById("appConfirmIconContainer");
    const iconEl = document.getElementById("appConfirmIcon");

    const title = options.title || "Confirm Action";
    const message = options.message || "Are you sure you want to proceed?";
    const confirmText = options.confirmText || "Confirm";
    const cancelText = options.cancelText || "Cancel";
    const isDanger = options.danger !== false;

    if (titleEl) titleEl.innerText = title;
    if (msgEl) msgEl.innerText = message;
    if (cancelBtn) cancelBtn.innerText = cancelText;
    if (actionBtn) {
      actionBtn.innerText = confirmText;
      if (isDanger) {
        actionBtn.style.background = "rgba(239, 68, 68, 0.2)";
        actionBtn.style.borderColor = "#ef4444";
        actionBtn.style.color = "#ef4444";
      } else {
        actionBtn.style.background = "rgba(0, 245, 212, 0.2)";
        actionBtn.style.borderColor = "var(--neon-cyan)";
        actionBtn.style.color = "var(--neon-cyan)";
      }
    }
    if (iconContainer && iconEl) {
      iconContainer.style.background = isDanger ? "rgba(239, 68, 68, 0.15)" : "rgba(0, 245, 212, 0.15)";
      iconContainer.style.borderColor = isDanger ? "rgba(239, 68, 68, 0.35)" : "rgba(0, 245, 212, 0.35)";
      iconEl.setAttribute("data-lucide", options.icon || (isDanger ? "trash-2" : "help-circle"));
      iconEl.style.color = isDanger ? "#ef4444" : "var(--neon-cyan)";
      if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
      }
    }

    modal.style.display = "flex";

    const cleanUp = () => {
      modal.style.display = "none";
      if (cancelBtn) cancelBtn.onclick = null;
      if (actionBtn) actionBtn.onclick = null;
    };

    if (cancelBtn) {
      cancelBtn.onclick = () => {
        cleanUp();
        resolve(false);
      };
    }

    if (actionBtn) {
      actionBtn.onclick = () => {
        cleanUp();
        resolve(true);
      };
    }
  });
}

// Hijack native browser window.alert to automatically route to in-app toast
window.alert = function (message) {
  showAppToast(message);
};

// Global window exposure
if (typeof window !== "undefined") {
  window.escapeHtml = escapeHtml;
  window.formatCurrency = formatCurrency;
  window.formatMarkdown = formatMarkdown;
  window.refreshIcons = refreshIcons;
  window.showAppToast = showAppToast;
  window.showToast = showAppToast;
  window.appAlert = showAppToast;
  window.appConfirm = appConfirm;
  window.rasterizeSvgToPngBlob = rasterizeSvgToPngBlob;
}

/**
 * Renders raw SVG XML code onto an off-screen high-resolution Canvas and returns a PNG Blob.
 * Calibrated for 300 DPI Manga/Comic production software (Clip Studio Paint, Photoshop, Procreate).
 */
function rasterizeSvgToPngBlob(svgString, targetWidth = 2560, targetHeight = 1440) {
  return new Promise((resolve, reject) => {
    try {
      let code = (svgString || "").trim();
      if (!code.includes("<svg")) {
        return reject(new Error("Invalid SVG: missing <svg> root element."));
      }

      // Inject / replace explicit pixel width & height to ensure crisp high-res rasterization in all engines
      code = code.replace(/<svg\b([^>]*)>/i, (match, attrs) => {
        const clean = attrs
          .replace(/\bwidth\s*=\s*["'][^"']*["']/gi, "")
          .replace(/\bheight\s*=\s*["'][^"']*["']/gi, "");
        return `<svg width="${targetWidth}" height="${targetHeight}" ${clean}>`;
      });

      const blob = new Blob([code], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = targetWidth;
          canvas.height = targetHeight;
          const ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
          URL.revokeObjectURL(url);

          canvas.toBlob((pngBlob) => {
            if (pngBlob) {
              resolve(pngBlob);
            } else {
              reject(new Error("Canvas toBlob failed to produce PNG image."));
            }
          }, "image/png");
        } catch (cErr) {
          URL.revokeObjectURL(url);
          reject(cErr);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Browser failed to render SVG onto Image element."));
      };

      img.src = url;
    } catch (err) {
      reject(err);
    }
  });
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
