import type { Metadata } from "next";
import { getSectors } from "@/lib/content";
import { CTA } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectorIndex } from "@/components/sectors/SectorIndex";
import { SectorMatrix } from "@/components/sectors/SectorMatrix";
import { numberWord, sectorIndexJsonLd } from "@/components/sectors/data";

const TITLE = "Sectors";
const DESCRIPTION =
  "Browse GARTS Africa's work by sector: agriculture and food systems, climate and environment, health, nutrition and WASH, governance and humanitarian response, education and social development, and enterprise.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/sectors" },
  openGraph: { title: `${TITLE}: where our research, data and technology work is applied`, description: DESCRIPTION, url: "/sectors" },
};

export default function SectorsPage() {
  const sectors = getSectors();
  return (
    <>
      <PageHero
        crumbs={[{ name: TITLE, path: "/sectors" }]}
        title={
          <>
            {numberWord(sectors.length, true)} sectors, <em>one way of working.</em>
          </>
        }
        lede="Choose the sector closest to your programme to see the challenges we address there, the capabilities we bring, and the projects on record."
        actions={
          <>
            <ButtonLink href={CTA.project.href}>{CTA.project.label}</ButtonLink>
            <ButtonLink href={CTA.capabilities.href} variant="secondary">
              {CTA.capabilities.label}
            </ButtonLink>
          </>
        }
        seed={19}
      />
      <SectorIndex sectors={sectors} />
      <SectorMatrix sectors={sectors} />
      <EnquiryBand context="Sectors" />
      <JsonLd data={sectorIndexJsonLd(sectors)} />
    </>
  );
}
