import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { PROJECT_TYPE_LABEL, resolveImage, type Project, type ResolvedImage } from "@/lib/content";
import { ContourField } from "@/components/ui/ContourField";
import { isScreen } from "@/components/work/WorkFrame";
import { slugSeed } from "@/components/work/data";

/**
 * A project as an atlas entry: same label schema for every project
 * (type, place, year), then the title. No persuasion in the label.
 * Optional extras (used on the homepage): a chosen image, tag pills for
 * sector and capability, a visual "Read the case study" cue and a clamped
 * summary. The title stays the card's one link.
 */
export function ProjectCard({
  project,
  className,
  sizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw",
  headingLevel = "h3",
  image,
  tags,
  cta,
  clampSummary = false,
}: {
  project: Project;
  className?: string;
  sizes?: string;
  headingLevel?: "h2" | "h3";
  /** Overrides the first image of the record (null shows the contour plate). */
  image?: ResolvedImage | null;
  tags?: string[];
  cta?: string;
  clampSummary?: boolean;
}) {
  const img = image === undefined ? resolveImage(project.images[0]) : image;
  const H = headingLevel;
  const place = project.countries.join(", ");
  return (
    <article className={clsx("group relative flex flex-col", className)}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-paper-2">
        {img ? (
          <Image
            src={img.src}
            alt={img.alt}
            fill
            sizes={sizes}
            className={clsx(
              "transition-transform duration-300 ease-out-expo group-hover:scale-[1.03]",
              // Screens, flyers and maps carry text: show them whole rather than cropped. Most
              // project images have no kind, so the same file-name check as the case study applies.
              isScreen(img) || (img.kind && img.kind !== "photo") ? "object-contain p-3" : "object-cover",
            )}
          />
        ) : (
          // No image on record: the project's own seeded contour plate, as on /work and the featured strip.
          <ContourField seed={slugSeed(project.slug)} peaks={2} rings={7} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-40" />
        )}
      </div>
      <p className="sc-label mt-4 flex flex-wrap gap-x-3">
        <span>{PROJECT_TYPE_LABEL[project.type]}</span>
        {place ? <span>{place}</span> : null}
        {project.year ? <span className="sc-nums">{project.year}</span> : null}
      </p>
      <H className="mt-2 type-list-title">
        <Link href={`/work/${project.slug}`} prefetch={false} className="after:absolute after:inset-0 group-hover:text-accent-text">
          {project.title}
        </Link>
      </H>
      <p className={clsx("mt-2 max-w-measure type-body-sm text-ink-soft", clampSummary && "line-clamp-4")}>{project.summary}</p>
      {tags?.length ? (
        <ul aria-label="Sectors and capabilities" className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <li key={t} className="rounded-full border border-hairline-strong px-2.5 py-1 type-label leading-tight">
              {t}
            </li>
          ))}
        </ul>
      ) : null}
      {cta ? (
        <span aria-hidden="true" className="mt-auto inline-flex items-center gap-2 pt-5 text-t-sm font-semibold text-accent-text">
          {cta}
          <span className="transition-transform duration-200 ease-out-expo group-hover:translate-x-1 motion-reduce:transition-none">&rarr;</span>
        </span>
      ) : null}
    </article>
  );
}
