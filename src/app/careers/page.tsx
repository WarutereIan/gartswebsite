import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Link from "next/link";
import { getInsights } from "@/lib/content";
import { ENQUIRY_INTENTS } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { FactList } from "@/components/ui/FactList";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { AboutNext } from "@/components/about/AboutNext";
import { getOrganisationRecord, plural, sentence } from "@/components/about/data";

const PATH = "/careers";
const TITLE = "Careers and opportunities";
const DESCRIPTION =
  "Work with GARTS Africa as a full-time or associate consultant, research assistant or systems developer. Open to applicants in Eastern Africa; project based.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: og({ title: `${TITLE} at GARTS Africa`, description: DESCRIPTION, url: PATH }),
};

const JOIN = ENQUIRY_INTENTS.find((i) => i.value === "careers")!;
const joinHref = (topic?: string) => `/contact?${new URLSearchParams(topic ? { intent: JOIN.value, topic } : { intent: JOIN.value })}`;

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Render an email address inside a sentence as a mailto link. */
function withMailto(text: string, email?: string) {
  if (!email || !text.includes(email)) return text;
  const [before, ...rest] = text.split(email);
  return (
    <>
      {before}
      <a href={`mailto:${email}`} className="link-line font-semibold text-accent-text">
        {email}
      </a>
      {rest.join(email)}
    </>
  );
}

export default function CareersPage() {
  const org = getOrganisationRecord();
  const how = org.careersHowToApply ?? {};
  const email = how.email ?? org.contact.email;
  const opportunities = getInsights().filter((i) => i.kind === "opportunity");

  return (
    <>
      <PageHero
        crumbs={[
          { name: "Who we are", path: "/about" },
          { name: TITLE, path: PATH },
        ]}
        title={
          <>
            Careers and <em>opportunities</em>
          </>
        }
        lede={how.summary ?? "Consulting, research and systems roles, engaged on a project basis."}
        actions={<ButtonLink href={joinHref()}>{JOIN.label}</ButtonLink>}
        seed={27}
      />

      {org.careers.length ? (
        <section className="ground-paper" aria-labelledby="roles-title">
          <div className="mx-auto max-w-site px-gutter pb-section pt-[clamp(1.5rem,2.5vw,2.75rem)]">
            <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
              <h2 id="roles-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl" data-sc-in>
                Ways to work with us
              </h2>
              <p className="max-w-measure text-ink-soft" data-sc-in>
                {sentence(plural(org.careers.length, "role"))}, each engaged on a project basis. Choose the one closest to your experience and tell us your sector.
              </p>
            </div>
            <ul className="mt-10 border-b border-hairline md:mt-12">
              {org.careers.map((r) => (
                <li
                  key={r.title}
                  className="grid gap-x-[clamp(2rem,6vw,7rem)] gap-y-4 border-t border-hairline py-9 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-11"
                  data-sc-in
                >
                  <h3 className="sc-display text-t-2xl leading-none">{r.title}</h3>
                  <div>
                    <p className="max-w-measure text-pretty">{r.body}</p>
                    <Link
                      href={joinHref(r.title)}
                      className="link-line mt-3 inline-flex min-h-11 items-center font-semibold text-accent-text"
                    >
                      {JOIN.label}
                      <span className="sr-only"> as {/^[aeiou]/i.test(r.title) ? "an" : "a"} {r.title}</span>
                      <span aria-hidden="true">&nbsp;&rarr;</span>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section className="ground-brand" aria-labelledby="apply-title">
        <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-10 px-gutter py-section lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h2 id="apply-title" className="sc-display max-w-[12ch] text-t-2xl md:text-t-3xl" data-sc-in>
              How to apply
            </h2>
            <FactList
              className="mt-10 max-w-[28rem]"
              items={[
                { label: "Who can apply", value: how.eligibility },
                { label: "Deadline", value: how.deadline },
                { label: "Email", value: <a href={`mailto:${email}`} className="link-line">{email}</a> },
              ]}
            />
          </div>
          <ol className="border-b border-hairline" data-sc-in data-sc-stagger="70">
            <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 border-t border-hairline py-7">
              <span aria-hidden="true" className="sc-label sc-nums pt-1.5">1</span>
              <div>
                <h3 className="text-t-lg font-semibold">Tell us about yourself</h3>
                <p className="mt-2 max-w-measure text-pretty text-ink-soft">
                  Use the enquiry form with &ldquo;{JOIN.label}&rdquo; selected. Name the role and your sector in the message, and say where you are based.
                </p>
                <ButtonLink href={joinHref()} variant="accent" className="mt-5">
                  {JOIN.label}
                </ButtonLink>
              </div>
            </li>
            {how.instructions ? (
              <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 border-t border-hairline py-7">
                <span aria-hidden="true" className="sc-label sc-nums pt-1.5">2</span>
                <div>
                  <h3 className="text-t-lg font-semibold">Send your CV</h3>
                  <p className="mt-2 max-w-measure text-pretty text-ink-soft">{withMailto(how.instructions, email)}</p>
                </div>
              </li>
            ) : null}
            {how.responsePromise ? (
              <li className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 border-t border-hairline py-7">
                <span aria-hidden="true" className="sc-label sc-nums pt-1.5">{how.instructions ? 3 : 2}</span>
                <div>
                  <h3 className="text-t-lg font-semibold">Hear back from us</h3>
                  <p className="mt-2 max-w-measure text-pretty text-ink-soft">{how.responsePromise}</p>
                </div>
              </li>
            ) : null}
          </ol>
        </div>
      </section>

      {opportunities.length ? (
        <section className="ground-paper" aria-labelledby="calls-title">
          <div className="mx-auto max-w-site px-gutter pt-section">
            <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <h2 id="calls-title" className="sc-display max-w-[12ch] text-t-2xl md:text-t-3xl" data-sc-in>
                Published calls
              </h2>
              <ul className="border-b border-hairline" data-sc-in data-sc-stagger="60">
                {opportunities.map((o) => (
                  <li key={o.slug} className="border-t border-hairline">
                    <Link href={`/insights/${o.slug}`} className="group block py-7">
                      {o.date ? (
                        <span className="sc-label block">
                          Posted <time dateTime={o.date}>{fmtDate(o.date)}</time>
                        </span>
                      ) : null}
                      <span className="mt-2 block font-display text-t-xl leading-[1.1] group-hover:text-accent-text md:text-t-2xl">{o.title}</span>
                      <span className="mt-2 block max-w-measure text-ink-soft">{o.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      <AboutNext current={PATH} />
      <EnquiryBand title="Not a role, but a project?" intents={["project", "partner", "general"]} context={TITLE} />
    </>
  );
}
