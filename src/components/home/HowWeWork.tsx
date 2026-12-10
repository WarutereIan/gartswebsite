import Link from "next/link";
import { getCountryFootprint, getOrganisation, getSolutions } from "@/lib/content";
import { STAGES, plural, sentence } from "@/components/about/data";
import { SectionIntro } from "./SectionIntro";

/** "a, b and c" */
function list(items: string[]) {
  return items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items.at(-1)}` : (items[0] ?? "");
}

/**
 * The dark band: how an engagement runs (the five approach stages, as on
 * /about/approach) and why organisations choose GARTS. The four reasons are
 * written only from facts already on the site; counts and places come from
 * the content files. See docs/CONTENT_GAPS.md, "New homepage copy to confirm".
 */
export function HowWeWork() {
  const org = getOrganisation();
  const city = org.contact.city ?? org.contact.office?.split(",").map((s) => s.trim())[1] ?? "Nairobi";
  const countries = getCountryFootprint().map((c) => c.country);
  const solutions = getSolutions();

  const reasons = [
    {
      title: "Platforms of its own",
      body: `${sentence(plural(solutions.length, "digital product"))} of GARTS's own, from monitoring and evaluation systems to marketplaces and maps.`,
    },
    {
      title: "Field research and GIS together",
      body: "Surveys, evaluations, spatial analysis and maps are all GARTS capabilities, so one organisation can carry a study from fieldwork to the map.",
    },
    {
      title: "Rooted in Eastern Africa",
      body: `Based in ${city}, with projects on record in ${list(countries)}.`,
    },
    {
      title: "From research to running systems",
      body: "From baselines and evaluations to the data systems and dashboards a programme reports from, with training and support after launch.",
    },
  ];

  return (
    <section id="approach" aria-labelledby="approach-title" className="ground-midnight">
      <div className="mx-auto max-w-site px-gutter py-section">
        <SectionIntro
          id="approach-title"
          eyebrow="Our approach"
          title="How an engagement runs"
          intro="Research, data systems, maps and software follow the same five stages, from the first question to what is learned afterwards."
        />
        <Link href="/about/approach" className="link-line mt-3 inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text">
          Our approach in detail<span aria-hidden="true">&nbsp;&rarr;</span>
        </Link>

        <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5 md:mt-12" data-sc-in data-sc-stagger="60">
          {STAGES.map((s, i) => (
            <li key={s.title}>
              <span aria-hidden="true" className="sc-nums block font-display text-[clamp(2.5rem,2rem+1.6vw,3.5rem)] leading-none text-accent-text">
                {i + 1}
              </span>
              <h3 className="mt-4 text-t-lg font-semibold leading-snug">{s.title}</h3>
              <p className="mt-2 max-w-measure-caption type-body-sm text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-[clamp(4.5rem,9vw,7.5rem)]">
          <SectionIntro id="why-title" eyebrow="Why GARTS" title="Why organisations choose GARTS" />
          <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 md:mt-12" data-sc-in data-sc-stagger="60">
            {reasons.map((r) => (
              <li key={r.title} className="border-t-2 border-accent pt-5">
                <h3 className="text-t-lg font-semibold leading-snug">{r.title}</h3>
                <p className="mt-2 max-w-measure-caption type-body-sm text-ink-soft">{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
