/**
 * Content model for the GARTS Africa website.
 *
 * Every page reads content through `src/lib/content/index.ts`. Today the
 * source of truth is the JSON in `/content`; swapping in a headless CMS means
 * re-implementing those loader functions, not touching pages.
 */

export const CAPABILITY_SLUGS = [
  "research-advisory",
  "data-intelligence",
  "gis-climate",
  "digital-systems",
  "energy-solutions",
] as const;
export type CapabilitySlug = (typeof CAPABILITY_SLUGS)[number];

export const SECTOR_SLUGS = [
  "agriculture-food-systems",
  "climate-environment",
  "health-nutrition",
  "governance-humanitarian",
  "education-social-development",
  "enterprise-private-sector",
] as const;
export type SectorSlug = (typeof SECTOR_SLUGS)[number];

export type SolutionSlug = string;

export type ProjectType =
  | "evaluation"
  | "baseline"
  | "survey"
  | "third-party-monitoring"
  | "assessment"
  | "post-distribution-monitoring"
  | "system-development"
  | "digital-product"
  | "mapping"
  | "energy"
  | "research";

export interface ContentImage {
  /** File name inside /public/images (webp). */
  file: string;
  alt: string;
  kind?: "screenshot" | "mobile" | "marketing" | "photo" | "map" | "logo";
}

export interface ResolvedImage extends ContentImage {
  src: string;
  width: number;
  height: number;
}

export interface KeyFact {
  label: string;
  value: string;
}

export interface Project {
  slug: string;
  legacySlug?: string | null;
  sourceUrl?: string | null;
  title: string;
  /** Shorter title for the browser tab and search results, when the title is long. */
  metaTitle?: string;
  summary: string;
  /** Meta description of 160 characters or fewer, when the summary is longer. */
  metaDescription?: string;
  client?: string | null;
  funder?: string | null;
  partners?: string[];
  countries: string[];
  locations?: string[];
  year?: string | null;
  duration?: string | null;
  type: ProjectType;
  sectors: SectorSlug[];
  capabilities: CapabilitySlug[];
  solutions?: SolutionSlug[];
  legacyClusters?: string[];
  challenge: string[];
  approach: string[];
  outcome: string[];
  methods?: string[];
  deliverables?: string[];
  keyFacts?: KeyFact[];
  images: ContentImage[];
  caseStudyStrength?: "full" | "partial" | "thin";
  featured?: boolean;
  featuredCandidate?: boolean;
}

export interface Feature {
  title: string;
  body: string;
}

export interface Solution {
  slug: SolutionSlug;
  name: string;
  productLine?: string | null;
  tagline: string;
  positioning: string;
  /** Meta description of 160 characters or fewer, when the positioning is longer. */
  metaDescription?: string;
  category: string;
  capability: CapabilitySlug;
  sectors: SectorSlug[];
  problem: string;
  description: string[];
  features: Feature[];
  audiences: string[];
  useCases: string[];
  platforms: string[];
  externalUrl?: string | null;
  downloadUrl?: string | null;
  primaryCta: { label: string; kind: "demo" | "visit" | "download" | "enquire" };
  relatedProjects: string[];
  images: ContentImage[];
  sourceUrls?: string[];
  /** Visual personality for the product's own identity within the GARTS system. */
  identity?: { hue: string; ground: "forest" | "midnight" | "paper" };
}

export interface Capability {
  slug: CapabilitySlug;
  title: string;
  shortTitle: string;
  summary: string;
  intro: string[];
  problems: string[];
  services: Feature[];
  deliverables: string[];
  methods: string[];
  relatedSolutions: SolutionSlug[];
  relatedProjectUrls: string[];
  images: ContentImage[];
  sourceUrls?: string[];
}

export interface Sector {
  slug: SectorSlug;
  title: string;
  summary: string;
  intro: string[];
  challenges: string[];
  capabilities: CapabilitySlug[];
  solutions: SolutionSlug[];
  legacyClusters: string[];
  image?: ContentImage | null;
}

export type InsightKind = "map" | "dashboard" | "news" | "report" | "opportunity";

export interface Insight {
  slug: string;
  legacyUrl?: string | null;
  title: string;
  kind: InsightKind;
  date?: string | null;
  summary: string;
  /** Shorter title for the browser tab and search results, when the title is long. */
  metaTitle?: string;
  /** Meta description of 160 characters or fewer, when the summary is longer. */
  metaDescription?: string;
  body: string[];
  relatedProjectUrls?: string[];
  sectors?: SectorSlug[];
  capabilities?: CapabilitySlug[];
  images: ContentImage[];
  embedUrl?: string | null;
}

export interface TeamMember {
  name: string;
  role: string;
  group: "leadership" | "senior-consultants" | "technical-specialists" | "associates";
  bio?: string;
  credentials?: string[];
  image?: ContentImage | null;
  linkedin?: string | null;
}

export interface Client {
  name: string;
  logo: string;
  confidence?: "high" | "low";
  role?: string | null;
  /** Legacy project URLs that name this organisation. */
  projectEvidence?: string[];
  /** Editorial notes; never rendered. */
  notes?: string;
}

export interface Organisation {
  name: string;
  legalName?: string;
  expansion?: string;
  fullName?: string;
  region?: string;
  tagline: string;
  description: string;
  descriptionParagraphs?: string[];
  contact: {
    email: string;
    phone: string;
    phoneE164?: string;
    whatsapp: string;
    postal: string;
    city?: string;
    office?: string;
    openingHours?: { days: string; hours: string }[];
  };
  socials: Record<string, string>;
  stats: { label: string; value: string; source?: string }[];
  countries: string[];
  clients: Client[];
  careers: { title: string; body: string; cta?: string }[];
  careersHowToApply?: {
    summary?: string;
    eligibility?: string;
    instructions?: string;
    email?: string;
    deadline?: string;
    responsePromise?: string;
  };
}
