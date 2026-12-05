export const SITE = {
  name: "GARTS Africa",
  shortName: "GARTS",
  expansion: "GeoAnalytics Research & Technology Solutions",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://gartsafrica.com").replace(/\/$/, ""),
  tagline: "Turning knowledge into action.",
  description:
    "GARTS Africa brings together research, data intelligence and technology to help organisations understand complex challenges, build effective systems and deliver meaningful results across Eastern Africa and the Horn of Africa.",
  locale: "en_GB",
} as const;

/** One label per intent, used everywhere on the site. */
export const CTA = {
  conversation: { label: "Start a conversation", href: "/contact" },
  project: { label: "Discuss a project", href: "/contact?intent=project" },
  proposal: { label: "Request a proposal", href: "/contact?intent=proposal" },
  demo: { label: "Request a demo", href: "/contact?intent=demo" },
  partner: { label: "Partner with us", href: "/contact?intent=partner" },
  capabilities: { label: "Explore our capabilities", href: "/what-we-do" },
  work: { label: "See our work", href: "/work" },
} as const;

export type EnquiryIntent = "project" | "proposal" | "demo" | "partner" | "careers" | "general";

export const ENQUIRY_INTENTS: { value: EnquiryIntent; label: string; hint: string }[] = [
  { value: "project", label: "Discuss a project", hint: "Research, evaluation, GIS, data systems or energy work you are planning." },
  { value: "proposal", label: "Request a proposal", hint: "You have terms of reference or a defined scope and need a costed proposal." },
  { value: "demo", label: "Request a demo", hint: "See DIMES IDMS, Msafiri, GeoPortal or another GARTS platform in action." },
  { value: "partner", label: "Partner with us", hint: "Consortia, research partnerships, implementation and technology partnerships." },
  { value: "careers", label: "Join the team", hint: "Consultants, research assistants and systems developers." },
  { value: "general", label: "Something else", hint: "Any other question for the team." },
];

export const ABOUT_NAV = [
  { href: "/about", label: "Who we are", summary: "A multidisciplinary research, intelligence and technology organisation." },
  { href: "/about/approach", label: "Our approach", summary: "How we move from understanding a challenge to measurable results." },
  { href: "/about/team", label: "Team & experts", summary: "The people and disciplines behind the work." },
  { href: "/careers", label: "Careers & opportunities", summary: "Consulting, research and systems roles." },
] as const;

export function absoluteUrl(path = "/") {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
