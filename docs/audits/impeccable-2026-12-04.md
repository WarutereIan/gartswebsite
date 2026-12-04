# Impeccable Audit: GARTS Africa website

Commit d5f3201, production build at http://localhost:3100 (home page title: "GARTS Africa: turning knowledge into action").

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 3 | Inline links marked by colour alone (SC 1.4.1, Level A) on /what-we-do (1.82:1), /about and /about/team captions (2.22:1, 2.06:1) and all six sector captions (1.00:1). Keyboard focus also lands on home rail cards left at 0.55 opacity ('Request a demo' at 3.33:1), and the contact route picker's amber focus ring measures 1.87:1 on paper |
| 2 | Performance | 3 | Decorative ContourField path data is about 70% of gzipped HTML on most pages (/contact 67.9 KB to 18.0 KB without it, /work 145.6 KB to 36.6 KB) and of RSC prefetch bytes. A case study pulls 408 KB of prefetch. LCP (1.1-2.3 s on slow 4G with 4x CPU) and CLS still pass |
| 3 | Theming | 3 | Ground-aware token system holds on all 79 pages, but the site never declares itself light-only: under browser force-dark the DIMES 'Request a demo' label falls to 1.23:1. Selected states rely on fill alone and vanish in forced colours |
| 4 | Responsive Design | 3 | The pinned home solutions rail switches on by width alone. On landscape phones (932x430, 915x412, 896x414) and short laptop windows (1024x600) its taglines and every 'Explore' link are clipped by the 100vh stage |
| 5 | Implementation Integrity | 3 | PASS: a coherent, GARTS-specific field-atlas system. Drift at the edges: case-study body copy runs 86-90 characters per line, the finer type tiers are hand-rolled, and stock IDMIS/ELMS photos appear unlabelled beside real product screens |
| **Total** | | **15/20** | **Good (address weak dimensions)** |

## Implementation Integrity Verdict

**PASS.** The build expresses a coherent system that belongs to GARTS (field research, M&E and GIS in East Africa) and could not be swapped onto an unrelated product. Verified evidence:

- **The signature device computes, it does not decorate.** `src/components/home/vari.ts` defines VARI = (G-R)/(G+R-B) and `SurveyLens.tsx` computes the index from the cover photograph's pixels. The readout is hidden without JS (`home.css:117`, `html:not(.js) .atlas-lens__live { display: none }`), so no static fake claim ships.
- **Numbers come from the content layer.** Footprint map counts, the sector x capability matrix (`SectorMatrix.tsx:54`) and the team 'On record' counts (`DisciplineIndex.tsx:61`) derive from `content/*.json`. Published organisation figures carry their own attribution. A grep of `src/` (excluding vendor) for lorem, TODO, FIXME, dummy or Math.random returns nothing.
- **One vocabulary across page families.** A single mono label schema (type / place / year, for example "EVALUATION KENYA, ETHIOPIA 2025"), four ground classes with hard cuts and full token restatement (`globals.css` `.ground-*`), seeded ContourField line work and one EnquiryBand close on 14 routes.
- **Thin records are honest.** 'Project record' vs 'Case study' typing and the aside "A short project record: the published detail here is limited" (seen on /work/unhcr-education-shelter-tpm-baidoa).
- **Detector triage.** Of the detector's antipattern types, most are intentional, documented system devices or false positives after measurement: eyebrow-chip (computed as an unboxed `.sc-label` carrying real taxonomy), kicker-above-heading (57 of 61 are content data labels), cream-palette (the documented `--g-paper` ground, BLUEPRINT §3), italic-serif-display (only the `<em>` is italic), gray-on-color (midnight ink-soft on surface, 7.23:1), low-contrast on the VARI ticks (they sit on paper, 6.81:1), repeating-stripes (the documented graticule rulers). True positives are minor and reported below: line-length (integrity-02 measure), straggler (text-pretty), oversized-h1 (Laikipia title), undersized-ui-text and part of heading-rhythm ('The brief').

The drift that holds the dimension at 3 rather than 4 is at the edges, not in the core: hand-rolled measure and type tiers, two missing-image fallbacks, and the 'Illustrative image' rule applied in 3 of 6 render sites. None of it weakens the verdict.

## Executive Summary

