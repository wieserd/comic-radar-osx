/**
 * Comic Radar OS - ASIN Intelligence & Forensic Reverse-Engineering Lab Module
 * Refactored & Decomposed per ARCHITECTURE_STANDARDS.md into static/js/sections/asin-lab/:
 *   - cards/hero-summary.js
 *   - cards/why-it-sells.js
 *   - cards/kdp-unit-economics.js
 *   - cards/direct-comps.js
 *   - cards/strategic-vectors.js
 *   - index.js (Section Orchestrator)
 *
 * This module re-exports all identifiers to guarantee 100% backward compatibility.
 * All text strictly in English.
 */

// If cards are already loaded, ensure window hooks are active:
if (typeof window.initAsinAnalyzer !== "function" && typeof initAsinAnalyzer === "function") {
  window.initAsinAnalyzer = initAsinAnalyzer;
}
if (typeof window.renderAsinResults !== "function" && typeof renderAsinResults === "function") {
  window.renderAsinResults = renderAsinResults;
}
if (typeof window.loadTopAsinsLaunchpad !== "function" && typeof loadTopAsinsLaunchpad === "function") {
  window.loadTopAsinsLaunchpad = loadTopAsinsLaunchpad;
}
if (typeof window.switchLaunchpadGroup !== "function" && typeof switchLaunchpadGroup === "function") {
  window.switchLaunchpadGroup = switchLaunchpadGroup;
}
if (typeof window.selectLaunchpadAsin !== "function" && typeof selectLaunchpadAsin === "function") {
  window.selectLaunchpadAsin = selectLaunchpadAsin;
}
if (typeof window.inspectSiblingVolume !== "function" && typeof inspectSiblingVolume === "function") {
  window.inspectSiblingVolume = inspectSiblingVolume;
}
if (typeof window.saveCurrentAsinSnapshot !== "function" && typeof saveCurrentAsinSnapshot === "function") {
  window.saveCurrentAsinSnapshot = saveCurrentAsinSnapshot;
}
if (typeof window.launchComicStrategyForAsin !== "function" && typeof launchComicStrategyForAsin === "function") {
  window.launchComicStrategyForAsin = launchComicStrategyForAsin;
}
if (typeof window.generateConceptFromAsin !== "function" && typeof generateConceptFromAsin === "function") {
  window.generateConceptFromAsin = generateConceptFromAsin;
}
if (typeof window.copyText !== "function" && typeof copyText === "function") {
  window.copyText = copyText;
}
