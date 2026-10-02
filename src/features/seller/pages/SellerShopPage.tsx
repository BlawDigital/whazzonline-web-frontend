import { useMarketplaceCatalog } from "../../../hooks/useMarketplaceCatalog";
import { FeaturedProductPanel } from "../components/store/FeaturedProductPanel";
import { StoreContentEditor } from "../components/store/StoreContentEditor";
import { StoreCategories } from "../components/store/StoreCategories";
import { useMemo, useState } from "react";
import {
  BadgeCheck,
  CircleOff,
  MapPin,
  Plus,
  Search,
  Share2,
} from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { MediaImage } from "../../../shared/media/MediaImage";
import { assetUrl, naira, priceOf } from "../api/sellerApi";
import { useStorefront } from "../hooks/useStorefront";
const tabs = [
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
export default function SellerShopPage() {
  const catalog = useMarketplaceCatalog();
  const { store, error, loading, reload, token } = useStorefront();
  const navigate = useNavigate();
  const [tab, setTab] = useState("All Products");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [message, setMessage] = useState("");
  const products = useMemo(
    () =>
      (store?.products ?? [])
        .filter(
          (product) =>
            product.status === status &&
            product.name.toLowerCase().includes(search.toLowerCase()) &&
            (!category ||
              product.category === category ||
              product.mainCategory === category ||
              product.subCategories?.includes(category)) &&
            (tab !== "Offers" || priceOf(product) < product.unitPrice),
        )
        .sort((a, b) =>
          tab === "Best Sellers"
            ? (catalog.products.find((p) => p.id === b.id)?.salesCount ?? 0) -
              (catalog.products.find((p) => p.id === a.id)?.salesCount ?? 0)
            : Date.parse(b.createdAt) - Date.parse(a.createdAt),
        ),
    [store, search, category, tab, status, catalog.products],
  );
  if (loading)
    return (
      <main className="seller-loading" role="status">
        Loading your shop…
      </main>
    );
  if (error || !store)
    return (
      <main className="seller-loading">
        <p role="alert">{error || "Store unavailable"}</p>
        <button onClick={reload}>Try again</button>
        <Link to="/seller/setup">Set up your store</Link>
      </main>
    );
  if (!store.profile.setupCompleted)
    return <Navigate to="/seller/setup" replace />;
  const profile = store.profile;
  return (
    <main className="seller-container seller-shop">
      <section
        className="seller-store-hero"
        style={
          profile.bannerUrl
            ? { backgroundImage: `url(${assetUrl(profile.bannerUrl)})` }
            : undefined
        }
      >
        <MediaImage
          kind="vendor"
          className="seller-store-logo"
          src={assetUrl(profile.logoUrl)}
          alt={`${profile.storeName} logo`}
        />
        <div className="seller-hero-bottom">
          <div>
            <h1>
              {profile.storeName}{" "}
              {profile.reviewStatus === "APPROVED" && (
                <BadgeCheck color="#0095ff" size={22} />
              )}
            </h1>
            <p>{profile.description}</p>
            <p className="muted">
              {profile.category} · <MapPin size={15} /> {profile.city},{" "}
              {profile.state}
            </p>
            <div className="store-stats">
              <span>
                {store.products
                  .reduce((sum, product) => sum + (product.likeCount ?? 0), 0)
                  .toLocaleString()}{" "}
                loves
              </span>
              <span>
                Trust count: {(profile.trustReviewCount ?? 0).toLocaleString()}
              </span>
            </div>
          </div>
          <div className="seller-hero-actions">
            <button
              className="seller-button outline"
              onClick={() => {
                void (async () => {
                  try {
                    const url = `${window.location.origin}/vendors/${profile.userId}`;
                    if (navigator.share)
                      await navigator.share({ title: profile.storeName, url });
                    else {
                      await navigator.clipboard.writeText(url);
                      setMessage("Store link copied.");
                    }
                  } catch {
                    setMessage(
                      "Unable to share. Please copy the store URL from the terms screen.",
                    );
                  }
                })();
              }}
            >
              <Share2 size={18} /> Share
            </button>
            <Link className="seller-button green" to="/seller/products/new">
              <Plus size={20} />
              Add product
            </Link>
          </div>
        </div>
      </section>
      {message && <p role="status">{message}</p>}
      <StoreContentEditor profile={profile} token={token} onSaved={reload} />
      <div className="seller-tabs" role="tablist" aria-label="Store sections">
        {tabs.map((label) => (
          <button
            role="tab"
            aria-selected={tab === label}
            key={label}
            className={tab === label ? "active" : ""}
            onClick={() => {
              setTab(label);
              setCategory("");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {[
        "All Products",
        "Category",
        "New In",
        "Best Sellers",
        "Offers",
      ].includes(tab) ? (
        <>
          <FeaturedProductPanel store={store} token={token} onSaved={reload} />
          <div className="seller-tabs">
            <button
              className={status === "ACTIVE" ? "active" : ""}
              onClick={() => setStatus("ACTIVE")}
            >
              Active products
            </button>
            <button
              className={status === "ARCHIVED" ? "active" : ""}
              onClick={() => setStatus("ARCHIVED")}
            >
              Archived products
            </button>
          </div>
          <div className="seller-search">
            <label>
              <Search size={17} />
              <input
                aria-label="Search products"
                placeholder="Search product"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <span>{products.length} items found</span>
          </div>
          {tab === "Category" && (
            <StoreCategories
              userId={profile.userId}
              token={token}
              categories={store.categories}
              onSaved={reload}
            />
          )}
          {tab === "Offers" && (
            <Link className="seller-button outline" to="/seller/offers">
              Manage offers
            </Link>
          )}
          {tab === "Category" && (
            <div className="seller-tabs">
              <button onClick={() => setCategory("")}>All</button>
              {[
                ...new Set([
                  ...store.categories.map((item) => item.name),
                  ...store.products.map((product) => product.category),
                ]),
              ].map((name) => (
                <button
                  key={name}
                  className={category === name ? "active" : ""}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {products.length ? (
            <section className="seller-product-grid">
              {products.map((product) => (
                <button
                  key={product.id}
                  onClick={() => navigate(`/seller/products/${product.id}`)}
                >
                  <img
                    src={assetUrl(product.imageUrls[0])}
                    alt={product.name}
                  />
                  <h2>{product.name}</h2>
                  <p>{naira(priceOf(product))}</p>
                  <small>{product.quantity} in stock</small>
                </button>
              ))}
            </section>
          ) : (
            <section className="seller-empty">
              <CircleOff size={100} strokeWidth={1.7} />
              <h2>
                {store.products.some(
                  (product) => product.status === "ACTIVE",
                ) ? (
                  "No products match your search"
                ) : (
                  <>
                    You haven’t added a product to your
                    <br />
                    shop yet
                  </>
                )}
              </h2>
              <Link className="seller-button green" to="/seller/products/new">
                Add product
              </Link>
            </section>
          )}
        </>
      ) : tab === "About" ? (
        <section className="seller-tab-content">
          <h2>About {profile.storeName}</h2>
          <p>{profile.description}</p>
          <p>
            {profile.address}, {profile.city}, {profile.state}
          </p>
        </section>
      ) : tab === "Map" ? (
        <section className="seller-tab-content">
          <h2>Store location</h2>
          <p>
            {profile.address}, {profile.city}, {profile.state}
          </p>
          <a
            className="seller-button green"
            target="_blank"
            rel="noreferrer"
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${profile.address}, ${profile.city}, ${profile.state}, Nigeria`)}`}
          >
            Open map
          </a>
        </section>
      ) : (
        <section className="seller-tab-content">
          <h2>{tab}</h2>
          {profile.trustReviews?.length ? (
            profile.trustReviews.map((review) => (
              <article key={review.id}>
                <strong>{review.reviewerName}</strong>
                <p>{review.reason}</p>
              </article>
            ))
          ) : (
            <p>No {tab === "Trustees" ? "trustees" : "reviews"} yet.</p>
          )}
        </section>
      )}
    </main>
  );
}
