import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import ProductCard from "../../components/offers/OfferCard";
import { products } from "../Offers/offers.data";
import OffersActions from "../../components/offers/OffersActions";
import BottomNavigation from "../../components/layout/BottomNavigation";



export default function ProductsPage() {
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

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 font-sans">
      <AppHeader />

      {/* Categories */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto py-4 scrollbar-none [&::-webkit-scrollbar]:hidden">
            {categories.map((category, index) => (
              <button
                key={category}
                type="button"
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                  index === 0
                    ? "bg-[#27AE60] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex flex-1 flex-col items-center gap-10 p-6">
        <div className="flex w-full flex-wrap items-start justify-center gap-6">
          {products.map(({ id, ...card }) => (
            <ProductCard key={id} {...card} />
          ))}
        </div>

        <OffersActions />
      </main>

      <AppFooter />
      <BottomNavigation/>
      
    </div>
  );
}