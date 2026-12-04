import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { getProjectsBySector, resolveImage, type Sector } from "@/lib/content";
import { ContourField } from "@/components/ui/ContourField";
import { isScreen, projectCountLabel } from "@/components/sectors/data";
import styles from "./SectorIndex.module.css";

/**
 * The six sectors as an editorial index: large serif titles, a one-line
 * summary and the recorded project count. Photographs are decorative here
 * (the title carries the link), so they use empty alt text.
 */
export function SectorIndex({ sectors }: { sectors: Sector[] }) {
  const rows = sectors.map((s) => ({
    sector: s,
    count: getProjectsBySector(s.slug).length,
    image: resolveImage(s.image),
  }));
  // Legend for the resting plate, derived from the project record.
  const recorded = new Map(sectors.flatMap((s) => getProjectsBySector(s.slug)).map((p) => [p.slug, p]));
  const countries = new Set([...recorded.values()].flatMap((p) => p.countries));

  return (
    <section className="ground-paper" aria-labelledby="sector-index-title">
      <div className="mx-auto max-w-site px-gutter pb-section">
        <h2 id="sector-index-title" className="sr-only">
          Sector index
        </h2>
        <div className={styles.index}>
          <ul className={clsx(styles.list, "border-b border-hairline-strong")} data-sc-in data-sc-stagger="60">
            {rows.map(({ sector, count, image }, i) => (
              <li key={sector.slug} data-i={i} className={clsx(styles.row, "relative border-t border-hairline-strong")}>
                <div className={clsx(styles.rowInner, "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-5 py-7 sm:gap-x-8 md:py-9")}>
                  <div>
                    <h3 className="font-serif text-t-2xl leading-[1.02] text-balance md:text-[clamp(2.6rem,1.6rem+2.6vw,4.1rem)]">
                      <Link
                        href={`/sectors/${sector.slug}`}
                        className="rounded-sm after:absolute after:inset-0 after:content-[''] hover:text-accent-text focus-visible:text-accent-text"
                      >
                        {sector.title}
                      </Link>
                    </h3>
                    <p className="mt-3 max-w-[54ch] text-pretty text-ink-soft">{sector.summary}</p>
                    <p className="sc-label sc-nums mt-4 text-ink">
                      {count ? projectCountLabel(count) : "Explore the sector"}
                      <span aria-hidden="true" className={clsx(styles.arrow, "ml-2")}>
                        &rarr;
                      </span>
                    </p>
                  </div>
                  {image ? (
                    <div
                      className={clsx(
                        styles.thumb,
                        "relative mt-1 aspect-[4/5] w-20 overflow-hidden rounded-sm sm:w-28",
                        isScreen(image) ? "border border-hairline bg-surface" : "bg-paper-2",
                      )}
                    >
                      <Image
                        src={image.src}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 7rem, 5rem"
                        className={isScreen(image) ? "object-contain p-1" : "object-cover"}
                      />
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          <div className={styles.stage} aria-hidden="true">
            <div className="relative h-full w-full overflow-hidden rounded-md bg-paper-2 shadow-e2">
              <div className={clsx(styles.plate, "absolute inset-0 text-[color:var(--data)]")}>
                <ContourField seed={17} peaks={4} rings={11} className="absolute inset-0 h-full w-full opacity-40" />
                <dl className="absolute inset-x-0 bottom-0 grid grid-cols-2 gap-x-6 border-t border-hairline-strong bg-paper-2 px-6 pb-6 pt-4 text-ink">
                  <div>
                    <dt className="sc-label">Projects across sectors</dt>
                    <dd className="sc-nums mt-1 font-serif text-t-2xl leading-none">{recorded.size}</dd>
                  </div>
                  <div>
                    <dt className="sc-label">Countries</dt>
                    <dd className="sc-nums mt-1 font-serif text-t-2xl leading-none">{countries.size}</dd>
                  </div>
                </dl>
              </div>
              {rows.map(({ sector, image }, i) =>
                image ? (
                  <div key={sector.slug} data-i={i} className={clsx(styles.layer, isScreen(image) && "bg-surface")}>
                    <Image
                      src={image.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 36vw, 1px"
                      className={isScreen(image) ? "object-contain p-6" : "object-cover"}
                    />
                  </div>
                ) : null,
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
