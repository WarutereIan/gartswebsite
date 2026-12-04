import type { Metadata } from "next";
import { SITE } from "./site";

type OpenGraph = NonNullable<Metadata["openGraph"]>;
export type ShareImage = { url: string; width?: number; height?: number; alt?: string };

export const TWITTER_SITE = "@gartsafrica";

/** The site card from src/app/opengraph-image.tsx, used when a page has no image of its own. */
const SITE_CARD: ShareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: "GARTS Africa: turning knowledge into action" };

/**
 * Page openGraph with the site defaults filled in. Next replaces the root
 * layout's openGraph object wholesale, so every page has to restate siteName,
 * locale, type and the fallback card. Anything the page passes wins.
 */
export function og(o: OpenGraph): OpenGraph {
  return { siteName: SITE.name, locale: SITE.locale, type: "website", images: [SITE_CARD], ...o } as OpenGraph;
}

/**
 * openGraph plus, when the page has its own image, a matching twitter card so
 * X shows the same picture as everyone else. Without an image the root
 * twitter card (src/app/twitter-image.tsx) still applies.
 */
export function share(o: OpenGraph, image?: ShareImage | null): Pick<Metadata, "openGraph" | "twitter"> {
  if (!image) return { openGraph: og(o) };
  return {
    openGraph: og({ ...o, images: [image] } as OpenGraph),
    twitter: { card: "summary_large_image", site: TWITTER_SITE, title: o.title, description: o.description, images: [image] },
  };
}

const TRAILING_WORDS = /\s+(?:and|or|but|the|a|an|of|in|on|at|to|for|with|by|from|across|into|that|which|its|their)$/i;

/**
 * Shortens text for a meta description: whole sentences when they fit,
 * otherwise a cut at a word boundary. No ellipsis or dash is added.
 */
export function clip(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const sentences = t.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [];
  let out = "";
  for (const s of sentences) {
    const next = (out + s).trim();
    if (next.length > max) break;
    out = next + " ";
  }
  out = out.trim();
  if (out.length >= 70) return out;
  let cut = t.slice(0, max);
  cut = cut.slice(0, cut.lastIndexOf(" "));
  cut = cut.replace(/[\s,;:(]+$/, "");
  while (TRAILING_WORDS.test(cut)) cut = cut.replace(TRAILING_WORDS, "").replace(/[\s,;:(]+$/, "");
  return `${cut.replace(/[.!?]+$/, "")}.`;
}
