# India Pre-Launch Legal & Razorpay Compliance Audit — SEMB (Demo Concept)

> **Disclaimer:** This document is a pre-launch **QA sweep — not legal advice**. Actual policy wording, GST invoicing, and merchant disclosures must be reviewed by qualified Indian legal counsel and the client prior to processing payments.

## 17-Item Pre-Launch & Razorpay Readiness Matrix

| # | Check | Status | Evidence / Location |
| --- | --- | --- | --- |
| 1 | Privacy Policy page (`/privacy`) | Ready (stub) | `src/pages/PrivacyPage.tsx` (data collected, purpose, minimization) |
| 2 | Terms & Conditions page (`/terms`) | Ready (stub) | `src/pages/TermsPage.tsx` (concept scope, non-binding notice) |
| 3 | Refund & Cancellation page (`/refund`) | Ready (stub) | `src/pages/RefundPage.tsx` (`7-day` returns, `5–7 business days` refund) |
| 4 | Cookie consent banner | Implemented | `src/components/CookieBanner.tsx` (blocks non-essential scripts until opt-in) |
| 5 | Explicit un-prechecked form consent checkbox | Implemented | `src/components/CheckoutDrawer.tsx` Step 2 (`consent` defaults `false`) |
| 6 | Data minimization (`DPDP Act, 2023`) | Implemented | Checkout collects only Name, Mobile, Pincode, Address, optional Landmark (zero DOB/gender/occupation) |
| 7 | Audit analytics & third-party embeds | Verified | See Third-Party Script Audit Table below |
| 8 | Business name, address, email, phone in footer | Implemented | `src/components/Footer.tsx` (clearly tagged `DEMO CONCEPT`) |
| 9 | Grievance Officer (`IT Rules, 2021`, `48 hours`) | Implemented | `src/components/Footer.tsx` + `LegalLayout.tsx` (`DEMO` placeholder) |
| 10 | Remove fake reviews / generic testimonials | Verified | Zero reviews, star counts, or `aggregateRating` in UI or JSON-LD |
| 11 | No unprovable superlatives | Verified | No claims like "India's best" or "100% eco-friendly" (`Semb No. 1` is the fictional model name) |
| 12 | No fake countdown timers | Verified | Zero resetting timers in UI |
| 13 | No hidden charges | Verified | `₹49` COD handling fee and `₹100` UPI savings displayed before checkout |
| 14 | Verify image copyrights | Verified | Tracked in `docs/asset-licenses.md` (own procedural placeholders + OFL fonts + MIT icons) |
| 15 | Meaningful `alt` text on every image | Verified | All `<img>` tags carry descriptive `alt` text matching the view |
| 16 | Flag Indian statutory references | Documented | See Statutory Overview below |
| 17 | `About`, `Contact`, and `Pricing` pages | Ready (stubs) | `/about`, `/contact`, `/pricing` routed and cross-linked |

## Third-Party Script Audit Table

| Script / Embed | Purpose | Status in Demo Build | Rule Before Live Launch |
| --- | --- | --- | --- |
| Google Fonts (`IBM Plex`, `Noto Sans`) | Typography | Active | Consider self-hosting `.woff2` for stricter privacy |
| Google Analytics 4 (`GA4`) | Traffic analytics | Disabled / Not loaded | Gate behind `CookieBanner` explicit opt-in |
| Meta Pixel | Ad attribution | Disabled / Not loaded | Gate behind `CookieBanner` explicit opt-in |
| YouTube / Video embeds | Product demos | Disabled / Not loaded | Gate behind `CookieBanner` explicit opt-in |
| Google Maps embed | Store location | Disabled / Not loaded | Allowed if needed on `/contact` |
| Third-party chat widgets | Support chat | Removed | Avoid un-audited scripts |

## Statutory Overview (QA Reference)

- **Information Technology Act, 2000** & **IT (Intermediary Guidelines) Rules, 2021** — Grievance Officer disclosure (`48 hours` response box).
- **Consumer Protection Act, 2019** & **Consumer Protection (E-Commerce) Rules, 2020** — Mandatory seller details, transparent pricing/fees, cancellation/refund disclosures.
- **Digital Personal Data Protection (DPDP) Act, 2023** — Data minimization, explicit un-prechecked consent.
- **DPDP Rules, 2025** — Principal obligations noted as effective **May 13, 2027**.
- **Designs (Amendment) Bill, 2026** *(introduced Dec 28, 2026)* — **PENDING — not enacted law yet.** Never describe or enforce it as active statutory rules.
