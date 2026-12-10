"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

/**
 * The hero's moving picture: a muted loop laid over the still photograph, which stays the
 * LCP image and the fallback. The file is attached only after hydration, so it never competes
 * with the photograph, and not at all under reduced motion or Save-Data. It fades in once it
 * plays, pauses while off screen, and has a pause control (WCAG 2.2.2): a visitor who pauses
 * it is not overruled when it scrolls back into view.
 */
export function HeroVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"off" | "playing" | "paused">("off");
  const held = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) return;
    v.muted = true;
    v.src = v.dataset.src ?? src;
    const onPlay = () => setState("playing");
    const onPause = () => setState((s) => (s === "off" ? s : "paused"));
    v.addEventListener("playing", onPlay);
    v.addEventListener("pause", onPause);
    v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!held.current) v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    });
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("playing", onPlay);
      v.removeEventListener("pause", onPause);
    };
  }, [src]);

  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) {
      held.current = false;
      v.play().catch(() => {});
    } else {
      held.current = true;
      v.pause();
    }
  };

  return (
    <>
      <video
        ref={ref}
        data-src={src}
        aria-hidden="true"
        muted
        loop
        playsInline
        preload="none"
        className={clsx(
          "pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none",
          state === "off" ? "opacity-0" : "opacity-100",
          className,
        )}
      />
      {state !== "off" ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={state === "playing" ? "Pause the background video" : "Play the background video"}
          className="pressable absolute right-[var(--sc-gutter,1.25rem)] top-4 z-10 lg:bottom-4 lg:top-auto grid size-11 place-items-center rounded-full border border-hairline-strong bg-[color:rgb(10_30_54/0.55)] text-ink backdrop-blur-sm hover:bg-[color:rgb(10_30_54/0.8)]"
        >
          {state === "playing" ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3.5 2v10M10.5 2v10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3.5 1.8v10.4L12 7z" fill="currentColor" />
            </svg>
          )}
        </button>
      ) : null}
    </>
  );
}
