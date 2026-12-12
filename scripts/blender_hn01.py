#!/usr/bin/env python3
"""
Blender 5.3 Cycles GPU — 3-layer Miniature Izakaya Diorama & Kifuda (木札) Craft Renderer for `hn01-ngon-5-cap`.
Layer 1: planked walnut counter + linen runner + raised tsuke-dai ledge carrying the shop props.
Layer 2: matte hand-made ceramics + carved wooden Kifuda menu tags (one camera angle and props per level).
Layer 3: plaster wall with cedar koushi lattice + menu plaques, indigo/vermilion noren and two glowing chochin,
all thrown out of focus by a shallow miniature depth of field. The last frame returns to the exact pose of
frame 1 (seamless loop).

Usage on Colab L4:
  blender -b --python blender_hn01.py -- --timeline timeline.json --out /tmp/hn01/frames [--preview]
"""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

FALLBACK_RANGES = {
    "hook": (0, 102),
    "lv1": (102, 222),
    "lv2": (222, 359),
    "lv3": (359, 482),
    "lv4": (482, 612),
    "lv5": (612, 740),
    "outro": (740, 917),
}
FALLBACK_CUES = {
    "hook_slurp": 1,
    "hook_ladder": 59,
    "lv1_flip": 102,
    "lv1_ok": 167,
    "lv2_slurp": 235,
    "lv2_flip": 289,
    "lv3_pan": 359,
    "lv3_stack": 393,
    "lv3_up": 449,
    "lv4_alarm": 542,
    "lv4_flip": 587,
    "lv5_flip": 612,
    "lv5_cheeks": 675,
    "lv5_done": 718,
    "ladder_pop": 788,
    "langoo_ping": 839,
    "loop_slurp": 887,
}
FALLBACK_CTA2 = 805
PREVIEW_FRAMES = [1, 76, 160, 310, 445, 598, 700, 775]

# Camera poses: (target_x, target_y, target_z, distance, tilt° from top-down, azimuth°)
HOOK_A = (0.02, -0.05, 0.45, 6.5, 50.0, -7.0)
HOOK_B = (0.02, -0.05, 0.45, 6.2, 50.0, 5.0)
HOOK_TOP = (0.0, 0.39, 0.3, 7.8, 40.0, 0.0)
OUTRO_POSE = (0.0, -1.42, 0.1, 9.5, 34.0, 0.0)

LENS_MM = 35.0
# The set is a ~1:12 miniature. Blender's DOF assumes 1 unit = 1 m, where f/3.2 blurs nothing at this size,
# so the cinematic f-stop (3.2–4.0 per scene) is scaled to the miniature. Set to 1.0 for the literal f-stop.
MINIATURE_SCALE = 0.08

# Shop set layout (world units; counter top = z 0, camera looks toward +Y).
LEDGE_Y, LEDGE_D, LEDGE_H = 2.1, 0.5, 0.28
WALL_Y = 3.8
NOREN_Y, NOREN_TOP, NOREN_HEM = 3.2, 2.9, 1.05
CHOCHIN_POS = ((-1.65, 2.75, 1.2), (1.7, 2.75, 1.32))
CHOCHIN_WATTS = 45.0
CHOCHIN_GLOW = 4.0
PLANK_W = 1.15

# Printed in pixels (1080×1920) for every --preview frame, to tune the framing without guessing.
FRAMING_ANCHORS = (
    ("ledge", (0.0, LEDGE_Y - LEDGE_D / 2, LEDGE_H)),
    ("wall_base", (0.0, WALL_Y, 0.0)),
    ("noren_hem", (0.0, NOREN_Y, NOREN_HEM)),
    ("chochin_L", CHOCHIN_POS[0]),
    ("chochin_R", CHOCHIN_POS[1]),
)

# Hero ramen bowl home (frame 1 == last frame). Slightly right: 2D Pô sits on its left.
BOWL_HOME = (0.6, -1.0, 0.0)

SUN_ENERGY = 5.0
WORLD_STRENGTH = 0.38
FILL_ENERGY = 90.0
SUN_WARM = (1.0, 0.91, 0.78)
SUN_LANTERN = (1.0, 0.50, 0.34)
LANTERN_ENERGY = 320.0

SMALL_KANA = "っゃゅょぁぃぅぇぉッャュョ"


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--timeline", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--fonts-dir", default="/tmp/hn06_v2/fonts")
    ap.add_argument("--preview", action="store_true", help="Render 8 representative keyframes")
    ap.add_argument("--samples", type=int, default=20)
    return ap.parse_args(argv)


def hex_to_lin(h):
    """Convert hex color '#RRGGBB' from sRGB to Blender linear RGB accurately."""
    h = h.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))

    def s2l(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (s2l(r), s2l(g), s2l(b))


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup_cycles_gpu(scene, samples=20):
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 2
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
        scene.cycles.denoising_use_gpu = True
        scene.cycles.denoising_prefilter = "FAST"
    except Exception:
        pass
    scene.render.use_persistent_data = True

    prefs = bpy.context.preferences.addons["cycles"].preferences
    configured = False
    for dev_type in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = dev_type
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == dev_type]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type == dev_type
                scene.cycles.device = "GPU"
                print(f"  ✓ Cycles GPU enabled: {dev_type} ({[g.name for g in gpus]})", flush=True)
                configured = True
                break
        except Exception as e:
            print(f"  · {dev_type} unavailable: {e}", flush=True)
    if not configured:
        scene.cycles.device = "CPU"
        print("  ⚠ Falling back to CPU Cycles", flush=True)

    scene.render.resolution_x = 720
    scene.render.resolution_y = 1280
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92

    try:
        scene.view_settings.view_transform = "AgX"
        scene.view_settings.look = "AgX - Base Contrast"
    except Exception:
        scene.view_settings.view_transform = "Filmic"
    scene.view_settings.exposure = 0.15


def _matte_bsdf(mat, roughness, specular):
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    return bsdf


