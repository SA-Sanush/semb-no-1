#!/usr/bin/env bash
set -euo pipefail

# Converts transparent RGBA PNG renders in blender/renders/ to WebP inside public/frames/
# and composites public/og-image.png (1200x630) using the rendered hero-assembled frame.
# Usage: bash blender/encode_semb_assets.sh [QUALITY=82]

QUALITY="${1:-82}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
IN_DIR="${ROOT_DIR}/blender/renders"
OUT_DIR="${ROOT_DIR}/public/frames"

mkdir -p "${OUT_DIR}"

if command -v cwebp >/dev/null 2>&1; then
  ENCODER="cwebp"
elif command -v ffmpeg >/dev/null 2>&1; then
  ENCODER="ffmpeg"
else
  echo "ERROR: Neither cwebp nor ffmpeg found." >&2
  exit 1
fi

echo "Encoding PNG -> WebP (quality=${QUALITY}) using ${ENCODER}..."
count=0
for src in "${IN_DIR}"/*.png; do
  [ -e "${src}" ] || continue
  base="$(basename "${src}" .png)"
  # Normalize frame_00.png -> frame-00.webp
  out_name="${base//_/-}.webp"
  dst="${OUT_DIR}/${out_name}"
  if [ "${ENCODER}" = "cwebp" ]; then
    cwebp -quiet -q "${QUALITY}" -alpha_q 90 "${src}" -o "${dst}"
  else
    ffmpeg -loglevel error -y -i "${src}" -c:v libwebp -q:v "${QUALITY}" -lossless 0 "${dst}"
  fi
  count=$((count + 1))
done

echo "Encoded ${count} WebP files into ${OUT_DIR}."

# Check total sequence size budget (~3 MB target)
seq_bytes=$(find "${OUT_DIR}" -maxdepth 1 -name 'frame-*.webp' -printf '%s\n' 2>/dev/null | awk '{s+=$1} END {print s+0}')
seq_mb=$(awk "BEGIN {printf \"%.2f\", ${seq_bytes}/1048576}")
echo "Total sequence WebP size (frame-*.webp): ${seq_mb} MB"
if [ "${seq_bytes}" -gt 3145728 ]; then
  echo "NOTE: Sequence exceeds 3 MB. Re-run render_semb.py with --sequence --count 48 or lower quality to 76."
fi

# Composite 1200x630 public/og-image.png using rendered hero-assembled.png over #EAF0ED with #141D18 type
if [ -f "${IN_DIR}/hero-assembled.png" ]; then
  python3 - "${IN_DIR}/hero-assembled.png" "${ROOT_DIR}/public/og-image.png" <<'PY'
import os, sys
from PIL import Image, ImageDraw, ImageFont

hero_path, out_path = sys.argv[1], sys.argv[2]
CANVAS = (234, 240, 237)   # #EAF0ED surface token
INK = (20, 29, 24)         # #141D18 ink_primary token
INK_SEC = (67, 81, 74)     # #43514A ink_secondary token
UPI = (15, 90, 60)         # #0F5A3C action_upi token
LIGHT = (249, 251, 250)    # #F9FBFA canvas token

def load_font(size, bold=False):
    # Prefer Noto Sans (DESIGN.md stack), then DejaVu Sans fallback.
    paths = [
        "/usr/share/fonts/google-noto-vf/NotoSans[wght].ttf",
        "/usr/share/fonts/google-noto/NotoSans-Bold.ttf" if bold else "/usr/share/fonts/google-noto/NotoSans-Regular.ttf",
        "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans.ttf",
    ]
    for p in paths:
        if os.path.exists(p):
            font = ImageFont.truetype(p, size)
            if p.endswith("[wght].ttf"):
                try:
                    font.set_variation_by_axes([700 if bold else 400, 100])
                except Exception:
                    pass
            return font
    return ImageFont.load_default()

og = Image.new("RGB", (1200, 630), CANVAS)
hero = Image.open(hero_path).convert("RGBA")
hero.thumbnail((540, 540), Image.Resampling.LANCZOS)
og.paste(hero, (630, (630 - hero.height) // 2), hero)

d = ImageDraw.Draw(og)
d.text((72, 128), "SEMB", fill=UPI, font=load_font(34, bold=True))
d.text((72, 196), "Semb No. 1", fill=INK, font=load_font(68, bold=True))
d.text((72, 282), "Brass Filter Coffee Brewer", fill=INK, font=load_font(40, bold=True))
d.text((72, 360), "1.4 mm spun brass, tin-lined interior,", fill=INK_SEC, font=load_font(26))
d.text((72, 398), "upfront UPI-first checkout pricing.", fill=INK_SEC, font=load_font(26))
badge_text = "Concept Build by S A Sanush"
badge_font = load_font(20, bold=True)
tw = d.textlength(badge_text, font=badge_font)
pad_x = 28
d.rounded_rectangle([72, 476, int(72 + tw + pad_x * 2), 534], radius=8, fill=UPI)
d.text((72 + pad_x, 492), badge_text, fill=LIGHT, font=badge_font)
og.save(out_path, "PNG")
print(f"Composited {out_path} (1200x630)")
PY
else
  echo "WARNING: ${IN_DIR}/hero-assembled.png not found; skipped og-image.png composite."
fi
