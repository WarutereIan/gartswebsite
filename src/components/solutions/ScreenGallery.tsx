"use client";

import Image from "next/image";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ResolvedImage } from "@/lib/content";
import { Screen } from "@/components/solutions/Frames";

type Img = Pick<ResolvedImage, "src" | "width" | "height" | "alt" | "kind" | "file">;

/**
 * Real screenshots in device frames. Each one opens a larger view in a modal
 * dialog: Escape or the close button dismisses it, arrow keys step through,
 * and focus returns to the screenshot that opened it.
 */
export function ScreenGallery({ images, name, className }: { images: Img[]; name: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (i: number, el: HTMLButtonElement) => {
    opener.current = el;
    setIndex(i);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onClose = () => {
      setIndex(null);
      opener.current?.focus();
    };
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, []);

  const phones = images.filter((i) => i.kind === "mobile");
  const lead = phones.length === images.length ? null : images.find((i) => i.kind !== "mobile") ?? null;
  const rest = images.filter((i) => i !== lead);
  const current = index === null ? null : images[index];

  const thumb = (img: Img, sizes: string, cls?: string) => {
    const i = images.indexOf(img);
    return (
      <li key={img.file} className={cls}>
        <button
          type="button"
          onClick={(e) => open(i, e.currentTarget)}
          className="group block w-full cursor-zoom-in rounded-md text-left focus-visible:outline-offset-4"
          aria-haspopup="dialog"
        >
          <span className="sr-only">View larger: </span>
          <Screen image={img as ResolvedImage} sizes={sizes} className="transition-transform duration-200 ease-out-expo group-hover:-translate-y-1" />
        </button>
      </li>
    );
  };

  return (
    <>
      <ul className={clsx("grid gap-5 sm:gap-6", className)} data-sc-in data-sc-stagger="60">
        {lead ? thumb(lead, "(min-width: 1024px) 56vw, 100vw") : null}
        {rest.length ? (
          <li>
            <ul className={clsx("grid gap-5 sm:gap-6", phones.length === images.length ? "grid-cols-2 max-w-xl" : "sm:grid-cols-2")}>
              {rest.map((img) => thumb(img, phones.length === images.length ? "(min-width: 640px) 18rem, 45vw" : "(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 100vw"))}
            </ul>
          </li>
        ) : null}
      </ul>

      <dialog
        ref={dialog}
        aria-label={`${name} screenshots`}
        className="ground-forest fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none place-items-center overscroll-contain bg-[color-mix(in_oklab,var(--g-forest-ink)_96%,transparent)] p-0 open:grid backdrop:bg-transparent"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current ? (
          <figure className="flex w-[min(94vw,88rem)] flex-col items-center gap-4 p-2">
            <div className="flex w-full items-center justify-between gap-4">
              <p className="sc-label text-ink-soft" aria-live="polite">
                {name} <span className="sc-nums">{(index ?? 0) + 1} / {images.length}</span>
              </p>
              <button
                type="button"
                onClick={close}
                autoFocus
                className="pressable inline-flex min-h-11 items-center gap-2 rounded-sm border border-ink/30 px-4 text-t-sm font-semibold hover:border-ink/70"
              >
                Close <span aria-hidden="true">&times;</span>
              </button>
            </div>
            <Image
              key={current.file}
              src={current.src}
              alt={current.alt}
              width={current.width}
              height={current.height}
              sizes="94vw"
              className={clsx("h-auto max-h-[76dvh] w-auto max-w-full rounded-md bg-paper object-contain", current.kind === "mobile" && "rounded-[1.2rem]")}
            />
            <figcaption className="max-w-measure-caption text-center type-body-sm text-ink-soft">{current.alt}</figcaption>
            {images.length > 1 ? (
              <div className="flex gap-3">
                <button type="button" onClick={() => step(-1)} className="pressable inline-flex min-h-11 items-center rounded-sm border border-ink/30 px-4 text-t-sm font-semibold hover:border-ink/70">
                  <span aria-hidden="true">&larr;&nbsp;</span>Previous screenshot
                </button>
                <button type="button" onClick={() => step(1)} className="pressable inline-flex min-h-11 items-center rounded-sm border border-ink/30 px-4 text-t-sm font-semibold hover:border-ink/70">
                  Next screenshot<span aria-hidden="true">&nbsp;&rarr;</span>
                </button>
              </div>
            ) : null}
          </figure>
        ) : null}
      </dialog>
    </>
  );
}