def make_paper_material(name, hex_color, roughness=0.88, bump_strength=0.055, fiber_scale=22.0, darken=0.90):
    """Matte tactile paper / unglazed clay / painted-wood shader with micro grain & zero plastic sheen."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = _matte_bsdf(mat, roughness, 0.14)

    c1 = hex_to_lin(hex_color)
    c2 = tuple(ch * darken for ch in c1)

    tex_coord = nodes.new("ShaderNodeTexCoord")
    noise_fiber = nodes.new("ShaderNodeTexNoise")
    noise_fiber.inputs["Scale"].default_value = fiber_scale
    noise_fiber.inputs["Detail"].default_value = 8.0
    noise_fiber.inputs["Roughness"].default_value = 0.72

    mix_col = nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = (*c1, 1.0)
    mix_col.inputs["B"].default_value = (*c2, 1.0)

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.008

    links.new(tex_coord.outputs["Object"], noise_fiber.inputs["Vector"])
    links.new(noise_fiber.outputs["Fac"], mix_col.inputs["Factor"])
    links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(noise_fiber.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def make_wood_material(name, hex_a, hex_b, roughness=0.84, scale=(0.15, 0.55, 1.0), wave_scale=0.85, direction="Y", bump_strength=0.04):
    """Matte hand-planed wood: wavy grain bands between two tones. Used for the walnut counter and the Kifuda tags."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = _matte_bsdf(mat, roughness, 0.16)

    tex_coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = scale

    wave = nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = direction
    wave.inputs["Scale"].default_value = wave_scale
    wave.inputs["Distortion"].default_value = 7.5
    wave.inputs["Detail"].default_value = 6.0

    mix_col = nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = (*hex_to_lin(hex_a), 1.0)
    mix_col.inputs["B"].default_value = (*hex_to_lin(hex_b), 1.0)

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_strength
    bump.inputs["Distance"].default_value = 0.008

    links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    links.new(wave.outputs["Fac"], mix_col.inputs["Factor"])
    links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(wave.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def make_empty(name, loc=(0, 0, 0), parent=None):
    empty = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(empty)
    empty.location = loc
    if parent:
        empty.parent = parent
    return empty


def shade_smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True


def add_soft_bevel(obj, width=0.012, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    shade_smooth(obj)


# NOTE (Blender 5.3): never pass `parent=` to bpy.ops.mesh.primitive_*_add — parent is assigned after creation,
# so every `loc` below is local to `parent`.
def make_tile(name, sx, sy, sz, loc, mat, parent=None, bevel=0.012, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel > 0:
        add_soft_bevel(obj, width=bevel, segments=2)
    if parent:
        obj.parent = parent
    return obj


def make_disc(name, radius, loc, mat, parent=None, depth=0.05, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def make_frustum(name, r_bottom, r_top, depth, loc, mat, parent=None):
    """Hand-thrown bowl / cup wall: truncated cone, narrow foot, wide mouth."""
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r_bottom, radius2=r_top, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    add_soft_bevel(obj, width=0.02, segments=2)
    if parent:
        obj.parent = parent
    return obj


def make_torus(name, major, minor, loc, mat, parent=None, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor, major_segments=48, minor_segments=10, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    shade_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def make_ball(name, radius, loc, mat, parent=None, scale=(1, 1, 1), rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=radius, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    shade_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def make_spiral(name, r0, r1, turns, loc, mat, parent=None, depth=0.014):
    """Pink narutomaki swirl: a thin bevelled poly curve."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = depth
    cu.bevel_resolution = 2
    sp = cu.splines.new("POLY")
    n = 44
    sp.points.add(n - 1)
    for i in range(n):
        t = i / (n - 1)
        a = t * turns * 2.0 * math.pi
        r = r0 + (r1 - r0) * t
        sp.points[i].co = (r * math.cos(a), r * math.sin(a), 0.0, 1.0)
    cu.materials.append(mat)
    obj = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    if parent:
        obj.parent = parent
    return obj


def make_glyph(name, text_str, font_obj, size=1.2, extrude=0.02, mat=None, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    """Raised carved Mincho glyph(s) lying in the XY plane, centred on `loc`."""
    bpy.ops.object.text_add(location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.body = text_str
    if font_obj:
        obj.data.font = font_obj
    obj.data.size = size
    obj.data.align_x = "CENTER"
    obj.data.align_y = "CENTER"
    obj.data.extrude = extrude
    obj.data.bevel_depth = 0.005
    obj.data.bevel_resolution = 2
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def make_kifuda(name, columns, font_obj, m_body, m_ink, m_edge, m_hole, size=0.38, rows=4):
    """Hand-carved wooden menu tag (木札) lying in XY with its foot at the origin (hinge) and its top toward +Y.
    `columns` are vertical text columns, right-to-left. Rotating the root about X stands it up toward the camera.
    One text object per glyph so the layout never depends on the font's line metrics."""
    root = make_empty(name)
    ncol = len(columns)
    pitch_x, pitch_y = size * 1.14, size * 1.04
    w = ncol * pitch_x + 0.30
    h = rows * pitch_y + 0.46
    make_tile(f"{name}_edge", w + 0.08, h + 0.08, 0.03, (0, h / 2, 0.015), m_edge, parent=root, bevel=0.008)
    make_tile(f"{name}_body", w, h, 0.07, (0, h / 2, 0.045), m_body, parent=root, bevel=0.014)
    make_disc(f"{name}_hole", 0.055, (0, h - 0.17, 0.082), m_hole, parent=root, depth=0.012)
    y_first = h - 0.34 - pitch_y / 2
    for j, col in enumerate(columns):
        x = ((ncol - 1) / 2 - j) * pitch_x
        off = (rows - len(col)) / 2 * pitch_y
        for i, ch in enumerate(col):
            dx, dy = (size * 0.12, size * 0.14) if ch in SMALL_KANA else (0.0, 0.0)
            make_glyph(f"{name}_g{j}_{i}", ch, font_obj, size=size, extrude=0.02, mat=m_ink, loc=(x + dx, y_first - off - i * pitch_y + dy, 0.085), parent=root)
    return root, w, h


def make_mystery_kifuda(name, font_obj, m_body, m_band, m_ink, m_edge, size=0.38, rows=4):
    """Tag #5 lying face-down: blank wooden back sealed with a red paper band and a `?`."""
    root = make_empty(name)
    w = size * 1.14 + 0.30
    h = rows * size * 1.04 + 0.46
    make_tile(f"{name}_edge", w + 0.08, h + 0.08, 0.03, (0, h / 2, 0.015), m_edge, parent=root, bevel=0.008)
    make_tile(f"{name}_body", w, h, 0.07, (0, h / 2, 0.045), m_body, parent=root, bevel=0.014)
    make_tile(f"{name}_band", w + 0.05, 0.62, 0.02, (0, h / 2, 0.088), m_band, parent=root, bevel=0.004)
    make_glyph(f"{name}_q", "?", font_obj, size=0.56, extrude=0.02, mat=m_ink, loc=(0, h / 2, 0.105), parent=root)
    return root


def make_ramen_bowl(name, m):
    """Red-and-cream ceramic ramen bowl with noodles, narutomaki, chashu, egg, scallions, nori and bamboo chopsticks.
    Origin = centre of the foot on the counter. Returns (root, steam puffs)."""
    root = make_empty(name)
    make_disc(f"{name}_foot", 0.42, (0, 0, 0.05), m["bowl_red_dark"], parent=root, depth=0.10)
    make_frustum(f"{name}_wall", 0.50, 0.90, 0.62, (0, 0, 0.41), m["bowl_red"], parent=root)
    make_torus(f"{name}_band", 0.74, 0.03, (0, 0, 0.50), m["cream"], parent=root)
    make_torus(f"{name}_rim", 0.89, 0.05, (0, 0, 0.725), m["cream"], parent=root)
    make_disc(f"{name}_inner", 0.86, (0, 0, 0.724), m["cream"], parent=root, depth=0.02)
    make_disc(f"{name}_broth", 0.80, (0, 0, 0.738), m["broth"], parent=root, depth=0.02)
    for i, (r, ox, oy) in enumerate(((0.56, 0.03, 0.02), (0.44, -0.05, 0.04), (0.32, 0.06, -0.05), (0.20, -0.03, -0.02), (0.38, 0.14, -0.12), (0.26, -0.16, 0.10))):
        make_torus(f"{name}_noodle_{i}", r, 0.034, (ox, oy, 0.765 + 0.006 * i), m["noodle"], parent=root, rot=(0.05 * math.sin(i * 2.1), 0.05 * math.cos(i * 1.7), 0))
    make_disc(f"{name}_naruto", 0.21, (0.30, 0.26, 0.815), m["white"], parent=root, depth=0.05)
    make_spiral(f"{name}_naruto_swirl", 0.02, 0.15, 2.4, (0.30, 0.26, 0.846), m["pink"], parent=root)
    make_disc(f"{name}_chashu", 0.27, (-0.34, 0.22, 0.805), m["chashu"], parent=root, depth=0.04)
    make_disc(f"{name}_chashu_fat", 0.15, (-0.36, 0.24, 0.812), m["chashu_fat"], parent=root, depth=0.035)
    make_ball(f"{name}_egg", 0.19, (-0.12, -0.38, 0.82), m["white"], parent=root, scale=(1.0, 1.22, 0.42))
    make_disc(f"{name}_yolk", 0.10, (-0.12, -0.38, 0.90), m["yolk"], parent=root, depth=0.02)
    for i in range(9):
        a = i * 2.4
        r = 0.16 + 0.05 * (i % 3)
        make_torus(f"{name}_negi_{i}", 0.045, 0.02, (0.22 + r * math.cos(a), -0.2 + r * math.sin(a), 0.83 + 0.01 * (i % 2)), m["negi"], parent=root, rot=(0.3 * math.sin(i), 0.3 * math.cos(i), 0))
    make_tile(f"{name}_nori", 0.46, 0.56, 0.02, (-0.02, 0.70, 0.98), m["nori"], parent=root, bevel=0.004, rot=(math.radians(68), 0, math.radians(-6)))
    for i, off in enumerate((0.0, 0.085)):
        make_tile(
            f"{name}_hashi_{i}",
            0.05,
            2.15,
            0.05,
            (0.36 + off * 0.61, -0.46 - off * 0.79, 0.80),
            m["bamboo"],
            parent=root,
            bevel=0.012,
            rot=(0, 0, math.radians(-52 + i * 2.5)),
        )
    steam_root = make_empty(f"{name}_steam", (0, 0, 0.95), parent=root)
    puffs = [make_disc(f"{name}_puff_{i}", 0.17 + 0.03 * (i % 3), (0, 0, 0), m["steam"], parent=steam_root, depth=0.02) for i in range(5)]
    return root, puffs


def make_lacquer_bowl(name, m):
    """Luxurious (but matte) vermilion lacquer bowl with a gold-leaf rim, rice + ikura inside."""
    root = make_empty(name)
    make_disc(f"{name}_foot", 0.36, (0, 0, 0.05), m["sumi"], parent=root, depth=0.10)
    make_frustum(f"{name}_wall", 0.42, 0.80, 0.55, (0, 0, 0.375), m["lacquer"], parent=root)
    make_torus(f"{name}_band", 0.60, 0.022, (0, 0, 0.36), m["gold"], parent=root)
    make_torus(f"{name}_rim", 0.79, 0.05, (0, 0, 0.655), m["gold"], parent=root)
    make_disc(f"{name}_inner", 0.76, (0, 0, 0.655), m["sumi"], parent=root, depth=0.02)
    make_ball(f"{name}_rice", 0.66, (0, 0, 0.66), m["white"], parent=root, scale=(1.0, 1.0, 0.22))
    make_disc(f"{name}_shiso", 0.24, (-0.26, 0.18, 0.80), m["negi"], parent=root, depth=0.015, rot=(0.12, 0.1, 0))
    for i in range(11):
        a = i * 2.4
        r = 0.07 + 0.045 * (i % 4)
        make_ball(f"{name}_ikura_{i}", 0.062, (0.12 + r * math.cos(a), -0.06 + r * math.sin(a), 0.83 + 0.012 * (i % 3)), m["yolk"], parent=root)
    return root


def make_teishoku_set(name, m):
    """Polite, tidy `おいしい` setting: cream Washi placemat with rush borders, moss tea cup, small bowl of white rice."""
    root = make_empty(name)
    make_tile(f"{name}_mat", 3.4, 2.7, 0.03, (0, 0, 0.015), m["washi"], parent=root, bevel=0.006)
    for i, y in enumerate((-1.27, 1.27)):
        make_tile(f"{name}_rush_{i}", 3.4, 0.14, 0.012, (0, y, 0.034), m["rush"], parent=root, bevel=0.003)
    cup = make_empty(f"{name}_cup", (-0.95, 0.45, 0.03), parent=root)
    make_frustum(f"{name}_cup_wall", 0.25, 0.34, 0.50, (0, 0, 0.25), m["moss"], parent=cup)
    make_torus(f"{name}_cup_rim", 0.335, 0.03, (0, 0, 0.50), m["moss_dark"], parent=cup)
    make_disc(f"{name}_tea", 0.30, (0, 0, 0.505), m["tea"], parent=cup, depth=0.016)
    make_disc(f"{name}_coaster", 0.46, (0, 0, 0.012), m["bamboo"], parent=cup, depth=0.024)
    bowl = make_empty(f"{name}_rice", (-0.2, -0.35, 0.03), parent=root)
    make_disc(f"{name}_rice_foot", 0.22, (0, 0, 0.04), m["indigo"], parent=bowl, depth=0.08)
    make_frustum(f"{name}_rice_wall", 0.26, 0.50, 0.34, (0, 0, 0.25), m["cream"], parent=bowl)
    make_torus(f"{name}_rice_rim", 0.495, 0.032, (0, 0, 0.42), m["indigo"], parent=bowl)
    make_ball(f"{name}_rice_mound", 0.44, (0, 0, 0.42), m["white"], parent=bowl, scale=(1.0, 1.0, 0.46))
    for i, off in enumerate((0.0, 0.08)):
        make_tile(f"{name}_hashi_{i}", 1.7, 0.045, 0.045, (-0.25, -1.0 - off, 0.06), m["bamboo"], parent=root, bevel=0.01)
    make_tile(f"{name}_hashioki", 0.14, 0.30, 0.07, (-0.95, -1.04, 0.045), m["indigo"], parent=root, bevel=0.02)
    return root


def make_plate(name, m_plate, m_rim, m, with_gyoza=False):
    root = make_empty(name)
    make_disc(f"{name}_disc", 0.75, (0, 0, 0.035), m_plate, parent=root, depth=0.07)
    make_torus(f"{name}_rim", 0.72, 0.036, (0, 0, 0.072), m_rim, parent=root)
    if with_gyoza:
        for i in range(5):
            x = -0.44 + i * 0.22
            make_ball(f"{name}_gyoza_{i}", 0.25, (x, 0.02 * (i % 2), 0.15), m["gyoza"], parent=root, scale=(0.52, 1.0, 0.42), rot=(0, 0, math.radians(8)))
            make_ball(f"{name}_sear_{i}", 0.20, (x, 0.02 * (i % 2), 0.215), m["sear"], parent=root, scale=(0.36, 0.86, 0.16), rot=(0, 0, math.radians(8)))
    return root


def make_soy_dish(name, m):
    root = make_empty(name)
    make_disc(f"{name}_dish", 0.30, (0, 0, 0.03), m["cream"], parent=root, depth=0.06)
    make_torus(f"{name}_rim", 0.29, 0.026, (0, 0, 0.06), m["indigo"], parent=root)
    make_disc(f"{name}_sauce", 0.22, (0, 0, 0.064), m["soy"], parent=root, depth=0.012)
    for i, off in enumerate((0.0, 0.08)):
        make_tile(f"{name}_hashi_{i}", 0.045, 1.5, 0.045, (0.55 + off, 0.25, 0.025), m["bamboo"], parent=root, bevel=0.01, rot=(0, 0, math.radians(-14)))
    return root


def make_sunburst(name, m_a, m_b):
    """Layered turmeric paper rays that pop behind the `めっちゃうまい` tag."""
    root = make_empty(name)
    for k in range(12):
        a = math.radians(k * 30.0)
        long = k % 2 == 0
        length = 1.15 if long else 0.85
        rad = 0.42 + length / 2
        make_tile(
            f"{name}_ray_{k}",
            0.20 if long else 0.15,
            length,
            0.02,
            (rad * math.cos(a), rad * math.sin(a), 0.012 + 0.006 * (k % 2)),
            m_a if long else m_b,
            parent=root,
            bevel=0.004,
            rot=(0, 0, a - math.pi / 2),
        )
    make_disc(f"{name}_core", 0.5, (0, 0, 0.02), m_b, parent=root, depth=0.02)
    return root


BOARD_W, BOARD_H = 2.6, 1.5


def make_danger_board(name, font_obj, m):
    """Big wooden sign. Front: black panel in a vermilion frame with raised 危険. Back: gold ヤバい on vermilion.
    root = hinge at the foot (rotate X to stand it up); spin = flips 180° about the board's own vertical axis."""
    root = make_empty(name)
    spin = make_empty(f"{name}_spin", (0, BOARD_H / 2, 0.07), parent=root)
    make_tile(f"{name}_core", BOARD_W, BOARD_H, 0.10, (0, 0, 0), m["lacquer"], parent=spin, bevel=0.02)
    make_tile(f"{name}_front", BOARD_W - 0.2, BOARD_H - 0.2, 0.02, (0, 0, 0.056), m["sumi"], parent=spin, bevel=0.006)
    for i, y in enumerate((BOARD_H / 2 - 0.2, -BOARD_H / 2 + 0.2)):
        make_tile(f"{name}_stripe_{i}", BOARD_W - 0.5, 0.05, 0.012, (0, y, 0.07), m["danger"], parent=spin, bevel=0.003)
    make_glyph(f"{name}_kiken", "危険", font_obj, size=0.92, extrude=0.03, mat=m["danger"], loc=(0, 0.0, 0.085), parent=spin)
    make_tile(f"{name}_back_frame", BOARD_W - 0.1, BOARD_H - 0.1, 0.02, (0, 0, -0.056), m["gold"], parent=spin, bevel=0.006)
    make_tile(f"{name}_back", BOARD_W - 0.28, BOARD_H - 0.28, 0.02, (0, 0, -0.064), m["shu"], parent=spin, bevel=0.006)
    make_glyph(f"{name}_yabai", "ヤバい", font_obj, size=0.70, extrude=0.03, mat=m["gold"], loc=(0, 0.0, -0.092), parent=spin, rot=(0, math.pi, 0))
    return root, spin


def set_key(obj, frame, loc=None, rot=None, scale=None):
    if loc is not None:
        obj.location = loc
        obj.keyframe_insert(data_path="location", frame=frame)
    if rot is not None:
        obj.rotation_euler = rot
        obj.keyframe_insert(data_path="rotation_euler", frame=frame)
    if scale is not None:
        obj.scale = scale if isinstance(scale, tuple) else (scale, scale, scale)
        obj.keyframe_insert(data_path="scale", frame=frame)


def ease_out_back(t):
    t = max(0.0, min(1.0, t))
    c1 = 1.55
    c3 = c1 + 1.0
    return 1.0 + c3 * ((t - 1.0) ** 3) + c1 * ((t - 1.0) ** 2)


def ease_out(t):
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


def ease_in_out(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def hop(t, dur):
    """0 → 1 → 0 half-sine bump over `dur` frames starting at t = 0."""
    return math.sin(max(0.0, min(1.0, t / dur)) * math.pi)


def lerp(a, b, t):
    return a + (b - a) * t


def lerp_t(a, b, t):
    return tuple(lerp(x, y, t) for x, y in zip(a, b))


def cam_from_pose(pose):
    """(tx, ty, tz, dist, tilt°, azimuth°) -> (target, camera location). Tilt 0° = straight top-down."""
    tx, ty, tz, dist, tilt, az = pose
    ti, a = math.radians(tilt), math.radians(az)
    loc = (
        tx + dist * math.sin(ti) * math.sin(a),
        ty - dist * math.sin(ti) * math.cos(a),
        tz + dist * math.cos(ti),
    )
    return (tx, ty, tz), loc


def make_glow_material(name, hex_color, strength):
    """Washi paper lit from inside."""
    mat = make_paper_material(name, hex_color, roughness=0.9, bump_strength=0.04, fiber_scale=18.0, darken=0.8)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    key = "Emission Color" if "Emission Color" in bsdf.inputs else "Emission"
    bsdf.inputs[key].default_value = (*hex_to_lin(hex_color), 1.0)
    bsdf.inputs["Emission Strength"].default_value = strength
    return mat


def make_noren_panel(name, width, length, mat, loc, parent=None, phase=0.0):
    """Hanging cloth panel in the XZ plane, origin on the rod (so rotating X sways it), folds deepening toward the hem."""
    nx, nz = 16, 8
    verts, faces = [], []
    for j in range(nz + 1):
        v = j / nz
        for i in range(nx + 1):
            u = i / nx
            verts.append(((u - 0.5) * width, math.sin(u * math.pi * 3.0 + phase) * 0.07 * (0.25 + 0.75 * v), -v * length))
    for j in range(nz):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    obj.data.materials.append(mat)
    obj.modifiers.new(name="Solid", type="SOLIDIFY").thickness = 0.02
    shade_smooth(obj)
    if parent:
        obj.parent = parent
    return obj


def make_chochin(name, loc, m, parent=None):
    """Washi paper lantern: glowing shell, black bamboo ribs and caps, cord, and a warm point light inside."""
    root = make_empty(name, loc, parent=parent)
    r, squash = 0.34, 1.22
    shell = make_ball(f"{name}_shell", r, (0, 0, 0), m["washi_glow"], parent=root, scale=(1.0, 1.0, squash))
    shell.visible_shadow = False
    for k in range(-3, 4):
        phi = math.radians(k * 20.0)
        rib = make_torus(f"{name}_rib_{k + 3}", r * math.cos(phi) + 0.004, 0.008, (0, 0, r * squash * math.sin(phi)), m["sumi"], parent=root)
        rib.visible_shadow = False
    for i, z in enumerate((r * squash - 0.02, -r * squash + 0.02)):
        make_disc(f"{name}_cap_{i}", 0.16, (0, 0, z), m["sumi"], parent=root, depth=0.07)
    make_tile(f"{name}_cord", 0.02, 0.02, 2.4, (0, 0, r * squash + 1.2), m["sumi"], parent=root, bevel=0)
    make_tile(f"{name}_tassel", 0.035, 0.035, 0.2, (0, 0, -r * squash - 0.1), m["shu"], parent=root, bevel=0)
    bpy.ops.object.light_add(type="POINT", location=(0, 0, 0))
    lamp = bpy.context.active_object
    lamp.name = f"{name}_light"
    lamp.data.energy = CHOCHIN_WATTS
    lamp.data.color = (1.0, 0.72, 0.38)
    lamp.data.shadow_soft_size = 0.22
    lamp.parent = root
    return root


def build_izakaya_set(m):
    """Static shop set around the stage. Returns the noren panels (they sway on a loop-safe clock)."""
    env = make_empty("IzakayaSet")
    front = LEDGE_Y - LEDGE_D / 2
    back = LEDGE_Y + LEDGE_D / 2
    rad = math.radians

    # ── Layer 1: planked counter (dark base shows through the grooves), linen runner, tsuke-dai ledge ──
    make_tile("CounterBase", 28.0, 19.0, 0.10, (0, -5.5, -0.11), m["counter_gap"], parent=env, bevel=0)
    for k in range(7):
        make_tile(f"Plank_{k}", 28.0, PLANK_W - 0.03, 0.06, (math.sin(k * 1.9) * 1.5, front - PLANK_W * (k + 0.5), -0.03), m["walnut_a" if k % 2 == 0 else "walnut_b"], parent=env, bevel=0.012)
    make_tile("LinenRunner", 4.4, 3.8, 0.016, (0.1, -0.2, 0.004), m["linen"], parent=env, bevel=0.004)
    for i, y in enumerate((-1.98, 1.58)):
        make_tile(f"LinenStitch_{i}", 4.2, 0.03, 0.004, (0.1, y, 0.0135), m["cream"], parent=env, bevel=0)
    make_tile("TsukeDai", 28.0, LEDGE_D, LEDGE_H + 0.06, (0, LEDGE_Y, (LEDGE_H - 0.06) / 2), m["ledge"], parent=env, bevel=0.02)
    make_tile("TsukeDaiLip", 28.0, 0.04, 0.05, (0, front - 0.01, LEDGE_H - 0.045), m["edge_dark"], parent=env, bevel=0.006)
    make_tile("BackShelf", 28.0, WALL_Y - back, 0.06, (0, (WALL_Y + back) / 2, -0.03), m["edge_dark"], parent=env, bevel=0)

    # Shop props on the ledge, left and right of the stage.
    props = make_empty("LedgeProps", (0, LEDGE_Y, LEDGE_H), parent=env)
    make_tile("Napkin_box", 0.52, 0.34, 0.24, (-2.38, 0, 0.12), m["hinoki"], parent=props, bevel=0.015)
    make_tile("Napkin_slot", 0.34, 0.10, 0.01, (-2.38, 0, 0.243), m["sumi"], parent=props, bevel=0)
    make_tile("Napkin_paper", 0.26, 0.04, 0.16, (-2.38, 0, 0.30), m["white"], parent=props, bevel=0.004, rot=(0, rad(6), rad(8)))
    holder = make_empty("Hashitate", (-1.9, 0.02, 0), parent=props)
    make_frustum("Hashitate_wall", 0.17, 0.21, 0.50, (0, 0, 0.25), m["sumi"], parent=holder)
    make_torus("Hashitate_rim", 0.205, 0.018, (0, 0, 0.50), m["bamboo"], parent=holder)
    for i in range(8):
        a = i * 2.4
        r = 0.03 + 0.035 * (i % 3)
        make_tile(f"Hashitate_hashi_{i}", 0.032, 0.032, 0.95, (r * math.cos(a), r * math.sin(a), 0.60), m["bamboo"], parent=holder, bevel=0, rot=(-0.12 * math.sin(a), 0.12 * math.cos(a), 0))
    soy = make_empty("Shoyu", (-1.5, -0.02, 0), parent=props)
    make_disc("Shoyu_body", 0.15, (0, 0, 0.20), m["sumi"], parent=soy, depth=0.40)
    make_torus("Shoyu_band", 0.152, 0.012, (0, 0, 0.12), m["cream"], parent=soy)
    make_frustum("Shoyu_shoulder", 0.15, 0.07, 0.12, (0, 0, 0.46), m["sumi"], parent=soy)
    make_disc("Shoyu_cap", 0.095, (0, 0, 0.565), m["shu"], parent=soy, depth=0.09)
    shichimi = make_empty("Shichimi", (-1.18, 0.03, 0), parent=props)
    make_disc("Shichimi_body", 0.10, (0, 0, 0.12), m["shu"], parent=shichimi, depth=0.24)
    make_torus("Shichimi_band", 0.102, 0.010, (0, 0, 0.10), m["cream"], parent=shichimi)
    make_disc("Shichimi_lid", 0.11, (0, 0, 0.275), m["bamboo"], parent=shichimi, depth=0.07)
    cup = make_empty("Yunomi", (1.45, 0, 0), parent=props)
    make_frustum("Yunomi_wall", 0.13, 0.17, 0.32, (0, 0, 0.16), m["indigo"], parent=cup)
    make_torus("Yunomi_rim", 0.168, 0.016, (0, 0, 0.32), m["cream"], parent=cup)
    make_disc("Yunomi_tea", 0.15, (0, 0, 0.315), m["tea"], parent=cup, depth=0.01)
    dish = make_empty("Yakumi", (1.95, 0, 0), parent=props)
    make_disc("Yakumi_dish", 0.20, (0, 0, 0.025), m["cream"], parent=dish, depth=0.05)
    make_torus("Yakumi_rim", 0.195, 0.02, (0, 0, 0.05), m["moss"], parent=dish)
    for i in range(6):
        a = i * 2.4
        make_ball(f"Yakumi_gari_{i}", 0.045, (0.08 * math.cos(a), 0.08 * math.sin(a), 0.07 + 0.012 * (i % 2)), m["pink"], parent=dish)

    # ── Layer 3: plaster wall, koushi lattice, rail of menu plaques, noren, chochin ──
    make_tile("PlasterWall", 28.0, 0.2, 6.5, (0, WALL_Y + 0.1, 2.75), m["plaster"], parent=env, bevel=0)
    make_tile("Wainscot", 28.0, 0.05, 0.30, (0, WALL_Y - 0.025, 0.15), m["edge_dark"], parent=env, bevel=0)
    for i in range(45):
        make_tile(f"Koushi_{i}", 0.09, 0.07, 5.0, (-8.8 + i * 0.4, WALL_Y - 0.035, 2.8), m["koushi"], parent=env, bevel=0)
    make_tile("MenuRail", 28.0, 0.08, 0.09, (0, WALL_Y - 0.08, 0.90), m["edge_dark"], parent=env, bevel=0)
    plaque_mats = (m["hinoki"], m["cedar"], m["hinoki"], m["aka"], m["ukon"])
    for i in range(13):
        x = -3.36 + i * 0.56
        sway = (0, rad(math.sin(i * 1.7) * 2.5), 0)
        body = plaque_mats[i % len(plaque_mats)]
        make_tile(f"MenuPlaque_{i}", 0.28, 0.03, 0.46, (x, WALL_Y - 0.10, 0.60), body, parent=env, bevel=0.006, rot=sway)
        make_tile(f"MenuInk_{i}", 0.05, 0.008, 0.30, (x, WALL_Y - 0.118, 0.60), m["cream"] if body is m["aka"] else m["sumi"], parent=env, bevel=0, rot=sway)

    make_tile("NorenRod", 6.4, 0.06, 0.06, (0, NOREN_Y, NOREN_TOP + 0.02), m["bamboo"], parent=env, bevel=0.01)
    noren = []
    for i, key in enumerate(("noren_indigo", "noren_red", "noren_indigo", "noren_indigo")):
        panel = make_noren_panel(f"Noren_{i}", 1.42, NOREN_TOP - NOREN_HEM, m[key], (-2.25 + i * 1.5, NOREN_Y, NOREN_TOP), parent=env, phase=i * 1.3)
        if key == "noren_indigo":
            make_disc(f"Noren_mon_{i}", 0.20, (0, -0.09, -(NOREN_TOP - NOREN_HEM) * 0.55), m["cream"], parent=panel, depth=0.01, rot=(math.pi / 2, 0, 0))
        noren.append(panel)

    for i, pos in enumerate(CHOCHIN_POS):
        make_chochin(f"Chochin_{i}", pos, m, parent=env)

    # Eave over the back of the shop (invisible to camera): keeps the window sun off layer 3 so the lanterns glow.
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, 2.95, 3.2))
    eave = bpy.context.active_object
    eave.name = "ShopEave"
    eave.scale = (28.0, 1.9, 1.0)
    eave.data.materials.append(m["sumi"])
    eave.visible_camera = False
    eave.parent = env
    return noren


def report_framing(scene):
    """Print where the shop-set anchors land on a 1080×1920 frame (x, y from the top-left)."""
    try:
        from bpy_extras.object_utils import world_to_camera_view

        cam = scene.camera.evaluated_get(bpy.context.evaluated_depsgraph_get())
        parts = []
        for label, co in FRAMING_ANCHORS:
            v = world_to_camera_view(scene, cam, Vector(co))
            parts.append(f"{label}=({v.x * 1080:.0f},{(1.0 - v.y) * 1920:.0f})")
        print("    framing px: " + "  ".join(parts), flush=True)
    except Exception as e:
        print(f"    framing report skipped: {e}", flush=True)


def build_counter_studio(scene):
    world = bpy.data.worlds.new("RamenShopWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (*hex_to_lin("#F6EBDA"), 1.0)
    bg.inputs["Strength"].default_value = WORLD_STRENGTH

    # Sun from the front-left: props are lit on their camera side and throw crisp shadows up-right.
    to_sun = Vector((-0.50, -0.36, 0.79)).normalized()
    bpy.ops.object.light_add(type="SUN", location=tuple(to_sun * 12.0))
    sun = bpy.context.active_object
    sun.name = "ShopWindowSun"
    sun.rotation_euler = to_sun.to_track_quat("Z", "Y").to_euler()
    sun.data.energy = SUN_ENERGY
    sun.data.color = SUN_WARM
    sun.data.angle = math.radians(3.4)

    fill_loc = Vector((4.5, 1.2, 6.5))
    bpy.ops.object.light_add(type="AREA", location=tuple(fill_loc))
    fill = bpy.context.active_object
    fill.name = "WarmBounce"
    fill.rotation_euler = fill_loc.normalized().to_track_quat("Z", "Y").to_euler()
    fill.data.energy = FILL_ENERGY
    fill.data.size = 7.0
    fill.data.color = (1.0, 0.94, 0.86)

    # Red paper-lantern glow for `やばい` (energy 0 everywhere else).
    lantern_loc = Vector((-2.6, -1.8, 5.2))
    bpy.ops.object.light_add(type="AREA", location=tuple(lantern_loc))
    lantern = bpy.context.active_object
    lantern.name = "RedLantern"
    lantern.rotation_euler = lantern_loc.normalized().to_track_quat("Z", "Y").to_euler()
    lantern.data.energy = 0.0
    lantern.data.size = 4.5
    lantern.data.color = (1.0, 0.30, 0.16)

    # Wooden window lattice gobo (invisible to camera) — soft frame shadows drifting over the counter.
    mat_gobo = make_paper_material("GoboWood", "#3A2C22", roughness=0.92)
    gobo_base = tuple(to_sun * 9.0)
    gobo = make_empty("LatticeGobo", gobo_base)
    for i, gx in enumerate((-2.8, 0.0, 2.8)):
        bar = make_tile(f"GoboBarV_{i}", 0.28, 12.0, 0.08, (gx, 0, 0), mat_gobo, parent=gobo, bevel=0)
        bar.visible_camera = False
    for j, gy in enumerate((-2.6, 1.4)):
        bar = make_tile(f"GoboBarH_{j}", 10.0, 0.28, 0.08, (0, gy, 0), mat_gobo, parent=gobo, bevel=0)
        bar.visible_camera = False

    target = make_empty("CamTarget", HOOK_A[:3])
    focus = make_empty("CamFocus", HOOK_A[:3])
    bpy.ops.object.camera_add(location=cam_from_pose(HOOK_A)[1])
    cam = bpy.context.active_object
    cam.name = "CounterCamera"
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
    cam.data.lens = LENS_MM
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = focus
    cam.data.dof.aperture_fstop = 3.2 * MINIATURE_SCALE
    c = cam.constraints.new(type="TRACK_TO")
    c.target = target
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    scene.camera = cam
    return {"cam": cam, "target": target, "focus": focus, "sun": sun, "fill": fill, "lantern": lantern, "bg": bg, "gobo": gobo, "gobo_base": gobo_base}


def build_hn01_counter(tl, scene, fonts_dir):
    rig = build_counter_studio(scene)
    cam, cam_target = rig["cam"], rig["target"]

    mincho_path = Path(fonts_dir) / "ShipporiMincho-ExtraBold.ttf"
    jp_font = None
    if mincho_path.exists():
        jp_font = bpy.data.fonts.load(str(mincho_path))
        print(f"  ✓ Loaded Japanese font: {mincho_path.name}", flush=True)
    else:
        print("  ⚠ Japanese font missing, Kifuda glyphs use Blender's fallback font", flush=True)

    clay = dict(roughness=0.84, bump_strength=0.03, fiber_scale=30.0, darken=0.93)
    tag_grain = dict(scale=(1.4, 0.22, 1.0), wave_scale=2.2, direction="X", bump_strength=0.05)
    m = {
        "bowl_red": make_paper_material("BowlRed", "#B5372A", **clay),
        "bowl_red_dark": make_paper_material("BowlRedDark", "#7E2219", **clay),
        "cream": make_paper_material("GlazeCream", "#F3E6CC", **clay),
        "white": make_paper_material("RiceWhite", "#FBF8F0", roughness=0.86, bump_strength=0.05, fiber_scale=46.0, darken=0.95),
        "broth": make_paper_material("Broth", "#D49A4E", roughness=0.80, bump_strength=0.02, darken=0.90),
        "noodle": make_paper_material("Noodle", "#F4DE9E", roughness=0.82, bump_strength=0.03, darken=0.93),
        "pink": make_paper_material("NarutoPink", "#EE7FA0", roughness=0.84, bump_strength=0.03),
        "chashu": make_paper_material("Chashu", "#B8765A", roughness=0.86, bump_strength=0.07, darken=0.82),
        "chashu_fat": make_paper_material("ChashuFat", "#EBC9A8", roughness=0.86, bump_strength=0.05),
        "yolk": make_paper_material("Yolk", "#F29A2E", roughness=0.80, bump_strength=0.03, darken=0.92),
        "negi": make_paper_material("Negi", "#5FA043", roughness=0.84, bump_strength=0.04),
        "nori": make_paper_material("Nori", "#1F3326", roughness=0.90, bump_strength=0.08, fiber_scale=40.0),
        "bamboo": make_wood_material("Bamboo", "#DDBA78", "#C39A56", roughness=0.80, scale=(1.0, 0.2, 1.0), wave_scale=3.0, direction="X"),
        "steam": make_paper_material("SteamPaper", "#FFFBF2", roughness=0.90, bump_strength=0.03, darken=0.97),
        "sumi": make_paper_material("SumiBlack", "#1E1A18", roughness=0.86, bump_strength=0.05, darken=0.85),
        "lacquer": make_paper_material("MatteLacquer", "#A9261C", roughness=0.76, bump_strength=0.015, darken=0.92),
        "shu": make_paper_material("ShuVermilion", "#C8321F", roughness=0.80, bump_strength=0.03, darken=0.90),
        "danger": make_paper_material("DangerRed", "#E8452C", roughness=0.80, bump_strength=0.03, darken=0.92),
        "gold": make_paper_material("GoldLeafMatte", "#E0AC3F", roughness=0.76, bump_strength=0.05, fiber_scale=34.0, darken=0.86),
        "washi": make_paper_material("WashiCream", "#F4EBD6", roughness=0.90, bump_strength=0.06, darken=0.94),
        "rush": make_paper_material("RushGreen", "#8E9B55", roughness=0.90, bump_strength=0.08, fiber_scale=50.0),
        "moss": make_paper_material("MossGlaze", "#5E7A45", **clay),
        "moss_dark": make_paper_material("MossGlazeDark", "#405A30", **clay),
        "tea": make_paper_material("GreenTea", "#A9B85A", roughness=0.78, bump_strength=0.01),
        "indigo": make_paper_material("IndigoGlaze", "#2A5476", **clay),
        "gyoza": make_paper_material("Gyoza", "#EBD3A0", roughness=0.84, bump_strength=0.05, darken=0.92),
        "sear": make_paper_material("GyozaSear", "#B5742E", roughness=0.86, bump_strength=0.08, darken=0.80),
        "soy": make_paper_material("SoySauce", "#2A1710", roughness=0.76, bump_strength=0.01),
        "pink_mochi": make_paper_material("MochiPink", "#F6B3C4", roughness=0.90, bump_strength=0.035, fiber_scale=40.0, darken=0.95),
        "turmeric": make_paper_material("TurmericPaper", "#E2A32E", roughness=0.88, bump_strength=0.06),
        "turmeric_light": make_paper_material("TurmericLight", "#F2CB68", roughness=0.88, bump_strength=0.06),
        "hinoki": make_wood_material("HinokiTag", "#EED9AE", "#DDBF88", **tag_grain),
        "cedar": make_wood_material("CedarTag", "#CF9458", "#B97B40", **tag_grain),
        "ukon": make_wood_material("UkonTag", "#EBBE55", "#D9A53C", **tag_grain),
        "kuro": make_wood_material("KuroTag", "#2B2420", "#1B1614", **tag_grain),
        "aka": make_wood_material("AkaTag", "#C2372A", "#A5281E", **tag_grain),
        "edge_dark": make_wood_material("TagEdgeDark", "#2A1A10", "#20130B", **tag_grain),
        "walnut_a": make_wood_material("WalnutPlankA", "#5C3B22", "#3E2514", roughness=0.82),
        "walnut_b": make_wood_material("WalnutPlankB", "#684428", "#472B18", roughness=0.82),
        "counter_gap": make_paper_material("CounterGap", "#150D08", roughness=0.92, bump_strength=0.02),
        "ledge": make_wood_material("TsukeDaiWood", "#7A4E2C", "#5E3A1F", roughness=0.82),
        "linen": make_paper_material("LinenSlateMoss", "#7C8068", roughness=0.94, bump_strength=0.12, fiber_scale=70.0, darken=0.86),
        "plaster": make_paper_material("PlasterCream", "#E6D9C0", roughness=0.92, bump_strength=0.08, fiber_scale=9.0, darken=0.93),
        "koushi": make_paper_material("KoushiCedar", "#9A6A3C", roughness=0.88, bump_strength=0.06, darken=0.84),
        "noren_indigo": make_paper_material("NorenIndigo", "#1D344B", roughness=0.94, bump_strength=0.10, fiber_scale=60.0, darken=0.86),
        "noren_red": make_paper_material("NorenRed", "#B02E20", roughness=0.94, bump_strength=0.10, fiber_scale=60.0, darken=0.88),
        "washi_glow": make_glow_material("WashiGlow", "#FFC56E", CHOCHIN_GLOW),
    }

    noren = build_izakaya_set(m)
    FOCUS_BOWL = (BOWL_HOME[0], BOWL_HOME[1], 0.7)

    bowl, puffs = make_ramen_bowl("Ramen", m)
    lv1_set = make_teishoku_set("Teishoku", m)
    lacq = make_lacquer_bowl("Lacquer", m)
    soy = make_soy_dish("Soy", m)
    burst = make_sunburst("Burst", m["turmeric"], m["turmeric_light"])
    burst.rotation_mode = "ZYX"  # spin in its own plane first, then stand up behind the tag
    board, board_spin = make_danger_board("Board", jp_font, m)

    plate_rims = (m["indigo"], m["moss"], m["shu"], m["indigo"])
    plates = [make_plate(f"Plate_{k}", m["cream"], plate_rims[k], m, with_gyoza=(k == 3)) for k in range(4)]

    # Short tags (ladder in the hook, heroes of lv1/lv2, flat-lay in the outro).
    tag_specs = [
        ("Tag_oishii", ["おいしい"], m["hinoki"], m["sumi"], m["edge_dark"]),
        ("Tag_umai", ["うまい"], m["cedar"], m["sumi"], m["edge_dark"]),
        ("Tag_meccha", ["めっちゃ"], m["ukon"], m["sumi"], m["edge_dark"]),
        ("Tag_yabai", ["やばい"], m["kuro"], m["gold"], m["gold"]),
        ("Tag_hoppe", ["ほっぺ"], m["aka"], m["cream"], m["gold"]),
    ]
    tags = [make_kifuda(n, cols, jp_font, body, ink, edge, m["edge_dark"])[0] for n, cols, body, ink, edge in tag_specs]
    t_oishii, t_umai = tags[0], tags[1]
    mystery = make_mystery_kifuda("Tag_mystery", jp_font, m["cedar"], m["shu"], m["cream"], m["edge_dark"])
    ladder_tags = [*tags[:4], mystery]

    # Long two-column hero tags.
    long_meccha, _, _ = make_kifuda("Long_meccha", ["めっちゃ", "うまい"], jp_font, m["ukon"], m["sumi"], m["edge_dark"], m["edge_dark"], size=0.44)
    long_hoppe, _, _ = make_kifuda("Long_hoppe", ["ほっぺが", "落ちそう"], jp_font, m["aka"], m["cream"], m["gold"], m["edge_dark"], size=0.44)

    MOCHI_R = 0.27
    mochis = [make_ball(f"Mochi_{i}", MOCHI_R, (0, 0, -8), m["pink_mochi"]) for i in range(2)]

    managed = [bowl, lv1_set, lacq, soy, burst, board, *plates, *tags, mystery, long_meccha, long_hoppe, *mochis]

    scenes_by_phase = {sc.get("props", {}).get("phase"): sc for sc in tl.get("scenes", [])}

    def rng_of(ph):
        sc = scenes_by_phase.get(ph)
        return (sc["from"], sc["to"]) if sc else FALLBACK_RANGES[ph]

    def cue_of(name):
        for sc in tl.get("scenes", []):
            for b in sc.get("beats", []):
                for c in b.get("cues", []):
                    if c.get("do") == name and "at" in c:
                        return c["at"]
        return FALLBACK_CUES[name]

    f_end = tl["durationInFrames"]
    scene.frame_start = 1
    scene.frame_end = f_end

    s_hook0, s_hook1 = rng_of("hook")
    s_10, s_11 = rng_of("lv1")
    s_20, s_21 = rng_of("lv2")
    s_30, s_31 = rng_of("lv3")
    s_40, s_41 = rng_of("lv4")
    s_50, s_51 = rng_of("lv5")
    s_out0, s_out1 = rng_of("outro")
    s_out1 = max(s_out1, f_end)

    out_beats = (scenes_by_phase.get("outro") or {}).get("beats", [])
    cta2 = out_beats[1]["from"] if len(out_beats) > 1 and "from" in out_beats[1] else FALLBACK_CTA2

    ladder_l = cue_of("hook_ladder") - s_hook0
    c_1flip, c_1ok = cue_of("lv1_flip"), cue_of("lv1_ok")
    c_2slurp, c_2flip = cue_of("lv2_slurp"), cue_of("lv2_flip")
    c_3stack, c_3up = cue_of("lv3_stack"), cue_of("lv3_up")
    c_4alarm, c_4flip = cue_of("lv4_alarm"), cue_of("lv4_flip")
    c_5flip, c_5cheeks, c_5done = cue_of("lv5_flip"), cue_of("lv5_cheeks"), cue_of("lv5_done")
    c_ladder_pop = cue_of("ladder_pop")

    def tag_state(st, tag, x, y, z, lift, rz, s):
        st[tag] = ((x, y, z), (math.radians(lift), 0, math.radians(rz)), max(0.001, s))

    def hook_cam(loc_f):
        if loc_f < ladder_l:
            return lerp_t(HOOK_A, HOOK_B, loc_f / max(1, ladder_l))
        after = loc_f - ladder_l
        pose = lerp_t(HOOK_B, HOOK_TOP, ease_in_out(after / 16.0))
        return (*pose[:3], pose[3] - 0.012 * max(0, after - 16), pose[4], pose[5] + 0.07 * max(0, after - 16))

    def mochi_state(tm, p0, p1):
        """Pink mochi 'cheek': pops off the bowl rim, arcs, lands on the walnut with two soft squashy bounces."""
        rest = MOCHI_R * 0.62
        flight = 11.0
        if tm < flight:
            s = tm / flight
            g = min(1.0, ease_out_back(tm / 5.0))
            x, y = lerp(p0[0], p1[0], s), lerp(p0[1], p1[1], s)
            z = lerp(p0[2], rest, s) + 1.15 * 4.0 * s * (1.0 - s)
            return ((x, y, z), (0, 0, s * 1.2), (g, g, 0.62 * g))
        b = tm - flight
        bounce = 0.40 * math.exp(-b / 6.0) * abs(math.sin(b * 0.42))
        sq = 1.0 - 0.30 * math.exp(-b / 3.5) * math.cos(b * 0.84)
        wide = 1.0 + (1.0 - sq) * 0.6
        return ((p1[0], p1[1], rest * sq + bounce), (0, 0, 1.2), (wide, wide, 0.62 * sq))

    LADDER_X0, LADDER_DX, LADDER_Y0, LADDER_DY, LADDER_S = -1.44, 0.72, 0.35, 0.17, 0.80
    # Outro (x, foot y, yaw°, lift°): back row leans against the ledge, front row faces the 34° camera.
    FLATLAY = [(-1.08, 0.90, 2.0, 60.0), (0.0, 0.94, -1.5, 60.0), (1.08, 0.90, -2.5, 60.0), (-0.58, -1.35, -2.0, 35.0), (0.58, -1.35, 2.5, 35.0)]
    FLAT_S = 0.90

    # Key every 2nd frame + the last frame before each hard cut AND the cut frame itself,
    # so no frame is ever interpolated between two different camera angles.
    cuts = [s_10, s_20, s_30, s_40, s_50, s_out0]
    key_frames = sorted((set(range(0, f_end, 2)) | {c - 1 for c in cuts} | set(cuts) | {f_end - 1}) & set(range(0, f_end)))

    for tl_f in key_frames:
        bf = tl_f + 1
        st = {}
        sun_e, world_s, fill_e, sun_col, lantern_e = SUN_ENERGY, WORLD_STRENGTH, FILL_ENERGY, SUN_WARM, 0.0
        spin_ang = 0.0
        tau = tl_f  # steam clock (loop-safe: runs through 0 at the loop point)
        focus, fstop = None, 3.2  # focus defaults to the camera target

        # ── HOOK: 50° counter-level close-up of the steaming ramen bowl (2D Pô slurps on its left), shop glowing
        #    behind → camera pulls back, 5 Kifuda stand up as a staircase behind the bowl; #5 is sealed, shaking ──
        if tl_f < s_hook1:
            loc_f = tl_f - s_hook0
            pose = hook_cam(loc_f)
            focus = lerp_t(FOCUS_BOWL, (0.3, -0.1, 0.6), ease_in_out((loc_f - ladder_l) / 16.0))
            st[bowl] = (BOWL_HOME, (0, 0, 0), 1.0)
            for i, tag in enumerate(ladder_tags):
                t = (loc_f - ladder_l - i * 2) / 10.0
                if t > 0:
                    g = ease_out_back(t)
                    shake = math.sin(tl_f * 1.9) * 6.0 if i == 4 else math.sin(tl_f * 0.12 + i) * 1.2
                    lift = 62.0 * g + (4.0 * abs(math.sin(tl_f * 1.3)) if i == 4 else 0.0)
                    tag_state(st, tag, LADDER_X0 + LADDER_DX * i, LADDER_Y0 + LADDER_DY * i, 0.02 + (1.0 - ease_out(t)) * 0.8, lift, shake, LADDER_S * g)

        # ── LV1 おいしい: tidy polite 47° angle — Washi mat, moss tea cup, white rice; light tag stands up ──
        elif tl_f < s_11:
            loc_f = tl_f - s_10
            u = loc_f / max(1, s_11 - s_10)
            st[lv1_set] = ((0.0, 0.35, 0.0), (0, 0, math.radians(-1.0)), 1.0)
            g = ease_out_back((tl_f - c_1flip) / 14.0)
            nod = 7.0 * hop(tl_f - c_1ok, 10.0)
            tag_state(st, t_oishii, 0.95, -0.3, 0.035 + 0.25 * hop(tl_f - c_1ok, 10.0), 68.0 * g + nod, -3.0, 1.05 * (0.35 + 0.65 * g))
            pose = (0.0, 0.24, 0.3, 6.9 - 0.3 * u, 47.0, -5.0 + 10.0 * u)
            focus, fstop = (0.3, 0.0, 0.4), 3.6

        # ── LV2 うまい: low close 52° ramen-shop angle — steaming bowl near the lens; cedar tag slams down like a stamp ──
        elif tl_f < s_21:
            loc_f = tl_f - s_20
            u = loc_f / max(1, s_21 - s_20)
            slurp = hop(tl_f - c_2slurp, 9.0)
            st[bowl] = ((0.45, 0.6, 0.0), (0, 0, math.radians(14.0 + 5.0 * slurp)), 1.0 + 0.05 * slurp)
            pose = (0.0, 0.07, 0.5, 5.8 - 0.3 * u, 52.0, 6.0 - 10.0 * u)
            focus = (-0.2, -0.1, 0.6)
            t = (tl_f - (c_2flip - 6)) / 6.0
            if t > 0:
                e = min(1.0, t) ** 2
                after = max(0.0, tl_f - c_2flip)
                squash = 1.0 + (0.14 * math.exp(-after / 4.0) * math.cos(after * 0.9) if tl_f >= c_2flip else 0.0)
                tag_state(st, t_umai, -1.0, -0.9, (1.0 - e) * 2.4, lerp(150.0, 70.0, e), 4.0, 0.95 * squash)
                if tl_f >= c_2flip:
                    k = math.exp(-after / 5.0) * math.sin(after * 2.2) * 0.07
                    pose = (pose[0], pose[1], pose[2] + k, *pose[3:])

        # ── LV3 めっちゃうまい: sweeping push-in — 4 plates crash into a stack, tag jumps up in front of a turmeric sunburst ──
        elif tl_f < s_31:
            loc_f = tl_f - s_30
            u = loc_f / max(1, s_31 - s_30)
            st[soy] = ((-1.2, -0.75, 0.0), (0, 0, 0), max(0.001, ease_out_back(loc_f / 10.0)))
            for k, plate in enumerate(plates):
                t = tl_f - c_3stack - 4 * k
                if t >= 0:
                    z_rest = 0.11 * k
                    if t < 7:
                        z = z_rest + 3.6 * (1.0 - (t / 7.0) ** 2)
                        tilt = 0.25 * (1.0 - t / 7.0) * (1 if k % 2 else -1)
                    else:
                        b = t - 7
                        z = z_rest + 0.24 * math.exp(-b / 5.0) * abs(math.sin(b * 0.55))
                        tilt = 0.05 * math.exp(-b / 6.0) * math.sin(b * 0.9)
                    st[plate] = ((-0.55 + 0.03 * (k % 2), 0.5, z), (tilt, tilt * 0.6, math.radians(23.0 * k)), 1.0)
            up = ease_out_back((tl_f - c_3up) / 12.0) if tl_f >= c_3up else 0.0
            g0 = ease_out_back(loc_f / 12.0)
            tag_state(st, long_meccha, 0.85, -0.35, 0.02 + 0.55 * hop(tl_f - c_3up, 12.0), 8.0 + 60.0 * up, -2.0, 0.88 * (0.3 + 0.7 * g0))
            if tl_f >= c_3up - 1:
                st[burst] = ((0.85, 0.2, 0.95), (math.radians(66.0), 0, math.radians((tl_f - c_3up) * 0.7)), max(0.001, 0.9 * ease_out_back((tl_f - c_3up) / 12.0)))
            ue = ease_in_out(u)
            pose = (lerp(-0.5, 0.1, ue), 0.16, 0.4, lerp(7.2, 6.2, ue), 48.0, lerp(-10.0, 6.0, u))
            focus, fstop = (0.2, 0.0, 0.6), 3.6

        # ── LV4 やばい: red lantern glow — big 危険 board shakes at the alarm, then FLIPS 180° to gold ヤバい and the sun bursts back ──
        elif tl_f < s_41:
            loc_f = tl_f - s_40
            u = loc_f / max(1, s_41 - s_40)
            st[bowl] = ((-0.55, -0.5, 0.0), (0, 0, math.radians(24.0)), 0.8)
            ta = tl_f - c_4alarm
            tf = tl_f - c_4flip
            shake = math.exp(-ta / 14.0) * math.sin(ta * 1.7) * 7.0 if ta >= 0 and tf < 0 else 0.0
            g = ease_out_back(loc_f / 12.0)
            st[board] = ((shake * 0.012, 0.63, 0.02 + 0.45 * hop(tf, 10.0)), (math.radians(72.0 * g), 0, math.radians(shake)), max(0.001, g))
            spin_ang = math.pi * ease_in_out(tf / 10.0)
            red = 1.0 - ease_in_out(tf / 8.0)
            pulse = 1.0 + (0.30 * math.sin(ta * 0.9) if ta >= 0 else 0.0)
            # Lantern mood stays bright enough for a phone screen: sun never drops below ~half strength.
            sun_e = lerp(SUN_ENERGY, 2.6, red) + (2.2 * math.sin(math.pi * tf / 14.0) if 0 <= tf < 14 else 0.0)
            sun_col = lerp_t(SUN_WARM, SUN_LANTERN, red)
            world_s = lerp(WORLD_STRENGTH, 0.30, red)
            fill_e = lerp(FILL_ENERGY, 70.0, red)
            lantern_e = LANTERN_ENERGY * red * pulse
            pose = (0.0, 0.0, 0.45, 6.6 - 0.3 * u, 50.0, 5.0 - 9.0 * u)
            focus = (0.0, 0.3, 0.6)

        # ── LV5 ほっぺが落ちそう: higher 36° angle — gold-rimmed lacquer bowl, vermilion tag; two pink mochi 'cheeks' drop onto the runner ──
        elif tl_f < s_51:
            loc_f = tl_f - s_50
            u = loc_f / max(1, s_51 - s_50)
            bx, by = -0.68, 0.78
            st[lacq] = ((bx, by, 0.0), (0, 0, 0), 0.88 * (1.0 + 0.06 * hop(tl_f - c_5cheeks, 8.0)))
            g = ease_out_back((tl_f - c_5flip) / 14.0)
            cheer = hop(tl_f - c_5done, 10.0)
            tag_state(st, long_hoppe, 1.06, -0.1, 0.02 + 0.3 * cheer, 58.0 * g + 6.0 * cheer, 2.0, 0.9 * (0.3 + 0.7 * g))
            drops = [((bx - 0.5, by - 0.3, 0.8), (bx - 1.05, by - 0.55)), ((bx + 0.35, by - 0.5, 0.8), (bx + 0.35, by - 1.1))]
            for i, (p0, p1) in enumerate(drops):
                tm = tl_f - c_5cheeks - 3 * i
                if tm >= 0:
                    st[mochis[i]] = mochi_state(tm, p0, p1)
            pose = (0.0, 0.13, 0.35, 7.0 - 0.3 * u, 36.0, -4.0 + 8.0 * u)
            focus, fstop = (0.2, 0.3, 0.6), 4.0

        # ── OUTRO cta1: tidy 34° menu display — all 5 Kifuda in 2 rows on the runner, back row against the ledge (save-friendly) ──
        elif tl_f < cta2:
            loc_f = tl_f - s_out0
            u = loc_f / max(1, cta2 - s_out0)
            for idx, tag in enumerate(tags):
                tx, ty, trot, tlift = FLATLAY[idx]
                p = ease_out_back((loc_f - idx * 3) / 14.0)
                h = 0.3 * hop(tl_f - c_ladder_pop - idx * 2, 10.0)
                tag_state(st, tag, tx, ty, 0.02 + h + (1.0 - min(1.0, p)) * 1.4, tlift + 8.0 * h, trot + math.sin(loc_f * 0.06 + idx) * 1.2, FLAT_S * p)
            pose = (*OUTRO_POSE[:5], lerp(-3.0, 3.0, u))
            focus, fstop = (0.0, -0.2, 0.5), 4.0

        # ── OUTRO cta2: tags leave, the ramen bowl slides home, camera glides back to the exact frame-1 pose ──
        else:
            l2 = tl_f - cta2
            dur2 = max(40, s_out1 - cta2)
            tau = tl_f - f_end
            for idx, tag in enumerate(tags):
                p = 1.0 - ease_in_out((l2 - idx * 2) / 12.0)
                if p > 0.02:
                    tx, ty, trot, tlift = FLATLAY[idx]
                    tag_state(st, tag, tx, ty + (1.0 - p) * 0.4, 0.02, tlift, trot + (1.0 - p) * 28.0, FLAT_S * p)
            tt = (l2 - 12) / 20.0
            if tt > 0:
                back = 1.0 - ease_out(tt)
                st[bowl] = ((BOWL_HOME[0] + back * 4.2, BOWL_HOME[1], BOWL_HOME[2]), (0, 0, -1.3 * back), 1.0)
            blend = ease_in_out((l2 - 10) / max(1.0, dur2 - 24))
            pose = lerp_t((*OUTRO_POSE[:5], 3.0), HOOK_A, blend)
            focus, fstop = lerp_t((0.0, -0.2, 0.5), FOCUS_BOWL, blend), lerp(4.0, 3.2, blend)

        # Camera: focus sits on the hero food/tag, so the ledge props soften and the shop wall melts into bokeh
        target_loc, cam_loc = cam_from_pose(pose)
        set_key(cam_target, bf, loc=target_loc)
        set_key(cam, bf, loc=cam_loc)
        set_key(rig["focus"], bf, loc=focus or target_loc)
        cam.data.dof.aperture_fstop = fstop * MINIATURE_SCALE
        cam.data.keyframe_insert(data_path="dof.aperture_fstop", frame=bf)

        # Objects: on-stage get their state, everything else is parked under the counter
        for obj in managed:
            if obj in st:
                loc, rot, sc = st[obj]
                set_key(obj, bf, loc=loc, rot=rot, scale=sc)
            else:
                set_key(obj, bf, loc=(0, 0, -8.0), scale=0.001)

        # Board flip + paper steam puffs drifting off the ramen (children of the bowl)
        set_key(board_spin, bf, rot=(0, spin_ang, 0))
        for i, puff in enumerate(puffs):
            p = (tau * 0.018 + i / len(puffs)) % 1.0
            s = max(0.001, (math.sin(p * math.pi) ** 0.7) * (0.75 + 0.25 * (i % 3)))
            set_key(
                puff,
                bf,
                loc=(math.sin(p * 6.3 + i * 2.0) * 0.24 + (i - 2) * 0.12, 0.12 + p * 0.85, 0.10 + p * 1.45),
                rot=(0, 0, p * 1.6 + i),
                scale=(s, s * 0.82, 1.0),
            )

        # Light: window lattice drifts on a loop-safe period; lantern + energies per scene
        ph = 2.0 * math.pi * tl_f / f_end
        gb = rig["gobo_base"]
        set_key(
            rig["gobo"],
            bf,
            loc=(gb[0] + math.sin(ph * 2) * 0.65, gb[1] + (math.cos(ph * 3) - 1.0) * 0.45, gb[2]),
            rot=(0, 0, math.radians(-18 + math.sin(ph * 2) * 3.5)),
        )
        for i, panel in enumerate(noren):
            set_key(panel, bf, rot=(math.radians(1.6) * math.sin(ph * 3 + i * 1.3), 0, 0))
        rig["sun"].data.energy = sun_e
        rig["sun"].data.keyframe_insert(data_path="energy", frame=bf)
        rig["sun"].data.color = sun_col
        rig["sun"].data.keyframe_insert(data_path="color", frame=bf)
        rig["fill"].data.energy = fill_e
        rig["fill"].data.keyframe_insert(data_path="energy", frame=bf)
        rig["lantern"].data.energy = lantern_e
        rig["lantern"].data.keyframe_insert(data_path="energy", frame=bf)
        rig["bg"].inputs["Strength"].default_value = world_s
        rig["bg"].inputs["Strength"].keyframe_insert(data_path="default_value", frame=bf)

    return [max(1, min(f_end, pf)) for pf in PREVIEW_FRAMES]


def main():
    args = parse_args()
    tl = json.loads(Path(args.timeline).read_text(encoding="utf-8"))
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    clear_scene()
    scene = bpy.context.scene
    setup_cycles_gpu(scene, samples=args.samples)
    preview_frames = build_hn01_counter(tl, scene, args.fonts_dir)

    if args.preview:
        print(f"  Rendering {len(preview_frames)} Ramen-counter 2.5D preview keyframes: {preview_frames}", flush=True)
        for idx, fr in enumerate(preview_frames, 1):
            scene.frame_set(fr)
            report_framing(scene)
            scene.render.filepath = str(out_dir / f"prev_{idx:02d}_f{fr:04d}.jpg")
            bpy.ops.render.render(write_still=True)
        print("  ✓ Preview keyframes complete!", flush=True)
    else:
        print(f"  Rendering full 2.5D Ramen-counter sequence 1..{scene.frame_end} ({args.samples} samples)...", flush=True)
        scene.render.filepath = str(out_dir / "f_")
        bpy.ops.render.render(animation=True)
        print("  ✓ Full 2.5D Ramen-counter Cycles render complete!", flush=True)


if __name__ == "__main__":
    main()
