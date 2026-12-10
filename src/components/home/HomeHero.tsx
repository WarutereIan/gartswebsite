import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { KIND_LABEL } from "@/components/insights/data";
import { getInsights, getProject, resolveImage } from "@/lib/content";
import { CTA } from "@/lib/site";
import { HeroVideo } from "./HeroVideo";
import { CardCue } from "./SectionIntro";

export const HERO_PROJECT = "lisha-kwa-maarifa-school-feeding-midterm-evaluation";
export const HERO_FILE = "2025_09_LKM-MTE-61";
/** Fieldwork from GARTS projects, cut from the project photographs (`public/video`). */
export const HERO_VIDEO = "/video/garts-fieldwork.mp4";
/** How many of the latest insights the band under the picture carries. */
export const HERO_INSIGHTS = 4;

/** The five capabilities, one word or two each, for the hero eyebrow. */
const PRACTICE_AREAS = ["Research", "Data", "GIS", "Digital systems", "Energy"];

const dateFmt = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

/**
 * Hero (client, 2026-12-10): a full-width moving picture of GARTS fieldwork with the headline
 * over it, and a band of the latest insights along its foot.
 *
 * The picture is the still fieldwork photograph (the LCP image) under a muted loop cut from
 * project photographs (`HeroVideo`), darkened from the left and the foot so the type keeps its
 * contrast over any frame. The band is navy, continuous with the picture's shade, and lists the
 * four newest insights: kind and date, title, a "Read more" cue; one link each, with tight
 * padding so the band carries no dead space (client, 2026-12-10). Below lg it
 * scrolls sideways, one and a bit items per view. Both stay flush left (`data-no-centre`), like
 * the headline they sit under.
 */
export function HomeHero() {
  const project = getProject(HERO_PROJECT);
  const photo = resolveImage(project?.images.find((i) => i.file.startsWith(HERO_FILE)));
  const insights = getInsights().slice(0, HERO_INSIGHTS);

  return (
    <section id="cover" aria-labelledby="cover-title" className="ground-navy relative isolate pt-header" data-sc-act="flow" data-no-centre>
      <div className="relative isolate flex min-h-[clamp(30rem,calc(100svh-var(--header-h)-9rem),46rem)] items-end overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {photo ? <Image src={photo.src} alt="" fill priority sizes="100vw" className="object-cover" /> : null}
          <HeroVideo src={HERO_VIDEO} />
          {/* Shade: navy from the left (where the type sits) and from the foot (into the band). */}
          <div className="hero-shade absolute inset-0" />
        </div>

        <div className="mx-auto w-full max-w-site px-gutter pb-[clamp(2.5rem,6vw,4.5rem)] pt-16">
          <p className="sc-label text-ink">
            {PRACTICE_AREAS.map((a, i) => (
              <span key={a}>
                {i ? <span aria-hidden="true"> · </span> : null}
                {i ? <span className="sr-only">, </span> : null}
                {a}
              </span>
            ))}
          </p>
          <h1 id="cover-title" className="home-hero-title sc-display mt-5 text-ink">
            Turning knowledge into action.
          </h1>
          <p className="sc-lede mt-6 max-w-measure-display text-ink">
            Research, data intelligence and technology for organisations shaping a more sustainable, informed and resilient Africa.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={CTA.work.href} variant="accent">
              {CTA.work.label}
            </ButtonLink>
            <ButtonLink href={CTA.conversation.href} variant="secondary">
              {CTA.conversation.label}
            </ButtonLink>
          </div>
        </div>
      </div>

      {insights.length ? (
        <div className="border-t border-hairline">
          <h2 className="sr-only">Latest insights</h2>
          <ul className="hero-insights mx-auto flex max-w-site snap-x snap-mandatory [scroll-padding-inline:var(--sc-gutter)] gap-x-8 overflow-x-auto overscroll-x-contain px-gutter py-[clamp(1.25rem,2vw,1.75rem)] lg:grid lg:grid-cols-4 lg:gap-x-10 lg:overflow-visible">
            {insights.map((ins) => (
              <li
                key={ins.slug}
                className="group relative flex w-[78%] shrink-0 snap-start flex-col sm:w-[42%] lg:w-auto has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent-text"
              >
                <p className="sc-label flex flex-wrap gap-x-3 text-ink-soft">
                  <span>{KIND_LABEL[ins.kind]}</span>
                  {ins.date ? (
                    <time dateTime={ins.date} className="sc-nums">
                      {dateFmt.format(new Date(ins.date))}
                    </time>
                  ) : null}
                </p>
                <h3 className="mt-2 font-display text-t-lg leading-snug">
                  <Link href={`/insights/${ins.slug}`} prefetch={false} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
                    {ins.title}
                  </Link>
                </h3>
                <CardCue className="mt-auto pt-3">Read more</CardCue>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
