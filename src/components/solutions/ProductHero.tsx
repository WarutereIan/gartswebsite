import clsx from "clsx";
import type { Solution } from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ContourField } from "@/components/ui/ContourField";
import { BrowserFrame, PhoneFrame, PhotoFrame } from "@/components/solutions/Frames";
import { ActionButton } from "@/components/solutions/ActionButton";
import { familyOf, heroImage, hueVars, identityOf, productActions, productScreens } from "@/components/solutions/identity";

/**
 * Product title plate in the product's own identity (ground + hue). The real
 * screenshot is the focal plane: it sits on its own layer, drifts a little
 * slower than the page, and crosses the hard cut into the paper below.
 */
export function ProductHero({ solution }: { solution: Solution }) {
  const { ground } = identityOf(solution);
  const image = heroImage(solution);
  const phones = productScreens(solution).filter((i) => i.kind === "mobile").slice(0, 2);
  const { primary, secondary } = productActions(solution);
  // Phones and photographs sit beside the title; wide screens get their own plane below it.
  const photo = image && !phones.length && image.kind !== "screenshot" ? image : null;
  const side = phones.length > 0 || photo !== null;
  const family = familyOf(solution.slug);
  const plate = ground === "paper" ? "sunken" : ground;
  const seed = solution.slug.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 97;
  // The plate stops partway down the media. With no media there is nothing to
  // cross the cut, so the plate runs the full height of the hero.
  const plateH = image ? "h-[calc(100%-clamp(5rem,14vw,13rem))]" : "h-full";

  return (
    <section
      className={clsx(`ground-${plate}`, "relative isolate overflow-x-clip bg-paper! pt-[calc(var(--header-h)+2.5rem)]")}
      style={hueVars(solution, plate)}
      data-sc-act="flow"
      aria-labelledby="product-title"
    >
      {/* The ground plate ends partway down the screenshot: a hard cut, not a fade. */}
      <div className={clsx("absolute inset-x-0 top-0 -z-20 bg-[var(--sc-canvas)]", plateH)} aria-hidden="true" />
      <div className={clsx("pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden", plateH)} aria-hidden="true">
        <div className="absolute inset-0" data-sc-parallax="-0.9">
          <ContourField seed={seed + 5} peaks={2} rings={11} className="absolute -right-[12%] -top-[6%] h-[115%] w-[80%] text-[color:var(--hue)] opacity-[0.22]" />
        </div>
      </div>

      <div className="mx-auto max-w-site px-gutter">
        <Breadcrumbs
          items={[
            { name: "Solutions", path: "/solutions" },
            { name: solution.name, path: `/solutions/${solution.slug}` },
          ]}
        />
        <div className={clsx(side && "lg:grid lg:grid-cols-12 lg:gap-10")}>
          <div className={clsx("mt-10 max-w-[46rem] md:mt-14", side && "lg:col-span-6 lg:pb-[calc(clamp(5rem,14vw,13rem)+2.5rem)]")}>
            <p className="sc-label text-[color:var(--hue)]">
              {family?.id === "dimes" ? "DIMES suite" : solution.category}
              {family?.id === "dimes" ? <span className="text-ink-soft"> / {solution.category}</span> : null}
            </p>
            <h1 id="product-title" className="sc-display mt-4 text-t-3xl md:text-t-4xl">
              {solution.name}
            </h1>
            <p className="mt-5 max-w-measure-display font-display text-t-xl leading-[1.15] text-balance text-ink-soft">{solution.tagline}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ActionButton action={primary} tone="hue" />
              {secondary ? <ActionButton action={secondary} tone="outline" /> : null}
            </div>
          </div>
          {phones.length ? (
            <div className="mt-14 flex items-start justify-center gap-5 sm:gap-10 lg:col-span-6 lg:mt-6 lg:justify-end lg:pr-[4%]">
              {phones.map((p, i) => (
                <div key={p.file} className={clsx("w-[42%] max-w-[16rem]", i === 1 && "mt-12 sm:mt-20")} data-sc-parallax={i === 0 ? "0.5" : "0.9"}>
                  <PhoneFrame image={p} sizes="(min-width: 640px) 16rem, 42vw" priority={i === 0} />
                </div>
              ))}
            </div>
          ) : null}
          {photo ? (
            <figure className="mt-14 lg:col-span-6 lg:mt-24" data-sc-parallax="0.6">
              <PhotoFrame image={photo} sizes="(min-width: 1024px) 44vw, 100vw" priority ratio={4 / 3} className="shadow-e2" />
              {/* A photograph stands in only where there is no product screen: say so. */}
              <figcaption className="mt-2 type-label text-ink-soft">Illustrative image</figcaption>
            </figure>
          ) : null}
        </div>
      </div>

      {image && !side ? (
        <div className="relative mx-auto mt-14 max-w-site px-gutter md:mt-20">
          <div className="w-[165%] sm:w-[125%] lg:ml-[9%] lg:w-auto" data-sc-parallax="0.6">
            <BrowserFrame image={image} sizes="(min-width: 1440px) 1200px, (min-width: 1024px) 82vw, (min-width: 640px) 120vw, 150vw" priority />
          </div>
        </div>
      ) : side ? null : (
        <div className="h-[clamp(4rem,8vw,7rem)]" />
      )}
    </section>
  );
}
