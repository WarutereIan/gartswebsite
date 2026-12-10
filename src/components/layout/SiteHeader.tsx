"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import clsx from "clsx";
import { ABOUT_NAV, CTA } from "@/lib/site";
import { Wordmark } from "@/components/layout/Wordmark";

export interface NavData {
  capabilities: { slug: string; title: string; summary: string }[];
  solutions: { slug: string; name: string; tagline: string; category: string }[];
  sectors: { slug: string; title: string }[];
}

type PanelKey = "what" | "solutions" | "sectors" | "about";

const TOP_LINKS: { key?: PanelKey; href: string; label: string }[] = [
  { key: "what", href: "/what-we-do", label: "What we do" },
  { key: "solutions", href: "/solutions", label: "Solutions" },
  { key: "sectors", href: "/sectors", label: "Sectors" },
  { href: "/work", label: "Our work" },
  { href: "/insights", label: "Insights" },
  { key: "about", href: "/about", label: "About" },
];

/** The current section: ink plus an underline, so it never differs from its siblings by tone alone. */
const CURRENT_CLS = "text-ink underline decoration-accent-text decoration-2 underline-offset-[0.5em]";

export function SiteHeader({ nav }: { nav: NavData }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<PanelKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const close = useCallback(() => setOpen(null), []);

  // Close menus on navigation. Adjusting state during render on a changed key is
  // the React-sanctioned alternative to a setState-in-effect.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
    setMobileOpen(false);
  }

  // Scrolled past the first 8px: watched with an observer on a sentinel at the top
  // of the document, so scrolling never reads layout (window.scrollY in a scroll
  // listener forced a layout on every event, right after the motion engine's writes).
  useEffect(() => {
    const top = topRef.current;
    if (!top) return;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(top);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open && !mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Hiding the container that holds focus would drop focus to <body>, so
      // hand it back to the control that opened the panel or the drawer.
      const active = document.activeElement;
      const header = headerRef.current;
      let returnTo: HTMLElement | null = null;
      const panel = open ? document.getElementById(`${baseId}-${open}`) : null;
      const drawer = mobileOpen ? document.getElementById(`${baseId}-mobile`) : null;
      if (panel?.contains(active)) returnTo = header?.querySelector<HTMLElement>(`button[aria-controls="${baseId}-${open}"]`) ?? null;
      else if (drawer?.contains(active)) returnTo = header?.querySelector<HTMLElement>(`button[aria-controls="${baseId}-mobile"]`) ?? null;
      setOpen(null);
      setMobileOpen(false);
      returnTo?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open, mobileOpen, baseId]);

  // While the drawer is open it covers the page, so the page behind it is made
  // inert: Tab stays in the header and drawer instead of moving to hidden content.
  useEffect(() => {
    if (!mobileOpen) return;
    const root = document.documentElement;
    const behind = [document.getElementById("main"), document.querySelector("body > footer")].filter((el): el is HTMLElement => Boolean(el));
    root.style.overflow = "hidden";
    behind.forEach((el) => el.setAttribute("inert", ""));
    // The drawer only exists below lg; widening the window closes it.
    const mq = window.matchMedia("(min-width: 1024px)");
    const onWide = () => {
      if (mq.matches) setMobileOpen(false);
    };
    mq.addEventListener("change", onWide);
    return () => {
      root.style.overflow = "";
      behind.forEach((el) => el.removeAttribute("inert"));
      mq.removeEventListener("change", onWide);
    };
  }, [mobileOpen]);

  const panels: Record<PanelKey, React.ReactNode> = {
    what: (
      <>
        <PanelIntro
          title="What we do"
          body="Five connected capabilities. Most engagements draw on more than one."
          href="/what-we-do"
          linkLabel="All capabilities"
        />
        <ul className="grid grid-cols-2 gap-x-10 gap-y-1">
          {nav.capabilities.map((c) => (
            <li key={c.slug}>
              <Link href={`/what-we-do/${c.slug}`} className="group block rounded-md px-3 py-3 hover:bg-paper-2">
                <span className="block font-semibold text-ink">{c.title}</span>
                <span className="mt-0.5 block text-t-sm leading-snug text-ink-soft">{c.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    ),
    solutions: (
      <>
        <PanelIntro
          title="Solutions"
          body="Platforms we build, deploy and support, from M&E to marketplaces."
          href="/solutions"
          linkLabel="All solutions"
        />
        <ul className="grid grid-cols-3 gap-x-6 gap-y-1">
          {nav.solutions.map((s) => (
            <li key={s.slug}>
              <Link href={`/solutions/${s.slug}`} className="block rounded-md px-3 py-3 hover:bg-paper-2">
                <span className="block font-semibold text-ink">{s.name}</span>
                <span className="mt-0.5 block text-t-sm leading-snug text-ink-soft">{s.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    ),
    sectors: (
      <>
        <PanelIntro
          title="Sectors"
          body="The same capabilities, applied to the problems of each sector."
          href="/sectors"
          linkLabel="All sectors"
        />
        <ul className="grid grid-cols-2 gap-x-10 gap-y-1">
          {nav.sectors.map((s) => (
            <li key={s.slug}>
              <Link href={`/sectors/${s.slug}`} className="block rounded-md px-3 py-3 font-semibold text-ink hover:bg-paper-2">
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </>
    ),
    about: (
      <>
        <PanelIntro
          title="About GARTS"
          body="GeoAnalytics Research & Technology Solutions, based in Nairobi and working across Eastern Africa and the Horn."
          href="/about"
          linkLabel="Who we are"
        />
        <ul className="grid grid-cols-2 gap-x-10 gap-y-1">
          {ABOUT_NAV.map((a) => (
            <li key={a.href}>
              <Link href={a.href} className="block rounded-md px-3 py-3 hover:bg-paper-2">
                <span className="block font-semibold text-ink">{a.label}</span>
                <span className="mt-0.5 block text-t-sm leading-snug text-ink-soft">{a.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    ),
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  return (
    <>
      <div ref={topRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 h-2 w-px" />
      <header
        ref={headerRef}
        className={clsx(
          "ground-paper fixed inset-x-0 top-0 z-[60] border-b transition-[box-shadow,border-color] duration-200",
          scrolled || open ? "border-hairline shadow-e1" : "border-transparent",
        )}
      >
        <a
          href="#main"
          className="sr-only-focusable absolute left-4 top-3 z-10 rounded-sm bg-accent px-4 py-2 text-t-sm font-semibold text-accent-ink"
        >
          Skip to content
        </a>
        <div className="mx-auto flex h-header max-w-site items-center gap-4 px-gutter xl:gap-6">
          {/* The wordmark yields (min-w-0, and sized to the room left beside the Menu
              button) so the Menu control stays on screen at large default text sizes. */}
          <Link href="/" prefetch={false} className="pressable -ml-1 flex min-w-0 items-center overflow-hidden rounded-sm p-1" aria-label="GARTS Africa home">
            <Wordmark className="wordmark-fit [--wm-reserve:4rem]" />
          </Link>

          <nav aria-label="Primary" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {TOP_LINKS.map((item) => {
                const panelId = `${baseId}-${item.key}`;
                if (item.key) {
                  const expanded = open === item.key;
                  return (
                    // Not positioned: the panel places itself against the fixed <header>.
                    // It follows its trigger in the DOM so Tab moves from the button into
                    // the open panel, and it closes once focus leaves both.
                    <li
                      key={item.href}
                      onBlur={(e) => {
                        const next = e.relatedTarget as Node | null;
                        if (next && !e.currentTarget.contains(next)) setOpen((o) => (o === item.key ? null : o));
                      }}
                    >
                      <button
                        type="button"
                        className={clsx(
                          "pressable flex items-center gap-1.5 whitespace-nowrap rounded-sm px-2 py-2 text-[0.92rem] font-medium xl:px-3",
                          isActive(item.href) ? CURRENT_CLS : "text-ink-soft hover:text-ink",
                        )}
                        data-current={isActive(item.href) || undefined}
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        onClick={() => setOpen(expanded ? null : item.key!)}
                      >
                        {item.label}
                        <Chevron open={expanded} />
                      </button>
                      <MegaPanel id={panelId} open={expanded} onNavigate={close}>
                        {panels[item.key]}
                      </MegaPanel>
                    </li>
                  );
                }
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      prefetch={false}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={clsx(
                        "pressable block whitespace-nowrap rounded-sm px-2 py-2 text-[0.92rem] font-medium xl:px-3",
                        isActive(item.href) ? CURRENT_CLS : "text-ink-soft hover:text-ink",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Link
            href={CTA.conversation.href}
            className="pressable hidden shrink-0 whitespace-nowrap rounded-sm bg-forest px-4 py-2.5 text-[0.9rem] font-semibold text-paper hover:bg-forest-2 lg:inline-flex"
          >
            {CTA.conversation.label}
          </Link>

          <button
            type="button"
            className="pressable ml-auto inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-sm px-2 text-t-sm font-semibold lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls={`${baseId}-mobile`}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {/* Icon only (the word stays as the accessible name) when the viewport is
                narrow for the reader's text size: 20rem tracks their default font size. */}
            <span className="max-[20rem]:sr-only">{mobileOpen ? "Close" : "Menu"}</span>
            <Burger open={mobileOpen} />
          </button>
        </div>

        {/* Mobile drawer */}
        <div
          id={`${baseId}-mobile`}
          hidden={!mobileOpen}
          className="ground-paper fixed inset-x-0 bottom-0 top-header overflow-y-auto border-t border-hairline lg:hidden"
        >
          <nav aria-label="Mobile" className="px-gutter pb-16 pt-4">
            <MobileGroup title="What we do" href="/what-we-do" items={nav.capabilities.map((c) => ({ href: `/what-we-do/${c.slug}`, label: c.title }))} />
            <MobileGroup title="Solutions" href="/solutions" items={nav.solutions.map((s) => ({ href: `/solutions/${s.slug}`, label: s.name }))} />
            <MobileGroup title="Sectors" href="/sectors" items={nav.sectors.map((s) => ({ href: `/sectors/${s.slug}`, label: s.title }))} />
            <Link href="/work" className="block border-b border-hairline py-4 font-display text-t-xl">Our work</Link>
            <Link href="/insights" className="block border-b border-hairline py-4 font-display text-t-xl">Insights</Link>
            <MobileGroup title="About" href="/about" items={ABOUT_NAV.map((a) => ({ href: a.href, label: a.label }))} />
            <Link
              href={CTA.conversation.href}
              className="pressable mt-8 flex justify-center rounded-sm bg-forest px-5 py-4 font-semibold text-paper"
            >
              {CTA.conversation.label}
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}

function MegaPanel({ id, open, onNavigate, children }: { id: string; open: boolean; onNavigate: () => void; children: React.ReactNode }) {
  return (
    <div
      id={id}
      hidden={!open}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) onNavigate();
      }}
      className="absolute inset-x-0 top-full border-b border-hairline bg-canvas shadow-e2"
    >
      <div className="mx-auto grid max-w-site grid-cols-[minmax(14rem,18rem)_1fr] gap-12 px-gutter py-10">{children}</div>
    </div>
  );
}

function PanelIntro({ title, body, href, linkLabel }: { title: string; body: string; href: string; linkLabel: string }) {
  return (
    <div>
      <p className="font-display text-t-xl leading-tight">{title}</p>
      <p className="mt-3 text-t-sm text-ink-soft">{body}</p>
      <Link href={href} className="link-line mt-5 inline-block text-t-sm font-semibold text-accent-text">
        {linkLabel}
        <span aria-hidden="true"> &rarr;</span>
      </Link>
    </div>
  );
}

function MobileGroup({ title, href, items }: { title: string; href: string; items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-hairline">
      <div className="flex items-center justify-between">
        <Link href={href} className="flex-1 py-4 font-display text-t-xl">
          {title}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${open ? "Hide" : "Show"} ${title} pages`}
          className="pressable -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-sm"
          onClick={() => setOpen((v) => !v)}
        >
          <Chevron open={open} />
        </button>
      </div>
      <ul id={id} hidden={!open} className="pb-4">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="block py-2.5 pl-1 text-ink-soft hover:text-ink">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={clsx("transition-transform duration-200", open && "rotate-180")}>
      <path d="M1 3.5 5 7l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function Burger({ open }: { open: boolean }) {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
      <path d={open ? "M3 1l14 12M3 13 17 1" : "M0 2h20M0 7h20M0 12h20"} fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}
