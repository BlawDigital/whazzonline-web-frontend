import { Link } from "react-router-dom";
import { StoreEmptyIcon } from "./StoreEmptyIcon";

export function StoreEmptyState({
  kind = "products",
  filtered = false,
  onAddAbout,
}: {
  kind?: string;
  filtered?: boolean;
  onAddAbout?: () => void;
}) {
  const message = filtered
    ? "No products match your search or filters."
    : kind === "New In"
      ? "Recently added products will be shown here."
      : kind === "Best Sellers"
        ? "Your best selling products will appear here."
        : kind === "Offers"
          ? "No offers created yet."
          : kind === "About"
            ? "Add information about your business so buyers know exactly who they are dealing with before they place an order."
            : kind === "Review" || kind === "Trustees"
              ? "Customer trust will appear here once buyers start purchasing from your store."
              : "You haven’t added a product to your shop yet.";
  const community = ["About", "Review", "Trustees"].includes(kind);
  return (
    <section
      className={`seller-empty store-empty-${community ? "community" : "products"}`}
    >
      <StoreEmptyIcon kind={kind} />
      <h2>{message}</h2>
      {kind === "About" ? (
        <button className="seller-button green" onClick={onAddAbout}>
          Add your about
        </button>
      ) : kind === "Offers" ? (
        <Link className="seller-button green" to="/seller/offers">
          Create an offer
        </Link>
      ) : !community && kind !== "Best Sellers" && !filtered ? (
        <Link className="seller-button green" to="/seller/products/new">
          Add product
        </Link>
      ) : null}
    </section>
  );
}
