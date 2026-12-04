import type { MetadataRoute } from "next";
import { getCapabilities, getInsights, getProjects, getSectors, getSolutions } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["/", "/what-we-do", "/solutions", "/sectors", "/work", "/insights", "/about", "/about/approach", "/about/team", "/careers", "/contact", "/privacy"];
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({ url: absoluteUrl(p), changeFrequency: "monthly", priority: p === "/" ? 1 : 0.7 }));
  for (const c of getCapabilities()) entries.push({ url: absoluteUrl(`/what-we-do/${c.slug}`), changeFrequency: "monthly", priority: 0.8 });
  for (const s of getSolutions()) entries.push({ url: absoluteUrl(`/solutions/${s.slug}`), changeFrequency: "monthly", priority: 0.8 });
  for (const s of getSectors()) entries.push({ url: absoluteUrl(`/sectors/${s.slug}`), changeFrequency: "monthly", priority: 0.7 });
  for (const p of getProjects()) entries.push({ url: absoluteUrl(`/work/${p.slug}`), changeFrequency: "yearly", priority: p.featured ? 0.7 : 0.5 });
  for (const i of getInsights()) entries.push({ url: absoluteUrl(`/insights/${i.slug}`), lastModified: i.date ?? undefined, changeFrequency: "yearly", priority: 0.5 });
  return entries;
}
