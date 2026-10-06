import { CategoryCheckboxes } from "../../../../shared/components/CategoryCheckboxes";
import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { MediaImage } from "../../../../shared/media/MediaImage";
import {
  naira,
  priceOf,
  sellerRequest,
  type Storefront,
} from "../../api/sellerApi";
import { FeaturedProductPanel } from "./FeaturedProductPanel";
import { StoreEmptyState } from "./StoreEmptyState";
import { StoreProductFilters } from "./StoreProductFilters";
import { initialStoreFilters } from "../../types/storeFilters";
import { StorePageActions } from "./StorePageActions";
type Offer = {
  startsAt: string;
  endsAt: string;
  status: string;
  products: { id: string }[];
};
export function StoreProducts({
  tab,
  store,
  token,
  reload,
  aisleNames = [],
}: {
  aisleNames?: string[];
  tab: string;
  store: Storefront;
  token: string;
  reload: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [filters, setFilters] = useState(initialStoreFilters);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(16);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState("");
  const [loadingOffers, setLoadingOffers] = useState(tab === "Offers");
  useEffect(() => {
    if (tab !== "Offers") return;
    const controller = new AbortController();
    sellerRequest<Offer[]>(
      `/vendors/${store.profile.userId}/offers`,
      token,
      "GET",
      undefined,
      controller.signal,
    )
      .then((data) => {
        if (controller.signal.aborted) return;
        const now = Date.now();
        setOffers(
          data.filter(
            (offer) =>
              offer.status !== "DRAFT" &&
              Date.parse(offer.startsAt) <= now &&
              Date.parse(offer.endsAt) > now,
          ),
        );
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingOffers(false);
      });
    return () => controller.abort();
  }, [tab, token, store.profile.userId]);
  const categories = [
    ...new Set(
      store.products.flatMap((product) => [
        product.category,
        ...(product.subCategories || []),
      ]),
    ),
  ]
    .filter(Boolean)
    .sort();
  const products = useMemo(() => {
    const offered = new Set(
      offers.flatMap((offer) => offer.products.map((product) => product.id)),
    );
    return store.products
      .filter(
        (product) =>
          product.status === filters.status &&
          (!selectedCategories.length ||
            selectedCategories.some((name) =>
              [product.category, ...(product.subCategories || [])].includes(
                name,
              ),
            )) &&
          (!aisleNames.length ||
            aisleNames.includes(product.aisle?.name || "")) &&
          (!search ||
            `${product.name} ${product.mainCategory} ${product.category}`
              .toLowerCase()
              .includes(search.trim().toLowerCase())) &&
          (!filters.category ||
            [
              product.mainCategory,
              product.category,
              ...(product.subCategories || []),
            ].includes(filters.category)) &&
          (filters.stock === "all" ||
            (filters.stock === "in"
              ? product.quantity > 0
              : product.quantity === 0)) &&
          (tab !== "Best Sellers" || (product.salesCount ?? 0) > 0) &&
          (tab !== "Offers" ||
            offered.has(product.id) ||
            priceOf(product) < product.unitPrice),
      )
      .sort((a, b) =>
        filters.sort === "low"
          ? priceOf(a) - priceOf(b)
          : filters.sort === "high"
            ? priceOf(b) - priceOf(a)
            : tab === "Best Sellers"
              ? (b.salesCount ?? 0) - (a.salesCount ?? 0)
              : Date.parse(b.createdAt) - Date.parse(a.createdAt),
      );
  }, [
    store.products,
    tab,
    search,
    filters,
    offers,
    aisleNames,
    selectedCategories,
  ]);
  const filtered =
    !!search ||
    !!selectedCategories.length ||
    !!filters.category ||
    filters.status !== "ACTIVE" ||
    filters.stock !== "all";
  return (
    <section
      className={`store-products ${tab === "All Products" ? "with-feature" : ""}`}
    >
      {tab === "All Products" && (
        <FeaturedProductPanel store={store} token={token} onSaved={reload} />
      )}
      <div className="store-products-toolbar">
        <div className="store-product-search">
          <label className="store-search-input">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search product"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setVisible(16);
              }}
            />
          </label>
          <button className="store-filter-button" onClick={() => setOpen(true)}>
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
        <span>{products.length} items found</span>
      </div>
      {tab === "Category" && categories.length > 0 && (
        <div className="my-5 flex flex-wrap items-center gap-4">
          <CategoryCheckboxes
            categories={categories}
            selected={selectedCategories}
            onChange={(values) => {
              setSelectedCategories(values);
              setVisible(16);
            }}
          />
          <label className="ml-auto flex items-center gap-2 text-xs text-gray-500">
            Sort by:
            <select
              aria-label="Sort products"
              className="rounded-md border border-gray-200 px-3 py-2"
              value={filters.sort}
              onChange={(event) =>
                setFilters({ ...filters, sort: event.target.value })
              }
            >
              <option value="recent">Newest</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </label>
        </div>
      )}
      {error && (
        <p role="alert" className="seller-error">
          {error}
        </p>
      )}
      {loadingOffers ? (
        <p role="status" className="store-community-loading">
          Loading offers…
        </p>
      ) : products.length ? (
        <>
          <section className="seller-product-grid">
            {products.slice(0, visible).map((product) => (
              <Link key={product.id} to={`/seller/products/${product.id}`}>
                <MediaImage
                  src={product.imageUrls[0]}
                  kind="product"
                  alt={product.name}
                />
                <h2>{product.name}</h2>
                <p>{naira(priceOf(product))}</p>
                <small>{product.quantity} in stock</small>
              </Link>
            ))}
          </section>
          {tab === "Offers" && (
            <Link
              className="seller-button outline store-manage-offers"
              to="/seller/offers"
            >
              Manage offers
            </Link>
          )}
          <StorePageActions
            label="View more products"
            hasMore={visible < products.length}
            onMore={() => setVisible((value) => value + 16)}
          />
        </>
      ) : !error ? (
        <StoreEmptyState kind={tab} filtered={filtered} />
      ) : null}
      {open && (
        <StoreProductFilters
          value={filters}
          categories={categories}
          onChange={(value) => {
            setFilters(value);
            setVisible(16);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}
