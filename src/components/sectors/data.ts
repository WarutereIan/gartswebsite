import type { CSSProperties } from "react";
import {
  getProjects,
  getProjectsBySector,
  resolveImage,
  type Project,
  type ResolvedImage,
  type Sector,
} from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

const STRENGTH = { full: 0, partial: 1, thin: 2 } as const;

/**
 * A sector's projects, strongest record first: full case studies, then
 * partial, then thin; featured work leads within each tier, then projects
 * with imagery, then the most recent.
 */
export function getRankedSectorProjects(sector: Sector): Project[] {
  return getProjectsBySector(sector.slug)
    .map((p, i) => ({
      p,
      i,
      s: STRENGTH[p.caseStudyStrength ?? "thin"],
      f: p.featured ? 0 : 1,
      img: resolveImage(p.images[0]) ? 0 : 1,
      y: Number.parseInt(p.year ?? "", 10) || 0,
    }))
    .sort((a, b) => a.s - b.s || a.f - b.f || a.img - b.img || b.y - a.y || a.i - b.i)
    .map((x) => x.p);
}

/** Country counts derived from the sector's project records, most frequent first. */
export function getCountryLegend(projects: Project[]): { country: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const p of projects) for (const c of p.countries) counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.entries()]
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count || a.country.localeCompare(b.country));
}

/** The project a sector's photograph comes from, so it can be credited. */
export function getImageSource(sector: Sector): Project | undefined {
  const file = sector.image?.file;
  if (!file) return undefined;
  return getProjects().find((p) => p.images.some((i) => i.file === file));
}

/**
 * Interface screenshots, flyers and images with overlaid titles read better
 * whole (contained) than cropped.
 */
export function isScreen(img: ResolvedImage) {
  return (
    img.kind === "screenshot" ||
    img.kind === "mobile" ||
    img.kind === "marketing" ||
    /screenshot|cloud-system|idms|bi-\d|ofsp|dimes|jirani|msafiri/i.test(img.file) ||
    /\b(flyer|poster|overlaid title)\b/i.test(img.alt)
  );
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** Small counts read better as words in running copy. */
export function numberWord(n: number, capitalise = false) {
  const w = WORDS[n] ?? String(n);
  return capitalise ? w.charAt(0).toUpperCase() + w.slice(1) : w;
}

export function projectCountLabel(n: number) {
  return n === 1 ? "1 project" : `${n} projects`;
}

/**
 * Hairline tokens are computed on :root from the paper ink; on a dark ground
 * they need restating so lines are keyed to that ground's ink.
 */
export const darkHairlines = {
  "--sc-hairline": "color-mix(in oklab, var(--sc-ink) 14%, transparent)",
  "--sc-hairline-strong": "color-mix(in oklab, var(--sc-ink) 26%, transparent)",
} as CSSProperties;

/* JSON-LD -------------------------------------------------------------------- */

export function sectorIndexJsonLd(sectors: Sector[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Sectors",
    url: absoluteUrl("/sectors"),
    publisher: { "@id": absoluteUrl("/#organization") },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: sectors.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.title,
        url: absoluteUrl(`/sectors/${s.slug}`),
      })),
    },
  };
}

export function sectorJsonLd(sector: Sector, projects: Project[]) {
  const url = absoluteUrl(`/sectors/${sector.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#page`,
    name: sector.title,
    description: sector.summary,
    url,
    about: { "@type": "Thing", name: sector.title },
    publisher: { "@id": absoluteUrl("/#organization") },
    mainEntity: {
      "@type": "ItemList",
      name: `${sector.title} projects`,
      itemListElement: projects.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.title,
        url: absoluteUrl(`/work/${p.slug}`),
      })),
    },
  };
}
