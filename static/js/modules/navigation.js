/**
 * Comic Radar OS - Modern Navigation, Category Hover Flyouts & Routing Engine
 */

// ----------------- SIDEBAR TOGGLE & HOVER FLYOUTS -----------------
function initSidebar() {
  const sidebar = document.getElementById("appSidebar");
  const toggleBtn = document.getElementById("sidebarToggleBtn");

  const updateToggleIcon = (collapsed) => {
    if (!toggleBtn) return;
    toggleBtn.innerHTML = collapsed
      ? '<i data-lucide="panel-left-open" style="width: 15px; height: 15px;"></i>'
      : '<i data-lucide="panel-left-close" style="width: 15px; height: 15px;"></i>';
    if (typeof refreshIcons === "function") refreshIcons();
  };

  // Restore saved collapse state
  const isCollapsed = localStorage.getItem("comic_radar_sidebar_collapsed") === "true";
  if (isCollapsed && sidebar) {
    sidebar.classList.add("collapsed");
    updateToggleIcon(true);
  } else {
    updateToggleIcon(false);
  }

  let currentHoveredCategory = null;
  const categoryItems = document.querySelectorAll(".nav-category-item");

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener("click", () => {
      sidebar.classList.toggle("collapsed");
      const nowCollapsed = sidebar.classList.contains("collapsed");
      updateToggleIcon(nowCollapsed);
      localStorage.setItem("comic_radar_sidebar_collapsed", nowCollapsed);

      // Smoothly re-position during collapse/expand transition
      const start = performance.now();
      function step() {
        const active = currentHoveredCategory || document.querySelector(".nav-category-item.pinned-open");
        if (active) {
          const flyout = active.querySelector(".nav-submenu-flyout");
          if (flyout) positionFlyout(active, flyout);
        }
        if (performance.now() - start < 320) {
          requestAnimationFrame(step);
        } else {
          categoryItems.forEach(item => {
            const flyout = item.querySelector(".nav-submenu-flyout");
            if (flyout) positionFlyout(item, flyout);
          });
        }
      }
      requestAnimationFrame(step);
    });
  }

  // Smart viewport collision detection and fixed coordinates for hover flyouts
  categoryItems.forEach(item => {
    const flyout = item.querySelector(".nav-submenu-flyout");
    if (flyout) {
      positionFlyout(item, flyout);
    }
    item.addEventListener("mouseenter", () => {
      currentHoveredCategory = item;
      const flyout = item.querySelector(".nav-submenu-flyout");
      if (flyout) {
        positionFlyout(item, flyout);
      }
    });
    item.addEventListener("mouseleave", () => {
      if (currentHoveredCategory === item) {
        currentHoveredCategory = null;
      }
    });
  });

  // Keep pinned/hovered flyouts accurately aligned on sidebar scroll
  const sidebarNav = document.querySelector(".sidebar-nav");
  if (sidebarNav) {
    sidebarNav.addEventListener("scroll", () => {
      const activeOrHovered = currentHoveredCategory || document.querySelector(".nav-category-item.pinned-open");
      if (activeOrHovered) {
        const flyout = activeOrHovered.querySelector(".nav-submenu-flyout");
        if (flyout) positionFlyout(activeOrHovered, flyout);
      }
    }, { passive: true });
  }

  // Reposition on window resize
  window.addEventListener("resize", () => {
    const active = currentHoveredCategory || document.querySelector(".nav-category-item.pinned-open");
    if (active) {
      const flyout = active.querySelector(".nav-submenu-flyout");
      if (flyout) positionFlyout(active, flyout);
    }
  }, { passive: true });

  // Close pinned flyouts when clicking anywhere outside the sidebar
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-category-item") && !e.target.closest(".nav-submenu-flyout")) {
      document.querySelectorAll(".nav-category-item.pinned-open").forEach(item => {
        item.classList.remove("pinned-open");
      });
    }
  });
}

