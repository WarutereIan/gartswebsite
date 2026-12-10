import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Link from "next/link";
import { getTeam } from "@/lib/content";
import { ENQUIRY_INTENTS } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { TeamGroups } from "@/components/about/TeamGroups";
import { DisciplineIndex } from "@/components/about/DisciplineIndex";
import { FieldFrame } from "@/components/about/FieldFrame";
import { AboutNext } from "@/components/about/AboutNext";
import { getDisciplines, getOrganisationRecord, projectImage } from "@/components/about/data";

const PATH = "/about/team";
const TITLE = "Team and experts";
const DESCRIPTION =
  "The people behind GARTS Africa: consultants, research assistants and systems developers in research, evaluation, data systems, GIS, digital systems and energy.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: og({ title: `${TITLE}: the people and disciplines behind GARTS Africa`, description: DESCRIPTION, url: PATH }),
};

const JOIN = ENQUIRY_INTENTS.find((i) => i.value === "careers")!;

export default function TeamPage() {
  const team = getTeam();
  const org = getOrganisationRecord();
  const roles = org.careers.map((c) => c.title);
  const people = projectImage("lisha-kwa-maarifa-school-feeding-midterm-evaluation", "2025_09_LKM-MTE-56");

  return (
    <>
      <PageHero
        crumbs={[
          { name: "Who we are", path: "/about" },
          { name: TITLE, path: PATH },
        ]}
        title={
          <>
            The people <em>behind the work</em>
          </>
        }
        lede="Consultants, research assistants and systems developers, working across research, data, maps and software."
        actions={
          <>
            <ButtonLink href="/careers">Careers and opportunities</ButtonLink>
            <ButtonLink href={`/contact?intent=${JOIN.value}`} variant="secondary">
              {JOIN.label}
            </ButtonLink>
          </>
        }
        seed={21}
      />

      <TeamGroups team={team} />

      <section className="ground-sunken" aria-labelledby="who-title">
        <div className="mx-auto grid max-w-site items-center gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-12 px-gutter py-section md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {people ? (
            <FieldFrame
              image={people.image}
              project={people.project}
              ratio={4 / 5}
              position="50% 30%"
              sizes="(min-width: 768px) 38vw, 100vw"
              className="order-last max-w-[30rem] md:order-none"
              caption="Research assistants with school staff at Nyansiongo D.E.B Primary School during fieldwork."
            />
          ) : null}
          <div>
            <h2 id="who-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl" data-sc-in>
              Who does the work
            </h2>
            {org.careersHowToApply?.summary ? (
              <p className="mt-6 max-w-measure text-pretty" data-sc-in>
                {org.careersHowToApply.summary}
              </p>
            ) : null}
            {roles.length ? (
              <ul className="mt-8 max-w-[34rem] border-b border-hairline" aria-label="Roles at GARTS" data-sc-in data-sc-stagger="60">
                {roles.map((r) => (
                  <li key={r} className="border-t border-hairline py-3 font-display text-t-xl leading-tight">
                    {r}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-8 max-w-measure text-ink-soft">
              Want to work with us? Read about the roles and how to apply on{" "}
              <Link href="/careers" className="link-line font-semibold text-accent-text">
                careers and opportunities
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <DisciplineIndex disciplines={getDisciplines()} />

      <AboutNext current={PATH} />
      <EnquiryBand context={TITLE} />
    </>
  );
}
