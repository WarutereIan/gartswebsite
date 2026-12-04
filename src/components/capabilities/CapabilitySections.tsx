import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { PROJECT_TYPE_LABEL, getCapabilities, resolveImage, type Capability, type Insight, type Project, type ResolvedImage, type Solution } from "@/lib/content";
import { MediaFrame, isScreen } from "@/components/capabilities/MediaFrame";
import { ContourField } from "@/components/ui/ContourField";
import { darkHairlines } from "@/components/capabilities/darkHairlines";
import { ProjectCard } from "@/components/site/ProjectCard";
import { SolutionCard } from "@/components/site/SolutionCard";

/* Overview ------------------------------------------------------------------ */

export function CapabilityOverview({ capability, images }: { capability: Capability; images: ResolvedImage[] }) {
  const [lead, , inset] = images;
  const [first, ...rest] = capability.intro;
  if (!first) return null;
  return (
    <section className="ground-paper" aria-labelledby="overview-title">
      <div className="mx-auto grid max-w-site gap-12 px-gutter pb-section lg:grid-cols-12 lg:gap-x-10">
        {lead ? (
          <div className="relative lg:col-span-7">
            <MediaFrame
              image={lead}
              sizes="(min-width: 1024px) 55vw, 100vw"
              priority
              reveal
              parallax={0.6}
              position={isScreen(lead) ? "top" : "center"}
              ratio={isScreen(lead) ? 16 / 10 : undefined}
              frameClassName="shadow-e2"
            />
            {inset ? (
              <MediaFrame
                image={inset}
                sizes="(min-width: 1024px) 22vw, 60vw"
                parallax={0}
                ratio={4 / 3}
                position={isScreen(inset) ? "top" : "center"}
                className="relative z-10 -mt-16 ml-auto w-[62%] sm:w-[48%] lg:-mr-10 lg:-mt-24 lg:w-[46%]"
                frameClassName="border-4 border-[color:var(--sc-canvas)] shadow-e3"
              />
            ) : null}
          </div>
        ) : null}
        <div className={clsx("lg:pt-2", lead ? "lg:col-span-5 lg:pl-6" : "lg:col-span-8")} data-sc-in>
          <h2 id="overview-title" className="sc-label">
            What {capability.title} covers
          </h2>
          <p className="mt-5 font-serif text-t-lg leading-[1.28] text-pretty md:text-[1.7rem]">{first}</p>
          {rest.map((p) => (
            <p key={p.slice(0, 32)} className="sc-body mt-5">
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Problems ------------------------------------------------------------------ */

export function CapabilityProblems({ capability, images }: { capability: Capability; images: ResolvedImage[] }) {
  if (!capability.problems.length) return null;
  const [, side, , extra] = images;
  return (
    <section className="ground-sunken" aria-labelledby="problems-title">
      <div className="mx-auto grid max-w-site gap-12 px-gutter py-section lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <div>
          <h2 id="problems-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl" data-sc-in>
            The problems we are asked to solve
          </h2>
          {side ? (
            <MediaFrame
              image={side}
              sizes="(min-width: 1024px) 30vw, 100vw"
              ratio={isScreen(side) ? 16 / 10 : 4 / 3}
              position={isScreen(side) ? "top" : "center"}
              className="mt-12 hidden lg:block"
              parallax={0.5}
            />
          ) : null}
          {extra ? (
            <MediaFrame
              image={extra}
              sizes="(min-width: 1024px) 22vw, 100vw"
              ratio={4 / 3}
              className="ml-auto mt-6 hidden w-3/4 lg:block"
              parallax={0.3}
            />
          ) : null}
        </div>
        <ul className="grid content-start gap-x-10 sm:grid-cols-2" data-sc-in data-sc-stagger="60">
          {capability.problems.map((p) => (
            <li key={p} className="border-t border-hairline-strong py-6">
              <ProblemMark />
              <p className="mt-3 text-t-lg leading-snug text-pretty">{p}</p>
            </li>
          ))}
        </ul>
        {side ? (
          <MediaFrame
            image={side}
            sizes="100vw"
            ratio={isScreen(side) ? 16 / 10 : 4 / 3}
            position={isScreen(side) ? "top" : "center"}
            className="lg:hidden"
            parallax={0}
          />
        ) : null}
      </div>
    </section>
  );
}

function ProblemMark() {
  // A small open contour ring: the site's spatial device at glyph scale.
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" className="size-5 text-[color:var(--data)]">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="10" cy="10" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

/* Services and deliverables ---------------------------------------------------- */

export function CapabilityServices({ capability }: { capability: Capability }) {
  if (!capability.services.length && !capability.deliverables.length) return null;
  return (
    <section className="ground-paper" aria-labelledby="services-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <h2 id="services-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl" data-sc-in>
          Services and what you receive
        </h2>
        <div className="mt-12 grid gap-14 md:mt-16 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-16">
          {capability.services.length ? (
            <dl className="border-b border-hairline">
              {capability.services.map((s, i) => (
                <div
                  key={s.title}
                  className={clsx(
                    "grid gap-3 border-t border-hairline py-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10",
                    i === 0 && "border-hairline-strong",
                  )}
                  data-sc-in
                >
                  <dt className="font-serif text-t-xl leading-[1.08] text-balance">{s.title}</dt>
                  <dd className="max-w-[58ch] text-pretty text-ink-soft md:pt-1.5">{s.body}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {capability.deliverables.length ? (
            <aside
              aria-labelledby="deliverables-title"
              style={darkHairlines}
              className="ground-forest relative isolate self-start overflow-hidden rounded-lg p-8 shadow-e2 md:p-10 lg:sticky lg:top-[calc(var(--header-h)+2rem)]"
              data-sc-in
            >
              <ContourField seed={capability.slug.length * 7} className="absolute -right-24 -top-16 -z-10 h-64 w-96 text-[color:var(--data)] opacity-25" />
              <h3 id="deliverables-title" className="font-serif text-t-xl leading-tight">
                Deliverables
              </h3>
              <p className="mt-2 text-sm text-ink-soft">What you hold at the end of the work.</p>
              <ul className="mt-6 space-y-3.5">
                {capability.deliverables.map((d) => (
                  <li key={d} className="flex gap-3 leading-snug">
                    <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-accent">
                      <path d="M2.5 8.5 6.5 12 13.5 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* Methods and tools legend ---------------------------------------------------- */

export function CapabilityMethods({ capability }: { capability: Capability }) {
  const methods = capability.methods;
  if (!methods.length) return null;
  // Short tool names (languages, platforms) pair up even on phones; longer
  // method descriptions keep a single column until there is room.
  const short = methods.reduce((n, m) => n + m.length, 0) / methods.length < 20;
  const cols = clsx(short && methods.length >= 10 && "columns-2", methods.length >= 12 ? "sm:columns-2 lg:columns-3" : "sm:columns-2");
  return (
    <section className="ground-midnight relative isolate overflow-hidden" style={darkHairlines} aria-labelledby="methods-title">
      <ContourField seed={capability.slug.length * 13} className="absolute -right-[15%] top-0 -z-10 h-full w-[70%] text-[color:var(--data)] opacity-[0.1]" />
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-hairline-strong pb-6" data-sc-in>
          <div>
            <h2 id="methods-title" className="sc-display text-t-2xl md:text-t-3xl">
              Methods and tools
            </h2>
            <p className="sc-body mt-4 max-w-[52ch]">The methods, standards and technology this work draws on, set out as a legend.</p>
          </div>
          <p className="sc-label sc-nums">
            Legend · {methods.length} {methods.length === 1 ? "entry" : "entries"}
          </p>
        </div>
        <ul className={clsx("mt-2 gap-x-12", cols)} data-sc-in data-sc-stagger="30">
          {methods.map((m) => (
            <li key={m} className="flex break-inside-avoid items-start gap-3 border-b border-hairline py-3.5 text-[0.95rem] leading-snug">
              <span aria-hidden="true" className="mt-[0.45em] h-[2px] w-4 shrink-0 bg-[color:var(--data)]" />
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Related solutions ----------------------------------------------------------- */

export function CapabilitySolutions({ solutions }: { solutions: Solution[] }) {
  if (!solutions.length) return null;
  const n = solutions.length;
  // Two staggered columns for even counts (an editorial offset, not a uniform
  // grid); a three-up row for odd counts so no column is left short.
  const staggered = n % 2 === 0 && n !== 6;
  const left = solutions.filter((_, i) => i % 2 === 0);
  const right = solutions.filter((_, i) => i % 2 === 1);
  return (
    <section className="ground-paper" aria-labelledby="solutions-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <div data-sc-in>
          <h2 id="solutions-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl">
            Related solutions
          </h2>
          <p className="sc-body mt-5 max-w-[56ch]">GARTS platforms where this capability is put into practice, each with its own page.</p>
        </div>
        {n === 1 ? (
          <div className="mt-12 max-w-2xl md:mt-16" data-sc-in>
            <SolutionCard solution={solutions[0]} />
          </div>
        ) : staggered ? (
          <div className="mt-12 grid gap-14 sm:grid-cols-2 sm:gap-x-10 md:mt-16 lg:gap-x-16">
            <div className="flex flex-col gap-14" data-sc-in data-sc-stagger="60">
              {left.map((s) => (
                <SolutionCard key={s.slug} solution={s} />
              ))}
            </div>
            <div className="flex flex-col gap-14 sm:pt-24" data-sc-in data-sc-stagger="60">
              {right.map((s) => (
                <SolutionCard key={s.slug} solution={s} />
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 md:mt-16 lg:grid-cols-3" data-sc-in data-sc-stagger="60">
            {solutions.map((s, i) => (
              <SolutionCard key={s.slug} solution={s} className={clsx(n % 2 === 1 && i === n - 1 && "sm:max-lg:col-span-2 sm:max-lg:w-1/2")} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* Related projects ------------------------------------------------------------ */

export function CapabilityProjects({ capability, projects }: { capability: Capability; projects: Project[] }) {
  if (!projects.length) return null;
  // Projects with imagery read as atlas plates; projects on record without
  // imagery are set as a plain index below rather than as empty picture frames.
  const plates = projects.filter((p) => resolveImage(p.images[0]));
  const entries = projects.filter((p) => !resolveImage(p.images[0]));
  const n = plates.length;
  const threeCol = n >= 5 || n === 3;
  return (
    <section className="ground-sunken" aria-labelledby="projects-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="flex flex-wrap items-end justify-between gap-6" data-sc-in>
          <h2 id="projects-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl">
            Related work
          </h2>
          <Link
            href={`/work?capability=${capability.slug}`}
            className="pressable inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline decoration-[color:var(--accent-text)] decoration-1 underline-offset-[0.25em] hover:decoration-2"
          >
            All {capability.title} work <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
        {n ? (
          <div
            className={clsx("mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 md:mt-16", threeCol && "lg:grid-cols-3")}
            data-sc-in
            data-sc-stagger="60"
          >
            {plates.map((p, i) => (
              <ProjectCard
                key={p.slug}
                project={p}
                className={clsx(n === 5 && i === 0 && "lg:col-span-2", n % 2 === 1 && i === n - 1 && !threeCol && "sm:col-span-2 sm:w-1/2")}
                sizes={threeCol ? "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" : "(min-width: 640px) 45vw, 100vw"}
              />
            ))}
          </div>
        ) : null}
        {entries.length ? (
          <div className={clsx("grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] lg:gap-10", n ? "mt-16 md:mt-20" : "mt-12 md:mt-16")}>
            <h3 className="sc-label lg:pt-6">{n ? "Also on record" : "On record"}</h3>
            <ul className="border-b border-hairline-strong" data-sc-in data-sc-stagger="60">
              {entries.map((p) => {
                const place = p.countries.join(", ");
                return (
                  <li key={p.slug} className="border-t border-hairline-strong">
                    <article className="group relative grid gap-x-10 gap-y-2 py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                      <div>
                        <p className="sc-label flex flex-wrap gap-x-3">
                          <span>{PROJECT_TYPE_LABEL[p.type]}</span>
                          {place ? <span>{place}</span> : null}
                          {p.year ? <span className="sc-nums">{p.year}</span> : null}
                        </p>
                        <h4 className="mt-2 text-t-lg font-semibold leading-snug text-balance">
                          <Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 group-hover:underline">
                            {p.title}
                          </Link>
                        </h4>
                      </div>
                      <p className="max-w-[60ch] text-sm text-ink-soft md:pt-6">{p.summary}</p>
                    </article>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* Maps and dashboards ----------------------------------------------------------- */

export function CapabilityInsights({ capability, insights }: { capability: Capability; insights: Insight[] }) {
  if (!insights.length) return null;
  return (
    <section className="ground-paper" aria-labelledby="insights-title">
      <div className="mx-auto max-w-site px-gutter pb-4 pt-section md:pb-6">
        <div className="flex flex-wrap items-end justify-between gap-6" data-sc-in>
          <div>
            <h2 id="insights-title" className="sc-display max-w-[18ch] text-t-2xl md:text-t-3xl">
              Maps and dashboards
            </h2>
            <p className="sc-body mt-5 max-w-[56ch]">Published outputs from {capability.title} work, each with its own page.</p>
          </div>
          <Link
            href="/insights"
            className="pressable inline-flex min-h-11 items-center gap-2 font-semibold text-accent-text underline decoration-1 underline-offset-[0.25em] hover:decoration-2"
          >
            All insights <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
        <ul className="mt-12 grid gap-x-12 border-b border-hairline md:mt-14 lg:grid-cols-2" data-sc-in data-sc-stagger="60">
          {insights.map((i) => {
            const img = resolveImage(i.images[0]);
            const year = i.date?.slice(0, 4);
            return (
              <li key={i.slug} className="border-t border-hairline">
                <article className="group relative grid grid-cols-[6.5rem_minmax(0,1fr)] gap-5 py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-7">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-hairline bg-surface">
                    {img ? (
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(min-width: 640px) 9rem, 6.5rem"
                        className="object-cover transition-transform duration-300 ease-out-expo group-hover:scale-[1.04]"
                      />
                    ) : (
                      <ContourField seed={i.slug.length * 11} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-40" />
                    )}
                  </div>
                  <div>
                    <p className="sc-label flex flex-wrap gap-x-3">
                      <span>{INSIGHT_KIND[i.kind]}</span>
                      {year ? <span className="sc-nums">{year}</span> : null}
                    </p>
                    <h3 className="mt-2 font-semibold leading-snug text-balance">
                      <Link href={`/insights/${i.slug}`} className="after:absolute after:inset-0 group-hover:text-accent-text">
                        {i.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-ink-soft">{i.summary}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const INSIGHT_KIND: Record<Insight["kind"], string> = {
  map: "Map",
  dashboard: "Dashboard",
  news: "News",
  report: "Report",
  opportunity: "Opportunity",
};

/* Other capabilities ---------------------------------------------------------- */

export function OtherCapabilities({ current }: { current: string }) {
  const others = getCapabilities().filter((c) => c.slug !== current);
  return (
    <nav aria-labelledby="other-capabilities-title" className="ground-paper">
      <div className="mx-auto max-w-site px-gutter py-16 md:py-20">
        <h2 id="other-capabilities-title" className="sc-label">
          Other capabilities
        </h2>
        <ul className="mt-6 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((c) => (
            <li key={c.slug} className="border-t border-hairline-strong">
              <Link href={`/what-we-do/${c.slug}`} className="group flex min-h-16 items-center justify-between gap-4 py-5">
                <span className="font-serif text-t-lg leading-tight group-hover:text-accent-text">{c.title}</span>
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
