"""
Headless Blender 5.x Mantaflow decoction pour & splash generator for SEMB.
Outputs 72 transparent RGBA 1080x1080 PNG frames into tmp/pour-png/.

Usage:
  /home/crystal/.local/bin/blender --background --python scripts/render_semb_pour.py
"""
import os
import shutil
import bpy
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GLB_PATH = os.path.join(ROOT, "public", "models", "semb-no-1.glb")
OUT_DIR = os.path.join(ROOT, "tmp", "pour-png")
CACHE_DIR = os.path.join(ROOT, "tmp", "pour-cache")

FRAME_START = 1
FRAME_END = 72
INFLOW_OFF_FRAME = 43


def reset_dirs():
    for d in (OUT_DIR, CACHE_DIR):
        if os.path.exists(d):
            shutil.rmtree(d)
        os.makedirs(d, exist_ok=True)


def get_world_bounds(obj):
    corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    mn = Vector((min(v.x for v in corners), min(v.y for v in corners), min(v.z for v in corners)))
    mx = Vector((max(v.x for v in corners), max(v.y for v in corners), max(v.z for v in corners)))
    return mn, mx, (mn + mx) * 0.5


def build_espresso_material():
    mat = bpy.data.materials.new(name="Espresso_Decoction")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")

    # Glossy dark South Indian filter coffee decoction (#1E0D06)
    bsdf.inputs["Base Color"].default_value = (0.013, 0.004, 0.001, 1.0)
    if "Roughness" in bsdf.inputs:
        bsdf.inputs["Roughness"].default_value = 0.08
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = 1.34
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.65
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.85
    if "Coat Roughness" in bsdf.inputs:
        bsdf.inputs["Coat Roughness"].default_value = 0.05
    if "Coat Tint" in bsdf.inputs:
        bsdf.inputs["Coat Tint"].default_value = (0.62, 0.36, 0.14, 1.0)
    if "Transmission Weight" in bsdf.inputs:
        bsdf.inputs["Transmission Weight"].default_value = 0.12
    return mat


def configure_cycles(scene):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"

    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for dev_type in ("OPTIX", "CUDA"):
            try:
                prefs.compute_device_type = dev_type
                prefs.get_devices()
                enabled = False
                for d in prefs.devices:
                    if d.type == dev_type:
                        d.use = True
                        enabled = True
                    else:
                        d.use = False
                if enabled:
                    scene.cycles.device = "GPU"
                    print(f"[Cycles] Using GPU backend: {dev_type}")
                    break
            except Exception:
                continue
    except Exception as exc:
        print(f"[Cycles] GPU setup skipped, using CPU: {exc}")

    scene.cycles.samples = 32
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 4

    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.color_depth = "8"
    scene.render.filepath = os.path.join(OUT_DIR, "frame_")

    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0.25


