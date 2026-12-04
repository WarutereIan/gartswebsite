import clsx from "clsx";

/** Label/value facts as a real definition list, set like a map legend. */
export function FactList({ items, className, columns = 1 }: { items: { label: string; value: React.ReactNode }[]; className?: string; columns?: 1 | 2 | 3 }) {
  const visible = items.filter((i) => i.value !== null && i.value !== undefined && i.value !== "");
  if (!visible.length) return null;
  return (
    <dl className={clsx("grid gap-x-8", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-3", className)}>
      {visible.map((i) => (
        <div key={i.label} className="border-t border-hairline py-3">
          <dt className="sc-label">{i.label}</dt>
          <dd className="mt-1 font-medium">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}
