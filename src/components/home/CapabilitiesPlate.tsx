import Link from "next/link";
import { getCapabilities, getProjectsByCapability, getSolutionsBySlugs } from "@/lib/content";

/**
 * Capabilities: the quiet plate before the peak. Type on paper, no media.
 * Each capability is a row tied to the products and project records behind it.
 */
export function CapabilitiesPlate() {
  const capabilities = getCapabilities();
  const count = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"][capabilities.length] ?? String(capabilities.length);

  return (
    <section id="capabilities" data-ground="paper" aria-labelledby="capabilities-title" className="ground-paper">
      <div className="atlas-wrap py-section">
        <div className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-12 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.38fr)]">
          <div>
            <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
              <h2 id="capabilities-title" className="sc-display max-w-[12ch] text-t-2xl md:text-t-3xl lg:text-t-2xl xl:text-t-3xl">
                {count} capabilities, used together
              </h2>
              <p className="mt-6 max-w-measure-display text-ink-soft">Most engagements draw on more than one. Each links to its services, platforms and project record.</p>
              <Link href="/what-we-do" className="link-line mt-7 inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text">
                All capabilities<span aria-hidden="true">&nbsp;&rarr;</span>
              </Link>
            </div>
          </div>

          <ol className="border-b border-hairline" data-sc-in data-sc-stagger="60">
            {capabilities.map((c) => {
              const solutions = getSolutionsBySlugs(c.relatedSolutions);
              const projects = getProjectsByCapability(c.slug).length;
              return (
                <li key={c.slug} className="grid gap-x-10 gap-y-3 border-t border-hairline py-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:py-10">
                  <h3 className="font-serif text-t-xl leading-[1.05] md:text-t-2xl">
                    <Link href={`/what-we-do/${c.slug}`} className="link-line hover:text-accent-text">
                      {c.title}
                    </Link>
                  </h3>
                  <div>
                    <p className="max-w-measure text-ink-soft">{c.summary}</p>
                    {solutions.length || projects ? (
                      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-t-sm">
                        {solutions.length ? (
                          <div className="flex flex-wrap items-baseline gap-x-2">
                            <dt className="sc-label">Platforms</dt>
                            <dd>
                              {solutions.map((s, i) => (
                                <span key={s.slug}>
                                  {i ? ", " : ""}
                                  <Link href={`/solutions/${s.slug}`} className="link-line font-medium">
                                    {s.name}
                                  </Link>
                                </span>
                              ))}
                            </dd>
                          </div>
                        ) : null}
                        {projects ? (
                          <div className="flex items-baseline gap-x-2">
                            <dt className="sc-label">On record</dt>
                            <dd className="sc-nums font-medium">{projects === 1 ? "1 project" : `${projects} projects`}</dd>
                          </div>
                        ) : null}
                      </dl>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
