# SEO, AI Search (AEO/GEO) & GSC Checklist — SEMB (Semb No. 1)

## Entity Stacking & Semantic Triples
- **Entity Name:** `SEMB (Concept Demo)`
- **Creator / Founder:** `S A Sanush`
- **Canonical Portfolio Link (`sameAs`):** `https://sa-sanush.github.io/My-portfolio/`
- **Core Semantic Triples (encoded in `src/lib/schema.ts`):**
  - `SEMB (Concept Demo)` → `founded by` → `S A Sanush`
  - `SEMB (Concept Demo)` → `offers` → `Semb No. 1 Brass Brewer`
  - `Semb No. 1 Brass Brewer` → `material` → `1.4 mm spun brass with hand-tinned kalai interior`

## JSON-LD Structured Data (`src/lib/schema.ts`)
- Injected cleanly using `script.textContent = JSON.stringify(...)` (zero `dangerouslySetInnerHTML`).
- Includes `Organization`, `BreadcrumbList` (all 7 routes), `Product` (no `aggregateRating` / `reviewCount` / fake stars), and `FAQPage`.

## Verified FAQ `H2` Headings (GSC Regex `^(\S+\s+){7,}\S+$`)
All 6 FAQ headings live in one canonical module (`src/data/faqs.ts`) shared by `HomePage.tsx` and `src/lib/schema.ts`, each exactly **12 words** with a self-contained 2-sentence answer (*Passage Optimization*):
1. `How do you care for a hand-tinned brass coffee filter at home?`
2. `Does solid spun brass tarnish or change the taste of filter coffee?`
3. `What coffee grind size works best inside the Semb No. 1 brewer?`
4. `How does WhatsApp verification work on Cash on Delivery orders in India?`
5. `Why is there a ₹49 handling fee on Cash on Delivery orders?`
6. `What is the return and refund window for unused Semb brass brewers?`

## Hub-and-Spoke Internal Linking & Visual Semantics
- `/` links down to all 6 policy/info routes (`/about`, `/contact`, `/pricing`, `/privacy`, `/terms`, `/refund`) via `Footer.tsx`.
- `LegalLayout.tsx` provides a persistent cross-link bar across all 6 policy routes plus a direct return link to `/`.
- Image filenames are descriptive (`hero-assembled.webp`, `thumb-plunger.webp`, `thumb-filter-base.webp`, `thumb-tin-interior.webp`) with matching `alt` text.

## Pre-Launch SPA Note (OG & Meta Tags)
- Client-side `useEffect` updates `document.title`, `<meta name="description">`, and `<link rel="canonical">` for browsers and JS-executing crawlers.
- **Important deployment note:** Social scrapers on WhatsApp and LinkedIn do not execute JavaScript. If policy routes need unique Open Graph preview cards later, add static pre-rendering (`vite-ssg` / SSR) at deploy time.

## Ongoing Hygiene & Explicit Exclusions
- **`301` Redirect Map Template:** Reserve permanent `301` redirects when renaming URLs in future redesigns (e.g., `/shipping` → `/pricing`, `/returns` → `/refund`).
- **Content Pruning & Publishing Cadence:** Consolidate thin placeholder pages before scaling; maintain steady publishing velocity instead of one-off bursts.
- **EXPLICIT BAN — Tiered Link Building:** **DO NOT** use tiered link building or "layers of cheaper links" on this site or client projects (crosses into Google link-spam risk).
