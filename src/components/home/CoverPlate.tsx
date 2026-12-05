import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ContourField } from "@/components/ui/ContourField";
import { getProject, resolveImage } from "@/lib/content";
import { CTA } from "@/lib/site";
import { SurveyLens } from "./SurveyLens";

const HERO_PROJECT = "lisha-kwa-maarifa-school-feeding-midterm-evaluation";
const HERO_FILE = "2025_09_LKM-MTE-61";

/**
 * Cover plate. Paper ground, the headline on paper, and a real fieldwork
 * photograph set as an inset plate with graticule ticks. Planes, back to
 * front: a faint contour field (slowest), the photo plate, a contour line
 * plane in the data colour that crosses the plate edge (moves against the
 * plate), then type at 1x.
 */
export function CoverPlate() {
  const project = getProject(HERO_PROJECT);
  const photo = resolveImage(project?.images.find((i) => i.file.startsWith(HERO_FILE)));

  return (
    <section
      id="cover"
      data-ground="paper"
      aria-labelledby="cover-title"
      className="ground-paper relative isolate overflow-clip"
      data-sc-act="flow"
    >
      {/* Far plane: faint contour field on the paper. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" data-sc-parallax="-1.4">
        <ContourField seed={21} peaks={3} rings={10} className="absolute -left-[8%] top-[6%] h-[92%] w-[70%] text-[color:var(--data)] opacity-[0.09]" />
      </div>

      <div className="atlas-wrap pb-[clamp(4rem,12vh,7rem)] lg:pb-[clamp(6rem,30vh,16rem)] pt-[calc(var(--header-h)+2.5rem)] lg:pt-[calc(var(--header-h)+3.5rem)]">
        <div className="grid items-end gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-12 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
          <div className="relative z-10 lg:pb-[5.5rem]">
            <h1 id="cover-title" className="atlas-hero-title sc-display">
              Turning knowledge into action.
            </h1>
            <p className="sc-lede mt-7 max-w-measure-display text-ink-soft">
              Research, data intelligence and technology for organisations shaping a more sustainable, informed and resilient Africa.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={CTA.capabilities.href}>{CTA.capabilities.label}</ButtonLink>
              <ButtonLink href={CTA.project.href} variant="secondary">
                {CTA.project.label}
              </ButtonLink>
            </div>
          </div>

          <div className="relative">
            {/* Near plane: contour line work above the photograph, crossing its edge. */}
            <div aria-hidden="true" className="pointer-events-none absolute -left-[14%] -top-[12%] z-20 h-[62%] w-[68%]" data-sc-parallax="1.1">
              <ContourField seed={8} peaks={2} rings={7} strokeWidth={1.1} className="h-full w-full text-[color:var(--data)] opacity-[0.55]" />
            </div>
            <div className="relative z-10" data-sc-parallax="0.35">
              {photo ? (
                <SurveyLens
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width: 1024px) 46vw, 100vw"
                  priority
                  frameClassName="aspect-[4/5] sm:aspect-[4/3] lg:aspect-[5/4]"
                  caption={
                    project ? (
                      <>
                        Research assistants on a farm visit during the{" "}
                        <Link href={`/work/${project.slug}`} className="link-line text-ink underline decoration-1 underline-offset-[0.2em]">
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
      </div>
    </section>
  );
}
