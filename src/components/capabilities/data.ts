import {
  getCapabilities,
  getCapability,
  getOrganisation,
  getProject,
  getProjectsByCapability,
  getProjectsByUrls,
  getSolution,
  resolveImage,
  type Capability,
  type CapabilitySlug,
  type Project,
  type Solution,
} from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

/**
 * Related projects for a capability: the curated legacy URLs first, merged
 * with every project tagged with the capability, de-duplicated. Projects with
 * imagery and fuller case studies lead so the grid reads as an atlas, not a
 * wall of placeholders.
 */
export function getCapabilityProjects(capability: Capability, limit = 6): Project[] {
  const seen = new Set<string>();
  const merged: Project[] = [];
  for (const p of [...getProjectsByUrls(capability.relatedProjectUrls), ...getProjectsByCapability(capability.slug)]) {
    if (seen.has(p.slug)) continue;
    seen.add(p.slug);
    merged.push(p);
  }
  const strength = { full: 0, partial: 1, thin: 2 } as const;
  return merged
    .map((p, i) => ({ p, i, img: resolveImage(p.images[0]) ? 0 : 1, s: strength[p.caseStudyStrength ?? "partial"] }))
    .sort((a, b) => a.img - b.img || a.s - b.s || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.p);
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
    body: "When one programme runs in several countries, each team tends to collect and report in its own way. We set the M&E framework and SMART indicators, then run the programme in DIMES IDMS so every country plans, tracks and reports from a single source of data.",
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
    body: "Adaptation is planned place by place. We analyse temperature and precipitation patterns and quantify climate risk to infrastructure, water resources and ecosystems, then bring those layers together with programme data in GeoPortal so interventions can be targeted where they matter.",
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
}

export function getWorkedExamples(): WorkedExample[] {
  return EXAMPLES.map((e) => ({
    id: e.id,
    title: e.title,
    body: e.body,
    capabilities: e.capabilities.map((s) => getCapability(s)).filter((c): c is Capability => Boolean(c)),
    solution: getSolution(e.solution) ?? null,
    project: e.project ? (getProject(e.project) ?? null) : null,
  })).filter((e) => e.capabilities.length > 0 && e.solution);
}
