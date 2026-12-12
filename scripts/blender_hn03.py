#!/usr/bin/env python3
"""
Blender 5.3 Cycles GPU — 2.5D Kirigami / Washi Pop-up Book Renderer for `hn03-kanji-moc`.
Aesthetic: dark warm walnut desk + tinted Washi sheet per Kanji + matte paper-cut 木 trees that
pop up like a pop-up book + crisp Shoji window sun with deep real paper shadows.
Every scene has its own camera angle; the last frame returns to the exact pose of frame 1 (seamless loop).

Usage on Colab L4:
  blender -b --python blender_hn03.py -- --timeline timeline.json --out /tmp/hn03/frames [--preview]
"""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

FALLBACK_RANGES = {
    "hook": (0, 90),
    "ki": (90, 230),
    "hayashi": (230, 382),
    "mori": (382, 520),
    "hon": (520, 662),
    "yasumu": (662, 808),
    "outro": (808, 1025),
}
FALLBACK_CUES = {
    "morph": 50,
    "ki_grow": 90,
    "ki_root": 163,
    "hayashi_pop": 241,
    "hayashi_ok": 365,
    "mori_stack": 392,
    "mori_dark": 464,
    "hon_mark": 536,
    "hon_fold": 647,
    "yasumu_lean": 691,
    "yasumu_done": 758,
    "gallery_pop": 853,
    "langoo_ping": 926,
    "loop_snore": 986,
}
FALLBACK_CTA2 = 891
PREVIEW_FRAMES = [1, 56, 155, 295, 480, 650, 745, 860]

SHEET_COLORS = {
    "hook": "#E4ECD8",
    "ki": "#F9F2E2",
    "hayashi": "#DDEBD6",
    "mori": "#CFE0C4",
    "hon": "#F8E7D2",
    "yasumu": "#F7EBD2",
}

# Camera poses: (target_x, target_y, target_z, distance, tilt° from top-down, azimuth°)
HOOK_A = (0.0, -1.0, 1.15, 8.8, 35.0, -8.0)
HOOK_B = (0.0, -1.0, 1.15, 8.45, 32.0, 5.0)
HOOK_TOP = (0.0, -0.4, 0.1, 11.5, 7.0, 0.0)
OUTRO_POSE = (0.0, -0.45, 0.1, 11.9, 8.0, 0.0)

# Hero tree poses: (x, y, z, lift°, rot_z°, scale)
HOOK_T1 = (0.45, -1.75, 0.03, 62.0, 0.0, 0.88)
MORPH_T1 = (0.5, -1.13, 0.03, 5.0, 0.0, 0.95)
MORPH_NIN = (-1.28, -1.13, 0.03, 5.0, 0.0, 0.95)

SUN_ENERGY = 5.0
WORLD_STRENGTH = 0.38
FILL_ENERGY = 90.0
SUN_MORNING = (1.0, 0.93, 0.82)
SUN_HONEY = (1.0, 0.84, 0.62)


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


def darken_hex(h, k=0.86):
    h = h.lstrip("#")
    return "#" + "".join(f"{int(int(h[i : i + 2], 16) * k):02X}" for i in (0, 2, 4))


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
    """Matte tactile Washi/cardstock shader with micro-fiber grain & zero plastic sheen."""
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


