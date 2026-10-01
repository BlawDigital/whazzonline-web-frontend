import { Heart, MapPin, ShieldCheck } from "lucide-react";

import type { Vendor } from "../../types/vendor";

interface VendorCardProps {
    vendor: Vendor;
    onClick?: () => void;
}

export default function VendorCard({ vendor, onClick }: VendorCardProps) {
    return (
        <article
            onClick={onClick}
            className="group relative cursor-pointer overflow-hidden rounded-[20px] border border-[#F5F5F5] bg-[#F4F4F4] font-[Poppins] transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
        >
            {/* Banner (Figma: 84px high) */}
            <div className="h-[84px] overflow-hidden bg-white">
                <img
                    src={vendor.image}
                    alt={vendor.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>

            {/* Vendor profile image (Figma: 79px, 20px from top & left) */}
            <div className="absolute left-5 top-5 h-[79px] w-[79px] overflow-hidden rounded-full border-2 border-white bg-[#E7E7E7]">
                <img
                    src={vendor.image}
                    // Make this image the vendor profile image when UI/UX
                    // has made vendor upload screens.
                    alt={`${vendor.name} profile`}
                    className="h-full w-full object-cover"
                />
            </div>

            {/* Content (Figma: 20px side padding, 8px below avatar, 4px row gap) */}
            <div className="flex flex-col gap-1 px-5 pb-5 pt-6">
                {/* Name + verification */}
                <div className="flex items-center gap-1">
                    <h3 className="text-sm font-medium leading-[22px] text-[#1C1C1C]">
                        {vendor.name}
                    </h3>

                    {vendor.verified && (
                        <ShieldCheck
                            size={16}
                            className="shrink-0 text-[#0B84FE]"
                            aria-label="Verified vendor"
                        />
                    )}
                </div>

                {/* Description */}
                <p className="line-clamp-1 text-xs leading-[18px] text-[#1C1C1C]/80">
                    {vendor.description}
                </p>

                {/* Location */}
                <div className="flex items-center gap-1 text-xs leading-[18px] text-[#545454]/80">
                    <MapPin size={12} className="shrink-0 text-[#444444]/60" />
                    <span>{vendor.location}</span>
                </div>

                {/* Vendor stats */}
                <div className="flex items-center gap-2 text-[10px] leading-[15px] text-[#444444]/60">
                    <div className="flex items-center gap-0.5">
                        <Heart size={12} />
                        <span>{vendor.loves.toLocaleString()} loves</span>
                    </div>

                    <div className="flex items-center gap-0.5">
                        <ShieldCheck size={12} />
                        <span>Trust count: {vendor.trustCount.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </article>
    );
}