import { Check, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

import {
  COUNTRY_OPTIONS,
  getFlagUrl,
  type CountryOption,
} from "../../data/countries";

type CountryPickerProps = {
  onClose: () => void;
  onSelect: (country: CountryOption) => void;
  selectedCountry: CountryOption;
};

export function CountryPicker({
  onClose,
  onSelect,
  selectedCountry,
}: CountryPickerProps) {
  const [query, setQuery] = useState("");
  const countries = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return COUNTRY_OPTIONS;
    return COUNTRY_OPTIONS.filter(
      (country) =>
        country.name.toLowerCase().includes(value) ||
        country.iso.toLowerCase().includes(value) ||
        country.dialCode.includes(value),
    );
  }, [query]);

  return (
    <div
      aria-labelledby="country-picker-title"
      aria-modal="true"
      className="fixed inset-0 z-50 grid place-items-center bg-black/35 p-4"
      role="dialog"
    >
      <section className="flex max-h-[min(650px,85dvh)] w-full max-w-[430px] flex-col overflow-hidden rounded-[18px] bg-white shadow-card">
        <header className="flex items-center justify-between border-b border-surface-muted px-5 py-4">
          <h2
            className="text-[16px] font-medium text-ink"
            id="country-picker-title"
          >
            Select country
          </h2>
          <button
            aria-label="Close country picker"
            className="rounded-full p-2 hover:bg-surface-muted"
            onClick={onClose}
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <label className="mx-5 mt-4 flex h-11 items-center rounded-control bg-surface-subtle px-3 focus-within:ring-2 focus-within:ring-brand">
          <Search className="h-4 w-4 text-ink-muted" />
          <span className="sr-only">Search countries</span>
          <input
            autoFocus
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-[11px] outline-none"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search country or dial code"
            value={query}
          />
        </label>
        <div className="mt-3 overflow-y-auto px-3 pb-4">
          {countries.map((country) => (
            <button
              className="flex w-full items-center gap-3 rounded-control px-3 py-3 text-left hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              key={country.iso}
              onClick={() => onSelect(country)}
              type="button"
            >
              <img
                alt={`${country.name} flag`}
                className="h-[18px] w-6 rounded-[2px] object-cover"
                loading="lazy"
                src={getFlagUrl(country.iso)}
              />
              <span className="min-w-0 flex-1 truncate text-[11px] text-ink">
                {country.name}
              </span>
              <span className="text-[10px] text-ink-muted">
                {country.dialCode}
              </span>
              {country.iso === selectedCountry.iso ? (
                <Check className="h-4 w-4 text-brand" />
              ) : (
                <span className="w-4" />
              )}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
