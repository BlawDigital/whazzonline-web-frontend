import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import {
  assetUrl,
  naira,
  priceOf,
  sellerRequest,
  type Storefront,
} from "../../api/sellerApi";
export function FeaturedProductPanel({
  store,
  token,
  onSaved,
}: {
  store: Storefront;
  token: string;
  onSaved: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState(
    store.profile.featuredProductId ?? "",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  const products = store.products.filter((p) => p.status === "ACTIVE");
  const featured = products.find(
    (p) => p.id === store.profile.featuredProductId,
  );
  async function save() {
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${store.profile.userId}/storefront`,
        token,
        "PATCH",
        { featuredProductId: selection || null },
      );
      setOpen(false);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save feature.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <section className="store-feature-panel" aria-label="Featured product">
        {featured && (
          <>
            <div className="store-feature-copy">
              <small>Featured product</small>
              <h2>{featured.name}</h2>
              <p>{naira(priceOf(featured))}</p>
              <Link
                className="seller-button green"
                to={`/seller/products/${featured.id}`}
              >
                View product
              </Link>
            </div>
            <img src={assetUrl(featured.imageUrls[0])} alt={featured.name} />
          </>
        )}
        <button
          className="store-feature-edit"
          onClick={() => {
            setSelection(store.profile.featuredProductId ?? "");
            setOpen(true);
          }}
        >
          {featured ? "Change featured product" : "Select featured product"}
        </button>
      </section>
      {open && (
        <dialog
          className="seller-dialog"
          ref={dialog}
          onCancel={() => setOpen(false)}
        >
          <div className="seller-dialog-heading">
            <h2>Feature a product</h2>
            <button
              aria-label="Close product selector"
              onClick={() => setOpen(false)}
            >
              <X />
            </button>
          </div>
          <p>
            Choose the product buyers see on your store, Vendors, and
            Marketplace.
          </p>
          <div className="feature-choices">
            <label>
              <input
                type="radio"
                name="feature"
                checked={!selection}
                onChange={() => setSelection("")}
              />
              No featured product
            </label>
            {products.map((p) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="feature"
                  checked={selection === p.id}
                  onChange={() => setSelection(p.id)}
                />
                <img src={assetUrl(p.imageUrls[0])} alt="" />
                <span>
                  {p.name}
                  <small>{naira(priceOf(p))}</small>
                </span>
              </label>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <button
            className="seller-button green"
            disabled={busy}
            onClick={() => void save()}
          >
            {busy ? "Saving…" : "Save featured product"}
          </button>
        </dialog>
      )}
    </>
  );
}
