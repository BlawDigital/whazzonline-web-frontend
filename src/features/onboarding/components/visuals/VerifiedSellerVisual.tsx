import { BadgeCheck, X } from "lucide-react";

const sellers = [
  {
    name: "Golden Styles",
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Map Creative",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=700&q=80",
  },
  {
    name: "Kevia",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=80",
  },
];

export function VerifiedSellerVisual() {
  return (
    <div className="relative mx-auto flex h-[420px] w-full max-w-[340px] items-center justify-center rounded-[36px] bg-surface-subtle px-10">
      <div className="w-full space-y-3 rounded-[18px] bg-white p-3 shadow-soft">
        {sellers.map((seller, index) => (
          <article
            className="overflow-hidden rounded-[10px] bg-white"
            key={seller.name}
          >
            {index < 2 ? (
              <img
                alt=""
                className="h-[66px] w-full object-cover"
                src={seller.image}
              />
            ) : null}
            <div className="px-1 py-2">
              <p className="flex items-center gap-1 text-[9px] font-medium text-ink">
                {seller.name}{" "}
                <BadgeCheck className="h-3 w-3 fill-blue-500 text-white" />
              </p>
              <p className="mt-0.5 text-[6px] text-ink-muted">
                Street-ready fits for everyday Lagos.
              </p>
              <p className="mt-0.5 text-[6px] text-ink-subtle">
                Fashion · Apparel · Yaba, Lagos
              </p>
            </div>
          </article>
        ))}
      </div>
      <span className="absolute bottom-9 left-12 grid h-14 w-14 place-items-center rounded-full bg-white shadow-card">
        <X className="h-7 w-7 text-ink" strokeWidth={3} />
      </span>
    </div>
  );
}
