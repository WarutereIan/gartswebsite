/**
 * VARI (Visible Atmospherically Resistant Index) classification used by the
 * survey lens and its printed legend. Shared by server and client code, so it
 * carries no "use client" directive.
 *
 *   VARI = (G - R) / (G + R - B)
 *
 * Values are clamped to [-1, 1]. The ramp runs from the GARTS data blue (little
 * or no green) through sand and amber to forest green (dense green cover), and
 * is stepped into bands so the lens reads like a classified map rather than a
 * smooth heat map.
 */

/** Upper edges of each band except the last (which is open-ended). */
export const VARI_STOPS = [-0.05, 0, 0.04, 0.08, 0.12, 0.17, 0.23, 0.3] as const;

/** One colour per band, low to high. */
export const VARI_COLOURS = [
  "#085196",
  "#3a78b2",
  "#d6c8a0",
  "#f0a530",
  "#c8be46",
  "#96b450",
  "#5a9646",
  "#286e3c",
  "#12462d",
] as const;

export function variBand(v: number): number {
  let i = 0;
  while (i < VARI_STOPS.length && v >= VARI_STOPS[i]) i++;
  return i;
}

/** Plain-language reading of a band, deliberately cautious. */
export function variReading(v: number): string {
  if (v < 0) return "little or no green cover";
  if (v < 0.08) return "sparse or pale green";
  if (v < 0.17) return "moderate green cover";
  return "dense green cover";
}

export function formatVari(v: number): string {
  const s = Math.abs(v).toFixed(2);
  return v < 0 ? `−${s}` : `+${s}`;
}
