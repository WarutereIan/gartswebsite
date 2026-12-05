import { getCapabilities, getInsights, getProjects, getSectors, getSolutions } from "@/lib/content";
import { contourFile, parseContourFile, type ContourSpec } from "@/components/ui/contourFile";
import { contourSvg } from "@/components/ui/contours";
import { slugSeed as workSeed } from "@/components/work/data";
import { slugSeed as insightSeed } from "@/components/insights/data";

/**
 * Static contour fields: one SVG per seeded field, drawn by ContourField as a
 * CSS mask. Prerendered at build for every field the site renders (listed
 * below from the same seeds the components use); any other valid file name is
 * drawn on first request and cached the same way. The file name carries the
 * generator version, so the response can be cached as immutable.
 */
export const dynamic = "force-static";

function specs(): ContourSpec[] {
  const out = new Map<string, ContourSpec>();
  const add = (seeds: Iterable<number>, peaks = 3, rings = 9, strokeWidth = 1) => {
    for (const seed of seeds) {
      const spec = { seed, peaks, rings, strokeWidth };
      out.set(contourFile(spec), spec);
    }
  };
  const projects = getProjects().map((p) => p.slug);
  const insights = getInsights().map((i) => i.slug);
  const solutions = getSolutions().map((s) => s.slug);
  const capabilities = getCapabilities().map((c) => c.slug);
  const sectors = getSectors().map((s) => s.slug);

  // Default field (3 peaks, 9 rings): page heroes, bands, footer, not-found, record fallbacks.
  add([3, 5, 7, 8, 11, 14, 17, 19, 21, 23, 27, 29, 31, 41, 404]);
  add(capabilities.flatMap((s) => [s.length + 2, s.length * 7, s.length * 13]));
  add(sectors.map((s) => s.length + 5));
  add(insights.map((s) => s.length * 11));
  add(projects.map(workSeed));
  add([...insights, ...projects].map(insightSeed));
  // Card plates.
  add([...projects.map(workSeed), ...insights.map(insightSeed)], 2, 7);
  add([...insights.map(insightSeed), 21], 3, 10);
  // Product pages, contact and the sector index. (Home uses fields listed above: 21 at 3/10 for
  // the hero, capability and sector seeds for the cards, insight seeds for the insight cards.)
  add(solutions.map((s) => (s.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 97) + 5), 2, 11);
  add(solutions.map((s) => s.length * 3), 2, 9);
  add([31], 2, 8);
  add([17], 4, 11);
  return [...out.values()];
}

export function generateStaticParams() {
  return specs().map((s) => ({ file: contourFile(s) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const spec = parseContourFile((await params).file);
  if (!spec) return new Response("Not found", { status: 404 });
  return new Response(contourSvg(spec), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
