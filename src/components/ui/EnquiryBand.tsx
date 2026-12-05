import Link from "next/link";
import clsx from "clsx";
import { ENQUIRY_INTENTS, type EnquiryIntent } from "@/lib/site";
import { ContourField } from "@/components/ui/ContourField";

/**
 * Closing band for inner pages. The visitor picks a route and the choice is
 * carried into the contact form (intent, plus solution or topic context).
 */
export function EnquiryBand({
  title = "Working on a challenge that needs better evidence, better systems or better decisions?",
  intents = ["project", "proposal", "demo", "partner"],
  context,
  ground = "forest",
}: {
  title?: string;
  intents?: EnquiryIntent[];
  /** Carried into the form as ?topic= so the team sees where the visitor came from. */
  context?: string;
  ground?: "forest" | "midnight";
}) {
  const routes = ENQUIRY_INTENTS.filter((i) => intents.includes(i.value));
  return (
    <section className={clsx(`ground-${ground}`, "relative isolate overflow-hidden")} aria-labelledby="enquiry-band-title">
      <ContourField seed={11} className="absolute inset-y-0 right-0 -z-10 h-full w-2/3 text-[color:var(--data)] opacity-20" />
      <div className="mx-auto grid max-w-site gap-12 px-gutter py-section lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <h2 id="enquiry-band-title" className="sc-display max-w-[26ch] text-t-2xl md:text-t-3xl">
            {title}
          </h2>
          <p className="sc-lede mt-6 text-ink-soft">Tell us where you are starting from. We will route it to the right people.</p>
        </div>
        <ul className="divide-y divide-[color:var(--sc-hairline)] border-y border-hairline">
          {routes.map((r) => {
            const params = new URLSearchParams({ intent: r.value });
            if (context) params.set("topic", context);
            return (
              <li key={r.value}>
                <Link href={`/contact?${params}`} className="group flex items-baseline justify-between gap-6 py-5">
                  <span>
                    <span className="block text-t-lg font-semibold group-hover:text-accent">{r.label}</span>
                    <span className="mt-1 block type-body-sm text-ink-soft">{r.hint}</span>
                  </span>
                  <span aria-hidden="true" className="text-accent transition-transform duration-200 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
