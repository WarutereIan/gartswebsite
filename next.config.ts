import type { NextConfig } from "next";
import projects from "./content/projects.json";
import insights from "./content/insights.json";

type Redirect = { source: string; destination: string; permanent: boolean };

/**
 * 301s from the previous WordPress site so existing links, bookmarks and
 * search rankings carry over. Project and post redirects are derived from the
 * legacy fields in the content, so new content needs no edits here.
 */
function legacyRedirects(): Redirect[] {
  const r: Redirect[] = [
    { source: "/service", destination: "/what-we-do", permanent: true },
    { source: "/service/research-development-and-analysis", destination: "/what-we-do/research-advisory", permanent: true },
    { source: "/service/data-information-and-knowledge-management", destination: "/what-we-do/data-intelligence", permanent: true },
    { source: "/service/gis-mapping-and-spatial-analysis", destination: "/what-we-do/gis-climate", permanent: true },
    { source: "/service/creative-art-design-technology", destination: "/what-we-do/digital-systems", permanent: true },
    { source: "/service/solar-pv-systems-solutions", destination: "/what-we-do/energy-solutions", permanent: true },
    // The old /solutions/dimes page was DIMES IDMS. (Old /solutions/elms and
    // /solutions/idmis showed other products; the new pages at those paths now
    // describe ELMS and IDMIS correctly, so they are not redirected.)
    { source: "/solutions/dimes", destination: "/solutions/dimes-idms", permanent: true },
    { source: "/projects", destination: "/work", permanent: true },
    { source: "/clusters/:cluster", destination: "/work", permanent: true },
    { source: "/category/careers", destination: "/careers", permanent: true },
    { source: "/category/map", destination: "/insights?kind=map", permanent: true },
    { source: "/category/maps", destination: "/insights?kind=map", permanent: true },
    { source: "/category/dashboard", destination: "/insights?kind=dashboard", permanent: true },
    { source: "/category/dashboards", destination: "/insights?kind=dashboard", permanent: true },
    { source: "/category/:cat", destination: "/insights", permanent: true },
  ];

  for (const p of projects as { slug: string; legacySlug?: string | null }[]) {
    if (p.legacySlug) r.push({ source: `/projects/${p.legacySlug}`, destination: `/work/${p.slug}`, permanent: true });
  }
  for (const i of insights as { slug: string; kind: string; legacyUrl?: string | null }[]) {
    if (!i.legacyUrl) continue;
    const path = new URL(i.legacyUrl).pathname.replace(/\/+$/, "");
    if (!path || path === "/insights" || path.startsWith("/insights/")) continue;
    r.push({ source: path, destination: i.kind === "opportunity" ? "/careers" : `/insights/${i.slug}`, permanent: true });
  }
  return r;
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return legacyRedirects();
  },
  async headers() {
    // Raw files in /public/images are otherwise served with max-age=0.
    return [{ source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Optimised images keep for 31 days instead of the 4-hour default.
    minimumCacheTTL: 2678400,
  },
};

export default nextConfig;
