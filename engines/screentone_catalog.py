"""
Comic Radar OS - Professional Screentone & Halftone Pattern Catalog
engines/screentone_catalog.py

Contains metadata for 26 authentic manga and comic screentone patterns:
- Halftone Dots (Amitsuki)
- Lines & Directional Hatches (Sen-ami)
- Crosshatching & Beta-Kakeami (Kakeami)
- Organic & Atmospheric Textures (Sunago, Bokashi, Splatter)
- Narrative & Dynamic Action Screens (Beta Flash, Uni-Flash, Arc Streaks, Degradé, Shōjo Sparkle)
"""

from typing import Dict, Any

SCREENTONE_CATALOG: Dict[str, Dict[str, Any]] = {
    # --- FAMILY A: HALFTONE DOTS (AMITSUKI) ---
    "dot_screen_45": {
        "id": "dot_screen_45",
        "name": "Standard 45° Halftone Dot Screen",
        "japanese_name": "網点 (Amitsuki 45°)",
        "family": "Halftone Dots",
        "default_density": 0.30,
        "description": "Standard manga 45-degree angled dot matrix for neutral skin, shadows, and mid-tones.",
        "recommended_use": "Shading, character skin tones, mid-ground clothing."
    },
    "dot_screen_hex": {
        "id": "dot_screen_hex",
        "name": "Hexagonal Honeycomb Dot Screen",
        "japanese_name": "ハニカム網点 (Honeycomb Ami)",
        "family": "Halftone Dots",
        "default_density": 0.35,
        "description": "Triangular-offset hexagonal dot matrix providing smooth visual continuity without directional bias.",
        "recommended_use": "Smooth gradient shading, metallic surfaces, sci-fi armor."
    },
    "dot_screen_stochastic": {
        "id": "dot_screen_stochastic",
        "name": "Stochastic / FM Diffusion Dots",
        "japanese_name": "FM拡散スクリーン (FM Diffusion)",
        "family": "Halftone Dots",
        "default_density": 0.25,
        "description": "Frequency-modulated organic dot scattering that completely eliminates moiré interference on print.",
        "recommended_use": "KDP paperback newsprint, organic fabric, nature shading."
    },
    "dot_screen_concentric": {
        "id": "dot_screen_concentric",
        "name": "Concentric Circular Ripple Screen",
        "japanese_name": "波紋網点 (Hamon Ami)",
        "family": "Halftone Dots",
        "default_density": 0.30,
        "description": "Target-ring circular halftone matrix radiating from focus points for dramatic emotional spotlighting.",
        "recommended_use": "Psychological tension, revelation panels, aura glows."
    },

    # --- FAMILY B: LINES & DIRECTIONAL HATCHES (SEN-AMI) ---
    "line_horizontal_0": {
        "id": "line_horizontal_0",
        "name": "Horizontal Shading Lines (0°)",
        "japanese_name": "横線トーン (Yoko-sen)",
        "family": "Lines & Hatches",
        "default_density": 0.30,
        "description": "Clean parallel horizontal line tone for flat mechanical surfaces, water reflections, and cast shadows.",
        "recommended_use": "Architectural walls, still water, calm horizon."
    },
    "line_vertical_90": {
        "id": "line_vertical_90",
        "name": "Vertical Tension Lines (90°)",
        "japanese_name": "縦線トーン (Tate-sen)",
        "family": "Lines & Hatches",
        "default_density": 0.35,
        "description": "Moody vertical shadow hatching symbolizing sudden shock, despair, or heavy gravity.",
        "recommended_use": "Face shadow of despair (shizuku), intimidation, heavy rain."
    },
    "line_diagonal_45": {
        "id": "line_diagonal_45",
        "name": "Diagonal Dynamic Hatch (45°)",
        "japanese_name": "斜線トーン (Naname-sen 45°)",
        "family": "Lines & Hatches",
        "default_density": 0.30,
        "description": "Forward-leaning diagonal line tone conveying speed, directionality, and bold contrast.",
        "recommended_use": "Dynamic action shading, motion drop-shadows."
    },
    "line_counter_135": {
        "id": "line_counter_135",
        "name": "Counter-Diagonal Hatch (135°)",
        "japanese_name": "逆斜線トーン (Gyaku-naname)",
        "family": "Lines & Hatches",
        "default_density": 0.30,
        "description": "Reverse-angle diagonal line tone used for counter-lighting and directional balance.",
        "recommended_use": "Backlit silhouettes, secondary lighting."
    },

    # --- FAMILY C: CROSSHATCHING (KAKEAMI) ---
    "crosshatch_90": {
        "id": "crosshatch_90",
        "name": "Orthogonal Grid Hatch (90° Cross)",
        "japanese_name": "直交カケアミ (Chikkō Ami)",
        "family": "Crosshatching",
        "default_density": 0.40,
        "description": "Crisp 90-degree square mesh crosshatch for textiles, screens, and structured surfaces.",
        "recommended_use": "Window screens, coarse cotton, architectural grids."
    },
    "crosshatch_45_135": {
        "id": "crosshatch_45_135",
        "name": "Diagonal Diamond Crosshatch",
        "japanese_name": "ダイヤカケアミ (Diamond Kakeami)",
        "family": "Crosshatching",
        "default_density": 0.40,
        "description": "Traditional Western superhero comic diamond crosshatch creating deep, tactile shadows.",
        "recommended_use": "Leather jackets, muscle anatomy, deep rim lighting."
    },
    "crosshatch_kakeami_3way": {
        "id": "crosshatch_kakeami_3way",
        "name": "Manga 3-Way Feathered Kakeami",
        "japanese_name": "三本カケアミ (San-bon Kakeami)",
        "family": "Crosshatching",
        "default_density": 0.45,
        "description": "Authentic manga triple-directional feathered hatch clusters for expressive, hand-inked realism.",
        "recommended_use": "Dark fantasy monsters, dramatic hair, decaying stone."
    },
    "crosshatch_engraving_4way": {
        "id": "crosshatch_engraving_4way",
        "name": "Fine 4-Way Engraving Hatch",
        "japanese_name": "銅版画エングレービング (Engraving Hatch)",
        "family": "Crosshatching",
        "default_density": 0.50,
        "description": "Extremely dense quad-directional cross-line mesh reminiscent of 19th-century steel engravings.",
        "recommended_use": "Historical fiction, vintage gothic horror, heavy velvet."
    },
    "kakeami_beta_deep": {
        "id": "kakeami_beta_deep",
        "name": "Beta-Kakeami Deep Shadow Inking",
        "japanese_name": "ベタカケアミ (Beta-Kakeami)",
        "family": "Crosshatching",
        "default_density": 0.65,
        "description": "Heavy multi-tier feathered crosshatching transitioning seamlessly from 100% solid black ink into delicate line highlights.",
        "recommended_use": "Junji Ito horror shadows, deep emotional agony, grim seinen atmosphere."
    },

    # --- FAMILY D: ORGANIC & ATMOSPHERIC (SUNAGO, BOKASHI, SPLATTER) ---
    "texture_sand_sunago": {
        "id": "texture_sand_sunago",
        "name": "Sand Texture (Sunago Grain)",
        "japanese_name": "砂子 (Sunago)",
        "family": "Organic & Textures",
        "default_density": 0.28,
        "description": "Fine-grain speckled sand dispersion tone for earth, stone walls, and weathered weapons.",
        "recommended_use": "Desert sand, battered armor, concrete pavement."
    },
    "texture_mezzotint": {
        "id": "texture_mezzotint",
        "name": "Mezzotint Rough Grain",
        "japanese_name": "メゾチント・グレイン (Mezzotint)",
        "family": "Organic & Textures",
        "default_density": 0.35,
        "description": "High-contrast granular noise tone creating a tactile, gritty film-noir print aesthetic.",
        "recommended_use": "Noir detective smoke, asphalt, dark alleys."
    },
    "texture_stippling": {
        "id": "texture_stippling",
        "name": "Hand-Inked Stippling & Dapple",
        "japanese_name": "点描トーン (Tenbyō Dapple)",
        "family": "Organic & Textures",
        "default_density": 0.30,
        "description": "Variable-size hand-inked punctate clustering mimicking natural pen stippling.",
        "recommended_use": "Foliage, moss, freckles, organic skin textures."
    },
    "texture_bokashi_wash": {
        "id": "texture_bokashi_wash",
        "name": "Atmospheric Wash (Bokashi Cloud)",
        "japanese_name": "ぼかし雲 (Bokashi Cloud)",
        "family": "Organic & Textures",
        "default_density": 0.25,
        "description": "Soft atmospheric cloud and watercolor particulate dispersion for vapor and steam.",
        "recommended_use": "Morning fog, magical aura, bathhouse steam, smoke."
    },
    "texture_linen_weave": {
        "id": "texture_linen_weave",
        "name": "Woven Linen & Fabric Weave",
        "japanese_name": "布目トーン (Nunome Fabric)",
        "family": "Organic & Textures",
        "default_density": 0.35,
        "description": "Interlocking woven textile texture simulating coarse linen and canvas comic pages.",
        "recommended_use": "Cloaks, canvas backpacks, antique tapestries."
    },
    "texture_ink_splatter": {
        "id": "texture_ink_splatter",
        "name": "Dynamic Ink Splatter & Droplet Spray",
        "japanese_name": "インクスプラッター (Spatter Spray)",
        "family": "Organic & Textures",
        "default_density": 0.30,
        "description": "Explosive directional ink spray with micro droplet mist and satellite droplet impacts for violent action and gritty inking.",
        "recommended_use": "Combat weapon impacts, blood/rain spatter, gritty street art."
    },
    "texture_organic_scales": {
        "id": "texture_organic_scales",
        "name": "Reptilian & Armor Scales (Uroko)",
        "japanese_name": "鱗文様 (Uroko-mon)",
        "family": "Organic & Textures",
        "default_density": 0.35,
        "description": "Staggered rows of curved overlapping arcs for armor, reptilian creatures, dragon hide, and fish scales.",
        "recommended_use": "Dragon scales, samurai armor, mermaid fins, reptilian monsters."
    },
    "texture_organic_cells": {
        "id": "texture_organic_cells",
        "name": "Biomorphic Cellular Mesh",
        "japanese_name": "細胞紋 (Saibou-mon)",
        "family": "Organic & Textures",
        "default_density": 0.40,
        "description": "Irregular outlined cellular web and organic biological membrane tissue from thresholded fractal noise.",
        "recommended_use": "Alien bio-armor, microscopic views, parasitic organisms, sci-fi membranes."
    },

    # --- FAMILY E: NARRATIVE & DYNAMIC FX ---
    "fx_radial_burst": {
        "id": "fx_radial_burst",
        "name": "Radial Speed Burst (Beta Flash)",
        "japanese_name": "ベタフラッシュ (Beta Flash)",
        "family": "Dynamic FX",
        "default_density": 0.40,
        "description": "Explosive radial speed lines bursting outward from a central vanishing point.",
        "recommended_use": "Impact punch, realization shock, sudden explosions."
    },
    "fx_uni_flash": {
        "id": "fx_uni_flash",
        "name": "Uni-Flash Sea Urchin Burst",
        "japanese_name": "ウニフラッシュ (Uni-Flash)",
        "family": "Dynamic FX",
        "default_density": 0.50,
        "description": "Intense spiky 'sea urchin' thorny explosion burst with needle-sharp points directing shock and anger into a dialogue bubble or focal point.",
        "recommended_use": "Screaming dialogue balloons, dramatic revelation, visceral combat hit."
    },
    "fx_speed_arc": {
        "id": "fx_speed_arc",
        "name": "Curved Action & Swing Arc Lines",
        "japanese_name": "流線円弧 (Ryūsen Arc)",
        "family": "Dynamic FX",
        "default_density": 0.35,
        "description": "Curved velocity arc streaks depicting high-speed sword slashes, spinning roundhouse kicks, and vehicular drift trajectories.",
        "recommended_use": "Katana slashes, spinning kicks, martial arts swing trails."
    },
    "fx_action_converge": {
        "id": "fx_action_converge",
        "name": "Converging Action Focus Lines",
        "japanese_name": "集中線 (Shūchū-sen)",
        "family": "Dynamic FX",
        "default_density": 0.35,
        "description": "Sharp converging lines directing the reader's eye toward a critical focal target.",
        "recommended_use": "Attack trajectory, sniper aim, critical weapon clash."
    },
    "fx_gradient_linear": {
        "id": "fx_gradient_linear",
        "name": "Linear Halftone Gradient (Degradé)",
        "japanese_name": "グラデーショントーン (Gradation)",
        "family": "Dynamic FX",
        "default_density": 0.45,
        "description": "Seamless vertical transition from 10% highlight to 80% shadow using variable dot diameter.",
        "recommended_use": "Sky transitions, deep shadows fading into highlights."
    },
    "fx_gradient_radial": {
        "id": "fx_gradient_radial",
        "name": "Radial Vignette Halftone",
        "japanese_name": "円形グラデーション (Radial Vignette)",
        "family": "Dynamic FX",
        "default_density": 0.40,
        "description": "Circular halftone vignette darkening toward the outer borders for optical depth.",
        "recommended_use": "Flashbacks, dream sequences, panel boundary shading."
    },
    "fx_shojo_sparkle": {
        "id": "fx_shojo_sparkle",
        "name": "Shōjo Diamond Star Sparkle",
        "japanese_name": "少女キラキラ (Kira-kira Sparkle)",
        "family": "Dynamic FX",
        "default_density": 0.20,
        "description": "Romantic four-pointed diamond star bursts and bokeh circles for emotional resonance.",
        "recommended_use": "Romance realization, magical transformation, idol radiance."
    },

    # --- FAMILY F: PROCEDURAL GEOMETRY & FLUIDS ---
    "fx_lightning_cracks": {
        "id": "fx_lightning_cracks",
        "name": "Branching Lightning & Electric Arcs",
        "japanese_name": "放電・稲妻クラック (Lightning Arcs)",
        "family": "Procedural Geometry",
        "default_density": 0.35,
        "description": "Algorithmic branching electrical arcs and surface crack lines generated with recursive bifurcations.",
        "recommended_use": "Electricity, lightning strikes, ground-cracking impacts."
    },
    "fx_voronoi_fracture": {
        "id": "fx_voronoi_fracture",
        "name": "Voronoi Glass & Dimension Shatter",
        "japanese_name": "ボロノイ破壊ガラス (Voronoi Shatter)",
        "family": "Procedural Geometry",
        "default_density": 0.30,
        "description": "Stochastic Voronoi cell boundaries simulating shattered mirrors, broken glass, and fractured dimensions.",
        "recommended_use": "Mirror breaking, sound barriers, dimensional rifts."
    },
    "fx_starburst_swarm": {
        "id": "fx_starburst_swarm",
        "name": "Multi-Ray Impact Starbursts",
        "japanese_name": "多重スターバースト (Impact Starbursts)",
        "family": "Procedural Geometry",
        "default_density": 0.25,
        "description": "Scattered sharp radial starbursts with core glow voids and alternating spike rays.",
        "recommended_use": "Punch collisions, explosive sparks, comic booms."
    },
    "fx_smoke_cloud": {
        "id": "fx_smoke_cloud",
        "name": "Organic Ink Smoke & Cloud Puffs",
        "japanese_name": "墨煙・雲塊 (Ink Smoke Cloud)",
        "family": "Organic & Textures",
        "default_density": 0.40,
        "description": "Organic Japanese ink smoke clouds generated from 6-octave fractal spectral noise.",
        "recommended_use": "Explosion smoke puffs, magical transformation, ninja vanish."
    },

    # --- FAMILY G: COMPOUND PROCEDURAL SCENES (MULTI-LAYER) ---
    "preset_inazuma_flash": {
        "id": "preset_inazuma_flash",
        "name": "Inazuma Lightning Flash (稲妻フラッシュ)",
        "japanese_name": "稲妻フラッシュトーン (Inazuma Flash)",
        "family": "Compound FX",
        "default_density": 0.60,
        "description": "Complete Clip Studio style compound screen: Solid black ground, Voronoi glass shatter, branching lightning arcs, and starbursts.",
        "recommended_use": "Divine lightning strikes, electric superpowers, reality-shattering impact hits."
    },
    "preset_dimensional_shatter": {
        "id": "preset_dimensional_shatter",
        "name": "Dimensional Glass Shatter (次元破壊)",
        "japanese_name": "次元破壊ガラス (Dimension Shatter)",
        "family": "Compound FX",
        "default_density": 0.55,
        "description": "Compound shattered barrier with high-density Voronoi fractures, converging focus lines, and impact core.",
        "recommended_use": "Mirror breaking, sound barriers, space-time slicing, psychic shock."
    },
    "preset_shonen_power_flare": {
        "id": "preset_shonen_power_flare",
        "name": "Shōnen Battle Ki Flare (闘気オーラ)",
        "japanese_name": "闘気オーラ・超集中線 (Battle Ki)",
        "family": "Compound FX",
        "default_density": 0.50,
        "description": "Character transformation scene: Jagged outer energy aura, converging focus streaks, and electric corona sparks.",
        "recommended_use": "Character transformation, super-move activation, menacing intimidation."
    },
    "preset_horror_rashomon_void": {
        "id": "preset_horror_rashomon_void",
        "name": "Rashomon Shadow Curse (羅生門・呪詛)",
        "japanese_name": "羅生門・闇の呪詛 (Rashomon Void)",
        "family": "Compound FX",
        "default_density": 0.65,
        "description": "Grimdark supernatural horror atmosphere: Predatory shadow tendrils rising from solid black, shrouded in distressed grit and blood mist.",
        "recommended_use": "Bungo Stray Dogs Rashomon, dark curses, eldritch monsters, gothic horror."
    }
}
