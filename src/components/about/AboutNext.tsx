import Link from "next/link";
import { ABOUT_NAV } from "@/lib/site";

/**
 * The other About pages as a ruled index (not cards). The current page is
 * left out so every entry is somewhere new to go.
 */
export function AboutNext({ current, title = "More about GARTS" }: { current: string; title?: string }) {
  const items = ABOUT_NAV.filter((i) => i.href !== current);
  return (
    <section className="ground-paper" aria-labelledby="about-next-title">
      <div className="mx-auto max-w-site px-gutter pb-section pt-[clamp(3.5rem,7vw,7rem)]">
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <h2 id="about-next-title" className="sc-display text-t-xl md:text-t-2xl">
            {title}
          </h2>
          <ul className="border-b border-hairline" data-sc-in data-sc-stagger="60">
            {items.map((i) => (
              <li key={i.href} className="border-t border-hairline">
                <Link href={i.href} className="group grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto] sm:items-baseline">
                  <span className="font-serif text-t-xl leading-[1.1] group-hover:text-accent-text">{i.label}</span>
                  <span className="max-w-[48ch] text-ink-soft">{i.summary}</span>
                  <span aria-hidden="true" className="hidden text-accent-text transition-transform duration-200 ease-out-expo group-hover:translate-x-1 sm:block">
                    &rarr;
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
