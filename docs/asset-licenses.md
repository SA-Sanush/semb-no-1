# Asset Licenses & Provenance Manifest — SEMB (Semb No. 1)

Every visual, font, and icon in this project is accounted for below. Zero unverified stock photos are used.

## Active Rendered Assets (Blender 5.2.3 LTS, Cycles + OPTIX + AgX + OpenImageDenoise)

All product renders are original procedural meshes built in `blender/build_semb.py`, saved in `blender/semb_studio.blend`, rendered headless via `blender/render_semb.py`, and encoded to transparent RGBA WebP (`q82`) via `blender/encode_semb_assets.sh`.

| Asset | Path | Dimensions | File Size | Origin / License |
| --- | --- | --- | --- | --- |
| Open Graph preview | `public/og-image.png` | `1200x630` | `~142 kB` | Original render composite (`hero-assembled` over `#EAF0ED`, `Noto Sans` bold) |
| Exploded sequence (60 frames) | `public/frames/frame-00.webp` .. `frame-59.webp` | `960x960` | **`0.89 MB` total** | Original Blender Cycles transparent WebP (`q82`) |
| Hero Frame 0 (eager) | `public/frames/hero-assembled.webp` | `1200x1200` | `31 kB` | Original Blender Cycles render (`loading="eager"`, `fetchPriority="high"`) |
| Plunger thumbnail | `public/frames/thumb-plunger.webp` | `1200x1200` | `51 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Filter base thumbnail | `public/frames/thumb-filter-base.webp` | `1200x1200` | `66 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Tin interior thumbnail | `public/frames/thumb-tin-interior.webp` | `1200x1200` | `54 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Feature crop: Lid | `public/frames/feat-lid.webp` | `1024x1024` | `20 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Feature crop: Plunger | `public/frames/feat-plunger.webp` | `1024x1024` | `39 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Feature crop: Upper chamber | `public/frames/feat-upper.webp` | `1024x1024` | `39 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Feature crop: Lower chamber | `public/frames/feat-lower.webp` | `1024x1024` | `40 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Feature crop: Base ring | `public/frames/feat-base.webp` | `1024x1024` | `30 kB` | Original Blender Cycles render (`loading="lazy"`) |
| Feature crop: Tin cross-section | `public/frames/feat-cross-section.webp` | `1024x1024` | `36 kB` | Original Blender Cycles render (`Chiaroscuro_Rig`, `loading="lazy"`) |

**Total `public/frames/` directory size:** `1.4 MB` (all 70 WebP files combined).

## Fonts & Icons

| Asset | Source | Origin Classification | License | Notes |
| --- | --- | --- | --- | --- |
| `IBM Plex Sans` | Google Fonts | Licensed (OFL) | SIL Open Font License 1.1 | Weights 400, 500, 600 |
| `IBM Plex Mono` | Google Fonts | Licensed (OFL) | SIL Open Font License 1.1 | Weights 400, 500 (`slashed-zero`) |
| `Noto Sans` | Google Fonts / System VF | Licensed (OFL) | SIL Open Font License 1.1 | Fallback stack ensuring crisp `₹` glyph |
| UI Icons | `lucide-react` | Licensed (MIT) | MIT License | Consistent stroke weight & size |
