import { ProductVariantsEditor } from "../components/products/ProductVariantsEditor";
import { assetUrl } from "../api/sellerApi";
import { ProductReviews } from "../../merchants/ProductReviews";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { EllipsisVertical } from "lucide-react";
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
  async function act(
    action: "save" | "delete" | "publish" | "unpublish" | "draft",
  ) {
    if (!product) return;
    setBusy(true);
    setError("");
    try {
      if (
        action === "publish" ||
        action === "unpublish" ||
        action === "draft"
      ) {
        await sellerRequest(
          `/vendors/${user.id}/products/bulk`,
          token,
          "PATCH",
          {
            action:
              action === "publish"
                ? "PUBLISH"
                : action === "unpublish"
                  ? "UNPUBLISH"
                  : "DRAFT",
            productIds: [product.id],
          },
        );
        reload();
      } else {
        await sellerRequest(
          `/vendors/${user.id}/products/${product.id}`,
          token,
          action === "save" ? "PATCH" : "DELETE",
          action === "save" ? form : undefined,
        );
        if (action === "delete") navigate("/seller/shop");
        else {
          setEditing(false);
          reload();
        }
      }
      if (action === "save") {
        setEditing(false);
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
      <div className="my-5 flex items-center justify-between gap-3">
        <span className="text-sm text-gray-500">
          {product.status === "ACTIVE"
            ? "Published product"
            : product.status === "ARCHIVED"
              ? "Unpublished product"
              : "Draft product"}
        </span>
        <details
          className="relative"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary
            aria-label="Product actions"
            className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50 [&::-webkit-details-marker]:hidden"
          >
            <EllipsisVertical size={20} />
          </summary>
          <div
            className="absolute right-0 top-12 z-30 grid w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-xl [&_button]:rounded-lg [&_button]:px-3 [&_button]:py-3 [&_button]:text-left [&_button]:text-sm [&_button:hover]:bg-gray-50 [&_button:disabled]:opacity-50"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("button"))
                event.currentTarget.closest("details")?.removeAttribute("open");
            }}
          >
            <button
              type="button"
              disabled={busy}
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
            {product.status !== "ACTIVE" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void act("publish")}
              >
                Publish product
              </button>
            )}
            {product.status !== "DRAFT" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void act("draft")}
              >
                Save as draft
              </button>
            )}
            {product.status !== "ARCHIVED" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void act("unpublish")}
              >
                Unpublish product
              </button>
            )}
            <button
              type="button"
              className="text-red-700"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Delete ${product.name} from your store?`))
                  void act("delete");
              }}
            >
              Delete product
            </button>
          </div>
        </details>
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
          className="product-edit-form max-w-[640px] [margin:30px_auto] [border:1px_solid_#eee] rounded-[24px] p-[30px] [&_label]:block [&_label]:text-[13px] [&_label]:mb-[20px] [&_input]:block [&_input]:w-[100%] [&_input]:[background:#f5f5f5] [&_input]:rounded-[8px] [&_input]:mt-[8px] [&_input]:p-[14px] [&_textarea]:block [&_textarea]:w-[100%] [&_textarea]:[background:#f5f5f5] [&_textarea]:rounded-[8px] [&_textarea]:mt-[8px] [&_textarea]:p-[14px] [&_textarea]:min-h-[150px]"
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
          <ProductVariantsEditor
            variants={form.variants}
            images={product.imageUrls.map((url) => assetUrl(url) ?? "")}
            onChange={(variants) => setForm({ ...form, variants })}
          />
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
        <ProductReviews key={product.id} productId={product.id} />
      )}
    </main>
  );
}
