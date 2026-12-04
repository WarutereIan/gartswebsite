import type { Metadata } from "next";
import { og } from "@/lib/seo";
import Link from "next/link";
import { getOrganisation } from "@/lib/content";
import { SITE } from "@/lib/site";
import { PageHero } from "@/components/ui/PageHero";

const PATH = "/privacy";
const TITLE = "Privacy notice";
const DESCRIPTION =
  "How GARTS Africa handles details sent through the enquiry form: what is collected, why, who receives it, how long it is kept and how to contact us.";

/** The date this notice was last changed. Update it with every edit. */
const UPDATED = "2026-12-04";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: og({ title: `${TITLE}: GARTS Africa enquiry form`, description: DESCRIPTION, url: PATH }),
};

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const SECTIONS = [
  { id: "who", title: "Who we are" },
  { id: "what", title: "What we collect" },
  { id: "why", title: "Why we use it" },
  { id: "where", title: "Who receives it" },
  { id: "how-long", title: "How long we keep it" },
  { id: "rights", title: "Your choices and rights" },
  { id: "contact", title: "Contact us" },
] as const;

export default function PrivacyPage() {
  const org = getOrganisation();
  const email = org.contact.email;
  const mail = (
    <a href={`mailto:${email}`} className="font-semibold">
      {email}
    </a>
  );

  return (
    <>
      <PageHero
        crumbs={[{ name: TITLE, path: PATH }]}
        title={TITLE}
        lede="How we handle the details you send us through the enquiry form, in plain terms."
        seed={31}
      />

      <section className="ground-paper" aria-label="Privacy notice">
        <div className="mx-auto grid max-w-site gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-10 px-gutter pb-section pt-[clamp(2.5rem,5vw,5rem)] lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <aside className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)] lg:self-start">
            <p className="sc-label">
              Last updated <time dateTime={UPDATED}>{fmtDate(UPDATED)}</time>
            </p>
            <nav aria-label="On this page" className="mt-6 hidden lg:block">
              <ol className="border-b border-hairline text-[0.95rem]">
                {SECTIONS.map((s) => (
                  <li key={s.id} className="border-t border-hairline">
                    <a href={`#${s.id}`} className="flex min-h-11 items-center py-1 hover:text-accent-text">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="prose-garts [&_h2]:scroll-mt-[calc(var(--header-h)+1.5rem)] [&_h2:first-child]:mt-0">
            <h2 id="who">Who we are</h2>
            <p>
              This website belongs to {SITE.name} ({SITE.expansion}), based in Nairobi, Kenya. When you send us an enquiry, we decide how
              the details are used, and we are responsible for looking after them.
            </p>
            <p>
              Postal address: {org.contact.postal}. Email: {mail}.
            </p>

            <h2 id="what">What we collect</h2>
            <p>
              Only what you type into the <Link href="/contact">enquiry form</Link>, plus the route you chose:
            </p>
            <ul>
              <li>your name, email address and message (required);</li>
              <li>your organisation, phone number and country (optional);</li>
              <li>the type of enquiry you selected, such as a project, a demo or a role;</li>
              <li>where relevant, the page or platform you came from, so we know what you were reading;</li>
              <li>your confirmation that we may use these details to reply to you, and the time the enquiry was received.</li>
            </ul>
            <p>
              The form also contains a hidden field that people never see. It exists to catch automated spam and should always be empty. The
              form does not use cookies or tracking.
            </p>
            <p>
              Like most websites, the service that hosts this site may keep short-lived technical logs (for example IP address and browser type)
              to keep it secure and working.
            </p>

            <h2 id="why">Why we use it</h2>
            <p>
              To read your enquiry, reply to it and, if you ask us to, follow it up: for example by preparing a proposal, arranging a demo or
              considering you for a role. We rely on the consent you give when you tick the box on the form.
            </p>
            <p>We do not add you to a mailing list, sell your details or use them for advertising.</p>

            <h2 id="where">Who receives it</h2>
            <p>
              Your enquiry goes to the GARTS team. To get it there, the website passes it to the email delivery service or enquiry management
              tool we use, which handles it only to deliver it to us. We do not share it with anyone else unless you ask us to (for example
              when an enquiry involves a partner) or the law requires it.
            </p>

            <h2 id="how-long">How long we keep it</h2>
            <p>
              We keep an enquiry for as long as we need it to reply and to manage any work or application that follows from it. When it is no
              longer needed, we delete it. You can ask us to delete it sooner at any time.
            </p>

            <h2 id="rights">Your choices and rights</h2>
            <p>Sending an enquiry is up to you. Under Kenya&rsquo;s Data Protection Act, 2019, you can ask us to:</p>
            <ul>
              <li>tell you what we hold about you and give you a copy;</li>
              <li>correct anything that is wrong;</li>
              <li>delete your details;</li>
              <li>stop using them, by withdrawing your consent.</li>
            </ul>
            <p>
              If you are unhappy with how we have handled your details, please tell us first. You can also complain to the Office of the Data
              Protection Commissioner in Kenya.
            </p>

            <h2 id="contact">Contact us</h2>
            <p>
              For any question about this notice or your details, email {mail} or write to {org.contact.postal}. We will reply as soon as we
              can.
            </p>
            <p>
              If we change how we handle enquiries, we will update this page and the date at the top.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
