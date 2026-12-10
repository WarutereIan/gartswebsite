import type { Metadata } from "next";
import { clip, share } from "@/lib/seo";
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
    // The tagline stays in the h1 and the share card; search results get the shorter category.
    title: `${solution.name}: ${solution.category}`,
    description: solution.metaDescription ?? clip(solution.positioning),
    alternates: { canonical: path },
    ...share(
      { title: `${title} | GARTS Africa`, description: solution.positioning, url: path },
      img ? { url: img.src, width: img.width, height: img.height, alt: img.alt } : null,
    ),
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
    // Focus rings take each ground's text-safe accent (pale azure on dark, logo blue on paper).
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
