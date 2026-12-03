import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  Heart,
  MessageCircle,
  Smile,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  useCommentThreadInfiniteQuery,
  useCreateProductCommentMutation,
  useDeleteCommentMutation,
  useGetCurrentUserQuery,
  useLikedCommentsQuery,
  useSetCommentLikeMutation,
  type ProductComment,
} from "../../api/auth.api";
import type { RootState } from "../../store/store";
import type { AuthUser } from "../../types/auth/auth";
import { ProductRatingReviews } from "./ProductRatingReviews";
import { MediaImage } from "../../shared/media/MediaImage";

function nameOf(comment: ProductComment) {
  return (
    [comment.user.firstName, comment.user.lastName].filter(Boolean).join(" ") ||
    "Whazz member"
  );
}
function relativeTime(value: string) {
  const seconds = Math.max(0, (Date.now() - Date.parse(value)) / 1000);
  if (!Number.isFinite(seconds)) return "";
  if (seconds < 60) return "now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return `${Math.floor(seconds / 604800)}w`;
}
function Avatar({ src }: { src?: string | null }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-gray-100">
      {src ? (
        <MediaImage
          kind="avatar"
          src={src}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <UserRound size={20} className="text-gray-400" />
      )}
    </span>
  );
}
type ThreadProps = {
  productId: string;
  userId?: string;
  canInteract: boolean;
  liked: string[];
  onReply: (comment: ProductComment) => void;
  onError: (message: string) => void;
};
function CommentRow({
  comment,
  ...props
}: ThreadProps & { comment: ProductComment }) {
  const { productId, userId, canInteract, liked, onReply, onError } = props;
  const [expanded, setExpanded] = useState(false);
  const [setLike, likeState] = useSetCommentLikeMutation();
  const [remove, removeState] = useDeleteCommentMutation();
  const isLiked = liked.includes(comment.id);
  return (
    <article className="flex gap-3 py-3">
      <Avatar src={comment.user.avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6 text-gray-900">
          <strong className="mr-2 font-semibold">{nameOf(comment)}</strong>
          {comment.content}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-gray-500">
          <time
            dateTime={comment.createdAt}
            title={new Date(comment.createdAt).toLocaleString()}
          >
            {relativeTime(comment.createdAt)}
          </time>
          {!!comment._count?.likes && (
            <span>
              {comment._count.likes}{" "}
              {comment._count.likes === 1 ? "like" : "likes"}
            </span>
          )}
          {canInteract && (
            <button
              type="button"
              className="py-1 font-semibold"
              onClick={() => onReply(comment)}
            >
              Reply
            </button>
          )}
          {userId === comment.user.id && (
            <button
              type="button"
              disabled={removeState.isLoading}
              aria-label={`Delete comment by ${nameOf(comment)}`}
              onClick={async () => {
                try {
                  await remove({ productId, commentId: comment.id }).unwrap();
                } catch {
                  onError("Could not delete this comment. Please try again.");
                }
              }}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
        {!comment.parentId && !!comment._count?.replies && (
          <button
            type="button"
            aria-expanded={expanded}
            className="mt-3 flex items-center gap-3 py-1 text-xs font-semibold text-gray-500"
            onClick={() => setExpanded(!expanded)}
          >
            <span className="h-px w-7 bg-gray-300" />
            {expanded
              ? "Hide replies"
              : `View replies (${comment._count.replies})`}
          </button>
        )}
        {expanded && <CommentThread {...props} parentId={comment.id} />}
      </div>
      {canInteract && (
        <button
          type="button"
          disabled={likeState.isLoading}
          aria-label={`${isLiked ? "Unlike" : "Like"} comment by ${nameOf(comment)}`}
          aria-pressed={isLiked}
          className={`mt-1 h-8 shrink-0 p-1 ${isLiked ? "text-red-500" : "text-gray-500"}`}
          onClick={async () => {
            try {
              await setLike({
                productId,
                commentId: comment.id,
                liked: !isLiked,
              }).unwrap();
            } catch {
              onError("Could not update the like. Please try again.");
            }
          }}
        >
          <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
        </button>
      )}
    </article>
  );
}
function CommentThread({
  parentId,
  ...props
}: ThreadProps & { parentId: string }) {
  const query = useCommentThreadInfiniteQuery({
    productId: props.productId,
    parentId,
  });
  return (
    <div className="mt-2">
      {query.isLoading && (
        <p className="py-3 text-xs text-gray-500">Loading replies…</p>
      )}
      {query.isError && (
        <button
          type="button"
          className="py-3 text-xs text-red-600"
          onClick={() => void query.refetch()}
        >
          Could not load replies. Retry
        </button>
      )}
      {query.data?.pages.flat().map((comment) => (
        <CommentRow
          key={comment.id}
          comment={{ ...comment, parentId }}
          {...props}
        />
      ))}
      {query.hasNextPage && (
        <button
          type="button"
          disabled={query.isFetchingNextPage}
          className="py-3 text-xs font-semibold text-gray-500"
          onClick={() => void query.fetchNextPage()}
        >
          View more replies
        </button>
      )}
    </div>
  );
}
export function ProductReviews({
  productId,
  allowReview = true,
}: {
  productId: string;
  allowReview?: boolean;
}) {
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const { data: userData } = useGetCurrentUserQuery(undefined, {
    skip: !token,
  });
  const user = (userData?.user ?? userData) as AuthUser | undefined;
  const query = useCommentThreadInfiniteQuery({ productId });
  const { data: liked = [] } = useLikedCommentsQuery(productId, {
    skip: !token,
  });
  const [create, { isLoading: posting }] = useCreateProductCommentMutation();
  const [content, setContent] = useState("");
  const [reply, setReply] = useState<ProductComment | null>(null);
  const [error, setError] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const comments = query.data?.pages.flat() ?? [];
  const onReply = (comment: ProductComment) => {
    setReply(comment);
    input.current?.focus();
  };
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!content.trim() || !token || posting) return;
    setError("");
    try {
      await create({
        productId,
        content: content.trim(),
        ...(reply ? { parentId: reply.parentId ?? reply.id } : {}),
      }).unwrap();
      setContent("");
      setReply(null);
    } catch {
      setError(
        "Could not post your comment. Your text is saved here—please try again.",
      );
    }
  }
  return (
    <>
      <ProductRatingReviews productId={productId} />
      <section
        id="product-comments"
        aria-labelledby="product-comments-heading"
        className="mx-auto mt-12 max-w-3xl border-t border-gray-200 pt-6"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="product-comments-heading" className="text-lg font-semibold">
            Comments
          </h2>
          <MessageCircle size={20} className="text-gray-500" />
        </div>
        <div className="max-h-[560px] overflow-y-auto overscroll-contain pr-1">
          {query.isLoading && (
            <p
              role="status"
              className="py-10 text-center text-sm text-gray-500"
            >
              Loading comments…
            </p>
          )}
          {query.isError && (
            <p role="alert" className="py-5 text-sm text-red-600">
              Could not load comments.{" "}
              <button
                type="button"
                className="underline"
                onClick={() => void query.refetch()}
              >
                Retry
              </button>
            </p>
          )}
          {!query.isLoading && !query.isError && !comments.length && (
            <div className="py-12 text-center">
              <h3 className="text-xl font-bold">No comments yet.</h3>
              <p className="mt-2 text-sm text-gray-500">
                Start the conversation.
              </p>
            </div>
          )}
          {comments.map((comment) => (
            <CommentRow
              key={comment.id}
              productId={productId}
              comment={comment}
              userId={user?.id}
              canInteract={!!token && allowReview}
              liked={liked}
              onReply={onReply}
              onError={setError}
            />
          ))}
          {query.hasNextPage && (
            <button
              type="button"
              disabled={query.isFetchingNextPage}
              className="mx-auto block py-4 text-sm font-semibold text-gray-500"
              onClick={() => void query.fetchNextPage()}
            >
              {query.isFetchingNextPage ? "Loading…" : "View more comments"}
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="py-3 text-sm text-red-600">
            {error}
          </p>
        )}
        {allowReview &&
          (token ? (
            <form
              onSubmit={submit}
              className="mt-4 border-t border-gray-100 pt-4"
            >
              {reply && (
                <div className="mb-3 flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                  Replying to {nameOf(reply)}
                  <button
                    type="button"
                    aria-label="Cancel reply"
                    onClick={() => setReply(null)}
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
              {emojiOpen && (
                <div className="mb-3 flex gap-2">
                  {["❤️", "🙌", "🔥", "👏", "😍", "😊"].map((emoji) => (
                    <button
                      type="button"
                      key={emoji}
                      aria-label={`Add ${emoji}`}
                      className="p-2 text-xl"
                      onClick={() => {
                        setContent((c) => (c + emoji).slice(0, 2000));
                        input.current?.focus();
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-3">
                <Avatar src={user?.avatarUrl} />
                <textarea
                  ref={input}
                  aria-label={reply ? "Write a reply" : "Add a comment"}
                  rows={1}
                  maxLength={2000}
                  disabled={posting}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={reply ? "Add a reply…" : "Add a comment…"}
                  className="max-h-32 min-h-11 min-w-0 flex-1 resize-y bg-transparent py-3 text-sm outline-none focus-visible:ring-1 focus-visible:ring-green-600"
                />
                <button
                  type="button"
                  aria-label="Choose an emoji"
                  aria-expanded={emojiOpen}
                  onClick={() => setEmojiOpen(!emojiOpen)}
                  className="p-1 text-gray-500"
                >
                  <Smile size={23} />
                </button>
                <button
                  type="submit"
                  disabled={posting || !content.trim()}
                  className="min-h-11 font-semibold text-[#27AE60] disabled:opacity-35"
                >
                  {posting ? "Posting…" : "Post"}
                </button>
              </div>
            </form>
          ) : (
            <p className="mt-4 border-t border-gray-100 py-5 text-sm text-gray-500">
              <Link to="/auth/login" className="font-semibold text-green-700">
                Sign in
              </Link>{" "}
              to like or join the conversation.
            </p>
          ))}
      </section>
    </>
  );
}
