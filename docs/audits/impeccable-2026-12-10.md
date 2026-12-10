# Impeccable audit, 2026-12-10

Scope: all 79 routes of the production build at commit 5cffb24 (`next start`). This is the build with the original GARTS logo, Quicksand + Open Sans, and the reordered homepage.
Evidence:
- Impeccable detector (engine 0.1.35, skill 4.13.1) at 1280x800 and 390x844, plus a source scan.
- axe-core (WCAG 2.2 A/AA + best practice) at 1280 with motion and at 390 with reduced motion.
- Keyboard tab-through of /, /contact and /work at both widths.
- LCP, CLS and transfer-weight measurement.
- Font-subset trace.

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 3 | 0 axe violations on 79 pages at both widths. Exactly one h1 and one `main` per page, every image has alt text, and focus is visible and in view at every tab stop checked. Text-resize and screen-reader passes were not repeated this round. |
| 2 | Performance | 3 | LCP 168-304 ms, CLS 0 everywhere. But 68 KB of the 139 KB of fonts on every page are two extra Open Sans subsets fetched for a single glyph, the "→" arrow. |
| 3 | Theming | 3 | Tokens hold across all grounds. Raw hex appears only in the OG image, theme-color, decorative product frames and SurveyLens data colours. The `#f5f3ec` paper ground trips the cream-palette rule. |
| 4 | Responsive Design | 3 | No horizontal overflow at 320/390/1024/1440. On phones, multi-line display-face paragraphs keep heading leading (1.06-1.22): 24 hits on 15 pages. |
| 5 | Implementation Integrity | 2 | PASS, but a tracked-caps kicker sits above the heading on 39 pages (55 instances on phone), and Open Sans, flagged as overused, carries 84-93% of all text. |
| **Total** | | **14/20** | **Good (address weak dimensions)** |

## Implementation Integrity Verdict

**Pass.** The site still expresses a GARTS-specific system:
- The original logo lockup is in the header and footer.
- The field-atlas grounds (paper, sunken, forest, midnight) are applied through tokens.
- The real project record behind /work and the sector pages is there.
- Quicksand headings echo the logo's monoline "GARTS" letterforms.

The drift is a repeated pattern rather than one-offs:
- Nearly every hero and many sections open with a small tracked-caps label above the heading. Impeccable bans this kicker-above-heading pattern outright, and it is the single most "templated" signal left on the site.
- The text face is a high-frequency default that adds no voice of its own.

Verified false positives:
- **low-contrast on the home SurveyLens.** The VARI scale numbers sit above the swatches, on the card ground, not on the swatch colours the detector sampled.
- **repeating-stripes-gradient.** These are the atlas graticule lines (`home.css:33,38`), a data-viz device.
- **side-tab on /contact.** This is the deliberate non-colour cue for the selected route, and it keeps working in forced colours (`globals.css:321`).
- **gray-on-color on /what-we-do.** `#a9b6c4` on `#15283f` measures 7.2:1 and is tinted to the midnight ground.

## Executive Summary

- Audit Health Score: **14/20** (Good)
- Issues: **P0 0 · P1 0 · P2 5 · P3 1**
- Top issues:
  1. Kicker labels above headings on 39 pages (P2, integrity).
  2. Display-face paragraphs set at heading leading on phones (P2, responsive/typography).
  3. Open Sans flagged as an overused default carrying about 90% of the text (P2, integrity). This ties into the font-pairing review.
  4. The "→" glyph costs 68 KB of font on every page (P2, performance).
  5. "Key facts" heading jammed against the block above on three UNHCR case studies (P2, layout).
- Next steps:
  1. Settle the text face (see the pairing options).
  2. Then run typeset and distill passes together, since both touch the same heading blocks.

## Detailed Findings by Severity

### P2

**[P2] Kicker labels above headings across the site**
- **Location:**
  - Case-study hero ("Case study · Evaluation") in `src/components/work/CaseStudy.tsx`.
  - Product hero eyebrow (`p.text-[color:var(--hue)]`) in `src/components/solutions/ProductHero.tsx`.
  - Home hero ("Research · Data · GIS · Digital systems") in `src/components/home/HomeHero.tsx`.
  - `sc-label` section kickers across about, sectors and capabilities.
  - Counts: 43 instances on 27 pages at 1280, 55 on 39 pages at 390. hero-eyebrow-chip adds 13 pages.
- **Category:** Implementation Integrity
- **Impact:** The same label-then-heading pattern opens almost every block, so the label stops carrying information and reads as template scaffolding. Readers learn to skip it, and the heading loses the first-read position.
- **Recommendation:**
  - Fold the useful part into the heading or the line after it (for example, "Evaluation · 2023 · Kenya" as a meta line below the h1).
  - Drop section kickers that only repeat the heading.
  - Keep labels only where they add a fact: dates, product family, sector.
- **Suggested command:** `/impeccable distill`

**[P2] Display-face paragraphs keep heading leading on phones**
- **Location:**
  - `src/components/solutions/ProductSections.tsx:35`: `sc-display` positioning paragraph at 1.06. It reaches 7 lines at 390 and leaves "analysis." as a straggler on /solutions/geoportal.
  - `src/components/sectors/SectorSections.tsx:177`: challenge paragraphs at 1.12 on all six sector pages.
  - `src/app/about/approach/page.tsx:63`: blockquote at 1.22.
  - Counts: 24 hits on 15 pages.
