"""
Comic Radar OS - Procedural Manga Geometry Engine
engines/fx_procedural_geometry.py

Algorithmic generation of complex comic and manga visual effects:
- Recursive branching lightning & electric discharges
- Voronoi glass fracture networks & spider-web impact cracks
- Multi-spoke radial starbursts & impact booms
- Directional speed lines with variable convergence centers
- Shonen energy auras with customizable character voids
"""

import math
import random
import numpy as np
from PIL import Image, ImageDraw
from typing import Tuple, Optional, List, Dict, Any


def create_blank_canvas(size: int = 512, mode: str = "RGBA") -> Image.Image:
    """Creates a transparent or monochrome canvas."""
    if mode == "RGBA":
        return Image.new("RGBA", (size, size), (0, 0, 0, 0))
    return Image.new("L", (size, size), 255)


def render_branch(
    draw: ImageDraw.ImageDraw,
    start: Tuple[float, float],
    angle: float,
    length: float,
    width: float,
    rng: random.Random,
    depth: int = 0,
    color: Tuple[int, int, int, int] = (255, 255, 255, 255)
) -> None:
    """Recursively draws a jagged lightning path with tapered bifurcations."""
    x, y = start
    points = [(x, y)]
    travelled = 0.0

    while travelled < length:
        seg = rng.uniform(16.0, 48.0) * (1.0 if depth == 0 else 0.75)
        seg = min(seg, length - travelled)
        angle += rng.uniform(-0.46, 0.46)
        x += math.cos(angle) * seg
        y += math.sin(angle) * seg
        points.append((x, y))
        travelled += seg

        # Sub-branching probability
        if depth < 2 and rng.random() < (0.24 if depth == 0 else 0.14):
            branch_angle = angle + rng.choice([-1, 1]) * rng.uniform(0.60, 1.20)
            render_branch(
                draw=draw,
                start=(x, y),
                angle=branch_angle,
                length=length * rng.uniform(0.20, 0.42),
                width=max(1.5, width * 0.55),
                rng=rng,
                depth=depth + 1,
                color=color
            )

    if len(points) > 1:
        draw.line(points, fill=color, width=max(1, int(round(width))))
        r = max(1.0, width * 0.45)
        for px, py in points:
            draw.ellipse((px - r, py - r, px + r, py + r), fill=color)


def render_lightning_cracks(
    size: int = 512,
    count: int = 14,
    line_width: float = 6.0,
    seed: int = 42,
    color: Tuple[int, int, int, int] = (255, 255, 255, 255)
) -> Image.Image:
    """
    Renders pure white or black branching lightning / electrical arcs.
    Scales line width with canvas size to maintain print sharpness.
    """
    scale = size / 512.0
    effective_width = max(1.5, line_width * scale)
    rng = random.Random(seed)
    img = create_blank_canvas(size, "RGBA")
    draw = ImageDraw.Draw(img)

    for _ in range(count):
        side = rng.randrange(4)
        if side == 0:
            start, angle = (rng.uniform(0, size), 0.0), math.pi / 2
        elif side == 1:
            start, angle = (float(size), rng.uniform(0, size)), math.pi
        elif side == 2:
            start, angle = (rng.uniform(0, size), float(size)), -math.pi / 2
        else:
            start, angle = (0.0, rng.uniform(0, size)), 0.0

        render_branch(
            draw=draw,
            start=start,
            angle=angle + rng.uniform(-0.45, 0.45),
            length=rng.uniform(size * 0.35, size * 0.85),
            width=effective_width * rng.uniform(0.65, 1.35),
            rng=rng,
            color=color
        )

    return img


def render_voronoi_fractures(
    size: int = 512,
    sites: int = 65,
    line_width: float = 3.0,
    seed: int = 101,
    color: Tuple[int, int, int, int] = (255, 255, 255, 255)
) -> Image.Image:
    """
    Generates stochastic Voronoi fracture boundaries (glass shatter / dimensional cracks).
    Uses distance differentiation |d2 - d1| < threshold with vectorized NumPy.
    """
    scale = size / 512.0
    effective_sites = max(20, int(round(sites * math.sqrt(scale))))
    effective_width = max(1.5, line_width * scale)

    rng = np.random.default_rng(seed)
    pts = rng.uniform(0, size, (effective_sites, 2)).astype(np.float32)

    # Compute coordinate grid (downsample for extreme resolutions if needed, then interpolate)
    compute_size = min(size, 1024)
    c_scale = size / compute_size
    yy, xx = np.mgrid[0:compute_size, 0:compute_size].astype(np.float32) * c_scale

    d1 = np.full((compute_size, compute_size), np.inf, dtype=np.float32)
    d2 = np.full((compute_size, compute_size), np.inf, dtype=np.float32)

    for px, py in pts:
        d = np.sqrt((xx - px)**2 + (yy - py)**2)
        swap = d < d1
        d2 = np.where(swap, d1, np.minimum(d2, d))
        d1 = np.where(swap, d, d1)

    edge_mask = (d2 - d1) < effective_width

    # Resize to target canvas if downsampled
    if compute_size != size:
        edge_img = Image.fromarray(edge_mask.astype(np.uint8) * 255, "L")
        edge_img = edge_img.resize((size, size), Image.Resampling.NEAREST)
        edge_mask = np.array(edge_img) > 128

    rgba = np.zeros((size, size, 4), dtype=np.uint8)
    rgba[edge_mask] = list(color)
    return Image.fromarray(rgba, "RGBA")


