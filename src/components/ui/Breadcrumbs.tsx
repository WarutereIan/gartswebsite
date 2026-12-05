import Link from "next/link";
import clsx from "clsx";
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/JsonLd";

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-t-sm text-ink-soft">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {all.map((it, i) => {
            const last = i === all.length - 1;
            return (
              <li key={it.path} className={clsx("flex items-center gap-2", last && "min-w-0 max-w-full")}>
                {last ? (
                  // On small screens the current page takes one line; the h1 below gives the full title.
                  <span aria-current="page" className="block min-w-0 truncate text-ink md:whitespace-normal">
                    {it.name}
                  </span>
                ) : (
                  <Link href={it.path} className="link-line inline-flex min-h-6 items-center hover:text-ink">
                    {it.name}
                  </Link>
                )}
                {!last ? <span aria-hidden="true">/</span> : null}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}
