import Image from "next/image";
import clsx from "clsx";
import type { ResolvedImage } from "@/lib/content";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

/** Interface screenshots and maps read better whole (contained) than cropped. */
export const isScreen = (img: ResolvedImage) =>
  img.kind === "screenshot" || img.kind === "map" || /dimes|jirani|msafiri|ofsp|idms|cloud-system|web-|BI-|map/i.test(img.file);

/**
 * Source photos with a phone-camera watermark burned into the bottom edge.
 * The value is the share of the height to keep from the top; these frames are
 * cropped from the top and never moved, so the watermark stays out of view.
 * Replace the source file and drop its entry here once a clean copy exists.
 */
const KEEP_TOP: Record<string, number> = {
  "2025_05_WhatsApp-Image-2025-06-05-at-21.45.24.webp": 0.8,
};
export const keepTop = (img: ResolvedImage) => KEEP_TOP[img.file];

/**
 * An image in a fixed frame, with an optional slow parallax plane and an
 * upward wipe on entry. The wrapper is its own flow act so the engine measures
 * progress against the frame. Without JS the image simply sits in its frame.
 * The caption, when given, sits outside the clipped frame so it is never wiped.
 */
export function WorkFrame({
  image,
  sizes,
  className,
  frameClassName,
  ratio,
  reveal = false,
  parallax = 0,
  priority = false,
  caption,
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
  caption?: React.ReactNode;
  fit?: "cover" | "contain";
}) {
  const contain = (fit ?? (isScreen(image) ? "contain" : "cover")) === "contain";
  const natural = image.width / image.height;
  const keep = contain ? undefined : keepTop(image);
  const base = ratio ?? Math.min(Math.max(natural, 0.75), 2.2);
  // A watermarked photo is framed wide enough to lose its bottom edge.
  const r = keep ? Math.max(base, natural / keep) : base;
  const moving = Boolean(parallax) && !contain && !keep;
  // When the caption is the image description, it carries it for everyone;
  // repeating it as alt text would make screen readers say it twice.
  const alt = typeof caption === "string" && caption === image.alt ? "" : image.alt;
  return (
    <figure data-sc-act="flow" className={className}>
      <div
        className={clsx(
          "relative overflow-hidden rounded-md",
          contain ? "border border-hairline bg-surface" : "bg-paper-2",
          frameClassName,
        )}
        style={{ aspectRatio: r.toFixed(3) }}
        {...(reveal ? { "data-sc-reveal": "up", "data-sc-reveal-at": "0.02 0.3" } : {})}
      >
        <div className={clsx("absolute", contain ? "inset-3 sm:inset-4" : moving ? "inset-x-0 -inset-y-[max(7%,3.25rem)]" : "inset-0")} data-sc-parallax={moving ? String(parallax) : undefined}>
          <Image src={image.src} alt={alt} fill sizes={sizes} {...imageLoading(priority)} className={contain ? "object-contain" : keep ? "object-cover object-top" : "object-cover"} />
        </div>
      </div>
      {caption ? <figcaption className="mt-3 max-w-measure-caption type-body-sm leading-snug text-ink-soft">{caption}</figcaption> : null}
    </figure>
  );
}
