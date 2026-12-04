import type { Metadata } from "next";
import { og } from "@/lib/seo";
import { getCapabilities, getCountryFootprint, getFeaturedProjects, getProjects, getSectors, getSolutions } from "@/lib/content";
import { CTA, SITE, absoluteUrl } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EnquiryBand } from "@/components/ui/EnquiryBand";
import { JsonLd } from "@/components/seo/JsonLd";
import { Disciplines, ThreeThings } from "@/components/about/WhoWeAre";
import { FootprintLedger } from "@/components/about/FootprintLedger";
import { ClientWall } from "@/components/about/ClientWall";
import { FieldFrame } from "@/components/about/FieldFrame";
import { AboutNext } from "@/components/about/AboutNext";
import { getClientLogos, getOrganisationRecord, projectImage } from "@/components/about/data";

const PATH = "/about";
const TITLE = "Who we are";
const DESCRIPTION =
  "GARTS Africa (GeoAnalytics Research & Technology Solutions): a Nairobi-based research, intelligence and technology organisation in Eastern Africa and the Horn.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: og({ title: `${TITLE}: GARTS Africa`, description: DESCRIPTION, url: PATH }),
};

export default function AboutPage() {
  const org = getOrganisationRecord();
  const capabilities = getCapabilities();
  const solutions = getSolutions();
  const sectors = getSectors();
  const projects = getProjects();
  const featured = getFeaturedProjects();
  const footprint = getCountryFootprint();
  const field = projectImage("lisha-kwa-maarifa-school-feeding-midterm-evaluation", "2025_09_LKM-MTE-61");
  const paragraphs = org.descriptionParagraphs ?? [];

  const facts = [
    { label: "Full name", value: org.legalName ?? org.fullName ?? SITE.expansion },
    { label: "Office", value: org.contact.city ? `${org.contact.city}, Kenya` : "Nairobi, Kenya" },
    { label: "Working across", value: "Eastern Africa and the Horn of Africa" },
    {
      label: "Contact",
      value: (
        <a href={`mailto:${org.contact.email}`} className="link-line hover:text-accent-text">
          {org.contact.email}
        </a>
      ),
    },
  ];

  return (
    <>
      <PageHero
        crumbs={[{ name: TITLE, path: PATH }]}
        title={
          <>
            Turning knowledge <em>into action</em>
          </>
        }
        lede={`${SITE.shortName}, ${SITE.expansion}, is a multidisciplinary research, intelligence and technology organisation based in Nairobi.`}
        actions={
          <>
            <ButtonLink href={CTA.project.href}>{CTA.project.label}</ButtonLink>
            <ButtonLink href="/about/approach" variant="secondary">
              Our approach
            </ButtonLink>
          </>
        }
        seed={8}
      />

      <Disciplines intro={paragraphs[0] ?? org.description} facts={facts} capabilities={capabilities} solutions={solutions} />

      {field ? (
        <div className="ground-paper">
          <div className="mx-auto max-w-site px-gutter pb-section">
            <FieldFrame
              image={field.image}
              project={field.project}
              ratio={16 / 7}
              position="50% 45%"
              sizes="(min-width: 1408px) 1320px, 100vw"
              caption="Research assistants on a farm visit during fieldwork."
            />
          </div>
        </div>
      ) : null}

      <ThreeThings
        sectors={sectors}
        capabilities={capabilities}
        solutions={solutions}
        featured={featured.slice(0, 5)}
        projectTotal={projects.length}
        caseStudies={featured.length}
        sectorIntro={paragraphs[1]}
      />

      <FootprintLedger footprint={footprint} stats={org.stats} projectTotal={projects.length} />

      <ClientWall logos={getClientLogos()} />

      <AboutNext current={PATH} />

      <EnquiryBand context={TITLE} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: `${TITLE} | ${SITE.name}`,
          url: absoluteUrl(PATH),
          description: DESCRIPTION,
          mainEntity: { "@id": absoluteUrl("/#organization") },
        }}
      />
    </>
  );
}
