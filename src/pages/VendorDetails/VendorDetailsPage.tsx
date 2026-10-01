import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AppHeader from "../../components/layout/AppHeader";
import BottomNavigation from "../../components/layout/BottomNavigation";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { CommerceBreadcrumb } from "../../shared/components/CommerceBreadcrumb";
import { vendors } from "../Vendors/vendors.data";
import {
  ProductFilterBar,
  type SortOption,
} from "./components/ProductsFilterDetails";
import { VendorStoreHero } from "./components/VendorStoreHero";
import { products } from "./products.data";
import VendorReviews from "./VendorReviews";
import { StoreProductCard } from "./components/StoreProductCard";
import { TrusteeCard } from "./components/TrusteeCard";
import { trustees } from "./trustee.data";
import OfferCard from "../../components/offers/OfferCard";
import { products as offerProducts } from "../Offers/offers.data";
// import OffersActions from "../../components/offers/OffersActions"; // optional, see notes

const storeTabs = [
  "All Products",
  "Category",
  "New In",
  "Best Sellers",
  "Offers",
  "Review",
  "About",
  "Trustees",
  "Map",
];

export default function VendorDetailsPage() {
  const navigate = useNavigate();
  const { vendorId } = useParams();
  const [activeTab, setActiveTab] = useState("All Products");
  const [loved, setLoved] = useState(false);
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [sort, setSort] = useState<SortOption>("Newest");


const vendor = vendors.find((item) => item.id === vendorId);
const vendorProducts = useMemo(
  () => products.filter((product) => product.vendorId === vendorId),
  [vendorId],
);
const vendorTrustees = trustees; 
  
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const isCategoryTab = activeTab === "Category";
  

    // Bar filters/sort only apply while the Category tab is active
    const selected = isCategoryTab
      ? selectedCategories.map((c) => c.toLowerCase())
      : [];
    const activeSort: SortOption = isCategoryTab ? sort : "Newest";

    const result = vendorProducts.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.category.toLowerCase().includes(normalizedSearch);
      const matchesTabCategory =
        !isCategoryTab || vendor?.categories.includes(product.category);
      const matchesChips =
        selected.length === 0 ||
        selected.includes(product.category.toLowerCase());
      return matchesSearch && matchesTabCategory && matchesChips;
    });

    // Adjust field names (price / rating) to match products.data
    const sorted = [...result];
    switch (activeSort) {
      case "Oldest":
        sorted.reverse();
        break;
      case "Price: Low to High":
        sorted.sort((a: any, b: any) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case "Price: High to Low":
        sorted.sort((a: any, b: any) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case "Top Rated":
        sorted.sort((a: any, b: any) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case "Name: A - Z":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      // "Newest": keep source order
    }
    return sorted;
  }, [activeTab, search, vendor, vendorProducts, selectedCategories, sort]);

  if (!vendor) {
    return (
      <main className="grid min-h-screen place-items-center bg-white px-5 text-center">
        <div>
          <h1 className="text-xl font-semibold text-gray-950">
            Vendor not found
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
  const isTrustees = activeTab === "Trustees";
  const isReview = activeTab === "Review";
  const isCategory = activeTab === "Category";
  const isMap = activeTab === "Map";
  const isOffers = activeTab === "Offers";

  return (
    <div className="min-h-screen bg-white pb-20 lg:pb-0">
      <AppHeader />

      <main className="mx-auto w-full max-w-[1600px] px-4 pb-20 pt-7 sm:px-6 lg:px-8">
        <CommerceBreadcrumb
          items={[
            { label: "Home", to: "/vendors" },
            { label: "All", to: "/vendors" },
            { label: vendor.name },
          ]}
        />

        <VendorStoreHero
          loved={loved}
          onToggleLove={() => setLoved((value) => !value)}
          vendor={vendor}
        />

        <div className="mt-7 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden">
          <div className="flex min-w-max gap-2">
            {storeTabs.map((tab) => (
              <button
                className={`rounded-full px-4 py-2 text-[14px] font-normal transition sm:px-5 sm:text-[16px] ${
                  activeTab === tab
                    ? "bg-[#27AE600D] text-[#27AE60]"
                    : "bg-[#F4F4F4] text-[#4A5565] hover:bg-gray-100"
                }`}
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setShowAll(false);
                  // Start the filter bar fresh when leaving Category
                  if (tab !== "Category") {
                    setSelectedCategories([]);
                    setSort("Newest");
                  }
                }}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {isAbout ? (
          <section className="mt-8 sm:p-8">
            <h2 className="text-xl font-semibold text-gray-950">
              About {vendor.name}
            </h2>
            <p className="mt-4 text-sm leading-7 text-gray-600">
              {vendor.about}
            </p>
          </section>
       ) : isTrustees ? (
  <section aria-label={`${vendor.name} trustees`} className="mt-8">
    {vendorTrustees.length ? (
      <div className="flex flex-wrap items-center justify-between gap-x-16 gap-y-8">
  {vendorTrustees.map((trustee) => (
    <TrusteeCard key={trustee.id} trustee={trustee} />
  ))}
</div>
    ) : (
      <div className="rounded-2xl border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500">
        No trustees yet.
      </div>
    )}
  </section>
) : isOffers ? (
  <section aria-label={`${vendor.name} offers`} className="mt-8">
    <div className="flex w-full flex-wrap items-start justify-center gap-6">
      {offerProducts.map(({ id, ...card }) => (
        <OfferCard key={id} {...card} />
      ))}
    </div>
  </section>
) : isReview ? (
          <VendorReviews />
        ) : (
          <>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative block w-full max-w-md">
                <span className="sr-only">Search store products</span>

                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                <input
                  className="h-11 w-full rounded-full border border-gray-200 bg-white pl-11 pr-4 text-xs text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#27AE60] focus:ring-2 focus:ring-green-100 sm:text-sm"
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setShowAll(false);
                  }}
                  placeholder="Search vendor by name, category, or location..."
                  type="search"
                  value={search}
                />
              </label>

              <p className="text-xs text-gray-500 sm:text-sm">
                {filteredProducts.length.toLocaleString()} items found
              </p>
            </div>

            {isCategory && (
              <ProductFilterBar
                onCategoriesChange={(next) => {
                  setSelectedCategories(next);
                  setShowAll(false);
                }}
                onSortChange={(next) => {
                  setSort(next);
                  setShowAll(false);
                }}
                selectedCategories={selectedCategories}
                sort={sort}
              />
            )}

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
                No products match your search.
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
      </main>

      <AppFooter />
      <BottomNavigation />
    </div>
  );
}