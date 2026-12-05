import type { DirectContact } from "@/components/contact/EnquiryForm";

export type EnquiryStatus = "sent" | "invalid" | "unavailable" | "error";

export function parseStatus(v: string | undefined): EnquiryStatus | null {
  return v === "sent" || v === "invalid" || v === "unavailable" || v === "error" ? v : null;
}

const COPY: Record<EnquiryStatus, { title: string; body: string; contacts: boolean }> = {
  sent: { title: "Thank you. Your enquiry has been sent.", body: "We will reply to the email address you gave.", contacts: false },
  invalid: {
    title: "Your enquiry was not sent",
    body: "Some details were missing or not valid. Please fill in the form below and send it again.",
    contacts: false,
  },
  unavailable: {
    title: "Online sending is unavailable right now",
    body: "Your enquiry was not sent. Please email or call us instead:",
    contacts: true,
  },
  error: {
    title: "Your enquiry could not be sent",
    body: "Something went wrong on the way. Please try the form again, or email or call us instead:",
    contacts: true,
  },
};

/**
 * Server-rendered result for the no-JS path: the API redirects back to
 * /contact?status=..., and this notice is what the visitor sees first.
 */
export function StatusNotice({ status, contact }: { status: EnquiryStatus; contact: DirectContact }) {
  const c = COPY[status];
  const ok = status === "sent";
  return (
    <div
      id="enquiry-status"
      role={ok ? "status" : "alert"}
      className="mt-10 max-w-[44rem] rounded-md border border-ink/40 bg-surface p-5 shadow-e1 md:p-6"
    >
      <p className="flex items-start gap-3 text-t-lg font-semibold leading-snug">
        <span
          aria-hidden="true"
          className={ok ? "mt-1.5 size-3 shrink-0 rounded-full bg-accent ring-2 ring-forest/70" : "mt-1.5 size-3 shrink-0 rotate-45 bg-status-error"}
        />
        {c.title}
      </p>
      <p className="mt-2 pl-6 text-ink-soft">
        {c.body}
        {c.contacts ? (
          <>
            {" "}
            <a href={`mailto:${contact.email}`} className="font-semibold text-ink underline underline-offset-[0.2em]">
              {contact.email}
            </a>{" "}
            or{" "}
            <a href={`tel:${contact.phoneHref}`} className="sc-nums font-semibold whitespace-nowrap text-ink underline underline-offset-[0.2em]">
              {contact.phone}
            </a>
            .
          </>
        ) : null}
      </p>
    </div>
  );
}
