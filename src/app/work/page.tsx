import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { PageHero } from "@/components/ui/PageHero";
import { FactList } from "@/components/ui/FactList";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { FeaturedWork } from "@/components/work/FeaturedWork";
import { WorkIndex } from "@/components/work/WorkIndex";
import { buildFacets, getFeaturedOrdered, recordSummary, sortForIndex, toWorkItem, workCollectionJsonLd } from "@/components/work/data";

const DESCRIPTION =
  "Evaluations, baselines, third-party monitoring, assessments and digital systems by GARTS Africa in Kenya, Somalia, Ethiopia and beyond. Browse case studies and filter every project by sector, capability, country and type.";

export const metadata: Metadata = {
  title: "Our work: case studies and projects",
  description: DESCRIPTION,
  alternates: { canonical: "/work" },
  openGraph: { title: "Our work | GARTS Africa", description: DESCRIPTION, url: "/work" },
};

type Search = Promise<Record<string, string | string[] | undefined>>;

/** The index query keys the server honours; anything else in the URL is ignored. */
const QUERY_KEYS = ["sector", "capability", "country", "type", "view"] as const;

export default async function WorkPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const query = new URLSearchParams();
  for (const k of QUERY_KEYS) {
    const v = sp[k];
    const first = Array.isArray(v) ? v[0] : v;
    if (first) query.set(k, first);
  }
  const projects = sortForIndex(getProjects());
  const featured = getFeaturedOrdered();
  const facets = buildFacets(projects);
  const items = projects.map(toWorkItem);
  const record = recordSummary(projects);

  return (
    <>
      <PageHero
        crumbs={[{ name: "Our work", path: "/work" }]}
        title="Our work"
        lede="Evaluations, baselines, monitoring, mapping and digital systems, from Kakuma and Kerio Valley to Mogadishu and Puntland."
        seed={17}
        aside={
          <div className="lg:ml-auto lg:max-w-[22rem]">
            <p className="sc-label text-ink">In the record</p>
            <FactList
              className="mt-3 grid-cols-2"
              columns={2}
              items={[
                { label: "Projects", value: <span className="sc-nums">{record.projects}</span> },
                { label: "Countries", value: <span className="sc-nums">{record.countries}</span> },
                {
                  label: "Years",
                  value: record.from && record.to ? <span className="sc-nums">{record.from === record.to ? record.from : `${record.from} to ${record.to}`}</span> : null,
                },
                { label: "Featured", value: <span className="sc-nums">{featured.length}</span> },
              ]}
            />
          </div>
        }
      />

      <FeaturedWork projects={featured} />

      <section id="index" className="ground-sunken" aria-labelledby="index-title">
        <div className="mx-auto max-w-site px-gutter pb-section pt-[clamp(4rem,7vw,8rem)]">
          <div data-sc-in>
            <h2 id="index-title" className="sc-display max-w-[20ch] text-t-2xl md:text-t-3xl">
              Every project in the record
            </h2>
            <p className="mt-5 max-w-[56ch] text-t-base text-ink-soft">
              The full project index, newest first. Narrow it by sector, capability, country or type of work, or switch to the table to scan.
            </p>
          </div>
          <div className="mt-12 md:mt-16">
            <WorkIndex items={items} facets={facets} initialSearch={query.toString()} />
          </div>
        </div>
      </section>

      <EnquiryBand context="Our work" />
      <JsonLd data={workCollectionJsonLd(projects)} />
    </>
  );
}
