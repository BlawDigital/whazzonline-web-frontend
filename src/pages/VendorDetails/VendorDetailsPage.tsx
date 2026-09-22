import {
  ArrowLeft,
  Heart,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AppHeader from "../../components/layout/AppHeader";
import BottomNavigation from "../../components/layout/BottomNavigation";
import ProductCard from "../../components/layout/products/ProductCard";
import { vendors } from "../Vendors/vendors.data";
import { products } from "./products.data";

export default function VendorDetailsPage() {
  const { vendorId } = useParams();
  const navigate = useNavigate();

  const vendor = vendors.find(
    (item) => item.id === vendorId,
  );

  const [activeTab, setActiveTab] = useState("All products");
  const [search, setSearch] = useState("");
  const [loved, setLoved] = useState(false);

  if (!vendor) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">
          Vendor not found.
        </p>
      </div>
    );
  }

  const tabs = [
    "All products",
    ...vendor.categories,
    "About",
  ];

  const vendorProducts = products.filter(
    (product) => product.vendorId === vendor.id,
  );

  const filteredProducts = useMemo(() => {
    return vendorProducts.filter((product) => {
      const matchesCategory =
        activeTab === "All products" ||
        activeTab === "About" ||
        product.category === activeTab;

      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeTab, search, vendorProducts]);

  const loveCount = loved
    ? vendor.loves + 1
    : vendor.loves;

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {/* Global Header */}
      <AppHeader
        title={vendor.name}
      />

      {/* Back Navigation */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-3 sm:px-8">
          <button
            onClick={() => navigate("/vendors")}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-gray-900"
          >
            <ArrowLeft size={19} />
            Back to vendors
          </button>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-5 py-6 sm:px-8">
        {/* Vendor information */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {/* Name */}
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {vendor.name}
                </h1>

                {vendor.verified && (
                  <ShieldCheck
                    size={21}
                    className="text-blue-600"
                  />
                )}
              </div>

              {/* Description */}
              <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                {vendor.description}
              </p>

              {/* Location */}
              <div className="mt-3 flex items-center gap-1.5 text-sm text-gray-500">
                <MapPin size={16} />
                {vendor.location}
              </div>

              {/* Stats */}
              <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-gray-500">
                <div className="flex items-center gap-1.5">
                  <Heart size={17} />

                  <span className="font-medium text-gray-700">
                    {loveCount.toLocaleString()}
                  </span>

                  <span>loves</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <ShieldCheck size={17} />

                  <span className="font-medium text-gray-700">
                    {vendor.trustCount.toLocaleString()}
                  </span>

                  <span>trust</span>
                </div>
              </div>
            </div>

            {/* Love button */}
            <button
              onClick={() => setLoved((value) => !value)}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl border px-5 text-sm font-semibold transition ${
                loved
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Heart
                size={18}
                className={loved ? "fill-current" : ""}
              />

              {loved ? "Loved" : "Love"}
            </button>
          </div>
        </section>

        {/* Tabs */}
        <div className="mt-6 overflow-x-auto">
          <div className="flex min-w-max gap-2">
            {tabs.map((tab) => {
              const active = activeTab === tab;

              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-green-900 text-white"
                      : "bg-white text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* About */}
        {activeTab === "About" ? (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-bold text-gray-900">
              About {vendor.name}
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-500">
              {vendor.description}
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm text-gray-600">
              <MapPin size={17} />
              {vendor.location}
            </div>
          </section>
        ) : (
          <>
            {/* Search */}
            <div className="mt-6">
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder={`Search ${vendor.name} products...`}
                  className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-12 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Products */}
            <section className="mt-8">
              <h2 className="mb-5 text-xl font-bold text-green-900">
                Products
              </h2>

              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onClick={() =>
                        navigate(
                          `/vendors/${vendor.id}/products/${product.id}`,
                        )
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
                  <p className="text-sm text-gray-500">
                    No products found.
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}