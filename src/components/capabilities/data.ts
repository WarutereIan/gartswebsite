import {
  getCapabilities,
  getCapability,
  getInsights,
  getOrganisation,
  getProject,
  getProjectsByCapability,
  getProjectsByUrls,
  getSolution,
  resolveImage,
  type Capability,
  type CapabilitySlug,
  type Insight,
  type Project,
  type ResolvedImage,
  type Solution,
} from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

/**
 * Related projects for a capability: the curated legacy URLs first, then
 * every other project tagged with the capability, de-duplicated. Within each
 * group, projects with imagery and fuller case studies lead. Curated entries
 * always outrank tagged-only ones so the most relevant work is never pushed
 * out by a better-photographed but less relevant project.
 */
export function getCapabilityProjects(capability: Capability, limit = 6): Project[] {
  // Keep the curated list in the order the capability lists it.
  const norm = (u: string) => u.replace(/^https?:\/\/[^/]+/, "").replace(/\/+$/, "");
  const order = capability.relatedProjectUrls.map(norm);
  const at = (p: Project) => {
    const i = p.sourceUrl ? order.indexOf(norm(p.sourceUrl)) : -1;
    return i < 0 ? order.length : i;
  };
  const curated = getProjectsByUrls(capability.relatedProjectUrls).sort((a, b) => at(a) - at(b));
  const curatedSlugs = new Set(curated.map((p) => p.slug));
  const tagged = getProjectsByCapability(capability.slug).filter((p) => !curatedSlugs.has(p.slug));
  const strength = { full: 0, partial: 1, thin: 2 } as const;
  const rank = (list: Project[]) =>
    list
      .map((p, i) => ({ p, i, img: resolveImage(p.images[0]) ? 0 : 1, s: strength[p.caseStudyStrength ?? "partial"] }))
      .sort((a, b) => a.img - b.img || a.s - b.s || a.i - b.i)
      .map((x) => x.p);
  return [...rank(curated), ...rank(tagged)].slice(0, limit);
}

/** Maps and dashboards published from this capability's work, newest first. */
export function getCapabilityInsights(capability: Capability, limit = 4): Insight[] {
  return getInsights()
    .filter((i) => i.capabilities?.includes(capability.slug))
    .slice(0, limit);
}

/** Schema.org Service for one capability, provided by the site-wide Organization. */
export function serviceJsonLd(capability: Capability) {
  const org = getOrganisation();
  const url = absoluteUrl(`/what-we-do/${capability.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: capability.title,
    serviceType: capability.title,
    description: capability.summary,
    url,
    provider: { "@id": absoluteUrl("/#organization") },
    areaServed: org.countries.map((c) => ({ "@type": "Country", name: c })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${capability.title} services`,
      itemListElement: capability.services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.body },
      })),
    },
  };
}

/** ItemList of the capability Services, for the overview page. */
export function capabilitiesItemListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "GARTS Africa capabilities",
    itemListElement: getCapabilities().map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(`/what-we-do/${c.slug}`),
      name: c.title,
    })),
  };
}

/* Worked examples ------------------------------------------------------------
   Editorial framing of how capabilities and products combine. Every factual
   detail is drawn from content: capability services, solution positioning and
   the project record. References that do not resolve are dropped. */

interface ExampleSpec {
  id: string;
  title: string;
  body: string;
  capabilities: CapabilitySlug[];
  solution: string;
  project?: string;
}

const EXAMPLES: ExampleSpec[] = [
  {
    id: "multi-country-me",
    title: "Multi-country monitoring and evaluation",
    body: "Organisations running several projects across regions and countries need to track indicators, outcomes and spending, while much of the data sits in different collection platforms and archives. We set the M&E framework and SMART indicators, then run the portfolio in DIMES IDMS so every country plans, tracks and reports from a single source of data.",
    capabilities: ["research-advisory", "data-intelligence"],
    solution: "dimes-idms",
    project: "ics-sp-integrated-data-management-system",
  },
  {
    id: "fragmented-data",
    title: "Consolidating fragmented data",
    body: "Programme data spread across spreadsheets, collection platforms and archives means duplicated effort, manual reporting and decisions made after the fact. DIMES BI aggregates data from the systems already in use into real-time KPI, budget and map views.",
    capabilities: ["data-intelligence", "digital-systems"],
    solution: "dimes-bi",
    project: "dimes-bi-analytics-dashboard",
  },
  {
    id: "climate-adaptation",
    title: "Spatial analysis for climate adaptation",
    body: "Adaptation is planned place by place. We analyse temperature and precipitation patterns and quantify climate risk to infrastructure, water resources and ecosystems, then bring spatial data on agriculture, natural resources and infrastructure together in GeoPortal, so activities can be mapped against those conditions and interventions targeted where they are needed.",
    capabilities: ["gis-climate", "research-advisory"],
    solution: "geoportal",
  },
  {
    id: "market-linkages",
    title: "Market linkages for smallholder farmers",
    body: "Farmers in rural and peri-urban areas face limited markets and poor market linkage. OFSP Connect links farmers, traders, buyers, extension and input providers and transporters across the orange-fleshed sweet potato value chain in Kenya, on the web and through WhatsApp.",
    capabilities: ["digital-systems"],
    solution: "ofsp-connect",
    project: "ofsp-hub-marketplace-kenya",
  },
];

export interface WorkedExample {
  id: string;
  title: string;
  body: string;
  capabilities: Capability[];
  solution: Solution | null;
  project: Project | null;
  /** A real screenshot of the product, when one is on record. */
  image: ResolvedImage | null;
}

export function getWorkedExamples(): WorkedExample[] {
  // The capability index on the same page already shows each capability's
  // lead image, so prefer a product screenshot that is not repeated there.
  const shown = new Set(getCapabilities().map((c) => c.images[0]?.file).filter(Boolean));
  return EXAMPLES.map((e) => {
    const solution = getSolution(e.solution) ?? null;
    const shots = solution?.images ?? [];
    const screens = shots.filter((i) => i.kind === "screenshot");
    const pick = screens.find((i) => !shown.has(i.file)) ?? screens[0] ?? shots[0];
    return {
      id: e.id,
      title: e.title,
      body: e.body,
      capabilities: e.capabilities.map((s) => getCapability(s)).filter((c): c is Capability => Boolean(c)),
      solution,
      project: e.project ? (getProject(e.project) ?? null) : null,
      image: resolveImage(pick),
    };
  }).filter((e) => e.capabilities.length > 0 && e.solution);
}
