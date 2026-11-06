import type { AuthUser } from "../../../types/auth/auth";
import { sessionFetch } from "../../../core/api/sessionFetch";

import type { SellerProduct } from "../types/seller";
export type {
  StoreProfile,
  Variant,
  SellerProduct,
  Storefront,
} from "../types/seller";
export async function sellerRequest<T>(
  path: string,
  token: string,
  method = "GET",
  body?: object | FormData,
  signal?: AbortSignal,
): Promise<T> {
  const base = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
  if (!base) throw new Error("The API connection is not configured.");
  const response = await sessionFetch(`${base}${path}`, {
    method,
    signal,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body:
      body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok)
    throw new Error(
      Array.isArray(data?.message)
        ? data.message.join(" ")
        : data?.message || "Unable to complete this request. Please try again.",
    );
  return data;
}
export function assetUrl(path?: string) {
  if (!path) return undefined;
  if (/^(https?:|blob:|data:)/.test(path)) return path;
  return new URL(path, import.meta.env.VITE_API_URL).href;
}
export function isSeller(user?: AuthUser | null) {
  return (
    user?.registrationType === "SELLER" || user?.registrationType === "BUSINESS"
  );
}
export function priceOf(product: SellerProduct) {
  return product.promoPrice &&
    product.promoStartsAt &&
    product.promoEndsAt &&
    Date.parse(product.promoStartsAt) <= Date.now() &&
    Date.parse(product.promoEndsAt) > Date.now()
    ? product.promoPrice
    : product.unitPrice;
}
export const naira = (price: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(price);
