import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { getSolutions, getSolutionsBySlugs, sectorTitle, type Project, type Solution } from "@/lib/content";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ContourField } from "@/components/ui/ContourField";
import { ActionButton } from "@/components/solutions/ActionButton";
import { PhotoFrame, Screen } from "@/components/solutions/Frames";
import { ScreenGallery } from "@/components/solutions/ScreenGallery";
import {
  DIMES_SLUGS,
  FAMILIES,
  availabilityText,
  familyOf,
  heroImage,
  hostOf,
  hueVars,
  identityOf,
  isIllustrative,
  productActions,
  productScreens,
  supportingPhotos,
} from "@/components/solutions/identity";

const wrap = "mx-auto max-w-site px-gutter";

/* positioning + problem ----------------------------------------------------- */

export function ProductOverview({ solution }: { solution: Solution }) {
  return (
    <section className="ground-paper" style={hueVars(solution, "paper")} aria-labelledby="problem-title">
      <div className={clsx(wrap, "pb-section pt-[clamp(2rem,4vw,3.5rem)]")}>
        <div data-sc-in>
          <span aria-hidden="true" className="block h-[3px] w-14 bg-[var(--hue)]" />
          <p className="sc-display mt-7 max-w-measure-display text-t-xl text-balance md:text-t-2xl">{solution.positioning}</p>
        </div>
        <div className="mt-[clamp(2.5rem,5.5vw,5rem)] grid gap-6 lg:grid-cols-12 lg:gap-10" data-sc-in>
          <h2 id="problem-title" className="sc-display text-t-xl md:text-t-2xl lg:col-span-4">
            The problem
          </h2>
          <p className="sc-lede max-w-measure text-pretty lg:col-span-7 lg:col-start-6">{solution.problem}</p>
        </div>
      </div>
    </section>
  );
}

/* features ------------------------------------------------------------------ */

