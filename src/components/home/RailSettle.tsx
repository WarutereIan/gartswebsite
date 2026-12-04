"use client";

import { useEffect } from "react";

/**
 * Staggered settle for the solutions rail. While the rail pans, each item
 * (after the first) eases in as it crosses the right-hand third of the
 * viewport, so the products arrive in sequence like a drawer being pulled
 * rather than sliding past as one strip. Writes --settle (0..1) per item;
 * the CSS floors opacity at 0.55 so an unsettled item reads as arriving.
 *
 * Desktop pinned rail only, and off under reduced motion: below 860px the
 * rail is a native scroll region and every item stays at --settle: 1.
 *
 * It also keeps keyboard focus visible. On the pinned rail the items sit in a
 * clipped window that the browser cannot scroll, so when focus lands on an
 * item the page is scrolled to the point in the act where that item is in
 * view (the engine maps vertical scroll to the rail's travel linearly).
 */
export function RailSettle({ railId }: { railId: string }) {
  useEffect(() => {
    const rail = document.getElementById(railId);
    if (!rail) return;
    const mq = window.matchMedia("(min-width: 861px) and (prefers-reduced-motion: no-preference)");
    const items = Array.from(rail.children).slice(1) as HTMLElement[];
    let raf = 0;
    let visible = false;

    const clear = () => items.forEach((el) => el.style.removeProperty("--settle"));
    const update = () => {
      raf = 0;
      if (!mq.matches) return clear();
      const vw = window.innerWidth;
      for (const el of items) {
        const left = el.getBoundingClientRect().left;
        const t = Math.min(1, Math.max(0, (vw * 0.97 - left) / (vw * 0.32)));
        el.style.setProperty("--settle", t.toFixed(3));
      }
    };
    const onScroll = () => {
      if (visible && !raf) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) onScroll();
    });
    io.observe(rail.parentElement ?? rail);

    const onFocusIn = (e: FocusEvent) => {
      const pinned = window.matchMedia("(min-width: 861px)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!pinned) return;
      const target = e.target as HTMLElement | null;
      const act = rail.closest<HTMLElement>("[data-sc-act]");
      const item = target ? (Array.from(rail.children) as HTMLElement[]).find((c) => c.contains(target)) : undefined;
      if (!act || !item) return;
      const run = act.offsetHeight - window.innerHeight;
      const over = rail.scrollWidth - window.innerWidth;
      if (run <= 0 || over <= 0) return;
      const base = (rail.parentElement ?? rail).getBoundingClientRect().left;
      const within = item.getBoundingClientRect().left - rail.getBoundingClientRect().left;
      const p = Math.min(1, Math.max(0, (base + within - window.innerWidth * 0.3) / over));
      const top = act.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: Math.round(top + p * run), behavior: "instant" });
    };
    rail.addEventListener("focusin", onFocusIn);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    mq.addEventListener("change", update);
    update();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      rail.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mq.removeEventListener("change", update);
      clear();
    };
  }, [railId]);
  return null;
}
