import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { PROJECT_TYPE_LABEL, resolveImage, type Project } from "@/lib/content";
import { WorkFrame, keepTop } from "@/components/work/WorkFrame";
import { ContourField } from "@/components/ui/ContourField";
import { slugSeed } from "@/components/work/data";

function Meta({ project, className }: { project: Project; className?: string }) {
  return (
    <p className={clsx("sc-label flex flex-wrap gap-x-4 gap-y-1", className)}>
      <span>{PROJECT_TYPE_LABEL[project.type]}</span>
      {project.countries.length ? <span>{project.countries.join(", ")}</span> : null}
      {project.year ? <span className="sc-nums">{project.year}</span> : null}
    </p>
  );
}

/** Who the work was for, from the record only. */
function commissionedBy(project: Project) {
  if (project.client) return `For ${project.client}`;
  if (project.funder) return `Funded by ${project.funder}`;
  return null;
}

function ReadMore() {
  return (
    <span aria-hidden="true" className="mt-6 inline-flex items-center gap-2 text-t-sm font-semibold text-accent-text">
      Read the case study
      <span className="transition-transform duration-200 ease-out-expo group-hover:translate-x-1">&rarr;</span>
    </span>
  );
}

/**
 * Editorial lead for the work index: one lead story, a staggered pair, then a
 * ruled run of further case studies. Every project shown is marked featured in
 * the record; nothing here is ranked by invented outcomes.
 */
export function FeaturedWork({ projects }: { projects: Project[] }) {
  if (!projects.length) return null;
  const withImage = projects.filter((p) => resolveImage(p.images[0]));
  const lead = withImage[0] ?? projects[0];
  const pair = withImage.filter((p) => p !== lead).slice(0, 2);
  const rest = projects.filter((p) => p !== lead && !pair.includes(p));
  const leadImg = resolveImage(lead.images[0]);

  return (
    <section className="ground-paper" aria-labelledby="featured-title">
      <div className="mx-auto max-w-site px-gutter pb-section pt-8 md:pt-12">
        <h2 id="featured-title" className="sc-display max-w-[18ch] text-t-2xl md:text-t-3xl" data-sc-in>
          Selected case studies
        </h2>

        {/* Lead story */}
        <article className="group relative mt-12 grid gap-8 md:mt-16 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          {leadImg ? (
            <WorkFrame
              image={leadImg}
              sizes="(min-width: 1024px) 56vw, 100vw"
              ratio={4 / 3}
              parallax={0.6}
              priority
              className="lg:col-span-7"
              frameClassName="shadow-e2"
            />
          ) : null}
          <div className={clsx(leadImg ? "lg:col-span-5 lg:pb-4" : "lg:col-span-8")} data-sc-in>
            <Meta project={lead} />
            <h3 className="mt-4 font-display text-t-xl leading-[1.12] text-balance md:text-[2rem]">
              <Link href={`/work/${lead.slug}`} className="after:absolute after:inset-0 group-hover:text-accent-text">
                {lead.title}
              </Link>
            </h3>
            <p className="mt-5 max-w-measure text-t-base leading-relaxed text-ink-soft">{lead.summary}</p>
            {commissionedBy(lead) ? <p className="mt-4 max-w-measure type-body-sm font-medium">{commissionedBy(lead)}</p> : null}
            <ReadMore />
          </div>
        </article>

        {/* Staggered pair */}
        {pair.length ? (
          <div className="mt-20 grid gap-16 md:mt-28 md:grid-cols-12 md:gap-x-10">
            {pair.map((p, i) => {
              const img = resolveImage(p.images[0])!;
              return (
                <article
                  key={p.slug}
                  className={clsx(
                    "group relative",
                    i === 0 ? "md:col-span-5" : "md:col-span-6 md:col-start-7 md:mt-32",
                  )}
                >
                  <WorkFrame
                    image={img}
                    // 5 and 6 of 12 columns: about 35vw and 43vw, fixed once the site width caps at 88rem.
                    sizes={i === 0 ? "(min-width: 1408px) 32rem, (min-width: 768px) 36vw, 100vw" : "(min-width: 1408px) 39rem, (min-width: 768px) 43vw, 100vw"}
                    ratio={i === 0 ? 4 / 5 : 3 / 2}
                    parallax={0.4}
                  />
                  <div className="mt-6" data-sc-in>
                    <Meta project={p} />
                    <h3 className="mt-3 type-card-title">
                      <Link href={`/work/${p.slug}`} prefetch={false} className="after:absolute after:inset-0 group-hover:text-accent-text">
                        {p.title}
                      </Link>
                    </h3>
                    <p className="mt-4 max-w-measure leading-relaxed text-ink-soft">{p.summary}</p>
                    <ReadMore />
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {/* Further case studies */}
        {rest.length ? (
          <div className="mt-24 grid gap-8 md:mt-36 lg:grid-cols-12 lg:gap-x-12">
            <div className="lg:col-span-4">
              <h3 className="font-display text-t-xl leading-tight lg:sticky lg:top-[calc(var(--header-h)+2rem)]">More case studies</h3>
            </div>
            <ul className="border-b border-hairline lg:col-span-8" data-sc-in data-sc-stagger="60">
              {rest.map((p) => {
                const img = resolveImage(p.images[0]);
                return (
                  <li key={p.slug} className="group relative grid grid-cols-[minmax(0,1fr)_5.5rem] gap-5 border-t border-hairline py-6 sm:grid-cols-[minmax(0,1fr)_9rem] sm:gap-8">
                    <div className="min-w-0">
                      <Meta project={p} />
                      <h4 className="mt-2 text-t-lg font-semibold leading-snug text-balance">
                        <Link href={`/work/${p.slug}`} prefetch={false} className="after:absolute after:inset-0 group-hover:text-accent-text">
                          {p.title}
                        </Link>
                      </h4>
                      <p className="mt-2 hidden max-w-measure type-body-sm leading-relaxed text-ink-soft sm:block">{p.summary}</p>
                    </div>
                    <div className="relative aspect-square overflow-hidden rounded-sm bg-paper-2 sm:aspect-[4/3]">
                      {img ? (
                        <div className="absolute inset-0 origin-top" style={keepTop(img) ? { transform: `scale(${(1 / keepTop(img)!).toFixed(3)})` } : undefined}>
                          <Image
                            src={img.src}
                            alt=""
                            fill
                            sizes="9rem"
                            className="object-cover transition-transform duration-300 ease-out-expo group-hover:scale-[1.04]"
                          />
                        </div>
                      ) : (
                        <ContourField seed={slugSeed(p.slug)} peaks={2} rings={7} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-40" />
                      )}
                    </div>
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
