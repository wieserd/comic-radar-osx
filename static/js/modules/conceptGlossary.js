/**
 * conceptGlossary.js - Creative Strategy & Concept Playbook Engine
 * Provides interactive hover previews and deep-dive strategic dossiers
 * for tags across Reddit Intel, Creator Footprints, and Story Tropes.
 */

const CONCEPT_PLAYBOOK = {
  "visual_signature": {
    title: "Visual Signature",
    subtitle: "Feed-Stopping Aesthetic Vector",
    category: "Visual Marketing & Art Direction",
    badgeColor: "var(--neon-cyan)",
    icon: "eye",
    definition: "A deliberate visual limitation, distinct high-contrast color scheme, or graphic signature that makes a comic's panels instantly recognizable in social feeds within 0.2 seconds—without the reader ever needing to read the title or dialogue.",
    why_it_pulls: "Social algorithms and Amazon browse grids are visually saturated with generic full-color or black-and-white pages. A stark visual gimmick creates immediate pattern disruption in the user's subconscious scroll reflex. Once established, every single reposted panel acts as a branded billboard for your title.",
    examples: [
      { work: "The Guy She Was Interested In Wasn't a Guy at All", detail: "Neon-green and pitch-black duotone aesthetic. Instantly spotted on Twitter/X and Reddit feeds." },
      { work: "Sin City (Frank Miller)", detail: "High-contrast chiaroscuro black-and-white with a single hyper-saturated color (yellow, red coat)." },
      { work: "Lore Olympus (Rachel Smythe)", detail: "Solid color-coded bodily hues (bubblegum pink Persephone, deep cerulean blue Hades)." },
      { work: "Paper Girls (Brian K. Vaughan / Cliff Chiang)", detail: "Nostalgic 1980s retro-futuristic pastel duotones and halftone screentones." }
    ],
    action_vector: "Choose ONE distinct color accent or line constraint for your next series (e.g., pure cyan duotone, stark monochrome with gold foil accents). Keep it rigid across promo thumbnails and chapter covers."
  },
  "subculture_hook": {
    title: "Subculture Hook",
    subtitle: "Niche Affinity & Organic Word-of-Mouth Engine",
    category: "Audience Targeting & Worldbuilding",
    badgeColor: "var(--neon-gold)",
    icon: "radio",
    definition: "Centering a narrative around a deeply authentic, real-world subculture (e.g., 90s indie rock bands, vinyl record collecting, competitive barista culture, retro arcade modding) rather than generic fantasy settings.",
    why_it_pulls: "General audiences are skeptical of marketing ads, but subculture members actively obsess over accurate representation. When they see genuine niche passion executed faithfully (e.g., real guitar pedal names, rare album deep cuts), they feel seen. They become passionate, unpaid evangelists who share the comic within their private Discords and subreddits.",
    examples: [
      { work: "The Guy She Was Interested In Wasn't a Guy at All", detail: "Authentic 90s/00s alternative rock references (Nirvana, Weezer, Smashing Pumpkins) and record store vinyl hunting." },
      { work: "Beck: Mongolian Chop Squad (Harold Sakuishi)", detail: "Raw indie rock band formation, authentic guitar gear, and underground music venue culture." },
      { work: "Scott Pilgrim (Bryan Lee O'Malley)", detail: "Toronto garage band subculture, bass player rivalry, and retro 8-bit gaming nostalgia." },
      { work: "Blue Giant (Shinichi Ishizuka)", detail: "Intense, sweat-drenched jazz saxophone culture and Tokyo club circuits." }
    ],
    action_vector: "Infuse your characters with a hyper-specific passion you personally love. Quote real songs, depict authentic tools, and ground scenes in genuine subcultural etiquette rather than generic hobbies."
  },
  "reader_friction_point": {
    title: "Reader Friction Point",
    subtitle: "Retention Choke Point & Drop-off Vector",
    category: "Pacing & Audience Diagnostics",
    badgeColor: "var(--neon-pink)",
    icon: "alert-triangle",
    definition: "A specific pacing, format, or character behavior quirk that causes frustration, negative reviews, or drop-off among readers, even in an otherwise bestselling release.",
    why_it_pulls: "Understanding friction points in competing bestsellers reveals your primary attack vector. If a top series drags its romantic confession for 8 volumes or frustrates readers with 4-page serialized web chapters, your competitor positioning should advertise 'satisfying multi-chapter arcs with steady plot progression.'",
    examples: [
      { work: "Slow-burn Webcomics", detail: "Micro-chapters serialized 4 pages weekly cause severe pacing drag; requires a smooth omnibus print compilation to salvage pacing." },
      { work: "Abrupt Cliffhangers", detail: "Ending volume installments right in the middle of a battle without emotional resolution leads to 1-star Amazon review dumps." },
      { work: "Excessive Protagonist Misunderstandings", detail: "Prolonged lack of communication past Volume 2 exhausts reader patience and triggers review backlash." }
    ],
    action_vector: "Review 2-star and 3-star Amazon reviews of your top 3 competitor comps. Identify their recurring reader complaints, and explicitly solve that friction point on your back cover blurb."
  },
  "market_discovery": {
    title: "Market Discovery",
    subtitle: "Organic Recommendation & Algorithm Loop",
    category: "Distribution & Amazon SEO",
    badgeColor: "var(--neon-emerald)",
    icon: "compass",
    definition: "How readers organically stumble upon a book through algorithmic 'Customers Also Bought' carousels, monthly subreddit recommendation threads, and indie booktok word-of-mouth.",
    why_it_pulls: "Paid Amazon ads suffer from diminishing returns for graphic novels due to high cost-per-click. Organic market discovery occurs when your title's metadata, comp keywords, and cover design closely mirror category leaders, causing Amazon's collaborative filtering engine to cross-recommend your title for free.",
    examples: [
      { work: "Monthly Megathreads", detail: "Titles frequently cited in 'What have you been reading this month?' threads on r/manga and r/graphicnovels." },
      { work: "Amazon Comps Carousels", detail: "Positioning alongside major releases so your $14.99 paperback appears directly below a sold-out $19.99 hardcover." }
    ],
    action_vector: "Target 2-3 specific breakout comp titles in your subtitle and blurb hooks (e.g., 'Perfect for fans of [Bestseller Comp] and [Cult Classic]')."
  },
  "competitor_opening": {
    title: "Competitor Opening",
    subtitle: "Unserved Niche Demand & Market Void",
    category: "Strategic Market Positioning",
    badgeColor: "var(--neon-purple)",
    icon: "target",
    definition: "A clear structural gap left by existing bestsellers—such as high price points, slow release schedules, or abandoned subplots—where eager reader demand remains completely unserved.",
    why_it_pulls: "Bestseller readers frequently leave reviews saying 'I loved this, but I wish there was more [X]!' (e.g., more focus on the secondary couple, more lore worldbuilding, or an affordable complete print edition). Stepping into this vacuum lets you capture primed, hungry buyers.",
    examples: [
      { work: "Release Schedule Voids", detail: "When a major author takes an 18-month hiatus, reader craving spikes for similar high-tempo releases in that exact sub-genre." },
      { work: "Format Pricing Voids", detail: "Major publishers charging $24.99 for 120-page floppies creates massive openings for $12.99 indie 200-page paperbacks." }
    ],
    action_vector: "Look for hiatuses and price gouging in your niche. Position your comic with rapid release cadence and transparent indie pricing."
  },
  "debut_breakout": {
    title: "Debut Solo Breakout",
    subtitle: "First-Title Phenomenon (High Emulation Value)",
    category: "Creator Intelligence & Signal Type",
    badgeColor: "var(--neon-emerald)",
    icon: "zap",
    definition: "A creator who hit immediate commercial breakout or chart-topping Best Seller Rank on their very first or second major release without an established legacy catalog.",
    why_it_pulls: "Unlike franchise titans who rely on 30-year marketing budgets and anime adaptations, a debut solo breakout proves that **the concept, hook, and format alone** carried the title to the top. This represents the absolute highest-value emulation blueprint for an indie creator.",
    examples: [
      { work: "Sumiko Arai", detail: "Viral Twitter webcomic breakout debuting directly onto global Amazon bestseller charts on her debut solo serialization." },
      { work: "Rachel Smythe", detail: "Lore Olympus launched organically on Webtoon, breaking through to #1 New York Times graphic novel bestseller on debut." },
      { work: "Matt Dinniman", detail: "Dungeon Crawler Carl broke out through pure organic reader word-of-mouth in LitRPG communities." }
    ],
    action_vector: "Study the debut breakout's Chapter 1 hook, cover contrast, and social serialisation strategy. Their playbook is 100% accessible to an indie creator."
  },
  "franchise_legend": {
    title: "Franchise Machine / Legend",
    subtitle: "Institutional Moat (Do Not Copy Directly)",
    category: "Creator Intelligence & Signal Type",
    badgeColor: "var(--neon-purple)",
    icon: "shield-alert",
    definition: "A master creator backed by massive corporate publishing conglomerates, multi-million dollar anime/movie adaptations, and decades of legacy IP inertia.",
    why_it_pulls: "Legends like Akira Toriyama, Eiichiro Oda, or Stan Lee chart bestsellers simply through brand recognition. Attempting to clone their multi-volume pacing or slow worldbuilding without their multi-million dollar media machine is financial suicide for an indie author.",
    examples: [
      { work: "Akira Toriyama (Dragon Ball)", detail: "Propelled by 40 years of global multimedia franchises, video games, toys, and international syndication." },
      { work: "Eiichiro Oda (One Piece)", detail: "Supported by continuous weekly serialization and institutional Shueisha marketing apparatus." }
    ],
    action_vector: "Do NOT attempt slow, 30-chapter epic setups like a franchise legend. Instead, hook readers on page 1 with immediate stakes and high-contrast concept hooks."
  },
  "slow_burn": {
    title: "Slow Burn Romance",
    subtitle: "Anticipation & Emotional Payoff Engine",
    category: "Story Trope Archetype",
    badgeColor: "var(--neon-cyan)",
    icon: "clock",
    definition: "A deliberate, gradual romantic development where mutual affection builds through subtle glances, shared struggles, and unspoken tension across multiple volumes.",
    why_it_pulls: "Fast-paced romance delivers quick dopamine, but slow burn creates deep psychological investment. Readers spend hours theorizing and obsessing over when the characters will finally acknowledge their feelings, generating massive community fan art and social discussion.",
    examples: [
      { work: "The Guy She Was Interested In...", detail: "Unspoken record store bond where mutual recognition is delayed with exquisite tension." },
      { work: "Heartstopper (Alice Oseman)", detail: "Gentle friendship evolving into tender self-discovery and heartfelt confession." },
      { work: "Kimi ni Todoke (Karuho Shiina)", detail: "Enduring classic of delicate misunderstandings and heartfelt emotional growth." }
    ],
    action_vector: "Ensure every volume has a micro-payoff (a hand touch, a shared secret) so readers don't feel cheated while waiting for the ultimate confession."
  },
  "mistaken_identity": {
    title: "Mistaken Identity / Double Life",
    subtitle: "Dramatic Irony & Reader Complicity Hook",
    category: "Story Trope Archetype",
    badgeColor: "var(--neon-gold)",
    icon: "masks",
    definition: "A classic narrative setup where one character adopts a persona, disguise, or alter-ego, leading another character to fall for them without knowing their true everyday identity.",
    why_it_pulls: "Dramatic irony puts the reader in a god-like position: the reader knows the secret, while the protagonist is blissfully oblivious. This creates delicious anticipation for the inevitable 'unmasking' scene, which readers anticipate for volumes.",
    examples: [
      { work: "The Guy She Was Interested In...", detail: "Classroom wallflower who transforms into an androgynous rock-fashion clerk after school." },
      { work: "Ouran High School Host Club", detail: "Haruhi mistaken for a boy host at elite private academy." },
      { work: "Sailor Moon / Tuxedo Mask", detail: "Classic superhero double-life mutual secret romance." }
    ],
    action_vector: "Ground the disguise in psychological necessity—why does the character need this alternate persona? The reveal must deepen their bond, not destroy it."
  },
  "litrpg": {
    title: "LitRPG / Progression Fantasy",
    subtitle: "Measurable Power & Stat Dopamine",
    category: "Story Trope Archetype",
    badgeColor: "var(--neon-emerald)",
    icon: "activity",
    definition: "Stories featuring explicit role-playing game mechanics—visible stat sheets, skill notifications, dungeon levels, and quantifiable power tiers.",
    why_it_pulls: "Readers receive constant, measurable dopamine hits. Instead of vague training montages, readers see tangible level-ups and stat increments. It triggers the exact same satisfaction loop as bingeing a high-end video game.",
    examples: [
      { work: "Dungeon Crawler Carl", detail: "Hilarious and brutal dungeon crawl with explicit system announcements and loot box tiers." },
      { work: "Solo Leveling", detail: "Weakest E-rank hunter unlocked a private system interface to become the shadow monarch." }
    ],
    action_vector: "Make your system rules strict and non-arbitrary. The protagonist must earn their power through clever exploits of the rules, not plot armor."
  }
};

