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
      className={`seller-empty flex items-center flex-col text-center [padding:60px_0_0] [&_>_svg]:[color:#bfbfbf] [&_h2]:text-[16px] [&_h2]:font-bold [&_h2]:[margin:25px_0_22px] [&_>_.seller-button]:min-w-[260px] [&_>_.seller-button]:min-h-[42px] [&_>_.seller-button]:text-[12px] max-[800px]:pt-[40px] store-empty-${community ? "community" : "products"}`}
    >
      <StoreEmptyIcon kind={kind} />
      <h2>{message}</h2>
      {kind === "About" ? (
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          onClick={onAddAbout}
        >
          Add your about
        </button>
      ) : kind === "Offers" ? (
        <Link
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          to="/seller/offers"
        >
          Create an offer
        </Link>
      ) : !community && kind !== "Best Sellers" && !filtered ? (
        <Link
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          to="/seller/products/new"
        >
          Add product
        </Link>
      ) : null}
    </section>
  );
}
