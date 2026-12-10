import Link from "next/link";
import clsx from "clsx";
import { getSolution, getSolutions, resolveImage, type Solution } from "@/lib/content";
import { CTA } from "@/lib/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ContourField } from "@/components/ui/ContourField";
import { BrowserFrame, PhoneFrame, PhotoFrame, Screen } from "@/components/solutions/Frames";
import { FAMILIES, GROUND_HEX, hostOf, hueVars, productScreens, supportingPhotos, type FamilyId } from "@/components/solutions/identity";

const wrap = "mx-auto max-w-site px-gutter";
type G = keyof typeof GROUND_HEX;

function img(slug: string, file: string) {
  const s = getSolution(slug);
  return resolveImage(s?.images.find((i) => i.file.startsWith(file)) ?? null);
}

function must(slug: string) {
  const s = getSolution(slug);
  if (!s) throw new Error(`Unknown solution ${slug}`);
  return s;
}

/* hero ----------------------------------------------------------------------- */

export function SolutionsHero() {
  const back = img("dimes-idms", "2025_12_New-dimes-2");
  const mid = img("dimes-bi", "2026_10_BI-analytics-ad-1");
  const front = img("dimes-collect", "2025_12_Screenshot_20251230-084226");
  const count = getSolutions().length;
  const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const n = words[count] ?? String(count);

  return (
    <section className="ground-paper relative isolate overflow-x-clip pt-[calc(var(--header-h)+2.5rem)]" data-sc-act="flow" aria-labelledby="solutions-title">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0" data-sc-parallax="-0.8">
          <ContourField seed={23} className="absolute -left-[8%] top-0 h-[85%] w-[70%] text-[color:var(--data)] opacity-[0.12]" />
        </div>
      </div>
      {/* The brand ground of the DIMES chapter starts here, under the screens. */}
      <div className="absolute inset-x-0 bottom-0 -z-10 h-[clamp(5rem,11vw,10rem)] bg-brand" aria-hidden="true" />

      <div className={wrap}>
        <Breadcrumbs items={[{ name: "Solutions", path: "/solutions" }]} />
        <h1 id="solutions-title" className="sc-display mt-10 max-w-[13ch] text-[clamp(2.2rem,1.2rem+4.4vw,5rem)] text-balance md:mt-10 lg:max-w-[22ch]">
          Technology that makes complex work <em>simpler.</em>
        </h1>
        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-12 lg:mt-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="sc-lede max-w-measure-caption text-ink-soft">
              The {n} platforms GARTS has built for monitoring and evaluation, digital marketplaces, operations, mapping and learning.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={CTA.demo.href}>{CTA.demo.label}</ButtonLink>
            </div>
            <nav aria-label="Product families" className="mt-10 hidden lg:block">
              <ul className="border-b border-hairline">
                {FAMILIES.map((f) => (
                  <li key={f.id}>
                    <a href={`#${f.id}`} className="group flex min-h-11 items-center justify-between gap-4 border-t border-hairline py-2.5 text-t-sm font-semibold">
                      <span className="group-hover:text-accent-text">{f.title}</span>
                      <span className="sc-label sc-nums">{f.slugs.length}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Three real screens on three planes, each drifting at its own rate. */}
          <div className="relative aspect-[1.2] w-full min-w-0 lg:col-span-8 lg:aspect-[1.32]">
            {back ? (
              <div className="absolute right-0 top-0 w-[86%]" data-sc-parallax="-0.5">
                <BrowserFrame image={back} sizes="(min-width: 1024px) 52vw, 100vw" priority className="shadow-e1" />
              </div>
            ) : null}
            {mid ? (
              <div className="absolute left-0 top-[36%] w-[70%]" data-sc-parallax="0.3">
                <BrowserFrame image={mid} sizes="(min-width: 1024px) 42vw, 80vw" priority="eager" className="shadow-e3" />
              </div>
            ) : null}
            {front ? (
              <div className="absolute bottom-[2%] right-[5%] w-[22%]" data-sc-parallax="1.1">
                <PhoneFrame image={front} sizes="(min-width: 1024px) 13vw, 26vw" priority="eager" />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* a product's name block --------------------------------------------------- */

function Entry({ s, ground, className, body = false, size = "lg" }: { s: Solution; ground: G; className?: string; body?: boolean; size?: "lg" | "md" }) {
  return (
    <div className={clsx("relative", className)} style={hueVars(s, ground)} data-sc-in>
      <p className="sc-label text-[color:var(--hue)]">
        {s.category}
        <span className="text-ink-soft"> / {s.platforms.join(", ")}</span>
      </p>
      <h3 className={clsx("mt-3 font-display leading-[1.1]", size === "lg" ? "text-t-2xl" : "text-t-xl")}>
        <Link href={`/solutions/${s.slug}`} className="hover:text-[color:var(--hue)]">
          {s.name}
        </Link>
      </h3>
      <p className="mt-3 max-w-measure-caption text-t-lg leading-snug text-balance">{s.tagline}</p>
      {body ? <p className="mt-4 max-w-measure-caption text-ink-soft">{s.positioning}</p> : null}
      <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link href={`/solutions/${s.slug}`} className="inline-flex min-h-11 items-center gap-2 font-semibold text-[color:var(--hue)]">
          <span className="link-line">Explore {s.name}</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
        {s.externalUrl ? <span className="sc-label">Live at {hostOf(s.externalUrl)}</span> : s.downloadUrl ? <span className="sc-label">Android app</span> : null}
      </p>
    </div>
  );
}

/** A screen that links to its product. The text link carries the name for assistive tech. */
function ScreenLink({ s, image, sizes, className }: { s: Solution; image: NonNullable<ReturnType<typeof resolveImage>>; sizes: string; className?: string }) {
  return (
    <Link href={`/solutions/${s.slug}`} tabIndex={-1} aria-hidden="true" className={clsx("group block", className)}>
      <Screen image={image} sizes={sizes} className="transition-transform duration-200 ease-out-expo group-hover:-translate-y-1" />
    </Link>
  );
}

function FamilyHead({ id, title, intro }: { id: FamilyId; title: string; intro: string }) {
  return (
    <div className="max-w-[46rem]" data-sc-in>
      <h2 id={`${id}-title`} className="sc-display text-t-3xl">
        {title}
      </h2>
      <p className="sc-lede mt-5 max-w-measure text-ink-soft">{intro}</p>
    </div>
  );
}

/* the DIMES suite (brand) -------------------------------------------------- */

export function DimesFamily() {
  const idms = must("dimes-idms");
  const collect = must("dimes-collect");
  const bi = must("dimes-bi");
  const idmsImg = productScreens(idms)[0];
  const phone = productScreens(collect).find((i) => i.kind === "mobile");
  const biImg = productScreens(bi)[0];
  return (
    <section id="dimes" className="ground-brand relative isolate scroll-mt-[var(--header-h)]" aria-labelledby="dimes-title">
      <div className={clsx(wrap, "pb-section pt-[clamp(2rem,4vw,3.25rem)]")}>
        <FamilyHead
          id="dimes"
          title="The DIMES suite"
          intro="Three connected products for monitoring, evaluation and analysis. DIMES Collect gathers data in the field and syncs to DIMES IDMS, where programmes are planned, tracked and reported. DIMES BI turns existing data into KPI, budget and map dashboards."
        />

        <div className="mt-[clamp(2.25rem,4.5vw,3.75rem)] grid gap-10 lg:grid-cols-12 lg:items-end">
          {idmsImg ? <ScreenLink s={idms} image={idmsImg} sizes="(min-width: 1024px) 60vw, 100vw" className="lg:col-span-8" /> : null}
          <Entry s={idms} ground="brand" body className="lg:col-span-4" />
        </div>

        <div className="mt-[clamp(2.75rem,5.5vw,5rem)] grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] items-end gap-6 sm:gap-8 lg:col-span-5">
            {phone ? <ScreenLink s={collect} image={phone} sizes="(min-width: 1024px) 14vw, 38vw" className="max-w-[13rem]" /> : null}
            <Entry s={collect} ground="brand" size="md" />
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:mt-16">
            {biImg ? <ScreenLink s={bi} image={biImg} sizes="(min-width: 1024px) 46vw, 100vw" /> : null}
            <Entry s={bi} ground="brand" className="mt-8" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* marketplaces (paper) ------------------------------------------------------ */

export function MarketplaceFamily() {
  const jirani = must("jirani");
  const ofsp = must("ofsp-connect");
  const jImg = productScreens(jirani)[0];
  const oImg = productScreens(ofsp)[0];
  const produce = supportingPhotos(ofsp)[0];
  return (
    <section id="marketplaces" className="ground-paper scroll-mt-[var(--header-h)]" aria-labelledby="marketplaces-title">
      <div className={clsx(wrap, "py-section")}>
        <FamilyHead
          id="marketplaces"
          title="Digital marketplaces"
          intro="Mobile-first marketplaces with full access through WhatsApp: one for African MSMEs, one for the orange-fleshed sweet potato value chain in Kenya."
        />
        <div className="mt-[clamp(2.25rem,4.5vw,3.75rem)] grid gap-10 lg:grid-cols-12 lg:items-center">
          {jImg ? <ScreenLink s={jirani} image={jImg} sizes="(min-width: 1024px) 56vw, 100vw" className="lg:col-span-7" /> : null}
          <Entry s={jirani} ground="paper" body className="lg:col-span-4 lg:col-start-9" />
        </div>
        <div className="mt-[clamp(2.75rem,5.5vw,5rem)] grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 lg:pt-10">
            <Entry s={ofsp} ground="paper" body />
            {produce ? <PhotoFrame image={produce} sizes="(min-width: 1024px) 24vw, 60vw" ratio={16 / 9} className="mt-10 hidden max-w-[22rem] lg:block" /> : null}
          </div>
          {oImg ? <ScreenLink s={ofsp} image={oImg} sizes="(min-width: 1024px) 62vw, 100vw" className="order-first lg:order-none lg:col-span-8" /> : null}
        </div>
      </div>
    </section>
  );
}

/* operations (sunken) ------------------------------------------------------- */

export function OperationsFamily() {
  const msafiri = must("msafiri");
  const idmis = must("idmis");
  const mImg = productScreens(msafiri)[0];
  const photo = resolveImage(idmis.images[0]);
  return (
    <section id="operations" className="ground-sunken scroll-mt-[var(--header-h)]" aria-labelledby="operations-title">
      <div className={clsx(wrap, "py-section")}>
        <FamilyHead
          id="operations"
          title="Operations and business data"
          intro="For delivery operators and private companies: track a fleet and its orders, or bring ERP, CRM, finance, HR and operations data into one place."
        />
        <div className="mt-[clamp(2.25rem,4.5vw,3.75rem)] grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            {mImg ? <ScreenLink s={msafiri} image={mImg} sizes="(min-width: 1024px) 60vw, 100vw" /> : null}
            <Entry s={msafiri} ground="sunken" className="mt-8 max-w-[34rem]" />
          </div>
          <div className="lg:col-span-4 lg:border-l lg:border-hairline lg:pl-10">
            {photo ? (
              <figure>
                <PhotoFrame image={photo} sizes="(min-width: 1024px) 26vw, 100vw" ratio={4 / 3} />
                <figcaption className="mt-2 type-label text-ink-soft">Illustrative image</figcaption>
              </figure>
            ) : null}
            <Entry s={idmis} ground="sunken" body size="md" className="mt-8" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* spatial data and learning (navy) -------------------------------------- */

export function SpatialFamily() {
  const geo = must("geoportal");
  const elms = must("elms");
  const maps = productScreens(geo);
  const [big, ...rest] = maps;
  // Landscape maps sit best beside the lead map.
  const small = rest.filter((m) => m.width / m.height > 1.3).slice(0, 2);
  const laptop = resolveImage(elms.images[0]);
  return (
    <section id="spatial-learning" className="ground-navy relative isolate overflow-hidden scroll-mt-[var(--header-h)]" aria-labelledby="spatial-learning-title">
      <ContourField seed={41} className="absolute -right-[10%] top-0 -z-10 h-[60%] w-[70%] text-[color:var(--data)] opacity-[0.12]" />
      <div className={clsx(wrap, "py-section")}>
        <FamilyHead
          id="spatial-learning"
          title="Spatial data and learning"
          intro="A web GIS portal that brings spatial data together for analysis and mapping, and a learning management system for schools, institutions and organisations."
        />
        <div className="mt-[clamp(2.25rem,4.5vw,3.75rem)] grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {big ? <ScreenLink s={geo} image={big} sizes="(min-width: 1024px) 58vw, 100vw" /> : null}
            <Entry s={geo} ground="navy" body className="mt-10 max-w-[40rem]" />
          </div>
          <div className="grid content-start gap-6 sm:max-lg:grid-cols-2 lg:col-span-5">
            {small.map((m) => (
              <ScreenLink key={m.file} s={geo} image={m} sizes="(min-width: 1024px) 38vw, (min-width: 640px) 48vw, 100vw" />
            ))}
          </div>
        </div>

        <div className="mt-[clamp(2.75rem,5.5vw,5rem)] grid gap-10 border-t border-hairline pt-[clamp(1.5rem,2.5vw,2.25rem)] lg:grid-cols-12 lg:items-center">
          <Entry s={elms} ground="navy" body className="lg:col-span-5" />
          {laptop ? (
            <figure className="lg:col-span-6 lg:col-start-7">
              <PhotoFrame image={laptop} sizes="(min-width: 1024px) 46vw, 100vw" ratio={16 / 9} />
              <figcaption className="mt-2 type-label text-ink-soft">Illustrative image</figcaption>
            </figure>
          ) : null}
        </div>
      </div>
    </section>
  );
}
