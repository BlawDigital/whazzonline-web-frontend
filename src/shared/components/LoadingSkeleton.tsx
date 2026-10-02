type Variant = "cards" | "details" | "list" | "profile" | "inline";

export function LoadingSkeleton({
  variant = "list",
  count = 4,
  label = "Loading content",
  className = "",
}: {
  variant?: Variant;
  count?: number;
  label?: string;
  className?: string;
}) {
  const block = "animate-pulse rounded-xl bg-gray-100";
  return (
    <div role="status" aria-label={label} className={className}>
      <span className="sr-only">{label}…</span>
      {variant === "inline" ? (
        <span className="inline-flex items-center gap-2">
          <span className={`${block} h-4 w-4 rounded-full`} />
          <span className={`${block} h-3 w-20`} />
        </span>
      ) : null}
      {variant === "details" ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className={`${block} aspect-square min-h-48`} />
          <div className="space-y-5 py-3">
            <div className={`${block} h-8 w-2/3`} />
            <div className={`${block} h-4 w-1/2`} />
            <div className={`${block} h-5 w-1/3`} />
            <div className={`${block} h-11 w-full`} />
          </div>
        </div>
      ) : null}
      {variant === "profile" ? (
        <>
          <div className="flex items-center gap-5 rounded-2xl bg-gray-50 p-6">
            <div className={`${block} h-20 w-20 rounded-full`} />
            <div className="flex-1 space-y-3">
              <div className={`${block} h-6 w-1/3`} />
              <div className={`${block} h-4 w-1/4`} />
            </div>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className={`${block} h-64`} />
            <div className={`${block} h-64`} />
          </div>
        </>
      ) : null}
      {variant === "cards" ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className="rounded-xl border border-gray-100 p-3">
              <div className={`${block} aspect-square`} />
              <div className={`${block} mt-3 h-4 w-3/4`} />
              <div className={`${block} mt-2 h-3 w-1/2`} />
            </div>
          ))}
        </div>
      ) : null}
      {variant === "list" ? (
        <div className="overflow-hidden rounded-xl border border-gray-100">
          {Array.from({ length: count }, (_, i) => (
            <div
              key={i}
              className="flex items-center gap-4 border-b border-gray-100 p-4 last:border-0"
            >
              <div className={`${block} h-11 w-11 shrink-0 rounded-full`} />
              <div className="flex-1 space-y-2">
                <div className={`${block} h-4 w-2/3`} />
                <div className={`${block} h-3 w-1/3`} />
              </div>
              <div className={`${block} h-4 w-20`} />
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
