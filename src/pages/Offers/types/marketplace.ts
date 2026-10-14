export type BadgeVariant = 'purple' | 'blue' | 'red' | 'green';
export type BadgeIcon = 'lightning' | 'tag' | 'package' | 'truck';
export type LogoVariant = 'bars' | 'cross' | 'square';
export type CoverVariant = 1 | 2 | 3 | 4;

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

export type OfferTypeIcon = 'tag' | 'package' | 'truck' | 'lightning';
export type OfferTypeTint = 'blue' | 'red' | 'green' | 'purple';

export interface OfferType {
  id: string;
  label: string;
  icon: OfferTypeIcon;
  tint: OfferTypeTint;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
}
export type DiscountKind = 'percentage' | 'fixed';

export interface DiscountSummaryItem {
  id: string;
  name: string;
  category: string;
  originalPrice: number;
  finalPrice: number;
  imageUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl?: string;
  /** Units in stock. 0 = out of stock, 1–2 = low stock, undefined = assume 10. */
  stock?: number;
}