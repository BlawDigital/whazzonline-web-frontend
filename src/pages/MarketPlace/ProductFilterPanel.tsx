import { useMemo } from "react";
import type { Product, ProductCondition } from "../../types/vendor";
import {
  activeFilterCount,
  conditionLabels,
  emptyFilters,
  facetCounts,
  type ProductFilters,
} from "./productFilters";

function toggle<T>(list: T[], value: T) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function ProductFilterPanel({
  products,
  filters,
  onChange,
}: {
  products: Product[];
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
}) {
  const facets = useMemo(
    () => facetCounts(products, filters),
    [products, filters],
  );
  const active = activeFilterCount(filters);
  return (
    <form
      aria-label="Filter products"
      onSubmit={(event) => event.preventDefault()}
      className="space-y-5 rounded-xl border border-gray-200 p-4 text-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Filters</h2>
        <button
          type="button"
          disabled={!active}
          onClick={() => onChange(emptyFilters)}
          className="text-xs font-semibold text-green-700 disabled:text-gray-400"
        >
          Clear all{active ? ` (${active})` : ""}
        </button>
      </div>

      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase text-gray-500">
          Price (₦)
        </legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            inputMode="numeric"
            aria-label="Minimum price"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
            className="w-full rounded-md border border-gray-200 px-2 py-2"
          />
          <span aria-hidden>–</span>
          <input
            type="number"
            min={0}
            inputMode="numeric"
            aria-label="Maximum price"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
            className="w-full rounded-md border border-gray-200 px-2 py-2"
          />
        </div>
      </fieldset>

      {!!facets.conditions.length && (
        <fieldset>
          <legend className="mb-2 text-xs font-semibold uppercase text-gray-500">
            Condition
          </legend>
          {facets.conditions.map(([key, count]) => (
            <label key={key} className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={filters.conditions.includes(key as ProductCondition)}
                onChange={() =>
                  onChange({
                    ...filters,
                    conditions: toggle(
                      filters.conditions,
                      key as ProductCondition,
                    ),
                  })
                }
              />
              <span className="flex-1">{conditionLabels[key]}</span>
              <span className="text-xs text-gray-500">({count})</span>
            </label>
          ))}
        </fieldset>
      )}

      {!!facets.brands.length && (
        <fieldset>
          <legend className="mb-2 text-xs font-semibold uppercase text-gray-500">
            Brand
          </legend>
          <div className="max-h-56 overflow-y-auto pr-1">
            {facets.brands.map(([brand, count]) => (
              <label key={brand} className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  checked={filters.brands.includes(brand)}
                  onChange={() =>
                    onChange({
                      ...filters,
                      brands: toggle(filters.brands, brand),
                    })
                  }
                />
                <span className="flex-1 truncate">{brand}</span>
                <span className="text-xs text-gray-500">({count})</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </form>
  );
}
