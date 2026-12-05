# BRIEF: GARTS Africa homepage

> **Note, 2026-12-05: superseded.** The field-atlas homepage this brief
> describes (numbered plates, plate legend, rail settle, people plate) was
> replaced by a conventional consultancy homepage: hero, figures band, who we
> are, capabilities, platforms, selected work, sectors, approach and reasons,
> insights, clients and partners, FAQ, enquiry band and contact block. See
> docs/BLUEPRINT.md §4, "Homepage". The plate components were deleted; this
> brief is kept as a record of the earlier build.

**Self-authored under explicit creative delegation.** The client supplied a full
website review and redesign strategy ("GARTS Africa: Website review and redesign
strategy") and asked for the site to be redesigned following it, recommending
Next.js and this skill. The answers below are drawn from that strategy; where
the strategy is silent, the decision is authored and marked *(authored)*.
Evidence comes from the scraped content of gartsafrica.com (December 2026).

## The eight topics

1. **Vibe.** Editorial intelligence, spatial precision, grounded warmth.
   References: a printed national atlas with numbered plates and legends; an
   evaluation report on uncoated paper; false-colour satellite imagery; the
   GARTS globe mark. *(references authored; vibe from strategy §7: "A + B, with
   selected elements of C")*
2. **Journey, in the strategy's order (§6).** Hero, credibility and scale, what
   we do, solutions and technology, sectors, selected work, our approach,
   insights, people and expertise, conversion.
3. **Energy curve.** Calm and confident at the open; rising through the
   capabilities; loudest at the solutions act; quiet and human through approach
   and people; a firm, resolved close.
4. **Feeling, stage by stage, and the one moment.** See the feeling curve below.
   The one moment *(authored)*: dragging the survey lens across a real GARTS
   field photograph and watching it compute a vegetation index live.
5. **One thing no other consultancy site does.** Show the analysis instead of
   describing it (strategy §9.2: "not decorative charts, but real examples of
   its analytical capabilities").
6. **Distance from premium-minimal.** Editorial, information-forward. Not dark
   luxury, not startup. Institutional credibility first.
7. **One unbroken world or distinct scenes?** Distinct plates. A consultancy
   homepage is an argument with sections people jump between, not a flight.
8. **Assets.** Real fieldwork photos, product screenshots, maps and partner
   logos from gartsafrica.com (156 images, optimised to /public/images). No
   generation budget or key, so nothing is generated: every image is real.

## Grammar: Field atlas (new)

The page is a bound atlas of plates. Each plate pairs one subject with a legend
that uses a fixed label schema.

- **Fits:** an organisation whose evidence is spatial and documentary.
- **Scroll feels like:** turning printed plates. Hard cuts between grounds
  (paper, sunken paper, forest, midnight). No interpolated drift.
- **Navigation:** the global site header (this is a multi-page institutional
  site, so it stays), plus on desktop a **plate legend** in the left margin:
  the list of plate titles, the current one marked, every entry clickable.
  No numbers in it: titles only.
- **Hero:** a cover plate. A real photograph set as an inset plate on paper
  (margins, graticule ticks, a coordinate readout), not full-bleed with a scrim.
  Contour line work on its own plane above the photo, headline on paper.
- **Close:** an enquiry legend. The four routes (Discuss a project, Request a
  proposal, Request a demo, Partner with us) are set as legend keys; the chosen
  route carries into /contact as `?intent=`.
- **Leans on:** `parallax` inside plates, `reveal` at plate boundaries, `pan`
  for the peak, `count` for real figures only, `in` for flow content, and one
  bespoke stroke-drawing act driven from `--sc-p`.
- **Bans:** `scrub` (no video; an atlas is print), full-bleed photography with
  scrim copy, kinetic character splitting, `spotlight`, `magnet`, continuous
  `drift`, centred copy in more than one plate, section counters, scroll cues,
  eyebrows above more than one in three headings, em dashes, invented numbers.

Why not the other eight: filmic one-shot and continuous world hide the
structure an institutional buyer needs to scan; live surface would fake product
UIs (banned); typographic poster discards the strongest real asset (fieldwork
photography); gallery/catalog fits only the work section; split stage has no
two-sided argument; rhythmic cutlist is the wrong energy; chaptered editorial is
closest but forbids media above the fold, and the hero's job here is to show
real ground truth.

## Signature move: the survey lens

A circular lens follows the pointer over the cover-plate photograph (a real
GARTS fieldwork image). Inside the lens the photograph is re-rendered as a
**VARI vegetation index** (Visible Atmospherically Resistant Index,
(G − R) / (G + R − B)), computed in the browser from the photograph's actual
RGB pixels and drawn with a contour-style colour ramp, with a live readout of
the index value under the lens centre. It is real computation on real data,
labelled honestly ("VARI computed live from this photograph"). Touch: the lens
sits at a resting position and can be dragged; keyboard: arrow keys move it
when the plate is focused; reduced motion: a static split (half photo, half
index) with no movement. Lives on the hero only.

## Feeling curve (curve first, acts second)

| Plate | Feeling | What causes it |
|---|---|---|
| Cover | Curiosity | A real Kenyan landscape, and a lens that does real analysis on it |
| Footprint | Trust | Countries and counts drawn from the actual project record |
| Capabilities | Clarity | Five capabilities, each tied to products and projects you can open |
| Solutions (peak) | Surprise | A consultancy that ships real platforms: a long lateral rail of real product screens |
| Sectors | Recognition | "They work in my sector": an index you can scan in seconds |
| Selected work | Conviction | Challenge, approach, outcome, from real evaluations |
| Approach | Calm confidence | A line that draws itself through five stages |
| Insights & people | Warmth | Maps, dashboards and the people who make them |
| Close | Resolve | Pick a route; it is carried into the conversation |

**The peak:** the solutions plate. "They are a research firm, and then the page
turns sideways and you are looking at seven real products they built." It gets
the largest scroll span on the page (about 3 viewport-heights of pinned
travel). The capabilities plate before it is deliberately quieter (type on
paper, no media), so the turn sideways lands.

**Tell-someone sentence:** "It's the site where you drag a lens over a photo of
a field in Kenya and it works out how green the crops are, then shows you the
platforms they built to do that for a living."

**Authored silence:** a short paper gap after the cover plate (about 0.4vh)
before the footprint plate, so the lens is the only thing in view.

## Score

| Beat | Device | Why |
|---|---|---|
| Cover | `parallax` planes + survey lens (bespoke) | Depth from photo, contour and type planes; the lens is the signature |
| Footprint | `count` + `reveal` | Real numbers bloom once; the map wipes in like a printed plate |
| Capabilities | `in` + stagger | Quiet, legible, type on paper before the peak |
| Solutions | `pin` + `pan` | Lateral travel reads as range: the peak |
| Sectors | `reveal` | Hard cut to sunken paper; index entries wipe in |
| Selected work | `parallax` in the media column | Editorial spread, image moves within its frame |
| Approach | bespoke stroke drawing from `--sc-p` (short `pin`) | The method draws itself |
| Insights & people | `in` | Calm |
| Close | static legend, hard cut to forest | Holds, resolves |

Checks: six device families; no device twice in a row; zero `scrub`; one peak
with the largest span; nine plates, not the 6 to 7 at 13.6 to 13.8vh band.

## Mobile art direction

Cover plate stacks: headline first, then the plate photograph cropped portrait
around the field horizon, lens resting at the lower third (drag to move).
Plate legend hidden below 1024px. Solutions rail becomes a native horizontal
scroll with snap (no pin) below 860px. Approach line draws vertically.

## Not covered

No generated assets. No video. Real-device phone testing is not possible from
the build environment; headless checks only.
