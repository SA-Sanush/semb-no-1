# SEMB (Semb No. 1) — Complete Build Pack

Auditing the blueprint strictly against all **21 Reels + `nudge.zip`** caught **10 concrete gaps or drifts**:

1. **Filler word `"quiet"` (`aislop.mp4` #8):** Scrubbed from both spec and UI copy.
2. **Pure `#FFFFFF` canvas (`1000335006.mp4` #8 Soft dark):** Replaced with hue-tinted soft white **`#F9FBFA`** (clear of `#F4F1EA` cream) plus a verified **soft-dark theme (`#121815`)** supporting `1000334781.mp4` #1 (*Dark mode wipe*).
3. **Hand-picked color instead of Fibonacci HSB (`1000334776.mp4`):** Replaced with a palette explicitly derived from base hue **`H = 156°`** using the `1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144` seed, documenting both the raw seed and the WCAG AA-darkened tokens.
4. **Incomplete lighting mapping (`lighting.mp4`):** Mapped explicitly to named studio terms (`High key`, `Soft light`, `Window light`, `Rim light`, `Bounce light`, optional `Chiaroscuro` macro detail — excluding `Neon light` and `Teal and orange`).
5. **Missing motion levers (`1000334775.mp4`, `1000334781.mp4`, `1000334785.mp4`):** Added **page transitions**, **parallax**, **pointer-gated 3D tilt**, **media showcase reveals**, **dark-mode circular wipe**, **toast stack**, **swipe-to-remove**, **delete collapse**, **avatar fan-out + initials fallback**, **skeleton blurred reveal**, **dropdown menu morph**, **input clear dissolve**, **checkbox draw**, and **hover arrow opening**.
6. **Skipped 7-section conversion order (`1000335003.mp4`):** Restored all **7 sections in exact order** — using verifiable material/engineering specs inside *Social Proof (#2)* instead of fabricated reviews so it never breaks `aislop.mp4` #17 or `1000334784.mp4` #10.
7. **Incomplete Razorpay / legal implementation (`1000334784.mp4`):** Upgraded from footer labels to **6 routed pages** (`/about`, `/contact`, `/pricing`, `/privacy`, `/terms`, `/refund`), a **cookie consent banner gating non-essential scripts**, an **explicit un-prechecked form checkbox**, a **Grievance Officer block (`IT Rules, 2021`, `48 h` target, labeled `DEMO`)**, a **third-party script audit table**, and an **asset license manifest**.
8. **Missing GSC regex & AI SEO wiring (`1000334782.mp4`, `1000335007.mp4`, `1000334786.mp4`):** All 6 FAQ `H2` headings are verified **12-word questions** matching `^(\S+\s+){7,}\S+$` with direct 2-sentence answers (*Passage Optimization*), plus JSON-LD (`Organization`, `Product`, `FAQPage`, `BreadcrumbList`) with semantic triples and hub-and-spoke internal links.
9. **Missing `10-3-1` post & pillar map (`1000335009.mp4`, `1000335010.mp4`):** Included verified launch copy (every line `<= 10` words, rule of threes, 1 single-sentence closer) and follow-up slots.
10. **Missing explicit compliance matrix:** Every single Reel rule and `nudge.zip` principle is accounted for below — either **Applied** or **Restrained per the Reel Pack's own rule** (zero silent omissions).

---

## 1. Strict `AGENTS.md`

See [AGENTS.md](./AGENTS.md) for the verbatim Non-Deviation Operating Contract including Section J (Shift Nudge 16-principle critique gate).

## 2. Verified `DESIGN.md` — Fibonacci HSB Seed + Light & Soft-Dark Tokens

See [DESIGN.md](./DESIGN.md) for the verified Light (`#F9FBFA`) and Soft-Dark (`#121815`) token tables, contrast ratios, typography, and geometry rules.

---

## 3. Strict 7-Section Page Architecture (`1000335003.mp4` Order)

**Sticky Header (`56px`):** `SEMB` wordmark left | center desktop links (`Anatomy`, `How It Works`, `Specs`, `FAQ`) with negative-padding active highlight | right `Theme` toggle (circular View Transitions wipe), `UX Notes` simulator trigger, `Cart (0)`. Mobile keeps `SEMB`, `Theme`, and `Cart (0)` (`whitespace-nowrap`, zero wrapping at `375px`).

1. **Hero Section (`min-height: 100svh`):**
   - End-result headline: **`Thick brass filter coffee without dent-prone tins or COD headaches.`**
   - Proof subline: `1.4 mm spun brass, tin-lined interior, upfront pricing before you tap buy.`
   - Left (60%): Eager Frame-0 Blender render (`High key` + `Soft light` / `Window light` + `Rim light` + `Bounce light`) with subtle pointer-gated 3D glare tilt + 4 `1:1` thumbnail switches (`Assembled`, `Plunger`, `Filter Base`, `Tin Interior`).
   - Right (40%, shared left edge): SKU `SMB-01`, `200 ml` (`₹2,490`) / `350 ml` (`₹3,190`) segmented `layoutId` toggle, live odometer price (`₹2,390` UPI / struck `₹2,490` MRP), inline **6-digit pincode checker** with clear-dissolve button + skeleton blur load + decaying error shake, single primary CTA **`Buy with UPI — ₹2,390`** (`48px`), secondary text-aligned link `Or Cash on Delivery (+₹49 handling fee)`, 3 plain trust notes (`7-day returns`, `10-year weld warranty`, `Dispatches in 24h`).
   - *Sticky mobile bar* appears after Hero CTA leaves viewport.

2. **Social Proof (`#proof` — Zero Fake Reviews):**
   - Honest **Engineering & Material Proof strip** (clearly labeled as *concept build specs*, zero fake star counts or invented testimonials): `1.4 mm spun wall`, `Hand-tinned kalai food-contact lining`, `0.8 mm precision-drilled concept perforations`, `Free shipping across serviceable pincodes`. Subtle `Semb Build Notes` avatar stack (`SA`, `SK` initials fallback) that fans out on hover (`1000334781.mp4` #5 + `1000335006.mp4` #10).

3. **Problem Statement (`#problem`):**
   - Two-column open hairline layout explaining the **two leaks**:
     - *Hardware leak:* Thin `~0.5 mm` steel/brass filters lose heat fast, wobble on counters, and seep watery decoction.
     - *Checkout leak:* Unclear shipping dates, hidden checkout fees, and buried UPI options push Indian buyers toward COD — driving failed doorstep deliveries and margin loss.

4. **Solution / Value (`#anatomy` — 6 Features + Scrubbed Blender Assembly):**
   - Sticky `<canvas>` scrubbing **48–60 WebP Blender frames** linearly along the Z-axis (the *single* expressive scroll animation on the site), paired with subtle vertical label parallax, `Raw Brushed Brass` vs `Tin Cross-Section` toggle, and **6 Feature + Benefit + `1:1` Crop pairs**:
     1. Turned brass lid *(retains brew steam)*
     2. Plunger & press disc *(uniform gravity drip)*
     3. Upper brewing chamber *(`1.4 mm` heat mass)*
     4. Lower decoction vessel *(hand-tinned interior)*
     5. Anti-wobble silicone ring *(safe countertop grip)*
     6. Transparent UPI-first drawer *(instant `₹100` off, upfront `₹49` COD fee)*

5. **How It Works (`#how-it-works` — 3 Steps Max):**
   - Clean 3-column open layout (no icon cards): **Brew in 3 steps** (`Add medium-fine coffee`, `Pour 92°C water and press`, `Steep 12–15 minutes`) paired below with a compact 3-step **Buy & Dispatch flow** (`Check pincode ETA`, `Pay via UPI or verify COD on WhatsApp`, `Ships within 24 hours`).

6. **Specs, Comparison, Shipping Ledger & FAQs (`#specs`, `#faq`):**
   - Hairline Spec Table (`200 ml` / `350 ml`), Thin-Gauge vs `Semb No. 1` Comparison, 4-row Shipping & Returns Ledger (`Prepaid Free`, `COD ₹49`, `7-day returns`, `5–7 business day refunds`).
   - **6 FAQs** — every `H2` matches Reel 19 regex `^(\S+\s+){7,}\S+$` (`12` words each) with direct 2-sentence answers (`FAQPage` schema):
     1. `How do you care for a hand-tinned brass coffee filter at home?`
     2. `Does solid spun brass tarnish or change the taste of filter coffee?`
     3. `What coffee grind size works best inside the Semb No. 1 brewer?`
     4. `How does WhatsApp verification work on Cash on Delivery orders in India?`
     5. `Why is there a ₹49 handling fee on Cash on Delivery orders?`
     6. `What is the return and refund window for unused Semb brass brewers?`

7. **Final CTA + Razorpay-Ready Footer:**
   - Benefit-driven headline: **`Brew thicker decoction with upfront pricing and zero checkout surprises.`** + primary `Buy with UPI — ₹2,390` + secondary COD link + Learn-more hover link to `UX Notes` simulator.
   - Clean footer routing to **`/about`**, **`/contact`** (with Grievance Officer `DEMO` block, `48 hours` response box), **`/pricing`**, **`/privacy`**, **`/terms`**, **`/refund`**, plus business entity/address/email/phone and explicit demo disclaimer (`Concept build by S A Sanush, Thiruvananthapuram — no orders placed or payments processed.`).

**Interactive Drawers & Modals:**
- **Anti-RTO Checkout Drawer (`440px` desktop / bottom-sheet mobile):** `Step 1 of 3` progress bar (`Delivery`, `Payment`, `Confirmed`). Empty state designed (`Your cart is empty` + quick add buttons). Mobile swipe-to-remove + `AnimatePresence` delete collapse on line items. Step 1: optimistic `− 1 +` stepper, `+91` phone, pincode autofill, `Flat / Street`, `Landmark`. Step 2: UPI pre-selected (`₹2,390`, `Save ₹100`, morphing `Other UPI App` dropdown), COD (`₹2,539`, amber icon + text notice), Cards/Netbanking (`₹2,490`), sticky fee breakdown, un-prechecked consent checkbox with SVG tick draw. Step 3: UPI shows `~1.1s` verification, SVG circle+tick draw + `SMB-2604` + mock receipt; COD shows simulated **WhatsApp Verification Card** (`Confirm COD Order`, `Edit Address`, **`Switch to UPI & save ₹100`** — live `₹2,539` to `₹2,390` transition).
- **Founder `UX Notes` Modal:** Live **Anti-RTO Margin Simulator** (`Prepaid share %` & `COD RTO rate %` sliders, `₹0 / ₹100 / ₹150` UPI discount toggle illustrating why `₹100` off yields **`+₹2,337`** more contribution per 100 orders than `₹150` off in the baseline model: `₹129,719` vs `₹127,382`).
- **Toast Stack:** Bottom-right notifications exiting faster than entering (`"Pincode verified"`, `"Added to cart"`, `"Switched to UPI — ₹100 saved"`).
- **Cookie Consent Banner:** Minimal bottom strip blocking non-essential analytics/embeds until explicit opt-in (`Decline` / `Accept`).

---

## 4. Folder Structure, Mock Data & Blender Spec

```text
semb-no-1/
├── AGENTS.md                        # Section 1 verbatim
├── DESIGN.md                        # Section 2 tokens + rules
├── docs/
│   ├── asset-licenses.md            # Own Blender renders, OFL fonts, MIT Lucide icons
│   ├── compliance-audit.md          # 17-item India/DPDP/Razorpay table + script audit
│   ├── seo-checklist.md             # Schema, 301 map, pruning, no tiered links
│   ├── backend-security-contract.md # All 18 vulnerability rules + DB N+1/index schema
│   └── checkpoints/                 # 5 client deliverable stages (sitemap, style, videos)
├── public/
│   ├── og-image.png                 # 1200x630 Open Graph preview
│   └── frames/
│       ├── frame-00.webp            # Hero eager frame (1200x1200, q82)
│       ├── frame-01.webp ... 59.webp
│       └── thumb-*.webp             # 1:1 gallery/feature crops (lazy below fold)
└── src/
    ├── data/sembData.json
    ├── lib/pricing.ts               # Pure deterministic math + Zod schemas
    ├── lib/schema.ts                # JSON-LD builders
    ├── components/
    │   ├── Header.tsx               # Sticky nav + circular View Transitions theme wipe
    │   ├── HeroBuyBox.tsx           # Frame 0 + 3D tilt + pincode + sticky mobile bar
    │   ├── AnatomyScrub.tsx         # Sticky canvas WebP sequence + 6 feature pairs
    │   ├── CheckoutDrawer.tsx       # 3-step Anti-RTO drawer + swipe/collapse + WA gate
    │   ├── UxNotesModal.tsx         # Live Anti-RTO Margin Simulator
    │   ├── ToastStack.tsx           # Faster-exit stacked notifications
    │   ├── CookieBanner.tsx         # Consent gate
    │   ├── InitialsAvatar.tsx       # Colored-initials fallback component
    │   └── LegalLayout.tsx          # Shared wrapper for all 6 Razorpay routes
    └── pages/                       # Home, About, Contact, Pricing, Privacy, Terms, Refund
```

**Blender Rig (`lighting.mp4` + VRAM-friendly for RTX 3050 4 GB):** 5 cylindrical sub-meshes sharing one vertical axis (`~17 cm` tall), procedural anisotropic brushed brass + matte pewter-tin interior shaders, **`High key`** exposure, **`Window light`** / **`Soft light`** `45°` key, **`Rim light`** edge separator, gentle **`Bounce light`** fill (optional **`Chiaroscuro`** close-up for the `Tin Cross-Section` shot; zero `Neon` or `Teal and orange`). Export `48–60` `1200×1200` frames animating linear Z-axis separation to WebP `q82` (`< 2.5 MB` lazy-preloaded after Frame 0).

---

## 5. Complete Reel-by-Reel Traceability Matrix (Zero Silent Omissions)

| Source | Status in `SEMB` | Where / Why |
| --- | --- | --- |
| **`nudge.zip` (16 principles / 64 checks)** | **Applied** | Post-phase critique gate inside `AGENTS.md` Section J |
| **Reel 1 (`aislop.mp4` — 20 tells)** | **Applied (All 20 banned)** | `AGENTS.md` Section A (incl. `"quiet"`, `"real"`, `·`, cream, eyebrows, glows) |
| **Reel 2 (`ai_tweaks.mp4` — 17 fixes)** | **Applied (All 17)** | Meta/`og:image`, `60 fps`, unified hue, `whitespace-nowrap`, eased scrims, `slashed-zero`, group opacity, negative-pad highlight, tuned semantics, focus ring, `overflow-x: clip`, weight `>=400`, icon+word urgency, `100svh`, tinted CTA shadow, hung quotes |
| **Reel 3 (`1000334783.mp4` — 4 deltas)** | **Applied (All 4)** | Verified AA text, smooth-or-none motion, plain-English validation messages, `100svh` no-jump |
| **Reel 4 (`1000335006.mp4` — 10 notes)** | **Applied (All 10)** | Optical icon center, one radius scale, one overhead light, text-aligned ghost links, `<=3` sizes/section, tight groups, `1:1`/`4:5` crop lock, `#F9FBFA` / `#121815` soft themes, empty cart state, initials avatar fallback |
| **Reel 5 (`1000334798.mp4` — 3 precision)** | **Applied (All 3)** | `5px` micro-gaps, `+2px` play/chevron optical nudge, shared left alignment edges |
| **Reel 6 (`1000334776.mp4` — Fib HSB)** | **Applied + AA Adjusted** | `H=156°` seed documented; converted to Hex/`hsl()`; darkened for AA (raw fails noted) |
| **Reel 7 (`lighting.mp4` — 34 styles)** | **Applied (Selected fits)** | `High key`, `Soft light`, `Window light`, `Rim light`, `Bounce light`, optional `Chiaroscuro` (`Neon`/`Teal-orange` excluded by brief) |
| **Reel 8 (`1000334775.mp4` — 7 levers)** | **Applied (All 7)** | Section wipes, route transitions, label parallax, scrubbed Anatomy, pointer-gated cursor tilt, media clip reveal, micro-interactions |
| **Reel 9 (`1000334781.mp4` — 10 transitions)** | **7 Applied, 3 Held Back** | Built: `#1` dark-mode circular wipe, `#2` odometer, `#5` avatar fan-out, `#6` toast stack, `#7` swipe-to-remove, `#8` SVG check draw, `#10` delete collapse. Held back per pack restraint rules: `#3` headline text-decode, `#4` drag-lift (no reorderable list), `#9` blurred carousel (no hero card carousel) |
| **Reel 10 (`1000334785.mp4` — 20 transitions)** | **15 Applied, 5 Held Back** | Built: `#1` 3D tilt, `#2` staggered digits, `#3` blur text swap, `#6` icon swap, `#7` blur success check, `#8` neighbor avatar lift, `#9` spring card hover, `#10` decaying error shake, `#11` input clear dissolve, `#12` skeleton blurred reveal, `#13` trailing line reveal, `#16` dropdown morph, `#17` faster-exit toast, `#19` hover arrow open, `#20` checkbox draw. Held back per pack restraint rules: `#4` confetti, `#14–15` shimmer, `#5` gooey plus, `#18` like-button particles |
| **Reel 11 (`1000335003.mp4` — 7 sections)** | **Applied (All 7 in order)** | Hero, Proof (no fake reviews), Problem, Solution (6 features), How It Works (3 steps), FAQs, Final CTA + Footer |
| **Reel 12 (`1000334990.mp4` — 9 UX laws)** | **Applied (All 9)** | Section E of `AGENTS.md` |
| **Reel 13 (`1000335005.mp4` — 5 checkpoints)** | **Applied (All 5)** | Sitemap, `DESIGN.md`, hero walkthrough, full UX walkthrough, handover guide (native Fedora capture at ₹0) |
| **Reel 14 (`1000334797.mp4` — 5 perf)** | **Applied (All 5)** | Eager hero / lazy below fold, static config caching, optimistic steppers only, N+1 & DB index contract |
| **Reel 15 (`1000334787.mp4` — 18 security)** | **Applied (All 18)** | Frontend rules live + backend server contract documented in `docs/backend-security-contract.md` |
| **Reel 16 (`1000334784.mp4` — 17 legal/RZP)** | **Applied (All 17)** | All 6 pages, cookie banner, un-prechecked consent, DPDP minimization, script audit, Grievance `DEMO`, asset licenses |
| **Reels 17–19 (SEO + GSC Regex)** | **Applied (1 banned skipped)** | JSON-LD, semantic triples, 6 × 12-word regex FAQs, hub-and-spoke links, visual semantics, entity stacking; **Tiered Link Building excluded per Reel 18** |
| **Reels 20–21 (`10-3-1` & Blueprint)** | **Applied** | Verified post copy below + 3-pillar follow-up schedule |

---

## 6. Phased Antigravity Build Prompts

1. **Phase 1 — Foundation & Tokens:**
   Read `AGENTS.md` and `DESIGN.md`. Scaffold React + Vite + Tailwind CSS + Framer Motion + Zod + Lucide (`IBM Plex Sans`, `IBM Plex Mono`, `Noto Sans`). Wire all Light and Soft-Dark CSS variables from `DESIGN.md`, `<MotionConfig reducedMotion="user">`, `100svh`, `:focus-visible`, `overflow-x: clip`, `src/lib/pricing.ts` (strict Zod + deterministic price math), `src/data/sembData.json`, and all 6 legal route stubs with `AnimatePresence` page transitions. Stop after Phase 1 and run the **Shift Nudge 16-principle critique** from `AGENTS.md` Section J.

2. **Phase 2 — Hero + 7-Section Structure:**
   Build Header (circular View Transitions dark-mode wipe, negative-padding active nav), Hero Buy Box (`loading="eager"` Frame 0, pointer-gated 3D tilt, `layoutId` variant switch, odometer price, pincode checker with skeleton blur, input clear dissolve, decaying error shake, sticky mobile bar), Honest Proof strip (initials avatar fan-out), Problem Statement, Anatomy scrub (`<canvas>` + 6 Feature+Benefit `1:1` cards + Tin cross-section toggle), How It Works (3 brew + 3 buy steps), Specs/Comparison/Shipping ledgers, 6 regex-verified FAQ `H2`s with 2-sentence answers, Final CTA, and Razorpay-ready Footer with Cookie Banner. Run `AGENTS.md` Section J critique.

3. **Phase 3 — Anti-RTO Checkout, UX Simulator & Toasts:**
   Build `CheckoutDrawer.tsx` (empty state, swipe-to-remove + delete collapse, optimistic steppers with rollback hook, `Step 1 of 3` bar, UPI-first option with morphing app dropdown, un-prechecked SVG-draw consent checkbox, plain-English validation, simulated WhatsApp COD gate with live `Switch to UPI & save ₹100` price drop, SVG checkmark draw `SMB-2604`), `UxNotesModal.tsx` (live Anti-RTO margin simulator), and faster-exit `ToastStack.tsx`. Run Section J critique.

4. **Phase 4 — SEO, Compliance Docs & Pre-Launch QA:**
   Wire `src/lib/schema.ts` (`Organization`, `Product`, `FAQPage`, `BreadcrumbList`), unique meta/`og:image` tags, generate `docs/asset-licenses.md`, `docs/compliance-audit.md`, `docs/seo-checklist.md`, and `docs/backend-security-contract.md`. Audit every file against `AGENTS.md` Section A–I. Test at `375px`, `1440px`, and on iQOO 12 before recording.

---

## 7. Launch LinkedIn Post Draft (`10-3-1` Verified — All Lines `<= 10` Words)

*Pillar: **`SELL` / Case Study** (follow up with **`EDUCATE`**: why `₹100` beats `₹150` UPI discounting, and **`STORYTELL`**: catching design drifts in your own spec before building).*

```text
Most 3D product pages look great on a MacBook.
They leak buyers, margin, and trust on Indian phones.

So I built Semb No. 1, a brass brewer concept.
Every section tackles one Cash-on-Delivery Return-to-Origin leak.

Hero shows a live six-digit pincode ETA immediately.
Scroll scrubs a five-part Blender brass assembly smoothly.
Checkout defaults to UPI with an instant ₹100 discount.
COD stays upfront at ₹49 plus WhatsApp confirmation.
One tap switches COD orders back to UPI instantly.

Added a margin simulator inside the UX Notes drawer.
In my model, ₹100 off beats ₹150 per 100 orders.

A crisp checkout saves margin that flashy animations never recover.
```

*(Put `https://sa-sanush.github.io/My-portfolio/` and your contact email in the first comment, record a crisp 20-second `30–60 fps` Fedora screencast with zero idle pauses, and clearly caption the post as a concept demo.)*
