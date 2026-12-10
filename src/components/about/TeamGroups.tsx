import Image from "next/image";
import { resolveImage, type TeamMember } from "@/lib/content";

const GROUPS: { key: TeamMember["group"]; title: string }[] = [
  { key: "leadership", title: "Leadership" },
  { key: "senior-consultants", title: "Senior consultants" },
  { key: "technical-specialists", title: "Technical specialists" },
  { key: "associates", title: "Associates" },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

function Profile({ m, lead }: { m: TeamMember; lead: boolean }) {
  const img = resolveImage(m.image);
  return (
    <article className={lead ? "grid gap-6 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] sm:gap-8" : "flex flex-col"}>
      <div className={`relative aspect-[4/5] overflow-hidden rounded-md bg-paper-2 ${lead ? "" : "max-w-[15rem]"}`}>
        {img ? (
          <Image src={img.src} alt={img.alt || `Portrait of ${m.name}`} fill sizes={lead ? "176px" : "240px"} className="object-cover" />
        ) : (
          <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-t-2xl text-ink-soft">
            {initials(m.name)}
          </span>
        )}
      </div>
      <div className={lead ? "" : "mt-4"}>
        <h3 className={lead ? "sc-display text-t-xl md:text-t-2xl" : "text-t-lg font-semibold leading-snug"}>{m.name}</h3>
        <p className="mt-1 text-ink-soft">{m.role}</p>
        {m.credentials?.length ? (
          <ul className="sc-label mt-3 flex flex-wrap gap-x-3 gap-y-1" aria-label={`${m.name}: credentials`}>
            {m.credentials.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        ) : null}
        {lead && m.bio ? <p className="mt-4 max-w-measure text-pretty type-body-sm">{m.bio}</p> : null}
        {m.linkedin ? (
          <a
            href={m.linkedin}
            target="_blank"
            rel="noopener"
            className="link-line mt-2 inline-flex min-h-11 items-center text-t-sm font-semibold text-accent-text"
          >
            {m.name} on LinkedIn<span aria-hidden="true">&nbsp;&#8599;</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}

/**
 * Team profiles grouped as in the content model. Renders nothing when the
 * team record is empty; the page shows the disciplines instead.
 */
export function TeamGroups({ team }: { team: TeamMember[] }) {
  const groups = GROUPS.map((g) => ({ ...g, members: team.filter((m) => m.group === g.key) })).filter((g) => g.members.length);
  if (!groups.length) return null;
  return (
    <section className="ground-paper" aria-label="Team profiles">
      <div className="mx-auto max-w-site px-gutter pb-section pt-[clamp(1.5rem,2.5vw,2.75rem)]">
        {groups.map((g) => {
          const lead = g.key === "leadership";
          return (
            <section key={g.key} aria-labelledby={`team-${g.key}`} className="mt-12 first:mt-0 md:mt-16">
              <h2 id={`team-${g.key}`} className="sc-label border-b border-hairline-strong pb-3">
                {g.title}
              </h2>
              <ul
                className={
                  lead
                    ? "mt-10 grid gap-x-[clamp(2rem,5vw,5rem)] gap-y-10 lg:grid-cols-2"
                    : "mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4"
                }
                data-sc-in
                data-sc-stagger="60"
              >
                {g.members.map((m) => (
                  <li key={m.name}>
                    <Profile m={m} lead={lead} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
