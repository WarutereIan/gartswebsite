/**
 * Adaptive centring, the companion of `justify.ts` (client, 2026-12-10).
 *
 * Centring reads well for short text that stands on its own axis, and badly for text that
 * shares a row with other content or runs long: a reader loses the start of each line once
 * a centred block passes about three or four lines. So, as with justification, this measures
 * the layout and centres only what fits:
 *
 * - Heading groups. A section heading (h2, h3) is centred when its column spans most of the
 *   section's content width, i.e. it sits above its content, not beside it, and what follows the
 *   group is not running text (a centred heading over a flush-left paragraph or list reads as two
 *   alignments). The group goes with it: the eyebrow label just before it, then the short
 *   paragraphs (up to three lines) and the row of actions just after it. Headings of one kind in
 *   one section share one decision.
 * - Cards. A grid of cards (grid items with one heading each) is centred when every card stacks
 *   its text vertically and every text block in every card is at most four lines. Every card
 *   in a grid shares one decision.
 *
 * Long paragraphs, lists, tables, forms, side-column headings and row layouts stay flush left.
 * Page titles (h1) are not moved here: they are above the fold, where a late change would be
 * seen; `PageHero` centres its title itself when it has no aside.
 *
 * Decisions are written as `data-centre` (a text block), `data-centre-row` (a row of actions)
 * and `data-centre-card`; `globals.css` styles them.
 */

const GROUP_WIDTH = 0.8;
const GROUP_LINES = 3;
const CARD_LINES = 4;
const SKIP = "form, details, nav, table, figure, aside, header, footer, [data-no-centre]";

