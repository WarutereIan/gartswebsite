"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import clsx from "clsx";
import { ENQUIRY_INTENTS, type EnquiryIntent } from "@/lib/site";
import { parseEnquiry, type FieldErrors } from "@/lib/enquiry/schema";
import { RouteKey } from "@/components/contact/RouteKey";

export interface DirectContact {
  email: string;
  phone: string;
  phoneHref: string;
  whatsapp: string | null;
}

type Phase = "idle" | "pending" | "sent" | "unavailable" | "failed";
type Values = { name: string; organisation: string; email: string; phone: string; country: string; message: string; consent: boolean };

const EMPTY: Values = { name: "", organisation: "", email: "", phone: "", country: "", message: "", consent: false };
const ERROR_ORDER = ["name", "email", "message", "consent"] as const;

/** True once React has hydrated; false on the server and in the first client render. */
const noop = () => () => {};
function useEnhanced() {
  return useSyncExternalStore(noop, () => true, () => false);
}

function placeholderFor(intent: EnquiryIntent, solutionName: string | null, demoExamples: string[]) {
  switch (intent) {
    case "project":
      return "What are you planning? Tell us about the work, where it takes place, who it is for and your timeline.";
    case "proposal":
      return "Summarise the scope or terms of reference, where the work takes place and the submission deadline.";
    case "demo": {
      if (solutionName) return `Which team would use ${solutionName}, roughly how many people, and what would you like to see in the demo?`;
      const ex = demoExamples.length > 1 ? `${demoExamples.slice(0, -1).join(", ")} or ${demoExamples.at(-1)}` : demoExamples[0];
      return `Which platform would you like to see${ex ? ` (for example ${ex})` : ""}, how large is your team, and what would you use it for?`;
    }
    case "partner":
      return "Tell us about your organisation and the partnership you have in mind: a consortium bid, research, implementation or technology.";
    case "careers":
      return "Tell us about your background, the kind of work you are looking for and where you are based.";
    default:
      return "How can we help?";
  }
}

const inputCls = (invalid: boolean) =>
  clsx(
    "mt-2 block min-h-12 w-full rounded-sm border bg-surface px-4 py-3 text-ink placeholder:text-ink-soft",
    "hover:border-ink/70 focus-visible:border-ink",
    invalid ? "border-status-error" : "border-ink/55",
  );

