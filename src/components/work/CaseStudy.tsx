import Link from "next/link";
import clsx from "clsx";
import {
  PROJECT_TYPE_LABEL,
  capabilityTitle,
  sectorTitle,
  type KeyFact,
  type Project,
  type ResolvedImage,
  type Solution,
} from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContourField } from "@/components/ui/ContourField";
import { siteContentWidth, titleSize } from "@/components/ui/titleSize";
import { FactList } from "@/components/ui/FactList";
import { ProjectCard } from "@/components/site/ProjectCard";
import { SolutionCard } from "@/components/site/SolutionCard";
import { WorkFrame, isScreen } from "@/components/work/WorkFrame";
import { slugSeed } from "@/components/work/data";

/* helpers -------------------------------------------------------------------- */

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Hero headline size: the largest step that keeps the title to two lines across the hero's full width (22ch at the large step). */
function caseTitle(title: string) {
  const t = titleSize(title, { width: siteContentWidth, steps: ["lg", "md", "sm"], capCh: { lg: 22 } });
  return clsx(t.className, t.step === "lg" && "max-w-[22ch]");
}

function isUrl(value: string) {
  return /^https?:\/\//i.test(value.trim());
}

function displayUrl(value: string) {
  return value.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

function InlineLinks({ items }: { items: { href: string; label: string }[] }) {
  return (
    <span className="flex flex-col gap-1">
      {items.map((i) => (
        <Link key={i.href} href={i.href} prefetch={false} className="link-line w-fit hover:text-accent-text">
          {i.label}
        </Link>
      ))}
    </span>
  );
}

/* Hero with the plate legend ------------------------------------------------------ */

export function CaseHero({ project, thin }: { project: Project; thin: boolean }) {
  const countries = project.countries;
  const locations = project.locations ?? [];
  const partners = project.partners ?? [];
  const legend = [
    { label: "Client", value: project.client || null },
    { label: "Funder", value: project.funder || null },
    { label: plural(countries.length, "Country", "Countries"), value: countries.length ? countries.join(", ") : null },
    { label: plural(locations.length, "Location", "Locations"), value: locations.length ? locations.join(", ") : null },
    {
      label: plural(project.sectors.length, "Sector", "Sectors"),
      value: project.sectors.length ? <InlineLinks items={project.sectors.map((s) => ({ href: `/sectors/${s}`, label: sectorTitle(s) }))} /> : null,
    },
    {
      label: plural(project.capabilities.length, "Capability", "Capabilities"),
      value: project.capabilities.length ? (
        <InlineLinks items={project.capabilities.map((c) => ({ href: `/what-we-do/${c}`, label: capabilityTitle(c) }))} />
      ) : null,
    },
    { label: "Type", value: PROJECT_TYPE_LABEL[project.type] },
    { label: "Year", value: project.year ? <span className="sc-nums">{project.year}</span> : null },
    { label: "Duration", value: project.duration || null },
    { label: plural(partners.length, "Partner", "Partners"), value: partners.length ? partners.join("; ") : null },
  ];

  return (
    <section className="ground-paper relative isolate overflow-hidden pt-[calc(var(--header-h)+2.5rem)]" data-sc-act="flow">
      <div className="pointer-events-none absolute inset-0 -z-10" data-sc-parallax="-0.08">
        <ContourField seed={slugSeed(project.slug)} className="absolute -right-[12%] top-0 h-full w-[80%] text-[color:var(--data)] opacity-[0.12]" />
      </div>
      <div className="mx-auto max-w-site px-gutter pb-14 md:pb-20">
        <Breadcrumbs
          items={[
            { name: "Our work", path: "/work" },
            { name: project.title, path: `/work/${project.slug}` },
          ]}
        />
        <p className="sc-label mt-10 md:mt-14">
          {thin ? "Project record" : "Case study"}
          <span aria-hidden="true"> / </span>
          {PROJECT_TYPE_LABEL[project.type]}
        </p>
        <h1 className={clsx("sc-display mt-5 leading-[1.02]", caseTitle(project.title))}>{project.title}</h1>
        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-x-12">
          <p className="sc-lede max-w-measure-caption text-ink-soft lg:col-span-5">{project.summary}</p>
          <div className="lg:col-span-7 lg:col-start-6 xl:col-span-6 xl:col-start-7">
            <h2 className="sr-only">Project details</h2>
            <FactList items={legend} columns={2} className="grid-cols-2 gap-x-5 sm:gap-x-8" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* Narrative ------------------------------------------------------------------------ */

interface Chapter {
  id: string;
  title: string;
  paragraphs: string[];
  figure?: ResolvedImage;
}

function NarrativeFigure({ image }: { image: ResolvedImage }) {
  const landscape = isScreen(image) || image.width / image.height >= 1.2;
  if (landscape) {
    return (
      <WorkFrame
        image={image}
        caption={image.alt}
        sizes="(min-width: 1024px) 60vw, 100vw"
        ratio={isScreen(image) ? undefined : Math.min(image.width / image.height, 16 / 9)}
        reveal
        parallax={isScreen(image) ? 0 : 0.5}
        className="my-14 md:my-20"
      />
    );
  }
  return (
    <WorkFrame
      image={image}
      caption={image.alt}
      sizes="(min-width: 768px) 26rem, 90vw"
      ratio={Math.max(image.width / image.height, 0.78)}
      parallax={0.4}
      className="my-14 w-full sm:ml-[12%] sm:w-[72%] md:my-20 lg:ml-[34%] lg:w-[46%]"
    />
  );
}

function Prose({ paragraphs, lead = false }: { paragraphs: string[]; lead?: boolean }) {
  return (
    <>
      {paragraphs.map((p, i) => (
        <p
          key={i}
          className={clsx(
            "max-w-measure text-pretty",
            i > 0 && "mt-5",
            lead && i === 0 ? "type-lead" : "text-t-base leading-[1.7]",
          )}
        >
          {p}
        </p>
      ))}
    </>
  );
}

/**
 * The long-form body. Full and partial case studies get the three chapters
 * with a sticky contents rail; thin records get the same text under plainer
 * headings and no rail. Headings render only where the record has text.
 */
export function CaseNarrative({
  project,
  images,
  thin,
  afterFigure = false,
}: {
  project: Project;
  images: ResolvedImage[];
  thin: boolean;
  /** The lead figure sits directly above: open with a full chapter break so its caption is not read as the brief's. */
  afterFigure?: boolean;
}) {
  const [a, b, ...rest] = images;
  const chapters: Chapter[] = (
    thin
      ? [
          { id: "brief", title: "The brief", paragraphs: project.challenge },
          { id: "what-we-did", title: "What we did", paragraphs: project.approach },
          { id: "result", title: "Result", paragraphs: project.outcome },
        ]
      : [
          { id: "challenge", title: "The challenge", paragraphs: project.challenge },
          { id: "approach", title: "Our approach", paragraphs: project.approach },
          { id: "outcome", title: "The outcome", paragraphs: project.outcome },
        ]
  ).filter((c) => c.paragraphs.length);

  // Interleave imagery: one figure after each of the first two chapters.
  if (chapters[0] && a) chapters[0].figure = a;
  if (chapters[1] && b) chapters[1].figure = b;
  const leftover = [...(chapters[0] ? [] : a ? [a] : []), ...(chapters[1] ? [] : b ? [b] : []), ...rest];

  if (!chapters.length && !leftover.length) return null;

  const contents = [
    ...chapters.map((c) => ({ id: c.id, title: c.title })),
    ...(project.keyFacts?.length ? [{ id: "figures", title: "In figures" }] : []),
    ...(project.methods?.length || project.deliverables?.length ? [{ id: "methods", title: "Methods and deliverables" }] : []),
    { id: "related", title: "Related work" },
  ];

  return (
    <section className="ground-paper" aria-label={thin ? "About this project" : "Case study"}>
      <div className={clsx("mx-auto max-w-site px-gutter pb-section", afterFigure ? "pt-16 md:pt-24" : thin ? "pt-4" : "pt-8 md:pt-12")}>
        <div className="grid gap-10 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-x-16 xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-x-24">
          {thin ? (
            <aside aria-label="About this record">
              <p className="max-w-measure-caption border-l border-hairline-strong pl-5 type-body-sm leading-relaxed text-ink-soft lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:mt-3">
                A short project record: the published detail here is limited, so this page sets out only what is on file. Ask us if you need more on its scope or methods.
              </p>
            </aside>
          ) : (
            <nav aria-label="On this page" className="hidden lg:block">
              <div className="sticky top-[calc(var(--header-h)+2rem)] pt-3">
                <p className="sc-label">On this page</p>
                <ol className="mt-4 border-l border-hairline">
                  {contents.map((c) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`} className="block py-1.5 pl-4 text-t-sm text-ink-soft hover:text-ink focus-visible:text-ink">
                        {c.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}

          <div className="min-w-0 max-w-[58rem]">
            {chapters.map((c, i) => (
              <div key={c.id}>
                <h2 id={c.id} className={clsx("sc-display scroll-mt-[calc(var(--header-h)+2rem)] text-t-xl md:text-t-2xl", i > 0 && "mt-16 md:mt-24")} data-sc-in>
                  {c.title}
                </h2>
                <div className="mt-6 md:mt-8">
                  <Prose paragraphs={c.paragraphs} lead={i === 0 && !thin} />
                </div>
                {c.figure ? <NarrativeFigure image={c.figure} /> : null}
              </div>
            ))}
            {leftover.length ? <FigurePair images={leftover} /> : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function FigurePair({ images }: { images: ResolvedImage[] }) {
  return (
    <div className="mt-16 grid gap-10 sm:grid-cols-12 sm:gap-x-8 md:mt-24">
      {images.map((img, i) => (
        <WorkFrame
          key={img.src}
          image={img}
          caption={img.alt}
          sizes="(min-width: 640px) 45vw, 100vw"
          ratio={i % 2 === 0 ? 4 / 5 : 4 / 3}
          parallax={0.35}
          className={clsx(i % 2 === 0 ? "sm:col-span-5" : "sm:col-span-7 sm:mt-24")}
        />
      ))}
    </div>
  );
}

/* Lead image ------------------------------------------------------------------------ */

export function CaseLeadImage({ image }: { image: ResolvedImage }) {
  const screen = isScreen(image);
  return (
    <div className="ground-paper">
      <div className="mx-auto max-w-site px-gutter">
        <WorkFrame
          image={image}
          caption={image.alt}
          sizes="(min-width: 1408px) 1232px, 92vw"
          ratio={screen ? undefined : Math.min(Math.max(image.width / image.height, 1.6), 2.2)}
          parallax={screen ? 0 : 0.9}
          priority
          frameClassName="shadow-e2"
        />
      </div>
    </div>
  );
}

/** A lead image works full width only when it is landscape (or a screen shown whole). */
export function isLeadWorthy(image: ResolvedImage | undefined) {
  return Boolean(image && (isScreen(image) || image.width / image.height >= 1.3));
}

/* Key figures --------------------------------------------------------------------------- */

function FigureValue({ value }: { value: string }) {
  if (isUrl(value)) {
    return (
      <a href={value} target="_blank" rel="noopener" className="link-line break-all text-accent-text">
        {displayUrl(value)}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  return <>{value}</>;
}

export function CaseFigures({ facts, compact = false }: { facts: KeyFact[]; compact?: boolean }) {
  if (!facts.length) return null;
  if (compact) {
    return (
      <section className="ground-paper" aria-labelledby="figures">
        <div className="mx-auto max-w-site px-gutter pb-16">
          <div className="max-w-[58rem] lg:ml-[16rem] xl:ml-[20rem]">
            <h2 id="figures" className="sc-display scroll-mt-[calc(var(--header-h)+2rem)] text-t-xl">
              Key facts
            </h2>
            <FactList className="mt-6" columns={2} items={facts.map((f) => ({ label: f.label, value: <FigureValue value={f.value} /> }))} />
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="ground-sunken" aria-labelledby="figures">
      <div className="mx-auto grid max-w-site gap-10 px-gutter py-[clamp(4rem,7vw,7.5rem)] lg:grid-cols-12 lg:gap-x-12">
        <h2 id="figures" className="sc-display scroll-mt-[calc(var(--header-h)+2rem)] max-w-[10ch] text-t-2xl lg:col-span-3" data-sc-in>
          The project in figures
        </h2>
        <dl className="flex flex-wrap gap-x-6 sm:gap-x-10 lg:col-span-9" data-sc-in data-sc-stagger="60">
          {facts.map((f) => (
            <div key={f.label} className="flex min-w-0 flex-[1_1_8.5rem] flex-col-reverse justify-end border-t border-hairline-strong pb-6 pt-5 sm:flex-[1_1_12rem]">
              <dt className="sc-label mt-3">{f.label}</dt>
              <dd className={clsx("font-serif leading-[1.05] text-balance", f.value.length > 8 ? "text-t-xl" : "text-t-2xl")}>
                <FigureValue value={f.value} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* Methods and deliverables ------------------------------------------------------------------ */

function RuledList({ items, columns = 1 }: { items: string[]; columns?: 1 | 2 }) {
  return (
    <ul className={clsx("grid gap-x-10", columns === 2 && "sm:grid-cols-2")} data-sc-in data-sc-stagger="40">
      {items.map((m) => (
        <li key={m} className="border-t border-hairline py-3.5 leading-snug">
          {m}
        </li>
      ))}
    </ul>
  );
}

/** Top padding for a section that follows another on the same ground: half a section, so the gap is not doubled. */
const SAME_GROUND_TOP = "pt-[clamp(2.5rem,4.5vw,5.5rem)]";

export function CaseMethods({ project, sameGround = false }: { project: Project; sameGround?: boolean }) {
  const methods = project.methods ?? [];
  const deliverables = project.deliverables ?? [];
  if (!methods.length && !deliverables.length) return null;
  const heading =
    methods.length && deliverables.length ? "Methods and deliverables" : methods.length ? "Methods" : "Deliverables";
  return (
    <section className="ground-paper" aria-labelledby="methods">
      <div className={clsx("mx-auto max-w-site px-gutter pb-section", sameGround ? SAME_GROUND_TOP : "pt-section")}>
        <h2 id="methods" className="sc-display scroll-mt-[calc(var(--header-h)+2rem)] text-t-2xl" data-sc-in>
          {heading}
        </h2>
        <div className="mt-12 grid gap-14 md:mt-16 lg:grid-cols-12 lg:gap-x-12">
          {methods.length ? (
            <div className={deliverables.length ? "lg:col-span-7" : "lg:col-span-9"}>
              {deliverables.length ? <h3 className="sc-label mb-4 text-ink">Methods and tools</h3> : null}
              <RuledList items={methods} columns={methods.length > 5 ? 2 : 1} />
            </div>
          ) : null}
          {deliverables.length ? (
            <div className={methods.length ? "lg:col-span-4 lg:col-start-9" : "lg:col-span-6"}>
              {methods.length ? <h3 className="sc-label mb-4 text-ink">Deliverables</h3> : null}
              <RuledList items={deliverables} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* Related ------------------------------------------------------------------------------------ */

export function CaseSolutions({ solutions }: { solutions: Solution[] }) {
  if (!solutions.length) return null;
  return (
    <section className="ground-sunken" aria-labelledby="solutions-title">
      <div className="mx-auto grid max-w-site gap-12 px-gutter py-section lg:grid-cols-12 lg:gap-x-12">
        <div className="lg:col-span-4" data-sc-in>
          <h2 id="solutions-title" className="sc-display max-w-[12ch] text-t-2xl md:text-t-3xl">
            {plural(solutions.length, "The platform behind this work", "Platforms behind this work")}
          </h2>
        </div>
        <div className={clsx("grid gap-12 lg:col-span-8", solutions.length > 1 && "sm:grid-cols-2")}>
          {solutions.map((s) => (
            <SolutionCard key={s.slug} solution={s} className={solutions.length === 1 ? "max-w-[36rem]" : undefined} />
          ))}
        </div>
      </div>
    </section>
  );
}

export function CaseRelated({ projects, sameGround = false }: { projects: Project[]; sameGround?: boolean }) {
  return (
    <section className="ground-paper" aria-labelledby="related">
      <div className={clsx("mx-auto max-w-site px-gutter pb-section", sameGround ? SAME_GROUND_TOP : "pt-section")}>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="related" className="sc-display scroll-mt-[calc(var(--header-h)+2rem)] text-t-2xl md:text-t-3xl" data-sc-in>
            Related work
          </h2>
          <Link href="/work#index" className="link-line inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text">
            Browse every project<span aria-hidden="true">&nbsp;&rarr;</span>
          </Link>
        </div>
        {projects.length ? (
          <div className="mt-12 grid gap-14 md:mt-16 md:grid-cols-12 md:gap-x-8" data-sc-in data-sc-stagger="60">
            {projects.map((p, i) => (
              <ProjectCard
                key={p.slug}
                project={p}
                className={clsx(i === 0 ? "md:col-span-6" : "md:col-span-3", i === 2 && "md:mt-20")}
                sizes={i === 0 ? "(min-width: 768px) 45vw, 100vw" : "(min-width: 768px) 22vw, 100vw"}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