// ----------------- FLYOUT DYNAMIC POSITIONING -----------------
function positionFlyout(item, flyout) {
  if (!item || !flyout) return;
  const sidebar = document.getElementById("appSidebar");
  const sidebarRect = sidebar ? sidebar.getBoundingClientRect() : { right: 260 };
  const itemRect = item.getBoundingClientRect();
  const flyoutHeight = flyout.offsetHeight || 320;

  // Check if item is scrolled out of the visible nav area
  const sidebarNav = document.querySelector(".sidebar-nav");
  if (sidebarNav) {
    const navRect = sidebarNav.getBoundingClientRect();
    if (itemRect.bottom < navRect.top + 8 || itemRect.top > navRect.bottom - 8) {
      flyout.style.opacity = "0";
      flyout.style.pointerEvents = "none";
      return;
    } else {
      flyout.style.opacity = "";
      flyout.style.pointerEvents = "";
    }
  }

  let top = itemRect.top;
  if (top + flyoutHeight > window.innerHeight - 15) {
    top = Math.max(10, window.innerHeight - flyoutHeight - 15);
  }
  flyout.style.top = `${Math.round(top)}px`;
  flyout.style.left = `${Math.round(sidebarRect.right + 8)}px`;
}

// ----------------- CATEGORY DIRECT CLICK / TOGGLE -----------------
function openCategoryPrimary(catId) {
  const cat = document.getElementById(catId);
  if (!cat) return;

  const isAlreadyPinned = cat.classList.contains("pinned-open");

  // Close all other pinned categories
  document.querySelectorAll(".nav-category-item").forEach(item => {
    if (item !== cat) item.classList.remove("pinned-open");
  });

  // Toggle pinned-open state
  if (isAlreadyPinned) {
    cat.classList.remove("pinned-open");
  } else {
    cat.classList.add("pinned-open");
    const flyout = cat.querySelector(".nav-submenu-flyout");
    if (flyout) {
      positionFlyout(cat, flyout);
    }
  }
}

// ----------------- ACTIVE CATEGORY INDICATOR -----------------
function updateActiveCategoryHighlight() {
  const activeLink = document.querySelector(".flyout-link.active, .nav-link.active");
  document.querySelectorAll(".nav-category-item").forEach(cat => cat.classList.remove("active-category"));
  if (activeLink) {
    const parentCat = activeLink.closest(".nav-category-item");
    if (parentCat) {
      parentCat.classList.add("active-category");
    }
  }
}

// Backwards-compatible dummy
function toggleNavGroup(groupId) {
  openCategoryPrimary(groupId);
}

// ----------------- VIEW ROUTING ENGINE -----------------
const DEFAULT_STARTUP_VIEW = "view-standby";

// ----------------- PIPELINE STAGE CONTROLLER -----------------
const STAGE_VIEW_MAP = {
  // 01 Market Research
  "view-asin-lab": "market",
  "view-forensic-snapshots": "market",
  "view-telemetry-distiller": "market",
  "view-creator-dossier": "market",
  "view-publisher-dossier": "market",
  "view-publisher-share": "market",
  "view-opportunity-inbox": "market",
  "view-movers-shakers": "market",
  "view-industry-wire": "market",
  "view-industry-news": "market",
  "view-scheduled-reports": "market",
  "view-genre-research": "market",
  "view-category-deepdives": "market",
  "view-competitor-calendar": "market",
  "view-international-markets": "market",
  "view-concept-blueprints": "market",

  // 02 Series Bible
  "view-concept-dossier": "bible",
  "view-manga-profile": "bible",
  "view-comic-strategy": "bible",
  "view-character-bible": "bible",
  "view-character-relationships": "bible",
  "view-visual-direction": "bible",
  "view-worldbuilding-atlas": "bible",
  "view-political-system": "bible",
  "view-magic-system": "bible",

  // 03 Story & Script
  "view-story-structure": "story",
  "view-season-arcs": "story",
  "view-chapter-outline": "story",
  "view-issue-pacing": "story",
  "view-romance-progression": "story",

  // 04 Art & Production
  "view-creative-assets-live": "art",
  "view-creative-assets-python": "art",
  "view-creative-assets-custom-svg": "art",
  "view-creative-assets-search": "art",
  "view-creative-assets-backgrounds": "art",
  "view-storyboard-planner": "art",
  "view-production-checklist": "art",

  // 05 Publishing & Sales
  "view-kdp-profit-matrix": "publishing",
  "view-spine-calculator": "publishing",
  "view-batch-cost-simulator": "publishing",
  "view-kickstarter-funnel": "publishing",
  "view-kdp-seo-lab": "publishing",
  "view-my-asin-tracker": "publishing",
  "view-hypothesis-lab": "publishing"
};

