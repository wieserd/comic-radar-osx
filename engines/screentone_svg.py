"""
Comic Radar OS - Scalable Vector SVG Screentone Generator
engines/screentone_svg.py

Renders infinitely scalable vector SVG screentone patterns and dynamic action screens
using native SVG <defs><pattern> fills and direct vector geometric paths.
"""

import math
from typing import Optional
from engines.screentone_catalog import SCREENTONE_CATALOG


def render_screentone_svg(
    pattern_id: str,
    density: Optional[float] = None,
    frequency: Optional[int] = None,
    canvas_width: int = 1000,
    canvas_height: int = 1000
) -> str:
    """
    Renders pure scalable vector SVG screentone files.
    """
    spec = SCREENTONE_CATALOG.get(pattern_id)
    if not spec:
        raise ValueError(f"Unknown screentone pattern: {pattern_id}")

    d = float(density if density is not None else spec["default_density"])
    d = max(0.02, min(0.95, d))
    freq = int(frequency if frequency is not None else 24)
    freq = max(4, min(64, freq))

    # --- 1. SPECIAL DYNAMIC FULL-CANVAS SCREENS (Direct Vector Rays / Gradients) ---
    if pattern_id == "fx_radial_burst":
        num_spokes = 72
        polys = []
        cx, cy = canvas_width / 2, canvas_height / 2
        outer_r = math.hypot(cx, cy) * 1.1
        inner_r = cx * 0.15
        for i in range(num_spokes):
            angle1 = (2 * math.pi * i) / num_spokes
            angle2 = angle1 + ((2 * math.pi * d) / num_spokes)
            x_in1 = cx + inner_r * math.cos(angle1)
            y_in1 = cy + inner_r * math.sin(angle1)
            x_in2 = cx + inner_r * math.cos(angle2)
            y_in2 = cy + inner_r * math.sin(angle2)
            x_out1 = cx + outer_r * math.cos(angle1)
            y_out1 = cy + outer_r * math.sin(angle1)
            x_out2 = cx + outer_r * math.cos(angle2)
            y_out2 = cy + outer_r * math.sin(angle2)
            polys.append(
                f'<polygon points="{x_in1:.1f},{y_in1:.1f} {x_out1:.1f},{y_out1:.1f} {x_out2:.1f},{y_out2:.1f} {x_in2:.1f},{y_in2:.1f}" fill="#000" />'
            )
        rays_markup = "\n  ".join(polys)
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  <rect width="100%" height="100%" fill="none" />
  {rays_markup}
</svg>'''

    if pattern_id == "fx_uni_flash":
        num_thorns = 80
        polys = []
        cx, cy = canvas_width / 2, canvas_height / 2
        outer_r = math.hypot(cx, cy) * 1.2
        base_inner_r = min(cx, cy) * (0.35 * (1.0 - d * 0.4))
        for i in range(num_thorns):
            # Pseudo-random thorn tip depth modulation
            jitter = math.sin(i * 13.37) * 0.4 + math.cos(i * 7.19) * 0.3
            tip_r = max(base_inner_r * 0.3, base_inner_r * (1.0 + jitter * 0.6))
            a1 = (2 * math.pi * i) / num_thorns
            a2 = a1 + (2 * math.pi * 0.85) / num_thorns
            a_mid = (a1 + a2) / 2.0

            x_out1 = cx + outer_r * math.cos(a1)
            y_out1 = cy + outer_r * math.sin(a1)
            x_out2 = cx + outer_r * math.cos(a2)
            y_out2 = cy + outer_r * math.sin(a2)
            x_tip = cx + tip_r * math.cos(a_mid)
            y_tip = cy + tip_r * math.sin(a_mid)

            polys.append(f'<polygon points="{x_out1:.1f},{y_out1:.1f} {x_tip:.1f},{y_tip:.1f} {x_out2:.1f},{y_out2:.1f}" fill="#000" />')
        thorns_markup = "\n  ".join(polys)
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  <rect width="100%" height="100%" fill="#000" mask="url(#uniMask)" />
  <mask id="uniMask">
    <rect width="100%" height="100%" fill="#fff" />
  </mask>
  {thorns_markup}
</svg>'''

    if pattern_id == "fx_speed_arc":
        arcs = []
        cx, cy = canvas_width * 0.1, canvas_height * 0.9
        for i in range(45):
            r = 150 + i * 22
            sw = max(0.8, (math.sin(i * 0.35) + 1.2) * (d * 4.5))
            start_deg = -75 + (i % 5) * 4
            end_deg = 25 - (i % 4) * 3
            start_rad = math.radians(start_deg)
            end_rad = math.radians(end_deg)
            x1 = cx + r * math.cos(start_rad)
            y1 = cy + r * math.sin(start_rad)
            x2 = cx + r * math.cos(end_rad)
            y2 = cy + r * math.sin(end_rad)
            arcs.append(f'<path d="M {x1:.1f} {y1:.1f} A {r:.1f} {r:.1f} 0 0 1 {x2:.1f} {y2:.1f}" fill="none" stroke="#000" stroke-width="{sw:.2f}" stroke-linecap="round" />')
        arcs_markup = "\n  ".join(arcs)
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  <rect width="100%" height="100%" fill="none" />
  {arcs_markup}
