import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { resolveImage, type Solution } from "@/lib/content";
import { isIllustrative } from "@/components/solutions/identity";

export function SolutionCard({
  solution,
  className,
  headingLevel = "h3",
  cta,
}: {
  solution: Solution;
  className?: string;
  headingLevel?: "h2" | "h3";
  /** Visual "Explore … →" cue under the tagline. The title stays the card's one link. */
  cta?: string;
}) {
  const img = resolveImage(solution.images.find((i) => i.kind === "screenshot") ?? solution.images[0]);
  const H = headingLevel;
  return (
    <article className={clsx("group relative flex flex-col", className)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-hairline bg-surface shadow-e1">
        {img ? <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover object-left-top transition-transform duration-500 ease-out-expo group-hover:scale-[1.02]" /> : null}
        {/* A stock photograph stands in where the product has no screen: say so, as the product pages
            do. Set on the frame so the card keeps the row's baseline. */}
        {isIllustrative(img) ? (
          <p className="ground-paper absolute bottom-2 left-2 rounded-sm bg-paper/90 px-1.5 py-0.5 type-label">Illustrative image</p>
        ) : null}
      </div>
      <p className="sc-label mt-4">{solution.category}</p>
      <H className="mt-1 type-card-title leading-tight">
        <Link href={`/solutions/${solution.slug}`} prefetch={false} className="after:absolute after:inset-0 group-hover:text-accent-text">
          {solution.name}
        </Link>
      </H>
      <p className="mt-2 type-body-sm text-ink-soft">{solution.tagline}</p>
      {cta ? (
        <span aria-hidden="true" className="mt-4 inline-flex items-center gap-2 text-t-sm font-semibold text-accent-text">
          {cta}
          <span className="transition-transform duration-200 ease-out-expo group-hover:translate-x-1 motion-reduce:transition-none">&rarr;</span>
        </span>
      ) : null}
    </article>
  );
}
