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
/                                  Home (Field atlas, see docs/scrollcraft/builds/home/BRIEF.md)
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
| Token | Value | Role |
|---|---|---|
| paper | `#f5f3ec` | default canvas (warm white) |
| paper-2 | `#ebe8dd` | sunken paper ground |
| forest | `#123628` | primary; dark chapter ground; primary buttons on paper |
| midnight | `#0d1c2e` | secondary; dark chapter ground; footer |
| amber | `#f0a530` | the one accent: fills, focus ring, selection, on dark grounds as text |
| amber-deep | `#9a5a00` | accent text on paper (AA) |
| GARTS blue | `#085196` / `#5aa2e6` on dark | data colour only: maps, charts, contour line work |
| ink | `#13201a` | text on paper |

Grounds are classes: `.ground-paper`, `.ground-sunken`, `.ground-forest`,
`.ground-midnight`. Each restates `color`. Changes between grounds are hard
cuts, never gradients.

### Type
- Display: **Instrument Serif** (400, italic for emphasis inside a headline).
- Text and UI: **Manrope**.
- Data only (coordinates, indices, figures, labels): **IBM Plex Mono** via `.sc-label`.
- Scale: scroll-craft fluid ramp `--sc-t-xs … --sc-t-4xl` (Tailwind `text-t-*`).
- Headlines max two lines in heroes, `text-wrap: balance`. Body 45 to 75ch.

### Space, radius, depth
4px-based scale (`--sc-1 … --sc-11`), fluid section padding (`py-section`),
fluid gutters (`px-gutter`), max width 88rem (`max-w-site`). Radius 4/8/14px.
Three elevations `shadow-e1/e2/e3`, canvas-tinted.

### Identity devices
- **Contour line work** (`<ContourField seed>`): seeded topographic lines in the
  data colour, the recurring spatial identity.
- **Plate legend**: label schema in mono caps (`.sc-label`) for facts.
- **Graticule ticks** and coordinate readouts on cover plates.

### Components (src/components)
`layout/` SiteHeader (mega menus), SiteFooter, Wordmark ·
`ui/` ButtonLink, Breadcrumbs, PageHero, Figure, FactList, EnquiryBand, ContourField ·
`site/` ProjectCard, SolutionCard · `seo/` JsonLd · `motion/` ScrollCraftRoot.

## 4. Page structures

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