def main():
    reset_dirs()
    bpy.ops.wm.read_factory_settings(use_empty=True)

    scene = bpy.context.scene
    scene.frame_start = FRAME_START
    scene.frame_end = FRAME_END
    scene.render.fps = 24

    # 1. Import GLB for exact spatial alignment
    if not os.path.exists(GLB_PATH):
        raise FileNotFoundError(f"GLB not found at {GLB_PATH}")
    bpy.ops.import_scene.gltf(filepath=GLB_PATH)

    tumbler = bpy.data.objects.get("Tumbler")
    crema = bpy.data.objects.get("Coffee_Crema")
    if not tumbler or not crema:
        raise RuntimeError("Required Tumbler or Coffee_Crema mesh missing in GLB")

    _, t_max, t_center = get_world_bounds(tumbler)
    _, _, c_center = get_world_bounds(crema)

    # Stream center aligned vertically above Tumbler / Coffee_Crema
    pour_x = t_center.x
    pour_y = t_center.y
    crema_z = c_center.z
    rim_z = t_max.z
    spout_z = rim_z + 0.135  # 13.5 cm drop from brewer bottom lip into tumbler

    # Hide all imported meshes from the liquid render pass; keep Tumbler/Crema as colliders
    for obj in list(bpy.data.objects):
        if obj.type == "MESH":
            obj.hide_render = True
            obj.hide_viewport = False

    # Build a clean invisible inner splash cup matching the Tumbler interior & crema meniscus
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=36,
        radius=0.0275,
        depth=0.045,
        end_fill_type="NGON",
        location=(pour_x, pour_y, crema_z + 0.012),
    )
    collider = bpy.context.active_object
    collider.name = "Pour_Collider_Cup"
    # Remove top cap so the falling liquid enters the cup freely
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="DESELECT")
    bpy.ops.object.mode_set(mode="OBJECT")
    top_poly = max(collider.data.polygons, key=lambda p: p.center.z)
    top_poly.select = True
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.delete(type="FACE")
    bpy.ops.object.mode_set(mode="OBJECT")

    # Add Solidify so Mantaflow sees thick collision walls
    sol = collider.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.006
    sol.offset = 1.0
    bpy.ops.object.modifier_apply(modifier=sol.name)

    c_mod = collider.modifiers.new(name="FluidEffector", type="FLUID")
    c_mod.fluid_type = "EFFECTOR"
    c_mod.effector_settings.effector_type = "COLLISION"
    c_mod.effector_settings.surface_distance = 0.001
    collider.hide_render = True

    # 2. Mantaflow Liquid Domain tightly wrapping spout → inside tumbler rim
    domain_center_z = (crema_z - 0.018 + spout_z + 0.026) * 0.5
    domain_height = (spout_z + 0.026) - (crema_z - 0.018)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(pour_x, pour_y, domain_center_z))
    domain = bpy.context.active_object
    domain.name = "Pour_Domain"
    domain.scale = (0.112, 0.112, domain_height)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    d_mod = domain.modifiers.new(name="FluidDomain", type="FLUID")
    d_mod.fluid_type = "DOMAIN"
    ds = d_mod.domain_settings
    ds.domain_type = "LIQUID"
    ds.resolution_max = 96
    ds.use_adaptive_domain = False
    ds.use_mesh = True
    ds.mesh_scale = 2
    ds.mesh_particle_radius = 1.8
    ds.use_diffusion = False
    ds.use_flip_particles = True
    ds.cache_directory = CACHE_DIR
    ds.cache_type = "ALL"
    ds.cache_frame_start = FRAME_START
    ds.cache_frame_end = FRAME_END
    ds.cache_mesh_format = "BOBJECT"
    ds.time_scale = 1.0
    ds.use_collision_border_front = False
    ds.use_collision_border_back = False
    ds.use_collision_border_left = False
    ds.use_collision_border_right = False
    ds.use_collision_border_top = False
    ds.use_collision_border_bottom = True

    espresso_mat = build_espresso_material()
    domain.data.materials.append(espresso_mat)

    # 3. Circular Inflow emitter tucked inside brewer spout (ON frames 1-42, OFF 43-72)
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=20,
        ring_count=12,
        radius=0.008,
        location=(pour_x, pour_y, spout_z),
    )
    inflow = bpy.context.active_object
    inflow.name = "Pour_Inflow"
    inflow.hide_render = True

    i_mod = inflow.modifiers.new(name="FluidFlow", type="FLUID")
    i_mod.fluid_type = "FLOW"
    fs = i_mod.flow_settings
    fs.flow_type = "LIQUID"
    fs.flow_behavior = "INFLOW"
    fs.use_initial_velocity = True
    fs.velocity_normal = 0.0
    fs.velocity_coord = (0.0, 0.0, -0.58)
    fs.use_inflow = True

    # Animate inflow ON (1-42) and OFF (43-72)
    scene.frame_set(FRAME_START)
    fs.use_inflow = True
    fs.keyframe_insert(data_path="use_inflow", frame=FRAME_START)
    fs.keyframe_insert(data_path="use_inflow", frame=INFLOW_OFF_FRAME - 1)
    fs.use_inflow = False
    fs.keyframe_insert(data_path="use_inflow", frame=INFLOW_OFF_FRAME)
    fs.keyframe_insert(data_path="use_inflow", frame=FRAME_END)

    # 4. Hero-matched lighting (warm upper-left key + subtle warm bounce + crisp rim)
    bpy.ops.object.light_add(type="AREA", location=(pour_x - 0.36, pour_y - 0.28, domain_center_z + 0.30))
    key = bpy.context.active_object
    key.data.energy = 14.0
    key.data.color = (1.0, 0.894, 0.741)  # #FFE4BD
    key.data.size = 0.38
    direction = Vector((pour_x, pour_y, domain_center_z)) - key.location
    key.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    bpy.ops.object.light_add(type="AREA", location=(pour_x + 0.28, pour_y + 0.16, domain_center_z + 0.12))
    rim = bpy.context.active_object
    rim.data.energy = 7.0
    rim.data.color = (1.0, 0.83, 0.58)
    rim.data.size = 0.22
    direction_r = Vector((pour_x, pour_y, domain_center_z)) - rim.location
    rim.rotation_euler = direction_r.to_track_quat("-Z", "Y").to_euler()

    # Low warm world bounce so dark espresso edges stay legible without washing highlights
    world = bpy.data.worlds.new("Pour_World")
    scene.world = world
    world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.12, 0.085, 0.055, 1.0)
    bg.inputs["Strength"].default_value = 0.45

    # 5. Front-elevated product camera centered tightly on the falling stream & splash
    bpy.ops.object.camera_add(location=(pour_x, pour_y - 0.42, domain_center_z + 0.04))
    cam = bpy.context.active_object
    cam.data.lens = 58
    cam_dir = Vector((pour_x, pour_y, domain_center_z - 0.005)) - cam.location
    cam.rotation_euler = cam_dir.to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    configure_cycles(scene)

    # 6. Bake Mantaflow liquid simulation & mesh
    print("[Mantaflow] Baking liquid domain (resolution=96, frames 1-72)...")
    bpy.ops.object.select_all(action="DESELECT")
    domain.select_set(True)
    bpy.context.view_layer.objects.active = domain
    bpy.ops.fluid.bake_all()
    print("[Mantaflow] Bake complete.")

    # 7. Render all 72 transparent RGBA frames
    print("[Cycles] Rendering frames 1-72 to", OUT_DIR)
    bpy.ops.render.render(animation=True)
    print("[Cycles] Done rendering all 72 frames.")


if __name__ == "__main__":
    main()
