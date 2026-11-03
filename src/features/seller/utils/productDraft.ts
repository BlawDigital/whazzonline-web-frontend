import {
  normalizeOptionName,
  selectionKey,
  variantValues,
} from "../../../shared/products/productOptions";
import type { Variant } from "../api/sellerApi";

export const MAX_VIDEO_SECONDS = 7;
export const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export type ProductDraft = {
  name: string;
  mainCategory: string;
  subCategory1: string;
  subCategory2: string;
  description: string;
  price: string;
  quantity: number;
  promoEnabled: boolean;
  promoPrice: string;
  promoDuration: 24 | 72;
  specifications: { name: string; value: string }[];
  variants: Variant[];
  images: File[];
  video: File | null;
};

export function validateProduct(draft: ProductDraft): string | null {
  if (!draft.name.trim() || !draft.mainCategory || !draft.subCategory1)
    return "Add the product name and categories.";
  if (!draft.description.trim()) return "Add a product description.";
  if (!Number.isInteger(Number(draft.price)) || Number(draft.price) < 1)
    return "Enter a price in whole naira greater than zero.";
  if (!Number.isInteger(draft.quantity) || draft.quantity < 0)
    return "Stock must be a non-negative whole number.";
  if (
    draft.promoEnabled &&
    (!Number.isInteger(Number(draft.promoPrice)) ||
      Number(draft.promoPrice) < 1 ||
      Number(draft.promoPrice) >= Number(draft.price))
  )
    return "Promo price must be greater than zero and lower than the actual price.";
   if (
    draft.images.some(
      (file) =>
        !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
        file.size > 50 * 1024 * 1024,
    )
  )
    return "Product images must be PNG, JPEG, or WebP, up to 50MB each.";
  if (
    draft.video &&
    (!VIDEO_TYPES.includes(draft.video.type) ||
      draft.video.size > MAX_VIDEO_BYTES)
  )
    return "Product video must be MP4, WebM, or MOV, up to 20MB.";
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
    mainCategory: draft.mainCategory,
    category: draft.subCategory2 || draft.subCategory1,
    subCategories: JSON.stringify(
      [draft.subCategory1, draft.subCategory2].filter(Boolean),
    ),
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
  if (draft.promoEnabled) {
    form.append("promoPrice", draft.promoPrice);
    form.append("promoDurationHours", String(draft.promoDuration));
  }
  draft.images.forEach((file) => form.append("images", file));
  if (draft.video) form.append("video", draft.video);
  return form;
}