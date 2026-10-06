import { VendorMap } from "../../../../pages/VendorDetails/components/VendorMap";
import type { Storefront } from "../../types/seller";
import { StorePageActions } from "./StorePageActions";
import { Search } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
export function StoreLocation({ store }: { store: Storefront }) {
  const { profile } = store;
  const [search, setSearch] = useState("");
  const products = store.products.filter(
    (product) =>
      product.status === "ACTIVE" &&
      product.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <section className="store-location">
      <div className="store-products-toolbar">
        <label className="store-search-input">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search store products"
            placeholder="Search product"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <span>{products.length} items found</span>
      </div>
      {search && (
        <div className="store-map-search-results">
          {products.map((product) => (
            <Link key={product.id} to={`/seller/products/${product.id}`}>
              {product.name}
            </Link>
          ))}
        </div>
      )}
      <VendorMap
        showPhoto={false}
        markerStyle="pin"
        vendor={{
          id: profile.userId,
          name: profile.storeName,
          description: profile.description,
          image: profile.bannerUrl ?? "",
          logo: profile.logoUrl,
          verified: profile.reviewStatus === "APPROVED",
          location: `${profile.city}, ${profile.state}`,
          mapAddress: [
            profile.address,
            profile.city,
            profile.state,
            "Nigeria",
          ].join(", "),
          loves: 0,
          trustCount: profile.trusteeCount ?? 0,
          categories: store.categories.map((category) => category.name),
        }}
      />
      <StorePageActions label="View more products" hasMore={false} />
    </section>
  );
}
