export type ProductCondition = "NEW" | "USED" | "REFURBISHED";
import type { ProductVariant } from "../shared/products/productOptions";
import type { StorefrontDetails } from "../features/merchants/storefrontDetails";
export interface Vendor {
  storefrontDetails?: StorefrontDetails;
  isBusiness?: boolean;
  socialLinks?: { label: string; url: string }[];
  representativeName?: string | null;
  representativeRole?: string | null;
  representativeBio?: string | null;
  representativePhotoUrl?: string | null;
  featuredProductId?: string | null;
  id: string;
  name: string;
  description: string;
  about?: string;
  image: string;
  logo?: string;
  verified: boolean;
  location: string;
  loves: number;
  trustCount: number;
  categories: string[];
  mapAddress?: string;
  trustReviews?: VendorTrustReview[];
}

export interface VendorTrustReview {
  id: string;
  reviewerName: string;
  avatarUrl?: string;
  location: string;
  reason: string;
  createdAt: string;
}

export interface Product {
  videoUrl?: string | null;
  variants?: ProductVariant[];
  quantity?: number;
  selectedVariants?: Record<string, string>;
  categoryPath?: string[];
  subCategories?: string[];
  aisleName?: string;
  reviewAverage?: number;
  reviewCount?: number;
  id: string;
  vendorId: string;
  name: string;
  category: string;
  image: string;
  imageUris?: string[];
  price: number;
  originalPrice?: number;
  description?: string;
  specification?: string;
  specifications?: Record<string, string>;
  style?: string;
  pattern?: string;
  colors?: string[];
  sizes?: string[];
  stockLabel?: string;
  dateListed?: string;
  offerEndsAt?: string;
  likeCount?: number;
  commentCount?: number;
  salesCount?: number;
  brand?: string | null;
  condition?: ProductCondition | null;
}
