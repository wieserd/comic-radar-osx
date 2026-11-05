/**
 * Comic Radar OS - Screentones (Uploaded SVG Codes) Controller
 * static/js/modules/screentonesCustomSvg.js
 * 
 * Manages:
 * 1. Minimalist SVG drag-and-drop upload
 * 2. Instant metadata & tagging popup modal (#modalSaveCustomSvg)
 * 3. Editing existing uploaded SVG metadata (Name, Category, Author, Tags)
 * 4. User SVG vault listing, live repeat preview, clipboard copy, download, and deletion
 */

window.ScreentonesCustomSvg = (function () {
  let uploadedSvgs = [];
  let isRepeatScale = false;
  let modalThumbnailUrl = null;

  let stagedSvgData = {
    code: "",
    fileSize: 0,
    suggestedTitle: "",
    suggestedCategory: "Custom SVG",
    author: "User"
  };

  async function initView() {
    await loadUploadedSvgs();
  }

  async function loadUploadedSvgs() {
    const grid = document.getElementById("svgUploadsGrid");
    const countText = document.getElementById("svgVaultCountText");
    const badgeCount = document.getElementById("svgUploadsBadgeCount");

    try {
      const res = await fetch("/api/creative-assets/uploaded-svgs");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      uploadedSvgs = data.svgs || [];

      if (countText) {
        countText.textContent = `${uploadedSvgs.length} custom vector code${uploadedSvgs.length === 1 ? '' : 's'}`;
      }
      if (badgeCount) {
        badgeCount.textContent = `${uploadedSvgs.length} Vector Codes`;
      }

      renderGrid();
    } catch (err) {
      console.error("[ScreentonesCustomSvg] Failed to load SVGs:", err);
      if (grid) {
        grid.innerHTML = `
          <div style="color: #ff5757; padding: 30px; text-align: center; grid-column: 1 / -1;">
            Failed to load custom SVGs: ${err.message}
          </div>
        `;
      }
    }
  }

  function renderGrid() {
    const grid = document.getElementById("svgUploadsGrid");
    if (!grid) return;

    if (!uploadedSvgs.length) {
      grid.innerHTML = `
        <div style="color: var(--text-dim); padding: 40px; text-align: center; grid-column: 1 / -1;">
          No custom SVG screentones uploaded yet. Drop or click to upload SVG files above to build your personal vector vault!
        </div>
      `;
      return;
    }

    grid.innerHTML = uploadedSvgs.map(item => `
      <div class="glass-panel" style="padding: 14px; border: 1px solid rgba(0, 245, 212, 0.2); background: rgba(11, 17, 32, 0.7); display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <!-- Thumbnail Repeat Box -->
          <div style="width: 100%; height: 130px; border-radius: 6px; overflow: hidden; margin-bottom: 10px; background-color: #ffffff; background-image: url('${item.preview_data_uri}'); background-repeat: repeat; background-size: 70px 70px; border: 1px solid rgba(255,255,255,0.12);"
               title="Seamless SVG Vector Tile">
          </div>

          <!-- Titles -->
          <div style="margin-bottom: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 4px;">
              <h4 style="margin: 0; font-size: 0.88rem; font-weight: 700; color: #fff;">${item.title}</h4>
              <span class="badge-tech" style="font-size: 0.62rem; color: var(--neon-cyan); border-color: rgba(0, 245, 212, 0.3); white-space: nowrap;">
                ${item.category || 'Custom SVG'}
              </span>
            </div>
            <span style="font-size: 0.70rem; color: var(--text-dim); font-family: var(--font-mono);">
              By ${item.author || 'User'}
            </span>
          </div>

          <!-- Tags -->
          <div style="display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 10px;">
            ${(item.tag_list || []).map(t => `
              <span style="font-size: 0.62rem; padding: 1px 5px; border-radius: 3px; background: rgba(0, 245, 212, 0.08); color: var(--neon-cyan);">#${t}</span>
            `).join("")}
          </div>
        </div>

        <!-- Actions -->
        <div>
          <div style="display: flex; flex-direction: column; gap: 5px;">
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr auto; gap: 5px;">
              <button onclick="window.ScreentonesCustomSvg.openEditModal('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.70rem; padding: 5px 6px;" title="Edit Name, Category, Author & Tags">
                <i data-lucide="edit-3" style="width: 11px; height: 11px;"></i>
                <span>Edit</span>
              </button>
              <button onclick="window.ScreentonesCustomSvg.downloadHighResPng('${item.id}')" class="btn-cyber" style="justify-content: center; font-size: 0.70rem; padding: 5px 6px;" title="Download 300 DPI Seamless Tile PNG (Clip Studio Paint / Photoshop ready)">
                <i data-lucide="image" style="width: 11px; height: 11px;"></i>
                <span>PNG</span>
              </button>
              <button onclick="window.ScreentonesCustomSvg.downloadSvgFile('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.70rem; padding: 5px 6px;" title="Download .svg vector file">
                <i data-lucide="download" style="width: 11px; height: 11px;"></i>
                <span>SVG</span>
              </button>
              <button onclick="window.ScreentonesCustomSvg.deleteSvg('${item.id}')" class="btn-subtle" style="color: #ff5757; padding: 5px 8px;" title="Delete SVG">
                ✕
              </button>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">
              <button onclick="window.ScreentonesCustomSvg.copySvgCode('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.68rem; padding: 4px 6px;" title="Copy Raw SVG Code to Clipboard">
                <i data-lucide="code" style="width: 11px; height: 11px;"></i>
                <span>Copy SVG</span>
              </button>
              <button onclick="window.ScreentonesCustomSvg.copyDataUri('${item.id}')" class="btn-subtle" style="justify-content: center; font-size: 0.68rem; padding: 4px 6px;" title="Copy Data URI for Webtoon or CSS">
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
      alert("Please select a valid .svg vector pattern file.");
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

      let detectedCategory = "Custom SVG";
      const lower = file.name.toLowerCase();
      if (lower.includes("dot") || lower.includes("halftone")) {
        detectedCategory = "Halftone Dots";
      } else if (lower.includes("line") || lower.includes("hatch")) {
        detectedCategory = "Lines & Hatches";
      } else if (lower.includes("texture") || lower.includes("organic") || lower.includes("noise")) {
        detectedCategory = "Organic & Textures";
      } else if (lower.includes("fx") || lower.includes("speed") || lower.includes("burst")) {
        detectedCategory = "Dynamic FX";
      }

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
    if (file) {
      processSvgFile(file);
      // Reset input value so re-selecting same file triggers event
      event.target.value = "";
    }
  }

  function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById("svgDropZone");
    if (zone) zone.classList.add("drag-active");
  }

  function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById("svgDropZone");
    if (zone) zone.classList.remove("drag-active");
  }

  function handleFileDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    const zone = document.getElementById("svgDropZone");
    if (zone) zone.classList.remove("drag-active");
    const file = event.dataTransfer?.files?.[0];
    if (file) processSvgFile(file);
  }

  function openSaveModal(source) {
    const editIdInput = document.getElementById("modalSvgEditingId");
    if (editIdInput) editIdInput.value = "";

    const heading = document.getElementById("modalSvgHeadingText");
    const submitBtnText = document.getElementById("modalSvgSubmitBtnText");
    if (heading) heading.textContent = "Save SVG Screentone to Vault";
    if (submitBtnText) submitBtnText.textContent = "Confirm & Save Screentone";

    const code = stagedSvgData.code;
    const fileSize = stagedSvgData.fileSize;
    const initialTitle = stagedSvgData.suggestedTitle || "Custom SVG Pattern";
    const initialCategory = stagedSvgData.suggestedCategory || "Custom SVG";
    const initialAuthor = stagedSvgData.author || "User";
    const initialTags = "";

    if (!code) {
      alert("Please select an SVG pattern file to upload.");
      return;
    }

    if (!code.includes("<svg")) {
      alert("Invalid SVG: Code must contain an <svg> root element.");
      return;
    }

    const modalTitle = document.getElementById("modalSvgTitle");
    const modalCategory = document.getElementById("modalSvgCategory");
    const modalAuthor = document.getElementById("modalSvgAuthor");
    const modalTags = document.getElementById("modalSvgTags");
    const modalSizeBadge = document.getElementById("modalSvgFileSizeBadge");
    const modalPreviewBox = document.getElementById("modalSvgPreviewBox");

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
      modalPreviewBox.style.backgroundRepeat = "repeat";
      modalPreviewBox.style.backgroundSize = isRepeatScale ? "140px 140px" : "70px 70px";
    }

    const modal = document.getElementById("modalSaveCustomSvg");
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
    const item = uploadedSvgs.find(s => s.id === id);
    if (!item) return;

    const editIdInput = document.getElementById("modalSvgEditingId");
    if (editIdInput) editIdInput.value = id;

    const heading = document.getElementById("modalSvgHeadingText");
    const submitBtnText = document.getElementById("modalSvgSubmitBtnText");
    const modalTitle = document.getElementById("modalSvgTitle");
    const modalCategory = document.getElementById("modalSvgCategory");
    const modalAuthor = document.getElementById("modalSvgAuthor");
    const modalTags = document.getElementById("modalSvgTags");
    const modalSizeBadge = document.getElementById("modalSvgFileSizeBadge");
    const modalPreviewBox = document.getElementById("modalSvgPreviewBox");

    if (heading) heading.textContent = `Edit Metadata: ${item.title}`;
    if (submitBtnText) submitBtnText.textContent = "Save Changes";
    if (modalTitle) modalTitle.value = item.title || "";
    if (modalCategory) modalCategory.value = item.category || "Custom SVG";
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
      modalPreviewBox.style.backgroundRepeat = "repeat";
      modalPreviewBox.style.backgroundSize = isRepeatScale ? "140px 140px" : "70px 70px";
    }

    const modal = document.getElementById("modalSaveCustomSvg");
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
    const modal = document.getElementById("modalSaveCustomSvg");
    if (modal) modal.style.display = "none";
    if (modalThumbnailUrl) {
      URL.revokeObjectURL(modalThumbnailUrl);
      modalThumbnailUrl = null;
    }
    const editIdInput = document.getElementById("modalSvgEditingId");
    if (editIdInput) editIdInput.value = "";
  }

  function appendModalTag(tag) {
    const input = document.getElementById("modalSvgTags");
    if (!input) return;
    const current = input.value.split(",").map(t => t.trim()).filter(Boolean);
    if (!current.includes(tag)) {
      current.push(tag);
      input.value = current.join(", ");
    }
  }

  function toggleTileScale() {
    const box = document.getElementById("modalSvgPreviewBox");
    if (!box) return;
    isRepeatScale = !isRepeatScale;
    box.style.backgroundSize = isRepeatScale ? "140px 140px" : "70px 70px";
  }

  async function confirmSaveSvg() {
    const editingId = document.getElementById("modalSvgEditingId")?.value;
    const titleInput = document.getElementById("modalSvgTitle");
    const catInput = document.getElementById("modalSvgCategory");
    const authorInput = document.getElementById("modalSvgAuthor");
    const tagsInput = document.getElementById("modalSvgTags");

    const title = titleInput?.value?.trim();
    const category = catInput?.value || "Custom SVG";
    const author = authorInput?.value?.trim() || "User";
    const tags = tagsInput?.value?.trim() || "";

    if (!title) {
      alert("Please enter a Final Pattern Name for this screentone.");
      titleInput?.focus();
      return;
    }

    if (editingId) {
      // EDIT MODE: Update existing record
      try {
        const res = await fetch(`/api/creative-assets/uploaded-svgs/${editingId}`, {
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
        await loadUploadedSvgs();
        alert(`Success! SVG Screentone "${title}" updated.`);
        return;
      } catch (err) {
        alert("Failed to update SVG screentone: " + err.message);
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
      const res = await fetch("/api/creative-assets/upload-svg", {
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
      await loadUploadedSvgs();
      alert(`Success! SVG Screentone "${title}" saved to your personal vault.`);
    } catch (err) {
      alert("SVG Upload Failed: " + err.message);
    }
  }

  function copySvgCode(id) {
    const item = uploadedSvgs.find(s => s.id === id);
    if (!item) return;
    navigator.clipboard.writeText(item.svg_content).then(() => {
      alert("SVG code copied to clipboard!");
    }).catch(err => {
      alert("Failed to copy SVG: " + err.message);
    });
  }

  async function downloadHighResPng(id) {
    const item = uploadedSvgs.find(s => s.id === id);
    if (!item || !item.svg_content) return;

    try {
      if (typeof window.rasterizeSvgToPngBlob !== "function") {
        throw new Error("Rasterization engine not available.");
      }
      // 2048x2048: 300 DPI high-res seamless tile for Clip Studio Paint / Photoshop pattern materials
      const blob = await window.rasterizeSvgToPngBlob(item.svg_content, 2048, 2048);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `screentone_${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_300dpi.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      if (typeof showAppToast === "function") {
        showAppToast(`Exported 300 DPI Tile PNG: "${item.title}" (2048×2048)`, "success");
      }
    } catch (err) {
      alert("Failed to export High-Res PNG: " + err.message);
    }
  }

  function copyDataUri(id) {
    const item = uploadedSvgs.find(s => s.id === id);
    if (!item) return;
    const uri = item.preview_data_uri || `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(item.svg_content)))}`;
    navigator.clipboard.writeText(uri).then(() => {
      if (typeof showAppToast === "function") {
        showAppToast("Data URI copied to clipboard! Ready for webtoons or CSS.", "success");
      } else {
        alert("Data URI copied to clipboard!");
      }
    }).catch(err => {
      alert("Failed to copy Data URI: " + err.message);
    });
  }

  function downloadSvgFile(id) {
    const item = uploadedSvgs.find(s => s.id === id);
    if (!item) return;
    const blob = new Blob([item.svg_content], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_vector.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteSvg(id) {
    if (!confirm("Are you sure you want to delete this custom SVG screentone?")) return;
    try {
      const res = await fetch(`/api/creative-assets/uploaded-svgs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadUploadedSvgs();
    } catch (err) {
      alert("Failed to delete SVG: " + err.message);
    }
  }

  return {
    initView,
    loadUploadedSvgs,
    handleFileSelect,
    handleFileDrop,
    handleDragOver,
    handleDragLeave,
    openSaveModal,
    openEditModal,
    closeSaveModal,
    appendModalTag,
    toggleTileScale,
    confirmSaveSvg,
    copySvgCode,
    copyDataUri,
    downloadSvgFile,
    downloadHighResPng,
    deleteSvg
  };
})();
