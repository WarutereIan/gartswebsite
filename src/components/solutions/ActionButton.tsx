import Link from "next/link";
import clsx from "clsx";
import type { ProductAction } from "@/components/solutions/identity";

/**
 * A product CTA in the product's hue. `--hue` and `--hue-ink` are set on the
 * enclosing section (see hueVars), so the fill always clears 4.5:1 with its
 * text on that section's ground.
 */
export function ActionButton({ action, tone = "hue", className }: { action: ProductAction; tone?: "hue" | "outline"; className?: string }) {
  const cls = clsx(
    "pressable inline-flex min-h-12 items-center justify-center gap-2 max-w-full text-center sm:whitespace-nowrap rounded-sm px-5 py-3 text-t-sm font-semibold",
    tone === "hue"
      ? "bg-[var(--hue)] text-[color:var(--hue-ink)] hover:brightness-110"
      : "border border-[color-mix(in_oklab,var(--sc-ink)_45%,transparent)] text-ink hover:border-[color:var(--hue)] hover:text-[color:var(--hue)]",
    className,
  );
  const arrow = action.external ? "↗" : action.download ? "↓" : "→";
  const body = (
    <>
      {action.label}
      <span aria-hidden="true">{arrow}</span>
    </>
  );
  if (action.external) {
    return (
      <a href={action.href} className={cls} target="_blank" rel="noopener">
        {body}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (action.download) {
    return (
      <a href={action.href} className={cls} download>
        {body}
        <span className="sr-only"> (Android APK file)</span>
      </a>
    );
  }
  return (
    <Link href={action.href} className={cls}>
      {body}
    </Link>
  );
}
