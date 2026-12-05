"use client";

import { useEffect } from "react";

/**
 * When the solutions rail pins and pans. The same condition gates the pinned
 * rules in home.css: below it (narrow, short or reduced motion) the rail is a
 * native snap strip and nothing here runs.
 */
const PINNED = "(min-width: 861px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

/** The engine writes the rail's pan as an inline translate3d; reading the string costs no layout. */
function railShift(rail: HTMLElement) {
  const m = /translate3d\(\s*(-?[\d.]+)px/.exec(rail.style.transform);
  return m ? parseFloat(m[1]) : 0;
}

/**
 * Staggered settle for the solutions rail. While the rail pans, each item
 * (after the first) eases in as it crosses the right-hand third of the
 * viewport, so the products arrive in sequence like a drawer being pulled
 * rather than sliding past as one strip. Writes --settle (0..1) per item; the
 * CSS dims only the imagery of an unsettled item, so text is always at full
 * contrast.
 *
 * Item positions are measured once per layout (one batched read) and then
 * derived from the engine's pan offset, so scrolling never forces layout.
 * After any scroll, a short rAF loop keeps recomputing until the pan stops
 * moving: an instant jump (keyboard focus) lands in one event, and the engine
 * may apply it a frame later.
 *
 * It also keeps keyboard focus visible. On the pinned rail the items sit in a
 * clipped window that the browser cannot scroll, so when focus lands on an
 * item the page is scrolled to the point in the act where that item is in
 * view (the engine maps vertical scroll to the rail's travel linearly), and
 * the focused item is shown fully settled. On the snap strip the focused item
 * is aligned to its snap position.
 */
export function RailSettle({ railId }: { railId: string }) {
  useEffect(() => {
    const rail = document.getElementById(railId);
    if (!rail) return;
    const mq = window.matchMedia(PINNED);
    const children = Array.from(rail.children) as HTMLElement[];
    const items = children.slice(1);
    let raf = 0;
    let visible = false;
    let vw = window.innerWidth;
    let base: number[] = [];
    let lastShift = NaN;
    let still = 0;
    let focused: HTMLElement | null = null;

    const clear = () => items.forEach((el) => el.style.removeProperty("--settle"));

    // Reads only: each item's left edge with the pan (and its own settle offset) taken out.
    const measure = () => {
      vw = window.innerWidth;
      const left = rail.getBoundingClientRect().left - railShift(rail) - rail.offsetLeft;
      base = items.map((el) => left + el.offsetLeft);
    };

    // Writes only.
    const write = (shift: number) => {
      items.forEach((el, i) => {
        const t = el === focused ? 1 : Math.min(1, Math.max(0, (vw * 0.97 - (base[i] + shift)) / (vw * 0.32)));
        el.style.setProperty("--settle", t.toFixed(3));
      });
    };

    const frame = () => {
      raf = 0;
      if (!mq.matches) return clear();
      const shift = railShift(rail);
      still = shift === lastShift ? still + 1 : 0;
      lastShift = shift;
      write(shift);
      // Keep going until the pan has held still for a few frames.
      if (still < 3) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      still = 0;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    };
    const relayout = () => {
      if (!mq.matches) return clear();
      measure();
      kick();
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) relayout();
    });
    io.observe(rail.parentElement ?? rail);
    // Card widths settle as fonts and images arrive; re-measure when the rail resizes.
    const ro = new ResizeObserver(() => relayout());
    ro.observe(rail);

    // Brings the focused item into view. Pinned: scroll the page to the point in
    // the act where the item sits in the window. Snap strip: align the item to its
    // snap position (a plain "nearest" focus scroll is undone by mandatory snapping
    // when cards are narrower than the strip), then make sure the focused control
    // itself is on screen vertically.
    const align = (item: HTMLElement, target: HTMLElement, refine: boolean) => {
      if (!mq.matches) {
        item.scrollIntoView({ block: "nearest", inline: "start", behavior: "instant" });
        target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
        return;
      }
      const act = rail.closest<HTMLElement>("[data-sc-act]");
      if (!act) return;
      // All reads first, then the one write.
      const run = act.offsetHeight - window.innerHeight;
      const over = rail.scrollWidth - window.innerWidth;
      const base0 = (rail.parentElement ?? rail).getBoundingClientRect().left;
      const within = item.offsetLeft - rail.offsetLeft;
      const y = window.scrollY;
      const top = act.getBoundingClientRect().top + y;
      if (run <= 0 || over <= 0) return;
      const p = Math.min(1, Math.max(0, (base0 + within - window.innerWidth * 0.3) / over));
      // First pass: from the act's geometry. Refining pass: from the pan the engine
      // actually applied, which also absorbs any offset in the engine's cached layout.
      const now = Math.min(1, Math.max(0, -railShift(rail) / over));
      const next = refine ? y + (p - now) * run : top + p * run;
      if (Math.abs(next - y) >= 1) window.scrollTo({ top: Math.round(next), behavior: "instant" });
    };

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      const item = target ? children.find((c) => c.contains(target)) : undefined;
      if (!target || !item) return;
      if (mq.matches && items.includes(item)) {
        focused = item;
        item.style.setProperty("--settle", "1");
      }
      align(item, target, false);
      // The browser's own focus scroll (smooth, from the page's scroll-behavior) can
      // start after this handler, and the engine applies the pan on its next frame:
      // settle on the aligned position once both have run.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (document.activeElement === target) align(item, target, true);
        }),
      );
      kick();
    };
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (focused && !(next && focused.contains(next))) {
        focused = null;
        kick();
      }
    };

    rail.addEventListener("focusin", onFocusIn);
    rail.addEventListener("focusout", onFocusOut);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", relayout, { passive: true });
    mq.addEventListener("change", relayout);
    relayout();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      rail.removeEventListener("focusin", onFocusIn);
      rail.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", relayout);
      mq.removeEventListener("change", relayout);
      clear();
    };
  }, [railId]);
  return null;
}
