import { MediaImage } from "../../../shared/media/MediaImage";
import type { Vendor } from "../../../types/vendor";

export function VendorTrustees({ vendor }: { vendor: Vendor }) {
  const trustees = vendor.trustReviews || [];
  return (
    <section className="mt-8" aria-label="Customers who trust this vendor">
      {trustees.length ? (
        <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {trustees.map((review) => (
            <article
              className="flex min-w-0 items-center gap-3"
              key={review.id}
            >
              <MediaImage
                src={review.avatarUrl}
                kind="avatar"
                alt=""
                className="h-11 w-11 shrink-0 rounded-full object-contain"
              />
              <div className="min-w-0">
                <h2 className="truncate text-sm font-medium text-gray-900">
                  {review.reviewerName}
                </h2>
                <p className="text-xs text-gray-500">Verified buyer</p>
              </div>
              <span className="ml-auto truncate text-xs text-gray-400">
                {review.location}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-gray-200 px-6 py-12 text-sm text-gray-500">
          No verified <span className="text-[#008eff]">trustees</span> yet.
          Buyers can trust a seller after a delivered order.
        </p>
      )}
    </section>
  );
}
