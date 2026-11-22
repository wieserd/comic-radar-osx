/**
 * Comic-OS - Studio Gamification & Progression Engine (gamificationEngine.js)
 * Manages Creator XP, Studio Tiers, Daily Streaks, Trophy Cabinet,
 * and Project Combat / Market Readiness Scores.
 */
(function (window) {
  "use strict";

  const STORAGE_KEY_XP = "comic_os_xp";
  const STORAGE_KEY_STREAK = "comic_os_streak";
  const STORAGE_KEY_LAST_DATE = "comic_os_last_active_date";
  const STORAGE_KEY_ACHIEVEMENTS = "comic_os_achievements";

  const ACHIEVEMENTS_DEF = [
    {
      id: "FIRST_SPARK",
      icon: "sparkles",
      title: "First Spark",
      desc: "Created your first series project in Studio OS.",
      xp: 100
    },
    {
      id: "RADAR_OPERATOR",
      icon: "radar",
      title: "Radar Operator",
      desc: "Executed an Amazon bestseller intelligence scan.",
      xp: 75
    },
    {
      id: "FORENSIC_ANALYST",
      icon: "search",
      title: "Forensic Analyst",
      desc: "Deep-dived an ASIN in the forensic research lab.",
      xp: 50
    },
    {
      id: "CAST_ARCHITECT",
      icon: "users",
      title: "Cast Architect",
      desc: "Created or detailed a character profile in Series Bible.",
      xp: 60
    },
    {
      id: "WORLD_BUILDER",
      icon: "globe",
      title: "World Builder",
      desc: "Forged a world atlas, political, or magic system record.",
      xp: 60
    },
    {
      id: "STORY_WEAVER",
      icon: "book-open",
      title: "Story Weaver",
      desc: "Outlined chapter beats or seasonal story arcs.",
      xp: 80
    },
    {
      id: "TONE_MASTER",
      icon: "palette",
      title: "Tone Master",
      desc: "Customized or saved a modular screentone or visual asset.",
      xp: 50
    },
    {
      id: "PROFIT_STRATEGIST",
      icon: "trending-up",
      title: "Profit Strategist",
      desc: "Simulated print economics in the KDP Profit Matrix.",
      xp: 70
    },
    {
      id: "PIPELINE_FLOW",
      icon: "zap",
      title: "Pipeline Flow",
      desc: "Engaged all 5 core stages (Market, Series, Story, Art, Publishing).",
      xp: 150
    },
    {
      id: "DEVOTED_MANGAKA",
      icon: "flame",
      title: "True Mangaka",
      desc: "Maintained an active 3-day production streak.",
      xp: 200
    }
  ];

  const TIERS = [
    { minLvl: 1, name: "Doujinshi Rookie", color: "var(--neon-cyan)" },
    { minLvl: 5, name: "Indie Storyteller", color: "var(--neon-blue)" },
    { minLvl: 12, name: "Serialized Mangaka", color: "var(--neon-purple)" },
    { minLvl: 25, name: "Bestseller Mastermind", color: "#f59e0b" },
    { minLvl: 40, name: "Global Studio Tycoon", color: "#ec4899" }
  ];

  const GamificationEngine = {};

  // ==========================================
  // STATE MANAGEMENT
  // ==========================================
  function getXP() {
    try {
      const val = parseInt(localStorage.getItem(STORAGE_KEY_XP), 10);
      return isNaN(val) ? 0 : val;
    } catch (e) {
      return 0;
    }
  }

  function setXP(val) {
    try {
      localStorage.setItem(STORAGE_KEY_XP, Math.max(0, val).toString());
    } catch (e) {}
  }

  function calculateLevel(xp) {
    // Level formula: Level = Math.floor(Math.sqrt(xp / 75)) + 1
    const lvl = Math.floor(Math.sqrt(xp / 75)) + 1;
    const currentLevelBaseXP = Math.pow(lvl - 1, 2) * 75;
    const nextLevelXP = Math.pow(lvl, 2) * 75;
    const progressXP = xp - currentLevelBaseXP;
    const neededXP = nextLevelXP - currentLevelBaseXP;
    const percent = Math.min(100, Math.max(0, Math.round((progressXP / (neededXP || 1)) * 100)));

    let tier = TIERS[0];
    for (let i = TIERS.length - 1; i >= 0; i--) {
      if (lvl >= TIERS[i].minLvl) {
        tier = TIERS[i];
        break;
      }
    }

    return {
      level: lvl,
      tier: tier.name,
      tierColor: tier.color,
      currentXP: xp,
      progressXP,
      neededXP,
      percent
    };
  }

  function getStreak() {
    try {
      const streak = parseInt(localStorage.getItem(STORAGE_KEY_STREAK), 10);
      return isNaN(streak) ? 1 : streak;
    } catch (e) {
      return 1;
    }
  }

  function updateDailyStreak() {
    const today = new Date().toISOString().slice(0, 10);
    const lastDate = localStorage.getItem(STORAGE_KEY_LAST_DATE);
    let streak = getStreak();

    if (!lastDate) {
      streak = 1;
      localStorage.setItem(STORAGE_KEY_LAST_DATE, today);
      localStorage.setItem(STORAGE_KEY_STREAK, "1");
    } else if (lastDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (lastDate === yesterday) {
        streak += 1;
      } else {
        streak = 1; // Reset streak if missed day
      }
      localStorage.setItem(STORAGE_KEY_LAST_DATE, today);
      localStorage.setItem(STORAGE_KEY_STREAK, streak.toString());

      if (streak >= 3) {
        unlockAchievement("DEVOTED_MANGAKA");
      }
    }
    return streak;
  }

  function getUnlockedAchievements() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ACHIEVEMENTS);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function unlockAchievement(id) {
    const unlocked = getUnlockedAchievements();
    if (unlocked[id]) return; // Already unlocked

    const def = ACHIEVEMENTS_DEF.find(a => a.id === id);
    if (!def) return;

    unlocked[id] = {
      unlockedAt: new Date().toISOString(),
      xpAwarded: def.xp
    };

    try {
      localStorage.setItem(STORAGE_KEY_ACHIEVEMENTS, JSON.stringify(unlocked));
    } catch (e) {}

    awardXP(def.xp, `Achievement Unlocked: ${def.title}!`);
    showAchievementBanner(def);
  }

  // ==========================================
  // XP AWARDING & CELEBRATIONS
  // ==========================================
  function awardXP(points, reason) {
    if (!points || points <= 0) return;

    const currentXP = getXP();
    const oldLevelData = calculateLevel(currentXP);
    const newXP = currentXP + points;
    setXP(newXP);
    const newLevelData = calculateLevel(newXP);

    updateHeaderBadge();
    showFloatingXPToast(points, reason);

    if (newLevelData.level > oldLevelData.level) {
      showLevelUpCelebration(newLevelData);
    }
  }

  function showFloatingXPToast(points, reason) {
    const container = document.getElementById("appToastContainer");
    if (!container) return;

    const el = document.createElement("div");
    el.className = "app-toast-item glass-panel";
    el.style.cssText = "display: flex; align-items: center; gap: 10px; padding: 10px 16px; border-radius: 8px; border: 1px solid rgba(0, 245, 212, 0.45); background: rgba(10, 12, 18, 0.94); box-shadow: 0 4px 20px rgba(0, 245, 212, 0.25); animation: toastSlideIn 0.25s ease-out; pointer-events: auto;";

    el.innerHTML = `
      <div style="width: 28px; height: 28px; border-radius: 6px; background: rgba(0, 245, 212, 0.15); border: 1px solid var(--neon-cyan); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
        <span style="font-family: var(--font-mono); font-size: 0.70rem; font-weight: 800; color: var(--neon-cyan);">XP</span>
      </div>
      <div>
        <div style="font-family: var(--font-mono); font-size: 0.78rem; font-weight: 800; color: #fff;">+${points} XP</div>
        <div style="font-size: 0.70rem; color: var(--text-muted);">${escapeHtml(reason || "Studio Progression")}</div>
      </div>
    `;

    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";
      el.style.transition = "all 0.3s ease";
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }

  function showAchievementBanner(def) {
    const container = document.getElementById("appToastContainer");
    if (!container) return;

    const el = document.createElement("div");
    el.className = "app-toast-item glass-panel";
    el.style.cssText = "display: flex; align-items: center; gap: 12px; padding: 12px 18px; border-radius: 10px; border: 1.5px solid #f59e0b; background: rgba(18, 15, 10, 0.96); box-shadow: 0 6px 30px rgba(245, 158, 11, 0.35); animation: toastSlideIn 0.3s ease-out; pointer-events: auto;";

    el.innerHTML = `
      <div style="width: 36px; height: 36px; border-radius: 8px; background: rgba(245, 158, 11, 0.2); border: 1.5px solid #f59e0b; display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 0 15px rgba(245, 158, 11, 0.5);">
        <i data-lucide="${def.icon || 'award'}" style="width: 18px; height: 18px; color: #f59e0b;"></i>
      </div>
      <div>
        <div style="font-family: var(--font-mono); font-size: 0.65rem; font-weight: 800; color: #f59e0b; letter-spacing: 0.08em; text-transform: uppercase;">TROPHY UNLOCKED!</div>
        <div style="font-size: 0.88rem; font-weight: 800; color: #fff;">${escapeHtml(def.title)}</div>
        <div style="font-size: 0.72rem; color: #cbd5e1;">${escapeHtml(def.desc)}</div>
      </div>
    `;

    container.appendChild(el);
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }

    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";
      el.style.transition = "all 0.3s ease";
      setTimeout(() => el.remove(), 300);
    }, 4500);
  }

  function showLevelUpCelebration(levelData) {
    const container = document.getElementById("appToastContainer");
    if (!container) return;

    const el = document.createElement("div");
    el.className = "app-toast-item glass-panel";
    el.style.cssText = "display: flex; align-items: center; gap: 14px; padding: 14px 20px; border-radius: 10px; border: 1.5px solid var(--neon-cyan); background: rgba(8, 20, 28, 0.98); box-shadow: 0 0 35px rgba(0, 245, 212, 0.45); animation: toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1); pointer-events: auto;";

    el.innerHTML = `
      <div style="width: 42px; height: 42px; border-radius: 50%; background: rgba(0, 245, 212, 0.2); border: 2px solid var(--neon-cyan); display: flex; align-items: center; justify-content: center; flex-shrink: 0; box-shadow: 0 0 20px rgba(0, 245, 212, 0.6);">
        <i data-lucide="zap" style="width: 22px; height: 22px; color: var(--neon-cyan);"></i>
      </div>
      <div>
        <div style="font-family: var(--font-mono); font-size: 0.68rem; font-weight: 800; color: var(--neon-cyan); letter-spacing: 0.1em; text-transform: uppercase;">STUDIO LEVEL UP!</div>
        <div style="font-size: 1.05rem; font-weight: 900; color: #fff;">LEVEL ${levelData.level} • ${escapeHtml(levelData.tier)}</div>
        <div style="font-size: 0.74rem; color: var(--text-secondary);">Your studio publishing tier has advanced!</div>
      </div>
    `;

    container.appendChild(el);
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }

    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";
      el.style.transition = "all 0.3s ease";
      setTimeout(() => el.remove(), 300);
    }, 5500);
  }

  // ==========================================
  // PROJECT READINESS ("COMBAT SCORE")
  // ==========================================
  function computeProjectReadiness() {
    let score = 0;
    const breakdown = {
      market: 0,
      lore: 0,
      story: 0,
      art: 0,
      publishing: 0
    };

    try {
      // Check active project
      const activeProject = window.ProjectManager?.getActiveProject() || {};
      const title = activeProject.title || "";
      const logline = activeProject.logline || "";
      const cover = activeProject.cover_image || "";

      if (title.trim()) score += 10;
      if (logline.trim().length > 10) score += 15;
      if (cover) score += 15;

      // Check characters in Series Bible
      const characters = JSON.parse(localStorage.getItem("comic_bible_characters") || "[]");
      if (characters.length > 0) {
        breakdown.lore += 15;
        score += Math.min(20, characters.length * 5);
      }

      // Check story outline
      const outline = localStorage.getItem("comic_bible_outline");
      if (outline && outline.length > 30) {
        breakdown.story += 15;
        score += 15;
      }

      // Check KDP / Pricing
      const kdpSim = localStorage.getItem("comic_kdp_profit_calc");
      if (kdpSim) {
        breakdown.publishing += 15;
        score += 15;
      }

      // Market research engagement
      const hasScanned = !!localStorage.getItem("comic_radar_last_scan");
      if (hasScanned) {
        breakdown.market += 10;
        score += 10;
      }
    } catch (e) {}

    const finalPercent = Math.min(100, Math.max(10, score));
    let rank = "E";
    let rankColor = "#94a3b8";

    if (finalPercent >= 90) { rank = "SSS"; rankColor = "#ec4899"; }
    else if (finalPercent >= 80) { rank = "S"; rankColor = "#f59e0b"; }
    else if (finalPercent >= 65) { rank = "A"; rankColor = "var(--neon-cyan)"; }
    else if (finalPercent >= 50) { rank = "B"; rankColor = "var(--neon-blue)"; }
    else if (finalPercent >= 35) { rank = "C"; rankColor = "var(--neon-emerald)"; }
    else if (finalPercent >= 20) { rank = "D"; rankColor = "#cbd5e1"; }

    return {
      percent: finalPercent,
      rank,
      rankColor,
      breakdown
    };
  }

  // ==========================================
  // UI UPDATES & MODAL
  // ==========================================
  function updateHeaderBadge() {
    const data = calculateLevel(getXP());
    const streak = getStreak();

    const lvlEl = document.getElementById("headerPlayerLevel");
    const barEl = document.getElementById("headerMiniXpBar");
    const streakEl = document.getElementById("headerStreakCount");

    if (lvlEl) lvlEl.textContent = `LVL ${data.level}`;
    if (barEl) barEl.style.width = `${data.percent}%`;
    if (streakEl) streakEl.textContent = `${streak}d`;
  }

  function openDossierModal() {
    let modal = document.getElementById("studioDossierModal");
    if (!modal) {
      createDossierModal();
      modal = document.getElementById("studioDossierModal");
    }
    renderDossierModalContent();
    modal.style.display = "flex";

    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function closeDossierModal() {
    const modal = document.getElementById("studioDossierModal");
    if (modal) modal.style.display = "none";
  }

  function createDossierModal() {
    const el = document.createElement("div");
    el.id = "studioDossierModal";
    el.style.cssText = "display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(5, 7, 12, 0.88); backdrop-filter: blur(12px); z-index: 99999; justify-content: center; align-items: center; padding: 20px; box-sizing: border-box;";
    el.innerHTML = `
      <div class="glass-panel" style="width: 100%; max-width: 680px; max-height: 88vh; overflow-y: auto; background: rgba(11, 13, 19, 0.98); border: 1px solid rgba(0, 245, 212, 0.35); box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8), 0 0 30px rgba(0, 245, 212, 0.15); border-radius: 14px; padding: 26px; box-sizing: border-box;">
        <div id="studioDossierModalBody"></div>
      </div>
    `;
    document.body.appendChild(el);
  }

  function renderDossierModalContent() {
    const body = document.getElementById("studioDossierModalBody");
    if (!body) return;

    const lvlData = calculateLevel(getXP());
    const streak = getStreak();
    const readiness = computeProjectReadiness();
    const unlocked = getUnlockedAchievements();

    let trophiesHtml = "";
    ACHIEVEMENTS_DEF.forEach(a => {
      const isUnlocked = !!unlocked[a.id];
      const glowStyle = isUnlocked
        ? "background: rgba(0, 245, 212, 0.08); border: 1px solid rgba(0, 245, 212, 0.4); box-shadow: 0 0 15px rgba(0, 245, 212, 0.15);"
        : "background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.06); opacity: 0.5;";

      trophiesHtml += `
        <div style="padding: 10px 12px; border-radius: 8px; display: flex; align-items: center; gap: 10px; ${glowStyle}">
          <div style="width: 32px; height: 32px; border-radius: 6px; background: ${isUnlocked ? 'rgba(0, 245, 212, 0.2)' : 'rgba(255, 255, 255, 0.05)'}; border: 1px solid ${isUnlocked ? 'var(--neon-cyan)' : 'rgba(255, 255, 255, 0.1)'}; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <i data-lucide="${a.icon}" style="width: 16px; height: 16px; color: ${isUnlocked ? 'var(--neon-cyan)' : '#64748b'};"></i>
          </div>
          <div style="flex: 1; min-width: 0;">
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <span style="font-size: 0.80rem; font-weight: 700; color: ${isUnlocked ? '#fff' : '#94a3b8'};">${escapeHtml(a.title)}</span>
              <span style="font-family: var(--font-mono); font-size: 0.65rem; color: ${isUnlocked ? 'var(--neon-cyan)' : '#64748b'}; font-weight: 700;">+${a.xp} XP</span>
            </div>
            <div style="font-size: 0.68rem; color: var(--text-dim); line-height: 1.3; margin-top: 2px;">${escapeHtml(a.desc)}</div>
          </div>
        </div>
      `;
    });

    body.innerHTML = `
      <!-- Modal Header -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid rgba(255, 255, 255, 0.08); padding-bottom: 16px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 14px;">
          <div style="width: 50px; height: 50px; border-radius: 10px; background: radial-gradient(circle, rgba(0, 245, 212, 0.25) 0%, rgba(13, 15, 22, 0.95) 100%); border: 1.5px solid var(--neon-cyan); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(0, 245, 212, 0.35);">
            <i data-lucide="award" style="width: 26px; height: 26px; color: var(--neon-cyan);"></i>
          </div>
          <div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <h3 style="font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0;">Studio Dossier & Trophy Cabinet</h3>
              <span class="tag-pill" style="background: rgba(0, 245, 212, 0.15); color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.35); font-weight: 800; font-size: 0.68rem;">LVL ${lvlData.level}</span>
            </div>
            <div style="font-family: var(--font-mono); font-size: 0.76rem; color: ${lvlData.tierColor}; font-weight: 700; margin-top: 3px;">
              ${escapeHtml(lvlData.tier)} • ${streak} Day Production Streak 🔥
            </div>
          </div>
        </div>
        <button onclick="window.GamificationEngine?.closeDossierModal()" class="btn-subtle" style="padding: 4px 8px; border-radius: 6px;" title="Close">
          <i data-lucide="x" style="width: 16px; height: 16px;"></i>
        </button>
      </div>

      <!-- Level Progress Bar Card -->
      <div style="background: rgba(0, 0, 0, 0.4); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 14px 18px; margin-bottom: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase;">Progression to Next Tier</span>
          <span style="font-family: var(--font-mono); font-size: 0.74rem; font-weight: 700; color: #fff;">${lvlData.currentXP} / ${lvlData.currentXP + (lvlData.neededXP - lvlData.progressXP)} XP (${lvlData.percent}%)</span>
        </div>
        <div style="width: 100%; height: 8px; background: rgba(255, 255, 255, 0.08); border-radius: 4px; overflow: hidden;">
          <div style="width: ${lvlData.percent}%; height: 100%; background: linear-gradient(90deg, var(--neon-cyan), var(--neon-blue)); border-radius: 4px; transition: width 0.3s ease;"></div>
        </div>
      </div>

      <!-- Active Project Readiness RPG Card -->
      <div style="background: rgba(0, 0, 0, 0.4); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 10px; padding: 14px 18px; margin-bottom: 22px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
          <div>
            <span style="font-family: var(--font-mono); font-size: 0.68rem; color: var(--neon-cyan); font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em;">ACTIVE SERIES COMBAT READINESS</span>
            <div style="font-size: 0.88rem; font-weight: 800; color: #fff; margin-top: 2px;">Market & Production Launch Score</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <div style="font-family: var(--font-mono); font-size: 1.5rem; font-weight: 900; color: ${readiness.rankColor}; text-shadow: 0 0 15px ${readiness.rankColor};">
              RANK ${readiness.rank}
            </div>
            <span style="font-family: var(--font-mono); font-size: 0.82rem; color: var(--text-dim);">(${readiness.percent}%)</span>
          </div>
        </div>
        <!-- Mini 5-Stage Readiness Pipeline Track -->
        <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; text-align: center;">
          <div style="padding: 6px; background: rgba(255, 255, 255, 0.03); border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.06);">
            <div style="font-family: var(--font-mono); font-size: 0.60rem; color: var(--text-dim);">1. MARKET</div>
            <div style="font-weight: 800; font-size: 0.74rem; color: var(--neon-cyan); margin-top: 2px;">${readiness.breakdown.market > 0 ? '✓ Ready' : 'Pending'}</div>
          </div>
          <div style="padding: 6px; background: rgba(255, 255, 255, 0.03); border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.06);">
            <div style="font-family: var(--font-mono); font-size: 0.60rem; color: var(--text-dim);">2. SERIES</div>
            <div style="font-weight: 800; font-size: 0.74rem; color: var(--neon-purple); margin-top: 2px;">${readiness.breakdown.lore > 0 ? '✓ Ready' : 'Pending'}</div>
          </div>
          <div style="padding: 6px; background: rgba(255, 255, 255, 0.03); border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.06);">
            <div style="font-family: var(--font-mono); font-size: 0.60rem; color: var(--text-dim);">3. STORY</div>
            <div style="font-weight: 800; font-size: 0.74rem; color: var(--neon-blue); margin-top: 2px;">${readiness.breakdown.story > 0 ? '✓ Ready' : 'Pending'}</div>
          </div>
          <div style="padding: 6px; background: rgba(255, 255, 255, 0.03); border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.06);">
            <div style="font-family: var(--font-mono); font-size: 0.60rem; color: var(--text-dim);">4. ART</div>
            <div style="font-weight: 800; font-size: 0.74rem; color: var(--neon-emerald); margin-top: 2px;">${readiness.breakdown.art > 0 ? '✓ Ready' : 'Pending'}</div>
          </div>
          <div style="padding: 6px; background: rgba(255, 255, 255, 0.03); border-radius: 6px; border: 1px solid rgba(255, 255, 255, 0.06);">
            <div style="font-family: var(--font-mono); font-size: 0.60rem; color: var(--text-dim);">5. PUBLISH</div>
            <div style="font-weight: 800; font-size: 0.74rem; color: #f59e0b; margin-top: 2px;">${readiness.breakdown.publishing > 0 ? '✓ Ready' : 'Pending'}</div>
          </div>
        </div>
      </div>

      <!-- Trophy Cabinet Header -->
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
        <span style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--text-dim); text-transform: uppercase; letter-spacing: 0.06em;">
          TROPHY CABINET (${Object.keys(unlocked).length} / ${ACHIEVEMENTS_DEF.length} UNLOCKED)
        </span>
      </div>

      <!-- Trophies Grid -->
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px;">
        ${trophiesHtml}
      </div>
    `;
  }

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // ==========================================
  // INITIALIZATION & HOOKS
  // ==========================================
  function init() {
    updateDailyStreak();
    updateHeaderBadge();

    // Hook into global workflow actions
    window.addEventListener("comic_radar_scan_completed", function () {
      awardXP(75, "Market Radar Scan Completed");
      unlockAchievement("RADAR_OPERATOR");
    });

    window.addEventListener("comic_project_created", function () {
      awardXP(100, "New Series Project Forged");
      unlockAchievement("FIRST_SPARK");
    });

    window.addEventListener("comic_character_saved", function () {
      awardXP(40, "Character Bible Entry Saved");
      unlockAchievement("CAST_ARCHITECT");
    });

    window.addEventListener("comic_kdp_simulated", function () {
      awardXP(50, "KDP Profit Matrix Computed");
      unlockAchievement("PROFIT_STRATEGIST");
    });
  }

  GamificationEngine.awardXP = awardXP;
  GamificationEngine.unlockAchievement = unlockAchievement;
  GamificationEngine.calculateLevel = calculateLevel;
  GamificationEngine.computeProjectReadiness = computeProjectReadiness;
  GamificationEngine.openDossierModal = openDossierModal;
  GamificationEngine.closeDossierModal = closeDossierModal;
  GamificationEngine.init = init;

  window.GamificationEngine = GamificationEngine;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
