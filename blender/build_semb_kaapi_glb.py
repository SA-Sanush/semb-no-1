"""
build_semb_kaapi_glb.py — High-segment, smooth-domed Semb Kaapi ("Semb No. 1") assembly
built in Blender 5.1.1 (Standard view transform) and exported to public/models/semb-no-1.glb.
Zero read_factory_settings() so it runs safely over live Blender MCP.
"""

import math
import os
import bpy
import bmesh
from mathutils import Vector

ROOT_DIR = "/home/crystal/Desktop/NEW"
BLEND_PATH = os.path.join(ROOT_DIR, "blender", "semb_studio.blend")
GLB_PATH = os.path.join(ROOT_DIR, "public", "models", "semb-no-1.glb")

os.makedirs(os.path.dirname(BLEND_PATH), exist_ok=True)
os.makedirs(os.path.dirname(GLB_PATH), exist_ok=True)


def clear_scene_safe():
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for datablock in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.images):
        for item in list(datablock):
            if item.users == 0:
                datablock.remove(item)


def hex_to_linear(hex_str):
    h = hex_str.lstrip("#")
    vals = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    out = []
    for c in vals:
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)


def make_materials():
    mats = {}

    # Warm rich spun brass (#B88A3B, less lemon-yellow), satin roughness 0.30
    m_brass = bpy.data.materials.new("Mat_Spun_Brass")
    m_brass.use_nodes = True
    bsdf = m_brass.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear("#B88A3B")
    bsdf.inputs["Metallic"].default_value = 0.94
    bsdf.inputs["Roughness"].default_value = 0.30
    mats["brass"] = m_brass

    # Hand-Tinned Kalai interior
    m_kalai = bpy.data.materials.new("Mat_Kalai_Tin")
    m_kalai.use_nodes = True
    bsdf = m_kalai.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear("#CFCBC2")
    bsdf.inputs["Metallic"].default_value = 0.92
    bsdf.inputs["Roughness"].default_value = 0.34
    mats["kalai"] = m_kalai

    # Matte Charcoal Silicone Base Ring
    m_sil = bpy.data.materials.new("Mat_Silicone_Charcoal")
    m_sil.use_nodes = True
    bsdf = m_sil.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear("#1C1A18")
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.85
    mats["silicone"] = m_sil

    # Frothy Coffee Crema base
    m_crema = bpy.data.materials.new("Mat_Coffee_Crema")
    m_crema.use_nodes = True
    bsdf = m_crema.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear("#B87A3D")
    bsdf.inputs["Metallic"].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = 0.40
    mats["crema"] = m_crema

    return mats


def set_smooth(obj):
    mesh = obj.data
    n = len(mesh.polygons)
    if n > 0:
        mesh.polygons.foreach_set("use_smooth", [True] * n)
    mesh.update()


def create_lathe(name, profile_rz, segments=96, col=None, mat0=None, mat1=None, split_idx=None, location=(0.0, 0.0, 0.0)):
    """
    Smooth revolved lathe mesh with zero mid-wall sharp breaks (eliminates horizontal faceted bands).
    """
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        if r <= 1e-6:
            rings.append([bm.verts.new((0.0, 0.0, z))])
        else:
            ring = []
            for i in range(segments):
                a = 2.0 * math.pi * i / segments
                ring.append(bm.verts.new((r * math.cos(a), r * math.sin(a), z)))
            rings.append(ring)

    bm.verts.ensure_lookup_table()
    num = len(rings)
    for idx in range(num):
        r1 = rings[idx]
        r2 = rings[(idx + 1) % num]
        if len(r1) == 1 and len(r2) == 1:
            continue
        is_inner = split_idx is not None and idx >= split_idx
        mi = 1 if (mat1 is not None and is_inner) else 0
        if len(r1) == 1:
            c = r1[0]
            for i in range(segments):
                f = bm.faces.new((c, r2[(i + 1) % segments], r2[i]))
                f.material_index = mi
        elif len(r2) == 1:
            c = r2[0]
            for i in range(segments):
                f = bm.faces.new((r1[i], r1[(i + 1) % segments], c))
                f.material_index = mi
        else:
            for i in range(segments):
                ni = (i + 1) % segments
                f = bm.faces.new((r1[i], r1[ni], r2[ni], r2[i]))
                f.material_index = mi

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    if mat0:
        obj.data.materials.append(mat0)
    if mat1:
        obj.data.materials.append(mat1)
    (col or bpy.context.scene.collection).objects.link(obj)
    set_smooth(obj)

    # Apply weighted normals modifier where supported for silky spun-metal reflections
    try:
        mod = obj.modifiers.new("WeightedNormal", type="WEIGHTED_NORMAL")
        mod.keep_sharp = False
    except Exception:
        pass

    return obj


