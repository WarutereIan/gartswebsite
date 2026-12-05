import Link from "next/link";
import clsx from "clsx";

type Variant = "primary" | "accent" | "secondary" | "quiet";

const styles: Record<Variant, string> = {
  // Forest fill on paper; on dark grounds use "accent".
  primary: "bg-forest text-paper hover:bg-forest-2",
  accent: "bg-accent text-accent-ink hover:brightness-105",
  secondary: "border border-hairline-strong text-ink hover:border-ink hover:bg-[color-mix(in_oklab,var(--sc-ink)_5%,transparent)]",
  quiet: "px-0! text-accent-text underline decoration-1 underline-offset-[0.25em] hover:decoration-2",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
  external = false,
  download,
  arrow = false,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
  download?: boolean;
  arrow?: boolean;
}) {
  const cls = clsx(
    "pressable inline-flex items-center justify-center gap-2 max-w-full text-center sm:whitespace-nowrap rounded-sm px-5 py-3 text-t-sm font-semibold",
    styles[variant],
    className,
  );
  const content = (
    <>
      {children}
      {arrow ? <span aria-hidden="true">{external ? "↗" : "→"}</span> : null}
    </>
  );
  if (external || download) {
    return (
      <a href={href} className={cls} target={external ? "_blank" : undefined} rel={external ? "noopener" : undefined} download={download || undefined}>
        {content}
        {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}
