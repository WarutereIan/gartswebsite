import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { resolveImage, type Solution } from "@/lib/content";

export function SolutionCard({ solution, className, headingLevel = "h3" }: { solution: Solution; className?: string; headingLevel?: "h2" | "h3" }) {
  const img = resolveImage(solution.images.find((i) => i.kind === "screenshot") ?? solution.images[0]);
  const H = headingLevel;
  return (
    <article className={clsx("group relative flex flex-col", className)}>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-hairline bg-surface shadow-e1">
        {img ? <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover object-left-top transition-transform duration-500 ease-out-expo group-hover:scale-[1.02]" /> : null}
      </div>
      <p className="sc-label mt-4">{solution.category}</p>
      <H className="mt-1 font-serif text-t-xl leading-tight">
        <Link href={`/solutions/${solution.slug}`} prefetch={false} className="after:absolute after:inset-0 group-hover:text-accent-text">
          {solution.name}
        </Link>
      </H>
      <p className="mt-2 text-sm text-ink-soft">{solution.tagline}</p>
    </article>
  );
}
