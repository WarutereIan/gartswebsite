# gartsafrica.com

The redesigned website for **GARTS Africa** (GeoAnalytics Research & Technology
Solutions): research, data intelligence and technology across Eastern Africa
and the Horn.

Built with Next.js (App Router, server-rendered and statically generated),
TypeScript and Tailwind CSS v4. Scroll interactions use the vendored
[scroll-craft](https://github.com/nateherkai/scroll-craft) engine.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint
npm run typecheck
```

Copy `.env.example` to `.env.local` and fill in what you need:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (default `https://gartsafrica.com`) |
| `ENQUIRY_WEBHOOK_URL` | Contact form delivery: receives each enquiry as JSON |
| `RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM` | Contact form delivery by email through Resend |

With no delivery channel configured, the contact form says online sending is
unavailable and shows the email address and phone number instead. It never
reports a false success.

## Where things live

| Path | What |
|---|---|
| `content/*.json` | All site content: projects, solutions, capabilities, sectors, insights, organisation, team |
| `public/images/` | Optimised images (WebP). Run `npm run images` after adding images to refresh `content/images.json` |
| `src/lib/content/` | Typed content repository. Pages read content only through here, so a headless CMS can replace the JSON later |
| `src/app/` | Routes (see `docs/BLUEPRINT.md` for the sitemap) |
| `src/components/` | Layout, shared UI, and per-area components |
| `src/vendor/scrollcraft/` | scroll-craft engine (MIT). Do not edit |
| `docs/BLUEPRINT.md` | Sitemap, page structures, design system, interaction and writing rules |
| `docs/scrollcraft/` | Homepage creative brief, build report and fingerprint registry |

## Editing content

Each project, product, capability, sector and insight is a JSON object; the
fields are documented in `src/lib/content/types.ts`. Only publish facts the
organisation can stand behind: the pages render whatever is present and omit
empty fields gracefully. To feature a case study on the homepage and the work
page, set `"featured": true` on the project.

Team profiles go in `content/team.json` (empty until profiles are supplied);
the team page shows them automatically, grouped by leadership, senior
consultants, technical specialists and associates.

## Legacy URLs

Old WordPress URLs (`/service/*`, `/projects/*`, `/solutions/dimes`, old posts,
`/clusters/*`, `/category/*`) are permanently redirected in `next.config.ts`.
Project and post redirects come from the `legacySlug` and `legacyUrl` fields.
