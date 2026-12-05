"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import clsx from "clsx";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

type Img = { src: string; alt: string; width: number; height: number };

const LEVELS = [1, 1.5, 2, 3, 4];

/**
 * A map or dashboard image shown large, with a full-screen viewer that zooms
 * and pans. The frame and the "View full size" button both link to the
 * full-size file, so without JS they still open the image at full resolution;
 * with JS they open the viewer. The button sits below the image so it never
 * covers part of a map. The image description is set as a visible caption
 * (maps are read through it), so the framed image carries no duplicate alt.
 */
export function MapFigure({
  image,
  title,
  kindLabel,
  sizes,
  priority = false,
}: {
  image: Img;
  title: string;
  kindLabel: string;
  sizes: string;
  priority?: ImagePriority;
}) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const noun = kindLabel.toLowerCase();
  const ratio = Math.min(Math.max(image.width / image.height, 1), 2.1);

  const show = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(true);
  };

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && d.open) d.close();
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <figure className="m-0">
      <div data-sc-in className="rounded-md">
        {/* The frame is a pointer shortcut to the viewer; the button below is the keyboard path. */}
        <a
          href={image.src}
          onClick={show}
          tabIndex={-1}
          aria-hidden="true"
          className="group relative block aspect-[var(--r)] overflow-hidden rounded-md border border-hairline bg-surface shadow-e1"
          style={{ "--r": ratio.toFixed(3) } as React.CSSProperties}
        >
          <span className="absolute inset-2 sm:inset-5">
            <Image src={image.src} alt="" fill sizes={sizes} {...imageLoading(priority)} className="object-contain" />
          </span>
        </a>
      </div>
      <figcaption className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
        <span className="flex max-w-measure-caption gap-3 type-body-sm leading-relaxed text-ink-soft">
          <span className="sc-label shrink-0 pt-0.5 text-ink">{kindLabel}</span>
          <span>{image.alt}</span>
        </span>
        <a
          href={image.src}
          onClick={show}
          className="pressable inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-sm bg-midnight px-4 text-t-sm font-semibold text-paper shadow-e1 hover:-translate-y-0.5"
        >
          <ZoomIcon />
          View full size<span className="sr-only">: {title} ({noun})</span>
        </a>
      </figcaption>

      <dialog
        ref={dialogRef}
        aria-label={`${title}, full size`}
        onClose={() => setOpen(false)}
        className="ground-midnight fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none p-0 [--sc-hairline-strong:color-mix(in_oklab,var(--sc-ink)_30%,transparent)] [--sc-hairline:color-mix(in_oklab,var(--sc-ink)_14%,transparent)] backdrop:bg-midnight"
      >
        {open ? <Viewer image={image} title={title} onClose={() => setOpen(false)} /> : null}
      </dialog>
    </figure>
  );
}

