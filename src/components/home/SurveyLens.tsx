"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import clsx from "clsx";
import { VARI_COLOURS, VARI_STOPS, formatVari, variBand, variReading } from "./vari";
import { imageLoading, type ImagePriority } from "@/components/ui/imageLoading";

/**
 * The survey lens: the signature move of the homepage.
 *
 * The photograph is drawn once into an offscreen canvas, VARI is computed for
 * every pixel, and the result is classified into stepped colour bands. A
 * circular lens then shows that index over the live photograph:
 *
 *   fine pointer   the lens follows the pointer (interpolated, not snapped)
 *   touch          drag the lens, or tap the photograph to place it
 *   keyboard       arrow keys move it while the figure is focused
 *   reduced motion no following: a static split, photograph left, index right
 *   before JS      the plain photograph
 *
 * Everything is computed in the browser from the image's own pixels.
 */

type Mode = "static" | "lens" | "split";

const WORK_W = 640; // working resolution for the index (px); the canvas scales it to the frame

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function SurveyLens({
  src,
  alt,
  width,
  height,
  sizes,
  priority = false,
  className,
  frameClassName,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  priority?: ImagePriority;
  className?: string;
  /** Sizing for the photo frame (aspect ratio per breakpoint). */
  frameClassName?: string;
  caption?: React.ReactNode;
}) {
  const id = useId();
  const figRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLParagraphElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const [mode, setMode] = useState<Mode>("static");

  useEffect(() => {
    const fig = figRef.current;
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    const handle = handleRef.current;
    const readout = readoutRef.current;
    const live = liveRef.current;
    if (!fig || !frame || !canvas || !handle || !readout || !live) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let raf = 0;
    let bw = 0;
    let bh = 0;
    let dpr = 1;
    let vw = 0; // index canvas size
    let vh = 0;
    let vari: Float32Array | null = null;
    let meanVari = 0;
    const indexCanvas = document.createElement("canvas");
    let monoFont = "12px ui-monospace, monospace";

    // Lens state in CSS pixels inside the frame.
    const cur = { x: 0, y: 0 };
    const tgt = { x: 0, y: 0 };
    let placed = false;
    let dragging = false;
    let lastAnnounce = 0;
    let announceTimer = 0;
    let lastReadout = 0;

    const radius = () => Math.round(Math.max(52, Math.min(92, Math.min(bw, bh) * 0.17)));

    // object-fit: cover mapping, honouring the image's computed object-position.
    const cover = () => {
      const img = frame.querySelector("img");
      let px = 0.5;
      let py = 0.5;
      if (img) {
        const pos = getComputedStyle(img).objectPosition.split(/\s+/);
        const pct = (s: string | undefined) => (s && s.endsWith("%") ? parseFloat(s) / 100 : 0.5);
        px = pct(pos[0]);
        py = pct(pos[1]);
      }
      const scale = Math.max(bw / width, bh / height);
      const dw = width * scale;
      const dh = height * scale;
      return { scale, dw, dh, dx: (bw - dw) * px, dy: (bh - dh) * py };
    };

    const restPosition = () => {
      const narrow = bw < 560;
      tgt.x = cur.x = bw * (narrow ? 0.52 : 0.6);
      tgt.y = cur.y = bh * (narrow ? 0.68 : 0.62);
    };

    /** VARI averaged over a small neighbourhood of the frame point (x, y). */
    const sample = (x: number, y: number) => {
      if (!vari) return null;
      const c = cover();
      const sx = ((x - c.dx) / c.scale) * (vw / width);
      const sy = ((y - c.dy) / c.scale) * (vh / height);
      let sum = 0;
      let n = 0;
      for (let oy = -2; oy <= 2; oy++) {
        for (let ox = -2; ox <= 2; ox++) {
          const ix = Math.round(sx) + ox;
          const iy = Math.round(sy) + oy;
          if (ix < 0 || iy < 0 || ix >= vw || iy >= vh) continue;
          sum += vari[iy * vw + ix];
          n++;
        }
      }
      if (!n) return null;
      return { v: sum / n, px: Math.round(sx * (width / vw)), py: Math.round(sy * (height / vh)) };
    };

    const writeReadout = (force = false) => {
      const now = performance.now();
      if (!force && now - lastReadout < 60) return;
      lastReadout = now;
      if (reduce) {
        readout.textContent = `Index half: mean VARI ${formatVari(meanVari)} across the photograph`;
        return;
      }
      const s = sample(cur.x, cur.y);
      if (!s) return;
      readout.textContent = `Lens x ${s.px} y ${s.py} px · VARI ${formatVari(s.v)} · ${variReading(s.v)}`;
    };

    const announce = () => {
      // Throttled, trailing: one message after movement settles.
      window.clearTimeout(announceTimer);
      const wait = Math.max(0, 650 - (performance.now() - lastAnnounce));
      announceTimer = window.setTimeout(() => {
        lastAnnounce = performance.now();
        const s = sample(tgt.x, tgt.y);
        if (!s) return;
        const across = Math.round((tgt.x / bw) * 100);
        const down = Math.round((tgt.y / bh) * 100);
        live.textContent = `Lens at ${across}% across, ${down}% down. VARI ${formatVari(s.v)}, ${variReading(s.v)}.`;
      }, wait);
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, bw, bh);
      if (!vari) return;
      const c = cover();

      if (reduce) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(bw / 2, 0, bw / 2, bh);
        ctx.clip();
        ctx.drawImage(indexCanvas, c.dx, c.dy, c.dw, c.dh);
        ctx.restore();
        ctx.fillStyle = "#f5f3ec";
        ctx.fillRect(bw / 2 - 1, 0, 2, bh);
        return;
      }

      const r = radius();
      const { x, y } = cur;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(indexCanvas, c.dx, c.dy, c.dw, c.dh);
      ctx.restore();

      // Ring: paper rim with an ink hairline, like a loupe on a printed plate.
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#f5f3ec";
      ctx.beginPath();
      ctx.arc(x, y, r + 1.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(19,32,26,0.85)";
      ctx.beginPath();
      ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
      ctx.stroke();

      // Ticks at the cardinal points and a centre cross.
      ctx.strokeStyle = "#f5f3ec";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const [ax, ay] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) {
        ctx.moveTo(x + ax * (r + 4), y + ay * (r + 4));
        ctx.lineTo(x + ax * (r + 11), y + ay * (r + 11));
      }
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x, y + 7);
      ctx.stroke();
      ctx.strokeStyle = "rgba(19,32,26,0.9)";
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y);
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x, y + 6);
      ctx.stroke();

      // Value chip beside the lens.
      const s = sample(x, y);
      if (s) {
        const label = formatVari(s.v);
        ctx.font = monoFont;
        const tw = ctx.measureText(label).width;
        const cw = tw + 14;
        const ch = 22;
        let lx = x + r * 0.72 + 6;
        let ly = y + r * 0.72 + 4;
        if (lx + cw > bw - 4) lx = x - r * 0.72 - 6 - cw;
        if (ly + ch > bh - 4) ly = y - r * 0.72 - 4 - ch;
        ctx.fillStyle = "#f5f3ec";
        ctx.fillRect(lx, ly, cw, ch);
        ctx.fillStyle = VARI_COLOURS[variBand(s.v)];
        ctx.fillRect(lx, ly + ch - 3, cw, 3);
        ctx.fillStyle = "#13201a";
        ctx.textBaseline = "middle";
        ctx.fillText(label, lx + 7, ly + ch / 2 - 1);
      }
    };

    const tick = () => {
      raf = 0;
      const k = dragging ? 1 : 0.22;
      cur.x += (tgt.x - cur.x) * k;
      cur.y += (tgt.y - cur.y) * k;
      if (Math.abs(tgt.x - cur.x) < 0.3 && Math.abs(tgt.y - cur.y) < 0.3) {
        cur.x = tgt.x;
        cur.y = tgt.y;
      } else {
        raf = requestAnimationFrame(tick);
      }
      draw();
      positionHandle();
      writeReadout(raf === 0);
    };
    const kick = () => {
      if (!raf && !disposed) raf = requestAnimationFrame(tick);
    };

    const positionHandle = () => {
      const r = radius();
      handle.style.width = handle.style.height = `${Math.max(44, r * 2)}px`;
      handle.style.transform = `translate3d(${cur.x - Math.max(22, r)}px, ${cur.y - Math.max(22, r)}px, 0)`;
    };

    const clampTarget = () => {
      tgt.x = Math.min(Math.max(tgt.x, 0), bw);
      tgt.y = Math.min(Math.max(tgt.y, 0), bh);
    };

    const resize = () => {
      const rect = frame.getBoundingClientRect();
      const ow = bw;
      const oh = bh;
      bw = rect.width;
      bh = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(bw * dpr);
      canvas.height = Math.round(bh * dpr);
      if (!placed) {
        restPosition();
        placed = true;
      } else if (ow && oh) {
        tgt.x = cur.x = (cur.x / ow) * bw;
        tgt.y = cur.y = (cur.y / oh) * bh;
      }
      draw();
      positionHandle();
      writeReadout(true);
    };

    // ---- input --------------------------------------------------------------
    const local = (e: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onFrameMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const p = local(e);
      tgt.x = p.x;
      tgt.y = p.y;
      kick();
    };

    let tap: { x: number; y: number; t: number } | null = null;
    const onFrameDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      if (e.target === handle) return;
      tap = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const onFrameUp = (e: PointerEvent) => {
      if (!tap || e.pointerType === "mouse") return;
      const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y);
      const quick = performance.now() - tap.t < 450;
      tap = null;
      if (moved > 10 || !quick) return;
      const p = local(e);
      tgt.x = p.x;
      tgt.y = p.y;
      kick();
      announce();
    };

    let grab = { dx: 0, dy: 0 };
    const onHandleDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      e.preventDefault();
      dragging = true;
      const p = local(e);
      grab = { dx: cur.x - p.x, dy: cur.y - p.y };
      window.addEventListener("pointermove", onDragMove, { passive: false });
      window.addEventListener("pointerup", onDragEnd);
      window.addEventListener("pointercancel", onDragEnd);
    };
    const onDragMove = (e: PointerEvent) => {
      if (!dragging) return;
      e.preventDefault();
      const p = local(e);
      tgt.x = p.x + grab.dx;
      tgt.y = p.y + grab.dy;
      clampTarget();
      kick();
    };
    const onDragEnd = () => {
      dragging = false;
      window.removeEventListener("pointermove", onDragMove);
      window.removeEventListener("pointerup", onDragEnd);
      window.removeEventListener("pointercancel", onDragEnd);
      announce();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.target !== fig) return;
      const step = (e.shiftKey ? 0.1 : 0.025) * Math.min(bw, bh);
      let handled = true;
      switch (e.key) {
        case "ArrowLeft":
          tgt.x -= step;
          break;
        case "ArrowRight":
          tgt.x += step;
          break;
        case "ArrowUp":
          tgt.y -= step;
          break;
        case "ArrowDown":
          tgt.y += step;
          break;
        case "Home":
          restPosition();
          break;
        default:
          handled = false;
      }
      if (!handled) return;
      e.preventDefault();
      clampTarget();
      kick();
      announce();
    };

    // ---- compute the index once -------------------------------------------
    // Reads the pixels of the optimised copy next/image already loaded (same
    // origin, so the canvas is not tainted) rather than fetching the original
    // again, and only once the figure is near the viewport and the main thread
    // is idle. The per-pixel pass is sliced into rows across idle periods (a few
    // milliseconds each), so a tap or key press is never stuck behind it.
    const whenIdle = (cb: (deadline?: IdleDeadline) => void) =>
      typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(cb, { timeout: 2000 }) : setTimeout(cb, 1);
    /** Time one slice may use: what the idle period offers, kept between 4 and 12 ms. */
    const budget = (deadline?: IdleDeadline) => Math.min(12, Math.max(4, deadline && !deadline.didTimeout ? deadline.timeRemaining() - 1 : 8));

    const compute = async (img: HTMLImageElement) => {
      if (disposed) return;
      vw = Math.min(WORK_W, img.naturalWidth);
      vh = Math.round((img.naturalHeight / img.naturalWidth) * vw);
      // Decode and downscale off the main thread where the browser can: the
      // bytes come from the HTTP cache (the same URL the <img> just loaded), and
      // createImageBitmap on a Blob decodes in the background. Drawing the full
      // <img> onto the CPU-backed work canvas was the single longest step.
      const offThread = async () => {
        const blob = await fetch(img.currentSrc || img.src, { cache: "force-cache" }).then((r) => (r.ok ? r.blob() : Promise.reject()));
        return createImageBitmap(blob, { resizeWidth: vw, resizeHeight: vh, resizeQuality: "low" });
      };
      const source: CanvasImageSource = typeof window.createImageBitmap === "function" ? await offThread().catch(() => img) : img;
      if (disposed) return;
      const work = document.createElement("canvas");
      work.width = vw;
      work.height = vh;
      const wctx = work.getContext("2d", { willReadFrequently: true });
      if (!wctx) return;
      wctx.drawImage(source, 0, 0, vw, vh);
      if (source instanceof ImageBitmap) source.close();
      let data: ImageData;
      try {
        data = wctx.getImageData(0, 0, vw, vh);
      } catch {
        return; // tainted or unavailable: keep the plain photograph
      }
      const px = data.data;
      const out = new Float32Array(vw * vh);
      const rgb = VARI_COLOURS.map(hexToRgb);
      const classified = wctx.createImageData(vw, vh);
      const cd = classified.data;
      let sum = 0;
      let row = 0;

      const finish = () => {
        if (disposed) return;
        indexCanvas.width = vw;
        indexCanvas.height = vh;
        indexCanvas.getContext("2d")?.putImageData(classified, 0, 0);
        vari = out;
        meanVari = sum / out.length;
        monoFont = `500 12px ${getComputedStyle(readout).fontFamily}`;

        setMode(reduce ? "split" : "lens");
        resize();
        if (!reduce) {
          frame.addEventListener("pointermove", onFrameMove);
          frame.addEventListener("pointerdown", onFrameDown);
          frame.addEventListener("pointerup", onFrameUp);
          handle.addEventListener("pointerdown", onHandleDown);
          fig.addEventListener("keydown", onKey);
        }
      };

      const slice = (deadline?: IdleDeadline) => {
        if (disposed) return;
        const stop = performance.now() + budget(deadline);
        do {
          const end = (row + 1) * vw;
          for (let i = row * vw, j = i * 4; i < end; i++, j += 4) {
            const r = px[j] / 255;
            const g = px[j + 1] / 255;
            const b = px[j + 2] / 255;
            const den = g + r - b;
            let v = Math.abs(den) < 1e-3 ? 0 : (g - r) / den;
            if (v > 1) v = 1;
            else if (v < -1) v = -1;
            out[i] = v;
            sum += v;
            let band = 0;
            while (band < VARI_STOPS.length && v >= VARI_STOPS[band]) band++;
            const c = rgb[band];
            cd[j] = c[0];
            cd[j + 1] = c[1];
            cd[j + 2] = c[2];
            cd[j + 3] = 255;
          }
          row++;
        } while (row < vh && performance.now() < stop);
        whenIdle(row < vh ? slice : finish);
      };

      whenIdle(slice);
    };

    const start = () => {
      const img = frame.querySelector("img");
      if (!img) return;
      img
        .decode()
        .catch(() => undefined)
        .then(() => {
          if (!disposed && img.naturalWidth) whenIdle(() => void compute(img));
        });
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        start();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(fig);

    const ro = new ResizeObserver(() => {
      if (vari) resize();
    });
    ro.observe(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(announceTimer);
      ro.disconnect();
      io.disconnect();
      frame.removeEventListener("pointermove", onFrameMove);
      frame.removeEventListener("pointerdown", onFrameDown);
      frame.removeEventListener("pointerup", onFrameUp);
      handle.removeEventListener("pointerdown", onHandleDown);
      fig.removeEventListener("keydown", onKey);
      onDragEnd();
    };
  }, [src, width, height]);

  const interactive = mode === "lens";
  const helpId = `${id}-help`;

  return (
    <figure
      ref={figRef}
      tabIndex={interactive ? 0 : undefined}
      aria-describedby={interactive || mode === "split" ? helpId : undefined}
      aria-label={interactive ? "Survey lens over the fieldwork photograph" : undefined}
      className={clsx("atlas-lens group/lens m-0 rounded-sm", className)}
      data-mode={mode}
    >
      <div className="atlas-graticule relative">
        <div ref={frameRef} className={clsx("atlas-lens__frame relative overflow-hidden bg-paper-2", interactive && "cursor-crosshair", frameClassName)}>
          <Image src={src} alt={alt} fill sizes={sizes} {...imageLoading(priority)} className="object-cover object-[50%_55%]" />
          <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
          <div
            ref={handleRef}
            aria-hidden="true"
            className={clsx("atlas-lens__handle absolute left-0 top-0 rounded-full", !interactive && "hidden")}
          />
          {mode === "split" ? (
            <>
              <span className="atlas-chip absolute left-3 top-3">Photograph</span>
              <span className="atlas-chip absolute right-3 top-3">VARI index</span>
            </>
          ) : null}
        </div>
      </div>

      <div className="atlas-lens__live mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {/* Written imperatively by the effect. React renders no children here, so a
            re-render (the mode change) never clears the live readout. */}
        <div className="grid max-w-full">
          {/* Reserves the readout's final size before it fills, so the hero never shifts: an
              invisible copy of the longest line it can show shares its grid cell. */}
          <span aria-hidden="true" className="sc-label sc-nums invisible col-start-1 row-start-1 normal-case tracking-[0.02em]">
            {readoutSizer(width, height)}
          </span>
          <p ref={readoutRef} aria-hidden="true" className="sc-label sc-nums col-start-1 row-start-1 min-h-[1.2em] normal-case tracking-[0.02em] text-ink" />
        </div>
        <VariKey />
      </div>
      <figcaption className="mt-3 max-w-measure-caption type-body-sm leading-snug text-ink-soft">
        <span className="atlas-lens__live font-semibold text-ink">VARI vegetation index, computed live in your browser from this photograph&rsquo;s pixels.</span>{" "}
        {caption}
      </figcaption>
      <p id={helpId} className="sr-only">
        {mode === "split"
          ? "The left half shows the photograph. The right half shows the VARI vegetation index computed from it, from blue (little or no green cover) to dark green (dense green cover)."
          : "Interactive survey lens. Move the pointer over the photograph, drag the lens on a touch screen, or use the arrow keys while the figure is focused. Hold Shift to move further, press Home to reset. The lens shows the VARI vegetation index, from blue (little or no green cover) to dark green (dense green cover)."}
      </p>
      <p ref={liveRef} className="sr-only" aria-live="polite" />
    </figure>
  );
}

