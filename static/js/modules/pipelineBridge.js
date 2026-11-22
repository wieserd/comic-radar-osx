/**
 * Comic Radar OS - Cross-Stage Pipeline Bridge (static/js/modules/pipelineBridge.js)
 * Implements Phase 3 of the COMIC OS Publishing Operating System Restructure.
 * Provides 1-click seamless handoffs connecting the first five pipeline stages:
 * Stage 01 (Market Intelligence) ➔ Stage 02 (Opportunity & Ideation) ➔
 * Stage 03 (Concept Development) ➔ Stage 04 (Validation & Strategy) ➔
 * Stage 05 (Canonical Series Development).
 */
window.PipelineBridge = (function () {

  function getActiveSlug() {
    return localStorage.getItem("comic_radar_active_project_slug") || "rewrite-the-gallows";
  }

  function setActiveSlug(slug) {
    if (slug) {
      localStorage.setItem("comic_radar_active_project_slug", slug);
    }
  }

  function notifyUser(msg, type = "success") {
    if (typeof showAppToast === "function") {
      showAppToast(msg, type);
    } else if (typeof window.showToast === "function") {
      window.showToast(msg, type);
    } else {
      console.log(`[PipelineBridge ${type}]`, msg);
    }
  }

  function navigateToView(viewId, breadcrumb) {
    if (typeof switchView === "function") {
      switchView(viewId, breadcrumb);
    } else {
      const nav = document.querySelector(`[data-view="${viewId}"]`);
      if (nav) nav.click();
    }
  }

  // =========================================================================
  // HANDOFF 1: Stage 01 Market Intelligence ➔ Stage 02 Opportunity & Ideation
  // =========================================================================
  async function promoteOpportunityToIdeation(asin, headline, message, genre = "Manga / Graphic Novel") {
    const slug = getActiveSlug();
    const title = headline || (asin ? `Opportunity ASIN ${asin}` : "Market Surge Opportunity");
    const workingTitle = prompt("Enter a Working Title for this Stage 02 Concept Candidate:", `Project: ${title.slice(0, 32)}`);
    if (workingTitle === null) return; // User cancelled

    try {
      notifyUser("Promoting Market Opportunity to Stage 02 Ideation...", "info");
      const res = await fetch("/api/pipeline/promote/opportunity-to-ideation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_slug: slug,
          opportunity_title: title,
          asin: asin || "",
          genre: genre || "Fantasy",
          niche_gap: message || "Underserved commercial market gap",
          target_audience: "Manga & Graphic Novel Readership",
          suggested_working_title: workingTitle.trim() || title,
          suggested_hook: message ? message.slice(0, 100) : "High-velocity market differentiation"
        })
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || data.error || "Failed to promote opportunity");
      }

      notifyUser(`✓ Market Opportunity Promoted to Stage 02 Candidate: "${data.candidate?.working_title || workingTitle}"!`, "success");

      // Refresh pipeline tracker
      if (window.PipelineManager?.loadActiveProjectPipeline) {
        window.PipelineManager.loadActiveProjectPipeline(slug);
      }

      // Navigate to Stage 02 (Concept Blueprints & Idea Vault)
      setTimeout(() => {
        navigateToView("view-concept-blueprints", "Opportunity & Ideation > Concept Blueprints & Idea Vault");
      }, 400);

    } catch (err) {
      console.error("[PipelineBridge] promoteOpportunityToIdeation error:", err);
      notifyUser("Failed to promote opportunity: " + err.message, "error");
    }
  }

  // =========================================================================
  // HANDOFF 2: Stage 02 Opportunity & Ideation ➔ Stage 03 Concept Development
  // =========================================================================
  async function promoteCandidateToConceptDev(candidateId, projectSlug) {
    const slug = projectSlug || getActiveSlug();
    if (!candidateId) {
      notifyUser("No candidate selected for promotion.", "error");
      return;
    }

    try {
      notifyUser("Promoting Concept Candidate to Stage 03 Concept Development...", "info");
      const res = await fetch("/api/pipeline/promote/candidate-to-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate_id: candidateId,
          project_slug: slug
        })
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || data.error || "Failed to promote candidate");
      }

      const cand = data.candidate || {};
      notifyUser(`✓ Candidate "${cand.working_title || 'Selected Concept'}" Promoted to Stage 03!`, "success");

      // Seed title into Manga Genre Profile if present
      const titleInput = document.getElementById("mangaProfileWorkingTitle");
      if (titleInput && cand.working_title) {
        titleInput.value = cand.working_title;
      }
      const notesInput = document.getElementById("mangaProfileUserNotes");
      if (notesInput && (cand.premise || cand.core_hook)) {
        notesInput.value = `Premise: ${cand.premise || ''}\nCore Hook: ${cand.core_hook || ''}\nDifferentiation: ${cand.differentiation || ''}`;
      }

      // Refresh pipeline tracker
      if (window.PipelineManager?.loadActiveProjectPipeline) {
        window.PipelineManager.loadActiveProjectPipeline(slug);
      }

      // Navigate to Stage 03 (Manga Genre Profile)
      setTimeout(() => {
        navigateToView("view-manga-profile", "Concept Development > Manga Genre Profile");
      }, 400);

    } catch (err) {
      console.error("[PipelineBridge] promoteCandidateToConceptDev error:", err);
      notifyUser("Failed to promote candidate: " + err.message, "error");
    }
  }

  // =========================================================================
  // HANDOFF 3: Stage 03 Concept Development ➔ Stage 04 Validation & Strategy
  // =========================================================================
  async function promoteConceptToValidation(conceptDossier, projectSlug) {
    const slug = projectSlug || getActiveSlug();
    const dossier = conceptDossier || {};
    const title = dossier.title || dossier.working_title || "New Series Concept";

    try {
      notifyUser("Submitting 14-Section Concept Dossier for Validation & Strategy...", "info");
      const res = await fetch("/api/pipeline/promote/concept-to-validation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_slug: slug,
          concept_dossier: dossier,
          action_note: `Promoted Concept Brief for '${title}' to Stage 04 Validation`
        })
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || data.error || "Failed to promote concept");
      }

      notifyUser(`✓ Concept Dossier "${title}" Promoted to Stage 04 Validation & Strategy!`, "success");

      // Prepopulate Comic Strategy ASIN or Title if strategy view has input
      const strategyInput = document.getElementById("strategyAsinInput");
      if (strategyInput && dossier.comp_asin) {
        strategyInput.value = dossier.comp_asin;
      }

      // Refresh pipeline tracker
      if (window.PipelineManager?.loadActiveProjectPipeline) {
        window.PipelineManager.loadActiveProjectPipeline(slug);
      }

      // Navigate to Stage 04 (Complete Comic Strategy)
      setTimeout(() => {
        navigateToView("view-comic-strategy", "Validation & Strategy > Complete Comic Strategy");
      }, 400);

    } catch (err) {
      console.error("[PipelineBridge] promoteConceptToValidation error:", err);
      notifyUser("Failed to promote concept to validation: " + err.message, "error");
    }
  }

  // =========================================================================
  // HANDOFF 4 & 5: Stage 04 Validation ➔ Stage 05 Canonical Series Development
  // Commercial Greenlight Approval Signoff
  // =========================================================================
  async function approveCommercialGreenlight(projectSlug, decision = "Approved", rationale = "", strategyData = null) {
    const slug = projectSlug || getActiveSlug();
    const strat = strategyData || window.currentComicStrategy || {};
    const m = strat.metadata || {};
    const n = strat.pillar_narrative || {};
    const e = strat.pillar_economics || {};
    const p = strat.pillar_production || {};

    const decisionRationale = rationale || prompt(
      `Commercial Greenlight Decision [${decision}]:\nEnter editorial rationale or risk justification:`,
      decision === "Approved" ? "Commercial economics, unit margins, and reader corridor verified." : "Requires narrative refinement."
    );
    if (decisionRationale === null) return; // User cancelled

    try {
      notifyUser(`Recording Commercial Greenlight Decision: ${decision}...`, "info");

      const conceptDossier = {
        title: m.comp_title ? `${m.comp_title} (Original Series)` : slug.replace(/-/g, " ").toUpperCase(),
        working_title: m.comp_title || slug,
        logline: n.logline || "An epic serialized high-concept comic narrative.",
        premise: n.premise || n.logline || "Full commercial premise engineered for high engagement.",
        setting: n.setting || "Master narrative world with authentic conflict.",
        conflict: n.core_conflict || "Heroine vs systemic adversarial power.",
        themes: [
          { title: "Honor & Survival", desc: "Core thematic anchor" },
          { title: "Defying Destiny", desc: "Secondary thematic resonance" }
        ],
        demographics: {
          target_demographic: n.target_audience || "Manga & Comic Readership (16-35)",
          tone_corridor: "High-Engagement Dramatic",
          primary_platforms: "Amazon KDP & Webtoon"
        },
        tropes: n.tropes || ["Orthogonal World", "Strategic Reversal"],
        format_profile: {
          format: `${p.trim_size || '5" x 7.5" Paperback'} • ${p.page_count || '192 Pages'}`,
          target_audience: n.target_audience || "Commercial High-Velocity Readership"
        },
        buyer_psychology: {
          why_it_sells: `Retail price of ${e.list_price || '$12.99'} delivers optimal margin at ${e.net_royalty || '$4.50'} royalty per copy.`,
          cliche_trap: "Avoid generic tropes; emphasize emotional sincerity and high agency.",
          niche_craving: "Satisfies high reader appetite for distinct subgenre positioning."
        }
      };

      const res = await fetch("/api/pipeline/promote/commercial-greenlight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_slug: slug,
          decision: decision,
          decision_rationale: decisionRationale,
          approved_by: "Editorial Publishing Board",
          concept_dossier: conceptDossier,
          strategy_pillars: strat,
          financial_model: {
            list_price: e.list_price || "$12.99",
            net_royalty: e.net_royalty || "$4.50",
            print_cost: e.print_cost || "$3.85",
            margin_pct: e.margin_pct || "35%",
            monthly_velocity_target: 60
          },
          risk_register: [
            { risk: "Competitor release collision", mitigation: "Launch in identified 60-day calendar gap", severity: "Low" },
            { risk: "Art production turnaround", mitigation: "Standardized 300 DPI halftones & modular backgrounds", severity: "Medium" }
          ]
        })
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || data.error || "Failed to record greenlight");
      }

      if (decision === "Approved") {
        setActiveSlug(slug);
        notifyUser("🚀 Commercial Greenlight Approved! Canonical Series Bible Initialized in Stage 05!", "success");

        // Refresh Series Bible UI if available
        if (window.SeriesBible) {
          if (typeof window.SeriesBible.fetchSavedBibles === "function") {
            await window.SeriesBible.fetchSavedBibles();
          }
          if (typeof window.SeriesBible.loadSelectedBible === "function") {
            await window.SeriesBible.loadSelectedBible(slug);
          }
        }

        // Refresh pipeline tracker
        if (window.PipelineManager?.loadActiveProjectPipeline) {
          window.PipelineManager.loadActiveProjectPipeline(slug);
        }

        // Navigate directly to Stage 05 Series Bible > Concept & Core
        setTimeout(() => {
          navigateToView("view-concept-dossier", "Series Development > Concept & Core");
        }, 500);

      } else if (decision === "Needs Revision") {
        notifyUser("Project returned to Concept Development for Revision.", "info");
        if (window.PipelineManager?.loadActiveProjectPipeline) {
          window.PipelineManager.loadActiveProjectPipeline(slug);
        }
        setTimeout(() => {
          navigateToView("view-manga-profile", "Concept Development > Manga Genre Profile");
        }, 500);
      } else {
        notifyUser(`Project status updated to ${decision}.`, "info");
        if (window.PipelineManager?.loadActiveProjectPipeline) {
          window.PipelineManager.loadActiveProjectPipeline(slug);
        }
      }

    } catch (err) {
      console.error("[PipelineBridge] approveCommercialGreenlight error:", err);
      notifyUser("Failed to record greenlight decision: " + err.message, "error");
    }
  }

  return {
    getActiveSlug,
    setActiveSlug,
    promoteOpportunityToIdeation,
    promoteCandidateToConceptDev,
    promoteConceptToValidation,
    approveCommercialGreenlight
  };

})();
