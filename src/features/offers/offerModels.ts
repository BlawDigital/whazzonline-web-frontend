import type { SellerProduct, StoreProfile } from "../seller/types/seller";
export type OfferType =
  "PRICE_DISCOUNT" | "BUNDLE_DEAL" | "DELIVERY" | "FLASH_SALE";
export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT" | "FIXED_PRICE";
export type OfferStatus = "DRAFT" | "ACTIVE" | "SCHEDULED" | "ENDED";
export type OfferProduct = Pick<
  SellerProduct,
  "id" | "name" | "unitPrice" | "quantity" | "imageUrls" | "status" | "category"
>;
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
    return `Starts ${new Date(offer.startsAt).toLocaleDateString()}`;
  const minutes = Math.max(
    1,
    Math.ceil((Date.parse(offer.endsAt) - now) / 60000),
  );
  return minutes < 60
    ? `${minutes} mins Left`
    : `${Math.ceil(minutes / 60)} hrs Left`;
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
