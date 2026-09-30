import { Check, MapPin } from "lucide-react";

import type { OrderLineItem } from "../../checkout/types/checkout";
import { formatNaira } from "../../checkout/utils/currency";
import { MediaImage } from "../../../shared/media/MediaImage";

type Props = {
  items: OrderLineItem[];
  selectable?: boolean;
  selectedIds?: string[];
  onToggle?: (id: string) => void;
};

export function OrderItemRows({
  items,
  selectable,
  selectedIds = [],
  onToggle,
}: Props) {
  return (
    <div className="space-y-5">
      {items.map((item) => {
        const selected = selectedIds.includes(item.id);
        return (
          <div key={item.id} className="flex items-center gap-3">
            {selectable ? (
              <button
                type="button"
                role="checkbox"
                aria-checked={selected}
                aria-label={`Select ${item.name}`}
                onClick={() => onToggle?.(item.id)}
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${selected ? "border-[#20ad65] bg-[#20ad65] text-white" : "border-[#d7eee1] bg-[#effaf4]"}`}
              >
                {selected ? <Check size={13} /> : null}
              </button>
            ) : null}
            <article className="grid min-w-0 flex-1 gap-4 rounded-xl border border-[#e9e9e9] p-4 sm:grid-cols-[130px_1fr_auto] sm:items-center sm:p-5">
              <div className="flex h-28 items-center justify-center rounded-lg bg-[#fafafa]">
                <MediaImage
                  src={item.image}
                  kind="product"
                  alt=""
                  className="h-full w-full object-contain p-2"
                />
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold uppercase">
                  {item.name}
                </h2>
                <p className="mt-1 text-xs text-[#888]">
                  {item.quantity} {item.quantity === 1 ? "item" : "items"}
                </p>
              </div>
              <p className="text-sm font-semibold">
                {formatNaira(item.unitPrice * item.quantity)}
              </p>
            </article>
          </div>
        );
      })}
      <p className="flex items-start gap-2 pt-2 text-xs text-[#666]">
        <MapPin className="mt-0.5 shrink-0 text-[#20ad65]" size={15} /> Delivery
        to 50 Avon building, Toyin street, Ikeja, Lagos
      </p>
    </div>
  );
}
