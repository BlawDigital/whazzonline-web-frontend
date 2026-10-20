import { MapPin, Minus, Plus, Trash2 } from "lucide-react";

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
    <article className="grid gap-4 rounded-xl border border-[#e8e8e8] bg-white p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)] sm:grid-cols-[140px_1fr_auto] sm:items-center sm:p-5">
      <div className="aspect-square h-36 w-36 overflow-hidden rounded-[5px] bg-[#F8F8F8] sm:h-35 sm:w-35">
        <MediaImage
          src={item.product.image}
          kind="product"
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      <div className="min-w-0">
        <h2 className="truncate text-sm font-bold uppercase text-[#1C1C1C] sm:text-base">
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
        <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-5 text-[#555] sm:text-xs">
          <MapPin className="mt-0.5 shrink-0 text-[#20ad65]" size={15} />
          Delivery to 50 Avon building, Toyin street, Ikeja, Lagos
        </p>
        <div className="mt-4 inline-flex h-9 items-center overflow-hidden rounded-lg bg-[#f6f6f6]">
          <button
            type="button"
            onClick={onDecrease}
            aria-label="Decrease quantity"
            className="grid h-full w-10 place-items-center text-[#777] hover:bg-[#ededed]"
          >
            <Minus size={14} />
          </button>
          <span className="grid h-full min-w-10 place-items-center bg-[#efefef] text-xs font-semibold">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={onIncrease}
            aria-label="Increase quantity"
            className="grid h-full w-10 place-items-center text-[#777] hover:bg-[#ededed]"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sm:h-full sm:flex-col sm:items-end">
        <p className="text-base font-semibold text-[#161616]">
          {formatNaira(quotedTotal ?? item.product.price * item.quantity)}
        </p>
        <button
          type="button"
          onClick={onRemove}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-[#ececec] px-5 text-xs font-medium text-[#e55757] transition hover:bg-red-50"
        >
          <Trash2 size={13} /> Delete
        </button>
      </div>
    </article>
  );
}
