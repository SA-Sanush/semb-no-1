"""
build_semb.py — Build the Semb No. 1 5-part spun-brass brewer studio scene in Blender 5.x.

Produces:
  - blender/semb_studio.blend (7 clean collections, Cycles + OIDN, film_transparent=True)
  - 3 Phase A preview PNGs in blender/previews/ when run with --previews

Compatible with Blender 5.1.1 (probes OPTIX -> CUDA -> CPU and AgX -> Standard safely).
"""

import math
import os
import sys
import time
import bpy
import bmesh
from mathutils import Vector

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
BLENDER_DIR = os.path.join(ROOT_DIR, "blender")
PREVIEW_DIR = os.path.join(BLENDER_DIR, "previews")
BLEND_PATH = os.path.join(BLENDER_DIR, "semb_studio.blend")

os.makedirs(PREVIEW_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def ensure_collection(name, parent=None):
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_to_collection(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def set_smooth_shading(obj):
    if obj.type != "MESH":
        return
    mesh = obj.data
    n = len(mesh.polygons)
    if n > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * n)
    mesh.update()


def create_lathe_mesh(name, profile_rz, segments=96, col=None, outer_mat=None, inner_mat=None, inner_split_idx=None):
    """
    Create a clean manifold revolved mesh from a closed list of (radius, z) tuples.
    Assigns inner_mat to faces starting from inner_split_idx if provided.
    """
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        ring = []
        if r <= 1e-6:
            v = bm.verts.new((0.0, 0.0, z))
            ring.append(v)
        else:
            for i in range(segments):
                ang = (2.0 * math.pi * i) / segments
                ring.append(bm.verts.new((r * math.cos(ang), r * math.sin(ang), z)))
        rings.append(ring)

    bm.verts.ensure_lookup_table()
    num_rings = len(rings)

    for idx in range(num_rings):
        r1 = rings[idx]
        r2 = rings[(idx + 1) % num_rings]
        if len(r1) == 1 and len(r2) == 1:
            continue
        is_inner = inner_split_idx is not None and idx >= inner_split_idx
        mat_idx = 1 if (inner_mat is not None and is_inner) else 0
        if len(r1) == 1:
            center = r1[0]
            for i in range(segments):
                f = bm.faces.new((center, r2[(i + 1) % segments], r2[i]))
                f.material_index = mat_idx
        elif len(r2) == 1:
            center = r2[0]
            for i in range(segments):
                f = bm.faces.new((r1[i], r1[(i + 1) % segments], center))
                f.material_index = mat_idx
        else:
            for i in range(segments):
                ni = (i + 1) % segments
                f = bm.faces.new((r1[i], r1[ni], r2[ni], r2[i]))
                f.material_index = mat_idx

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    if outer_mat:
        obj.data.materials.append(outer_mat)
    if inner_mat:
        obj.data.materials.append(inner_mat)
    if col:
        link_to_collection(obj, col)
    else:
        bpy.context.scene.collection.objects.link(obj)
    set_smooth_shading(obj)
    return obj


def build_materials():
    mats = {}

    # 1. Procedural Anisotropic Brushed Spun Brass
    m_brass = bpy.data.materials.new("Mat_Brushed_Brass")
    m_brass.use_nodes = True
    nt = m_brass.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (12.0, 12.0, 220.0)  # Horizontal lathe brush streaks
    noise_streak = nt.nodes.new("ShaderNodeTexNoise")
    noise_streak.inputs["Scale"].default_value = 35.0
    noise_streak.inputs["Detail"].default_value = 8.0
    noise_streak.inputs["Roughness"].default_value = 0.65

    ramp_rough = nt.nodes.new("ShaderNodeValToRGB")
    ramp_rough.color_ramp.elements[0].position = 0.25
    ramp_rough.color_ramp.elements[0].color = (0.17, 0.17, 0.17, 1.0)
    ramp_rough.color_ramp.elements[1].position = 0.78
    ramp_rough.color_ramp.elements[1].color = (0.31, 0.31, 0.31, 1.0)

    ramp_col = nt.nodes.new("ShaderNodeValToRGB")
    ramp_col.color_ramp.elements[0].position = 0.2
    ramp_col.color_ramp.elements[0].color = (0.50, 0.33, 0.11, 1.0)
    ramp_col.color_ramp.elements[1].position = 0.82
    ramp_col.color_ramp.elements[1].color = (0.76, 0.54, 0.22, 1.0)

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.04
    bump.inputs["Distance"].default_value = 0.0004

    bsdf.inputs["Metallic"].default_value = 1.0
    if "Anisotropic" in bsdf.inputs:
        bsdf.inputs["Anisotropic"].default_value = 0.55
    if "Anisotropic Rotation" in bsdf.inputs:
        bsdf.inputs["Anisotropic Rotation"].default_value = 0.25

    nt.links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], noise_streak.inputs["Vector"])
    nt.links.new(noise_streak.outputs["Fac"], ramp_rough.inputs["Fac"])
    nt.links.new(noise_streak.outputs["Fac"], ramp_col.inputs["Fac"])
    nt.links.new(noise_streak.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(ramp_col.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(ramp_rough.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mats["brass"] = m_brass

    # 2. Matte Pewter / Hand-Tinned Kalai Interior
    m_tin = bpy.data.materials.new("Mat_Kalai_Tin")
    m_tin.use_nodes = True
    nt = m_tin.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 90.0
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.58

    ramp_r = nt.nodes.new("ShaderNodeValToRGB")
    ramp_r.color_ramp.elements[0].position = 0.3
    ramp_r.color_ramp.elements[0].color = (0.34, 0.34, 0.34, 1.0)
    ramp_r.color_ramp.elements[1].position = 0.78
    ramp_r.color_ramp.elements[1].color = (0.48, 0.48, 0.48, 1.0)

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.0005

    bsdf.inputs["Base Color"].default_value = (0.64, 0.68, 0.66, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.88
    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp_r.inputs["Fac"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(ramp_r.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mats["tin"] = m_tin

    # 3. Perforated Press / Drip Plate Shader (lightweight dot grid via Voronoi bump + darkening)
    m_perf = bpy.data.materials.new("Mat_Perforated_Plate")
    m_perf.use_nodes = True
    nt = m_perf.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.inputs["Scale"].default_value = 260.0
    vor.inputs["Randomness"].default_value = 0.0  # Clean drilled grid
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = (0.04, 0.05, 0.045, 1.0)
    ramp.color_ramp.elements[1].position = 0.24
    ramp.color_ramp.elements[1].color = (0.72, 0.74, 0.72, 1.0)

    bump_ramp = nt.nodes.new("ShaderNodeValToRGB")
    bump_ramp.color_ramp.elements[0].position = 0.16
    bump_ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    bump_ramp.color_ramp.elements[1].position = 0.26
    bump_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.65
    bump.inputs["Distance"].default_value = 0.0012

    bsdf.inputs["Metallic"].default_value = 0.85
    bsdf.inputs["Roughness"].default_value = 0.34
    nt.links.new(tex_coord.outputs["Object"], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], ramp.inputs["Fac"])
    nt.links.new(vor.outputs["Distance"], bump_ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bump_ramp.outputs["Color"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    mats["perforated"] = m_perf

    # 4. Matte Dark Charcoal Silicone Anti-Wobble Base Ring (catches Rim light on Soft-Dark)
    m_sil = bpy.data.materials.new("Mat_Silicone_Ring")
    m_sil.use_nodes = True
    nt = m_sil.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.014, 0.019, 0.017, 1.0)
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.58
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.42
    mats["silicone"] = m_sil

    return mats


def create_area_light(name, location, target, energy, size, size_y=None, color=(1.0, 1.0, 1.0), col=None):
    data = bpy.data.lights.new(name=name, type="AREA")
    data.energy = energy
    data.color = color
    if size_y is not None:
        data.shape = "RECTANGLE"
        data.size = size
        data.size_y = size_y
    else:
        data.shape = "SQUARE"
        data.size = size
    obj = bpy.data.objects.new(name=name, object_data=data)
    obj.location = location
    direction = Vector(target) - Vector(location)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    if col:
        link_to_collection(obj, col)
    else:
        bpy.context.scene.collection.objects.link(obj)
    return obj


def create_camera(name, location, target, lens=85.0, col=None):
    data = bpy.data.cameras.new(name=name)
    data.lens = lens
    data.clip_start = 0.005
    data.clip_end = 10.0
    obj = bpy.data.objects.new(name=name, object_data=data)
    obj.location = location
    direction = Vector(target) - Vector(location)
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    if col:
        link_to_collection(obj, col)
    else:
        bpy.context.scene.collection.objects.link(obj)
    return obj


def configure_cycles(scene, samples=32, res_x=960, res_y=960):
    scene.render.engine = "CYCLES"
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.film_transparent = True

    # Detect best compute device safely (Blender 5.1.1 Linux supports CUDA/HIP/NONE)
    prefs = bpy.context.preferences.addons.get("cycles")
    chosen = "CPU"
    if prefs:
        cprefs = prefs.preferences
        for dt in ("OPTIX", "CUDA"):
            try:
                cprefs.compute_device_type = dt
                cprefs.get_devices()
                gpu_devs = [d for d in cprefs.devices if d.type == dt]
                if gpu_devs:
                    for d in cprefs.devices:
                        d.use = (d.type == dt)
                    chosen = dt
                    break
            except Exception:
                continue
    if chosen in ("OPTIX", "CUDA"):
        scene.cycles.device = "GPU"
    else:
        scene.cycles.device = "CPU"

    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 3
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 4

    # Color management: AgX if available, else Standard
    for vt in ("AgX", "Standard"):
        try:
            scene.view_settings.view_transform = vt
            break
        except Exception:
            continue
    try:
        scene.view_settings.look = "None"
    except Exception:
        pass
    scene.view_settings.exposure = 0.0

    # Neutral studio world so metallic brass reflects sculpted clean softboxes
    world = bpy.data.worlds.new("SEMB_Studio_World")
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.88, 0.90, 0.89, 1.0)
        bg.inputs["Strength"].default_value = 0.36
    scene.world = world

    print(f"Cycles configured: device={scene.cycles.device} ({chosen}), view_transform={scene.view_settings.view_transform}, samples={samples}")
    return chosen


def keyframe_z(obj, z0, z59, frame_start=0, frame_end=59):
    obj.location = (0.0, 0.0, z0)
    obj.keyframe_insert(data_path="location", index=2, frame=frame_start)
    obj.location = (0.0, 0.0, z59)
    obj.keyframe_insert(data_path="location", index=2, frame=frame_end)
    # Smooth ease in/out interpolation (Blender 5.x action API safe)
    if obj.animation_data and obj.animation_data.action:
        act = obj.animation_data.action
        fcurves = getattr(act, "fcurves", None)
        if fcurves is not None:
            for fc in fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "BEZIER"
                    kp.easing = "AUTO"


def build_scene():
    clear_scene()
    scene = bpy.context.scene
    scene.frame_start = 0
    scene.frame_end = 59
    scene.frame_set(0)

    c_lid = ensure_collection("01_Lid")
    c_plunger = ensure_collection("02_Plunger")
    c_upper = ensure_collection("03_Upper_Chamber")
    c_lower = ensure_collection("04_Lower_Chamber")
    c_base = ensure_collection("05_Base_Ring")
    c_lights = ensure_collection("06_Lighting")
    c_lights_hi = ensure_collection("HighKey_Rig", c_lights)
    c_lights_ch = ensure_collection("Chiaroscuro_Rig", c_lights)
    c_cams = ensure_collection("07_Cameras")

    mats = build_materials()

    # 1. Base Ring (matte dark charcoal silicone, Z = 0.000..0.008)
    base_profile = [
        (0.0365, 0.0012),
        (0.0380, 0.0000),
        (0.0432, 0.0000),
        (0.0448, 0.0015),
        (0.0450, 0.0068),
        (0.0438, 0.0082),
        (0.0410, 0.0082),
        (0.0402, 0.0066),
        (0.0372, 0.0066),
        (0.0365, 0.0052),
    ]
    base_ring = create_lathe_mesh("base_ring", base_profile, col=c_base, outer_mat=mats["silicone"])

    # 2. Lower Chamber (decoction vessel, Z = 0.006..0.088, 1.4mm wall, brass out / tin in)
    lower_profile = [
        (0.0000, 0.0060),
        (0.0412, 0.0060),
        (0.0428, 0.0082),
        (0.0435, 0.0480),
        (0.0442, 0.0825),
        (0.0452, 0.0848),
        (0.0450, 0.0875),
        (0.0432, 0.0882),
        (0.0420, 0.0872),  # <-- inner split idx = 8
        (0.0414, 0.0820),
        (0.0408, 0.0480),
        (0.0398, 0.0092),
        (0.0384, 0.0076),
        (0.0000, 0.0076),
    ]
    lower_chamber = create_lathe_mesh(
        "lower_chamber", lower_profile, col=c_lower,
        outer_mat=mats["brass"], inner_mat=mats["tin"], inner_split_idx=8
    )

    # 3. Upper Chamber (1.4mm spun brass wall, Z = 0.084..0.152, flared rolled rim)
    upper_profile = [
        (0.0000, 0.0840),
        (0.0410, 0.0840),
        (0.0422, 0.0860),
        (0.0432, 0.1200),
        (0.0446, 0.1460),
        (0.0462, 0.1495),
        (0.0460, 0.1518),
        (0.0440, 0.1522),
        (0.0428, 0.1505),  # <-- inner split idx = 8
        (0.0418, 0.1460),
        (0.0406, 0.1200),
        (0.0398, 0.0865),
        (0.0388, 0.0856),
        (0.0000, 0.0856),
    ]
    upper_chamber = create_lathe_mesh(
        "upper_chamber", upper_profile, col=c_upper,
        outer_mat=mats["brass"], inner_mat=mats["tin"], inner_split_idx=8
    )

    # Thin drip plate disc at bottom of upper chamber (perforated shader)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.0392, depth=0.0014, location=(0.0, 0.0, 0.0864))
    drip_disc = bpy.context.active_object
    drip_disc.name = "upper_drip_plate"
    drip_disc.data.materials.append(mats["perforated"])
    link_to_collection(drip_disc, c_upper)
    drip_disc.parent = upper_chamber
    set_smooth_shading(drip_disc)

    # 4. Plunger (stem + press disc with perforated dot pattern)
    plunger_profile = [
        (0.0000, 0.0940),
        (0.0382, 0.0940),
        (0.0388, 0.0952),
        (0.0382, 0.0966),
        (0.0040, 0.0966),
        (0.0036, 0.1320),
        (0.0072, 0.1335),
        (0.0078, 0.1380),
        (0.0068, 0.1398),
        (0.0000, 0.1404),
    ]
    plunger = create_lathe_mesh("plunger", plunger_profile, col=c_plunger, outer_mat=mats["brass"])
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.0365, depth=0.0010, location=(0.0, 0.0, 0.0968))
    p_disc = bpy.context.active_object
    p_disc.name = "plunger_press_disc"
    p_disc.data.materials.append(mats["perforated"])
    link_to_collection(p_disc, c_plunger)
    p_disc.parent = plunger
    set_smooth_shading(p_disc)

    # 5. Lid (turned brass lid with steam-retention lip + stepped finial knob, top ~0.172m)
    lid_profile = [
        (0.0000, 0.1490),
        (0.0414, 0.1490),
        (0.0422, 0.1502),
        (0.0422, 0.1528),
        (0.0468, 0.1528),
        (0.0472, 0.1544),
        (0.0462, 0.1560),
        (0.0410, 0.1574),
        (0.0110, 0.1586),
        (0.0095, 0.1604),
        (0.0052, 0.1610),
        (0.0052, 0.1642),
        (0.0096, 0.1656),
        (0.0102, 0.1690),
        (0.0086, 0.1714),
        (0.0000, 0.1722),
    ]
    lid = create_lathe_mesh("lid", lid_profile, col=c_lid, outer_mat=mats["brass"])

    # Animate smooth eased linear Z-axis separation (frame 0 assembled -> frame 59 exploded)
    # Target clearances: +13.8 mm, +23.8 mm, +24.0 mm, +24.0 mm (span ~313.8 mm)
    keyframe_z(base_ring, 0.000, -0.0240)
    keyframe_z(lower_chamber, 0.000, -0.0080)
    keyframe_z(upper_chamber, 0.000, 0.0200)
    keyframe_z(plunger, 0.000, 0.1022)
    keyframe_z(lid, 0.000, 0.1176)

    # Lighting Rig 1: High-Key Studio (lighting.mp4: High key, Soft/Window light, Rim light, Bounce light)
    create_area_light("Key_SoftWindow", (-0.36, -0.34, 0.28), (0.0, 0.0, 0.10), energy=14.0, size=0.45, size_y=0.55, color=(1.0, 0.97, 0.93), col=c_lights_hi)
    create_area_light("Rim_Strip", (0.34, 0.26, 0.18), (0.0, 0.0, 0.11), energy=11.0, size=0.07, size_y=0.52, color=(0.94, 0.97, 1.0), col=c_lights_hi)
    create_area_light("Bounce_Fill", (0.38, -0.28, 0.12), (0.0, 0.0, 0.09), energy=4.5, size=0.50, size_y=0.45, color=(0.98, 0.99, 0.98), col=c_lights_hi)
    create_area_light("Top_HighKey", (0.0, -0.08, 0.56), (0.0, 0.0, 0.12), energy=9.0, size=0.60, color=(1.0, 1.0, 0.99), col=c_lights_hi)

    # Lighting Rig 2: Chiaroscuro (hidden by default; toggled ONLY for feat-cross-section)
    create_area_light("Chiaro_SideKey", (-0.30, -0.14, 0.20), (0.0, 0.0, 0.09), energy=16.0, size=0.14, size_y=0.36, color=(1.0, 0.95, 0.88), col=c_lights_ch)
    create_area_light("Chiaro_EdgeRim", (0.28, 0.24, 0.14), (0.0, 0.0, 0.09), energy=10.0, size=0.04, size_y=0.40, color=(0.92, 0.96, 1.0), col=c_lights_ch)
    c_lights_ch.hide_render = True
    c_lights_ch.hide_viewport = True

    # Cameras
    cam_seq = create_camera("Cam_Sequence", (0.0, -0.88, 0.23), (0.0, 0.0, 0.1329), lens=76.0, col=c_cams)
    create_camera("Cam_Hero_Assembled", (0.22, -0.52, 0.19), (0.0, 0.0, 0.086), lens=82.0, col=c_cams)
    create_camera("Cam_Thumb_Plunger", (0.14, -0.22, 0.29), (0.0, 0.0, 0.213), lens=75.0, col=c_cams)
    create_camera("Cam_Thumb_Filter_Base", (0.0, -0.09, 0.29), (0.0, 0.0, 0.105), lens=72.0, col=c_cams)
    create_camera("Cam_Thumb_Tin_Interior", (0.12, -0.21, 0.22), (0.0, 0.0, 0.070), lens=70.0, col=c_cams)

    create_camera("Cam_Feat_Lid", (0.16, -0.26, 0.31), (0.0, 0.0, 0.278), lens=80.0, col=c_cams)
    create_camera("Cam_Feat_Plunger", (0.16, -0.25, 0.27), (0.0, 0.0, 0.218), lens=80.0, col=c_cams)
    create_camera("Cam_Feat_Upper", (0.18, -0.28, 0.16), (0.0, 0.0, 0.138), lens=80.0, col=c_cams)
    create_camera("Cam_Feat_Lower", (0.18, -0.28, 0.09), (0.0, 0.0, 0.040), lens=80.0, col=c_cams)
    create_camera("Cam_Feat_Base", (0.14, -0.22, 0.01), (0.0, 0.0, -0.018), lens=80.0, col=c_cams)
    create_camera("Cam_Feat_Cross_Section", (0.15, -0.20, 0.20), (0.0, 0.0, 0.070), lens=76.0, col=c_cams)

    scene.camera = cam_seq
    configure_cycles(scene, samples=32, res_x=960, res_y=960)

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print(f"Saved {BLEND_PATH}")


def report_frame59_clearance(scene):
    scene.frame_set(59)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    part_names = ["base_ring", "lower_chamber", "upper_chamber", "plunger", "lid"]
    ranges = []
    print("=== FRAME 59 WORLD Z BOUNDING-BOX CLEARANCE ===")
    for name in part_names:
        obj = bpy.data.objects[name]
        ev = obj.evaluated_get(depsgraph)
        zs = [(ev.matrix_world @ Vector(corner)).z for corner in ev.bound_box]
        zmin, zmax = min(zs), max(zs)
        ranges.append((name, zmin, zmax))
        print(f"  {name:15s}: z_min={zmin:+.4f} m  z_max={zmax:+.4f} m  (h={(zmax-zmin)*1000:.1f} mm)")
    for i in range(len(ranges) - 1):
        n1, _, max1 = ranges[i]
        n2, min2, _ = ranges[i + 1]
        gap_mm = (min2 - max1) * 1000.0
        status = "CLEAR" if gap_mm > 0 else "OVERLAP"
        print(f"  gap {n1} -> {n2}: {gap_mm:+.1f} mm [{status}]")


def render_previews():
    scene = bpy.context.scene
    c_lights_hi = bpy.data.collections.get("HighKey_Rig")
    c_lights_ch = bpy.data.collections.get("Chiaroscuro_Rig")

    report_frame59_clearance(scene)

    jobs = [
        ("frame_00_preview.png", 0, "Cam_Sequence", False, 960, 32),
        ("hero-assembled_preview.png", 0, "Cam_Hero_Assembled", False, 960, 32),
        ("frame_59_preview.png", 59, "Cam_Sequence", False, 960, 32),
        ("feat-cross-section_preview.png", 59, "Cam_Feat_Cross_Section", True, 960, 36),
    ]

    for fname, frame_num, cam_name, use_chiaro, res, samples in jobs:
        scene.frame_set(frame_num)
        scene.camera = bpy.data.objects[cam_name]
        scene.render.resolution_x = res
        scene.render.resolution_y = res
        scene.cycles.samples = samples
        if c_lights_hi and c_lights_ch:
            c_lights_hi.hide_render = use_chiaro
            c_lights_ch.hide_render = not use_chiaro
        out_path = os.path.join(PREVIEW_DIR, fname)
        scene.render.filepath = out_path
        t0 = time.time()
        bpy.ops.render.render(write_still=True)
        dt = time.time() - t0
        sz = os.path.getsize(out_path) / 1024.0
        rig = "Chiaroscuro_Rig" if use_chiaro else "HighKey_Rig"
        print(f"PREVIEW {fname}: {dt:.2f}s | {sz:.1f} kB | frame={frame_num} | cam={cam_name} | rig={rig}")

    # Restore default state & save
    scene.frame_set(0)
    scene.camera = bpy.data.objects["Cam_Sequence"]
    if c_lights_hi and c_lights_ch:
        c_lights_hi.hide_render = False
        c_lights_ch.hide_render = True
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)


if __name__ == "__main__":
    build_scene()
    if "--previews" in sys.argv:
        render_previews()
