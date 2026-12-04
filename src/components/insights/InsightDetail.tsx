import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import {
  PROJECT_TYPE_LABEL,
  capabilityTitle,
  resolveImage,
  sectorTitle,
  type Insight,
  type Project,
  type ResolvedImage,
} from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContourField } from "@/components/ui/ContourField";
import { FactList } from "@/components/ui/FactList";
import { MapFigure } from "@/components/insights/MapFigure";
import { EmbedFrame } from "@/components/insights/EmbedFrame";
import { KIND_LABEL, SUNKEN_ACCENT, fmtDate, liveEmbedUrl, slugSeed, titleSize } from "@/components/insights/data";

/* helpers -------------------------------------------------------------------- */

const EMAIL = /([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})/gi;

/** Body text with e-mail addresses made into links. Everything else stays plain. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(EMAIL);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a key={i} href={`mailto:${part}`}>
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}

function InlineLinks({ items }: { items: { href: string; label: string }[] }) {
  return (
    <span className="flex flex-col gap-1">
      {items.map((i) => (
        <Link key={i.href} href={i.href} className="link-line w-fit hover:text-accent-text">
          {i.label}
        </Link>
      ))}
    </span>
  );
}

/* Hero: title, summary and the plate legend --------------------------------------- */

export function InsightHero({ insight }: { insight: Insight }) {
  const kind = KIND_LABEL[insight.kind];
  const sectors = insight.sectors ?? [];
  const capabilities = insight.capabilities ?? [];
  const legend = [
    { label: "Kind", value: liveEmbedUrl(insight) ? `Interactive ${kind.toLowerCase()}` : kind },
    {
      label: "Published",
      value: insight.date ? (
        <time dateTime={insight.date} className="sc-nums">
          {fmtDate(insight.date)}
        </time>
      ) : null,
    },
    {
      label: sectors.length === 1 ? "Sector" : "Sectors",
      value: sectors.length ? <InlineLinks items={sectors.map((s) => ({ href: `/sectors/${s}`, label: sectorTitle(s) }))} /> : null,
    },
    {
      label: capabilities.length === 1 ? "Capability" : "Capabilities",
      value: capabilities.length ? (
        <InlineLinks items={capabilities.map((c) => ({ href: `/what-we-do/${c}`, label: capabilityTitle(c) }))} />
      ) : null,
    },
  ];

  return (
    <section className="ground-paper relative isolate overflow-hidden pt-[calc(var(--header-h)+2.5rem)]" data-sc-act="flow">
      <div className="pointer-events-none absolute inset-0 -z-10" data-sc-parallax="-0.08">
        <ContourField seed={slugSeed(insight.slug)} className="absolute -right-[12%] top-0 h-full w-[80%] text-[color:var(--data)] opacity-[0.12]" />
      </div>
      <div className="mx-auto max-w-site px-gutter pb-14 md:pb-20">
        <Breadcrumbs items={[{ name: "Insights", path: "/insights" }, { name: insight.title, path: `/insights/${insight.slug}` }]} />
        <div className="mt-10 grid gap-x-[clamp(2.5rem,6vw,6rem)] gap-y-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(15rem,1fr)] lg:items-end">
          <div>
            <h1 className={clsx("sc-display max-w-[24ch] text-balance", titleSize(insight.title))}>{insight.title}</h1>
            <p className="sc-lede mt-7 max-w-[54ch] text-ink-soft text-pretty">{insight.summary}</p>
          </div>
          <aside aria-label={`About this ${kind.toLowerCase()}`} className="lg:pb-1.5">
            <FactList items={legend} className="grid-cols-2 lg:grid-cols-1" />
          </aside>
        </div>
      </div>
    </section>
  );
}

/* The image, large ----------------------------------------------------------------- */

export function InsightFigure({ insight, image }: { insight: Insight; image: ResolvedImage }) {
  return (
    <section aria-label={`${KIND_LABEL[insight.kind]} image`} className="ground-paper">
      <div className="mx-auto max-w-site px-gutter">
        <MapFigure
          image={{ src: image.src, alt: image.alt, width: image.width, height: image.height }}
          title={insight.title}
          kindLabel={KIND_LABEL[insight.kind]}
          sizes="(min-width: 1408px) 1240px, calc(100vw - 2.5rem)"
          priority
        />
      </div>
    </section>
  );
}

/* Body ------------------------------------------------------------------------- */

