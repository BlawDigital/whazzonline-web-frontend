import { useMarketplaceCatalog } from "../../../hooks/useMarketplaceCatalog";
import { ProductBasicsFields } from "../components/products/ProductBasicsFields";
import { ProductPricingFields } from "../components/products/ProductPricingFields";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { sellerRequest, type SellerProduct } from "../api/sellerApi";
import { useStorefront } from "../hooks/useStorefront";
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
  const catalog = useMarketplaceCatalog();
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
  useEffect(() => () => urls.forEach(URL.revokeObjectURL), [urls]);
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
  ) => {
    if (key === "images")
      setUrls((value as File[]).map((file) => URL.createObjectURL(file)));
    setDraft((old) => ({ ...old, [key]: value }));
  };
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
  const similar = catalog.products.filter(
    (product) =>
      product.vendorId !== user.id &&
      product.category.toLowerCase() === previewProduct.category.toLowerCase(),
  );
  const suggestion =
    similar.length >= 3
      ? {
          count: similar.length,
          average: Math.round(
            similar.reduce((sum, p) => sum + (p.originalPrice ?? p.price), 0) /
              similar.length,
          ),
        }
      : undefined;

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
            <ProductBasicsFields draft={draft} change={change} />
            <ProductPricingFields
              draft={draft}
              change={change}
              suggestion={suggestion}
              urls={urls}
              setError={setError}
            />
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