/**
 * Normalizes any tag text into a lookup key in CONCEPT_PLAYBOOK.
 */
function normalizeConceptKey(text) {
  if (!text) return "";
  const s = String(text).toLowerCase().trim()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, "_");
  
  if (s.includes("visual") || s.includes("signature")) return "visual_signature";
  if (s.includes("subculture") || s.includes("music") || s.includes("hook")) return "subculture_hook";
  if (s.includes("friction") || s.includes("critique")) return "reader_friction_point";
  if (s.includes("discovery") || s.includes("praise")) return "market_discovery";
  if (s.includes("opening") || s.includes("void")) return "competitor_opening";
  if (s.includes("debut") || s.includes("breakout")) return "debut_breakout";
  if (s.includes("legend") || s.includes("franchise")) return "franchise_legend";
  if (s.includes("slow_burn") || s.includes("burn")) return "slow_burn";
  if (s.includes("mistaken") || s.includes("identity") || s.includes("androgynous")) return "mistaken_identity";
  if (s.includes("litrpg") || s.includes("system") || s.includes("progression")) return "litrpg";
  
  return s;
}

/**
 * Retrieves the strategic concept dossier object, generating a dynamic fallback if not found.
 */
function getConceptDossier(nameOrKey) {
  const normKey = normalizeConceptKey(nameOrKey);
  if (CONCEPT_PLAYBOOK[normKey]) {
    return CONCEPT_PLAYBOOK[normKey];
  }

  // Dynamic fallback for specialized tropes & badges
  const cleanName = String(nameOrKey).replace(/_/g, " ").trim();
  return {
    title: cleanName,
    subtitle: "Creative Market Vector",
    category: "Storytelling & Positioning Strategy",
    badgeColor: "var(--neon-cyan)",
    icon: "sparkles",
    definition: `A recognized narrative archetype or commercial positioning signal in modern sequential graphic storytelling: "${cleanName}".`,
    why_it_pulls: "Readers browse graphic novel categories seeking specific psychological cravings. Tagging and executing this exact archetype creates an immediate shorthand that signals satisfaction to targeted sub-genre readers.",
    examples: [
      { work: "Genre Leaders", detail: `Top bestsellers in this sub-genre leverage "${cleanName}" as their primary narrative anchor.` }
    ],
    action_vector: `Analyze your script to ensure this element delivers on reader expectations with fresh, unexpected visual pacing.`
  };
}