export function EnquiryForm({
  initialIntent,
  initialSent,
  initialErrors,
  topic,
  solution,
  contact,
  countries,
  demoExamples,
}: {
  initialIntent: EnquiryIntent;
  initialSent: boolean;
  /** Field errors from a no-JS post that failed validation (?invalid=). */
  initialErrors?: FieldErrors;
  topic: string;
  solution: { slug: string; name: string } | null;
  contact: DirectContact;
  countries: string[];
  demoExamples: string[];
}) {
  const enhanced = useEnhanced();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [intent, setIntent] = useState<EnquiryIntent>(initialIntent);
  const [topicCtx, setTopicCtx] = useState(topic);
  const [solutionCtx, setSolutionCtx] = useState(solution);
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>(initialErrors ?? {});
  const [phase, setPhase] = useState<Phase>(initialSent ? "sent" : "idle");
  const [sentTo, setSentTo] = useState<{ name: string; email: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);

  // The no-JS path lands here with ?status=. Once the notice has been read, drop
  // it from the address so a reload or a shared link does not repeat it.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("status")) return;
    url.searchParams.delete("status");
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  useEffect(() => {
    if (phase === "unavailable" || phase === "failed") resultRef.current?.focus();
    if (phase === "sent" && sentTo) thanksRef.current?.focus();
  }, [phase, sentTo]);

  const intentLabel = ENQUIRY_INTENTS.find((i) => i.value === intent)?.label ?? "Enquiry";

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (phase === "unavailable" || phase === "failed") setPhase("idle");
  }

  function focusFirstError(errs: FieldErrors) {
    const first = ERROR_ORDER.find((k) => errs[k]);
    if (first) document.getElementById(`enq-${first}`)?.focus();
  }

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (phase === "pending") return;
    const form = ev.currentTarget;
    const raw: Record<string, unknown> = Object.fromEntries(new FormData(form).entries());
    raw.consent = values.consent;

    const { errors: clientErrors } = parseEnquiry(raw);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      focusFirstError(clientErrors);
      return;
    }

    setErrors({});
    setPhase("pending");
    document.getElementById("enquiry-status")?.setAttribute("hidden", "");

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(raw),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; errors?: FieldErrors };
      if (res.ok && body.ok) {
        setSentTo({ name: values.name.trim(), email: values.email.trim() });
        setPhase("sent");
        return;
      }
      if (res.status === 422 && body.errors) {
        setErrors(body.errors);
        setPhase("idle");
        focusFirstError(body.errors);
        return;
      }
      setPhase(res.status === 503 || res.status === 502 ? "unavailable" : "failed");
    } catch {
      setPhase("failed");
    }
  }

  function reset() {
    setValues(EMPTY);
    setErrors({});
    setSentTo(null);
    setCopied(false);
    setPhase("idle");
  }

  /* Fallback text for email, WhatsApp and the clipboard when online sending is down. */
  const fallbackText = [
    values.message.trim(),
    "",
    `Route: ${intentLabel}`,
    topicCtx ? `From: ${topicCtx}` : "",
    solutionCtx ? `Platform: ${solutionCtx.name}` : "",
    values.name ? `Name: ${values.name.trim()}` : "",
    values.organisation ? `Organisation: ${values.organisation.trim()}` : "",
    values.phone ? `Phone: ${values.phone.trim()}` : "",
    values.country ? `Country: ${values.country.trim()}` : "",
  ]
    .filter((l, i) => l !== "" || i === 1)
    .join("\n");
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(`Website enquiry: ${intentLabel}`)}&body=${encodeURIComponent(fallbackText.slice(0, 1800))}`;
  const whatsappHref = contact.whatsapp ? `${contact.whatsapp}?text=${encodeURIComponent(fallbackText.slice(0, 1200))}` : null;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(fallbackText);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  /* ---------------------------------------------------------------- sent -- */
  if (phase === "sent") {
    const again = enhanced ? (
      <button type="button" onClick={reset} className="pressable inline-flex min-h-12 items-center rounded-sm border border-ink/40 px-5 font-semibold hover:border-ink">
        Send another enquiry
      </button>
    ) : (
      <Link href="/contact" className="pressable inline-flex min-h-12 items-center rounded-sm border border-ink/40 px-5 font-semibold hover:border-ink">
        Send another enquiry
      </Link>
    );
    const onward = (
      <>
        <Link href="/work" className="link-line font-semibold">
          Browse our work
        </Link>
        <Link href="/solutions" className="link-line font-semibold">
          See our solutions
        </Link>
      </>
    );

    // Arrived from the no-JS path: the notice above already says thank you.
    if (!sentTo) {
      return (
        <div id="enquiry-form" className="max-w-[52rem] border-t border-hairline pt-10">
          <h2 className="sc-display text-t-2xl">While you wait</h2>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4">
            {again}
            {onward}
          </div>
        </div>
      );
    }

    return (
      <div id="enquiry-form" className="max-w-[52rem] scroll-mt-[calc(var(--header-h)+2rem)] border-t border-ink pt-10">
        <div className="flex items-start gap-5">
          <span className="grid size-12 shrink-0 place-items-center rounded-sm bg-accent text-accent-ink" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12.5 9.5 18 20 6.5" />
            </svg>
          </span>
          <div role="status" className="min-w-0">
            <h2 ref={thanksRef} tabIndex={-1} className="sc-display text-t-2xl outline-none md:text-t-3xl">
              Thank you{sentTo.name ? `, ${sentTo.name.split(/\s+/)[0]}` : ""}. Your enquiry has been sent.
            </h2>
            <p className="mt-5 max-w-measure text-t-lg text-ink-soft">
              We will reply to <span className="break-all font-semibold text-ink">{sentTo.email}</span>. If anything changes in the meantime, write to{" "}
              <a className="text-accent-text underline underline-offset-[0.2em]" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              .
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 sm:pl-17">
          {again}
          {onward}
        </div>
      </div>
    );
  }

  const pending = phase === "pending";
  const errorCount = ERROR_ORDER.filter((k) => errors[k]).length;
  const describedBy = (key: keyof Values, extra?: string) => clsx(errors[key] && `enq-${key}-error`, extra) || undefined;

  return (
    <form
      ref={formRef}
      id="enquiry-form"
      method="post"
      action="/api/enquiry"
      noValidate={enhanced}
      onSubmit={onSubmit}
      aria-busy={pending || undefined}
      className="max-w-[52rem] scroll-mt-[calc(var(--header-h)+2rem)]"
    >
      {/* Route picker: six legend keys. ---------------------------------- */}
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="p-0">
          <h2 className="sc-display text-t-2xl">Choose a route</h2>
        </legend>
        <p className="mt-3 max-w-measure text-ink-soft">The route travels with your message, so the people who do that work read it first.</p>
        <div className="mt-8 grid border-t border-hairline md:grid-cols-2 md:gap-x-4">
          {ENQUIRY_INTENTS.map((r) => (
            <label
              key={r.value}
              className={clsx(
                "route-card group relative -mx-3 flex cursor-pointer items-start gap-4 rounded-md border-b border-hairline px-3 py-4 md:mx-0",
                "hover:bg-surface/70",
                "has-checked:border-transparent has-checked:bg-surface has-checked:shadow-e1",
                // Non-colour cue for the chosen route: an inset bar on the card's leading edge.
                "before:pointer-events-none before:absolute before:inset-y-4 before:left-0 before:w-[3px] before:rounded-full before:bg-forest before:opacity-0 before:content-[''] has-checked:before:opacity-100",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-text",
              )}
            >
              <input
                type="radio"
                name="intent"
                value={r.value}
                checked={intent === r.value}
                onChange={() => setIntent(r.value)}
                className="peer sr-only"
              />
              <span
                className={clsx(
                  "grid size-11 shrink-0 place-items-center rounded-sm border border-ink/30 text-ink-soft",
                  "group-has-checked:border-forest group-has-checked:bg-accent group-has-checked:text-accent-ink",
                )}
              >
                <RouteKey intent={r.value} uid={`${uid}-${r.value}`} />
              </span>
              <span className="min-w-0 pt-0.5">
                <span className="block font-semibold leading-snug">{r.label}</span>
                <span className="mt-1 block type-body-sm leading-snug text-ink-soft">{r.hint}</span>
              </span>
            </label>
          ))}
        </div>

        {topicCtx || solutionCtx ? (
          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="sc-label">Sent with your enquiry</span>
            {topicCtx ? <ContextChip label="From" value={topicCtx} removable={enhanced} onRemove={() => setTopicCtx("")} /> : null}
            {solutionCtx ? <ContextChip label="Platform" value={solutionCtx.name} removable={enhanced} onRemove={() => setSolutionCtx(null)} /> : null}
          </div>
        ) : null}
        {topicCtx ? <input type="hidden" name="topic" value={topicCtx} /> : null}
        {solutionCtx ? <input type="hidden" name="solution" value={solutionCtx.slug} /> : null}
      </fieldset>

      {/* Details --------------------------------------------------------- */}
      <fieldset className="m-0 mt-16 min-w-0 border-0 p-0 md:mt-20">
        <legend className="p-0">
          <h2 className="sc-display text-t-2xl">Your details</h2>
        </legend>
        <p className="mt-3 text-ink-soft">Fields marked optional can be left blank.</p>

        <div className="mt-8 grid gap-x-6 gap-y-7 sm:grid-cols-2">
          <Field id="enq-name" label="Name" error={errors.name}>
            <input
              id="enq-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describedBy("name")}
              className={inputCls(Boolean(errors.name))}
            />
          </Field>
          <Field id="enq-organisation" label="Organisation" optional>
            <input
              id="enq-organisation"
              name="organisation"
              type="text"
              autoComplete="organization"
              maxLength={160}
              value={values.organisation}
              onChange={(e) => update("organisation", e.target.value)}
              className={inputCls(false)}
            />
          </Field>
          <Field id="enq-email" label="Email" error={errors.email}>
            <input
              id="enq-email"
              name="email"
              type="email"
              // Matches the server check, so the no-JS post is stopped before it leaves the browser.
              pattern="[^\s@]+@[^\s@]+\.[^\s@]{2,}"
              autoComplete="email"
              inputMode="email"
              required
              maxLength={200}
              value={values.email}
              onChange={(e) => update("email", e.target.value)}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy("email")}
              className={inputCls(Boolean(errors.email))}
            />
          </Field>
          <Field id="enq-phone" label="Phone" optional>
            <input
              id="enq-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={40}
              value={values.phone}
              onChange={(e) => update("phone", e.target.value)}
              className={inputCls(false)}
            />
          </Field>
          <Field id="enq-country" label="Country" optional>
            <input
              id="enq-country"
              name="country"
              type="text"
              autoComplete="country-name"
              list={`${uid}-countries`}
              maxLength={80}
              value={values.country}
              onChange={(e) => update("country", e.target.value)}
              className={inputCls(false)}
            />
            <datalist id={`${uid}-countries`}>
              {countries.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
        </div>

        <div className="mt-7">
          <Field id="enq-message" label="Message" error={errors.message}>
            <textarea
              id="enq-message"
              name="message"
              required
              minLength={10}
              maxLength={5000}
              rows={7}
              placeholder={placeholderFor(intent, solutionCtx?.name ?? null, demoExamples)}
              value={values.message}
              onChange={(e) => update("message", e.target.value)}
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={describedBy("message")}
              className={clsx(inputCls(Boolean(errors.message)), "min-h-44 resize-y leading-relaxed")}
            />
          </Field>
        </div>

        {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${uid}-website`}>Website</label>
          <input id={`${uid}-website`} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <div className="mt-8">
          <div className="flex items-start gap-3">
            <input
              id="enq-consent"
              name="consent"
              type="checkbox"
              required
              checked={values.consent}
              onChange={(e) => update("consent", e.target.checked)}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={describedBy("consent")}
              className="mt-0.5 size-6 shrink-0 cursor-pointer rounded-sm accent-forest"
            />
            <label htmlFor="enq-consent" className="max-w-measure cursor-pointer type-body-sm leading-snug">
              GARTS Africa may use these details to reply to my enquiry. Read the{" "}
              <Link href="/privacy" className="text-accent-text underline underline-offset-[0.2em]">
                privacy notice
              </Link>
              .
            </label>
          </div>
          {errors.consent ? <FieldError id="enq-consent-error">{errors.consent}</FieldError> : null}
        </div>
      </fieldset>

      {/* Result of a failed send: honest, with the typed text kept. ----------- */}
      {phase === "unavailable" || phase === "failed" ? (
        <div ref={resultRef} tabIndex={-1} role="alert" className="mt-12 rounded-md border border-ink/40 bg-surface p-6 shadow-e1 outline-none md:p-8">
          <h3 className="text-t-lg font-semibold">
            {phase === "unavailable" ? "Online sending is unavailable right now" : "Your enquiry could not be sent"}
          </h3>
          <p className="mt-3 max-w-measure text-ink-soft">
            {phase === "unavailable"
              ? "Your message has not been sent. Everything you typed is still in the form, so you can send it to us directly instead."
              : "Something went wrong on the way and your message has not been sent. Everything you typed is still in the form: try again, or send it to us directly."}
          </p>
          <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <li>
              <span className="sc-label block">Email</span>
              <a href={mailto} className="link-line mt-1 inline-block break-all text-t-lg font-semibold">
                {contact.email}
              </a>
              <span className="block text-t-sm text-ink-soft">Opens your email with the message filled in</span>
            </li>
            <li>
              <span className="sc-label block">Phone</span>
              <a href={`tel:${contact.phoneHref}`} className="link-line mt-1 inline-block text-t-lg font-semibold">
                {contact.phone}
              </a>
              {whatsappHref ? (
                <a href={whatsappHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-t-sm text-accent-text underline underline-offset-[0.2em]">
                  Send it on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="button" onClick={copyMessage} className="pressable inline-flex min-h-11 items-center rounded-sm border border-ink/40 px-4 text-t-sm font-semibold hover:border-ink">
              Copy your message
            </button>
            <span aria-live="polite" className="text-t-sm text-ink-soft">
              {copied ? "Copied. Paste it into an email or message." : ""}
            </span>
          </div>
        </div>
      ) : null}

      {/* Submit ---------------------------------------------------------- */}
      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-hairline pt-8">
        <button
          type="submit"
          disabled={pending}
          className="pressable inline-flex min-h-12 items-center justify-center gap-3 max-w-full text-center sm:whitespace-nowrap rounded-sm bg-forest px-7 font-semibold text-paper hover:bg-forest-2 disabled:cursor-progress disabled:opacity-80"
        >
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-paper/40 border-t-paper motion-reduce:animate-none" aria-hidden="true" />
              Sending
            </>
          ) : phase === "unavailable" || phase === "failed" ? (
            "Try sending again"
          ) : (
            "Send enquiry"
          )}
        </button>
        <p aria-live="polite" className={clsx("text-t-sm", errorCount ? "font-semibold text-status-error" : "text-ink-soft")}>
          {pending
            ? "Sending your enquiry."
            : errorCount
              ? `Please check ${errorCount === 1 ? "the highlighted field" : `the ${errorCount} highlighted fields`} above.`
              : `Route: ${intentLabel}`}
        </p>
      </div>
    </form>
  );
}

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="flex items-baseline gap-2 text-t-sm font-semibold">
        {label}
        {optional ? <span className="text-t-sm font-normal text-ink-soft">(optional)</span> : null}
      </label>
      {children}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : null}
    </div>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-t-sm font-semibold text-status-error">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 shrink-0">
        <circle cx="8" cy="8" r="7" fill="currentColor" />
        <path d="M8 4.2v4.6" stroke="var(--sc-canvas)" strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="8" cy="11.4" r="1" fill="var(--sc-canvas)" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

function ContextChip({ label, value, removable, onRemove }: { label: string; value: string; removable: boolean; onRemove: () => void }) {
  return (
    <span className="inline-flex min-h-11 max-w-full items-center rounded-sm border border-ink/30 bg-surface pl-3 text-t-sm">
      <span className="min-w-0 truncate py-2 pr-3">
        <span className="text-ink-soft">{label}: </span>
        <span className="font-semibold">{value}</span>
      </span>
      {removable ? (
        <button
          type="button"
          onClick={onRemove}
          className="pressable grid size-11 shrink-0 place-items-center border-l border-hairline text-ink-soft hover:text-ink"
          aria-label={`Remove ${label.toLowerCase()} ${value} from your enquiry`}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      ) : null}
    </span>
  );
}
