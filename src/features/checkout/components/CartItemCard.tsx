import { Minus, Plus } from "lucide-react";

import type { CartItem } from "../../../context/CartContext";
import { formatNaira } from "../utils/currency";
import { MediaImage } from "../../../shared/media/MediaImage";
import type { Vendor } from "../../../types/vendor";

type Props = {
  item: CartItem;
  vendor?: Vendor;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
  quotedTotal?: number;
};

export function CartItemCard({
  item,
  vendor,
  onDecrease,
  onIncrease,
  onRemove,
  quotedTotal,
}: Props) {
  return (
    <article className="grid grid-cols-[75px_minmax(0,1fr)] gap-4 rounded-xl border border-[#e8e8e8] bg-white p-4 sm:grid-cols-[144px_minmax(0,1fr)_auto_auto] sm:items-center sm:p-5">
      <div className="row-span-2 aspect-square w-full sm:row-span-1 overflow-hidden rounded-[5px] bg-[#F8F8F8] sm:h-36 sm:w-36">
        <MediaImage
          src={item.product.image}
          kind="product"
          alt=""
          className="h-full w-full object-contain"
        />
      </div>

      <div className="min-w-0">
        <h2 className="truncate text-sm uppercase font-bold text-[#1C1C1C] sm:text-base">
          {item.product.name}
        </h2>
        <p className="mt-1 text-xs text-[#777]">
          Store: {vendor?.name ?? "Unknown store"}
        </p>
        {Object.keys(item.product.selectedVariants ?? {}).length > 0 && (
          <p className="mt-2 text-xs text-gray-600">
            {Object.entries(item.product.selectedVariants ?? {})
              .map(([name, value]) => `${name}: ${value}`)
              .join(" · ")}
          </p>
        )}
      </div>
      <div className="self-center justify-self-start inline-flex h-11 items-center overflow-hidden rounded-lg bg-[#f6f6f6]">
        <button
          type="button"
          onClick={onDecrease}
          aria-label="Decrease quantity"
          className="grid h-full w-11 place-items-center text-[#777] hover:bg-[#ededed]"
        >
          <Minus size={14} />
        </button>
        <span className="grid h-full min-w-11 place-items-center bg-[#efefef] text-xs font-semibold">
          {item.quantity}
        </span>
        <button
          type="button"
          onClick={onIncrease}
          aria-label="Increase quantity"
          className="grid h-full w-11 place-items-center text-[#777] hover:bg-[#ededed]"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:justify-center sm:gap-4 sm:flex-col sm:items-end">
        <p className="text-base font-bold text-[#161616]">
          {formatNaira(quotedTotal ?? item.product.price * item.quantity)}
        </p>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-[#ececec] px-5 text-xs font-medium text-[#e55757] transition hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </article>
  );
}