def make_washi_grid_material(name, base_hex, line_hex, cell_size=0.46):
    """Tinted Genkouyoushi Washi sheet with delicate procedural manuscript grid + paper fiber."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = _matte_bsdf(mat, 0.90, 0.10)

    c_base = hex_to_lin(base_hex)
    c_fiber = tuple(ch * 0.94 for ch in c_base)
    c_line = hex_to_lin(line_hex)

    tex_coord = nodes.new("ShaderNodeTexCoord")
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 18.0
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.7

    mix_paper = nodes.new("ShaderNodeMix")
    mix_paper.data_type = "RGBA"
    mix_paper.inputs["A"].default_value = (*c_base, 1.0)
    mix_paper.inputs["B"].default_value = (*c_fiber, 1.0)

    sep = nodes.new("ShaderNodeSeparateXYZ")
    links.new(tex_coord.outputs["Object"], sep.inputs["Vector"])

    def axis_line(sock):
        abs_n = nodes.new("ShaderNodeMath")
        abs_n.operation = "ABSOLUTE"
        mod_n = nodes.new("ShaderNodeMath")
        mod_n.operation = "MODULO"
        mod_n.inputs[1].default_value = cell_size
        lt_n = nodes.new("ShaderNodeMath")
        lt_n.operation = "LESS_THAN"
        lt_n.inputs[1].default_value = 0.014
        links.new(sock, abs_n.inputs[0])
        links.new(abs_n.outputs[0], mod_n.inputs[0])
        links.new(mod_n.outputs[0], lt_n.inputs[0])
        return lt_n.outputs[0]

    grid_max = nodes.new("ShaderNodeMath")
    grid_max.operation = "MAXIMUM"
    links.new(axis_line(sep.outputs["X"]), grid_max.inputs[0])
    links.new(axis_line(sep.outputs["Y"]), grid_max.inputs[1])

    grid_soft = nodes.new("ShaderNodeMath")
    grid_soft.operation = "MULTIPLY"
    grid_soft.inputs[1].default_value = 0.65
    links.new(grid_max.outputs[0], grid_soft.inputs[0])

    mix_grid = nodes.new("ShaderNodeMix")
    mix_grid.data_type = "RGBA"
    mix_grid.inputs["B"].default_value = (*c_line, 1.0)

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.045
    bump.inputs["Distance"].default_value = 0.008

    links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], mix_paper.inputs["Factor"])
    links.new(mix_paper.outputs["Result"], mix_grid.inputs["A"])
    links.new(grid_soft.outputs[0], mix_grid.inputs["Factor"])
    links.new(mix_grid.outputs["Result"], bsdf.inputs["Base Color"])
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def make_walnut_wood_material(name="WalnutDesk"):
    """Dark warm Japanese walnut / cedar desk so the Washi sheet and paper trees pop on phone screens."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = _matte_bsdf(mat, 0.82, 0.18)

    tex_coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (0.15, 0.55, 1.0)

    wave = nodes.new("ShaderNodeTexWave")
    wave.wave_type = "BANDS"
    wave.bands_direction = "Y"
    wave.inputs["Scale"].default_value = 0.85
    wave.inputs["Distortion"].default_value = 7.5
    wave.inputs["Detail"].default_value = 6.0

    mix_col = nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = (*hex_to_lin("#5E3F27"), 1.0)
    mix_col.inputs["B"].default_value = (*hex_to_lin("#442B19"), 1.0)

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.04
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


