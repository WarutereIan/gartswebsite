/**
 * Topographic contour fields: the path generator behind ContourField.
 *
 * Deterministic (seeded). The fields are served as static, long-cached SVG
 * files from /contours/<file> (src/app/contours/[file]/route.ts) and drawn
 * with CSS masks, so this module never ships to the browser and the path data
 * never rides in the HTML, the RSC payload or a prefetch. Server only: the
 * route and the Open Graph image import it.
 */

import type { ContourSpec } from "@/components/ui/contourFile";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Whole units: in the 1000 x 640 viewBox a unit is about a pixel, and decimals only add weight. */
const r0 = Math.round;

function closedCurve(points: [number, number][]) {
  // Catmull-Rom to cubic Bezier, closed.
  const n = points.length;
  const p = (i: number) => points[(i + n) % n];
  let d = `M${r0(points[0][0])} ${r0(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${r0(c1x)} ${r0(c1y)} ${r0(c2x)} ${r0(c2y)} ${r0(p2[0])} ${r0(p2[1])}`;
  }
  return d + "Z";
}

export function contourPaths(seed = 1, { width = 1000, height = 640, peaks = 3, rings = 9 } = {}) {
  const rand = mulberry32(seed);
  const paths: { d: string; index: boolean }[] = [];
  for (let k = 0; k < peaks; k++) {
    const cx = width * (0.15 + rand() * 0.7);
    const cy = height * (0.2 + rand() * 0.6);
    const base = Math.min(width, height) * (0.05 + rand() * 0.05);
    const step = Math.min(width, height) * (0.045 + rand() * 0.03);
    const harmonics = Array.from({ length: 4 }, (_, h) => ({
      amp: (0.06 + rand() * 0.14) / (h + 1),
      freq: h + 2,
      phase: rand() * Math.PI * 2,
    }));
    const stretch = 0.7 + rand() * 0.6;
    for (let r = 0; r < rings; r++) {
      const radius = base + step * r;
      const pts: [number, number][] = [];
      // 24 points per ring keep the curves smooth (the harmonics go up to 5 waves).
      const segs = 24;
      for (let s = 0; s < segs; s++) {
        const t = (s / segs) * Math.PI * 2;
        let m = 1;
        for (const h of harmonics) m += h.amp * (1 + r * 0.08) * Math.sin(h.freq * t + h.phase + r * 0.12);
        pts.push([cx + Math.cos(t) * radius * m * stretch, cy + Math.sin(t) * radius * m]);
      }
      paths.push({ d: closedCurve(pts), index: r % 4 === 3 });
    }
  }
  return paths;
}

/**
 * The field as a standalone SVG, drawn in black for use as a CSS mask (only its
 * alpha matters; the element's currentColor shows through). Strokes keep a
 * constant width in CSS px at any size, as the inline SVG did.
 */
export function contourSvg({ seed, peaks, rings, strokeWidth }: ContourSpec) {
  const paths = contourPaths(seed, { peaks, rings });
  const body = paths
    .map(
      (p) =>
        `<path d="${p.d}" stroke-width="${+(p.index ? strokeWidth * 1.8 : strokeWidth).toFixed(2)}" opacity="${p.index ? 0.9 : 0.55}" vector-effect="non-scaling-stroke"/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" fill="none" stroke="#000">${body}</svg>`;
}
