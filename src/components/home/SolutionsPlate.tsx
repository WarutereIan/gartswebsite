import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import { getSolutions, resolveImages, type Solution } from "@/lib/content";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CTA } from "@/lib/site";
import { RailSettle } from "./RailSettle";

/**
 * Solutions: the peak. Midnight ground, a pinned stage, and a long lateral
 * rail of real product screenshots. Products without a published screenshot
 * are listed in the closing panel rather than shown with illustrative art.
 * Below 860px (and under reduced motion) the rail becomes a native scroll
 * region with snap; see home.css.
 */
function shots(s: Solution) {
  const imgs = resolveImages(s.images);
  const screens = imgs.filter((i) => i.kind === "screenshot");
  if (screens.length) return { kind: "screen" as const, imgs: screens.slice(0, 1) };
  const mobile = imgs.filter((i) => i.kind === "mobile");
  if (mobile.length) return { kind: "mobile" as const, imgs: mobile.slice(0, 2) };
  return null;
}

export function SolutionsPlate() {
  const all = getSolutions();
  const withShots = all.map((s) => ({ s, shot: shots(s) })).filter((x) => x.shot !== null);
  const without = all.filter((s) => !shots(s));

  return (
    <section
      id="solutions"
      data-ground="midnight"
      aria-labelledby="solutions-title"
      className="atlas-sol ground-midnight relative"
      data-sc-act="pan"
      data-sc-span="4.2"
    >
      <div data-sc-stage className="atlas-sol__stage">
        <div className="atlas-sol__window">
          <div id="solutions-rail" className="atlas-rail" data-sc-pan="0">
            <div className="atlas-rail__intro">
              <p className="sc-label text-accent-text">Platforms</p>
              <h2 id="solutions-title" className="sc-display mt-5 text-t-2xl md:text-t-3xl">
                Software we build, deploy and support
              </h2>
              <p className="mt-6 max-w-measure-display text-ink-soft">
                Alongside the consulting work, GARTS runs its own platforms: from monitoring and evaluation to marketplaces, logistics and maps.
              </p>
              <Link href="/solutions" className="link-line mt-7 inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text">
                All solutions<span aria-hidden="true">&nbsp;&rarr;</span>
              </Link>
            </div>

            {withShots.map(({ s, shot }) => (
              <article key={s.slug} className="atlas-rail__card" aria-labelledby={`sol-${s.slug}`}>
                <Link
                  href={`/solutions/${s.slug}`}
                  tabIndex={-1}
                  aria-hidden="true"
                  className={clsx(
                    "atlas-rail__media group/media relative block overflow-hidden rounded-md border border-hairline-strong bg-midnight-2 shadow-e3",
                    shot!.kind === "mobile" && "flex items-center justify-center gap-4 px-6 py-5",
                  )}
                >
                  {shot!.kind === "screen" ? (
                    <Image
                      src={shot!.imgs[0].src}
                      alt=""
                      fill
                      sizes="(min-width: 861px) 36vw, 82vw"
                      className="object-cover object-left-top transition-transform duration-300 ease-out-expo group-hover/media:scale-[1.015]"
                    />
                  ) : (
                    shot!.imgs.map((im) => (
                      <Image
                        key={im.file}
                        src={im.src}
                        alt=""
                        width={im.width}
                        height={im.height}
                        sizes="(min-width: 861px) 10vw, 30vw"
                        className="h-full w-auto rounded-[10px] border border-hairline-strong object-contain"
                      />
                    ))
                  )}
                </Link>
                <p className="sr-only">{shot!.imgs.map((i) => i.alt).join(" ")}</p>
                <p className="sc-label mt-6">{s.category}</p>
                <h3 id={`sol-${s.slug}`} className="mt-1.5 type-card-title leading-tight">
                  {s.name}
                </h3>
                <p className="mt-2 max-w-measure-caption type-body-sm leading-snug text-ink-soft">{s.tagline}</p>
                <Link href={`/solutions/${s.slug}`} className="link-line mt-4 inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text">
                  Explore {s.name}
                  <span aria-hidden="true">&nbsp;&rarr;</span>
                </Link>
              </article>
            ))}

            <div className="atlas-rail__outro">
              {without.length ? (
                <>
                  <h3 className="sc-label">Also built by GARTS</h3>
                  <ul className="mt-4 divide-y divide-[color:var(--sc-hairline)] border-y border-hairline">
                    {without.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/solutions/${s.slug}`} className="group block py-4">
                          <span className="block font-serif text-t-lg leading-tight group-hover:text-accent-text">{s.name}</span>
                          <span className="mt-1 block type-body-sm text-ink-soft">{s.tagline}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
              <p className="mt-8 max-w-measure-display text-ink-soft">See a platform working on your own use case.</p>
              <div className="mt-5">
                <ButtonLink href={CTA.demo.href} variant="accent">
                  {CTA.demo.label}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
      <RailSettle railId="solutions-rail" />
    </section>
  );
}
