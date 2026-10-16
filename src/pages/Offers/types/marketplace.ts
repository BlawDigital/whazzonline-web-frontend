
export type BadgeVariant = 'purple' | 'blue' | 'red' | 'green';
export type BadgeIcon = 'lightning' | 'tag' | 'package' | 'truck';

export interface StoreListItem {
  id: string;
  name: string;
  avatarGradient: string;
  badge: {
    variant: BadgeVariant;
    label: string;
    icon: BadgeIcon;
  };
  hoursLeft: number;
}

/* ─────────────────────────────────────────────────────────────
   Featured store cards — Frame 2147228015
   ───────────────────────────────────────────────────────────── */
export type LogoVariant = 'bars' | 'cross' | 'square';
export type CoverVariant = 1 | 2 | 3 | 4;

export interface FeaturedStore {
  id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  loves: number;
  trustCount: number;
  verified: boolean;
  logoVariant: LogoVariant;
  coverVariant: CoverVariant;
}

/* ─────────────────────────────────────────────────────────────
   Products — Frame 2147228408 (product picker)
   ───────────────────────────────────────────────────────────── */
export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  /** Units in stock. 0 = out of stock, 1–2 = low stock, undefined = assume 10. */
  stock?: number;
}

/* ─────────────────────────────────────────────────────────────
   Discount config — Frame 2147228413
   ───────────────────────────────────────────────────────────── */
export type DiscountKind = 'percentage' | 'fixed';

export interface DiscountSummaryItem {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  finalPrice: number;
  imageUrl?: string;
}

/* ─────────────────────────────────────────────────────────────
   Offer type — canonical (used by OfferTypeSelector + flow)
   ───────────────────────────────────────────────────────────── */

/** The four offer types the platform supports. */
export type OfferTypeId =
  | 'price-discount'
  | 'bundle-deal'
  | 'free-delivery'
  | 'flash-sales';

export type OfferTypeTint = 'blue' | 'red' | 'green' | 'purple';
export type OfferTypeIcon = 'tag' | 'package' | 'truck' | 'lightning';

/** A single offer-type option rendered as a selectable card. */
export interface OfferType {
  id: OfferTypeId;
  label: string;
  icon: OfferTypeIcon;
  tint: OfferTypeTint;
}