export function InsightBody({ insight, more, actions }: { insight: Insight; more: ResolvedImage[]; actions?: React.ReactNode }) {
  const noun = KIND_LABEL[insight.kind].toLowerCase();
  if (!insight.body.length && !more.length) return null;
  return (
    <section aria-labelledby="insight-body-title" className="ground-paper">
      <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,6vw,6rem)] gap-y-6 px-gutter pb-section pt-[clamp(4rem,8vw,8rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
        <h2 id="insight-body-title" className="sc-display text-t-xl md:text-t-2xl lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start" data-sc-in>
          About this {noun}
        </h2>
        <div>
          <div className="prose-garts" data-sc-in>
            {insight.body.map((p, i) => (
              <p key={i} className={clsx(i === 0 && insight.body.length > 1 && "text-t-lg leading-[1.5] text-ink")}>
                <Linkified text={p} />
              </p>
            ))}
          </div>
          {actions ? <div className="mt-10 flex flex-wrap gap-3">{actions}</div> : null}
          {more.length ? (
            <div className="mt-16 grid gap-10">
              {more.map((img) => (
                <MapFigure
                  key={img.file}
                  image={{ src: img.src, alt: img.alt, width: img.width, height: img.height }}
                  title={insight.title}
                  kindLabel={KIND_LABEL[insight.kind]}
                  sizes="(min-width: 1024px) 60vw, 100vw"
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* The live embed --------------------------------------------------------------------- */

export function InsightEmbed({ insight, ground = "sunken" }: { insight: Insight; ground?: "paper" | "sunken" }) {
  const url = liveEmbedUrl(insight);
  if (!url) return null;
  const noun = KIND_LABEL[insight.kind].toLowerCase();
  const poster = resolveImage(insight.images[0]);
  return (
    <section id="interactive" aria-labelledby="insight-embed-title" className={`ground-${ground}`}>
      <div className={`mx-auto max-w-site px-gutter py-section ${SUNKEN_ACCENT}`}>
        <div className="grid gap-x-10 gap-y-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end" data-sc-in>
          <h2 id="insight-embed-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl">
            Explore the live {noun}
          </h2>
          <p className="max-w-[48ch] text-ink-soft text-pretty md:justify-self-end">
            Pan and zoom the {noun} here. If it does not load, open it in a new tab with the link above the frame.
          </p>
        </div>
        <div className="mt-10 md:mt-14">
          <EmbedFrame url={url} title={`Interactive ${noun}: ${insight.title}`} noun={noun} poster={poster ? poster.src : null} />
        </div>
      </div>
    </section>
  );
}

/* Projects behind it ------------------------------------------------------------------- */

export function InsightProjects({ projects, ground = "paper" }: { projects: Project[]; ground?: "paper" | "sunken" }) {
  if (!projects.length) return null;
  const single = projects.length === 1;
  return (
    <section aria-labelledby="insight-projects-title" className={`ground-${ground}`}>
      <div className={`mx-auto max-w-site px-gutter py-section ${SUNKEN_ACCENT}`}>
        <h2 id="insight-projects-title" className="sc-display text-t-2xl md:text-t-3xl" data-sc-in>
          {single ? "The project behind it" : "The projects behind it"}
        </h2>
        <ul className="mt-10 border-b border-hairline md:mt-14" data-sc-in data-sc-stagger="60">
          {projects.map((p) => {
            const img = resolveImage(p.images[0]);
            return (
              <li
                key={p.slug}
                className="group relative grid gap-x-[clamp(2rem,5vw,5rem)] gap-y-6 border-t border-hairline py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] md:py-10"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-paper-2">
                  {img ? (
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 768px) 40vw, 100vw"
                      className="object-cover transition-transform duration-300 ease-out-expo group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="ground-forest absolute inset-0">
                      <ContourField seed={slugSeed(p.slug)} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-50" />
                    </div>
                  )}
                </div>
                <div className="md:self-center">
                  <p className="sc-label flex flex-wrap gap-x-3 gap-y-1">
                    <span>{PROJECT_TYPE_LABEL[p.type]}</span>
                    {p.countries.length ? <span>{p.countries.join(", ")}</span> : null}
                    {p.year ? <span className="sc-nums">{p.year}</span> : null}
                  </p>
                  <h3 className="mt-3 font-serif text-t-xl leading-[1.08] text-balance">
                    <Link href={`/work/${p.slug}`} className="after:absolute after:inset-0 group-hover:text-accent-text">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-4 max-w-[58ch] text-ink-soft text-pretty">{p.summary}</p>
                  <p aria-hidden="true" className="mt-5 text-[0.95rem] font-semibold text-accent-text">
                    Read about the project
                    <span className="ml-1.5 inline-block transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* More insights: a compact table of contents ------------------------------------------- */

export function MoreInsights({ insights, ground = "sunken" }: { insights: Insight[]; ground?: "paper" | "sunken" }) {
  if (!insights.length) return null;
  return (
    <section aria-labelledby="more-insights-title" className={`ground-${ground}`}>
      <div className={`mx-auto max-w-site px-gutter py-[clamp(4rem,7vw,7rem)] ${SUNKEN_ACCENT}`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="more-insights-title" className="sc-display text-t-xl md:text-t-2xl">
            More insights
          </h2>
          <Link href="/insights" className="link-line inline-flex min-h-11 items-center text-sm font-semibold text-accent-text">
            All insights<span aria-hidden="true">&nbsp;&rarr;</span>
          </Link>
        </div>
        <ul
          className={clsx(
            "mt-8 grid border-t border-ink md:divide-x md:divide-[color:var(--sc-hairline)]",
            insights.length === 3 && "md:grid-cols-[1.25fr_1fr_1fr]",
            insights.length === 2 && "md:grid-cols-[1.25fr_1fr]",
          )}
          data-sc-in
          data-sc-stagger="60"
        >
          {insights.map((i, n) => (
            <li key={i.slug} className={clsx("group relative border-b border-hairline py-6 md:border-b-0 md:py-7", n > 0 && "md:pl-8", n < insights.length - 1 && "md:pr-8")}>
              <p className="sc-label flex flex-wrap gap-x-3">
                <span>{KIND_LABEL[i.kind]}</span>
                {i.date ? <time dateTime={i.date}>{fmtDate(i.date, "short")}</time> : null}
              </p>
              <h3 className="mt-2.5 font-serif text-[1.45rem] leading-[1.12] text-balance">
                <Link href={`/insights/${i.slug}`} className="after:absolute after:inset-0 group-hover:text-accent-text">
                  {i.title}
                </Link>
              </h3>
              {n === 0 ? <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-ink-soft">{i.summary}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
