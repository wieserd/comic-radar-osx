/**
 * Comic-OS - Desktop Viewport & Zoom Manager (zoomManager.js)
 * Manages responsive scaling, keyboard zoom shortcuts (Cmd/Ctrl +/-, 0),
 * trackpad gesture scaling, and persistent zoom settings.
 */
(function (window) {
  "use strict";

  const STORAGE_KEY = "comic_os_zoom";
  const DEFAULT_ZOOM = 0.85;
  const MIN_ZOOM = 0.55;
  const MAX_ZOOM = 1.40;
  const STEP = 0.05;

  const ZoomManager = {};

  function getSavedZoom() {
    try {
      const saved = parseFloat(localStorage.getItem(STORAGE_KEY));
      return isNaN(saved) ? DEFAULT_ZOOM : Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, saved));
    } catch (e) {
      return DEFAULT_ZOOM;
    }
  }

  function setZoom(val) {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(val * 100) / 100));
    document.documentElement.style.zoom = clamped;
    try {
      localStorage.setItem(STORAGE_KEY, clamped.toString());
    } catch (e) {}
    updateDisplay(clamped);
  }

  function updateDisplay(val) {
    const el = document.getElementById("headerZoomLevelDisplay");
    if (el) {
      el.textContent = Math.round(val * 100) + "%";
    }
  }

  function zoomIn() {
    const current = parseFloat(document.documentElement.style.zoom || getSavedZoom());
    setZoom(current + STEP);
  }

  function zoomOut() {
    const current = parseFloat(document.documentElement.style.zoom || getSavedZoom());
    setZoom(current - STEP);
  }

  function resetZoom() {
    setZoom(DEFAULT_ZOOM);
  }

  function init() {
    const current = getSavedZoom();
    setZoom(current);

    // Global keyboard shortcuts (Cmd/Ctrl +, -, 0)
    window.addEventListener("keydown", function (e) {
      if (e.metaKey || e.ctrlKey) {
        if (e.key === "=" || e.key === "+") {
          e.preventDefault();
          zoomIn();
        } else if (e.key === "-" || e.key === "_") {
          e.preventDefault();
          zoomOut();
        } else if (e.key === "0") {
          e.preventDefault();
          resetZoom();
        }
      }
    });

    // Trackpad Pinch / Ctrl-Wheel Zoom
    window.addEventListener(
      "wheel",
      function (e) {
        if (e.ctrlKey) {
          e.preventDefault();
          if (e.deltaY < 0) {
            zoomIn();
          } else if (e.deltaY > 0) {
            zoomOut();
          }
        }
      },
      { passive: false }
    );
  }

  ZoomManager.zoomIn = zoomIn;
  ZoomManager.zoomOut = zoomOut;
  ZoomManager.resetZoom = resetZoom;
  ZoomManager.setZoom = setZoom;
  ZoomManager.getSavedZoom = getSavedZoom;
  ZoomManager.init = init;

  window.ZoomManager = ZoomManager;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
