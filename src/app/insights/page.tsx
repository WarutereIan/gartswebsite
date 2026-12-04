import type { Metadata } from "next";
import { getInsights } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { InsightIndex } from "@/components/insights/InsightIndex";
import Link from "next/link";
import { SUNKEN_ACCENT, buildKindOptions, insightsCollectionJsonLd, sectorCoverage, toInsightItem } from "@/components/insights/data";

const DESCRIPTION =
  "Maps, dashboards and updates from GARTS Africa: GIS analysis of health facilities, WASH programme areas and nutrition coverage, interactive data dashboards and open opportunities.";

export const metadata: Metadata = {
  title: "Insights: maps, dashboards and updates",
  description: DESCRIPTION,
  alternates: { canonical: "/insights" },
  openGraph: { title: "Insights | GARTS Africa", description: DESCRIPTION, url: "/insights" },
};

export default function InsightsPage() {
  const insights = getInsights();
  const items = insights.map(toInsightItem);
  const kinds = buildKindOptions(insights);
  const sectors = sectorCoverage(insights);

  return (
    <>
      <PageHero
        crumbs={[{ name: "Insights", path: "/insights" }]}
        title="Insights"
        lede="Maps, dashboards and updates from our research, GIS and data systems work, published so the evidence can be seen and used beyond the project report."
        seed={23}
        aside={
          sectors.length ? (
            <nav aria-labelledby="insights-sectors" className="lg:ml-auto lg:w-full lg:max-w-[25rem]">
              <p id="insights-sectors" className="sc-label text-ink">
                Sectors covered
              </p>
              <ul className="mt-3 grid border-b border-hairline sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1">
                {sectors.map((s) => (
                  <li key={s.slug} className="border-t border-hairline">
                    <Link
                      href={`/sectors/${s.slug}`}
                      className="group flex min-h-11 items-center justify-between gap-4 py-2 text-[0.95rem] font-medium hover:text-accent-text"
                    >
                      <span>{s.title}</span>
                      <span className="sc-nums text-sm text-ink-soft">
                        {s.count}
                        <span className="sr-only"> {s.count === 1 ? "insight" : "insights"}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null
        }
      />

      <section aria-labelledby="insights-index-title" className="ground-sunken">
        <div className={`mx-auto max-w-site px-gutter pb-section pt-[clamp(4rem,7vw,7rem)] ${SUNKEN_ACCENT}`}>
          <div className="grid gap-x-10 gap-y-4 pb-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-end" data-sc-in>
            <h2 id="insights-index-title" className="sc-display text-t-2xl md:text-t-3xl">
              Published so far
            </h2>
            <p className="max-w-[54ch] text-ink-soft text-pretty md:justify-self-end">
              Newest first. Each entry sets out what it shows and why it was made, with a link to the project behind it where there is
              one.
            </p>
          </div>
          <InsightIndex items={items} kinds={kinds} />
        </div>
      </section>

      <EnquiryBand context="Insights" title="Need a map, a dashboard or the evidence behind a decision?" />
      <JsonLd data={insightsCollectionJsonLd(insights)} />
    </>
  );
}
