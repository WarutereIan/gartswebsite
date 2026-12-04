import Image from "next/image";
import clsx from "clsx";
import type { ResolvedImage } from "@/lib/content";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

/**
 * Clean device frames around REAL product screenshots. The frame is chrome
 * only (a bar and a bezel); everything inside it is the actual image.
 */

export function BrowserFrame({
  image,
  sizes,
  priority = false,
  className,
  imgClassName,
}: {
  image: ResolvedImage;
  sizes: string;
  priority?: ImagePriority;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div className={clsx("overflow-hidden rounded-md border border-hairline-strong bg-surface shadow-e2", className)}>
      <div className="flex h-6 items-center gap-1.5 border-b border-hairline px-3 sm:h-7" aria-hidden="true">
        <span className="size-2 rounded-full bg-[color-mix(in_oklab,var(--sc-ink)_22%,transparent)]" />
        <span className="size-2 rounded-full bg-[color-mix(in_oklab,var(--sc-ink)_16%,transparent)]" />
        <span className="size-2 rounded-full bg-[color-mix(in_oklab,var(--sc-ink)_10%,transparent)]" />
      </div>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        {...imageLoading(priority)}
        className={clsx("block h-auto w-full", imgClassName)}
      />
    </div>
  );
}

export function PhoneFrame({
  image,
  sizes,
  priority = false,
  className,
}: {
  image: ResolvedImage;
  sizes: string;
  priority?: ImagePriority;
  className?: string;
}) {
  return (
    <div className={clsx("rounded-[1.6rem] bg-[#0e1512] p-[5px] shadow-e3 ring-1 ring-[color-mix(in_oklab,var(--sc-ink)_18%,transparent)]", className)}>
      <div className="overflow-hidden rounded-[1.3rem]">
        <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} {...imageLoading(priority)} className="block h-auto w-full" />
      </div>
    </div>
  );
}

export function PhotoFrame({
  image,
  sizes,
  priority = false,
  className,
  ratio,
}: {
  image: ResolvedImage;
  sizes: string;
  priority?: ImagePriority;
  className?: string;
  /** width / height; defaults to the image's own. */
  ratio?: number;
}) {
  return (
    <div className={clsx("relative overflow-hidden rounded-md bg-paper-2 shadow-e1", className)} style={{ aspectRatio: (ratio ?? image.width / image.height).toFixed(3) }}>
      <Image src={image.src} alt={image.alt} fill sizes={sizes} {...imageLoading(priority)} className="object-cover" />
    </div>
  );
}

/** Picks the right frame for an image: phone bezel, browser window or photo. */
export function Screen({
  image,
  sizes,
  priority,
  className,
}: {
  image: ResolvedImage;
  sizes: string;
  priority?: ImagePriority;
  className?: string;
}) {
  if (image.kind === "mobile") return <PhoneFrame image={image} sizes={sizes} priority={priority} className={className} />;
  if (image.kind === "screenshot") return <BrowserFrame image={image} sizes={sizes} priority={priority} className={className} />;
  return <PhotoFrame image={image} sizes={sizes} priority={priority} className={className} />;
}
