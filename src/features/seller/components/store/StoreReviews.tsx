import { Search, Star, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { MediaImage } from "../../../../shared/media/MediaImage";
import { sellerRequest } from "../../api/sellerApi";
import {
  useStoreCommunity,
  type StoreReview,
} from "../../hooks/useStoreCommunity";
import { StoreEmptyState } from "./StoreEmptyState";
import { StorePageActions } from "./StorePageActions";

function age(date: string) {
  const days = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(date)) / 86400000),
  );
  return days === 0
    ? "Today"
    : days < 7
      ? `${days} day${days === 1 ? "" : "s"} ago`
      : days < 30
        ? `${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`
        : new Date(date).toLocaleDateString();
}
export function StoreReviews({
  userId,
  token,
}: {
  userId: string;
  token: string;
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const data = useStoreCommunity<StoreReview>(
    userId,
    token,
    "reviews",
    search,
    sort,
  );
  const [voting, setVoting] = useState<string | null>(null);
  const [voteError, setVoteError] = useState("");
  async function vote(review: StoreReview, helpful: boolean) {
    setVoting(review.id);
    setVoteError("");
    try {
      await sellerRequest(
        `/vendors/${userId}/reviews/${review.id}/vote`,
        token,
        "POST",
        { helpful: review.viewerVote === helpful ? null : helpful },
      );
      data.reload();
    } catch (cause) {
      setVoteError(
        cause instanceof Error ? cause.message : "Unable to save your vote.",
      );
    } finally {
      setVoting(null);
    }
  }
  return (
    <section className="store-reviews">
      <div className="store-review-toolbar">
        <label className="store-search-input">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search reviews"
            placeholder="Search review..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <div className="store-review-sort" aria-label="Sort reviews">
          {[
            ["recent", "Most Recent"],
            ["highest", "Highest Rated"],
            ["lowest", "Lowest Rated"],
          ].map(([id, label]) => (
            <button
              key={id}
              className={sort === id ? "active" : ""}
              aria-pressed={sort === id}
              onClick={() => setSort(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {(data.error || voteError) && (
        <p role="alert" className="seller-error">
          {data.error || voteError}
        </p>
      )}
      {data.loading ? (
        <p className="store-community-loading" role="status">
          Loading reviews…
        </p>
      ) : data.items.length ? (
        <div className="store-review-list">
          {data.items.map((review) => (
            <article className="store-review-card" key={review.id}>
              <div className="store-review-author">
                <MediaImage src={review.avatarUrl} kind="avatar" alt="" />
                <div>
                  <h3>{review.reviewerName}</h3>
                  <div className="store-review-meta">
                    {review.rating != null ? (
                      <span
                        className="store-review-stars"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={12}
                            fill={
                              star <= review.rating! ? "currentColor" : "none"
                            }
                          />
                        ))}
                      </span>
                    ) : (
                      <span>Verified purchase</span>
                    )}
                    <time dateTime={review.createdAt}>
                      {age(review.createdAt)}
                    </time>
                  </div>
                </div>
              </div>
              <p>{review.reason}</p>
              <div className="store-review-votes">
                <button
                  disabled={voting === review.id}
                  aria-pressed={review.viewerVote === true}
                  onClick={() => void vote(review, true)}
                >
                  <ThumbsUp size={12} /> Helpful ({review.helpfulCount})
                </button>
                <button
                  disabled={voting === review.id}
                  aria-pressed={review.viewerVote === false}
                  onClick={() => void vote(review, false)}
                >
                  <ThumbsDown size={12} /> Not helpful
                  {review.notHelpfulCount ? ` (${review.notHelpfulCount})` : ""}
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : !data.error ? (
        search ? (
          <p className="store-community-loading">
            No reviews match your search.
          </p>
        ) : (
          <StoreEmptyState kind="Review" />
        )
      ) : null}
      {!!data.items.length && (
        <StorePageActions
          label="View more reviews"
          hasMore={data.items.length < data.total}
          busy={data.moreBusy}
          onMore={() => void data.more()}
        />
      )}
    </section>
  );
}
