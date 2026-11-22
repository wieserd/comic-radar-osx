/**
 * Comic Radar OS - Manga Storyboard & Panel Planner (Nemuri / ネーム)
 * static/js/modules/storyboardPlanner.js
 *
 * Provides:
 * 1. 200-Page Manga Navigator & Chapter selector with keyboard arrow shortcuts.
 * 2. Visual 200P Filmstrip Map with real-time status indicators (Empty / Planned / Sketched).
 * 3. Granular per-panel breakdown:
 *    - Shot Type (CU, MS, Wide, High Angle, Low Angle, OTS, Splash, etc.)
 *    - Canonical Cast attribution from Series Bible
 *    - Character emotion / pose direction ("Mann mit Hut, verärgert", "Frau spricht, ängstlich")
 *    - Visual composition & action description
 *    - Dialogue, speech balloons, and SFX / onomatopoeia
 * 4. Interactive MS Paint-Style Sketchpad per panel:
 *    - Pencil, Eraser, Line widths, Manga sketch colors
 *    - Undo and Clear support
 *    - Direct Image File Upload & Drag-and-Drop for external scans/thumbnails
 */

(function () {
  "use strict";

  const SHOT_TYPES = [
    "Medium Shot (MS)",
    "Close-up (CU)",
    "Extreme Close-up (ECU)",
    "Long / Wide Shot (WS)",
    "Establishing Shot",
    "High Angle (Bird's Eye)",
    "Low Angle (Worm's Eye)",
    "Over-the-Shoulder (OTS)",
    "Dutch Tilt / Dynamic",
    "Splash / Climax Panel",
    "Insert / Detail Shot"
  ];

  const StoryboardPlanner = {
    currentPage: 1,
    totalPages: 200,
    currentChapter: "CH 1",
    currentPanels: [],
    canonicalCast: [],
    canonicalLocations: [],
    activeSlug: "rewrite-the-gallows",
    manifest: null,
    canvasContexts: {}, // panel_id -> { ctx, canvas, isDrawing, tool, color, size, undoStack }
    autoSaveTimeout: null,
    keyboardRegistered: false,

    init: async function () {
      this.resolveActiveProject();
      this.bindKeyboardShortcuts();
      await this.loadCanonicalEntities();
      await this.loadManifest();
      await this.loadPage(this.currentPage);
    },

    resolveActiveProject: function () {
      const storedSlug = localStorage.getItem("comic_radar_active_project_slug");
      if (storedSlug && storedSlug.trim()) {
        this.activeSlug = storedSlug.trim();
      }

      // Update UI title badges
      const titleEl = document.querySelector("#view-storyboard-planner .module-active-project-title");
      if (titleEl) {
        const title = localStorage.getItem("comic_radar_active_project_title") || this.activeSlug.replace(/-/g, " ");
        titleEl.textContent = title.toUpperCase();
      }
    },

    bindKeyboardShortcuts: function () {
      if (this.keyboardRegistered) return;
      this.keyboardRegistered = true;

      window.addEventListener("keydown", (e) => {
        const view = document.getElementById("view-storyboard-planner");
        if (!view || !view.classList.contains("active")) return;

        // Ignore when user is typing inside an input, textarea, or select
        const tag = (e.target.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select" || e.target.isContentEditable) {
          return;
        }

        if (e.key === "ArrowLeft") {
          e.preventDefault();
          this.prevPage();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          this.nextPage();
        }
      });
    },

    loadCanonicalEntities: async function () {
      try {
        const res = await fetch(`/api/production/entities/${encodeURIComponent(this.activeSlug)}`);
        const data = await res.json();
        if (data && data.success) {
          this.canonicalCast = Array.isArray(data.cast) ? data.cast : [];
          this.canonicalLocations = Array.isArray(data.locations) ? data.locations : [];
        }
      } catch (err) {
        console.warn("[StoryboardPlanner] Could not load canonical entities:", err);
      }
    },

    loadManifest: async function () {
      try {
        const res = await fetch(`/api/production/storyboard/manifest/${encodeURIComponent(this.activeSlug)}?chapter_num=${encodeURIComponent(this.currentChapter)}`);
        const data = await res.json();
        if (data && data.success) {
          this.manifest = data.manifest;
          this.updateFilmstripGrid();
        }
      } catch (err) {
        console.warn("[StoryboardPlanner] Could not load manifest:", err);
      }
    },

    onChapterChange: function (val) {
      this.currentChapter = val || "CH 1";
      this.loadManifest();
      this.loadPage(this.currentPage);
    },

    jumpToPage: function (pageNum) {
      let p = parseInt(pageNum, 10);
      if (isNaN(p)) p = 1;
      p = Math.max(1, Math.min(this.totalPages, p));
      this.currentPage = p;
      this.loadPage(this.currentPage);
    },

    prevPage: function () {
      if (this.currentPage > 1) {
        this.saveCurrentPage(false);
        this.currentPage--;
        this.loadPage(this.currentPage);
      }
    },

    nextPage: function () {
      if (this.currentPage < this.totalPages) {
        this.saveCurrentPage(false);
        this.currentPage++;
        this.loadPage(this.currentPage);
      }
    },

    loadPage: async function (pageNum) {
      const pageInput = document.getElementById("sb-page-input");
      if (pageInput) pageInput.value = pageNum;

      const badge = document.getElementById("sb-current-page-badge");
      if (badge) badge.textContent = `PAGE ${String(pageNum).padStart(2, "0")}`;

      const container = document.getElementById("sb-panels-container");
      const emptyState = document.getElementById("sb-empty-state");
      if (container) {
        container.innerHTML = `
          <div style="padding: 30px; text-align: center; color: var(--text-dim);">
            <i data-lucide="loader-2" class="spin-clockwise" style="width: 24px; height: 24px; margin-bottom: 8px; color: var(--neon-cyan);"></i>
            <div>Loading Page ${pageNum} Storyboards...</div>
          </div>
        `;
        if (window.lucide) window.lucide.createIcons();
      }

      try {
        const url = `/api/production/storyboard/page/${encodeURIComponent(this.activeSlug)}/${encodeURIComponent(this.currentChapter)}/${pageNum}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data && data.success) {
          this.currentPanels = Array.isArray(data.panels) ? data.panels : [];
          this.renderPanels();
        } else {
          this.currentPanels = [];
          this.renderPanels();
        }
      } catch (err) {
        console.error("[StoryboardPlanner] Failed to load page:", err);
        this.currentPanels = [];
        this.renderPanels();
      }
    },

    renderPanels: function () {
      const container = document.getElementById("sb-panels-container");
      const emptyState = document.getElementById("sb-empty-state");
      const counterBadge = document.getElementById("sb-panel-counter-badge");

      if (counterBadge) {
        counterBadge.textContent = `${this.currentPanels.length} ${this.currentPanels.length === 1 ? "PANEL" : "PANELS"}`;
      }

      if (!container) return;

      if (this.currentPanels.length === 0) {
        container.innerHTML = "";
        if (emptyState) emptyState.style.display = "block";
        return;
      }

      if (emptyState) emptyState.style.display = "none";
      container.innerHTML = "";
      this.canvasContexts = {};

      this.currentPanels.forEach((panel, idx) => {
        const panelCard = this.createPanelCardElement(panel, idx);
        container.appendChild(panelCard);
        this.initPanelCanvas(panel);
      });

      if (window.lucide) window.lucide.createIcons();
    },

    createPanelCardElement: function (panel, idx) {
      const card = document.createElement("div");
      card.className = "glass-panel";
      card.id = `panel-card-${panel.panel_id}`;
      card.style.padding = "16px";
      card.style.marginBottom = "14px";
      card.style.border = "1px solid rgba(255, 255, 255, 0.12)";
      card.style.background = "rgba(18, 24, 40, 0.85)";

      const shotOptionsHtml = SHOT_TYPES.map(st => {
        const selected = (panel.shot_type === st) ? "selected" : "";
        return `<option value="${st}" ${selected}>${st}</option>`;
      }).join("");

      const castChipsHtml = (panel.characters || []).map(ch => {
        return `
          <span style="display: inline-flex; align-items: center; gap: 4px; background: rgba(0, 245, 212, 0.15); border: 1px solid rgba(0, 245, 212, 0.35); color: var(--neon-cyan); padding: 2px 8px; border-radius: 4px; font-size: 0.72rem; font-family: var(--font-mono);">
            ${escapeHtml(ch)}
            <span style="cursor: pointer; opacity: 0.7;" onclick="window.StoryboardPlanner?.removePanelCharacter('${panel.panel_id}', '${escapeHtml(ch)}')">✕</span>
          </span>
        `;
      }).join("");

      const canonicalCastPickerHtml = this.canonicalCast.map(c => {
        const name = typeof c === "string" ? c : (c.name || "");
        return `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`;
      }).join("");

      card.innerHTML = `
        <!-- Panel Header -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; padding-bottom: 8px; border-bottom: 1px solid rgba(255, 255, 255, 0.08);">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="background: rgba(0, 245, 212, 0.1); border: 1px solid var(--neon-cyan); color: var(--neon-cyan); padding: 3px 10px; border-radius: 4px; font-family: var(--font-mono); font-weight: 800; font-size: 0.82rem;">
              PANEL #${panel.panel_number || (idx + 1)}
            </span>
            <select class="sb-input-shot" onchange="window.StoryboardPlanner?.onPanelFieldChange('${panel.panel_id}')" style="background: rgba(10, 15, 28, 0.9); border: 1px solid rgba(255, 255, 255, 0.2); color: #fff; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; font-family: var(--font-mono);">
              ${shotOptionsHtml}
            </select>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button class="btn-subtle" onclick="window.StoryboardPlanner?.movePanel('${panel.panel_id}', -1)" title="Move Panel Up" style="padding: 2px 7px; font-size: 0.72rem;">▲</button>
            <button class="btn-subtle" onclick="window.StoryboardPlanner?.movePanel('${panel.panel_id}', 1)" title="Move Panel Down" style="padding: 2px 7px; font-size: 0.72rem;">▼</button>
            <button class="btn-subtle" onclick="window.StoryboardPlanner?.deletePanel('${panel.panel_id}')" title="Delete Panel" style="padding: 2px 8px; font-size: 0.72rem; color: var(--neon-pink); border-color: rgba(255, 0, 85, 0.3);">✕ Delete</button>
          </div>
        </div>

        <!-- Panel Two-Column Layout (Left: Structured Direction, Right: MS Paint Sketchpad) -->
        <div style="display: grid; grid-template-columns: 1fr 340px; gap: 18px; align-items: start;">
          
          <!-- LEFT COLUMN: Structured Story/Manga Direction -->
          <div style="display: flex; flex-direction: column; gap: 10px;">
            
            <!-- Characters & Emotion / Pose -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div>
                <label style="display: block; font-size: 0.72rem; font-family: var(--font-mono); color: var(--text-dim); margin-bottom: 4px;">
                  CAST / CHARACTERS:
                </label>
                <div style="display: flex; gap: 6px; align-items: center; margin-bottom: 6px;">
                  <select class="sb-select-cast" onchange="window.StoryboardPlanner?.addPanelCharacter('${panel.panel_id}', this.value); this.value='';" style="flex: 1; background: rgba(10, 15, 28, 0.8); border: 1px solid rgba(255, 255, 255, 0.15); color: #fff; padding: 4px 6px; border-radius: 4px; font-size: 0.78rem;">
                    <option value="">+ Add Cast Member...</option>
                    ${canonicalCastPickerHtml}
                  </select>
                </div>
                <div id="cast-chips-${panel.panel_id}" style="display: flex; flex-wrap: wrap; gap: 4px; min-height: 24px;">
                  ${castChipsHtml}
                </div>
              </div>

              <div>
                <label style="display: block; font-size: 0.72rem; font-family: var(--font-mono); color: var(--text-dim); margin-bottom: 4px;">
                  CHARACTER EMOTION & STATUS:
                </label>
                <input type="text" class="sb-input-emotion" value="${escapeHtml(panel.character_emotion || '')}" placeholder="e.g. Mann mit Hut, verärgert" onchange="window.StoryboardPlanner?.onPanelFieldChange('${panel.panel_id}')" style="width: 100%; box-sizing: border-box; background: rgba(10, 15, 28, 0.8); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 4px; padding: 6px 8px; color: #fff; font-size: 0.82rem;">
              </div>
            </div>

            <!-- Visual Composition & Action -->
            <div>
              <label style="display: block; font-size: 0.72rem; font-family: var(--font-mono); color: var(--text-dim); margin-bottom: 4px;">
                VISUAL COMPOSITION & ACTION:
              </label>
              <textarea class="sb-input-visual" rows="2" placeholder="Visual framing, character blocking, lighting, background detail..." onchange="window.StoryboardPlanner?.onPanelFieldChange('${panel.panel_id}')" style="width: 100%; box-sizing: border-box; background: rgba(10, 15, 28, 0.8); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 4px; padding: 6px 8px; color: #fff; font-size: 0.82rem; resize: vertical;">${escapeHtml(panel.visual_description || '')}</textarea>
            </div>

            <!-- Dialogue, Speech Balloons & SFX -->
            <div>
              <label style="display: block; font-size: 0.72rem; font-family: var(--font-mono); color: var(--text-dim); margin-bottom: 4px;">
                DIALOGUE, BALLOONS & SFX (ONOMATOPOEIA):
              </label>
              <textarea class="sb-input-dialogue" rows="2" placeholder="Frau: 'Wer bist du?!' / SFX: *BAM!* / Balloon: Shout spike" onchange="window.StoryboardPlanner?.onPanelFieldChange('${panel.panel_id}')" style="width: 100%; box-sizing: border-box; background: rgba(10, 15, 28, 0.8); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 4px; padding: 6px 8px; color: #fff; font-size: 0.82rem; resize: vertical;">${escapeHtml(panel.dialogue || '')}</textarea>
            </div>

            <!-- Notes & Editorial Screentone info -->
            <div>
              <label style="display: block; font-size: 0.72rem; font-family: var(--font-mono); color: var(--text-dim); margin-bottom: 4px;">
                EDITORIAL / TONING NOTES:
              </label>
              <input type="text" class="sb-input-notes" value="${escapeHtml(panel.notes || '')}" placeholder="e.g. 60L 10% screentone on background shadow; speedlines toward center" onchange="window.StoryboardPlanner?.onPanelFieldChange('${panel.panel_id}')" style="width: 100%; box-sizing: border-box; background: rgba(10, 15, 28, 0.8); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 4px; padding: 5px 8px; color: #fff; font-size: 0.78rem;">
            </div>

          </div>

          <!-- RIGHT COLUMN: Visual Storyboard Sketchpad (MS Paint style) -->
          <div style="background: rgba(10, 14, 26, 0.9); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 6px; padding: 8px; display: flex; flex-direction: column; gap: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px;">
              <span style="font-size: 0.72rem; font-family: var(--font-mono); color: var(--neon-cyan); font-weight: 700;">
                PANEL SKETCHPAD (MS PAINT)
              </span>
              <div style="display: flex; gap: 4px;">
                <button class="btn-subtle" onclick="window.StoryboardPlanner?.undoCanvas('${panel.panel_id}')" title="Undo Stroke" style="padding: 2px 6px; font-size: 0.7rem;">↩</button>
                <button class="btn-subtle" onclick="window.StoryboardPlanner?.clearCanvas('${panel.panel_id}')" title="Clear Canvas" style="padding: 2px 6px; font-size: 0.7rem;">🗑️</button>
                <button class="btn-subtle" onclick="window.StoryboardPlanner?.downloadCanvas('${panel.panel_id}')" title="Export PNG" style="padding: 2px 6px; font-size: 0.7rem;">💾</button>
              </div>
            </div>

            <!-- Sketch Toolbar: Pen, Eraser, Brush Width, Color swatches -->
            <div style="display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.3); padding: 4px 6px; border-radius: 4px; font-size: 0.72rem;">
              <div style="display: flex; gap: 4px; align-items: center;">
                <button class="sb-tool-btn active" id="tool-pen-${panel.panel_id}" onclick="window.StoryboardPlanner?.setTool('${panel.panel_id}', 'pen')" title="Pencil / Pen" style="background: rgba(0, 245, 212, 0.2); border: 1px solid var(--neon-cyan); color: #fff; border-radius: 3px; padding: 2px 6px; cursor: pointer;">✏️</button>
                <button class="sb-tool-btn" id="tool-eraser-${panel.panel_id}" onclick="window.StoryboardPlanner?.setTool('${panel.panel_id}', 'eraser')" title="Eraser" style="background: transparent; border: 1px solid rgba(255,255,255,0.2); color: #fff; border-radius: 3px; padding: 2px 6px; cursor: pointer;">🧹</button>
                <select onchange="window.StoryboardPlanner?.setSize('${panel.panel_id}', this.value)" style="background: transparent; border: 1px solid rgba(255,255,255,0.2); color: #fff; border-radius: 3px; font-size: 0.7rem; padding: 1px 3px;">
                  <option value="2">2px (Fine)</option>
                  <option value="5" selected>5px (Med)</option>
                  <option value="12">12px (Bold)</option>
                </select>
              </div>

              <!-- Quick Swatches -->
              <div style="display: flex; gap: 4px; align-items: center;">
                <span onclick="window.StoryboardPlanner?.setColor('${panel.panel_id}', '#ffffff')" title="White" style="display: inline-block; width: 14px; height: 14px; background: #ffffff; border-radius: 50%; cursor: pointer; border: 1px solid #666;"></span>
                <span onclick="window.StoryboardPlanner?.setColor('${panel.panel_id}', '#2563eb')" title="Sketch Blue" style="display: inline-block; width: 14px; height: 14px; background: #2563eb; border-radius: 50%; cursor: pointer; border: 1px solid #666;"></span>
                <span onclick="window.StoryboardPlanner?.setColor('${panel.panel_id}', '#ef4444')" title="Action Red" style="display: inline-block; width: 14px; height: 14px; background: #ef4444; border-radius: 50%; cursor: pointer; border: 1px solid #666;"></span>
                <span onclick="window.StoryboardPlanner?.setColor('${panel.panel_id}', '#111827')" title="Black" style="display: inline-block; width: 14px; height: 14px; background: #111827; border-radius: 50%; cursor: pointer; border: 1px solid #666;"></span>
              </div>
            </div>

            <!-- Canvas Element + Drag-and-Drop Area -->
            <div style="position: relative; width: 320px; height: 210px; background: #1e293b; border-radius: 4px; overflow: hidden; border: 1px solid rgba(255,255,255,0.15);" ondragover="event.preventDefault()" ondrop="window.StoryboardPlanner?.handleCanvasDrop('${panel.panel_id}', event)">
              <canvas id="canvas-${panel.panel_id}" width="320" height="210" style="display: block; width: 320px; height: 210px; cursor: crosshair; touch-action: none; background: #ffffff;"></canvas>
            </div>

            <!-- Upload File Button -->
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 2px;">
              <label style="font-size: 0.7rem; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; gap: 4px;">
                <i data-lucide="upload" style="width: 11px; height: 11px;"></i> Upload Thumbnail / Scan
                <input type="file" accept="image/*" style="display: none;" onchange="window.StoryboardPlanner?.handleCanvasFileUpload('${panel.panel_id}', this.files)">
              </label>
              <span style="font-size: 0.65rem; color: var(--text-dim); font-family: var(--font-mono);">or Drag & Drop</span>
            </div>

          </div>

        </div>
      `;

      return card;
    },

    initPanelCanvas: function (panel) {
      const canvas = document.getElementById(`canvas-${panel.panel_id}`);
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Fill white background initially
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const state = {
        ctx: ctx,
        canvas: canvas,
        isDrawing: false,
        tool: "pen",
        color: "#111827",
        size: 5,
        undoStack: []
      };
      this.canvasContexts[panel.panel_id] = state;

      // If sketch image data exists, draw it onto canvas
      if (panel.sketch_image_data && panel.sketch_image_data.startsWith("data:image")) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          this.pushUndoSnapshot(panel.panel_id);
        };
        img.src = panel.sketch_image_data;
      } else {
        this.pushUndoSnapshot(panel.panel_id);
      }

      // Mouse drawing event listeners
      const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
          x: (clientX - rect.left) * (canvas.width / rect.width),
          y: (clientY - rect.top) * (canvas.height / rect.height)
        };
      };

      const startDraw = (e) => {
        e.preventDefault();
        state.isDrawing = true;
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
      };

      const draw = (e) => {
        if (!state.isDrawing) return;
        e.preventDefault();
        const pos = getPos(e);

        ctx.strokeStyle = state.tool === "eraser" ? "#ffffff" : state.color;
        ctx.lineWidth = state.tool === "eraser" ? state.size * 2 : state.size;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      };

      const stopDraw = (e) => {
        if (!state.isDrawing) return;
        state.isDrawing = false;
        ctx.closePath();
        this.pushUndoSnapshot(panel.panel_id);
        this.scheduleAutoSave();
      };

      canvas.addEventListener("mousedown", startDraw);
      canvas.addEventListener("mousemove", draw);
      canvas.addEventListener("mouseup", stopDraw);
      canvas.addEventListener("mouseleave", stopDraw);

      canvas.addEventListener("touchstart", startDraw);
      canvas.addEventListener("touchmove", draw);
      canvas.addEventListener("touchend", stopDraw);
    },

    pushUndoSnapshot: function (panelId) {
      const state = this.canvasContexts[panelId];
      if (!state) return;
      try {
        const data = state.ctx.getImageData(0, 0, state.canvas.width, state.canvas.height);
        state.undoStack.push(data);
        if (state.undoStack.length > 20) state.undoStack.shift();
      } catch (e) {
        // ignore cross-origin tainted canvas if external image
      }
    },

    undoCanvas: function (panelId) {
      const state = this.canvasContexts[panelId];
      if (!state || state.undoStack.length <= 1) return;
      state.undoStack.pop(); // Pop current
      const prev = state.undoStack[state.undoStack.length - 1];
      if (prev) {
        state.ctx.putImageData(prev, 0, 0);
        this.scheduleAutoSave();
      }
    },

    clearCanvas: function (panelId) {
      const state = this.canvasContexts[panelId];
      if (!state) return;
      state.ctx.fillStyle = "#ffffff";
      state.ctx.fillRect(0, 0, state.canvas.width, state.canvas.height);
      this.pushUndoSnapshot(panelId);
      this.scheduleAutoSave();
    },

    downloadCanvas: function (panelId) {
      const state = this.canvasContexts[panelId];
      if (!state) return;
      const dataUrl = state.canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `panel-${panelId}.png`;
      a.click();
    },

    setTool: function (panelId, tool) {
      const state = this.canvasContexts[panelId];
      if (!state) return;
      state.tool = tool;

      const penBtn = document.getElementById(`tool-pen-${panelId}`);
      const eraserBtn = document.getElementById(`tool-eraser-${panelId}`);
      if (penBtn && eraserBtn) {
        if (tool === "pen") {
          penBtn.style.background = "rgba(0, 245, 212, 0.2)";
          penBtn.style.borderColor = "var(--neon-cyan)";
          eraserBtn.style.background = "transparent";
          eraserBtn.style.borderColor = "rgba(255,255,255,0.2)";
        } else {
          eraserBtn.style.background = "rgba(255, 0, 85, 0.2)";
          eraserBtn.style.borderColor = "var(--neon-pink)";
          penBtn.style.background = "transparent";
          penBtn.style.borderColor = "rgba(255,255,255,0.2)";
        }
      }
    },

    setSize: function (panelId, size) {
      const state = this.canvasContexts[panelId];
      if (!state) return;
      state.size = parseInt(size, 10) || 5;
    },

    setColor: function (panelId, color) {
      const state = this.canvasContexts[panelId];
      if (!state) return;
      state.color = color;
      this.setTool(panelId, "pen");
    },

    handleCanvasFileUpload: function (panelId, files) {
      if (!files || files.length === 0) return;
      const file = files[0];
      const state = this.canvasContexts[panelId];
      if (!state) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          state.ctx.drawImage(img, 0, 0, state.canvas.width, state.canvas.height);
          this.pushUndoSnapshot(panelId);
          this.scheduleAutoSave();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    },

    handleCanvasDrop: function (panelId, event) {
      event.preventDefault();
      const files = event.dataTransfer?.files;
      if (files && files.length > 0) {
        this.handleCanvasFileUpload(panelId, files);
      }
    },

    addPanelCharacter: function (panelId, characterName) {
      if (!characterName || !characterName.trim()) return;
      const panel = this.currentPanels.find(p => p.panel_id === panelId);
      if (!panel) return;

      if (!panel.characters) panel.characters = [];
      const clean = characterName.trim();
      if (!panel.characters.includes(clean)) {
        panel.characters.push(clean);
        this.refreshPanelCastChips(panel);
        this.scheduleAutoSave();
      }
    },

    removePanelCharacter: function (panelId, characterName) {
      const panel = this.currentPanels.find(p => p.panel_id === panelId);
      if (!panel || !panel.characters) return;

      panel.characters = panel.characters.filter(c => c !== characterName);
      this.refreshPanelCastChips(panel);
      this.scheduleAutoSave();
    },

    refreshPanelCastChips: function (panel) {
      const container = document.getElementById(`cast-chips-${panel.panel_id}`);
      if (!container) return;

      container.innerHTML = (panel.characters || []).map(ch => {
        return `
          <span style="display: inline-flex; align-items: center; gap: 4px; background: rgba(0, 245, 212, 0.15); border: 1px solid rgba(0, 245, 212, 0.35); color: var(--neon-cyan); padding: 2px 8px; border-radius: 4px; font-size: 0.72rem; font-family: var(--font-mono);">
            ${escapeHtml(ch)}
            <span style="cursor: pointer; opacity: 0.7;" onclick="window.StoryboardPlanner?.removePanelCharacter('${panel.panel_id}', '${escapeHtml(ch)}')">✕</span>
          </span>
        `;
      }).join("");
    },

    onPanelFieldChange: function (panelId) {
      this.scheduleAutoSave();
    },

    onPageMetaChange: function () {
      this.scheduleAutoSave();
    },

    scheduleAutoSave: function () {
      const statusEl = document.getElementById("sb-save-status");
      if (statusEl) statusEl.textContent = "Unsaved edits...";

      clearTimeout(this.autoSaveTimeout);
      this.autoSaveTimeout = setTimeout(() => {
        this.saveCurrentPage(true);
      }, 1500);
    },

    addPanel: function () {
      const nextPanelNumber = this.currentPanels.length + 1;
      const newPanelId = `panel-${this.activeSlug}-${this.currentChapter}-p${this.currentPage}-n${nextPanelNumber}-${Date.now().toString().slice(-4)}`;

      const newPanel = {
        panel_id: newPanelId,
        project_slug: this.activeSlug,
        chapter_num: this.currentChapter,
        page_number: this.currentPage,
        panel_number: nextPanelNumber,
        shot_type: "Medium Shot (MS)",
        characters: [],
        character_emotion: "",
        dialogue: "",
        visual_description: "",
        location_note: "",
        sketch_image_data: "",
        notes: ""
      };

      this.currentPanels.push(newPanel);
      this.renderPanels();
      this.saveCurrentPage(true);
    },

    deletePanel: async function (panelId) {
      if (!confirm("Are you sure you want to delete this panel?")) return;

      try {
        await fetch("/api/production/storyboard/panel/delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ panel_id: panelId })
        });

        this.currentPanels = this.currentPanels.filter(p => p.panel_id !== panelId);
        // Re-number panels
        this.currentPanels.forEach((p, i) => p.panel_number = i + 1);
        this.renderPanels();
        await this.saveCurrentPage(false);
      } catch (err) {
        console.error("[StoryboardPlanner] Delete failed:", err);
      }
    },

    movePanel: function (panelId, direction) {
      const idx = this.currentPanels.findIndex(p => p.panel_id === panelId);
      if (idx === -1) return;

      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= this.currentPanels.length) return;

      // Swap
      const temp = this.currentPanels[idx];
      this.currentPanels[idx] = this.currentPanels[targetIdx];
      this.currentPanels[targetIdx] = temp;

      // Re-number
      this.currentPanels.forEach((p, i) => p.panel_number = i + 1);
      this.renderPanels();
      this.scheduleAutoSave();
    },

    applyTemplate: function (templateName) {
      if (this.currentPanels.length > 0) {
        if (!confirm("This will replace current panels on this page with the preset. Proceed?")) return;
      }

      this.currentPanels = [];
      const presets = {
        "4koma": [
          { shot: "Establishing Shot", emotion: "Gelassen", dialogue: "Einführung in die Situation", desc: "Setting the scene (Ki)" },
          { shot: "Medium Shot (MS)", emotion: "Konzentriert", dialogue: "Fortführung der Handlung", desc: "Development of event (Shō)" },
          { shot: "Close-up (CU)", emotion: "Überrascht / Schockiert", dialogue: "Unerwarteter Twist", desc: "Climax / Turning point (Ten)" },
          { shot: "Dutch Tilt / Dynamic", emotion: "Verwirrt / Lachend", dialogue: "Pointe / Auflösung", desc: "Punchline / Resolution (Ketsu)" }
        ],
        "shonen5": [
          { shot: "Long / Wide Shot (WS)", emotion: "Bedrohlich", dialogue: "Atmosphäre / Umgebung", desc: "Establishing wide combat arena" },
          { shot: "Medium Shot (MS)", emotion: "Entschlossen", dialogue: "Held: 'Ich werde nicht aufgeben!'", desc: "Protagonist battle stance" },
          { shot: "Over-the-Shoulder (OTS)", emotion: "Grinsend", dialogue: "Gegner reagiert spöttisch", desc: "Antagonist counter-perspective" },
          { shot: "Close-up (CU)", emotion: "Wütend / Fokussiert", dialogue: "Angriffsschrei!", desc: "Intense ocular concentration" },
          { shot: "Splash / Climax Panel", emotion: "Maximaler Impact", dialogue: "SFX: *BOOOM!*", desc: "High-impact collision with speedlines" }
        ]
      };

      const selected = presets[templateName] || presets["4koma"];
      selected.forEach((tpl, i) => {
        const pNum = i + 1;
        this.currentPanels.push({
          panel_id: `panel-${this.activeSlug}-${this.currentChapter}-p${this.currentPage}-n${pNum}-${Date.now().toString().slice(-4)}`,
          project_slug: this.activeSlug,
          chapter_num: this.currentChapter,
          page_number: this.currentPage,
          panel_number: pNum,
          shot_type: tpl.shot,
          characters: this.canonicalCast.length > 0 ? [this.canonicalCast[0].name || this.canonicalCast[0]] : [],
          character_emotion: tpl.emotion,
          dialogue: tpl.dialogue,
          visual_description: tpl.desc,
          location_note: "",
          sketch_image_data: "",
          notes: ""
        });
      });

      this.renderPanels();
      this.saveCurrentPage(false);
    },

    saveCurrentPage: async function (isAutoSave = false) {
      const statusEl = document.getElementById("sb-save-status");
      if (statusEl) statusEl.textContent = "Saving...";

      const locationInput = document.getElementById("sb-page-scene-location");
      const pageLocation = locationInput ? locationInput.value : "";

      for (let i = 0; i < this.currentPanels.length; i++) {
        const p = this.currentPanels[i];
        const card = document.getElementById(`panel-card-${p.panel_id}`);
        if (card) {
          p.shot_type = card.querySelector(".sb-input-shot")?.value || p.shot_type;
          p.character_emotion = card.querySelector(".sb-input-emotion")?.value || "";
          p.visual_description = card.querySelector(".sb-input-visual")?.value || "";
          p.dialogue = card.querySelector(".sb-input-dialogue")?.value || "";
          p.notes = card.querySelector(".sb-input-notes")?.value || "";
          p.location_note = pageLocation;
        }

        const state = this.canvasContexts[p.panel_id];
        if (state && state.canvas) {
          p.sketch_image_data = state.canvas.toDataURL("image/png");
        }

        try {
          await fetch("/api/production/storyboard/panel/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(p)
          });
        } catch (err) {
          console.error("[StoryboardPlanner] Save panel error:", err);
        }
      }

      if (statusEl) {
        statusEl.textContent = isAutoSave ? "✓ Auto-Saved" : "✓ Saved Page";
        setTimeout(() => {
          if (statusEl.textContent.includes("Saved")) statusEl.textContent = "";
        }, 3000);
      }

      await this.loadManifest();
    },

    toggleFilmstrip: function () {
      const drawer = document.getElementById("sb-filmstrip-drawer");
      if (!drawer) return;
      const isHidden = drawer.style.display === "none";
      drawer.style.display = isHidden ? "block" : "none";
      if (isHidden) {
        this.updateFilmstripGrid();
      }
    },

    updateFilmstripGrid: function () {
      const grid = document.getElementById("sb-filmstrip-grid");
      const stats = document.getElementById("sb-filmstrip-stats");
      if (!grid) return;

      const pageMap = (this.manifest && this.manifest.page_map) || {};
      const totalPlanned = Object.keys(pageMap).length;
      if (stats) {
        stats.textContent = `${totalPlanned}/200 Pages Planned • ${this.manifest?.total_panels || 0} Panels • ${this.manifest?.total_sketches || 0} Sketches`;
      }

      let cellsHtml = "";
      for (let i = 1; i <= this.totalPages; i++) {
        const info = pageMap[i];
        const isCurrent = (i === this.currentPage);

        let bg = "rgba(30, 41, 59, 0.5)";
        let border = "1px solid rgba(255, 255, 255, 0.1)";
        let color = "var(--text-muted)";

        if (info && info.panel_count > 0) {
          if (info.sketch_count > 0) {
            bg = "rgba(16, 185, 129, 0.25)";
            border = "1px solid var(--neon-emerald)";
            color = "var(--neon-emerald)";
          } else {
            bg = "rgba(0, 245, 212, 0.15)";
            border = "1px solid var(--neon-cyan)";
            color = "var(--neon-cyan)";
          }
        }

        if (isCurrent) {
          border = "2px solid #fff";
          bg = "rgba(255, 255, 255, 0.2)";
          color = "#fff";
        }

        cellsHtml += `
          <div onclick="window.StoryboardPlanner?.jumpToPage(${i})" title="Page ${i}: ${info ? info.panel_count + ' panels' : 'Empty'}" style="cursor: pointer; text-align: center; padding: 6px 2px; border-radius: 4px; background: ${bg}; border: ${border}; color: ${color}; font-family: var(--font-mono); font-size: 0.72rem; transition: transform 0.1s ease;">
            P${i}
          </div>
        `;
      }

      grid.innerHTML = cellsHtml;
    }
  };

  function escapeHtml(str) {
    if (typeof str !== "string") return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  window.StoryboardPlanner = StoryboardPlanner;
})();
