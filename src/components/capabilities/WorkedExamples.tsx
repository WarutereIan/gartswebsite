import Link from "next/link";
import type { WorkedExample } from "@/components/capabilities/data";
import { MediaFrame } from "@/components/capabilities/MediaFrame";

/**
 * Four worked examples of capabilities and products combining. Sticky intro
 * on the left, a legend under each example routing to the pages behind it.
 */
export function WorkedExamples({ examples }: { examples: WorkedExample[] }) {
  if (!examples.length) return null;
  return (
    <section className="ground-sunken" aria-labelledby="worked-examples-title">
      <div className="mx-auto grid max-w-site gap-12 px-gutter py-section lg:grid-cols-[minmax(0,3.4fr)_minmax(0,8.6fr)] lg:gap-16 xl:gap-20">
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
              <article
                aria-labelledby={`example-${e.id}`}
                className="grid gap-x-10 md:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]"
              >
                <h3 id={`example-${e.id}`} className="font-serif text-t-xl leading-tight text-balance md:col-start-1">
                  {e.title}
                </h3>
                <p className="mt-4 max-w-[62ch] text-pretty text-ink-soft md:col-start-1">{e.body}</p>
                {e.image ? (
                  <MediaFrame
                    image={e.image}
                    ratio={16 / 10}
                    fit="contain"
                    parallax={0}
                    sizes="(min-width: 1280px) 17rem, (min-width: 768px) 15rem, 100vw"
                    className="mt-7 md:col-start-2 md:row-span-3 md:row-start-1 md:mt-1.5"
                    frameClassName="shadow-e1"
                  />
                ) : null}
                <dl className="mt-6 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-y-0 md:col-start-1">
                  <dt className="sc-label mt-3 sm:mt-0 sm:pt-[0.8rem]">Capabilities</dt>
                  <dd className="flex flex-wrap gap-x-5">
                    {e.capabilities.map((c) => (
                      <Link key={c.slug} href={`/what-we-do/${c.slug}`} className="inline-flex min-h-11 items-center font-semibold text-ink underline decoration-hairline-strong underline-offset-[0.3em] hover:decoration-current">
                        {c.title}
                      </Link>
                    ))}
                  </dd>
                  {e.solution ? (
                    <>
                      <dt className="sc-label mt-3 sm:mt-0 sm:pt-[0.8rem]">Product</dt>
                      <dd className="sm:py-[0.7rem]">
                        <Link href={`/solutions/${e.solution.slug}`} className="font-semibold text-ink underline decoration-hairline-strong underline-offset-[0.3em] hover:decoration-current">
                          {e.solution.name}
                        </Link>
                        <span className="text-ink-soft">: {e.solution.tagline}</span>
                      </dd>
                    </>
                  ) : null}
                  {e.project ? (
                    <>
                      <dt className="sc-label mt-3 sm:mt-0 sm:pt-[0.8rem]">On record</dt>
                      <dd className="sm:py-[0.7rem]">
                        <Link href={`/work/${e.project.slug}`} className="font-semibold text-ink underline decoration-hairline-strong underline-offset-[0.3em] hover:decoration-current">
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
