import type { Metadata } from "next";
import { getCapabilities, getSolutions, getSolutionsBySlugs } from "@/lib/content";
import { CTA } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { ConnectedDelivery } from "@/components/capabilities/ConnectedDelivery";
import { CapabilityIndex } from "@/components/capabilities/CapabilityIndex";
import { WorkedExamples } from "@/components/capabilities/WorkedExamples";
import { WaysToEngage } from "@/components/capabilities/WaysToEngage";
import { capabilitiesItemListJsonLd, getWorkedExamples } from "@/components/capabilities/data";

const TITLE = "What we do";
const DESCRIPTION =
  "Five connected capabilities: research and advisory, data and information systems, GIS and climate intelligence, digital systems and renewable energy, delivered as consulting engagements or digital products.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/what-we-do" },
  openGraph: { title: `${TITLE}: capabilities and connected delivery`, description: DESCRIPTION, url: "/what-we-do" },
};

/** Products named in the connected delivery diagram, in strategy order. */
const DIAGRAM_PRODUCTS = ["dimes-idms", "jirani", "msafiri", "ofsp-connect"];

export default function WhatWeDoPage() {
  const capabilities = getCapabilities();
  const diagramProducts = getSolutionsBySlugs(DIAGRAM_PRODUCTS);
  const examples = getWorkedExamples();

  return (
    <>
      <PageHero
        crumbs={[{ name: TITLE, path: "/what-we-do" }]}
        title={
          <>
            Evidence and systems, <em>connected.</em>
          </>
        }
        lede="Research, data intelligence, GIS, digital systems and renewable energy, delivered together so that what we learn becomes what you do next."
        actions={
          <>
            <ButtonLink href={CTA.project.href}>{CTA.project.label}</ButtonLink>
            <ButtonLink href="/solutions" variant="secondary">
              Explore our products
            </ButtonLink>
          </>
        }
        seed={5}
      />
      <ConnectedDelivery capabilities={capabilities} products={diagramProducts} />
      <CapabilityIndex capabilities={capabilities} />
      <WorkedExamples examples={examples} />
      <WaysToEngage products={getSolutions()} />
      <EnquiryBand context={TITLE} />
      <JsonLd data={capabilitiesItemListJsonLd()} />
    </>
  );
}
