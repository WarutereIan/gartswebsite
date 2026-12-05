import { ButtonLink } from "@/components/ui/ButtonLink";
import { SolutionCard } from "@/components/site/SolutionCard";
import { getSolutions } from "@/lib/content";
import { CTA } from "@/lib/site";
import { SectionIntro } from "./SectionIntro";

/** How many products the homepage shows; the rest are one click away on /solutions. */
const SHOWN = 6;

/**
 * Our platforms: GARTS's own software, on the forest ground. Products with a
 * real interface screenshot come first (record order within each group), so
 * the row leads with the product rather than stock photography; SolutionCard
 * still labels any illustrative image it is given.
 */
export function PlatformsSection() {
  const all = getSolutions();
  const hasScreen = (s: (typeof all)[number]) => s.images.some((i) => i.kind === "screenshot");
  const shown = [...all.filter(hasScreen), ...all.filter((s) => !hasScreen(s))].slice(0, SHOWN);

  return (
    <section id="solutions" aria-labelledby="solutions-title" className="ground-forest relative">
      <div className="mx-auto max-w-site px-gutter py-section">
        <SectionIntro
          id="solutions-title"
          eyebrow="Platforms"
          title="Software we build, deploy and support"
          intro="Alongside the consulting work, GARTS runs its own platforms: from monitoring and evaluation to marketplaces, logistics and maps."
        />

        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 md:mt-14" data-sc-in data-sc-stagger="50">
          {shown.map((s) => (
            <li key={s.slug} className="flex">
              <SolutionCard solution={s} cta={`Explore ${s.name}`} className="w-full has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent-text" />
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-wrap items-center gap-3">
          <ButtonLink href="/solutions" variant="accent">
            See all platforms
          </ButtonLink>
          <ButtonLink href={CTA.demo.href} variant="secondary">
            {CTA.demo.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
