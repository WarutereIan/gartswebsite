# GARTS Africa website blueprint

This is the working specification for the redesigned gartsafrica.com. It turns
the "Website review and redesign strategy" into a sitemap, page structures, a
design system and interaction rules. Code follows this file.

## 0. Decisions taken (strategy §11)

| Question | Decision |
|---|---|
| Primary aim | Balanced: position GARTS as strong across consulting and products |
| Product presentation | Integrated into capabilities, each product with its own identity and page |
| Audience | All of NGOs/INGOs and development partners, government, private sector, with dedicated journeys (enquiry routes, sector pages, product demos) |
| Visual identity | Significant evolution that keeps recognition: the globe mark and GARTS blue stay, as the data colour |
| Stack | Next.js (App Router, SSR/SSG), TypeScript, Tailwind CSS v4, scroll-craft engine for scroll devices |

Positioning line: **Turning knowledge into action.** (strategy §4, preferred).

## 1. Sitemap

```
/                                  Home (conventional consultancy homepage, see §4 "Homepage")
/what-we-do                        Capabilities overview + connected delivery
/what-we-do/research-advisory
/what-we-do/data-intelligence
/what-we-do/gis-climate
/what-we-do/digital-systems
/what-we-do/energy-solutions
/solutions                         Product portfolio
/solutions/[slug]                  One page per product (dimes-idms, dimes-collect, dimes-bi, jirani, msafiri, ofsp-connect, geoportal, elms, ...)
/sectors                           Sector index
/sectors/[slug]                    agriculture-food-systems, climate-environment, health-nutrition, governance-humanitarian, education-social-development, enterprise-private-sector
/work                              Our work: featured case studies + filterable project index
/work/[slug]                       Case study (full) or project page (partial)
/insights                          Maps, dashboards, news, opportunities
/insights/[slug]
/about                             Who we are
/about/approach                    Our approach (5 stages)
/about/team                        Team & experts
/careers                           Careers & opportunities
/contact                           Start a conversation (routes: project, proposal, demo, partner, careers, general)
/privacy                           Privacy notice for the enquiry form
/api/enquiry                       POST handler for the enquiry form
/sitemap.xml, /robots.txt          Generated
```

Legacy URLs (`/service/*`, `/solutions/*`, `/projects/*`, `/clusters/*`, old
posts) are 301-redirected in `next.config.ts` so existing links and search
equity carry over.

## 2. Content model

Source of truth: JSON in `/content`, read only through `src/lib/content`.
Types in `src/lib/content/types.ts`. Images live in `/public/images` (WebP) with
dimensions in `content/images.json` (`npm run images` regenerates it).

Rule: **no invented facts.** Clients, years, numbers, outcomes and team
members appear only when they are in the source. Where the old site did not
record something, the field is empty and the page omits it gracefully.

## 3. Design system

