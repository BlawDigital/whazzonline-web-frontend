import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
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
      <main
        className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col"
        role="status"
      >
        <LoadingSkeleton label="Loading product editor" />
      </main>
    );
  if (loadError || !store)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-[20px] flex-col">
        <p role="alert">{loadError}</p>
        <button onClick={reload}>Try again</button>
        <Link to="/seller/setup">Set up store</Link>
      </main>
    );
  if (!store.profile.setupCompleted)
    return <Navigate to="/seller/setup" replace />;
  if (published)
    return (
      <main className="product-success [min-height:calc(100vh_-_80px)] flex items-center justify-center flex-col text-center [padding:40px_20px] [&_h1]:text-[32px] [&_h1]:font-medium [&_h1]:tracking-[-1px] [&_h1]:mt-[50px] [&_p]:text-[19px] [&_p]:[color:#818181] [&_p]:[margin:10px_0_40px] [&_p]:leading-[1.6] [&_>_.seller-button]:w-[440px] [&_>_.seller-button]:max-w-[100%] [&_>_.seller-button]:text-[16px] [&_>_.seller-button]:min-h-[54px] max-[800px]:[&_h1]:text-[27px] max-[800px]:[&_p]:text-[15px] max-[800px]:[&_p_br]:hidden">
        <div
          className="success-boxes flex flex-col gap-[70px] items-center [&_span:first-child]:text-[60px] [&_span:last-child]:text-[100px]"
          aria-hidden="true"
        >
          <span>📦</span>
          <span>📦</span>
        </div>
        <h1>Your product is live.</h1>
        <p>
          {published.name} is now visible on your store and ready to be
          <br />
          discovered by buyers across the marketplace.
        </p>
        <Link
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          to="/seller/shop"
        >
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
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] product-editor pt-[30px] pb-[50px]">
      {preview ? (
        <>
          <button
            className="preview-back flex items-center gap-[10px] text-[12px] mb-[20px]"
            onClick={() => setPreview(false)}
          >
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
          <div className="product-form-grid grid [grid-template-columns:1fr_1fr] gap-[7.3%] max-[800px]:grid-cols-[1fr] max-[800px]:gap-[25px]">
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
        <p
          className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
          role="alert"
        >
          {error}
        </p>
      )}
      <div className="product-editor-actions flex justify-center gap-[13px] mt-[50px] [&_.seller-button]:min-w-[180px] max-[800px]:mt-[28px] max-[800px]:[&_.seller-button]:min-w-0 max-[800px]:[&_.seller-button]:[flex:1]">
        {!preview && (
          <button
            className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] subtle"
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
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          disabled={busy}
          onClick={() => void publish()}
        >
          {busy ? "Publishing…" : "Publish Product"}
        </button>
      </div>
    </main>
  );
}
