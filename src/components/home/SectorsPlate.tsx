import Link from "next/link";
import { getProjectsBySector, getSectors } from "@/lib/content";

/**
 * Sectors: a hard cut to sunken paper and an index you can scan in seconds.
 * Each entry wipes in from its leading edge as the plate arrives.
 */
export function SectorsPlate() {
  const sectors = getSectors();

  return (
    <section id="sectors" data-ground="sunken" aria-labelledby="sectors-title" className="ground-sunken" data-sc-act="flow">
      <div className="atlas-wrap py-section">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 id="sectors-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl">
            The sectors we work in
          </h2>
          <p className="max-w-measure-caption text-ink-soft">The same capabilities, applied to the problems of each sector. Counts are recorded projects.</p>
        </div>

        <ul className="mt-12 border-b border-hairline-strong md:mt-16">
          {sectors.map((s, i) => {
            const n = getProjectsBySector(s.slug).length;
            // Each row wipes in as it crosses the lower part of the viewport.
            const from = (0.14 + i * 0.05).toFixed(3);
            const to = (0.3 + i * 0.05).toFixed(3);
            return (
              <li key={s.slug} className="border-t border-hairline-strong">
                <div data-sc-reveal="left" data-sc-reveal-at={`${from} ${to}`}>
                  <Link
                    href={`/sectors/${s.slug}`}
                    // The reveal wrapper keeps a clip-path after it plays, so the ring is drawn inside the box.
                    className="group grid gap-x-10 gap-y-2 py-6 focus-visible:outline-offset-[-3px] md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_7rem] md:items-baseline md:py-7"
                  >
                    <span className="font-serif text-t-xl leading-[1.05] group-hover:text-accent-text group-focus-visible:text-accent-text md:text-t-2xl">
                      {s.title}
                    </span>
                    <span className="max-w-measure type-body-sm text-ink-soft">{s.summary}</span>
                    <span className="sc-label sc-nums text-ink md:text-right">
                      {n ? (n === 1 ? "1 project" : `${n} projects`) : " "}
                      <span aria-hidden="true" className="ml-2 inline-block transition-transform duration-200 group-hover:translate-x-1">
                        &rarr;
                      </span>
                    </span>
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
