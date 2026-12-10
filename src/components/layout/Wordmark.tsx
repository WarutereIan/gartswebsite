import Image from "next/image";
import clsx from "clsx";

/**
 * The GARTS logo: the original horizontal lockup from gartsafrica.com (circuit-board globe,
 * "GARTS" and the tagline "GeoAnalytics Research & Technology Solutions"), trimmed of its
 * transparent margin. Dark grounds use a copy whose lettering is recoloured light; the globe is
 * unchanged in both.
 *
 * `wordmark-fit` (globals.css) sets the width and caps it to the room left in the viewport, so at
 * large default text sizes the logo shrinks rather than pushing the header's Menu button off screen.
 */
export function Wordmark({ className, inverse = false, alt = "" }: { className?: string; inverse?: boolean; alt?: string }) {
  return (
    <Image
      src={inverse ? "/images/garts-logo-inverse.webp" : "/images/garts-logo.webp"}
      alt={alt}
      width={880}
      height={275}
      sizes="(min-width: 64rem) 12rem, 10rem"
      // Above the fold in the header on every page: load it with the page.
      loading={inverse ? "lazy" : "eager"}
      className={clsx("block h-auto max-w-none shrink-0", className)}
    />
  );
}
