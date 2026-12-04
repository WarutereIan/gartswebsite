import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { getInsights } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { InsightIndex } from "@/components/insights/InsightIndex";
import { INSIGHT_STRANDS, SUNKEN_ACCENT, buildKindOptions, insightsCollectionJsonLd, toInsightItem } from "@/components/insights/data";

const DESCRIPTION =
  "Maps, dashboards and updates from GARTS Africa: GIS analysis of health facilities, WASH areas and nutrition coverage, data dashboards and open opportunities.";

export const metadata: Metadata = {
  title: "Insights: maps, dashboards and updates",
  description: DESCRIPTION,
  alternates: { canonical: "/insights" },
  openGraph: og({ title: "Insights | GARTS Africa", description: DESCRIPTION, url: "/insights" }),
};

export default function InsightsPage() {
  const insights = getInsights();
  const items = insights.map(toInsightItem);
  const kinds = buildKindOptions(insights);

  return (
    <>
      <PageHero
        crumbs={[{ name: "Insights", path: "/insights" }]}
        title="Insights"
        lede="Maps, dashboards and updates from our research, GIS and data systems work, published so the evidence can be seen and used beyond the project report."
        seed={23}
        aside={
          <div className="lg:ml-auto lg:max-w-[25rem]">
            <p className="sc-label text-ink">What this section is for</p>
            <ul className="mt-3 grid border-b border-hairline sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-1">
              {INSIGHT_STRANDS.map((s) => (
                <li key={s} className="border-t border-hairline py-2.5 text-[0.95rem] font-medium">
                  {s}
                </li>
              ))}
            </ul>
          </div>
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
