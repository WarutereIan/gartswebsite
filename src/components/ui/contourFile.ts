/**
 * Names of the static contour files (see contours.ts and ContourField.tsx).
 * Kept apart from the generator so client components that render a
 * ContourField import only this, never the path maths.
 */

export interface ContourSpec {
  seed: number;
  peaks: number;
  rings: number;
  /** Line width in CSS px (index lines are drawn 1.8x). */
  strokeWidth: number;
}

/**
 * Bump when the generator or the file format changes: the files are served as
 * immutable, so a change must also change every URL.
 */
const VERSION = "v1";

/** File name for a field, e.g. "v1-7-3-9-100.svg" (seed, peaks, rings, stroke width x 100). */
export function contourFile({ seed, peaks, rings, strokeWidth }: ContourSpec) {
  return `${VERSION}-${seed}-${peaks}-${rings}-${Math.round(strokeWidth * 100)}.svg`;
}

/** Inverse of contourFile, bounded so the route only ever draws reasonable fields. */
export function parseContourFile(file: string): ContourSpec | null {
  const m = new RegExp(`^${VERSION}-(\\d{1,4})-(\\d)-(\\d{1,2})-(\\d{2,3})\\.svg$`).exec(file);
  if (!m) return null;
  const [seed, peaks, rings, sw] = m.slice(1).map(Number);
  if (peaks < 1 || peaks > 6 || rings < 1 || rings > 16 || sw < 50 || sw > 300) return null;
  return { seed, peaks, rings, strokeWidth: sw / 100 };
}