def build_and_export():
    clear_scene_safe()
    scene = bpy.context.scene

    try:
        scene.view_settings.view_transform = "Standard"
    except Exception:
        pass

    col_brewer = bpy.data.collections.new("Semb_Kaapi_Assembly")
    scene.collection.children.link(col_brewer)
    col_studio = bpy.data.collections.new("Studio_Lights")
    scene.collection.children.link(col_studio)

    mats = make_materials()

    # 1. Base_Ring (beveled matte dark charcoal silicone)
    base_profile = [
        (0.0308, 0.0016),
        (0.0324, 0.0000),
        (0.0368, 0.0000),
        (0.0384, 0.0018),
        (0.0386, 0.0102),
        (0.0372, 0.0120),
        (0.0332, 0.0120),
        (0.0316, 0.0102),
        (0.0308, 0.0080),
    ]
    create_lathe("Base_Ring", base_profile, col=col_brewer, mat0=mats["silicone"])

    # 2. Lower_Chamber — smooth continuous taper, beveled rolled rim (NO mid-wall faceted breaks)
    lower_profile = [
        (0.0000, 0.0105),
        (0.0342, 0.0105),
        (0.0358, 0.0128),
        (0.0362, 0.0300),
        (0.0366, 0.0520),
        (0.0370, 0.0740),
        (0.0374, 0.0905),
        (0.0382, 0.0932),
        (0.0380, 0.0952),
        (0.0366, 0.0956),
        (0.0352, 0.0942),  # inner kalai split = 10
        (0.0346, 0.0740),
        (0.0341, 0.0520),
        (0.0336, 0.0145),
        (0.0322, 0.0120),
        (0.0000, 0.0120),
    ]
    create_lathe("Lower_Chamber", lower_profile, col=col_brewer, mat0=mats["brass"], mat1=mats["kalai"], split_idx=10)

    # 3. Filter_Disc (perforated brass disc + kalai underside + lifting loop)
    filter_profile = [
        (0.0000, 0.0938),
        (0.0344, 0.0938),
        (0.0348, 0.0950),
        (0.0344, 0.0962),
        (0.0030, 0.0962),
        (0.0022, 0.1045),
        (0.0000, 0.1045),
    ]
    create_lathe("Filter_Disc", filter_profile, col=col_brewer, mat0=mats["brass"], mat1=mats["kalai"], split_idx=0)

    # 4. Upper_Chamber — smooth continuous spun-brass taper + rolled rim
    upper_profile = [
        (0.0000, 0.0948),
        (0.0342, 0.0948),
        (0.0356, 0.0972),
        (0.0360, 0.1180),
        (0.0366, 0.1400),
        (0.0372, 0.1620),
        (0.0377, 0.1748),
        (0.0385, 0.1778),
        (0.0382, 0.1798),
        (0.0366, 0.1802),
        (0.0354, 0.1786),  # inner kalai split = 10
        (0.0348, 0.1580),
        (0.0342, 0.1200),
        (0.0336, 0.0982),
        (0.0322, 0.0966),
        (0.0000, 0.0966),
    ]
    create_lathe("Upper_Chamber", upper_profile, col=col_brewer, mat0=mats["brass"], mat1=mats["kalai"], split_idx=10)

    # 5. Tamper_Disc
    tamper_profile = [
        (0.0000, 0.1060),
        (0.0318, 0.1060),
        (0.0322, 0.1074),
        (0.0318, 0.1088),
        (0.0036, 0.1088),
        (0.0032, 0.1560),
        (0.0068, 0.1578),
        (0.0072, 0.1620),
        (0.0058, 0.1636),
        (0.0000, 0.1640),
    ]
    create_lathe("Tamper_Disc", tamper_profile, col=col_brewer, mat0=mats["brass"])

    # 6. Lid_Finial — smooth tapered spun-brass dome/shoulder leading smoothly into knob finial
    lid_profile = [
        (0.0000, 0.1772),
        (0.0348, 0.1772),
        (0.0354, 0.1788),
        (0.0354, 0.1806),
        (0.0394, 0.1808),
        (0.0400, 0.1822),
        (0.0392, 0.1842),
        (0.0358, 0.1862),
        (0.0298, 0.1886),
        (0.0218, 0.1910),
        (0.0138, 0.1928),
        (0.0078, 0.1940),
        (0.0046, 0.1952),
        (0.0044, 0.1986),
        (0.0064, 0.2006),
        (0.0094, 0.2022),
        (0.0102, 0.2054),
        (0.0086, 0.2082),
        (0.0048, 0.2096),
        (0.0000, 0.2100),
    ]
    create_lathe("Lid_Finial", lid_profile, col=col_brewer, mat0=mats["brass"])

    # Front-right offset pulled closer to brewer base (glTF +X, +Z == Blender +X, -Y)
    dt_loc = (0.078, -0.028, 0.0)

    # 7. Davara — smooth flared brass saucer
    davara_profile = [
        (0.0000, 0.0000),
        (0.0235, 0.0000),
        (0.0305, 0.0032),
        (0.0378, 0.0102),
        (0.0428, 0.0195),
        (0.0458, 0.0292),
        (0.0484, 0.0350),
        (0.0478, 0.0372),
        (0.0460, 0.0372),
        (0.0434, 0.0302),
        (0.0398, 0.0185),
        (0.0320, 0.0076),
        (0.0230, 0.0022),
        (0.0000, 0.0022),
    ]
    create_lathe("Davara", davara_profile, col=col_brewer, mat0=mats["brass"], location=dt_loc)

    # 8. Tumbler — smooth tapered rimmed brass tumbler
    tumbler_profile = [
        (0.0000, 0.0034),
        (0.0212, 0.0034),
        (0.0230, 0.0062),
        (0.0252, 0.0260),
        (0.0274, 0.0480),
        (0.0296, 0.0680),
        (0.0326, 0.0748),
        (0.0332, 0.0770),
        (0.0320, 0.0784),
        (0.0302, 0.0774),
        (0.0278, 0.0690),
        (0.0246, 0.0420),
        (0.0216, 0.0076),
        (0.0198, 0.0052),
        (0.0000, 0.0052),
    ]
    create_lathe("Tumbler", tumbler_profile, col=col_brewer, mat0=mats["brass"], location=dt_loc)

    # 9. Coffee_Crema — frothy meniscus recessed slightly below Tumbler rim
    crema_profile = [
        (0.0000, 0.0685),
        (0.0282, 0.0685),
        (0.0288, 0.0702),
        (0.0278, 0.0716),
        (0.0140, 0.0712),
        (0.0000, 0.0708),
    ]
    create_lathe("Coffee_Crema", crema_profile, col=col_brewer, mat0=mats["crema"], location=dt_loc)

    # Studio lights
    def add_area(name, loc, target, energy, size, color):
        ld = bpy.data.lights.new(name=name, type="AREA")
        ld.energy = energy
        ld.size = size
        ld.color = color
        lo = bpy.data.objects.new(name=name, object_data=ld)
        lo.location = loc
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        col_studio.objects.link(lo)

    add_area("Key_WarmLeft", (-0.42, -0.34, 0.48), (0.03, -0.01, 0.09), 20.0, 0.65, (1.0, 0.92, 0.80))
    add_area("Rim_CoolAmber", (0.38, 0.28, 0.26), (0.03, -0.01, 0.09), 12.0, 0.36, (0.96, 0.91, 0.82))

    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    print("Saved:", BLEND_PATH)

    bpy.ops.object.select_all(action="DESELECT")
    mesh_names = [
        "Base_Ring", "Lower_Chamber", "Filter_Disc", "Upper_Chamber",
        "Tamper_Disc", "Lid_Finial", "Davara", "Tumbler", "Coffee_Crema",
    ]
    for nm in mesh_names:
        obj = bpy.data.objects.get(nm)
        if obj:
            obj.select_set(True)

    bpy.ops.export_scene.gltf(
        filepath=GLB_PATH,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_materials="EXPORT",
    )
    print(f"Exported: {GLB_PATH} ({os.path.getsize(GLB_PATH) / 1024.0:.1f} kB)")


if __name__ == "__main__":
    build_and_export()
