#!/usr/bin/env python3
"""
Blender 5.3 Cycles GPU — 2.5D Japanese Washi Paper-Craft Tabletop Renderer for `hn06-kanji-mieng`.
Aesthetic: Warm sunlit Hinoki wood desk + cream Genkouyoushi Washi paper + matte cardstock / kraft
paper-cutout Kanji layers + real carved Shippori Mincho typography + soft morning shoji window
sunlight & genuine physical paper drop shadows. ZERO neon, ZERO plastic, ZERO dark void.

Usage on Colab L4:
  blender -b --python blender_hn06.py -- --timeline timeline.json --out /tmp/hn06_v2/frames [--preview]
"""
import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--timeline", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--fonts-dir", default="/tmp/hn06_v2/fonts")
    ap.add_argument("--preview", action="store_true", help="Render 8 keyframes (1 per scene + mid-hook)")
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


def make_paper_material(name, hex_color, roughness=0.88, bump_strength=0.055, fiber_scale=22.0, darken=0.90):
    """Matte tactile Washi/cardstock shader with real micro-fiber grain & zero plastic sheen."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes = nt.nodes
    links = nt.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.14
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0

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


def make_washi_grid_material(name, base_hex="#F5EFE2", line_hex="#D6C8AE", cell_size=0.45):
    """Warm cream Japanese Genkouyoushi Washi sheet with delicate procedural manuscript grid + paper fiber."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes = nt.nodes
    links = nt.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.90
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.10
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0

    c_base = hex_to_lin(base_hex)
    c_fiber = tuple(ch * 0.94 for ch in c_base)
    c_line = hex_to_lin(line_hex)

    tex_coord = nodes.new("ShaderNodeTexCoord")

    # Paper micro-fiber texture
    noise = nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 18.0
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.7

    mix_paper = nodes.new("ShaderNodeMix")
    mix_paper.data_type = "RGBA"
    mix_paper.inputs["A"].default_value = (*c_base, 1.0)
    mix_paper.inputs["B"].default_value = (*c_fiber, 1.0)

    # Procedural fine grid via Separate XYZ -> Math Modulo -> Less Than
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

    lx = axis_line(sep.outputs["X"])
    ly = axis_line(sep.outputs["Y"])
    grid_max = nodes.new("ShaderNodeMath")
    grid_max.operation = "MAXIMUM"
    links.new(lx, grid_max.inputs[0])
    links.new(ly, grid_max.inputs[1])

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


def make_hinoki_wood_material(name="HinokiDesk"):
    """Warm Japanese light Hinoki cypress wooden desk around the Washi paper."""
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes = nt.nodes
    links = nt.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.74
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.22
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0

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
    mix_col.inputs["A"].default_value = (*hex_to_lin("#CFA87A"), 1.0)
    mix_col.inputs["B"].default_value = (*hex_to_lin("#AE8252"), 1.0)

    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.035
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
    """Create a thin matte paper/cardstock/woodblock layer in the XY tabletop plane."""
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


def make_kuchi_paper(name, w=1.75, h=1.75, thick=0.33, sz=0.085, mat=None, parent=None, bevel=0.012):
    """Crisp flat paper-cutout square ring (口) lying in the XY tabletop plane."""
    root = make_empty(name, (0, 0, 0), parent=parent)
    half_w = (w - thick) / 2.0
    half_h = (h - thick) / 2.0
    # Top & bottom horizontal paper strips
    make_paper_tile(f"{name}_top", w, thick, sz, (0, half_h, 0), mat, parent=root, bevel=bevel)
    make_paper_tile(f"{name}_bot", w, thick, sz, (0, -half_h, 0), mat, parent=root, bevel=bevel)
    # Left & right vertical strips
    inner_h = max(0.08, h - 2 * thick + 0.02)
    make_paper_tile(f"{name}_l", thick, inner_h, sz * 0.98, (-half_w, 0, 0), mat, parent=root, bevel=bevel)
    make_paper_tile(f"{name}_r", thick, inner_h, sz * 0.98, (half_w, 0, 0), mat, parent=root, bevel=bevel)
    return root


