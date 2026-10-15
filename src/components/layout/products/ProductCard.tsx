import type { MouseEvent } from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Heart, MessageCircle } from "lucide-react";

import type { Product } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";
import {
  useGetMyProductLikesQuery,
  useLikeProductMutation,
  useUnlikeProductMutation,
} from "../../../api/auth.api";

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

export default function ProductCard({
  product,
  onClick,
}: ProductCardProps) {
  const navigate = useNavigate();

  const accessToken = useSelector((state) => {
    const auth = (
      state as { auth?: { accessToken?: string | null } }
    ).auth;

    return auth?.accessToken ?? null;
  });

  const {
    data: myLikes,
    isFetching: isFetchingLikes,
  } = useGetMyProductLikesQuery(undefined, {
    skip: !accessToken,
  });

  const [likeProduct, { isLoading: isLiking }] =
    useLikeProductMutation();

  const [unlikeProduct, { isLoading: isUnliking }] =
    useUnlikeProductMutation();

  const [likedOverride, setLikedOverride] =
    useState<boolean | null>(null);

  const [likeCount, setLikeCount] = useState(
    product.likeCount ?? 0,
  );

  const [likeError, setLikeError] = useState("");

  const likedOnServer =
    myLikes?.productIds.includes(product.id) ?? false;

  const isLiked = likedOverride ?? likedOnServer;

  const isBusy =
    isLiking ||
    isUnliking ||
    (Boolean(accessToken) && isFetchingLikes);

  useEffect(() => {
    setLikeCount(product.likeCount ?? 0);
    setLikedOverride(null);
    setLikeError("");
  }, [product.id, product.likeCount]);

  const handleToggleLike = async (
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (!accessToken) {
      navigate("/auth/login");
      return;
    }

    if (isBusy) return;

    const previousLiked = isLiked;
    const previousCount = likeCount;
    const nextLiked = !previousLiked;

    // Update immediately for a responsive heart animation.
    setLikedOverride(nextLiked);
    setLikeCount(
      Math.max(
        0,
        previousCount + (nextLiked ? 1 : -1),
      ),
    );
    setLikeError("");

    try {
      const result = nextLiked
        ? await likeProduct(product.id).unwrap()
        : await unlikeProduct(product.id).unwrap();

      setLikedOverride(result.liked);
      setLikeCount(result.likeCount);
    } catch {
      // Restore the previous state if the server rejects the request.
      setLikedOverride(previousLiked);
      setLikeCount(previousCount);
      setLikeError("Couldn't update the like. Please try again.");
    }
  };

  return (
    <article
      onClick={onClick}
      className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <MediaImage
          src={product.image}
          kind="product"
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <button
          type="button"
          onClick={handleToggleLike}
          disabled={Boolean(accessToken) && isBusy}
          aria-label={
            isLiked ? "Unlike product" : "Like product"
          }
          aria-pressed={isLiked}
          title={
            !accessToken
              ? "Sign in to like this product"
              : isLiked
                ? "Unlike product"
                : "Like product"
          }
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-sm transition-transform hover:scale-110 disabled:cursor-wait disabled:opacity-70"
        >
          <Heart
            size={21}
            strokeWidth={2}
            className={
              isLiked
                ? "fill-red-500 text-red-500"
                : "text-gray-600"
            }
          />
        </button>

        {likeCount > 0 && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-medium text-gray-700 shadow-sm">
            <Heart
              size={13}
              className="fill-red-500 text-red-500"
            />
            {likeCount.toLocaleString()}
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs font-medium text-gray-400">
          {product.category}
        </p>

        <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-gray-900">
          {product.name}
        </h3>

        <p className="mt-2 text-base font-bold text-gray-900">
          ₦{product.price.toLocaleString()}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-500">
          <MessageCircle size={14} />
          <span>
            {product.commentCount ?? 0} comments
          </span>
        </div>

        {likeError && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {likeError}
          </p>
        )}
      </div>
    </article>
  );
}
