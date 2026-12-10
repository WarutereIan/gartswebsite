/**
 * Hero headline size, chosen so a title stays within two lines (BLUEPRINT §3) in the box it
 * actually renders in. Shared by case studies and insights.
 *
 * Each step is a display size on the ramp. At each reference viewport the title is wrapped word
 * by word against the hero's rendered width at that step (the caller's column, narrowed by any ch
 * cap), using the display face's own advance widths. The largest step that keeps two lines on
 * desktop and three on a phone wins; titles too long for any step get the smallest.
 */

/**
 * Advance widths of Source Serif 4 600 in em, measured in the browser at 44px with optical sizing on
 * and the hero's tracking (-0.012em). The opsz axis narrows the face as it grows (lowercase is about
 * 3% wider at 32px and 4% narrower at 64px), so SAFETY below also covers the smaller phone sizes.
 */
const ADVANCE: Record<string, number> = {
  " ": 0.198, "!": 0.274, "\"": 0.363, "&": 0.682, "'": 0.186, "(": 0.334, ")": 0.334, ",": 0.264,
  "-": 0.297, ".": 0.264, "/": 0.323, ":": 0.264, ";": 0.264, "?": 0.392,
  "0": 0.489, "1": 0.489, "2": 0.489, "3": 0.489, "4": 0.489, "5": 0.489, "6": 0.489, "7": 0.489,
  "8": 0.489, "9": 0.489,
  A: 0.625, B: 0.579, C: 0.58, D: 0.654, E: 0.55, F: 0.525, G: 0.623, H: 0.717, I: 0.335, J: 0.344,
  K: 0.635, L: 0.533, M: 0.833, N: 0.672, O: 0.655, P: 0.546, Q: 0.655, R: 0.628, S: 0.487, T: 0.58,
  U: 0.67, V: 0.622, W: 0.912, X: 0.618, Y: 0.595, Z: 0.517,
  a: 0.477, b: 0.554, c: 0.452, d: 0.541, e: 0.472, f: 0.326, g: 0.494, h: 0.569, i: 0.278, j: 0.266,
  k: 0.531, l: 0.28, m: 0.855, n: 0.57, o: 0.519, p: 0.553, q: 0.528, r: 0.41, s: 0.403, t: 0.314,
  u: 0.555, v: 0.48, w: 0.727, x: 0.489, y: 0.483, z: 0.426,
};
const FALLBACK_ADVANCE = 0.6;
/** Width of "0" (1ch) in the display face, before tracking. */
const CH = 0.501;
/** Optical-size drift and sub-pixel rounding. The table has no kerning, which only tightens a line, so the estimate errs long. */
const SAFETY = 0.97;
/** Desktop widths the two-line rule is checked at (lg and up, where the large steps apply). */
const REFERENCE_VW = [1024, 1280, 1440];
/** A common phone width: there the title may take three lines, never more (a quarter of the screen). */
const PHONE_VW = 390;

const rem = 16;
const clamp = (min: number, value: number, max: number) => Math.min(Math.max(min, value), max);

const t3xl = (vw: number) => clamp(2.2 * rem, 1.6 * rem + 0.029 * vw, 3.9 * rem);
const t2xl = (vw: number) => clamp(1.75 * rem, 1.4 * rem + 0.017 * vw, 2.7 * rem);

/** The display steps, largest first: `px(vw)` mirrors each step's md-and-up size, `phone(vw)` its base size. */
const STEPS = {
  xl: { className: "text-t-3xl md:text-t-4xl", px: (vw: number) => clamp(2.5 * rem, 1.6 * rem + 0.044 * vw, 5.25 * rem), phone: t3xl },
  lg: { className: "text-t-2xl md:text-t-3xl", px: t3xl, phone: t2xl },
  md: {
    className: "text-t-2xl md:text-[clamp(1.9rem,1.25rem+1.7vw,2.85rem)]",
    px: (vw: number) => clamp(1.9 * rem, 1.25 * rem + 0.017 * vw, 2.85 * rem),
    phone: t2xl,
  },
  sm: {
    className: "text-[clamp(1.6rem,1.3rem+1.2vw,1.95rem)] md:text-[clamp(1.75rem,1.15rem+1.45vw,2.45rem)]",
    px: (vw: number) => clamp(1.75 * rem, 1.15 * rem + 0.0145 * vw, 2.45 * rem),
    phone: (vw: number) => clamp(1.6 * rem, 1.3 * rem + 0.012 * vw, 1.95 * rem),
  },
} as const;

export type TitleStep = keyof typeof STEPS;

/** The content width of a `max-w-site px-gutter` container at viewport width `vw`. */
export function siteContentWidth(vw: number) {
  return Math.min(vw, 88 * rem) - 2 * clamp(1.25 * rem, 0.05 * vw, 5.5 * rem);
}

/** Greedy wrap, as the browser does (text-wrap: balance keeps the line count): breaks at spaces and after hyphens. */
function lineCount(title: string, sizePx: number, widthPx: number) {
  const advance = (s: string) => [...s].reduce((sum, c) => sum + (ADVANCE[c] ?? FALLBACK_ADVANCE), 0) * sizePx;
  const space = advance(" ");
  let lines = 1;
  let used = 0;
  for (const word of title.split(/\s+/).filter(Boolean)) {
    word.split(/(?<=-)/).forEach((part, i) => {
      const gap = used > 0 && i === 0 ? space : 0;
      const w = advance(part);
      if (used > 0 && used + gap + w > widthPx) {
        lines += 1;
        used = w;
      } else {
        used += gap + w;
      }
    });
  }
  return lines;
}

/**
 * @param width the hero h1's column width in px at viewport width `vw` (before any ch cap).
 * @param steps the steps this hero may use, largest first.
 * @param capCh a `max-w-[Nch]` the caller applies at a step; it narrows the box with the font size.
 */
export function titleSize(
  title: string,
  { width, steps, capCh = {} }: { width: (vw: number) => number; steps: TitleStep[]; capCh?: Partial<Record<TitleStep, number>> },
): { step: TitleStep; className: string } {
  const lines = (step: TitleStep, vw: number, px: number) => {
    const cap = capCh[step];
    return lineCount(title, px, Math.min(width(vw), cap ? cap * CH * px : Infinity) * SAFETY);
  };
  const fits = (step: TitleStep) =>
    REFERENCE_VW.every((vw) => lines(step, vw, STEPS[step].px(vw)) <= 2) && lines(step, PHONE_VW, STEPS[step].phone(PHONE_VW)) <= 3;
  const step = steps.find(fits) ?? steps[steps.length - 1];
  return { step, className: STEPS[step].className };
}
