import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, TileLayer, Tooltip } from "react-leaflet";
import { divIcon } from "leaflet";

const destinationPin = divIcon({
  className: "order-map-pin",
  html: '<svg width="36" height="44" viewBox="0 0 36 44"><path d="M18 43C13 35 2 24 2 17a16 16 0 0 1 32 0c0 7-11 18-16 26Z" fill="#28B8E9"/><circle cx="18" cy="17" r="7" fill="#F4F4F4"/></svg>',
  iconSize: [36, 44],
  iconAnchor: [18, 44],
});
export function OrderDeliveryMap({
  latitude,
  longitude,
  address,
}: {
  latitude: number;
  longitude: number;
  address: string;
}) {
  const valid =
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;
  return (
    <div className="order-delivery-map [aspect-ratio:1.38] max-h-[850px] rounded-[18px] overflow-hidden [background:#f4f4f4] relative z-[0] [&_>_p]:p-[40px] [&_>_p]:text-center max-[900px]:[aspect-ratio:1] max-[900px]:max-h-[600px] max-[600px]:h-[440px] max-[600px]:[aspect-ratio:auto]">
      {valid ? (
        <MapContainer
          key={`${latitude}:${longitude}`}
          center={[latitude, longitude]}
          zoom={16}
          className="h-full w-full"
          scrollWheelZoom={false}
          aria-label="Delivery destination map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={[latitude, longitude]} icon={destinationPin}>
            <Tooltip permanent direction="top">
              Delivery destination: {address}
            </Tooltip>
          </Marker>
        </MapContainer>
      ) : (
        <p>Delivery coordinates were not provided for this order.</p>
      )}
    </div>
  );
}
