import Link from "next/link";
import type { Solution } from "@/lib/content";
import { CTA } from "@/lib/site";
import { ContourField } from "@/components/ui/ContourField";

/**
 * For demo seekers: every GARTS platform, named, with its own page one click
 * away. Products whose primary journey is a demo get a direct route into the
 * form with the platform already attached.
 */
export function PlatformList({ solutions }: { solutions: Solution[] }) {
  if (!solutions.length) return null;
  return (
    <section aria-labelledby="platforms-title" className="ground-sunken relative isolate overflow-clip">
      <ContourField seed={31} peaks={2} rings={8} className="absolute -bottom-1/4 -left-[12%] -z-10 h-[90%] w-[55%] text-[color:var(--data)] opacity-[0.1]" />
      <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,6vw,7rem)] gap-y-12 px-gutter py-section lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
        <div data-sc-in className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <h2 id="platforms-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl">
            Want to see a platform first?
          </h2>
          <p className="mt-6 max-w-measure-caption text-ink-soft">
            Each platform has its own page with screens, features and who it is for. Read up first, or ask for a walkthrough with your own use in mind.
          </p>
          <p className="mt-8">
            <Link href="/solutions" className="link-line font-semibold">
              All solutions <span aria-hidden="true">&rarr;</span>
            </Link>
          </p>
        </div>

        <ul className="border-t border-ink/25" data-sc-in data-sc-stagger="60">
          {solutions.map((s) => (
            <li key={s.slug} className="grid gap-x-8 gap-y-1 border-b border-ink/25 py-5 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_auto] sm:items-baseline">
              <div className="min-w-0">
                <Link href={`/solutions/${s.slug}`} className="type-card-title leading-tight underline decoration-transparent decoration-1 underline-offset-[0.2em] hover:decoration-current">
                  {s.name}
                </Link>
                <p className="sc-label mt-1">{s.category}</p>
              </div>
              <p className="max-w-measure-caption type-body-sm text-ink-soft">{s.tagline}</p>
              {s.primaryCta.kind === "demo" ? (
                <Link
                  href={`/contact?intent=demo&solution=${encodeURIComponent(s.slug)}#enquiry-form`}
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-t-sm font-semibold text-ink underline decoration-accent decoration-2 underline-offset-[0.3em] hover:decoration-ink sm:mt-0"
                >
                  {CTA.demo.label}
                  <span className="sr-only"> of {s.name}</span>
                </Link>
              ) : (
                <span className="hidden sm:block" aria-hidden="true" />
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
