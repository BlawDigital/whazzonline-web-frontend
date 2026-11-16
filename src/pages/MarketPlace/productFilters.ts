import type { Product, ProductCondition } from "../../types/vendor";

export type ProductFilters = {
  minPrice: string;
  maxPrice: string;
  brands: string[];
  conditions: ProductCondition[];
};

export const emptyFilters: ProductFilters = {
  minPrice: "",
  maxPrice: "",
  brands: [],
  conditions: [],
};

export const conditionLabels: Record<ProductCondition, string> = {
  NEW: "New",
  USED: "Used",
  REFURBISHED: "Refurbished",
};

export function activeFilterCount(filters: ProductFilters) {
  return (
    (filters.minPrice.trim() ? 1 : 0) +
    (filters.maxPrice.trim() ? 1 : 0) +
    filters.brands.length +
    filters.conditions.length
  );
}

type Skip = "brand" | "condition" | undefined;

function matches(product: Product, filters: ProductFilters, skip?: Skip) {
  const min = filters.minPrice.trim() === "" ? NaN : Number(filters.minPrice);
  const max = filters.maxPrice.trim() === "" ? NaN : Number(filters.maxPrice);
  if (Number.isFinite(min) && product.price < min) return false;
  if (Number.isFinite(max) && product.price > max) return false;
  if (
    skip !== "brand" &&
    filters.brands.length &&
    !filters.brands.includes((product.brand ?? "").trim())
  )
    return false;
  if (
    skip !== "condition" &&
    filters.conditions.length &&
    !(product.condition && filters.conditions.includes(product.condition))
  )
    return false;
  return true;
}

export function filterProducts(products: Product[], filters: ProductFilters) {
  return products.filter((product) => matches(product, filters));
}

/** Counts per option, computed against every other active filter. */
export function facetCounts(products: Product[], filters: ProductFilters) {
  const brands = new Map<string, number>();
  const conditions = new Map<ProductCondition, number>();
  for (const product of products) {
    const brand = (product.brand ?? "").trim();
    if (brand && matches(product, filters, "brand"))
      brands.set(brand, (brands.get(brand) ?? 0) + 1);
    if (product.condition && matches(product, filters, "condition"))
      conditions.set(
        product.condition,
        (conditions.get(product.condition) ?? 0) + 1,
      );
  }
  // Keep selected options visible even when their count drops to zero.
  for (const brand of filters.brands)
    if (!brands.has(brand)) brands.set(brand, 0);
  for (const condition of filters.conditions)
    if (!conditions.has(condition)) conditions.set(condition, 0);
  return {
    brands: [...brands.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    ),
    conditions: (Object.keys(conditionLabels) as ProductCondition[])
      .filter((key) => conditions.has(key))
      .map((key) => [key, conditions.get(key) ?? 0] as const),
  };
}
