import Image from "next/image";
import clsx from "clsx";

/**
 * The GARTS lockup: the existing globe mark (kept for recognition) with a
 * re-set wordmark. "Africa" is set in the editorial serif to carry the new
 * identity without discarding the old one.
 */
export function Wordmark({ className, inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <span className={clsx("flex items-center gap-2.5", className)}>
      <Image src="/images/2019_09_logo-garts-2.webp" alt="" width={36} height={37} priority className="h-9 w-auto" />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className={clsx("text-[1.2rem] font-bold tracking-[0.18em]", inverse ? "text-paper" : "text-garts-blue")}>GARTS</span>
        <span className={clsx("font-serif text-[1.25rem] italic", inverse ? "text-paper/85" : "text-ink")}>Africa</span>
      </span>
    </span>
  );
}
