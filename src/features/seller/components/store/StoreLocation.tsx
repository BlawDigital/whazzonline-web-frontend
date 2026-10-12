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
    <section className="store-location [&_.leaflet-container]:z-[0] [&_.leaflet-tile-pane]:[filter:grayscale(1)]">
      <div className="store-products-toolbar max-[700px]:flex-wrap max-[700px]:gap-[10px] flex items-center justify-between gap-[20px] [margin:18px_0] text-[12px] [color:#687181] [&_>_span]:shrink-0 [&_>_span]:whitespace-nowrap">
        <label className="store-search-input [flex:0_1_340px] min-w-0 flex items-center gap-[13px] [border:1px_solid_#eee] [background:#fafafa] rounded-[999px] h-[38px] [padding:9px_12px] w-[340px] max-w-[100%] [&_input]:w-[100%] [&_input]:min-w-0 [&_input]:[outline:none] [&_input]:[background:transparent] [&_svg]:shrink-0 max-[700px]:[flex:1] max-[700px]:w-[auto]">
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
        <div className="store-map-search-results flex flex-wrap gap-[15px] [color:#22b162]">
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