- **Category:** Responsive Design
- **Impact:** Lines set for a two-line headline crowd together once the same style runs to five to seven lines on a phone. Quicksand's large x-height makes the ascenders and descenders touch.
- **WCAG/Standard:** Readability guidance only. Not a 1.4.12 failure, because user spacing overrides still apply.
- **Recommendation:**
  - Give display-face paragraphs their own leading token (about 1.25-1.3) instead of `sc-display`'s `--sc-leading-none`.
  - Keep 1.06-1.12 for true headings only.
- **Suggested command:** `/impeccable typeset`

**[P2] Text face is a flagged default (Open Sans, 84-93% of text)**
- **Location:** `src/app/layout.tsx` (`Open_Sans`), `--sc-font-text` in `src/app/globals.css`.
- **Category:** Implementation Integrity
- **Impact:** Open Sans was restored from the old site for continuity, but it carries almost all the reading text and gives the brand no voice. The logo's own tagline is set in a Franklin-style gothic, not Open Sans. Quicksand alone has to carry identity, and only in headings.
- **Recommendation:**
  - Replace the text face with one drawn from the logo.
  - Libre Franklin matches the lockup's "GeoAnalytics Research & Technology Solutions" line.
  - Keep Quicksand for headings. See the pairing options delivered with this audit.
- **Suggested command:** `/impeccable typeset`

**[P2] One arrow glyph pulls two extra font subsets on every page**
- **Location:**
  - "→" (U+2192) in link cues such as "All solutions →" and the case-study next/previous links: 9 uses on a case study.
  - Rendered in Open Sans, which keeps U+2192 outside its latin subset.
- **Category:** Performance
- **Impact:** 22 KB + 46 KB of extra woff2, 68 of the 139 KB font payload, downloaded to draw arrows. LCP is unaffected today, but it is the largest avoidable transfer on text-only pages.
- **Recommendation:**
  - Draw the arrow as an inline SVG or CSS icon inside the existing `aria-hidden` span.
  - If the text face changes, confirm the new face's latin subset covers any glyph kept.
- **Suggested command:** `/impeccable optimize`

**[P2] "Key facts" heading jammed against the block above**
- **Location:**
  - `src/components/work/CaseStudy.tsx:319-321`: short-record variant, 0 px above vs 24 px below.
  - "The brief": 16 px above vs 32 px below.
  - Pages: /work/unhcr-protection-livelihoods-tpm-mudug-galgadud, /work/unhcr-gbv-cccm-tpm-puntland, /work/unhcr-refugee-education-tpm-puntland.
- **Category:** Responsive Design / layout
- **Impact:** The heading reads as the tail of the previous block instead of the start of its own, on the pages that already have the least structure.
- **Recommendation:** Give the short-record variant section spacing like the full case study: space above each h2 should be at least 1.5x the space below.
- **Suggested command:** `/impeccable layout`

### P3

**[P3] Paper ground trips the cream-palette rule**
- **Location:** `--g-paper` (`rgb(245 243 236)`) on every page.
- **Category:** Theming
- **Impact:** Low. The warm paper is part of the field-atlas system and pairs with forest and midnight. But it is also a common AI-site default and sits slightly apart from the logo's cool blue.
- **Recommendation:** Consider cooling the paper a few degrees toward the logo blue, or keep it and record the reason in the blueprint.
- **Suggested command:** `/impeccable colorize`

## Patterns & Systemic Issues

- **Label above heading is the default opening move.** It appears in heroes, sections and cards, on half the routes. It needs a rule in the blueprint ("labels carry facts, not categories"), not page-by-page fixes.
- **One leading token serves two jobs.** `sc-display` is used for both headlines and multi-line display paragraphs, so every new display paragraph inherits headline leading.
- **Typeface choice was made for continuity, not voice.** The text face is the old site's, while the logo points somewhere more specific.

## Positive Findings

- Zero axe violations on all 79 routes at desktop and phone. One h1 and one `main` per page, alt text on every image.
- Keyboard focus is visible on every stop checked (125 on the homepage). Focus never lands on a hidden or off-screen element.
- Core Web Vitals are excellent: LCP under 310 ms and CLS 0 on every route.
- No horizontal overflow at 320-1440 px. The only wide element is the intentional product-image bleed on solution pages.
- The token system holds on all four grounds. The source scan found nothing.
- The restored logo lockup and Quicksand headings give the site a recognisable GARTS face.

## Recommended Actions

1. **[P2] `/impeccable typeset`**: settle the text face (Quicksand + Libre Franklin recommended), and give display-face paragraphs their own 1.25-1.3 leading (ProductSections.tsx:35, SectorSections.tsx:177, approach blockquote).
2. **[P2] `/impeccable distill`**: remove or fold the kicker labels above headings on 39 pages, keeping only labels that carry a fact.
3. **[P2] `/impeccable optimize`**: replace the "→" text glyph with an inline icon to drop 68 KB of font per page.
4. **[P2] `/impeccable layout`**: fix the "Key facts" and "The brief" heading spacing on the short UNHCR case studies.
5. **[P3] `/impeccable colorize`**: decide whether the paper ground should cool toward the logo blue.
6. **`/impeccable polish`**: final pass after the above.
