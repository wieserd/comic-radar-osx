/**
 * Comic Radar OS - Manga Backgrounds Controller
 * static/js/modules/mangaBackgrounds.js
 * 
 * Manages:
 * 1. User-uploaded and seeded vector SVG manga scenery
 * 2. 16:9 widescreen panel preview & XML sanitization
 * 3. Search and tag filtering (#city, #sky, #action, #horizon, etc.)
 * 4. 1-click export, copy SVG code, and direct link to Manga Panel Sandbox
 */

window.MangaBackgrounds = (function () {
  let backgrounds = [];
  let activeCategory = "all";
  let activeTag = "";
  let searchQuery = "";

  const SAMPLE_BG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="100%" height="100%">
  <rect width="800" height="450" fill="#0c1222"/>
  <!-- Distant Mountains -->
  <polygon points="0,320 160,240 320,330 480,210 640,300 800,220 800,450 0,450" fill="#18233c"/>
  <!-- Foreground City Silhouette -->
  <path d="M0 450 L0 340 L50 340 L50 260 L110 260 L110 360 L180 360 L180 220 L230 220 L230 190 L260 190 L260 350 L350 350 L350 270 L420 270 L420 340 L500 340 L500 170 L540 170 L540 350 L610 350 L610 250 L680 250 L680 360 L750 360 L750 280 L800 280 L800 450 Z" fill="#000000"/>
  <!-- Moon -->
  <circle cx="680" cy="110" r="45" fill="#ffffff" opacity="0.9"/>
  <!-- Lighted Windows -->
  <rect x="195" y="240" width="7" height="10" fill="#fff" opacity="0.75"/>
  <rect x="210" y="240" width="7" height="10" fill="#fff" opacity="0.75"/>
  <rect x="195" y="270" width="7" height="10" fill="#fff" opacity="0.75"/>
  <rect x="210" y="270" width="7" height="10" fill="#fff" opacity="0.75"/>
  <rect x="515" y="200" width="7" height="12" fill="#fff" opacity="0.75"/>
  <rect x="515" y="230" width="7" height="12" fill="#fff" opacity="0.75"/>
</svg>`;

  async function initView() {
    await Promise.all([
      loadBackgrounds(),
      loadTags()
    ]);
  }

  async function loadBackgrounds() {
    const grid = document.getElementById("mangaBackgroundsGrid");
    const countText = document.getElementById("bgGridCountText");
    const badge = document.getElementById("backgroundsBadgeCount");

    try {
      const res = await fetch("/api/creative-assets/backgrounds");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      backgrounds = data.backgrounds || [];

      if (countText) countText.textContent = `${backgrounds.length} vector scenery code${backgrounds.length === 1 ? '' : 's'}`;
      if (badge) badge.textContent = `${backgrounds.length} Scenery Presets`;

      renderGrid();
    } catch (err) {
      console.error("[MangaBackgrounds] Failed to load backgrounds:", err);
      if (grid) {
        grid.innerHTML = `
          <div style="color: #ff5757; padding: 30px; text-align: center; grid-column: 1 / -1;">
            Failed to load manga backgrounds: ${err.message}
          </div>
        `;
      }
    }
  }

  async function loadTags() {
    const cloud = document.getElementById("bgTagCloud");
    if (!cloud) return;

    try {
      const res = await fetch("/api/creative-assets/tags");
      if (!res.ok) return;
      const data = await res.json();
      const tags = data.tags || [];

      // Filter for scenery-relevant tags or show all
      cloud.innerHTML = tags.map(t => `
        <span onclick="window.MangaBackgrounds.filterTag('${t.tag}')"
              class="badge-tech ${activeTag === t.tag ? 'active' : ''}"
              style="cursor: pointer; font-size: 0.68rem; padding: 2px 7px; ${activeTag === t.tag ? 'background: #ffaa00; color: #05070f;' : ''}">
          #${t.tag} (${t.count})
        </span>
      `).join("");
    } catch (err) {
      console.warn("[MangaBackgrounds] Failed to load tags:", err);
    }
  }

  function renderGrid() {
    const grid = document.getElementById("mangaBackgroundsGrid");
    if (!grid) return;

    let filtered = backgrounds.filter(item => {
      // Category filter
      if (activeCategory !== "all" && item.category !== activeCategory) return false;

      // Tag filter
      if (activeTag && !(item.tag_list || []).includes(activeTag)) return false;

      // Search query
      if (searchQuery) {
        const text = `${item.title} ${item.notes || ''} ${item.author || ''} ${(item.tag_list || []).join(' ')}`.toLowerCase();
        if (!text.includes(searchQuery)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      grid.innerHTML = `
        <div style="color: var(--text-dim); padding: 40px; text-align: center; grid-column: 1 / -1;">
          No manga backgrounds match the active filter or search. Paste SVG code above to add one!
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(item => `
      <div class="glass-panel" style="padding: 14px; border: 1px solid rgba(255, 170, 0, 0.2); background: rgba(11, 17, 32, 0.75); display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <!-- 16:9 Widescreen Preview Box -->
          <div style="width: 100%; height: 160px; border-radius: 6px; overflow: hidden; margin-bottom: 10px; background-color: #05070e; background-image: url('${item.preview_data_uri}'); background-repeat: no-repeat; background-size: cover; background-position: center; border: 1px solid rgba(255,255,255,0.12); cursor: pointer; position: relative;"
               onclick="window.MangaBackgrounds.testInSandbox('${item.preview_data_uri}')"
               title="Click to test in Manga Panel Sandbox">
            <span style="position: absolute; right: 6px; bottom: 6px; font-size: 0.60rem; font-family: var(--font-mono); background: rgba(0,0,0,0.8); color: #ffaa00; padding: 2px 6px; border-radius: 3px; border: 1px solid rgba(255,170,0,0.4);">
              + Test in Sandbox
            </span>
          </div>

          <!-- Titles & Metadata -->
          <div style="margin-bottom: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 4px;">
              <h4 style="margin: 0; font-size: 0.90rem; font-weight: 700; color: #fff;">${item.title}</h4>
              <span class="badge-tech" style="font-size: 0.62rem; color: #ffaa00; border-color: rgba(255, 170, 0, 0.3); white-space: nowrap;">
                ${item.category}
              </span>
            </div>
            <span style="font-size: 0.70rem; color: var(--text-dim); font-family: var(--font-mono);">
              By ${item.author || 'Studio'}
            </span>
          </div>

          ${item.notes ? `<p style="font-size: 0.72rem; color: var(--text-dim); margin: 0 0 8px 0; line-height: 1.3;">${item.notes}</p>` : ''}

          <!-- Tag Chips -->
          <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 10px;">
            ${(item.tag_list || []).map(t => `
              <span onclick="window.MangaBackgrounds.filterTag('${t}')" style="font-size: 0.62rem; padding: 1px 5px; border-radius: 3px; background: rgba(255, 170, 0, 0.08); color: #ffaa00; cursor: pointer;">#${t}</span>
            `).join("")}
          </div>
        </div>

        <!-- Actions -->
        <div>
          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 5px;">
              <button onclick="window.MangaBackgrounds.openEditModal('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.70rem; padding: 5px 6px;" title="Edit Name, Category, Author & Tags">
                <i data-lucide="edit-3" style="width: 11px; height: 11px;"></i>
                <span>Edit</span>
              </button>
              <button onclick="window.MangaBackgrounds.downloadHighResPng('${item.id}')" class="btn-cyber" style="justify-content: center; font-size: 0.70rem; padding: 5px 6px; background: rgba(255,170,0,0.18); color: #ffaa00; border-color: rgba(255,170,0,0.45);" title="Download 300 DPI PNG (Clip Studio Paint / Photoshop ready)">
                <i data-lucide="image" style="width: 11px; height: 11px;"></i>
                <span>PNG</span>
              </button>
              <button onclick="window.MangaBackgrounds.downloadSvgFile('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.70rem; padding: 5px 6px;" title="Download Vector SVG File">
                <i data-lucide="download" style="width: 11px; height: 11px;"></i>
                <span>SVG</span>
              </button>
              <button onclick="window.MangaBackgrounds.deleteBackground('${item.id}')" class="btn-subtle" style="color: #ff5757; padding: 5px 8px;" title="Delete Background">
                ✕
              </button>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
              <button onclick="window.MangaBackgrounds.copySvgCode('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.68rem; padding: 4px 6px;" title="Copy Raw SVG Code to Clipboard">
                <i data-lucide="code" style="width: 11px; height: 11px;"></i>
                <span>Copy SVG</span>
              </button>
              <button onclick="window.MangaBackgrounds.copyDataUri('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.68rem; padding: 4px 6px;" title="Copy Data URI for Webtoon or CSS">
                <i data-lucide="copy" style="width: 11px; height: 11px;"></i>
                <span>Copy Data URI</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `).join("");

    if (typeof refreshIcons === "function") refreshIcons();
  }

  function filterCategory(cat) {
    activeCategory = cat;
    const pills = document.querySelectorAll("#bgCategoryPills button");
    pills.forEach(p => {
      p.classList.toggle("active", p.textContent.toLowerCase().includes(cat.toLowerCase()) || (cat === "all" && p.textContent.includes("All")));
    });
    renderGrid();
  }

  function filterTag(tag) {
    activeTag = activeTag === tag ? "" : tag;
    loadTags();
    renderGrid();
  }

  function clearTagFilter() {
    activeTag = "";
    loadTags();
    renderGrid();
  }

  function onSearchInput(val) {
    searchQuery = (val || "").trim().toLowerCase();
    renderGrid();
  }

  let activeBgPreviewUrl = null;

  function formatTitleFromFilename(filename) {
    return filename
      .replace(/\.svg$/i, "")
      .replace(/[_\-]+/g, " ")
      .replace(/\b\w/g, c => c.toUpperCase())
      .trim();
  }

  function processSvgFile(file) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".svg") && file.type !== "image/svg+xml") {
      alert("Please select a valid .svg vector scenery file.");
      return;
    }
    if (file.size > 100 * 1024 * 1024) {
      alert("File size exceeds 100MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const svgText = e.target.result;
      const suggestedTitle = formatTitleFromFilename(file.name);

      let detectedCategory = "Urban";
      const lower = file.name.toLowerCase();
      if (lower.includes("sky") || lower.includes("cloud") || lower.includes("moon") || lower.includes("star") || lower.includes("horizon")) {
        detectedCategory = "Sky/Cosmic";
      } else if (lower.includes("nature") || lower.includes("forest") || lower.includes("mountain") || lower.includes("tree")) {
        detectedCategory = "Nature";
      } else if (lower.includes("room") || lower.includes("interior") || lower.includes("school") || lower.includes("hall")) {
        detectedCategory = "Interior";
      } else if (lower.includes("arena") || lower.includes("abstract") || lower.includes("aura") || lower.includes("burst")) {
        detectedCategory = "Abstract";
      } else if (lower.includes("city") || lower.includes("urban") || lower.includes("street") || lower.includes("building") || lower.includes("tokyo")) {
        detectedCategory = "Urban";
      }

      // Stage data and open the review/save popup immediately
      stagedSvgData = {
        code: svgText,
        fileSize: file.size,
        suggestedTitle: suggestedTitle,
        suggestedCategory: detectedCategory,
        author: "User"
      };
      openSaveModal("file");
    };
    reader.onerror = () => {
      alert("Failed to read SVG file.");
    };
    reader.readAsText(file);
  }

  function handleFileSelect(event) {
    const file = event.target.files?.[0];
    if (file) processSvgFile(file);
  }

  function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById("bgDropZone");
    if (zone) zone.classList.add("drag-active");
  }

  function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById("bgDropZone");
    if (zone) zone.classList.remove("drag-active");
  }

  function handleFileDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById("bgDropZone");
    if (zone) zone.classList.remove("drag-active");
    const file = event.dataTransfer?.files?.[0];
    if (file) processSvgFile(file);
  }

  function onSvgInput(code) {
    const box = document.getElementById("bgPreviewBox");
    const status = document.getElementById("bgSanitizeStatus");
    if (!box || !status) return;

    if (!code || !code.trim()) {
      if (activeBgPreviewUrl) {
        URL.revokeObjectURL(activeBgPreviewUrl);
        activeBgPreviewUrl = null;
      }
      box.style.backgroundImage = "none";
      box.innerHTML = `<span style="color: var(--text-dim); font-size: 0.75rem;">Paste SVG to preview</span>`;
      status.textContent = "Ready for input";
      status.style.color = "var(--text-dim)";
      return;
    }

    try {
      if (!code.includes("<svg")) {
        status.textContent = "⚠ Missing <svg> root element";
        status.style.color = "#ffaa00";
        return;
      }

      if (activeBgPreviewUrl) {
        URL.revokeObjectURL(activeBgPreviewUrl);
      }
      const blob = new Blob([code.trim()], { type: "image/svg+xml" });
      activeBgPreviewUrl = URL.createObjectURL(blob);

      box.innerHTML = "";
      box.style.backgroundImage = `url('${activeBgPreviewUrl}')`;
      status.textContent = `✓ Valid Background SVG Ready (${(blob.size / 1024).toFixed(1)} KB)`;
      status.style.color = "#00f59b";
    } catch (err) {
      status.textContent = "⚠ Parsing Error: " + err.message;
      status.style.color = "#ff5757";
    }
  }

  function loadSampleBackground() {
    stagedSvgData = {
      code: SAMPLE_BG_SVG,
      fileSize: new Blob([SAMPLE_BG_SVG]).size,
      suggestedTitle: "Neo-Tokyo Night Skyline",
      suggestedCategory: "Urban",
      author: "Studio Clip"
    };
    openSaveModal("file");
  }

  let stagedSvgData = {
    code: "",
    fileSize: 0,
    suggestedTitle: "",
    suggestedCategory: "Urban",
    author: "User"
  };
  let modalThumbnailUrl = null;

  function openSaveModal(source) {
    const editIdInput = document.getElementById("modalBgEditingId");
    if (editIdInput) editIdInput.value = "";

    const heading = document.getElementById("modalBgHeadingText");
    const submitBtnText = document.getElementById("modalBgSubmitBtnText");
    if (heading) heading.textContent = "Save Manga Background to Vault";
    if (submitBtnText) submitBtnText.textContent = "Confirm & Save Background";

    let code = stagedSvgData.code;
    let fileSize = stagedSvgData.fileSize;
    let initialTitle = stagedSvgData.suggestedTitle || "Custom Manga Scenery";
    let initialCategory = stagedSvgData.suggestedCategory || "Urban";
    let initialAuthor = stagedSvgData.author || "User";
    let initialTags = "";

    if (!code) {
      alert("Please select an SVG file to upload.");
      return;
    }

    if (!code.includes("<svg")) {
      alert("Invalid SVG: Code must contain an <svg> root element.");
      return;
    }

    // Populate modal fields
    const modalTitle = document.getElementById("modalBgTitle");
    const modalCategory = document.getElementById("modalBgCategory");
    const modalAuthor = document.getElementById("modalBgAuthor");
    const modalTags = document.getElementById("modalBgTags");
    const modalSizeBadge = document.getElementById("modalBgFileSizeBadge");
    const modalPreviewBox = document.getElementById("modalBgPreviewBox");

    if (modalTitle) modalTitle.value = initialTitle;
    if (modalCategory) modalCategory.value = initialCategory;
    if (modalAuthor) modalAuthor.value = initialAuthor;
    if (modalTags) modalTags.value = initialTags;
    if (modalSizeBadge) modalSizeBadge.textContent = `${(fileSize / 1024).toFixed(1)} KB`;

    if (modalPreviewBox) {
      if (modalThumbnailUrl) {
        URL.revokeObjectURL(modalThumbnailUrl);
      }
      const blob = new Blob([code], { type: "image/svg+xml" });
      modalThumbnailUrl = URL.createObjectURL(blob);
      modalPreviewBox.innerHTML = "";
      modalPreviewBox.style.backgroundImage = `url('${modalThumbnailUrl}')`;
    }

    const modal = document.getElementById("modalSaveMangaBackground");
    if (modal) {
      modal.style.display = "flex";
      if (typeof refreshIcons === "function") refreshIcons();
      setTimeout(() => {
        if (modalTitle) {
          modalTitle.focus();
          modalTitle.select();
        }
      }, 50);
    }
  }

  function openEditModal(id) {
    const item = backgrounds.find(b => b.id === id);
    if (!item) return;

    const editIdInput = document.getElementById("modalBgEditingId");
    if (editIdInput) editIdInput.value = id;

    const heading = document.getElementById("modalBgHeadingText");
    const submitBtnText = document.getElementById("modalBgSubmitBtnText");
    const modalTitle = document.getElementById("modalBgTitle");
    const modalCategory = document.getElementById("modalBgCategory");
    const modalAuthor = document.getElementById("modalBgAuthor");
    const modalTags = document.getElementById("modalBgTags");
    const modalSizeBadge = document.getElementById("modalBgFileSizeBadge");
    const modalPreviewBox = document.getElementById("modalBgPreviewBox");

    if (heading) heading.textContent = `Edit Metadata: ${item.title}`;
    if (submitBtnText) submitBtnText.textContent = "Save Changes";
    if (modalTitle) modalTitle.value = item.title || "";
    if (modalCategory) modalCategory.value = item.category || "Urban";
    if (modalAuthor) modalAuthor.value = item.author || "User";
    if (modalTags) modalTags.value = (item.tag_list || []).join(", ");

    const fileSize = new Blob([item.svg_content || ""]).size;
    if (modalSizeBadge) modalSizeBadge.textContent = `${(fileSize / 1024).toFixed(1)} KB`;

    if (modalPreviewBox) {
      if (modalThumbnailUrl) {
        URL.revokeObjectURL(modalThumbnailUrl);
      }
      if (item.preview_data_uri) {
        modalPreviewBox.innerHTML = "";
        modalPreviewBox.style.backgroundImage = `url('${item.preview_data_uri}')`;
      } else {
        const blob = new Blob([item.svg_content || ""], { type: "image/svg+xml" });
        modalThumbnailUrl = URL.createObjectURL(blob);
        modalPreviewBox.innerHTML = "";
        modalPreviewBox.style.backgroundImage = `url('${modalThumbnailUrl}')`;
      }
    }

    const modal = document.getElementById("modalSaveMangaBackground");
    if (modal) {
      modal.style.display = "flex";
      if (typeof refreshIcons === "function") refreshIcons();
      setTimeout(() => {
        if (modalTitle) {
          modalTitle.focus();
          modalTitle.select();
        }
      }, 50);
    }
  }

  function closeSaveModal() {
    const modal = document.getElementById("modalSaveMangaBackground");
    if (modal) modal.style.display = "none";
    if (modalThumbnailUrl) {
      URL.revokeObjectURL(modalThumbnailUrl);
      modalThumbnailUrl = null;
    }
    const editIdInput = document.getElementById("modalBgEditingId");
    if (editIdInput) editIdInput.value = "";
  }

  function appendModalTag(tag) {
    const input = document.getElementById("modalBgTags");
    if (!input) return;
    const current = input.value.split(",").map(t => t.trim()).filter(Boolean);
    if (!current.includes(tag)) {
      current.push(tag);
      input.value = current.join(", ");
    }
  }

  async function confirmSaveBackground() {
    const editingId = document.getElementById("modalBgEditingId")?.value;
    const titleInput = document.getElementById("modalBgTitle");
    const catInput = document.getElementById("modalBgCategory");
    const authorInput = document.getElementById("modalBgAuthor");
    const tagsInput = document.getElementById("modalBgTags");

    const title = titleInput?.value?.trim();
    const category = catInput?.value || "Urban";
    const author = authorInput?.value?.trim() || "User";
    const tags = tagsInput?.value?.trim() || "";

    if (!title) {
      alert("Please enter a Final Name / Title for this background.");
      titleInput?.focus();
      return;
    }

    if (editingId) {
      // EDIT MODE: Update existing record
      try {
        const res = await fetch(`/api/creative-assets/backgrounds/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            category,
            author,
            tags
          })
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.detail || `HTTP ${res.status}`);
        }

        closeSaveModal();
        await Promise.all([loadBackgrounds(), loadTags()]);
        alert(`Success! Manga Background "${title}" updated.`);
        return;
      } catch (err) {
        alert("Failed to update background: " + err.message);
        return;
      }
    }

    // CREATE MODE: Insert new record
    const code = stagedSvgData.code;
    if (!code) {
      alert("No SVG content staged. Please re-upload your SVG file.");
      closeSaveModal();
      return;
    }

    try {
      const res = await fetch("/api/creative-assets/backgrounds/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          author,
          tags,
          svg_content: code
        })
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || `HTTP ${res.status}`);
      }

      closeSaveModal();
      stagedSvgData = { code: "", fileSize: 0 };
      await Promise.all([loadBackgrounds(), loadTags()]);
      alert(`Success! Manga Background "${title}" saved to your scenery vault in data/assets.db.`);
    } catch (err) {
      alert("Background Upload Failed: " + err.message);
    }
  }

  // Alias for backward compatibility
  function saveBackground() {
    openSaveModal("button");
  }

  function copySvgCode(id) {
    const item = backgrounds.find(b => b.id === id);
    if (!item) return;
    navigator.clipboard.writeText(item.svg_content).then(() => {
      alert("Background SVG code copied to clipboard!");
    }).catch(err => {
      alert("Failed to copy SVG: " + err.message);
    });
  }

  async function downloadHighResPng(id) {
    const item = backgrounds.find(b => b.id === id);
    if (!item || !item.svg_content) return;

    try {
      if (typeof window.rasterizeSvgToPngBlob !== "function") {
        throw new Error("Rasterization engine not available.");
      }
      // 2560x1440: 300 DPI 16:9 standard manga landscape canvas
      const blob = await window.rasterizeSvgToPngBlob(item.svg_content, 2560, 1440);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `manga_bg_${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_300dpi.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      if (typeof showAppToast === "function") {
        showAppToast(`Exported 300 DPI PNG: "${item.title}" (2560×1440)`, "success");
      }
    } catch (err) {
      alert("Failed to export High-Res PNG: " + err.message);
    }
  }

  function copyDataUri(id) {
    const item = backgrounds.find(b => b.id === id);
    if (!item) return;
    const uri = item.preview_data_uri || `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(item.svg_content)))}`;
    navigator.clipboard.writeText(uri).then(() => {
      if (typeof showAppToast === "function") {
        showAppToast("Data URI copied to clipboard! Ready for CSS or Webtoons.", "success");
      } else {
        alert("Data URI copied to clipboard!");
      }
    }).catch(err => {
      alert("Failed to copy Data URI: " + err.message);
    });
  }

  function downloadSvgFile(id) {
    const item = backgrounds.find(b => b.id === id);
    if (!item) return;
    const blob = new Blob([item.svg_content], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `manga_bg_${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteBackground(id) {
    if (!confirm("Are you sure you want to delete this background?")) return;
    try {
      const res = await fetch(`/api/creative-assets/backgrounds/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await Promise.all([loadBackgrounds(), loadTags()]);
    } catch (err) {
      alert("Failed to delete background: " + err.message);
    }
  }

  function testInSandbox(previewUrl) {
    if (typeof switchView === "function") {
      switchView("view-creative-assets-search", "Imprint Studio > Creative Assets > Screentone Search & Library");
    }
    if (window.ScreentoneSearch?.applyToPanel) {
      window.ScreentoneSearch.applyToPanel(previewUrl);
    }
  }

  return {
    initView,
    loadBackgrounds,
    loadTags,
    handleFileSelect,
    handleFileDrop,
    handleDragOver,
    handleDragLeave,
    filterCategory,
    filterTag,
    clearTagFilter,
    onSearchInput,
    onSvgInput,
    loadSampleBackground,
    openSaveModal,
    openEditModal,
    closeSaveModal,
    appendModalTag,
    confirmSaveBackground,
    saveBackground,
    copySvgCode,
    copyDataUri,
    downloadSvgFile,
    downloadHighResPng,
    deleteBackground,
    testInSandbox
  };
})();
