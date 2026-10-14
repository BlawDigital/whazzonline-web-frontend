import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { StoreSectionTabs } from "../../../shared/components/StoreSectionTabs";
import { CategoryCheckboxes } from "../../../shared/components/CategoryCheckboxes";
import { Link, Navigate } from "react-router-dom";
import { useStorefront } from "../hooks/useStorefront";
import { StoreHero } from "../components/store/StoreHero";
import { StoreProducts } from "../components/store/StoreProducts";
import { StoreAbout } from "../components/store/StoreAbout";
import { MerchantFeed } from "../../merchants/MerchantContent";
import { StoreTrustees } from "../components/store/StoreTrustees";
import { StoreLocation } from "../components/store/StoreLocation";

const tabs = ["All Products", "Category", "About", "Trustees", "Map"];
export default function SellerShopPage() {
  const { store, error, loading, reload, token } = useStorefront();
  const [tab, setTab] = useState("All Products");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  if (loading && !store)
    return (
      <main
        className="seller-loading min-h-[65vh] flex items-center justify-center gap-5 flex-col"
        role="status"
      >
        <LoadingSkeleton label="Loading your shop" />
      </main>
    );
  if (error || !store)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-5 flex-col">
        <p role="alert">{error || "Store unavailable"}</p>
        <button onClick={reload}>Try again</button>
        <Link to="/seller/setup">Set up your store</Link>
      </main>
    );
  if (!store.profile.setupCompleted)
    return <Navigate to="/seller/setup" replace />;
  return (
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] seller-shop pt-[28px] pb-[45px] [&_.seller-store-hero]:h-[360px] [&_.seller-hero-bottom]:min-h-[204px] [&_.seller-hero-bottom]:pt-[80px] [&_.seller-hero-actions]:items-center [&_.seller-hero-actions]:mr-[5%] max-[700px]:[&_.seller-store-hero]:h-[370px] max-[700px]:[&_.seller-hero-bottom]:pt-[48px] max-[700px]:[&_.seller-hero-actions]:m-[0] max-[700px]:[&_.seller-hero-actions]:gap-[8px]">
      <StoreHero
        store={store}
        token={token}
        onSaved={reload}
        onAbout={() => setTab("About")}
      />
      {!store.profile.representativeName && (
        <p
          role="alert"
          className="my-4 rounded-lg bg-amber-50 px-4 py-3 text-[13px] font-normal leading-5 text-amber-900"
        >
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
      <StoreSectionTabs
        active={tab}
        panelId="store-panel"
        categoryLabel={store.profile.isBusiness ? "Aisle" : "Category"}
        onSelect={(section) => {
          setTab(section);
          if (section === "All Products") setSelectedCategories([]);
        }}
        categoryOptions={
          <CategoryCheckboxes
            categories={[
              ...new Set(
                store.products.flatMap((product) => [
                  product.category,
                  ...(product.subCategories ?? []),
                ]),
              ),
            ]
              .filter(Boolean)
              .sort()}
            selected={selectedCategories}
            onChange={setSelectedCategories}
          />
        }
      />
      <div
        id="store-panel"
        role="region"
        aria-labelledby={`store-tab-${tab.replaceAll(" ", "-")}`}
      >
        {tabs.slice(0, 2).includes(tab) ? (
          <>
            <StoreProducts
              key={tab}
              tab={tab}
              store={store}
              token={token}
              selectedCategories={selectedCategories}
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