def make_kanji_text(name, text_str, font_obj, size=1.2, extrude=0.028, mat=None, loc=(0, 0, 0), parent=None):
    """Real carved Japanese Mincho/Gothic paper-cutout Kanji glyph lying in the XY plane."""
    bpy.ops.object.text_add(location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.body = text_str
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


def make_karuta_card(
    name,
    kanji_char,
    font_obj,
    mat_card,
    mat_border,
    mat_ink,
    mat_badge,
    w=1.32,
    h=1.58,
    parent=None,
):
    """Handcrafted Japanese Washi Karuta Study Card with real carved Mincho Kanji + Hanko top bar."""
    root = make_empty(name, (0, 0, 0), parent=parent)
    # Main thick matte cream Washi card
    make_paper_tile(f"{name}_body", w, h, 0.042, (0, 0, 0), mat_card, parent=root, bevel=0.012)
    # Subtle colored header accent strip along top edge
    make_paper_tile(f"{name}_bar", w - 0.14, 0.085, 0.012, (0, h / 2 - 0.12, 0.024), mat_badge, parent=root, bevel=0.004)
    # Subtle bottom hairline strip
    make_paper_tile(f"{name}_foot", w - 0.24, 0.032, 0.008, (0, -h / 2 + 0.11, 0.022), mat_border, parent=root, bevel=0.002)
    # Real carved Japanese Kanji centered on card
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


def make_curved_arrow(name, radius, start_deg, end_deg, mat, parent=None, z=0.08):
    """Crisp flat paper-cutout curved rotation arrow in XY plane (for 回 vortex metaphor)."""
    root = make_empty(name, (0, 0, z), parent=parent)
    steps = 12
    for i in range(steps):
        a0 = math.radians(start_deg + (end_deg - start_deg) * (i / steps))
        a1 = math.radians(start_deg + (end_deg - start_deg) * ((i + 1) / steps))
        am = 0.5 * (a0 + a1)
        seg_len = radius * abs(a1 - a0) * 1.15
        x = math.cos(am) * radius
        y = math.sin(am) * radius
        make_paper_tile(
            f"{name}_s{i}",
            seg_len,
            0.095,
            0.04,
            (x, y, 0),
            mat,
            parent=root,
            bevel=0.006,
            rot=(0, 0, am + math.pi / 2),
        )
    # Arrowhead at end_deg
    ae = math.radians(end_deg)
    hx = math.cos(ae) * radius
    hy = math.sin(ae) * radius
    tangent = ae + (math.pi / 2 if end_deg > start_deg else -math.pi / 2)
    bpy.ops.mesh.primitive_cylinder_add(vertices=3, radius=0.16, depth=0.045, location=(hx, hy, 0), rotation=(0, 0, tangent))
    head = bpy.context.active_object
    head.name = f"{name}_head"
    head.data.materials.append(mat)
    head.parent = root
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


def build_tabletop_studio(scene):
    # Warm morning daylight sky world (soft luminous bounce — zero harsh black shadows!)
    world = bpy.data.worlds.new("MorningWashiWorld")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (*hex_to_lin("#F6EFE2"), 1.0)
    bg.inputs["Strength"].default_value = 0.52

    # 1. Warm Hinoki Cypress Wooden Tabletop Desk (Z = -0.05)
    mat_wood = make_hinoki_wood_material("HinokiDesk")
    bpy.ops.mesh.primitive_plane_add(size=32.0, location=(0, 0, -0.06))
    desk = bpy.context.active_object
    desk.name = "HinokiDesk"
    desk.data.materials.append(mat_wood)

    # 2. Large Cream Japanese Genkouyoushi Washi Manuscript Sheet lying gently on desk
    mat_sheet = make_washi_grid_material("WashiGenkouyoushi", "#F6F0E4", "#D5C6AA", cell_size=0.46)
    sheet = make_paper_tile(
        "WashiMainSheet",
        4.45,
        8.65,
        0.036,
        (0.0, -0.45, -0.02),
        mat_sheet,
        bevel=0.008,
        rot=(0, 0, math.radians(-1.2)),
    )

    # 3. Delicate matte Washi masking tape strips holding top corners + desk pencil/hanko accent
    mat_tape_peach = make_paper_material("WashiTapePeach", "#E3A689", roughness=0.84, bump_strength=0.04)
    mat_tape_sage = make_paper_material("WashiTapeSage", "#8FA89B", roughness=0.84, bump_strength=0.04)
    make_paper_tile("TapeTL", 0.92, 0.24, 0.008, (-1.95, 3.45, 0.004), mat_tape_peach, bevel=0.002, rot=(0, 0, math.radians(38)))
    make_paper_tile("TapeTR", 0.88, 0.24, 0.008, (1.92, 3.38, 0.004), mat_tape_sage, bevel=0.002, rot=(0, 0, math.radians(-34)))
    make_paper_tile("TapeBR", 0.95, 0.24, 0.008, (1.98, -4.25, 0.004), mat_tape_peach, bevel=0.002, rot=(0, 0, math.radians(42)))

    # Subtle authentic carved wooden Hanko stamp cylinder resting calmly off the right paper margin
    mat_hanko_wood = make_paper_material("HankoWood", "#9A6B42", roughness=0.68, bump_strength=0.05)
    mat_hanko_red = make_paper_material("HankoSeal", "#C83A2B", roughness=0.76, bump_strength=0.05)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.16, depth=0.95, location=(2.22, -1.65, 0.14), rotation=(math.radians(88), 0, math.radians(16)))
    hanko = bpy.context.active_object
    hanko.name = "DeskHanko"
    hanko.data.materials.append(mat_hanko_wood)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.155, depth=0.06, location=(2.08, -1.19, 0.14), rotation=(math.radians(88), 0, math.radians(16)))
    hanko_tip = bpy.context.active_object
    hanko_tip.name = "DeskHankoTip"
    hanko_tip.data.materials.append(mat_hanko_red)

    # 4. Warm Morning Sunlight from Upper-Left Window (casts crisp yet soft physical paper drop shadows!)
    bpy.ops.object.light_add(type="SUN", location=(-4.0, 5.0, 9.0))
    sun = bpy.context.active_object
    sun.name = "MorningWindowSun"
    sun.rotation_euler = (math.radians(-24), math.radians(-26), math.radians(14))
    sun.data.energy = 4.4
    sun.data.color = (1.0, 0.94, 0.84)
    sun.data.angle = math.radians(5.0)

    # Soft warm bounce fill light from opposite side so shadows stay velvety warm
    bpy.ops.object.light_add(type="AREA", location=(4.5, -4.0, 6.5))
    fill = bpy.context.active_object
    fill.name = "WarmPaperBounce"
    fill.rotation_euler = (math.radians(32), math.radians(28), 0)
    fill.data.energy = 160.0
    fill.data.size = 7.0
    fill.data.color = (1.0, 0.94, 0.86)

    # 5. Subtle Shoji Window Lattice Shadow Gobo (invisible to camera, casts soft dappled window light!)
    gobo_root = make_empty("ShojiGobo", (-3.8, 3.6, 7.2))
    mat_gobo = make_paper_material("GoboWood", "#3A2C22", roughness=1.0)
    for i, gx in enumerate((-2.8, 0.0, 2.8)):
        bar = make_paper_tile(f"GoboBarV_{i}", 0.28, 12.0, 0.08, (gx, 0, 0), mat_gobo, parent=gobo_root, bevel=0)
        bar.visible_camera = False
    for j, gy in enumerate((-2.6, 1.4)):
        bar = make_paper_tile(f"GoboBarH_{j}", 10.0, 0.28, 0.08, (0, gy, 0), mat_gobo, parent=gobo_root, bevel=0)
        bar.visible_camera = False
    gobo_root.rotation_euler = (0, 0, math.radians(-18))

    # 6. Tabletop 2.5D Overhead-Angled Camera (gentle ~14° tilt, shallow natural paper DOF!)
    target = make_empty("CamTarget", (0.0, -0.58, 0.08))
    bpy.ops.object.camera_add(location=(0.0, -3.25, 11.4))
    cam = bpy.context.active_object
    cam.name = "TabletopCamera"
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 36.0
    cam.data.lens = 50.0
    cam.data.dof.use_dof = True
    cam.data.dof.focus_object = target
    cam.data.dof.aperture_fstop = 5.6
    c = cam.constraints.new(type="TRACK_TO")
    c.target = target
    c.track_axis = "TRACK_NEGATIVE_Z"
    c.up_axis = "UP_Y"
    scene.camera = cam
    return cam, target, sheet, gobo_root


