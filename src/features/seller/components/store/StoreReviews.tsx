import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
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
      <div className="store-review-toolbar flex items-center justify-between gap-[20px] [margin:18px_0] text-[12px] [color:#687181] max-[700px]:items-stretch max-[700px]:flex-col">
        <label className="store-search-input [flex:0_1_340px] min-w-0 flex items-center gap-[13px] [border:1px_solid_#eee] [background:#fafafa] rounded-[999px] h-[38px] [padding:9px_12px] w-[340px] max-w-[100%] [&_input]:w-[100%] [&_input]:min-w-0 [&_input]:[outline:none] [&_input]:[background:transparent] [&_svg]:shrink-0 max-[700px]:[flex:1] max-[700px]:w-[auto]">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search reviews"
            placeholder="Search review..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <div
          className="store-review-sort flex items-center gap-[10px] text-[11px] [color:#777] [&_button]:[padding:6px_10px] [&_button]:rounded-[999px] [&_button]:whitespace-nowrap [&_.active]:[background:#f4f4f4] [&_.active]:[color:#333] max-[700px]:justify-end max-[700px]:gap-[2px]"
          aria-label="Sort reviews"
        >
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
        <p
          role="alert"
          className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
        >
          {data.error || voteError}
        </p>
      )}
      {data.loading ? (
        <p
          className="store-community-loading min-h-[260px] grid place-items-center [color:#888] text-[14px]"
          role="status"
        >
          <LoadingSkeleton label="Loading reviews" />
        </p>
      ) : data.items.length ? (
        <div className="store-review-list grid gap-[17px] mt-[15px]">
          {data.items.map((review) => (
            <article
              className="store-review-card [border:1px_solid_#eee] rounded-[15px] p-[18px] [&_>_p]:[margin:18px_0] [&_>_p]:text-[12px] [&_>_p]:[color:#777] [&_>_p]:leading-[1.7] [&_>_p]:whitespace-pre-wrap max-[700px]:p-[16px]"
              key={review.id}
            >
              <div className="store-review-author flex items-center gap-[10px] [&_>_img]:w-[30px] [&_>_img]:h-[30px] [&_>_img]:rounded-[50%] [&_>_img]:object-cover [&_h3]:text-[12px] [&_h3]:font-normal [&_h3]:[color:#333]">
                <MediaImage src={review.avatarUrl} kind="avatar" alt="" />
                <div>
                  <h3>{review.reviewerName}</h3>
                  <div className="store-review-meta flex gap-[15px] items-center [color:#9ca3af] text-[9px]">
                    {review.rating != null ? (
                      <span
                        className="store-review-stars flex gap-[1px] [color:#ff8b22]"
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
              <div className="store-review-votes flex gap-[20px] text-[10px] [color:#777] [&_button]:flex [&_button]:items-center [&_button]:gap-[6px] [&_button[aria-pressed='true']]:[color:#22b162]">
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
          <p className="store-community-loading min-h-[260px] grid place-items-center [color:#888] text-[14px]">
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
