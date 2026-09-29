import { Heart, BadgeCheck } from "lucide-react";

import type { Vendor } from "../../../types/vendor";

export function SellerSummaryCard({
  onVisit,
  vendor,
}: {
  onVisit: () => void;
  vendor: Vendor;
}) {
  return (
    <section className="mt-5 rounded-2xl border border-gray-200 bg-[#fafafa] p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#FF8D28] text-lg font-semibold text-white">
          {vendor.name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate text-[14px] font-semibold text-[#1C1C1C] sm:text-[16px]">
              {vendor.name}
            </p>
            {vendor.verified ? (
              <BadgeCheck className="h-5 w-5 fill-blue-500 text-white" />
            ) : null}
          </div>
          <p className="mt-0.5 text-[12px] text-[#575757]">
            Fashion &amp; lifestyle • Ikeja, Lagos
          </p>
        </div>
        <button
          className="shrink-0 text-[14px] font-semibold text-[#27AE60] hover:underline"
          onClick={onVisit}
          type="button"
        >
          Visit store
        </button>
      </div>
      <div className="mt-4 flex items-center gap-5 border-t border-[#EAEAEA] pt-3 text-[12px] text-[#575757]">
        <span className="flex items-center gap-1">
          <Heart className="h-3.5 w-3.5" /> {vendor.loves.toLocaleString()}{" "}
          loves
        </span>
        <span>Trust count: {vendor.trustCount.toLocaleString()}</span>
      </div>
    </section>
  );
}
