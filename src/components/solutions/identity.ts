import { CTA } from "@/lib/site";
import { absoluteUrl } from "@/lib/site";
import { assertGroundHexMatchesCss } from "@/components/solutions/groundCheck";
import { getSolutionsBySlugs, resolveImage, resolveImages, type ContentImage, type ResolvedImage, type Solution } from "@/lib/content";

/* families ------------------------------------------------------------------ */

export type FamilyId = "dimes" | "marketplaces" | "operations" | "spatial-learning";

export const FAMILIES: { id: FamilyId; title: string; slugs: string[] }[] = [
  { id: "dimes", title: "The DIMES suite", slugs: ["dimes-idms", "dimes-collect", "dimes-bi"] },
  { id: "marketplaces", title: "Digital marketplaces", slugs: ["jirani", "ofsp-connect"] },
  { id: "operations", title: "Operations and business data", slugs: ["msafiri", "idmis"] },
  { id: "spatial-learning", title: "Spatial data and learning", slugs: ["geoportal", "elms"] },
];

export const DIMES_SLUGS = FAMILIES[0].slugs;

export function familyOf(slug: string) {
  return FAMILIES.find((f) => f.slugs.includes(slug));
}

export function familySolutions(id: FamilyId): Solution[] {
  return getSolutionsBySlugs(FAMILIES.find((f) => f.id === id)?.slugs);
}

/* colour -------------------------------------------------------------------- */

export type Ground = "forest" | "midnight" | "paper";

/** Ground canvases for the contrast maths. Must equal --g-paper, --g-paper-2, --g-forest and --g-midnight in globals.css (checked by groundCheck.ts). */
export const GROUND_HEX: Record<Ground | "sunken", string> = {
  forest: "#123628",
  midnight: "#0d1c2e",
  paper: "#f5f3ec",
  sunken: "#ebe8dd",
};

const INK = "#13201a";

// Fails dev and `next build` if these copies drift from the palette in globals.css.
assertGroundHexMatchesCss({ ...GROUND_HEX, ink: INK });

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function toHex([r, g, b]: [number, number, number]) {
  return "#" + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
}

