import {
  getCapabilities,
  getCapability,
  getOrganisation,
  getProject,
  getProjects,
  getProjectsByUrls,
  PROJECT_TYPE_LABEL,
  resolveImage,
  type CapabilitySlug,
  type Client,
  type Organisation,
  type Project,
  type ResolvedImage,
} from "@/lib/content";

/**
 * Fields that organisation.json carries beyond the typed Organisation model.
 * Read through getOrganisation() and treated as optional, so the pages keep
 * working if a CMS drops them.
 */
export type ClientRecord = Client & { role?: string | null; projectEvidence?: string[]; notes?: string };
export type HowToApply = {
  summary?: string;
  eligibility?: string;
  instructions?: string;
  email?: string;
  deadline?: string;
  responsePromise?: string;
  sourceUrl?: string;
  modified?: string;
};
export type OrganisationRecord = Omit<Organisation, "clients"> & {
  fullName?: string;
  descriptionParagraphs?: string[];
  region?: string;
  clients: ClientRecord[];
  careersHowToApply?: HowToApply;
  contact: Organisation["contact"] & { office?: string };
};

export function getOrganisationRecord(): OrganisationRecord {
  return getOrganisation() as unknown as OrganisationRecord;
}

/* -------------------------------------------------------------------------- */
/* Clients and partners                                                        */
/* -------------------------------------------------------------------------- */

export type ClientLogo = { name: string; img: ResolvedImage; project?: Project; role?: string | null };

/**
 * High-confidence logos only. A record whose own notes ask for confirmation
 * before it is shown is held back, and a logo links to the first project in
 * the record that names the organisation.
 */
export function getClientLogos(): ClientLogo[] {
  return getOrganisationRecord()
    .clients.filter((c) => c.confidence === "high" && !/confirm with garts before showing/i.test(c.notes ?? ""))
    .map((c): ClientLogo | null => {
      const img = resolveImage({ file: c.logo, alt: c.name, kind: "logo" });
      const project: Project | undefined = getProjectsByUrls(c.projectEvidence)[0];
      return img ? { name: c.name, img, project, role: c.role ?? null } : null;
    })
    .filter((c): c is ClientLogo => c !== null);
}

/* -------------------------------------------------------------------------- */
/* Imagery                                                                     */
/* -------------------------------------------------------------------------- */

/** A real image from a real project, with the project for the caption link. */
export function projectImage(slug: string, filePrefix: string): { image: ResolvedImage; project: Project } | null {
  const project = getProject(slug);
  const image = resolveImage(project?.images.find((i) => i.file.startsWith(filePrefix)));
  return project && image ? { image, project } : null;
}

/* -------------------------------------------------------------------------- */
/* Approach: five stages                                                       */
/* -------------------------------------------------------------------------- */

export type Strand = "research" | "data" | "gis" | "digital";

export const STRANDS: { key: Strand; label: string; href: string; capability: CapabilitySlug }[] = [
  { key: "research", label: "Research and evaluation", href: "/what-we-do/research-advisory", capability: "research-advisory" },
  { key: "data", label: "Data systems", href: "/what-we-do/data-intelligence", capability: "data-intelligence" },
  { key: "gis", label: "GIS and spatial analysis", href: "/what-we-do/gis-climate", capability: "gis-climate" },
  { key: "digital", label: "Digital products", href: "/what-we-do/digital-systems", capability: "digital-systems" },
];

/**
 * The five stages and their one-line descriptions come from the redesign
 * strategy (the same lines as the home page approach plate). The four strands
 * under each stage describe how the stage is run, not results achieved; the
 * methods named are those listed in the capability records.
 */
