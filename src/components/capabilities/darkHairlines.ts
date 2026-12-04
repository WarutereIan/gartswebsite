import type { CSSProperties } from "react";

/**
 * The shared --sc-hairline tokens are computed once on :root from the paper
 * ink, so on dark grounds they stay dark. Restating them on the dark subtree
 * re-keys hairlines to that ground's ink.
 */
export const darkHairlines = {
  "--sc-hairline": "color-mix(in oklab, var(--sc-ink) 14%, transparent)",
  "--sc-hairline-strong": "color-mix(in oklab, var(--sc-ink) 26%, transparent)",
} as CSSProperties;
