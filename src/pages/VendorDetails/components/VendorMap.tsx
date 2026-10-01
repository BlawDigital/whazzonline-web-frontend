import { useEffect, useState } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, X } from "lucide-react";

import type { Vendor } from "../../../types/vendor";
import { searchAddress } from "../../../services/osmLocation";
import { MediaImage } from "../../../shared/media/MediaImage";

export function VendorMap({ vendor }: { vendor: Vendor }) {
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
      <button
        className="mt-4 flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        onClick={() => setOpen(true)}
        type="button"
      >
        <MediaImage
          src={vendor.logo || vendor.image}
          kind="avatar"
          alt=""
          className="h-6 w-6 rounded-full object-cover"
        />
        View store photo
      </button>
      {open ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/65 p-4"
          role="presentation"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-lg"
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
              className="aspect-square w-full rounded-full object-cover"
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
