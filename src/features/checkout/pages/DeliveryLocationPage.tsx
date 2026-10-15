import { MapPin, Search } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { reverseAddress, searchAddress } from "../../../services/osmLocation";
import { CommerceLayout } from "../components/CommerceLayout";
import { DeliveryMap } from "../components/DeliveryMap";
import type { DeliveryAddress } from "../types/checkout";
function isAddress(value: unknown): value is DeliveryAddress {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<DeliveryAddress>;
  return (
    typeof candidate.label === "string" &&
    !!candidate.label &&
    typeof candidate.latitude === "number" &&
    Number.isFinite(candidate.latitude) &&
    typeof candidate.longitude === "number" &&
    Number.isFinite(candidate.longitude)
  );
}
export default function DeliveryLocationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const initial = (
    location.state as {
      address?: unknown;
    } | null
  )?.address;
  const [address, setAddress] = useState<DeliveryAddress | null>(
    isAddress(initial) ? initial : null,
  );
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const findAddress = async () => {
    setError(null);
    setBusy(true);
    try {
      const result = await searchAddress(query);
      if (!result)
        return setError(
          "No address matched your search. Try a street and city in Nigeria.",
        );
      setAddress(result);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We could not find that address.",
      );
    } finally {
      setBusy(false);
    }
  };
  const choosePoint = async (latitude: number, longitude: number) => {
    setError(null);
    setBusy(true);
    try {
      const result = await reverseAddress(latitude, longitude);
      if (!result)
        return setError(
          "That point has no address. Choose another nearby point.",
        );
      setAddress(result);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We could not identify that point.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-7 lg:px-10">
        <p className="text-xs font-medium uppercase tracking-wide text-[#5b5b5b]">
          Location
        </p>
        {!address ? (
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-8 text-center">
            <h1 className="text-lg font-semibold">
              Choose a real delivery location
            </h1>
            <p className="mt-2 text-sm text-[#666]">
              Search for an address or use your current location first.
            </p>
            <button
              type="button"
              onClick={() => navigate("/checkout/delivery-address")}
              className="mt-5 rounded-xl bg-[#24b56a] px-6 py-3 text-sm font-semibold text-white"
            >
              Choose address
            </button>
          </div>
        ) : (
          <section className="relative mt-4 h-[620px] overflow-hidden rounded-2xl bg-[#ecebe8]">
            <DeliveryMap
              address={address}
              onChoose={(latitude, longitude) =>
                void choosePoint(latitude, longitude)
              }
            />
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-52 left-4 z-[500] rounded bg-white/95 px-2 py-1 text-[10px] text-[#333] shadow sm:bottom-2"
            >
              © OpenStreetMap contributors
            </a>
            <aside className="absolute left-4 right-4 top-4 z-[500] rounded-xl bg-white/95 p-4 shadow-lg backdrop-blur sm:right-auto sm:w-80">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  void findAddress();
                }}
                className="flex gap-2"
              >
                <label className="relative min-w-0 flex-1">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]"
                    size={15}
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-10 w-full rounded-full bg-[#f8f8f8] pl-10 pr-3 text-xs outline-none focus:ring-2 focus:ring-green-100"
                    placeholder="Search another location..."
                    aria-label="Search another location"
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy || query.trim().length < 3}
                  className="rounded-full bg-[#24b56a] px-3 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Find
                </button>
              </form>
              <p className="mt-3 text-xs text-[#666]">
                Drag the map and click to refine your delivery point.
              </p>
              {error ? (
                <p role="alert" className="mt-3 text-xs text-red-600">
                  {error}
                </p>
              ) : null}
            </aside>
            <aside className="absolute bottom-4 left-4 right-4 z-[500] rounded-xl bg-white p-5 shadow-xl sm:bottom-auto sm:left-auto sm:right-6 sm:top-16 sm:w-80 sm:p-6">
              <h1 className="text-sm font-semibold">Confirm location</h1>
              <p className="mt-4 text-sm leading-5 text-[#555]">
                {address.label}
              </p>
              <p className="mt-2 text-xs text-[#888]">
                {address.latitude.toFixed(5)}, {address.longitude.toFixed(5)}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  navigate("/checkout/payment", { state: { address } })
                }
                className="mt-5 h-12 w-full rounded-xl bg-[#24b56a] text-sm font-semibold text-white hover:bg-[#1f9e5d] disabled:opacity-50"
              >
                {busy ? "Finding location..." : "Save and continue"}
              </button>
            </aside>
          </section>
        )}
        <p className="mt-4 flex items-center gap-2 text-xs text-[#666]">
          <MapPin size={13} /> Map data © OpenStreetMap contributors
        </p>
      </main>
    </CommerceLayout>
  );
}
