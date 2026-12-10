import Link from "next/link";
import { getCapabilities, getOrganisation, getSectors, getSolutions } from "@/lib/content";
import { ABOUT_NAV, CTA, SITE } from "@/lib/site";
import { Wordmark } from "@/components/layout/Wordmark";
import { ContourField } from "@/components/ui/ContourField";

const SOCIAL_LABELS: Record<string, string> = { linkedin: "LinkedIn", x: "X (Twitter)", youtube: "YouTube" };

export function SiteFooter() {
  const org = getOrganisation();
  const capabilities = getCapabilities();
  const solutions = getSolutions();
  const sectors = getSectors();
  const socials = Object.entries(org.socials ?? {}).filter(([, url]) => Boolean(url));

  return (
    <footer className="ground-midnight relative isolate overflow-hidden">
      <ContourField className="absolute -right-40 -top-24 -z-10 h-[38rem] w-[60rem] text-[color:var(--data)] opacity-[0.16]" seed={7} />
      <div className="mx-auto max-w-site px-gutter pb-10 pt-20">
        <div className="grid gap-12 border-b border-hairline pb-14 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Wordmark inverse alt="GARTS, GeoAnalytics Research & Technology Solutions" className="wordmark-fit" />
            <p className="mt-6 max-w-measure-display font-display text-t-xl leading-[1.15]">{SITE.tagline}</p>
            <p className="mt-4 max-w-measure-caption type-body-sm text-ink-soft">{SITE.expansion}. Research, data intelligence and technology from Nairobi, across Eastern Africa and the Horn.</p>
            <Link
              href={CTA.conversation.href}
              className="pressable mt-8 inline-flex rounded-sm bg-accent px-5 py-3 font-semibold text-accent-ink hover:brightness-105"
            >
              {CTA.conversation.label}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4">
            <FooterCol title="What we do" href="/what-we-do" items={capabilities.map((c) => ({ href: `/what-we-do/${c.slug}`, label: c.shortTitle }))} />
            <FooterCol title="Solutions" href="/solutions" items={solutions.map((s) => ({ href: `/solutions/${s.slug}`, label: s.name }))} />
            <FooterCol title="Sectors" href="/sectors" items={sectors.map((s) => ({ href: `/sectors/${s.slug}`, label: s.title }))} />
            <FooterCol
              title="Company"
              href="/about"
              items={[...ABOUT_NAV.map((a) => ({ href: a.href, label: a.label })), { href: "/work", label: "Our work" }, { href: "/insights", label: "Insights" }]}
            />
          </div>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-3">
          <address className="not-italic">
            <p className="sc-label">Write</p>
            <a href={`mailto:${org.contact.email}`} className="link-line mt-2 inline-block max-w-full text-t-lg">
              {org.contact.email}
            </a>
          </address>
          <div>
            <p className="sc-label">Call or WhatsApp</p>
            <a href={`tel:${org.contact.phone.replace(/\s+/g, "")}`} className="link-line mt-2 inline-block text-t-lg">
              {org.contact.phone}
            </a>
            {org.contact.whatsapp ? (
              <a href={org.contact.whatsapp} className="link-line ml-4 text-t-sm text-ink-soft" rel="noopener">
                WhatsApp
              </a>
            ) : null}
          </div>
          <div>
            <p className="sc-label">Post</p>
            <p className="mt-2 text-t-lg">{org.contact.postal}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-hairline pt-8 text-t-sm text-ink-soft md:flex-row md:items-center md:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {org.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {socials.map(([name, url]) => (
              <li key={name}>
                <a href={url} className="link-line" rel="noopener" target="_blank">
                  {SOCIAL_LABELS[name] ?? name}
                </a>
              </li>
            ))}
            <li>
              <Link href="/privacy" prefetch={false} className="link-line">
                Privacy
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

/** Footer links prefetch on hover only: on every page they enter the viewport, and viewport prefetch would fetch all of them. */
function FooterCol({ title, href, items }: { title: string; href: string; items: { href: string; label: string }[] }) {
  return (
    <div>
      <Link href={href} prefetch={false} className="text-t-sm font-semibold hover:text-accent">
        {title}
      </Link>
      <ul className="mt-4 space-y-2.5 text-t-sm text-ink-soft">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} prefetch={false} className="link-line hover:text-ink">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
