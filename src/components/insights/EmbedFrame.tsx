"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * The live map or dashboard, embedded lazily. On touch screens a one-finger
 * drag inside an embedded map pans the map instead of the page, so the frame
 * starts behind a "tap to use" shield there (only once JS is running: without
 * JS there is no shield and the frame is usable as is). A plain link to the
 * same page always sits in the bar above the frame in case the embed does not load.
 */
export function EmbedFrame({ url, title, noun, poster }: { url: string; title: string; noun: string; poster?: string | null }) {
  const [active, setActive] = useState(false);
  let host = "";
  try {
    host = new URL(url).host.replace(/^www\./, "");
  } catch {
    host = "";
  }

  return (
    <div className="overflow-hidden rounded-md border border-hairline-strong bg-surface shadow-e2">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-hairline px-4 py-2 sm:px-5">
        <p className="sc-label flex max-w-full items-center gap-2 text-ink">
          <span aria-hidden="true" className="size-2 rounded-full bg-[color:var(--data)]" />
          Live {noun}
          {host ? <span className="max-w-full text-ink-soft [overflow-wrap:break-word]">{host}</span> : null}
        </p>
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className="link-line inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text"
        >
          Open in a new tab<span aria-hidden="true">&nbsp;&#8599;</span>
          <span className="sr-only"> (the {noun} opens in a new tab)</span>
        </a>
      </div>
      <div className="relative h-[min(72svh,40rem)] bg-paper-2 md:h-[min(78vh,48rem)]">
        {poster ? (
          // The static image sits behind the frame until the live map paints over it.
          <Image src={poster} alt="" fill sizes="(min-width: 1408px) 1240px, 100vw" className="object-contain p-4 opacity-40" />
        ) : null}
        <iframe
          src={url}
          title={title}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
          allow="fullscreen"
          className="absolute inset-0 h-full w-full border-0"
        />
        {!active ? (
          <button
            type="button"
            onClick={() => setActive(true)}
            className="absolute inset-0 hidden items-end justify-center pb-6 pointer-coarse:flex [html:not(.js)_&]:hidden"
          >
            <span className="inline-flex min-h-11 items-center rounded-sm bg-midnight px-5 text-t-sm font-semibold text-paper shadow-e2">
              Tap to use the {noun}
            </span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
