#!/usr/bin/env node
/**
 * Build-time map of Eastern Africa and the Horn for the homepage footprint plate.
 *
 *   node scripts/build-map.mjs
 *
 * Reads Natural Earth admin-0 boundaries (1:50m, via the `world-atlas`
 * package), projects every country that touches the plate extent with an
 * azimuthal equal-area projection centred on the region, clips to the plate,
 * and writes content/geo/east-africa.json:
 *
 *   { viewBox, extent, countries: [{ id, name, d, centroid }], graticule,
 *     ticks: { lon: [{ value, x }], lat: [{ value, y }] }, places: [...] }
 *
 * The JSON is committed, so the site needs none of these packages at runtime.
 * Somaliland is merged into Somalia: the plate uses internationally
 * recognised boundaries.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { feature, merge } from "topojson-client";
import { geoAzimuthalEqualArea, geoPath, geoGraticule, geoBounds } from "d3-geo";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "content/geo/east-africa.json");

// Plate extent (degrees). Wide enough to set the Horn and the lakes in context.
const LON = [21, 52];
const LAT = [-12, 16];
const WIDTH = 1000;

const topo = JSON.parse(await readFile(require.resolve("world-atlas/countries-50m.json"), "utf8"));
const geoms = topo.objects.countries.geometries;

// Clean display names (Natural Earth abbreviates some).
const NAMES = {
  "Dem. Rep. Congo": "DR Congo",
  "Central African Rep.": "Central African Republic",
  "S. Sudan": "South Sudan",
  "Eq. Guinea": "Equatorial Guinea",
};

const somaliaParts = geoms.filter((g) => g.properties.name === "Somalia" || g.properties.name === "Somaliland");
const others = geoms.filter((g) => g.properties.name !== "Somalia" && g.properties.name !== "Somaliland");

const features = others.map((g) => {
  const f = feature(topo, g);
  return { id: String(g.id ?? g.properties.name), name: NAMES[g.properties.name] ?? g.properties.name, geometry: f.geometry };
});
features.push({ id: "706", name: "Somalia", geometry: merge(topo, somaliaParts) });

// Keep countries whose bounds intersect the extent (padded: the projected
// rectangle is wider than the lon/lat box at its corners).
const PAD = 4;
const inExtent = features.filter((f) => {
  const [[x0, y0], [x1, y1]] = geoBounds({ type: "Feature", geometry: f.geometry, properties: {} });
  return x1 >= LON[0] - PAD && x0 <= LON[1] + PAD && y1 >= LAT[0] - PAD && y0 <= LAT[1] + PAD;
});

// Projection fitted to the extent outline.
const center = [(LON[0] + LON[1]) / 2, (LAT[0] + LAT[1]) / 2];
const outline = {
  type: "Polygon",
  // Clockwise ring (d3-geo treats a counter-clockwise ring as its complement).
  coordinates: [[
    ...Array.from({ length: 32 }, (_, i) => [LON[0], LAT[0] + ((LAT[1] - LAT[0]) * i) / 31]),
    ...Array.from({ length: 32 }, (_, i) => [LON[0] + ((LON[1] - LON[0]) * i) / 31, LAT[1]]),
    ...Array.from({ length: 32 }, (_, i) => [LON[1], LAT[1] - ((LAT[1] - LAT[0]) * i) / 31]),
    ...Array.from({ length: 32 }, (_, i) => [LON[1] - ((LON[1] - LON[0]) * i) / 31, LAT[0]]),
    [LON[0], LAT[0]],
  ]],
};
const projection = geoAzimuthalEqualArea().rotate([-center[0], -center[1]]).precision(0.1);
// Fit width first, then derive height from the projected extent.
projection.fitWidth(WIDTH, outline);
const probe = geoPath(projection).bounds(outline);
const HEIGHT = Math.round(probe[1][1] - probe[0][1]);
projection.fitSize([WIDTH, HEIGHT], outline);
projection.clipExtent([[0, 0], [WIDTH, HEIGHT]]);

const pathGen = geoPath(projection).digits(1);

const countries = inExtent
  .map((f) => {
    const d = pathGen(f.geometry);
    if (!d) return null;
    const unclipped = geoPath(projection.clipExtent(null)).centroid(f.geometry);
    projection.clipExtent([[0, 0], [WIDTH, HEIGHT]]);
    return { id: f.id, name: f.name, d, centroid: unclipped.map((n) => Math.round(n * 10) / 10) };
  })
  .filter(Boolean)
  .sort((a, b) => a.name.localeCompare(b.name));

const graticule = pathGen(geoGraticule().step([5, 5]).extent([[LON[0] - 5, LAT[0] - 5], [LON[1] + 5, LAT[1] + 5]])());

// Edge ticks: where each 5° meridian meets the bottom edge and each parallel the left edge.
const ticks = { lon: [], lat: [] };
for (let lon = 25; lon <= 50; lon += 5) {
  const [x] = projection([lon, LAT[0]]);
  if (x > 8 && x < WIDTH - 8) ticks.lon.push({ value: lon, x: Math.round(x * 10) / 10 });
}
for (let lat = -10; lat <= 15; lat += 5) {
  const [, y] = projection([LON[0], lat]);
  if (y > 8 && y < HEIGHT - 8) ticks.lat.push({ value: lat, y: Math.round(y * 10) / 10 });
}

// Places drawn on the plate. Nairobi is GARTS's base (organisation record).
const places = [{ name: "Nairobi", lon: 36.817, lat: -1.286 }].map((p) => {
  const [x, y] = projection([p.lon, p.lat]);
  return { ...p, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
});

const data = {
  source: "Natural Earth 1:50m admin-0 via world-atlas 2; azimuthal equal-area centred on the extent",
  viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
  extent: { lon: LON, lat: LAT },
  countries,
  graticule,
  ticks,
  places,
};

await mkdir(path.dirname(out), { recursive: true });
await writeFile(out, JSON.stringify(data) + "\n");
console.log(`wrote ${path.relative(root, out)}: ${countries.length} countries, viewBox ${data.viewBox}, ${(JSON.stringify(data).length / 1024).toFixed(1)} KB`);
console.log(countries.map((c) => c.name).join(", "));