const STAGE_PRIMARY_VIEWS = {
  market: { view: "view-asin-lab", crumb: "Market Research > Comic Intelligence" },
  bible: { view: "view-concept-dossier", crumb: "Series Bible > Concept & Core" },
  story: { view: "view-story-structure", crumb: "Story & Script > Story Structure" },
  art: { view: "view-creative-assets-live", crumb: "Art & Production > Live Screentones" },
  publishing: { view: "view-kdp-profit-matrix", crumb: "Publishing & Sales > KDP Profit Matrix" }
};

let currentPipelineStage = "market";

function setPipelineStage(stageKey, autoSwitchView = true) {
  if (!stageKey || !STAGE_PRIMARY_VIEWS[stageKey]) stageKey = "market";
  currentPipelineStage = stageKey;

  // 1. Update header stage button styles
  document.querySelectorAll(".pipeline-stage-btn").forEach(btn => {
    btn.classList.toggle("active", btn.id === `stage-nav-${stageKey}`);
  });

  // 2. Show only the corresponding stage group in the sidebar
  document.querySelectorAll(".sidebar-stage-group").forEach(group => {
    const isTarget = group.getAttribute("data-stage") === stageKey;
    group.style.display = isTarget ? "block" : "none";
  });

  // 3. Re-position flyouts for visible categories
  requestAnimationFrame(() => {
    document.querySelectorAll(`.sidebar-stage-group[data-stage='${stageKey}'] .nav-category-item`).forEach(item => {
      const flyout = item.querySelector(".nav-submenu-flyout");
      if (flyout) positionFlyout(item, flyout);
    });
  });

  // 4. Optionally switch view if current view is not in this stage
  if (autoSwitchView) {
    const curActivePanel = document.querySelector(".view-panel.active");
    const curViewId = curActivePanel ? curActivePanel.id : null;
    const mappedStage = curViewId ? STAGE_VIEW_MAP[curViewId] : null;

    if (mappedStage !== stageKey) {
      const target = STAGE_PRIMARY_VIEWS[stageKey];
      if (target) {
        switchView(target.view, target.crumb);
      }
    }
  }

  // 5. Gamification Stage Tracking
  try {
    const visited = JSON.parse(localStorage.getItem("comic_visited_stages") || "[]");
    if (!visited.includes(stageKey)) {
      visited.push(stageKey);
      localStorage.setItem("comic_visited_stages", JSON.stringify(visited));
      if (window.GamificationEngine) {
        window.GamificationEngine.awardXP(25, `Stage Visited: ${stageKey.toUpperCase()}`);
        if (visited.length >= 5) {
          window.GamificationEngine.unlockAchievement("PIPELINE_FLOW");
        }
      }
    }
  } catch (e) {}

  if (typeof refreshIcons === "function") refreshIcons();
}

function enterStandbyMode() {
  document.body.setAttribute("data-mode", "standby");
  document.body.classList.add("standby-mode");
  sessionStorage.removeItem("comic_radar_project_opened");
  localStorage.removeItem("comic_radar_active_project_slug");
  const sidebar = document.getElementById("appSidebar");
  const pipelineNav = document.getElementById("headerPipelineNav");
  const projectPill = document.getElementById("headerActiveProjectPill");
  const mainWrapper = document.querySelector(".main-wrapper");
  if (sidebar) sidebar.style.display = "none";
  if (pipelineNav) pipelineNav.style.display = "none";
  if (projectPill) projectPill.style.display = "none";
  if (mainWrapper) mainWrapper.style.marginLeft = "0";
  if (window.SeriesBible && typeof window.SeriesBible.clearActiveBible === "function") {
    window.SeriesBible.clearActiveBible();
  }
  if (window.ProjectManager && typeof window.ProjectManager.updateHeaderActiveProject === "function") {
    window.ProjectManager.updateHeaderActiveProject();
  }
  switchView("view-standby", "System Ready • Standby");
  if (window.ProjectManager?.renderStandbyRecentProjects) {
    window.ProjectManager.renderStandbyRecentProjects();
  }
}

function exitStandbyMode(initialStage = "market") {
  document.body.setAttribute("data-mode", "project-active");
  document.body.classList.remove("standby-mode");
  sessionStorage.setItem("comic_radar_project_opened", "true");
  const sidebar = document.getElementById("appSidebar");
  const pipelineNav = document.getElementById("headerPipelineNav");
  const projectPill = document.getElementById("headerActiveProjectPill");
  const mainWrapper = document.querySelector(".main-wrapper");
  if (sidebar) sidebar.style.display = "";
  if (pipelineNav) pipelineNav.style.display = "";
  if (projectPill) projectPill.style.display = "";
  if (mainWrapper) mainWrapper.style.marginLeft = "";
  setPipelineStage(initialStage, true);
  if (typeof refreshIcons === "function") refreshIcons();
}

