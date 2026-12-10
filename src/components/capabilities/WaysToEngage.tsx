import Link from "next/link";
import type { Solution } from "@/lib/content";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CTA } from "@/lib/site";

const COMMISSIONS = ["Research", "Consultancy", "Assessment", "System development", "Implementation"];

/**
 * The two ways of engaging GARTS, set as an unequal split divided by a
 * hairline: commission work (wider, primary) or use a product.
 */
export function WaysToEngage({ products }: { products: Solution[] }) {
  return (
    <section className="ground-paper" aria-labelledby="ways-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <h2 id="ways-title" className="sc-display max-w-[18ch] text-t-2xl md:text-t-3xl" data-sc-in>
          Two ways to work with GARTS
        </h2>

        <div className="mt-12 grid gap-14 md:mt-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-0">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)] lg:self-start lg:pr-16" data-sc-in>
            <h3 className="font-display text-t-xl leading-tight">Work with us</h3>
            <p className="mt-4 max-w-measure text-ink-soft">
              Commission research, consultancy, an assessment, a system or an implementation. We scope it with you and
              bring in the capabilities the problem needs.
            </p>
            <ul className="mt-7 grid max-w-[34rem] border-t border-hairline sm:grid-cols-2" aria-label="What you can commission">
              {COMMISSIONS.map((c) => (
                <li key={c} className="flex items-baseline gap-3 border-b border-hairline py-3 sm:odd:pr-6">
                  <span aria-hidden="true" className="h-px w-3 shrink-0 -translate-y-[0.3em] bg-[color:var(--data)]" />
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={CTA.project.href}>{CTA.project.label}</ButtonLink>
              <ButtonLink href={CTA.proposal.href} variant="secondary">
                {CTA.proposal.label}
              </ButtonLink>
            </div>
          </div>

          <div className="border-t border-hairline-strong pt-12 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0" data-sc-in>
            <h3 className="font-display text-t-xl leading-tight">Explore our products</h3>
            <p className="mt-4 max-w-measure-caption text-ink-soft">Platforms built by GARTS for programmes, organisations and businesses.</p>
            <ul className="mt-6 border-t border-hairline">
              {products.map((p) => (
                <li key={p.slug} className="border-b border-hairline">
                  <Link href={`/solutions/${p.slug}`} className="group flex min-h-12 items-baseline justify-between gap-4 py-3">
                    <span className="font-semibold group-hover:text-accent-text">{p.name}</span>
                    <span className="sc-label text-right">{p.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/solutions" variant="secondary" arrow>
                Explore our products
              </ButtonLink>
              <ButtonLink href={CTA.demo.href} variant="quiet">
                {CTA.demo.label}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
