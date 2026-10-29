import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useMarketplaceCatalog } from "../../../hooks/useMarketplaceCatalog";
import { ProductBasicsFields } from "../components/products/ProductBasicsFields";
import { ProductPricingFields } from "../components/products/ProductPricingFields";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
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
  const location = useLocation();

  const incomingImages = (
    location.state as { images?: File[] } | null
  )?.images;
  const [draft, setDraft] = useState<ProductDraft>(() => ({
    ...emptyDraft,
    images: incomingImages ?? [],
  }));
  const [preview, setPreview] = useState(false);
  const [published, setPublished] = useState<SellerProduct | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [urls, setUrls] = useState<string[]>([]);
  const [formStep, setFormStep] = useState<1 | 2>(1);

  const navigate = useNavigate();
  const saveAndPostLater = async () => {
    setBusy(true);
    setError("");

    try {
      const formData = productFormData(draft);
      formData.set("status", "DRAFT");

      await sellerRequest<SellerProduct>(
        `/vendors/${user.id}/products`,
        token,
        "POST",
        formData,
      );

      navigate("/seller/shop");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to save your product draft.",
      );
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const imageUrls = draft.images.map((file) =>
      URL.createObjectURL(file),
    );

    setUrls(imageUrls);

    return () => {
      imageUrls.forEach((url) => URL.revokeObjectURL(url));
    };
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
  ) => {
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
          {published.name} is now available in your store for buyers to discover.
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
            type="button"
            className="preview-back flex items-center gap-[10px] text-[12px] mb-[20px]"
            onClick={() => setPreview(false)}
          >
            <ArrowLeft size={18} />
            Back to editing
          </button>

          <ProductPreview
            product={previewProduct}
            profile={store.profile}
          />

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              className="seller-button bg-[#22b162] text-white px-8 py-3 rounded-lg hover:bg-[#199653] transition-colors disabled:opacity-50"
              disabled={busy}
              onClick={() => void publish()}
            >
              {busy ? "Publishing…" : "Publish Product"}
            </button>
          </div>
        </>
      ) : (
        <form
          id="seller-product-form"
          onSubmit={(event) => {
            event.preventDefault();

            if (formStep === 1) {
              // Add basic-information-only validation here.
              setError("");
              setFormStep(2);
              window.scrollTo({ top: 0, behavior: "smooth" });
              return;
            }

            void publish();
          }}
          className="flex min-h-[calc(100vh-110px)] flex-col"
        >
          <div className="flex flex-1 flex-col">
            {formStep === 1 ? (
              <section className="w-full flex-1">
                <div className="mb-8">
                  <p className="text-sm text-gray-500">
                    Step 1 of 2
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold">
                    Basic Information
                  </h1>
                  <p className="mt-2 text-sm text-gray-500">
                    Add your product name, category, description and other details.
                  </p>
                </div>

                <ProductBasicsFields
                  draft={draft}
                  change={change}
                />
              </section>
            ) : (
              <section className="w-full flex-1">
                <div className="mb-8">
                  <p className="text-sm text-gray-500">
                    Step 2 of 2
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold">
                    Pricing & Inventory
                  </h1>
                  <p className="mt-2 text-sm text-gray-500">
                    Set your price, stock quantity, promotions and product images.
                  </p>
                </div>

                <ProductPricingFields
                  draft={draft}
                  change={change}
                  suggestion={suggestion}
                  urls={urls}
                  setError={setError}
                />
              </section>
            )}
          </div>

          <div className="mt-auto flex justify-between gap-3 border-t border-gray-200 pt-6">
            {formStep === 2 ? (
              <button
                type="button"
                className="seller-button subtle"
                disabled={busy}
                onClick={() => {
                  setFormStep(1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <ArrowLeft size={16} className="mr-2 inline" />
                Back
              </button>
            ) : (
              <Link
                to="/seller/shop"
                className="seller-button subtle inline-flex items-center justify-center text-red-500"
              >
                Cancel
              </Link>
            )}

            {formStep === 1 ? (
              <button
                type="submit"
                className="seller-button bg-[#22b162] text-white px-8 py-3 rounded-lg hover:bg-[#199653] transition-colors"
                disabled={busy}
              >
                Next
              </button>
            ) : (

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="seller-button bg-white text-[#22b162] border border-[#22b162] px-6 py-3 rounded-lg hover:bg-[#f0fff5] transition-colors disabled:opacity-50"
                  disabled={busy}
                  onClick={() => void saveAndPostLater()}
                >
                  {busy ? "Saving…" : "Save and post later"}
                </button>

                <button
                  type="button"
                  className="seller-button bg-[#22b162] text-white px-8 py-3 rounded-lg hover:bg-[#199653] transition-colors"
                  disabled={busy}
                  onClick={() => {
                    const issue = validateProduct(draft);
                    setError(issue ?? "");

                    if (!issue) {
                      setPreview(true);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                >
                  Preview Product
                </button>
              </div>

            )}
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

    </main>
  );
}