function switchView(targetViewId, crumb = null) {
  const navLinks = document.querySelectorAll(".nav-link");
  const breadcrumbPath = document.getElementById("breadcrumbPath");
  const sidebar = document.getElementById("appSidebar");
  const pipelineNav = document.getElementById("headerPipelineNav");
  const projectPill = document.getElementById("headerActiveProjectPill");
  const mainWrapper = document.querySelector(".main-wrapper");

  if (targetViewId === "view-standby") {
    crumb = crumb || "System Ready • Standby";
    navLinks.forEach(l => l.classList.remove("active"));
    document.body.setAttribute("data-mode", "standby");
    document.body.classList.add("standby-mode");
    sessionStorage.removeItem("comic_radar_project_opened");
    if (sidebar) sidebar.style.display = "none";
    if (pipelineNav) pipelineNav.style.display = "none";
    if (projectPill) projectPill.style.display = "none";
    if (mainWrapper) mainWrapper.style.marginLeft = "0";
  } else {
    document.body.setAttribute("data-mode", "project-active");
    document.body.classList.remove("standby-mode");
    sessionStorage.setItem("comic_radar_project_opened", "true");
    if (sidebar) sidebar.style.display = "";
    if (pipelineNav) pipelineNav.style.display = "";
    if (projectPill) projectPill.style.display = "";
    if (mainWrapper) mainWrapper.style.marginLeft = "";

    // Auto-sync pipeline stage if the view belongs to a specific stage
    const mappedStage = STAGE_VIEW_MAP[targetViewId] || "market";
    if (mappedStage !== currentPipelineStage) {
      setPipelineStage(mappedStage, false);
    }

    // Update active nav link
    navLinks.forEach(l => {
      if (l.getAttribute("data-view") === targetViewId) {
        l.classList.add("active");
        if (!crumb) {
          crumb = l.getAttribute("data-breadcrumb");
        }
      } else {
        l.classList.remove("active");
      }
    });
  }

  // Unpin all category flyouts on link selection
  document.querySelectorAll(".nav-category-item.pinned-open").forEach(item => {
    item.classList.remove("pinned-open");
  });

  // Update parent category highlighting
  updateActiveCategoryHighlight();

  // Switch active view panel
  document.querySelectorAll(".view-panel").forEach(panel => panel.classList.remove("active"));
  const targetPanel = document.getElementById(targetViewId);
  if (targetPanel) {
    targetPanel.classList.add("active");
  }

  // Update breadcrumbs
  if (breadcrumbPath && crumb) {
    breadcrumbPath.innerText = crumb;
  }

  if (typeof refreshIcons === "function") {
    refreshIcons();
  }

  // Refresh dynamic content if specific view
  if (targetViewId === "view-movers-shakers" && typeof initMoversShakers === "function") {
    initMoversShakers();
  } else if (targetViewId === "view-visual-cover-vault" && typeof renderCoverVault === "function") {
    renderCoverVault();
  } else if (targetViewId === "view-kdp-seo-lab") {
    if (window.PublishingManager?.initPublishingView) {
      window.PublishingManager.initPublishingView();
    } else if (typeof renderSeoLab === "function") {
      renderSeoLab();
    }
  } else if (targetViewId === "view-creator-dossier") {
    if (typeof initCreatorsModule === "function") initCreatorsModule();
    else if (typeof loadCreatorsRadar === "function") loadCreatorsRadar();
  } else if (targetViewId === "view-my-asin-tracker" && typeof loadMyReleasesHub === "function") {
    loadMyReleasesHub();
  } else if (targetViewId === "view-forensic-snapshots" && typeof loadForensicSnapshotsHub === "function") {
    loadForensicSnapshotsHub();
  } else if (targetViewId === "view-hypothesis-lab" && typeof initHypothesisLab === "function") {
    initHypothesisLab();
  } else if (targetViewId === "view-category-deepdives" && typeof initCategoryDeepdives === "function") {
    initCategoryDeepdives();
  } else if (targetViewId === "view-genre-research" && typeof initGenreResearch === "function") {
    initGenreResearch();
  } else if (targetViewId === "view-trope-dictionary" && typeof initTropeDictionary === "function") {
    initTropeDictionary();
  } else if (targetViewId === "view-concept-blueprints") {
    if (typeof switchBpView === "function") {
      switchBpView("vault");
    } else if (typeof loadVaultBlueprints === "function") {
      loadVaultBlueprints();
    }
    document.getElementById(targetViewId)?.classList.add("active");
  } else if (targetViewId === "view-telemetry-distiller" && typeof initTelemetryDistiller === "function") {
    initTelemetryDistiller();
  } else if (targetViewId === "view-industry-news" && typeof initIndustryNews === "function") {
    initIndustryNews();
  } else if (targetViewId === "view-industry-wire") {
    if (window.IndustryWire?.loadWire) {
      window.IndustryWire.loadWire();
    } else if (window.ScaffoldViews?.renderIndustryWire) {
      window.ScaffoldViews.renderIndustryWire();
    }
    document.getElementById(targetViewId)?.classList.add("active");
  } else if (targetViewId === "view-publisher-dossier" || targetViewId === "view-publisher-dossiers") {
    if (typeof initPublishersModule === "function") initPublishersModule();
    else if (typeof loadPublishersRadar === "function") loadPublishersRadar();
  } else if (targetViewId === "view-batch-cost-simulator" && window.ScaffoldViews?.renderBatchCostSimulator) {
    window.ScaffoldViews.renderBatchCostSimulator();
    document.getElementById(targetViewId)?.classList.add("active");
  } else if (targetViewId === "view-issue-pacing" && window.ScaffoldViews?.renderIssuePacing) {
    window.ScaffoldViews.renderIssuePacing();
    document.getElementById(targetViewId)?.classList.add("active");
  } else if (targetViewId === "view-storyboard-planner") {
    if (window.StoryboardPlanner?.init) {
      window.StoryboardPlanner.init();
    }
    document.getElementById(targetViewId)?.classList.add("active");
  } else if (targetViewId === "view-production-checklist") {
    if (window.ProductionManager?.loadProductionDashboard) {
      window.ProductionManager.loadProductionDashboard();
    } else if (window.ScaffoldViews?.renderProductionChecklist) {
      window.ScaffoldViews.renderProductionChecklist();
    }
    document.getElementById(targetViewId)?.classList.add("active");
  } else if (targetViewId === "view-competitor-calendar" && window.DecisionViews?.loadCompetitorCalendar) {
    window.DecisionViews.loadCompetitorCalendar();
  } else if (targetViewId === "view-publisher-share") {
    if (window.PublisherShare?.loadMatrix) {
      window.PublisherShare.loadMatrix();
    } else if (window.DecisionViews?.loadPublisherShareMatrix) {
      window.DecisionViews.loadPublisherShareMatrix();
    }
  } else if (targetViewId === "view-international-markets" && window.DecisionViews?.loadInternationalFormats) {
    window.DecisionViews.loadInternationalFormats();
  } else if (targetViewId === "view-opportunity-inbox" && window.DecisionViews?.loadOpportunityInbox) {
    window.DecisionViews.loadOpportunityInbox();
  } else if (targetViewId === "view-scheduled-reports" && window.DecisionViews?.loadWeeklyReports) {
    window.DecisionViews.loadWeeklyReports();
  } else if ((targetViewId === "view-creative-assets-screentones" || targetViewId === "view-creative-assets-live") && window.ScreentoneLab?.loadCatalog) {
    window.ScreentoneLab.loadCatalog();
  } else if (targetViewId === "view-creative-assets-python" && window.ScreentonesPython?.initView) {
    window.ScreentonesPython.initView();
  } else if (targetViewId === "view-creative-assets-custom-svg" && window.ScreentonesCustomSvg?.initView) {
    window.ScreentonesCustomSvg.initView();
  } else if (targetViewId === "view-creative-assets-backgrounds" && window.MangaBackgrounds?.initView) {
    window.MangaBackgrounds.initView();
  } else if (targetViewId === "view-creative-assets-search" && window.ScreentoneSearch?.initView) {
    window.ScreentoneSearch.initView();
  } else if (targetViewId === "view-manga-profile" && window.MangaProfile?.initView) {
    window.MangaProfile.initView();
  }
}

