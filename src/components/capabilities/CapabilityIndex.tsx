import Link from "next/link";
import { resolveImage, type Capability } from "@/lib/content";
import { MediaFrame, isScreen } from "@/components/capabilities/MediaFrame";

/**
 * The five capabilities as an editorial index: title, what it is, the first
 * services it covers, and one plate of real imagery. A list, not a card grid.
 */
export function CapabilityIndex({ capabilities }: { capabilities: Capability[] }) {
  return (
    <section className="ground-paper" aria-labelledby="capability-index-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <h2 id="capability-index-title" className="sc-display max-w-[18ch] text-t-2xl md:text-t-3xl" data-sc-in>
          What each capability covers
        </h2>
        <ul className="mt-12 border-b border-hairline md:mt-16">
          {capabilities.map((c, i) => {
            const img = resolveImage(c.images[0]);
            const shown = c.services.slice(0, 4);
            const more = c.services.length - shown.length;
            return (
              <li
                key={c.slug}
                className="grid gap-6 border-t border-hairline py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)] lg:py-14"
                data-sc-in
              >
                <h3 className="sc-display text-t-xl md:text-t-2xl">
                  <Link href={`/what-we-do/${c.slug}`} className="link-line hover:text-accent-text">
                    {c.title}
                  </Link>
                </h3>
                <div>
                  <p className="max-w-measure text-pretty">{c.summary}</p>
                  <ul className="mt-5 grid gap-x-6 gap-y-2 text-t-sm text-ink-soft sm:grid-cols-2" aria-label={`${c.title} services`}>
                    {shown.map((s) => (
                      <li key={s.title} className="flex items-baseline gap-2">
                        <span aria-hidden="true" className="h-px w-3 shrink-0 -translate-y-[0.3em] bg-[color:var(--data)]" />
                        {s.title}
                      </li>
                    ))}
                    {more > 0 ? <li className="sc-nums pl-5">and {more} more</li> : null}
                  </ul>
                  <p className="mt-6">
                    <Link
                      href={`/what-we-do/${c.slug}`}
                      className="pressable inline-flex min-h-11 items-center gap-2 font-semibold text-accent-text underline decoration-1 underline-offset-[0.25em] hover:decoration-2"
                    >
                      {c.title} in detail <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </p>
                </div>
                {img ? (
                  <MediaFrame
                    image={img}
                    ratio={isScreen(img) ? 16 / 10 : 4 / 3}
                    sizes="(min-width: 1024px) 22vw, (min-width: 768px) 40vw, 100vw"
                    className="md:col-start-2 lg:col-start-auto"
                    parallax={0.4}
                    reveal={i % 2 === 0}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
