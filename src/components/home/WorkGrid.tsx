import { ButtonLink } from "@/components/ui/ButtonLink";
import { ProjectCard } from "@/components/site/ProjectCard";
import { capabilityTitle, getProjects, resolveImages, sectorTitle, type Project } from "@/lib/content";
import { getFeaturedOrdered } from "@/components/work/data";
import { keepTop } from "@/components/work/WorkFrame";
import { num, plural, sentence } from "@/components/about/data";
import { HERO_FILE } from "./HomeHero";
import { SectionIntro } from "./SectionIntro";

const SHOWN = 6;

/**
 * The card image: the first in the record that is neither the hero photograph
 * (already above) nor a frame with a burned-in camera watermark, landscape
 * first. Null when there is none, so the card shows its contour plate.
 */
function cardImage(p: Project) {
  const usable = resolveImages(p.images).filter((i) => !i.file.startsWith(HERO_FILE) && !keepTop(i));
  return usable.find((i) => i.width >= i.height) ?? usable[0] ?? null;
}

/**
 * Our work: six featured case studies in the same order as /work (full case
 * studies first, then those with imagery), as a three by two grid of cards
 * with sector and capability pills, then a button to the full record.
 */
export function WorkGrid() {
  const total = getProjects().length;
  const featured = getFeaturedOrdered();
  const shown = featured.slice(0, SHOWN);

  return (
    <section id="selected-work" aria-labelledby="work-title" className="ground-paper">
      <div className="mx-auto max-w-site px-gutter py-section">
        <SectionIntro
          id="work-title"
          eyebrow="Our work"
          title="Selected work"
          intro={`${sentence(plural(total, "project"))} documented on this site, ${num(featured.length)} of them written up as featured case studies, from baselines and evaluations to data systems and digital marketplaces.`}
        />

        <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 md:mt-14" data-sc-in data-sc-stagger="50">
          {shown.map((p) => (
            <li key={p.slug} className="flex">
              <ProjectCard
                project={p}
                image={cardImage(p)}
                tags={[...p.sectors.map(sectorTitle), ...p.capabilities.map(capabilityTitle)]}
                cta="Read the case study"
                clampSummary
                className="w-full has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent-text"
              />
            </li>
          ))}
        </ul>

        <div className="mt-14 flex justify-center">
          <ButtonLink href="/work">See all {total} projects</ButtonLink>
        </div>
      </div>
    </section>
  );
}
