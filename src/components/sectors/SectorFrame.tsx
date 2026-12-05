import Image from "next/image";
import clsx from "clsx";
import type { ResolvedImage } from "@/lib/content";
import { isScreen } from "@/components/sectors/data";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

/**
 * An image in a fixed frame. Photographs fill the frame on a slow parallax
 * plane; interface screenshots sit whole on a surface. The wrapper is its own
 * flow act so progress is measured against the frame. Without JS the image
 * simply sits in its frame.
 */
export function SectorFrame({
  image,
  sizes,
  ratio,
  className,
  frameClassName,
  reveal = false,
  parallax = 0.4,
  priority = false,
  caption,
}: {
  image: ResolvedImage;
  sizes: string;
  /** width / height of the frame */
  ratio: number;
  className?: string;
  frameClassName?: string;
  reveal?: boolean;
  parallax?: number;
  priority?: ImagePriority;
  caption?: React.ReactNode;
}) {
  const contain = isScreen(image);
  return (
    <div data-sc-act="flow" className={className}>
      <figure>
        <div
          className={clsx(
            "relative overflow-hidden rounded-md",
            contain ? "border border-hairline bg-surface" : "bg-paper-2",
            frameClassName,
          )}
          style={{ aspectRatio: ratio.toFixed(3) }}
          {...(reveal ? { "data-sc-reveal": "up", "data-sc-reveal-at": "0.02 0.3" } : {})}
        >
          <div
            className={clsx("absolute", contain ? "inset-3 sm:inset-4" : "inset-x-0 -inset-y-[10%]")}
            data-sc-parallax={parallax && !contain ? String(parallax) : undefined}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes={sizes}
              {...imageLoading(priority)}
              className={contain ? "object-contain" : "object-cover"}
            />
          </div>
        </div>
        {caption ? <figcaption className="mt-3 type-body-sm text-ink-soft">{caption}</figcaption> : null}
      </figure>
    </div>
  );
}
