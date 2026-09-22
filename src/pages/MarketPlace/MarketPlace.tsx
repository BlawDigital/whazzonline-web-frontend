import { useMemo, useState } from "react";
import { MapPin, Search, SlidersHorizontal, X, } from "lucide-react";

import BottomNavigation from "../../components/layout/BottomNavigation";

import { vendors } from "../Vendors/vendors.data";
import { products } from "../VendorDetails/products.data";
import { useNavigate } from "react-router-dom";

export default function MarketplacePage() {
    const formatPrice = (price: number) =>
        new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0,
        }).format(price);

        const navigate = useNavigate();

    const categories = [
        "Vehicles",
        "Womenswear",
        "Menswear",
        "Furniture",
        "Electronics",
        "Gadgets",
        "Office",
    ];

    const [selectedCategory, setSelectedCategory] = useState("");
    const [showFilters, setShowFilters] = useState(false);
    const [categorySearch, setCategorySearch] = useState("");

    const filteredCategories = categories.filter((category) =>
        category.toLowerCase().includes(categorySearch.toLowerCase()),
    );

    // Map the current dummy product categories
    // to the marketplace categories.
    const getMarketplaceCategory = (category: string) => {
        if (category === "Phones" || category === "Laptops") {
            return "Electronics";
        }

        if (category === "Accessories") {
            return "Gadgets";
        }

        return category;
    };

    const filteredProducts = useMemo(() => {
        if (!selectedCategory) {
            return products;
        }

        return products.filter(
            (product) =>
                getMarketplaceCategory(product.category) ===
                selectedCategory,
        );
    }, [selectedCategory]);

    const handleCategorySelect = (category: string) => {
        setSelectedCategory(category);
        setShowFilters(false);
        setCategorySearch("");
    };

    const clearCategoryFilter = () => {
        setSelectedCategory("");
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 lg:px-8">
                {/* Page heading */}
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                        Marketplace
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Discover products from vendors you can trust.
                    </p>
                </div>

                {/* Search + Filters */}
                <div className="mt-6 flex gap-3">
                    {/* Product search */}
                    <div className="relative flex-1">
                        <Search
                            size={20}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            placeholder="Search products..."
                            className="h-12 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                        />
                    </div>

                    {/* Filters button */}
                    <button
                        type="button"
                        onClick={() => setShowFilters(true)}
                        className={`flex h-12 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition ${selectedCategory
                            ? "border-[#27AE60] bg-green-50 text-[#27AE60]"
                            : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        <SlidersHorizontal size={18} />

                        <span>Filters</span>

                        {selectedCategory && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#27AE60] px-1 text-xs text-white">
                                1
                            </span>
                        )}
                    </button>
                </div>

                {/* Selected category */}
                {selectedCategory && (
                    <div className="mt-5 flex items-center justify-between rounded-xl border border-green-100 bg-green-50 px-4 py-3">
                        <div>
                            <p className="text-xs text-gray-500">
                                Category
                            </p>

                            <p className="mt-0.5 text-sm font-semibold text-gray-900">
                                {selectedCategory}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={clearCategoryFilter}
                            className="text-sm font-medium text-[#27AE60] hover:underline"
                        >
                            Clear
                        </button>
                    </div>
                )}

                {/* Products */}
                <div className="mt-8">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Explore products
                        </h2>

                        <span className="text-sm text-gray-500">
                            {filteredProducts.length} products
                        </span>
                    </div>

                    {filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                            {filteredProducts.map((product) => {
                                const vendor = vendors.find(
                                    (vendor) => vendor.id === product.vendorId,
                                );

                                if (!vendor) return null;

                                return (
                                    <button
                                        key={product.id}
                                        type="button"
                                        onClick={()=> navigate(`/marketplace/product/${product.vendorId}/${product.id}`)}
                                        className="overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-md"
                                    >
                                        {/* Product image */}
                                        <div className="aspect-square overflow-hidden bg-gray-100">
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-300 hover:scale-105"
                                            />
                                        </div>

                                        {/* Product details */}
                                        <div className="p-3 sm:p-4">
                                            <h3 className="truncate text-sm font-medium text-gray-900 sm:text-base">
                                                {product.name}
                                            </h3>

                                            <p className="mt-2 text-base font-bold text-[#27AE60] sm:text-lg">
                                                {formatPrice(product.price)}
                                            </p>

                                            {/* Vendor */}
                                            <div className="mt-3 border-t border-gray-100 pt-3">
                                                <p className="truncate text-xs font-medium text-gray-700 sm:text-sm">
                                                    {vendor.name}
                                                </p>

                                                <div className="mt-1 flex items-start gap-1 text-gray-500">
                                                    <MapPin
                                                        size={13}
                                                        className="mt-0.5 shrink-0"
                                                    />

                                                    <p className="text-xs leading-5">
                                                        {vendor.location}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center">
                            <p className="text-sm font-medium text-gray-700">
                                No products found
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                There are no products in the{" "}
                                {selectedCategory} category yet.
                            </p>

                            <button
                                type="button"
                                onClick={clearCategoryFilter}
                                className="mt-4 text-sm font-medium text-[#27AE60] hover:underline"
                            >
                                View all products
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Category Bottom Sheet */}
            {showFilters && (
                <div className="fixed inset-0 z-60">
                    {/* Backdrop */}
                    <button
                        type="button"
                        aria-label="Close category filters"
                        onClick={() => setShowFilters(false)}
                        className="absolute inset-0 h-full w-full bg-black/40"
                    />

                    {/* Bottom sheet */}
                    <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-hidden rounded-t-3xl bg-white shadow-xl">
                        <div className="mx-auto flex w-full max-w-3xl flex-col">
                            {/* Header */}
                            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Category
                                </h2>

                                <button
                                    type="button"
                                    onClick={() => setShowFilters(false)}
                                    aria-label="Close filters"
                                    className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-gray-200"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Search category */}
                            <div className="px-5 py-4">
                                <div className="relative">
                                    <Search
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        type="text"
                                        value={categorySearch}
                                        onChange={(event) =>
                                            setCategorySearch(event.target.value)
                                        }
                                        placeholder="Search category"
                                        className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition focus:border-[#27AE60] focus:bg-white focus:ring-2 focus:ring-green-100"
                                    />
                                </div>
                            </div>

                            {/* Categories */}
                            <div className="overflow-y-auto px-5 pb-8">
                                {filteredCategories.length > 0 ? (
                                    <div>
                                        {filteredCategories.map((category) => {
                                            const isSelected = selectedCategory === category;

                                            return (
                                                <button
                                                    key={category}
                                                    type="button"
                                                    onClick={() =>handleCategorySelect(category)}
                                                    className={`flex w-full items-center justify-between py-4 text-left text-sm transition ${isSelected
                                                        ? "font-semibold text-[#27AE60]"
                                                        : "font-medium text-gray-700 hover:text-[#27AE60]"
                                                        }`}
                                                >
                                                    <span>{category}</span>

                                                    {isSelected && (
                                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#27AE60] text-xs text-white">
                                                            ✓
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center">
                                        <p className="text-sm text-gray-500">
                                            No categories found.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <BottomNavigation />
        </div>
    );
}