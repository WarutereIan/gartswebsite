import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { getFeaturedProjects, PROJECT_TYPE_LABEL, resolveImages, type Project } from "@/lib/content";
import { firstSentence } from "./plates";

const HERO_FILE = "2025_09_LKM-MTE-61";

function meta(p: Project) {
  return [PROJECT_TYPE_LABEL[p.type], p.countries.join(", "), p.year ?? ""].filter(Boolean);
}

/** Challenge, approach, outcome: the first sentence of each, verbatim. */
function Teaser({ p, compact = false }: { p: Project; compact?: boolean }) {
  const rows = [
    { label: "Challenge", text: firstSentence(p.challenge[0]) },
    { label: "Approach", text: firstSentence(p.approach[0]) },
    { label: "Outcome", text: firstSentence(p.outcome[0]) },
  ].filter((r) => r.text);
  if (!rows.length) return null;
  return (
    <dl className={clsx("mt-7 space-y-5", compact && "space-y-4")}>
      {rows.map((r) => (
        <div key={r.label} className="grid gap-x-6 gap-y-1 sm:grid-cols-[6.5rem_minmax(0,1fr)]">
          <dt className="sc-label pt-[0.2em]">{r.label}</dt>
          <dd className={clsx("max-w-measure text-ink-soft", compact && "type-body-sm")}>{r.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function WorkPlate() {
  const featured = getFeaturedProjects();
  const rank = (p: Project) => (p.caseStudyStrength === "full" ? 0 : p.caseStudyStrength === "partial" ? 1 : 2);
  const withImage = (p: Project) => resolveImages(p.images).some((i) => !i.file.startsWith(HERO_FILE));
  const ordered = [...featured].sort((a, b) => rank(a) - rank(b) || Number(withImage(b)) - Number(withImage(a)));
  const [lead, second, ...rest] = ordered;
  if (!lead) return null;

  const leadImg = resolveImages(lead.images).find((i) => !i.file.startsWith(HERO_FILE));
  const secondImg = second ? resolveImages(second.images).find((i) => !i.file.startsWith(HERO_FILE)) : undefined;

  return (
    <section id="selected-work" data-ground="paper" aria-labelledby="work-title" className="ground-paper" data-sc-act="flow">
      <div className="atlas-wrap py-section">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <h2 id="work-title" className="sc-display text-t-2xl md:text-t-3xl">
            Selected work
          </h2>
          <Link href="/work" className="link-line inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text">
            All projects<span aria-hidden="true">&nbsp;&rarr;</span>
          </Link>
        </div>

        {/* Lead spread: media column with an image that moves inside its frame. */}
        <article className="mt-12 grid gap-x-[clamp(2rem,5vw,5.5rem)] gap-y-10 md:mt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]" aria-labelledby={`work-${lead.slug}`}>
          {leadImg ? (
            <figure className="m-0">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-paper-2 lg:aspect-[5/6]">
                <div className="absolute inset-x-0 -inset-y-[9%]" data-sc-parallax="-1.1">
                  <Image src={leadImg.src} alt={leadImg.alt} fill sizes="(min-width: 1024px) 44vw, 100vw" className="object-cover" />
                </div>
              </div>
              <figcaption className="mt-3 type-body-sm text-ink-soft">{leadImg.alt}.</figcaption>
            </figure>
          ) : null}
          <div className="lg:pt-10" data-sc-in>
            <p className="sc-label flex flex-wrap gap-x-3">
              {meta(lead).map((m) => (
                <span key={m}>{m}</span>
              ))}
            </p>
            <h3 id={`work-${lead.slug}`} className="mt-3 max-w-[22ch] font-serif text-t-xl leading-[1.08] md:text-t-2xl">
              <Link href={`/work/${lead.slug}`} className="link-line hover:text-accent-text">
                {lead.title}
              </Link>
            </h3>
            {lead.client ? <p className="mt-3 type-body-sm text-ink-soft">For {lead.client}</p> : null}
            <Teaser p={lead} />
            <Link href={`/work/${lead.slug}`} className="link-line mt-8 inline-flex min-h-11 items-center font-semibold text-accent-text">
              Read the case study<span aria-hidden="true">&nbsp;&rarr;</span>
            </Link>
          </div>
        </article>

        {/* Second entry: mirrored and smaller, so the spread stays asymmetric. */}
        {second ? (
          <article
            className="mt-[clamp(4.5rem,9vw,8rem)] grid gap-x-[clamp(2rem,5vw,5.5rem)] gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.78fr)]"
            aria-labelledby={`work-${second.slug}`}
          >
            <div className="lg:order-2">
              {secondImg ? (
                <figure className="m-0">
                  <div className="overflow-hidden rounded-md border border-hairline bg-surface" data-sc-reveal="up" data-sc-reveal-at="0.3 0.5">
                    <Image src={secondImg.src} alt={secondImg.alt} width={secondImg.width} height={secondImg.height} sizes="(min-width: 1024px) 36vw, 100vw" className="h-auto w-full" />
                  </div>
                  <figcaption className="mt-3 type-body-sm text-ink-soft">{secondImg.alt}.</figcaption>
                </figure>
              ) : null}
            </div>
            <div className="lg:order-1" data-sc-in>
              <p className="sc-label flex flex-wrap gap-x-3">
                {meta(second).map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </p>
              <h3 id={`work-${second.slug}`} className="mt-3 max-w-[26ch] type-card-title">
                <Link href={`/work/${second.slug}`} className="link-line hover:text-accent-text">
                  {second.title}
                </Link>
              </h3>
              {second.client ? <p className="mt-3 type-body-sm text-ink-soft">For {second.client}</p> : null}
              <Teaser p={second} compact />
              <Link href={`/work/${second.slug}`} className="link-line mt-7 inline-flex min-h-11 items-center font-semibold text-accent-text">
                Read the case study<span aria-hidden="true">&nbsp;&rarr;</span>
              </Link>
            </div>
          </article>
        ) : null}

        {rest.length ? (
          <div className="mt-[clamp(4.5rem,9vw,8rem)]">
            <h3 className="sc-label">More from the record</h3>
            <ul className="mt-5 grid gap-x-12 border-t border-hairline md:grid-cols-2" data-sc-in data-sc-stagger="50">
              {rest.map((p) => (
                <li key={p.slug} className="border-b border-hairline">
                  <Link href={`/work/${p.slug}`} className="group block py-5">
                    <span className="sc-label flex flex-wrap gap-x-3">
                      {meta(p).map((m) => (
                        <span key={m}>{m}</span>
                      ))}
                    </span>
                    <span className="mt-1.5 block max-w-measure-caption font-semibold leading-snug text-balance group-hover:text-accent-text">{p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}
