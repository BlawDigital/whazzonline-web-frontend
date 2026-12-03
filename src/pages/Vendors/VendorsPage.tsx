import { useEffect, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { MerchantFeed } from "../../features/merchants/MerchantContent";
import { WhazzStories } from "../../features/merchants/WhazzStories";
import { useNavigate, useSearchParams } from "react-router-dom";

import VendorCard from "../../components/vendors/VendorCard";
import { useMarketplaceCatalog } from "../../hooks/useMarketplaceCatalog";

import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { FeaturedProductsBanner } from "../../components/commerce/FeaturedProductsBanner";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";

const categories = [
  "All",
  "Fashion",
  "Electronics",
  "Office",
  "Phones & Tablet",
  "Home",
  "Computing",
  "Gaming",
  "Appliances",
  "Health & Beauty",
  "Baby Products",
  "Super market",
  "Other Categories",
];

export default function VendorsPage() {
  const token = useAppSelector((state) => state.auth.accessToken);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState("All");
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState(() => params.get("q") ?? "");
  const { vendors, products, loading, error, retry } = useMarketplaceCatalog();

  useEffect(() => {
    setSearch(params.get("q") ?? "");
  }, [params]);

  const searchQuery = search.trim().toLowerCase();

  const filteredVendors = vendors.filter((vendor) => {
    const matchesCategory =
      category === "All" ||
      vendor.categories.some((value) =>
        value.toLowerCase().includes(category.toLowerCase()),
      );

    if (!matchesCategory) return false;
    if (!searchQuery) return true;

    const matchesVendor = [
      vendor.name,
      vendor.description,
      vendor.about,
      vendor.location,
      ...vendor.categories,
    ]
      .filter((value): value is string => typeof value === "string")
      .some((value) => value.toLowerCase().includes(searchQuery));

    const matchesProduct = products.some((product) => {
      if (product.vendorId !== vendor.id) return false;

      const productSearchFields: (string | undefined)[] = [
        product.name,
        product.category,
        product.description,
        ...(product.categoryPath ?? []),
        ...(product.colors ?? []),
        ...(product.sizes ?? []),
      ];

      return productSearchFields
        .filter((value): value is string => typeof value === "string")
        .some((value) => value.toLowerCase().includes(searchQuery));
    });

    // This return was missing from your code.
    return matchesVendor || matchesProduct;
  });
  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);

          const nextParams = new URLSearchParams(params);

          if (value.trim()) {
            nextParams.set("q", value);
          } else {
            nextParams.delete("q");
          }

          setParams(nextParams, { replace: true });
        }}
      />

      {/* Categories */}

      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto w-full max-w-[1600px] px-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-3 sm:gap-3 sm:py-4">
            {(expanded ? categories : categories.slice(0, 3)).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setCategory(name)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:py-2 sm:text-sm ${
                  category === name
                    ? "bg-[#27AE60] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                }`}
              >
                {name}
              </button>
            ))}

            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
              className="shrink-0 rounded-full border border-gray-200 px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
            >
              {expanded ? "Fewer categories ↑" : "All categories ↓"}
            </button>
          </div>
        </div>
      </div>
      <main className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
          Browse vendors and products
        </h1>
        <WhazzStories />
        <FeaturedProductsBanner
          products={products.filter((p) =>
            vendors.some((v) => v.featuredProductId === p.id),
          )}
        />
        {loading ? (
          <LoadingSkeleton
            variant="cards"
            count={4}
            label="Loading vendors"
            className="my-8"
          />
        ) : null}
        {error ? (
          <p role="alert" className="text-red-600">
            {error}{" "}
            <button type="button" className="underline" onClick={retry}>
              Try again
            </button>
          </p>
        ) : null}

        {/* Complete Profile */}
        {token && (
          <section className="mb-10">
            <div className="flex flex-col gap-5 rounded-2xl bg-[#EAF7EF] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <h2 className="mt-1 text-[20px] font-semibold leading-7 tracking-tight text-gray-900 sm:text-[24px] sm:leading-8">
                  Complete your profile
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
                  Set up your profile to unlock more personalized experience and
                  access exclusive vendor collections.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="h-11 shrink-0 rounded-full bg-[#27AE60] px-7 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                Start
              </button>
            </div>
          </section>
        )}

        {/* Near Me */}
        <section className="mb-12">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">Near Me</h2>

            <p className="mt-1 text-sm text-gray-500">
              Vendors around your location
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVendors.map((vendor) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                onClick={() => navigate(`/vendors/${vendor.id}`)}
              />
            ))}
          </div>
        </section>

        {/* Recommended */}
        <section className="mb-12">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Recommended for you
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Carefully curated selections for your lifestyle.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVendors.map((vendor) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                onClick={() => navigate(`/vendors/${vendor.id}`)}
              />
            ))}
          </div>
        </section>

        <MerchantFeed
          kind="STORY"
          verified
          title="New from Verified Merchants"
        />
        {/* Top Sellers */}
        <section className="mb-12">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              Discover merchants and their updates
            </h2>

            <p className="mt-2 inline-flex rounded-full bg-[#eef8f4] px-3 py-1 text-[11px] text-[#437568]">
              Scroll contents from merchants – Coming soon
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVendors.map((vendor) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                onClick={() => navigate(`/vendors/${vendor.id}`)}
              />
            ))}
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
