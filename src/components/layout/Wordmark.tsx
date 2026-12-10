import Image from "next/image";
import clsx from "clsx";

/**
 * The GARTS Africa logo (client, 2026-12-10): circuit-board globe, "GARTS AFRICA" and the
 * tagline "Data-driven Insights and Decisions", trimmed of its transparent margin. The source
 * file draws the globe at about 37% opacity, which reads pale on any ground; the globe here is
 * made opaque, as the logo is meant to be seen. Dark grounds use a copy whose "GARTS" and
 * tagline are recoloured light; "AFRICA" and the globe are unchanged.
 *
 * `wordmark-fit` (globals.css) sets the width and caps it to the room left in the viewport, so at
 * large default text sizes the logo shrinks rather than pushing the header's Menu button off screen.
 */
export function Wordmark({ className, inverse = false, alt = "" }: { className?: string; inverse?: boolean; alt?: string }) {
  return (
    <Image
      src={inverse ? "/images/garts-africa-logo-inverse.webp" : "/images/garts-africa-logo.webp"}
      alt={alt}
      width={1200}
      height={369}
      sizes="(min-width: 64rem) 12rem, 10rem"
      // Above the fold in the header on every page: load it with the page.
      loading={inverse ? "lazy" : "eager"}
      className={clsx("block h-auto max-w-none shrink-0", className)}
    />
  );
}
