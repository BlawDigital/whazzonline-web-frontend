import {
    Heart,
    MapPin,
    ShieldCheck,
} from "lucide-react";

import type { Vendor } from "../../types/vendor";
import { MediaImage } from "../../shared/media/MediaImage";

interface VendorCardProps {
    vendor: Vendor;
    onClick?: () => void;
}

export default function VendorCard({
    vendor,
    onClick,
}: VendorCardProps) {
    return (
        <article
            onClick={onClick}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-[#F4F4F4] transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
        >
            {/* Vendor image */}
            <div className="relative h-28 overflow-visible">
                <MediaImage
                    src={vendor.image}
                    kind="vendor"
                    alt={vendor.name}
                    className="h-full w-full rounded-t-2xl object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Vendor profile image */}
                <div className="absolute -bottom-7 left-4 h-14 w-14 overflow-hidden rounded-full border-4 border-white bg-white shadow-md">
                    <MediaImage
                        src={vendor.logo || vendor.image}
                        kind="avatar"
                        // Make this image the vendor profile image when UI/UX
                        // has made vendor upload screens.
                        alt={`${vendor.name} profile`}
                        className="h-full w-full object-cover"
                    />
                </div>
            </div>

            {/* Content */}
            <div className="p-1 pt-9">
                {/* Name + verification */}
                <div className="flex items-center gap-1.5">
                    <h3 className="text-base font-semibold leading-tight text-gray-900">
                        {vendor.name}
                    </h3>

                    {vendor.verified && (
                        <ShieldCheck
                            size={16}
                            className="shrink-0 text-blue-600"
                            aria-label="Verified vendor"
                        />
                    )}
                </div>

                {/* Description */}
                <p className="mt-1 line-clamp-1 text-xs leading-4 text-gray-500">
                    {vendor.description}
                </p>

                {/* Location */}
                <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                    <MapPin size={13} />
                    <span>{vendor.location}</span>
                </div>

                {/* Vendor stats */}
                <div className="mt-2.5 flex items-center gap-4 border-t border-gray-200 pt-2">
                    <div className="flex items-center gap-1 text-[11px] text-gray-500">
                        <Heart size={14} strokeWidth={2} />

                        <span className="font-medium text-gray-700">
                            {vendor.loves.toLocaleString()}
                        </span>

                        <span>loves</span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-gray-500">
                        <ShieldCheck size={14} strokeWidth={2} />

                        <span>Trust:</span>

                        <span className="font-medium text-gray-700">
                            {vendor.trustCount.toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>
        </article>
    );
}
