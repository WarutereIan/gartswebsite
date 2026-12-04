import Image from "next/image";
import Link from "next/link";
import { getInsights, getProject, resolveImage, resolveImages, type InsightKind } from "@/lib/content";

const KIND_LABEL: Record<InsightKind, string> = {
  map: "Map",
  dashboard: "Dashboard",
  news: "News",
  report: "Report",
  opportunity: "Opportunity",
};

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/**
 * Insights and people: the warm, quiet plate. The latest three insights as an
 * index, and a short teaser for the people behind the work. No names are
 * shown because the team record is not published yet.
 */
export function InsightsPeoplePlate() {
  const insights = getInsights().slice(0, 3);
  const people = resolveImage(
    getProject("lisha-kwa-maarifa-school-feeding-midterm-evaluation")?.images.find((i) => i.file.startsWith("2025_09_LKM-MTE-51")),
  );

  return (
    <section id="insights-people" data-ground="paper" aria-labelledby="insights-title" className="ground-paper">
      <div className="atlas-wrap py-section">
        <div className="grid gap-x-[clamp(2.5rem,6vw,7rem)] gap-y-20 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <h2 id="insights-title" className="sc-display text-t-2xl md:text-t-3xl">
                Latest from the field
              </h2>
              <Link href="/insights" className="link-line inline-flex min-h-11 items-center text-sm font-semibold text-accent-text">
                All insights<span aria-hidden="true">&nbsp;&rarr;</span>
              </Link>
            </div>
            <ul className="mt-10 border-b border-hairline" data-sc-in data-sc-stagger="60">
              {insights.map((ins) => {
                const img = resolveImages(ins.images)[0];
                return (
                  <li key={ins.slug} className="border-t border-hairline">
                    <Link href={`/insights/${ins.slug}`} className="group grid gap-x-7 gap-y-4 py-7 sm:grid-cols-[minmax(0,1fr)_9.5rem]">
                      <span>
                        <span className="sc-label flex flex-wrap gap-x-3">
                          <span>{KIND_LABEL[ins.kind]}</span>
                          {ins.date ? <time dateTime={ins.date}>{fmtDate(ins.date)}</time> : null}
                        </span>
                        <span className="mt-2 block font-serif text-t-xl leading-[1.1] group-hover:text-accent-text">{ins.title}</span>
                        <span className="mt-2 block max-w-[58ch] text-[0.95rem] text-ink-soft">{ins.summary}</span>
                      </span>
                      {img ? (
                        <span className="relative hidden aspect-[4/3] overflow-hidden rounded-sm border border-hairline bg-paper-2 sm:block">
                          <Image src={img.src} alt="" fill sizes="152px" className="object-cover" />
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside aria-labelledby="people-title" className="lg:pt-2">
            {people ? (
              <figure className="m-0">
                <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-paper-2" data-sc-in>
                  <Image src={people.src} alt={people.alt} fill sizes="(min-width: 1024px) 32vw, 100vw" className="object-cover" />
                </div>
              </figure>
            ) : null}
            <h2 id="people-title" className="mt-8 font-serif text-t-xl leading-[1.1] text-balance md:text-t-2xl">
              The people behind the work
            </h2>
            <p className="mt-4 max-w-[44ch] text-ink-soft">
              Every evaluation, map and platform on this page is made by consultants, research assistants and systems developers working
              together, in the office and in the field.
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-1">
              <li>
                <Link href="/about/team" className="link-line inline-flex min-h-11 items-center font-semibold text-accent-text">
                  Team and expertise<span aria-hidden="true">&nbsp;&rarr;</span>
                </Link>
              </li>
              <li>
                <Link href="/careers" className="link-line inline-flex min-h-11 items-center font-semibold text-accent-text">
                  Careers and opportunities<span aria-hidden="true">&nbsp;&rarr;</span>
                </Link>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
