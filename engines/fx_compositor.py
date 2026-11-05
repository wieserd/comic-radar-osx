"""
Comic Radar OS - Multi-Layer Manga FX Compositor Engine
engines/fx_compositor.py

Composites multi-layer procedural manga effects (e.g. Inazuma Lightning Flash)
using comic blend modes (Screen, Multiply, Add, Normal Alpha).
Includes ready-to-download Compound Presets.
"""

import numpy as np
from PIL import Image
from typing import List, Dict, Any, Optional, Tuple

from engines.fx_procedural_geometry import (
    render_lightning_cracks,
    render_voronoi_fractures,
    render_starburst,
    render_speed_lines,
    render_energy_aura
)
from engines.fx_noise_fields import (
    render_smoke_cloud,
    render_distressed_grunge,
    render_horror_tendrils,
    render_splatter_spray
)


def blend_layers(
    base: Image.Image,
    top: Image.Image,
    mode: str = "NORMAL",
    opacity: float = 1.0
) -> Image.Image:
    """
    Blends two RGBA images using standard graphic/comic blend algorithms.
    """
    if base.size != top.size:
        top = top.resize(base.size, Image.Resampling.BICUBIC)

    if mode == "NORMAL":
        out = base.copy()
        if opacity < 1.0:
            top_arr = np.array(top).astype(np.float32)
            top_arr[:, :, 3] *= opacity
            top = Image.fromarray(top_arr.astype(np.uint8), "RGBA")
        out.alpha_composite(top)
        return out

    arr_b = np.array(base.convert("RGBA")).astype(np.float32) / 255.0
    arr_t = np.array(top.convert("RGBA")).astype(np.float32) / 255.0

    r_b, g_b, b_b, a_b = arr_b[:, :, 0], arr_b[:, :, 1], arr_b[:, :, 2], arr_b[:, :, 3]
    r_t, g_t, b_t, a_t = arr_t[:, :, 0], arr_t[:, :, 1], arr_t[:, :, 2], arr_t[:, :, 3] * opacity

    if mode == "SCREEN":
        r_out = 1.0 - (1.0 - r_b) * (1.0 - r_t)
        g_out = 1.0 - (1.0 - g_b) * (1.0 - g_t)
        b_out = 1.0 - (1.0 - b_b) * (1.0 - b_t)
    elif mode == "MULTIPLY":
        r_out = r_b * r_t
        g_out = g_b * g_t
        b_out = b_b * b_t
    elif mode == "ADD":
        r_out = np.clip(r_b + r_t, 0.0, 1.0)
        g_out = np.clip(g_b + g_t, 0.0, 1.0)
        b_out = np.clip(b_b + b_t, 0.0, 1.0)
    else:
        r_out, g_out, b_out = r_t, g_t, b_t

    # Alpha composite color with top alpha
    r_final = (1.0 - a_t) * r_b + a_t * r_out
    g_final = (1.0 - a_t) * g_b + a_t * g_out
    b_final = (1.0 - a_t) * b_b + a_t * b_out
    a_final = np.clip(a_b + a_t * (1.0 - a_b), 0.0, 1.0)

    out_arr = np.stack([r_final, g_final, b_final, a_final], axis=-1) * 255.0
    return Image.fromarray(out_arr.astype(np.uint8), "RGBA")


