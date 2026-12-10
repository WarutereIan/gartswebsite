import clsx from "clsx";
import { ContourField } from "@/components/ui/ContourField";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

/**
 * Inner-page title plate: paper (or a named ground), serif headline,
 * a lede of at most ~30 words, optional actions and aside. Contour line work
 * sits behind on a slow parallax plane.
 */
export function PageHero({
  title,
  lede,
  crumbs,
  actions,
  aside,
  ground = "paper",
  seed = 3,
  eyebrow,
  size = "default",
  children,
}: {
  title: React.ReactNode;
  lede?: React.ReactNode;
  crumbs?: { name: string; path: string }[];
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  ground?: "paper" | "sunken" | "forest" | "midnight";
  seed?: number;
  eyebrow?: React.ReactNode;
  /** "compact" steps the headline down a size for long titles. */
  size?: "default" | "compact";
  children?: React.ReactNode;
}) {
  return (
    <section className={clsx(`ground-${ground}`, "relative isolate overflow-hidden pt-[calc(var(--header-h)+2.5rem)]")} data-sc-act="flow">
      <div className="pointer-events-none absolute inset-0 -z-10" data-sc-parallax="-0.08">
        <ContourField seed={seed} className="absolute -right-[10%] top-0 h-full w-[85%] text-[color:var(--data)] opacity-[0.13]" />
      </div>
      <div className="mx-auto max-w-site px-gutter pb-16 md:pb-24">
        {crumbs ? <Breadcrumbs items={crumbs} /> : null}
        <div className={clsx("mt-10 grid gap-10", aside && "lg:grid-cols-[1.4fr_1fr] lg:items-end")}>
          <div>
            {eyebrow ? <p className="sc-label mb-5">{eyebrow}</p> : null}
            <h1 className={clsx("sc-display", size === "compact" ? "max-w-[22ch] text-t-2xl md:text-t-3xl" : "max-w-[20ch] text-t-3xl md:text-t-4xl")}>{title}</h1>
            {lede ? <p className="sc-lede mt-7 max-w-measure text-ink-soft">{lede}</p> : null}
            {actions ? <div className="mt-9 flex flex-wrap gap-3">{actions}</div> : null}
          </div>
          {aside ? <div>{aside}</div> : null}
        </div>
        {children}
      </div>
    </section>
  );
}