function luminance(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function mix(a: string, b: string, t: number) {
  const A = rgb(a);
  const B = rgb(b);
  return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}

/**
 * The product hue, nudged (lighter on dark grounds, deeper on paper) until it
 * clears 4.5:1 against the given ground. Same hue family, two lightnesses:
 * the one exception taste.md allows for pages that cut between grounds.
 */
export function hueOn(hue: string, ground: keyof typeof GROUND_HEX, min = 4.6) {
  const bg = GROUND_HEX[ground];
  const towards = luminance(bg) < 0.2 ? "#ffffff" : INK;
  let out = hue;
  for (let t = 0.05; contrast(out, bg) < min && t <= 1; t += 0.05) out = mix(hue, towards, t);
  return out;
}

export function identityOf(s: Solution): { hue: string; ground: Ground } {
  return s.identity ?? { hue: "#f0a530", ground: "forest" };
}

/** Inline CSS variables for a section: --hue tuned to that section's ground. */
export function hueVars(s: Solution, ground: keyof typeof GROUND_HEX): React.CSSProperties {
  const { hue } = identityOf(s);
  return { ["--hue" as string]: hueOn(hue, ground), ["--hue-ink" as string]: GROUND_HEX[ground] } as React.CSSProperties;
}

/* images -------------------------------------------------------------------- */

const isLogo = (i: ContentImage) => /\blogo\b|wordmark|app icon/i.test(i.alt);

export function productScreens(s: Solution): ResolvedImage[] {
  return resolveImages(s.images.filter((i) => i.kind === "screenshot" || i.kind === "mobile"));
}

/** The focal image for the product hero: a real screen when there is one, else a real photo. */
export function heroImage(s: Solution): ResolvedImage | null {
  const screens = productScreens(s);
  if (screens.length) return screens[0];
  return resolveImage(s.images.find((i) => !isLogo(i)) ?? null);
}

/** Non-logo marketing photography that is not already the hero. */
export function supportingPhotos(s: Solution): ResolvedImage[] {
  const hero = heroImage(s);
  return resolveImages(s.images.filter((i) => i.kind === "marketing" && !isLogo(i))).filter((i) => i.file !== hero?.file);
}

/** Logos, product graphics, flyers: designed artwork rather than a photograph. */
const isGraphic = (i: ContentImage) => isLogo(i) || /\b(graphic|flyer|poster|banner)\b/i.test(i.alt);

/**
 * A stand-in photograph (stock or staged), not a product screen or the product's own artwork.
 * Site rule: a photograph stands in only where there is no product screen, and it says so.
 * Wherever one renders beside real screens, caption it 'Illustrative image', or use a neutral
 * tile where the thumbnail is too small for a caption.
 */
export function isIllustrative(img: ContentImage | null | undefined): boolean {
  if (!img) return false;
  if (img.kind === "screenshot" || img.kind === "mobile" || img.kind === "map" || img.kind === "logo") return false;
  return !isGraphic(img);
}

export const isPhone = (img: ResolvedImage) => img.kind === "mobile" || img.height > img.width * 1.3;
export const isScreenImage = (img: ResolvedImage) => img.kind === "screenshot" || img.kind === "mobile";

/* conversion journey -------------------------------------------------------- */

export type ProductAction = { label: string; href: string; external?: boolean; download?: boolean; kind: "visit" | "download" | "demo" };

export function demoHref(s: Solution) {
  return `/contact?${new URLSearchParams({ intent: "demo", solution: s.slug })}`;
}

export function productActions(s: Solution): { primary: ProductAction; secondary: ProductAction | null } {
  const demo: ProductAction = { label: CTA.demo.label, href: demoHref(s), kind: "demo" };
  const visit: ProductAction | null = s.externalUrl ? { label: "Visit platform", href: s.externalUrl, external: true, kind: "visit" } : null;
  const download: ProductAction | null = s.downloadUrl ? { label: "Download app", href: s.downloadUrl, download: true, kind: "download" } : null;

  let primary: ProductAction = demo;
  if (s.primaryCta.kind === "visit" && visit) primary = visit;
  else if (s.primaryCta.kind === "download" && download) primary = download;

  // Request a demo is always offered. When it is already the primary action,
  // the live platform (if any) becomes the second route.
  const secondary = primary.kind === "demo" ? visit ?? download : demo;
  return { primary, secondary };
}

export function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function availabilityText(s: Solution) {
  if (s.externalUrl && s.downloadUrl) return `Live at ${hostOf(s.externalUrl)}, Android app download`;
  if (s.externalUrl) return `Live at ${hostOf(s.externalUrl)}`;
  if (s.downloadUrl) return "Android app, direct APK download";
  return "Demo on request";
}

/* structured data ----------------------------------------------------------- */

export function softwareJsonLd(s: Solution) {
  const img = heroImage(s);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: s.name,
    description: s.positioning,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: s.category,
    operatingSystem: s.platforms.join(", "),
    ...(s.externalUrl ? { url: s.externalUrl } : {}),
    // A site-relative file (for example /downloads/DIMES-Collect.apk) becomes absolute for crawlers.
    ...(s.downloadUrl ? { downloadUrl: s.downloadUrl.startsWith("/") ? absoluteUrl(s.downloadUrl) : s.downloadUrl } : {}),
    ...(img ? { image: absoluteUrl(img.src), screenshot: productScreens(s).map((i) => absoluteUrl(i.src)) } : {}),
    mainEntityOfPage: absoluteUrl(`/solutions/${s.slug}`),
    publisher: { "@type": "Organization", "@id": absoluteUrl("/#organization"), name: "GARTS Africa" },
  };
}
