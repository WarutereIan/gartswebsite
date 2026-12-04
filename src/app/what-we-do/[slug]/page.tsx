import type { Metadata } from "next";
import { clip, og } from "@/lib/seo";
import { notFound } from "next/navigation";
import { CAPABILITY_SLUGS, getCapability, getSolutionsBySlugs, resolveImages } from "@/lib/content";
import { CTA } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  CapabilityInsights,
  CapabilityMethods,
  CapabilityOverview,
  CapabilityProblems,
  CapabilityProjects,
  CapabilityServices,
  CapabilitySolutions,
  OtherCapabilities,
} from "@/components/capabilities/CapabilitySections";
import { getCapabilityInsights, getCapabilityProjects, serviceJsonLd } from "@/components/capabilities/data";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return CAPABILITY_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const capability = getCapability(slug);
  if (!capability) return {};
  const path = `/what-we-do/${capability.slug}`;
  return {
    title: capability.title,
    description: clip(capability.summary),
    alternates: { canonical: path },
    openGraph: og({ title: `${capability.title} | GARTS Africa`, description: capability.summary, url: path }),
  };
}

export default async function CapabilityPage({ params }: { params: Params }) {
  const { slug } = await params;
  const capability = getCapability(slug);
  if (!capability) notFound();

  const images = resolveImages(capability.images);
  const solutions = getSolutionsBySlugs(capability.relatedSolutions);
  const projects = getCapabilityProjects(capability, 6);
  const insights = getCapabilityInsights(capability, 4);
  const topic = new URLSearchParams({ intent: "project", topic: capability.title });

  return (
    <>
      <PageHero
        crumbs={[
          { name: "What we do", path: "/what-we-do" },
          { name: capability.title, path: `/what-we-do/${capability.slug}` },
        ]}
        title={capability.title}
        lede={capability.summary}
        actions={
          <>
            <ButtonLink href={`/contact?${topic}`}>{CTA.project.label}</ButtonLink>
            <ButtonLink href={`/contact?${new URLSearchParams({ intent: "proposal", topic: capability.title })}`} variant="secondary">
              {CTA.proposal.label}
            </ButtonLink>
          </>
        }
        seed={capability.slug.length + 2}
      />
      <CapabilityOverview capability={capability} images={images} />
      <CapabilityProblems capability={capability} images={images} />
      <CapabilityServices capability={capability} />
      <CapabilityMethods capability={capability} />
      <CapabilitySolutions solutions={solutions} />
      <CapabilityProjects capability={capability} projects={projects} />
      <CapabilityInsights capability={capability} insights={insights} />
      <OtherCapabilities current={capability.slug} />
      <EnquiryBand context={capability.title} />
      <JsonLd data={serviceJsonLd(capability)} />
    </>
  );
}
