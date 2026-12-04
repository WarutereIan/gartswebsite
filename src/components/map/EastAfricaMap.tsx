import clsx from "clsx";
import geo from "../../../content/geo/east-africa.json";

/**
 * Eastern Africa and the Horn, projected at build time from Natural Earth
 * (scripts/build-map.mjs writes content/geo/east-africa.json). Server
 * rendered SVG; labels are HTML on top so they stay legible at any size.
 */

type GeoCountry = { id: string; name: string; d: string; centroid: [number, number] };
type GeoData = {
  viewBox: string;
  countries: GeoCountry[];
  graticule: string;
  ticks: { lon: { value: number; x: number }[]; lat: { value: number; y: number }[] };
  places: { name: string; x: number; y: number }[];
};

const data = geo as unknown as GeoData;
const [, , VW, VH] = data.viewBox.split(" ").map(Number);

/** Count classes for the choropleth (project records per country). */
export const FOOTPRINT_CLASSES = [
  { min: 15, label: "15 or more", fill: "var(--data)" },
  { min: 5, label: "5 to 14", fill: "color-mix(in oklab, var(--data) 62%, var(--g-paper))" },
  { min: 1, label: "1 to 4", fill: "color-mix(in oklab, var(--data) 30%, var(--g-paper))" },
] as const;

export function footprintFill(count: number) {
  return FOOTPRINT_CLASSES.find((c) => count >= c.min)?.fill ?? "var(--g-paper-2)";
}

/** Reference labels for neighbours (shown on wide screens only). */
const REFERENCE = new Set(["Uganda", "South Sudan", "DR Congo", "Rwanda"]);

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`;

export function mapCountryNames() {
  return new Set(data.countries.map((c) => c.name));
}

export function EastAfricaMap({
  footprint,
  className,
  titleId,
  descId,
}: {
  footprint: { country: string; count: number }[];
  className?: string;
  titleId: string;
  descId: string;
}) {
  const counts = new Map(footprint.map((f) => [f.country, f.count]));
  const shown = data.countries.filter((c) => counts.has(c.name));
  const fmtLat = (v: number) => (v === 0 ? "0°" : `${Math.abs(v)}°${v > 0 ? "N" : "S"}`);

  return (
    <div className={clsx("atlas-map relative", className)} style={{ aspectRatio: `${VW} / ${VH}` }}>
      <svg viewBox={data.viewBox} className="absolute inset-0 h-full w-full" role="img" aria-labelledby={`${titleId} ${descId}`}>
        <rect width={VW} height={VH} fill="var(--g-paper)" />
        <path d={data.graticule} fill="none" stroke="var(--data)" strokeOpacity="0.16" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        {data.countries.map((c) => {
          const n = counts.get(c.name);
          return (
            <path
              key={c.id}
              d={c.d}
              fill={n ? footprintFill(n) : "var(--g-paper-2)"}
              stroke={n ? "var(--g-paper)" : "color-mix(in oklab, var(--g-ink) 38%, transparent)"}
              strokeWidth={n ? 1.25 : 0.75}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
        {data.places.map((p) => (
          <g key={p.name}>
            <circle cx={p.x} cy={p.y} r="9" fill="var(--g-amber)" stroke="var(--g-ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </svg>

      {/* Labels: HTML over the SVG so they keep a readable size. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {shown.map((c) => {
          const [x, y] = c.centroid;
          if (x < 0 || y < 0 || x > VW || y > VH) return null;
          return (
            <span key={c.id} className="atlas-map__label" style={{ left: pct(x, VW), top: pct(y, VH) }}>
              <span className="font-semibold">{c.name}</span>
              <span className="sc-nums ml-1.5 font-mono text-[0.92em]">{counts.get(c.name)}</span>
            </span>
          );
        })}
        {data.countries
          .filter((c) => REFERENCE.has(c.name))
          .map((c) => (
            <span key={c.id} className="atlas-map__ref hidden xl:block" style={{ left: pct(c.centroid[0], VW), top: pct(c.centroid[1], VH) }}>
              {c.name}
            </span>
          ))}
        <span className="atlas-map__ref atlas-map__water" style={{ left: "82%", top: "74%" }}>
          Indian Ocean
        </span>
        {data.places.map((p) => (
          <span key={p.name} className="atlas-map__place" style={{ left: pct(p.x, VW), top: pct(p.y, VH) }}>
            {p.name}
          </span>
        ))}
        {data.ticks.lon.map((t) => (
          <span key={`lon${t.value}`} className="atlas-map__tick atlas-map__tick--lon" style={{ left: pct(t.x, VW) }}>
            {t.value}&deg;E
          </span>
        ))}
        {data.ticks.lat.map((t) => (
          <span key={`lat${t.value}`} className="atlas-map__tick atlas-map__tick--lat" style={{ top: pct(t.y, VH) }}>
            {fmtLat(t.value)}
          </span>
        ))}
      </div>
    </div>
  );
}
