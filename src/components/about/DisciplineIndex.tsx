import Link from "next/link";
import type { Discipline } from "@/components/about/data";
import { plural, sentence } from "@/components/about/data";

/**
 * The expertise behind the work, drawn from the capability records: what each
 * discipline does, the methods and tools it uses, and the types of project on
 * record for it. Shown on the team page while no profiles are published.
 */
export function DisciplineIndex({ disciplines }: { disciplines: Discipline[] }) {
  return (
    <section className="ground-paper" aria-labelledby="expertise-title">
      <div className="mx-auto max-w-site px-gutter pt-section">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
          <h2 id="expertise-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl" data-sc-in>
            The expertise behind the work
          </h2>
          <p className="max-w-measure text-ink-soft" data-sc-in>
            Each discipline below lists the methods and tools named in its capability record and the kinds of project documented for it on this
            site.
          </p>
        </div>

        <ul className="mt-10 border-b border-hairline md:mt-12">
          {disciplines.map((d) => (
            <li
              key={d.slug}
              className="grid gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-6 border-t border-hairline py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)] lg:py-10"
              data-sc-in
            >
              <div>
                <h3 className="sc-display text-t-xl md:text-t-2xl">
                  <Link href={`/what-we-do/${d.slug}`} className="link-line hover:text-accent-text">
                    {d.title}
                  </Link>
                </h3>
                <p className="mt-3 max-w-measure-caption text-pretty type-body-sm text-ink-soft">{d.summary}</p>
              </div>
              <div>
                <h4 className="sc-label">Methods and tools</h4>
                <ul className="mt-3 flex flex-wrap gap-x-1.5 gap-y-1 text-t-sm leading-relaxed">
                  {d.methods.map((m, i) => (
                    <li key={m}>
                      {m}
                      {i < d.methods.length - 1 ? (
                        <span aria-hidden="true" className="ml-1.5 text-[color:var(--data)]">
                          /
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
              {d.types.length ? (
                <div className="md:col-start-2 lg:col-start-auto">
                  <h4 className="sc-label">On record</h4>
                  <dl className="mt-3 text-t-sm">
                    {d.types.map((t) => (
                      <div key={t.label} className="flex items-baseline justify-between gap-4 border-t border-hairline py-1.5 first:border-t-0">
                        <dt>{t.label}</dt>
                        <dd className="sc-nums font-semibold">{t.count}</dd>
                      </div>
                    ))}
                  </dl>
                  <Link
                    href={`/work?${new URLSearchParams({ capability: d.slug })}`}
                    className="link-line mt-2 inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text"
                  >
                    {sentence(plural(d.projectCount, "project"))} in the work index<span aria-hidden="true">&nbsp;&rarr;</span>
                  </Link>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
