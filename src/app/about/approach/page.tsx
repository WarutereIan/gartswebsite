import type { Metadata } from "next";
import Link from "next/link";
import { CTA } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { StageRoute, StageSequence } from "@/components/about/StageSequence";
import { AboutNext } from "@/components/about/AboutNext";
import { getOrganisationRecord, getQualityPractices } from "@/components/about/data";

const PATH = "/about/approach";
const TITLE = "Our approach";
const DESCRIPTION =
  "How GARTS Africa runs an engagement in five stages: understand, investigate, design, implement, and learn and improve, across research, data systems, GIS and digital products.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: `${TITLE}: five stages from question to result`, description: DESCRIPTION, url: PATH },
};

/** Sentences from the organisation profile about quality, used as the closing principle. */
function qualitySentences(paragraphs: string[] | undefined) {
  const text = paragraphs?.find((p) => /quality assurance/i.test(p));
  if (!text) return [];
  const sentences = text.match(/[^.]+\./g)?.map((s) => s.trim()) ?? [];
  return sentences.filter((s) => /quality/i.test(s));
}

export default function ApproachPage() {
  const quality = qualitySentences(getOrganisationRecord().descriptionParagraphs);
  const practices = getQualityPractices();
  return (
    <>
      <PageHero
        crumbs={[
          { name: "Who we are", path: "/about" },
          { name: TITLE, path: PATH },
        ]}
        title={
          <>
            From the first question to <em>what we learn</em>
          </>
        }
        lede="Research, data systems, maps and software follow the same five stages, from the first question to what is learned afterwards."
        actions={<ButtonLink href={CTA.project.href}>{CTA.project.label}</ButtonLink>}
        seed={14}
      >
        <StageRoute />
      </PageHero>

      <StageSequence />

      {quality.length ? (
        <section className="ground-sunken" aria-labelledby="quality-title">
          <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-8 px-gutter py-section lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <h2 id="quality-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:self-start" data-sc-in>
              Running through every stage
            </h2>
            <div data-sc-in>
              <blockquote className="m-0">
                {quality.map((q) => (
                  <p key={q} className="font-serif text-t-xl leading-[1.22] text-pretty [&+&]:mt-5">
                    {q}
                  </p>
                ))}
              </blockquote>
              <p className="mt-6 text-sm text-ink-soft">From the GARTS organisation profile.</p>
              {practices.length ? (
                <ul className="mt-12 border-b border-hairline" aria-label="Quality assurance in research and fieldwork">
                  {practices.map((q) => (
                    <li key={q.title} className="grid gap-x-8 gap-y-2 border-t border-hairline py-6 md:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
                      <h3 className="text-t-lg font-semibold leading-snug">{q.title}</h3>
                      <p className="max-w-[60ch] text-pretty text-[0.97rem] leading-relaxed text-ink-soft">{q.body}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-8 flex flex-wrap gap-x-8">
                <Link href={CTA.capabilities.href} className="link-line inline-flex min-h-11 items-center font-semibold text-accent-text">
                  {CTA.capabilities.label}
                  <span aria-hidden="true">&nbsp;&rarr;</span>
                </Link>
                <Link href="/work" className="link-line inline-flex min-h-11 items-center font-semibold text-accent-text">
                  See the work<span aria-hidden="true">&nbsp;&rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <AboutNext current={PATH} />
      <EnquiryBand context={TITLE} />
    </>
  );
}
