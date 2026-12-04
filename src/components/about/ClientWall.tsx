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
      <span aria-hidden="true" className="absolute right-2 top-1 text-sm text-amber-deep">
        &#8599;
      </span>
    </Link>
  );
}

function Wall({ logos }: { logos: ClientLogo[] }) {
  return (
    <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] sm:gap-3" data-sc-in data-sc-stagger="30">
      {logos.map((l) => (
        <li key={l.name}>
          <Plate logo={l} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Clients and partners as a contact sheet of logo plates, on white because
 * most source files carry their own white ground. The organisations named on
 * a project documented on this site come first and link to that project; the
 * rest of the partner record follows.
 */
export function ClientWall({ logos }: { logos: ClientLogo[] }) {
  if (!logos.length) return null;
  const onRecord = logos.filter((l) => l.project);
  const others = logos.filter((l) => !l.project);
  return (
    <section className="ground-sunken" aria-labelledby="clients-title">
      <div className="mx-auto max-w-site px-gutter py-section">
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end">
          <h2 id="clients-title" className="sc-display max-w-[16ch] text-t-2xl md:text-t-3xl" data-sc-in>
            Clients and partners
          </h2>
          <p className="max-w-[56ch] text-ink-soft" data-sc-in>
            The organisations in the GARTS client and partner record: clients, funders and implementing partners. Where a project on this site names one, its logo links to that project.
          </p>
        </div>
        {onRecord.length ? (
          <div className="mt-12 md:mt-16">
            <h3 className="sc-label">Named on projects documented on this site</h3>
            <Wall logos={onRecord} />
          </div>
        ) : null}
        {others.length ? (
          <div className="mt-12">
            <h3 className="sc-label">Also in the GARTS partner record</h3>
            <Wall logos={others} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