COMPOUND_PRESETS: Dict[str, Dict[str, Any]] = {
    "preset_inazuma_flash": {
        "id": "preset_inazuma_flash",
        "name": "Inazuma Lightning Flash (稲妻フラッシュ)",
        "japanese_name": "稲妻フラッシュトーン (Inazuma Flash)",
        "category": "Compound FX",
        "description": "Authentic Clip Studio style multi-layer electric blast: Solid black ink, Voronoi glass shatter, branching lightning arcs, and explosive starbursts.",
        "recommended_use": "Divine lightning strikes, electric superpowers, reality-shattering impact hits."
    },
    "preset_dimensional_shatter": {
        "id": "preset_dimensional_shatter",
        "name": "Dimensional Glass Shatter (次元破壊)",
        "japanese_name": "次元破壊ガラス (Dimension Shatter)",
        "category": "Compound FX",
        "description": "Shattered mirror/dimensional barrier with high-density Voronoi fractures, converging focus lines, and central impact core.",
        "recommended_use": "Mirror breaking, sound barriers, space-time slicing, psychic shock."
    },
    "preset_shonen_power_flare": {
        "id": "preset_shonen_power_flare",
        "name": "Shōnen Battle Ki Flare (闘気オーラ)",
        "japanese_name": "闘気オーラ・超集中線 (Battle Ki)",
        "category": "Compound FX",
        "description": "Explosive character power-up scene: Jagged outer energy aura, converging focus streaks, and electric corona sparks.",
        "recommended_use": "Character transformation, super-move activation, menacing intimidation."
    },
    "preset_horror_rashomon_void": {
        "id": "preset_horror_rashomon_void",
        "name": "Rashomon Shadow Curse (羅生門・呪詛)",
        "japanese_name": "羅生門・闇の呪詛 (Rashomon Void)",
        "category": "Compound FX",
        "description": "Grimdark supernatural horror atmosphere: Predatory shadow tendrils rising from solid black, shrouded in distressed grit and blood mist.",
        "recommended_use": "Bungo Stray Dogs Rashomon, dark curses, eldritch monsters, gothic horror."
    }
}


