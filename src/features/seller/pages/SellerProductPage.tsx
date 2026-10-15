import { ProductReviews } from "../../merchants/ProductReviews";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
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
      <main
        className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col"
        role="status"
      >
        <LoadingSkeleton label="Loading product" />
      </main>
    );
  if (loadError)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col">
        <p role="alert">{loadError}</p>
        <button onClick={reload}>Try again</button>
      </main>
    );
  if (!product || !store)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col">
        <p>Product not found.</p>
        <Link to="/seller/shop">Back to shop</Link>
      </main>
    );
  return (
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] seller-product-page pt-[25px] pb-[50px]">
      <Link to="/seller/shop">← Back to shop</Link>
      <div className="product-management flex gap-[12px] items-center flex-wrap [margin:20px_0_30px] [&_>_span]:mr-[auto] [&_>_span]:[color:#777] [&_.seller-button]:[padding:10px_20px] [&_.seller-button]:text-[12px]">
        <span>
          {product.status === "ARCHIVED" ? "Archived product" : "Live product"}
        </span>
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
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
            className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
            disabled={busy}
            onClick={() => void act("activate")}
          >
            Restore product
          </button>
        )}
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
          disabled={busy || product.status === "ARCHIVED"}
          onClick={() => void act("archive")}
        >
          Archive product
        </button>
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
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
        <p
          role="alert"
          className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
        >
          {error}
        </p>
      )}
      {editing ? (
        <form
          className="product-edit-form max-w-[640px] [margin:30px_auto] [border:1px_solid_#eee] rounded-[24px] p-[30px] [&_label]:block [&_label]:text-[13px] [&_label]:mb-[20px] [&_input]:block [&_input]:w-[100%] [&_input]:[background:#f5f5f5] [&_input]:rounded-[8px] [&_input]:mt-[8px] [&_input]:p-[14px] [&_textarea]:block [&_textarea]:w-[100%] [&_textarea]:[background:#f5f5f5] [&_textarea]:rounded-[8px] [&_textarea]:mt-[8px] [&_textarea]:p-[14px] [&_textarea]:min-h-[150px] [&_button]:w-[100%]"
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
          <button
            disabled={busy}
            className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>
      ) : (
        <ProductPreview product={product} profile={store.profile} />
      )}
      {!editing && product.status === "ACTIVE" && (
        <ProductReviews
          key={product.id}
          productId={product.id}
          allowReview={false}
        />
      )}
    </main>
  );
}