export const STAGES: { title: string; body: string; strands: Record<Strand, string> }[] = [
  {
    title: "Understand",
    body: "Start from the decision to be made, the people it affects and what is already known.",
    strands: {
      research:
        "Read the terms of reference, the results framework and earlier reports, then agree the evaluation questions with the client before choosing a method.",
      data: "Map who collects what, who needs which indicator and how data moves today, through a needs assessment and conversations with the people involved.",
      gis: "Pin down the spatial question: which places, at what scale, and which decision the map or analysis has to inform.",
      digital:
        "Talk to the people who will use the product and note the limits they work within, from connectivity and devices to cost.",
    },
  },
  {
    title: "Investigate",
    body: "Gather evidence in the field and from data, maps and existing systems.",
    strands: {
      research:
        "Mixed methods: household and school surveys, key informant interviews and focus group discussions, collected on mobile tools such as KoboToolbox and reviewed by supervisors as questionnaires come in.",
      data: "Review the tools, spreadsheets and collection platforms already in use, check data quality, and define SMART indicators with the programme team.",
      gis: "Assemble satellite imagery, GPS field points and existing layers, and check what the data says against what is seen on the ground.",
      digital:
        "Study the workflows the product has to carry, the systems it must connect to and the channels people already use, from mobile apps to USSD and SMS.",
    },
  },
  {
    title: "Design",
    body: "Shape the study, system or platform around what the evidence shows.",
    strands: {
      research:
        "Design sampling, tools and the analysis plan together, with informed consent in local languages and Do No Harm built in from the start.",
      data: "Design indicators, results chains and dashboards with the people who will read them, and specify access control, encryption and audit trails up front.",
      gis: "Choose the analysis that answers the question, such as NDVI, catchment and hotspot analysis or multi-criteria site selection, and plan how results will be read.",
      digital:
        "Design interfaces and architecture for the devices and connections users actually have, for example offline-capable progressive web apps.",
    },
  },
  {
    title: "Implement",
    body: "Deliver and deploy it with the client team, and support it in use.",
    strands: {
      research:
        "Train enumerators on the method and tools, supervise fieldwork with regular debriefs, and share a draft report for client review before the final.",
      data: "Build and deploy the system, connect it to existing data collection platforms, and train staff with user manuals and technical support after launch.",
      gis: "Deliver maps, geodatabases and dashboards in the form people will use, from programme area maps to interactive online maps.",
      digital:
        "Release in stages, integrate payment gateways and other services where needed, and host on cloud platforms such as AWS, Google Cloud or Azure.",
    },
  },
  {
    title: "Learn and improve",
    body: "Measure what changed and feed the lessons into the next decision.",
    strands: {
      research:
        "Write recommendations that can be acted on, so that later rounds (mid-term, final, endline) can be read against the baseline.",
      data: "Keep dashboards and data quality checks running, and use feedback and complaints mechanisms to hear from the people a programme serves.",
      gis: "Use repeat imagery and updated layers to show change over time, so the next season or phase starts from current evidence.",
      digital: "Let usage and feedback shape the next release, so the product keeps pace with the people who rely on it.",
    },
  },
];

/**
 * The quality assurance practices in the research capability record
 * (fieldwork quality control, operational risk, ethics). Read as an optional
 * extra field, so the approach page simply omits them if the record drops it.
 */
export function getQualityPractices(): { title: string; body: string }[] {
  const cap = getCapability("research-advisory") as unknown as { qualityAssurance?: { title?: string; body?: string }[] } | undefined;
  return (cap?.qualityAssurance ?? []).filter((q): q is { title: string; body: string } => Boolean(q.title && q.body));
}

/* -------------------------------------------------------------------------- */
/* Team: disciplines behind the work (used while no profiles are published)    */
/* -------------------------------------------------------------------------- */

export type Discipline = {
  slug: CapabilitySlug;
  title: string;
  summary: string;
  methods: string[];
  types: { label: string; count: number }[];
  projectCount: number;
};

/** Capabilities with their methods and the project types on record for each. */
export function getDisciplines(): Discipline[] {
  const projects = getProjects();
  return getCapabilities().map((c) => {
    const mine = projects.filter((p) => p.capabilities.includes(c.slug));
    const counts = new Map<string, number>();
    for (const p of mine) counts.set(PROJECT_TYPE_LABEL[p.type], (counts.get(PROJECT_TYPE_LABEL[p.type]) ?? 0) + 1);
    return {
      slug: c.slug,
      title: c.title,
      summary: c.summary,
      methods: c.methods,
      types: [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
      projectCount: mine.length,
    };
  });
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** "five projects", "33 projects": numbers below ten spelled out, as in running text. */
export const num = (n: number) => WORDS[n] ?? String(n);
export const plural = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`;

/** Capitalise the first letter, for a counted phrase that opens a sentence. */
export const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
