import Image from "next/image";
import Link from "next/link";
import type { ClientLogo } from "@/components/about/data";

function Plate({ logo }: { logo: ClientLogo }) {
  const img = (
    <Image
      src={logo.img.src}
      alt={logo.name}
      width={logo.img.width}
      height={logo.img.height}
      sizes="180px"
      className="h-auto max-h-[4.25rem] w-auto max-w-[84%] object-contain"
    />
  );
  const cls = "relative grid h-20 place-items-center rounded-sm border border-hairline bg-white sm:h-24";
  if (!logo.project) return <div className={cls}>{img}</div>;
  return (
    <Link
      href={`/work/${logo.project.slug}`}
      className={`${cls} pressable transition-transform duration-200 ease-out-expo hover:-translate-y-0.5 hover:border-hairline-strong`}
    >
      {img}
      <span className="sr-only">: {logo.project.title}</span>
      <span aria-hidden="true" className="absolute right-2 top-1 text-t-sm text-accent-text">
        &#8599;
      </span>
    </Link>
  );
}

/** The role as recorded ("implementing partner"), as a sentence-case caption. */
const roleLabel = (role?: string | null) => (role ? role.charAt(0).toUpperCase() + role.slice(1) : null);

function Wall({ logos, showRoles }: { logos: ClientLogo[]; showRoles: boolean }) {
  return (
    <ul
      className={`mt-6 grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] sm:gap-3 ${showRoles ? "gap-y-4 sm:gap-y-5" : ""}`}
      data-sc-in
      data-sc-stagger="30"
    >
      {logos.map((l) => (
        <li key={l.name}>
          <Plate logo={l} />
          {showRoles && roleLabel(l.role) ? <p className="mt-1.5 text-center type-label text-ink-soft">{roleLabel(l.role)}</p> : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * Clients and partners as a contact sheet of logo plates, on white because
 * most source files carry their own white ground. The organisations named on
 * a project documented on this site come first and link to that project; the
 * rest of the partner record follows. With showRoles (the homepage), each
 * logo is captioned with its role as recorded in organisation.json (client,
 * funder, implementing partner, partner); logos with no recorded role have
 * no caption.
 */
export function ClientWall({ logos, showRoles = false, id }: { logos: ClientLogo[]; showRoles?: boolean; id?: string }) {
  if (!logos.length) return null;
  const onRecord = logos.filter((l) => l.project);
  const others = logos.filter((l) => !l.project);
  return (
    <section id={id} className="ground-sunken" aria-labelledby="clients-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
          <h2 id="clients-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl" data-sc-in>
            Clients and partners
          </h2>
          <p className="max-w-measure text-ink-soft" data-sc-in>
            Organisations GARTS has worked for and alongside, as clients, funders and implementing partners. Where a project on this site names one, its logo links to that project.
          </p>
        </div>
        {onRecord.length ? (
          <div className="mt-10 md:mt-12">
            <h3 className="sc-label">Named on projects documented on this site</h3>
            <Wall logos={onRecord} showRoles={showRoles} />
          </div>
        ) : null}
        {others.length ? (
          <div className="mt-10">
            <h3 className="sc-label">Also in the GARTS partner record</h3>
            <Wall logos={others} showRoles={showRoles} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