</svg>'''

    if pattern_id == "fx_action_converge":
        num_lines = 64
        lines = []
        cx, cy = canvas_width / 2, canvas_height / 2
        outer_r = math.hypot(cx, cy) * 1.1
        inner_r = cx * 0.12
        for i in range(num_lines):
            angle = (2 * math.pi * i) / num_lines
            x_in = cx + inner_r * math.cos(angle)
            y_in = cy + inner_r * math.sin(angle)
            x_out = cx + outer_r * math.cos(angle)
            y_out = cy + outer_r * math.sin(angle)
            sw = max(0.5, (math.sin(i * 3.7) + 1.2) * (d * 3.5))
            lines.append(f'<line x1="{x_in:.1f}" y1="{y_in:.1f}" x2="{x_out:.1f}" y2="{y_out:.1f}" stroke="#000" stroke-width="{sw:.1f}" stroke-linecap="round" />')
        lines_markup = "\n  ".join(lines)
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  <rect width="100%" height="100%" fill="none" />
  {lines_markup}
</svg>'''

    if pattern_id == "fx_gradient_linear":
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  <defs>
    <linearGradient id="mangaDegrade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#000" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#000" stop-opacity="0.80" />
    </linearGradient>
    <pattern id="degradeDots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r="4" fill="#000" />
    </pattern>
    <mask id="gradMask">
      <rect width="100%" height="100%" fill="url(#mangaDegrade)" />
    </mask>
  </defs>
  <rect width="100%" height="100%" fill="none" />
  <rect width="100%" height="100%" fill="url(#degradeDots)" mask="url(#gradMask)" />
</svg>'''

    if pattern_id == "fx_gradient_radial":
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  <defs>
    <radialGradient id="mangaVignette" cx="50%" cy="50%" r="50%">
      <stop offset="15%" stop-color="#000" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#000" stop-opacity="0.85" />
    </radialGradient>
    <pattern id="vignetteDots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r="4" fill="#000" />
    </pattern>
    <mask id="vigMask">
      <rect width="100%" height="100%" fill="url(#mangaVignette)" />
    </mask>
  </defs>
  <rect width="100%" height="100%" fill="none" />
  <rect width="100%" height="100%" fill="url(#vignetteDots)" mask="url(#vigMask)" />
</svg>'''

    if pattern_id in ("fx_lightning_cracks", "preset_inazuma_flash"):
        lines = []
        is_preset = (pattern_id == "preset_inazuma_flash")
        bg = '<rect width="100%" height="100%" fill="#000" />' if is_preset else '<rect width="100%" height="100%" fill="none" />'
        fg = "#fff" if is_preset else "#000"

        # Voronoi crack network in background for preset
        if is_preset:
            cx, cy = canvas_width / 2, canvas_height / 2
            for i in range(18):
                ang = (2 * math.pi * i) / 18
                x1 = cx + (canvas_width * 0.12) * math.cos(ang)
                y1 = cy + (canvas_height * 0.12) * math.sin(ang)
                x2 = cx + (canvas_width * 0.6) * math.cos(ang + 0.15)
                y2 = cy + (canvas_height * 0.6) * math.sin(ang + 0.15)
                lines.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{fg}" stroke-width="1.8" opacity="0.75" />')

        # Lightning polylines
        import random
        rng = random.Random(42)
        for b in range(12 if is_preset else 16):
            x, y = rng.uniform(canvas_width * 0.1, canvas_width * 0.9), 0.0
            pts = [f"{x:.1f},{y:.1f}"]
            for seg in range(14):
                x += rng.uniform(-40, 40)
                y += rng.uniform(40, 85)
                pts.append(f"{x:.1f},{y:.1f}")
                if rng.random() < 0.25:
                    bx, by = x, y
                    sub_pts = [f"{bx:.1f},{by:.1f}"]
                    for _ in range(4):
                        bx += rng.uniform(-30, 30)
                        by += rng.uniform(20, 50)
                        sub_pts.append(f"{bx:.1f},{by:.1f}")
                    lines.append(f'<polyline points="{" ".join(sub_pts)}" fill="none" stroke="{fg}" stroke-width="2.5" />')
            lines.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{fg}" stroke-width="4.5" stroke-linecap="round" />')

        # Starbursts if compound preset
        if is_preset:
            for i in range(8):
                cx = rng.uniform(canvas_width * 0.15, canvas_width * 0.85)
                cy = rng.uniform(canvas_height * 0.15, canvas_height * 0.85)
                r_base = rng.uniform(25, 55)
                sb_pts = []
                for s in range(32):
                    ang = (2 * math.pi * s) / 32
                    r = r_base * 2.8 if s % 2 == 0 else r_base * 0.5
                    sb_pts.append(f"{cx + r * math.cos(ang):.1f},{cy + r * math.sin(ang):.1f}")
                lines.append(f'<polygon points="{" ".join(sb_pts)}" fill="{fg}" />')

        content_markup = "\n  ".join(lines)
        return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  {bg}
  {content_markup}
