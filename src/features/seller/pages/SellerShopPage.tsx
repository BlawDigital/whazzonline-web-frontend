import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useStorefront } from "../hooks/useStorefront";
import { StoreHero } from "../components/store/StoreHero";
import { StoreProducts } from "../components/store/StoreProducts";
import { StoreAbout } from "../components/store/StoreAbout";
import { StoreReviews } from "../components/store/StoreReviews";
import { StoreTrustees } from "../components/store/StoreTrustees";
import { StoreLocation } from "../components/store/StoreLocation";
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
  const { store, error, loading, reload, token } = useStorefront();
  const [tab, setTab] = useState("All Products");
  if (loading && !store)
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
  return (
    <main className="seller-container seller-shop">
      <StoreHero store={store} />
      <div className="seller-tabs" role="tablist" aria-label="Store sections">
        {tabs.map((label) => (
          <button
            key={label}
            id={`store-tab-${label.replaceAll(" ", "-")}`}
            role="tab"
            aria-selected={tab === label}
            aria-controls="store-panel"
            className={tab === label ? "active" : ""}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        id="store-panel"
        role="tabpanel"
        aria-labelledby={`store-tab-${tab.replaceAll(" ", "-")}`}
      >
        {tabs.slice(0, 5).includes(tab) ? (
          <StoreProducts
            key={tab}
            tab={tab}
            store={store}
            token={token}
            reload={reload}
          />
        ) : tab === "About" ? (
          <StoreAbout profile={store.profile} token={token} onSaved={reload} />
        ) : tab === "Review" ? (
          <StoreReviews userId={store.profile.userId} token={token} />
        ) : tab === "Trustees" ? (
          <StoreTrustees userId={store.profile.userId} token={token} />
        ) : (
          <StoreLocation store={store} />
        )}
      </div>
    </main>
  );
}
