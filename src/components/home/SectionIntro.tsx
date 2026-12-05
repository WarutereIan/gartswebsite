import clsx from "clsx";

/**
 * The opening of every homepage section: a short mono eyebrow, the serif
 * heading and at most one line of context. Centred for the FAQ only.
 */
export function SectionIntro({
  id,
  eyebrow,
  title,
  intro,
  align = "start",
  className,
}: {
  id: string;
  eyebrow: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "start" | "center";
  className?: string;
}) {
  const centre = align === "center";
  return (
    <div className={clsx(centre && "text-center", className)}>
      <p className="sc-label text-accent-text">{eyebrow}</p>
      <h2 id={id} className={clsx("sc-display mt-4 max-w-[24ch] text-t-2xl md:text-t-3xl", centre && "mx-auto")}>
        {title}
      </h2>
      {intro ? <p className={clsx("mt-5 max-w-measure text-t-lg leading-snug text-ink-soft", centre && "mx-auto")}>{intro}</p> : null}
    </div>
  );
}

/** "Learn more →" style affordance inside a card whose title carries the one link. */
export function CardCue({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={clsx("inline-flex items-center gap-2 text-t-sm font-semibold text-accent-text", className)}>
      {children}
      <span className="transition-transform duration-200 ease-out-expo group-hover:translate-x-1 motion-reduce:transition-none">&rarr;</span>
    </span>
  );
}
