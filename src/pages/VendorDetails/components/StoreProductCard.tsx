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
      className="group min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-[0_3px_10px_rgba(15,23,42,0.08)] transition hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-[0_10px_24px_rgba(15,23,42,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#27AE60] px-3 sm:px-5 py-2 sm:py-3"
      onClick={onClick}
      type="button"
    >
      <div className="aspect-[1.12/1] overflow-hidden bg-[#f7f7f7] p-3 sm:p-5">
        <MediaImage
          kind="product"
          alt={product.name}
          className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
          loading="lazy"
          src={product.image}
        />
      </div>
      <div className="px-3 pb-4 pt-3 sm:px-4">
        <p className="text-sm font-semibold text-gray-950 sm:text-base">
          {formatPrice(product.price)}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-gray-700 sm:text-sm sm:leading-5">
          {product.name}
        </h3>
      </div>
    </button>
  );
}
