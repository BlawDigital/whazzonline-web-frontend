import { Heart, MapPin, BadgeCheck, Shield } from "lucide-react";

import type { Vendor } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

type VendorStoreHeroProps = {
  loved: boolean;
  onToggleLove: () => void;
  vendor: Vendor;
};

export function VendorStoreHero({
  loved,
  onToggleLove,
  vendor,
}: VendorStoreHeroProps) {
  const loveCount = vendor.loves + (loved ? 1 : 0);

  return (
    <section className="relative isolate mt-7 min-h-72 overflow-hidden rounded-2xl bg-gray-100 sm:min-h-87.5">
      <MediaImage
        alt=""
        kind="vendor"
        className="absolute inset-0 h-full w-full object-cover"
        src={vendor.image}
      />
      <div className="absolute inset-0 bg-linear-to-b from-black/5 via-transparent to-black/5" />
      <div className="absolute inset-x-0 bottom-0 min-h-[58%] border-t border-white/60 bg-white/90 px-5 pb-6 pt-16 backdrop-blur-[3px] sm:px-7 sm:pt-20">
        <div className="absolute -top-14 left-5 h-28 w-28 overflow-hidden rounded-full border-[7px] border-white bg-[#fff5ef] shadow-sm sm:-top-16 sm:left-7 sm:h-32 sm:w-32">
          <MediaImage
            src={vendor.logo}
            kind="avatar"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex items-start justify-between gap-5">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <h1 className="text-[18px] font-medium text-[#1C1C1C] sm:text-[24px]">
                {vendor.name}
              </h1>
              {vendor.verified ? (
                <BadgeCheck
                  aria-label="Verified seller"
                  className="h-7 w-7 fill-blue-500 text-white"
                />
              ) : null}
            </div>
            <p className="mt-1 text-[14px] leading-5 text-[#1C1C1CCC] sm:text-[16px]">
              {vendor.description}
            </p>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-500 sm:text-sm">
              <MapPin className="h-3.5 w-3.5" />
              <span>{vendor.location}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-gray-500 sm:text-sm">
              <button
                type="button"
                onClick={onToggleLove}
                aria-pressed={loved}
                className="mt-1 flex items-center gap-1 text-xs text-gray-500 transition hover:text-red-500 sm:text-sm"
              >
                <Heart
                  className={`h-3.5 w-3.5 ${loved ? "fill-red-500 text-red-500" : ""}`}
                />
                <span>{loveCount.toLocaleString()} loves</span>
              </button>
              <div className="mt-1 flex items-center gap-1 text-xs text-gray-500 sm:text-sm">
                <Shield className="h-3.5 w-3.5" />
                <span>Trust count: {vendor.trustCount.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
