"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

/**
 * The hero's moving picture: a muted loop laid over the still photograph, which stays the
 * LCP image and the fallback. The file is attached only after hydration, so it never competes
 * with the photograph, and not at all under reduced motion or Save-Data. It fades in once it
 * plays and pauses while off screen. No control (client, 2026-12-10): it runs like an animated
 * image; visitors who ask their system for reduced motion get the still photograph.
 */
export function HeroVideo({ src, className }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) return;
    v.muted = true;
    v.src = v.dataset.src ?? src;
    const onPlay = () => setPlaying(true);
    v.addEventListener("playing", onPlay);
    v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else if (!v.paused) v.pause();
    });
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("playing", onPlay);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      data-src={src}
      aria-hidden="true"
      tabIndex={-1}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="none"
      className={clsx(
        "pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none",
        playing ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
