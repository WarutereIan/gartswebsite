import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { getProjectsBySector, getSectors, resolveImage } from "@/lib/content";
import { ContourField } from "@/components/ui/ContourField";
import { isScreen, projectCountLabel } from "@/components/sectors/data";
import { CardCue, SectionIntro } from "./SectionIntro";

/**
 * Sectors we serve: six cards with the sector photograph, the one-line
 * summary and the number of recorded projects. The photograph is decorative
 * (the title carries the link), so it has empty alt text.
 */
export function SectorGrid() {
  const sectors = getSectors();

  return (
    <section id="sectors" aria-labelledby="sectors-title" className="ground-sunken">
      <div className="mx-auto max-w-site px-gutter py-section">
        <SectionIntro
          id="sectors-title"
          eyebrow="Sectors"
          title="The sectors we work in"
          intro="The same capabilities, applied to the problems of each sector. Counts are recorded projects."
        />

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:mt-10" data-sc-in data-sc-stagger="50">
          {sectors.map((s) => {
            const n = getProjectsBySector(s.slug).length;
            const img = resolveImage(s.image);
            const screen = img ? isScreen(img) : false;
            return (
              <li
                key={s.slug}
                className="group relative flex flex-col overflow-hidden rounded-md border border-hairline bg-surface hover:border-hairline-strong hover:shadow-e1 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-text"
              >
                <div className={clsx("relative aspect-[16/9] overflow-hidden border-b border-hairline", screen ? "bg-surface" : "bg-paper-2")}>
                  {img ? (
                    <Image
                      src={img.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 100vw"
                      className={clsx(
                        "transition-transform duration-300 ease-out-expo group-hover:scale-[1.03]",
                        screen ? "object-contain object-left-top p-3" : "object-cover",
                      )}
                    />
                  ) : (
                    <ContourField seed={s.slug.length + 5} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-40" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <h3 className="type-card-title">
                    <Link href={`/sectors/${s.slug}`} prefetch={false} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
                      {s.title}
                    </Link>
                  </h3>
                  <p className="mt-3 max-w-measure-caption type-body-sm text-ink-soft">{s.summary}</p>
                  <CardCue className="mt-auto pt-6">{n ? `Explore ${projectCountLabel(n)}` : "Explore the sector"}</CardCue>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
