import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { getOrganisation, getSolutions, type Organisation } from "@/lib/content";
import { CTA, ENQUIRY_INTENTS, SITE, absoluteUrl, type EnquiryIntent } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { EnquiryForm, type DirectContact } from "@/components/contact/EnquiryForm";
import { ContactAside, type ContactDetails } from "@/components/contact/ContactAside";
import { PlatformList } from "@/components/contact/PlatformList";
import { StatusNotice, parseStatus } from "@/components/contact/StatusNotice";
import { errorsFromKeys } from "@/lib/enquiry/schema";

type Search = Promise<Record<string, string | string[] | undefined>>;

const description =
  "Contact GARTS Africa about a project, a proposal, a platform demo, a partnership or a role. Choose a route and your enquiry reaches the right people in Nairobi.";

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: CTA.conversation.label,
    description,
    // A noindex result page should not also point a canonical at the indexable form.
    alternates: first(sp.status) ? undefined : { canonical: "/contact" },
    openGraph: og({ title: `${CTA.conversation.label} | ${SITE.name}`, description, url: "/contact" }),
    // Result pages of the no-JS form path are not worth indexing.
    robots: first(sp.status) ? { index: false, follow: true } : undefined,
  };
}

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

/** Free-text context from ?topic=: printable characters only, short. */
function cleanTopic(v: string | undefined) {
  if (!v) return "";
  const printable = [...v].filter((ch) => ch.charCodeAt(0) > 31 && ch.charCodeAt(0) !== 127 && ch !== "<" && ch !== ">").join("");
  return printable.replace(/\s+/g, " ").trim().slice(0, 80);
}

/** Extra contact fields present in the organisation record but not (yet) in its type. */
type ContactRecord = Organisation["contact"] & {
  office?: string;
  phoneE164?: string;
  openingHours?: { days: string; hours: string }[];
};

export default async function ContactPage({ searchParams }: { searchParams: Search }) {
  const sp = await searchParams;
  const org = getOrganisation();
  const c = org.contact as ContactRecord;
  const solutions = getSolutions();

  const solution = solutions.find((s) => s.slug === first(sp.solution)) ?? null;
  const intentParam = first(sp.intent);
  const intent: EnquiryIntent =
    ENQUIRY_INTENTS.find((i) => i.value === intentParam)?.value ?? (solution ? "demo" : "general");
  const topic = cleanTopic(first(sp.topic));
  const status = parseStatus(first(sp.status));
  // The no-JS path returns the keys of the fields that failed validation.
  const initialErrors = status === "invalid" ? errorsFromKeys(first(sp.invalid)) : undefined;

  const direct: DirectContact = {
    email: c.email,
    phone: c.phone,
    phoneHref: c.phoneE164 || c.phone.replace(/[^\d+]/g, ""),
    whatsapp: c.whatsapp || null,
  };
  const details: ContactDetails = { ...direct, postal: c.postal, office: c.office, hours: c.openingHours };
  const demoExamples = solutions.filter((s) => s.primaryCta.kind === "demo").slice(0, 3).map((s) => s.name);

  return (
    <>
      <PageHero
        title={CTA.conversation.label}
        lede="Choose a route, tell us what you are working on, and your message reaches the people who do that work."
        crumbs={[{ name: "Contact", path: "/contact" }]}
        seed={19}
      >
        {status ? (
          <StatusNotice status={status} contact={direct} />
        ) : (
          <p className="mt-8 text-[0.95rem] text-ink-soft">
            Prefer to write directly?{" "}
            <a href={`mailto:${direct.email}`} className="font-semibold text-ink underline decoration-1 underline-offset-[0.25em] hover:decoration-2">
              {direct.email}
            </a>
          </p>
        )}
      </PageHero>

      <div className="ground-paper">
        <div className="mx-auto grid max-w-site grid-cols-1 gap-x-[clamp(3rem,7vw,8rem)] gap-y-20 px-gutter pb-section pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,23rem)] lg:pt-8">
          <EnquiryForm
            key={`${intent}|${solution?.slug ?? ""}|${topic}|${status ?? ""}`}
            initialIntent={intent}
            initialSent={status === "sent"}
            initialErrors={initialErrors}
            topic={topic}
            solution={solution ? { slug: solution.slug, name: solution.name } : null}
            contact={direct}
            countries={org.countries}
            demoExamples={demoExamples}
          />
          <ContactAside details={details} />
        </div>
      </div>

      <PlatformList solutions={solutions} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: `${CTA.conversation.label} | ${SITE.name}`,
          url: absoluteUrl("/contact"),
          description,
          about: { "@id": absoluteUrl("/#organization") },
          mainEntity: {
            "@type": "Organization",
            "@id": absoluteUrl("/#organization"),
            name: org.name,
            email: c.email,
            telephone: c.phone,
            contactPoint: [
              {
                "@type": "ContactPoint",
                contactType: "enquiries",
                email: c.email,
                telephone: direct.phoneHref,
                areaServed: org.countries,
              },
            ],
          },
        }}
      />
    </>
  );
}
