"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useSyncExternalStore } from "react";
import clsx from "clsx";
import { ContourField } from "@/components/ui/ContourField";
import type { Facet, FacetKey, WorkItem } from "@/components/work/types";

/* URL state ------------------------------------------------------------------
   The query string is the single source of truth for filters and view. The
   server renders the page for the requested query (passed in as
   initialSearch), so a shared link and the no-JS page both show the filtered
   list; without JS the controls are a plain GET form. With JS the store reads
   window.location and every change rewrites the URL in place. */

const URL_EVENT = "work-index:url";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(URL_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(URL_EVENT, onChange);
  };
}
const getSearch = () => window.location.search;

function writeSearch(params: URLSearchParams) {
  const qs = params.toString();
  const url = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new Event(URL_EVENT));
}

type View = "list" | "table";

function matches(item: WorkItem, key: FacetKey, value: string) {
  switch (key) {
    case "sector":
      return item.sectors.some((s) => s.value === value);
    case "capability":
      return item.capabilities.includes(value);
    case "country":
      return item.countries.includes(value);
    case "type":
      return item.type === value;
  }
}

/** Link target for a query, for the no-JS fallback of each control. */
function hrefFor(params: URLSearchParams) {
  const qs = params.toString();
  return `/work${qs ? `?${qs}` : ""}#index`;
}

