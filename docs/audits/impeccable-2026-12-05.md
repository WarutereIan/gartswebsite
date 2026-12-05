# Impeccable Audit 2: GARTS Africa website

Commit 53679a5, production build at http://localhost:3100 (home page title: "GARTS Africa: turning knowledge into action"). This is a re-audit after the fixes for the first audit (commit d5f3201).

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 3 | The three earlier P1s stay fixed. Contrast, focus (9,833 Tab stops) and text spacing pass on all 79 pages. Remaining gaps are in custom widgets: the /contact 'From' chip shows only 42% of a long topic at 320px and 55% at 390px, removing a chip drops focus to `<body>`, and the home SurveyLens is keyboard-operated but exposed as a plain figure |
| 2 | Performance | 3 | On 12 insight pages the preloaded LCP map sits inside `[data-sc-in]` and stays at opacity 0 until the motion engine runs: it loads at 1,107-1,347ms but paints at 3,460-3,732ms (Slow 4G, 4x CPU), and never paints if the engine chunk fails. SurveyLens downloads the home hero a second time as a JPEG (a 53679a5 regression). Insight embeds pull 1.6-2.2 MB of third-party content on every view |
| 3 | Theming | 3 | On /solutions at 1024-1365px a hard-coded `bg-forest` band slides under the paper-inked 'Product families' nav: link text at 1.27:1, counts at 1.75:1. Light-only is now declared and honoured |
| 4 | Responsive Design | 3 | Clean at default text (0 overflow in 395 renders, controls 44px or larger, gestures work). With the browser text size raised, the px-gated pinned rail hides focused links (all 7 'Explore' links off screen at 1440x900 with 32px text) and title columns collapse to 3-14 lines per word at 320-390px |
| 5 | Implementation Integrity | 3 | PASS: coherent, GARTS-specific field-atlas system. Drift where per-family copies missed the 53679a5 fixes: project and insight titles still split between serif and Manrope (both on /work), and the phone-camera watermark with 'Enter text' shows on 16 pages |
| **Total** | | **15/20** | **Good (address weak dimensions)** |

## Implementation Integrity Verdict

**PASS.** The build expresses a coherent system that belongs to GARTS (field research, M&E and GIS in East Africa) and could not be moved onto an unrelated product. Verified evidence on 53679a5:

- **The signature device computes real values.** `SurveyLens.tsx` and `vari.ts` derive VARI from the cover photograph's pixels, and the readout is filled only by JS. Footprint map counts, the sector x capability matrix and the 'On record' counts flow from `content/*.json`; published '50+' organisation figures carry an attribution line (`FootprintPlate.tsx:60`). A grep of `src/` (excluding vendor) finds no lorem, TODO or Math.random, and the rendered text of all 79 pages has no placeholder copy.
- **One grammar across all nine page families.** The mono `.sc-label` record schema (type / place / year), PageHero with breadcrumbs, seeded contour line work (now 94 static `/contours/*.svg` files, zero 4xx and zero console errors across 79 pages), four tokenised grounds with hard cuts, one EnquiryBand close on 14 routes, and one ButtonLink signature (15.2px / 600 / r4px) on every content page.
- **The blueprint's rules are now enforced in code.** Type roles have 82 uses and `text-sm`/`text-xs` 0; `max-w-measure` tokens have 102 uses and long reads run 56-68 characters per line; every h1 at 1280 is two lines or fewer through one shared `titleSize`; `isIllustrative()` labels or replaces every stock IDMIS/ELMS photo; `groundCheck.ts` fails the build if `GROUND_HEX` drifts from `globals.css`.
- **Thin records are honest.** 'Project record' vs 'Case study' typing and the 'short project record' aside; nothing is invented to fill gaps.
- **Detector triage.** All nine detector types were checked in context and none is a real defect: cream-palette (158, the documented paper ground, BLUEPRINT §3), kicker-above-heading (64) and hero-eyebrow-chip (36) (unboxed labels carrying real taxonomy), italic-serif-display (8, only the trailing `<em>` is italic), heading-rhythm (6, ink-to-ink gaps are 110-115px), side-tab (2, the documented checked-state bar on /contact route cards, mapped in forced colours), low-contrast (4, the VARI tick labels sit on paper at 6.81:1, not on the swatch), gray-on-color (2, midnight ink-soft at 7.23:1), repeating-stripes-gradient (2, the documented graticule rulers).

The dimension stays at 3, not 4, because of drift at the edges with one root cause: fixes landed in a shared component but not in its parallel per-family copies (title voice, watermark crop), and primary CTAs are still hand-rolled at call sites. None of this weakens the verdict.

## Executive Summary

- **Audit Health Score: 15/20 (Good).** Every dimension sits at 3 again. 21 of the 25 first-audit findings are resolved and 4 partly resolved, but this pass also tested under throttled networks, with the motion engine blocked and with enlarged browser text, and found pre-existing issues the first audit missed.
- **Issues found: 19.** P0: 0, P1: 1, P2: 12, P3: 6.
- **Top issues:**
  1. **[P1]** /solutions at 1024-1365px: the 'Product families' jump links render dark-on-dark over a hard-coded forest band, at 1.27:1 (SC 1.4.3).
  2. **[P2]** 12 insight pages hide their preloaded LCP map until the motion engine mounts, adding about 2.3s to LCP on Slow 4G and leaving the image invisible if the engine chunk fails.
  3. **[P2]** SurveyLens re-fetches the home hero with `Accept: */*`, misses the AVIF cache entry and downloads a JPEG twice the size, on every home visit (a 53679a5 regression).
  4. **[P2]** With the browser text size raised, the pinned home rail hides focused 'Explore' links (SC 2.4.11) and rem-sized side tracks squeeze titles into letter stacks on /work, /sectors, /what-we-do and the home VARI key. The letter stacking is a side effect of the 53679a5 overflow fix.
  5. **[P2]** The phone-camera watermark ('Enter text', 'Infinix HOT 40i') still shows on 16 pages because the `keepTop` crop is wired into only 3 render paths.
- **Next steps:** fix the /solutions band first (one layout change). Then take the performance items together in one optimisation pass (remove the reveal from priority images, decode SurveyLens from the loaded element, reserve logo height, turn off breadcrumb and plate-cluster prefetch, add an embed facade). Next, make the rail gate and side tracks follow text size, and finish by moving card, crop and button logic into single shared components so future fixes reach every page family.

### How this was checked