/** The longest line the live readout can show (widest coordinates, a signed index, the longest reading). */
function readoutSizer(width: number, height: number) {
  const reading = [-1, 0, 0.1, 1].map(variReading).reduce((a, b) => (b.length > a.length ? b : a));
  const digits = (n: number) => "0".repeat(String(n).length);
  return `Lens x ${digits(width)} y ${digits(height)} px · VARI ${formatVari(-0.99)} · ${reading}`;
}

/** The stepped colour key, set like a printed map legend. */
export function VariKey({ className }: { className?: string }) {
  return (
    <div className={clsx("flex items-end gap-3", className)} aria-hidden="true">
      <span className="sc-label pb-0.5">Less green</span>
      <span className="relative flex">
        {VARI_COLOURS.map((c, i) => (
          <span key={c} className="relative block h-2.5 w-4 sm:w-5" style={{ background: c }}>
            {i > 0 && (i === 2 || i === 5 || i === 8) ? (
              <span className="sc-nums absolute -top-4 left-0 -translate-x-1/2 font-mono text-t-xs text-ink-soft">
                {VARI_STOPS[i - 1].toFixed(2).replace("-", "−")}
              </span>
            ) : null}
          </span>
        ))}
      </span>
      <span className="sc-label pb-0.5">More green</span>
    </div>
  );
}
