import type { Product } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

type StoreProductCardProps = {
  onClick: () => void;
  product: Product;
};

const formatPrice = (price: number) => `₦${price.toLocaleString("en-NG")}`;

export function StoreProductCard({ onClick, product }: StoreProductCardProps) {
  return (
    <button
      className="group min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-[0_3px_10px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60]"
      onClick={onClick}
      type="button"
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-[#f7f7f7]">
        {product.originalPrice && product.originalPrice > product.price ? (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-orange-500 px-2 py-1 text-[10px] font-bold text-white">
            SAVE {Math.round((1 - product.price / product.originalPrice) * 100)}
            %
          </span>
        ) : null}
        <MediaImage
          kind="product"
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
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
        <p className="mt-2 text-xs text-gray-500">
          ★ {(product.reviewAverage || 0).toFixed(1)} ·{" "}
          {product.reviewCount || 0} reviews
        </p>
        {product.offerEndsAt ? (
          <p className="mt-1 text-xs text-orange-600">
            Offer ends {new Date(product.offerEndsAt).toLocaleDateString()}
          </p>
        ) : null}
      </div>
    </button>
  );
}