### Grounds and colour
Every colour comes from the GARTS logo (changed 2026-12-10 at the client's request): the
lettering's blue, the globe's bright azure highlight, and the tagline's near-black, on a cool
white tinted toward the logo blue.

| Token | Value | Role |
|---|---|---|
| paper | `#f5f7fa` | default canvas (cool white) |
| paper-2 | `#e8edf3` | sunken paper ground |
| brand | `#085196` | the logo blue: primary dark ground; primary buttons on paper |
| navy | `#112b49` | navy of the logo hue: secondary dark ground; hero, approach, footer. `navy-ink` `#0a1e36` is the text colour on azure fills |
| azure | `#2a9df0` | the globe highlight, the one accent: fills and buttons on navy |
| azure-light / azure-pale | `#8fcbf6` / `#b9def9` | accent text on navy / on brand |
| GARTS blue | `#085196` / `#5aa2e6` on navy | accent text on paper (7.4:1) and the data colour: maps, charts, contour line work |
| ink | `#0f1722` | text on paper |
| status-error | `#a3261b` / `#ff9b8c` on navy / `#ffd0c8` on brand | form errors only (`--status-error`, set per ground) |

Product hues (`content/solutions.json` → `identity.hue`) stay inside the logo's blue family
(190-225°: cyan, teal, azure, periwinkle, indigo); `hueOn()` nudges each one's lightness until it
clears 4.6:1 on its ground.

Grounds are classes: `.ground-paper`, `.ground-sunken`, `.ground-brand`,
`.ground-navy`. Each restates `color`. Changes between grounds are hard
cuts, never gradients.

- **Light-only.** The dark chapters are grounds, not a theme, so the site
  declares `color-scheme: only light` (viewport export in `layout.tsx` and
  `:root` in `globals.css`) to opt out of browser force-dark modes.
- **Focus and accent text use `--accent-text`**, the ground-relative tone
  (logo blue on paper and sunken, pale azure on brand and navy). Never use
  `outline-accent` / `ring-accent` for an indicator: azure is about 2.7:1 on paper.
- **State is never colour alone.** Inline links in running text keep a
  resting underline (`.link-inline`; `.link-line` is for standalone links);
  the current header section is underlined; the chosen contact route has an
  inset bar. A `forced-colors` block in `globals.css` maps pressed, current
  and checked states to `Highlight` / `HighlightText`.
- **Stand-in photos say so.** `isIllustrative()` in `solutions/identity.ts`
  marks stock photographs; label them 'Illustrative image' or use a neutral
  tile where a thumbnail is too small for a caption.
- `GROUND_HEX` in `solutions/identity.ts` copies the ground canvases for the
  contrast maths; `groundCheck.ts` fails dev and `next build` if it drifts
  from `globals.css`.

### Type
- Two faces, chosen by the client on 2026-12-10 (replacing Quicksand + Open Sans from the
  original site):
  - Display and headings: **Source Serif 4** (variable weight; headings 600, ledes 400). Only the
    roman is loaded: emphasis inside a headline is carried by weight.
  - Text, UI and labels: **Libre Franklin** (variable), the Franklin gothic of the logo's
    tagline. `.sc-label` is Libre Franklin 600, uppercase and tracked; figures use tabular
    numerals (`.sc-nums`).
  - `titleSize.ts` holds measured Source Serif 4 600 advance widths: re-measure if the display
    face, weight or tracking changes.
- Logo (client, 2026-12-10): the GARTS Africa lockup (globe, "GARTS" in navy `#0b3d7a`,
  "AFRICA" in blue `#1e88e5`, tagline "Data-driven Insights and Decisions" in slate `#546880`),
  `public/images/garts-africa-logo*.webp`, in `Wordmark.tsx`. The globe is made opaque (the
  source draws it at 37%). Dark grounds use a copy with "GARTS" and the tagline recoloured light.
- Scale: scroll-craft fluid ramp `--sc-t-xs … --sc-t-4xl` (Tailwind `text-t-*`).
  No hand-rolled sizes below the display tier; nothing under `--sc-t-xs` (12px).
- Roles (`globals.css`, `@utility`): `type-lead` (display-face opening paragraph, leading 1.3),
  `type-body-sm` (summaries, captions, notes: `--sc-t-sm`), `type-label` (plain small
  label or source note: `--sc-t-xs`), `type-list-title` (every project or insight
  title in a list or card grid, display face), `type-card-title` (featured card title,
  display face `--sc-t-xl`). Controls use `text-t-sm`. The label role is `.sc-label`.
- Measures: `max-w-measure` (body, `--sc-measure` 52ch, about 70 characters), `max-w-measure-caption` (44ch: captions, asides, short supporting
  copy) and `max-w-measure-display` (36ch: display statements and short ledes).
  Headlines keep their own `ch` caps.
- Headlines max two lines in heroes, `text-wrap: balance`. Hero h1 size comes from
  `titleSize()` (`components/ui/titleSize.ts`): the largest step that wraps to two
  lines at 1024, 1280 and 1440 and three on a phone, in the hero's real width.
  Body 45 to 75 characters a line; `p`, `li`, `dd` and `figcaption` wrap `pretty`.
- Alignment (client, 2026-12-10): body text is justified only where it measures well.
  `lib/justify.ts` (run by `AdaptiveAlignment` in the root layout) predicts, from the ragged
  layout, the word gaps justification would give each line, and marks a group of blocks (same
  element and class in one section) `data-justify` when at least 92% of its lines keep gaps
  within 2x a normal space and none passes 2.6x. Measured over 23 pages at 390/768/1024/1440,
  body text needs about 60 characters a line for that; card titles and display text open gaps
  of 3-8x and are never justified. Body-size text is hyphenated either way; justified blocks
  wrap plainly (Chrome's `pretty` wrapping breaks justified lines differently). Without JS,
  everything stays flush left.
- Centring (client, 2026-12-10): what is too short to justify, headings above all, is centred
  where it measures well. `lib/centre.ts` runs before `justify.ts` and centres:
  a section heading (with its eyebrow, its paragraphs of up to three lines, its buttons and a
  lone link line) when it spans the content width and what follows is centred cards, images,
  logo tiles or a closed question list, never running text; and a grid of cards when every card
  has one heading, stacks vertically and keeps every text block within four lines and no list
  of more than two items. Headings of one kind in a section share one decision. Side-column
  headings, label rows, long paragraphs, lists, fact tables and forms stay flush left, as does
  a heading above them. Inner-page titles (`PageHero`) are centred statically when there is no
  aside, so they never move after load.

### Space, radius, depth
4px-based scale (`--sc-1 … --sc-11`), fluid section padding (`py-section`,
`--sc-section: clamp(2.25rem, 4vw, 4rem)`, set in `globals.css`: 36px on a phone, about 58px at
1440; tightened on 2026-12-10 from the engine's 4.5-11rem, which left large empty bands between
sections). Fixed `pt-[clamp(…)]` values on sections that follow a same-ground hero stay below
the section padding,
fluid gutters (`px-gutter`), max width 88rem (`max-w-site`). Radius 4/8/14px.
Three elevations `shadow-e1/e2/e3`, canvas-tinted.

### Identity devices
- **Contour line work** (`<ContourField seed>`): seeded topographic lines in the
  data colour, the recurring spatial identity.
- **Mono caps labels** (`.sc-label`) for facts, section eyebrows and meta lines.
- **Fieldwork in motion** on the homepage hero (`HeroVideo`): a muted loop cut from GARTS's own
  project photographs, to be replaced by filmed footage when there is some.

### Components (src/components)
`layout/` SiteHeader (mega menus), SiteFooter, Wordmark ·
`ui/` ButtonLink, Breadcrumbs, PageHero, Figure, FactList, EnquiryBand, ContourField ·
`site/` ProjectCard, SolutionCard · `seo/` JsonLd · `motion/` ScrollCraftRoot.

## 4. Page structures

**Homepage** (`/`, replaced the field atlas on 2026-12-05): a conventional
consultancy homepage in GARTS's grounds and type, components in
`src/components/home/`. In order:
1. `HomeHero` (`#cover`, navy; client, 2026-12-10, after the pattern of a full-width moving
   picture with an insights band at its foot): the fieldwork photograph (the LCP image,
   `priority`) under a muted 24-second loop, `public/video/garts-fieldwork.mp4` (720p H.264,
   2.3 MB, six project photographs, 5 s each with slow pans and 1.2 s crossfades). `HeroVideo` attaches the file
   only after hydration, never under reduced motion or Save-Data, and pauses it off screen;
   it has no control (client: it should run like an animated image; an animated GIF of the same
   31 s loop weighed 94 MB at 960px against 2.6 MB for the video, so it stays a video). A navy shade from the left and the foot keeps the type at 5.6:1 or more
   over every frame (measured at 390 and 1440). Over it, flush left: the practice-area eyebrow,
   the only h1 "Turning knowledge into action.", the lede, See our work (accent) and Start a
   conversation. Along the foot, the insights band, tightly padded: the four newest insights
   (kind, month, title, "Read more"), four columns from lg, a sideways scroll
   below. To swap in real footage,
   replace the file (16:9, muted, about 30 seconds, under 3 MB) and keep the photograph as its
   first frame.
2. `StatsBand` (brand): five figures, two per row below lg. Projects, countries,
   sectors and digital solutions are counted from the content files; clients is
   the published `organisation.stats` figure, and the band says so.
3. `WhoWeAreIntro` (`#who-we-are`): tagline as h2, the About lede and one
   description paragraph, More about us.
4. `CapabilityGrid` (`#capabilities`, sunken): five capability cards, each
   with a "Learn more" cue, and an All capabilities cell.
5. `WorkGrid` (`#selected-work`): six featured case studies as `ProjectCard`s
   with sector and capability pills, then See all N projects.
6. `SectorGrid` (`#sectors`, sunken): six sector cards with photograph,
   summary and "Explore N projects".
7. `PlatformsSection` (`#solutions`, brand): six `SolutionCard`s, products
   with real screenshots first, See all platforms and Request a demo.
   Placed after work and sectors (client request, 2026-12-10).
8. `HowWeWork` (`#approach`, navy): the five approach stages, then Why
   organisations choose GARTS (four reasons written from facts on the site).
9. `InsightsRow` (`#insights`, "More from the field"): the next three insights after the four in the hero band.
10. `ClientWall` (`#clients`, with role captions).
11. `Faq` (`#faq`): native details/summary, FAQPage JSON-LD; answers are
    composed from the content files and await client confirmation.
12. `EnquiryBand`, then `ContactBlock` (`#contact`): direct contact facts and
    a short no-JS form posting to `/api/enquiry` with `intent=general`.
Card grids use one stretched title link per card and `prefetch={false}`.
Reveals are `data-sc-in` flow reveals only; with reduced motion the homepage
shows every section without a fade (`home.css`).

**Capability page** (`/what-we-do/[slug]`): PageHero (title, one-sentence
summary, CTA Discuss a project) · the problems it addresses (as problems) ·
services and deliverables (asymmetric list, not three equal cards) ·
methods and tools (data legend) · related solutions · related projects ·
EnquiryBand with `topic=<capability>`.

**Solution page** (`/solutions/[slug]`): product hero in the product's own
identity (ground + hue) with the real screenshot as the focal plane · the
problem · what it does (features) · who it is for and use cases · platforms
and availability (live URL, APK) · related projects · product CTA journey:
Visit platform / Download app / Request a demo, depending on availability.

**Sector page** (`/sectors/[slug]`): challenges GARTS addresses · relevant
capabilities · relevant projects (real, from the record) · applicable solutions.

**Case study** (`/work/[slug]`): meta legend (client where stated, country,
sector, year, type, GARTS role) · The challenge · Our approach · The outcome ·
methods and deliverables · key facts (sourced only) · imagery · related work.
Projects with thin source material render as a shorter project page.

**Work index** (`/work`): featured case studies (editorial) then a filterable
index (sector, capability, country, type) that works without JS (links with
query params; server-rendered), enhanced on the client.

**Contact** (`/contact`): route picker (intent) pre-selected from `?intent=`,
context carried from `?topic=` / `?solution=`; fields: name, organisation,
email, phone (optional), country, message; consent; server-side validation;
honeypot. Delivery: `ENQUIRY_WEBHOOK_URL` (POST JSON) and/or `RESEND_API_KEY`
+ `ENQUIRY_TO`; with neither configured the API returns 503 and the page shows
the direct email and phone. Never shows false success. No-JS posts work.

## 5. Interaction and motion

- Scroll devices come from the vendored scroll-craft engine via `data-sc-*`
  attributes on server-rendered markup. Never edit the engine.
- Use `data-sc-in` (and `data-sc-stagger` on a parent) for flow reveals on
  inner pages. Content is visible without JS (`html:not(.js)` guard).
- Hover motion only under `(hover: hover) and (pointer: fine)`. UI transitions
  under 300ms, `transform`/`opacity` only, ease-out.
- Reduced motion: fewer and gentler, never hidden content.
- Every interactive element has hover, focus-visible, active and disabled.

## 6. SEO and AEO

Per page: unique `title` + `description`, canonical, Open Graph. JSON-LD:
Organization (site-wide), BreadcrumbList (all inner pages), Service
(capabilities), SoftwareApplication (solutions), Article/Report-like
`CreativeWork` (case studies, insights). Every capability, sector, product and
case study has its own indexable page with answer-oriented copy (what it is,
who it is for, what you get). `sitemap.xml` and `robots.txt` generated.

## 7. Writing rules

British English. Plain, specific, confident. No em dashes. No filler verbs
(elevate, seamless, unleash, next-gen, revolutionise, supercharge). No
invented statistics. One label per intent: "Start a conversation" (general),
"Discuss a project", "Request a proposal", "Request a demo", "Partner with us".
