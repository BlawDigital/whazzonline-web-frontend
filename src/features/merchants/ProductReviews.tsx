import { useEffect, useState, type FormEvent } from "react";
import {
  ImagePlus,
  Search,
  Star,
  StarHalf,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { MediaImage } from "../../shared/media/MediaImage";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { sellerRequest } from "../seller/api/sellerApi";
type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  mediaUrl?: string | null;
  mediaType?: string | null;
  user: { firstName?: string; lastName?: string; avatarUrl?: string };
  helpfulCount: number;
  notHelpfulCount: number;
};
type Reviews = {
  average: number;
  total: number;
  filteredTotal: number;
  distribution: Record<string, number>;
  hasMore: boolean;
  items: Review[];
};
type Viewer = {
  isOwner: boolean;
  canReview: boolean;
  ownReviewId: string | null;
  votes: Record<string, boolean>;
};
function age(date: string) {
  const days = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(date)) / 86400000),
  );
  return days < 1
    ? "Today"
    : days < 7
      ? `${days} day${days === 1 ? "" : "s"} ago`
      : days < 30
        ? `${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`
        : new Date(date).toLocaleDateString("en-GB");
}
function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span
      className="inline-flex gap-0.5 text-[#ff8b22]"
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className="relative">
          <Star
            aria-hidden
            size={size}
            strokeWidth={1.5}
            fill={star <= rating ? "currentColor" : "none"}
          />
          {rating > star - 1 && rating < star && (
            <StarHalf
              aria-hidden
              size={size}
              strokeWidth={1.5}
              fill="currentColor"
              className="absolute inset-0"
            />
          )}
        </span>
      ))}
    </span>
  );
}
export function ProductReviews({
  productId,
  allowReview = true,
}: {
  productId: string;
  allowReview?: boolean;
}) {
  const token = useAppSelector((state) => state.auth.accessToken) || "";
  const navigate = useNavigate();
  const [data, setData] = useState<Reviews>(),
    [viewer, setViewer] = useState<Viewer>();
  const [search, setSearch] = useState(""),
    [sort, setSort] = useState("recent"),
    [offset, setOffset] = useState(0),
    [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [formError, setFormError] = useState(""),
    [success, setSuccess] = useState(false);
  const [rating, setRating] = useState(0),
    [comment, setComment] = useState(""),
    [file, setFile] = useState<File | null>(null),
    [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false),
    [voting, setVoting] = useState<string | null>(null);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  useEffect(() => {
    const abort = new AbortController();
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      sellerRequest<Reviews>(
        `/merchants/products/${productId}/reviews?${new URLSearchParams({ search, sort, limit: "3", offset: String(offset) })}`,
        "",
        "GET",
        undefined,
        abort.signal,
      )
        .then((result) => {
          if (!abort.signal.aborted)
            setData((current) =>
              offset > 0 && current
                ? {
                    ...result,
                    items: [
                      ...current.items,
                      ...result.items.filter(
                        (next) =>
                          !current.items.some((old) => old.id === next.id),
                      ),
                    ],
                  }
                : result,
            );
        })
        .catch((cause) => {
          if (!abort.signal.aborted) setError(cause.message);
        })
        .finally(() => {
          if (!abort.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [productId, search, sort, offset, revision]);
  useEffect(() => {
    if (!token) return;
    const abort = new AbortController();
    sellerRequest<Viewer>(
      `/merchants/products/${productId}/reviews/viewer`,
      token,
      "GET",
      undefined,
      abort.signal,
    )
      .then((result) => {
        if (!abort.signal.aborted) setViewer(result);
      })
      .catch((cause) => {
        if (!abort.signal.aborted) setFormError(cause.message);
      });
    return () => abort.abort();
  }, [token, productId, revision]);
  async function vote(review: Review, helpful: boolean) {
    if (!token) {
      navigate("/auth/login", {
        state: { from: { pathname: window.location.pathname } },
      });
      return;
    }
    setVoting(review.id);
    setError("");
    try {
      const result = await sellerRequest<{
        viewerVote: boolean | null;
        helpfulCount: number;
        notHelpfulCount: number;
      }>(
        `/merchants/products/${productId}/reviews/${review.id}/vote`,
        token,
        "POST",
        { helpful: viewer?.votes[review.id] === helpful ? null : helpful },
      );
      setData(
        (current) =>
          current && {
            ...current,
            items: current.items.map((item) =>
              item.id === review.id
                ? {
                    ...item,
                    helpfulCount: result.helpfulCount,
                    notHelpfulCount: result.notHelpfulCount,
                  }
                : item,
            ),
          },
      );
      setViewer(
        (current) =>
          current && {
            ...current,
            votes:
              result.viewerVote === null
                ? Object.fromEntries(
                    Object.entries(current.votes).filter(
                      ([id]) => id !== review.id,
                    ),
                  )
                : { ...current.votes, [review.id]: result.viewerVote },
          },
      );
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save your vote.",
      );
    } finally {
      setVoting(null);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSuccess(false);
    if (!token) {
      navigate("/auth/login", {
        state: { from: { pathname: window.location.pathname } },
      });
      return;
    }
    if (!rating || comment.trim().length < 3) {
      setFormError(
        "Choose a rating and write at least 3 characters about the product.",
      );
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.set("rating", String(rating));
      body.set("comment", comment.trim());
      if (file) body.set("media", file);
      await sellerRequest(
        `/merchants/products/${productId}/reviews`,
        token,
        "POST",
        body,
      );
      setComment("");
      setRating(0);
      setFile(null);
      setPreview("");
      setSuccess(true);
      setSearch("");
      setSort("recent");
      setOffset(0);
      setRevision((v) => v + 1);
    } catch (cause) {
      setFormError(
        cause instanceof Error
          ? cause.message
          : "Unable to submit your review.",
      );
    } finally {
      setBusy(false);
    }
  }
  function chooseFile(next?: File) {
    setFormError("");
    setSuccess(false);
    if (!next) return;
    if (
      ![
        "image/jpeg",
        "image/png",
        "image/webp",
        "video/mp4",
        "video/quicktime",
        "video/webm",
      ].includes(next.type) ||
      next.size > 50 * 1024 * 1024
    ) {
      setFormError(
        "Choose a JPEG, PNG, WebP, MP4, MOV or WebM file up to 50 MB.",
      );
      return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }
  return (
    <section
      className="mt-14 text-[#242424] sm:mt-16"
      aria-labelledby="product-reviews-heading"
    >
      <h2 id="product-reviews-heading" className="text-base font-semibold">
        Product reviews
      </h2>
      {!data && loading ? (
        <div className="mt-6">
          <LoadingSkeleton label="Loading product reviews" />
        </div>
      ) : (
        data && (
          <>
            <div className="mt-8 grid gap-8 sm:grid-cols-[240px_minmax(0,1fr)] sm:items-center lg:max-w-[1080px] lg:gap-10">
              <div className="flex min-h-[205px] flex-col items-center justify-center rounded-lg bg-[#fafafa] px-6 py-8 text-center">
                <p className="text-xs">Overall Rating</p>
                <strong className="mt-1 text-5xl font-semibold leading-tight">
                  {data.total ? data.average.toFixed(1) : "0.0"}
                </strong>
                <span className="mt-2">
                  <Stars rating={data.average} size={21} />
                </span>
                <p className="mt-2 text-[11px] text-gray-400">
                  Based on {data.total} review{data.total === 1 ? "" : "s"}
                </p>
              </div>
              <div className="space-y-3" aria-label="Rating distribution">
                {[5, 4, 3, 2, 1].map((star) => (
                  <div
                    key={star}
                    className="grid grid-cols-[46px_minmax(0,1fr)_30px] items-center gap-3 text-[11px]"
                  >
                    <span>
                      {star} Star{star === 1 ? "" : "s"}
                    </span>
                    <progress
                      max={data.total || 1}
                      value={data.distribution?.[star] ?? 0}
                      aria-label={`${star} stars: ${data.distribution?.[star] ?? 0} reviews`}
                      className="h-2 w-full overflow-hidden rounded-full border-0 bg-[#f3f3f3] [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-[#f3f3f3] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#21b163] [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-[#21b163]"
                    />
                    <span>{data.distribution?.[star] ?? 0}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <label className="flex h-10 w-full items-center gap-3 rounded-full border border-[#eee] bg-[#fafafa] px-4 sm:max-w-[355px]">
                <Search aria-hidden size={14} className="text-gray-400" />
                <input
                  type="search"
                  aria-label="Search reviews"
                  placeholder="Search review..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setOffset(0);
                  }}
                  className="min-w-0 flex-1 border-0 bg-transparent text-xs outline-none placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-green-200"
                />
              </label>
              <div
                className="flex flex-wrap items-center gap-1 text-[11px] text-gray-500"
                aria-label="Sort reviews"
              >
                {[
                  ["recent", "Most Recent"],
                  ["highest", "Highest Rated"],
                  ["lowest", "Lowest Rated"],
                ].map(([id, label]) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={sort === id}
                    onClick={() => {
                      setSort(id);
                      setOffset(0);
                    }}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-[#21b163] ${sort === id ? "bg-[#f4f4f4] text-[#333]" : ""}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6 space-y-4" aria-busy={loading}>
              {data.items.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-[#eee] p-5 sm:p-6"
                >
                  <div className="flex items-center gap-3">
                    <MediaImage
                      src={review.user.avatarUrl}
                      kind="avatar"
                      alt=""
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="text-xs font-medium">
                        {[
                          review.user.firstName || "Buyer",
                          review.user.lastName
                            ? `${review.user.lastName}.`
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      </h3>
                      <div className="mt-1 flex items-center gap-4">
                        <Stars rating={review.rating} size={12} />
                        <time
                          dateTime={review.createdAt}
                          className="text-[10px] text-gray-400"
                        >
                          {age(review.createdAt)}
                        </time>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 whitespace-pre-wrap break-words text-xs leading-6 text-[#777]">
                    {review.comment}
                  </p>
                  {review.mediaUrl &&
                    (review.mediaType === "VIDEO" ? (
                      <video
                        controls
                        preload="metadata"
                        src={review.mediaUrl}
                        className="mt-4 max-h-56 max-w-full rounded-lg"
                      />
                    ) : (
                      <MediaImage
                        src={review.mediaUrl}
                        alt="Photo attached to product review"
                        kind="product"
                        className="mt-4 max-h-56 max-w-full rounded-lg object-contain"
                      />
                    ))}
                  <div className="mt-4 flex gap-5 text-[10px] text-[#777]">
                    <button
                      type="button"
                      disabled={
                        voting === review.id ||
                        viewer?.ownReviewId === review.id
                      }
                      aria-pressed={
                        !!token && viewer?.votes[review.id] === true
                      }
                      onClick={() => void vote(review, true)}
                      className="flex items-center gap-1.5 aria-pressed:text-[#21b163] disabled:opacity-50"
                    >
                      <ThumbsUp aria-hidden size={12} />
                      Helpful ({review.helpfulCount})
                    </button>
                    <button
                      type="button"
                      disabled={
                        voting === review.id ||
                        viewer?.ownReviewId === review.id
                      }
                      aria-pressed={
                        !!token && viewer?.votes[review.id] === false
                      }
                      onClick={() => void vote(review, false)}
                      className="flex items-center gap-1.5 aria-pressed:text-[#21b163] disabled:opacity-50"
                    >
                      <ThumbsDown aria-hidden size={12} />
                      Not helpful
                      {review.notHelpfulCount
                        ? ` (${review.notHelpfulCount})`
                        : ""}
                    </button>
                  </div>
                </article>
              ))}
              {!data.items.length && (
                <p className="py-10 text-center text-sm text-gray-400">
                  {search
                    ? "No reviews match your search."
                    : "No product reviews yet."}
                </p>
              )}
            </div>
            {data.total > 0 && (
              <div className="mt-12 flex flex-col items-center gap-3">
                {data.hasMore && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setOffset(data.items.length);
                      setRevision((v) => v + 1);
                    }}
                    className="rounded-full border border-[#eee] px-8 py-3 text-xs disabled:opacity-50"
                  >
                    {loading ? "Loading…" : "View more reviews"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  className="rounded-full border border-[#eee] px-8 py-3 text-xs"
                >
                  Back to Top
                </button>
              </div>
            )}
          </>
        )
      )}
      {error && (
        <p role="alert" className="mt-4 text-xs text-red-600">
          {error}
          <button
            type="button"
            onClick={() => setRevision((v) => v + 1)}
            className="ml-3 underline"
          >
            Retry
          </button>
        </p>
      )}
      {allowReview && !(!!token && viewer?.isOwner) && (
        <div className="mt-20 sm:mt-24">
          <h2 className="text-lg font-medium">Add your review</h2>
          <p className="mt-1 text-xs text-[#888]">
            Your Email address will not be published. Required fields are
            marked*
          </p>
          <form
            onSubmit={(event) => void submit(event)}
            className="mt-6 space-y-6"
          >
            <fieldset disabled={busy}>
              <legend className="mb-3 text-xs">Your Rating*</legend>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <label key={star} className="cursor-pointer">
                    <input
                      type="radio"
                      name="product-rating"
                      value={star}
                      checked={rating === star}
                      onChange={() => {
                        setRating(star);
                        setSuccess(false);
                      }}
                      required
                      className="peer sr-only"
                      aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    />
                    <Star
                      size={21}
                      strokeWidth={1.2}
                      className={`rounded-sm peer-focus-visible:ring-2 peer-focus-visible:ring-green-300 ${star <= rating ? "fill-[#ff8b22] text-[#ff8b22]" : "text-[#ddd]"}`}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="block text-xs">
              Add comment*
              <textarea
                required
                minLength={3}
                maxLength={2000}
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setSuccess(false);
                }}
                className="mt-2 block min-h-24 w-full resize-y rounded-md border border-[#ddd] p-4 text-sm leading-6 outline-none focus:border-[#21b163] focus-visible:ring-2 focus-visible:ring-green-100"
              />
            </label>
            <div>
              <p className="text-xs">Photo/Video (Optional)</p>
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!busy) chooseFile(e.dataTransfer.files[0]);
                }}
                className="relative mt-2 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-md border border-[#ddd] px-5 py-7 text-center focus-within:border-[#21b163] focus-within:ring-2 focus-within:ring-green-100"
              >
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
                  disabled={busy}
                  className="sr-only"
                  aria-label="Attach a photo or video to your review"
                  onChange={(e) => {
                    chooseFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                {file && preview ? (
                  <>
                    <div className="mb-3">
                      {file.type.startsWith("video/") ? (
                        <video
                          src={preview}
                          controls
                          preload="metadata"
                          className="max-h-40 max-w-full rounded-md"
                        />
                      ) : (
                        <img
                          src={preview}
                          alt="Review attachment preview"
                          className="max-h-40 max-w-full rounded-md object-contain"
                        />
                      )}
                    </div>
                    <span className="break-all text-xs text-gray-500">
                      {file.name}
                    </span>
                    <span className="mt-1 text-xs text-[#21b163]">
                      Change file
                    </span>
                  </>
                ) : (
                  <>
                    <ImagePlus
                      aria-hidden
                      size={64}
                      strokeWidth={0.6}
                      className="text-[#e5e7eb]"
                    />
                    <span className="mt-4 text-[11px] text-gray-400">
                      Drag a photo/video
                    </span>
                    <span className="mt-1 text-xs font-medium text-[#21b163]">
                      Browse
                    </span>
                  </>
                )}
              </label>
              {file && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setFile(null);
                    setPreview("");
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-xs text-gray-500"
                >
                  <X size={13} />
                  Remove attachment
                </button>
              )}
            </div>
            {token && viewer && !viewer.canReview && (
              <p className="text-xs text-gray-500">
                You can add a product review after a delivered purchase.
              </p>
            )}
            {formError && (
              <p role="alert" className="text-xs text-red-600">
                {formError}
              </p>
            )}
            {success && (
              <p role="status" className="text-xs text-[#21b163]">
                Your review has been submitted.
              </p>
            )}
            <button
              type={token ? "submit" : "button"}
              onClick={
                !token
                  ? () =>
                      navigate("/auth/login", {
                        state: { from: { pathname: window.location.pathname } },
                      })
                  : undefined
              }
              disabled={busy || (!!token && !viewer?.canReview)}
              className="rounded-full bg-[#21b163] px-7 py-2 text-xs font-medium text-white disabled:opacity-40"
            >
              {busy ? "Submitting…" : token ? "Submit" : "Sign in to review"}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
