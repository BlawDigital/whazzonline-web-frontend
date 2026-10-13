import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CategoryCheckboxes } from "../../../shared/components/CategoryCheckboxes";
import { Link, Navigate } from "react-router-dom";
import { useStorefront } from "../hooks/useStorefront";
import { StoreHero } from "../components/store/StoreHero";
import { StoreProducts } from "../components/store/StoreProducts";
import { StoreAbout } from "../components/store/StoreAbout";
import { MerchantFeed } from "../../merchants/MerchantContent";
import { StoreTrustees } from "../components/store/StoreTrustees";
import { StoreLocation } from "../components/store/StoreLocation";

const tabs = ["All Products", "Category", "Abou", "Trustees", "Map"];
export default function SellerShopPage() {
  const { store, error, loading, reload, token } = useStorefront();
  const [tab, setTab] = useState("All Products");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  if (loading && !store)
    return (
      <main
        className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col"
        role="status"
      >
        <LoadingSkeleton label="Loading your shop" />
      </main>
    );
  if (error || !store)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col">
        <p role="alert">{error || "Store unavailable"}</p>
        <button onClick={reload}>Try again</button>
        <Link to="/seller/setup">Set up your store</Link>
      </main>
    );
  if (!store.profile.setupCompleted)
    return <Navigate to="/seller/setup" replace />;
  return (
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] seller-shop pt-[28px] pb-[45px] [&_.seller-store-hero]:h-[360px] [&_.seller-hero-bottom]:min-h-[204px] [&_.seller-hero-bottom]:pt-[80px] [&_.seller-hero-actions]:items-center [&_.seller-hero-actions]:mr-[5%] [&_.seller-tabs]:overflow-visible [&_.seller-tabs]:flex-wrap [&_.seller-tabs_>_button.active]:[background:#22b162] [&_.seller-tabs_>_button.active]:[color:white] [&_.store-category-menu_summary.active]:[background:#22b162] [&_.store-category-menu_summary.active]:[color:white] max-[700px]:[&_.seller-store-hero]:h-[370px] max-[700px]:[&_.seller-hero-bottom]:pt-[48px] max-[700px]:[&_.seller-hero-actions]:m-[0] max-[700px]:[&_.seller-hero-actions]:gap-[8px]">
      <StoreHero
        store={store}
        token={token}
        onSaved={reload}
        onAbout={() => setTab("About")}
      />
      {!store.profile.representativeName && (
        <p role="alert" className="my-4 rounded-lg bg-amber-50 p-4 text-sm">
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
      <div
        className="seller-tabs flex flex-nowrap items-center overflow-x-auto gap-[7px] [margin:28px_0_23px] whitespace-nowrap [&_button]:rounded-[999px] [&_button]:[background:#f4f4f4] [&_button]:[color:#687181] [&_button]:[padding:5px_15px] [&_button]:text-[11px] [&_button]:font-normal [&_button]:shrink-0 [&_.active]:[background:#22b16208] [&_.active]:[color:#22b162]"
        aria-label="Store sections"
      >
        {tabs.map((label) =>
          label === "Category" ? (
            <details
              key={label}
              className="store-category-menu relative [&_summary]:flex [&_summary]:gap-[8px] [&_summary]:items-center [&_summary]:cursor-pointer [&_summary]:[list-style:none] [&_summary]:rounded-[999px] [&_summary]:[padding:5px_15px] [&_summary]:[background:#f4f4f4] [&_summary]:[color:#687181] [&_summary]:text-[11px] [&_summary]:font-normal [&_summary]:shrink-0 [&_summary::-webkit-details-marker]:hidden"
            >
              <summary
                id="store-tab-Category"
                className={tab === label ? "active" : ""}
                style={{
                  fontSize: "12px",
                  fontWeight: 400,
                  lineHeight: "18px",
                  padding: "5px 18px",
                }}
                onClick={() => setTab(label)}
              >
                <span>
                  {store.profile.isBusiness ? "Aisle" : label}
                </span>
                <ChevronDown size={14} />
              </summary>
              <div className="store-category-options absolute z-[10] left-[0] [top:calc(100%_+_8px)] min-w-[220px] [max-width:min(360px,_80vw)] max-h-[320px] overflow-auto p-[18px] [border:1px_solid_#eee] rounded-[14px] [background:white] [box-shadow:0_10px_30px_#0001] [&_>_*]:flex-col [&_>_*]:items-start">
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
              </div>
            </details>
          ) : (
            <button
              key={label}
              id={`store-tab-${label.replaceAll(" ", "-")}`}
              aria-pressed={tab === label}
              aria-controls="store-panel"
              style={{
                fontSize: "12px",
                fontWeight: 400,
                padding: "4px 12px",
              }}
              className={tab === label ? "active" : ""}
              onClick={() => {
                setTab(label);
                if (label === "All Products") setSelectedCategories([]);
              }}
            >

              {label === "Category" && store.profile.isBusiness
                ? "Aisle"
                : label}
            </button>
          ),
        )}
      </div>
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
