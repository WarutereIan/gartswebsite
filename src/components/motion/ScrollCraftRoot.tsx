"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type ScrollCraftApi = { destroy: () => void; layout: () => void };
type ScrollCraftGlobal = {
  mount: (root?: Element | Document | string, opts?: { lerp?: number }) => ScrollCraftApi;
  instances: ScrollCraftApi[];
  reduce: boolean;
};

declare global {
  interface Window {
    ScrollCraft?: ScrollCraftGlobal;
  }
}

/**
 * Mounts the vendored scrollcraft engine once per route. The engine reads
 * data-sc-* attributes off server-rendered markup; it never builds DOM, so
 * SSR output is complete and readable before (and without) this runs.
 */
export function ScrollCraftRoot() {
  const pathname = usePathname();

  useEffect(() => {
    let api: ScrollCraftApi | null = null;
    let cancelled = false;
    let onLoad: (() => void) | null = null;

    (async () => {
      if (!window.ScrollCraft) {
        // The engine is an IIFE that assigns window.ScrollCraft. Import it on
        // the client only: it reads matchMedia at module scope.
        await import("@/vendor/scrollcraft/scrollcraft.js");
      }
      if (cancelled || !window.ScrollCraft) return;
      api = window.ScrollCraft.mount(document);

      // The browser jumps to a #hash before the engine inserts its pin spacers,
      // which then push the target further down. Once layout has settled, go to
      // the target again; repeat after late images load unless the reader has
      // scrolled away in the meantime.
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (!target) return;
      let landedAt = -1;
      const settle = () => {
        if (cancelled || (landedAt >= 0 && Math.abs(window.scrollY - landedAt) > 2)) return;
        api?.layout();
        target.scrollIntoView({ block: "start", behavior: "instant" });
        landedAt = window.scrollY;
      };
      requestAnimationFrame(() => requestAnimationFrame(settle));
      if (document.readyState !== "complete") {
        onLoad = () => requestAnimationFrame(settle);
        window.addEventListener("load", onLoad, { once: true });
      }
    })();

    return () => {
      cancelled = true;
      if (onLoad) window.removeEventListener("load", onLoad);
      api?.destroy();
    };
  }, [pathname]);

  return null;
}