function Viewer({ image, title, onClose }: { image: Img; title: string; onClose: () => void }) {
  const [level, setLevel] = useState(0);
  const [fit, setFit] = useState<{ w: number; h: number } | null>(null);
  const portRef = useRef<HTMLDivElement>(null);
  const pending = useRef<{ x: number; y: number } | null>(null);
  const drag = useRef<{ x: number; y: number; l: number; t: number } | null>(null);
  const hintId = useId();

  // Fit the image inside the viewport, then scale by the zoom level.
  const measure = useCallback(() => {
    const port = portRef.current;
    if (!port) return;
    const pad = 24;
    const s = Math.min((port.clientWidth - pad * 2) / image.width, (port.clientHeight - pad * 2) / image.height);
    setFit({ w: image.width * s, h: image.height * s });
  }, [image.width, image.height]);

  useLayoutEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    portRef.current?.focus();
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // Keep the point at the centre of the view where it was when zooming.
  useLayoutEffect(() => {
    const port = portRef.current;
    const p = pending.current;
    if (!port || !p) return;
    port.scrollLeft = p.x * port.scrollWidth - port.clientWidth / 2;
    port.scrollTop = p.y * port.scrollHeight - port.clientHeight / 2;
    pending.current = null;
  }, [level, fit]);

  /** Zoom to an absolute level (or by a relative step), keeping the view centred. */
  const zoom = useCallback((to: number | ((current: number) => number)) => {
    const port = portRef.current;
    if (port) {
      pending.current = {
        x: (port.scrollLeft + port.clientWidth / 2) / port.scrollWidth,
        y: (port.scrollTop + port.clientHeight / 2) / port.scrollHeight,
      };
    }
    setLevel((current) => {
      const next = typeof to === "function" ? to(current) : to;
      return Math.max(0, Math.min(LEVELS.length - 1, next));
    });
  }, []);
  const zoomTo = (next: number) => zoom(next);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoom((l) => l + 1);
    } else if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      zoom((l) => l - 1);
    } else if (e.key === "0") {
      e.preventDefault();
      zoom(0);
    }
  };

  // Ctrl/Cmd + wheel (and trackpad pinch, which browsers report the same way)
  // zooms. React wheel listeners are passive, so this one is attached natively.
  useEffect(() => {
    const port = portRef.current;
    if (!port) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoom((l) => l + (e.deltaY < 0 ? 1 : -1));
    };
    port.addEventListener("wheel", onWheel, { passive: false });
    return () => port.removeEventListener("wheel", onWheel);
  }, [zoom]);

  const onPointerDown = (e: React.PointerEvent) => {
    const port = portRef.current;
    if (!port || e.pointerType !== "mouse" || level === 0) return;
    drag.current = { x: e.clientX, y: e.clientY, l: port.scrollLeft, t: port.scrollTop };
    port.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const port = portRef.current;
    const d = drag.current;
    if (!port || !d) return;
    port.scrollLeft = d.l - (e.clientX - d.x);
    port.scrollTop = d.t - (e.clientY - d.y);
  };
  const endDrag = () => {
    drag.current = null;
  };

  const scale = LEVELS[level];
  const w = fit ? fit.w * scale : undefined;
  const h = fit ? fit.h * scale : undefined;

  return (
    <div className="flex h-full flex-col" onKeyDown={onKey}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-hairline px-4 py-2 sm:px-6">
        <p className="min-w-0 truncate py-2 text-t-sm font-semibold">{title}</p>
        <div className="flex items-center gap-1.5">
          <div role="group" aria-label="Zoom" className="flex items-center gap-1">
            <ViewerButton label="Zoom out" onClick={() => zoomTo(level - 1)} disabled={level === 0}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                <path d="M3 8h10" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </ViewerButton>
            <span className="sc-label sc-nums min-w-14 text-center text-ink" aria-live="polite">
              {level === 0 ? "Fit" : `${Math.round(scale * 100)}%`}
            </span>
            <ViewerButton label="Zoom in" onClick={() => zoomTo(level + 1)} disabled={level === LEVELS.length - 1}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </ViewerButton>
            <ViewerButton label="Fit to screen" onClick={() => zoomTo(0)} disabled={level === 0}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
              </svg>
            </ViewerButton>
          </div>
          <span aria-hidden="true" className="mx-1 h-6 w-px bg-[color:var(--sc-hairline-strong)]" />
          <button
            type="button"
            onClick={onClose}
            className="pressable inline-flex min-h-11 items-center gap-2 rounded-sm bg-accent px-4 text-t-sm font-semibold text-accent-ink hover:brightness-105"
          >
            Close
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        ref={portRef}
        tabIndex={0}
        role="region"
        aria-label={`${title}, zoomable view`}
        aria-describedby={hintId}
        onDoubleClick={() => zoomTo(level === 0 ? 2 : 0)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={clsx(
          "relative flex min-h-0 flex-1 overflow-auto overscroll-contain p-6 outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent-text",
          level > 0 && "cursor-grab active:cursor-grabbing",
        )}
      >
        {fit ? (
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            unoptimized
            draggable={false}
            className="m-auto block max-w-none shrink-0 select-none rounded-sm bg-paper"
            style={{ width: w, height: h }}
          />
        ) : null}
      </div>
      <p id={hintId} className="border-t border-hairline px-4 py-2.5 type-label text-ink-soft sm:px-6">
        <span className="pointer-coarse:hidden">
          Use the zoom buttons, the + and − keys, or Ctrl and the scroll wheel. Drag or scroll to move around. Esc closes.
        </span>
        <span className="hidden pointer-coarse:inline">Use the zoom buttons, then drag to move around.</span>
      </p>
    </div>
  );
}

function ViewerButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="pressable inline-grid size-11 place-items-center rounded-sm border border-hairline-strong hover:border-ink"
    >
      {children}
    </button>
  );
}

function ZoomIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.4 10.4 14 14M7 5v4M5 7h4" />
    </svg>
  );
}