function initViewRouting() {
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const targetViewId = link.getAttribute("data-view");
      const crumb = link.getAttribute("data-breadcrumb");
      switchView(targetViewId, crumb);
    });
  });

  // Always start on standby with no menu on launch unless project session explicitly active
  const wasProjectOpened = sessionStorage.getItem("comic_radar_project_opened") === "true";
  if (wasProjectOpened) {
    exitStandbyMode("market");
  } else {
    enterStandbyMode();
  }
}

// ----------------- VIEW 1 SUB-TABS -----------------
function initSubTabs() {
  const tabBtns = document.querySelectorAll(".tab-btn");
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach(tc => tc.classList.remove("active"));

      btn.classList.add("active");
      const targetId = btn.getAttribute("data-tab");
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.add("active");
      }
    });
  });
}

// ----------------- PUBLISHER INTELLIGENCE HUB (SCAFFOLD TAB SWITCHER) -----------------
function switchPubHubTab(tabName) {
  const tabDeep = document.getElementById("pubDeepDossierTab");
  const tabRadar = document.getElementById("pubBestsellerRadarTab");
  const btnDeep = document.getElementById("btnTabPubDeepDossier");
  const btnRadar = document.getElementById("btnTabPubBestsellerRadar");

  if (tabName === "deep_dossier") {
    if (tabDeep) tabDeep.style.display = "block";
    if (tabRadar) tabRadar.style.display = "none";
    if (btnDeep) btnDeep.classList.add("active-tab");
    if (btnRadar) btnRadar.classList.remove("active-tab");
  } else {
    if (tabDeep) tabDeep.style.display = "none";
    if (tabRadar) tabRadar.style.display = "block";
    if (btnDeep) btnDeep.classList.remove("active-tab");
    if (btnRadar) btnRadar.classList.add("active-tab");
  }
  if (typeof refreshIcons === "function") refreshIcons();
}

