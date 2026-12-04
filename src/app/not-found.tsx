import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ContourField } from "@/components/ui/ContourField";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for could not be found. It may have moved when we rebuilt the site.",
};

export default function NotFound() {
  return (
    <section className="ground-paper relative isolate overflow-hidden pt-[calc(var(--header-h)+4rem)]">
      <ContourField seed={404} className="absolute inset-0 -z-10 h-full w-full text-[color:var(--data)] opacity-15" />
      <div className="mx-auto max-w-site px-gutter pb-section">
        <p className="sc-label">Off the map</p>
        <h1 className="sc-display mt-5 max-w-[16ch] text-t-3xl md:text-t-4xl">We could not find that page.</h1>
        <p className="sc-lede mt-6 text-ink-soft">It may have moved when we rebuilt the site. These are good places to pick up the trail.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <ButtonLink href="/">Home</ButtonLink>
          <ButtonLink href="/what-we-do" variant="secondary">What we do</ButtonLink>
          <ButtonLink href="/work" variant="secondary">Our work</ButtonLink>
          <ButtonLink href="/solutions" variant="secondary">Solutions</ButtonLink>
        </div>
      </div>
    </section>
  );
}
