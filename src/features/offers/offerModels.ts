import type { SellerProduct, StoreProfile } from "../seller/types/seller";
import { remainingOfferTime } from "../../shared/time/offerTiming";
export type OfferType =
  "PRICE_DISCOUNT" | "BUNDLE_DEAL" | "DELIVERY" | "FLASH_SALE";
export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT" | "FIXED_PRICE";
export type OfferStatus = "DRAFT" | "ACTIVE" | "SCHEDULED" | "ENDED";
export type OfferProduct = Pick<
  SellerProduct,
  "id" | "name" | "unitPrice" | "quantity" | "imageUrls" | "status" | "category"
> & {
  variants?: SellerProduct["variants"];
};
export type OfferMerchant = Pick<StoreProfile, "userId" | "storeName"> &
  Partial<StoreProfile>;
export type Offer = {
  id: string;
  type: OfferType;
  status: OfferStatus;
  name?: string | null;
  description?: string | null;
  mediaUrls?: string[];
  startsAt: string;
  endsAt: string;
  discountType?: DiscountType | null;
  discountValue?: number | null;
  bundlePrice?: number | null;
  deliveryType?: "FREE" | "REDUCED" | null;
  deliveryFee?: number | null;
  minimumOrderValue?: number | null;
  applicableLocations?: string[];
  stockLimit?: number | null;
  unitsClaimed?: number;
  products: OfferProduct[];
  vendorProfile?: OfferMerchant;
};
export type FeedOffer = Omit<Offer, "products"> & {
  products: { product: OfferProduct }[];
};
export function offerMediaUrls(offer: Offer) {
  const uploaded = offer.mediaUrls?.filter((url) => url.trim()) ?? [];
  if (uploaded.length) return uploaded;
  const productImage = offer.products
    .flatMap((product) => product.imageUrls ?? [])
    .find((url) => url.trim());
  return [productImage || ""];
}
export function activeOffers(offers: Offer[], now = Date.now()) {
  return offers.filter((offer) => offerStatus(offer, now) === "ACTIVE");
}
export function representativeOffer(offers: Offer[], now = Date.now()) {
  return activeOffers(offers, now)[0] ?? offers[0];
}
export const offerLabels: Record<OfferType, string> = {
  PRICE_DISCOUNT: "Price discount",
  BUNDLE_DEAL: "Bundle deal",
  DELIVERY: "Free or reduced delivery",
  FLASH_SALE: "Flash sale",
};
export function discountPrice(
  price: number,
  type: DiscountType,
  value: number,
) {
  return type === "PERCENTAGE"
    ? price - Math.floor((price * value) / 100)
    : type === "FIXED_AMOUNT"
      ? price - value
      : value;
}
export function offerStatus(
  offer: Pick<Offer, "status" | "startsAt" | "endsAt">,
  now = Date.now(),
): OfferStatus {
  if (offer.status === "DRAFT") return "DRAFT";
  return Date.parse(offer.endsAt) <= now
    ? "ENDED"
    : Date.parse(offer.startsAt) > now
      ? "SCHEDULED"
      : "ACTIVE";
}
export function offerTime(offer: Offer, now = Date.now()) {
  const status = offerStatus(offer, now);
  if (status === "DRAFT") return "Draft";
  if (status === "ENDED") return "Ended";
  if (status === "SCHEDULED")
    return remainingOfferTime(offer.startsAt, now, "starts");
  return remainingOfferTime(offer.endsAt, now);
}
export function formatOfferDate(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? date.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "Date unavailable";
}
export function offerCountdown(value: string, now = Date.now()) {
  const remaining = Date.parse(value) - now;
  if (!Number.isFinite(remaining)) return "Time unavailable";
  if (remaining <= 0) return "Ended";
  const totalSeconds = Math.max(1, Math.ceil(remaining / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const prefix = days > 0 ? `${days}d ` : "";
  return `${prefix}${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
}
export function offerSummary(offer: Offer) {
  if (offer.type === "BUNDLE_DEAL") return "Bundle deal";
  if (offer.type === "DELIVERY")
    return offer.deliveryType === "FREE" ? "Free delivery" : "Reduced delivery";
  return offer.discountType === "PERCENTAGE"
    ? `${offer.discountValue}% off`
    : offerLabels[offer.type];
}
export function normalizeOffer(offer: FeedOffer): Offer {
  return { ...offer, products: offer.products.map((item) => item.product) };
}
export function localDateTime(date: Date) {
  const shifted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return shifted.toISOString().slice(0, 16);
}
