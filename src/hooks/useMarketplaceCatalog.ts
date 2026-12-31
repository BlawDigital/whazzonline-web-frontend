import { apiFetch } from "../core/api/apiFetch";
import { getApiErrorMessage } from "../core/api/getApiErrorMessage";
import { API_BASE_URL } from "../core/api/config";
import type { ProductVariant } from "../shared/products/productOptions";
import { readStorefrontDetails } from "../features/merchants/storefrontDetails";
import { useEffect, useState } from "react";

import type { Product, Vendor, VendorTrustReview } from "../types/vendor";
import { resolveMediaUrl } from "../shared/media/resolveMediaUrl";

type CatalogProduct = {
  videoUrl?: string | null;
  categoryPath?: string[];
  subCategories?: string[];
  aisleName?: string;
  reviewAverage?: number;
  reviewCount?: number;
  id: string;
  vendorId: string;
  name: string;
  category: string;
  storeCategory?: string;
  imageUri: string;
  imageUris?: string[];
  price: string;
  salePrice?: string;
  description?: string;
  specifications?: unknown;
  variants?: unknown;
  quantity?: number;
  likeCount?: number;
  commentCount?: number;
  salesCount?: number;
  brand?: string | null;
  condition?: "NEW" | "USED" | "REFURBISHED" | null;
  dateListed?: string;
  offerEndsAt?: string;
};
type CatalogVendor = {
  storefrontDetails?: unknown;
  isBusiness?: boolean;
  socialLinks?: { label: string; url: string }[];
  representativeName?: string;
  representativeRole?: string;
  representativeBio?: string;
  representativePhotoUrl?: string;
  featuredProductId?: string | null;
  id: string;
  name: string;
  description?: string;
  about?: string;
  coverUri?: string;
  logoUri?: string;
  location?: string;
  category?: string;
  trustReviewCount?: number;
  verified?: boolean;
  mapAddress?: string;
  trustReviews?: VendorTrustReview[];
};

type CatalogResponse = { products: CatalogProduct[]; vendors: CatalogVendor[] };
type Catalog = { products: Product[]; vendors: Vendor[] };

const apiBase = API_BASE_URL;

function amount(value: string) {
  return Number(value.replace(/[^\d.]/g, ""));
}

export function mapMarketplaceCatalog(response: CatalogResponse): Catalog {
  const products = response.products.map((item): Product => {
    const variants = Array.isArray(item.variants)
      ? (item.variants as ProductVariant[])
      : [];
    return {
      videoUrl: item.videoUrl ? resolveMediaUrl(item.videoUrl) : undefined,
      variants,
      subCategories: item.subCategories,
      aisleName: item.aisleName,
      quantity: item.quantity,
      categoryPath: item.categoryPath,
      reviewAverage: item.reviewAverage,
      reviewCount: item.reviewCount,
      id: item.id,
      vendorId: item.vendorId,
      name: item.name,
      category: item.storeCategory || item.category,
      image: resolveMediaUrl(item.imageUri || item.imageUris?.[0]),
      imageUris: item.imageUris?.map(resolveMediaUrl),
      price: amount(item.salePrice || item.price),
      originalPrice: item.salePrice ? amount(item.price) : undefined,
      description: item.description,
      dateListed: item.dateListed,
      offerEndsAt: item.offerEndsAt,
      likeCount: item.likeCount ?? 0,
      commentCount: item.commentCount ?? 0,
      salesCount: item.salesCount,
      brand: item.brand,
      condition: item.condition,
      specification:
        typeof item.specifications === "string"
          ? item.specifications
          : undefined,
      specifications:
        item.specifications &&
        typeof item.specifications === "object" &&
        !Array.isArray(item.specifications)
          ? Object.fromEntries(
              Object.entries(item.specifications).filter(
                (entry): entry is [string, string] =>
                  typeof entry[1] === "string",
              ),
            )
          : undefined,
      colors: [
        ...new Set(
          variants
            .map((variant) => variant.color)
            .filter((value): value is string => !!value),
        ),
      ],
      sizes: [
        ...new Set(
          variants
            .map((variant) => variant.size)
            .filter((value): value is string => !!value),
        ),
      ],
    };
  });
  const vendors = response.vendors.map((item): Vendor => ({
    id: item.id,
    featuredProductId: item.featuredProductId,
    name: item.name,
    description: item.description || "",
    about: item.about || "",
    storefrontDetails: readStorefrontDetails(item.storefrontDetails),
    isBusiness: item.isBusiness,
    socialLinks: item.socialLinks,
    representativeName: item.representativeName,
    representativeRole: item.representativeRole,
    representativeBio: item.representativeBio,
    representativePhotoUrl: resolveMediaUrl(item.representativePhotoUrl),
    image: resolveMediaUrl(item.coverUri || item.logoUri),
    logo: resolveMediaUrl(item.logoUri),
    verified: item.verified || false,
    location: item.location || "",
    loves: response.products
      .filter((product) => product.vendorId === item.id)
      .reduce((total, product) => total + (product.likeCount || 0), 0),
    trustCount: item.trustReviewCount || 0,
    categories: item.category ? [item.category] : [],
    mapAddress: item.mapAddress,
    trustReviews:
      item.trustReviews?.map((review) => ({
        ...review,
        avatarUrl: resolveMediaUrl(review.avatarUrl),
      })) || [],
  }));
  return { products, vendors };
}

export function useMarketplaceCatalog() {
  const [catalog, setCatalog] = useState<Catalog>({
    products: [],
    vendors: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch(`${apiBase}/buyer/marketplace`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok)
          throw { status: response.status };
        return (await response.json()) as CatalogResponse;
      })
      .then((response) => {
        if (controller.signal.aborted) return;
        setCatalog(mapMarketplaceCatalog(response));
        setError(null);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          getApiErrorMessage(cause, "We couldn’t load the products and vendors. Please try again."),
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [revision]);

  return {
    ...catalog,
    loading,
    error,
    retry: () => {
      setLoading(true);
      setError(null);
      setRevision((value) => value + 1);
    },
  };
}
