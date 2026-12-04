import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SECTOR_SLUGS, getSector, getSolutionsBySlugs, resolveImage } from "@/lib/content";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  OtherSectors,
  SectorCapabilities,
  SectorChallenges,
  SectorHero,
  SectorIntro,
  SectorProjects,
  SectorSolutions,
} from "@/components/sectors/SectorSections";
import { getCountryLegend, getImageSource, getRankedSectorProjects, sectorJsonLd } from "@/components/sectors/data";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return SECTOR_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const sector = getSector(slug);
  if (!sector) return {};
  const path = `/sectors/${sector.slug}`;
  const image = resolveImage(sector.image);
  return {
    title: sector.title,
    description: sector.summary,
    alternates: { canonical: path },
    openGraph: {
      title: `${sector.title} | GARTS Africa`,
      description: sector.summary,
      url: path,
      ...(image ? { images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] } : {}),
    },
  };
}

export default async function SectorPage({ params }: { params: Params }) {
  const { slug } = await params;
  const sector = getSector(slug);
  if (!sector) notFound();

  const projects = getRankedSectorProjects(sector);
  const countries = getCountryLegend(projects);
  const solutions = getSolutionsBySlugs(sector.solutions);
  const image = resolveImage(sector.image);

  return (
    <>
      <SectorHero sector={sector} image={image} imageSource={getImageSource(sector)} />
      <SectorIntro sector={sector} projectCount={projects.length} countries={countries} />
      <SectorChallenges sector={sector} />
      <SectorCapabilities sector={sector} />
      <SectorProjects sector={sector} projects={projects} />
      <SectorSolutions solutions={solutions} />
      <OtherSectors current={sector.slug} />
      <EnquiryBand context={sector.title} />
      <JsonLd data={sectorJsonLd(sector, projects)} />
    </>
  );
}