class MangaCompositor:
    """
    Renders standalone procedural visual effects or multi-layer compound scenes.
    """

    def __init__(self, size: int = 512, dpi: int = 300):
        self.size = size
        self.dpi = dpi

    def build_solid_background(self, color: Tuple[int, int, int, int] = (0, 0, 0, 255)) -> Image.Image:
        """Creates solid color background."""
        return Image.new("RGBA", (self.size, self.size), color)

    def render_preset(self, preset_id: str) -> Image.Image:
        """
        Renders an authentic, multi-layered compound manga scene.
        """
        if preset_id == "preset_inazuma_flash":
            # 1. Solid Black Ink Ground
            canvas = self.build_solid_background((0, 0, 0, 255))
            # 2. White Voronoi Glass Shatter Network
            voronoi = render_voronoi_fractures(size=self.size, sites=55, line_width=3.2, seed=12, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, voronoi, mode="NORMAL")
            # 3. White Branching Lightning Cracks
            lightning = render_lightning_cracks(size=self.size, count=16, line_width=6.5, seed=44, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, lightning, mode="NORMAL")
            # 4. White Radial Polygon Starbursts
            bursts = render_starburst(size=self.size, count=12, seed=88, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, bursts, mode="NORMAL")
            canvas.info["dpi"] = (self.dpi, self.dpi)
            return canvas

        elif preset_id == "preset_dimensional_shatter":
            canvas = self.build_solid_background((0, 0, 0, 255))
            voronoi = render_voronoi_fractures(size=self.size, sites=85, line_width=4.0, seed=33, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, voronoi, mode="NORMAL")
            speed = render_speed_lines(size=self.size, count=140, line_width=2, seed=77, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, speed, mode="NORMAL")
            bursts = render_starburst(size=self.size, count=8, seed=99, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, bursts, mode="NORMAL")
            canvas.info["dpi"] = (self.dpi, self.dpi)
            return canvas

        elif preset_id == "preset_shonen_power_flare":
            canvas = Image.new("RGBA", (self.size, self.size), (0, 0, 0, 0))
            aura = render_energy_aura(size=self.size, strands=180, void_ratio=0.24, seed=55, color=(0, 0, 0, 255), cutout_void=True)
            canvas = blend_layers(canvas, aura, mode="NORMAL")
            speed = render_speed_lines(size=self.size, count=110, line_width=2, seed=22, color=(0, 0, 0, 255))
            canvas = blend_layers(canvas, speed, mode="NORMAL")
            lightning = render_lightning_cracks(size=self.size, count=8, line_width=4.0, seed=66, color=(0, 0, 0, 255))
            canvas = blend_layers(canvas, lightning, mode="NORMAL")
            canvas.info["dpi"] = (self.dpi, self.dpi)
            return canvas

        elif preset_id == "preset_horror_rashomon_void":
            canvas = self.build_solid_background((0, 0, 0, 255))
            tendrils = render_horror_tendrils(size=self.size, seed=101, tendril_count=14, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, tendrils, mode="NORMAL")
            grunge = render_distressed_grunge(size=self.size, seed=202, threshold=0.64, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, grunge, mode="NORMAL", opacity=0.7)
            splatter = render_splatter_spray(size=self.size, drops=800, seed=303, color=(255, 255, 255, 255))
            canvas = blend_layers(canvas, splatter, mode="NORMAL")
            canvas.info["dpi"] = (self.dpi, self.dpi)
            return canvas

        else:
            raise ValueError(f"Unknown compound preset: {preset_id}")

    def render_custom_stack(self, cfg: Dict[str, Any]) -> Image.Image:
        """
        Dynamically composites a custom user-defined multi-layer screentone stack.
        """
        bg_choice = cfg.get("background", "black")
        if bg_choice == "black":
            canvas = self.build_solid_background((0, 0, 0, 255))
            default_fg = (255, 255, 255, 255)
        elif bg_choice == "white":
            canvas = self.build_solid_background((255, 255, 255, 255))
            default_fg = (0, 0, 0, 255)
        else:
            # Transparent
            canvas = Image.new("RGBA", (self.size, self.size), (0, 0, 0, 0))
            default_fg = (0, 0, 0, 255)

        # Layer 1: Voronoi Fractures
        if cfg.get("enable_voronoi"):
            sites = int(cfg.get("voronoi_sites", 55))
            w = float(cfg.get("voronoi_width", 3.0))
            seed = int(cfg.get("voronoi_seed", 12))
            fg = default_fg
            voronoi = render_voronoi_fractures(size=self.size, sites=sites, line_width=w, seed=seed, color=fg)
            canvas = blend_layers(canvas, voronoi, mode="NORMAL")

        # Layer 2: Speed Lines
        if cfg.get("enable_speed_lines"):
            count = int(cfg.get("speed_lines_count", 120))
            seed = int(cfg.get("speed_lines_seed", 33))
            speed = render_speed_lines(size=self.size, count=count, line_width=2, seed=seed, color=default_fg)
            canvas = blend_layers(canvas, speed, mode="NORMAL")

        # Layer 3: Branching Lightning Cracks
        if cfg.get("enable_lightning"):
            count = int(cfg.get("lightning_count", 16))
            w = float(cfg.get("lightning_width", 6.0))
            seed = int(cfg.get("lightning_seed", 44))
            lightning = render_lightning_cracks(size=self.size, count=count, line_width=w, seed=seed, color=default_fg)
            canvas = blend_layers(canvas, lightning, mode="NORMAL")

        # Layer 4: Starburst Impact Flashes
        if cfg.get("enable_starbursts"):
            count = int(cfg.get("starburst_count", 12))
            seed = int(cfg.get("starburst_seed", 88))
            bursts = render_starburst(size=self.size, count=count, seed=seed, color=default_fg)
            canvas = blend_layers(canvas, bursts, mode="NORMAL")

        # Layer 5: Battle Energy Aura
        if cfg.get("enable_aura"):
            strands = int(cfg.get("aura_strands", 140))
            seed = int(cfg.get("aura_seed", 55))
            aura = render_energy_aura(size=self.size, strands=strands, seed=seed, color=default_fg, cutout_void=True)
            canvas = blend_layers(canvas, aura, mode="NORMAL")

        # Layer 6: Organic Smoke / Fog
        if cfg.get("enable_smoke"):
            th = float(cfg.get("smoke_threshold", 0.52))
            seed = int(cfg.get("smoke_seed", 55))
            smoke = render_smoke_cloud(size=self.size, threshold=th, seed=seed, color=default_fg)
            canvas = blend_layers(canvas, smoke, mode="NORMAL", opacity=0.85)

        # Layer 7: Horror Tendrils
        if cfg.get("enable_horror"):
            t_count = int(cfg.get("horror_tendrils", 14))
            seed = int(cfg.get("horror_seed", 101))
            horror = render_horror_tendrils(size=self.size, tendril_count=t_count, seed=seed, color=default_fg)
            canvas = blend_layers(canvas, horror, mode="NORMAL")

        # Layer 8: Ink Splatter Spray
        if cfg.get("enable_splatter"):
            drops = int(cfg.get("splatter_drops", 600))
            seed = int(cfg.get("splatter_seed", 303))
            splatter = render_splatter_spray(size=self.size, drops=drops, seed=seed, color=default_fg)
            canvas = blend_layers(canvas, splatter, mode="NORMAL")

        canvas.info["dpi"] = (self.dpi, self.dpi)
        out_mode = cfg.get("mode", "RGBA")
        if out_mode == "1":
            return canvas.convert("1")
        return canvas
