"""
Comic Radar OS - Professional Screentone & Halftone Pattern Creator
engines/screentone_generator.py

Generates 26 authentic manga and comic screentone patterns:
- Halftone Dots (Amitsuki)
- Lines & Directional Hatches (Sen-ami)
- Crosshatching & Beta-Kakeami (Kakeami)
- Organic & Atmospheric Textures (Sunago, Bokashi, Splatter)
- Narrative & Dynamic Action Screens (Beta Flash, Uni-Flash, Speed Arcs, Degradé, Shōjo Sparkle)

Supports seamless tiling, pure 1-bit binary (moiré-free print) and transparent RGBA.
Maintains constant physical dot/line pitch across any resolution (512px to 2300px+).
"""

import os
import math
import numpy as np
from PIL import Image
from typing import Dict, Any, List, Optional, Tuple

from engines.screentone_catalog import SCREENTONE_CATALOG
from engines.screentone_svg import render_screentone_svg


class ScreentoneGenerator:
    """
    High-performance vectorized screentone pattern generator.
    Produces seamless tileable textures and print-ready sheets at 300 / 600 DPI.
    Maintains fixed physical dot/line pitch across any resolution (e.g. 512px to 2300px+).
    """

    REF_SIZE: float = 512.0

    def __init__(self, size: int = 512, dpi: int = 300):
        self.size = size
        self.dpi = dpi

    def _scale_frequency(self, freq: float) -> int:
        """
        Scales pattern frequency proportionally with canvas size so that
        physical dot diameter, line pitch, and hatch density remain constant
        regardless of whether rendering a 512px preview or a 2300px+ print sheet.
        """
        scale = self.size / self.REF_SIZE
        return max(1, int(round(freq * scale)))

    def _get_coordinate_grid(self) -> Tuple[np.ndarray, np.ndarray]:
        """Returns normalized coordinates from 0.0 to 1.0."""
        x = np.linspace(0, 1, self.size, endpoint=False)
        y = np.linspace(0, 1, self.size, endpoint=False)
        return np.meshgrid(x, y)

    def _rgba_to_monochrome_array(self, img: Image.Image) -> np.ndarray:
        """
        Converts an RGBA image with transparent background (0,0,0,0) and black ink (0,0,0,255)
        into a valid grayscale numpy array where 0 = Black ink and 255 = White/Transparent paper.
        """
        if img.mode == "RGBA":
            bg = Image.new("RGBA", img.size, (255, 255, 255, 255))
            bg.alpha_composite(img)
            return np.array(bg.convert("L"))
        return np.array(img.convert("L"))

    # 1. Standard 45° Halftone Dot Screen
    def gen_dot_screen_45(self, frequency: int = 24, density: float = 0.30) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        u = (xx + yy) * f
        v = (yy - xx) * f
        du = u - np.round(u)
        dv = v - np.round(v)
        dist_sq = du * du + dv * dv
        radius_sq = (density / math.pi)
        mask = (dist_sq <= radius_sq)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 2. Hexagonal Honeycomb Dot Screen
    def gen_dot_screen_hex(self, frequency: int = 20, density: float = 0.35) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        u = xx * f
        v = yy * f * (math.sqrt(3) / 2)
        du1 = u - np.round(u)
        dv1 = v - np.round(v)
        dist1 = du1**2 + dv1**2
        du2 = (u - 0.5) - np.round(u - 0.5)
        dv2 = (v - 0.5) - np.round(v - 0.5)
        dist2 = du2**2 + dv2**2
        min_dist = np.minimum(dist1, dist2)
        threshold = density * 0.25
        return np.where(min_dist <= threshold, 0, 255).astype(np.uint8)

    # 3. Stochastic / FM Diffusion Dots
    def gen_dot_screen_stochastic(self, density: float = 0.25, seed: int = 42) -> np.ndarray:
        rng = np.random.default_rng(seed)
        noise = rng.uniform(0.0, 1.0, (self.size, self.size))
        mask = (noise <= density)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 4. Concentric Circular Dot Screen
    def gen_dot_screen_concentric(self, frequency: int = 16, density: float = 0.30) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        r = np.sqrt((xx - 0.5)**2 + (yy - 0.5)**2) * f
        theta = np.arctan2(yy - 0.5, xx - 0.5) * (f / 2)
        dr = r - np.round(r)
        dtheta = (theta / math.pi) - np.round(theta / math.pi)
        dist_sq = dr**2 + dtheta**2
        mask = (dist_sq <= density * 0.2)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 5. Horizontal Shading Lines (0°)
    def gen_line_horizontal_0(self, frequency: int = 28, density: float = 0.30) -> np.ndarray:
        _, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        phase = (yy * f) % 1.0
        mask = (phase <= density)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 6. Vertical Tension Lines (90°)
    def gen_line_vertical_90(self, frequency: int = 28, density: float = 0.35) -> np.ndarray:
        xx, _ = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        phase = (xx * f) % 1.0
        mask = (phase <= density)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 7. Diagonal Dynamic Hatch (45°)
    def gen_line_diagonal_45(self, frequency: int = 24, density: float = 0.30) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        phase = ((xx + yy) * f) % 1.0
        mask = (phase <= density)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 8. Counter-Diagonal Hatch (135°)
    def gen_line_counter_135(self, frequency: int = 24, density: float = 0.30) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        phase = ((xx - yy) * f) % 1.0
        mask = (phase <= density)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 9. Orthogonal Grid Hatch (90° Cross)
    def gen_crosshatch_90(self, frequency: int = 22, density: float = 0.40) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        half_w = (density / 2)
        h_line = ((yy * f) % 1.0) <= half_w
        v_line = ((xx * f) % 1.0) <= half_w
        mask = h_line | v_line
        return np.where(mask, 0, 255).astype(np.uint8)

    # 10. Diagonal Diamond Crosshatch
    def gen_crosshatch_45_135(self, frequency: int = 20, density: float = 0.40) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        half_w = (density / 2)
        d1 = (((xx + yy) * f) % 1.0) <= half_w
        d2 = (((xx - yy) * f) % 1.0) <= half_w
        mask = d1 | d2
        return np.where(mask, 0, 255).astype(np.uint8)

    # 11. Manga 3-Way Feathered Kakeami
    def gen_crosshatch_kakeami_3way(self, frequency: int = 16, density: float = 0.45) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        scale = self.size / self.REF_SIZE
        num_cells = max(1, int(round(8 * scale)))
        cell_x = np.floor(xx * num_cells)
        cell_y = np.floor(yy * num_cells)
        cell_id = (cell_x * 3 + cell_y * 7) % 3

        l1 = ((yy * f) % 1.0) <= (density * 0.4)
        l2 = (((xx + yy) * f) % 1.0) <= (density * 0.4)
        l3 = ((xx * f) % 1.0) <= (density * 0.4)

        mask = np.where(cell_id == 0, l1 | l2, np.where(cell_id == 1, l2 | l3, l1 | l3))
        return np.where(mask, 0, 255).astype(np.uint8)

    # 12. Fine 4-Way Engraving Hatch
    def gen_crosshatch_engraving_4way(self, frequency: int = 18, density: float = 0.50) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        w = density * 0.25
        h = ((yy * f) % 1.0) <= w
        v = ((xx * f) % 1.0) <= w
        d1 = (((xx + yy) * f) % 1.0) <= w
        d2 = (((xx - yy) * f) % 1.0) <= w
        mask = h | v | d1 | d2
        return np.where(mask, 0, 255).astype(np.uint8)

    # 13. Beta-Kakeami Deep Shadow Inking (Horror / Grim Seinen)
    def gen_kakeami_beta_deep(self, frequency: int = 24, density: float = 0.65) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        scale = self.size / self.REF_SIZE
        num_cells = max(1, int(round(12 * scale)))
        cell_x = np.floor(xx * num_cells)
        cell_y = np.floor(yy * num_cells)
        cell_id = (cell_x * 5 + cell_y * 11) % 4

        # Density falloff from top to bottom
        falloff = np.clip(1.3 - yy * 1.2, 0.0, 1.0) * density
        # Solid ink boundary at top 20%
        solid_cap = (yy <= 0.18 * density)

        w = falloff * 0.4
        l1 = ((yy * f) % 1.0) <= w
        l2 = (((xx + yy) * f) % 1.0) <= w
        l3 = ((xx * f) % 1.0) <= w
        l4 = (((xx - yy) * f) % 1.0) <= w

        pattern_layer = np.where(
            cell_id == 0, l1 | l2 | l3,
            np.where(cell_id == 1, l2 | l3 | l4,
            np.where(cell_id == 2, l1 | l3 | l4, l1 | l2 | l4))
        )
        mask = solid_cap | pattern_layer
        return np.where(mask, 0, 255).astype(np.uint8)

    # 14. Sand Texture (Sunago Grain)
    def gen_texture_sand_sunago(self, density: float = 0.28, seed: int = 101) -> np.ndarray:
        rng = np.random.default_rng(seed)
        fine = rng.uniform(0, 1, (self.size, self.size))
        block = 4
        h_blocks = math.ceil(self.size / block)
        w_blocks = math.ceil(self.size / block)
        coarse_small = rng.uniform(0, 1, (h_blocks, w_blocks))
        coarse = np.repeat(np.repeat(coarse_small, block, axis=0), block, axis=1)
        coarse_cropped = coarse[:self.size, :self.size]
        composite = (fine * 0.7) + (coarse_cropped * 0.3)
        mask = (composite <= density)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 15. Mezzotint Rough Grain
    def gen_texture_mezzotint(self, density: float = 0.35, seed: int = 202) -> np.ndarray:
        rng = np.random.default_rng(seed)
        noise = rng.normal(0.5, 0.2, (self.size, self.size))
        threshold = 0.5 + (0.5 - density) * 0.6
        mask = (noise <= (1.0 - threshold))
        return np.where(mask, 0, 255).astype(np.uint8)

    # 16. Hand-Inked Stippling & Dapple
    def gen_texture_stippling(self, density: float = 0.30, seed: int = 303) -> np.ndarray:
        rng = np.random.default_rng(seed)
        pts = rng.uniform(0, 1, (self.size, self.size))
        block = 8
        h_blocks = math.ceil(self.size / block)
        w_blocks = math.ceil(self.size / block)
        blur_small = rng.uniform(0, 1, (h_blocks, w_blocks))
        blur_kernel = np.repeat(np.repeat(blur_small, block, axis=0), block, axis=1)
        blur_cropped = blur_kernel[:self.size, :self.size]
        mod_pts = pts * (0.5 + blur_cropped * 0.5)
        mask = (mod_pts <= density * 0.8)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 17. Atmospheric Wash (Bokashi Cloud)
    def gen_texture_bokashi_wash(self, density: float = 0.25, seed: int = 404) -> np.ndarray:
        rng = np.random.default_rng(seed)
        xx, yy = self._get_coordinate_grid()
        scale = self.size / self.REF_SIZE
        wave_freq = 6.0 * scale
        wave = np.sin(xx * wave_freq * math.pi) * np.cos(yy * wave_freq * math.pi) * 0.25 + 0.5
        noise = rng.uniform(0, 1, (self.size, self.size))
        mask = ((wave * 0.6 + noise * 0.4) <= density)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 18. Woven Linen & Fabric Weave
    def gen_texture_linen_weave(self, frequency: int = 24, density: float = 0.35) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        u = (xx * f) % 1.0
        v = (yy * f) % 1.0
        checker = (((xx * f).astype(int) + (yy * f).astype(int)) % 2)
        warp = (u <= density)
        weft = (v <= density)
        mask = np.where(checker == 0, warp, weft)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 19. Dynamic Ink Splatter & Droplet Spray
    def gen_texture_ink_splatter(self, density: float = 0.30, seed: int = 505) -> np.ndarray:
        from PIL import ImageDraw
        rng = np.random.default_rng(seed)
        img = Image.new("L", (self.size, self.size), 255)
        draw = ImageDraw.Draw(img)

        scale = self.size / self.REF_SIZE
        num_drops = max(15, int(round(35 * scale)))

        for _ in range(num_drops):
            cx = rng.uniform(0.05, 0.95) * self.size
            cy = rng.uniform(0.05, 0.95) * self.size
            r_drop = rng.uniform(0.006, 0.035) * density * 2.5 * self.size
            draw.ellipse([cx - r_drop, cy - r_drop, cx + r_drop, cy + r_drop], fill=0)

            angle = rng.uniform(0, 2 * math.pi)
            for sat in range(rng.integers(2, 6)):
                offset = (sat + 1) * r_drop * 1.8
                sx = cx + offset * math.cos(angle) + rng.uniform(-3, 3) * scale
                sy = cy + offset * math.sin(angle) + rng.uniform(-3, 3) * scale
                r_sat = r_drop * rng.uniform(0.15, 0.45)
                draw.ellipse([sx - r_sat, sy - r_sat, sx + r_sat, sy + r_sat], fill=0)

        arr = np.array(img, dtype=np.uint8)
        mist_mask = rng.uniform(0, 1, (self.size, self.size)) <= (density * 0.015)
        arr[mist_mask] = 0
        return arr

    # 19b. Reptilian & Armor Scales (Uroko-mon)
    def gen_texture_organic_scales(self, density: float = 0.35, frequency: int = 24) -> np.ndarray:
        from engines.fx_noise_fields import render_organic_scales
        step = max(16, int(round(1000 / frequency)))
        lw = max(1, int(round(density * 8)))
        img = render_organic_scales(size=self.size, step=step, line_width=lw, color=(0, 0, 0, 255))
        return self._rgba_to_monochrome_array(img)

    # 19c. Biomorphic Cellular Mesh (Saibou-mon)
    def gen_texture_organic_cells(self, density: float = 0.40, frequency: int = 24) -> np.ndarray:
        from engines.fx_noise_fields import render_organic_cells
        threshold = 0.65 - (density * 0.30)
        img = render_organic_cells(size=self.size, threshold=threshold, color=(0, 0, 0, 255))
        return self._rgba_to_monochrome_array(img)

    # 20. Radial Speed Burst (Beta Flash)
    def gen_fx_radial_burst(self, num_spokes: int = 72, density: float = 0.40) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        scale = self.size / self.REF_SIZE
        spokes = max(36, int(round(num_spokes * scale)))
        dx = xx - 0.5
        dy = yy - 0.5
        angle = np.arctan2(dy, dx)
        r = np.sqrt(dx**2 + dy**2)
        spoke_phase = ((angle / (2 * math.pi)) * spokes) % 1.0
        mask = (spoke_phase <= density) & (r >= 0.12)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 21. Uni-Flash Sea Urchin Burst (ウニフラッシュ)
    def gen_fx_uni_flash(self, num_thorns: int = 80, density: float = 0.50) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        scale = self.size / self.REF_SIZE
        thorns = max(40, int(round(num_thorns * scale)))
        dx = xx - 0.5
        dy = yy - 0.5
        angle = np.arctan2(dy, dx)
        r = np.sqrt(dx**2 + dy**2)

        # Jagged spiky tooth boundary
        thorn_phase = ((angle / (2 * math.pi)) * thorns) % 1.0
        tooth_profile = np.abs(thorn_phase - 0.5) * 2.0  # 0 at center, 1 at peak
        jitter = np.sin(angle * 17.0) * 0.15 + np.cos(angle * 31.0) * 0.10
        base_inner_r = 0.22 * (1.0 - density * 0.4)
        inner_r = base_inner_r * (1.0 + jitter) + (1.0 - tooth_profile) * 0.18 * density

        mask = (r >= inner_r)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 22. Curved Action & Swing Arc Lines (流線円弧)
    def gen_fx_speed_arc(self, frequency: int = 24, density: float = 0.35) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        # Offset center for sweeping sword slash / kick arc
        dx = xx + 0.15
        dy = yy - 1.15
        r = np.sqrt(dx**2 + dy**2)
        angle = np.arctan2(dy, dx)

        r_phase = (r * f * 0.8) % 1.0
        # Angular window for focused arc sweep
        angle_window = (angle >= -1.4) & (angle <= 0.4)
        arc_density = density * np.clip(1.0 - np.abs(angle + 0.5) * 0.8, 0.1, 1.0)
        mask = (r_phase <= arc_density) & angle_window
        return np.where(mask, 0, 255).astype(np.uint8)

    # 23. Converging Action Focus Lines
    def gen_fx_action_converge(self, num_lines: int = 60, density: float = 0.35) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        scale = self.size / self.REF_SIZE
        lines = max(30, int(round(num_lines * scale)))
        dx = xx - 0.5
        dy = yy - 0.5
        angle = np.arctan2(dy, dx)
        r = np.sqrt(dx**2 + dy**2)
        phase = ((angle / math.pi) * (lines / 2)) % 1.0
        mask = (phase <= density) & (r >= 0.08)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 24. Linear Halftone Gradient (Degradé)
    def gen_fx_gradient_linear(self, frequency: int = 20) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        u = (xx + yy) * f
        v = (yy - xx) * f
        du = u - np.round(u)
        dv = v - np.round(v)
        dist_sq = du * du + dv * dv
        density_ramp = 0.05 + 0.70 * yy
        radius_sq = (density_ramp / math.pi)
        mask = (dist_sq <= radius_sq)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 25. Radial Vignette Halftone
    def gen_fx_gradient_radial(self, frequency: int = 20) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        u = (xx + yy) * f
        v = (yy - xx) * f
        du = u - np.round(u)
        dv = v - np.round(v)
        dist_sq = du * du + dv * dv
        r = np.sqrt((xx - 0.5)**2 + (yy - 0.5)**2) * 1.414
        r_clamped = np.clip(r, 0.0, 1.0)
        density_ramp = 0.05 + 0.70 * (r_clamped**1.6)
        radius_sq = (density_ramp / math.pi)
        mask = (dist_sq <= radius_sq)
        return np.where(mask, 0, 255).astype(np.uint8)

    # 26. Shōjo Diamond Star Sparkle
    def gen_fx_shojo_sparkle(self, frequency: int = 6, density: float = 0.20) -> np.ndarray:
        xx, yy = self._get_coordinate_grid()
        f = self._scale_frequency(frequency)
        u = (xx * f) % 1.0 - 0.5
        v = (yy * f) % 1.0 - 0.5
        d_star = (np.abs(u)**0.5 + np.abs(v)**0.5)
        star_mask = (d_star <= (density * 1.2))

        u_off = ((xx + 0.5/f) * f) % 1.0 - 0.5
        v_off = ((yy + 0.5/f) * f) % 1.0 - 0.5
        circle_mask = (u_off**2 + v_off**2) <= ((density * 0.2)**2)

        mask = star_mask | circle_mask
        return np.where(mask, 0, 255).astype(np.uint8)

    # 27. Branching Lightning & Electric Arcs
    def gen_fx_lightning_cracks(self, density: float = 0.35) -> np.ndarray:
        from engines.fx_procedural_geometry import render_lightning_cracks
        img = render_lightning_cracks(size=self.size, count=int(round(14 * (density / 0.35))), line_width=6.0, color=(0, 0, 0, 255))
        return self._rgba_to_monochrome_array(img)

    # 28. Voronoi Glass & Dimension Shatter
    def gen_fx_voronoi_fracture(self, density: float = 0.30) -> np.ndarray:
        from engines.fx_procedural_geometry import render_voronoi_fractures
        img = render_voronoi_fractures(size=self.size, sites=int(round(65 * (density / 0.30))), line_width=3.0, color=(0, 0, 0, 255))
        return self._rgba_to_monochrome_array(img)

    # 29. Multi-Ray Impact Starbursts
    def gen_fx_starburst_swarm(self, density: float = 0.25) -> np.ndarray:
        from engines.fx_procedural_geometry import render_starburst
        img = render_starburst(size=self.size, count=int(round(12 * (density / 0.25))), color=(0, 0, 0, 255))
        return self._rgba_to_monochrome_array(img)

    # 30. Organic Ink Smoke & Cloud Puffs
    def gen_fx_smoke_cloud(self, density: float = 0.40) -> np.ndarray:
        from engines.fx_noise_fields import render_smoke_cloud
        thresh = max(0.18, min(0.48, 0.42 - (density * 0.25)))
        img = render_smoke_cloud(size=self.size, threshold=thresh, color=(0, 0, 0, 255))
        return self._rgba_to_monochrome_array(img)

    # 31. Preset Inazuma Lightning Flash (Compound Scene)
    def gen_preset_inazuma_flash(self, density: float = 0.60) -> np.ndarray:
        from engines.fx_compositor import MangaCompositor
        comp = MangaCompositor(size=self.size, dpi=self.dpi)
        img = comp.render_preset("preset_inazuma_flash")
        return self._rgba_to_monochrome_array(img)

    # 32. Preset Dimensional Glass Shatter (Compound Scene)
    def gen_preset_dimensional_shatter(self, density: float = 0.55) -> np.ndarray:
        from engines.fx_compositor import MangaCompositor
        comp = MangaCompositor(size=self.size, dpi=self.dpi)
        img = comp.render_preset("preset_dimensional_shatter")
        return self._rgba_to_monochrome_array(img)

    # 33. Preset Shōnen Battle Ki Flare (Compound Scene)
    def gen_preset_shonen_power_flare(self, density: float = 0.50) -> np.ndarray:
        from engines.fx_compositor import MangaCompositor
        comp = MangaCompositor(size=self.size, dpi=self.dpi)
        img = comp.render_preset("preset_shonen_power_flare")
        return self._rgba_to_monochrome_array(img)

    # 34. Preset Rashomon Shadow Curse (Compound Scene)
    def gen_preset_horror_rashomon_void(self, density: float = 0.65) -> np.ndarray:
        from engines.fx_compositor import MangaCompositor
        comp = MangaCompositor(size=self.size, dpi=self.dpi)
        img = comp.render_preset("preset_horror_rashomon_void")
        return self._rgba_to_monochrome_array(img)

    def render_pattern(
        self,
        pattern_id: str,
        density: Optional[float] = None,
        frequency: Optional[int] = None,
        mode: str = "RGBA"
    ) -> Image.Image:
        """
        Renders a pattern by ID and converts to desired mode (1, L, RGBA).
        """
        spec = SCREENTONE_CATALOG.get(pattern_id)
        if not spec:
            raise ValueError(f"Unknown screentone pattern: {pattern_id}")

        d = density if density is not None else spec["default_density"]
        fn_name = f"gen_{pattern_id}"
        fn = getattr(self, fn_name, None)
        if not fn:
            raise NotImplementedError(f"Pattern function {fn_name} not implemented.")

        if "density" in fn.__code__.co_varnames and "frequency" in fn.__code__.co_varnames:
            freq = frequency if frequency is not None else 24
            arr = fn(frequency=freq, density=d)
        elif "density" in fn.__code__.co_varnames:
            arr = fn(density=d)
        elif "frequency" in fn.__code__.co_varnames:
            freq = frequency if frequency is not None else 20
            arr = fn(frequency=freq)
        else:
            arr = fn()

        img_l = Image.fromarray(arr, mode="L")
        img_l.info["dpi"] = (self.dpi, self.dpi)

        if mode == "1":
            return img_l.convert("1", dither=Image.Dither.NONE)
        elif mode == "RGBA":
            rgba = Image.new("RGBA", (self.size, self.size), (0, 0, 0, 0))
            alpha = Image.eval(img_l, lambda x: 255 if x == 0 else 0)
            black_layer = Image.new("RGBA", (self.size, self.size), (0, 0, 0, 255))
            rgba.paste(black_layer, (0, 0), mask=alpha)
            rgba.info["dpi"] = (self.dpi, self.dpi)
            return rgba
        else:
            return img_l

    def render_svg(
        self,
        pattern_id: str,
        density: Optional[float] = None,
        frequency: Optional[int] = None,
        canvas_width: int = 1000,
        canvas_height: int = 1000
    ) -> str:
        """Delegates SVG rendering to pure vector SVG engine."""
        return render_screentone_svg(
            pattern_id=pattern_id,
            density=density,
            frequency=frequency,
            canvas_width=canvas_width,
            canvas_height=canvas_height
        )


def batch_generate_screentone_assets(
    out_dir: str,
    size: int = 512,
    dpi: int = 300,
    modes: Tuple[str, ...] = ("RGBA", "1")
) -> List[Dict[str, Any]]:
    """Renders all screentone patterns to disk as seamless PNG files."""
    os.makedirs(out_dir, exist_ok=True)
    generator = ScreentoneGenerator(size=size, dpi=dpi)
    manifest = []

    for pat_id, info in SCREENTONE_CATALOG.items():
        entry = dict(info)
        entry["files"] = {}
        for mode in modes:
            suffix = "transparent" if mode == "RGBA" else "1bit"
            filename = f"screentone_{pat_id}_{suffix}.png"
            filepath = os.path.join(out_dir, filename)
            img = generator.render_pattern(pat_id, mode=mode)
            img.save(filepath, format="PNG", dpi=(dpi, dpi))
            entry["files"][suffix] = f"/static/assets/screentones/{filename}"
        manifest.append(entry)

    return manifest
