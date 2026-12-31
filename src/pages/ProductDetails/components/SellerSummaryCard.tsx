import { Heart, BadgeCheck } from "lucide-react";

import { ChatIcon } from "../../../assets/icons";
import type { Vendor } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

export function SellerSummaryCard({
  onVisit,
  onMessage,
  vendor,
}: {
  onVisit: () => void;
  onMessage: () => void;
  vendor: Vendor;
}) {
  return (
    <section className="mt-5 w-full min-w-0 rounded-2xl border border-gray-200 bg-white p-3.5 shadow-sm sm:p-5">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-4">
        <MediaImage
          src={vendor.logo}
          kind="avatar"
          alt=""
          className="h-11 w-11 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 [overflow-wrap:anywhere]">
          <div className="flex items-center gap-1.5">
            <p className="text-[15px] font-semibold leading-snug text-[#1C1C1C] sm:text-[16px]">
              {vendor.name}
            </p>
            {vendor.verified ? (
              <BadgeCheck className="h-5 w-5 shrink-0 fill-blue-500 text-white" />
            ) : null}
          </div>
          <p className="mt-0.5 text-[12px] text-[#575757]">
            {[vendor.categories.join(" & "), vendor.location]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <div className="col-span-full grid grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onMessage}
            className="inline-flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-full bg-[#e7f7ee] px-2 text-[13px] font-medium text-[#085e55] hover:bg-[#d8f3e5] sm:text-sm"
            aria-label={`Message ${vendor.name}`}
          >
            <ChatIcon color="#27AE60" size={18} /> Message
          </button>
          <button
            className="min-h-11 min-w-0 rounded-full border border-[#085e55] px-2 text-[13px] font-medium text-[#085e55] hover:bg-[#f2faf7] sm:text-sm"
            onClick={onVisit}
            type="button"
          >
            View Vendor
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#EAEAEA] pt-3 text-[12px] text-[#575757]">
        <span className="flex items-center gap-1 text-red-600">
          <Heart className="h-3.5 w-3.5" /> {vendor.loves.toLocaleString()}{" "}
          loves
        </span>
        <span className="text-[#008eff]">
          {vendor.trustCount.toLocaleString()} Trustees
        </span>
      </div>
    </section>
  );
}
