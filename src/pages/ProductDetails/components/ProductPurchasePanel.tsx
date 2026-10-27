import { Minus, Plus, ShieldCheck } from "lucide-react";
import { ProductOptionSelector } from "../../../shared/products/ProductOptionSelector";
import { ChatIcon } from "../../../assets/icons";
import type { Product, Vendor } from "../../../types/vendor";
import { SellerSummaryCard } from "./SellerSummaryCard";
import { ShareLink } from "../../../shared/components/ShareLink";
type ProductPurchasePanelProps = {
  onAdd: () => void;
  selectedVariant: number;
  onSelectVariant: (index: number) => void;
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
  selectedVariant,
  onSelectVariant,
  onDecrease,
  onIncrease,
  onMessageSeller,
  onVisitStore,
  product,
  quantity,
  vendor,
}: ProductPurchasePanelProps) {
  const displayQuantity = quantity;
  const stock = product.variants?.length
    ? (product.variants[selectedVariant]?.quantity ?? 0)
    : product.quantity;
  // const total = product.price * displayQuantity;
  return (
    <div className="lg:pt-7">
      <h1 className="max-w-lg text-[20px] font-bold uppercase leading-tight tracking-tight text-[#1C1C1C]">
        {product.name}
      </h1>
      <ShareLink
        path={`/vendors/${encodeURIComponent(vendor.id)}/products/${encodeURIComponent(product.id)}`}
        title={product.name}
      />

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-medium uppercase tracking-wide text-gray-400 sm:text-xs">
        <span>
          SKU: WHZ-{product.id.replace(/-/g, "").slice(0, 8).toUpperCase()}
        </span>
        {product.stockLabel ? (
          <span className="normal-case text-[#27AE60]">
            {product.stockLabel}
          </span>
        ) : null}
      </div>

      <div className="mt-7 flex flex-wrap items-end gap-3">
        <p className="text-2xl font-bold text-[#1C1C1C] sm:text-[20px]">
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

      <div className="mt-7">
        <ProductOptionSelector
          variants={product.variants ?? []}
          selected={selectedVariant}
          onSelect={onSelectVariant}
        />
      </div>
      {stock !== undefined && (
        <p className="mt-3 text-xs text-gray-500" role="status">
          {stock > 0 ? `${stock} available` : "Out of stock"}
        </p>
      )}
      <div className="mt-5 grid grid-cols-[auto_1fr] gap-3 sm:grid-cols-[auto_auto_1fr]">
        <div className="flex h-12 items-center rounded-lg bg-[#f7f7f7]">
          <button
            aria-label="Decrease quantity"
            className="grid h-12 w-11 place-items-center text-gray-500 hover:text-gray-950 disabled:opacity-30"
            disabled={quantity <= 1}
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
            disabled={stock !== undefined && quantity >= stock}
            onClick={onIncrease}
            type="button"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          aria-label={`Chat with ${vendor.name}`}
          className="grid h-12 w-12 justify-self-end place-items-center rounded-lg bg-[#eef9f3] text-[#27AE60] transition hover:bg-[#e1f5ea] sm:justify-self-auto"
          onClick={onMessageSeller}
          type="button"
        >
          <ChatIcon color="currentColor" size={19} />
        </button>
        <button
          className="col-span-2 flex h-12 min-w-0 items-center justify-center gap-2 rounded-2xl bg-[#27AE60] px-4 text-[16px] font-bold text-white transition hover:bg-[#1f9c54] sm:col-span-1 sm:text-[18px] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={stock !== undefined && (stock === 0 || quantity > stock)}
          onClick={onAdd}
          type="button"
        >
          Add to Cart <span aria-hidden="true"></span>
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
