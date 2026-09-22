import { Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader";
import BottomNavigation from "../../components/layout/BottomNavigation";
import VendorCard from "../../components/vendors/VendorCard";
import { vendors } from "./vendors.data";

export default function VendorsPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      {/* Header */}
      <AppHeader
        title="WhazzOnline"
        subtitle="Discover stores you love"
      />

      {/* Search */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 pb-6 sm:px-8">
          <div className="relative">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              placeholder="Search vendors by name, category or location..."
              className="h-12 w-full rounded-xl bg-gray-50 pl-12 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        {/* Featured */}
        <section>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Featured Vendors
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Explore popular stores on WhazzOnline
              </p>
            </div>

            <button className="hidden text-sm font-medium text-green-600 hover:text-green-700 sm:block">
              View all
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {vendors.map((vendor) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                onClick={() =>
                  navigate(`/vendors/${vendor.id}`)
                }
              />
            ))}
          </div>
        </section>
      </main>

      <BottomNavigation />
    </div>
  );
}