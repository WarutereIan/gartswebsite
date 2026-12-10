import Link from "next/link";
import { capabilityTitle, getCapabilities, type Sector } from "@/lib/content";
import { ContourField } from "@/components/ui/ContourField";
import { numberWord } from "@/components/sectors/data";

/**
 * Sectors against capabilities, set as a plate legend. A table on wider
 * screens; on phones each sector lists its capabilities instead, so the page
 * never scrolls sideways.
 */
export function SectorMatrix({ sectors }: { sectors: Sector[] }) {
  const capabilities = getCapabilities();
  if (!capabilities.length) return null;
  return (
    <section className="ground-sunken relative isolate overflow-hidden" aria-labelledby="matrix-title">
      <ContourField seed={29} className="absolute -left-[12%] bottom-0 -z-10 h-[70%] w-[60%] text-[color:var(--data)] opacity-[0.12]" />
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end lg:gap-16" data-sc-in>
          <h2 id="matrix-title" className="sc-display max-w-[14ch] text-t-2xl md:text-t-3xl">
            Where sectors and capabilities meet
          </h2>
          <p className="sc-body max-w-measure lg:pb-2">
            A sector is a way into the work, not a separate service. Each one draws on a different mix of the same{" "}
            {numberWord(capabilities.length)} capabilities, set out below.
          </p>
        </div>

        {/* Wider screens: the full matrix. */}
        <div className="mt-10 hidden md:mt-12 md:block" data-sc-in>
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Capabilities applied in each sector</caption>
            <thead>
              <tr className="border-b border-hairline-strong">
                <th scope="col" className="w-[30%] pb-4 align-bottom">
                  <span className="sc-label">Sector</span>
                </th>
                {capabilities.map((c) => (
                  <th key={c.slug} scope="col" className="px-2 pb-4 text-center align-bottom text-t-sm font-semibold leading-snug">
                    <Link href={`/what-we-do/${c.slug}`} className="link-line inline-block py-1.5 hover:text-accent-text">
                      {c.shortTitle}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sectors.map((s) => (
                <tr key={s.slug} className="border-b border-hairline">
                  <th scope="row" className="py-4 pr-4 text-left font-normal">
                    <Link href={`/sectors/${s.slug}`} className="font-display text-t-lg leading-tight hover:text-accent-text">
                      {s.title}
                    </Link>
                  </th>
                  {capabilities.map((c) => {
                    const on = s.capabilities.includes(c.slug);
                    return (
                      <td key={c.slug} className="px-2 py-4 text-center">
                        {on ? <Mark /> : <span aria-hidden="true" className="mx-auto block h-px w-3 bg-[color:var(--sc-hairline-strong)]" />}
                        <span className="sr-only">{on ? "Yes" : "No"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Phones: one list per sector. */}
        <ul className="mt-10 border-b border-hairline-strong md:hidden" data-sc-in data-sc-stagger="50">
          {sectors.map((s) => (
            <li key={s.slug} className="border-t border-hairline-strong py-5">
              <Link href={`/sectors/${s.slug}`} className="-my-2 inline-block py-2 font-display text-t-lg leading-tight hover:text-accent-text">
                {s.title}
              </Link>
              <p className="mt-2 type-body-sm text-ink-soft">{s.capabilities.map((c) => capabilityTitle(c)).join(" · ")}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Mark() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" className="mx-auto size-5 text-[color:var(--data)]">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="10" cy="10" r="4" fill="currentColor" />
    </svg>
  );
}
