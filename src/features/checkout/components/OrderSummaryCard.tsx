import { DELIVERY_FEE, SERVICE_CHARGE } from "../constants/checkout";
import { formatNaira } from "../utils/currency";
import type { CheckoutQuote } from "../../../api/commerce.api";

type Props = {
  itemCount: number;
  subtotal: number;
  onCheckout?: () => void;
  onChangeLocation?: () => void;
  compact?: boolean;
  quote?: CheckoutQuote;
};

export function OrderSummaryCard({
  itemCount,
  subtotal,
  onCheckout,
  onChangeLocation,
  compact = false,
  quote,
}: Props) {
  const total = quote?.total ?? subtotal + DELIVERY_FEE + SERVICE_CHARGE;
  return (
    <section
      className={`rounded-xl border border-[#dedede] bg-[#fafafa] ${compact ? "p-5 sm:p-7" : "p-5 sm:p-6"}`}
    >
      <h2 className="text-[18px] font-bold text-[#1C1C1C] sm:text-[20px]">
        Order Summary
      </h2>
      <div className="mt-5 space-y-4 text-[14px] font-normal text-[#545454] sm:text-[16px]">
        <div className="flex justify-between gap-4">
          <span>Subtotal ({itemCount} items)</span>
          <span className="text-left font-medium text-[16px] text-[#1C1C1C]">
            {formatNaira(quote?.subtotal ?? subtotal)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Delivery fee if agreed with merchant</span>
          <span className="text-left font-medium text-[16px] text-[#1C1C1C]">
            {formatNaira(quote?.deliveryFee ?? DELIVERY_FEE)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Service Charge</span>
          <span className="text-left font-medium text-[16px] text-[#1C1C1C]">
            {formatNaira(quote?.serviceFee ?? SERVICE_CHARGE)}
          </span>
        </div>
      </div>
      {!!quote?.discount && (
        <p className="mt-4 flex justify-between text-sm font-semibold text-green-700">
          <span>Offer savings included</span>
          <span>−{formatNaira(quote.discount)}</span>
        </p>
      )}
      <div className="my-5 border-t border-[#e8e8e8]" />
      <div className="flex items-center justify-between gap-4 text-[16px] font-bold text-[#1C1C1C] sm:text-[18px]">
        <span>Total Amount</span>
        <span className="text-[24px] font-bold text-[#20ad65]">
          {formatNaira(total)}
        </span>
      </div>
      {onCheckout ? (
        <div className="mt-6 flex flex-col items-center space-y-3">
          <button
            type="button"
            onClick={onCheckout}
            className="min-h-12 w-full rounded-2xl bg-[#27AE60] px-4 py-3 text-base font-bold text-white transition hover:bg-[#1f9c54]"
          >
            Proceed to Checkout
          </button>
          {onChangeLocation ? (
            <button
              type="button"
              onClick={onChangeLocation}
              className="min-h-12 w-full rounded-2xl bg-[#27AE60] px-4 py-3 text-base font-bold text-white transition hover:bg-[#1f9c54]"
            >
              Change Delivery Location
            </button>
          ) : null}
        </div>
      ) : null}
      <p className="mt-5 text-center text-xs text-gray-500">
        Pay the merchant directly.
      </p>
    </section>
  );
}
