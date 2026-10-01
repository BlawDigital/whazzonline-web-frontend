import { LocateFixed, Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { CommerceBreadcrumb } from "../../../shared/components/CommerceBreadcrumb";
import {
  currentCoordinates,
  reverseAddress,
  searchAddress,
} from "../../../services/osmLocation";
import type { DeliveryAddress } from "../types/checkout";
import { CommerceLayout } from "../components/CommerceLayout";

export default function DeliveryAddressPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const continueWith = (address: DeliveryAddress) =>
    navigate("/checkout/delivery-location", { state: { address } });

  const findAddress = async () => {
    setError(null);
    setBusy(true);
    try {
      const result = await searchAddress(query);
      if (!result)
        return setError(
          "No address matched your search. Try a street and city in Nigeria.",
        );
      continueWith(result);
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

  const locate = async () => {
    setError(null);
    setBusy(true);
    try {
      const coordinates = await currentCoordinates();
      const address = await reverseAddress(
        coordinates.latitude,
        coordinates.longitude,
      );
      if (!address)
        return setError(
          "We could not identify that location. Search for your address instead.",
        );
      continueWith(address);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "We could not get your location.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <CommerceLayout>
      <main className="mx-auto min-h-[62vh] w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        <CommerceBreadcrumb
          items={[
            { label: "Cart", to: "/cart" },
            { label: "Delivery address" },
          ]}
        />
        <section className="mx-auto mt-10 w-full max-w-xl sm:mt-14">
          <h1 className="text-center text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Delivery address
          </h1>
          <form
            className="mt-9"
            onSubmit={(event) => {
              event.preventDefault();
              void findAddress();
            }}
          >
            <label className="relative block">
              <Search
                className="absolute left-5 top-1/2 -translate-y-1/2 text-[#a0a0a0]"
                size={18}
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search street and city in Nigeria..."
                aria-label="Delivery address"
                className="h-14 w-full rounded-full border border-[#e6e6e6] bg-[#fafafa] pl-13 pr-5 text-sm outline-none transition focus:border-[#20ad65] focus:ring-2 focus:ring-green-100"
              />
            </label>
            <button
              type="submit"
              disabled={busy || query.trim().length < 3}
              className="mt-4 h-12 w-full rounded-full bg-[#24b56a] text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? "Finding address..." : "Find address on map"}
            </button>
          </form>
          <button
            type="button"
            disabled={busy}
            onClick={() => void locate()}
            className="mt-4 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-[#e6f7ee] text-sm font-medium text-[#20ad65] disabled:opacity-50"
          >
            <LocateFixed size={18} /> Use your current location
          </button>
          {error ? (
            <p role="alert" className="mt-4 text-sm text-red-600">
              {error}
            </p>
          ) : null}
        </section>
      </main>
    </CommerceLayout>
  );
}
