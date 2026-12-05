import Image from "next/image";
import { EastAfricaMap, FOOTPRINT_CLASSES, footprintFill, mapCountryNames } from "@/components/map/EastAfricaMap";
import { getCountryFootprint, getOrganisation, getSolutions, resolveImage } from "@/lib/content";

/** Split a published figure like "50+" into a countable number and its suffix. */
function splitFigure(value: string) {
  const m = value.match(/^(\d[\d,]*)(.*)$/);
  return m ? { n: m[1], suffix: m[2] } : null;
}

export function FootprintPlate() {
  const org = getOrganisation();
  const footprint = getCountryFootprint();
  const onPlate = mapCountryNames();
  const mapped = footprint.filter((f) => onPlate.has(f.country));
  const offPlate = footprint.filter((f) => !onPlate.has(f.country));
  const solutions = getSolutions();

  const figures = [
    ...org.stats.map((s) => ({ value: s.value, label: s.label })),
    { value: String(solutions.length), label: "Digital solutions" },
    { value: String(footprint.length), label: "Countries in the project record" },
  ];

  const clients = org.clients
    .filter((c) => c.confidence === "high")
    .map((c) => ({ name: c.name, img: resolveImage({ file: c.logo, alt: c.name, kind: "logo" }) }))
    .filter((c): c is { name: string; img: NonNullable<typeof c.img> } => c.img !== null);

  return (
    <section id="footprint" data-ground="sunken" aria-labelledby="footprint-title" className="ground-sunken relative">
      <div className="atlas-wrap py-section">
        <div className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="lg:pt-6">
            <h2 id="footprint-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl">
              Where the work has taken us
            </h2>
            <p className="mt-6 max-w-measure-caption text-ink-soft">
              Every shaded country comes from GARTS&rsquo;s own project record, with the number of recorded projects beside it. The office
              is in Nairobi.
            </p>

            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-9" data-sc-in data-sc-stagger="70">
              {figures.map((f) => {
                const fig = splitFigure(f.value);
                return (
                  <div key={f.label} className="flex flex-col-reverse justify-end border-t border-hairline-strong pt-4">
                    <dt className="mt-2 text-t-sm font-medium text-ink-soft">{f.label}</dt>
                    <dd className="sc-display sc-nums text-t-2xl md:text-t-3xl">
                      {fig ? (
                        <>
                          <span data-sc-count={`0 ${fig.n}`}>{fig.n}</span>
                          {fig.suffix}
                        </>
                      ) : (
                        f.value
                      )}
                    </dd>
                  </div>
                );
              })}
            </dl>
            <p className="mt-6 max-w-measure-caption type-label leading-relaxed text-ink-soft">
              Projects and clients are GARTS&rsquo;s published figures. Map counts cover the projects documented on this site.
            </p>
          </div>

          <figure className="m-0">
            <div className="atlas-plate-frame" data-sc-act="flow">
              <div data-sc-reveal="up" data-sc-reveal-at="0.04 0.34">
                <EastAfricaMap footprint={mapped} titleId="footprint-map-title" descId="footprint-map-desc" />
              </div>
            </div>
            <figcaption className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div>
                <p id="footprint-map-title" className="sc-label">
                  Eastern Africa and the Horn: recorded projects by country
                </p>
                <ul id="footprint-map-desc" className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-t-sm">
                  {mapped.map((f) => (
                    <li key={f.country} className="flex items-center gap-2.5">
                      <span aria-hidden="true" className="inline-block h-3 w-3 shrink-0 border border-hairline-strong" style={{ background: footprintFill(f.count) }} />
                      <span>
                        {f.country} <span className="sc-nums text-ink-soft">{f.count === 1 ? "1 project" : `${f.count} projects`}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                {offPlate.length ? (
                  <p className="mt-3 type-body-sm text-ink-soft">
                    Beyond this plate:{" "}
                    {offPlate.map((f, i) => (
                      <span key={f.country}>
                        {i ? ", " : ""}
                        {f.country} ({f.count === 1 ? "1 project" : `${f.count} projects`})
                      </span>
                    ))}
                    .
                  </p>
                ) : null}
              </div>
              <div aria-hidden="true" className="type-label text-ink-soft">
                <p className="sc-label">Projects per country</p>
                <ul className="mt-2 space-y-1">
                  {FOOTPRINT_CLASSES.map((c) => (
                    <li key={c.label} className="flex items-center gap-2">
                      <span className="inline-block h-3 w-5 border border-hairline-strong" style={{ background: c.fill }} />
                      {c.label}
                    </li>
                  ))}
                  <li className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-full border border-ink bg-amber" />
                    GARTS office
                  </li>
                </ul>
              </div>
            </figcaption>
          </figure>
        </div>

        {clients.length ? (
          <div className="mt-[clamp(4.5rem,9vw,8rem)] border-t border-hairline-strong pt-8">
            <h3 className="sc-label">Clients and partners</h3>
            <ul className="atlas-logos mt-8 flex flex-wrap items-center gap-x-[clamp(1.75rem,3.5vw,3.5rem)] gap-y-8" data-sc-in data-sc-stagger="30">
              {clients.map((c) => {
                const h = 44;
                const w = Math.round((c.img.width / c.img.height) * h);
                // Rendered width: 44px tall, capped by max-w-[9.5rem] (152px).
                return (
                  <li key={c.name} className="atlas-logo">
                    <Image
                      src={c.img.src}
                      alt={c.name}
                      width={Math.min(w, 170)}
                      height={Math.round(Math.min(w, 170) / (c.img.width / c.img.height))}
                      sizes={`${Math.min(w, 152)}px`}
                      className="h-auto max-h-11 w-auto max-w-[9.5rem] object-contain"
                    />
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
