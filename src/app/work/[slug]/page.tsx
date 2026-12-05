import type { Metadata } from "next";
import { clip, share } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getProject, getProjects, getRelatedProjects, getSolutionsBySlugs, resolveImages } from "@/lib/content";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  CaseFigures,
  CaseHero,
  CaseLeadImage,
  CaseMethods,
  CaseNarrative,
  CaseRelated,
  CaseSolutions,
  isLeadWorthy,
} from "@/components/work/CaseStudy";
import { caseStudyJsonLd, isThin } from "@/components/work/data";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const path = `/work/${project.slug}`;
  const [image] = resolveImages(project.images);
  return {
    title: project.metaTitle ?? project.title,
    description: project.metaDescription ?? clip(project.summary),
    alternates: { canonical: path },
    ...share(
      { type: "article", title: `${project.title} | GARTS Africa`, description: project.summary, url: path },
      image ? { url: image.src, width: image.width, height: image.height, alt: image.alt } : null,
    ),
  };
}

export default async function CaseStudyPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const thin = isThin(project);
  const images = resolveImages(project.images);
  const lead = isLeadWorthy(images[0]) ? images[0] : undefined;
  const narrativeImages = lead ? images.slice(1) : images;
  const solutions = getSolutionsBySlugs(project.solutions);
  const related = getRelatedProjects(project, 3);
  const facts = project.keyFacts ?? [];
  const hasMethods = Boolean(project.methods?.length || project.deliverables?.length);
  // Ground of the section just above methods and related work: the full figures strip is sunken, everything else is paper.
  const figuresSunken = facts.length > 0 && !thin;

  return (
    <>
      <article>
        <CaseHero project={project} thin={thin} />
        {lead ? <CaseLeadImage image={lead} /> : null}
        <CaseNarrative project={project} images={narrativeImages} thin={thin} afterFigure={Boolean(lead)} />
        {facts.length ? <CaseFigures facts={facts} compact={thin} /> : null}
        <CaseMethods project={project} sameGround={!figuresSunken} />
      </article>
      <CaseSolutions solutions={solutions} />
      <CaseRelated projects={related} sameGround={!solutions.length && (hasMethods || !figuresSunken)} />
      <EnquiryBand context={project.title} />
      <JsonLd data={caseStudyJsonLd(project)} />
    </>
  );
}
