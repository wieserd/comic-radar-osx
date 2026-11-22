# 🎨 Design System & User Interface

> **Part of Comic-OS Documentation**  
> [⬅️ Return to Table of Contents](../README.md)

---

## The Onyx Black Design System

Comic-OS features a precision-engineered dark workspace built specifically for visual creatives, writers, and publishers working extended hours:

### 1. Pure Onyx Dark Palette (Default)
* **Core Canvas (`#070709`):** Deep, pure black backdrop eliminating eye strain.
* **Obsidian Glass Surfaces:** Frosted, translucent card panels with subtle 1px slate borders (`rgba(255, 255, 255, 0.08)`).
* **Cyber Cybernetic Accents:** Electric Cyan (`#00F5D4`), Ice Azure (`#38BDF8`), and Emerald indicators replacing harsh red tones.
* **Ambient Lighting:** Micro radial gradients creating subtle depth without visual clutter.

### 2. Milk Glass Light Mode
* Clean, editorial Scandinavian aesthetic with high-contrast slate typography.
* Frosted milk glass card panels and calmed earth highlights for bright daylight environments.
* Instantly toggleable from the top utility bar (`Sun / Moon` toggle) with state persisted in `localStorage`.

---

## Viewport & Responsive Zoom Controls

Comic-OS includes a dedicated desktop zoom engine designed for crisp rendering across all screen resolutions and macOS Retina displays:

* **Optimized 85% Default Scale:** Ensures full dashboard grids and sidebars fit comfortably without overlapping.
* **Keyboard Shortcuts:**
  - `Cmd +` / `Ctrl +` — Zoom In (in 5% increments)
  - `Cmd -` / `Ctrl -` — Zoom Out (in 5% increments)
  - `Cmd 0` / `Ctrl 0` — Reset to default (85%)
* **Trackpad Pinch Gesture:** Smooth pinch-to-zoom support natively supported via WKWebView.
* **Header Zoom Widget:** Quick-access `[−] 85% [+]` stepper integrated right into the top navigation bar.

---

## Universal 3-Zone Card Architecture

Every diagnostic card across all 14 suites follows an identical visual hierarchy:
1. **Zone 1 (Header):** Category badge, title, subtitle, icon *(What am I looking at?)*.
2. **Zone 2 (Core Body):** High-density comparative layout or data chart *(What does the telemetry mean?)*.
3. **Zone 3 (Directive):** High-contrast actionable strategic takeaway *(What operational action should I take?)*.

---

## Non-Blocking Cyber Feedback
* **Universal In-App Toasts:** Sleek, floating cyber toasts in the bottom-right corner replacing intrusive OS dialogs.
* **Collapsible Server Drawer:** Real-time Uvicorn telemetry and diagnostic logs accessible via a bottom collapsible drawer (`Ctrl + ~` or bottom chevron).
