import { FactList } from "@/components/ui/FactList";
import type { DirectContact } from "@/components/contact/EnquiryForm";

export interface ContactDetails extends DirectContact {
  postal?: string | null;
  office?: string | null;
  hours?: { days: string; hours: string }[];
}

/**
 * Beside the form: the direct lines (for people who would rather write or
 * call) and an honest account of what happens after sending. No response
 * times are promised because none are on record.
 */
export function ContactAside({ details }: { details: ContactDetails }) {
  const facts = [
    {
      label: "Email",
      value: (
        <a href={`mailto:${details.email}`} className="link-line break-all text-t-lg">
          {details.email}
        </a>
      ),
    },
    {
      label: "Phone",
      value: (
        <a href={`tel:${details.phoneHref}`} className="link-line sc-nums text-t-lg">
          {details.phone}
        </a>
      ),
    },
    {
      label: "WhatsApp",
      value: details.whatsapp ? (
        <a href={details.whatsapp} target="_blank" rel="noopener" className="link-line">
          Message us on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : null,
    },
    { label: "Office", value: details.office ?? null },
    { label: "Post", value: details.postal ?? null },
    {
      label: "Office hours",
      value: details.hours?.length ? (
        <ul className="sc-nums space-y-0.5 font-normal">
          {details.hours.map((h) => (
            <li key={h.days} className="flex flex-wrap justify-between gap-x-4">
              <span>{h.days}</span>
              <span className="text-ink-soft">{h.hours}</span>
            </li>
          ))}
        </ul>
      ) : null,
    },
  ];

  return (
    <aside aria-label="Other ways to reach us" className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
      <section aria-labelledby="direct-title" data-sc-in>
        <h2 id="direct-title" className="sc-display text-t-xl">
          Rather write or call?
        </h2>
        <FactList items={facts} className="mt-6" />
      </section>

      <section aria-labelledby="next-title" className="mt-10" data-sc-in>
        <h2 id="next-title" className="sc-display text-t-xl">
          What happens next
        </h2>
        <ol className="mt-6 space-y-5">
          {[
            "Your message arrives with the route you chose, and the page or platform you came from if there was one, so the team knows where to start.",
            "We reply by email. If you would rather talk, add a phone number and say so in your message.",
            "If we need more detail, such as terms of reference or the size of your team, we will ask before going further.",
          ].map((step, i) => (
            <li key={i} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
              <span className="sc-label sc-nums pt-1" aria-hidden="true">
                {i + 1}
              </span>
              <p className="max-w-measure-caption type-body-sm leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
      </section>
    </aside>
  );
}
