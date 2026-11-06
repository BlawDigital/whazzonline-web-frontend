import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppSelector } from "../../../app/hooks";
import {
  useGetMyProductLikesQuery,
  useLikeProductMutation,
  useUnlikeProductMutation,
} from "../../../api/auth.api";
import type { Product } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

type StoreProductCardProps = {
  onClick: () => void;
  product: Product;
};

const formatPrice = (price: number) => `₦${price.toLocaleString("en-NG")}`;

export function StoreProductCard({ onClick, product }: StoreProductCardProps) {
  const token = useAppSelector((state) => state.auth.accessToken);
  const navigate = useNavigate(),
    location = useLocation();
  const { data: myLikes, isLoading: loadingLikes } = useGetMyProductLikesQuery(
    undefined,
    { skip: !token },
  );

  const [likeProduct, { isLoading: liking }] = useLikeProductMutation();
  const [unlikeProduct, { isLoading: unliking }] = useUnlikeProductMutation();

  const liked = myLikes?.productIds.includes(product.id) ?? false;
  const [likeCount, setLikeCount] = useState(product.likeCount ?? 0);
  const commentCount = product.commentCount ?? 0;
  const likeBusy = liking || unliking;

  useEffect(() => {
    setLikeCount(product.likeCount ?? 0);
  }, [product.id, product.likeCount]);

  const handleLike = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!token) {
      navigate("/auth/login", {
        state: { from: location, loginRequired: true },
      });
      return;
    }

    if (likeBusy || loadingLikes) return;

    try {
      const result = liked
        ? await unlikeProduct(product.id).unwrap()
        : await likeProduct(product.id).unwrap();

      setLikeCount(result.likeCount);
    } catch {
      // Keep the existing state if the request fails.
    }
  };

  return (
    <div className="group min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_3px_10px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)]">
      <button
        className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#27AE60]"
        onClick={onClick}
        type="button"
      >
        <div className="relative aspect-square overflow-hidden rounded-lg bg-[#f7f7f7]">
          {product.originalPrice && product.originalPrice > product.price ? (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-orange-500 px-2 py-1 text-[10px] font-bold text-white">
              SAVE{" "}
              {Math.round((1 - product.price / product.originalPrice) * 100)}%
            </span>
          ) : null}

          <MediaImage
            kind="product"
            alt={product.name}
            className="h-full w-full object-contain transition duration-500"
            loading="lazy"
            src={product.image}
          />
        </div>

        <div className="px-1 pb-2 pt-3 sm:px-2">
          <p className="text-sm font-semibold text-gray-950 sm:text-base">
            {formatPrice(product.price)}{" "}
            {product.originalPrice && product.originalPrice > product.price ? (
              <span className="ml-2 text-xs font-normal text-gray-400 line-through">
                {formatPrice(product.originalPrice)}
              </span>
            ) : null}
          </p>

          <h3 className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-gray-700 sm:text-sm sm:leading-5">
            {product.name}
          </h3>

          {product.offerEndsAt ? (
            <p className="mt-1 text-xs text-orange-600">
              <OfferTiming endsAt={product.offerEndsAt} />
            </p>
          ) : null}
        </div>
      </button>

      <div className="flex items-center gap-4 border-t border-gray-100 px-3 py-2">
        <button
          aria-label={liked ? "Unlike product" : "Like product"}
          aria-pressed={liked}
          disabled={!!token && (loadingLikes || likeBusy)}
          className="inline-flex items-center gap-1.5 rounded-md py-1 text-sm text-gray-500 transition hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:opacity-60"
          onClick={handleLike}
          type="button"
        >
          <svg
            aria-hidden="true"
            className={`h-5 w-5 transition-colors ${
              liked ? "fill-red-500 text-red-500" : "fill-none text-gray-500"
            }`}
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"
            />
          </svg>
          <span>{likeCount}</span>
        </button>

        <div
          className="inline-flex items-center gap-1.5 text-sm text-gray-500"
          aria-label={`${commentCount} comments`}
        >
          <svg
            aria-hidden="true"
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"
            />
          </svg>
          <span>{commentCount}</span>
        </div>
      </div>
    </div>
  );
}
import { OfferTiming } from "../../../shared/time/OfferTimingLabel";
