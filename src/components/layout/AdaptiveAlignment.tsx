"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { applyCentre } from "@/lib/centre";
import { applyJustify } from "@/lib/justify";

/**
 * Centres short heading groups and card text, then justifies body text, each only where the
 * layout measures well (see `lib/centre.ts` and `lib/justify.ts`). Centring runs first: what it
 * centres is no longer a candidate for justification. Runs after fonts load, again when the viewport width changes, when a disclosure opens and when page content
 * changes (filters, client navigation). Without JS every block keeps its designed alignment.
 */
export function AdaptiveAlignment() {
  const pathname = usePathname();

  useEffect(() => {
    let frame = 0;
    let timer = 0;
    let width = window.innerWidth;
    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        applyCentre();
        applyJustify();
      });
    };
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 150);
    };
    const onResize = () => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      later();
    };

    document.fonts.ready.then(run);
    window.addEventListener("resize", onResize);
    document.addEventListener("toggle", later, true);
    // Content swapped in place (the work index filters, client navigation) changes what is
    // measured. Attribute changes, including this module's own, are not observed.
    const observer = new MutationObserver(later);
    const main = document.getElementById("main");
    if (main) observer.observe(main, { childList: true, subtree: true, characterData: true });

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("toggle", later, true);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
