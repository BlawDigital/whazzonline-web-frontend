import {Heart,MapPin,ShieldCheck,} from "lucide-react";
import type { Vendor } from "../../types/vendor";

interface VendorCardProps {
    vendor: Vendor;
    onClick?: () => void;
}

export default function VendorCard({ vendor,onClick }: VendorCardProps) {
    return (
        <article
            onClick={onClick}
            className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
        >
            {/* Vendor image */}
            <div className="h-48 overflow-hidden">
                <img
                    src={vendor.image}
                    alt={vendor.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>

            {/* Content */}
            <div className="p-5">
                {/* Name + verification */}
                <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                        {vendor.name}
                    </h3>

                    {vendor.verified && (
                        <ShieldCheck
                            size={18}
                            className="shrink-0 text-blue-600"
                            aria-label="Verified vendor"
                        />
                    )}
                </div>

                {/* Description */}
                <p className="mt-2 line-clamp-2 text-sm leading-5 text-gray-500">
                    {vendor.description}
                </p>

                {/* Location */}
                <div className="mt-4 flex items-center gap-1.5 text-sm text-gray-500">
                    <MapPin size={16} />

                    <span>{vendor.location}</span>
                </div>
                {/* Vendor stats */}
                <div className="mt-5 flex items-center gap-6 border-t border-gray-100 pt-4">
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        <Heart size={17} strokeWidth={2} />

                        <span className="font-medium text-gray-700">
                            {vendor.loves.toLocaleString()}
                        </span>

                        <span>loves</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        <ShieldCheck size={17} strokeWidth={2} />
                        <span>Trust count: </span>
                        <span className="font-medium text-gray-700">
                            {vendor.trustCount.toLocaleString()}
                        </span>


                    </div>
                </div>
            </div>
        </article>
    );
}