import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStorefront } from "../hooks/useStorefront";
import { sellerRequest, type Variant } from "../api/sellerApi";
import { ProductPreview } from "../components/products/ProductPreview";
import { ProductOfferEditor } from "../components/products/ProductOfferEditor";
export default function SellerProductPage() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const {
    store,
    user,
    token,
    loading,
    error: loadError,
    reload,
  } = useStorefront();
  const product = store?.products.find(
    (p) => p.id === productId && p.status !== "DELETED",
  );
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    description: "",
    unitPrice: 0,
    quantity: 0,
    variants: [] as Variant[],
  });
  async function act(action: "save" | "archive" | "delete" | "activate") {
    if (!product) return;
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${user.id}/products/${product.id}${action === "archive" ? "/archive" : action === "activate" ? "/activate" : ""}`,
        token,
        action === "save" ? "PATCH" : action === "delete" ? "DELETE" : "POST",
        action === "save" ? form : undefined,
      );
      if (action !== "save") navigate("/seller/shop");
      else {
        setEditing(false);
        reload();
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update product.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <main className="seller-loading" role="status">
        Loading product…
      </main>
    );
  if (loadError)
    return (
      <main className="seller-loading">
        <p role="alert">{loadError}</p>
        <button onClick={reload}>Try again</button>
      </main>
    );
  if (!product || !store)
    return (
      <main className="seller-loading">
        <p>Product not found.</p>
        <Link to="/seller/shop">Back to shop</Link>
      </main>
    );
  return (
    <main className="seller-container seller-product-page">
      <Link to="/seller/shop">← Back to shop</Link>
      <div className="product-management">
        <span>
          {product.status === "ARCHIVED" ? "Archived product" : "Live product"}
        </span>
        <button
          className="seller-button outline"
          onClick={() => {
            if (!editing)
              setForm({
                name: product.name,
                description: product.description ?? "",
                unitPrice: product.unitPrice,
                quantity: product.quantity,
                variants: product.variants.map((v) => ({
                  ...v,
                  imageIndexes: v.imageIndexes ?? [],
                })),
              });
            setEditing(!editing);
          }}
        >
          {editing ? "Cancel editing" : "Edit product"}
        </button>
        {product.status === "ARCHIVED" && (
          <button
            className="seller-button green"
            disabled={busy}
            onClick={() => void act("activate")}
          >
            Restore product
          </button>
        )}
        <button
          className="seller-button outline"
          disabled={busy || product.status === "ARCHIVED"}
          onClick={() => void act("archive")}
        >
          Archive product
        </button>
        <button
          className="seller-button outline"
          disabled={busy}
          onClick={() => {
            if (window.confirm(`Delete ${product.name} from your store?`))
              void act("delete");
          }}
        >
          Delete product
        </button>
      </div>
      <ProductOfferEditor
        product={product}
        userId={user.id}
        token={token}
        onSaved={reload}
      />
      {error && (
        <p role="alert" className="seller-error">
          {error}
        </p>
      )}
      {editing ? (
        <form
          className="product-edit-form"
          onSubmit={(e) => {
            e.preventDefault();
            void act("save");
          }}
        >
          <label>
            Product name
            <input
              required
              minLength={2}
              maxLength={120}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            Description
            <textarea
              maxLength={3000}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </label>
          <label>
            Actual Price per Unit
            <input
              type="number"
              min={1}
              step={1}
              required
              value={form.unitPrice}
              onChange={(e) =>
                setForm({ ...form, unitPrice: Number(e.target.value) })
              }
            />
          </label>
          <label>
            Stock quantity
            <input
              type="number"
              min={0}
              step={1}
              required
              value={form.quantity}
              onChange={(e) =>
                setForm({ ...form, quantity: Number(e.target.value) })
              }
            />
          </label>
          {form.variants.map((v, i) => (
            <label key={i}>
              {[v.type, v.color, v.size].filter(Boolean).join(" · ")} stock
              <input
                type="number"
                min={0}
                step={1}
                value={v.quantity}
                onChange={(e) =>
                  setForm({
                    ...form,
                    variants: form.variants.map((item, index) =>
                      index === i
                        ? { ...item, quantity: Number(e.target.value) }
                        : item,
                    ),
                  })
                }
              />
            </label>
          ))}
          <button disabled={busy} className="seller-button green">
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
      ) : (
        <ProductPreview product={product} profile={store.profile} />
      )}
    </main>
  );
}
