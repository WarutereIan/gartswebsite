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

    (async () => {
      if (!window.ScrollCraft) {
        // The engine is an IIFE that assigns window.ScrollCraft. Import it on
        // the client only: it reads matchMedia at module scope.
        await import("@/vendor/scrollcraft/scrollcraft.js");
      }
      if (cancelled || !window.ScrollCraft) return;
      api = window.ScrollCraft.mount(document);
    })();

    return () => {
      cancelled = true;
      api?.destroy();
    };
  }, [pathname]);

  return null;
}
