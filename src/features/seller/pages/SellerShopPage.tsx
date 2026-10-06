import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useStorefront } from "../hooks/useStorefront";
import { StoreHero } from "../components/store/StoreHero";
import { StoreProducts } from "../components/store/StoreProducts";
import { StoreAbout } from "../components/store/StoreAbout";
import { MerchantFeed } from "../../merchants/MerchantContent";
import { StoreTrustees } from "../components/store/StoreTrustees";
import { StoreLocation } from "../components/store/StoreLocation";
import "../styles/storefront.css";
const tabs = ["All Products", "Category", "About", "Trustees", "Map"];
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
      {!store.profile.representativeName && (
        <p role="alert" className="my-4 rounded-lg bg-amber-50 p-4">
          Add your CEO or authorized representative in{" "}
          <button
            className="text-green-700 underline"
            onClick={() => setTab("About")}
          >
            About
          </button>{" "}
          to complete your merchant identity.
        </p>
      )}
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
            {label === "Category" && store.profile.isBusiness ? "Aisle" : label}
          </button>
        ))}
      </div>
      <div
        id="store-panel"
        role="tabpanel"
        aria-labelledby={`store-tab-${tab.replaceAll(" ", "-")}`}
      >
        {tabs.slice(0, 2).includes(tab) ? (
          <>
            <StoreProducts
              key={tab}
              tab={tab}
              store={store}
              token={token}
              reload={reload}
            />
          </>
        ) : tab === "About" ? (
          <StoreAbout profile={store.profile} token={token} onSaved={reload} />
        ) : tab === "Trustees" ? (
          <StoreTrustees userId={store.profile.userId} token={token} />
        ) : (
          <StoreLocation store={store} />
        )}
      </div>
      {tab === "All Products" && (
        <>
          <MerchantFeed
            kind="STORY"
            merchantId={store.profile.userId}
            title="Whazz Stories"
            manage
          />
          {store.profile.isBusiness && (
            <MerchantFeed
              kind="SCROLL"
              merchantId={store.profile.userId}
              title="Scroll for Merchant’s Updates"
              manage
              isBusiness
            />
          )}
        </>
      )}
    </main>
  );
}
