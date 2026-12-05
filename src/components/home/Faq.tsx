import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCapabilities, getCountryFootprint, getOrganisation, getSolutions } from "@/lib/content";
import { getClientLogos, num } from "@/components/about/data";
import { CTA, ENQUIRY_INTENTS, SITE, absoluteUrl } from "@/lib/site";
import { SectionIntro } from "./SectionIntro";

type FaqItem = { q: string; a: string; link?: { href: string; label: string } };

/** "a, b and c" (or "a, b or c"). */
function list(items: string[], joiner = "and") {
  return items.length > 1 ? `${items.slice(0, -1).join(", ")} ${joiner} ${items.at(-1)}` : (items[0] ?? "");
}

/**
 * Plain-language questions, answered only from facts already in the content
 * and on other pages (sources noted per answer). Names, places, counts and
 * contact details are read from the content files. No question about data
 * ownership, cost or duration: nothing on record answers them.
 * Listed in docs/CONTENT_GAPS.md for client confirmation.
 */
export function getFaqs(): FaqItem[] {
  const org = getOrganisation();
  const city = org.contact.city ?? org.contact.office?.split(",").map((s) => s.trim())[1] ?? "Nairobi";
  const countries = getCountryFootprint().map((c) => c.country);
  const solutions = getSolutions();
  const named = getClientLogos()
    .filter((l) => l.project)
    .slice(0, 4)
    .map((l) => l.name);
  const routes = ENQUIRY_INTENTS.filter((i) => ["project", "proposal", "demo", "partner"].includes(i.value)).map((i) => i.label.toLowerCase());
  const demoHint = ENQUIRY_INTENTS.find((i) => i.value === "demo")?.hint;

  const faqs: (FaqItem | null)[] = [
    {
      // SITE.description, then the capability titles.
      q: "What does GARTS Africa do?",
      a: `${SITE.description} Its work spans ${list(getCapabilities().map((c) => c.title))}.`,
      link: { href: "/what-we-do", label: "What we do" },
    },
    {
      // organisation.json descriptionParagraphs[2]; Enterprise sector summary; client logos named on projects.
      q: "Who does GARTS work with?",
      a: `Governmental and non-governmental organisations and communities, and businesses and the organisations that support them.${
        named.length ? ` Organisations named on projects documented on this site include ${list(named)}.` : ""
      }`,
      link: { href: "#clients", label: "Clients and partners" },
    },
    {
      // Office line, the project record and SITE.description.
      q: "Where does GARTS work?",
      a: `The office is in ${city}. Projects documented on this site took place in ${list(countries)}, and GARTS works across ${
        org.region ?? "Eastern Africa"
      } and the Horn of Africa.`,
      link: { href: "/work", label: "Browse all our work" },
    },
    {
      // data-intelligence service "Integration and sustainability"; DIMES IDMS integration layer.
      q: "Can GARTS work with the systems and data we already have?",
      a: "Yes. GARTS embeds monitoring systems in an organisation's own processes, with APIs linking existing data collection platforms, and DIMES IDMS has an integration layer for third-party APIs and data import and export.",
      link: { href: "/what-we-do/data-intelligence", label: "Data & Information Systems" },
    },
    {
      // research-advisory and digital-systems capabilities; the solutions record.
      q: "Does GARTS build software as well as doing research?",
      a: `Yes. Alongside baselines, evaluations and surveys, GARTS builds custom web and mobile applications, data management systems and dashboards, and has ${num(solutions.length)} digital products of its own, including ${list(solutions.slice(0, 4).map((s) => s.name))}.`,
      link: { href: "/solutions", label: "All solutions" },
    },
    solutions.some((s) => s.slug === "dimes-collect")
      ? {
          // dimes-collect description, verbatim in substance.
          q: "Can data be collected where the internet is slow or missing?",
          a: "Yes. DIMES Collect, GARTS's mobile data collection app, is designed for use in low- and no-connectivity environments and synchronises securely with the DIMES IDMS M&E system.",
          link: { href: "/solutions/dimes-collect", label: "DIMES Collect" },
        }
      : null,
    demoHint
      ? {
          // The demo route's hint in ENQUIRY_INTENTS.
          q: "Can we see a platform before we commit?",
          a: `Yes. ${CTA.demo.label} to ${demoHint.charAt(0).toLowerCase()}${demoHint.slice(1)}`,
          link: { href: CTA.demo.href, label: CTA.demo.label },
        }
      : null,
    {
      // The enquiry routes and the contact record.
      q: "How do we start working with GARTS?",
      a: `${CTA.conversation.label} and choose a route: ${list(routes, "or")}. You can also write to ${org.contact.email} or call ${org.contact.phone}.`,
      link: { href: CTA.conversation.href, label: CTA.conversation.label },
    },
  ];
  return faqs.filter((f): f is FaqItem => f !== null);
}

/**
 * FAQ: centred heading and a native details/summary accordion, which opens
 * and closes without JS and is announced as a disclosure by assistive tech.
 */
export function Faq() {
  const faqs = getFaqs();

  return (
    <section id="faq" aria-labelledby="faq-title" className="ground-paper">
      <div className="mx-auto max-w-site px-gutter py-section">
        <SectionIntro id="faq-title" eyebrow="Questions" title="Questions about working with GARTS" align="center" />

        <div className="mx-auto mt-12 max-w-[52rem] space-y-3 md:mt-14">
          {faqs.map((f) => (
            <details key={f.q} className="home-faq group rounded-md border border-hairline-strong bg-surface">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 rounded-md px-5 py-4 font-semibold leading-snug hover:text-accent-text md:px-6">
                <span>{f.q}</span>
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0 transition-transform duration-200 ease-out-expo group-open:rotate-45 motion-reduce:transition-none">
                  <path d="M8 1.5v13M1.5 8h13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </summary>
              <div className="px-5 pb-6 md:px-6">
                <p className="max-w-measure text-ink-soft">{f.a}</p>
                {f.link ? (
                  <Link href={f.link.href} prefetch={false} className="link-line mt-3 inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text">
                    {f.link.label}
                    <span aria-hidden="true">&nbsp;&rarr;</span>
                  </Link>
                ) : null}
              </div>
            </details>
          ))}
        </div>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "@id": absoluteUrl("/#faq"),
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </section>
  );
}
