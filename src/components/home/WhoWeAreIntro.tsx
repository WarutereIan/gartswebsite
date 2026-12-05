import { ButtonLink } from "@/components/ui/ButtonLink";
import { getOrganisation } from "@/lib/content";
import { SITE } from "@/lib/site";
import { SectionIntro } from "./SectionIntro";

/**
 * Who we are: heading left, two short paragraphs right. The heading is the
 * organisation's own tagline; the paragraphs are the About page lede and the
 * organisation profile, verbatim.
 */
export function WhoWeAreIntro() {
  const org = getOrganisation();
  const profile = org.descriptionParagraphs?.[1];

  return (
    <section id="who-we-are" aria-labelledby="who-title" className="ground-paper">
      <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,6vw,7rem)] gap-y-8 px-gutter py-section lg:grid-cols-2 lg:items-center">
        <SectionIntro id="who-title" eyebrow="Who we are" title={org.tagline} />
        <div>
          <p className="max-w-measure text-t-lg leading-relaxed">
            {SITE.shortName}, {SITE.expansion}, is a multidisciplinary research, intelligence and technology organisation based in Nairobi.
          </p>
          {profile ? <p className="mt-5 max-w-measure leading-relaxed text-ink-soft">{profile}</p> : null}
          <div className="mt-8">
            <ButtonLink href="/about" variant="secondary">
              More about us
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
