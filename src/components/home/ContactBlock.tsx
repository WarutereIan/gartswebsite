import Link from "next/link";
import { FactList } from "@/components/ui/FactList";
import { getOrganisation } from "@/lib/content";
import { CTA } from "@/lib/site";

const inputCls =
  "mt-2 block min-h-12 w-full rounded-sm border border-ink/55 bg-surface px-4 py-3 text-ink placeholder:text-ink-soft hover:border-ink/70 focus-visible:border-ink";

/**
 * Get in touch: the direct contact details from the organisation record and a
 * short form. The form is plain HTML that posts to the existing /api/enquiry
 * endpoint with the "general" route, so it works without JS and gets the same
 * server validation and redirect as /contact (the result shows there). Native
 * required and pattern checks mirror the server rules.
 */
export function ContactBlock() {
  const org = getOrganisation();
  const c = org.contact;
  const phoneHref = c.phoneE164 || c.phone.replace(/[^\d+]/g, "");

  const facts = [
    {
      label: "Email",
      value: (
        <a href={`mailto:${c.email}`} className="link-line break-all text-t-lg">
          {c.email}
        </a>
      ),
    },
    {
      label: "Phone",
      value: (
        <a href={`tel:${phoneHref}`} className="link-line sc-nums text-t-lg">
          {c.phone}
        </a>
      ),
    },
    {
      label: "WhatsApp",
      value: c.whatsapp ? (
        <a href={c.whatsapp} target="_blank" rel="noopener" className="link-line">
          Message us on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : null,
    },
    { label: "Office", value: c.office ?? null },
    { label: "Post", value: c.postal ?? null },
    {
      label: "Office hours",
      value: c.openingHours?.length ? (
        <ul className="sc-nums space-y-0.5 font-normal">
          {c.openingHours.map((h) => (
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
    <section id="contact" aria-labelledby="contact-title" className="ground-paper">
      <div className="mx-auto max-w-site px-gutter py-section">
        <h2 id="contact-title" className="sc-display text-center text-t-2xl md:text-t-3xl">
          {CTA.conversation.label}
        </h2>

        <div className="mt-12 grid gap-x-[clamp(2.5rem,6vw,7rem)] gap-y-14 md:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <h3 className="font-display text-t-xl leading-tight">Rather write or call?</h3>
            <FactList items={facts} className="mt-6 max-w-[30rem]" />
          </div>

          <div>
            <h3 className="font-display text-t-xl leading-tight">Send an enquiry</h3>
            <p className="mt-3 max-w-measure type-body-sm text-ink-soft">
              For a project, a proposal, a demo or a partnership, the{" "}
              <Link href={CTA.conversation.href} className="link-inline text-ink">
                full enquiry form
              </Link>{" "}
              lets you choose a route.
            </p>

            <form method="post" action="/api/enquiry" className="mt-8">
              <input type="hidden" name="intent" value="general" />
              <input type="hidden" name="topic" value="Home page" />

              <div className="grid gap-x-6 gap-y-7 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="home-enq-name" className="text-t-sm font-semibold">
                    Name
                  </label>
                  <input id="home-enq-name" name="name" type="text" autoComplete="name" required minLength={2} maxLength={120} className={inputCls} />
                </div>
                <div className="min-w-0">
                  <label htmlFor="home-enq-email" className="text-t-sm font-semibold">
                    Email
                  </label>
                  <input
                    id="home-enq-email"
                    name="email"
                    type="email"
                    // Matches the server check, so an invalid address is stopped before it leaves the browser.
                    pattern="[^\s@]+@[^\s@]+\.[^\s@]{2,}"
                    autoComplete="email"
                    inputMode="email"
                    required
                    maxLength={200}
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="mt-7">
                <label htmlFor="home-enq-message" className="text-t-sm font-semibold">
                  Message
                </label>
                <textarea
                  id="home-enq-message"
                  name="message"
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={5}
                  placeholder="How can we help?"
                  className={`${inputCls} min-h-36 resize-y leading-relaxed`}
                />
              </div>

              {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label htmlFor="home-enq-website">Website</label>
                <input id="home-enq-website" type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>

              <div className="mt-7 flex items-start gap-3">
                <input id="home-enq-consent" name="consent" type="checkbox" required className="mt-0.5 size-6 shrink-0 cursor-pointer rounded-sm accent-forest" />
                <label htmlFor="home-enq-consent" className="max-w-measure cursor-pointer type-body-sm leading-snug">
                  GARTS Africa may use these details to reply to my enquiry. Read the{" "}
                  <Link href="/privacy" className="link-inline text-accent-text">
                    privacy notice
                  </Link>
                  .
                </label>
              </div>

              <div className="mt-9">
                <button
                  type="submit"
                  className="pressable inline-flex min-h-12 max-w-full items-center justify-center rounded-sm bg-forest px-7 text-center font-semibold text-paper hover:bg-forest-2 sm:whitespace-nowrap"
                >
                  Send enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
