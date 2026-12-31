# AGENTS.md — SEMB (Semb No. 1) Non-Deviation Operating Contract

This project strictly enforces all 21 reference Reels + Shift Nudge (nudge.zip, v1.0).
DO NOT omit, soften, or deviate from any rule below unless the user explicitly overrides it.

## A. Anti-Slop Ban List (aislop.mp4 — Zero Exceptions)
NEVER include in UI, CSS, or copy:
1. Arrows (`→`) on every button (only subtle hover-expanding arrow icon on Learn-More text links)
2. Interpuncts (`·`) joining metadata strings (use separate grid slots, commas, or hairlines)
3. Tiny uppercase eyebrow labels stacked above headings or cards
4. Warm cream `#F4F1EA` backgrounds
5. One italic/slanted word inside headlines
6. Sparkle icons on non-AI controls
7. Wrapping every block inside bordered/shadowed cards (prefer open grids + hairline rules)
8. The word "quiet" anywhere in UI copy or comments
9. Decorative numbered section badges (`01`, `02`, `03`...)
10. Pulsing green "live" status dots
11. Blurry ambient background glows with no light source
12. Instrument Serif font
13. Colored left borders on callouts/cards (especially rounded cards)
14. Three-icon-card SaaS feature rows
15. Floating pills above headlines (`New`, `v2.4`, `LIVE`)
16. The word "real" as filler emphasis in copy
17. Made-up stats, fabricated reviews, star counts, or fake testimonials
18. Choppy two-word slogan sentences ("One brewer. Every cup.")
19. Repetitive fade-up / slide-in scroll reveals on every section
20. Halftone / dot-pattern dithering textures

## B. Design Polish, Precision & Restraint (ai_tweaks.mp4, 1000334783, 1000335006, 1000334798)
- Alignment: Snap headings, copy, prices, and CTAs to 2–3 shared vertical edges; text-align ghost buttons cleanly to the left margin (zero stray inset).
- Typography: Max 3 font sizes per section/card; body weight >= 400 (no Thin/100–200 small labels); `font-variant-numeric: slashed-zero` for SKU/Order ID/pincode; `tabular-nums` for prices/sliders; hang opening quotation marks if quotes appear.
- Geometry: Single radius scale (`4px` inputs/badges/toggles, `8px` buttons/cards/modals, `0px` hairline ledger rows); one crop ratio per grid (`1:1` thumbnails/feature visuals, `4:5` mobile hero frame); tight intra-group gaps (8–12px), wide inter-group gaps (32–64px).
- Viewport & overflow: `min-height: 100svh` (never `100vh`/`100lvh`); `overflow-x: clip`; wrap long URLs/emails with `overflow-wrap: anywhere`; zero horizontal scroll at `375px` and on iQOO 12.
- Buttons & forms: Single-line buttons (`whitespace-nowrap`); plain-English form errors explaining what is missing (`"Enter a 6-digit Indian pincode, like 560001."`); never rely on color alone for errors/urgency (pair icon + words).
- Focus & contrast: Keep `:focus-visible` outline (`2px solid var(--action-upi)`, `2px offset`); every visible text/UI pair must pass WCAG 2.1 (`>= 4.5:1` text, `>= 3.0:1` large/borders/controls).
- Shadows & overlays: Single overhead light source; tinted shadows on colored CTAs (never muddy gray/black on green); multi-stop eased gradients over any image scrim (no linear seams); fade overlapping elements via parent wrapper opacity.
- Highlights & optical tweaks: Negative horizontal padding on active nav/drawer pills so text stays vertically locked; optical centering (`+2px` right nudge on circular play/chevron triangles); symmetric micro-gaps (`5px` class balance).
- States & fallbacks: Designed empty state (empty cart drawer with direct CTA); colored-initials avatar fallback (`SA`, `SK`) on broken images; `overflow` handling for long apartment/address strings.
- Meta tags: Unique `<title>`, `<meta description>`, Open Graph `og:image` (`1200x630`), and Twitter `summary_large_image` on every route.

## C. Color System — Fibonacci HSB Seed + WCAG AA Tokens (1000334776.mp4)
- ALWAYS convert HSB to Hex or CSS `hsl()` — NEVER paste raw HSB numbers into CSS `hsl()`.
- Use soft-white `#F9FBFA` (light) and soft-dark `#121815` (dark) — never pure `#FFFFFF` or `#000000`.
- All neutral grays share the `~150°` pine-slate hue; semantic warn/error hues are tuned to the palette and reserved strictly for state feedback.

