# DESIGN.md — SEMB (Semb No. 1) Verified Design Tokens

## Fibonacci HSB Seed (`H = 156°`, `1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144`)

- Raw Primary (`156°, 55%, 89%`): `#66E3B1` (`hsl(156, 69%, 65%)`)
- Raw Text (`156°, 89%, 55%`): `#0F8C5A` (`hsl(156, 81%, 30%)`)
- Raw BG (`156°, 5%, 100%`): `#F2FFFA` (`hsl(157, 100%, 97%)`)
- Raw Accent (`156° + 144° = 300°, 55%, 89%`): `#E366E3` (`hsl(300, 69%, 65%)`)
- *Why adjusted per Reel 6's own verified WCAG check:* Raw `Text` on `BG` is `4.16:1` (fails `4.5:1`), raw `Text` on `Primary` is `2.68:1`, raw `Primary` on `BG` is `1.55:1`, and raw `Accent` on `BG` is `2.81:1`. Darkening the forest-pine action/text steps for Light mode—and pairing `#141D18` / `#0E1C15` dark ink against `#63C99F` (close to raw `#66E3B1`) in Soft-Dark mode—keeps the Fibonacci hue DNA while clearing every AA check (and avoiding raw neon magenta `#E366E3` on hardware brass).
- *Note:* Raw `#141D18` on raw Fib Primary `#66E3B1` = `10.82:1`.

## Verified Light & Soft-Dark Tokens

| Token | Light Mode (Hex / `hsl()`) | Light Contrast Verified | Soft-Dark Mode (Hex / `hsl()`) | Dark Contrast Verified | Role |
| --- | --- | --- | --- | --- | --- |
| `--canvas` | `#F9FBFA` / `hsl(150, 20%, 98%)` | — | `#121815` / `hsl(150, 14%, 8%)` | — | Soft hue-tinted ground (no `#FFFFFF`/`#000000` glare, no cream) |
| `--surface` | `#EAF0ED` / `hsl(150, 17%, 93%)` | `1.11:1` vs canvas | `#1B2420` / `hsl(153, 14%, 12%)` | `1.13:1` vs canvas | Cards, drawers, table headers |
| `--surface-hover` | `#DFE8E3` / `hsl(147, 16%, 89%)` | — | `#24302A` / `hsl(150, 14%, 16%)` | — | Row & secondary hover |
| `--border` | `#C8D3CD` / `hsl(147, 11%, 81%)` | `1.48:1` vs canvas | `#2F3E37` / `hsl(152, 14%, 21%)` | `1.60:1` vs canvas | Hairline dividers |
| `--border-strong` | `#6E7E75` / `hsl(146, 7%, 46%)` | `4.12:1` canvas / `3.71:1` surface / `3.42:1` surface-hover | `#6D8076` / `hsl(148, 8%, 46%)` | `4.28:1` canvas / `3.79:1` surface | Inputs, radios, control borders |
| `--ink-primary` | `#141D18` / `hsl(147, 18%, 10%)` | `16.58:1` canvas / `14.92:1` surface | `#EBF1EE` / `hsl(150, 18%, 93%)` | `15.72:1` canvas / `13.90:1` surface | Headlines, prices, primary copy |
| `--ink-secondary` | `#43514A` / `hsl(150, 9%, 29%)` | `8.04:1` canvas / `7.23:1` surface | `#B6C4BC` / `hsl(146, 11%, 74%)` | `9.95:1` canvas / `8.80:1` surface | Body descriptions, specs |
| `--ink-muted` | `#55655C` / `hsl(146, 9%, 36%)` | `5.94:1` canvas / `5.35:1` surface | `#8FA197` / `hsl(147, 9%, 60%)` | `6.61:1` canvas / `5.84:1` surface | Metadata, helper text, footnotes |
| `--action-upi` | `#0F5A3C` / `hsl(156, 71%, 21%)` | `7.93:1` canvas / `7.14:1` surface / `6.96:1` tint | `#63C99F` / `hsl(155, 49%, 59%)` | `8.90:1` canvas / `7.13:1` tint | Single interactive action color |
| `--action-hover` | `#0B442D` / `hsl(156, 72%, 15%)` | `10.75:1` vs canvas | `#4EB88E` | `7.17:1` vs `--action-ink` | Primary CTA hover / pressed |
| `--action-ink` | `#F9FBFA` | `7.93:1` on `--action-upi` | `#0E1C15` / `hsl(150, 33%, 8%)` | `8.69:1` on `--action-upi` | Label text inside primary button |
| `--action-tint` | `#E2EFE8` / `hsl(148, 29%, 91%)` | `14.56:1` `--ink-primary` | `#192E24` | `12.59:1` `--ink-primary` | Selected UPI card fill |
| `--brass-mark` | `#8F6F35` / `hsl(39, 46%, 38%)` | `4.50:1` canvas / `4.05:1` surface | `#C5A263` / `hsl(39, 46%, 58%)` | `7.47:1` canvas | Non-interactive hardware accent |
| `--semantic-warn` | `#8A4B08` / `hsl(31, 89%, 29%)` | `6.54:1` canvas / `6.18:1` tint | `#E5A862` / `hsl(32, 72%, 64%)` | `8.66:1` canvas / `7.54:1` tint | COD notice / caution label |
| `--warn-tint` | `#FBF3E8` / `hsl(35, 70%, 95%)` | — | `#2A2218` | — | Subtle COD caution surface |
| `--semantic-err` | `#9E2A2B` / `hsl(359, 58%, 39%)` | `7.17:1` canvas / `6.53:1` tint | `#EC8C8D` / `hsl(359, 72%, 74%)` | `7.46:1` canvas / `6.76:1` tint | Inline validation error text |
| `--err-tint` | `#FAEDED` / `hsl(0, 57%, 95%)` | — | `#2B1C1D` | — | Error banner surface |

## Typography

- Primary sans stack: `"IBM Plex Sans", "Noto Sans", system-ui, sans-serif` (ensures crisp `₹` rendering across platforms)
- Monospace stack: `"IBM Plex Mono", ui-monospace, monospace` (`font-variant-numeric: slashed-zero` strictly for SKUs, order IDs, pincodes, measurements; `tabular-nums` for prices and sliders)
- Body weight: `>= 400` (never Thin 100–200 small labels)
- Max 3 font sizes per section/card
- Hang opening quotation marks if quotes appear (`hanging-punctuation: first`)

## Geometry & Viewport Rules

- Single radius scale:
  - `4px`: inputs, badges, toggles
  - `8px`: buttons, cards, modals
  - `0px`: hairline ledger rows
- Crop ratios: `1:1` thumbnails/feature visuals, `4:5` mobile hero frame
- Spacing rhythm: tight intra-group gaps (`8–12px`), wide inter-group gaps (`32–64px`), `5px` micro-gap balance
- Viewport: `min-height: 100svh` (never `100vh`/`100lvh`), `overflow-x: clip`
- Focus ring: `2px solid var(--action-upi)` with `2px` offset on `:focus-visible`
- Buttons: `whitespace-nowrap`, primary CTA `>= 48px` height, tinted shadows on colored CTAs (never muddy gray/black on green)
- Motion: `<MotionConfig reducedMotion="user">`, animate `transform` and `opacity` only (`60 fps`), hover/tilt effects gated behind `@media (hover: hover) and (pointer: fine)`
