import type { DeliveryAddress } from "../features/checkout/types/checkout";

const endpoint = (
  import.meta.env.VITE_OSM_GEOCODER_URL || "https://nominatim.openstreetmap.org"
).replace(/\/$/, "");
const cache = new Map<string, DeliveryAddress | null>();
let nextRequestAt = 0;
let queue = Promise.resolve();

type Place = { display_name?: string; lat?: string; lon?: string };

// Public Nominatim is only queried for explicit user actions, never on each keystroke.
// Serialize requests and keep them below its one-request-per-second ceiling per browser tab.
function request<T>(path: string): Promise<T> {
  const task = queue.then(async () => {
    const wait = Math.max(0, nextRequestAt - Date.now());
    if (wait)
      await new Promise((resolve) => globalThis.setTimeout(resolve, wait));
    nextRequestAt = Date.now() + 1100;
    const response = await fetch(`${endpoint}${path}`, {
      headers: { Accept: "application/json" },
    });
    if (!response.ok)
      throw new Error(
        "OpenStreetMap location search is unavailable. Try again shortly.",
      );
    return (await response.json()) as T;
  });
  queue = task.then(
    () => undefined,
    () => undefined,
  );
  return task;
}

function placeAddress(place: Place): DeliveryAddress | null {
  const latitude = Number(place.lat);
  const longitude = Number(place.lon);
  if (
    !place.display_name ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  )
    return null;
  return { label: place.display_name, latitude, longitude };
}

export async function searchAddress(
  query: string,
): Promise<DeliveryAddress | null> {
  const normalized = query.trim();
  if (normalized.length < 3) return null;
  const key = `search:${normalized.toLowerCase()}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const results = await request<Place[]>(
    `/search?format=jsonv2&limit=1&countrycodes=ng&q=${encodeURIComponent(normalized)}`,
  );
  const address = results[0] ? placeAddress(results[0]) : null;
  cache.set(key, address);
  return address;
}

export async function reverseAddress(
  latitude: number,
  longitude: number,
): Promise<DeliveryAddress | null> {
  const key = `reverse:${latitude.toFixed(5)}:${longitude.toFixed(5)}`;
  if (cache.has(key)) return cache.get(key) ?? null;
  const result = await request<Place>(
    `/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18`,
  );
  const address = placeAddress(result);
  cache.set(key, address);
  return address;
}

export function currentCoordinates(): Promise<{
  latitude: number;
  longitude: number;
}> {
  if (!navigator.geolocation)
    return Promise.reject(
      new Error("Location is not available in this browser."),
    );
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        }),
      () =>
        reject(
          new Error(
            "Location access was denied. Search for your address instead.",
          ),
        ),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  });
}
