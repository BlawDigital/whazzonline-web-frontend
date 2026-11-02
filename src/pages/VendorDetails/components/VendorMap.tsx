import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  TileLayer,
  Tooltip,
} from "react-leaflet";
import { divIcon } from "leaflet";

import { MapPin, X } from "lucide-react";
import type { Vendor } from "../../../types/vendor";
import { searchAddress } from "../../../services/osmLocation";
import { MediaImage } from "../../../shared/media/MediaImage";
const storePin = divIcon({
  className: "store-map-pin",
  html: '<svg width="36" height="44" viewBox="0 0 36 44" aria-hidden="true"><path d="M18 43C13 35 2 24 2 17a16 16 0 0 1 32 0c0 7-11 18-16 26Z" fill="#28B8E9"/><circle cx="18" cy="17" r="7" fill="#F4F4F4"/></svg>',
  iconSize: [36, 44],
  iconAnchor: [18, 44],
  tooltipAnchor: [0, -38],
});
export function VendorMap({
  vendor,
  showPhoto = true,
  markerStyle = "circle",
}: {
  vendor: Vendor;
  showPhoto?: boolean;
  markerStyle?: "circle" | "pin";
}) {
  const [point, setPoint] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [error, setError] = useState("");
  const [approximate, setApproximate] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let active = true;
    const address = vendor.mapAddress || vendor.location;
    searchAddress(address)
      .then(async (result) => {
        if (result || address === vendor.location) return result;
        const fallback = await searchAddress(vendor.location);
        if (fallback && active) setApproximate(true);
        return fallback;
      })
      .then((result) => {
        if (!active) return;
        if (result) setPoint(result);
        else setError("We could not pinpoint this store on the map.");
      })
      .catch(() => {
        if (active) setError("The map location is temporarily unavailable.");
      });
    return () => {
      active = false;
    };
  }, [vendor.location, vendor.mapAddress]);
  return (
    <section className="mt-8" aria-label={`${vendor.name} location`}>
      <h2 className="mb-4 text-base font-medium text-gray-800">Location</h2>
      <div className="relative h-[360px] overflow-hidden rounded-2xl bg-gray-100 sm:h-[560px] lg:h-[720px]">
        {point ? (
          <MapContainer
            key={`${point.latitude}:${point.longitude}`}
            center={[point.latitude, point.longitude]}
            zoom={16}
            scrollWheelZoom={false}
            className="h-full w-full"
            aria-label={`Map of ${vendor.name}`}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {markerStyle === "pin" ? (
              <Marker
                position={[point.latitude, point.longitude]}
                icon={storePin}
              >
                <Tooltip
                  permanent
                  direction="top"
                  className="store-map-label [&.leaflet-tooltip]:[background:transparent] [&.leaflet-tooltip]:[border:none] [&.leaflet-tooltip]:shadow-[none] [&.leaflet-tooltip]:[color:#222] [&.leaflet-tooltip]:[font:500_20px_Poppins,_sans-serif] [&.leaflet-tooltip::before]:hidden"
                >
                  {approximate ? `${vendor.name} · area` : vendor.name}
                </Tooltip>
              </Marker>
            ) : (
              <CircleMarker
                center={[point.latitude, point.longitude]}
                radius={12}
                pathOptions={{
                  color: "#0284c7",
                  fillColor: "#38bdf8",
                  fillOpacity: 1,
                }}
              >
                <Tooltip permanent direction="top">
                  {approximate ? `${vendor.name} · area` : vendor.name}
                </Tooltip>
              </CircleMarker>
            )}
          </MapContainer>
        ) : (
          <div className="grid h-full place-items-center px-6 text-center text-sm text-gray-600">
            {error || "Finding this store on the map…"}
          </div>
        )}
      </div>
      <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
        <MapPin size={16} />
        {vendor.mapAddress || vendor.location}
        {approximate ? " · Approximate area" : ""}
      </p>
      {showPhoto && (
        <button
          className="mt-4 flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          onClick={() => setOpen(true)}
          type="button"
        >
          <MediaImage
            src={vendor.logo || vendor.image}
            kind="avatar"
            alt=""
            className="h-6 w-6 rounded-full object-contain"
          />
          View store photo
        </button>
      )}
      {open ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4"
          role="presentation"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-[min(32rem,calc(100dvh-112px))] max-w-full"
            role="dialog"
            aria-modal="true"
            aria-label={`${vendor.name} photo`}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close photo"
              className="absolute -top-12 right-0 rounded-full bg-white p-2 text-black"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
            <MediaImage
              src={vendor.logo || vendor.image}
              kind="vendor"
              alt={vendor.name}
              className="aspect-square w-full rounded-full object-contain"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
