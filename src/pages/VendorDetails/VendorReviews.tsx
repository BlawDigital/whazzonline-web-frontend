import { apiFetch } from "../../core/api/apiFetch";
import { API_BASE_URL } from "../../core/api/config";
import { Check, Search, ShieldCheck } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useGetCartQuery } from "../../api/commerce.api";
import { useAppSelector } from "../../app/hooks";
import { MediaImage } from "../../shared/media/MediaImage";
import type { Vendor, VendorTrustReview } from "../../types/vendor";
const apiBase = API_BASE_URL;
export default function VendorReviews({ vendor }: { vendor: Vendor }) {
  const navigate = useNavigate();
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data: cart } = useGetCartQuery(undefined, { skip: !token });
  const [reviews, setReviews] = useState<VendorTrustReview[]>(
    vendor.trustReviews || [],
  );
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("Most Recent");
  const [showAll, setShowAll] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [rating, setRating] = useState(5);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submittedCount, setSubmittedCount] = useState(0);
  const eligibleOrders =
    cart?.completedOrders.filter((order) =>
      order.items.some((item) => item.vendorId === vendor.id),
    ) || [];
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const result = reviews.filter(
      (review) =>
        !query ||
        `${review.reviewerName} ${review.reason}`.toLowerCase().includes(query),
    );
    return sort === "Oldest" ? [...result].reverse() : result;
  }, [reviews, search, sort]);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!token) {
      navigate("/auth/login");
      return;
    }
    if (!orderId) {
      setError("Select a delivered order from this store.");
      return;
    }
    if (reason.trim().length < 10) {
      setError("Write at least 10 characters about your experience.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const response = await apiFetch(`${apiBase}/buyer/trust-reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderId,
          vendorId: vendor.id,
          reason: reason.trim(),
          rating,
        }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Could not submit your review.");
      setReviews((current) => [
        {
          id: result.id,
          reviewerName: "You",
          location: "",
          reason: result.reason,
          createdAt: result.createdAt,
        },
        ...current,
      ]);
      setSubmittedCount((count) => count + 1);
      setReason("");
      setOrderId("");
      setSubmitted(true);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We could not submit your review. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <section className="mt-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-stretch">
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl bg-[#f7f7f7] px-10 text-center sm:w-72">
          <ShieldCheck className="h-9 w-9 text-[#27AE60]" />
          <strong className="mt-2 text-5xl text-gray-900">
            {(vendor.trustCount + submittedCount).toLocaleString()}
          </strong>
          <span className="mt-2 text-sm text-gray-500">
            Verified trust reviews
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-3 text-sm text-gray-600">
          <h2 className="text-xl font-semibold text-gray-900">
            What buyers say
          </h2>
          <p>Reviews and ratings come from buyers after a delivered order.</p>
        </div>
      </div>
      <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-md">
          <span className="sr-only">Search reviews</span>
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            className="h-11 w-full rounded-full border border-gray-200 bg-[#fafafa] pl-11 pr-4 text-sm text-gray-900 outline-none focus:border-[#27AE60]"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search review..."
            type="search"
          />
        </label>
        <select
          className="h-11 rounded-full border border-gray-200 bg-white px-4 text-sm text-gray-700"
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          aria-label="Sort reviews"
        >
          <option>Most Recent</option>
          <option>Oldest</option>
        </select>
      </div>
      <div className="mt-6 space-y-4">
        {filtered.slice(0, showAll ? undefined : 4).map((review) => (
          <article
            key={review.id}
            className="rounded-xl border border-gray-200 p-5 sm:p-6"
          >
            <div className="flex items-center gap-3">
              <MediaImage
                src={review.avatarUrl}
                kind="avatar"
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  {review.reviewerName}
                </h3>
                <p className="text-xs text-gray-400">
                  {new Date(review.createdAt).toLocaleDateString()} · Verified
                  buyer
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-7 text-gray-600">
              {review.reason}
            </p>
          </article>
        ))}
        {!filtered.length ? (
          <p className="rounded-xl border border-gray-200 p-8 text-sm text-gray-500">
            {search ? "No reviews match your search." : "No trust reviews yet."}
          </p>
        ) : null}
      </div>
      {filtered.length > 4 ? (
        <button
          type="button"
          className="mx-auto mt-8 block rounded-full border border-gray-200 px-7 py-2.5 text-sm"
          onClick={() => setShowAll((value) => !value)}
        >
          {showAll ? "Show fewer reviews" : "View more reviews"}
        </button>
      ) : null}
      <div className="mt-12">
        <h2 className="text-xl font-semibold text-gray-900">Add your review</h2>
        <p className="mt-1 text-sm text-gray-500">
          Share why you trust this seller after a delivered order.
        </p>
        {!token ? (
          <button
            type="button"
            className="mt-5 rounded-full bg-[#27AE60] px-6 py-2.5 text-sm font-medium text-white"
            onClick={() =>
              navigate("/auth/login", {
                state: { from: { pathname: `/vendors/${vendor.id}` } },
              })
            }
          >
            Sign in to review
          </button>
        ) : eligibleOrders.length ? (
          <form onSubmit={submit} className="mt-6 space-y-5">
            <label className="block text-sm font-medium text-gray-800">
              Delivered order*
              <select
                required
                className="mt-2 block h-12 w-full rounded-lg border border-gray-300 bg-white px-4 font-normal"
                value={orderId}
                onChange={(event) => setOrderId(event.target.value)}
              >
                <option value="">Select an order</option>
                {eligibleOrders.map((order) => (
                  <option key={order.id} value={order.id}>
                    Order {order.id.slice(0, 8)} · {order.items.length} item(s)
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-800">
              Rating
              <select
                aria-label="Rating"
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
                className="ml-3 rounded border border-gray-300 p-2"
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} stars
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-800">
              Your review*
              <textarea
                required
                minLength={10}
                maxLength={500}
                rows={5}
                className="mt-2 block w-full rounded-lg border border-gray-300 p-4 font-normal"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Tell other buyers about your experience with this seller"
              />
            </label>
            {error ? (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            ) : null}
            <button
              disabled={submitting}
              type="submit"
              className="rounded-full bg-[#27AE60] px-8 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit"}
            </button>
          </form>
        ) : (
          <p className="mt-5 rounded-xl bg-[#f7f7f7] p-5 text-sm text-gray-600">
            A delivered order from {vendor.name} is required before you can
            leave a verified review.
          </p>
        )}
      </div>
      {submitted ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Review submitted"
            className="max-h-[calc(100dvh-32px)] w-full max-w-sm overflow-auto rounded-xl bg-white p-7 text-center shadow-xl"
          >
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#27AE60] text-white">
              <Check size={34} />
            </span>
            <h3 className="mt-4 text-lg font-semibold">Review submitted</h3>
            <p className="mt-2 text-sm text-gray-500">
              Your review has been added to this store.
            </p>
            <button
              type="button"
              className="mt-5 rounded-full bg-[#27AE60] px-7 py-2 text-white"
              onClick={() => setSubmitted(false)}
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
