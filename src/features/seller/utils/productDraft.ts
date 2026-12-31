import {
  normalizeOptionName,
  selectionKey,
  variantValues,
} from "../../../shared/products/productOptions";
import type { Variant } from "../api/sellerApi";
export type ProductDraft = {
  name: string;
  brand: string;
  condition: "" | "NEW" | "USED" | "REFURBISHED";
  mainCategory: string;
  subCategory1: string;
  subCategory2: string;
  description: string;
  price: string;
  quantity: number;
  specifications: { name: string; value: string }[];
  variants: Variant[];
  images: File[];
  video?: File;
};
export function validateProductBasics(draft: ProductDraft): string | null {
  if (!draft.name.trim() || !draft.mainCategory || !draft.subCategory1)
    return "Add the product name and categories.";
  const productType = draft.subCategory2.trim();
  if (productType.length < 3 || productType.length > 40)
    return "Enter a product type between 3 and 40 characters.";
  return null;
}

export function validateProduct(draft: ProductDraft): string | null {
  const issue = validateProductBasics(draft);
  if (issue) return issue;
  if (!draft.description.trim()) return "Add a product description.";
  if (!Number.isInteger(Number(draft.price)) || Number(draft.price) < 1)
    return "Enter a price in whole naira greater than zero.";
  if (!Number.isInteger(draft.quantity) || draft.quantity < 0)
    return "Stock must be a non-negative whole number.";
  if (draft.images.length < 1 || draft.images.length > 5)
    return "Add between one and five product images.";
  if (
    draft.images.some(
      (file) =>
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 50 * 1024 * 1024,
    )
  )
    return "Product images must be PNG, JPEG, or WebP, up to 50 MB each.";
  if (
    draft.variants.some(
      (item) =>
        (![item.type, item.color, item.size].some((value) => value?.trim()) &&
          !Object.keys(item.options ?? {}).length) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 0,
    )
  )
    return "Give every variant a type, color, or size and a valid stock quantity.";
  if (
    draft.variants.some((v) =>
      (v.imageIndexes ?? []).some(
        (i) => !Number.isInteger(i) || i < 0 || i >= draft.images.length,
      ),
    )
  )
    return "A variant is linked to a missing image.";
  const combinations = draft.variants.map((v) =>
    selectionKey(variantValues(v)),
  );
  if (new Set(combinations).size !== combinations.length)
    return "Each option combination must be unique.";
  if (
    draft.variants.some((v) =>
      Object.entries(v.options ?? {}).some(
        ([k, value]) => !k.trim() || !value.trim(),
      ),
    )
  )
    return "Complete or remove empty custom options.";
  if (
    draft.variants.reduce((sum, item) => sum + item.quantity, 0) >
    draft.quantity
  )
    return "Variant stock cannot exceed the initial quantity.";
  if (
    draft.specifications.some((item) => !item.name.trim() || !item.value.trim())
  )
    return "Complete or remove empty specifications.";
  const names = draft.specifications.map((item) =>
    normalizeOptionName(item.name),
  );
  if (new Set(names).size !== names.length)
    return "Each specification needs a unique name.";
  return null;
}
export function productFormData(draft: ProductDraft) {
  const form = new FormData();
  const values = {
    name: draft.name.trim(),
    ...(draft.brand.trim() ? { brand: draft.brand.trim() } : {}),
    ...(draft.condition ? { condition: draft.condition } : {}),
    mainCategory: draft.mainCategory,
    category: draft.subCategory2.trim(),
    subCategories: JSON.stringify([draft.subCategory1, draft.subCategory2.trim()]),
    description: draft.description.trim(),
    unitPrice: draft.price,
    quantity: String(draft.quantity),
    specifications: JSON.stringify(
      Object.fromEntries(
        draft.specifications.map((item) => [
          normalizeOptionName(item.name),
          item.value.trim(),
        ]),
      ),
    ),
    variants: JSON.stringify(draft.variants),
  };
  Object.entries(values).forEach(([key, value]) => form.append(key, value));
  if (draft.video) form.append("video", draft.video);
  draft.images.forEach((file) => form.append("images", file));
  return form;
}
