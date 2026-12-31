import { FeaturedProductsBanner } from "../../components/commerce/FeaturedProductsBanner";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { useMarketplaceCatalog } from "../../hooks/useMarketplaceCatalog";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { MediaImage } from "../../shared/media/MediaImage";
import type { Product, Vendor } from "../../types/vendor";
import { ProductFilterPanel } from "./ProductFilterPanel";
import {
  activeFilterCount,
  emptyFilters,
  filterProducts,
  type ProductFilters,
} from "./productFilters";

import { categoryOptions, standardCategory } from "../../features/seller/data/productCategories";
function ProductTile({
  product,
  vendor,
}: {
  product: Product;
  vendor?: Vendor;
}) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() =>
        navigate(`/marketplace/product/${product.vendorId}/${product.id}`)
      }
      className="group min-w-0 overflow-hidden rounded-2xl bg-[#f4f4f4] text-left transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
    >
      <MediaImage
        src={product.image}
        kind="product"
        alt={product.name}
        loading="lazy"
        className="aspect-square w-full bg-[#ededed] object-cover transition duration-300 group-hover:scale-[1.02]"
      />
      <div className="space-y-0.5 px-2 pb-3 pt-2">
        <p className="truncate text-xs font-semibold text-[#242424]">
          {product.name}
        </p>
        <p className="text-[11px] text-[#666]">
          {new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0,
          }).format(product.price)}
        </p>
        <p className="truncate text-[10px] text-[#969696]">
          {vendor?.name || "Whazzonline vendor"}
          {vendor?.location ? ` · ${vendor.location}` : ""}
        </p>
      </div>
    </button>
  );
}

export default function MarketplacePage() {
  const { products, vendors, loading, error, retry } = useMarketplaceCatalog();
  const [chosenCategory, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(4);
  const [filters, setFilters] = useState<ProductFilters>(emptyFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const categories = useMemo(() => ["all", ...categoryOptions(products)], [products]);
  const category = categories.includes(chosenCategory) ? chosenCategory : "all";
  const searched = useMemo(
    () =>
      products.filter((product) => {
        if (category !== "all" && standardCategory(product) !== category) return false;
        const vendor = vendors.find((item) => item.id === product.vendorId);
        return `${product.name} ${product.category} ${standardCategory(product)} ${product.categoryPath?.join(" ") ?? ""} ${vendor?.name || ""} ${vendor?.location || ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase());
      }),
    [category, products, search, vendors],
  );
  const selected = useMemo(
    () => filterProducts(searched, filters),
    [searched, filters],
  );
  const changeFilters = (next: ProductFilters) => {
    setFilters(next);
    setVisibleCount(4);
  };
  const sections = useMemo(() => {
    const groups = new Map<string, Product[]>();
    for (const product of selected) {
      const label = standardCategory(product) || "Other products";
      const items = groups.get(label);
      if (items) items.push(product);
      else groups.set(label, [product]);
    }
    return [...groups].map(([key, items]) => ({ key, items }));
  }, [selected]);
  return (
    <div className="min-h-screen bg-white font-[Poppins] text-[#242424]">
      <AppHeader
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          setVisibleCount(4);
        }}
      />
      <main className="mx-auto max-w-[1600px] px-4 pb-12 pt-6 sm:px-8 lg:px-10">
        <div
          role="group"
          aria-label="Product categories"
          className="flex gap-2 overflow-x-auto pb-2 scrollbar-none"
        >
          {categories.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={category === key}
              onClick={() => {
                setCategory(key);
                setVisibleCount(4);
              }}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs transition ${category === key ? "bg-green-50 font-semibold text-green-600" : "bg-[#f5f5f5] text-gray-500 hover:bg-gray-200"}`}
            >
              {key === "all" ? "All" : key}
            </button>
          ))}
        </div>
        <FeaturedProductsBanner
          products={selected.filter((product) =>
            vendors.some((vendor) => vendor.id === product.vendorId && vendor.featuredProductId === product.id),
          )}
        />
        <div className="mt-6 lg:flex lg:gap-8">
          <button
            type="button"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
            className="mb-3 rounded-full border border-gray-200 px-4 py-2 text-xs font-medium lg:hidden"
          >
            {filtersOpen ? "Hide filters" : "Filters"}
            {activeFilterCount(filters)
              ? ` (${activeFilterCount(filters)})`
              : ""}
          </button>
          <aside
            className={`${filtersOpen ? "block" : "hidden"} mb-4 lg:mb-0 lg:block lg:w-64 lg:shrink-0`}
          >
            <ProductFilterPanel
              products={searched}
              filters={filters}
              onChange={changeFilters}
            />
          </aside>
          <div className="min-w-0 flex-1">
            {loading && (
              <LoadingSkeleton
                variant="cards"
                count={8}
                label="Loading products"
                className="py-10"
              />
            )}
            {error && (
              <p role="alert" className="py-10 text-sm text-red-600">
                {error}{" "}
                <button type="button" className="underline" onClick={retry}>
                  Try again
                </button>
              </p>
            )}
            {!loading && !error && sections.length === 0 && (
              <p className="py-10 text-sm text-gray-500">
                {activeFilterCount(filters)
                  ? "No products match your filters."
                  : "No products are available in this category yet."}
              </p>
            )}
            {sections.map(({ key, items }) => (
              <section
                key={key}
                className="mt-9 sm:mt-12"
                aria-label={key}
              >
                <h2 className="text-xl font-semibold sm:text-2xl">
                  {key}
                </h2>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
                  {items.slice(0, visibleCount).map((product) => (
                    <ProductTile
                      key={product.id}
                      product={product}
                      vendor={vendors.find(
                        (vendor) => vendor.id === product.vendorId,
                      )}
                    />
                  ))}
                </div>
              </section>
            ))}
            {sections.some(({ items }) => items.length > visibleCount) && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((count) => count + 8)}
                  className="rounded-full border border-gray-200 px-7 py-3 text-xs font-medium hover:bg-gray-50"
                >
                  View more products
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="rounded-full border border-gray-200 px-7 py-3 text-xs font-medium hover:bg-gray-50"
          >
            Back to Top
          </button>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
