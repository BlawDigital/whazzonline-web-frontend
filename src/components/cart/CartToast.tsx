import { Check, ShoppingBag, X } from "lucide-react";
import { MediaImage } from "../../shared/media/MediaImage";
import type { Product } from "../../types/vendor";

export function CartToast({
  product,
  onDismiss,
}: {
  product: Product;
  onDismiss: () => void;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm items-start gap-3 rounded-2xl border border-[#d9f1e2] bg-white p-4 text-[#242424] shadow-[0_16px_45px_rgba(0,0,0,0.17)] sm:bottom-6 sm:right-6"
    >
      <div className="relative shrink-0">
        <MediaImage
          src={product.image}
          kind="product"
          alt=""
          className="h-14 w-14 rounded-xl bg-gray-50 object-cover"
        />
        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#27AE60] text-white">
          <Check size={12} strokeWidth={3} />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Added to cart</p>
        <p className="mt-0.5 truncate text-xs text-gray-500">{product.name}</p>
        <a
          href="/cart"
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#27AE60] hover:underline"
        >
          <ShoppingBag size={13} />
          View cart
        </a>
      </div>
      <button
        type="button"
        aria-label="Dismiss cart confirmation"
        onClick={onDismiss}
        className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
      >
        <X size={16} />
      </button>
    </div>
  );
}
