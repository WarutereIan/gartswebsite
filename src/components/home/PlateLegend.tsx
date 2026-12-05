"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";

/**
 * The plate legend: the homepage's margin navigation (desktop only).
 * Titles only, the current plate marked, every entry a link. The current
 * plate is whichever one crosses the middle of the viewport, found with an
 * IntersectionObserver on a one-line root margin. The legend takes that
 * plate's ground class and sits on its own near-opaque backing of the same
 * ground, so where it overlaps a ground change (it is about 20rem tall) the
 * ink still reads against what is actually behind it. On a matching ground the
 * backing is invisible.
 */
type LegendGround = "paper" | "sunken" | "forest" | "midnight";
const GROUNDS: readonly string[] = ["paper", "sunken", "forest", "midnight"];
const toGround = (g: string | undefined): LegendGround => (g && GROUNDS.includes(g) ? (g as LegendGround) : "paper");

export function PlateLegend({ plates }: { plates: { id: string; title: string }[] }) {
  const [current, setCurrent] = useState<{ id: string; ground: LegendGround } | null>(null);

  useEffect(() => {
    const els = plates
      .map((p) => document.getElementById(p.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;
    const crossing = new Set<HTMLElement>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) crossing.add(e.target as HTMLElement);
          else crossing.delete(e.target as HTMLElement);
        }
        // Document order decides if two plates touch the line at once.
        const hit = els.find((el) => crossing.has(el));
        setCurrent(hit ? { id: hit.id, ground: toGround(hit.dataset.ground) } : null);
      },
      { rootMargin: "-50% 0px -49.5% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [plates]);

  return (
    <nav
      aria-label="Plates on this page"
      className={clsx("atlas-legend", `ground-${current?.ground ?? "paper"}`, current ? "atlas-legend--on" : "atlas-legend--off")}
    >
      <p className="sc-label mb-3">Plates</p>
      <ol>
        {plates.map((p) => {
          const on = current?.id === p.id;
          return (
            <li key={p.id}>
              <a href={`#${p.id}`} aria-current={on ? "location" : undefined} className="atlas-legend__link">
                <span aria-hidden="true" className="atlas-legend__mark" />
                {p.title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
