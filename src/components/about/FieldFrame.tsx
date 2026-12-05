import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import type { Project, ResolvedImage } from "@/lib/content";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

/**
 * A field photograph in a fixed frame: a slow parallax plane inside the frame
 * and an upward wipe on entry. The caption names the project the photograph
 * comes from and links to it. Without JS the image simply sits in its frame.
 */
export function FieldFrame({
  image,
  project,
  ratio,
  sizes,
  className,
  position = "50% 50%",
  caption,
  priority = false,
}: {
  image: ResolvedImage;
  project?: Project;
  ratio: number;
  sizes: string;
  className?: string;
  position?: string;
  caption?: React.ReactNode;
  priority?: ImagePriority;
}) {
  return (
    <figure className={clsx("m-0", className)} data-sc-act="flow">
      <div
        className="relative overflow-hidden rounded-md bg-paper-2"
        style={{ aspectRatio: ratio.toFixed(3) }}
        data-sc-reveal="up"
        data-sc-reveal-at="0.02 0.3"
      >
        <div className="absolute inset-x-0 -inset-y-[6%]" data-sc-parallax="0.6">
          <Image src={image.src} alt={image.alt} fill sizes={sizes} {...imageLoading(priority)} className="object-cover" style={{ objectPosition: position }} />
        </div>
      </div>
      {caption || project ? (
        <figcaption className="mt-3 max-w-measure-caption type-body-sm text-ink-soft">
          {caption}
          {project ? (
            <>
              {caption ? " " : null}From{" "}
              <Link href={`/work/${project.slug}`} className="link-inline text-ink hover:text-accent-text">
                {project.title}
              </Link>
              .
            </>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
