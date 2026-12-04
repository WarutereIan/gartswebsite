"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import clsx from "clsx";
import { ContourField } from "@/components/ui/ContourField";
import type { InsightItem, KindOption } from "@/components/insights/data";

/* URL state ------------------------------------------------------------------
   ?kind= is the single source of truth. The server snapshot is empty, so the
   static HTML (and the page without JS) lists every insight; the client
   re-renders with the URL's filter straight after hydration. */

const URL_EVENT = "insights:url";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
}
const getSearch = () => window.location.search;
const getServerSearch = () => "";

function writeKind(kind: string) {
  const params = new URLSearchParams(window.location.search);
  if (kind) params.set("kind", kind);
  else params.delete("kind");
  const qs = params.toString();
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
  window.dispatchEvent(new Event(URL_EVENT));
}

export function InsightIndex({ items, kinds }: { items: InsightItem[]; kinds: KindOption[] }) {
  const search = useSyncExternalStore(subscribe, getSearch, getServerSearch);

  const active = useMemo(() => {
    const k = new URLSearchParams(search).get("kind");
    return kinds.find((o) => o.value === k) ?? null;
  }, [search, kinds]);

  const visible = useMemo(() => (active ? items.filter((i) => i.kind === active.value) : items), [items, active]);
  const [lead, ...rest] = visible;

  const years = useMemo(() => {
    const groups: { year: string; items: InsightItem[] }[] = [];
    for (const item of rest) {
      const year = item.year ?? "Undated";
      const last = groups[groups.length - 1];
      if (last && last.year === year) last.items.push(item);
      else groups.push({ year, items: [item] });
    }
    return groups;
  }, [rest]);

  const status = active
    ? `${active.count} ${(active.count === 1 ? active.singular : active.label).toLowerCase()}`
    : `All ${items.length} insights`;

  return (
    <div>
      {/* Kind filter. Hidden without JS: the static list below is already complete. */}
      <div className="flex flex-col gap-4 border-y border-hairline-strong py-4 sm:flex-row sm:items-center sm:justify-between [html:not(.js)_&]:hidden">
        <div role="group" aria-label="Show insights of one kind" className="-mx-1 flex flex-wrap gap-1.5">
          <KindButton pressed={!active} onClick={() => writeKind("")} label="All" count={items.length} />
          {kinds.map((k) => (
            <KindButton key={k.value} pressed={active?.value === k.value} onClick={() => writeKind(k.value)} label={k.label} count={k.count} />
          ))}
        </div>
        <p role="status" aria-live="polite" aria-atomic="true" className="sc-label sc-nums text-ink">
          {status}
        </p>
      </div>

      {lead ? <LeadInsight item={lead} label="Latest" /> : null}

      {years.length ? (
        <div className="mt-[clamp(4rem,7vw,7rem)]">
          {years.map((g) => (
            <section
              key={g.year}
              aria-labelledby={`year-${g.year}`}
              className="grid gap-x-10 border-t border-ink pt-5 pb-[clamp(2.5rem,4vw,4rem)] lg:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <h3 id={`year-${g.year}`} className="sc-display sc-nums text-t-2xl lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
                {g.year}
              </h3>
              <ol className="mt-4 lg:mt-0">
                {g.items.map((item, n) => (
                  <ArchiveRow key={item.slug} item={item} first={n === 0} />
                ))}
              </ol>
            </section>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function KindButton({ pressed, onClick, label, count }: { pressed: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={clsx(
        "pressable inline-flex min-h-11 items-center gap-2 rounded-sm border px-4 text-[0.95rem] font-semibold",
        pressed ? "border-forest bg-forest text-paper" : "border-hairline-strong text-ink hover:border-ink",
      )}
    >
      {label}
      <span className={clsx("sc-nums text-sm font-medium", pressed ? "text-paper/75" : "text-ink-soft")}>{count}</span>
    </button>
  );
}

/* The lead: the newest item in view, large ------------------------------------------ */

function LeadInsight({ item, label }: { item: InsightItem; label: string }) {
  return (
    <article className="group relative mt-10 grid gap-x-[clamp(2rem,5vw,5rem)] gap-y-8 md:mt-14 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end">
      <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-hairline bg-surface">
        {item.image ? (
          <Image
            src={item.image.src}
            alt={item.image.alt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="object-contain p-3 transition-transform duration-300 ease-out-expo group-hover:scale-[1.015] sm:p-4"
          />
        ) : (
          <div className="ground-midnight absolute inset-0">
            <ContourField seed={item.seed} peaks={3} rings={10} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-60" />
            <p className="sc-label absolute bottom-5 left-5 text-ink sm:bottom-6 sm:left-6">{item.kindLabel}</p>
          </div>
        )}
      </div>
      <div className="lg:pb-2">
        <p className="sc-label flex flex-wrap gap-x-3 gap-y-1">
          <span className="text-accent-text">{label}</span>
          <span>{item.kindLabel}</span>
          {item.date ? <time dateTime={item.date}>{item.dateLabel}</time> : null}
        </p>
        <h3 className="mt-4 font-serif text-t-2xl leading-[1.04] tracking-[-0.02em] text-balance">
          <Link href={`/insights/${item.slug}`} prefetch={false} className="after:absolute after:inset-0 group-hover:text-accent-text">
            {item.title}
          </Link>
        </h3>
        <p className="mt-5 max-w-[52ch] text-t-base leading-relaxed text-ink-soft text-pretty">{item.summary}</p>
        <p className="mt-6 text-[0.95rem] font-semibold text-accent-text" aria-hidden="true">
          {item.interactive
            ? `Open the interactive ${item.kindLabel.toLowerCase()}`
            : item.image && (item.kind === "map" || item.kind === "dashboard")
              ? `View the ${item.kindLabel.toLowerCase()}`
              : `Read about the ${item.kindLabel.toLowerCase()}`}
          <span className="ml-1.5 inline-block transition-transform duration-200 group-hover:translate-x-1">&rarr;</span>
        </p>
      </div>
    </article>
  );
}

/* Archive rows ------------------------------------------------------------------- */

function ArchiveRow({ item, first }: { item: InsightItem; first: boolean }) {
  return (
    <li
      className={clsx(
        "group relative grid grid-cols-[minmax(0,1fr)_5rem] gap-x-5 gap-y-4 py-6 sm:grid-cols-[minmax(0,1fr)_9rem] sm:gap-x-8 md:grid-cols-[minmax(0,1fr)_12rem] md:py-7",
        !first && "border-t border-hairline",
        first && "pt-0 lg:pt-1",
      )}
    >
      <div className="min-w-0">
        <p className="sc-label flex flex-wrap gap-x-3 gap-y-1">
          <span>{item.kindLabel}</span>
          {item.date ? <time dateTime={item.date}>{item.dateShort}</time> : null}
          {item.interactive ? <span className="text-[color:var(--data)]">Interactive</span> : null}
        </p>
        <h4 className="mt-2.5 font-serif text-[1.55rem] leading-[1.1] text-balance md:text-[1.85rem]">
          <Link href={`/insights/${item.slug}`} prefetch={false} className="after:absolute after:inset-0 group-hover:text-accent-text">
            {item.title}
          </Link>
        </h4>
        <p className="mt-3 max-w-[60ch] text-[0.98rem] leading-relaxed text-ink-soft text-pretty">{item.summary}</p>
      </div>
      <div className="relative aspect-square self-start overflow-hidden rounded-sm border border-hairline bg-surface sm:aspect-[4/3]">
        {item.image ? (
          <Image src={item.image.src} alt="" fill sizes="(min-width: 768px) 192px, (min-width: 640px) 144px, 80px" className="object-cover transition-transform duration-300 ease-out-expo group-hover:scale-[1.04]" />
        ) : (
          <div className="ground-midnight absolute inset-0">
            <ContourField seed={item.seed} peaks={2} rings={7} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-60" />
          </div>
        )}
      </div>
    </li>
  );
}