The Impeccable detector ran on all 79 sitemap pages at two viewports (1280x800 and 390x844) and on `src/`; every detector item was triaged in context. Each dimension was then audited in headless Chromium (Playwright with CDP) against the production build, and an independent adversarial verifier re-measured every finding: one was refuted and dropped, one was upgraded, several were corrected, and one missed issue was added. Runs included: axe-core on all 79 pages at 1280 and 390; a computed-colour contrast scan of every text node on all 79 pages at both widths, with pixel sampling over photos and pseudo-element grounds; real Tab traversal of all 79 pages at both widths (9,833 stops) checking ring contrast, obscuring and inert content; scripted keyboard flows for menus, drawer, filters, dialogs, the contact form and SurveyLens; reduced-motion end-state scans, forced-colours and prefers-color-scheme emulation; a WCAG 1.4.12 text-spacing override scan of all 79 pages at 390 and 1280; overflow, clipping and overlap scans of all 79 pages at 320, 390, 768, 1024 and 1440; text-only enlargement at 20, 24 and 32px and root font size at 200%; a per-word line-break scan; touch-target spacing on 11 views at 390; synthesised touch gestures on the rail, lens, map viewer, table, embeds and drawer; pinned-rail keyboard traces at 10 desktop sizes; HTML, RSC and gzip weights for all 79 URLs; per-request network transfer on 8 route types at 390 (DPR 3) and 1440; LCP, CLS and long-animation-frame traces on 10 routes at three viewports under Slow 4G and 4x CPU; runs with the engine chunk blocked; image candidate checks on 16 routes; a 79-page grep and computed-style sweep for tokens, type roles, title voice and button signatures. **Not tested:** real screen readers (NVDA, JAWS, VoiceOver, TalkBack), Firefox and Safari/WebKit, physical devices and real OS text scaling, real pinch-zoom, real Windows High Contrast, browser auto-dark on Android Chrome and Samsung Internet (headless force-dark ignores any color-scheme opt-out, so the `only light` declaration could not be confirmed there), GPU layer memory, CDN or edge caching, real-input INP, and the content and focus behaviour inside the third-party gartsafrica.com iframes. Absolute timings come from a local server and are indicative.

## Change since the first audit

| Dimension | First audit (d5f3201) | Now (53679a5) |
|-----------|-----------------------|---------------|
| Accessibility | 3 | 3 |
| Performance | 3 | 3 |
| Theming | 3 | 3 |
| Responsive Design | 3 | 3 |
| Implementation Integrity | 3 | 3 |
| **Total** | **15** | **15** |

The scores did not move because the fixes worked but the second pass looked harder. Of the 19 current issues, only two came in with 53679a5 (the SurveyLens re-fetch and the letter stacking); the rest predate it and were missed, or are the same shape as a fixed issue reached by a new path.

The 25 earlier findings:

