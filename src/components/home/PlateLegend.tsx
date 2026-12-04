"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";

/**
 * The plate legend: the homepage's margin navigation (desktop only).
 * Titles only, the current plate marked, every entry a link. The current
 * plate is whichever one crosses the middle of the viewport, found with an
 * IntersectionObserver on a one-line root margin. Over dark plates the legend
 * re-inks itself from the plate's data-ground.
 */
export function PlateLegend({ plates }: { plates: { id: string; title: string }[] }) {
  const [current, setCurrent] = useState<{ id: string; dark: boolean } | null>(null);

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
        setCurrent(hit ? { id: hit.id, dark: hit.dataset.ground === "midnight" || hit.dataset.ground === "forest" } : null);
      },
      { rootMargin: "-50% 0px -49.5% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [plates]);

  return (
    <nav
      aria-label="Plates on this page"
      data-tone={current?.dark ? "dark" : "light"}
      className={clsx("atlas-legend", current ? "atlas-legend--on" : "atlas-legend--off")}
    >
      <p className="sc-label mb-3 text-[0.68rem]">Plates</p>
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
