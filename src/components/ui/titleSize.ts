/**
 * Hero headline size, chosen so a title stays within two lines (BLUEPRINT §3) in the box it
 * actually renders in. Shared by case studies and insights.
 *
 * Each step is a display size on the ramp. At each reference viewport the title is wrapped word
 * by word against the hero's rendered width at that step (the caller's column, narrowed by any ch
 * cap), using the display face's own advance widths. The largest step that keeps two lines on
 * desktop and three on a phone wins; titles too long for any step get the smallest.
 */

/** Advance widths of Instrument Serif in em, measured at the hero's tracking (-0.035em). */
const ADVANCE: Record<string, number> = {
  " ": 0.135, "!": 0.202, '"': 0.336, "&": 0.544, "'": 0.198, "(": 0.305, ")": 0.305, ",": 0.182, "-": 0.395,
  ".": 0.178, "/": 0.223, ":": 0.178, ";": 0.182, "?": 0.282,
  "0": 0.425, "1": 0.214, "2": 0.369, "3": 0.336, "4": 0.358, "5": 0.347, "6": 0.369, "7": 0.329, "8": 0.398, "9": 0.367,
  A: 0.422, B: 0.443, C: 0.445, D: 0.495, E: 0.418, F: 0.373, G: 0.486, H: 0.511, I: 0.214, J: 0.214, K: 0.461, L: 0.378,
  M: 0.63, N: 0.505, O: 0.505, P: 0.431, Q: 0.505, R: 0.478, S: 0.372, T: 0.426, U: 0.501, V: 0.422, W: 0.616, X: 0.511,
  Y: 0.442, Z: 0.392,
  a: 0.364, b: 0.408, c: 0.304, d: 0.422, e: 0.32, f: 0.253, g: 0.367, h: 0.435, i: 0.188, j: 0.18, k: 0.416, l: 0.185,
  m: 0.669, n: 0.435, o: 0.373, p: 0.409, q: 0.407, r: 0.283, s: 0.273, t: 0.224, u: 0.419, v: 0.358, w: 0.562, x: 0.35,
  y: 0.366, z: 0.318,
};
const FALLBACK_ADVANCE = 0.45;
/** Width of "0" (1ch) in the display face, before tracking. */
const CH = 0.46;
/** Sub-pixel rounding. The table has no kerning, which only tightens a line, so the estimate errs long. */
const SAFETY = 0.99;
/** Desktop widths the two-line rule is checked at (lg and up, where the large steps apply). */
const REFERENCE_VW = [1024, 1280, 1440];
/** A common phone width: there the title may take three lines, never more (a quarter of the screen). */
const PHONE_VW = 390;

const rem = 16;
const clamp = (min: number, value: number, max: number) => Math.min(Math.max(min, value), max);

const t3xl = (vw: number) => clamp(2.8 * rem, 1.9 * rem + 0.042 * vw, 5 * rem);
const t2xl = (vw: number) => clamp(2.1 * rem, 1.6 * rem + 0.024 * vw, 3.4 * rem);

/** The display steps, largest first: `px(vw)` mirrors each step's md-and-up size, `phone(vw)` its base size. */
const STEPS = {
  xl: { className: "text-t-3xl md:text-t-4xl", px: (vw: number) => clamp(3.4 * rem, 1.9 * rem + 0.066 * vw, 7.5 * rem), phone: t3xl },
  lg: { className: "text-t-2xl md:text-t-3xl", px: t3xl, phone: t2xl },
  md: {
    className: "text-t-2xl md:text-[clamp(2.4rem,1.5rem+2.3vw,3.6rem)]",
    px: (vw: number) => clamp(2.4 * rem, 1.5 * rem + 0.023 * vw, 3.6 * rem),
    phone: t2xl,
  },
  sm: {
    className: "text-[clamp(1.9rem,1.5rem+1.6vw,2.4rem)] md:text-[clamp(2.2rem,1.4rem+1.9vw,3.1rem)]",
    px: (vw: number) => clamp(2.2 * rem, 1.4 * rem + 0.019 * vw, 3.1 * rem),
    phone: (vw: number) => clamp(1.9 * rem, 1.5 * rem + 0.016 * vw, 2.4 * rem),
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
