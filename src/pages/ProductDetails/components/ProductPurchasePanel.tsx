import { Minus, Plus, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { ChatIcon } from "../../../assets/icons";
import type { Product, Vendor } from "../../../types/vendor";
import { SellerSummaryCard } from "./SellerSummaryCard";

type ProductPurchasePanelProps = {
  onAdd: () => void;
  onDecrease: () => void;
  onIncrease: () => void;
  onMessageSeller: () => void;
  onVisitStore: () => void;
  product: Product;
  quantity: number;
  vendor: Vendor;
};

const formatPrice = (price: number) => `₦${price.toLocaleString("en-NG")}`;

export function ProductPurchasePanel({
  onAdd,
  onDecrease,
  onIncrease,
  onMessageSeller,
  onVisitStore,
  product,
  quantity,
  vendor,
}: ProductPurchasePanelProps) {
  const colors = product.colors ?? [];
  const sizes = product.sizes ?? [];
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [selectedSize, setSelectedSize] = useState(sizes[0]);
  const displayQuantity = Math.max(1, quantity);
  const total = product.price * displayQuantity;

  return (
    <div className="lg:pt-7">
      <h1 className="max-w-lg text-2xl font-bold uppercase leading-[1.08] tracking-[-0.025em] text-[#1C1C1C] sm:text-3xl lg:text-[36px]">
        {product.name}
      </h1>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium uppercase tracking-wide text-gray-400 sm:text-xs">
        <span>SKU: {product.id.toUpperCase()}-2026</span>
        {product.stockLabel ? (
          <span className="normal-case text-[#27AE60]">
            {product.stockLabel}
          </span>
        ) : null}
      </div>

      <div className="mt-7 flex flex-wrap items-end gap-3">
        <p className="text-2xl font-bold text-[#1C1C1C] sm:text-[30px]">
          {formatPrice(product.price)}
        </p>
        {product.originalPrice ? (
          <p className="pb-0.5 text-sm text-gray-400 line-through">
            {formatPrice(product.originalPrice)}
          </p>
        ) : null}
        {product.originalPrice && product.originalPrice > product.price ? (
          <span className="mb-0.5 rounded-full bg-[#e9faef] px-2 py-1 text-[9px] font-semibold uppercase text-[#27AE60]">
            {Math.round((1 - product.price / product.originalPrice) * 100)}% off
          </span>
        ) : null}
      </div>

      {colors.length ? (
        <fieldset className="mt-7">
          <legend className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
            Select color
          </legend>
          <div className="mt-3 flex gap-2.5">
            {colors.map((color) => (
              <button
                aria-label={`Select ${color} color`}
                aria-pressed={selectedColor === color}
                className={`h-8 w-8 rounded-full border-4 border-white shadow-sm ring-1 transition ${selectedColor === color ? "ring-gray-900" : "ring-gray-200"}`}
                key={color}
                onClick={() => setSelectedColor(color)}
                style={{ backgroundColor: color }}
                type="button"
              />
            ))}
          </div>
        </fieldset>
      ) : null}

      {sizes.length ? (
        <fieldset className="mt-6">
          <legend className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
            Select size
          </legend>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {sizes.map((size) => (
              <button
                aria-pressed={selectedSize === size}
                className={`grid h-10 min-w-12 place-items-center rounded-lg border px-3 text-xs font-medium transition ${selectedSize === size ? "border-[#000000] bg-[#F3F3F3] text-[#1C1C1C]" : "border-[#F3F3F3] text-gray-500 hover:border-gray-400"}`}
                key={size}
                onClick={() => setSelectedSize(size)}
                type="button"
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="mt-7 grid grid-cols-[auto_1fr] gap-3 sm:grid-cols-[auto_auto_1fr]">
        <div className="flex h-12 items-center rounded-lg bg-[#f7f7f7]">
          <button
            aria-label="Decrease quantity"
            className="grid h-12 w-11 place-items-center text-gray-500 hover:text-gray-950 disabled:opacity-30"
            disabled={quantity === 0}
            onClick={onDecrease}
            type="button"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="grid h-12 min-w-10 place-items-center border-x border-white text-sm font-semibold text-gray-950">
            {displayQuantity}
          </span>
          <button
            aria-label="Increase quantity"
            className="grid h-12 w-11 place-items-center text-gray-500 hover:text-gray-950"
            onClick={onIncrease}
            type="button"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          aria-label={`Chat with ${vendor.name}`}
          className="hidden h-12 w-12 place-items-center rounded-lg bg-[#eef9f3] text-[#27AE60] transition hover:bg-[#e1f5ea] sm:grid"
          onClick={onMessageSeller}
          type="button"
        >
          <ChatIcon color="currentColor" size={19} />
        </button>
        <button
          className="col-span-2 flex h-12 min-w-0 items-center justify-center gap-2 rounded-[16px] bg-[#27AE60] px-4 text-[16px] font-bold text-white transition hover:bg-[#1f9c54] sm:col-span-1 sm:text-[18px]"
          onClick={onAdd}
          type="button"
        >
          Add to Cart <span aria-hidden="true">-</span> {formatPrice(total)}
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[10px] text-gray-400">
        <ShieldCheck className="h-3.5 w-3.5 text-[#27AE60]" /> Protected
        checkout
      </div>

      <SellerSummaryCard
        onMessage={onMessageSeller}
        onVisit={onVisitStore}
        vendor={vendor}
      />
    </div>
  );
}
