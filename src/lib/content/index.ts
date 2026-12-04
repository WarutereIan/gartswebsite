/**
 * Content repository. Pages import ONLY from here.
 *
 * Source today: JSON documents in /content (edited in git, or exported from a
 * CMS). To move to a headless CMS (Sanity, Payload, Strapi, WordPress REST),
 * re-implement these functions against its API and keep the return types.
 */
import projectsData from "../../../content/projects.json";
import solutionsData from "../../../content/solutions.json";
import capabilitiesData from "../../../content/capabilities.json";
import sectorsData from "../../../content/sectors.json";
import insightsData from "../../../content/insights.json";
import organisationData from "../../../content/organisation.json";
import teamData from "../../../content/team.json";
import imageManifest from "../../../content/images.json";

import type {
  Capability,
  CapabilitySlug,
  ContentImage,
  Insight,
  Organisation,
  Project,
  ResolvedImage,
  Sector,
  SectorSlug,
  Solution,
  TeamMember,
} from "./types";

export * from "./types";

const projects = projectsData as unknown as Project[];
const solutions = solutionsData as unknown as Solution[];
const capabilities = capabilitiesData as unknown as Capability[];
const sectors = sectorsData as unknown as Sector[];
const insights = insightsData as unknown as Insight[];
const organisation = organisationData as unknown as Organisation;
const team = teamData as unknown as TeamMember[];
const manifest = imageManifest as Record<string, { width: number; height: number }>;

/* images ------------------------------------------------------------------ */

function toWebp(file: string) {
  return file.replace(/\.(jpe?g|png|gif|webp)$/i, "") + ".webp";
}

export function resolveImage(img: ContentImage | null | undefined): ResolvedImage | null {
  if (!img?.file) return null;
  const file = toWebp(img.file);
  const dims = manifest[file];
  if (!dims) return null;
  return { ...img, file, src: `/images/${file}`, width: dims.width, height: dims.height };
}

export function resolveImages(list: ContentImage[] | undefined): ResolvedImage[] {
  return (list ?? []).map(resolveImage).filter((x): x is ResolvedImage => x !== null);
}

/* organisation -------------------------------------------------------------- */

export function getOrganisation(): Organisation {
  return organisation;
}

export function getTeam(): TeamMember[] {
  return team;
}

/* capabilities ------------------------------------------------------------- */

export function getCapabilities(): Capability[] {
  return capabilities;
}

export function getCapability(slug: string): Capability | undefined {
  return capabilities.find((c) => c.slug === slug);
}

/* solutions ---------------------------------------------------------------- */

export function getSolutions(): Solution[] {
  return solutions;
}

export function getSolution(slug: string): Solution | undefined {
  return solutions.find((s) => s.slug === slug);
}

export function getSolutionsByCapability(slug: CapabilitySlug): Solution[] {
  return solutions.filter((s) => s.capability === slug);
}

export function getSolutionsBySlugs(slugs: string[] | undefined): Solution[] {
  if (!slugs?.length) return [];
  return slugs.map((s) => getSolution(s)).filter((s): s is Solution => Boolean(s));
}

/* sectors ------------------------------------------------------------------ */

export function getSectors(): Sector[] {
  return sectors;
}

export function getSector(slug: string): Sector | undefined {
  return sectors.find((s) => s.slug === slug);
}

/* projects ----------------------------------------------------------------- */

export function getProjects(): Project[] {
  return projects;
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProjects(): Project[] {
  return projects.filter((p) => p.featured);
}

export function getProjectsBySector(slug: SectorSlug): Project[] {
  return projects.filter((p) => p.sectors.includes(slug));
}

export function getProjectsByCapability(slug: CapabilitySlug): Project[] {
  return projects.filter((p) => p.capabilities.includes(slug));
}

export function getProjectsBySolution(slug: string): Project[] {
  return projects.filter((p) => p.solutions?.includes(slug));
}

/** Resolve legacy gartsafrica.com project URLs (used in relatedProjects fields). */
export function getProjectsByUrls(urls: string[] | undefined): Project[] {
  if (!urls?.length) return [];
  const norm = (u: string) => u.replace(/^https?:\/\/[^/]+/, "").replace(/\/+$/, "");
  const wanted = new Set(urls.map(norm));
  return projects.filter((p) => p.sourceUrl && wanted.has(norm(p.sourceUrl)));
}

export function getRelatedProjects(project: Project, limit = 3): Project[] {
  const score = (p: Project) =>
    p.sectors.filter((s) => project.sectors.includes(s)).length * 2 +
    p.capabilities.filter((c) => project.capabilities.includes(c)).length +
    p.countries.filter((c) => project.countries.includes(c)).length;
  return projects
    .filter((p) => p.slug !== project.slug)
    .map((p) => ({ p, s: score(p) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (b.p.featured ? 1 : 0) - (a.p.featured ? 1 : 0))
    .slice(0, limit)
    .map((x) => x.p);
}

/* insights ----------------------------------------------------------------- */

export function getInsights(): Insight[] {
  return [...insights].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export function getInsight(slug: string): Insight | undefined {
  return insights.find((i) => i.slug === slug);
}

/* labels ------------------------------------------------------------------- */

export const PROJECT_TYPE_LABEL: Record<Project["type"], string> = {
  evaluation: "Evaluation",
  baseline: "Baseline study",
  survey: "Survey",
  "third-party-monitoring": "Third-party monitoring",
  assessment: "Assessment",
  "post-distribution-monitoring": "Post-distribution monitoring",
  "system-development": "System development",
  "digital-product": "Digital product",
  mapping: "Mapping",
  energy: "Energy",
  research: "Research",
};

export function capabilityTitle(slug: string) {
  return getCapability(slug)?.shortTitle ?? slug;
}

export function sectorTitle(slug: string) {
  return getSector(slug)?.title ?? slug;
}

/** All countries with project counts, derived from real project records. */
export function getCountryFootprint(): { country: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of projects) for (const c of p.countries) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.entries()].map(([country, count]) => ({ country, count })).sort((a, b) => b.count - a.count);
}