</svg>'''

    # --- 2. TILEABLE VECTOR PATTERNS (Embedded <pattern> definitions) ---
    cell_w = 512.0 / freq
    cell_h = 512.0 / freq

    if pattern_id == "dot_screen_45":
        r = math.sqrt(d / math.pi) * cell_w * 0.95
        pattern_body = f'''
      <circle cx="0" cy="0" r="{r:.2f}" fill="#000" />
      <circle cx="{cell_w}" cy="0" r="{r:.2f}" fill="#000" />
      <circle cx="0" cy="{cell_h}" r="{r:.2f}" fill="#000" />
      <circle cx="{cell_w}" cy="{cell_h}" r="{r:.2f}" fill="#000" />
      <circle cx="{cell_w/2:.2f}" cy="{cell_h/2:.2f}" r="{r:.2f}" fill="#000" />'''

    elif pattern_id == "dot_screen_hex":
        r = math.sqrt(d * 0.25) * cell_w
        h_hex = cell_w * (math.sqrt(3) / 2)
        cell_h = h_hex
        pattern_body = f'''
      <circle cx="0" cy="0" r="{r:.2f}" fill="#000" />
      <circle cx="{cell_w}" cy="0" r="{r:.2f}" fill="#000" />
      <circle cx="{cell_w/2:.2f}" cy="{h_hex/2:.2f}" r="{r:.2f}" fill="#000" />
      <circle cx="0" cy="{h_hex}" r="{r:.2f}" fill="#000" />
      <circle cx="{cell_w}" cy="{h_hex}" r="{r:.2f}" fill="#000" />'''

    elif pattern_id == "dot_screen_concentric":
        pattern_body = f'''
      <circle cx="{cell_w/2:.2f}" cy="{cell_h/2:.2f}" r="{cell_w*0.4:.2f}" fill="none" stroke="#000" stroke-width="{cell_w*d*0.3:.2f}" />
      <circle cx="{cell_w/2:.2f}" cy="{cell_h/2:.2f}" r="{cell_w*0.2:.2f}" fill="none" stroke="#000" stroke-width="{cell_w*d*0.2:.2f}" />
      <circle cx="{cell_w/2:.2f}" cy="{cell_h/2:.2f}" r="{cell_w*d*0.1:.2f}" fill="#000" />'''

    elif pattern_id == "line_horizontal_0":
        sw = cell_h * d
        pattern_body = f'''<line x1="0" y1="{cell_h/2:.2f}" x2="{cell_w:.2f}" y2="{cell_h/2:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "line_vertical_90":
        sw = cell_w * d
        pattern_body = f'''<line x1="{cell_w/2:.2f}" y1="0" x2="{cell_w/2:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "line_diagonal_45":
        sw = cell_w * d * 0.707
        pattern_body = f'''
      <line x1="0" y1="{cell_h:.2f}" x2="{cell_w:.2f}" y2="0" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{-cell_w/2:.2f}" y1="{cell_h/2:.2f}" x2="{cell_w/2:.2f}" y2="{-cell_h/2:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w/2:.2f}" y1="{cell_h*1.5:.2f}" x2="{cell_w*1.5:.2f}" y2="{cell_h/2:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "line_counter_135":
        sw = cell_w * d * 0.707
        pattern_body = f'''
      <line x1="0" y1="0" x2="{cell_w:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{-cell_w/2:.2f}" y1="{cell_h/2:.2f}" x2="{cell_w/2:.2f}" y2="{cell_h*1.5:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w/2:.2f}" y1="{-cell_h/2:.2f}" x2="{cell_w*1.5:.2f}" y2="{cell_h/2:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "crosshatch_90":
        sw_h = cell_h * (d / 2)
        sw_w = cell_w * (d / 2)
        pattern_body = f'''
      <line x1="0" y1="{cell_h/2:.2f}" x2="{cell_w:.2f}" y2="{cell_h/2:.2f}" stroke="#000" stroke-width="{sw_h:.2f}" />
      <line x1="{cell_w/2:.2f}" y1="0" x2="{cell_w/2:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw_w:.2f}" />'''

    elif pattern_id == "crosshatch_45_135":
        sw = cell_w * (d / 2) * 0.707
        pattern_body = f'''
      <line x1="0" y1="{cell_h:.2f}" x2="{cell_w:.2f}" y2="0" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="0" y1="0" x2="{cell_w:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "crosshatch_kakeami_3way":
        sw = max(0.8, cell_w * 0.08)
        pattern_body = f'''
      <line x1="0" y1="{cell_h*0.3:.2f}" x2="{cell_w*0.5:.2f}" y2="{cell_h*0.3:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="0" y1="{cell_h*0.6:.2f}" x2="{cell_w*0.5:.2f}" y2="{cell_h*0.6:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w*0.5:.2f}" y1="0" x2="{cell_w:.2f}" y2="{cell_h*0.5:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w*0.75:.2f}" y1="0" x2="{cell_w*1.25:.2f}" y2="{cell_h*0.5:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w*0.3:.2f}" y1="{cell_h*0.5:.2f}" x2="{cell_w*0.3:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w*0.7:.2f}" y1="{cell_h*0.5:.2f}" x2="{cell_w*0.7:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "kakeami_beta_deep":
        sw = max(1.0, cell_w * 0.12 * d)
        pattern_body = f'''
      <rect width="{cell_w:.2f}" height="{cell_h*0.3:.2f}" fill="#000" />
      <line x1="0" y1="{cell_h*0.4:.2f}" x2="{cell_w:.2f}" y2="{cell_h*0.4:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="0" y1="{cell_h*0.6:.2f}" x2="{cell_w:.2f}" y2="{cell_h*0.6:.2f}" stroke="#000" stroke-width="{sw*0.8:.2f}" />
      <line x1="{cell_w*0.25:.2f}" y1="{cell_h*0.2:.2f}" x2="{cell_w*0.25:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w*0.75:.2f}" y1="{cell_h*0.2:.2f}" x2="{cell_w*0.75:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw*0.8:.2f}" />
      <line x1="0" y1="{cell_h:.2f}" x2="{cell_w:.2f}" y2="{cell_h*0.3:.2f}" stroke="#000" stroke-width="{sw*0.7:.2f}" />'''

    elif pattern_id == "crosshatch_engraving_4way":
        sw = cell_w * (d / 4)
        pattern_body = f'''
      <line x1="0" y1="{cell_h/2:.2f}" x2="{cell_w:.2f}" y2="{cell_h/2:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w/2:.2f}" y1="0" x2="{cell_w/2:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="0" y1="{cell_h:.2f}" x2="{cell_w:.2f}" y2="0" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="0" y1="0" x2="{cell_w:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "texture_linen_weave":
        sw = cell_w * d * 0.4
        pattern_body = f'''
      <line x1="0" y1="{cell_h*0.25:.2f}" x2="{cell_w:.2f}" y2="{cell_h*0.25:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="0" y1="{cell_h*0.75:.2f}" x2="{cell_w:.2f}" y2="{cell_h*0.75:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w*0.25:.2f}" y1="0" x2="{cell_w*0.25:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />
      <line x1="{cell_w*0.75:.2f}" y1="0" x2="{cell_w*0.75:.2f}" y2="{cell_h:.2f}" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "texture_ink_splatter":
        cell_w = max(40, cell_w * 2.5)
        cell_h = cell_w
        pattern_body = f'''
      <circle cx="{cell_w*0.5:.2f}" cy="{cell_h*0.5:.2f}" r="{cell_w*0.16*d:.2f}" fill="#000" />
      <circle cx="{cell_w*0.75:.2f}" cy="{cell_h*0.35:.2f}" r="{cell_w*0.06*d:.2f}" fill="#000" />
      <circle cx="{cell_w*0.25:.2f}" cy="{cell_h*0.7:.2f}" r="{cell_w*0.07*d:.2f}" fill="#000" />
      <circle cx="{cell_w*0.82:.2f}" cy="{cell_h*0.75:.2f}" r="{cell_w*0.04*d:.2f}" fill="#000" />
      <circle cx="{cell_w*0.15:.2f}" cy="{cell_h*0.25:.2f}" r="{cell_w*0.03*d:.2f}" fill="#000" />
      <ellipse cx="{cell_w*0.62:.2f}" cy="{cell_h*0.58:.2f}" rx="{cell_w*0.09*d:.2f}" ry="{cell_w*0.04*d:.2f}" transform="rotate(35 {cell_w*0.62:.2f} {cell_h*0.58:.2f})" fill="#000" />'''

    elif pattern_id == "texture_organic_scales":
        cell_w = max(32, cell_w * 1.5)
        cell_h = cell_w * 0.75
        sw = max(1.0, cell_w * 0.08 * d)
        pattern_body = f'''
      <path d="M 0 {cell_h*0.5:.2f} Q {cell_w*0.25:.2f} {cell_h:.2f} {cell_w*0.5:.2f} {cell_h*0.5:.2f}" fill="none" stroke="#000" stroke-width="{sw:.2f}" stroke-linecap="round" />
      <path d="M {cell_w*0.5:.2f} {cell_h*0.5:.2f} Q {cell_w*0.75:.2f} {cell_h:.2f} {cell_w:.2f} {cell_h*0.5:.2f}" fill="none" stroke="#000" stroke-width="{sw:.2f}" stroke-linecap="round" />
      <path d="M {-cell_w*0.25:.2f} 0 Q 0 {cell_h*0.5:.2f} {cell_w*0.25:.2f} 0" fill="none" stroke="#000" stroke-width="{sw:.2f}" stroke-linecap="round" />
      <path d="M {cell_w*0.25:.2f} 0 Q {cell_w*0.5:.2f} {cell_h*0.5:.2f} {cell_w*0.75:.2f} 0" fill="none" stroke="#000" stroke-width="{sw:.2f}" stroke-linecap="round" />
      <path d="M {cell_w*0.75:.2f} 0 Q {cell_w:.2f} {cell_h*0.5:.2f} {cell_w*1.25:.2f} 0" fill="none" stroke="#000" stroke-width="{sw:.2f}" stroke-linecap="round" />'''

    elif pattern_id == "texture_organic_cells":
        cell_w = max(40, cell_w * 1.8)
        cell_h = cell_w
        sw = max(1.0, cell_w * 0.06 * d)
        pattern_body = f'''
      <path d="M {cell_w*0.2:.2f} {cell_h*0.1:.2f} L {cell_w*0.6:.2f} {cell_h*0.05:.2f} L {cell_w*0.85:.2f} {cell_h*0.35:.2f} L {cell_w*0.7:.2f} {cell_h*0.75:.2f} L {cell_w*0.3:.2f} {cell_h*0.8:.2f} L {cell_w*0.1:.2f} {cell_h*0.45:.2f} Z" fill="none" stroke="#000" stroke-width="{sw:.2f}" />
      <path d="M {cell_w*0.6:.2f} {cell_h*0.05:.2f} L {cell_w*0.95:.2f} 0" fill="none" stroke="#000" stroke-width="{sw:.2f}" />
      <path d="M {cell_w*0.7:.2f} {cell_h*0.75:.2f} L {cell_w*0.98:.2f} {cell_h*0.9:.2f}" fill="none" stroke="#000" stroke-width="{sw:.2f}" />
      <path d="M {cell_w*0.3:.2f} {cell_h*0.8:.2f} L {cell_w*0.2:.2f} {cell_h:.2f}" fill="none" stroke="#000" stroke-width="{sw:.2f}" />
      <path d="M {cell_w*0.1:.2f} {cell_h*0.45:.2f} L 0 {cell_h*0.4:.2f}" fill="none" stroke="#000" stroke-width="{sw:.2f}" />'''

    elif pattern_id == "fx_shojo_sparkle":
        cell_w = max(50, cell_w * 2.5)
        cell_h = cell_w
        r_star = cell_w * (d * 0.9)
        r_circ = cell_w * (d * 0.15)
        cx, cy = cell_w / 2, cell_h / 2
        pattern_body = f'''
      <path d="M {cx} {cy - r_star:.2f} Q {cx} {cy} {cx + r_star:.2f} {cy} Q {cx} {cy} {cx} {cy + r_star:.2f} Q {cx} {cy} {cx - r_star:.2f} {cy} Z" fill="#000" />
      <circle cx="{cell_w*0.15:.2f}" cy="{cell_h*0.15:.2f}" r="{r_circ:.2f}" fill="#000" />
      <circle cx="{cell_w*0.85:.2f}" cy="{cell_h*0.85:.2f}" r="{r_circ*0.8:.2f}" fill="#000" />'''

    else:
        # Default organic / stochastic pattern representation
        r = math.sqrt(d / math.pi) * cell_w * 0.6
        pattern_body = f'''
      <circle cx="{cell_w*0.25:.2f}" cy="{cell_h*0.25:.2f}" r="{r*0.8:.2f}" fill="#000" />
      <circle cx="{cell_w*0.75:.2f}" cy="{cell_h*0.25:.2f}" r="{r*1.1:.2f}" fill="#000" />
      <circle cx="{cell_w*0.35:.2f}" cy="{cell_h*0.75:.2f}" r="{r*0.9:.2f}" fill="#000" />
      <circle cx="{cell_w*0.85:.2f}" cy="{cell_h*0.70:.2f}" r="{r*0.7:.2f}" fill="#000" />'''

    tile_w = f"{cell_w:.2f}"
    tile_h = f"{cell_h:.2f}"

    svg_markup = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {canvas_width} {canvas_height}" width="100%" height="100%">
  <defs>
    <pattern id="screentonePattern" width="{tile_w}" height="{tile_h}" patternUnits="userSpaceOnUse">
    {pattern_body}
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#screentonePattern)" />
</svg>'''
    return svg_markup


def sanitize_user_svg(raw_svg: str) -> tuple[str, Optional[str]]:
    """
    Validates and sanitizes user-uploaded or pasted SVG code.
    Strips scripts, foreignObjects, javascript: URIs, and dangerous event handlers.
    Returns (sanitized_svg, error_msg).
    """
    import re
    import xml.etree.ElementTree as ET

    if not raw_svg or not isinstance(raw_svg, str):
        return "", "Empty SVG content provided."

    svg_content = raw_svg.strip()

    # Extract <svg>...</svg> if wrapped in markdown code blocks or extra html
    match = re.search(r"(<svg[\s\S]*?</svg>)", svg_content, re.IGNORECASE)
    if not match:
        return "", "Could not find a valid <svg>...</svg> root element."
    clean_svg = match.group(1)

    # 1. Strip <script> and <foreignObject> tags and their contents
    clean_svg = re.sub(r"<script[\s\S]*?</script>", "", clean_svg, flags=re.IGNORECASE)
    clean_svg = re.sub(r"<foreignObject[\s\S]*?</foreignObject>", "", clean_svg, flags=re.IGNORECASE)

    # 2. Strip inline event handlers (on* attributes like onload, onclick, onerror)
    clean_svg = re.sub(r'\s+on[a-zA-Z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)', "", clean_svg, flags=re.IGNORECASE)

    # 3. Strip javascript: hrefs
    clean_svg = re.sub(r'href\s*=\s*["\']javascript:[^"\']*["\']', 'href="#"', clean_svg, flags=re.IGNORECASE)

    # 4. XML Parsing verification
    try:
        ET.fromstring(clean_svg)
    except ET.ParseError as e:
        if "xmlns" not in clean_svg:
            clean_svg = clean_svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"', 1)
            try:
                ET.fromstring(clean_svg)
            except Exception:
                return "", f"Invalid XML syntax in SVG: {str(e)}"
        else:
            return "", f"Invalid XML syntax in SVG: {str(e)}"

    return clean_svg, None

