"""
Comic Radar OS - Procedural Noise & Fluid Fields Engine
engines/fx_noise_fields.py

Generates organic manga visual effects from multi-octave spectral noise fields:
- Multi-octave Fractal Brownian Motion (fBm)
- Organic Japanese ink smoke & cloud puffs
- Distressed manga grunge & heavy paper grit
- Bungo Stray Dogs / Junji Ito shadow tendrils & miasma
- Directional Gaussian ink splatter sprays
"""

import math
import random
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from typing import Tuple, Optional


def generate_fractal_noise_array(
    size: int = 512,
    octaves: int = 5,
    seed: int = 42
) -> np.ndarray:
    """
    Computes smooth grayscale fractal noise (fBm), returning a float32 array in [0.0, 1.0].
    """
    rng = np.random.default_rng(seed)
    total = np.zeros((size, size), dtype=np.float32)
    amplitude_sum = 0.0

    for octave in range(octaves):
        grid = max(2, 2 ** (octave + 1))
        small = rng.random((grid, grid)).astype(np.float32)
        layer = Image.fromarray(np.uint8(small * 255)).resize(
            (size, size), Image.Resampling.BICUBIC
        )
        arr = np.asarray(layer, dtype=np.float32) / 255.0
        amp = 0.5 ** octave
        total += arr * amp
        amplitude_sum += amp

    total /= amplitude_sum
    return total


def render_smoke_cloud(
    size: int = 512,
    seed: int = 55,
    threshold: float = 0.32,
    invert: bool = False,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255)
) -> Image.Image:
    """
    Organic Japanese ink smoke / cloud puffs using spectral noise + elliptical falloff envelope.
    """
    noise = generate_fractal_noise_array(size=size, octaves=6, seed=seed)
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    cx, cy = size / 2.0, size / 2.0

    # Elliptical distance envelope to contain cloud puff
    radius = np.sqrt(((xx - cx) / (size * 0.46))**2 + ((yy - cy) / (size * 0.36))**2)
    field = noise - (radius * 0.40)
    mask = field > threshold
    if invert:
        mask = ~mask

    rgba = np.zeros((size, size, 4), dtype=np.uint8)
    rgba[mask] = list(color)
    img = Image.fromarray(rgba, "RGBA")
    # Soft micro-blur on outer edges
    return img.filter(ImageFilter.GaussianBlur(0.6))


def render_distressed_grunge(
    size: int = 512,
    seed: int = 77,
    threshold: float = 0.60,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255)
) -> Image.Image:
    """
    Rough black distressed manga grit with transparent gaps.
    """
    noise = generate_fractal_noise_array(size=size, octaves=7, seed=seed)
    mask = noise > threshold
    rgba = np.zeros((size, size, 4), dtype=np.uint8)
    rgba[mask] = list(color)
    return Image.fromarray(rgba, "RGBA")


def render_horror_tendrils(
    size: int = 512,
    seed: int = 66,
    tendril_count: int = 12,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255)
) -> Image.Image:
    """
    Sharp, predatory shadow tendrils & dark miasma (Bungo Stray Dogs Rashomon / Junji Ito).
    Uses domain-warped fractal noise fields.
    """
    noise = generate_fractal_noise_array(size=size, octaves=5, seed=seed)
    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    cx, cy = size / 2.0, size * 0.9  # Emerges from bottom edge

    angle = np.arctan2(yy - cy, xx - cx)
    r = np.sqrt((xx - cx)**2 + (yy - cy)**2) / size

    # Angular warping
    spikes = np.abs(np.sin(angle * tendril_count + noise * 4.0)) ** 3.0
    field = (1.0 - r * 1.2) * spikes + (noise * 0.4)
    mask = field > 0.42

    rgba = np.zeros((size, size, 4), dtype=np.uint8)
    rgba[mask] = list(color)
    return Image.fromarray(rgba, "RGBA")


def render_splatter_spray(
    size: int = 512,
    drops: int = 1200,
    seed: int = 88,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255)
) -> Image.Image:
    """
    High-density Gaussian clustered ink splatter with directional outliers.
    """
    scale = size / 512.0
    effective_drops = max(200, int(round(drops * scale)))
    rng = random.Random(seed)

    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx, cy = size / 2.0, size / 2.0

    for _ in range(effective_drops):
        if rng.random() < 0.82:
            x = rng.gauss(cx, size * 0.18)
            y = rng.gauss(cy, size * 0.18)
        else:
            x = rng.uniform(0, size)
            y = rng.uniform(0, size)

        r = min(size * 0.035, (rng.expovariate(1.0 / 2.2) + 0.5) * scale)
        draw.ellipse((x - r, y - r, x + r, y + r), fill=color)

    return img


def render_organic_scales(
    size: int = 512,
    seed: int = 35,
    step: int = 42,
    line_width: int = 3,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255)
) -> Image.Image:
    """
    Overlapping arc-like scale marks (reptilian scales, samurai armor, fish scales).
    """
    rng = random.Random(seed)
    scale = size / 512.0
    scaled_step = max(16, int(round(step * scale)))
    scaled_lw = max(1, int(round(line_width * scale)))
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    for row, y in enumerate(range(-scaled_step, size + scaled_step, scaled_step)):
        offset = scaled_step // 2 if row % 2 else 0
        for x in range(-scaled_step, size + scaled_step, scaled_step):
            xx = x + offset
            r = int(round(rng.randint(12, 24) * scale))
            draw.arc((xx - r, y - r, xx + r, y + r), start=15, end=165, fill=color, width=scaled_lw)
    return img


def render_organic_cells(
    size: int = 512,
    seed: int = 35,
    octaves: int = 4,
    threshold: float = 0.52,
    color: Tuple[int, int, int, int] = (0, 0, 0, 255)
) -> Image.Image:
    """
    Irregular outlined cellular web / biological membrane tissue from thresholded fractal noise.
    """
    noise = generate_fractal_noise_array(size=size, octaves=octaves, seed=seed)
    arr = np.uint8((noise > threshold) * 255)
    edge_mask = Image.fromarray(arr).filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3))
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    color_layer = Image.new("RGBA", (size, size), color)
    img.paste(color_layer, (0, 0), edge_mask)
    return img

