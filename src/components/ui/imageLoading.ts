/**
 * Loading props for next/image, which deprecates `priority` in Next 16.
 * - true: the page's LCP image. Not lazy, and fetched at high priority.
 * - "eager": another above-the-fold image. Not lazy, normal priority.
 */
export type ImagePriority = boolean | "eager";

export function imageLoading(priority?: ImagePriority): { loading?: "eager"; fetchPriority?: "high" } {
  if (!priority) return {};
  return priority === "eager" ? { loading: "eager" } : { loading: "eager", fetchPriority: "high" };
}
