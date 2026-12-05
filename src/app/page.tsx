import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { HomeHero } from "@/components/home/HomeHero";
import { StatsBand } from "@/components/home/StatsBand";
import { WhoWeAreIntro } from "@/components/home/WhoWeAreIntro";
import { CapabilityGrid } from "@/components/home/CapabilityGrid";
import { PlatformsSection } from "@/components/home/PlatformsSection";
import { WorkGrid } from "@/components/home/WorkGrid";
import { SectorGrid } from "@/components/home/SectorGrid";
import { HowWeWork } from "@/components/home/HowWeWork";
import { InsightsRow } from "@/components/home/InsightsRow";
import { Faq } from "@/components/home/Faq";
import { ContactBlock } from "@/components/home/ContactBlock";
import { ClientWall } from "@/components/about/ClientWall";
import { getClientLogos } from "@/components/about/data";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { absoluteUrl, SITE } from "@/lib/site";

const TITLE = `${SITE.name}: turning knowledge into action`;
const DESCRIPTION =
  "Research, data intelligence and technology for a more sustainable, informed and resilient Africa: evaluations, GIS, data systems and digital platforms.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: og({ title: TITLE, description: DESCRIPTION, url: "/", type: "website" }),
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
 * Home (docs/BLUEPRINT.md §4, "Homepage"): a conventional consultancy
 * homepage in GARTS's own grounds and type. Hero, figures band, who we are,
 * capabilities, platforms, selected work, sectors, approach and reasons,
 * insights, clients and partners, FAQ, the enquiry band and a contact block.
 */
export default function HomePage() {
  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <HomeHero />
      <StatsBand />
      <WhoWeAreIntro />
      <CapabilityGrid />
      <PlatformsSection />
      <WorkGrid />
      <SectorGrid />
      <HowWeWork />
      <InsightsRow />
      <ClientWall logos={getClientLogos()} showRoles id="clients" />
      <Faq />
      <EnquiryBand context="Home" />
      <ContactBlock />
    </>
  );
}
