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

function switchView(targetViewId, crumb = null) {
  const navLinks = document.querySelectorAll(".nav-link");
  const breadcrumbPath = document.getElementById("breadcrumbPath");

  if (targetViewId === "view-standby") {
    crumb = crumb || "System Ready • Standby";
    navLinks.forEach(l => l.classList.remove("active"));
  } else {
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
  } else if (targetViewId === "view-kdp-seo-lab" && typeof renderSeoLab === "function") {
    renderSeoLab();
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
  } else if (targetViewId === "view-production-checklist" && window.ScaffoldViews?.renderProductionChecklist) {
    window.ScaffoldViews.renderProductionChecklist();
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

  // Always start neutral on launch
  switchView(DEFAULT_STARTUP_VIEW, "System Ready • Standby");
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

// Global exposure
window.initSidebar = initSidebar;
window.initViewRouting = initViewRouting;
window.switchView = switchView;
window.DEFAULT_STARTUP_VIEW = DEFAULT_STARTUP_VIEW;
window.initSubTabs = initSubTabs;
window.openCategoryPrimary = openCategoryPrimary;
window.updateActiveCategoryHighlight = updateActiveCategoryHighlight;
window.toggleNavGroup = toggleNavGroup;
window.switchPubHubTab = switchPubHubTab;
