import Link from "next/link";
import type { Capability, Project, Sector, Solution } from "@/lib/content";
import { FactList } from "@/components/ui/FactList";
import { num, plural, sentence } from "@/components/about/data";

type Inline = { href: string; label: string };

function InlineLinks({ items, label }: { items: Inline[]; label: string }) {
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-5 gap-y-0 text-t-sm">
      {items.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className="link-line inline-flex min-h-11 items-center font-semibold text-accent-text">
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * What GARTS is: a sticky identity column (statement, profile paragraph and
 * fact legend) beside the four disciplines named in the strategy, each
 * described from the capability records and linked to its pages.
 */
export function Disciplines({
  intro,
  facts,
  capabilities,
  solutions,
}: {
  intro?: string;
  facts: { label: string; value: React.ReactNode }[];
  capabilities: Capability[];
  solutions: Solution[];
}) {
  const cap = (slug: string) => capabilities.find((c) => c.slug === slug);
  const link = (slug: string): Inline | null => {
    const c = cap(slug);
    return c ? { href: `/what-we-do/${c.slug}`, label: c.title } : null;
  };
  const sum = (...slugs: string[]) =>
    slugs
      .map((s) => cap(s)?.summary)
      .filter(Boolean)
      .join(" ");
  const only = (xs: (Inline | null)[]) => xs.filter((x): x is Inline => x !== null);

  const disciplines = [
    { term: "Research", body: sum("research-advisory"), links: only([link("research-advisory")]) },
    { term: "Intelligence", body: sum("data-intelligence", "gis-climate"), links: only([link("data-intelligence"), link("gis-climate")]) },
    { term: "Technology", body: sum("digital-systems", "energy-solutions"), links: only([link("digital-systems"), link("energy-solutions")]) },
    {
      term: "Solutions",
      body: solutions.length
        ? `${sentence(plural(solutions.length, "digital product"))} of GARTS's own, from monitoring and evaluation systems to marketplaces and maps: ${solutions
            .map((s) => s.name)
            .join(", ")}.`
        : "",
      links: [{ href: "/solutions", label: "All solutions" }],
    },
  ].filter((d) => d.body);

  return (
    <section className="ground-paper" aria-labelledby="disciplines-title">
      <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-10 px-gutter pb-section pt-[clamp(1.5rem,2.5vw,2.75rem)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:self-start">
          <h2 id="disciplines-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl" data-sc-in>
            One organisation, four disciplines
          </h2>
          {intro ? (
            <p className="mt-6 max-w-measure text-pretty text-ink-soft" data-sc-in>
              {intro}
            </p>
          ) : null}
          <FactList items={facts} className="mt-10 max-w-[30rem]" />
        </div>

        <ol className="border-b border-hairline" data-sc-in data-sc-stagger="70">
          {disciplines.map((d) => (
            <li key={d.term} className="grid gap-x-8 gap-y-3 border-t border-hairline py-9 md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] md:py-11">
              <h3 className="sc-display text-t-2xl leading-none">{d.term}</h3>
              <div>
                <p className="max-w-measure text-pretty">{d.body}</p>
                <div className="mt-3">
                  <InlineLinks items={d.links} label={`${d.term}: related pages`} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * The three things the site has to communicate (strategy), each set as a
 * plain statement with the real pages that back it.
 */
export function ThreeThings({
  sectors,
  capabilities,
  solutions,
  featured,
  projectTotal,
  caseStudies,
  sectorIntro,
}: {
  sectors: Sector[];
  capabilities: Capability[];
  solutions: Solution[];
  featured: Project[];
  projectTotal: number;
  caseStudies: number;
  sectorIntro?: string;
}) {
  const rows: { statement: React.ReactNode; body: string; evidenceLabel: string; links: Inline[]; more: Inline }[] = [
    {
      statement: (
        <>
          We understand <em>complex challenges.</em>
        </>
      ),
      body:
        sectorIntro ??
        `Work in ${plural(sectors.length, "sector")}, each with its own challenges, approached the same way: from the decision to be made.`,
      evidenceLabel: "Sectors",
      links: sectors.map((s) => ({ href: `/sectors/${s.slug}`, label: s.title })),
      more: { href: "/about/approach", label: "How we approach a challenge" },
    },
    {
      statement: (
        <>
          We have the technical capability <em>to solve them.</em>
        </>
      ),
      body: `${sentence(plural(capabilities.length, "connected capability", "connected capabilities"))} and ${plural(
        solutions.length,
        "digital product",
      )}, from survey design and spatial analysis to software.`,
      evidenceLabel: "Capabilities",
      links: capabilities.map((c) => ({ href: `/what-we-do/${c.slug}`, label: c.title })),
      more: { href: "/solutions", label: "See the digital products" },
    },
    {
      statement: (
        <>
          We have evidence of <em>delivering real work.</em>
        </>
      ),
      body: `${sentence(plural(projectTotal, "project"))} documented on this site${
        caseStudies ? `, ${num(caseStudies)} of them written up as featured case studies` : ""
      }, from baselines and evaluations to data systems and digital marketplaces.`,
      evidenceLabel: "Featured work",
      links: featured.map((p) => ({ href: `/work/${p.slug}`, label: p.title })),
      more: { href: "/work", label: "Browse all our work" },
    },
  ];

  return (
    <section className="ground-brand relative" aria-labelledby="three-things-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <h2 id="three-things-title" className="sc-display max-w-[20ch] text-t-2xl md:text-t-3xl" data-sc-in>
          Three things the record shows
        </h2>
        <ol className="mt-10 border-b border-hairline md:mt-12">
          {rows.map((r) => (
            <li
              key={r.evidenceLabel}
              className="grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-6 border-t border-hairline py-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:py-10"
              data-sc-in
            >
              <div>
                <h3 className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl">{r.statement}</h3>
                <p className="mt-5 max-w-measure-caption text-pretty text-ink-soft">{r.body}</p>
              </div>
              <div>
                <p className="sc-label">{r.evidenceLabel}</p>
                <ul className="mt-3 border-b border-hairline text-t-sm">
                  {r.links.map((l) => (
                    <li key={l.href} className="border-t border-hairline first:border-t-0">
                      <Link href={l.href} className="group flex min-h-11 items-center justify-between gap-6 py-2.5">
                        <span className="group-hover:text-accent-text">{l.label}</span>
                        <span aria-hidden="true" className="text-accent-text transition-transform duration-200 ease-out-expo group-hover:translate-x-1">
                          &rarr;
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={r.more.href} className="link-line mt-4 inline-flex min-h-11 items-center font-semibold text-accent-text">
                  {r.more.label}
                  <span aria-hidden="true">&nbsp;&rarr;</span>
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
