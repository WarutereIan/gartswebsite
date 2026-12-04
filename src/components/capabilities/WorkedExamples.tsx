import Link from "next/link";
import type { WorkedExample } from "@/components/capabilities/data";

/**
 * Four worked examples of capabilities and products combining. Sticky intro
 * on the left, a legend under each example routing to the pages behind it.
 */
export function WorkedExamples({ examples }: { examples: WorkedExample[] }) {
  if (!examples.length) return null;
  return (
    <section className="ground-sunken" aria-labelledby="worked-examples-title">
      <div className="mx-auto grid max-w-site gap-12 px-gutter py-section lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start" data-sc-in>
          <h2 id="worked-examples-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl">
            How the pieces fit together
          </h2>
          <p className="sc-body mt-6 max-w-[40ch]">
            Worked examples of capabilities and products combining on a single problem. Each one links to the pages
            behind it.
          </p>
        </div>

        <ol className="border-b border-hairline-strong">
          {examples.map((e) => (
            <li key={e.id} className="border-t border-hairline-strong py-10 first:pt-8 md:py-12" data-sc-in>
              <article aria-labelledby={`example-${e.id}`}>
                <h3 id={`example-${e.id}`} className="font-serif text-t-xl leading-tight text-balance">
                  {e.title}
                </h3>
                <p className="mt-4 max-w-[62ch] text-pretty text-ink-soft">{e.body}</p>
                <dl className="mt-7 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-[auto_1fr]">
                  <dt className="sc-label pt-0.5">Capabilities</dt>
                  <dd className="flex flex-wrap gap-x-4 gap-y-1">
                    {e.capabilities.map((c) => (
                      <Link key={c.slug} href={`/what-we-do/${c.slug}`} className="link-line font-semibold text-ink hover:text-accent-text">
                        {c.title}
                      </Link>
                    ))}
                  </dd>
                  {e.solution ? (
                    <>
                      <dt className="sc-label pt-0.5">Product</dt>
                      <dd>
                        <Link href={`/solutions/${e.solution.slug}`} className="link-line font-semibold text-ink hover:text-accent-text">
                          {e.solution.name}
                        </Link>
                        <span className="text-ink-soft">: {e.solution.tagline}</span>
                      </dd>
                    </>
                  ) : null}
                  {e.project ? (
                    <>
                      <dt className="sc-label pt-0.5">On record</dt>
                      <dd>
                        <Link href={`/work/${e.project.slug}`} className="link-line font-semibold text-ink hover:text-accent-text">
                          {e.project.title}
                        </Link>
                        {e.project.countries.length ? <span className="text-ink-soft"> ({e.project.countries.join(", ")})</span> : null}
                      </dd>
                    </>
                  ) : null}
                </dl>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