// ----------------- INTERACTIVE CARD SPOTLIGHT ENGINE -----------------
function spotlightCard(elementId, viewId = null, stageKey = null) {
  const isStandby = document.body.dataset.mode === "standby" || document.body.classList.contains("standby-mode");
  
  if (isStandby && viewId && viewId !== "view-standby") {
    const storedSlug = localStorage.getItem("comic_radar_active_project_slug");
    if (storedSlug && window.ProjectManager?.openProject) {
      window.ProjectManager.openProject(storedSlug, stageKey || STAGE_VIEW_MAP[viewId] || "market");
    } else {
      exitStandbyMode(stageKey || STAGE_VIEW_MAP[viewId] || "market");
    }
  } else if (stageKey && typeof setPipelineStage === "function") {
    setPipelineStage(stageKey, false);
  }

  if (viewId && typeof switchView === "function") {
    switchView(viewId);
  }

  setTimeout(() => {
    const el = document.getElementById(elementId) || document.querySelector(elementId);
    if (!el) return;

    // Remove any existing active spotlights
    document.querySelectorAll(".card-spotlight-active").forEach(card => card.classList.remove("card-spotlight-active"));

    // Smoothly center the element in viewport
    el.scrollIntoView({ behavior: "smooth", block: "center" });

    // Activate specular spotlight
    el.classList.add("card-spotlight-active");

    // Clean up after 3.8s
    setTimeout(() => {
      el.classList.remove("card-spotlight-active");
    }, 3800);
  }, 220);
}

// Global exposure
window.Navigation = window.Navigation || {};
window.Navigation.setPipelineStage = setPipelineStage;
window.Navigation.enterStandbyMode = enterStandbyMode;
window.Navigation.exitStandbyMode = exitStandbyMode;
window.Navigation.spotlightCard = spotlightCard;
window.setPipelineStage = setPipelineStage;
window.enterStandbyMode = enterStandbyMode;
window.exitStandbyMode = exitStandbyMode;
window.spotlightCard = spotlightCard;
window.initSidebar = initSidebar;
window.initViewRouting = initViewRouting;
window.switchView = switchView;
window.DEFAULT_STARTUP_VIEW = DEFAULT_STARTUP_VIEW;
window.initSubTabs = initSubTabs;
window.openCategoryPrimary = openCategoryPrimary;
window.updateActiveCategoryHighlight = updateActiveCategoryHighlight;
window.toggleNavGroup = toggleNavGroup;
window.switchPubHubTab = switchPubHubTab;
