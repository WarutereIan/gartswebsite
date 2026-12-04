import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectsBySolution, getProjectsByUrls, getSolution, getSolutions } from "@/lib/content";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductHero } from "@/components/solutions/ProductHero";
import {
  DimesSuite,
  OtherSolutions,
  ProductAudience,
  ProductAvailability,
  ProductDetail,
  ProductFeatures,
  ProductOverview,
  ProductProjects,
} from "@/components/solutions/ProductSections";
import { heroImage, softwareJsonLd } from "@/components/solutions/identity";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getSolutions().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return {};
  const path = `/solutions/${solution.slug}`;
  const title = `${solution.name}: ${solution.tagline}`;
  const img = heroImage(solution);
  return {
    title,
    description: solution.positioning,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | GARTS Africa`,
      description: solution.positioning,
      url: path,
      ...(img ? { images: [{ url: img.src, width: img.width, height: img.height, alt: img.alt }] } : {}),
    },
  };
}

export default async function SolutionPage({ params }: { params: Params }) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();

  const seen = new Set<string>();
  const projects = [...getProjectsBySolution(solution.slug), ...getProjectsByUrls(solution.relatedProjects)].filter((p) => {
    if (seen.has(p.slug)) return false;
    seen.add(p.slug);
    return true;
  });

  return (
    // Focus rings take each ground's text-safe accent (amber on dark, deep amber on paper).
    <div className="contents [&_:focus-visible]:outline-[color:var(--accent-text)]">
      <ProductHero solution={solution} />
      <ProductOverview solution={solution} />
      <ProductFeatures solution={solution} />
      <ProductDetail solution={solution} />
      <ProductAudience solution={solution} />
      <ProductProjects projects={projects} />
      <DimesSuite current={solution} />
      <ProductAvailability solution={solution} />
      <OtherSolutions current={solution} />
      <JsonLd data={softwareJsonLd(solution)} />
    </div>
  );
}
