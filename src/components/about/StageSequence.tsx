import Link from "next/link";
import { STAGES, STRANDS } from "@/components/about/data";

export const stageId = (title: string) => `stage-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;

/** The five stage names as an in-page route, set under the hero. */
export function StageRoute() {
  return (
    <nav aria-label="The five stages" className="mt-10 border-t border-hairline-strong pt-5 md:mt-14">
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {STAGES.map((s, i) => (
          <li key={s.title} className="flex items-center gap-3">
            <a href={`#${stageId(s.title)}`} className="link-line inline-flex min-h-11 items-center font-display text-t-lg hover:text-accent-text md:text-t-xl">
              {s.title}
            </a>
            {i < STAGES.length - 1 ? (
              <span aria-hidden="true" className="text-[color:var(--data)]">
                &rarr;
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * The stages as a calm editorial sequence: the stage and its one-line
 * definition hold still on the left (sticky on wide screens) while the four
 * strands of work read down the right. A thin line in the data colour runs
 * the length of the sequence and each stage sits on it as a node.
 */
export function StageSequence() {
  return (
    <section className="ground-paper" aria-labelledby="stages-title">
      <div className="mx-auto max-w-site px-gutter pb-section pt-[clamp(1.5rem,2.5vw,2.75rem)]">
        <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
          <h2 id="stages-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl" data-sc-in>
            Five stages, four kinds of work
          </h2>
          <p className="max-w-measure text-ink-soft" data-sc-in>
            The stages stay the same whether the result is an evaluation report, a data system, a map or a digital product. What changes is
            the work inside each one.
          </p>
        </div>

        <ol className="relative mt-10 md:mt-14">
          <span aria-hidden="true" className="absolute bottom-0 left-[5px] top-0 w-px bg-[color:var(--data)] opacity-40" />
          {STAGES.map((s) => (
            <li key={s.title} id={stageId(s.title)} className="relative scroll-mt-[calc(var(--header-h)+1.5rem)] pb-12 pl-9 last:pb-0 md:pb-16 md:pl-14">
              <span aria-hidden="true" className="absolute left-0 top-[0.7rem] h-[11px] w-[11px] rounded-full border-2 border-[color:var(--data)] bg-paper" />
              <div className="grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
                <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:self-start" data-sc-in>
                  <h3 className="sc-display text-t-2xl leading-none md:text-t-3xl">{s.title}</h3>
                  <p className="sc-lede mt-4 max-w-measure-display text-pretty">{s.body}</p>
                </div>
                <dl className="grid gap-x-10 border-b border-hairline sm:grid-cols-2" data-sc-in data-sc-stagger="60">
                  {STRANDS.map((t) => (
                    <div key={t.key} className="border-t border-hairline py-5">
                      <dt>
                        <Link href={t.href} className="sc-label link-line inline-flex min-h-11 items-center hover:text-accent-text">
                          {t.label}
                        </Link>
                      </dt>
                      <dd className="mt-1 max-w-measure-caption text-pretty type-body-sm leading-relaxed text-ink-soft">{s.strands[t.key]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
