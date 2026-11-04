/**
 * Comic Radar OS - Series Project Cover Art Management (static/js/modules/projectCovers.js)
 * Handles client-side cover previews, universal image uploads, and active project synchronization.
 */
(function (window) {
  "use strict";

  const ProjectCovers = {};
  let modalPendingCoverFile = null;
  let modalCoverCleared = false;
  let pendingUploadSlug = null;

  function resetModalCoverUI() {
    modalPendingCoverFile = null;
    modalCoverCleared = false;
    const img = document.getElementById("modalCoverPreviewImg");
    const icon = document.getElementById("modalCoverPlaceholderIcon");
    const removeBtn = document.getElementById("modalRemoveCoverBtn");
    const fileInput = document.getElementById("modalCoverFileInput");
    if (img) { img.src = ""; img.style.display = "none"; }
    if (icon) icon.style.display = "block";
    if (removeBtn) removeBtn.style.display = "none";
    if (fileInput) fileInput.value = "";
  }

  function setModalCoverUI(coverUrl) {
    modalPendingCoverFile = null;
    modalCoverCleared = false;
    const img = document.getElementById("modalCoverPreviewImg");
    const icon = document.getElementById("modalCoverPlaceholderIcon");
    const removeBtn = document.getElementById("modalRemoveCoverBtn");
    const fileInput = document.getElementById("modalCoverFileInput");
    if (fileInput) fileInput.value = "";
    if (coverUrl) {
      if (img) { img.src = coverUrl; img.style.display = "block"; }
      if (icon) icon.style.display = "none";
      if (removeBtn) removeBtn.style.display = "inline-flex";
    } else {
      if (img) { img.src = ""; img.style.display = "none"; }
      if (icon) icon.style.display = "block";
      if (removeBtn) removeBtn.style.display = "none";
    }
  }

  function handleModalCoverFileSelected(event) {
    const file = event.target?.files?.[0];
    if (!file) return;
    modalPendingCoverFile = file;
    modalCoverCleared = false;
    const previewUrl = URL.createObjectURL(file);
    const img = document.getElementById("modalCoverPreviewImg");
    const icon = document.getElementById("modalCoverPlaceholderIcon");
    const removeBtn = document.getElementById("modalRemoveCoverBtn");
    if (img) { img.src = previewUrl; img.style.display = "block"; }
    if (icon) icon.style.display = "none";
    if (removeBtn) removeBtn.style.display = "inline-flex";
  }

  function clearModalCover() {
    modalPendingCoverFile = null;
    modalCoverCleared = true;
    const img = document.getElementById("modalCoverPreviewImg");
    const icon = document.getElementById("modalCoverPlaceholderIcon");
    const removeBtn = document.getElementById("modalRemoveCoverBtn");
    const fileInput = document.getElementById("modalCoverFileInput");
    if (img) { img.src = ""; img.style.display = "none"; }
    if (icon) icon.style.display = "block";
    if (removeBtn) removeBtn.style.display = "none";
    if (fileInput) fileInput.value = "";
  }

  function triggerActiveCoverUpload() {
    const curBible = window.SeriesBible?.getCurrentBible ? window.SeriesBible.getCurrentBible() : null;
    const storedSlug = localStorage.getItem("comic_radar_active_project_slug");
    const activeSlug = curBible ? curBible.slug : (storedSlug || "rewrite-the-gallows");
    triggerProjectCoverUpload(activeSlug);
  }

  function triggerProjectCoverUpload(slug) {
    if (!slug) return;
    pendingUploadSlug = slug;
    const input = document.getElementById("globalProjectCoverFileInput");
    if (input) {
      input.value = "";
      input.click();
    }
  }

  async function handleGlobalCoverFileSelected(event) {
    const file = event.target?.files?.[0];
    if (!file || !pendingUploadSlug) return;
    const targetSlug = pendingUploadSlug;
    pendingUploadSlug = null;
    window.showAppToast?.(`Uploading cover for '${targetSlug}'...`, "info");
    await uploadProjectCover(targetSlug, file);
  }

  async function uploadProjectCover(slug, file) {
    if (!slug || !file) return;

    try {
      const res = await fetch(`/api/series-bible/${encodeURIComponent(slug)}/cover`, {
        method: "POST",
        headers: {
          "Content-Type": file.type || "image/jpeg",
          "X-Filename": file.name || "cover.jpg"
        },
        body: file
      });
      const data = await res.json();
      if (data.success) {
        window.showAppToast?.("✓ Series cover artwork updated!", "success");
        if (window.ProjectManager?.loadProjectsList) {
          await window.ProjectManager.loadProjectsList();
        }
        const curBible = window.SeriesBible?.getCurrentBible ? window.SeriesBible.getCurrentBible() : null;
        if (curBible && curBible.slug === slug) {
          curBible.cover_image = data.cover_image;
        }
        if (window.ProjectManager?.updateHeaderActiveProject) {
          window.ProjectManager.updateHeaderActiveProject();
        }
      } else {
        window.showAppToast?.("Failed to upload cover: " + (data.error || "Unknown error"), "error");
      }
    } catch (err) {
      window.showAppToast?.("Network error uploading cover: " + err.message, "error");
    }
  }

  async function removeProjectCover(slug) {
    if (!slug) return;
    try {
      const res = await fetch(`/api/series-bible/${encodeURIComponent(slug)}/cover`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        window.showAppToast?.("Cover removed.", "info");
        if (window.ProjectManager?.loadProjectsList) {
          await window.ProjectManager.loadProjectsList();
        }
        const curBible = window.SeriesBible?.getCurrentBible ? window.SeriesBible.getCurrentBible() : null;
        if (curBible && curBible.slug === slug) {
          curBible.cover_image = "";
        }
        if (window.ProjectManager?.updateHeaderActiveProject) {
          window.ProjectManager.updateHeaderActiveProject();
        }
      }
    } catch (err) {
      window.showAppToast?.("Error removing cover: " + err.message, "error");
    }
  }

  function getModalPendingCoverFile() {
    return modalPendingCoverFile;
  }

  function isModalCoverCleared() {
    return modalCoverCleared;
  }

  Object.assign(ProjectCovers, {
    resetModalCoverUI,
    setModalCoverUI,
    handleModalCoverFileSelected,
    clearModalCover,
    triggerActiveCoverUpload,
    triggerProjectCoverUpload,
    handleGlobalCoverFileSelected,
    uploadProjectCover,
    removeProjectCover,
    getModalPendingCoverFile,
    isModalCoverCleared
  });

  window.ProjectCovers = ProjectCovers;

  // Bridge onto window.ProjectManager if available
  if (window.ProjectManager) {
    Object.assign(window.ProjectManager, ProjectCovers);
  }
})(window);
