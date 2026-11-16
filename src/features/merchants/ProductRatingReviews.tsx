import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Flag, Star } from "lucide-react";
import {
  useCreateProductReviewMutation,
  useGetProductReviewViewerQuery,
  useGetProductReviewsQuery,
  useReportProductReviewMutation,
} from "../../api/auth.api";
import type { RootState } from "../../store/store";

function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span
      role="img"
      aria-label={`${value} out of 5 stars`}
      className="inline-flex"
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          className={
            n <= Math.round(value)
              ? "fill-amber-400 text-amber-400"
              : "text-gray-300"
          }
        />
      ))}
    </span>
  );
}

export function ProductRatingReviews({ productId }: { productId: string }) {
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const [limit, setLimit] = useState(10);
  const reviews = useGetProductReviewsQuery({ productId, limit });
  const viewer = useGetProductReviewViewerQuery(productId, { skip: !token });
  const [create, { isLoading: saving }] = useCreateProductReviewMutation();
  const [report, reportState] = useReportProductReviewMutation();
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const data = reviews.data;
  const reported = viewer.data?.reportedReviewIds ?? [];

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!rating || saving) return;
    setError("");
    setMessage("");
    try {
      await create({
        productId,
        rating,
        ...(comment.trim() ? { comment: comment.trim() } : {}),
      }).unwrap();
      setComment("");
      setRating(0);
      setMessage("Thanks! Your review was saved.");
    } catch {
      setError("Could not save your review. Please try again.");
    }
  }
  async function reportReview(reviewId: string) {
    setError("");
    try {
      await report({ productId, reviewId, reason: "Spam" }).unwrap();
      setMessage("Thanks, we will look into this report.");
    } catch {
      setError("Could not report this review. Please try again.");
    }
  }

  return (
    <section
      id="product-ratings"
      aria-labelledby="product-ratings-heading"
      className="mx-auto mt-12 max-w-3xl border-t border-gray-200 pt-6"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="product-ratings-heading" className="text-lg font-semibold">
          Ratings &amp; reviews
        </h2>
        {!!data?.total && (
          <span className="flex items-center gap-2 text-sm text-gray-600">
            <Stars value={data.average} />
            {data.average.toFixed(1)} ({data.total})
          </span>
        )}
      </div>

      {viewer.data?.canReview && (
        <form
          onSubmit={submit}
          className="mb-5 rounded-lg border border-gray-200 p-4"
        >
          <p className="mb-2 text-sm font-medium">
            {viewer.data.ownReviewId
              ? "Update your review"
              : "Rate this product"}
          </p>
          <div
            role="radiogroup"
            aria-label="Star rating"
            className="mb-3 flex gap-1"
            onMouseLeave={() => setHover(0)}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                className="p-1"
              >
                <Star
                  size={26}
                  className={
                    n <= (hover || rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-gray-300"
                  }
                />
              </button>
            ))}
          </div>
          <textarea
            aria-label="Written review (optional)"
            rows={3}
            maxLength={2000}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience (optional)"
            className="w-full rounded-md border border-gray-200 p-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-green-600"
          />
          <button
            type="submit"
            disabled={!rating || saving}
            className="mt-3 min-h-11 rounded-md bg-[#27AE60] px-5 font-semibold text-white disabled:opacity-40"
          >
            {saving ? "Saving…" : "Submit review"}
          </button>
        </form>
      )}
      {!token && (
        <p className="mb-4 text-sm text-gray-500">
          <Link to="/auth/login" className="font-semibold text-green-700">
            Sign in
          </Link>{" "}
          to review products you have bought.
        </p>
      )}
      {token &&
        viewer.data &&
        !viewer.data.canReview &&
        !viewer.data.isOwner && (
          <p className="mb-4 text-sm text-gray-500">
            Only buyers with a delivered order can review this product.
          </p>
        )}
      {message && (
        <p role="status" className="mb-3 text-sm text-green-700">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {reviews.isLoading && (
        <p role="status" className="py-6 text-center text-sm text-gray-500">
          Loading reviews…
        </p>
      )}
      {reviews.isError && (
        <p role="alert" className="py-4 text-sm text-red-600">
          Could not load reviews.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => void reviews.refetch()}
          >
            Retry
          </button>
        </p>
      )}
      {data && !data.items.length && (
        <p className="py-6 text-center text-sm text-gray-500">
          No reviews yet.
        </p>
      )}
      <ul className="divide-y divide-gray-100">
        {data?.items.map((review) => {
          const name =
            [review.user.firstName, review.user.lastName]
              .filter(Boolean)
              .join(" ") || "Whazz member";
          const isReported = reported.includes(review.id);
          return (
            <li key={review.id} className="py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <Stars value={review.rating} />
                  <strong>{name}</strong>
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-gray-400"
                  >
                    {new Date(review.createdAt).toLocaleDateString()}
                  </time>
                </div>
                {token &&
                  viewer.data &&
                  viewer.data.ownReviewId !== review.id && (
                    <button
                      type="button"
                      disabled={isReported || reportState.isLoading}
                      onClick={() => void reportReview(review.id)}
                      aria-label={`Report review by ${name} as spam`}
                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 disabled:opacity-50"
                    >
                      <Flag size={13} />{" "}
                      {isReported ? "Reported" : "Report spam"}
                    </button>
                  )}
              </div>
              {review.comment && (
                <p className="mt-2 text-sm text-gray-800">{review.comment}</p>
              )}
            </li>
          );
        })}
      </ul>
      {data?.hasMore && (
        <button
          type="button"
          className="mx-auto block py-3 text-sm font-semibold text-gray-500"
          onClick={() => setLimit((l) => l + 10)}
        >
          View more reviews
        </button>
      )}
    </section>
  );
}
