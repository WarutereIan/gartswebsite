import { getCountryFootprint, getOrganisation, getProjects, getSectors, getSolutions } from "@/lib/content";

/**
 * The figures band on the logo blue (the brand ground), between the navy hero and the paper intro. Every number is counted from the
 * content files at build time, except the clients figure, which is GARTS's own
 * published figure and says so in the line beneath. No founding year is on
 * record, so there is no years-of-practice figure.
 */
export function StatsBand() {
  const org = getOrganisation();
  const clients = org.stats.find((s) => s.label.toLowerCase() === "clients");

  const figures: { value: string; label: string }[] = [
    { value: String(getProjects().length), label: "Projects on record" },
    ...(clients ? [{ value: clients.value, label: "Clients" }] : []),
    { value: String(getCountryFootprint().length), label: "Countries in the project record" },
    { value: String(getSectors().length), label: "Sectors" },
    { value: String(getSolutions().length), label: "Digital solutions" },
  ];

  return (
    <section aria-label="GARTS Africa in figures" className="home-stats ground-brand">
      <div className="mx-auto max-w-site px-gutter py-[clamp(2.75rem,5vw,4rem)]">
        <dl className="home-stats__grid grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-5">
          {figures.map((f) => (
            <div key={f.label} className="flex flex-col-reverse items-center text-center">
              <dt className="mt-2 max-w-[18ch] text-t-sm font-semibold leading-snug">{f.label}</dt>
              <dd className="sc-nums font-display text-[clamp(2.4rem,1.8rem+2vw,3.5rem)] leading-none">{f.value}</dd>
            </div>
          ))}
        </dl>
        {clients ? (
          <p className="mx-auto mt-9 max-w-measure text-center type-label">
            {clients.value} clients is GARTS&rsquo;s published figure. The other numbers are counted from the projects and platforms documented on
            this site.
          </p>
        ) : null}
      </div>
    </section>
  );
}