1. **[P1] Inline links distinguishable by colour alone: Resolved.** `.link-inline` gives a 1px resting underline on /what-we-do, /about, /about/team and all /sectors/* pages (`globals.css:241`). Two other sentence links still use the older style (see P3 link cues).
2. **[P1] Contact route picker focus ring at 1.87:1: Resolved.** The ring is now #9a5a00, 4.93:1 on paper.
3. **[P1] Home rail cards focused at 0.55 opacity: Resolved.** 120 focused rail stops stay at opacity 1 with only the imagery dimmed; 0 issues, including at 1024x600 and 932x430.
4. **[P2] Contour path data dominates every payload: Resolved.** Inline path data is at most 2.3 KB on 78 of 79 pages; gzipped HTML median 20.3 KB (/contact 67.9 to 17.4 KB, /work 145.6 to 34.9 KB); contours are immutable-cached SVGs.
5. **[P2] Viewport prefetch pulls 73-408 KB per view: Partly resolved.** A case study fell from 25 requests / 408 KB to about 41-48 KB, but the breadcrumb Home link still prefetches / (32 KB) on interior pages and a home scroll prefetches 299-319 KB.
6. **[P2] Forced style and layout in scroll code: Resolved.** SiteHeader uses an IntersectionObserver; RailSettle made 117 calls totalling 28.5ms at 4x CPU with no forced layout.
7. **[P2] SurveyLens 90-110ms long task: Resolved.** VARI work runs in 4-12ms idle slices with no long frame attributed to it. The change introduced a separate regression (duplicate hero download).
8. **[P2] Home hero shifts 33px when the lens activates: Resolved.** Load CLS is 0.0000 on all 10 measured routes at three viewports.
9. **[P2] Pinned rail clips on short viewports and landscape phones: Partly resolved.** Below 720px tall the rail is now a snap strip and every focus stop is visible at 1024x600, 932x430, 896x414 and 1280x600; the gate is still in px, so enlarged text reaches the same defect (responsive finding below).
10. **[P2] Header Menu toggle clipped at large font sizes: Resolved.** At 24-32px browser text the Menu becomes an 88x88 icon-only button on screen. Only a root-size override still clips the wordmark (folded into patterns).
11. **[P2] Long strings and grid tracks overflow at 24-32px text: Partly resolved.** No page scrolls sideways at 24 or 32px text, but rows now squeeze titles into letter stacks instead of reflowing.
12. **[P2] Light-only never declared: Resolved.** The served HTML has `<meta name="color-scheme" content="only light">` and `:root` computes 'light only'; emulated dark renders byte-identical. Real Android auto-dark is untested.
13. **[P2] Selected and current states by colour alone: Resolved.** A forced-colours block (`globals.css:288`) maps current, pressed and checked states to Highlight; the checked route card gets a 2px Highlight border.
14. **[P2] Plate legend inks by the mid-viewport plate: Resolved.** The legend has its own backing and passes at all 147 sampled scroll positions.
15. **[P2] Contact input borders about 2.4:1: Resolved.** `border-ink/55` measures 3.67-3.69:1. The /work filter select still uses a weaker border (see theming P2).
16. **[P2] Stock illustrative photos unlabelled: Resolved.** 'Illustrative image' appears wherever they render at caption size, and small thumbnails use the documented neutral tile.
17. **[P2] Running text overshoots the measure: Resolved.** 56-68 characters per line on 7 sampled long reads, none over 80; detector line-length items 44 to 0.
18. **[P2] Type scale bypassed: Partly resolved.** `text-sm` 87 to 0, `text-[0.95rem]` 33 to 0, five role utilities with 82 uses, labels at 12px or more; but project and insight titles still split between serif and Manrope, and header controls sit off the ramp.
19. **[P2] ProjectCard empty placeholder tiles: Resolved.** ProjectCard now uses the seeded contour fallback (seen on /work/unhcr-education-shelter-tpm-baidoa).
20. **[P3] Minor image hints: Resolved.** The header logo is preloaded and eager, the /work featured image uses 56vw, FootprintPlate logos are sized per logo. Two other `sizes` overstatements found now are new (see P3).
21. **[P3] Colour values restated outside tokens: Resolved.** ScreenGallery uses `.ground-forest`; darkHairlines, SUNKEN_ACCENT, the `#a3261b` copies and the unused `--g-sand/sage/slate` are gone; status-error is a per-ground role; GROUND_HEX is build-guarded. Other literal copies remain (see P3 token layer).
22. **[P3] Menu, drawer chevrons and view toggle below 44px: Resolved.** Menu 81x44, chevrons 44x44, List/Table 80x44.
23. **[P3] `text-wrap: pretty` missing on summaries: Resolved.** Set in the base layer for p, li, dd and figcaption; detector straggler items 241 to 0.
24. **[P3] Duplicated title-sizing helpers, Laikipia h1 on three lines: Resolved.** One shared `titleSize` (`CaseStudy.tsx:27`, `insights/data.ts:90`); Laikipia is 53.44px on 2 lines and all 79 h1s are two lines or fewer at 1280.
25. **[P3] 'The brief' crowds the lead figure caption: Resolved.** Image-led records now get `pt-16/24` after the figure; the remaining heading-rhythm detector items measure 110-115px ink to ink.

## Detailed Findings by Severity

### P0 Blocking

None.

### P1 Major

**[P1] /solutions hero: the 'Product families' nav sits on a hard-coded forest band at 1.27:1**
- **Location:** `src/components/solutions/IndexSections.tsx:43` (`absolute bottom-0 -z-10 h-[clamp(5rem,11vw,10rem)] bg-forest` band inside a `.ground-paper` section) and `:58-68` (`nav[aria-label='Product families']`, `lg:block`); route /solutions at 1024-1365px
- **Category:** Theming (also Accessibility)
- **Impact:** The section's tokens say paper, so the nav is inked for paper, but a literal palette colour is painted behind it. At common laptop widths one to three of the four in-page jump links ('Spatial data and learning', 'Operations and business data', 'Digital marketplaces') are dark-on-dark and effectively unreadable, and their hairline dividers vanish. The families are still reachable by scrolling.
- **Evidence:** 1024: band top at y763; 'Operations and business data' (795-819) and 'Spatial data and learning' (840-865) fully on it, 'Digital marketplaces' (749-774) half on it. 1152: two links on, one partly. 1280: band 860, 'Spatial data and learning' at 878-903 on it. 1366 and 1440 clear. Link text rgb(19,32,26) on rgb(18,54,40) = 1.27:1; count labels #4b5750 = 1.75:1. The all-page text scan at 1280 and 390 found no other ground-mismatched text on the site. Pre-existing; missed by the first audit.
- **WCAG/Standard:** WCAG 2.2 SC 1.4.3 Contrast (Minimum); SC 1.4.11 for the divider rules
- **Recommendation:** Keep the band out of the left column: confine it to the media column (`lg:col-span-8`) or start it below the nav. Alternatively wrap the band area in `.ground-forest` so anything over it re-inks. Add a check that no `.ground-paper` text renders over the band at 1024-1440.
- **Suggested command:** `/impeccable harden` (`/impeccable layout` fits equally, since the cause is a layout collision)

### P2 Minor

**[P2] Insight map heroes (the LCP image) stay hidden until the motion engine mounts**
- **Location:** `src/components/insights/MapFigure.tsx:59` (`<div data-sc-in>`) wrapping the priority Image at `:70` (priority passed from `InsightDetail.tsx:114`); `src/vendor/scrollcraft/scrollcraft.css:286-291` (`[data-sc-in] { opacity: 0 }` until `.sc-in`); only fallback is `html:not(.js)` at `src/app/globals.css:208-209`; engine imported after hydration in `src/components/motion/ScrollCraftRoot.tsx:36`. 12 routes: /insights/grid-extension-public-health-centres-2025, public-health-centre-catchment-mapping-2025, solar-mini-grid-health-facilities-2025, wish2action-reproductive-health-access-2025, nairobi-geographic-salary-structure-2025, nairobi-wash-in-public-schools-map-2025, nairobi-schools-wash-mhm-dashboard, laikipia-west-wash-infrastructure-dashboard, nyahururu-wash-programme-area-map-2024, somalia-sleac-otp-coverage-map-2023, somalia-sleac-sfp-coverage-map-2023, butere-wash-endline-evaluation-map-2021
- **Category:** Performance
- **Impact:** The preloaded `fetchpriority=high` map arrives early but stays invisible until React hydrates, the engine chunk downloads and runs, and a 620ms fade completes. That alone pushes LCP past 2.5s on slow connections. If the engine chunk fails after the head script has set `.js`, the page's main image never appears.
- **Evidence:** 1440x900 DPR2, Slow 4G + 4x CPU, third parties blocked: nairobi-wash-in-public-schools-map-2025 image loadTime 1,347ms, LCP renderTime 3,732ms; somalia-sleac-otp-coverage-map-2023 load 1,107ms, render 3,460ms. With the engine chunk aborted, the hero's effective opacity is 0 on all 12 pages at 1440 and 390 and LCP falls back to the h1. Capability heroes stay visible without the engine, so the problem is limited to MapFigure. Present in d5f3201; the first report's 'heroes never wait on the motion engine' was wrong.
- **WCAG/Standard:** Core Web Vitals LCP (good at 2.5s or less)
- **Recommendation:** Never put a flow reveal on a priority image: render `data-sc-in` only when `priority` is false, or move it to the figcaption. Add a check that no `fetchpriority=high` image has an ancestor matching `[data-sc-in]`, `[data-sc-stagger] > *` or `[data-sc-cue]`.
- **Suggested command:** `/impeccable optimize`

**[P2] SurveyLens downloads the hero photograph a second time, as a JPEG**
- **Location:** `src/components/home/SurveyLens.tsx:416-417` (`fetch(img.currentSrc || img.src, { cache: "force-cache" })` then `createImageBitmap(blob)`); the comment at `:412-415` claims the bytes come from the HTTP cache; route /
- **Category:** Performance
- **Impact:** `/_next/image` varies on Accept. The `<img>` request receives AVIF; the `fetch()` sends `Accept: */*`, misses that cache entry and receives a JPEG about twice the size. Every home visit downloads the hero twice; on a 390px phone the duplicate is the largest image transfer on the page.
- **Evidence:** 390 DPR3: Image w=1200 AVIF 65,391 B, then Fetch of the same URL as JPEG 126,777 B. 1440 DPR1: Image w=750 AVIF 31,099 B, then Fetch JPEG 58,839 B. At 1440 DPR2 (w=1920) the duplicate is about 207 KB. `git show d5f3201:src/components/home/SurveyLens.tsx` has no fetch, so this is a 53679a5 regression.
- **WCAG/Standard:** Network efficiency (duplicate resource download)
- **Recommendation:** Decode from the loaded element: `createImageBitmap(img, { resizeWidth, resizeHeight, resizeQuality: 'low' })` accepts an HTMLImageElement, or draw `img` into the 640px work canvas. If the Blob path stays, send the same Accept header as the image request. Confirm in DevTools that the hero URL appears once.
- **Suggested command:** `/impeccable optimize`

**[P2] Insight pages load 1.6-2.2 MB of third-party embed on every view, with no facade**
- **Location:** `src/components/insights/EmbedFrame.tsx:45-52` (`<iframe loading="lazy">`, always rendered; the touch 'Tap to use' shield at `:53-62` sits over a frame that has already loaded)
- **Category:** Performance
- **Impact:** Each view of an insight with a live map or dashboard costs 3.4-4.7x the page's own weight in third-party content, without scrolling or any intent to use the map. On mobile that is metered-data cost and network and main-thread contention. The page already shows the same map as a static hero and as the poster, so a facade loses nothing. LCP is unaffected.
- **Evidence:** Page load plus 6s, no scroll. /insights/nairobi-wash-in-public-schools-map-2025: iframe at top 2,218px, 29 third-party requests / 2,203 KB at 1440 DPR2 against 466 KB first-party; 20 / 2,105 KB at 390 DPR3. /insights/laikipia-west-wash-infrastructure-dashboard: 37 / 2,185 KB at 1440, 26 / 1,604 KB at 390. The frame sits inside Chrome's lazy-load distance, so `loading="lazy"` does not defer it. Found by the verifier.
- **WCAG/Standard:** Network efficiency (third-party load on intent)
- **Recommendation:** Render the poster with a 'Load the live map' button and insert the iframe on activation (or via an IntersectionObserver with a small rootMargin on non-touch devices). On touch, make the existing shield the loader. Keep the 'Open in new tab' link.
- **Suggested command:** `/impeccable optimize`

**[P2] Viewport prefetch is still the largest speculative cost; the breadcrumb Home link prefetches / on interior pages**
- **Location:** `src/components/ui/Breadcrumbs.tsx:21` (default-prefetch Link to /); link clusters on the home plates (`WorkPlate.tsx`, `SolutionsPlate.tsx`, `CapabilitiesPlate.tsx`, `SectorsPlate.tsx`, `InsightsPeoplePlate.tsx`, `ApproachPlate.tsx`) and in `src/components/about/*`; East Africa map geometry from `src/components/map/EastAfricaMap.tsx` via `FootprintPlate.tsx:71`. `prefetch={false}` is set in only 8 files.
- **Category:** Performance
- **Impact:** Every interior page view fetches the 32 KB home segment speculatively, and a full scroll of / or /about prefetches 4x or more of its own document on metered data. Each / prefetch carries the 41 KB raw map path (about 16 KB of the 32 KB gzipped segment).
- **Evidence:** 1440x900: /contact makes 3 RSC requests for / (763 + 4,886 + 32,384 B) against a 20 KB document. Full scroll of /: 82 RSC requests, 319 KB against a 72 KB document. /about: 80 requests, 328 KB against 27 KB. The map geometry appears twice in the home HTML (SVG plus flight): 73.2 KB gzip vs 55.9 KB without it. Breadcrumbs.tsx changed only a class name in 53679a5, so this is an incomplete fix, not a regression.
- **WCAG/Standard:** Network efficiency (speculative-load budget)
- **Recommendation:** Set `prefetch={false}` on the Breadcrumbs Home link and the home and /about link clusters (Next still prefetches on hover and touch-start), or add a shared Link wrapper with a site default. Optionally serve the map outlines as a static cached SVG, as was done for the contours.
- **Suggested command:** `/impeccable optimize`

**[P2] Home client-logo wall reserves no height and shifts #capabilities during fast scrolls on slow connections**
- **Location:** `src/components/home/FootprintPlate.tsx:136` (`h-auto max-h-11 w-auto max-w-[9.5rem]` on lazy next/image) inside `ul.atlas-logos` at `:124`; route /
- **Category:** Performance
- **Impact:** `w-auto` and `h-auto` override the width and height hints, so each lazy logo is 0x0 until it loads. Logos still loading when they scroll into view grow the list and push the next plate down, which counts toward CLS.
- **Evidence:** 390x844 DPR3, Slow 4G + 4x CPU, cache off. Fast flick (about 5,000px/s): scroll CLS 0.1509 and 0.1048, every top source `SECTION#capabilities` (336 to 407, 178 to 222, 636 to 707px). At normal reading speed (about 2,000px/s or slower): 0.0004-0.0017. Load CLS is 0 in all runs. Pre-existing.
- **WCAG/Standard:** Core Web Vitals CLS (good at 0.1 or less); always reserve space for images
- **Recommendation:** Give each logo a definite height (`h-11` with `w-auto`, `max-w-[9.5rem]`, `object-contain`) or a fixed-height wrapper, so the attribute aspect ratio reserves space. The /about ClientWall shows no scroll shift and can serve as the pattern.
- **Suggested command:** `/impeccable optimize`

**[P2] Pinned solutions rail is gated in px, so at 150-200% browser text it hides focused links**
- **Location:** `src/components/home/home.css:253`, `:263`, `:271` (861px / 720px / 719.98px queries); `src/components/home/RailSettle.tsx:10` (PINNED string) and `:112-126` (`align()` refines only horizontal pan and never checks that the act is pinned or the target is in view); `src/components/home/SolutionsPlate.tsx:59-60` (image links `tabIndex -1`) and `:95` ('Explore' link)
- **Category:** Responsive Design (also Accessibility)
- **Impact:** A reader with a larger default font on an ordinary laptop still gets the 100vh pinned stage. Keyboard users Tab onto links they cannot see; at 32px text on 1440x900 the 'Explore <product>' links are never on screen for anyone. Mouse users still have the image links and /solutions lists every product.
- **Evidence:** CDP `Page.setFontSizes`, real Tab into the rail. 1440x900 at 24px: 'All solutions' at y1042-1108 and 'Explore DIMES IDMS' at y967-1033, 0% visible, act top 273 (not pinned). 1366x768 at 24px: first two hidden, the rest 38% visible. 1440x900 at 32px: rail 930px tall in a 900px stage, all 7 Explore links at y922-1010 or lower, `elementFromPoint` misses each. `matchMedia('(min-width: 861px) and (min-height: 720px)')` stays true. Passes at 16px and at 20px. Browser zoom to the same scale falls back to the strip and passes.
- **WCAG/Standard:** WCAG 2.2 SC 2.4.11 Focus Not Obscured (Minimum), text-only enlargement path; SC 1.4.4 met via zoom
- **Recommendation:** Express the gate in rem in all three home.css queries and in the PINNED string (for example `(min-width: 53.8125rem) and (min-height: 45rem)`), so large default text falls back to the snap strip. In `align()`, if the focused control lies outside header-bottom to `innerHeight`, scroll the act to top 0 before panning.
- **Suggested command:** `/impeccable adapt`

**[P2] At 150-200% browser text on phones, title columns collapse to letter stacks**
- **Location:** Rem- and auto-sized side tracks: `src/components/work/FeaturedWork.tsx:127` (`grid-cols-[minmax(0,1fr)_5.5rem]`), `src/components/sectors/SectorIndex.tsx:33` (`grid-cols-[minmax(0,1fr)_auto]`), `src/components/capabilities/ConnectedDelivery.tsx:105-108` (shrink-0 'N services' label), `src/components/home/SurveyLens.tsx:601-614` (VARI key row without wrap), `src/components/insights/EmbedFrame.tsx:25-28`. Contributing: `src/app/globals.css:199` (`overflow-wrap: anywhere`) and `:204` (`.grid > * { min-width: 0 }`), both added in 53679a5.
- **Category:** Responsive Design
- **Impact:** Readers who raise the text size on a narrow screen see project, sector and capability titles broken letter by letter. Sideways overflow was swapped for unreadable columns, a regression in kind from the 53679a5 large-text fix.
- **Evidence:** Per-word line counts. /work at 390, 32px: FeaturedWork titles 90-93px wide, 'Leadership' on 3 lines, 'Multi-Project' on 4; at 320 the links are 28-37px wide, 8-14 lines per word. /sectors at 390, 32px: 'Environment', 'Humanitarian', 'Development' on 4 lines. /what-we-do at 320, 32px: 'Research' on 8 lines in a 22px span. Home at 390, 32px: 'Less green' 16px wide and 354px tall, 'More green' at x392-409, outside the viewport. All 5 iframe insight pages: 'dashboard' on 9 lines. 32px at 320: all 79 pages (the footer link grid too). 768 and 1440: none. At 16px text: none.
- **WCAG/Standard:** WCAG 2.2 SC 1.4.4 Resize Text (text-only path; the zoom path passes)
- **Recommendation:** Let these rows stack below a rem breakpoint: FeaturedWork `grid-cols-1 min-[30rem]:grid-cols-[minmax(0,1fr)_5.5rem]` with the thumbnail above; SectorIndex and ConnectedDelivery `max-[30rem]:grid-cols-1` or `flex-wrap`; VARI key `flex-wrap`. Or cap the side tracks with `min(5.5rem, 22vw)`. Keep `overflow-wrap: anywhere` for emails and URLs only and use `break-word` for titles. Re-run the word-break scan at 24 and 32px on 320 and 390.
- **Suggested command:** `/impeccable adapt`

**[P2] Enquiry context chips truncate the topic with no way to read it, and removing one drops focus to `<body>`**
- **Location:** `src/components/contact/EnquiryForm.tsx:560-580` (ContextChip: `min-w-0 truncate` at `:563`, remove-button `aria-label` at `:572`), rendered at `:316-320`; /contact with `?intent=…&topic=…` (reached from the EnquiryBand on 14 routes)
- **Category:** Accessibility
- **Impact:** The chip tells visitors which page's context travels with their enquiry, but on phones most of a long title becomes an ellipsis with no tooltip, wrap or expand. Keyboard and screen-reader users who remove a chip lose their place, nothing announces the removal, and the button reads 'Remove from <title> from your enquiry'.
- **Evidence:** /contact?intent=project&topic=Mid-Term+Evaluation+of+the+Lisha+Kwa+Maarifa+School+Feeding+Programme&solution=dimes-idms: chip span scrollWidth/clientWidth 529/222 at 320 (42% visible), 533/292 at 390 (55%); with the longest project title (110 characters) about 38%. No title attribute; the topic appears nowhere else on the page. Enter on a remove button leaves `document.activeElement` as BODY; the only live text is 'Route: Discuss a project'. Chromium's sequential focus start point means the next Tab still reaches the next chip, so focus is lost but not stranded. Predates d5f3201.
- **WCAG/Standard:** WCAG 2.2 SC 2.4.3 Focus Order; SC 4.1.3 Status Messages (best practice). The truncation is information loss at any width rather than a 1.4.10 reflow failure; assistive tech still reads the full value.
- **Recommendation:** Let the value wrap (drop `truncate`, keep `min-w-0`, add `[overflow-wrap:anywhere]`). After removal, move focus to the next remove button or a `tabIndex={-1}` group label, and announce 'Removed: <value>' in the existing polite live region. Name the button 'Remove “<value>”'.
- **Suggested command:** `/impeccable harden`

**[P2] Survey lens is a keyboard-operated widget exposed only as a focusable figure**
- **Location:** `src/components/home/SurveyLens.tsx:538-545` (`<figure tabIndex={interactive ? 0 : undefined} aria-label="Survey lens over the fieldwork photograph">` with the keydown handler); home hero in lens mode (1024px and wider, no reduced motion)
- **Category:** Accessibility
- **Impact:** NVDA and JAWS in browse mode do not switch to focus mode on a figure, so arrow presses move the reading cursor and the lens cannot be operated unless the user forces focus mode. Only the description, not the role, says it is interactive. The content is supplementary: the caption, VARI key and reduced-motion split view carry the meaning.
- **Evidence:** Tab reaches `figure.atlas-lens` (`data-mode="lens"`, tabindex 0, implicit role figure, `aria-describedby` pointing at sr-only help text). Five Shift+ArrowLeft presses update the polite live region ('Lens at 12% across, 68% down. VARI +0.04, sparse or pale green.'). Ring 4.93:1. The `aria-label` also overrides the figcaption as the figure's name. Upgraded from P3 by the verifier as a nominal Level A failure.
- **WCAG/Standard:** WCAG 2.2 SC 4.1.2 Name, Role, Value (Level A)
- **Recommendation:** Put `role="application"` (or `role="group"` with `aria-roledescription="survey lens"`) on the focusable frame, keeping the help text and live region; or expose x and y as two `role="slider"` controls with `aria-valuetext`. Keep figure and figcaption as the static wrapper.
- **Suggested command:** `/impeccable harden`

**[P2] Phone-camera watermark ('Enter text', 'Infinix HOT 40i') visible on 16 pages; the `keepTop` crop covers only 3 render paths**
- **Location:** `src/components/work/WorkFrame.tsx:16-19` (`KEEP_TOP` / `keepTop`), used only at `WorkFrame.tsx:53`, `work/data.ts:58` (to `WorkIndex.tsx:309`) and `FeaturedWork.tsx:139`. Not applied in `src/components/site/ProjectCard.tsx:20-31`, `SectorFrame` (via `SectorSections.tsx:337`) or the CapabilitySections plates. Asset: `public/images/2025_05_WhatsApp-Image-2025-06-05-at-21.45.24.webp`
- **Category:** Implementation Integrity
- **Impact:** A fieldwork photo carries a camera-UI 'Enter text' string and a phone-model stamp. On three sector pages it is the lead project image at 655x437. To a reader it looks like unfinished placeholder content on a site whose argument is documentary care.
- **Evidence:** The overlays sit at about 0.87 and 0.94 of the image height. 18 pages reference the file; screenshots show it uncropped on /sectors/health-nutrition, /sectors/education-social-development, /sectors/agriculture-food-systems, /what-we-do/research-advisory, /what-we-do/data-intelligence and 11 case-study 'Related work' cards (for example /work/nyakach-wash-programme-baseline). Cropped correctly on /work featured, the Lisha case study and the home hero. `CONTENT_GAPS.md:104` tracks it, but it ships.
- **WCAG/Standard:** BLUEPRINT §2 (no placeholder or invented content)
- **Recommendation:** Replace the file with a clean crop (the real fix). Until then move `keepTop` into `resolveImage` or a shared image wrapper used by ProjectCard, SectorFrame and the capability plates, or crop at build time in the images pipeline.
- **Suggested command:** `/impeccable harden`

**[P2] Project and insight titles still split between serif and Manrope ('one title voice' fix incomplete)**
- **Location:** `src/components/work/FeaturedWork.tsx:130` (h4 `text-t-lg font-semibold`); `src/components/sectors/SectorSections.tsx:345` (SectorProjectCard h3) and `:306` ('On record' rows); `src/components/capabilities/CapabilitySections.tsx:323` (h4) and `:388` (insight h3 `font-semibold`); routes /work, /sectors/*, /what-we-do/*
- **Category:** Implementation Integrity
- **Impact:** The same object, a GARTS project or insight, changes typographic voice with the page family, and on /work within one page: the featured list and the index directly below read as two systems.
- **Evidence:** At 1280: /work 'More case studies' 7 h4 in Manrope 24px/600 above 33 index h3 in Instrument Serif 28px/400. /sectors/health-nutrition: SectorProjectCard h3 Manrope 24px/600 and 10 'Also on record' rows Manrope 18px/600, while the same projects render serif in ProjectCard elsewhere. /what-we-do/research-advisory: project h3 serif 28px, insight h3 Manrope 18px/600. BLUEPRINT.md:106-107 defines `type-list-title` as 'every project or insight title in a list or card grid, serif'. `SectorSections.tsx:333` describes itself as a copy of ProjectCard.
- **WCAG/Standard:** BLUEPRINT §3 type roles (`type-list-title`)
- **Recommendation:** Apply `type-list-title` (`type-card-title` for featured slots) at the five cited lines. Decide and document whether compact one-line index rows keep a sans voice. Fold SectorProjectCard into ProjectCard with a frame prop so future card changes reach every family.
- **Suggested command:** `/impeccable typeset`

**[P2] Fixed palette utilities used where the role should follow the ground: tile wells, primary fill, field borders**
- **Location:** `bg-paper-2` wells at 22 sites in `src` (for example `src/components/site/ProjectCard.tsx:19`, `WorkIndex.tsx:305`, `FeaturedWork.tsx:137`, `SectorFrame.tsx:42`, `WorkFrame.tsx:66`); primary fill `src/components/ui/ButtonLink.tsx:7-8` ('bg-forest text-paper', guarded only by the comment 'on dark grounds use accent'); field borders `src/components/work/WorkIndex.tsx:171-172` (`border-hairline-strong`) vs `EnquiryForm.tsx:49-54` (`border-ink/55`)
- **Category:** Theming (also Accessibility)
- **Impact:** On `.ground-sunken` the paper-2 well equals the canvas, so object-contain maps and contour tiles lose their frame: on /what-we-do/gis-climate the WISE map floats in a frameless 560x420 box beside a framed photo. The forest primary is safe only because every one sits on a light ground today. Form-control boundaries differ between pages.
- **Evidence:** At 1280, wells whose fill equals the colour behind them (rgb(235,232,221) on sunken): /what-we-do/gis-climate 6 of 7, /work 33 of 43, /what-we-do/data-intelligence 3 of 3. The /work filter select's resting border is about 1.56:1 over a fill at 1.10:1 on sunken, against 3.67-3.69:1 for contact fields; it stays identifiable through its value text and a 6.16:1 chevron, so 1.4.11 is met and this is a consistency gap.
- **WCAG/Standard:** Design-token consistency (ground-relative role tokens)
- **Recommendation:** Add ground-relative roles to the four `.ground-*` rules and the `@theme` bridge: `--sc-well` (paper-2 on paper, a darker sunken-2 on sunken, surface on dark grounds), `--button-fill` / `--button-ink`, and `--field-border` (ink at 55%). Migrate `bg-paper-2`, the ButtonLink primary and the /work select to them.
- **Suggested command:** `/impeccable polish`

### P3 Polish

**[P3] Link cues applied unevenly outside the new `.link-inline` rule**
- **Location:** `src/app/about/team/page.tsx:94` and `src/app/careers/page.tsx:38` (sentence links with `link-line font-semibold text-accent-text`); `src/components/home/CapabilitiesPlate.tsx:50` vs `:61`; `src/components/layout/SiteFooter.tsx:76`
- **Category:** Accessibility
- **Impact:** Two sentence links show an underline only on hover, so touch users see a weight and hue shift only. The home Platforms links look identical to the non-link 'On record' value beside them. The footer LinkedIn, X and YouTube links open new tabs unannounced on every page, while eight other components append '(opens in a new tab)'.
- **Evidence:** /about/team 'careers and opportunities' 1.35:1 against the sentence, weight 600 vs 400, no decoration at rest; /careers 'solutions@gartsafrica.com' similar. Home: 'DIMES Collect' link rgb(19,32,26) weight 500, no decoration, same as the adjacent dd '26 projects'. 237 footer `target=_blank` links (3 per page) named only 'LinkedIn', 'X (Twitter)', 'YouTube'.
- **WCAG/Standard:** SC 1.4.1 passes through the weight cue (G182), so consistency only; G201 advisory for new windows
- **Recommendation:** Use `.link-inline` for the two sentence links; give the Platforms links a resting underline or restyle the 'On record' value; add the existing sr-only ' (opens in a new tab)' span to the footer social links.
- **Suggested command:** `/impeccable polish`

**[P3] will-change stays on 14 home elements after their effects finish**
- **Location:** `src/vendor/scrollcraft/scrollcraft.css:279-283` (permanent `will-change` on `[data-sc-pan]`, `[data-sc-reveal]`, `[data-sc-parallax]`) as opted into by the home plates; `.atlas-lens__handle` in `src/components/home/home.css:121`
- **Category:** Performance
- **Impact:** Permanent compositor layers, off screen, after one-time reveals have run: a GPU memory cost on low-memory phones with no benefit at rest. No visible jank today (home scroll at 4x CPU, frame p95 33ms).
- **Evidence:** 1440x900 after a full scroll: 14 elements with computed `will-change`, all off screen: 4 parallax layers (up to 1,446,795px²), the rail strip (2,629,347px²), 8 clip-path reveals (152,295-329,638px²) and the lens handle. Interior pages keep 1-3.
- **WCAG/Standard:** `will-change` as a targeted, temporary hint
- **Recommendation:** In project CSS relax the hint once done, for example `[data-sc-reveal].sc-in { will-change: auto }`, and gate the rail's `will-change` to the pinned media query.
- **Suggested command:** `/impeccable optimize`

**[P3] Two remaining `sizes` overstatements**
- **Location:** `src/components/work/CaseStudy.tsx:264` (`"(min-width: 640px) 45vw, 100vw"` on `sm:col-span-5` frames); `src/components/about/ClientWall.tsx:12` (`sizes="180px"`)
- **Category:** Performance
- **Impact:** Wasted image bytes below the fold on case studies and /about. LCP is unaffected.
- **Evidence:** /work/lisha-kwa-maarifa-school-feeding-midterm-evaluation at 1440 DPR2: 2025_09_LKM-MTE-51.webp renders 368 CSS px and fetches w=1920 (172 KB) where 828w would do. /about ClientWall: 26 logos render 36-92px at 390 DPR3 and all fetch w=640 (about 94 KB in total).
- **WCAG/Standard:** Responsive images (`sizes` should match the rendered slot)
- **Recommendation:** Case study: `"(min-width: 1024px) 26vw, (min-width: 640px) 45vw, 100vw"`. ClientWall: a real slot width such as `"(min-width: 640px) 9rem, 6rem"`, or per-logo sizes as FootprintPlate now does.
- **Suggested command:** `/impeccable optimize`

**[P3] Token layer bypassed: arbitrary `var()` utilities and unguarded palette copies**
- **Location:** `[color:var(--data)]` utilities (41 matches in 24 files, for example `CapabilitySections.tsx`, `InsightIndex.tsx`, `CoverPlate.tsx`, `PageHero.tsx`); `divide-[color:var(--sc-hairline)]` x4; `src/app/opengraph-image.tsx:13,16,22,24`; `src/components/home/SurveyLens.tsx:185,201,206,212,224,245,249`; `src/components/solutions/identity.ts:88` (fallback `#f0a530`); unnamed ground inks in `src/app/globals.css:183-186`
- **Category:** Theming
- **Impact:** No visible break today. The same role is written two ways, so grep-based refactors miss one, and a palette retune would not reach the social card or the SurveyLens loupe and value chip.
- **Evidence:** `text-data`, `bg-data`, `border-data` 0 uses although `--color-data` is bridged at `globals.css:92`; `divide-hairline` 0 uses (`globals.css:94`). The OG image hard-codes #123628, #f1efe6, #b9c7bc, #5aa2e6, #f0a530; SurveyLens draws #f5f3ec and rgba(19,32,26,…). Ground rules hold #46524b, #915400, #f1efe6, #b9c7bc, #eef1f4, #a9b6c4 with no `--g-*` name. `groundCheck.ts` guards only GROUND_HEX.
- **WCAG/Standard:** Design-token consistency
- **Recommendation:** Use the bridged utilities (`text-data`, `bg-data`, `divide-hairline`, `bg-canvas`). Name the ground inks in the `--g-*` palette. Export a small TS palette module for the OG image (Satori cannot read CSS variables) and SurveyLens, and extend `groundCheck.ts` to cover it.
- **Suggested command:** `/impeccable polish`

**[P3] Spacing, header type sizes and primary CTAs hand-rolled outside the scales and ButtonLink**
- **Location:** 58 arbitrary `clamp()` margin, padding and gap utilities in `src` (for example `gap-x-[clamp(2.5rem,7vw,8rem)]` x6, `mt-[clamp(4.5rem,9vw,8rem)]` x6); `src/components/layout/SiteHeader.tsx:237,261` (`text-[0.92rem]`) and `:275-277` (CTA `text-[0.9rem] px-4 py-2.5`); `src/components/layout/SiteFooter.tsx:25-27`; `src/components/contact/EnquiryForm.tsx:506-509` (submit); `src/components/home/home.css:59,159,164` (0.8125rem, 0.95rem, 0.75rem)
- **Category:** Implementation Integrity (also Theming)
- **Impact:** Column gaps and inner-section rhythm differ by about 0.5rem between sibling page families, and the same 'Start a conversation' CTA renders at three sizes. A retune of spacing, the type ramp or the button will miss these copies. It contradicts BLUEPRINT §3 'Controls use text-t-sm'.
- **Evidence:** 27-31 distinct clamp values across the 58 utilities; only `--sc-section` (68 uses) and `--sc-gutter` are tokens. Computed at 1280: header 'Start a conversation' 14.4px / h43, footer 18px / h53, contact 'Send enquiry' 18px / h48, ButtonLink 15.2px / h51. 7 hand-rolled `bg-forest`/`bg-accent` controls and about 4 'see all' link recipes.
- **WCAG/Standard:** BLUEPRINT §3 (type ramp, 'Controls use text-t-sm'); component reuse
- **Recommendation:** Add two or three fluid spacing tokens next to `--sc-section` (for example `--sc-col-gap`, `--sc-col-gap-wide`, `--sc-subsection`), bridge them as spacing utilities and collapse the variants. Route all primary and accent controls through ButtonLink plus a Button twin for `type=submit`, with a compact size for the header if wanted. Add one SectionLink for 'see all'. Move the header and home.css sizes onto the `--sc-t-*` ramp.
- **Suggested command:** `/impeccable layout`

**[P3] Footprint graticule ticks '10°S' and '25°E' collide at 1024-1072px**
- **Location:** `src/components/home/home.css:170-178` (`.atlas-map__tick` at `var(--sc-t-xs)`, raised in 53679a5; `--lon` bottom 0.35rem, `--lat` left 0.4rem); FootprintPlate on /
- **Category:** Responsive Design
- **Impact:** Two corner labels of the home map touch or overlap on 1024px tablets and small laptops. Cosmetic, but it is the only text overlap at default size across all 395 renders.
- **Evidence:** Overlap of 3.8x11.7px at 1024, 2.8x11.2 at 1040, 0.8x10.3 at 1072; none at 1008, 1088 or 1280. The pair overlaps 20x21px at 768 with 32px text.
- **WCAG/Standard:** Layout integrity (text overlap)
- **Recommendation:** Drop or offset the first longitude tick when it falls within a label height of the latitude column, or place latitude labels outside the plate edge at 861-1100px.
- **Suggested command:** `/impeccable polish`

## Patterns & Systemic Issues

- **Fixes land in one shared component but not in its parallel per-family copies.** Title voice is fixed in ProjectCard, WorkIndex and InsightIndex but not in FeaturedWork, SectorProjectCard or CapabilitySections; the `keepTop` crop is in WorkFrame, WorkIndex and FeaturedWork but not ProjectCard or SectorFrame; `.link-inline` and the new-tab notice reached the pages the first audit named but not /careers, the Capabilities plate or the footer. The root cause is duplicated card, row and control components per page family.
- **Enlarged text is the remaining responsive blind spot.** px viewport gates and rem-sized parts are tuned separately: the 861/720px pin gate, the 5.5rem, auto and shrink-0 side tracks, and the header wordmark reserve (rem) against the label hide (viewport media query), which also clips the wordmark to 'GART' when the root font size itself is doubled. Each passes at 16px and fails only when the reader changes text size. The 53679a5 fix stopped overflow by letting cells shrink, but no row reflows.
- **Effects are applied without checking whether the element is critical.** A priority LCP image sits inside `[data-sc-in]`, and reveal and parallax `will-change` is never relaxed. Effects should never wrap LCP candidates.
- **Speculative and duplicate downloads are opted out piecemeal.** Prefetch is off in 8 files but not in Breadcrumbs or the plate clusters, the SurveyLens re-fetch misses the `Vary: Accept` cache entry, and embeds load with no facade. A per-page byte budget (first-party vs speculative vs third-party) would catch all three.
- **The ground token set covers ink, accent and data but not wells, primary fills or field borders**, so components reach for fixed `bg-paper-2`, `bg-forest` and mixed border tokens, and break or diverge when they land on another ground (the /solutions band, the sunken wells).
- **Custom interactive surfaces are where semantics thin out.** Native elements (dialog, select, radio fieldset, disclosure buttons) are handled well everywhere; the gaps are in ContextChip and SurveyLens.
- **Several defects show only under stress conditions** (engine chunk blocked, Slow 4G plus a fast flick, 150-200% text). Re-audits should keep a throttled scroll pass, an engine-blocked run and a text-size pass.

## Positive Findings

- **Every first-audit P1 holds as fixed, and accessibility foundations are complete.** All 9,833 Tab stops across 79 pages at two widths have a visible ring of at least 3:1 (4.93 on paper and sunken, 6.39 on forest, 8.28 on midnight), none obscured by the fixed header or sticky bar and none in inert content. Text contrast passes on every page and ground, text spacing (SC 1.4.12) passes on all 79 pages, and semantics are clean: one h1, no skipped levels, labelled landmarks, 79 unique titles, `lang="en-GB"`, titled iframes and 96 specific alt descriptions.
- **The ground-relative token approach is the right pattern.** `:focus-visible { outline-color: var(--accent-text) }`, per-ground ink, accent-text, data and status-error, hairlines derived from the ground's ink, `hueOn()` tuning each product hue to at least 4.6:1 (all 44 hue sections matched), and `groundCheck.ts` failing the build on drift. No Tailwind default-palette colour is used anywhere.
- **Reduced motion and forced colours are designed alternatives.** Reveals keep a 220ms fade, the rail becomes a snap strip, the lens becomes a static split with a text readout, and no content stays hidden; forced colours map current, pressed and checked states to Highlight.
- **Keyboard patterns and forms are correct.** Disclosure mega menus, an inert drawer, native `showModal` dialogs that restore focus, a focusable /work table region with `role=status` counts, and a contact form with legends, labels, `aria-invalid` errors, focus to first error and a no-JS server path.
- **The performance overhaul worked.** Gzipped HTML is down 50-79% (median 20.3 KB), contours are immutable-cached SVGs, scroll code no longer forces layout, the lens no longer blocks, load CLS is 0.0000 on every measured route, LCP on non-insight routes is 1.0-2.5s under Slow 4G with 4x CPU, animations are compositor-only, there are 4 runtime dependencies, and fonts swap without shift.
- **Responsive at default text size.** Zero overflow and no element past the viewport in 395 renders; every primary control at 390 is 44px or larger and nothing fails SC 2.5.8; synthesised touch works on the rail strip, lens, map viewer, table, embed shield and drawer; rotation between pinned and strip modes re-lays out correctly.
- **Content honesty and domain specificity**, as set out in the integrity verdict: a real VARI computation, record-derived counts, honest thin-record handling, the documented 'Illustrative image' rule applied consistently, and the light-only stance and cream paper ground documented in BLUEPRINT §3.

## Recommended Actions

1. **[P1] `/impeccable harden`**: keep the forest band in `IndexSections.tsx:43` out of the /solutions left column (confine it to the media column or start it below the nav) so the 'Product families' links stop rendering at 1.27:1 at 1024-1365px.
2. **[P2] `/impeccable optimize`**: drop `data-sc-in` from priority images in `MapFigure.tsx:59`; decode SurveyLens from the loaded `<img>` instead of re-fetching (`SurveyLens.tsx:416`); give the home logo wall a definite height (`FootprintPlate.tsx:136`); set `prefetch={false}` on the Breadcrumbs Home link and the home and /about link clusters; put the insight embeds behind a 'Load the live map' facade (`EmbedFrame.tsx:45`).
3. **[P2] `/impeccable adapt`**: move the pinned-rail gate to rem in `home.css` and `RailSettle.tsx` with an in-view check in `align()`; let FeaturedWork, SectorIndex, ConnectedDelivery, the VARI key and the embed bar stack or wrap below about 30rem, and limit `overflow-wrap: anywhere` to emails and URLs; derive the wordmark reserve and Menu label hiding from the same measure.
4. **[P2] `/impeccable harden`**: let ContextChip values wrap, move focus and announce on removal, and rename the remove buttons; give the SurveyLens frame an interactive role; apply the `keepTop` crop on every render path (or crop the asset) so 'Enter text' leaves the 16 pages.
5. **[P2] `/impeccable typeset`**: apply `type-list-title` in FeaturedWork, SectorSections and CapabilitySections, and fold SectorProjectCard into ProjectCard.
6. **[P2] `/impeccable polish`**: add ground-relative `--sc-well`, button fill/ink and field-border roles, and migrate `bg-paper-2`, the ButtonLink primary and the /work select.
7. **[P3] `/impeccable optimize`**: relax `will-change` after reveals and gate the rail's hint to pinned mode; correct the `sizes` on the case-study figure and ClientWall.
8. **[P3] `/impeccable layout`**: add fluid spacing tokens and collapse the 58 clamp variants; route header, footer and contact CTAs through ButtonLink and a Button twin; move header and home.css sizes onto the type ramp.
9. **[P3] `/impeccable polish`**: final pass: `.link-inline` for the /about/team and /careers sentence links, a resting cue on the home Platforms links and the new-tab notice on footer socials; switch arbitrary `var()` utilities to the bridged ones and share a palette module with the OG image and SurveyLens; offset the colliding '10°S' / '25°E' ticks.
