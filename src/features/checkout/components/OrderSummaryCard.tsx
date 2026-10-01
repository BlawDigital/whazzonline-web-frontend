import { CreditCard } from "lucide-react";

import { DELIVERY_FEE, SERVICE_CHARGE } from "../constants/checkout";
import { formatNaira } from "../utils/currency";

type Props = {
  itemCount: number;
  subtotal: number;
  onCheckout?: () => void;
  onChangeLocation?: () => void;
  compact?: boolean;
};

export function OrderSummaryCard({
  itemCount,
  subtotal,
  onCheckout,
  onChangeLocation,
  compact = false,
}: Props) {
  const total = subtotal + DELIVERY_FEE + SERVICE_CHARGE;
  return (
    <section
      className={`rounded-xl border border-[#dedede] bg-[#fafafa] ${compact ? "p-5 sm:p-7" : "p-5 sm:p-6"}`}
    >
      <h2 className="text-[18px] font-[700] text-[#1C1C1C] sm:text-[20px]">
        Order Summary
      </h2>
      <div className="mt-5 space-y-4 text-[14px] font-[400] text-[#545454] sm:text-[16px]">
        <div className="flex justify-between gap-4">
          <span>Subtotal ({itemCount} items)</span>
          <span className="text-left font-[500] text-[16px] text-[#1C1C1C]">
            {formatNaira(subtotal)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Delivery Fee</span>
          <span className="text-left font-[500] text-[16px] text-[#1C1C1C]">
            {formatNaira(DELIVERY_FEE)}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Service Charge</span>
          <span className="text-left font-[500] text-[16px] text-[#1C1C1C]">
            {formatNaira(SERVICE_CHARGE)}
          </span>
        </div>
      </div>
      <div className="my-5 border-t border-[#e8e8e8]" />
      <div className="flex items-center justify-between gap-4 text-[16px] font-[700] text-[#1C1C1C] sm:text-[18px]">
        <span>Total Amount</span>
        <span className="text-[24px] font-[700] text-[#20ad65]">
          {formatNaira(total)}
        </span>
      </div>
      {onCheckout ? (
        <div className="mt-6 flex flex-col items-center space-y-3">
          <button
            type="button"
            onClick={onCheckout}
            className="h-12 min-w-[260px] rounded-[10px/20px] bg-[#24b56a] text-[18px] font-[700] text-white transition hover:bg-[#1f9e5d]"
          >
            Proceed to Checkout
          </button>
          {onChangeLocation ? (
            <button
              type="button"
              onClick={onChangeLocation}
              className="h-12 min-w-[260px] rounded-[10px/20px] bg-[#24b56a] text-[18px] font-[700] text-white transition hover:bg-[#1f9e5d]"
            >
              Change Delivery Location
            </button>
          ) : null}
        </div>
      ) : null}
      <div
        className="mt-5 flex flex-nowrap items-center justify-center gap-2 text-[#888]"
        aria-label="Accepted payment cards"
      >
        {["VISA", "MC", "PAY"].map((label) => (
          <span
            key={label}
            className="grid h-5 min-w-8 place-items-center rounded bg-[#8f8f8f] px-1 text-[7px] font-bold text-white"
          >
            {label}
          </span>
        ))}
        <CreditCard
          fill="#8f8f8f"
          color="#FFFFFF"
          className="h-10 w-8 shrink-0"
        />
      </div>
    </section>
  );
}
