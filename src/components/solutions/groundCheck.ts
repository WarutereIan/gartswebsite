import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * GROUND_HEX (identity.ts) restates the ground canvases from the palette in globals.css because
 * hueOn() needs real colours for its contrast maths. A palette edit that missed the copy would
 * silently invalidate product-hue contrast, so in dev and during `next build` this compares the
 * two and fails loudly on drift. It runs once per evaluation of identity.ts (module scope). At
 * production runtime the source CSS is not read.
 */
const CSS_TOKEN: Record<string, string> = {
  paper: "g-paper",
  sunken: "g-paper-2",
  forest: "g-forest",
  midnight: "g-midnight",
  ink: "g-ink",
};

export function assertGroundHexMatchesCss(hex: Record<string, string>) {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") return;
  let css: string;
  try {
    css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  } catch {
    return; // Source not present (for example a standalone server bundle): nothing to compare.
  }
  const drift: string[] = [];
  for (const [key, value] of Object.entries(hex)) {
    const token = CSS_TOKEN[key];
    if (!token) continue;
    const found = css.match(new RegExp(`--${token}:\\s*(#[0-9a-fA-F]{3,8})\\b`))?.[1];
    if (!found || found.toLowerCase() !== value.toLowerCase()) drift.push(`${key}: ${value} vs --${token} ${found ?? "(missing)"}`);
  }
  if (drift.length) throw new Error(`GROUND_HEX in identity.ts no longer matches globals.css: ${drift.join("; ")}`);
}