export function ProductFeatures({ solution }: { solution: Solution }) {
  if (!solution.features.length) return null;
  const two = solution.features.length >= 4;
  return (
    <section className="ground-paper" style={hueVars(solution, "paper")} aria-labelledby="features-title">
      <div className={clsx(wrap, "pb-section")}>
        <div className="grid gap-10 border-t border-hairline pt-[clamp(1.75rem,3.5vw,2.75rem)] lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]">
              <h2 id="features-title" className="sc-display max-w-[12ch] text-t-2xl text-balance">
                What {solution.name} does
              </h2>
            </div>
          </div>
          <dl className={clsx("grid gap-x-10 lg:col-span-8", two && "sm:grid-cols-2")} data-sc-in data-sc-stagger="50">
            {solution.features.map((f) => (
              <div key={f.title} className="border-t border-hairline pb-7 pt-5">
                <dt className="flex items-baseline gap-3 text-t-lg font-semibold leading-snug">
                  <span aria-hidden="true" className="size-2 shrink-0 -translate-y-[0.2em] rounded-[1px] bg-[var(--hue)]" />
                  {f.title}
                </dt>
                <dd className="mt-2 max-w-measure pl-5 text-ink-soft">{f.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* description + screenshots ------------------------------------------------- */

export function ProductDetail({ solution }: { solution: Solution }) {
  const hero = heroImage(solution);
  const gallery = productScreens(solution).filter((i) => i.file !== hero?.file && !(hero?.kind === "mobile" && i.kind === "mobile"));
  if (!solution.description.length && !gallery.length) return null;
  return (
    <section className="ground-sunken" aria-labelledby="detail-title">
      <div className={clsx(wrap, "py-section")}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className={clsx(gallery.length ? "lg:col-span-5" : "lg:col-span-4")} data-sc-in>
            <h2 id="detail-title" className="sc-display text-t-2xl">
              Inside {solution.name}
            </h2>
            {gallery.length ? <DescriptionBody paragraphs={solution.description} className="mt-8" /> : null}
          </div>
          {gallery.length ? (
            <div className="lg:col-span-7 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
              <ScreenGallery images={gallery} name={solution.name} />
            </div>
          ) : (
            <DescriptionBody paragraphs={solution.description} className="lg:col-span-7 lg:col-start-6" />
          )}
        </div>
      </div>
    </section>
  );
}

function DescriptionBody({ paragraphs, className }: { paragraphs: string[]; className?: string }) {
  return (
    <div className={clsx("max-w-measure space-y-5 text-pretty leading-[1.68]", className)} data-sc-in data-sc-stagger="60">
      {paragraphs.map((p, i) => (
        <p key={i} className={i === 0 ? "text-t-lg leading-[1.5]" : "text-ink-soft"}>
          {p}
        </p>
      ))}
    </div>
  );
}

/* audiences + use cases ----------------------------------------------------- */

export function ProductAudience({ solution }: { solution: Solution }) {
  if (!solution.audiences.length && !solution.useCases.length) return null;
  const photo = supportingPhotos(solution)[0];
  return (
    <section className="ground-paper" style={hueVars(solution, "paper")} aria-labelledby="audience-title">
      <div className={clsx(wrap, "py-section")}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <h2 id="audience-title" className="sc-display text-t-2xl">
              Who it is for
            </h2>
            <ul className="mt-10 border-b border-hairline" data-sc-in data-sc-stagger="60">
              {solution.audiences.map((a) => (
                <li key={a} className="border-t border-hairline py-4 font-display text-t-xl leading-tight">
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:pt-3">
            {photo ? <PhotoFrame image={photo} sizes="(min-width: 1024px) 28vw, 100vw" ratio={4 / 3} className="mb-10" /> : null}
            {solution.useCases.length ? (
              <>
                <h3 className="sc-label text-[color:var(--hue)]">Use cases</h3>
                <ul className="mt-5 space-y-3" data-sc-in data-sc-stagger="50">
                  {solution.useCases.map((u) => (
                    <li key={u} className="relative pl-6 leading-snug">
                      <span aria-hidden="true" className="absolute left-0 top-[0.7em] h-px w-3.5 bg-[var(--hue)]" />
                      {u}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* related projects ---------------------------------------------------------- */

export function ProductProjects({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  return (
    <section className="ground-paper" aria-labelledby="projects-title">
      <div className={clsx(wrap, "pb-section")}>
        <div className="grid gap-10 border-t border-hairline pt-[clamp(1.75rem,3.5vw,2.75rem)] lg:grid-cols-12">
          <h2 id="projects-title" className="sc-display text-t-2xl lg:col-span-4">
            Related projects
          </h2>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:col-span-8" data-sc-in data-sc-stagger="70">
            {projects.map((p) => (
              <ProjectCard key={p.slug} project={p} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* the DIMES suite ----------------------------------------------------------- */

export function DimesSuite({ current }: { current: Solution }) {
  if (!DIMES_SLUGS.includes(current.slug)) return null;
  // Field to programme to analysis: the order data moves through the suite.
  const order = ["dimes-collect", "dimes-idms", "dimes-bi"];
  const suite = getSolutionsBySlugs(order);
  return (
    <section className="ground-sunken" aria-labelledby="suite-title">
      <div className={clsx(wrap, "py-section")}>
        <div data-sc-in>
          <h2 id="suite-title" className="sc-display text-t-2xl">
            The DIMES suite
          </h2>
          <p className="mt-5 max-w-measure text-ink-soft">
            DIMES Collect gathers data in the field, offline if needed, and syncs it to DIMES IDMS, where programmes are planned, tracked and reported. DIMES BI turns data from existing collection systems into KPI, budget and map dashboards.
          </p>
        </div>
        <ol className="mt-10 grid gap-10 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-8" data-sc-in data-sc-stagger="70">
          {suite.map((s) => {
            const here = s.slug === current.slug;
            const img = productScreens(s)[0];
            return (
              <li key={s.slug} className="group relative flex flex-col" style={hueVars(s, "sunken")}>
                {img ? (
                  <div className={clsx("md:flex md:h-[22rem] md:items-end", img.kind === "mobile" && "max-w-[9.5rem]", here && "opacity-60")}>
                    <Screen image={img} sizes={img.kind === "mobile" ? "10rem" : "(min-width: 768px) 30vw, 100vw"} className="transition-transform duration-200 ease-out-expo group-hover:-translate-y-1" />
                  </div>
                ) : null}
                <p className="sc-label mt-5">{s.category}</p>
                <h3 className="mt-1 type-card-title leading-tight">
                  {here ? (
                    <span aria-current="page">{s.name}</span>
                  ) : (
                    <Link href={`/solutions/${s.slug}`} className="after:absolute after:inset-0 group-hover:text-[color:var(--hue)]">
                      {s.name}
                    </Link>
                  )}
                </h3>
                <p className="mt-2 max-w-measure-caption type-body-sm text-ink-soft">{here ? "You are on this page." : s.tagline}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* availability + conversion ------------------------------------------------- */

export function ProductAvailability({ solution }: { solution: Solution }) {
  const { ground } = identityOf(solution);
  const dark = ground === "paper" ? "brand" : ground;
  const { primary, secondary } = productActions(solution);
  const lede =
    primary.kind === "visit"
      ? "The platform is live. Open it now, or ask the team for a guided demo."
      : primary.kind === "download"
        ? "Install the Android app directly, or ask the team for a guided demo."
        : "Ask for a demo and the team will show you how it works for your context.";
  const family = familyOf(solution.slug);

  const facts: { label: string; value: React.ReactNode }[] = [
    { label: "Platforms", value: solution.platforms.join(", ") },
    {
      label: "Availability",
      value: solution.externalUrl ? (
        <a href={solution.externalUrl} target="_blank" rel="noopener" className="underline decoration-1 underline-offset-[0.25em] hover:text-[color:var(--hue)]">
          Live at {hostOf(solution.externalUrl)}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        availabilityText(solution)
      ),
    },
    { label: "Category", value: solution.category },
    { label: "Family", value: family?.title.replace(/^The /, "") },
    {
      label: "Sectors",
      value: solution.sectors.length ? (
        <span className="flex flex-wrap gap-x-4 gap-y-1">
          {solution.sectors.map((s) => (
            <Link key={s} href={`/sectors/${s}`} className="link-line hover:text-[color:var(--hue)]">
              {sectorTitle(s)}
            </Link>
          ))}
        </span>
      ) : null,
    },
  ].filter((f) => f.value);

  return (
    <section className={clsx(`ground-${dark}`, "relative isolate overflow-hidden")} style={hueVars(solution, dark)} aria-labelledby="availability-title">
      <ContourField seed={solution.slug.length * 3} peaks={2} className="absolute inset-y-0 right-0 -z-10 h-full w-2/3 text-[color:var(--hue)] opacity-[0.14]" />
      <div className={clsx(wrap, "grid gap-14 py-section lg:grid-cols-12 lg:items-end")}>
        <div className="lg:col-span-6" data-sc-in>
          <h2 id="availability-title" className="sc-display max-w-[14ch] text-t-2xl text-balance md:text-t-3xl">
            See {solution.name} for yourself
          </h2>
          <p className="sc-lede mt-6 max-w-measure-caption text-ink-soft">{lede}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ActionButton action={primary} tone="hue" />
            {secondary ? <ActionButton action={secondary} tone="outline" /> : null}
          </div>
        </div>
        <dl className="grid gap-x-8 sm:grid-cols-2 lg:col-span-5 lg:col-start-8" data-sc-in data-sc-stagger="50">
          {facts.map((f) => (
            <div key={f.label} className={clsx("border-t border-hairline py-4", f.label === "Sectors" && "sm:col-span-2")}>
              <dt className="sc-label">{f.label}</dt>
              <dd className="mt-1.5 font-medium">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* the rest of the portfolio ------------------------------------------------- */

export function OtherSolutions({ current }: { current: Solution }) {
  const skip = new Set([current.slug, ...(DIMES_SLUGS.includes(current.slug) ? DIMES_SLUGS : [])]);
  const order = FAMILIES.flatMap((f) => f.slugs);
  const others = getSolutions()
    .filter((s) => !skip.has(s.slug))
    .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
  if (!others.length) return null;
  return (
    <section className="ground-paper" aria-labelledby="others-title">
      <div className={clsx(wrap, "py-section")}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="others-title" className="sc-display text-t-2xl">
            More GARTS solutions
          </h2>
          <Link href="/solutions" className="link-line pb-1 font-semibold text-accent-text">
            See the full portfolio<span aria-hidden="true"> &rarr;</span>
          </Link>
        </div>
        <ul className="mt-10 grid gap-x-12 border-b border-hairline sm:grid-cols-2" data-sc-in data-sc-stagger="40">
          {others.map((s) => {
            // Too small for a caption: a stock stand-in photo becomes the neutral hue tile instead.
            const hero = heroImage(s);
            const thumb = isIllustrative(hero) ? null : hero;
            return (
              <li key={s.slug} className="group relative flex items-center gap-5 border-t border-hairline py-5" style={hueVars(s, "paper")}>
                <div className="hidden w-24 shrink-0 overflow-hidden rounded-sm border border-hairline bg-surface sm:block" aria-hidden="true">
                  {thumb ? (
                    <Image src={thumb.src} alt="" width={thumb.width} height={thumb.height} sizes="96px" className={clsx("block h-14 w-full object-cover", thumb.kind === "screenshot" ? "object-left-top" : thumb.kind === "mobile" ? "object-top" : "object-center")} />
                  ) : (
                    <span className="block h-14 bg-[color-mix(in_oklab,var(--hue)_14%,var(--sc-surface))]" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="sc-label">{s.category}</p>
                  <h3 className="mt-1 font-display text-t-lg leading-tight">
                    <Link href={`/solutions/${s.slug}`} className="after:absolute after:inset-0 group-hover:text-[color:var(--hue)]">
                      {s.name}
                    </Link>
                  </h3>
                  <p className="mt-1 type-body-sm text-ink-soft">{s.tagline}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
