import Image from "next/image";
import clsx from "clsx";
import type { ResolvedImage } from "@/lib/content";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

/** Interface screenshots read better whole (contained) than cropped. */
export const isScreen = (img: ResolvedImage) =>
  img.kind === "screenshot" || /dimes|jirani|msafiri|ofsp|web-|BI-/i.test(img.file);

/**
 * An image in a fixed frame with a slow parallax plane inside it and an
 * optional upward wipe on entry. The wrapper is its own flow act so the
 * engine measures progress against the frame, not the whole section.
 * Without JS the image simply sits in its frame.
 */
export function MediaFrame({
  image,
  sizes,
  className,
  frameClassName,
  ratio,
  reveal = false,
  parallax = 0.5,
  priority = false,
  position = "center",
  fit,
}: {
  image: ResolvedImage;
  sizes: string;
  className?: string;
  frameClassName?: string;
  /** width / height of the frame. Defaults to the image's own ratio, clamped. */
  ratio?: number;
  reveal?: boolean;
  parallax?: number;
  priority?: ImagePriority;
  position?: "center" | "top";
  /** "contain" shows the whole image on a surface; defaults to contain for screenshots. */
  fit?: "cover" | "contain";
}) {
  const contain = (fit ?? (isScreen(image) ? "contain" : "cover")) === "contain";
  const natural = image.width / image.height;
  const r = ratio ?? Math.min(Math.max(natural, 1), 2);
  // The engine moves a parallax plane by rate * (p - 0.5) * 100 px, so up to
  // rate * 50 px either way. Bleed the plane past the frame by at least that
  // much (or 7%, whichever is larger) so no edge of the frame shows through.
  const moving = Boolean(parallax) && !contain;
  const bleed = `calc(-1 * max(7%, ${Math.ceil(Math.abs(parallax) * 50) + 2}px))`;
  return (
    <div data-sc-act="flow" className={className}>
      <figure
        className={clsx(
          "relative overflow-hidden rounded-md",
          contain ? "border border-hairline bg-surface" : "bg-paper-2",
          frameClassName,
        )}
        style={{ aspectRatio: r.toFixed(3) }}
        {...(reveal ? { "data-sc-reveal": "up", "data-sc-reveal-at": "0.02 0.3" } : {})}
      >
        <div
          className={clsx("absolute", contain ? "inset-3 sm:inset-4" : "inset-x-0")}
          style={contain ? undefined : { top: moving ? bleed : 0, bottom: moving ? bleed : 0 }}
          data-sc-parallax={moving ? String(parallax) : undefined}
        >
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            {...imageLoading(priority)}
            className={clsx(contain ? "object-contain" : "object-cover", !contain && position === "top" ? "object-top" : "object-center")}
          />
        </div>
      </figure>
    </div>
  );
}
