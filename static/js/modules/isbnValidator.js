/**
 * Comic Radar OS - Client-Side ISBN & ASIN Validation Engine (isbnValidator.js)
 * Real-time mathematical checksum verification (Modulo 11 for ISBN-10, Modulo 10 for ISBN-13),
 * 978-ISBN-13 to ASIN translation, URL parsing, and pre-search auto-repair.
 */

(function (window) {
  "use strict";

  function extractIdentifierFromUrl(url) {
    if (!url) return "";
    const match = url.match(/\/(?:dp|product|gp\/product)\/([A-Za-z0-9]{10,13})/);
    return match ? match[1] : url;
  }

  function cleanIdentifier(raw) {
    if (!raw) return "";
    let text = raw.trim();
    text = extractIdentifierFromUrl(text);
    text = text.replace(/^(?:ISBN(?:-1[03])?|ASIN)\s*[:#-]?\s*/i, "");
    return text.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  }

  function calculateIsbn10Checksum(digits9) {
    if (!/^\d{9}$/.test(digits9)) return "";
    let total = 0;
    for (let i = 0; i < 9; i++) {
      total += parseInt(digits9[i], 10) * (10 - i);
    }
    const remainder = (11 - (total % 11)) % 11;
    return remainder === 10 ? "X" : String(remainder);
  }

  function calculateIsbn13Checksum(digits12) {
    if (!/^\d{12}$/.test(digits12)) return "";
    let total = 0;
    for (let i = 0; i < 12; i++) {
      total += parseInt(digits12[i], 10) * (i % 2 === 0 ? 1 : 3);
    }
    const remainder = (10 - (total % 10)) % 10;
    return String(remainder);
  }

  function validateIsbn10(cleanId) {
    if (cleanId.length !== 10) return { valid: false, expected: "", msg: "ISBN-10 must be 10 characters." };
    if (!/^\d{9}/.test(cleanId)) return { valid: false, expected: "", msg: "First 9 characters must be digits." };
    const expected = calculateIsbn10Checksum(cleanId.slice(0, 9));
    const actual = cleanId[9];
    if (actual === expected) {
      return { valid: true, expected, msg: "Valid ISBN-10" };
    }
    return { valid: false, expected, actual, msg: `Expected check digit '${expected}', got '${actual}'` };
  }

  function validateIsbn13(cleanId) {
    if (cleanId.length !== 13) return { valid: false, expected: "", msg: "ISBN-13 must be 13 digits." };
    if (!/^\d{13}$/.test(cleanId)) return { valid: false, expected: "", msg: "ISBN-13 must contain digits only." };
    const expected = calculateIsbn13Checksum(cleanId.slice(0, 12));
    const actual = cleanId[12];
    if (actual === expected) {
      return { valid: true, expected, msg: "Valid ISBN-13" };
    }
    return { valid: false, expected, actual, msg: `Expected check digit '${expected}', got '${actual}'` };
  }

  function isbn13ToIsbn10(cleanIsbn13) {
    if (cleanIsbn13.length === 13 && cleanIsbn13.startsWith("978")) {
      const core9 = cleanIsbn13.slice(3, 12);
      const check = calculateIsbn10Checksum(core9);
      return core9 + check;
    }
    return null;
  }

  function isbn10ToIsbn13(cleanIsbn10) {
    if (cleanIsbn10.length === 10 && /^\d{9}/.test(cleanIsbn10)) {
      const core12 = "978" + cleanIsbn10.slice(0, 9);
      const check = calculateIsbn13Checksum(core12);
      return core12 + check;
    }
    return null;
  }

  function formatIsbn13(cleanIsbn13) {
    if (cleanIsbn13 && cleanIsbn13.length === 13 && /^\d{13}$/.test(cleanIsbn13)) {
      return `${cleanIsbn13.slice(0, 3)}-${cleanIsbn13[3]}-${cleanIsbn13.slice(4, 9)}-${cleanIsbn13.slice(9, 12)}-${cleanIsbn13[12]}`;
    }
    return cleanIsbn13 || "";
  }

  function inspectIdentifier(raw) {
    const cleanId = cleanIdentifier(raw);
    if (!cleanId) {
      return { valid: false, type: "EMPTY", cleanId: "", targetAsin: "", error: null };
    }

    // 1. ISBN-13 check
    if (cleanId.length === 13 && /^\d+$/.test(cleanId)) {
      const res = validateIsbn13(cleanId);
      if (res.valid) {
        const targetAsin = isbn13ToIsbn10(cleanId) || cleanId;
        return {
          valid: true,
          type: "ISBN-13",
          cleanId,
          targetAsin,
          isbn10: isbn13ToIsbn10(cleanId),
          isbn13: cleanId,
          isbn13Formatted: formatIsbn13(cleanId),
          expected: res.expected
        };
      } else {
        const autoFix = cleanId.slice(0, 12) + res.expected;
        return {
          valid: false,
          type: "ISBN-13",
          cleanId,
          targetAsin: "",
          expected: res.expected,
          actual: res.actual,
          autoFix,
          error: res.msg
        };
      }
    }

    // 2. ISBN-10 check
    if (cleanId.length === 10 && /^\d{9}[0-9X]$/.test(cleanId)) {
      const res = validateIsbn10(cleanId);
      if (res.valid) {
        const isbn13 = isbn10ToIsbn13(cleanId);
        return {
          valid: true,
          type: "ISBN-10",
          cleanId,
          targetAsin: cleanId,
          isbn10: cleanId,
          isbn13,
          isbn13Formatted: formatIsbn13(isbn13),
          expected: res.expected
        };
      } else {
        const autoFix = cleanId.slice(0, 9) + res.expected;
        return {
          valid: false,
          type: "ISBN-10",
          cleanId,
          targetAsin: "",
          expected: res.expected,
          actual: res.actual,
          autoFix,
          error: res.msg
        };
      }
    }

    // 3. Amazon Standard / Kindle ASIN check
    if (cleanId.length === 10 && /^[B0-9][A-Z0-9]{9}$/.test(cleanId)) {
      return {
        valid: true,
        type: "ASIN",
        cleanId,
        targetAsin: cleanId,
        isbn10: null,
        isbn13: null,
        isbn13Formatted: null,
        expected: ""
      };
    }

    // 4. Incomplete or Malformed
    return {
      valid: false,
      type: "UNKNOWN",
      cleanId,
      targetAsin: cleanId,
      error: `Length is ${cleanId.length} characters (expected 10 for ASIN/ISBN-10 or 13 for ISBN-13).`
    };
  }

  function autoFixInput(inputId, fixedVal) {
    const input = document.getElementById(inputId);
    if (input) {
      input.value = fixedVal;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    }
  }

  function attachIsbnInputValidator(inputId, statusContainerId, analyzeBtnId) {
    const input = document.getElementById(inputId);
    const container = document.getElementById(statusContainerId);
    const btn = document.getElementById(analyzeBtnId);

    if (!input || !container) return;

    function renderStatus() {
      const val = input.value.trim();
      if (!val) {
        container.innerHTML = `
          <div style="font-size: 0.78rem; color: var(--text-dim); display: flex; align-items: center; gap: 6px;">
            <i data-lucide="info" style="width: 13px; height: 13px; color: var(--text-dim);"></i>
            <span>Supports standard 10-char ASINs (B0...), ISBN-10, 13-digit ISBN-13, and direct Amazon product URLs.</span>
          </div>
        `;
        if (btn) btn.disabled = false;
        if (window.lucide) window.lucide.createIcons();
        return;
      }

      const info = inspectIdentifier(val);

      if (info.valid) {
        let badgeHtml = "";
        if (info.type === "ISBN-13") {
          badgeHtml = `
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 0.80rem; background: rgba(0, 245, 212, 0.08); border: 1px solid rgba(0, 245, 212, 0.25); border-radius: 6px; padding: 6px 12px; color: var(--neon-cyan);">
              <div style="display: flex; align-items: center; gap: 6px;">
                <i data-lucide="shield-check" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
                <strong>LEGIT ISBN-13:</strong>
                <span style="font-family: var(--font-mono); color: #fff;">${info.isbn13Formatted}</span>
                <span style="color: var(--text-muted); font-size: 0.75rem;">(Modulo 10 Verified)</span>
              </div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="color: var(--text-muted); font-size: 0.75rem;">Auto-Converts to ASIN:</span>
                <strong style="font-family: var(--font-mono); color: var(--neon-gold);">${info.targetAsin}</strong>
              </div>
            </div>
          `;
        } else if (info.type === "ISBN-10") {
          badgeHtml = `
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 0.80rem; background: rgba(0, 245, 212, 0.08); border: 1px solid rgba(0, 245, 212, 0.25); border-radius: 6px; padding: 6px 12px; color: var(--neon-cyan);">
              <div style="display: flex; align-items: center; gap: 6px;">
                <i data-lucide="shield-check" style="width: 14px; height: 14px; color: var(--neon-cyan);"></i>
                <strong>LEGIT ISBN-10:</strong>
                <span style="font-family: var(--font-mono); color: #fff;">${info.cleanId}</span>
                <span style="color: var(--text-muted); font-size: 0.75rem;">(Modulo 11 Verified)</span>
              </div>
              <div style="display: flex; align-items: center; gap: 6px;">
                <span style="color: var(--text-muted); font-size: 0.75rem;">EAN-13 Equivalent:</span>
                <strong style="font-family: var(--font-mono); color: var(--neon-purple);">${info.isbn13Formatted || "--"}</strong>
              </div>
            </div>
          `;
        } else {
          badgeHtml = `
            <div style="display: flex; align-items: center; gap: 6px; font-size: 0.80rem; background: rgba(123, 44, 191, 0.12); border: 1px solid rgba(123, 44, 191, 0.3); border-radius: 6px; padding: 6px 12px; color: var(--neon-purple);">
              <i data-lucide="check-circle-2" style="width: 14px; height: 14px; color: var(--neon-purple);"></i>
              <strong>VALID AMAZON ASIN:</strong>
              <span style="font-family: var(--font-mono); color: #fff;">${info.cleanId}</span>
              <span style="color: var(--text-muted); font-size: 0.75rem;">(Digital / Kindle / Standard ASIN)</span>
            </div>
          `;
        }
        container.innerHTML = badgeHtml;
        if (btn) btn.disabled = false;
      } else {
        if (info.autoFix) {
          container.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 0.80rem; background: rgba(255, 71, 87, 0.1); border: 1px solid rgba(255, 71, 87, 0.35); border-radius: 6px; padding: 6px 12px; color: var(--neon-pink);">
              <div style="display: flex; align-items: center; gap: 6px;">
                <i data-lucide="alert-triangle" style="width: 14px; height: 14px; color: var(--neon-pink);"></i>
                <strong>CHECKSUM MISMATCH:</strong>
                <span>${info.error}</span>
              </div>
              <button type="button" onclick="window.IsbnValidator.autoFixInput('${inputId}', '${info.autoFix}')" class="btn-cyber" style="padding: 3px 10px; font-size: 0.75rem; background: rgba(255, 190, 11, 0.2); border-color: var(--neon-gold); color: #fff;">
                <i data-lucide="wrench" style="width: 12px; height: 12px; color: var(--neon-gold);"></i>
                <span>Auto-Fix Check Digit to '${info.expected}' ⚡</span>
              </button>
            </div>
          `;
          if (btn) btn.disabled = true;
        } else {
          container.innerHTML = `
            <div style="display: flex; align-items: center; gap: 6px; font-size: 0.80rem; color: var(--text-dim); padding: 4px 6px;">
              <i data-lucide="loader" style="width: 13px; height: 13px; color: var(--text-dim);"></i>
              <span>Input format: ${info.cleanId.length}/10 or 13 digits • ${info.error || "Type or paste full identifier"}</span>
            </div>
          `;
          if (btn) btn.disabled = false;
        }
      }

      if (window.lucide) window.lucide.createIcons();
    }

    input.addEventListener("input", renderStatus);
    input.addEventListener("paste", () => setTimeout(renderStatus, 10));
    input.addEventListener("change", renderStatus);
    renderStatus();
  }

  window.IsbnValidator = {
    cleanIdentifier,
    calculateIsbn10Checksum,
    calculateIsbn13Checksum,
    validateIsbn10,
    validateIsbn13,
    isbn13ToIsbn10,
    isbn10ToIsbn13,
    formatIsbn13,
    inspectIdentifier,
    autoFixInput,
    attachIsbnInputValidator
  };
})(window);
