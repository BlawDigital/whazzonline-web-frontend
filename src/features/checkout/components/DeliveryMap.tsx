import { useEffect } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

import type { DeliveryAddress } from "../types/checkout";

function MapInteraction({
  address,
  onChoose,
}: {
  address: DeliveryAddress;
  onChoose: (latitude: number, longitude: number) => void;
}) {
  const map = useMap();
  useEffect(() => {
    map.setView(
      [address.latitude, address.longitude],
      Math.max(map.getZoom(), 15),
    );
  }, [address.latitude, address.longitude, map]);
  useMapEvents({
    click: (event) => onChoose(event.latlng.lat, event.latlng.lng),
  });
  return (
    <CircleMarker
      center={[address.latitude, address.longitude]}
      radius={9}
      pathOptions={{ color: "#137c43", fillColor: "#24b56a", fillOpacity: 0.9 }}
    />
  );
}

export function DeliveryMap({
  address,
  onChoose,
}: {
  address: DeliveryAddress;
  onChoose: (latitude: number, longitude: number) => void;
}) {
  return (
    <MapContainer
      center={[address.latitude, address.longitude]}
      zoom={15}
      scrollWheelZoom
      attributionControl={false}
      className="h-full w-full"
      aria-label="OpenStreetMap delivery location"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapInteraction address={address} onChoose={onChoose} />
    </MapContainer>
  );
}
