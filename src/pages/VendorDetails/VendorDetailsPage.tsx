import { StoreSectionTabs } from "../../shared/components/StoreSectionTabs";
import { CategoryCheckboxes } from "../../shared/components/CategoryCheckboxes";
import { FeaturedProductsBanner } from "../../components/commerce/FeaturedProductsBanner";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
// import { CommerceBreadcrumb } from "../../shared/components/CommerceBreadcrumb";
import { useMarketplaceCatalog } from "../../hooks/useMarketplaceCatalog";
import { StoreProductCard } from "./components/StoreProductCard";
import { VendorStoreHero } from "./components/VendorStoreHero";
import { VendorMap } from "./components/VendorMap";
import { VendorTrustees } from "./components/VendorTrustees";
import { MerchantFeed } from "../../features/merchants/MerchantContent";
// import { WhazzStories } from "../../features/merchants/WhazzStories";
import { MerchantAbout } from "../../features/merchants/MerchantAbout";
import { MerchantAisles } from "../../features/merchants/MerchantAisles";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";

export default function VendorDetailsPage() {
  const { vendors, products, loading, error } = useMarketplaceCatalog();
  const navigate = useNavigate();
  const { vendorId } = useParams();
  const [activeTab, setActiveTab] = useState("All Products");
  // const [loved, setLoved] = useState(false);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [aisleNames, setAisleNames] = useState<string[]>([]);
  const [sort, setSort] = useState("Newest");

  const vendor = vendors.find((item) => item.id === vendorId);
  const vendorProducts = useMemo(
    () => products.filter((product) => product.vendorId === vendorId),
    [products, vendorId],
  );
  const categories = useMemo(
    () => [
      "All",
      ...new Set(vendorProducts.map((product) => product.category)),
    ],
    [vendorProducts],
  );
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const filtered = vendorProducts.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch);
      const matchesCategory =
        activeTab !== "Category" ||
        !selectedCategories.length ||
        selectedCategories.includes(product.category);
      const matchesAisle =
        !aisleNames.length ||
        aisleNames.some((name) =>
          [product.category, ...(product.categoryPath || [])].includes(name),
        );
      return matchesSearch && matchesCategory && matchesAisle;
    });
    if (sort === "Price: Low to High")
      return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === "Price: High to Low")
      return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [activeTab, search, selectedCategories, sort, vendorProducts, aisleNames]);

  if (loading)
    return (
      <>
        <AppHeader />
        <main className="mx-auto max-w-340 px-5 py-10">
          <LoadingSkeleton variant="details" label="Loading vendor" />
          <LoadingSkeleton
            variant="cards"
            count={4}
            label="Loading store products"
            className="mt-10"
          />
        </main>
        <AppFooter />
      </>
    );
  if (error || !vendor) {
    return (
      <main className="grid min-h-screen place-items-center bg-white px-5 text-center">
        <div>
          <h1 className="text-xl font-semibold text-gray-950">
            {error || "Vendor not found"}
          </h1>
          <button
            className="mt-4 text-sm font-medium text-[#27AE60]"
            onClick={() => navigate("/vendors")}
            type="button"
          >
            Return to vendors
          </button>
        </div>
      </main>
    );
  }

  const visibleProducts = showAll
    ? filteredProducts
    : filteredProducts.slice(0, 8);
  const isAbout = activeTab === "About";
  // const isTrustees = activeTab === "Trustees";
  const isTrustees = activeTab === "Trustees";
  const isMap = activeTab === "Map";

  return (
    <div className="min-h-screen bg-white">
      <AppHeader />

      <main className="mx-auto w-[88.4%] max-w-360 pb-20 pt-7">
        {/* <CommerceBreadcrumb
          items={[
            { label: "Home", to: "/vendors" },
            { label: "All", to: "/vendors" },
            { label: vendor.name },
          ]}
        /> */}

        {/* <WhazzStories /> */}
        <VendorStoreHero vendor={vendor} />
        <BuyerMerchantMenu merchantId={vendor.id} name={vendor.name} actions />

        <StoreSectionTabs
          soft
          active={activeTab}
          panelId="public-store-panel"
          categoryLabel={vendor.isBusiness ? "Aisle" : "Category"}
          categoryOptions={
            vendor.isBusiness ? (
              <MerchantAisles
                merchantId={vendor.id}
                business
                onSelect={setAisleNames}
              />
            ) : (
              <CategoryCheckboxes
                categories={categories}
                selected={selectedCategories}
                onChange={setSelectedCategories}
              />
            )
          }
          onSelect={(section) => {
            setActiveTab(section);
            setShowAll(false);
            setSearch("");
          }}
        />
        <div
          id="public-store-panel"
          role="region"
          aria-labelledby={`store-tab-${activeTab.replaceAll(" ", "-")}`}
        >
          {isAbout ? (
            <MerchantAbout profile={vendor} />
          ) : isTrustees ? (
            <VendorTrustees vendor={vendor} />
          ) : isMap ? (
            <VendorMap vendor={vendor} />
          ) : (
            <>
              <FeaturedProductsBanner
                products={products.filter(
                  (p) => p.id === vendor.featuredProductId,
                )}
              />
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="relative block w-full max-w-md">
                  <span className="sr-only">Search store products</span>

                  <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <input
                    className="h-11 w-full rounded-full border border-gray-200 bg-white pl-11 pr-4 text-xs text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#27AE60] focus:ring-2 focus:ring-green-100 sm:text-sm"
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search vendor by name, category, or location..."
                    type="search"
                    value={search}
                  />
                </label>

                <p className="text-xs text-gray-500 sm:text-sm">
                  {filteredProducts.length.toLocaleString()} items found
                </p>
              </div>

              {activeTab === "Category" && vendor.isBusiness && (
                <MerchantAisles
                  merchantId={vendor.id}
                  business={!!vendor.isBusiness}
                  onSelect={setAisleNames}
                />
              )}
              {aisleNames.length > 0 && (
                <button
                  className="mt-4 text-green-700"
                  onClick={() => setAisleNames([])}
                >
                  Clear aisle filter
                </button>
              )}
              {activeTab === "Category" ? (
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <CategoryCheckboxes
                    categories={categories}
                    selected={selectedCategories}
                    onChange={(values) => {
                      setSelectedCategories(values);
                      setShowAll(false);
                    }}
                  />
                  <label className="ml-auto flex items-center gap-2 text-xs text-gray-500">
                    Sort by:{" "}
                    <select
                      className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-gray-700"
                      value={sort}
                      onChange={(event) => setSort(event.target.value)}
                    >
                      <option>Newest</option>
                      <option>Price: Low to High</option>
                      <option>Price: High to Low</option>
                    </select>
                  </label>
                </div>
              ) : null}

              {visibleProducts.length ? (
                <section
                  aria-label={`${vendor.name} products`}
                  className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4"
                >
                  {visibleProducts.map((product) => (
                    <StoreProductCard
                      key={product.id}
                      onClick={() =>
                        navigate(`/vendors/${vendor.id}/products/${product.id}`)
                      }
                      product={product}
                    />
                  ))}
                </section>
              ) : (
                <div className="mt-8 rounded-2xl border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500">
                  No products match your search or category.
                </div>
              )}

              <div className="mt-12 flex flex-col items-center gap-4">
                {filteredProducts.length > 8 ? (
                  <button
                    className="rounded-full border border-gray-200 px-6 py-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                    onClick={() => setShowAll((value) => !value)}
                    type="button"
                  >
                    {showAll ? "Show fewer products" : "View more products"}
                  </button>
                ) : null}

                <button
                  className="rounded-full border border-gray-200 px-6 py-2.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                  type="button"
                >
                  Back to Top
                </button>
              </div>
            </>
          )}

          {isTrustees || isMap ? (
            <div className="mt-12 flex justify-center">
              <button
                className="rounded-full border border-gray-200 px-7 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                type="button"
              >
                Back to Top
              </button>
            </div>
          ) : null}
          {activeTab === "All Products" && (
            <>
              {vendor.isBusiness && (
                <MerchantFeed
                  kind="SCROLL"
                  merchantId={vendor.id}
                  title="Scroll for Merchant’s Updates"
                />
              )}
            </>
          )}
        </div>
      </main>

      <AppFooter light />
    </div>
  );
}
import { BuyerMerchantMenu } from "../../features/merchants/BuyerMerchantMenu";
