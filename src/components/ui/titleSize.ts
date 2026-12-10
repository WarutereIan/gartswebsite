/**
 * Hero headline size, chosen so a title stays within two lines (BLUEPRINT §3) in the box it
 * actually renders in. Shared by case studies and insights.
 *
 * Each step is a display size on the ramp. At each reference viewport the title is wrapped word
 * by word against the hero's rendered width at that step (the caller's column, narrowed by any ch
 * cap), using the display face's own advance widths. The largest step that keeps two lines on
 * desktop and three on a phone wins; titles too long for any step get the smallest.
 */

/** Advance widths of Quicksand 600 in em, measured in the browser at the hero's tracking (-0.015em). */
const ADVANCE: Record<string, number> = {
  " ": 0.263, "!": 0.225, "\"": 0.399, "&": 0.684, "'": 0.191, "(": 0.348, ")": 0.348, ",": 0.233,
  "-": 0.379, ".": 0.211, "/": 0.538, ":": 0.229, ";": 0.247, "?": 0.498,
  "0": 0.593, "1": 0.368, "2": 0.549, "3": 0.518, "4": 0.553, "5": 0.551, "6": 0.533, "7": 0.522, "8": 0.53,
  "9": 0.55,
  A: 0.627, B: 0.639, C: 0.621, D: 0.701, E: 0.556, F: 0.548, G: 0.681, H: 0.704, I: 0.252, J: 0.544,
  K: 0.647, L: 0.537, M: 0.807, N: 0.718, O: 0.746, P: 0.586, Q: 0.747, R: 0.666, S: 0.57, T: 0.604,
  U: 0.693, V: 0.659, W: 0.936, X: 0.624, Y: 0.569, Z: 0.632,
  a: 0.606, b: 0.606, c: 0.504, d: 0.606, e: 0.567, f: 0.396, g: 0.618, h: 0.565, i: 0.214, j: 0.258,
  k: 0.543, l: 0.242, m: 0.904, n: 0.575, o: 0.602, p: 0.606, q: 0.606, r: 0.403, s: 0.463, t: 0.371,
  u: 0.566, v: 0.536, w: 0.748, x: 0.471, y: 0.566, z: 0.467,
};
const FALLBACK_ADVANCE = 0.6;
/** Width of "0" (1ch) in the display face, before tracking. */
const CH = 0.608;
/** Sub-pixel rounding. The table has no kerning, which only tightens a line, so the estimate errs long. */
const SAFETY = 0.99;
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
