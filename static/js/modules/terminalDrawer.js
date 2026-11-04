/**
 * Comic Radar OS - Live Server Telemetry & Terminal Drawer (terminalDrawer.js)
 * Streams real-time server responses, scraping progress, and database events
 * via Server-Sent Events (SSE) into an embedded slide-up terminal console.
 */

(function (window) {
  "use strict";

  const state = {
    isOpen: false,
    eventSource: null,
    logs: [],
    filterQuery: "",
    maxLogs: 500,
    autoScroll: true
  };

  const TAG_COLORS = {
    "API": { bg: "rgba(0, 245, 212, 0.15)", color: "var(--neon-cyan)", border: "rgba(0, 245, 212, 0.3)" },
    "MINE": { bg: "rgba(251, 191, 36, 0.15)", color: "#fbbf24", border: "rgba(251, 191, 36, 0.3)" },
    "VAULT": { bg: "rgba(16, 185, 129, 0.15)", color: "var(--neon-emerald)", border: "rgba(16, 185, 129, 0.3)" },
    "ERROR": { bg: "rgba(255, 0, 110, 0.15)", color: "var(--neon-pink)", border: "rgba(255, 0, 110, 0.3)" },
    "WARN": { bg: "rgba(245, 158, 11, 0.15)", color: "#f59e0b", border: "rgba(245, 158, 11, 0.3)" },
    "SYS": { bg: "rgba(255, 255, 255, 0.06)", color: "#94a3b8", border: "rgba(255, 255, 255, 0.12)" }
  };

  function esc(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function init() {
    setupKeyboardShortcuts();
    fetchInitialHistory();
    connectSSE();
  }

  function setupKeyboardShortcuts() {
    window.addEventListener("keydown", (e) => {
      // Toggle terminal with Ctrl + ` or Ctrl + ~
      if (e.ctrlKey && (e.key === "`" || e.key === "~")) {
        e.preventDefault();
        toggle();
      }
    });

    const scrollCheck = document.getElementById("terminalAutoScroll");
    if (scrollCheck) {
      scrollCheck.addEventListener("change", (e) => {
        state.autoScroll = e.target.checked;
      });
    }
  }

  async function fetchInitialHistory() {
    try {
      const res = await fetch("/api/system/logs/history");
      const data = await res.json();
      if (data.success && Array.isArray(data.logs)) {
        state.logs = data.logs;
        renderLogs();
        updateLogCount();
      }
    } catch (err) {
      console.warn("Could not fetch log history:", err);
    }
  }

  function connectSSE() {
    if (state.eventSource) {
      state.eventSource.close();
    }

    try {
      state.eventSource = new EventSource("/api/system/logs/stream");

      state.eventSource.onopen = () => {
        const dot = document.getElementById("terminalDrawerStatusDot");
        if (dot) dot.style.background = "var(--neon-emerald)";
      };

      state.eventSource.onmessage = (event) => {
        try {
          const entry = JSON.parse(event.data);
          addLogEntry(entry);
        } catch (err) {
          console.error("SSE parse error:", err);
        }
      };

      state.eventSource.onerror = () => {
        const dot = document.getElementById("terminalDrawerStatusDot");
        if (dot) dot.style.background = "var(--neon-pink)";
      };
    } catch (err) {
      console.warn("SSE connection error:", err);
    }
  }

  function addLogEntry(entry) {
    state.logs.push(entry);
    if (state.logs.length > state.maxLogs) {
      state.logs.shift();
    }

    updateLogCount();
    appendLogRow(entry);
  }

  function updateLogCount() {
    const headerCount = document.getElementById("headerLogCounterBadge");
    const drawerCount = document.getElementById("terminalDrawerLogCount");
    const text = `(${state.logs.length})`;
    if (headerCount) headerCount.textContent = text;
    if (drawerCount) drawerCount.textContent = `${state.logs.length} events`;
  }

  function formatLogHtml(log) {
    const style = TAG_COLORS[log.tag] || TAG_COLORS["SYS"];
    const levelColor = log.level === "ERROR" ? "var(--neon-pink)" : (log.level === "WARNING" ? "#f59e0b" : "#64748b");

    return `
      <div class="terminal-log-row" data-id="${esc(log.id || '')}">
        <span class="terminal-time">${esc(log.time || '')}</span>
        <span class="terminal-badge" style="background:${style.bg}; color:${style.color}; border:1px solid ${style.border};">
          ${esc(log.tag || 'SYS')}
        </span>
        <span class="terminal-logger" style="color:${levelColor};">[${esc(log.logger || 'core')}]</span>
        <span class="terminal-msg ${log.level === 'ERROR' ? 'err' : ''}">${esc(log.message || '')}</span>
      </div>
    `;
  }

  function appendLogRow(log) {
    const body = document.getElementById("terminalDrawerBody");
    if (!body) return;

    if (state.filterQuery) {
      const q = state.filterQuery.toLowerCase();
      const match = (log.message && log.message.toLowerCase().includes(q)) ||
                    (log.tag && log.tag.toLowerCase().includes(q)) ||
                    (log.logger && log.logger.toLowerCase().includes(q));
      if (!match) return;
    }

    body.insertAdjacentHTML("beforeend", formatLogHtml(log));

    if (state.autoScroll) {
      body.scrollTop = body.scrollHeight;
    }
  }

  function renderLogs() {
    const body = document.getElementById("terminalDrawerBody");
    if (!body) return;

    let filtered = state.logs;
    if (state.filterQuery) {
      const q = state.filterQuery.toLowerCase();
      filtered = filtered.filter(l =>
        (l.message && l.message.toLowerCase().includes(q)) ||
        (l.tag && l.tag.toLowerCase().includes(q)) ||
        (l.logger && l.logger.toLowerCase().includes(q))
      );
    }

    body.innerHTML = filtered.map(formatLogHtml).join("");

    if (state.autoScroll) {
      body.scrollTop = body.scrollHeight;
    }
  }

  function filterLogs(query) {
    state.filterQuery = query || "";
    renderLogs();
  }

  function toggle() {
    const drawer = document.getElementById("terminalDrawer");
    const chevron = document.getElementById("terminalDrawerChevron");
    if (!drawer) return;

    state.isOpen = !state.isOpen;
    drawer.classList.toggle("collapsed", !state.isOpen);

    if (chevron) {
      chevron.setAttribute("data-lucide", state.isOpen ? "chevron-down" : "chevron-up");
    }

    if (state.isOpen) {
      const body = document.getElementById("terminalDrawerBody");
      if (body) body.scrollTop = body.scrollHeight;
    }

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function clear() {
    state.logs = [];
    const body = document.getElementById("terminalDrawerBody");
    if (body) body.innerHTML = "";
    updateLogCount();
  }

  function copyAll() {
    if (state.logs.length === 0) {
      alert("No logs to copy.");
      return;
    }

    const plain = state.logs.map(l => `[${l.time}] [${l.tag}] [${l.logger}] ${l.message}`).join("\n");
    if (navigator.clipboard) {
      navigator.clipboard.writeText(plain).then(() => {
        alert("Copied all server telemetry logs to clipboard!");
      });
    } else {
      const el = document.createElement("textarea");
      el.value = plain;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      alert("Copied all server telemetry logs to clipboard!");
    }
  }

  // Global exposure
  window.TerminalDrawer = {
    init: init,
    toggle: toggle,
    filterLogs: filterLogs,
    clear: clear,
    copyAll: copyAll
  };

  document.addEventListener("DOMContentLoaded", () => {
    init();
  });

})(window);