## D. Motion & Frame-Rate Contract (1000334775, 1000334781, 1000334785)
- Wrap app root in `<MotionConfig reducedMotion="user">`.
- Animate `transform` and `opacity` only (`60 fps` target — smooth or omitted).
- Gate ALL cursor/hover/tilt effects behind `@media (hover: hover) and (pointer: fine)`.
- Use ALL 7 motion levers purposefully (Section transitions, Page transitions, subtle Parallax, scrubbed Scroll animation on Anatomy ONLY, Cursor tilt, Media showcase clip/scale reveal, tactile Micro-interactions).
- Apply `1000334781` + `1000334785` patterns per Matrix Section 5 below. Never use confetti, shimmer sweeps, or headline text-decode on this hardware storefront (explicitly held back per Reel Pack restraint rules).

## E. UX Laws (1000334990.mp4 — All 9 Mandatory)
1. Jakob's Law: Standard header nav, cart top-right, gallery left / buy-box right.
2. Hick's Law: One primary CTA per screen (`Buy with UPI`).
3. Fitts's Law: `>= 48px` primary buttons and thumb-reachable mobile sticky bar.
4. Von Restorff Effect: `--action-upi` reserved solely for primary forward action / UPI active state.
5. Doherty Threshold: `< 400ms` UI feedback (pincode lookup, variant toggle, optimistic cart steppers).
6. Miller's Law: 3-step chunked checkout drawer instead of one 15-field form.
7. Goal-Gradient Effect: Live `Step 1 of 3` progress bar inside drawer.
8. Aesthetic-Usability Effect: Visual precision treated as functional usability.
9. Peak-End Rule: Distinct Order Confirmed view (`SMB-2604`, animated SVG checkmark, downloadable mock receipt, WhatsApp summary).

## F. Performance & Security Contract (1000334797, 1000334787)
- Performance: Hero Frame-0 image `loading="eager"` + `fetchpriority="high"` + explicit `width`/`height`; below-fold images `loading="lazy"` + WebP; cache static pincode/config JSON (`Cache-Control: public, max-age=3600` documented for deploy); optimistic UI ONLY on cart `+`/`-` steppers (never on payment confirm or destructive delete, with error rollback); document N+1 join & DB index contract (`pincode`, `order_id`, `created_at`; never `landmark`/`notes`).
- Security (frontend active + backend contract comments): Zero `dangerouslySetInnerHTML`; strict Zod schemas validating types, ranges (`qty >= 1`), and recomputing totals inside a pure pricing module (mirroring server authority); zero secrets in `VITE_*` / client code; no `?admin=true` or `localStorage` auth bypass; no `eval()`/`new Function()`; un-prechecked consent; document backend rules for SQLi parameterized queries, CSRF `SameSite=Lax`, SSRF allowlist (blocking `169.254.169.254`), exact CORS origins (never reflecting `Origin` with credentials), `HttpOnly/Secure/SameSite` sessions, auth middleware, mass-assignment allowlists, Razorpay HMAC raw-body webhook verification, private signed storage buckets, magic-byte file upload validation, role/ownership checks, prompt-injection isolation, and least-privilege AI tool scopes.

## G. India Pre-Launch Compliance & Razorpay Readiness (1000334784.mp4 — All 17 Checks)
- Routed pages required: `/about`, `/contact`, `/pricing` (`Pricing & Shipping`), `/privacy`, `/terms`, `/refund`.
- Cookie consent banner blocking any non-essential third-party script until accepted.
- Explicit un-prechecked consent checkbox on Checkout & Contact forms; DPDP Act 2023 data minimization (Name, Phone, Pincode, Address/Landmark only — zero DOB/gender/occupation).
- Footer business name, address, email, phone + Grievance Officer block (`IT Rules, 2021`, `48 hours` response box) clearly tagged `DEMO CONCEPT`.
- Zero fake reviews, zero unprovable superlatives, zero fake resetting countdown timers, zero hidden charges (`₹49` COD fee shown BEFORE checkout).
- Meaningful `alt` text on every image; maintain `docs/asset-licenses.md` and `docs/compliance-audit.md` (referencing IT Act 2000, Consumer Protection Act 2019, E-Commerce Rules 2020, DPDP Act 2023; note DPDP Rules 2025 principal obligations effective May 13, 2027 — QA sweep, not legal advice).

