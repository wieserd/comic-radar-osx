/**
 * Comic Radar OS - Concept Slot Machine & AI Super-Prompt Bridge
 * static/js/modules/conceptRandomizer.js
 *
 * Implements:
 * 1. 5-Reel Concept Slot Machine with Reel Locks (Genre, Protagonist, Catalyst, Trope, Format).
 * 2. Visual Spinning Animation with Chaos Level Scaling.
 * 3. 1-Click Synthesis & Save into Permanent Idea Vault (workspace.db).
 * 4. External AI Super-Prompt Bridge for ChatGPT / Claude / Gemini.
 * 5. Markdown-resistant AI JSON Parser & Batch Importer.
 */

(function (window) {
  "use strict";

  const REEL_DATA = {
    genres: [
      "Cyberpunk Megacity Neon Slums",
      "Dark Fantasy Living Dungeon",
      "Haunted Tokyo Coffee Roastery",
      "Victorian Gaslight Occult District",
      "Deep Sea Oceanic Research Rig",
      "Post-Apocalyptic Shinto Wasteland",
      "Celestial Orbital Dyson Colony",
      "Cursed Imperial Magic Academy",
      "Gothic Vampire Banking Syndicate",
      "Retro 1980s Neon Arcade Realm",
      "Solitary Floating Sky Archipelago",
      "Feudal Shadow Shogunate",
      "Interdimensional Monster Tavern",
      "Subterranean Magma Foundry",
      "Cyber-Noir Rain-Slicked Venice",
      "Sunken Sunless Trench Metropolis",
      "Astral Library of Forbidden Tomes",
      "Bio-Engineered Jungle Megastructure",
      "Clockwork Steam-Fortress City",
      "Liminal Train Station Between Realities"
    ],
    protagonists: [
      "Disillusioned Ex-Demon Lord trying to live peacefully",
      "Rogue Neural Hacker with the last analog human brain",
      "Shy Rune Blacksmith who secretly crafts god-tier weapons",
      "Cynical AI Forensic Investigator tracking synthetic souls",
      "Debt-Ridden Mech Salvager hunted by interstellar loan sharks",
      "Reincarnated Villainess determined to build a trade empire",
      "Monster Chef turning dungeon apex predators into delicacies",
      "Retired Legendary Assassin masquerading as a high school teacher",
      "Wandering Blind Cartographer mapping cursed shifting territories",
      "Exiled Holy Knight wielding forbidden demonic bloodcraft",
      "Street Urchin with the power to smell upcoming catastrophes",
      "Sarcastic Necromancer running an ethical detective agency",
      "Disgraced Alchemist inventing volatile energy drinks",
      "Underground Street Racer with bio-mechanical wheel implants",
      "Immortal Vagabond looking for a mortal worthy to inherit their power",
      "Bureaucratic Guild Clerk forced to clean up rookie hero disasters",
      "Shadow Puppeteer whose marionettes take on lives of their own",
      "Cosmic Smuggler whose ship is haunted by an ancient eldritch god",
      "Runaway Android seeking the composer of an extinct human song",
      "Time-Loop Courier delivering letters before accidents happen"
    ],
    catalysts: [
      "Inherits a bankrupt monster tavern on the brink of foreclosure",
      "Trapped in a 24-hour time loop with no reset button",
      "Unearths an antique mech with sentient pre-war AI",
      "Receives a cursed black tarot card counting down 30 days",
      "Accidentally swaps bodies with their greatest rival",
      "Contracts a trillion-credit debt with the shadowy Syndicate",
      "Breaks the seal of a forbidden grimoire containing a sealed empress",
      "Witnesses the emperor's secret execution of the high oracle",
      "Their neural implant begins broadcasting suppressed government secrets",
      "Swallows a glowing celestial seed to prevent a warlord from taking it",
      "Finds their own obituary in tomorrow's morning newspaper",
      "The dungeon elevator breaks, trapping them on the 99th floor",
      "Is mistakenly summoned as the supreme demon king of an enemy realm",
      "A dying courier thrusts a crying chimeric infant into their arms",
      "Their shadow detaches and begins committing high-profile burglaries",
      "Discovers that all magic is secretly powered by stolen human memories",
      "A rival guild frames them for the theft of the kingdom's sacred flame",
      "The planetary defense shield is sabotaged from the inside",
      "Finds a backdoor terminal into the cosmic administration mainframe",
      "Their legendary sword demands blood or it will eat their lifespan"
    ],
    tropes: [
      "Enemies-to-Lovers with lethal weapons drawn",
      "Fake Identity & Double Life under intense scrutiny",
      "Overpowered Protagonist pretending to be dead broke & lazy",
      "Found Family of unhinged social outcasts",
      "Secret Royal Bloodline marked for assassination",
      "Grumpy Veteran & Sunshine Chaotic Rookie Partnership",
      "Forced Roommates in an extremely hostile environment",
      "Morally Grey Anti-Hero doing good deeds through villainous methods",
      "Master & Rebellious Apprentice bound by an unshakeable oath",
      "Contract Marriage for mutual political survival",
      "Betrayal by Trusted Ally turned into an unrelenting revenge arc",
      "Hidden World within plain sight of modern society",
      "Power comes with an embarrassing or ridiculous drawback",
      "The villain is doing the right thing for the wrong reasons",
      "Rivalry that evolves into unconditional brotherhood",
      "Underdog tournament arc with deadly high stakes",
      "Sacrifice play that inverts the entire power balance",
      "Heist crew with one impossible rule",
      "Unreliable narrator hiding a traumatic reality",
      "Deuteragonist with a secret prophesied death date"
    ],
    formats: [
      { name: "Manga Tankobon (5\" x 7.5\", 192p B&W)", price: "$12.99", net: "$4.19", tag: "Manga" },
      { name: "Deluxe Manga (5.5\" x 8.5\", 208p B&W)", price: "$13.99", net: "$4.49", tag: "Deluxe Manga" },
      { name: "Webtoon Prestige Graphic Novel (6\" x 9\", 224p Full Color)", price: "$18.99", net: "$4.19", tag: "Webtoon" },
      { name: "Graphic Novel Trade (6.625\" x 10.25\", 160p Color)", price: "$15.99", net: "$4.49", tag: "Graphic Novel" },
      { name: "Digital One-Shot / Pilot Chapter (Kindle Comic)", price: "$4.99", net: "$3.49", tag: "Digital" },
      { name: "Seinen Dark Noir (5.25\" x 8\", 220p B&W)", price: "$14.99", net: "$4.80", tag: "Seinen" },
      { name: "Shojo / Josei Romance Edition (5\" x 7.5\", 192p)", price: "$12.99", net: "$4.19", tag: "Shojo" },
      { name: "Prestige Box Set Starter (Vol. 1-3 Omnibus, 576p)", price: "$29.99", net: "$9.80", tag: "Omnibus" }
    ]
  };

  const TITLE_TEMPLATES = [
    (p, g, t) => `${p.split(" ")[0]}'s ${t.split(" ")[0]}: Chronicles of ${g.split(" ")[0]}`,
    (p, g, t) => `The ${g.split(" ")[0]} Protocol: ${p.split(" ")[0]}'s Vow`,
    (p, g, t) => `${t.split(" ")[0]}: Reincarnation in the ${g.split(" ")[0]}`,
    (p, g, t) => `No Mercy in ${g.split(" ")[0]}: ${p.split(" ")[0]}'s Path`,
    (p, g, t) => `${p.split(" ")[0]} & The ${t.split(" ")[0]} Syndicate`,
    (p, g, t) => `Project ${g.split(" ")[0]}: The ${p.split(" ")[0]} Incursion`
  ];

  const ConceptRandomizer = {
    locked: {
      genre: false,
      protagonist: false,
      catalyst: false,
      trope: false,
      format: false
    },
    currentSlots: {
      genre: REEL_DATA.genres[0],
      protagonist: REEL_DATA.protagonists[0],
      catalyst: REEL_DATA.catalysts[0],
      trope: REEL_DATA.tropes[0],
      format: REEL_DATA.formats[0]
    },
    currentPitch: null,
    isSpinning: false,

    init: function () {
      this.spin(false);
    },

    toggleLock: function (reelKey) {
      this.locked[reelKey] = !this.locked[reelKey];
      const btn = document.getElementById(`btnLock-${reelKey}`);
      if (btn) {
        if (this.locked[reelKey]) {
          btn.innerHTML = `<i data-lucide="lock" style="width: 12px; height: 12px;"></i> LOCKED`;
          btn.style.background = "rgba(255, 0, 85, 0.25)";
          btn.style.borderColor = "var(--neon-pink)";
          btn.style.color = "var(--neon-pink)";
        } else {
          btn.innerHTML = `<i data-lucide="unlock" style="width: 12px; height: 12px;"></i> UNLOCKED`;
          btn.style.background = "rgba(255, 255, 255, 0.05)";
          btn.style.borderColor = "rgba(255, 255, 255, 0.2)";
          btn.style.color = "var(--text-muted)";
        }
        if (window.lucide) window.lucide.createIcons();
      }
    },

    spin: function (animate = true) {
      if (this.isSpinning) return;

      const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

      if (!animate) {
        if (!this.locked.genre) this.currentSlots.genre = pickRandom(REEL_DATA.genres);
        if (!this.locked.protagonist) this.currentSlots.protagonist = pickRandom(REEL_DATA.protagonists);
        if (!this.locked.catalyst) this.currentSlots.catalyst = pickRandom(REEL_DATA.catalysts);
        if (!this.locked.trope) this.currentSlots.trope = pickRandom(REEL_DATA.tropes);
        if (!this.locked.format) this.currentSlots.format = pickRandom(REEL_DATA.formats);
        this.renderSlots();
        this.synthesizePitch();
        return;
      }

      this.isSpinning = true;
      const spinBtn = document.getElementById("btnSpinRandomizer");
      if (spinBtn) {
        spinBtn.disabled = true;
        spinBtn.style.opacity = "0.7";
      }

      let ticks = 0;
      const maxTicks = 8;
      const interval = setInterval(() => {
        ticks++;
        if (!this.locked.genre) this.currentSlots.genre = pickRandom(REEL_DATA.genres);
        if (!this.locked.protagonist) this.currentSlots.protagonist = pickRandom(REEL_DATA.protagonists);
        if (!this.locked.catalyst) this.currentSlots.catalyst = pickRandom(REEL_DATA.catalysts);
        if (!this.locked.trope) this.currentSlots.trope = pickRandom(REEL_DATA.tropes);
        if (!this.locked.format) this.currentSlots.format = pickRandom(REEL_DATA.formats);
        this.renderSlots(true);

        if (ticks >= maxTicks) {
          clearInterval(interval);
          this.isSpinning = false;
          this.renderSlots(false);
          this.synthesizePitch();
          if (spinBtn) {
            spinBtn.disabled = false;
            spinBtn.style.opacity = "1";
          }
        }
      }, 70);
    },

    renderSlots: function (inMotion = false) {
      const setReelText = (id, text) => {
        const el = document.getElementById(id);
        if (el) {
          el.textContent = text;
          el.style.filter = inMotion ? "blur(1px)" : "none";
          el.style.color = inMotion ? "var(--neon-cyan)" : "#ffffff";
        }
      };

      setReelText("reelText-genre", this.currentSlots.genre);
      setReelText("reelText-protagonist", this.currentSlots.protagonist);
      setReelText("reelText-catalyst", this.currentSlots.catalyst);
      setReelText("reelText-trope", this.currentSlots.trope);
      setReelText("reelText-format", `${this.currentSlots.format.name} • ${this.currentSlots.format.price}`);
    },

    synthesizePitch: function () {
      const g = this.currentSlots.genre;
      const p = this.currentSlots.protagonist;
      const c = this.currentSlots.catalyst;
      const t = this.currentSlots.trope;
      const fmt = this.currentSlots.format;

      const tpl = TITLE_TEMPLATES[Math.floor(Math.random() * TITLE_TEMPLATES.length)];
      const title = `${tpl(p, g, t)} (Vol. 1)`;

      const logline = `Set in a ${g}, a ${p} unexpectedly ${c}, colliding head-on with ${t}.`;
      const premise = `**Setting & Tone:** ${g}\n\n**Protagonist:** ${p}\n\n**Inciting Event:** ${c}\n\n**Core Trope & Dynamic:** ${t}\n\n**Commercial Strategy:** Marketed to fans of high-concept manga. Launch Volume 1 with targeted Amazon KDP keywords and character design teases.`;

      this.currentPitch = {
        title: title,
        badge: "SLOT MACHINE RANDOMIZER",
        premise: premise,
        format: fmt.name,
        price: fmt.price,
        est_royalty: `${fmt.net} Net Royalty / Copy`,
        target_velocity: "Top 200 Manga Velocity",
        strategy: "Launch on Amazon KDP + Webtoon digital pilot",
        notes: `${fmt.tag}; ${g.split(" ")[0]}; High-Concept; Randomizer`
      };

      const titleEl = document.getElementById("randomizerPitchTitle");
      const loglineEl = document.getElementById("randomizerPitchLogline");
      const economicsEl = document.getElementById("randomizerPitchEconomics");

      if (titleEl) titleEl.textContent = title;
      if (loglineEl) loglineEl.textContent = logline;
      if (economicsEl) economicsEl.textContent = `${fmt.name} • Est. Net Royalty: ${fmt.net} per sale`;
    },

    saveCurrentToVault: async function () {
      if (!this.currentPitch) return;

      const statusEl = document.getElementById("randomizerSaveStatus");
      if (statusEl) statusEl.textContent = "Archiving into Idea Vault...";

      try {
        const res = await fetch("/api/blueprints/archive", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category_key: "manga",
            blueprints: [this.currentPitch]
          })
        });

        const data = await res.json();
        if (data && data.success) {
          if (statusEl) {
            statusEl.textContent = "✓ Successfully Archived in Vault!";
            statusEl.style.color = "var(--neon-emerald)";
            setTimeout(() => { if (statusEl) statusEl.textContent = ""; }, 3000);
          }
          if (typeof window.showAppToast === "function") {
            window.showAppToast(`✓ '${this.currentPitch.title}' saved to Idea Vault!`, "success");
          }
          if (typeof window.loadVaultBlueprints === "function") {
            window.loadVaultBlueprints();
          }
        }
      } catch (err) {
        console.error("[ConceptRandomizer] Save failed:", err);
        if (statusEl) {
          statusEl.textContent = "Save failed: " + err.message;
          statusEl.style.color = "var(--neon-pink)";
        }
      }
    },

    copyCurrentPitch: function () {
      if (!this.currentPitch) return;
      const text = `# ${this.currentPitch.title}\n**Badge:** ${this.currentPitch.badge}\n**Format:** ${this.currentPitch.format} (${this.currentPitch.price} • ${this.currentPitch.est_royalty})\n\n${this.currentPitch.premise}\n\n**Strategy:** ${this.currentPitch.strategy}\n**Tags:** ${this.currentPitch.notes}`;
      
      navigator.clipboard.writeText(text).then(() => {
        if (typeof window.showAppToast === "function") {
          window.showAppToast("✓ Copied Concept Pitch Sheet to clipboard!", "success");
        } else {
          alert("✓ Copied Concept Pitch Sheet to clipboard!");
        }
      }).catch(err => {
        console.warn("Clipboard copy failed:", err);
      });
    },

    // =========================================================================
    // EXTERNAL AI PROMPT EXPORTER & JSON IMPORTER BRIDGE
    // =========================================================================

    generateAiPrompt: function () {
      const count = document.getElementById("aiPromptCountSelect")?.value || "5";
      const tone = document.getElementById("aiPromptToneSelect")?.value || "Commercial Bestseller";
      const customTags = document.getElementById("aiPromptCustomTags")?.value || "";

      const g = this.currentSlots.genre;
      const p = this.currentSlots.protagonist;
      const t = this.currentSlots.trope;

      const promptText = `You are a world-class Manga Editor and Commercial Comic Publishing Strategist.

Generate ${count} original, high-concept, breakout manga/comic project proposals tailored for commercial success on Amazon KDP and global webtoon platforms.

TONE / DIRECTION: ${tone}
INSPIRATION THEMES / SEED:
- Setting/Genre: ${g}
- Lead Archetype: ${p}
- Core Trope: ${t}
${customTags ? `- Additional Creative Constraints: ${customTags}` : ""}

STRICT OUTPUT FORMAT:
You must output ONLY a valid JSON array containing ${count} concept blueprint objects. Do not wrap with introductory text or conversational commentary.

JSON Schema:
[
  {
    "title": "Evocative Series Title (Vol. 1)",
    "badge": "AI SYNTHESIS • ${tone.toUpperCase()}",
    "premise": "**Setting & Tone:** ...\\n\\n**Protagonist:** ...\\n\\n**Inciting Hook:** ...\\n\\n**Core Dynamic & Twist:** ...",
    "format": "Manga Tankobon (5\\" x 7.5\\", 192p B&W)",
    "price": "$12.99",
    "est_royalty": "$4.19 Net Royalty / Copy",
    "target_velocity": "Top 100 Manga Bestseller",
    "strategy": "Launch Volume 1 with targeted Amazon KDP keywords and character design teases.",
    "notes": "Manga; High-Concept; ${t.split(" ")[0]}; AI Synthesis"
  }
]`;

      const outputEl = document.getElementById("aiPromptOutputText");
      if (outputEl) outputEl.value = promptText;
    },

    copyAiPromptToClipboard: function () {
      const outputEl = document.getElementById("aiPromptOutputText");
      if (!outputEl || !outputEl.value.trim()) this.generateAiPrompt();

      const text = outputEl.value;
      navigator.clipboard.writeText(text).then(() => {
        const statusEl = document.getElementById("aiPromptCopyStatus");
        if (statusEl) {
          statusEl.textContent = "✓ Prompt copied! Paste into ChatGPT, Claude, or Gemini.";
          statusEl.style.color = "var(--neon-emerald)";
          setTimeout(() => { if (statusEl) statusEl.textContent = ""; }, 4000);
        }
        if (typeof window.showAppToast === "function") {
          window.showAppToast("✓ AI Prompt copied! Ready for ChatGPT / Claude / Gemini.", "success");
        }
      });
    },

    importAiJson: async function () {
      const textEl = document.getElementById("aiJsonInputText");
      const statusEl = document.getElementById("aiJsonImportStatus");
      if (!textEl) return;

      let raw = textEl.value.trim();
      if (!raw) {
        if (statusEl) {
          statusEl.textContent = "Error: Input text is empty. Paste AI JSON output first.";
          statusEl.style.color = "var(--neon-pink)";
        }
        return;
      }

      // Automatically strip markdown code block fences (```json ... ``` or ``` ...)
      if (raw.startsWith("```")) {
        raw = raw.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
      }

      let parsed = null;
      try {
        parsed = JSON.parse(raw);
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = `JSON Parse Error: ${err.message}. Ensure the AI output is valid JSON.`;
          statusEl.style.color = "var(--neon-pink)";
        }
        return;
      }

      const list = Array.isArray(parsed) ? parsed : [parsed];
      if (list.length === 0) {
        if (statusEl) {
          statusEl.textContent = "Error: Empty JSON array provided.";
          statusEl.style.color = "var(--neon-pink)";
        }
        return;
      }

      // Sanitize and validate blueprints
      const validated = list.map((item, idx) => {
        return {
          title: item.title || item.name || `AI Generated Concept #${idx + 1}`,
          badge: item.badge || "AI SYNTHESIS",
          premise: item.premise || item.logline || item.description || "High-concept AI generated manga narrative.",
          format: item.format || "Manga Tankobon (5\" x 7.5\", 192p B&W)",
          price: item.price || "$12.99",
          est_royalty: item.est_royalty || "$4.19 Net Royalty / Copy",
          target_velocity: item.target_velocity || "Top 100 Manga",
          strategy: item.strategy || "Deploy Volume 1 on Amazon KDP + Webtoon",
          notes: item.notes || "Manga; AI Synthesis; High-Concept"
        };
      });

      try {
        if (statusEl) {
          statusEl.textContent = `Importing ${validated.length} AI concepts into Idea Vault...`;
          statusEl.style.color = "var(--neon-cyan)";
        }

        const res = await fetch("/api/blueprints/archive", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category_key: "manga",
            blueprints: validated
          })
        });

        const data = await res.json();
        if (data && data.success) {
          if (statusEl) {
            statusEl.textContent = `✓ Successfully imported ${data.saved_count || validated.length} AI concepts!`;
            statusEl.style.color = "var(--neon-emerald)";
          }
          if (typeof window.showAppToast === "function") {
            window.showAppToast(`✓ ${validated.length} AI concepts imported into Idea Vault!`, "success");
          }
          if (typeof window.loadVaultBlueprints === "function") {
            window.loadVaultBlueprints();
          }
          setTimeout(() => {
            window.closeAiPromptBridgeModal?.();
          }, 1500);
        } else {
          throw new Error(data.error || "Failed to archive AI blueprints");
        }
      } catch (err) {
        console.error("[ConceptRandomizer] AI Import failed:", err);
        if (statusEl) {
          statusEl.textContent = `Import failed: ${err.message}`;
          statusEl.style.color = "var(--neon-pink)";
        }
      }
    }
  };

  // Global window modal helpers
  window.openConceptSlotMachineModal = function () {
    const modal = document.getElementById("modalConceptSlotMachine");
    if (modal) {
      modal.style.display = "flex";
      ConceptRandomizer.renderSlots();
      ConceptRandomizer.synthesizePitch();
    }
    if (window.lucide) window.lucide.createIcons();
  };

  window.closeConceptSlotMachineModal = function () {
    const modal = document.getElementById("modalConceptSlotMachine");
    if (modal) modal.style.display = "none";
  };

  window.openAiPromptBridgeModal = function () {
    const modal = document.getElementById("modalAiPromptBridge");
    if (modal) {
      modal.style.display = "flex";
      ConceptRandomizer.generateAiPrompt();
    }
    if (window.lucide) window.lucide.createIcons();
  };

  window.closeAiPromptBridgeModal = function () {
    const modal = document.getElementById("modalAiPromptBridge");
    if (modal) modal.style.display = "none";
  };

  window.switchAiBridgeTab = function (tabName) {
    const tabPrompt = document.getElementById("aiBridgeTabPrompt");
    const tabImport = document.getElementById("aiBridgeTabImport");
    const btnPrompt = document.getElementById("btnAiBridgeTabPrompt");
    const btnImport = document.getElementById("btnAiBridgeTabImport");

    if (tabName === "prompt") {
      if (tabPrompt) tabPrompt.style.display = "block";
      if (tabImport) tabImport.style.display = "none";
      if (btnPrompt) btnPrompt.classList.add("active");
      if (btnImport) btnImport.classList.remove("active");
      ConceptRandomizer.generateAiPrompt();
    } else {
      if (tabPrompt) tabPrompt.style.display = "none";
      if (tabImport) tabImport.style.display = "block";
      if (btnPrompt) btnPrompt.classList.remove("active");
      if (btnImport) btnImport.classList.add("active");
    }
    if (window.lucide) window.lucide.createIcons();
  };

  window.ConceptRandomizer = ConceptRandomizer;

  // Auto initialize on DOM ready
  document.addEventListener("DOMContentLoaded", () => {
    ConceptRandomizer.init();
  });
})(window);
