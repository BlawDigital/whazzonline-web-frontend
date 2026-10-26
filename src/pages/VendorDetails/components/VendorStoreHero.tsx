import { MapPin, BadgeCheck } from "lucide-react";
import type { Vendor } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";
import { BuyerMerchantMenu } from "../../../features/merchants/BuyerMerchantMenu";
import { PublicMerchantStoryAvatar } from "../../../features/merchants/WhazzStories";

export function VendorStoreHero({ vendor }: { vendor: Vendor }) {
  return (
    <section className="relative isolate mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 sm:h-[340px]">
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <MediaImage
          alt=""
          kind="vendor"
          className="absolute inset-0 h-full w-full object-cover"
          src={vendor.image}
        />
        <div className="absolute inset-x-0 bottom-0 h-[62%] border-t border-white/60 bg-white/95 backdrop-blur-[2px]" />
      </div>
      <div className="relative ml-4 mt-20 h-24 w-24 sm:absolute sm:left-4 sm:top-5 sm:ml-0 sm:mt-0 sm:h-32 sm:w-32">
        <PublicMerchantStoryAvatar
          merchantId={vendor.id}
          name={vendor.name}
          logo={vendor.logo}
        />
      </div>
      <div className="relative px-4 pb-6 pt-3 pr-16 sm:absolute sm:bottom-5 sm:left-4 sm:right-16 sm:max-w-xl sm:p-0">
        <div className="flex items-center gap-2">
          <h1 className="text-[20px] font-medium text-[#1c1c1c]">
            {vendor.name}
          </h1>
          {vendor.verified && (
            <BadgeCheck
              aria-label="Verified seller"
              className="h-5 w-5 fill-blue-500 text-white"
            />
          )}
        </div>
        <p className="mt-1 line-clamp-3 text-[13px] leading-5 text-[#505050]">
          {vendor.description}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1 text-[13px] text-[#888]">
          {!!vendor.categories.length && (
            <>
              <span>{vendor.categories.join(" & ")}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <MapPin size={14} />
          <span>{vendor.location}</span>
        </div>
        <div className="mt-1 flex flex-wrap gap-2 text-[12px]">
          <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-600">
            {vendor.loves.toLocaleString()} loves
          </span>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[#008eff]">
            {vendor.trustCount.toLocaleString()} Trustees
          </span>
        </div>
      </div>
      <div className="absolute bottom-10 right-4 sm:right-[7%]">
        <BuyerMerchantMenu
          key={vendor.id}
          merchantId={vendor.id}
          name={vendor.name}
        />
      </div>
    </section>
  );
}
