"""
Convert tmp/pour-png/frame_0001.png .. frame_0072.png into optimized RGBA WebP
frames in public/assets/pour-seq/ using Pillow (fallback when cwebp is absent).
"""
import glob
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN_DIR = os.path.join(ROOT, "tmp", "pour-png")
OUT_DIR = os.path.join(ROOT, "public", "assets", "pour-seq")


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    files = sorted(glob.glob(os.path.join(IN_DIR, "frame_*.png")))
    if not files:
        raise SystemExit(f"No PNG frames found in {IN_DIR}")

    total_bytes = 0
    for idx, src in enumerate(files, start=1):
        dst = os.path.join(OUT_DIR, f"frame_{idx:04d}.webp")
        with Image.open(src) as img:
            rgba = img.convert("RGBA")
            rgba.save(dst, "WEBP", quality=82, method=4, lossless=False)
        total_bytes += os.path.getsize(dst)

    print(
        f"Converted {len(files)} frames to {OUT_DIR} "
        f"(total {total_bytes / (1024 * 1024):.2f} MB)"
    )


if __name__ == "__main__":
    main()
