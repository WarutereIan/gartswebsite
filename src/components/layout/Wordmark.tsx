import Image from "next/image";
import clsx from "clsx";

/**
 * The GARTS lockup: the existing globe mark (kept for recognition) with a
 * re-set wordmark. "Africa" is set in the editorial serif to carry the new
 * identity without discarding the old one.
 *
 * Everything is sized in em from one font size, --wm (default 1.2rem), so the
 * whole lockup scales as a unit: `wordmark-fit` (globals.css) caps it to the
 * room left in the viewport, which keeps it from pushing the header's Menu
 * button off screen at large default text sizes.
 */
export function Wordmark({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <span className={clsx("flex items-center gap-[0.52em] text-[length:var(--wm,1.2rem)]", className)}>
      {/* Above the fold in the header on every page: load it with the page. */}
      <Image src="/images/2019_09_logo-garts-2.webp" alt="" width={36} height={37} loading="eager" className="h-[1.875em] w-auto shrink-0" />
      <span className="flex items-baseline gap-[0.3125em] whitespace-nowrap leading-none">
        <span className={clsx("text-[1em] font-bold tracking-[0.18em]", inverse ? "text-paper" : "text-garts-blue")}>GARTS</span>
        <span className={clsx("font-serif text-[1.0417em] italic", inverse ? "text-paper/85" : "text-ink")}>Africa</span>
      </span>
    </span>
  );
}