## H. SEO, AI Search & GSC Regex (1000334782, 1000335007, 1000334786)
- JSON-LD on homepage: `Organization`, `Product`, `FAQPage`, `BreadcrumbList` (`name`, `knowsAbout`, `sameAs`, semantic triples).
- All 6 FAQ `H2` headings must be >= 8 words matching `^(\S+\s+){7,}\S+$` with self-contained 2-sentence answers directly beneath (*Passage Optimization*).
- Hub-and-spoke internal links connecting `/`, `/about`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/refund`.
- Visual semantics: descriptive filenames + matching `alt` text + captions.
- Keep `docs/seo-checklist.md` noting `301` redirect map, content pruning, steady publishing cadence, entity stacking (`S A Sanush`), and explicit ban on Tiered Link Building.

## I. IP & Safe-Reference Guardrail
- Original fictional brand (`SEMB`), original Blender meshes, OFL fonts (`IBM Plex Sans`, `IBM Plex Mono`, `Noto Sans`), MIT icons (`Lucide`).
- Synthesize broad mechanics from 3+ references; never clone one site's distinctive expression, assets, or animations.
- India's *Designs (Amendment) Bill, 2026* (introduced Dec 28, 2026) is PENDING, not enacted law yet — never label it as active rules.

## J. Mandatory Shift Nudge Critique Gate (nudge.zip — Run After Every Phase)
After completing each build phase, critique the rendered screen (desktop `1440px` = 1x, mobile `375px` / `1170px` = 3x; note screenshot contrast as an estimate unless measured from tokens) against all 16 Shift Nudge principles internally (Typography, Grids, Color, Communication, Proportion, Clarity, Precision, Order, Affordance, Motion, Efficiency, Restraint, Visuals, Universal, Accessibility, Responsibility).

### Shift Nudge 16-Principle Reference
1. **Typography** — readable pairing, clear scale, line height, tracking, weight >= 400, slashed-zero / tabular-nums where numeric precision matters.
2. **Grids** — consistent column/margin rhythm, shared vertical alignment edges across desktop and mobile.
3. **Color** — cohesive hue family, balanced saturation, WCAG AA contrast (`>= 4.5:1` text, `>= 3.0:1` UI/large), anti-glare soft light/dark surfaces.
4. **Communication** — plain-English copy, clear error guidance, zero filler or misleading claims, honest state messaging.
5. **Proportion** — harmonious sizing between headline, body, controls, and whitespace; consistent aspect ratios (`1:1`, `4:5`).
6. **Clarity** — unambiguous hierarchy so the user knows the screen job and primary action immediately.
7. **Precision** — tight intra-group spacing, generous inter-group spacing, crisp hairline dividers, optical icon/text alignment.
8. **Order** — predictable visual sequence matching reading flow and task priority (e.g. Hero → Proof → Problem → Solution → How It Works → FAQs → Final CTA).
9. **Affordance** — interactive controls look clickable/tappable (`>= 48px` primary targets, clear hover/focus/active states); non-interactive marks stay inert.
10. **Motion** — purposeful `transform`/`opacity` motion (`60 fps`), honoring `prefers-reduced-motion`, never distracting or gratuitous.
11. **Efficiency** — minimal friction to complete the task, sensible defaults (UPI pre-selected), fast feedback (`< 400ms`).
12. **Restraint** — remove decorative clutter, limit font sizes per section (`<= 3`), single accent action color, open layouts over nested card boxes.
13. **Visuals** — cohesive lighting/imagery style, descriptive filenames/alt text, zero stock clichés or mismatched crops.
14. **Universal** — works cleanly across devices (`375px` mobile through `1440px` desktop), platforms, and font fallback stacks (crisp `₹` glyph).
15. **Accessibility** — keyboard navigation, `:focus-visible` outlines, color + icon + text for states, semantic landmarks/headings, screen-reader labels.
16. **Responsibility** — transparent pricing, zero dark patterns or fake urgency, data minimization, accessible legal/contact disclosures.

### Required Critique Output Format
Report strictly:
- Summary (1 line: assumed audience + screen job)
- What's off (max 5 visible facts, ranked by impact, tagged with principle e.g. `(8. Order)`)
- Questions to push it (max 3 probing questions tagged by principle)
- One thing to try (1 ten-minute experiment)
- Working well (1 concrete strength)

On follow-up iterations, report only what improved, what remains, and one new question. Keep internal critique free of third-party promo footers if shared externally.
