import Link from "next/link";
import { ContourField } from "@/components/ui/ContourField";
import { getCapabilities } from "@/lib/content";
import { num, sentence } from "@/components/about/data";
import { CardCue, SectionIntro } from "./SectionIntro";

const CARD =
  "group relative flex flex-col rounded-md border border-hairline bg-surface p-6 hover:border-hairline-strong hover:shadow-e1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-text md:p-7";

/**
 * What we do: the five capabilities as cards on sunken paper. Each card has a
 * small contour tile (its own seeded field, in place of an icon), the title,
 * the capability summary and one link. The sixth cell leads to the overview.
 */
export function CapabilityGrid() {
  const capabilities = getCapabilities();

  return (
    <section id="capabilities" aria-labelledby="capabilities-title" className="ground-sunken">
      <div className="mx-auto max-w-site px-gutter py-section">
        <SectionIntro
          id="capabilities-title"
          eyebrow="What we do"
          title={`${sentence(num(capabilities.length))} capabilities, used together`}
          intro="Most engagements draw on more than one. Each links to its services, platforms and project record."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:mt-10" data-sc-in data-sc-stagger="50">
          {capabilities.map((c) => (
            <li key={c.slug} className={CARD}>
              <span aria-hidden="true" className="relative block size-12 overflow-hidden rounded-sm border border-hairline bg-canvas">
                <ContourField seed={c.slug.length * 7} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-70" />
              </span>
              <h3 className="mt-6 type-card-title">
                <Link href={`/what-we-do/${c.slug}`} prefetch={false} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
                  {c.title}
                </Link>
              </h3>
              <p className="mt-3 max-w-measure-caption type-body-sm text-ink-soft">{c.summary}</p>
              <CardCue className="mt-auto pt-6">Learn more</CardCue>
            </li>
          ))}
          <li className={`${CARD} justify-center bg-transparent`}>
            <Link
              href="/what-we-do"
              prefetch={false}
              className="font-display text-t-xl leading-tight after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text"
            >
              All capabilities
              <span aria-hidden="true" className="ml-2 inline-block transition-transform duration-200 ease-out-expo group-hover:translate-x-1 motion-reduce:transition-none">
                &rarr;
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
