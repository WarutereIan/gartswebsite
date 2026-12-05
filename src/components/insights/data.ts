import clsx from "clsx";
import {
  capabilityTitle,
  getInsights,
  resolveImage,
  resolveImages,
  sectorTitle,
  type Insight,
  type InsightKind,
} from "@/lib/content";
import { SITE, absoluteUrl } from "@/lib/site";
import { siteContentWidth, titleSize } from "@/components/ui/titleSize";

/* labels -------------------------------------------------------------------- */

export const KIND_LABEL: Record<InsightKind, string> = {
  map: "Map",
  dashboard: "Dashboard",
  news: "News",
  report: "Report",
  opportunity: "Opportunity",
};

export const KIND_PLURAL: Record<InsightKind, string> = {
  map: "Maps",
  dashboard: "Dashboards",
  news: "News",
  report: "Reports",
  opportunity: "Opportunities",
};

/** Order of the kind filter. Only kinds that occur in the record are shown. */
export const KIND_ORDER: InsightKind[] = ["map", "dashboard", "report", "news", "opportunity"];

/**
 * Live embeds that no longer load. The salary dashboard's embed URL returned
 * HTTP 404 when checked on 4 December 2026, so the page shows the static image
 * only instead of framing a "page not found" screen. Remove an entry once the
 * page is back (or set `embedUrl` to null in content/insights.json).
 */
const UNAVAILABLE_EMBEDS = new Set(["https://gartsafrica.com/salary_nairobi/"]);

/** The embed URL to show, or null when there is none or it is known to be down. */
export function liveEmbedUrl(insight: Pick<Insight, "embedUrl">): string | null {
  return insight.embedUrl && !UNAVAILABLE_EMBEDS.has(insight.embedUrl) ? insight.embedUrl : null;
}

/** Sectors the published insights cover, with counts, most covered first. */
/** The strands the Insights section exists to carry (strategy section 7). Purpose, not inventory. */
export const INSIGHT_STRANDS = [
  "Research publications",
  "Evaluation summaries",
  "Policy briefs",
  "GIS and climate intelligence",
  "Data and technology insights",
  "Field stories",
] as const;

export function sectorCoverage(insights: Insight[]) {
  const counts = new Map<string, number>();
  for (const i of insights) for (const s of i.sectors ?? []) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || sectorTitle(a[0]).localeCompare(sectorTitle(b[0])))
    .map(([slug, count]) => ({ slug, title: sectorTitle(slug), count }));
}

export function fmtDate(iso: string, month: "long" | "short" = "long") {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
}

/** Deterministic small number from a slug, for seeded contour plates. */
export function slugSeed(slug: string) {
  let h = 11;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return (h % 89) + 1;
}

/**
 * Hero headline size: the largest step that keeps the title to two lines in the hero's first
 * column (1.7fr of the lg grid, beside the facts; the full width below lg). The two large steps
 * are also capped at 24ch, which only binds between md and lg; long titles use the whole column.
 */
export function insightTitleSize(title: string) {
  const column = (vw: number) => {
    const content = siteContentWidth(vw);
    if (vw < 1024) return content;
    const gap = Math.min(Math.max(2.5 * 16, 0.06 * vw), 6 * 16);
    return ((content - gap) * 1.7) / 2.7;
  };
  const t = titleSize(title, { width: column, steps: ["xl", "lg", "md", "sm"], capCh: { xl: 24, lg: 24 } });
  return clsx(t.className, (t.step === "xl" || t.step === "lg") && "max-w-[24ch]");
}

/* index items (plain, serialisable props for the client index) -------------- */

export interface InsightItem {
  slug: string;
  title: string;
  summary: string;
  kind: InsightKind;
  kindLabel: string;
  date: string | null;
  dateLabel: string | null;
  dateShort: string | null;
  year: string | null;
  image: { src: string; alt: string; width: number; height: number } | null;
  interactive: boolean;
  seed: number;
}

export function toInsightItem(i: Insight): InsightItem {
  const img = resolveImage(i.images[0]);
  return {
    slug: i.slug,
    title: i.title,
    summary: i.summary,
    kind: i.kind,
    kindLabel: KIND_LABEL[i.kind],
    date: i.date ?? null,
    dateLabel: i.date ? fmtDate(i.date) : null,
    dateShort: i.date ? fmtDate(i.date, "short") : null,
    year: i.date ? i.date.slice(0, 4) : null,
    image: img ? { src: img.src, alt: img.alt, width: img.width, height: img.height } : null,
    interactive: Boolean(liveEmbedUrl(i)),
    seed: slugSeed(i.slug),
  };
}

export interface KindOption {
  value: InsightKind;
  label: string;
  singular: string;
  count: number;
}

export function buildKindOptions(insights: Insight[]): KindOption[] {
  return KIND_ORDER.map((k) => ({ value: k, label: KIND_PLURAL[k], singular: KIND_LABEL[k], count: insights.filter((i) => i.kind === k).length })).filter(
    (o) => o.count > 0,
  );
}

/* related ------------------------------------------------------------------- */

/** Other insights that share sectors, capabilities or kind, newest first among equals. */
export function getRelatedInsights(insight: Insight, limit = 3): Insight[] {
  const score = (o: Insight) =>
    (o.sectors ?? []).filter((s) => insight.sectors?.includes(s)).length * 2 +
    (o.capabilities ?? []).filter((c) => insight.capabilities?.includes(c)).length +
    (o.kind === insight.kind ? 1 : 0) +
    // The same interactive map published twice is not "more" to read.
    (liveEmbedUrl(insight) && o.embedUrl === insight.embedUrl ? -10 : 0);
  return getInsights()
    .filter((o) => o.slug !== insight.slug)
    .map((o) => ({ o, s: score(o) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || (b.o.date ?? "").localeCompare(a.o.date ?? ""))
    .slice(0, limit)
    .map((x) => x.o);
}

/* JSON-LD -------------------------------------------------------------------- */

export function insightJsonLd(insight: Insight) {
  const url = absoluteUrl(`/insights/${insight.slug}`);
  const images = resolveImages(insight.images);
  const about = [
    ...(insight.sectors ?? []).map((s) => ({ "@type": "Thing", name: sectorTitle(s) })),
    ...(insight.capabilities ?? []).map((c) => ({ "@type": "Thing", name: capabilityTitle(c) })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: insight.title,
    description: insight.summary,
    url,
    mainEntityOfPage: url,
    inLanguage: "en-GB",
    articleSection: KIND_PLURAL[insight.kind],
    ...(insight.date ? { datePublished: insight.date } : {}),
    ...(images.length ? { image: images.map((img) => absoluteUrl(img.src)) } : {}),
    ...(about.length ? { about } : {}),
    articleBody: insight.body.join("\n\n"),
    author: { "@type": "Organization", "@id": absoluteUrl("/#organization"), name: SITE.name },
    publisher: { "@type": "Organization", "@id": absoluteUrl("/#organization"), name: SITE.name },
  };
}

export function insightsCollectionJsonLd(insights: Insight[]) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl("/insights#collection"),
    name: "Insights",
    url: absoluteUrl("/insights"),
    inLanguage: "en-GB",
    publisher: { "@type": "Organization", "@id": absoluteUrl("/#organization"), name: SITE.name },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: insights.length,
      itemListElement: insights.map((i, n) => ({
        "@type": "ListItem",
        position: n + 1,
        url: absoluteUrl(`/insights/${i.slug}`),
        name: i.title,
      })),
    },
  };
}
