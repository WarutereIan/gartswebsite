import {
  CAPABILITY_SLUGS,
  PROJECT_TYPE_LABEL,
  SECTOR_SLUGS,
  capabilityTitle,
  getFeaturedProjects,
  resolveImage,
  resolveImages,
  sectorTitle,
  type Project,
} from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import type { Facet, WorkItem } from "@/components/work/types";
import { keepTop } from "@/components/work/WorkFrame";

const STRENGTH = { full: 0, partial: 1, thin: 2 } as const;

/** A short, honest project page: thin source material or no challenge/outcome. */
export function isThin(project: Project) {
  return project.caseStudyStrength === "thin" || !project.challenge.length || !project.outcome.length;
}

/** Deterministic small number from a slug, for seeded contour placeholders. */
export function slugSeed(slug: string) {
  let h = 7;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return (h % 97) + 1;
}

/**
 * Featured case studies, strongest first: full case studies, then those with
 * the most imagery, then the order in the record.
 */
export function getFeaturedOrdered(): Project[] {
  return getFeaturedProjects()
    .map((p, i) => ({ p, i, s: STRENGTH[p.caseStudyStrength ?? "partial"], n: resolveImages(p.images).length }))
    .sort((a, b) => a.s - b.s || Number(b.n > 0) - Number(a.n > 0) || a.i - b.i)
    .map((x) => x.p);
}

/** Index order: newest first, undated last, then title. */
export function sortForIndex(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => (b.year ?? "").localeCompare(a.year ?? "") || a.title.localeCompare(b.title));
}

export function toWorkItem(p: Project): WorkItem {
  const img = resolveImage(p.images[0]);
  return {
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    type: p.type,
    typeLabel: PROJECT_TYPE_LABEL[p.type],
    countries: p.countries,
    year: p.year ?? null,
    sectors: p.sectors.map((s) => ({ value: s, label: sectorTitle(s) })),
    capabilities: p.capabilities,
    image: img ? { src: img.src, alt: img.alt, ...(keepTop(img) ? { keepTop: keepTop(img) } : {}) } : null,
    seed: slugSeed(p.slug),
  };
}

/** Facet options, limited to values that occur in the record. */
export function buildFacets(projects: Project[]): Facet[] {
  const sectors = SECTOR_SLUGS.filter((s) => projects.some((p) => p.sectors.includes(s)));
  const capabilities = CAPABILITY_SLUGS.filter((c) => projects.some((p) => p.capabilities.includes(c)));
  const countries = [...new Set(projects.flatMap((p) => p.countries))].sort((a, b) => a.localeCompare(b));
  const types = (Object.keys(PROJECT_TYPE_LABEL) as Project["type"][]).filter((t) => projects.some((p) => p.type === t));
  return [
    { key: "sector", label: "Sector", allLabel: "All sectors", options: sectors.map((s) => ({ value: s, label: sectorTitle(s) })) },
    {
      key: "capability",
      label: "Capability",
      allLabel: "All capabilities",
      options: capabilities.map((c) => ({ value: c, label: capabilityTitle(c) })),
    },
    { key: "country", label: "Country", allLabel: "All countries", options: countries.map((c) => ({ value: c, label: c })) },
    { key: "type", label: "Type of work", allLabel: "All types", options: types.map((t) => ({ value: t, label: PROJECT_TYPE_LABEL[t] })) },
  ];
}

/** Facts about the record itself, derived from the projects (never typed in). */
export function recordSummary(projects: Project[]) {
  const countries = new Set(projects.flatMap((p) => p.countries));
  const years = projects.map((p) => p.year).filter((y): y is string => Boolean(y)).sort();
  return {
    projects: projects.length,
    countries: countries.size,
    from: years[0] ?? null,
    to: years[years.length - 1] ?? null,
  };
}

/* JSON-LD ------------------------------------------------------------------- */

export function caseStudyJsonLd(project: Project) {
  const url = absoluteUrl(`/work/${project.slug}`);
  const images = resolveImages(project.images).map((i) => absoluteUrl(i.src));
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: project.title,
    description: project.summary,
    url,
    mainEntityOfPage: url,
    inLanguage: "en-GB",
    articleSection: PROJECT_TYPE_LABEL[project.type],
    about: [
      ...project.sectors.map((s) => ({ "@type": "Thing", name: sectorTitle(s), url: absoluteUrl(`/sectors/${s}`) })),
      ...project.capabilities.map((c) => ({ "@type": "Thing", name: capabilityTitle(c), url: absoluteUrl(`/what-we-do/${c}`) })),
    ],
    ...(project.countries.length ? { spatialCoverage: project.countries.map((c) => ({ "@type": "Country", name: c })) } : {}),
    ...(project.year ? { temporalCoverage: project.year } : {}),
    ...(images.length ? { image: images } : {}),
    author: { "@id": absoluteUrl("/#organization") },
    publisher: { "@type": "Organization", "@id": absoluteUrl("/#organization"), name: "GARTS Africa", url: absoluteUrl("/") },
  };
}

export function workCollectionJsonLd(projects: Project[]) {
  const url = absoluteUrl("/work");
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name: "Our work",
    url,
    inLanguage: "en-GB",
    publisher: { "@id": absoluteUrl("/#organization") },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(`/work/${p.slug}`),
        name: p.title,
      })),
    },
  };
}
