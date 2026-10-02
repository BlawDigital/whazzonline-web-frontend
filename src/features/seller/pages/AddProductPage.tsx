import { useEffect, useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { naira, sellerRequest, type SellerProduct } from "../api/sellerApi";
import { useStorefront } from "../hooks/useStorefront";
import { VENDOR_CATEGORIES, subCategoriesFor } from "../data/storeOptions";
import { ProductPreview } from "../components/products/ProductPreview";
import {
  productFormData,
  validateProduct,
  type ProductDraft,
} from "../utils/productDraft";
const emptyDraft: ProductDraft = {
  name: "",
  mainCategory: "",
  subCategory1: "",
  subCategory2: "",
  description: "",
  price: "",
  quantity: 3,
  promoEnabled: false,
  promoPrice: "",
  promoDuration: 24,
  specifications: [],
  variants: [],
  images: [],
};
export default function AddProductPage() {
  const {
    store,
    error: loadError,
    loading,
    user,
    token,
    reload,
  } = useStorefront();
  const [draft, setDraft] = useState<ProductDraft>(emptyDraft);
  const [preview, setPreview] = useState(false);
  const [published, setPublished] = useState<SellerProduct | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [urls, setUrls] = useState<string[]>([]);
  useEffect(() => {
    const next = draft.images.map((file) => URL.createObjectURL(file));
    setUrls(next);
    return () => next.forEach(URL.revokeObjectURL);
  }, [draft.images]);
  useEffect(() => {
    const prevent = (event: BeforeUnloadEvent) => {
      if (!published && (draft.name || draft.images.length)) {
        event.preventDefault();
      }
    };
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [draft.name, draft.images.length, published]);
  const change = <K extends keyof ProductDraft>(
    key: K,
    value: ProductDraft[K],
  ) => setDraft((old) => ({ ...old, [key]: value }));
  const publish = async () => {
    const issue = validateProduct(draft);
    if (issue) {
      setError(issue);
      setPreview(false);
      return;
    }
    setBusy(true);
    setError("");
    try {
      setPublished(
        await sellerRequest<SellerProduct>(
          `/vendors/${user.id}/products`,
          token,
          "POST",
          productFormData(draft),
        ),
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to publish your product.",
      );
    } finally {
      setBusy(false);
    }
  };
  if (loading)
    return (
      <main className="seller-loading" role="status">
        Loading product editor…
      </main>
    );
  if (loadError || !store)
    return (
      <main className="seller-loading">
        <p role="alert">{loadError}</p>
        <button onClick={reload}>Try again</button>
        <Link to="/seller/setup">Set up store</Link>
      </main>
    );
  if (!store.profile.setupCompleted)
    return <Navigate to="/seller/setup" replace />;
  if (published)
    return (
      <main className="product-success">
        <div className="success-boxes" aria-hidden="true">
          <span>📦</span>
          <span>📦</span>
        </div>
        <h1>Your product is live.</h1>
        <p>
          {published.name} is now visible on your store and ready to be
          <br />
          discovered by buyers across the marketplace.
        </p>
        <Link className="seller-button green" to="/seller/shop">
          Go Home
        </Link>
      </main>
    );
  const previewProduct: SellerProduct = {
    id: "",
    vendorProfileId: store.profile.id,
    name: draft.name,
    mainCategory: draft.mainCategory,
    category: draft.subCategory2 || draft.subCategory1,
    description: draft.description,
    unitPrice: Number(draft.price),
    promoPrice: draft.promoEnabled ? Number(draft.promoPrice) : undefined,
    quantity: draft.quantity,
    variants: draft.variants,
    specifications: Object.fromEntries(
      draft.specifications.map((item) => [item.name, item.value]),
    ),
    imageUrls: urls,
    status: "DRAFT",
    createdAt: new Date().toISOString(),
  };
  const similar = store.products.filter(
    (product) =>
      product.category === previewProduct.category &&
      product.status === "ACTIVE",
  );
  return (
    <main className="seller-container product-editor">
      {preview ? (
        <>
          <button className="preview-back" onClick={() => setPreview(false)}>
            <ArrowLeft size={18} /> Back to editing
          </button>
          <ProductPreview product={previewProduct} profile={store.profile} />
        </>
      ) : (
        <form
          id="seller-product-form"
          onSubmit={(event) => {
            event.preventDefault();
            void publish();
          }}
        >
          <div className="product-form-grid">
            <section className="product-form-card">
              <h1>Basic Information</h1>
              <label className="seller-field">
                Product main category
                <select
                  required
                  value={draft.mainCategory}
                  onChange={(event) =>
                    setDraft((old) => ({
                      ...old,
                      mainCategory: event.target.value,
                      subCategory1: "",
                      subCategory2: "",
                    }))
                  }
                >
                  <option value="">Select category</option>
                  {VENDOR_CATEGORIES.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
              <div className="product-category-row">
                <label className="seller-field">
                  Sub-category 1
                  <select
                    required
                    value={draft.subCategory1}
                    onChange={(event) =>
                      change("subCategory1", event.target.value)
                    }
                  >
                    <option value="">Select category</option>
                    {subCategoriesFor(draft.mainCategory).map((name) => (
                      <option key={name}>{name}</option>
                    ))}
                  </select>
                </label>
                <label className="seller-field">
                  Product Sub-category 2
                  <input
                    maxLength={120}
                    placeholder="Enter sub-category"
                    value={draft.subCategory2}
                    onChange={(event) =>
                      change("subCategory2", event.target.value)
                    }
                  />
                </label>
              </div>
              <label className="seller-field">
                Product name
                <input
                  required
                  maxLength={160}
                  placeholder="Jordan air sneakers"
                  value={draft.name}
                  onChange={(event) => change("name", event.target.value)}
                />
              </label>
              <label className="seller-field">
                Description
                <textarea
                  required
                  maxLength={3000}
                  placeholder="Write a detailed description of your product features, materials, and benefits…"
                  value={draft.description}
                  onChange={(event) =>
                    change("description", event.target.value)
                  }
                />
              </label>
              <h2 className="spec-title">Specification</h2>
              {draft.specifications.map((item, index) => (
                <div className="spec-row" key={index}>
                  <input
                    required
                    maxLength={80}
                    aria-label={`Specification ${index + 1} name`}
                    placeholder="Name, e.g. Style"
                    value={item.name}
                    onChange={(event) =>
                      change(
                        "specifications",
                        draft.specifications.map((spec, i) =>
                          i === index
                            ? { ...spec, name: event.target.value }
                            : spec,
                        ),
                      )
                    }
                  />
                  <input
                    required
                    maxLength={1000}
                    aria-label={`Specification ${index + 1} value`}
                    placeholder="Details"
                    value={item.value}
                    onChange={(event) =>
                      change(
                        "specifications",
                        draft.specifications.map((spec, i) =>
                          i === index
                            ? { ...spec, value: event.target.value }
                            : spec,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    aria-label="Remove specification"
                    onClick={() =>
                      change(
                        "specifications",
                        draft.specifications.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              <div className="spec-add">
                <button
                  type="button"
                  onClick={() =>
                    change("specifications", [
                      ...draft.specifications,
                      { name: "", value: "" },
                    ])
                  }
                >
                  <Plus size={12} /> Add Specification
                </button>
              </div>
            </section>
            <section className="product-form-card">
              <h2>Pricing &amp; Inventory</h2>
              <label className="seller-field">
                Actual Price per Unit
                <input
                  required
                  type="number"
                  min={1}
                  step={1}
                  placeholder="₦ 0.00"
                  value={draft.price}
                  onChange={(event) => change("price", event.target.value)}
                />
              </label>
              {similar.length > 0 && (
                <aside className="price-suggestion">
                  <strong>Price suggestion</strong>
                  <p>
                    Similar products in your store have an average price of{" "}
                    <span>
                      {naira(
                        Math.round(
                          similar.reduce(
                            (sum, product) => sum + product.unitPrice,
                            0,
                          ) / similar.length,
                        ),
                      )}
                    </span>
                  </p>
                </aside>
              )}
              <label className="seller-field">
                Promo Price (Optional)
                <div className="promo-row">
                  <input
                    disabled={!draft.promoEnabled}
                    required={draft.promoEnabled}
                    type="number"
                    min={1}
                    step={1}
                    placeholder="₦ 0.00"
                    value={draft.promoPrice}
                    onChange={(event) =>
                      change("promoPrice", event.target.value)
                    }
                  />
                  <input
                    aria-label="Enable promo price"
                    role="switch"
                    aria-checked={draft.promoEnabled}
                    type="checkbox"
                    checked={draft.promoEnabled}
                    onChange={(event) =>
                      change("promoEnabled", event.target.checked)
                    }
                  />
                </div>
              </label>
              {draft.promoEnabled && (
                <label className="seller-field">
                  Promo duration
                  <select
                    value={draft.promoDuration}
                    onChange={(event) =>
                      change(
                        "promoDuration",
                        Number(event.target.value) as 24 | 72,
                      )
                    }
                  >
                    <option value={24}>24 hours</option>
                    <option value={72}>72 hours</option>
                  </select>
                </label>
              )}
              <label className="seller-field">
                Initial Quantity
                <div className="quantity-control">
                  <button
                    type="button"
                    aria-label="Decrease initial quantity"
                    disabled={draft.quantity === 0}
                    onClick={() => change("quantity", draft.quantity - 1)}
                  >
                    −
                  </button>
                  <input
                    aria-label="Initial quantity"
                    type="number"
                    min={0}
                    step={1}
                    required
                    value={draft.quantity}
                    onChange={(event) =>
                      change("quantity", Number(event.target.value))
                    }
                  />
                  <button
                    type="button"
                    aria-label="Increase initial quantity"
                    onClick={() => change("quantity", draft.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </label>
              <h2 className="variant-title">Product Variants</h2>
              {draft.variants.map((item, index) => (
                <div className="variant-row" key={index}>
                  <label>
                    Type
                    <input
                      maxLength={80}
                      required
                      placeholder="XL – White"
                      value={item.type ?? ""}
                      onChange={(event) =>
                        change(
                          "variants",
                          draft.variants.map((v, i) =>
                            i === index
                              ? { ...v, type: event.target.value }
                              : v,
                          ),
                        )
                      }
                    />
                  </label>
                  <label>
                    Color
                    <input
                      maxLength={80}
                      placeholder="White"
                      value={item.color ?? ""}
                      onChange={(event) =>
                        change(
                          "variants",
                          draft.variants.map((v, i) =>
                            i === index
                              ? { ...v, color: event.target.value }
                              : v,
                          ),
                        )
                      }
                    />
                  </label>
                  <label>
                    Size
                    <input
                      maxLength={80}
                      placeholder="XL"
                      value={item.size ?? ""}
                      onChange={(event) =>
                        change(
                          "variants",
                          draft.variants.map((v, i) =>
                            i === index
                              ? { ...v, size: event.target.value }
                              : v,
                          ),
                        )
                      }
                    />
                  </label>
                  <label>
                    Qty
                    <input
                      required
                      type="number"
                      min={0}
                      step={1}
                      value={item.quantity}
                      onChange={(event) =>
                        change(
                          "variants",
                          draft.variants.map((v, i) =>
                            i === index
                              ? { ...v, quantity: Number(event.target.value) }
                              : v,
                          ),
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    aria-label={`Remove variant ${index + 1}`}
                    onClick={() =>
                      change(
                        "variants",
                        draft.variants.filter((_, i) => i !== index),
                      )
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              <button
                className="variant-add"
                type="button"
                onClick={() =>
                  change("variants", [
                    ...draft.variants,
                    { type: "", color: "", size: "", quantity: 0 },
                  ])
                }
              >
                <Plus size={16} /> Add variant
              </button>
              <label className="seller-field">Product Gallery</label>
              <div className="product-gallery">
                {urls.map((src, index) => (
                  <div key={src}>
                    <img src={src} alt={`Product image ${index + 1}`} />
                    <button
                      type="button"
                      aria-label={`Remove image ${index + 1}`}
                      onClick={() =>
                        change(
                          "images",
                          draft.images.filter((_, i) => i !== index),
                        )
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
                {draft.images.length < 5 && (
                  <label className="gallery-add">
                    <Plus size={30} />
                    <span>Add Image</span>
                    <input
                      type="file"
                      aria-label="Add product images"
                      multiple
                      accept="image/png,image/jpeg,image/webp"
                      onChange={(event) => {
                        const files = Array.from(event.target.files ?? []);
                        if (draft.images.length + files.length > 5) {
                          setError("Add up to five images.");
                          return;
                        }
                        if (
                          files.some(
                            (file) =>
                              ![
                                "image/png",
                                "image/jpeg",
                                "image/webp",
                              ].includes(file.type) ||
                              file.size > 5 * 1024 * 1024,
                          )
                        ) {
                          setError(
                            "Choose PNG, JPEG, or WebP images up to 5MB each.",
                          );
                          return;
                        }
                        setError("");
                        change("images", [...draft.images, ...files]);
                        event.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </section>
          </div>
        </form>
      )}
      {error && (
        <p className="seller-error" role="alert">
          {error}
        </p>
      )}
      <div className="product-editor-actions">
        {!preview && (
          <button
            className="seller-button subtle"
            disabled={busy}
            onClick={() => {
              const issue = validateProduct(draft);
              setError(issue ?? "");
              if (!issue) {
                setPreview(true);
                window.scrollTo(0, 0);
              }
            }}
          >
            Preview Product
          </button>
        )}
        <button
          className="seller-button green"
          disabled={busy}
          onClick={() => void publish()}
        >
          {busy ? "Publishing…" : "Publish Product"}
        </button>
      </div>
    </main>
  );
}
