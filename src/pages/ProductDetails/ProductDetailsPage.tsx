import { ProductReviews } from "../../features/merchants/ProductReviews";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AppHeader from "../../components/layout/AppHeader";
import { useCart } from "../../context/CartContext";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { CommerceBreadcrumb } from "../../shared/components/CommerceBreadcrumb";
import { useMarketplaceCatalog } from "../../hooks/useMarketplaceCatalog";
import { ProductDescription } from "./components/ProductDescription";
import { ProductMediaGallery } from "./components/ProductMediaGallery";
import { ProductPurchasePanel } from "./components/ProductPurchasePanel";
import { RecommendedProducts } from "./components/RecommendedProducts";
import type { Product, Vendor } from "../../types/vendor";
import { variantValues } from "../../shared/products/productOptions";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";

export default function ProductDetailsPage() {
  const { products, vendors, loading, error } = useMarketplaceCatalog();
  const navigate = useNavigate();
  const { productId, vendorId } = useParams();
  const product = products.find(
    (item) => item.id === productId && item.vendorId === vendorId,
  );
  const vendor = vendors.find((item) => item.id === vendorId);

  const recommendations = useMemo(() => {
    const fromVendor = products.filter(
      (item) => item.vendorId === vendorId && item.id !== productId,
    );
    const remaining = products.filter(
      (item) => item.vendorId !== vendorId && item.id !== productId,
    );
    return [...fromVendor, ...remaining].slice(0, 8);
  }, [productId, products, vendorId]);

  if (loading)
    return (
      <>
        <AppHeader />
        <main className="mx-auto max-w-340 px-5 py-10">
          <LoadingSkeleton variant="details" label="Loading product" />
        </main>
        <AppFooter />
      </>
    );
  if (error || !product || !vendor) {
    return (
      <div className="min-h-screen bg-white">
        <AppHeader />
        <main className="grid min-h-[70vh] place-items-center px-5 text-center">
          <div>
            <h1 className="text-xl font-semibold text-gray-950">
              {error || "Product not found"}
            </h1>
            <button
              className="mt-4 text-sm font-medium text-[#27AE60]"
              onClick={() => navigate("/vendors")}
              type="button"
            >
              Browse vendors
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <AppHeader />

      <main className="mx-auto w-full max-w-340 px-4 pb-24 pt-7 sm:px-6 lg:px-8">
        <CommerceBreadcrumb
          items={[
            { label: "Home", to: "/vendors" },
            { label: "All", to: "/vendors" },
            { label: vendor.name, to: `/vendors/${vendor.id}` },
            { label: product.name },
          ]}
        />

        <section className="mt-8 grid gap-9 lg:grid-cols-[1.08fr_0.92fr] lg:gap-20 xl:gap-24">
          <ProductShopping key={product.id} product={product} vendor={vendor} />
        </section>

        <ProductDescription product={product} />
        <ProductReviews key={product.id} productId={product.id} />

        <RecommendedProducts
          onSelect={(nextProduct) => {
            navigate(
              `/vendors/${nextProduct.vendorId}/products/${nextProduct.id}`,
            );
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          products={recommendations}
        />
      </main>

      <AppFooter />
    </div>
  );
}

function ProductShopping({
  product,
  vendor,
}: {
  product: Product;
  vendor: Vendor;
}) {
  const initial = Math.max(
    0,
    product.variants?.findIndex((v) => v.quantity > 0) ?? 0,
  );
  const [selected, setSelected] = useState(initial);
  const [image, setImage] = useState(
    product.variants?.[initial]?.imageIndexes?.[0] ?? 0,
  );
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const navigate = useNavigate();
  return (
    <>
      <ProductMediaGallery
        product={product}
        selectedImage={image}
        onSelect={setImage}
      />
      <ProductPurchasePanel
        product={product}
        vendor={vendor}
        quantity={quantity}
        selectedVariant={selected}
        onSelectVariant={(index) => {
          setSelected(index);
          setQuantity(1);
          setImage(product.variants?.[index]?.imageIndexes?.[0] ?? 0);
        }}
        onAdd={() => {
          const variant = product.variants?.[selected];
          addToCart(
            {
              ...product,
              image:
                product.imageUris?.[variant?.imageIndexes?.[0] ?? 0] ??
                product.image,
              selectedVariants: variant ? variantValues(variant) : undefined,
            },
            quantity,
          );
        }}
        onDecrease={() => setQuantity(Math.max(1, quantity - 1))}
        onIncrease={() => setQuantity(quantity + 1)}
        onMessageSeller={() =>
          navigate(`/chat/vendor/${vendor.id}?productId=${product.id}`)
        }
        onVisitStore={() => navigate(`/vendors/${vendor.id}`)}
      />
    </>
  );
}