- **Audit Health Score: 15/20 (Good).** Every dimension sits at 3: solid foundations with specific, contained gaps.
- **Issues found: 25.** P0: 0, P1: 3, P2: 16, P3: 6.
- **Top issues:**
  1. **[P1]** Inline links inside running text are marked by colour alone (SC 1.4.1, Level A) on /what-we-do, /about, /about/team and all six /sectors/* pages, at 1.00-2.22:1 against surrounding text.
  2. **[P1]** Keyboard users tabbing the home solutions rail land on IDMIS, ELMS and the 'Request a demo' CTA at 0.55 opacity (CTA text 3.33:1), every time, because `--settle` is never recomputed after the focus jump.
  3. **[P1]** The /contact route picker's focus ring is amber `#f0a530` on paper at 1.87:1, bypassing the site's own ground-relative focus fix.
  4. **[P2]** Decorative contour path data ships three times (HTML, RSC flight data, every prefetch) and makes up about 70% of gzipped HTML and prefetch bytes site-wide.
  5. **[P2]** The pinned solutions rail clips its taglines and 'Explore' links on landscape phones and short laptop windows; at 1024x600 a focused Explore link is fully hidden.
- **Next steps:** fix the three P1s first (all are small, single-component changes), then declare `colorScheme: 'only light'` and add forced-colours state cues, then take the contour weight and prefetch together in one optimisation pass, and finish with the type and measure tokens.

### How this was checked

The Impeccable detector ran on all 79 sitemap pages at two viewports (1280x800 and 390x844) and on `src/`. Each dimension was then audited in headless Chromium (Playwright with CDP) against the production build, and every finding was re-measured by an independent adversarial verifier; refuted claims were dropped and severities corrected. Runs included: axe-core 4.14.1 on all 79 pages at both widths; a computed-background contrast scan and a link-distinguishability scan of all 79 pages; keyboard tab traces, forced-colours, reduced-motion and Chromium force-dark emulation; the contact form with and without JS; overflow and text-overlap scans of all 79 pages at 320, 390, 768, 1024 and 1440; text-only enlargement at 20, 24 and 32px default font size; pinned-stage fit at desktop heights 560-900 and landscape phones (932x430, 915x412, 896x414); synthesised touch gestures on the rail, survey lens, map viewer, embeds, table and drawer; document and RSC weight for all 79 URLs; LCP, CLS and long-animation-frame traces on 12 routes at 390 (DPR 3) and 1440 (DPR 2) with slow 4G and 4x CPU throttling. **Not tested:** real screen readers (NVDA, JAWS, VoiceOver), Safari/WebKit and Firefox, physical devices and pinch-zoom, real Windows High Contrast and Samsung Internet's dark mode (emulation was the proxy), interaction-level INP, and the content of the third-party gartsafrica.com map iframes. Absolute timings come from a local server and are indicative.

## Detailed Findings by Severity

### P0 Blocking

None.

### P1 Major

**[P1] Inline links distinguishable by colour alone**
- **Location:** `src/components/capabilities/ConnectedDelivery.tsx:137,145` (/what-we-do 'Digital products' card); `src/components/about/FieldFrame.tsx:49` (/about, /about/team figcaptions); `src/components/sectors/SectorSections.tsx:74` (all six /sectors/* hero captions); the `.link-line` rule in `src/app/globals.css:164-166`
- **Category:** Accessibility
- **Impact:** Readers with low vision or colour-vision deficiency cannot tell that product, project and case-study names are links. Touch users never see the hover-only underline, so these are effectively hidden navigation.
- **Evidence:** at rest all have `text-decoration: none`, `background-size: 0% 1px` and weight 400, same as the sentence. /what-we-do: `#eef1f4` in `#a9b6c4` text = 1.82:1. /about caption: `#13201a` in `#4b5750` = 2.22:1. /about/team: 2.06:1. /sectors/health-nutrition: 1.00:1 (link inherits the caption colour).
- **WCAG/Standard:** WCAG 2.2 SC 1.4.1 Use of Color (Level A), failure F73
- **Recommendation:** Inside running text give links a resting underline, as `CoverPlate.tsx:71` already does (`underline decoration-1 underline-offset-[0.2em]`). Keep the grow-on-hover `.link-line` for standalone links only.
- **Suggested command:** `/impeccable harden`

**[P1] Contact route picker focus ring is amber on paper at 1.87:1**
- **Location:** `src/components/contact/EnquiryForm.tsx:286` (`has-focus-visible:outline-accent` on the route `<label>`), /contact
- **Category:** Accessibility, Theming
- **Impact:** Tab focus lands on the already-checked card, whose fill does not change, so the pale ring is the only sign of focus. It barely shows on paper.
- **Evidence:** computed outline solid 2px `rgb(240,165,48)` on `#f5f3ec` = 1.87:1 (1.98:1 against the card fill). The global rule at `globals.css:167-168` (`:focus-visible { outline-color: var(--accent-text) }`, 4.93:1) reaches only the sr-only input, not the label. Its comment records that amber is about 1.9:1 on paper. The similar class at `MapFigure.tsx:250` is fine because it sits in a ground-midnight dialog (8.28:1).
- **WCAG/Standard:** WCAG 2.2 SC 1.4.11 Non-text Contrast (focus indicator), SC 2.4.7 Focus Visible
- **Recommendation:** Use `has-focus-visible:outline-accent-text` (deep amber `#9a5a00`, 4.93:1), or drop the colour class so the global rule applies. Restrict `outline-accent` to forest and midnight grounds, with a grep check in CI.
- **Suggested command:** `/impeccable harden`

**[P1] Keyboard focus on the home rail's last cards leaves them at 0.55 opacity**
- **Location:** `src/components/home/home.css:248-249` (`opacity: calc(0.55 + 0.45 * var(--settle))`); `src/components/home/RailSettle.tsx:30-42` (`--settle` updated only on scroll and resize) and `:49-64` (focusin does an instant `scrollTo`); route /, 861px and wider, no reduced-motion preference
- **Category:** Accessibility
- **Impact:** Every keyboard user who tabs through the home page reaches IDMIS, ELMS and the 'Request a demo' CTA (the page's main conversion) dimmed below AA, and they stay dimmed until a wheel or touch scroll, which keyboard users do not do.
- **Evidence:** three fresh tab runs with 0.4-1.3 s pauses all gave IDMIS, ELMS and 'Request a demo' at opacity 0.55 (`--settle` 0.000) while in view (left 949px at 1280). CTA text `#0d1c2e` on `#f0a530`, composited over midnight = 3.33:1 (8.28:1 at full opacity). Card body text is about 3.4:1. Wheel scrolling settles the outro at about 0.9, so this is the keyboard and instant-jump path specifically.
- **WCAG/Standard:** WCAG 2.2 SC 1.4.3 Contrast (Minimum)
- **Recommendation:** Set `--settle` to 1 on the item that receives focus. After a focus jump, recompute `--settle` in a short rAF loop until the engine's pan finishes. Better still, dim only the imagery and keep text at full opacity, or raise the floor to at least 0.70 on midnight (ink-soft 4.74:1, amber 4.64:1).
- **Suggested command:** `/impeccable animate`

### P2 Minor

**[P2] Decorative contour SVG path data dominates every document and RSC payload**
- **Location:** `src/components/ui/ContourField.tsx:84-99` (inline `<path d>` per ring), rendered from SiteFooter (every page), PageHero, CaseStudy, EnquiryBand, WorkIndex and others; `src/app/not-found.tsx:13` (seed 404, serialised into every page's RSC `notFound` slot)
- **Category:** Performance
- **Impact:** Most HTML bytes on every page are aria-hidden background lines at 0.09-0.4 opacity. They ship as SVG markup, again as RSC flight JSON, and again in every prefetch, so visitors on metered mobile data pay for them repeatedly. LCP and CLS still pass, so the cost is data and parse time.
- **Evidence:** gzipped with and without path data: / 134.4 to 77.3 KB, /contact 67.9 to 18.0 KB, /privacy 55.4 to 17.9 KB, /work 145.6 to 36.6 KB, /what-we-do/digital-systems 133.1 to 35.6 KB. The not-found ContourField class string appears in the payload of pages that never render it. On a case study, 393 KB gz of prefetch RSC drops to 120 KB without paths. The d5f3201 change (24 segments, integer coordinates) holds; the duplication remains.
- **WCAG/Standard:** Core Web Vitals / transfer budget
- **Recommendation:** Pre-render each seed to a static, long-cached `/contours/<seed>.svg` and use it as an `<img>` or a `mask-image` tinted with `background-color: currentColor`. Or compute the paths on the client from the seed after hydration. Move the not-found decoration out of the root notFound tree, or drop it.
- **Suggested command:** `/impeccable optimize`

**[P2] Viewport prefetch pulls 73-408 KB of RSC per page view**
- **Location:** `src/components/layout/SiteHeader.tsx:201` (logo Link to /) and the desktop primary nav Links at about `:243` and `:259`; `src/components/work/CaseStudy.tsx:43` (sector and capability meta links)
- **Category:** Performance
- **Impact:** The d5f3201 fix turned prefetch off for long lists, but the always-visible header and short link clusters still fully prefetch on every page. A case-study view downloads about five times its own document in prefetches.
- **Evidence:** at 1440: / 15 requests, 164.8 KB; /work/dimes-idms-multi-project-me-system 25 requests, 407.9 KB (6 sector pages, 2 capability pages, /, /work, /insights, /contact) against an 80.9 KB document; /contact at 390 fetches / three times (72.8 KB) via the logo.
- **WCAG/Standard:** Network efficiency
- **Recommendation:** Set `prefetch={false}` (intent prefetch) on the header logo, the primary nav links and the case-study meta cluster. Fixing the contour weight shrinks every remaining prefetch by about 70%.
- **Suggested command:** `/impeccable optimize`

**[P2] Forced style and layout in project scroll code**
- **Location:** `src/components/layout/SiteHeader.tsx:47` (reads `window.scrollY` in a scroll listener); `src/components/home/RailSettle.tsx:33-37` (`getBoundingClientRect` then `style.setProperty('--settle')` per item in one loop)
- **Category:** Performance
- **Impact:** RailSettle interleaves a layout read and a style write for each item, textbook read/write thrashing. The header read runs straight after the vendored engine dirties layout, forcing a second pass in the same event. Small at 1x CPU, but it adds up on throttled phones.
- **Evidence:** home at 1440, 4x CPU, full wheel scroll: header handler 125 calls, 238 ms, 200 ms of it forced layout; RailSettle 37 calls, 75 ms, 54 ms forced. Frame p95 33 ms in the verifier's run.
- **WCAG/Standard:** Avoid layout thrashing (batch reads before writes)
- **Recommendation:** Drive the header's scrolled state from an IntersectionObserver on a sentinel at the top of the page. In RailSettle, read all rects first, then write all values, or derive positions from the rail's transform and cached offsets. This pairs naturally with the rail opacity fix above.
- **Suggested command:** `/impeccable optimize`

**[P2] SurveyLens VARI computation runs as one non-yielding 90-110 ms task**
- **Location:** `src/components/home/SurveyLens.tsx:402-446` (`compute()`: getImageData, per-pixel loop, putImageData) and `:459-460` (`requestIdleCallback` with timeout 2000, deadline ignored); `WORK_W = 640` at `:27`
- **Category:** Performance
- **Impact:** The largest project-owned task on home load. A tap, menu open or key press during it waits, which hurts INP on mid-tier phones.
- **Evidence:** 4x CPU: 109 ms task in a 129 ms frame (66 ms blocking) at 1440 DPR 2; 92 ms (50 ms blocking) at 390 DPR 3.
- **WCAG/Standard:** INP / long tasks over 50 ms
- **Recommendation:** Process rows in slices while `deadline.timeRemaining()` exceeds a few ms and reschedule the rest, or move classification to a Worker with OffscreenCanvas. Dropping `WORK_W` to 400 cuts the work about 2.5x with no visible difference at lens scale.
- **Suggested command:** `/impeccable optimize`

**[P2] Home hero shifts about 33px when the survey lens activates**
- **Location:** `src/components/home/SurveyLens.tsx:546-547` (empty readout `<p>` with `min-h-[1.2em]` beside VariKey in a wrapping row)
- **Category:** Performance
- **Impact:** The readout fills, the colour key wraps to a second line, and because the hero column is vertically centred the photo, caption and key all jump while the reader is looking at them. The only layout shift found on 12 measured routes.
- **Evidence:** CLS 0.0519 at 1440 (row grows 20px to 53px; FIGCAPTION y627.9 to y661.1), 0.0429 at 1280, 0.0171 at 1024. Every other measured route: 0.000.
- **WCAG/Standard:** CLS (Core Web Vitals)
- **Recommendation:** Reserve the final height: a two-line `min-height` at the breakpoints where it wraps, a hidden server-rendered placeholder readout, or put the readout on its own line.
- **Suggested command:** `/impeccable polish`

**[P2] Pinned solutions rail clips its content on short viewports and landscape phones**
- **Location:** `src/components/home/home.css:245` and `:255` (pinned at `min-width: 861px`, no height condition), `:200-205` (`.atlas-sol__stage` `justify-content: center` with `padding-top: var(--header-h)` in a 100vh clipped stage), `:234-238` (`.atlas-rail__media` `max-height: 48vh`); `src/components/home/SolutionsPlate.tsx:59-60` (image link aria-hidden, tabIndex -1) and `:95` (Explore link)
- **Category:** Responsive Design
- **Impact:** The 'Explore <product>' link is the only accessible link to each product page. On landscape phones the whole act is unusable: the heading is cut under the header, and the intro, taglines and every link are cut below the stage. At 1024x600 a keyboard user tabs onto a link that is entirely hidden.
- **Evidence:** 932x430: taglines at 415-457 and Explore links at 473-517 against a 430 stage bottom; intro block runs -23 to 517 (same at 915x412 and 896x414). 1024x600: focused Explore link at 615-659 vs 600, `elementFromPoint` misses it. 1280x600: about 35 of 44px visible. Fine at 1024x720 and 1366x768.
- **WCAG/Standard:** WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum)
- **Recommendation:** Pin only under `(min-width: 861px) and (min-height: 720px)` and otherwise use the native snap strip already built for 860px and below. Use `justify-content: safe center`. Optionally size the media with `calc(100svh - var(--header-h) - <text block>)`.
- **Suggested command:** `/impeccable adapt`

**[P2] Header Menu toggle clipped at large default font sizes**
- **Location:** `src/components/layout/SiteHeader.tsx:200` (flex row), `:201` (logo Link `shrink-0`), `:268` (Menu button `ml-auto`); `src/components/layout/Wordmark.tsx:12-15` (rem-sized mark); clipped by `body { overflow-x: clip }` in `src/vendor/scrollcraft/scrollcraft.css:111`. Every page.
- **Category:** Responsive Design
- **Impact:** At 24px default text on a 390 phone the burger icon is cut but 'Menu' remains tappable. From about 28px (175%) the whole control is off-canvas, leaving no visible navigation control; the logo and footer links are the only fallback.
- **Evidence:** 390 at 24px: button 323-414, label 335-390, tap opens the drawer. 320 at 20px: 25px clipped, still tappable. 390 at 28px: label 391-455, invisible. 390 at 32px: button 431-552, tap at x=386 hits the wordmark span. Zoom reflow at 320 passes.
- **WCAG/Standard:** WCAG 2.2 SC 1.4.4 Resize Text (text-only enlargement path; zoom path passes)
- **Recommendation:** Cap the wordmark's growth (px, or `clamp()` with a vw term), use `min-w-0` instead of `shrink-0` on the logo link, and fall back to an icon-only Menu button with `aria-label` when space runs out. Re-test at 24, 28 and 32px on 320-412 widths.
- **Suggested command:** `/impeccable adapt`

**[P2] Long strings and grid tracks overflow at 24-32px default text**
- **Location:** `src/app/careers/page.tsx:38` (mailto without break-all); `src/components/layout/SiteFooter.tsx:17` (overflow-hidden footer) and `:48` (email link); `src/components/insights/EmbedFrame.tsx:28` (host label); `src/components/capabilities/CapabilitySections.tsx:371` (`grid-cols-[6.5rem_minmax(0,1fr)]`); grid children without `min-w-0` on /what-we-do, /about, /privacy, /careers
- **Category:** Responsive Design
- **Impact:** With text-only enlargement the footer email is cut off on every page and several pages scroll sideways; mobile Chrome then zooms the page out to fit.
- **Evidence:** 390 at 24px: /careers mailto reaches 420 (layout viewport grows to 421). At 32px: footer email right edge 520 vs 390 on all 79 pages; page widths /careers 560, /what-we-do 466, /what-we-do/digital-systems 490, /about 443, /privacy 459, /solutions 407. Clean at 20px, and at 768 and 1440 at any size.
- **WCAG/Standard:** WCAG 2.2 SC 1.4.4 Resize Text (text-only path; SC 1.4.10 reflow passes)
- **Recommendation:** Add a global `overflow-wrap: anywhere` for links and labels (the break-all pattern already exists at `ContactAside.tsx:20`, `CaseStudy.tsx:294`, `EnquiryForm.tsx:241,474`), `min-w-0` on text-bearing grid and flex children, and truncation on the embed host label.
- **Suggested command:** `/impeccable harden`

**[P2] Site is light-only but never declares it, so forced-dark browsers invert the brand grounds**
- **Location:** `src/app/layout.tsx:33-37` (viewport exports only `themeColor: '#f5f3ec'`); no `color-scheme` anywhere in `src/`
- **Category:** Theming
- **Impact:** Ignoring `prefers-color-scheme` is a coherent choice, but without an opt-out, browser force-dark modes repaint the site: the DIMES IDMS 'Request a demo' label becomes nearly invisible and the home primary CTA fill merges into the darkened ground. Samsung Internet's dark mode, likely common with an Android-heavy East African audience, was not tested and may behave similarly.
- **Evidence:** served HTML has only `<meta name="theme-color">`. Chromium force-dark: /solutions/dimes-idms label `#c4edd9` on `#8ee0a8` = 1.23:1 (8.45:1 normally); home CTA fill vs ground 1.17:1. Injecting `<meta name="color-scheme" content="only light">` restores a byte-identical light render.
- **WCAG/Standard:** CSS Color Adjustment L1 (`color-scheme: only light`); WCAG 1.4.3 as rendered under forced dark
- **Recommendation:** Add `colorScheme: 'only light'` to the viewport export (supported per `node_modules/next/dist/docs/app/api-reference/functions/generate-viewport.md:222`), optionally `:root { color-scheme: only light }` in globals.css, and record the decision in BLUEPRINT §3.
- **Suggested command:** `/impeccable harden`

**[P2] Selected, pressed and current states carried by fill or ink colour alone**
- **Location:** `src/components/contact/EnquiryForm.tsx:283-293` (route cards: `has-checked` bg-surface, shadow, icon fill); `src/components/work/WorkIndex.tsx:244-247` (List/Table switch); `src/components/insights/InsightIndex.tsx:111-114` (aria-pressed kind filter); `src/components/layout/SiteHeader.tsx:246-248` (nav `aria-current`)
- **Category:** Accessibility, Theming
- **Impact:** In Windows High Contrast / forced-colours mode users cannot see which enquiry route, work view or insight filter is active. The header's current page differs from its siblings only by ink vs ink-soft (2.22:1 apart, same weight, no underline) even in normal mode. Semantics are correct, so assistive tech is unaffected.
- **Evidence:** forced colours active: checked 'Something else' card differs only by a white background on a white Canvas; List and Table both `rgb(0,0,159)` with no border or outline; 'All' and 'Maps' both black text, 1px black border, weight 600. No `@media (forced-colors)` rule exists in project CSS.
- **WCAG/Standard:** Windows forced-colors support; related to SC 1.4.1 and SC 1.4.11 (state)
- **Recommendation:** Add a non-colour cue on `[aria-current]`, `[aria-pressed=true]` and `:checked` cards (underline, inset bar, thicker border or check glyph), or one global `@media (forced-colors: active)` rule mapping these states to `Highlight` / `HighlightText`.
- **Suggested command:** `/impeccable harden`

**[P2] Home plate legend inks itself by the mid-viewport plate, not the ground behind it**
- **Location:** `src/components/home/PlateLegend.tsx:22-33` (IntersectionObserver `rootMargin -50% 0px -49.5%` sets `data-tone`); `src/components/home/home.css:46`; route /, 1024px and wider
- **Category:** Accessibility
- **Impact:** For roughly 200-300px of scroll at each ground change, the fixed 'Plates on this page' navigation sits on the opposite ground and becomes hard to read, including the current item.
- **Evidence:** sampled every 100px at 1280, 11 of 146 visible positions fail: `#4b5750` on `#0d1c2e` 2.27:1 (scrollY 3400-3500, 7000); `#b4c0cc` on `#f5f3ec` 1.67:1 (3600-3700, 13800-13900); `#b4c0cc` on `#ebe8dd` 1.51:1 (6800-6900); current item `#13201a` on `#123628` 1.27:1 (13600-13700).
- **WCAG/Standard:** WCAG 2.2 SC 1.4.3 Contrast (Minimum)
- **Recommendation:** Give the legend its own backing (a paper or translucent panel with its own ink), or tone each item from the ground actually behind it.
- **Suggested command:** `/impeccable harden`

**[P2] Contact text-input boundaries are about 2.4:1**
- **Location:** `src/components/contact/EnquiryForm.tsx:49-54` (`inputCls`: `border-ink/40` on `bg-surface`), /contact
- **Category:** Accessibility
- **Impact:** Empty Name, Email, Phone, Country and Message fields are found only by a faint border; the fill is 1.06:1 against the page. Visible labels and 48px height soften this.
- **Evidence:** composited border `#9b9f98` on `#f5f3ec` = 2.43:1 (2.46:1 over the fill).
- **WCAG/Standard:** WCAG 2.2 SC 1.4.11 Non-text Contrast
- **Recommendation:** Use `border-ink/55` (about 3.5:1); keep `border-ink` for hover and focus.
- **Suggested command:** `/impeccable polish`

**[P2] Stock 'illustrative' photos render unlabelled beside real product screenshots**
- **Location:** `src/components/site/SolutionCard.tsx:7` (`screenshot ?? images[0]`); `src/components/solutions/ProductSections.tsx:~327-333` ('More GARTS solutions' thumbs); sector 'Platforms that apply here' thumbs. The caption exists only at `ProductHero.tsx:79` and `IndexSections.tsx:237,284`
- **Category:** Implementation Integrity
- **Impact:** A stock laptop (ELMS) and a stock office dashboard (IDMIS) sit in the same frame and grid as real DIMES, OFSP Connect and Msafiri screens, so they read as product evidence. This breaks the site's own rule (`ProductHero.tsx:78`: "A photograph stands in only where there is no product screen: say so").
- **Evidence:** /what-we-do/digital-systems shows `2025_12_ELMS-1` at 355x221 with no caption; /sectors/enterprise-private-sector and /sectors/education-social-development at 126x94; /solutions/dimes-idms and /solutions/msafiri as 94x56 thumbs. Labelled only on /solutions and in the /solutions/idmis and /solutions/elms heroes.
- **WCAG/Standard:** BLUEPRINT §2 'no invented facts'; the project's illustrative-image rule
- **Recommendation:** Add an `isIllustrative(image)` helper (in `identity.ts`) and use it in SolutionCard and the related and sector thumbs: either a neutral ContourField/hue tile, or the 'Illustrative image' caption. Never mix an unlabelled stock photo into a row of real screens.
- **Suggested command:** `/impeccable harden`

**[P2] Running text overshoots the measure; the measure token is unused and too wide for Manrope**
- **Location:** `src/components/work/CaseStudy.tsx:151` (`max-w-[65ch]`); `src/components/work/WorkIndex.tsx:296` (`max-w-[62ch]`); `src/components/site/ProjectCard.tsx:47` (no max-width); token `--sc-measure: 62ch` (`src/vendor/scrollcraft/scrollcraft.css:55`), mapped to `max-w-measure` (`globals.css:104`)
- **Category:** Implementation Integrity
- **Impact:** Case-study body copy, the site's longest reading surface, runs at 86-90 characters per line, past the blueprint's 45-75 target, which makes long evaluation narratives tiring to read. This accounts for all 44 detector line-length items.
- **Evidence:** at 1280: /work/dimes-bi-analytics-dashboard 90 chars per line (18px, 713.7px wide), /work/digital-competence-creative-industries-final-evaluation 89, /work/one-health-kenya-ethiopia-final-evaluation 88, /work list summaries 88. Manrope 1ch = 9.67px against a 7.69px average glyph (ratio 1.26). 29 of 79 pages exceed 80. `max-w-measure` has 0 class uses against 30 distinct `max-w-[Nch]` values; the token is applied once via `.prose-garts` and still renders 77 per line.
- **WCAG/Standard:** BLUEPRINT §3 'Body 45 to 75ch'
- **Recommendation:** Recalibrate `--sc-measure` to about 52-55ch (about 68-72 rendered characters), apply it to CaseStudy, WorkIndex and ProjectCard text, and collapse the 30 ch widths into 2-3 named measures (body, caption, display).
- **Suggested command:** `/impeccable typeset`

**[P2] Type scale bypassed: hand-rolled sizes, inconsistent role sizing, labels below the scale's floor**
- **Location:** `text-[0.95rem]` x33 (for example `WorkIndex.tsx:296`, `InsightIndex.tsx:111,156`, `InsightDetail.tsx:232`, `ButtonLink.tsx`); `text-sm` x87, `text-xs` x7; lead paragraphs `CapabilitySections.tsx:49` (1.7rem / 1.28), `SectorSections.tsx:109` (1.85rem / 1.3), `CaseStudy.tsx:153` (1.6rem / 1.35); sub-floor labels `PlateLegend.tsx:44`, `FootprintPlate.tsx:103`, `SurveyLens.tsx:556,568` (0.68rem), `SurveyLens.tsx:561` and `home.css` `.atlas-map__tick` (0.62rem)
- **Category:** Implementation Integrity, Theming, Accessibility
- **Impact:** The same semantic role gets a different size and leading per page family, retuning the ramp will not reach these sizes, and home labels ('Plates', 'VARI index', 'Projects per country') render at 10.88px with VARI and map ticks at 9.92px, hard to read at default zoom for low-vision readers. No AA criterion fails (zoom scales them; contrast passes).
- **Evidence:** 19 arbitrary size values in `src/` (excluding vendor); `text-t-sm` has 0 uses while `text-[0.95rem]` is exactly t-sm's clamp ceiling frozen as a literal. `--sc-t-xs` (min 0.75rem) is applied through `.sc-label` but overridden downward in 4 places. ProjectCard titles are Manrope semibold (`ProjectCard.tsx:42`) while WorkIndex titles are serif (`WorkIndex.tsx:291`). The detector's undersized-ui-text and tight-leading items trace here.
- **WCAG/Standard:** BLUEPRINT §3 type scale (`--sc-t-xs` to `--sc-t-4xl`); readability best practice
- **Recommendation:** Define role classes once (lead, body-small, label, list-title, card-title) on the `--sc-t-*` ramp. Replace `text-sm` and `text-[0.9-0.98rem]` with `text-t-sm`, set one lead-paragraph class with leading 1.3, remove the 0.68rem and 0.62rem overrides so labels stay at or above 12px, and pick one voice for project titles.
- **Suggested command:** `/impeccable typeset`

**[P2] ProjectCard shows large empty placeholder tiles instead of the contour fallback**
- **Location:** `src/components/site/ProjectCard.tsx:31-35` (blank `bg-paper-2` tile plus type label) vs the ContourField fallback in `WorkIndex.tsx:320`, `FeaturedWork.tsx:143`, `InsightIndex.tsx:139,198`, `InsightDetail.tsx:216`
- **Category:** Implementation Integrity
- **Impact:** In 'Related work' grids an imageless project becomes the largest object in the section, a flat empty box with a centred mono word that reads as a broken image. The same project renders as a seeded contour plate on /work.
- **Evidence:** /work/unhcr-education-shelter-tpm-baidoa 560x420 'Third-party monitoring' tile (duplicating the label printed below it); /solutions/dimes-idms and /solutions/jirani 361x271 tiles. The auditor's sweep found 21 such tiles on 17 pages at 1280.
- **Recommendation:** Render `<ContourField seed={slugSeed(project.slug)} />` in ProjectCard's empty branch, as the other four components do; optionally keep imageless cards out of the wide lead slot.
- **Suggested command:** `/impeccable polish`

### P3 Polish

**[P3] Minor image hints: oversized `sizes`, lazy header logo**
- **Location:** `src/components/home/FootprintPlate.tsx:135` (`sizes="170px"`); `src/components/work/FeaturedWork.tsx:94` (`45vw`); `src/components/layout/Wordmark.tsx:12` (default lazy)
- **Category:** Performance
- **Impact:** A few avoidable kilobytes; no measurable LCP effect.
- **Evidence:** logo marks rendered 30-86px request w=640 at DPR 3; the /work featured image rendered 503px fetches 1920w (205.7 KB vs 90.8 KB for 1080w); header logo `loading="lazy"` at top 18px on every page.
- **WCAG/Standard:** Responsive images
- **Recommendation:** Size the logo wall to its real box (for example `(min-width: 640px) 6rem, 5rem`), size the featured pair to its column (for example `(min-width: 1024px) 35vw`), and set `loading="eager"` on the header logo or inline it as SVG.
- **Suggested command:** `/impeccable optimize`

**[P3] Colour values restated outside the token layer, including superseded patches**
- **Location:** `src/components/solutions/ScreenGallery.tsx:78,90,97,109,111,114,117`; `src/components/home/home.css:46,151`; `#a3261b` in `EnquiryForm.tsx:53,520,547` and `StatusNotice.tsx:44`; `src/components/solutions/identity.ts:30-37` (GROUND_HEX); `src/components/capabilities/darkHairlines.ts`, `src/components/sectors/data.ts:79`; `src/components/insights/data.ts:38` (SUNKEN_ACCENT); `globals.css:26-28` (unused `--g-sand/sage/slate`)
- **Category:** Theming
- **Impact:** No visible break today, but palette edits will not reach these copies, and GROUND_HEX feeds the `hueOn()` contrast maths, so a ground retune could silently invalidate product-hue contrast.
- **Evidence:** ScreenGallery builds its dark ground from literals while MapFigure uses `.ground-midnight`. darkHairlines restates what `globals.css:128` already sets (a no-op on every use). SUNKEN_ACCENT gives one paper wrapper on /insights/nairobi-wash-in-public-schools-map-2025 accent text `#915400` while its sibling sections use `#9a5a00`.
- **Recommendation:** Use a ground class for the ScreenGallery dialog, add a per-ground `--status-error` role, delete darkHairlines and SUNKEN_ACCENT, derive GROUND_HEX from a shared source (or assert they match at build), and remove the unused palette entries.
- **Suggested command:** `/impeccable polish`

**[P3] Menu toggle, drawer chevrons and view toggle below 44px**
- **Location:** `src/components/layout/SiteHeader.tsx:268` (Menu/Close, `px-2 py-2`); drawer disclosure buttons in the same file; /work List/Table toggle
- **Category:** Responsive Design
- **Impact:** These pass WCAG 2.5.8 but are the most-tapped mobile controls, so mis-tap risk is slightly higher for users with motor impairments.
- **Evidence:** at 390x844: Menu 81x36, drawer chevrons 34x34 (four), Table toggle 80x40.
- **WCAG/Standard:** WCAG 2.5.5 Target Size (Enhanced, AAA); 2.5.8 AA passes
- **Recommendation:** `min-h-11` on the Menu toggle and `size-11` on the drawer chevrons, matching the other CTAs.
- **Suggested command:** `/impeccable polish`

**[P3] `text-wrap: pretty` missing on the most repeated summary components**
- **Location:** `src/components/site/ProjectCard.tsx:47`; `src/components/solutions/ProductSections.tsx:70` (feature `dd`) and the 'More GARTS solutions' tagline (~`:337`); `src/components/work/WorkIndex.tsx:296`
- **Category:** Implementation Integrity
- **Impact:** Single-word last lines recur on every card grid while body paragraphs avoid them, so card copy looks less finished.
- **Evidence:** 138 of the detector's 241 straggler items come from these four elements; the other 103 are short method list entries in narrow columns and are acceptable.
- **Recommendation:** Add `text-pretty` to these four, or set `text-wrap: pretty` on `p` and `dd` in the base layer.
- **Suggested command:** `/impeccable polish`

**[P3] Duplicated title-sizing helpers; Laikipia insight h1 wraps to three lines at 80px**
- **Location:** `src/components/insights/data.ts:84-88` (used at `InsightDetail.tsx:91`, `max-w-[24ch]`); `src/components/work/CaseStudy.tsx:25-29` (separate thresholds, `max-w-[22ch]`)
- **Category:** Implementation Integrity
- **Impact:** A 49-character title takes 28% of the viewport height, breaking the blueprint's two-line hero rule, and the two helper copies drift apart.
- **Evidence:** /insights/laikipia-west-wash-infrastructure-dashboard at 1280x800: h1 80px, 3 lines, 225.6px tall (the detector's oversized-h1 item). The only other three-line h1 at 1280 is /insights/nairobi-schools-wash-mhm-dashboard.
- **WCAG/Standard:** BLUEPRINT §3 'Headlines max two lines in heroes'
- **Recommendation:** Share one `titleSize` helper between CaseStudy and InsightDetail, with thresholds tied to the rendered max-width.
- **Suggested command:** `/impeccable typeset`

**[P3] 'The brief' heading crowds the lead figure caption on project-record pages**
- **Location:** `src/components/work/CaseStudy.tsx` (brief section directly after the lead WorkFrame figure), 6 project-record pages, for example /work/unhcr-education-shelter-tpm-baidoa
- **Category:** Implementation Integrity
- **Impact:** The h2 and the 'short project record' aside start 16px under the caption, so they read as part of the figure; the next section break is about 100px.
- **Evidence:** figcaption bottom at 1636.5px, h2 top at 1652.5px (detector heading-rhythm item, confirmed visually).
- **Recommendation:** Give the first section after the lead figure the same top spacing as the other section breaks.
- **Suggested command:** `/impeccable layout`

## Patterns & Systemic Issues

- **Opacity and tone as state, with no contrast floor.** The rail's `--settle` floor of 0.55 and the legend's mid-viewport tone switch are checked only at rest, never in mid-state or against the ground actually behind them. RailSettle is also where the scroll-time layout thrashing lives, so one rewrite fixes both.
- **State carried by fill or ink alone.** Route cards, the view switch, insight filters and the header's current page all rely on background or ink colour. The semantics are right, but project CSS has no `forced-colors` or `prefers-contrast` handling anywhere.
- **Fill role used where the text or indicator role is meant.** `outline-accent` on the route picker and inherited caption colour on links skip the per-ground `--accent-text` token the system introduced to fix contrast. The same latent risk sits in ButtonLink's fixed `bg-forest` primary and SectorIndex's fixed `bg-paper-2` stage, which are safe only because they are never placed on the wrong ground.
- **Inline SVG decoration rides the RSC architecture three times** (HTML, flight data, every prefetch), and because ContourField sits in the footer, heroes and the root notFound tree, the cost is site-wide. Prefetch is off for long lists but still on for the header and short link clusters.
- **Tokens exist but the fine tiers are hand-rolled.** 30 ch widths against one measure token that is itself too wide for Manrope; 19 arbitrary sizes with `text-t-sm` unused; labels overridden below `--sc-t-xs`; hexes restated in ScreenGallery, SurveyLens, EnquiryForm and StatusNotice. Display sizes and grounds are disciplined; body, label and measure tiers are not.
- **Rules and helpers duplicated per page family, and the copies drift:** two `titleSize` helpers, three lead-paragraph recipes, ContourField fallback in five components but a blank tile in ProjectCard, the 'Illustrative image' caption in 3 render sites but not in SolutionCard or the related and sector thumbs, break-all in four components but not the footer, careers page or embed bar.
- **Width-only and rem-only responsiveness.** The rail's pinned/native split never considers height, and the header wordmark is rem-sized and `shrink-0` with nothing that yields, while the vendored `body { overflow-x: clip }` hides overflow instead of letting users reach it.
- **Cards and summaries, the most repeated elements, get less typographic care than page bodies:** no `text-pretty`, an over-wide measure, and two type voices for the same project titles.

## Positive Findings

- **Accessibility foundations are strong.** axe-core reports 0 true violations on all 79 pages at both widths. Every page has one h1, no skipped levels, a single `main`, labelled header nav, unique titles and `lang="en-GB"`; the skip link moves focus to `<main>`.
- **The d5f3201 keyboard and focus fixes hold.** Mega menus open on Enter and Space, close when focus leaves and return focus on Escape; the 390 drawer makes main and footer inert and cycles Tab; MapFigure and ScreenGallery dialogs trap and restore focus. The global ground-relative focus ring (`globals.css:168`) clears 3:1 on every ground: 4.93:1 on paper, 6.39:1 on forest, 8.28:1 on midnight.
- **Forms are done properly.** Fieldsets with legends, `htmlFor` labels, optional fields marked, `aria-invalid` and `aria-describedby`, focus to first error, a live error count, and a no-JS server path (303 to `?status=invalid` with server-rendered field errors).
- **Reduced motion is a designed alternative**, not a blanket kill: transforms drop, opacity reveals stay at 220ms, the pinned rail becomes a native snap strip, the lens becomes a static split, and no content stays hidden on any of the 79 pages.
- **Token contrast is tuned per ground.** Paper ink 15.1:1, ink-soft 6.8:1, accent-text 4.93:1; product hues are nudged to at least 4.6:1 per ground by `hueOn()` (DIMES 'Request a demo' 8.45:1). Tailwind is bridged through `@theme inline`, so utilities compile straight to role variables, and token utilities dominate usage.
- **Performance basics are right.** One `fetchpriority=high` image plus matching preload on each image-hero page; heroes never wait on the motion engine; throttled LCP 1.1-2.3 s; CLS 0.000 everywhere but home. About 171 KB gz of JS per page, mostly the Next/React runtime; 11 tight client modules; four runtime dependencies; 75 KB of preloaded fonts; AVIF/WebP with a 31-day image cache and `poweredByHeader: false`.
- **Responsive at default text size.** Zero horizontal overflow and zero overlapping text across all 395 renders (79 pages x 5 widths). Touch gestures work on the rail snap strip, the survey lens (`touch-action: pan-y` on the frame), the map viewer (44x44 zoom buttons, contained panning), the 'Tap to use' embed shield and the /work table region. Hover effects are gated to fine pointers.
- **Content honesty and domain specificity**, as set out in the integrity verdict: a real VARI computation, record-derived counts, honest thin-record handling, and alt text that avoids double reading (captions carry descriptions, images get `alt=""`).

## Recommended Actions

1. **[P1] `/impeccable harden`**: give inline links in ConnectedDelivery, FieldFrame and SectorSections a resting underline (copy `CoverPlate.tsx:71`), and switch the /contact route picker ring to `outline-accent-text` (`EnquiryForm.tsx:286`).
2. **[P1] `/impeccable animate`**: fix the home rail's focus path in RailSettle (set `--settle` to 1 on focus, recompute in rAF after the pan, dim imagery not text), and batch its rect reads before writes while there.
3. **[P2] `/impeccable harden`**: declare `colorScheme: 'only light'` in `layout.tsx`; add forced-colours and non-colour state cues for route cards, view switch, insight filters and header `aria-current`; give the plate legend its own backing; add global `overflow-wrap` and `min-w-0` for long strings; centralise the 'Illustrative image' rule for stock IDMIS/ELMS photos.
4. **[P2] `/impeccable optimize`**: move ContourField paths out of HTML and RSC (static seed SVGs or client-computed), drop the not-found decoration from the root tree, set `prefetch={false}` on the header logo, primary nav and case-study meta links, replace the header's scrollY read with an IntersectionObserver sentinel, chunk the SurveyLens VARI loop, and correct the logo-wall, featured-pair and header-logo image hints.
5. **[P2] `/impeccable adapt`**: add a height condition to the pinned solutions rail (`min-height: 720px`, `safe center`) so landscape phones and short laptops get the snap strip, and let the header wordmark and Menu button yield at large default font sizes.
6. **[P2] `/impeccable typeset`**: recalibrate `--sc-measure` for Manrope and apply it to case-study and card text; define role classes on the `--sc-t-*` ramp, replace `text-sm` and `text-[0.95rem]` with `text-t-sm`, lift labels to at least 12px, unify project-title voice and share one `titleSize` helper.
7. **[P2] `/impeccable polish`**: raise contact input borders to `border-ink/55`, reserve the survey lens readout height to remove the 0.05 CLS, and use the ContourField fallback in ProjectCard.
8. **[P3] `/impeccable layout`**: even out the spacing between the lead figure caption and 'The brief' on project-record pages.
9. **[P3] `/impeccable polish`**: final pass: fold ScreenGallery and error-red literals into ground and role tokens and delete the no-op darkHairlines and SUNKEN_ACCENT patches, add `text-pretty` to card summaries, and bring the Menu toggle and drawer chevrons to 44px.
