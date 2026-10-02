import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { useMarketplaceCatalog } from "../../hooks/useMarketplaceCatalog";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { MediaImage } from "../../shared/media/MediaImage";
import type { Product, Vendor } from "../../types/vendor";

const labels: Record<string, string> = {
  cars: "Cars",
  fashion: "Fashion",
  electronics: "Electronics",
  office: "Office",
  phones: "Phones & Tablet",
  home: "Home",
  computing: "Computing",
  gaming: "Gaming",
  appliances: "Appliances",
  beauty: "Health & Beauty",
  kids: "Baby Products",
};
function group(product: Product) {
  const text = `${product.category} ${product.name}`.toLowerCase();
  if (/phone|smartphone|tablet|iphone|samsung/.test(text)) return "phones";
  if (/television|\btv\b|bed|bedding|duvet|pillow/.test(text)) return "home";
  return product.category.toLowerCase();
}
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
        className="aspect-[2.3/1] w-full bg-[#ededed] object-cover transition duration-300 group-hover:scale-[1.02]"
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
function AdBanner({ products }: { products: Product[] }) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (
      products.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % products.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, [products.length]);
  const featured = products[index % products.length];
  return (
    <section
      aria-label="Featured products"
      className="relative mt-7 h-64 overflow-hidden rounded-[28px] bg-[#090506] text-white sm:h-80 lg:h-[365px]"
    >
      {featured ? (
        <>
          <div className="relative z-10 flex h-full max-w-[60%] flex-col justify-center px-6 sm:px-12 lg:px-16">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-green-400">
              Featured on Whazzonline
            </p>
            <h1 className="line-clamp-2 text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {featured.name}
            </h1>
            <p className="mt-3 hidden text-sm text-gray-300 sm:block">
              Explore this product from a Whazzonline vendor
            </p>
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/marketplace/product/${featured.vendorId}/${featured.id}`,
                )
              }
              className="mt-6 w-fit rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-gray-200"
            >
              Shop now
            </button>
          </div>
          <MediaImage
            src={featured.image}
            kind="product"
            alt=""
            className="absolute right-0 top-0 h-full w-[57%] object-cover opacity-75 [mask-image:linear-gradient(to_right,transparent,black_40%)]"
          />
          {products.length > 1 && (
            <div className="absolute bottom-4 right-5 z-20 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous featured product"
                onClick={() =>
                  setIndex((index - 1 + products.length) % products.length)
                }
                className="rounded-full bg-white/20 p-2 hover:bg-white/35"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="text-xs">
                {index + 1} / {products.length}
              </span>
              <button
                type="button"
                aria-label="Next featured product"
                onClick={() => setIndex((index + 1) % products.length)}
                className="rounded-full bg-white/20 p-2 hover:bg-white/35"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-300"></div>
      )}
    </section>
  );
}
export default function MarketplacePage() {
  const { products, vendors, loading, error } = useMarketplaceCatalog();
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(4);
  const categories = useMemo(
    () => ["all", ...new Set([...Object.keys(labels), ...products.map(group)])],
    [products],
  );
  const selected = useMemo(
    () =>
      products.filter((product) => {
        if (category !== "all" && group(product) !== category) return false;
        const vendor = vendors.find((item) => item.id === product.vendorId);
        return `${product.name} ${product.category} ${vendor?.name || ""} ${vendor?.location || ""}`
          .toLowerCase()
          .includes(search.trim().toLowerCase());
      }),
    [category, products, search, vendors],
  );
  const sections = useMemo(() => {
    const ordered =
      category === "all"
        ? [
            "cars",
            "phones",
            "beauty",
            "home",
            "fashion",
            ...new Set(selected.map(group)),
          ]
        : [category];
    return [...new Set(ordered)]
      .map((key) => ({
        key,
        items: selected.filter((product) => group(product) === key),
      }))
      .filter(({ items }) => items.length > 0);
  }, [category, selected]);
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
          className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]"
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
              {key === "all" ? "All" : labels[key] || key}
            </button>
          ))}
        </div>
        <AdBanner products={products.slice(0, 5)} />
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
            {error}
          </p>
        )}
        {!loading && !error && sections.length === 0 && (
          <p className="py-10 text-sm text-gray-500">
            No products are available in this category yet.
          </p>
        )}
        {sections.map(({ key, items }) => (
          <section
            key={key}
            className="mt-9 sm:mt-12"
            aria-label={labels[key] || key}
          >
            <h2 className="text-xl font-semibold sm:text-2xl">
              {key === "phones" ? "Smartphone deals" : labels[key] || key}
            </h2>
            {key === "phones" && (
              <p className="mt-1 text-xs text-gray-500">
                Explore the latest phone listings
              </p>
            )}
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
