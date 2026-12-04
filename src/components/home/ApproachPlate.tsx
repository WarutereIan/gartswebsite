import Link from "next/link";

/**
 * Approach: five stages on one line that draws itself from the act's --sc-p
 * during a short pin (desktop). Below 860px the stages stack and the line runs
 * vertically, fully drawn. The stage text never depends on the line: only the
 * stroke and the node fills are driven by scroll.
 */
const STAGES = [
  { title: "Understand", body: "Start from the decision to be made, the people it affects and what is already known." },
  { title: "Investigate", body: "Gather evidence in the field and from data, maps and existing systems." },
  { title: "Design", body: "Shape the study, system or platform around what the evidence shows." },
  { title: "Implement", body: "Deliver and deploy it with the client team, and support it in use." },
  { title: "Learn and improve", body: "Measure what changed and feed the lessons into the next decision." },
];

export function ApproachPlate() {
  return (
    <section
      id="approach"
      data-ground="sunken"
      aria-labelledby="approach-title"
      className="atlas-approach ground-sunken relative"
      data-sc-act="pin"
      data-sc-span="1.9"
    >
      <div data-sc-stage className="atlas-approach__stage">
        <div className="atlas-wrap flex h-full flex-col justify-center py-[clamp(4.5rem,9vw,8rem)] min-[861px]:pt-[calc(var(--header-h)+2rem)]">
          <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
            <h2 id="approach-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl">
              How an engagement runs
            </h2>
            <div>
              <p className="max-w-[44ch] text-ink-soft">
                Research, data systems, maps and software follow the same five stages, from the first question to what is learned afterwards.
              </p>
              <Link href="/about/approach" className="link-line mt-5 inline-flex min-h-11 items-center text-sm font-semibold text-accent-text">
                Our approach in detail<span aria-hidden="true">&nbsp;&rarr;</span>
              </Link>
            </div>
          </div>

          <div className="atlas-approach__track relative mt-14 md:mt-20">
            {/* Horizontal line (wide screens). pathLength=1 lets CSS draw it from --sc-p. */}
            <svg className="atlas-approach__line" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
              <path d="M10 12 H990" pathLength={1} className="atlas-approach__base" />
              <path d="M10 12 H990" pathLength={1} className="atlas-approach__draw" />
            </svg>
            <ol className="atlas-approach__stages">
              {STAGES.map((s, i) => (
                <li key={s.title} className="atlas-approach__stage-item" style={{ "--at": (i / (STAGES.length - 1)).toFixed(3) } as React.CSSProperties}>
                  <span aria-hidden="true" className="atlas-approach__node" />
                  <h3 className="font-serif text-t-xl leading-[1.05]">{s.title}</h3>
                  <p className="mt-3 max-w-[26ch] text-[0.95rem] leading-snug text-ink-soft">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
