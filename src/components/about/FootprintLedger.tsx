import Link from "next/link";
import { plural } from "@/components/about/data";

/**
 * Countries in the project record as a ledger: name, a bar in the data
 * colour scaled to the largest count, and the count itself. GARTS's own
 * published figures sit beside it with their original wording.
 */
export function FootprintLedger({
  footprint,
  stats,
  projectTotal,
}: {
  footprint: { country: string; count: number }[];
  stats: { label: string; value: string }[];
  projectTotal: number;
}) {
  const max = Math.max(1, ...footprint.map((f) => f.count));
  return (
    <section className="ground-paper" aria-labelledby="footprint-title">
      <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-14 px-gutter py-section lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="footprint-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl" data-sc-in>
            Based in Nairobi, working across the region
          </h2>
          <p className="mt-6 max-w-measure-caption text-ink-soft" data-sc-in>
            The office is in Nairobi. The {plural(projectTotal, "project")} documented on this site took place in{" "}
            {plural(footprint.length, "country", "countries")}, mostly in Eastern Africa and the Horn.
          </p>
          {stats.length ? (
            <dl className="mt-12 grid max-w-[26rem] grid-cols-2 gap-x-8" data-sc-in data-sc-stagger="70">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse justify-end border-t border-hairline-strong pt-4">
                  <dt className="mt-1 text-t-sm font-medium text-ink-soft">{s.label}</dt>
                  <dd className="sc-display sc-nums text-t-2xl md:text-t-3xl">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {stats.length ? (
            <p className="mt-5 max-w-measure-caption type-label leading-relaxed text-ink-soft">
              {stats.map((s) => s.label).join(" and ")} are GARTS&rsquo;s published figures. The ledger counts only the projects documented
              on this site.
            </p>
          ) : null}
        </div>

        <figure className="m-0 self-end">
          <figcaption className="sc-label flex items-baseline justify-between gap-6 border-b border-hairline-strong pb-3">
            <span>Projects on record, by country</span>
            <span aria-hidden="true">n</span>
          </figcaption>
          <ol className="divide-y divide-[color:var(--sc-hairline)]" data-sc-in data-sc-stagger="60">
            {footprint.map((f) => (
              <li key={f.country} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_2.5rem] items-center gap-x-4 py-2 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_3rem]">
                <Link
                  href={`/work?${new URLSearchParams({ country: f.country })}`}
                  className="link-line inline-flex min-h-11 items-center justify-self-start font-medium hover:text-accent-text"
                >
                  {f.country}
                  <span className="sr-only">: projects in {f.country}</span>
                </Link>
                <span aria-hidden="true" className="relative h-2.5 overflow-hidden rounded-[2px] bg-[color-mix(in_oklab,var(--data)_10%,transparent)]">
                  <span className="absolute inset-y-0 left-0 bg-[color:var(--data)]" style={{ width: `${Math.max(3, (f.count / max) * 100)}%` }} />
                </span>
                <span className="sc-nums text-right font-semibold">
                  {f.count}
                  <span className="sr-only"> {f.count === 1 ? "project" : "projects"}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-5 type-body-sm text-ink-soft">Select a country to see its projects in the work index.</p>
        </figure>
      </div>
    </section>
  );
}
