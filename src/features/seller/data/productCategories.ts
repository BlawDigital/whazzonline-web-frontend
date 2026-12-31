import { VENDOR_CATEGORY_OPTIONS } from "./storeOptions";

type CategorizedProduct = {
  category: string;
  storeCategory?: string;
  categoryPath?: string[];
  subCategories?: string[];
  aisleName?: string;
};

const standardLabels = [
  ...Object.values(VENDOR_CATEGORY_OPTIONS).flat(),
  "Electronics",
  "Brooches and Bowties",
  "Hats and Hair Fascinators",
  "Home & Gardens",
  "Beauty & Health",
  "Baby, Kids & Toys",
];
const categoriesByName = new Map(
  standardLabels.map((label) => [label.toLowerCase(), label]),
);

export function standardCategory(product: CategorizedProduct) {
  const name = product.subCategories?.[0] ??
    (product.subCategories ? undefined : product.categoryPath?.[1]) ??
    product.storeCategory ?? product.category;
  return categoriesByName.get(name.trim().replace(/\s+/g, " ").toLowerCase()) ?? "";
}

export function categoryOptions(products: CategorizedProduct[]) {
  return [...new Set(products.map(standardCategory).filter(Boolean))].sort();
}

export function productAisle(product: CategorizedProduct) {
  if (product.subCategories) return product.aisleName ?? "";
  const path = product.categoryPath ?? [];
  const last = path[path.length - 1];
  return path.length > 2 && last !== (product.storeCategory ?? product.category) ? last : "";
}

