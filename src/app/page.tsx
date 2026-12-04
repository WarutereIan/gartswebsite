import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { PLATES } from "@/components/home/plates";
import { PlateLegend } from "@/components/home/PlateLegend";
import { CoverPlate } from "@/components/home/CoverPlate";
import { FootprintPlate } from "@/components/home/FootprintPlate";
import { CapabilitiesPlate } from "@/components/home/CapabilitiesPlate";
import { SolutionsPlate } from "@/components/home/SolutionsPlate";
import { SectorsPlate } from "@/components/home/SectorsPlate";
import { WorkPlate } from "@/components/home/WorkPlate";
import { ApproachPlate } from "@/components/home/ApproachPlate";
import { InsightsPeoplePlate } from "@/components/home/InsightsPeoplePlate";
import { EnquiryLegend } from "@/components/home/EnquiryLegend";
import { absoluteUrl, SITE } from "@/lib/site";
import "@/components/home/home.css";

const TITLE = `${SITE.name}: turning knowledge into action`;
const DESCRIPTION =
  "Research, data intelligence and technology for organisations shaping a more sustainable, informed and resilient Africa. Evaluations, GIS, data systems and digital platforms across Eastern Africa and the Horn.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/", type: "website" },
};

function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: SITE.name,
    alternateName: SITE.expansion,
    url: SITE.url,
    description: SITE.description,
    inLanguage: "en-GB",
    publisher: { "@id": absoluteUrl("/#organization") },
  };
}

/**
 * Home: the Field atlas (docs/scrollcraft/builds/home/BRIEF.md). Nine plates
 * on hard-cut grounds, a plate legend in the left margin on desktop.
 */
export default function HomePage() {
  return (
    <div className="atlas">
      <JsonLd data={websiteJsonLd()} />
      <PlateLegend plates={PLATES.map((p) => ({ id: p.id, title: p.title }))} />
      <CoverPlate />
      <FootprintPlate />
      <CapabilitiesPlate />
      <SolutionsPlate />
      <SectorsPlate />
      <WorkPlate />
      <ApproachPlate />
      <InsightsPeoplePlate />
      <EnquiryLegend />
    </div>
  );
}