export function WorkIndex({ items, facets, initialSearch = "" }: { items: WorkItem[]; facets: Facet[]; initialSearch?: string }) {
  const search = useSyncExternalStore(subscribe, getSearch, () => initialSearch);
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Publish the sticky filter bar's height (it changes as the controls wrap) so
  // focused rows can keep clear of it: see SCROLL_CLEAR below.
  useEffect(() => {
    const root = rootRef.current;
    const bar = barRef.current;
    if (!root || !bar) return;
    const ro = new ResizeObserver(() => root.style.setProperty("--index-bar-h", `${bar.offsetHeight}px`));
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  const { active, activeKeys, view, params } = useMemo(() => {
    const raw = new URLSearchParams(search);
    const params = new URLSearchParams();
    const active: Partial<Record<FacetKey, string>> = {};
    for (const f of facets) {
      const v = raw.get(f.key);
      if (v && f.options.some((o) => o.value === v)) {
        active[f.key] = v;
        params.set(f.key, v);
      }
    }
    const view: View = raw.get("view") === "table" ? "table" : "list";
    if (view === "table") params.set("view", "table");
    return { active, activeKeys: Object.keys(active) as FacetKey[], view, params };
  }, [search, facets]);

  const visible = useMemo(
    () => items.filter((item) => activeKeys.every((k) => matches(item, k, active[k]!))),
    [items, active, activeKeys],
  );

  /** Count per option given the other active filters, so a choice never leads to an empty list unannounced. */
  const counts = useMemo(() => {
    const out: Record<string, number> = {};
    for (const f of facets) {
      const others = activeKeys.filter((k) => k !== f.key);
      const pool = items.filter((item) => others.every((k) => matches(item, k, active[k]!)));
      for (const o of f.options) out[`${f.key}:${o.value}`] = pool.filter((item) => matches(item, f.key, o.value)).length;
    }
    return out;
  }, [items, facets, active, activeKeys]);

  /** Apply a change, then bring the top of the index back into view if the reader had scrolled past it. */
  const update = (edit: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(window.location.search);
    edit(next);
    writeSearch(next);
    requestAnimationFrame(() => {
      const el = rootRef.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    });
  };

  const setFilter = (key: FacetKey, value: string) =>
    update((p) => {
      if (value) p.set(key, value);
      else p.delete(key);
    });

  const setView = (next: View) =>
    update((p) => {
      if (next === "table") p.set("view", "table");
      else p.delete("view");
    });

  const clearFilters = () => update((p) => facets.forEach((f) => p.delete(f.key)));

  const viewHref = (v: View) => {
    const p = new URLSearchParams(params);
    if (v === "table") p.set("view", "table");
    else p.delete("view");
    return hrefFor(p);
  };
  const clearHref = hrefFor(view === "table" ? new URLSearchParams({ view: "table" }) : new URLSearchParams());

  const total = items.length;
  const statusText = visible.length === total ? `All ${total} projects` : `${visible.length} of ${total} projects`;

  return (
    <div ref={rootRef} className="scroll-mt-[calc(var(--header-h)+1rem)]">
      {/* Controls: a GET form that works without JS; with JS each change applies at once.
          Only the controls stay stuck; the count and view switch scroll away to keep the bar short. */}
      <div ref={barRef} className="lg:sticky lg:top-header lg:z-30 lg:-mx-4 lg:bg-canvas lg:px-4">
        <form
          method="get"
          action="/work#index"
          onSubmit={(e) => e.preventDefault()}
          aria-label="Filter projects"
          className="border-y border-hairline-strong py-5 lg:py-3"
        >
          {view === "table" ? <input type="hidden" name="view" value="table" /> : null}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end">
            {facets.map((f) => {
              const id = `${baseId}-${f.key}`;
              const value = active[f.key] ?? "";
              return (
                <div key={f.key}>
                  <label htmlFor={id} className="sc-label block">
                    {f.label}
                  </label>
                  <div className="relative mt-2">
                    <select
                      id={id}
                      name={f.key}
                      value={value}
                      onChange={(e) => setFilter(f.key, e.target.value)}
                      className={clsx(
                        "pressable block min-h-11 w-full appearance-none truncate rounded-sm border bg-surface py-2 pl-3 pr-9 text-[0.95rem]",
                        value ? "border-ink font-semibold" : "border-hairline-strong hover:border-ink",
                      )}
                    >
                      <option value="">{f.allLabel}</option>
                      {f.options.map((o) => {
                        const n = counts[`${f.key}:${o.value}`] ?? 0;
                        return (
                          <option key={o.value} value={o.value} disabled={n === 0 && value !== o.value}>
                            {o.label} ({n})
                          </option>
                        );
                      })}
                    </select>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 10 10"
                      className="pointer-events-none absolute right-3 top-1/2 size-2.5 -translate-y-1/2 text-ink-soft"
                    >
                      <path d="M1 3.5 5 7l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:col-span-2 lg:col-span-1">
              {/* Only needed without JS: with JS a choice applies as soon as it is made. */}
              <button
                type="submit"
                className="pressable min-h-11 rounded-sm bg-forest px-5 text-[0.95rem] font-semibold text-paper hover:bg-forest-2 [html.js_&]:hidden"
              >
                Apply filters
              </button>
              {activeKeys.length ? (
                <a
                  href={clearHref}
                  onClick={(e) => {
                    e.preventDefault();
                    clearFilters();
                  }}
                  className="pressable inline-flex min-h-11 items-center px-1 text-[0.95rem] font-semibold text-ink underline decoration-accent decoration-2 underline-offset-[0.3em] hover:decoration-ink"
                >
                  Clear filters
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="pressable min-h-11 px-1 text-[0.95rem] font-semibold text-ink-soft [html:not(.js)_&]:hidden"
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <p role="status" aria-live="polite" aria-atomic="true" className="sc-label sc-nums text-ink">
          {statusText}
        </p>
        <nav aria-label="Display projects as" className="flex rounded-sm border border-hairline-strong p-0.5">
          {(["list", "table"] as const).map((v) => (
            <a
              key={v}
              href={viewHref(v)}
              aria-current={view === v ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                if (view !== v) setView(v);
              }}
              className={clsx(
                "pressable inline-flex min-h-10 min-w-20 items-center justify-center rounded-[3px] px-4 text-sm font-semibold",
                SCROLL_CLEAR,
                view === v ? "bg-forest text-paper" : "text-ink-soft hover:text-ink",
              )}
            >
              {v === "list" ? "List" : "Table"}
            </a>
          ))}
        </nav>
      </div>

      {visible.length === 0 ? (
        <div className="border-t border-hairline py-16">
          <p className="font-serif text-t-xl">No projects match all of these filters.</p>
          <p className="mt-3 max-w-[52ch] text-ink-soft">Try removing one of them, or clear the filters to see the full record.</p>
          <a
            href={clearHref}
            onClick={(e) => {
              e.preventDefault();
              clearFilters();
            }}
            className="pressable mt-6 inline-flex min-h-11 items-center rounded-sm bg-forest px-5 text-[0.95rem] font-semibold text-paper hover:bg-forest-2"
          >
            Clear filters
          </a>
        </div>
      ) : view === "table" ? (
        <WorkTable items={visible} />
      ) : (
        <WorkList items={visible} />
      )}
    </div>
  );
}

/** Focus scrolling keeps a row below the stuck filter bar (html scroll-padding already clears the header). */
const SCROLL_CLEAR = "lg:scroll-mt-[calc(var(--index-bar-h,7rem)+0.5rem)]";

/* List view ------------------------------------------------------------------- */

function WorkList({ items }: { items: WorkItem[] }) {
  return (
    <ol className="border-b border-hairline">
      {items.map((item) => (
        <li key={item.slug} className="group relative grid grid-cols-[minmax(0,1fr)_4.5rem] gap-x-4 gap-y-2 border-t border-hairline py-6 sm:grid-cols-[minmax(0,1fr)_7rem] md:grid-cols-[5.5rem_minmax(0,1fr)_10rem] md:gap-x-8 md:py-8 lg:grid-cols-[7rem_minmax(0,1fr)_13rem]">
          <p className="sc-label sc-nums col-span-2 text-ink md:col-span-1 md:pt-1.5">{item.year ?? <span className="sr-only">Year not stated</span>}</p>
          <div className="min-w-0">
            <h3 className="font-serif text-[1.4rem] leading-[1.12] text-balance md:text-[1.75rem]">
              <Link href={`/work/${item.slug}`} prefetch={false} className={clsx("after:absolute after:inset-0 group-hover:text-accent-text", SCROLL_CLEAR)}>
                {item.title}
              </Link>
            </h3>
            <p className="mt-3 max-w-[62ch] text-[0.95rem] leading-relaxed text-ink-soft md:text-[0.98rem]">{item.summary}</p>
            <p className="sc-label mt-4 flex flex-wrap gap-x-4 gap-y-1">
              <span>{item.typeLabel}</span>
              {item.countries.length ? <span>{item.countries.join(", ")}</span> : null}
              {item.sectors.map((s) => (
                <span key={s.value}>{s.label}</span>
              ))}
            </p>
          </div>
          <div className="relative col-start-2 row-start-2 aspect-square self-start overflow-hidden rounded-sm bg-paper-2 md:col-start-3 md:row-start-1 md:aspect-[4/3]">
            {item.image ? (
              <div
                className="absolute inset-0 origin-top"
                style={item.image.keepTop ? { transform: `scale(${(1 / item.image.keepTop).toFixed(3)})` } : undefined}
              >
                <Image
                  src={item.image.src}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 13rem, (min-width: 768px) 10rem, 7rem"
                  className="object-cover transition-transform duration-300 ease-out-expo group-hover:scale-[1.03]"
                />
              </div>
            ) : (
              <ContourField seed={item.seed} peaks={2} rings={7} className="absolute inset-0 h-full w-full text-[color:var(--data)] opacity-40" />
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* Table view ------------------------------------------------------------------ */

function WorkTable({ items }: { items: WorkItem[] }) {
  return (
    <div
      role="region"
      aria-label="Projects table"
      tabIndex={0}
      className={clsx("-mx-gutter overflow-x-auto px-gutter focus-visible:outline-offset-[-2px] sm:-mx-1.5 sm:px-1.5", SCROLL_CLEAR)}
    >
      <table className="w-full min-w-[46rem] border-collapse text-left text-[0.95rem]">
        <caption className="sr-only">Projects in the GARTS record, with type, country, year and sector</caption>
        <thead>
          <tr className="border-b border-hairline-strong">
            <th scope="col" className="sc-label py-3 pr-6 font-normal">
              Project
            </th>
            <th scope="col" className="sc-label py-3 pr-6 font-normal">
              Type
            </th>
            <th scope="col" className="sc-label py-3 pr-6 font-normal">
              Country
            </th>
            <th scope="col" className="sc-label py-3 pr-6 font-normal">
              Year
            </th>
            <th scope="col" className="sc-label py-3 font-normal">
              Sector
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.slug} className="border-b border-hairline align-top">
              <th scope="row" className="w-[42%] py-4 pr-6 font-semibold leading-snug">
                <Link href={`/work/${item.slug}`} prefetch={false} className={clsx("link-line hover:text-accent-text", SCROLL_CLEAR)}>
                  {item.title}
                </Link>
              </th>
              <td className="py-4 pr-6 text-ink-soft">{item.typeLabel}</td>
              <td className="py-4 pr-6 text-ink-soft">{item.countries.length ? item.countries.join(", ") : "Not specified"}</td>
              <td className="sc-nums py-4 pr-6 text-ink-soft">{item.year ?? "Not stated"}</td>
              <td className="py-4 text-ink-soft">{item.sectors.map((s) => s.label).join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
