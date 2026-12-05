import Link from "next/link";
import { ContourField } from "@/components/ui/ContourField";
import { CTA, ENQUIRY_INTENTS, type EnquiryIntent } from "@/lib/site";

/**
 * The close: an enquiry legend on forest ground. Four routes set as map
 * legend keys; the chosen route is carried into /contact as ?intent=.
 */
const ROUTES: { intent: EnquiryIntent; href: string; label: string }[] = [
  { intent: "project", ...CTA.project },
  { intent: "proposal", ...CTA.proposal },
  { intent: "demo", ...CTA.demo },
  { intent: "partner", ...CTA.partner },
];

function KeySymbol({ intent }: { intent: EnquiryIntent }) {
  const common = { width: 40, height: 28, viewBox: "0 0 40 28", "aria-hidden": true as const, className: "shrink-0 text-accent" };
  switch (intent) {
    case "project":
      return (
        <svg {...common}>
          <rect x="6" y="4" width="28" height="20" fill="currentColor" />
        </svg>
      );
    case "proposal":
      return (
        <svg {...common}>
          <defs>
            <pattern id="key-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" strokeWidth="1.6" />
            </pattern>
          </defs>
          <rect x="6.75" y="4.75" width="26.5" height="18.5" fill="url(#key-hatch)" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "demo":
      return (
        <svg {...common}>
          <circle cx="20" cy="14" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="20" cy="14" r="3.5" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M4 14h32" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="4" cy="14" r="2.5" fill="currentColor" />
          <circle cx="36" cy="14" r="2.5" fill="currentColor" />
        </svg>
      );
  }
}

export function EnquiryLegend() {
  const hints = new Map(ENQUIRY_INTENTS.map((i) => [i.value, i.hint]));
  return (
    <section id="enquiry" data-ground="forest" aria-labelledby="enquiry-title" className="ground-forest relative isolate overflow-clip">
      <ContourField seed={13} peaks={2} rings={9} className="absolute -bottom-[20%] -left-[10%] -z-10 h-[120%] w-[60%] text-[color:var(--data)] opacity-[0.16]" />
      <div className="atlas-wrap grid gap-x-[clamp(2.5rem,6vw,7rem)] gap-y-12 py-section lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
        <div>
          <p className="sc-label text-accent-text">Legend</p>
          <h2 id="enquiry-title" className="sc-display mt-5 max-w-[13ch] text-t-2xl md:text-t-3xl">
            Where would you like to start?
          </h2>
          <p className="mt-6 max-w-measure-caption text-ink-soft">
            Pick a route. It travels with you into the enquiry form, so the right people read it first.
          </p>
        </div>

        <ul className="border-t border-hairline-strong" aria-label="Enquiry routes">
          {ROUTES.map((r) => (
            <li key={r.intent} className="border-b border-hairline-strong">
              <Link href={r.href} className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-5 py-6 md:py-7">
                <KeySymbol intent={r.intent} />
                <span>
                  <span className="block text-t-lg font-semibold leading-tight group-hover:text-accent">{r.label}</span>
                  <span className="mt-1.5 block max-w-measure type-body-sm text-ink-soft">{hints.get(r.intent)}</span>
                </span>
                <span aria-hidden="true" className="text-t-lg text-accent transition-transform duration-200 group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