function lineCount(el: Element): number {
  const cs = getComputedStyle(el);
  const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4;
  const box = el.getBoundingClientRect();
  return Math.round((box.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / lh);
}

function contentWidth(el: Element): number {
  const site = el.closest(".max-w-site") ?? el.closest("section") ?? document.body;
  const cs = getComputedStyle(site);
  return site.getBoundingClientRect().width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
}

const TEXT = "p, h2, h3, h4, li, dd, dt, blockquote, figcaption";

function centreCards(root: ParentNode, marks: Set<Element>) {
  const headings = Array.from(root.querySelectorAll("main :is(h2, h3, h4)"));
  const grids = new Map<Element, Element[]>();
  for (const h of headings) {
    // The card is the grid item holding the heading.
    let item: Element | null = h;
    while (item && item.parentElement && getComputedStyle(item.parentElement).display !== "grid") item = item.parentElement;
    if (!item?.parentElement || item === h || item.closest(SKIP)) continue;
    const grid = item.parentElement;
    if (!item.closest("main") || grid.children.length < 2) continue;
    const list = grids.get(grid) ?? [];
    if (!list.includes(item)) list.push(item);
    grids.set(grid, list);
  }
  for (const [grid, cards] of grids) {
    if (cards.length < 2 || cards.length < grid.children.length - 1) continue;
    const ok = cards.every((card) => {
      if (card.querySelectorAll("h2, h3, h4").length !== 1) return false;
      if (card.querySelector("form, table, dl, details")) return false;
      // A list of more than two items scans down its left edge.
      // (A row of tags wraps across, so it is not one.)
      const isList = (l: Element) => !/flex/.test(getComputedStyle(l).display) && l.querySelectorAll(":scope > li").length > 2;
      if (Array.from(card.querySelectorAll("ul, ol")).some(isList)) return false;
      const blocks = Array.from(card.querySelectorAll(TEXT)).filter((b) => !b.querySelector(TEXT) && b.getClientRects().length);
      if (blocks.some((b) => lineCount(b) > CARD_LINES)) return false;
      // Stacked, not a row: every text block starts below the previous one or shares its line.
      const h = card.querySelector("h2, h3, h4")!.getBoundingClientRect();
      return blocks.every((b) => {
        const r = b.getBoundingClientRect();
        return r.top >= h.bottom - 2 || r.bottom <= h.top + 2 || b.matches("h2, h3, h4") || b.closest("h2, h3, h4");
      });
    });
    // A trailing link cell ("All capabilities") follows its grid.
    if (ok) for (const cell of Array.from(grid.children)) if (cell.getClientRects().length) marks.add(cell);
  }
}

/** Laid out and not folded away inside a closed details (whose answers Chrome still boxes). */
function shown(el: Element): boolean {
  const fold = el.closest("details:not([open])");
  return el.getClientRects().length > 0 && (!fold || !!el.closest("summary"));
}

function hasVisibleText(el: Element): boolean {
  // A question list shows only its summaries until opened: not running text.
  return Array.from(el.querySelectorAll(TEXT)).some((t) => shown(t) && !t.querySelector("details"));
}

/**
 * Text that stays flush left: a paragraph, list or quote, a plain block that holds one, or
 * a grid or row of text that was not centred as cards. Logos, labels, images and closed
 * questions are not.
 */
function isRunningText(el: Element, cards: Set<Element>): boolean {
  const d = getComputedStyle(el).display;
  if (d === "grid" || /flex/.test(d)) {
    const items = Array.from(el.children).filter((c) => c.getClientRects().length);
    if (items.some((c) => cards.has(c))) return false;
    // Tiles whose text is all one-line labels (a logo wall) are not running text.
    const text = Array.from(el.querySelectorAll(TEXT)).filter((t) => t.getClientRects().length && !t.querySelector(TEXT));
    if (text.length && text.every((t) => t.matches("p, figcaption") && lineCount(t) <= 1)) return false;
    return hasVisibleText(el);
  }
  if (el.matches("p, ul, ol, dl, blockquote")) return hasVisibleText(el) || el.matches("p, blockquote");
  // A plain block (a column with a label over a list, say): running text if it holds any.
  return Array.from(el.children).some((c) => shown(c) && !c.matches("h2, h3, h4, h5, h6") && isRunningText(c, cards));
}

/** The first visible element after `el`, climbing out of its wrappers within the section. */
function nextAfter(el: Element): Element | null {
  for (let at: Element | null = el; at && !at.matches("section, main, footer"); at = at.parentElement) {
    for (let n = at.nextElementSibling; n; n = n.nextElementSibling) if (n.getClientRects().length) return n;
  }
  return null;
}

function centreGroups(root: ParentNode, block: Set<Element>, row: Set<Element>, cards: Set<Element>) {
  // Headings of one kind in one section share one decision, so a run of h3s never mixes.
  const kinds = new Map<string, { ok: boolean; groups: { h: Element; parts: Element[]; rows: Element[] }[] }>();
  const scopes = new Map<Element, number>();
  for (const h of Array.from(root.querySelectorAll("main :is(h2, h3)"))) {
    if (h.closest(SKIP) || Array.from(cards).some((c) => c.contains(h))) continue;
    const column = h.parentElement;
    if (!column) continue;
    const scope = h.closest("section") ?? column;
    if (!scopes.has(scope)) scopes.set(scope, scopes.size);
    const key = `${scopes.get(scope)}|${h.tagName}|${h.className}`;
    const kind = kinds.get(key) ?? { ok: true, groups: [] };
    kinds.set(key, kind);
    // Beside other content (a narrow or row column), the heading reads with that row: left.
    const cs = getComputedStyle(column);
    if (column.getBoundingClientRect().width < contentWidth(h) * GROUP_WIDTH || cs.display === "grid" || /flex/.test(cs.display)) {
      kind.ok = false;
      continue;
    }
    const parts: Element[] = [h];
    const rows: Element[] = [];
    const before = h.previousElementSibling;
    if (before?.matches(".sc-label")) parts.push(before);
    let last: Element = h;
    for (let next = h.nextElementSibling; next; next = next.nextElementSibling) {
      if (!next.getClientRects().length) continue;
      if (next.matches("p") && lineCount(next) <= GROUP_LINES) parts.push(next);
      else if (/flex/.test(getComputedStyle(next).display) && next.querySelector("a, button") && !next.querySelector(TEXT)) rows.push(next);
      else break;
      last = next;
    }
    // A centred heading over flush-left running text reads as two alignments: keep both left.
    const after = nextAfter(last);
    if (after && isRunningText(after, cards)) {
      kind.ok = false;
      continue;
    }
    kind.groups.push({ h, parts, rows });
  }
  for (const kind of kinds.values()) {
    if (!kind.ok) continue;
    for (const g of kind.groups) {
      g.parts.forEach((e) => block.add(e));
      g.rows.forEach((e) => row.add(e));
      // The section's own button rows and lone link lines (below its grid, say) follow its heading.
      const section = g.h.closest("section");
      for (const r of section ? Array.from(section.querySelectorAll("div, p, a")) : []) {
        const display = getComputedStyle(r).display;
        // A row of buttons, or a link set on its own line (an inline-flex link between blocks).
        const buttons = r.matches("a")
          ? /flex|block/.test(display) && !!r.parentElement && getComputedStyle(r.parentElement).display === "block" && !r.parentElement.matches("p, li, h2, h3, h4")
          : /flex/.test(display) && !!r.querySelector("a, button") && !r.querySelector(TEXT);
        const links = Array.from(r.querySelectorAll("a"));
        const linkLine = r.matches("p") && links.length === 1 && r.textContent?.trim() === links[0].textContent?.trim();
        if (!buttons && !linkLine) continue;
        if (r.closest(SKIP) || Array.from(cards).some((c) => c.contains(r))) continue;
        const parent = r.parentElement;
        if (!parent || parent.closest("section") !== section || parent.getBoundingClientRect().width < contentWidth(r) * GROUP_WIDTH) continue;
        if (buttons) row.add(r);
        else block.add(r);
      }
    }
  }
}

export function applyCentre(root: Document = document): void {
  for (const el of Array.from(root.querySelectorAll("[data-centre], [data-centre-row], [data-centre-card]"))) {
    el.removeAttribute("data-centre");
    el.removeAttribute("data-centre-row");
    el.removeAttribute("data-centre-card");
  }
  const cards = new Set<Element>();
  const block = new Set<Element>();
  const row = new Set<Element>();
  centreCards(root, cards);
  centreGroups(root, block, row, cards);
  for (const el of cards) el.setAttribute("data-centre-card", "");
  for (const el of block) el.setAttribute("data-centre", "");
  for (const el of row) el.setAttribute("data-centre-row", "");
}
