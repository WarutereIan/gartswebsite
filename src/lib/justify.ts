/**
 * Adaptive justification.
 *
 * Justified text reads well only when a line holds enough words that the leftover space,
 * shared between its gaps, stays small. Browsers break lines greedily, so on a short line one
 * long word pushed to the next line can triple the gaps. Measured on this site (23 pages, 4
 * widths, about 3,700 blocks), body text needs about 60 characters a line before most
 * paragraphs keep every gap under twice a normal space; display-size text and card titles
 * almost never do.
 *
 * So instead of justifying by role, this measures. For each block of body text it predicts the
 * gaps justification would produce, from the left-aligned layout (alignment does not change
 * where lines break): on each line except the last, the extra space is the room left at the end
 * of the line divided by the number of gaps. Blocks are judged in groups (same element and
 * class in the same section: every card in a grid, every paragraph of a body), so neighbours never
 * disagree. A group is justified when nearly all its lines stay within MAX_RATIO and none goes
 * past HARD_RATIO; otherwise it stays flush left. The result is written as `data-justify`,
 * which `globals.css` turns into `text-align: justify`.
 */

/** A gap may be at most this many times a normal space on (almost) every line. */
const MAX_RATIO = 2;
/** Share of a group's lines allowed over MAX_RATIO. */
const TOLERANCE = 0.08;
/** No line may ever stretch past this. */
const HARD_RATIO = 2.6;
/** Text larger than this (px) is display text: never justified. */
const MAX_FONT_PX = 19;

const CANDIDATES = "main p, main li, main dd, main blockquote, main figcaption, footer p";
const SKIP = ".sc-label, .text-balance, [data-no-justify]";

type Line = { gaps: number; room: number };

const spaceCache = new Map<string, number>();
function spaceWidth(cs: CSSStyleDeclaration): number {
  const key = `${cs.font}|${cs.letterSpacing}|${cs.wordSpacing}`;
  const hit = spaceCache.get(key);
  if (hit) return hit;
  const probe = document.createElement("span");
  probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font:${cs.font};letter-spacing:${cs.letterSpacing};word-spacing:${cs.wordSpacing}`;
  document.body.appendChild(probe);
  probe.textContent = "n n";
  const two = probe.getBoundingClientRect().width;
  probe.textContent = "nn";
  const one = probe.getBoundingClientRect().width;
  probe.remove();
  const w = Math.max(1, two - one);
  spaceCache.set(key, w);
  return w;
}

/** Lines of a block, each with its word gaps and the room left at its end. */
function measure(el: HTMLElement): Line[] | null {
  const box = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const left = box.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth);
  const right = box.right - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth);
  const range = document.createRange();
  const words: { l: number; r: number; t: number }[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    const re = /\S+/g;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      // A hyphenated word has one rect per line.
      for (const rc of range.getClientRects()) if (rc.width > 0) words.push({ l: rc.left, r: rc.right, t: rc.top });
    }
  }
  if (words.length < 2) return null;
  const lines: { t: number; l: number; r: number; n: number }[] = [];
  for (const w of words) {
    const line = lines.find((x) => Math.abs(x.t - w.t) < 3);
    if (line) {
      line.l = Math.min(line.l, w.l);
      line.r = Math.max(line.r, w.r);
      line.n += 1;
    } else lines.push({ t: w.t, l: w.l, r: w.r, n: 1 });
  }
  lines.sort((a, b) => a.t - b.t);
  if (lines.length < 2) return null;
  // The last line stays flush left under justification, so it is not judged.
  return lines.slice(0, -1).map((x) => ({ gaps: x.n - 1, room: Math.max(0, right - x.r) + Math.max(0, x.l - left) }));
}

function isCandidate(el: HTMLElement): boolean {
  if (el.matches(SKIP) || el.closest("[data-no-justify]")) return false;
  const cs = getComputedStyle(el);
  if (parseFloat(cs.fontSize) > MAX_FONT_PX) return false;
  // Plain flowing text only: not a grid or flex row, not clamped, no block or flex pieces inside.
  if (!/^(block|list-item|flow-root)$/.test(cs.display)) return false;
  if (cs.getPropertyValue("-webkit-line-clamp") !== "none") return false;
  for (const child of el.querySelectorAll("*")) {
    if (!/^(inline|contents|none)$/.test(getComputedStyle(child).display)) return false;
  }
  // Centred or right-aligned text (set here or inherited) keeps its alignment.
  if (!(cs.textAlign === "start" || cs.textAlign === "left")) return false;
  if (/balance/.test(cs.getPropertyValue("text-wrap") + cs.getPropertyValue("text-wrap-style"))) return false;
  return el.getClientRects().length > 0;
}

const scopeIds = new WeakMap<Element, number>();
let nextScope = 1;
function groupKey(el: HTMLElement): string {
  const scope = el.closest("section, footer, main");
  let id = 0;
  if (scope) {
    id = scopeIds.get(scope) ?? nextScope++;
    scopeIds.set(scope, id);
  }
  return `${id}|${el.tagName}|${el.className}`;
}

export function applyJustify(root: Document = document): void {
  const all = Array.from(root.querySelectorAll<HTMLElement>(CANDIDATES));
  // Measure the ragged layout: clear earlier decisions first (same frame, so nothing paints).
  // Lines are measured as they will break when justified. Chrome's `text-wrap: pretty` breaks
  // justified text differently from ragged text, so justified blocks use plain wrapping
  // (globals.css), and every candidate is measured with plain wrapping too.
  for (const el of all) {
    el.removeAttribute("data-justify");
    el.setAttribute("data-justify-measure", "");
  }
  const groups = new Map<string, { els: HTMLElement[]; ratios: number[] }>();
  for (const el of all) {
    if (!isCandidate(el)) continue;
    const lines = measure(el);
    const key = groupKey(el);
    const g = groups.get(key) ?? { els: [], ratios: [] };
    g.els.push(el);
    if (lines) {
      const space = spaceWidth(getComputedStyle(el));
      // A line of one word cannot stretch (justification leaves it flush left): not judged.
      for (const line of lines) if (line.gaps > 0) g.ratios.push(1 + line.room / line.gaps / space);
    }
    groups.set(key, g);
  }
  for (const el of all) el.removeAttribute("data-justify-measure");
  for (const g of groups.values()) {
    if (!g.ratios.length) continue;
    const over = g.ratios.filter((r) => r > MAX_RATIO).length;
    const ok = over <= g.ratios.length * TOLERANCE && Math.max(...g.ratios) <= HARD_RATIO;
    if (ok) for (const el of g.els) el.setAttribute("data-justify", "");
  }
}
