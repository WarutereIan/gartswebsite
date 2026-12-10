import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { getSolutions } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { DimesFamily, MarketplaceFamily, OperationsFamily, SolutionsHero, SpatialFamily } from "@/components/solutions/IndexSections";

const description =
  "GARTS Africa platforms for monitoring and evaluation (the DIMES suite), digital marketplaces, fleet and business data, web GIS mapping and e-learning.";

export const metadata: Metadata = {
  title: "Solutions: technology that makes complex work simpler",
  description,
  alternates: { canonical: "/solutions" },
  openGraph: og({
    title: "Solutions: technology that makes complex work simpler | GARTS Africa",
    description,
    url: "/solutions",
  }),
};

export default function SolutionsPage() {
  const solutions = getSolutions();
  return (
    // Focus rings take each ground's text-safe accent (pale azure on dark, logo blue on paper).
    <div className="contents [&_:focus-visible]:outline-[color:var(--accent-text)]">
      <SolutionsHero />
      <DimesFamily />
      <MarketplaceFamily />
      <OperationsFamily />
      <SpatialFamily />
      <EnquiryBand
        title="Want to see one of these platforms in action?"
        intents={["demo", "project", "partner"]}
        context="Solutions"
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "GARTS Africa solutions",
          itemListElement: solutions.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(`/solutions/${s.slug}`),
            name: s.name,
          })),
        }}
      />
    </div>
  );
}
