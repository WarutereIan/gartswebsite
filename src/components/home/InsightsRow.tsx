import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { getInsights, resolveImages } from "@/lib/content";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ContourField } from "@/components/ui/ContourField";
import { KIND_LABEL, slugSeed } from "@/components/insights/data";
import { isScreen } from "@/components/work/WorkFrame";
import { HERO_INSIGHTS } from "./HomeHero";

/**
 * Insights: a short introduction with a button on the left, and three insights as cards on the
 * right (image or contour plate, kind, year, title). Each card has one link. The newest ones
 * are in the band under the hero, so this row takes the next three.
 */
export function InsightsRow() {
  const insights = getInsights().slice(HERO_INSIGHTS, HERO_INSIGHTS + 3);

  return (
    <section id="insights" aria-labelledby="insights-title" className="ground-paper">
      <div className="mx-auto grid max-w-site gap-x-[clamp(2rem,5vw,5rem)] gap-y-10 px-gutter py-section lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <p className="sc-label text-accent-text">Insights</p>
          <h2 id="insights-title" className="sc-display mt-4 max-w-[14ch] text-t-2xl md:text-t-3xl">
            More from the field
          </h2>
          <p className="mt-5 max-w-measure-caption text-ink-soft">
            Maps, dashboards and updates from our research, GIS and data systems work, published so the evidence can be seen and used beyond the project
            report.
          </p>
          <div className="mt-8">
            <ButtonLink href="/insights">All insights</ButtonLink>
          </div>
        </div>

        <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-3" data-sc-in data-sc-stagger="50">
          {insights.map((ins) => {
            const img = resolveImages(ins.images)[0];
            const year = ins.date?.slice(0, 4);
            return (
              <li
                key={ins.slug}
                className="group relative flex flex-col has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent-text"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-hairline bg-paper-2">
                  {img ? (
                    <Image
                      src={img.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 100vw"
                      className={clsx(
                        "transition-transform duration-300 ease-out-expo group-hover:scale-[1.03]",
                        isScreen(img) ? "object-contain p-2" : "object-cover",
                      )}
                    />
                  ) : (
                    <ContourField seed={slugSeed(ins.slug)} peaks={2} rings={7} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-60" />
                  )}
                </div>
                <p className="sc-label mt-4 flex flex-wrap gap-x-3">
                  <span className="text-accent-text">{KIND_LABEL[ins.kind]}</span>
                  {year ? <time dateTime={ins.date ?? undefined} className="sc-nums">{year}</time> : null}
                </p>
                <h3 className="mt-2 type-card-title">
                  <Link href={`/insights/${ins.slug}`} prefetch={false} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
                    {ins.title}
                  </Link>
                </h3>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