def build_hn06_papercraft(tl, scene, fonts_dir):
    cam, cam_target, main_sheet, shoji_gobo = build_tabletop_studio(scene)

    # Load real Japanese Mincho font for carved Karuta study cards
    mincho_path = Path(fonts_dir) / "ShipporiMincho-ExtraBold.ttf"
    if mincho_path.exists():
        jp_font = bpy.data.fonts.load(str(mincho_path))
        print(f"  ✓ Loaded Japanese font: {mincho_path.name}", flush=True)
    else:
        jp_font = bpy.data.fonts[0]
        print("  ⚠ Japanese font missing, using fallback", flush=True)

    # Curated Matte Japanese Stationery & Paper-Craft Materials (ZERO plastic, ZERO neon!)
    m_card = make_paper_material("CardCream", "#FBF7EF", roughness=0.88, bump_strength=0.045, darken=0.95)
    m_card_indigo = make_paper_material("CardIndigoTint", "#EAEFF2", roughness=0.88, bump_strength=0.045, darken=0.95)
    m_card_kraft_bg = make_paper_material("CardWarmTint", "#F8EFE2", roughness=0.88, bump_strength=0.045, darken=0.95)
    m_card_scroll = make_paper_material("CardScroll", "#E5D3B3", roughness=0.90, bump_strength=0.065, darken=0.91)
    m_border_warm = make_paper_material("BorderWarm", "#D8C8B0", roughness=0.86, bump_strength=0.04)

    m_sumi = make_paper_material("SumiInk", "#221F1D", roughness=0.86, bump_strength=0.05, darken=0.85)
    m_vermilion = make_paper_material("HankoVermilion", "#C83E2B", roughness=0.82, bump_strength=0.05, darken=0.88)
    m_indigo = make_paper_material("JapaneseIndigo", "#2A5476", roughness=0.84, bump_strength=0.05, darken=0.88)
    m_kraft = make_paper_material("KraftCardboard", "#C4955E", roughness=0.90, bump_strength=0.08, fiber_scale=28.0, darken=0.86)
    m_tape = make_paper_material("PackingTape", "#E6CFA6", roughness=0.76, bump_strength=0.03, darken=0.94)
    m_sage = make_paper_material("SageWashi", "#4C7A68", roughness=0.85, bump_strength=0.05, darken=0.88)
    m_ochre = make_paper_material("OchreGold", "#BA7E2A", roughness=0.82, bump_strength=0.05, darken=0.88)

    # Parse exact scene frame ranges from timeline.json
    scenes_by_phase = {}
    for sc in tl["scenes"]:
        ph = sc.get("props", {}).get("phase")
        if ph:
            scenes_by_phase[ph] = sc

    def rng_of(ph):
        sc = scenes_by_phase[ph]
        return sc["from"], sc["to"], sc

    def cue_of(sc, name, default_off=12):
        for b in sc["beats"]:
            for c in b.get("cues", []):
                if c["do"] == name:
                    return c["at"]
        return sc["from"] + default_off

    f_end = tl["durationInFrames"]
    scene.frame_start = 1
    scene.frame_end = f_end

    # Hero Center on the Washi Sheet: Y = +0.72 lands right in the upper-middle sweet spot (y ≈ 620px)!
    HERO_Y = 0.72

    # ── 1. KARUTA CARD DECK (used in HOOK fan-out & OUTRO Save-worthy flat-lay!) ──
    karuta_specs = [
        ("口", m_vermilion, m_vermilion),
        ("回", m_sumi, m_indigo),
        ("品", m_sumi, m_kraft),
        ("言", m_sumi, m_sage),
        ("古", m_sumi, m_ochre),
    ]
    karuta_cards = []
    for idx, (ch, ink_m, badge_m) in enumerate(karuta_specs):
        card = make_karuta_card(
            f"Karuta_{idx}",
            ch,
            jp_font,
            m_card,
            m_border_warm,
            ink_m,
            badge_m,
            w=1.22,
            h=1.48,
        )
        karuta_cards.append(card)

    # ── 2. KUCHI (口) — Tactile Paper-Cut Pop-up Card + Breathing Vermilion 口 ──
    stage_kuchi = make_empty("StageKuchi", (0, HERO_Y, -5))
    make_paper_tile("KuchiCard", 2.95, 2.95, 0.045, (0, 0, 0.02), m_card, parent=stage_kuchi, bevel=0.012)
    make_paper_tile("KuchiAccent", 2.60, 0.075, 0.012, (0, 1.28, 0.048), m_vermilion, parent=stage_kuchi, bevel=0.003)
    kuchi_mouth = make_kuchi_paper("KuchiMouth", w=1.78, h=1.72, thick=0.35, sz=0.095, mat=m_vermilion, parent=stage_kuchi)
    kuchi_mouth.location = (0, -0.05, 0.16)

    # ── 3. KAI (回) — Pale Indigo Card + Sumi Outer 口 + Rotating Vermilion Inner 口 + Curved Arrows ──
    stage_kai = make_empty("StageKai", (0, HERO_Y, -5))
    make_paper_tile("KaiCard", 3.05, 3.05, 0.045, (0, 0, 0.02), m_card_indigo, parent=stage_kai, bevel=0.012)
    make_paper_tile("KaiAccent", 2.70, 0.070, 0.012, (0, 1.38, 0.048), m_indigo, parent=stage_kai, bevel=0.003)
    kai_outer = make_kuchi_paper("KaiOuter", w=1.82, h=1.82, thick=0.28, sz=0.085, mat=m_sumi, parent=stage_kai)
    kai_inner = make_kuchi_paper("KaiInner", w=0.92, h=0.92, thick=0.20, sz=0.095, mat=m_vermilion, parent=stage_kai)
    kai_arrows = make_empty("KaiArrows", (0, -0.06, 0.09), parent=stage_kai)
    make_curved_arrow("KaiArc1", 1.30, 22, 118, m_indigo, parent=kai_arrows, z=0.0)
    make_curved_arrow("KaiArc2", 1.30, 202, 298, m_indigo, parent=kai_arrows, z=0.0)

    # ── 4. SHINA (品) — 3 Stacked Tactile Kraft-Cardboard Parcel Squares (with tape strips!) ──
    stage_shina = make_empty("StageShina", (0, HERO_Y, -5))
    make_paper_tile("ShinaCard", 2.98, 2.98, 0.045, (0, 0, 0.02), m_card_kraft_bg, parent=stage_shina, bevel=0.012)
    make_paper_tile("ShinaAccent", 2.62, 0.075, 0.012, (0, 1.30, 0.048), m_kraft, parent=stage_shina, bevel=0.003)

    def make_parcel_kuchi(pname, parent):
        p_root = make_empty(pname, (0, 0, 0), parent=parent)
        # Kraft cardboard hollow 口
        make_kuchi_paper(f"{pname}_box", w=1.06, h=1.00, thick=0.24, sz=0.095, mat=m_kraft, parent=p_root, bevel=0.010)
        # Cute beige packing tape strip across top edge & tiny vermilion shipping sticker
        make_paper_tile(f"{pname}_tape", 0.56, 0.14, 0.015, (0, 0.38, 0.052), m_tape, parent=p_root, bevel=0.002)
        make_paper_tile(f"{pname}_tag", 0.16, 0.12, 0.014, (0.32, -0.37, 0.052), m_vermilion, parent=p_root, bevel=0.002)
        return p_root

    shina_bl = make_parcel_kuchi("ShinaBL", stage_shina)
    shina_br = make_parcel_kuchi("ShinaBR", stage_shina)
    shina_top = make_parcel_kuchi("ShinaTop", stage_shina)

    # ── 5. KOTO (言) — Vermilion 口 + 4 Rising Sumi-Ink Paper Soundwave Strokes ──
    stage_koto = make_empty("StageKoto", (0, HERO_Y, -5))
    make_paper_tile("KotoCard", 2.95, 3.04, 0.045, (0, 0, 0.02), m_card, parent=stage_koto, bevel=0.012)
    make_paper_tile("KotoAccent", 2.60, 0.070, 0.012, (0, 1.38, 0.048), m_sage, parent=stage_koto, bevel=0.003)
    koto_base = make_kuchi_paper("KotoBase", w=1.34, h=0.90, thick=0.24, sz=0.09, mat=m_vermilion, parent=stage_koto)
    koto_bars = [
        make_paper_tile("KotoBar1", 1.38, 0.19, 0.075, (0, -0.04, 0.14), m_sumi, parent=stage_koto, bevel=0.010),
        make_paper_tile("KotoBar2", 1.38, 0.19, 0.075, (0, 0.28, 0.16), m_sumi, parent=stage_koto, bevel=0.010),
        make_paper_tile("KotoBar3", 2.02, 0.22, 0.085, (0, 0.62, 0.19), m_indigo, parent=stage_koto, bevel=0.010),
        make_paper_tile("KotoDot", 0.50, 0.22, 0.085, (0, 0.96, 0.21), m_vermilion, parent=stage_koto, bevel=0.012, rot=(0, 0, math.radians(-14))),
    ]

    # ── 6. FURUI (古) — Aged Sepia Parchment Card + Sumi 口 + Stamped Hanko-Red 十 ──
    stage_furui = make_empty("StageFurui", (0, HERO_Y, -5))
    make_paper_tile("FuruiCard", 2.95, 3.04, 0.048, (0, 0, 0.02), m_card_scroll, parent=stage_furui, bevel=0.012)
    make_paper_tile("FuruiAccent", 2.60, 0.070, 0.012, (0, 1.38, 0.048), m_ochre, parent=stage_furui, bevel=0.003)
    furui_base = make_kuchi_paper("FuruiBase", w=1.48, h=1.06, thick=0.26, sz=0.088, mat=m_sumi, parent=stage_furui)
    furui_cross = make_empty("FuruiCross", (0, 0.44, 0.18), parent=stage_furui)
    make_paper_tile("FuruiH", 2.18, 0.24, 0.095, (0, 0.05, 0), m_vermilion, parent=furui_cross, bevel=0.012)
    make_paper_tile("FuruiV", 0.25, 1.18, 0.098, (0, 0.06, 0.01), m_vermilion, parent=furui_cross, bevel=0.012)
    # Subtle red Hanko stamp seal ring on the aged scroll corner
    bpy.ops.mesh.primitive_torus_add(major_radius=0.22, minor_radius=0.022, location=(1.02, -1.04, 0.05))
    furui_seal = bpy.context.active_object
    furui_seal.name = "FuruiSealRing"
    furui_seal.scale = (1.0, 1.0, 0.25)
    furui_seal.data.materials.append(m_vermilion)
    furui_seal.parent = stage_furui

    all_stages = [stage_kuchi, stage_kai, stage_shina, stage_koto, stage_furui]

    def hide_obj(obj, bf):
        set_key(obj, bf, loc=(0, HERO_Y, -8.0), scale=0.001)

    # Timeline boundaries
    s_hook0, s_hook1, sc_hook = rng_of("hook")
    s_ku0, s_ku1, sc_ku = rng_of("kuchi")
    s_kai0, s_kai1, sc_kai = rng_of("kai")
    s_sh0, s_sh1, sc_sh = rng_of("shina")
    s_ko0, s_ko1, sc_ko = rng_of("koto")
    s_fu0, s_fu1, sc_fu = rng_of("furui")
    s_out0, s_out1, sc_out = rng_of("outro")

    shina_cue = cue_of(sc_sh, "shina_stack", 12)
    koto_cue = cue_of(sc_ko, "koto_wave", 24)
    furui_cue = cue_of(sc_fu, "furui_drop", 38)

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

    # Animate every 2 frames for silky 30fps interpolation
    for tl_f in range(0, f_end + 1, 2):
        bf = tl_f + 1
        t_sec = tl_f / 30.0

        # Subtle organic morning shoji window light drift across the desk!
        set_key(
            shoji_gobo,
            bf,
            loc=(-3.8 + math.sin(t_sec * 0.55) * 0.65, 3.6 + math.cos(t_sec * 0.42) * 0.55, 7.2),
            rot=(0, 0, math.radians(-18 + math.sin(t_sec * 0.35) * 3.5)),
        )

        # Reset visibility flags
        vis_stage = {st: False for st in all_stages}
        vis_karuta = False

        # ── PHASE 1: HOOK (0..129f) — Physical Tabletop Karuta Fan-Out + Smooth Overhead Glide ──
        if s_hook0 <= tl_f < s_hook1:
            vis_karuta = True
            loc_f = tl_f - s_hook0
            u = loc_f / max(1, s_hook1 - s_hook0)
            # Fast crisp tabletop fan-out in first 1.6s (drives rich organic motion in 0..60f!)
            fan = ease_out_back(min(1.0, loc_f / 34.0))
            fan_lin = ease_out(min(1.0, loc_f / 42.0))

            # Center 口 hero card lifts proudly while 4 sibling cards (回・品・言・古) deal out around it!
            hook_targets = [
                (0.0, HERO_Y + 0.15, 0.24, 0.0, 1.32),     # 口 center hero
                (-1.38, HERO_Y + 0.78, 0.10, 0.20, 0.84),  # 回 top-left
                (1.38, HERO_Y + 0.78, 0.10, -0.19, 0.84),  # 品 top-right
                (-1.26, HERO_Y - 0.88, 0.12, -0.15, 0.86), # 言 lower-left
                (1.26, HERO_Y - 0.88, 0.12, 0.16, 0.86),   # 古 lower-right
            ]
            for idx, card in enumerate(karuta_cards):
                tx, ty, tz, trot, tsc = hook_targets[idx]
                if idx == 0:
                    # Center 口 card floats & gently tilts like stop-motion paper
                    wobble = math.sin(t_sec * 3.8) * 0.045
                    sc_now = tsc * (0.95 + 0.06 * math.sin(t_sec * 4.5))
                    set_key(
                        card,
                        bf,
                        loc=(0.0, ty + math.sin(t_sec * 3.2) * 0.05, tz + 0.04 * math.sin(t_sec * 3.2)),
                        rot=(0.04 * math.sin(t_sec * 2.4), wobble, math.sin(t_sec * 2.2) * 0.06),
                        scale=sc_now,
                    )
                else:
                    # Sibling cards start partially fanned out at frame 0 (rich cover thumbnail!) then glide wider!
                    delay_t = max(0.0, min(1.0, (loc_f + 6 - (idx - 1) * 3) / 34.0))
                    p = 0.58 + 0.42 * ease_out_back(delay_t)
                    cx = tx * p
                    cy = (HERO_Y + 0.10) + (ty - (HERO_Y + 0.10)) * p + math.sin(t_sec * 3.0 + idx) * 0.06
                    cz = 0.07 + (tz - 0.07) * min(1.0, delay_t) + 0.10 * math.sin(min(1.0, delay_t) * math.pi)
                    rz = trot * p + math.sin(t_sec * 2.4 + idx) * 0.05
                    set_key(card, bf, loc=(cx, cy, cz), rot=(0.03, 0.02, rz), scale=0.78 + (tsc - 0.78) * min(1.0, delay_t))

            # Smooth tactile tabletop camera glide-in (ensures organic whole-frame parallax motion!)
            cam_x = -1.45 + ease_in_out(min(1.0, loc_f / 68.0)) * 2.30 - (u * 0.55)
            cam_y = -4.35 + fan_lin * 1.15
            cam_z = 12.6 - fan_lin * 1.35
            set_key(cam, bf, loc=(cam_x, cam_y, cam_z))
            set_key(cam_target, bf, loc=(0.0, -0.52, 0.10))

        # ── PHASE 2: KUCHI (口) ──
        elif s_ku0 <= tl_f < s_ku1:
            vis_stage[stage_kuchi] = True
            loc_f = tl_f - s_ku0
            slide = ease_out(loc_f / 14.0)
            pop_m = ease_out_back((loc_f - 4) / 14.0)
            mouth_open = 1.0 + 0.11 * math.sin(loc_f * 0.26)
            set_key(
                stage_kuchi,
                bf,
                loc=((1.0 - slide) * 4.2, HERO_Y, 0.02),
                rot=(0, 0, math.radians(-1.5 + (1.0 - slide) * 8.0)),
                scale=1.0,
            )
            set_key(
                kuchi_mouth,
                bf,
                loc=(0, -0.04, 0.16 + 0.04 * math.sin(loc_f * 0.26)),
                rot=(0.06 * math.sin(loc_f * 0.14), 0.04 * math.cos(loc_f * 0.12), math.sin(loc_f * 0.10) * 0.04),
                scale=(max(0.01, pop_m), max(0.01, pop_m * mouth_open), max(0.01, pop_m)),
            )
            set_key(cam, bf, loc=(-0.55 + (loc_f / 140.0) * 1.1, -3.15, 11.1))
            set_key(cam_target, bf, loc=(0.0, -0.58, 0.10))

        # ── PHASE 3: KAI (回) ──
        elif s_kai0 <= tl_f < s_kai1:
            vis_stage[stage_kai] = True
            loc_f = tl_f - s_kai0
            slide = ease_out(loc_f / 14.0)
            p_out = ease_out_back((loc_f - 3) / 14.0)
            p_in = ease_out_back((loc_f - 12) / 16.0)
            drop_in = (1.0 - ease_out((loc_f - 10) / 16.0)) * 1.65
            set_key(
                stage_kai,
                bf,
                loc=((1.0 - slide) * -4.2, HERO_Y, 0.02),
                rot=(0, 0, math.radians(1.4 - (1.0 - slide) * 7.0)),
                scale=1.0,
            )
            set_key(kai_outer, bf, loc=(0, -0.04, 0.12), rot=(0, 0, math.sin(loc_f * 0.05) * 0.05), scale=max(0.01, p_out))
            set_key(
                kai_inner,
                bf,
                loc=(0, -0.04, 0.21 + drop_in),
                rot=(0, 0, -loc_f * 0.055),
                scale=max(0.01, p_in),
            )
            set_key(
                kai_arrows,
                bf,
                loc=(0, -0.04, 0.11),
                rot=(0, 0, loc_f * 0.032),
                scale=max(0.01, ease_out((loc_f - 18) / 16.0)),
            )
            set_key(cam, bf, loc=(0.55 - (loc_f / 160.0) * 1.1, -3.20, 11.2))
            set_key(cam_target, bf, loc=(0.0, -0.58, 0.10))

        # ── PHASE 4: SHINA (品) — 3 Kraft Cardboard Parcels Stacking! ──
        elif s_sh0 <= tl_f < s_sh1:
            vis_stage[stage_shina] = True
            loc_f = tl_f - s_sh0
            slide = ease_out(loc_f / 14.0)
            set_key(
                stage_shina,
                bf,
                loc=((1.0 - slide) * 4.2, HERO_Y, 0.02),
                rot=(0, 0, math.radians(-1.2)),
                scale=1.0,
            )
            d1 = ease_out_back((tl_f - (s_sh0 + 4)) / 14.0)
            d2 = ease_out_back((tl_f - (s_sh0 + 11)) / 14.0)
            d3 = ease_out_back((tl_f - max(s_sh0 + 18, shina_cue)) / 16.0)
            set_key(
                shina_bl,
                bf,
                loc=(-0.60, -0.56, 0.13 + (1.0 - min(1.0, d1)) * 1.8),
                rot=(0, 0, math.radians(-3.2)),
                scale=max(0.01, d1),
            )
            set_key(
                shina_br,
                bf,
                loc=(0.60, -0.56, 0.13 + (1.0 - min(1.0, d2)) * 1.8),
                rot=(0, 0, math.radians(2.8)),
                scale=max(0.01, d2),
            )
            set_key(
                shina_top,
                bf,
                loc=(0.0, 0.52, 0.18 + (1.0 - min(1.0, d3)) * 2.2),
                rot=(0, 0, math.radians(1.0 * math.sin(loc_f * 0.10))),
                scale=max(0.01, d3),
            )
            set_key(cam, bf, loc=(-0.45 + (loc_f / 160.0) * 0.9, -3.22, 11.25))
            set_key(cam_target, bf, loc=(0.0, -0.58, 0.10))

        # ── PHASE 5: KOTO (言) — 口 + 4 Rising Sumi-Ink Paper Soundwaves! ──
        elif s_ko0 <= tl_f < s_ko1:
            vis_stage[stage_koto] = True
            loc_f = tl_f - s_ko0
            slide = ease_out(loc_f / 14.0)
            set_key(
                stage_koto,
                bf,
                loc=((1.0 - slide) * -4.2, HERO_Y, 0.02),
                rot=(0, 0, math.radians(1.1)),
                scale=1.0,
            )
            set_key(koto_base, bf, loc=(0, -0.78, 0.14), scale=max(0.01, ease_out_back((loc_f - 2) / 12.0)))
            for bi, bar in enumerate(koto_bars):
                t_b = (tl_f - (koto_cue - 10 + bi * 5)) / 12.0
                sc_b = max(0.01, ease_out_back(t_b))
                wave_x = 1.0 + 0.055 * math.sin(loc_f * 0.30 - bi * 0.9) if t_b > 1.0 else 1.0
                set_key(bar, bf, scale=(sc_b * wave_x, sc_b, sc_b))
            set_key(cam, bf, loc=(0.45 - (loc_f / 150.0) * 0.9, -3.22, 11.25))
            set_key(cam_target, bf, loc=(0.0, -0.58, 0.10))

        # ── PHASE 6: FURUI (古) — Aged Parchment + Sumi 口 + Hanko-Red 十 Stamping Down! ──
        elif s_fu0 <= tl_f < s_fu1:
            vis_stage[stage_furui] = True
            loc_f = tl_f - s_fu0
            slide = ease_out(loc_f / 14.0)
            set_key(
                stage_furui,
                bf,
                loc=((1.0 - slide) * 4.2, HERO_Y, 0.02),
                rot=(0, 0, math.radians(-1.2)),
                scale=1.0,
            )
            set_key(furui_base, bf, loc=(0, -0.68, 0.13), scale=max(0.01, ease_out_back((loc_f - 2) / 12.0)))
            t_cr = (tl_f - (furui_cue - 8)) / 14.0
            drop_z = (1.0 - ease_out(t_cr)) * 2.4
            set_key(
                furui_cross,
                bf,
                loc=(0, 0.44, 0.18 + drop_z),
                rot=(0, 0, (1.0 - ease_out(t_cr)) * 0.35),
                scale=max(0.01, ease_out_back(t_cr)),
            )
            seal_p = max(0.01, ease_out_back((tl_f - (furui_cue + 6)) / 10.0))
            set_key(furui_seal, bf, scale=(seal_p, seal_p, 0.25 * seal_p))
            set_key(cam, bf, loc=(-0.40 + (loc_f / 190.0) * 0.85, -3.18, 11.18))
            set_key(cam_target, bf, loc=(0.0, -0.58, 0.10))

        # ── PHASE 7: OUTRO — Clean Sunlit Washi Study Flat-Lay (ALL 5 Karuta Cards!) ──
        else:
            vis_karuta = True
            loc_f = max(0, tl_f - s_out0)
            u = loc_f / max(1, s_out1 - s_out0)
            # 2 crisp neat rows in the upper-middle sweet spot (zero overlap with bottom banner or Pô/Lu!)
            flatlay = [
                (-1.38, 1.48, 0.12, 0.04, 0.96),   # 口
                (0.0, 1.52, 0.12, -0.02, 0.96),    # 回
                (1.38, 1.48, 0.12, -0.04, 0.96),   # 品
                (-0.74, -0.06, 0.12, -0.03, 0.96), # 言
                (0.74, -0.06, 0.12, 0.03, 0.96),   # 古
            ]
            for idx, card in enumerate(karuta_cards):
                tx, ty, tz, trot, tsc = flatlay[idx]
                p = ease_out_back((loc_f - idx * 3) / 14.0)
                bob = math.sin(loc_f * 0.12 + idx * 0.9) * 0.035
                set_key(
                    card,
                    bf,
                    loc=(tx, ty, tz + bob + (1.0 - min(1.0, p)) * 1.4),
                    rot=(0.02, 0.0, trot + math.sin(loc_f * 0.06 + idx) * 0.025),
                    scale=max(0.01, tsc * p),
                )
            set_key(cam, bf, loc=(-0.55 + u * 1.10, -3.45, 11.9))
            set_key(cam_target, bf, loc=(0.0, -0.45, 0.10))

        # Apply off-stage hiding cleanly
        for st, active in vis_stage.items():
            if not active:
                hide_obj(st, bf)
        if not vis_karuta:
            for card in karuta_cards:
                hide_obj(card, bf)

    # Preview keyframes: frame 1 (cover), frame 28 (mid-hook fan-out), + 1 mid-frame per teaching scene + outro!
    preview_frames = [
        s_hook0 + 1,
        s_hook0 + 28,
        s_ku0 + 32,
        s_kai0 + 42,
        s_sh0 + 50,
        s_ko0 + 52,
        s_fu0 + 58,
        s_out0 + 34,
    ]
    return [max(1, min(f_end, pf)) for pf in preview_frames]


def main():
    args = parse_args()
    tl = json.loads(Path(args.timeline).read_text(encoding="utf-8"))
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    clear_scene()
    scene = bpy.context.scene
    setup_cycles_gpu(scene, samples=args.samples)
    preview_frames = build_hn06_papercraft(tl, scene, args.fonts_dir)

    if args.preview:
        print(f"  Rendering {len(preview_frames)} Washi 2.5D preview keyframes: {preview_frames}", flush=True)
        for idx, fr in enumerate(preview_frames, 1):
            scene.frame_set(fr)
            scene.render.filepath = str(out_dir / f"prev_{idx:02d}_f{fr:04d}.jpg")
            bpy.ops.render.render(write_still=True)
        print("  ✓ Preview keyframes complete!", flush=True)
    else:
        print(f"  Rendering full 2.5D Washi sequence 1..{scene.frame_end} ({args.samples} samples)...", flush=True)
        scene.render.filepath = str(out_dir / "f_")
        bpy.ops.render.render(animation=True)
        print("  ✓ Full 2.5D Washi Cycles render complete!", flush=True)


if __name__ == "__main__":
    main()
