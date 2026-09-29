import { useEffect, useState } from "react";

import type { Product, Vendor } from "../types/vendor";

type CatalogProduct = {
  id: string;
  vendorId: string;
  name: string;
  category: string;
  imageUri: string;
  imageUris?: string[];
  price: string;
  salePrice?: string;
  description?: string;
  specifications?: unknown;
  variants?: unknown;
  likeCount?: number;
};

type CatalogVendor = {
  id: string;
  name: string;
  description?: string;
  coverUri?: string;
  logoUri?: string;
  location?: string;
  category?: string;
  trustReviewCount?: number;
};

type CatalogResponse = { products: CatalogProduct[]; vendors: CatalogVendor[] };
type Catalog = { products: Product[]; vendors: Vendor[] };

const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function mediaUrl(value?: string) {
  if (!value) return "";
  return value.startsWith("/") ? `${apiBase}${value}` : value;
}

function amount(value: string) {
  return Number(value.replace(/[^\d.]/g, ""));
}

export function mapMarketplaceCatalog(response: CatalogResponse): Catalog {
  const products = response.products.map((item): Product => {
    const variants = Array.isArray(item.variants)
      ? (item.variants as Array<{ color?: string; size?: string }>)
      : [];
    return {
      id: item.id,
      vendorId: item.vendorId,
      name: item.name,
      category: item.category,
      image: mediaUrl(item.imageUri || item.imageUris?.[0]),
      imageUris: item.imageUris?.map(mediaUrl),
      price: amount(item.salePrice || item.price),
      originalPrice: item.salePrice ? amount(item.price) : undefined,
      description: item.description,
      specification:
        typeof item.specifications === "string"
          ? item.specifications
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
    name: item.name,
    description: item.description || "",
    image: mediaUrl(item.coverUri || item.logoUri),
    verified: false,
    location: item.location || "",
    loves: response.products
      .filter((product) => product.vendorId === item.id)
      .reduce((total, product) => total + (product.likeCount || 0), 0),
    trustCount: item.trustReviewCount || 0,
    categories: item.category ? [item.category] : [],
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

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${apiBase}/buyer/marketplace`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok)
          throw new Error("Marketplace is temporarily unavailable.");
        return (await response.json()) as CatalogResponse;
      })
      .then((response) => {
        setCatalog(mapMarketplaceCatalog(response));
        setError(null);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Marketplace is temporarily unavailable.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return { ...catalog, loading, error };
}
