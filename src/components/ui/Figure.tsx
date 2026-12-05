import Image from "next/image";
import clsx from "clsx";
import type { ResolvedImage } from "@/lib/content";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

export function Figure({
  image,
  caption,
  className,
  imgClassName,
  sizes = "(min-width: 1024px) 60vw, 100vw",
  priority = false,
  fill = false,
}: {
  image: ResolvedImage;
  caption?: React.ReactNode;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: ImagePriority;
  /** Fill the parent box (parent must be positioned and sized). */
  fill?: boolean;
}) {
  return (
    <figure className={clsx(fill && "relative h-full w-full", className)}>
      {fill ? (
        <Image src={image.src} alt={image.alt} fill sizes={sizes} {...imageLoading(priority)} className={clsx("object-cover", imgClassName)} />
      ) : (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          {...imageLoading(priority)}
          className={clsx("h-auto w-full", imgClassName)}
        />
      )}
      {caption ? <figcaption className="mt-3 type-body-sm text-ink-soft">{caption}</figcaption> : null}
    </figure>
  );
}
