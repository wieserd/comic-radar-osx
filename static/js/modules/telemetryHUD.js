/**
 * Comic Radar OS - Multi-Channel Radiating Telemetry Beacon HUD
 * Coordinates the sequential radiating light sweep across scanning channels:
 * Amazon Catalog, Goodreads Reviews, Reddit Sentiment, Creator/Imprint DB, and Unit Economics.
 */

(function (window) {
  "use strict";

  let scanTimers = [];

  function setNodeState(nodeId, state, statusText) {
    const node = document.getElementById(nodeId);
    if (!node) return;

    const statusEl = node.querySelector(".beacon-status");

    node.classList.remove("scanning", "scanned");
    if (state === "scanning") {
      node.classList.add("scanning");
    } else if (state === "scanned") {
      node.classList.add("scanned");
    }

    if (statusEl && statusText) {
      statusEl.textContent = statusText;
    }
  }

  function resetTelemetryHUD() {
    scanTimers.forEach(t => clearTimeout(t));
    scanTimers = [];

    const nodes = [
      { id: "beacon-amazon", text: "READY" },
      { id: "beacon-goodreads", text: "READY" },
      { id: "beacon-reddit", text: "READY" },
      { id: "beacon-creator", text: "READY" },
      { id: "beacon-economics", text: "READY" }
    ];

    nodes.forEach(n => {
      const el = document.getElementById(n.id);
      if (el) {
        el.classList.remove("scanning", "scanned");
        const statusEl = el.querySelector(".beacon-status");
        if (statusEl) statusEl.textContent = n.text;
      }
    });
  }

  function startTelemetrySweep(asin) {
    resetTelemetryHUD();

    // 1. Channel 1: Amazon Catalog & BSR (0ms)
    setNodeState("beacon-amazon", "scanning", "SCANNING...");

    // 2. Channel 2: Goodreads Reviews & Trope Shelves (350ms)
    scanTimers.push(setTimeout(() => {
      setNodeState("beacon-amazon", "scanned", "SCANNED ✓");
      setNodeState("beacon-goodreads", "scanning", "SCANNING...");
    }, 350));

    // 3. Channel 3: Reddit Community Sentiment & Threads (750ms)
    scanTimers.push(setTimeout(() => {
      setNodeState("beacon-goodreads", "scanned", "EXTRACTED ✓");
      setNodeState("beacon-reddit", "scanning", "MINING...");
    }, 750));

    // 4. Channel 4: Creator Duo & Imprint Dossier (1150ms)
    scanTimers.push(setTimeout(() => {
      setNodeState("beacon-reddit", "scanned", "MINED ✓");
      setNodeState("beacon-creator", "scanning", "MATCHING...");
    }, 1150));

    // 5. Channel 5: Unit Economics & Royalty Matrix (1500ms)
    scanTimers.push(setTimeout(() => {
      setNodeState("beacon-creator", "scanned", "IDENTIFIED ✓");
      setNodeState("beacon-economics", "scanning", "CALCULATING...");
    }, 1500));
  }

  function finishTelemetrySweep(isSuccess) {
    scanTimers.forEach(t => clearTimeout(t));
    scanTimers = [];

    if (isSuccess) {
      setNodeState("beacon-amazon", "scanned", "SCANNED ✓");
      setNodeState("beacon-goodreads", "scanned", "EXTRACTED ✓");
      setNodeState("beacon-reddit", "scanned", "MINED ✓");
      setNodeState("beacon-creator", "scanned", "IDENTIFIED ✓");
      setNodeState("beacon-economics", "scanned", "COMPUTED ✓");
    } else {
      const nodes = ["beacon-amazon", "beacon-goodreads", "beacon-reddit", "beacon-creator", "beacon-economics"];
      nodes.forEach(id => {
        const el = document.getElementById(id);
        if (el && el.classList.contains("scanning")) {
          el.classList.remove("scanning");
          const statusEl = el.querySelector(".beacon-status");
          if (statusEl) statusEl.textContent = "ABORTED";
        }
      });
    }

    if (window.lucide && typeof lucide.createIcons === "function") {
      lucide.createIcons();
    }
  }

  // Global exposure
  window.TelemetryHUD = {
    startSweep: startTelemetrySweep,
    finishSweep: finishTelemetrySweep,
    reset: resetTelemetryHUD
  };

})(window);
