import Link from "next/link";
import type { Capability, Solution } from "@/lib/content";
import { ContourField } from "@/components/ui/ContourField";
import { darkHairlines } from "@/components/capabilities/darkHairlines";

/**
 * The connected delivery architecture, drawn as real markup: an ordered list
 * of three stages (capabilities, ways of engaging, result). The connectors are
 * decorative SVG between the stage columns; the list order and the visually
 * hidden caption carry the meaning for assistive tech.
 *
 * Geometry: on large screens each stage is a subgrid row pair (label, body), so
 * every body has the same height. Five equal capability rows put their centres
 * at 10/30/50/70/90% of that height, two engagement rows at 25/75%, and the
 * result sits at 50%. The SVGs use a 0..100 viewBox stretched to the gap.
 */

const CAP_Y = [10, 30, 50, 70, 90];
const ENGAGE_Y = [25, 75];

function curve(x0: number, y0: number, x1: number, y1: number) {
  const mx = (x0 + x1) / 2;
  return `M${x0} ${y0} C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
}

function Connector({ from, to }: { from: number[]; to: number[] }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute right-full top-0 hidden h-full w-[var(--cd-gap)] text-[color:var(--data)] lg:block"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      {from.flatMap((y0) =>
        to.map((y1) => (
          <path
            key={`${y0}-${y1}`}
            d={curve(0, y0, 100, y1)}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.25}
            vectorEffect="non-scaling-stroke"
            opacity={0.7}
          />
        )),
      )}
    </svg>
  );
}

/** Vertical joint between stages on small screens. */
function StackJoint() {
  return (
    <span aria-hidden="true" className="mb-6 ml-[0.3rem] block h-10 w-px bg-[color:var(--data)] opacity-80 lg:hidden" />
  );
}

function Port({ side }: { side: "left" | "right" }) {
  return (
    <span
      aria-hidden="true"
      className={
        "absolute top-1/2 hidden size-2.5 -translate-y-1/2 rounded-full border border-[color:var(--data)] bg-[color:var(--sc-canvas)] lg:block " +
        (side === "right" ? "right-0 translate-x-1/2" : "left-0 -translate-x-1/2")
      }
    />
  );
}

export function ConnectedDelivery({ capabilities, products }: { capabilities: Capability[]; products: Solution[] }) {
  return (
    <section className="ground-midnight relative isolate overflow-hidden" style={darkHairlines} aria-labelledby="connected-delivery-title">
      <ContourField seed={21} className="absolute -left-[20%] bottom-0 -z-10 h-[70%] w-[80%] text-[color:var(--data)] opacity-[0.12]" />
      <div className="mx-auto max-w-site px-gutter py-section">
        <div data-sc-in>
          <h2 id="connected-delivery-title" className="sc-display max-w-[20ch] text-t-2xl md:text-t-3xl">
            Five capabilities, two ways in, <em>one result.</em>
          </h2>
          <p className="sc-body mt-6 max-w-[58ch] text-t-base">
            Each capability can be commissioned on its own, and they are built to work together. Whether you engage us
            for a consulting assignment or through one of our digital products, the work is held to the same outcome.
          </p>
        </div>

        <figure className="mt-14 md:mt-20" aria-labelledby="connected-delivery-caption">
          <figcaption id="connected-delivery-caption" className="sr-only">
            Connected delivery: five capabilities ({capabilities.map((c) => c.title).join(", ")}) feed two ways of
            engaging GARTS, consulting engagements and digital products. Both resolve into better decisions, better
            systems and measurable impact.
          </figcaption>

          <ol
            className="grid [--cd-gap:clamp(3.5rem,7vw,7.5rem)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,0.8fr)] lg:grid-rows-[auto_1fr] lg:gap-x-[var(--cd-gap)]"
            data-sc-in
            data-sc-stagger="90"
          >
            {/* Stage 1: capabilities */}
            <li className="lg:row-span-2 lg:grid lg:grid-rows-subgrid">
              <h3 className="sc-label pb-4">Five capabilities</h3>
              <ul className="grid border-t border-hairline-strong lg:grid-rows-5">
                {capabilities.map((c) => (
                  <li key={c.slug} className="relative flex items-center border-b border-hairline">
                    <Link
                      href={`/what-we-do/${c.slug}`}
                      className="group flex min-h-14 w-full items-center justify-between gap-4 py-4 pr-6"
                    >
                      <span className="font-serif text-t-lg leading-tight group-hover:text-accent-text">{c.title}</span>
                      <span className="sc-label shrink-0 sc-nums">{c.services.length} services</span>
                    </Link>
                    <Port side="right" />
                  </li>
                ))}
              </ul>
            </li>

            {/* Stage 2: ways of engaging */}
            <li className="mt-6 lg:row-span-2 lg:mt-0 lg:grid lg:grid-rows-subgrid">
              <StackJoint />
              <h3 className="sc-label pb-4">Two ways of engaging GARTS</h3>
              <div className="relative">
                <Connector from={CAP_Y} to={ENGAGE_Y} />
                <ul className="grid h-full gap-4 lg:grid-rows-2">
                  <li className="relative flex flex-col justify-center rounded-md border border-hairline-strong bg-surface p-6 shadow-e1">
                    <Port side="left" />
                    <Port side="right" />
                    <p className="font-serif text-t-xl leading-tight">Consulting engagements</p>
                    <p className="mt-2 text-sm text-ink-soft">Projects, research, implementation and advisory.</p>
                  </li>
                  <li className="relative flex flex-col justify-center rounded-md border border-hairline-strong bg-surface p-6 shadow-e1">
                    <Port side="left" />
                    <Port side="right" />
                    <p className="font-serif text-t-xl leading-tight">Digital products</p>
                    <p className="mt-2 text-sm text-ink-soft">
                      {products.map((p, i) => (
                        <span key={p.slug}>
                          <Link href={`/solutions/${p.slug}`} className="link-line text-ink hover:text-accent-text">
                            {p.name}
                          </Link>
                          {i < products.length - 1 ? ", " : " "}
                        </span>
                      ))}
                      <span className="whitespace-nowrap">
                        and{" "}
                        <Link href="/solutions" className="link-line text-ink hover:text-accent-text">
                          more
                        </Link>
                        .
                      </span>
                    </p>
                  </li>
                </ul>
              </div>
            </li>

            {/* Stage 3: the result */}
            <li className="mt-6 lg:row-span-2 lg:mt-0 lg:grid lg:grid-rows-subgrid">
              <StackJoint />
              <h3 className="sc-label pb-4">One result</h3>
              <div className="relative flex items-center">
                <Connector from={ENGAGE_Y} to={[50]} />
                <p className="relative w-full py-2 font-serif text-t-2xl leading-[1.04] lg:pl-8 lg:text-[clamp(1.6rem,2.35vw,2.6rem)]">
                  <Port side="left" />
                  <span className="block">Better decisions.</span>
                  <span className="block">Better systems.</span>
                  <span className="block text-accent-text">Measurable impact.</span>
                </p>
              </div>
            </li>
          </ol>
        </figure>
      </div>
    </section>
  );
}
