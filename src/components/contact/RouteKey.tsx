import type { EnquiryIntent } from "@/lib/site";

/**
 * Map-legend key symbols for the six enquiry routes. Drawn in currentColor so
 * the swatch around them decides the ink. `uid` keeps pattern ids unique when
 * a symbol appears more than once on a page.
 */
export function RouteKey({ intent, uid = "k" }: { intent: EnquiryIntent; uid?: string }) {
  const common = { width: 30, height: 21, viewBox: "0 0 40 28", "aria-hidden": true as const, focusable: false as const, className: "shrink-0" };
  switch (intent) {
    case "project":
      return (
        <svg {...common}>
          <rect x="6" y="4" width="28" height="20" fill="currentColor" />
        </svg>
      );
    case "proposal": {
      const id = `route-hatch-${uid}`;
      return (
        <svg {...common}>
          <defs>
            <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="5" stroke="currentColor" strokeWidth="1.6" />
            </pattern>
          </defs>
          <rect x="6.75" y="4.75" width="26.5" height="18.5" fill={`url(#${id})`} stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    }
    case "demo":
      return (
        <svg {...common}>
          <circle cx="20" cy="14" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="20" cy="14" r="3.5" fill="currentColor" />
        </svg>
      );
    case "partner":
      return (
        <svg {...common}>
          <path d="M5 14h30" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx="5" cy="14" r="3" fill="currentColor" />
          <circle cx="35" cy="14" r="3" fill="currentColor" />
        </svg>
      );
    case "careers":
      return (
        <svg {...common}>
          <path d="M20 4.5 31 23.5H9Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="20" cy="17" r="2.6" fill="currentColor" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="7.75" y="5.75" width="24.5" height="16.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
        </svg>
      );
  }
}