/**
 * Strategy concepts that always come from CONCEPT_PLAYBOOK (not narrative tropes).
 */
const STRATEGY_CONCEPT_KEYS = new Set([
  "visual_signature", "subculture_hook", "reader_friction_point", "market_discovery",
  "competitor_opening", "debut_breakout", "franchise_legend"
]);
const tropeDossierCache = {};

async function resolveTropeDossier(name) {
  const cacheKey = String(name || "").toLowerCase().trim();
  if (!cacheKey) return null;
  if (!(cacheKey in tropeDossierCache)) {
    try {
      const res = await fetch(`/api/trope-dictionary/resolve?name=${encodeURIComponent(name)}`);
      const json = await res.json();
      tropeDossierCache[cacheKey] = json.success ? json.dossier : null;
    } catch (err) {
      tropeDossierCache[cacheKey] = null;
    }
  }
  return tropeDossierCache[cacheKey];
}

/**
 * Opens the Deep Dive Concept Modal.
 * kind = "trope": Trope Dictionary (knowledge_tropes.db) first, then playbook / fallback.
 * kind = "concept": playbook first; unknown keys try the Trope Dictionary before the generic fallback.
 */
async function showConceptModal(nameOrKey, dossierOverride = null, kind = "concept") {
  if (dossierOverride) return renderConceptModal(dossierOverride);
  const normKey = normalizeConceptKey(nameOrKey);
  const isStrategyConcept = STRATEGY_CONCEPT_KEYS.has(normKey);
  if (kind !== "trope" && (isStrategyConcept || CONCEPT_PLAYBOOK[normKey])) {
    return renderConceptModal(getConceptDossier(nameOrKey));
  }
  const dbDossier = await resolveTropeDossier(nameOrKey);
  renderConceptModal(dbDossier || getConceptDossier(nameOrKey));
}

