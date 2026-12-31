"""
render_semb.py — Headless batch renderer for Semb No. 1 (Cycles + OIDN, RGBA PNG).

Usage examples:
  # Quick 2-frame VRAM & timing test first:
  blender --background blender/semb_studio.blend --python blender/render_semb.py -- --frames 0,59

  # Full 60-frame sequence + 4 gallery + 6 feature crops:
  blender --background blender/semb_studio.blend --python blender/render_semb.py -- --all

  # Optional lighter 48-frame preset (if total WebP size exceeds ~3 MB):
  blender --background blender/semb_studio.blend --python blender/render_semb.py -- --sequence --count 48
"""

import argparse
import os
import sys
import time
import bpy

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT_DIR = os.path.join(ROOT_DIR, "blender", "renders")
os.makedirs(OUT_DIR, exist_ok=True)


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []

    p = argparse.ArgumentParser(description="Headless batch renderer for Semb No. 1")
    p.add_argument("--frames", type=str, default="", help="Comma-separated frame indices, e.g. 0,59")
    p.add_argument("--sequence", action="store_true", help="Render Z-axis exploded sequence")
    p.add_argument("--count", type=int, default=60, help="Frame count for sequence (60 or 48)")
    p.add_argument("--gallery", action="store_true", help="Render 4 hero/gallery 1200x1200 shots")
    p.add_argument("--features", action="store_true", help="Render 6 distinct 1:1 feature crops")
    p.add_argument("--all", action="store_true", help="Render sequence + gallery + features")
    p.add_argument("--samples", type=int, default=40, help="Cycles samples per frame")
    return p.parse_args(argv)


def set_lighting(use_chiaro):
    c_hi = bpy.data.collections.get("HighKey_Rig")
    c_ch = bpy.data.collections.get("Chiaroscuro_Rig")
    if c_hi and c_ch:
        c_hi.hide_render = use_chiaro
        c_ch.hide_render = not use_chiaro


def render_shot(scene, filename, frame_num, cam_name, res, samples, use_chiaro=False):
    scene.frame_set(frame_num)
    scene.camera = bpy.data.objects[cam_name]
    scene.render.resolution_x = res
    scene.render.resolution_y = res
    scene.cycles.samples = samples
    set_lighting(use_chiaro)
    out_path = os.path.join(OUT_DIR, filename)
    scene.render.filepath = out_path
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = time.time() - t0
    sz = os.path.getsize(out_path) / 1024.0
    print(f"RENDERED {filename}: {dt:.2f}s | {sz:.1f} kB | frame={frame_num} | {res}px | samples={samples} | rig={'Chiaroscuro_Rig' if use_chiaro else 'HighKey_Rig'}")


def main():
    args = parse_args()
    scene = bpy.context.scene
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = True
    # Always start cleanly with HighKey_Rig active and Chiaroscuro_Rig hidden.
    set_lighting(False)

    do_seq = args.all or args.sequence
    do_gal = args.all or args.gallery
    do_feat = args.all or args.features

    if args.frames:
        indices = [int(x.strip()) for x in args.frames.split(",") if x.strip() != ""]
        for i in indices:
            render_shot(scene, f"frame_{i:02d}.png", i, "Cam_Sequence", 960, args.samples, False)
        return

    if do_seq:
        count = max(2, min(60, args.count))
        for idx in range(count):
            src_frame = round((idx / (count - 1)) * 59)
            render_shot(scene, f"frame_{idx:02d}.png", src_frame, "Cam_Sequence", 960, args.samples, False)

    if do_gal:
        gallery_jobs = [
            ("hero-assembled.png", 0, "Cam_Hero_Assembled", 1200, max(args.samples, 48), False),
            ("thumb-plunger.png", 59, "Cam_Thumb_Plunger", 1200, max(args.samples, 48), False),
            ("thumb-filter-base.png", 59, "Cam_Thumb_Filter_Base", 1200, max(args.samples, 48), False),
            ("thumb-tin-interior.png", 59, "Cam_Thumb_Tin_Interior", 1200, max(args.samples, 48), False),
        ]
        for fname, fr, cam, res, samp, ch in gallery_jobs:
            render_shot(scene, fname, fr, cam, res, samp, ch)

    if do_feat:
        feat_jobs = [
            ("feat-lid.png", 59, "Cam_Feat_Lid", 1024, args.samples, False),
            ("feat-plunger.png", 59, "Cam_Feat_Plunger", 1024, args.samples, False),
            ("feat-upper.png", 59, "Cam_Feat_Upper", 1024, args.samples, False),
            ("feat-lower.png", 59, "Cam_Feat_Lower", 1024, args.samples, False),
            ("feat-base.png", 59, "Cam_Feat_Base", 1024, args.samples, False),
            ("feat-cross-section.png", 59, "Cam_Feat_Cross_Section", 1024, max(args.samples, 48), True),
        ]
        for fname, fr, cam, res, samp, ch in feat_jobs:
            render_shot(scene, fname, fr, cam, res, samp, ch)

    # Restore HighKey_Rig cleanly after any Chiaroscuro shot.
    set_lighting(False)


if __name__ == "__main__":
    main()
