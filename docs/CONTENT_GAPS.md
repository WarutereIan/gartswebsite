# Content gaps and questions for GARTS

The new site publishes only facts found on the previous gartsafrica.com. Every
project, product and figure was extracted from the old pages and then
independently fact-checked against them. This file lists what is missing or
inconsistent, so the team can supply it. Each item, once answered, is a JSON
edit in `content/`.

## Gaps to fill

**Outcomes and impact (all 33 projects).** No page reports findings, results, recommendations adopted or change caused. Every `outcome` field describes only report delivery. For each featured project ask for 2 or 3 headline findings, one decision the report informed, and permission to name them.

**Clients versus funders.** Most evaluations list a donor (BMZ, UNHCR, Finland MFA, World Bank) but not who commissioned GARTS. `client` is null on 26 of 33 projects. Implementers are named in `partners` (e.g. FCA Kenya, Malteser International, MID-P, BRCIS, Save the Children, HIJRA, Kakenya's Dream); the client must confirm which of these hired GARTS and whether they may be named publicly.

**Sample sizes.** No project gives the number of households, respondents, KIIs or FGDs. Ask for n per method on featured projects.

**Dates and years.**
- Butere endline: "January to April 2018" conflicts with a 2013 to 2021 programme and an August 2021 map. Correct year needed.
- Nyakach baseline and Butere endline share identical days, field days and period: check one was not copied from the other.
- SURP-II IYCF: a 2026 evaluation follows a 2025 "final evaluation". Confirm the sequence and names (baseline, midline, endline?).
- DIMES IDMS, DIMES BI, Jirani and OFSP Hub have no year or country.
- Many records state only months, not a delivery year range for the programme.

**Copy errors on source pages.** The SCORE final evaluation page says GARTS designed "the mid-term evaluation"; the DIPAK II page title is missing the site name; several meta descriptions are copied from other pages (see `organisation.json` > `inconsistencies`).

**Sector for CHMP International.** Source does not say what CHMP does. Sector left empty; client to supply.

**Energy and solar.** The energy-solutions capability has a service page and three 2025 map insights (solar mini-grid, grid extension to health centres) but zero project pages. Ask for solar PV installations delivered (site, client, kW, year, photos), or decide whether to soften this capability.

**Solutions without evidence.** IDMIS, Msafiri, GeoPortal and ELMS have no related project. DIMES Collect links only to the DIMES IDMS product page. Ask for deployments, user numbers, client names and screenshots. Confirm whether IDMIS is a separate product from DIMES BI (the source page mixes the two names) and whether the ICS SP system is an instance of DIMES IDMS (assumed from the name).

**Images.** 11 projects have no image: featured ICS SP IDMS, GECT MEAL system, CHMP MIS, Jirani, all three SURP-II IYCF records, the UNHCR PDM and three UNHCR TPMs (refugee education, GBV/CCCM, protection and livelihoods). Featured projects need at least one hero image each (field photo, map or system screenshot).

**Team.** No staff names, roles, bios or photos exist anywhere on the old site. Needed for About and for credibility on research work (lead evaluators, GIS lead, developers).

**Organisation-level claims.** "50+ projects" and "50+ clients" conflict with 33 project pages and 27 logos. Confirm figures, founding year, registration details, and the countries GARTS has worked in (only 5 are evidenced by projects).

**Client logos.** Confirm permission to show all 27 logos; remove or justify Qesla Car Care (no related work); supply clean logo files for duplicates (two Finn Church Aid versions).

**Testimonials.** None exist. Ask 3 to 5 repeat clients (FCA, Malteser, Sign of Hope / MID-P, LWSC, UNHCR) for a quote.

**Contact.** No contact form or physical address on the old site; confirm address, preferred enquiry email and whether to keep WhatsApp as a channel.


## Featured case studies (10)

Selected on caseStudyStrength, narrative length, images, a named client or implementer, and spread across all six sectors and four of five capabilities. No project in the source contains real findings or results, so every case study will rely on challenge, approach and scale until the client supplies outcomes.

| # | Slug | Sector / capability | Why |
|---|---|---|---|
| 1 | lisha-kwa-maarifa-school-feeding-midterm-evaluation | Health, education, agriculture / research | One of two "full" records. Named clients (Rise Against Hunger, Rural Family Hope), 3 counties, 4 images, unusually rich methods (anthropometrics, cognitive tests, farmer economics, JMP WASH). |
| 2 | nairobi-wash-in-schools-wise-baseline | Health (WASH), education / research, GIS | Named client (Splash), city-wide scope, water-quality testing, ArcGIS web map, and two linked insights (map and MHM dashboard). Best showcase of research plus GIS. |
| 3 | one-health-kenya-ethiopia-final-evaluation | Health, climate / research | Cross-border (Kenya and Ethiopia), 61,000-person programme, Malteser International and PACIDA, BMZ funding. Repeat engagement after the 2024 mid-term: shows client trust. |
| 4 | score-isiolo-final-evaluation | Climate / research | The flagship climate-adaptation work: 1,500 households and 45 community organisations, BMZ via Sign of Hope, MID-P. Mid-term plus final shows a long relationship. Only primary-climate project. |
| 5 | dipak-final-evaluation-kerio-valley | Governance (peace) / research | Peace-building and livelihoods across 3 counties for Finn Church Aid (Finland MFA). Repeat client (DIPAK II followed). |
| 6 | nrc-hlp-assessment-luuq-beletweyne | Governance (HLP) / research | Somalia humanitarian work for a recognisable client (NRC), two regions, NVivo analysis, has an image. Represents the Somalia portfolio. |
| 7 | jijue-health-leadership-impact-assessment | Health, education, gender / research | Kakenya's Dream: 80+ partner schools, 24,000 adolescents, comparison across programme phases 2 to 4. Strong human story for girls' leadership. |
| 8 | ics-sp-integrated-data-management-system | Education, governance / digital, data | Three-country system (Kenya, Tanzania, Côte d'Ivoire) with a linked dashboard insight. Best evidence of DIMES IDMS deployed for a real client. |
| 9 | dimes-idms-multi-project-me-system | Cross-sector / digital, data | GARTS' own live product (dimes-system.com), 3 screenshots; anchors the Solutions section. |
| 10 | dmdp-ii-banana-value-chain-baseline | Agriculture, climate / research | Chosen for sector spread: the only project whose primary sector is agriculture (Danish MFA, Taita Taveta). Weakest narrative of the ten; needs client input. |

**Reserves:** nyahururu-wash-programme-baseline (GIS map and dashboard, but a second WASH baseline), butere-wash-endline-evaluation ("full", but dates conflict), gect-meal-system-leonard-cheshire (strong disability-inclusion story, no images), unhcr-somalia-cbi-post-distribution-monitoring (largest contract at USD 95,000, 6 districts, no images).

**Not covered by any featured project:** energy-solutions (no project exists at all, see gaps).


## Near-duplicate review (all kept: genuinely distinct engagements)

| Pair / group | Verdict | Evidence |
|---|---|---|
| `gect-meal-system-leonard-cheshire` vs `ics-sp-integrated-data-management-system` (the two "MEAL data management system" URLs) | Distinct | Different client (Leonard Cheshire / UK Aid vs ICS SP), country (Kenya vs Kenya, Tanzania, Côte d'Ivoire), dates (Jan to Mar 2024 vs May to Jun 2025) and budget (USD 42,500 vs 35,500). Only the technical methodology text is shared boilerplate. The legacy slug `development-of-meal-data-management-system-2` is misleading; the new slug fixes this. |
| `one-health-kenya-ethiopia-midterm-evaluation` vs `-final-evaluation` | Distinct | Mid-term Apr to Jun 2024 (EUR 46,000) vs final Jul to Sep 2025 (EUR 35,000). Same project, two phases. Present as a linked series. |
| `score-isiolo-midterm-evaluation` vs `score-isiolo-final-evaluation` | Distinct | Mid-term Oct to Dec 2022 vs final Feb to Mar 2024; different field days (6 vs 10). Present as a linked series. |
| `dipak-final-evaluation-kerio-valley` vs `dipak-ii-final-evaluation` | Distinct | DIPAK (Jan to Mar 2024, KES 3.25m) vs DIPAK II (Aug to Sep 2026, KES 2.45m). |
| `surp-ii-iycf-kap-baseline` / `surp-ii-iycf-kap-final-evaluation` / `surp-ii-iycf-kap-evaluation-2026` | Distinct, but confirm with client | Baseline Sep to Dec 2023 (USD 42,000), "final" Sep to Nov 2025 (USD 35,000), evaluation Jun to Aug 2026 (USD 28,000). A further evaluation after the "final" one is unusual. |



## Copy kept ahead of the content (to be backed up by the content update)

These lines are kept deliberately. The content files do not yet support them, so they should be confirmed (or the content extended) when the content is updated.

| Where | Line | What the content needs |
|---|---|---|
| Homepage, Platforms section (`src/components/home/PlatformsSection.tsx`) | "GARTS runs its own platforms" | Confirmation that GARTS operates or hosts the platforms, not only builds them (e.g. a hosting or support field per solution). |
| Solutions index, DIMES suite (`src/components/solutions/IndexSections.tsx`) | "Three connected products" | A statement that DIMES BI connects to DIMES IDMS (the content only says Collect syncs to IDMS). |
| Contact hero (`src/app/contact/page.tsx`) | "your message reaches the people who do that work" | Routing of enquiries by route to the relevant team (today every enquiry goes to one inbox, set by `ENQUIRY_TO` or the webhook). |
| Contact form intro (`src/components/contact/EnquiryForm.tsx`) | "so the people who do that work read it first" | As above. |
| Contact meta description (`src/app/contact/page.tsx`) | "your enquiry reaches the right people in Nairobi" | As above. |
| Enquiry band on inner pages (`src/components/ui/EnquiryBand.tsx`) | "We will route it to the right people." | As above. |
| What we do, worked examples (`src/components/capabilities/data.ts`) | "each team tends to collect and report in its own way"; GeoPortal brings climate-risk layers together with programme data | A multi-country case that describes the problem; GeoPortal content that names climate-risk layers. |
| About, Approach (`src/components/about/data.ts`) | Stage-by-stage practices: reading terms of reference and results frameworks, reviewing spreadsheets, ground-truthing GIS data, user research for products, staged releases, iterating on feedback | A methodology or approach statement from GARTS confirming these practices. |
| About, Clients and partners (`src/components/about/ClientWall.tsx`) | "Organisations GARTS has worked for and alongside" | Project evidence for the 7 logos that no project page names yet. |
| Insights hero (`src/app/insights/page.tsx`) | Section purpose: research publications, evaluation summaries, policy briefs, field stories | Published pieces of those kinds (today the section holds maps, dashboards and one opportunity). |


## New homepage copy to confirm

The homepage was rebuilt on 2026-12-05 as a conventional consultancy homepage (docs/BLUEPRINT.md §4, "Homepage"). The lines below are new: they were written for it from facts already in `content/` or on the site, and should be confirmed by GARTS. Words in braces are counted or read from the content files.

- Hero eyebrow (`HomeHero.tsx`): "Research · Data · GIS · Digital systems · Energy".
- Hero button (`src/lib/site.ts`, `CTA.work`): "See our work".
- Hero location line (`HomeHero.tsx`): "Based in {Nairobi} · Working across {Eastern Africa} and the Horn".
- Figures band (`StatsBand.tsx`): labels "Projects on record", "Clients", "Countries in the project record", "Sectors", "Digital solutions"; accessible name "GARTS Africa in figures"; the line "{50+} clients is GARTS's published figure. The other numbers are counted from the projects and platforms documented on this site."
- Who we are (`WhoWeAreIntro.tsx`): eyebrow "Who we are"; button "More about us".
- Capabilities (`CapabilityGrid.tsx`): eyebrow "What we do"; card cue "Learn more"; last cell "All capabilities".
- Platforms (`PlatformsSection.tsx`): eyebrow "Platforms"; card cue "Explore {product}"; button "See all platforms".
- Work (`WorkGrid.tsx`): eyebrow "Our work"; intro "{33} projects documented on this site, {10} of them written up as featured case studies, from baselines and evaluations to data systems and digital marketplaces."; card cue "Read the case study"; button "See all {33} projects".
- Sectors (`SectorGrid.tsx`): eyebrow "Sectors"; card cue "Explore {N} projects".
- Approach (`HowWeWork.tsx`): eyebrow "Our approach"; link "Our approach in detail".
- Why GARTS (`HowWeWork.tsx`): eyebrow "Why GARTS"; heading "Why organisations choose GARTS"; four reasons:
  - "Platforms of its own": "{Nine} digital products of GARTS's own, from monitoring and evaluation systems to marketplaces and maps."
  - "Field research and GIS together": "Surveys, evaluations, spatial analysis and maps are all GARTS capabilities, so one organisation can carry a study from fieldwork to the map."
  - "Rooted in Eastern Africa": "Based in {Nairobi}, with projects on record in {Kenya, Somalia, Ethiopia, Tanzania and Côte d'Ivoire}."
  - "From research to running systems": "From baselines and evaluations to the data systems and dashboards a programme reports from, with training and support after launch."
- Insights (`InsightsRow.tsx`): eyebrow "Insights"; button "All insights".
- Clients and partners (`ClientWall.tsx` with `showRoles`): each logo now carries its role from the `clients` list in `content/organisation.json` as a caption ("Funder", "Implementing partner", "Client" and so on). Confirm the roles are right to show publicly.
- FAQ (`Faq.tsx`): eyebrow "Questions"; heading "Questions about working with GARTS". **All eight questions and answers need client confirmation** before launch. The answers are composed from the content files (sources noted in `Faq.tsx`) and are also published as FAQPage structured data:
  1. "What does GARTS Africa do?" From `SITE.description` and the capability titles.
  2. "Who does GARTS work with?" From the organisation description, the Enterprise sector summary and the client logos named on projects.
  3. "Where does GARTS work?" "The office is in {Nairobi}. Projects documented on this site took place in {countries}, and GARTS works across Eastern Africa and the Horn of Africa."
  4. "Can GARTS work with the systems and data we already have?" From the Data & Information Systems service line and the DIMES IDMS integration layer.
  5. "Does GARTS build software as well as doing research?" From the capability summaries and the solutions record.
  6. "Can data be collected where the internet is slow or missing?" From the DIMES Collect description.
  7. "Can we see a platform before we commit?" From the Request a demo route.
  8. "How do we start working with GARTS?" From the enquiry routes and contact details.
  Questions the reference structure asks for but the content cannot answer, so left out: what engagements cost and how long they take, and who owns the data collected.
- Contact block (`ContactBlock.tsx`): headings "Rather write or call?" and "Send an enquiry"; the line "For a project, a proposal, a demo or a partnership, the full enquiry form lets you choose a route."; message placeholder "How can we help?"; the hidden topic "Home page" that arrives with each enquiry.

## Before launch

- **Embedded maps and dashboards** are static folders on the current gartsafrica.com (`/public_schools_nairobi/`, `/nyahururu_WASH_program/`, `/lwsc_butere/` and others). When this site takes over the domain, keep those folders hosted (for example copy them into `public/` or a subdomain) or every live map on Insights breaks.
- **Files under `/wp-content/uploads/`** live on the current WordPress host and return 404 once this site takes over the domain. The DIMES Collect APK (`downloadUrl` of `dimes-collect` in `content/solutions.json`, used by the "Download app" link and the SoftwareApplication JSON-LD) points to `https://gartsafrica.com/wp-content/uploads/2026/08/DIMES-Collect.apk` (about 12 MB). Copy it to `public/downloads/DIMES-Collect.apk` and set `downloadUrl` to `/downloads/DIMES-Collect.apk` (the JSON-LD makes it absolute), or supply another stable URL. Do the same for `GARTS_Company_Profile.pdf` if it is ever linked.
- **Jirani live URL:** `https://jirani.shop/` shows "Your domain is expired" and fails TLS, so the Jirani solution page now links the working demo at `https://jirani-mu.vercel.app/` (the URL already in the Jirani project). Confirm with the client, and switch `externalUrl` back if the domain is renewed.
- **Salary dashboard embed** (`https://gartsafrica.com/salary_nairobi/`) already returns 404. It is skipped via `UNAVAILABLE_EMBEDS` in `src/components/insights/data.ts`; fix the URL in `content/insights.json`, then remove it from that list.
- **Contract values** appear on case-study pages because they are in `keyFacts` in `content/projects.json`. Remove them there if they should not be public.
- **Lisha Kwa Maarifa lead photo** has a phone-camera watermark ("Infinix HOT 40i") along its bottom edge. It is cropped out on the work pages (`KEEP_TOP` in `src/components/work/WorkFrame.tsx`) but shows uncropped in shared project cards. Replace the file with a clean copy.
- **Logos:** World Vision and Concern files have wide built-in margins and render small; re-crop them.
- **Privacy notice:** set a fixed retention period for enquiries and sign off the commitments in `/privacy`.
- **Contact form delivery:** set `ENQUIRY_WEBHOOK_URL` or `RESEND_API_KEY` + `ENQUIRY_TO` in production, otherwise the form honestly reports that online sending is unavailable.