def add_paper_bevel(obj, width=0.012, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    for p in obj.data.polygons:
        p.use_smooth = True


def make_paper_tile(name, sx, sy, sz, loc, mat, parent=None, bevel=0.012, rot=(0, 0, 0)):
    """Thin matte paper/cardstock layer in the XY plane. `loc` is local to `parent` (assigned after creation)."""
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel > 0:
        add_paper_bevel(obj, width=bevel, segments=2)
    if parent:
        obj.parent = parent
    return obj


def make_paper_disc(name, radius, loc, mat, parent=None, depth=0.05):
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=radius, depth=depth, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj


def make_kanji_text(name, text_str, font_obj, size=1.2, extrude=0.028, mat=None, loc=(0, 0, 0), parent=None):
    """Real carved Japanese Mincho paper-cutout Kanji glyph lying in the XY plane."""
    bpy.ops.object.text_add(location=loc)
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


def make_karuta_card(name, kanji_char, font_obj, mat_card, mat_border, mat_ink, mat_badge, w=1.22, h=1.48):
    """Handcrafted Washi Karuta card with carved Mincho Kanji + coloured header strip."""
    root = make_empty(name)
    make_paper_tile(f"{name}_body", w, h, 0.042, (0, 0, 0), mat_card, parent=root, bevel=0.012)
    make_paper_tile(f"{name}_bar", w - 0.14, 0.085, 0.012, (0, h / 2 - 0.12, 0.024), mat_badge, parent=root, bevel=0.004)
    make_paper_tile(f"{name}_foot", w - 0.24, 0.032, 0.008, (0, -h / 2 + 0.11, 0.022), mat_border, parent=root, bevel=0.002)
    make_kanji_text(
        f"{name}_glyph",
        kanji_char,
        font_obj,
        size=min(w, h) * 0.70,
        extrude=0.022,
        mat=mat_ink,
        loc=(0, -0.04, 0.035),
        parent=root,
    )
    return root


def make_ki_tree(name, m_trunk, m_root, m_branch, m_leaf):
    """Kirigami 木 tree lying in XY with its foot at the origin (hinge) and its top toward +Y.
    Rotating the root about X lifts it like a pop-up book page. Height 3.0, width ≈ 2.6 at scale 1."""
    root = make_empty(name)
    piv_l = make_empty(f"{name}_pivL", (0, 1.98, 0.03), parent=root)
    piv_r = make_empty(f"{name}_pivR", (0, 1.98, 0.03), parent=root)
    make_paper_tile(f"{name}_rootL", 0.23, 2.05, 0.05, (0, -1.025, 0), m_root, parent=piv_l, bevel=0.010)
    make_paper_tile(f"{name}_rootR", 0.23, 2.05, 0.05, (0, -1.025, 0), m_root, parent=piv_r, bevel=0.010)
    make_paper_tile(f"{name}_trunk", 0.27, 3.0, 0.07, (0, 1.5, 0.035), m_trunk, parent=root, bevel=0.012)
    make_paper_tile(f"{name}_branch", 2.2, 0.25, 0.06, (0, 2.05, 0.085), m_branch, parent=root, bevel=0.012)
    make_paper_disc(f"{name}_leafL", 0.25, (-1.02, 2.30, 0.13), m_leaf, parent=root)
    make_paper_disc(f"{name}_leafR", 0.25, (1.02, 2.30, 0.13), m_leaf, parent=root)
    make_paper_disc(f"{name}_leafT", 0.22, (0.0, 2.98, 0.10), m_leaf, parent=root)
    piv_l.rotation_euler = (0, 0, math.radians(-38))
    piv_r.rotation_euler = (0, 0, math.radians(38))
    return {"root": root, "pivL": piv_l, "pivR": piv_r}


def make_nin(name, mat):
    """Paper-cut person radical 亻, same hinge convention and height as the 木 tree."""
    root = make_empty(name)
    make_paper_tile(f"{name}_slash", 1.3, 0.25, 0.07, (-0.05, 2.45, 0.035), mat, parent=root, bevel=0.012, rot=(0, 0, math.radians(53)))
    make_paper_tile(f"{name}_body", 0.25, 2.15, 0.07, (-0.12, 1.075, 0.04), mat, parent=root, bevel=0.012)
    return root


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


def build_tabletop_studio(scene):
    world = bpy.data.worlds.new("ShojiRoomWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (*hex_to_lin("#F6EFE2"), 1.0)
    bg.inputs["Strength"].default_value = WORLD_STRENGTH

    bpy.ops.mesh.primitive_plane_add(size=40.0, location=(0, 0, -0.06))
    desk = bpy.context.active_object
    desk.name = "WalnutDesk"
    desk.data.materials.append(make_walnut_wood_material("WalnutDesk"))

    # Sun comes from the front-left so the lifted pop-up trees are lit on their face and
    # throw long crisp shadows up-right across the sheet.
    to_sun = Vector((-0.50, -0.36, 0.79)).normalized()
    bpy.ops.object.light_add(type="SUN", location=tuple(to_sun * 12.0))
    sun = bpy.context.active_object
    sun.name = "ShojiWindowSun"
    sun.rotation_euler = to_sun.to_track_quat("Z", "Y").to_euler()
    sun.data.energy = SUN_ENERGY
    sun.data.color = SUN_MORNING
    sun.data.angle = math.radians(3.4)

    fill_loc = Vector((4.5, 3.0, 6.5))
    bpy.ops.object.light_add(type="AREA", location=tuple(fill_loc))
    fill = bpy.context.active_object
    fill.name = "WarmPaperBounce"
    fill.rotation_euler = fill_loc.normalized().to_track_quat("Z", "Y").to_euler()
    fill.data.energy = FILL_ENERGY
    fill.data.size = 7.0
    fill.data.color = (1.0, 0.94, 0.86)

    mat_gobo = make_paper_material("GoboWood", "#3A2C22", roughness=1.0)

    # Shoji lattice gobo (invisible to camera) — thin window-frame shadows drifting over the desk.
    gobo_base = tuple(to_sun * 9.0)
    gobo = make_empty("ShojiGobo", gobo_base)
    for i, gx in enumerate((-2.8, 0.0, 2.8)):
        bar = make_paper_tile(f"GoboBarV_{i}", 0.28, 12.0, 0.08, (gx, 0, 0), mat_gobo, parent=gobo, bevel=0)
        bar.visible_camera = False
    for j, gy in enumerate((-2.6, 1.4)):
        bar = make_paper_tile(f"GoboBarH_{j}", 10.0, 0.28, 0.08, (0, gy, 0), mat_gobo, parent=gobo, bevel=0)
        bar.visible_camera = False

    # Dense forest canopy shutter (invisible to camera) — slides in at `mori_dark` and swallows the sun.
    canopy_base = tuple(to_sun * 7.5)
    canopy = make_empty("ForestCanopy", canopy_base)
    for i in range(7):
        bar = make_paper_tile(f"CanopyBar_{i}", 1.5, 16.0, 0.08, ((i - 3) * 1.9, 0, 0), mat_gobo, parent=canopy, bevel=0)
        bar.visible_camera = False
    canopy.rotation_euler = (0, 0, math.radians(25))

    target = make_empty("CamTarget", HOOK_A[:3])
    bpy.ops.object.camera_add(location=cam_from_pose(HOOK_A)[1])
    cam = bpy.context.active_object
    cam.name = "PopupCamera"
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
    cam.data.lens = 50.0
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = target
    cam.data.dof.aperture_fstop = 8.0
    c = cam.constraints.new(type="TRACK_TO")
    c.target = target
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    scene.camera = cam
    return {
        "cam": cam,
        "target": target,
        "sun": sun,
        "fill": fill,
        "bg": bg,
        "gobo": gobo,
        "gobo_base": gobo_base,
        "canopy": canopy,
        "canopy_base": canopy_base,
    }


def build_hn03_kirigami(tl, scene, fonts_dir):
    rig = build_tabletop_studio(scene)
    cam, cam_target = rig["cam"], rig["target"]

    mincho_path = Path(fonts_dir) / "ShipporiMincho-ExtraBold.ttf"
    jp_font = None
    if mincho_path.exists():
        jp_font = bpy.data.fonts.load(str(mincho_path))
        print(f"  ✓ Loaded Japanese font: {mincho_path.name}", flush=True)
    else:
        print("  ⚠ Japanese font missing, Karuta glyphs use Blender's fallback font", flush=True)

    m_card = make_paper_material("CardCream", "#FBF7EF", roughness=0.88, bump_strength=0.045, darken=0.95)
    m_border = make_paper_material("BorderWarm", "#D8C8B0", roughness=0.86, bump_strength=0.04)
    m_page = make_paper_material("BookPage", "#F7EEDC", roughness=0.90, bump_strength=0.05, darken=0.94)
    m_sumi = make_paper_material("SumiInk", "#1C1917", roughness=0.86, bump_strength=0.05, darken=0.85)
    m_vermilion = make_paper_material("HankoVermilion", "#C83E2B", roughness=0.82, bump_strength=0.05, darken=0.88)
    m_indigo = make_paper_material("JapaneseIndigo", "#2A5476", roughness=0.84, bump_strength=0.05, darken=0.88)
    m_trunk = make_paper_material("TrunkKraft", "#8A5A33", roughness=0.90, bump_strength=0.08, fiber_scale=28.0, darken=0.84)
    m_root = make_paper_material("RootKraft", "#6E4526", roughness=0.90, bump_strength=0.08, fiber_scale=28.0, darken=0.84)
    m_moss = make_paper_material("MossWashi", "#56773A", roughness=0.86, bump_strength=0.06, darken=0.86)
    m_leaf = make_paper_material("LeafWashi", "#7FA04A", roughness=0.86, bump_strength=0.06, darken=0.88)
    m_deep = make_paper_material("DeepForest", "#2F5D46", roughness=0.86, bump_strength=0.05, darken=0.88)

    # One tinted Washi sheet per Kanji scene (hard cut with the camera).
    sheets = {}
    for ph, col in SHEET_COLORS.items():
        mat = make_washi_grid_material(f"Washi_{ph}", col, darken_hex(col, 0.86))
        sheets[ph] = make_paper_tile(f"Sheet_{ph}", 4.45, 8.65, 0.036, (0.0, -0.45, -0.02), mat, bevel=0.008)
    SHEET_LOC = (0.0, -0.45, -0.02)
    SHEET_ROT = (0, 0, math.radians(-1.2))

    t1 = make_ki_tree("Ki1", m_trunk, m_root, m_moss, m_leaf)
    t2 = make_ki_tree("Ki2", m_trunk, m_root, m_moss, m_leaf)
    t3 = make_ki_tree("Ki3", m_trunk, m_root, m_deep, m_moss)
    nin = make_nin("Nin", m_vermilion)

    # 本: vermilion root mark on the hero trunk + open book that unfolds under the Kanji.
    hon_mark = make_paper_tile("HonMark", 1.05, 0.22, 0.05, (0, 0.6, 0.1), m_vermilion, parent=t1["root"], bevel=0.010)
    book = make_empty("Book")
    page_l = make_empty("BookPivL", parent=book)
    page_r = make_empty("BookPivR", parent=book)
    make_paper_tile("BookPageL", 1.5, 3.3, 0.03, (-0.75, 0, 0.015), m_page, parent=page_l, bevel=0.006)
    make_paper_tile("BookPageR", 1.5, 3.3, 0.03, (0.75, 0, 0.015), m_page, parent=page_r, bevel=0.006)
    make_paper_tile("BookSpine", 0.14, 3.4, 0.05, (0, 0, 0.02), m_vermilion, parent=book, bevel=0.006)

    karuta_specs = [
        ("木", m_sumi, m_trunk),
        ("林", m_sumi, m_moss),
        ("森", m_sumi, m_deep),
        ("本", m_sumi, m_vermilion),
        ("休", m_vermilion, m_indigo),
    ]
    karuta_cards = [
        make_karuta_card(f"Karuta_{i}", ch, jp_font, m_card, m_border, ink, badge)
        for i, (ch, ink, badge) in enumerate(karuta_specs)
    ]

    managed = [*sheets.values(), t1["root"], t2["root"], t3["root"], nin, hon_mark, book, *karuta_cards]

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
    s_ki0, s_ki1 = rng_of("ki")
    s_ha0, s_ha1 = rng_of("hayashi")
    s_mo0, s_mo1 = rng_of("mori")
    s_ho0, s_ho1 = rng_of("hon")
    s_ya0, s_ya1 = rng_of("yasumu")
    s_out0, s_out1 = rng_of("outro")
    s_out1 = max(s_out1, f_end)

    out_beats = (scenes_by_phase.get("outro") or {}).get("beats", [])
    cta2 = out_beats[1]["from"] if len(out_beats) > 1 and "from" in out_beats[1] else FALLBACK_CTA2

    morph_l = cue_of("morph") - s_hook0
    c_ki_grow, c_ki_root = cue_of("ki_grow"), cue_of("ki_root")
    c_ha_pop, c_ha_ok = cue_of("hayashi_pop"), cue_of("hayashi_ok")
    c_mo_stack, c_mo_dark = cue_of("mori_stack"), cue_of("mori_dark")
    c_ho_mark, c_ho_fold = cue_of("hon_mark"), cue_of("hon_fold")
    c_ya_lean, c_ya_done = cue_of("yasumu_lean"), cue_of("yasumu_done")
    c_gallery = cue_of("gallery_pop")

    def tree_state(st, tree, pose):
        x, y, z, lift, rz, s = pose
        st[tree["root"]] = ((x, y, z), (math.radians(lift), 0, math.radians(rz)), max(0.001, s))

    def nin_state(st, pose):
        x, y, z, lift, rz, s = pose
        st[nin] = ((x, y, z), (math.radians(lift), 0, math.radians(rz)), max(0.001, s))

    def hook_cam(loc_f):
        if loc_f < morph_l:
            return lerp_t(HOOK_A, HOOK_B, loc_f / max(1, morph_l))
        after = loc_f - morph_l
        pose = lerp_t(HOOK_B, HOOK_TOP, ease_in_out(after / 18.0))
        return (*pose[:3], pose[3] - 0.012 * max(0, after - 18), pose[4], pose[5] + 0.06 * max(0, after - 18))

    cuts = [s_ki0, s_ha0, s_mo0, s_ho0, s_ya0, s_out0]
    key_frames = sorted(set(range(0, f_end, 2)) | {c - 1 for c in cuts} | {f_end - 1})

    for tl_f in key_frames:
        bf = tl_f + 1
        st = {}
        spread = 38.0
        sun_e, world_s, fill_e, sun_col, canopy_in = SUN_ENERGY, WORLD_STRENGTH, FILL_ENERGY, SUN_MORNING, 0.0
        page_open = 0.0

        # ── HOOK: one big pop-up 木 (Pô sleeps on its left in 2D) → morphs flat into a giant 休 ──
        if tl_f < s_hook1:
            loc_f = tl_f - s_hook0
            st[sheets["hook"]] = (SHEET_LOC, SHEET_ROT, 1.0)
            pose = hook_cam(loc_f)
            if loc_f < morph_l:
                sway = 1.2 * math.sin(loc_f * 0.13)
                tree_state(st, t1, (*HOOK_T1[:3], HOOK_T1[3] + sway, sway * 0.6, HOOK_T1[5]))
            else:
                m = ease_in_out((loc_f - morph_l) / 14.0)
                squash = 1.0 + 0.10 * math.sin(min(1.0, (loc_f - morph_l) / 14.0) * math.pi)
                p = lerp_t(HOOK_T1, MORPH_T1, m)
                tree_state(st, t1, (*p[:5], p[5] * squash))
                tn = (loc_f - (morph_l - 2)) / 10.0
                if tn > 0:
                    drop = (1.0 - ease_out(tn)) * 2.2
                    nin_state(st, (MORPH_NIN[0], MORPH_NIN[1], MORPH_NIN[2] + drop, 5.0, (1.0 - ease_out(tn)) * -18.0, MORPH_NIN[5] * ease_out_back(tn)))

        # ── KI 木: pop-up book angle 26°, tree springs up at `ki_grow`, roots burst open at `ki_root` ──
        elif tl_f < s_ki1:
            loc_f = tl_f - s_ki0
            u = loc_f / max(1, s_ki1 - s_ki0)
            st[sheets["ki"]] = (SHEET_LOC, SHEET_ROT, 1.0)
            g = ease_out_back((tl_f - c_ki_grow) / 16.0)
            sway = 1.4 * math.sin(loc_f * 0.11)
            tree_state(st, t1, (0.0, -0.3, 0.03, 58.0 * g + sway, sway * 0.5, 0.3 + 0.7 * g))
            spread = 9.0 + 29.0 * ease_out_back((tl_f - c_ki_root) / 12.0)
            pose = (0.0, -0.35, 0.89, 9.9 - 0.5 * u, 26.0, -6.0 + 12.0 * u)

        # ── HAYASHI 林: camera trucks right while a second tree pops up beside the first ──
        elif tl_f < s_ha1:
            loc_f = tl_f - s_ha0
            u = loc_f / max(1, s_ha1 - s_ha0)
            st[sheets["hayashi"]] = (SHEET_LOC, SHEET_ROT, 1.0)
            slide = ease_out(loc_f / 12.0)
            sway = 1.3 * math.sin(loc_f * 0.10)
            hop = 4.0 * math.sin(min(1.0, max(0.0, (tl_f - c_ha_ok) / 10.0)) * math.pi)
            tree_state(st, t1, (lerp(-0.1, -0.82, slide), -0.2, 0.03, 58.0 + sway + hop, 0.0, lerp(0.8, 0.6, slide)))
            g2 = ease_out_back((tl_f - c_ha_pop) / 16.0)
            if tl_f >= c_ha_pop:
                tree_state(st, t2, (0.82, -0.2, 0.03, 58.0 * g2 - sway + hop, 0.0, 0.6 * (0.3 + 0.7 * g2)))
            pose = (lerp(-0.45, 0.15, ease_in_out(u)), -0.44, 0.53, 9.2, 24.0, lerp(-3.0, 4.0, u))

        # ── MORI 森: push-in while the third tree stacks on top; at `mori_dark` the canopy eats the sun ──
        elif tl_f < s_mo1:
            loc_f = tl_f - s_mo0
            u = loc_f / max(1, s_mo1 - s_mo0)
            st[sheets["mori"]] = (SHEET_LOC, SHEET_ROT, 1.0)
            sway = 1.2 * math.sin(loc_f * 0.10)
            tree_state(st, t1, (-0.8, -0.9, 0.03, 58.0 + sway, 0.0, 0.56))
            tree_state(st, t2, (0.8, -0.9, 0.03, 58.0 - sway, 0.0, 0.56))
            t3t = (tl_f - c_mo_stack) / 16.0
            if t3t > 0:
                g3 = ease_out_back(t3t)
                tree_state(st, t3, (0.0, 0.6, 0.03 + (1.0 - ease_out(t3t)) * 3.0, 58.0 + sway * 0.6, 0.0, 0.6 * g3))
            dark = ease_in_out((tl_f - c_mo_dark) / 12.0)
            sun_e = lerp(SUN_ENERGY, 1.45, dark)
            world_s = lerp(WORLD_STRENGTH, 0.23, dark)
            fill_e = lerp(FILL_ENERGY, 46.0, dark)
            canopy_in = dark
            pose = (0.0, -0.43, 0.5, lerp(10.4, 8.6, ease_in_out(u)), 22.0, lerp(3.0, -3.0, u))

        # ── HON 本: sun is back, close 18° angle, vermilion mark slams the trunk foot, book unfolds ──
        elif tl_f < s_ho1:
            loc_f = tl_f - s_ho0
            u = loc_f / max(1, s_ho1 - s_ho0)
            st[sheets["hon"]] = (SHEET_LOC, SHEET_ROT, 1.0)
            fold = ease_out((tl_f - c_ho_fold) / 12.0)
            g = ease_out_back(loc_f / 14.0)
            sway = 1.0 * math.sin(loc_f * 0.10) * (1.0 - fold)
            tree_state(st, t1, (0.0, lerp(-1.1, -0.78, fold), lerp(0.03, 0.58, fold), lerp(42.0 * g, 2.0, fold) + sway, 0.0, lerp(0.9, 0.72, fold) * (0.4 + 0.6 * g)))
            tm = (tl_f - c_ho_mark) / 8.0
            if tm > 0:
                slam = 1.0 + 0.6 * (1.0 - ease_out(tm))
                st[hon_mark] = ((0, 0.6, 0.1 + (1.0 - ease_out(tm)) * 1.5), (0, 0, math.radians(-3)), slam)
            if tl_f >= c_ho_fold - 1:
                page_open = ease_out_back((tl_f - c_ho_fold) / 12.0)
                st[book] = ((0.0, 0.25, 0.0), (0, 0, 0), (max(0.001, min(1.0, 0.2 + page_open)),) * 3)
            pose = (0.0, -0.76, 0.72, 8.7 - 0.5 * u, 18.0, lerp(-5.0, 5.0, u))

        # ── YASUMU 休: honey afternoon sun, 亻 slides in and leans on the trunk at `yasumu_lean` ──
        elif tl_f < s_ya1:
            loc_f = tl_f - s_ya0
            u = loc_f / max(1, s_ya1 - s_ya0)
            st[sheets["yasumu"]] = (SHEET_LOC, SHEET_ROT, 1.0)
            sun_col = SUN_HONEY
            slide = ease_out(loc_f / 12.0)
            tl_lean = (tl_f - (c_ya_lean - 8)) / 14.0
            bump = math.exp(-max(0.0, tl_f - c_ya_lean) / 9.0) * math.sin(max(0.0, tl_f - c_ya_lean) * 0.7) if tl_f >= c_ya_lean else 0.0
            cheer = 3.0 * math.sin(min(1.0, max(0.0, (tl_f - c_ya_done) / 10.0)) * math.pi)
            sway = 1.0 * math.sin(loc_f * 0.10)
            tree_state(st, t1, (lerp(0.0, 0.5, slide), -0.9, 0.03, 55.0 + sway + cheer, -4.0 * bump, 0.85))
            if tl_lean > 0:
                nx = lerp(-4.2, -1.2, ease_out_back(tl_lean))
                nin_state(st, (nx, -0.9, 0.03, 55.0 + cheer, -5.0 * ease_out(tl_lean), 0.85))
            pose = (0.0, -0.95, 0.75, 9.6 - 0.4 * u, 22.0, lerp(5.0, -4.0, u))

        # ── OUTRO cta1: tidy overhead Karuta flat-lay on bare walnut ──
        elif tl_f < cta2:
            loc_f = tl_f - s_out0
            u = loc_f / max(1, cta2 - s_out0)
            flatlay = [
                (-1.38, 1.48, 0.04),
                (0.0, 1.52, -0.02),
                (1.38, 1.48, -0.04),
                (-0.74, -0.06, -0.03),
                (0.74, -0.06, 0.03),
            ]
            for idx, card in enumerate(karuta_cards):
                tx, ty, trot = flatlay[idx]
                p = ease_out_back((loc_f - idx * 3) / 14.0)
                hop = 0.28 * math.sin(min(1.0, max(0.0, (tl_f - c_gallery - idx * 2) / 10.0)) * math.pi)
                st[card] = (
                    (tx, ty, 0.0 + hop + (1.0 - min(1.0, p)) * 1.4),
                    (0.02, 0.0, trot + math.sin(loc_f * 0.06 + idx) * 0.025),
                    max(0.001, 0.96 * p),
                )
            pose = (*OUTRO_POSE[:5], lerp(-3.0, 3.0, u))

        # ── OUTRO cta2: cards leave, hook sheet + pop-up 木 return, camera glides back to frame-1 pose ──
        else:
            l2 = tl_f - cta2
            dur2 = max(40, s_out1 - cta2)
            flatlay = [(-1.38, 1.48), (0.0, 1.52), (1.38, 1.48), (-0.74, -0.06), (0.74, -0.06)]
            for idx, card in enumerate(karuta_cards):
                p = 1.0 - ease_in_out((l2 - idx * 2) / 12.0)
                if p > 0.02:
                    st[card] = ((flatlay[idx][0], flatlay[idx][1] + (1.0 - p) * 1.2, 0.0), (0.02, 0.0, (1.0 - p) * 0.5), 0.96 * p)
            if l2 >= 6:
                sy = SHEET_LOC[1] - (1.0 - ease_out((l2 - 6) / 24.0)) * 13.0
                st[sheets["hook"]] = ((SHEET_LOC[0], sy, SHEET_LOC[2]), SHEET_ROT, 1.0)
            tt = (l2 - 22) / 18.0
            if tt > 0:
                g = ease_out_back(tt)
                tree_state(st, t1, (*HOOK_T1[:3], HOOK_T1[3] * min(g, 1.06), 0.0, HOOK_T1[5] * g))
            blend = ease_in_out((l2 - 10) / max(1.0, dur2 - 24))
            pose = lerp_t((*OUTRO_POSE[:5], 3.0), HOOK_A, blend)

        # Camera
        target_loc, cam_loc = cam_from_pose(pose)
        set_key(cam_target, bf, loc=target_loc)
        set_key(cam, bf, loc=cam_loc)

        # Objects: on-stage get their state, everything else is parked under the desk
        for obj in managed:
            if obj in st:
                loc, rot, sc = st[obj]
                set_key(obj, bf, loc=loc, rot=rot, scale=sc)
            else:
                set_key(obj, bf, loc=(0, 0, -8.0), scale=0.001)

        # Hero roots + book pages
        set_key(t1["pivL"], bf, rot=(0, 0, math.radians(-spread)))
        set_key(t1["pivR"], bf, rot=(0, 0, math.radians(spread)))
        page_ang = math.radians(lerp(88.0, 4.0, page_open))
        set_key(page_l, bf, rot=(0, page_ang, 0))
        set_key(page_r, bf, rot=(0, -page_ang, 0))

        # Light: Shoji lattice drifts on a loop-safe period; canopy shutter + energies per scene
        ph = 2.0 * math.pi * tl_f / f_end
        gb = rig["gobo_base"]
        set_key(
            rig["gobo"],
            bf,
            loc=(gb[0] + math.sin(ph * 2) * 0.65, gb[1] + (math.cos(ph * 3) - 1.0) * 0.45, gb[2]),
            rot=(0, 0, math.radians(-18 + math.sin(ph * 2) * 3.5)),
        )
        cb = rig["canopy_base"]
        set_key(rig["canopy"], bf, loc=(cb[0] - (1.0 - canopy_in) * 30.0, cb[1], cb[2]))
        rig["sun"].data.energy = sun_e
        rig["sun"].data.keyframe_insert(data_path="energy", frame=bf)
        rig["sun"].data.color = sun_col
        rig["sun"].data.keyframe_insert(data_path="color", frame=bf)
        rig["fill"].data.energy = fill_e
        rig["fill"].data.keyframe_insert(data_path="energy", frame=bf)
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
    preview_frames = build_hn03_kirigami(tl, scene, args.fonts_dir)

    if args.preview:
        print(f"  Rendering {len(preview_frames)} Kirigami 2.5D preview keyframes: {preview_frames}", flush=True)
        for idx, fr in enumerate(preview_frames, 1):
            scene.frame_set(fr)
            scene.render.filepath = str(out_dir / f"prev_{idx:02d}_f{fr:04d}.jpg")
            bpy.ops.render.render(write_still=True)
        print("  ✓ Preview keyframes complete!", flush=True)
    else:
        print(f"  Rendering full 2.5D Kirigami sequence 1..{scene.frame_end} ({args.samples} samples)...", flush=True)
        scene.render.filepath = str(out_dir / "f_")
        bpy.ops.render.render(animation=True)
        print("  ✓ Full 2.5D Kirigami Cycles render complete!", flush=True)


if __name__ == "__main__":
    main()
