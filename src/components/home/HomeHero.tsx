import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ContourField } from "@/components/ui/ContourField";
import { getOrganisation, getProject, resolveImage } from "@/lib/content";
import { CTA } from "@/lib/site";
import { SurveyLens } from "./SurveyLens";

export const HERO_PROJECT = "lisha-kwa-maarifa-school-feeding-midterm-evaluation";
export const HERO_FILE = "2025_09_LKM-MTE-61";

/** The five capabilities, one word or two each, for the hero eyebrow. */
const PRACTICE_AREAS = ["Research", "Data", "GIS", "Digital systems", "Energy"];

/**
 * Hero on the midnight ground: eyebrow, the positioning line as the h1, the
 * cover lede, two actions and where GARTS is based. The right half is the
 * survey lens over a real fieldwork photograph (the page's LCP image).
 */
export function HomeHero() {
  const project = getProject(HERO_PROJECT);
  const photo = resolveImage(project?.images.find((i) => i.file.startsWith(HERO_FILE)));
  const org = getOrganisation();
  // "GARTS Africa, Nairobi, Kenya": the city is the second part of the office line.
  const city = org.contact.city ?? org.contact.office?.split(",").map((s) => s.trim())[1] ?? "Nairobi";

  return (
    <section id="cover" aria-labelledby="cover-title" className="ground-midnight relative isolate overflow-clip" data-sc-act="flow">
      {/* Far plane: faint contour field behind the type. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" data-sc-parallax="-1.4">
        <ContourField seed={21} peaks={3} rings={10} className="absolute -left-[8%] top-[4%] h-[96%] w-[72%] text-[color:var(--data)] opacity-[0.14]" />
      </div>

      <div className="mx-auto max-w-site px-gutter pb-[clamp(3.5rem,8vw,6.5rem)] pt-[calc(var(--header-h)+clamp(2.5rem,6vw,5.5rem))]">
        <div className="grid items-center gap-x-[clamp(2rem,5vw,5rem)] gap-y-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <div>
            <p className="sc-label text-accent-text">
              {PRACTICE_AREAS.map((a, i) => (
                <span key={a}>
                  {i ? <span aria-hidden="true"> · </span> : null}
                  {i ? <span className="sr-only">, </span> : null}
                  {a}
                </span>
              ))}
            </p>
            <h1 id="cover-title" className="home-hero-title sc-display mt-5">
              Turning knowledge into action.
            </h1>
            <p className="sc-lede mt-7 max-w-measure-display text-ink-soft">
              Research, data intelligence and technology for organisations shaping a more sustainable, informed and resilient Africa.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={CTA.work.href} variant="accent">
                {CTA.work.label}
              </ButtonLink>
              <ButtonLink href={CTA.conversation.href} variant="secondary">
                {CTA.conversation.label}
              </ButtonLink>
            </div>
            <p className="mt-8 type-body-sm text-ink-soft">
              Based in {city}
              <span aria-hidden="true"> · </span>
              <span className="sr-only">. </span>
              Working across {org.region ?? "Eastern Africa"} and the Horn
            </p>
          </div>

          <div className="relative" data-sc-parallax="0.35">
            {photo ? (
              <SurveyLens
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                sizes="(min-width: 1408px) 680px, (min-width: 1024px) 48vw, 100vw"
                priority
                frameClassName="aspect-[5/4] sm:aspect-[4/3]"
                caption={
                  project ? (
                    <>
                      Research assistants on a farm visit during the{" "}
                      <Link href={`/work/${project.slug}`} className="link-inline text-ink">
                        {project.title}
                      </Link>
                      {project.countries.length ? `, ${project.countries.join(", ")}` : ""}
                      {project.year ? ` (${project.year})` : ""}.
                    </>
                  ) : null
                }
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