def render_starburst(
    size: int = 512,
    count: int = 10,
    seed: int = 202,
    min_rays: int = 18,
    max_rays: int = 40,
    color: Tuple[int, int, int, int] = (255, 255, 255, 255)
) -> Image.Image:
    """
    Generates manga starbursts / impact flash polygons with sharp tapered rays.
    """
    scale = size / 512.0
    rng = random.Random(seed)
    img = create_blank_canvas(size, "RGBA")
    draw = ImageDraw.Draw(img)

    for _ in range(count):
        cx = rng.uniform(size * 0.08, size * 0.92)
        cy = rng.uniform(size * 0.08, size * 0.92)
        base = rng.uniform(size * 0.02, size * 0.055)
        ray_count = rng.randint(min_rays, max_rays)
        points = []
        phase = rng.random() * math.tau

        for i in range(ray_count * 2):
            a = phase + (i * math.pi / ray_count)
            if i % 2 == 0:
                r = rng.uniform(base * 2.2, base * 5.2)
            else:
                r = rng.uniform(base * 0.35, base * 0.85)
            points.append((cx + math.cos(a) * r, cy + math.sin(a) * r))

        draw.polygon(points, fill=color)
        core = base * rng.uniform(0.75, 1.35)
        draw.ellipse((cx - core, cy - core, cx + core, cy + core), fill=color)

    return img


def render_speed_lines(
    size: int = 512,
    count: int = 180,
    seed: int = 303,
    center_ratio: Tuple[float, float] = (0.5, 0.5),
    angle_rad: float = 0.0,
    spread_rad: float = math.pi,
    line_width: int = 2,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255)
) -> Image.Image:
    """
    Directional speed & motion lines radiating from an adjustable convergence center.
    """
    scale = size / 512.0
    effective_count = max(50, int(round(count * scale)))
    effective_width = max(1, int(round(line_width * scale)))
    rng = random.Random(seed)

    img = create_blank_canvas(size, "RGBA")
    draw = ImageDraw.Draw(img)

    cx = size * center_ratio[0]
    cy = size * center_ratio[1]

    for _ in range(effective_count):
        a = angle_rad + rng.uniform(-spread_rad, spread_rad)
        length = rng.uniform(size * 0.25, size * 1.1)
        start_dist = rng.uniform(size * 0.05, size * 0.35)
        x1 = cx + math.cos(a) * start_dist
        y1 = cy + math.sin(a) * start_dist
        x2 = cx + math.cos(a) * (start_dist + length)
        y2 = cy + math.sin(a) * (start_dist + length)
        w = rng.randint(1, effective_width)
        draw.line((x1, y1, x2, y2), fill=color, width=w)

    return img


def render_energy_aura(
    size: int = 512,
    strands: int = 160,
    void_ratio: float = 0.22,
    seed: int = 404,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255),
    cutout_void: bool = True
) -> Image.Image:
    """
    Shonen battle power aura with jagged radiating flares and an optional central void.
    """
    scale = size / 512.0
    effective_strands = max(50, int(round(strands * scale)))
    rng = random.Random(seed)

    img = create_blank_canvas(size, "RGBA")
    draw = ImageDraw.Draw(img)
    cx, cy = size / 2.0, size / 2.0

    for _ in range(effective_strands):
        a = rng.random() * math.tau
        inner = rng.uniform(size * (void_ratio * 0.9), size * (void_ratio * 1.6))
        outer = rng.uniform(size * 0.38, size * 0.52)
        bend = rng.uniform(-0.15, 0.15)
        p1 = (cx + math.cos(a) * inner, cy + math.sin(a) * inner)
        p2 = (cx + math.cos(a + bend) * outer, cy + math.sin(a + bend) * outer)
        w = rng.choice([1, 2, 3, 5]) * max(1, int(round(scale)))
        draw.line((p1, p2), fill=color, width=w)

    if cutout_void:
        r = size * void_ratio
        # Cut out central oval/circle for character insertion
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(0, 0, 0, 0))

    return img