/**
 * Injects and renders the Deep Dive Concept Modal for a dossier object.
 */
function renderConceptModal(dossier) {
  const modalId = "conceptDossierModal";
  let modalEl = document.getElementById(modalId);

  if (!modalEl) {
    modalEl = document.createElement("div");
    modalEl.id = modalId;
    modalEl.className = "concept-modal-backdrop";
    modalEl.onclick = (e) => {
      if (e.target === modalEl) closeConceptModal();
    };
    document.body.appendChild(modalEl);
  }

  const esc = typeof escapeHtml === "function" ? escapeHtml : (s) => (s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));

    const jsArg = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");
    const tropeIdent = dossier.slug || dossier.title || dossier.key || "";
    const inStack = window.ConceptForge && typeof window.ConceptForge.isInStack === "function" ? window.ConceptForge.isInStack(tropeIdent) : false;

    modalEl.innerHTML = `
    <div class="concept-modal-dialog glass-panel" style="border-left: 4px solid ${dossier.badgeColor};">
      
      <!-- Modal Header -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; border-bottom: 1px solid var(--border-subtle); padding-bottom: 14px;">
        <div>
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
            <i data-lucide="${dossier.icon || 'book-open'}" style="width: 17px; height: 17px; color: ${dossier.badgeColor};"></i>
            <span style="font-size: 0.76rem; font-family: var(--font-mono); color: ${dossier.badgeColor}; text-transform: uppercase; font-weight: 800; letter-spacing: 0.05em;">
              ${esc(dossier.category)}
            </span>
          </div>
          <h2 style="font-size: 1.4rem; font-weight: 800; color: #fff; margin: 0;">
            ${esc(dossier.title)}
          </h2>
          <div style="font-size: 0.86rem; color: var(--text-muted); margin-top: 3px;">
            ${esc(dossier.subtitle)}
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 8px;">
          <button type="button" id="modalStackTropeBtn" onclick="ConceptForge.toggleTrope('${esc(jsArg(tropeIdent))}', this)" class="btn-subtle ${inStack ? 'active' : ''}" style="font-size: 0.74rem; font-weight: 700;">
            <i data-lucide="${inStack ? 'check' : 'sparkles'}" style="width: 12px; height: 12px; color: var(--neon-gold);"></i>
            <span id="modalStackTropeText">${inStack ? '✓ IN STACK' : '+ STACK INTO FORGE ⚡'}</span>
          </button>
          <button onclick="closeConceptModal()" title="Close Dossier (Esc)" class="btn-cyber-outline" style="padding: 6px 10px; font-size: 0.78rem;">
            <i data-lucide="x" style="width: 14px; height: 14px;"></i>
          </button>
        </div>
      </div>

      <!-- Section 1: Definition -->
      <div style="background: rgba(0,0,0,0.35); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 14px 16px; margin-bottom: 14px;">
        <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 4px;">
          What It Means & Core Mechanic:
        </div>
        <div style="font-size: 0.90rem; color: #e2e8f0; line-height: 1.55;">
          ${esc(dossier.definition)}
        </div>
      </div>

      <!-- Section 2: Why It Converts (Reader Psychology) -->
      <div style="background: rgba(0, 245, 212, 0.06); border: 1px solid rgba(0, 245, 212, 0.2); border-radius: 8px; padding: 14px 16px; margin-bottom: 14px;">
        <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 800; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          <i data-lucide="zap" style="width: 13px; height: 13px;"></i>
          <span>Why It Pulls Readers (Conversion Mechanism):</span>
        </div>
        <div style="font-size: 0.88rem; color: #cbd5e1; line-height: 1.55;">
          ${esc(dossier.why_it_pulls)}
        </div>
      </div>

      <!-- Section 3: Iconic Bestseller Examples -->
      <div style="margin-bottom: 14px;">
        <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--text-dim); font-weight: 700; margin-bottom: 8px; display: flex; align-items: center; gap: 6px;">
          <i data-lucide="award" style="width: 13px; height: 13px; color: var(--neon-gold);"></i>
          <span>Iconic Breakout Case Studies:</span>
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${dossier.examples.map(ex => `
            <div style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.06); border-radius: 6px; padding: 10px 14px;">
              <strong style="color: #fff; font-size: 0.88rem; display: block; margin-bottom: 2px;">${esc(ex.work)}</strong>
              <div style="font-size: 0.82rem; color: #cbd5e1; line-height: 1.45;">${esc(ex.detail)}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- Section 4: Actionable Indie Execution Vector -->
      <div style="background: rgba(255, 190, 11, 0.08); border: 1px solid rgba(255, 190, 11, 0.25); border-radius: 8px; padding: 14px 16px;">
        <div style="font-size: 0.75rem; text-transform: uppercase; font-family: var(--font-mono); color: var(--neon-gold); font-weight: 800; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;">
          <i data-lucide="target" style="width: 13px; height: 13px;"></i>
          <span>Creator Action Vector (How to Use This in Your Comic):</span>
        </div>
        <div style="font-size: 0.86rem; color: #fde68a; line-height: 1.5;">
          ${esc(dossier.action_vector)}
        </div>
      </div>

      ${typeof window.renderTropeDossierExtras === "function" ? window.renderTropeDossierExtras(dossier) : ""}

    </div>
  `;

  modalEl.classList.add("active");
  if (typeof refreshIcons === "function") refreshIcons();
}

/**
 * Closes the active concept modal.
 */
function closeConceptModal() {
  const modalEl = document.getElementById("conceptDossierModal");
  if (modalEl) modalEl.classList.remove("active");
}

// Global keydown listener for Esc key to close modal
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeConceptModal();
});

/**
 * Wraps any tag or badge string into an interactive hover tooltip + click modal element.
 */
function wrapConceptTag(tagName, displayText, customClasses = "", customStyle = "", kind = "concept") {
  const esc = typeof escapeHtml === "function" ? escapeHtml : (s) => (s == null ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"));
  const label = displayText || tagName || "Strategy Concept";
  const normKey = normalizeConceptKey(tagName);
  const dossier = getConceptDossier(normKey);
  const tooltipPreview = kind === "trope"
    ? `${label}: click to open the trope dossier & example ASINs.`
    : `${dossier.title}: ${dossier.subtitle}. Click to explore playbook & examples.`;
  // JS-string-safe argument (handles apostrophes such as "Girls' Love"), then HTML-escaped for the attribute
  const jsArg = String(tagName || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  return `
    <span class="concept-tag-interactive ${customClasses}" 
          style="${customStyle}" 
          onclick="showConceptModal('${esc(jsArg)}', null, '${kind === "trope" ? "trope" : "concept"}')" 
          title="${esc(tooltipPreview)}">
      <span>${esc(label)}</span>
      <i data-lucide="info" class="concept-info-dot" style="width: 10px; height: 10px;"></i>
    </span>
  `;
}

// Global exposure
window.showConceptModal = showConceptModal;
window.closeConceptModal = closeConceptModal;
window.wrapConceptTag = wrapConceptTag;
window.getConceptDossier = getConceptDossier;
