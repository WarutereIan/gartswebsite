import clsx from "clsx";
import { contourFile } from "@/components/ui/contourFile";

/**
 * Topographic contour lines: the recurring spatial identity of the site.
 *
 * The line work is a static, long-cached SVG per field (served from
 * /contours/<file>, generated from the seed by src/app/contours/[file]) used as
 * a CSS mask over currentColor, so any ground can tint it and it shows without
 * JS, while the path data stays out of the HTML, the RSC payload and every
 * prefetch. The element is a plain box: size and place it with className as
 * before. See `.contours` in globals.css.
 */
export function ContourField({
  className,
  seed = 1,
  peaks = 3,
  rings = 9,
  strokeWidth = 1,
  preserveAspectRatio = "xMidYMid slice",
}: {
  className?: string;
  seed?: number;
  peaks?: number;
  rings?: number;
  strokeWidth?: number;
  /** As on an SVG: "slice" covers the box (default), "meet" fits inside it, "none" stretches. */
  preserveAspectRatio?: string;
}) {
  const fit = preserveAspectRatio.endsWith("slice") ? undefined : preserveAspectRatio === "none" ? "100% 100%" : "contain";
  const style = {
    "--contour": `url(/contours/${contourFile({ seed, peaks, rings, strokeWidth })})`,
    ...(fit ? { maskSize: fit, WebkitMaskSize: fit } : null),
  } as React.CSSProperties;
  return <span aria-hidden="true" className={clsx("contours", className)} style={style} />;
}
