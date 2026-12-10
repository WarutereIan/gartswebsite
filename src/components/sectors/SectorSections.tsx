import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import {
  PROJECT_TYPE_LABEL,
  getCapability,
  getSectors,
  resolveImage,
  type Capability,
  type Project,
  type ResolvedImage,
  type Sector,
  type Solution,
} from "@/lib/content";
import { CTA } from "@/lib/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ContourField } from "@/components/ui/ContourField";
import { SolutionCard } from "@/components/site/SolutionCard";
import { SectorFrame } from "@/components/sectors/SectorFrame";
import { isScreen, projectCountLabel } from "@/components/sectors/data";
import { hueVars, isIllustrative } from "@/components/solutions/identity";

/* Hero ------------------------------------------------------------------------ */

export function SectorHero({
  sector,
  image,
  imageSource,
}: {
  sector: Sector;
  image: ResolvedImage | null;
  imageSource?: Project;
}) {
  const topic = (intent: string) => `/contact?${new URLSearchParams({ intent, topic: sector.title })}`;
  return (
    <section className="ground-paper relative isolate overflow-hidden pt-[calc(var(--header-h)+2.5rem)]" data-sc-act="flow">
      <div className="pointer-events-none absolute inset-0 -z-10" data-sc-parallax="-0.08">
        <ContourField
          seed={sector.slug.length + 5}
          className="absolute -left-[8%] top-0 h-full w-[80%] text-[color:var(--data)] opacity-[0.12]"
        />
      </div>
      <div className="mx-auto max-w-site px-gutter pb-16 md:pb-24">
        <Breadcrumbs
          items={[
            { name: "Sectors", path: "/sectors" },
            { name: sector.title, path: `/sectors/${sector.slug}` },
          ]}
        />
        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className={image ? "lg:col-span-7" : "lg:col-span-9"}>
            <h1 className="sc-display max-w-[17ch] text-t-2xl sm:text-t-3xl">{sector.title}</h1>
            <p className="sc-lede mt-7 max-w-measure text-ink-soft">{sector.summary}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={topic("project")}>{CTA.project.label}</ButtonLink>
              <ButtonLink href={topic("proposal")} variant="secondary">
                {CTA.proposal.label}
              </ButtonLink>
            </div>
          </div>
          {image ? (
            <SectorFrame
              image={image}
              ratio={isScreen(image) ? 16 / 10 : 4 / 5}
              sizes="(min-width: 1024px) 34vw, 100vw"
              priority
              parallax={0.4}
              className="lg:col-span-4 lg:col-start-9"
              frameClassName="shadow-e2"
              caption={
                imageSource ? (
                  <>
                    <span className="sc-label">From the record</span>{" "}
                    <Link href={`/work/${imageSource.slug}`} className="link-inline hover:text-ink">
                      {imageSource.title}
                    </Link>
                  </>
                ) : null
              }
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* Intro and countries legend ------------------------------------------------------ */

export function SectorIntro({
  sector,
  projectCount,
  countries,
}: {
  sector: Sector;
  projectCount: number;
  countries: { country: string; count: number }[];
}) {
  const [first, ...rest] = sector.intro;
  if (!first && !countries.length) return null;
  const max = countries[0]?.count ?? 1;
  return (
    <section className="ground-paper" aria-labelledby="intro-title">
      <div className="mx-auto grid max-w-site gap-14 px-gutter pb-section lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7" data-sc-in>
          <h2 id="intro-title" className="sr-only">
            About this sector
          </h2>
          {first ? <p className="type-lead">{first}</p> : null}
          {rest.map((p) => (
            <p key={p.slice(0, 40)} className="sc-body mt-6">
              {p}
            </p>
          ))}
        </div>

        {projectCount ? (
          <aside aria-labelledby="legend-title" className="lg:col-span-4 lg:col-start-9 lg:pt-2" data-sc-in>
            <h3 id="legend-title" className="sc-label text-ink">
              Legend
            </h3>
            <dl className="mt-4 border-t border-hairline-strong">
              <div className="flex items-baseline justify-between gap-4 border-b border-hairline py-3">
                <dt className="text-t-sm text-ink-soft">Recorded projects</dt>
                <dd className="sc-nums font-semibold">{projectCount}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-hairline py-3">
                <dt className="text-t-sm text-ink-soft">Capabilities applied</dt>
                <dd className="sc-nums font-semibold">{sector.capabilities.length}</dd>
              </div>
            </dl>
            {countries.length ? (
              <>
                <h3 className="sc-label mt-8">Countries, by project</h3>
                <ul className="mt-3 space-y-2.5">
                  {countries.map((c) => (
                    <li key={c.country} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_2ch] items-center gap-3 text-t-sm">
                      <span className="truncate">{c.country}</span>
                      <span aria-hidden="true" className="h-1.5 rounded-full bg-[color:color-mix(in_oklab,var(--data)_14%,transparent)]">
                        <span
                          className="block h-full rounded-full bg-[color:var(--data)]"
                          style={{ width: `${Math.max(8, Math.round((c.count / max) * 100))}%` }}
                        />
                      </span>
                      <span className="sc-nums text-right font-semibold">
                        {c.count}
                        <span className="sr-only"> {c.count === 1 ? "project" : "projects"}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </aside>
        ) : null}
      </div>
    </section>
  );
}

/* Challenges -------------------------------------------------------------------- */

export function SectorChallenges({ sector }: { sector: Sector }) {
  if (!sector.challenges.length) return null;
  return (
    <section className="ground-sunken relative isolate overflow-hidden" aria-labelledby="challenges-title">
      <div className="mx-auto grid max-w-site gap-12 px-gutter py-section lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-4">
          <h2 id="challenges-title" className="sc-display max-w-[12ch] text-t-2xl md:text-t-3xl lg:sticky lg:top-[calc(var(--header-h)+2rem)]" data-sc-in>
            Challenges we address
          </h2>
        </div>
        <ul className="border-b border-hairline-strong lg:col-span-8" data-sc-in data-sc-stagger="60">
          {sector.challenges.map((c) => (
            <li key={c} className="grid gap-x-10 border-t border-hairline-strong py-6 md:grid-cols-8 md:py-7">
              <p className="font-display text-t-xl leading-[1.12] text-pretty md:col-span-6 md:text-[1.6rem]">{c}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Capabilities -------------------------------------------------------------------- */

export function SectorCapabilities({ sector }: { sector: Sector }) {
  const capabilities = sector.capabilities.map((c) => getCapability(c)).filter((c): c is Capability => Boolean(c));
  if (!capabilities.length) return null;
  return (
    <section className="ground-paper" aria-labelledby="capabilities-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10" data-sc-in>
          <h2 id="capabilities-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl lg:col-span-7">
            The capabilities behind the work
          </h2>
          <p className="sc-body max-w-measure-caption lg:col-span-5 lg:pb-2">
            Each links to the full capability: what it covers, the services and deliverables, and the methods we use.
          </p>
        </div>
        <ul className="mt-12 border-b border-hairline md:mt-16" data-sc-in data-sc-stagger="60">
          {capabilities.map((c) => (
            <li key={c.slug} className="group relative border-t border-hairline">
              <div className="grid gap-3 py-7 md:grid-cols-12 md:gap-x-10 md:py-9">
                <h3 className="font-display text-t-xl leading-[1.1] md:col-span-5 md:text-t-2xl">
                  <Link
                    href={`/what-we-do/${c.slug}`}
                    className="rounded-sm after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text"
                  >
                    {c.title}
                  </Link>
                </h3>
                <p className="max-w-measure text-pretty text-ink-soft md:col-span-6 md:pt-2">{c.summary}</p>
                <span
                  aria-hidden="true"
                  className="hidden text-t-lg text-accent-text transition-transform duration-200 group-hover:translate-x-1 md:col-span-1 md:block md:pt-1 md:text-right"
                >
                  &rarr;
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Projects ---------------------------------------------------------------------- */

export function SectorProjects({ sector, projects }: { sector: Sector; projects: Project[] }) {
  if (!projects.length) return null;
  // Visual slots go to the strongest records that have imagery (skipping any
  // whose lead image already fronts the page); the rest of the record follows
  // as a scannable index, in the same ranked order.
  const heroFile = sector.image?.file;
  const withImages = projects.filter((p) => resolveImage(p.images[0]) && p.images[0].file !== heroFile);
  const lead = withImages[0];
  const pair = withImages.slice(1, 3);
  const shown = new Set([lead, ...pair].filter(Boolean).map((p) => p!.slug));
  const rest = projects.filter((p) => !shown.has(p.slug));
  const leadImg = lead ? resolveImage(lead.images[0]) : null;

  return (
    <section className="ground-paper border-t border-hairline" aria-labelledby="projects-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4" data-sc-in>
          <h2 id="projects-title" className="sc-display max-w-[18ch] text-t-2xl md:text-t-3xl">
            Projects on record
          </h2>
          <p className="sc-label sc-nums text-ink">
            {projectCountLabel(projects.length)} in {sector.title}
          </p>
        </div>

        {lead && leadImg ? (
          <article className="group relative mt-12 grid gap-8 md:mt-16 lg:grid-cols-12 lg:items-center lg:gap-x-10">
            <SectorFrame
              image={leadImg}
              ratio={isScreen(leadImg) ? 16 / 10 : 3 / 2}
              sizes="(min-width: 1024px) 56vw, 100vw"
              parallax={0.4}
              className="lg:col-span-7"
            />
            <div className="lg:col-span-5" data-sc-in>
              <ProjectMeta project={lead} />
              <h3 className="mt-3 font-display text-t-xl leading-[1.08] text-balance md:text-t-2xl">
                <Link href={`/work/${lead.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
                  {lead.title}
                </Link>
              </h3>
              <p className="sc-body mt-5">{lead.summary}</p>
              <p className="mt-6 text-t-sm font-semibold text-accent-text">
                <span className="underline decoration-1 underline-offset-[0.25em] group-hover:decoration-2">
                  {lead.caseStudyStrength === "full" ? "Read the case study" : "View the project"}
                </span>
                <span aria-hidden="true" className="ml-2">
                  &rarr;
                </span>
              </p>
            </div>
          </article>
        ) : null}

        {pair.length ? (
          <div className={clsx("mt-16 grid gap-x-10 gap-y-14 md:mt-20", pair.length > 1 && "sm:grid-cols-2")} data-sc-in data-sc-stagger="80">
            {pair.map((p, i) => (
              <SectorProjectCard
                key={p.slug}
                project={p}
                className={clsx(pair.length > 1 && i === 1 && "sm:mt-16")}
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 45vw, 100vw"
              />
            ))}
          </div>
        ) : null}

        {rest.length ? (
          <div className="mt-16 md:mt-24">
            <h3 className="sc-label text-ink">{lead ? "Also on record" : "On record"}</h3>
            <ul className="mt-4 border-b border-hairline" data-sc-in data-sc-stagger="40">
              {rest.map((p) => (
                <li key={p.slug} className="group relative border-t border-hairline">
                  <div className="grid gap-x-8 gap-y-1.5 py-5 md:grid-cols-12 md:items-baseline">
                    <p className="text-t-base font-semibold leading-snug text-balance md:col-span-7">
                      <Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
                        {p.title}
                      </Link>
                    </p>
                    <p className="sc-label flex flex-wrap gap-x-3 md:col-span-5 md:justify-end">
                      <span>{PROJECT_TYPE_LABEL[p.type]}</span>
                      {p.countries.length ? <span>{p.countries.join(", ")}</span> : null}
                      {p.year ? <span className="sc-nums">{p.year}</span> : null}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-12">
          <ButtonLink href="/work" variant="secondary" arrow>
            See all our work
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/**
 * Same label schema as the shared ProjectCard, but the image sits in a
 * SectorFrame so interface screenshots and flyers are shown whole.
 */
function SectorProjectCard({ project, className, sizes }: { project: Project; className?: string; sizes: string }) {
  const img = resolveImage(project.images[0]);
  return (
    <article className={clsx("group relative flex flex-col", className)}>
      {img ? <SectorFrame image={img} ratio={4 / 3} sizes={sizes} parallax={0.3} /> : null}
      <div className="mt-4">
        <ProjectMeta project={project} />
      </div>
      <h3 className="mt-2 text-t-lg font-semibold leading-snug text-balance">
        <Link href={`/work/${project.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
          {project.title}
        </Link>
      </h3>
      <p className="mt-2 max-w-measure type-body-sm text-ink-soft">{project.summary}</p>
    </article>
  );
}

function ProjectMeta({ project }: { project: Project }) {
  return (
    <p className="sc-label flex flex-wrap gap-x-3">
      <span>{PROJECT_TYPE_LABEL[project.type]}</span>
      {project.countries.length ? <span>{project.countries.join(", ")}</span> : null}
      {project.year ? <span className="sc-nums">{project.year}</span> : null}
    </p>
  );
}

/* Solutions ----------------------------------------------------------------------- */

export function SectorSolutions({ solutions }: { solutions: Solution[] }) {
  if (!solutions.length) return null;
  const [lead, ...others] = solutions;
  return (
    <section className="ground-midnight relative isolate overflow-hidden" aria-labelledby="solutions-title">
      <ContourField seed={41} className="absolute -right-[12%] top-0 -z-10 h-full w-[65%] text-[color:var(--data)] opacity-[0.12]" />
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10" data-sc-in>
          <h2 id="solutions-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl lg:col-span-7">
            Platforms that apply here
          </h2>
          <p className="sc-body max-w-measure-caption lg:col-span-5 lg:pb-2">
            GARTS products used in this sector, each with its own page, features and ways to get started.
          </p>
        </div>
        <div className={clsx("mt-12 grid gap-14 md:mt-16", others.length && "lg:grid-cols-12 lg:gap-x-12")}>
          <SolutionCard solution={lead} className={others.length ? "lg:col-span-7" : "max-w-3xl"} />
          {others.length ? (
            <ul className="self-start border-b border-hairline lg:col-span-5" data-sc-in data-sc-stagger="60">
              {others.map((s) => (
                <SolutionRow key={s.slug} solution={s} />
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function SolutionRow({ solution }: { solution: Solution }) {
  const img = resolveImage(solution.images.find((i) => i.kind === "screenshot") ?? solution.images[0]);
  // A stock stand-in photo would read as a product screen at this size: show a neutral hue tile instead.
  const illustrative = isIllustrative(img);
  return (
    <li className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 border-t border-hairline py-5">
      <div>
        <p className="sc-label">{solution.category}</p>
        <h3 className="mt-1 type-card-title leading-tight">
          <Link href={`/solutions/${solution.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-accent-text">
            {solution.name}
          </Link>
        </h3>
        <p className="mt-1.5 type-body-sm text-ink-soft">{solution.tagline}</p>
      </div>
      {img && illustrative ? (
        <div
          aria-hidden="true"
          className="aspect-[4/3] w-24 rounded-sm border border-hairline bg-[color-mix(in_oklab,var(--hue)_22%,var(--sc-surface))] sm:w-32"
          style={hueVars(solution, "midnight")}
        />
      ) : img ? (
        <div className="relative aspect-[4/3] w-24 overflow-hidden rounded-sm border border-hairline bg-surface sm:w-32">
          <Image src={img.src} alt="" fill sizes="8rem" className="object-cover object-top" />
        </div>
      ) : null}
    </li>
  );
}

/* Other sectors --------------------------------------------------------------- */

export function OtherSectors({ current }: { current: string }) {
  const others = getSectors().filter((s) => s.slug !== current);
  if (!others.length) return null;
  return (
    <nav className="ground-paper" aria-labelledby="other-sectors-title">
      <div className="mx-auto grid max-w-site gap-8 px-gutter py-section lg:grid-cols-12 lg:gap-x-10">
        <h2 id="other-sectors-title" className="sc-display text-t-xl md:text-t-2xl lg:col-span-4" data-sc-in>
          Other sectors
        </h2>
        <ul className="border-b border-hairline lg:col-span-7 lg:col-start-6" data-sc-in data-sc-stagger="50">
          {others.map((s) => (
            <li key={s.slug} className="border-t border-hairline">
              <Link href={`/sectors/${s.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                <span className="font-display text-t-lg leading-tight group-hover:text-accent-text">{s.title}</span>
                <span aria-hidden="true" className="text-accent-text transition-transform duration-200 group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
