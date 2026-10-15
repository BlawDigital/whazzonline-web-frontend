import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { MessageCircle, Send, UserRound } from "lucide-react";

import {
  useGetProductCommentsQuery,
  useCreateProductCommentMutation,
} from "../../api/auth.api";
import { resolveMediaUrl } from "../../shared/media/resolveMediaUrl";

interface ProductReviewsProps {
  productId: string;
   allowReview?: boolean;
}

function formatCommentDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
  }).format(date);
}

export function ProductReviews({ productId, allowReview=true, }: ProductReviewsProps) {
  const navigate = useNavigate();

  const accessToken = useSelector((state) => {
    const auth = (
      state as { auth?: { accessToken?: string | null } }
    ).auth;

    return auth?.accessToken ?? null;
  });

  const [content, setContent] = useState("");
  const [submitError, setSubmitError] = useState("");

  const {
    data: comments = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetProductCommentsQuery(productId, {
    skip: !productId,
  });

  const [createProductComment, { isLoading: isSubmitting }] =
    useCreateProductCommentMutation();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!accessToken) {
      navigate("/auth/login");
      return;
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      setSubmitError("Please enter a comment.");
      return;
    }

    if (trimmedContent.length > 2000) {
      setSubmitError("Your comment cannot exceed 2,000 characters.");
      return;
    }

    setSubmitError("");

    try {
      await createProductComment({
        productId,
        content: trimmedContent,
      }).unwrap();

      setContent("");
    } catch {
      setSubmitError(
        "We couldn't post your comment. Please try again.",
      );
    }
  };

  return (
    <section
      id="product-comments"
      aria-labelledby="product-comments-heading"
      className="mt-12 border-t border-gray-200 pt-8"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2
            id="product-comments-heading"
            className="text-xl font-bold text-gray-900"
          >
            Comments
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Join the conversation about this product.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <MessageCircle size={18} />
          <span>
            {comments.length}{" "}
            {comments.length === 1 ? "comment" : "comments"}
          </span>
        </div>
      </div>

      {!allowReview ? null : accessToken ? (
        <form onSubmit={handleSubmit} className="mt-6">
          <label
            htmlFor="product-comment"
            className="mb-2 block text-sm font-medium text-gray-800"
          >
            Write a comment
          </label>

          <textarea
            id="product-comment"
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              if (submitError) setSubmitError("");
            }}
            placeholder="Share your thoughts about this product..."
            maxLength={2000}
            rows={3}
            disabled={isSubmitting}
            className="w-full resize-y rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-900 outline-none transition focus:border-[#27AE60] focus:ring-2 focus:ring-[#27AE60]/15 disabled:bg-gray-50"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-gray-400">
              {content.length}/2000 characters
            </span>

            <button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#27AE60] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#219653] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={15} />
              {isSubmitting ? "Posting..." : "Post comment"}
            </button>
          </div>
        </form>
      ) : (
        <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm text-gray-700">
            Sign in to share your thoughts about this product.
          </p>

          <button
            type="button"
            onClick={() => navigate("/auth/login")}
            className="mt-3 text-sm font-semibold text-[#27AE60] hover:underline"
          >
            Sign in to comment
          </button>
        </div>
      )}

      {submitError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {submitError}
        </p>
      )}

      <div className="mt-8">
        {isLoading ? (
          <p className="py-8 text-center text-sm text-gray-500">
            Loading comments...
          </p>
        ) : isError ? (
          <div className="rounded-xl border border-red-100 p-5 text-center">
            <p className="text-sm text-gray-700">
              We couldn't load the comments.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 text-sm font-semibold text-[#27AE60]"
            >
              Try again
            </button>
          </div>
        ) : comments.length === 0 ? (
          <div className="rounded-xl bg-gray-50 px-5 py-10 text-center">
            <MessageCircle
              size={28}
              className="mx-auto text-gray-400"
            />

            <p className="mt-3 text-sm font-medium text-gray-800">
              No comments yet
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Be the first to share your thoughts.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {comments.map((comment) => {
              const fullName = [
                comment.user.firstName,
                comment.user.lastName,
              ]
                .filter(Boolean)
                .join(" ");

              const displayName = fullName || "WhazzOnline user";

              const avatarUrl = comment.user.avatarUrl
                ? resolveMediaUrl(comment.user.avatarUrl)
                : "";

              return (
                <article
                  key={comment.id}
                  className="flex gap-3 py-5 first:pt-0"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound
                        size={20}
                        className="text-gray-400"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-sm font-semibold text-gray-900">
                        {displayName}
                      </span>

                      <time
                        dateTime={comment.createdAt}
                        className="text-xs text-gray-400"
                      >
                        {formatCommentDate(comment.createdAt)}
                      </time>
                    </div>

                    <p className="mt-2 whitespace-pre-wrap wrap-break-word text-sm leading-6 text-gray-700">
                      {comment.content}
                    </p>
                  </div>
                </article>
              );
            })}

            {isFetching && !isLoading && (
              <p className="py-3 text-center text-xs text-gray-400">
                Refreshing comments...
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}