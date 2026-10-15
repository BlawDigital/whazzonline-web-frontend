import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../../features/onboarding/components/layout/AppFooter";
import { MerchantFeed } from "../../features/merchants/MerchantContent";
import { sellerRequest } from "../../features/seller/api/sellerApi";
import { useAppSelector } from "../../app/hooks";
import { useMarketplaceCatalog } from "../../hooks/useMarketplaceCatalog";
import { StoreProductCard } from "../VendorDetails/components/StoreProductCard";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { isSeller } from "../../features/seller/api/sellerApi";
type Offer = {
  id: string;
  name?: string;
  type: string;
  endsAt: string;
  discountType?: string | null;
  discountValue?: number | null;
  bundlePrice?: number | null;
  deliveryType?: string | null;
  deliveryFee?: number | null;
  minimumOrderValue?: number | null;
  applicableLocations: string[];
  vendorProfile: {
    userId: string;
    storeName: string;
  };
  products: {
    product: {
      id: string;
      name: string;
      status: string;
    };
  }[];
};
const money = (value: number) => `₦${value.toLocaleString()}`;
function offerDetails(offer: Offer) {
  if (offer.type === "DELIVERY")
    return offer.deliveryType === "FREE"
      ? "Free delivery"
      : `Delivery: ${money(offer.deliveryFee || 0)}`;
  if (offer.type === "BUNDLE_DEAL")
    return `Bundle price: ${money(offer.bundlePrice || 0)}`;
  if (offer.discountValue == null) return "";
  return offer.discountType === "PERCENTAGE"
    ? `${offer.discountValue}% off`
    : offer.discountType === "FIXED_PRICE"
      ? `Price: ${money(offer.discountValue)}`
      : `${money(offer.discountValue)} off`;
}
export default function ProductsPage() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  const token = useAppSelector((state) => state.auth.accessToken) || "";
  const { data: currentUser } = useGetCurrentUserQuery(undefined, {
    skip: !token,
  });
  const { products, loading, error: catalogError } = useMarketplaceCatalog();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<string[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    const abort = new AbortController();
    if (token)
      Promise.all([
        sellerRequest<{
          merchantIds: string[];
        }>("/merchants/contacts", token, "GET", undefined, abort.signal),
        sellerRequest<Offer[]>(
          "/merchants/offers",
          token,
          "GET",
          undefined,
          abort.signal,
        ),
      ])
        .then(([saved, data]) => {
          setContacts(saved.merchantIds);
          setOffers(data);
        })
        .catch((cause) => {
          if (!abort.signal.aborted) setError(cause.message);
        });
    return () => abort.abort();
  }, [token]);
  const regular = products.filter(
    (product) =>
      contacts.includes(product.vendorId) &&
      product.originalPrice &&
      product.offerEndsAt &&
      Date.parse(product.offerEndsAt) > now,
  );
  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader />
      <main className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8">
        <h1 className="text-3xl font-semibold">Offers</h1>
        {isSeller(currentUser?.user ?? currentUser) && (
          <Link
            className="mt-3 inline-block text-green-700"
            to="/seller/offers"
          >
            Manage your offers →
          </Link>
        )}
        <p className="mt-3 text-gray-600">
          Save a merchant’s contact from their profile to receive regular
          offers.
        </p>
        {!token && (
          <Link to="/auth/login" className="mt-4 block text-green-700">
            Sign in to see your offers
          </Link>
        )}
        {(error || catalogError) && (
          <p role="alert" className="mt-4 text-red-700">
            {error || catalogError}
          </p>
        )}
        {loading && (
          <p role="status" className="mt-4">
            <LoadingSkeleton label="Loading offers" />
          </p>
        )}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {offers.map((offer) => (
            <article className="rounded-xl border border-gray-200 bg-white p-5" key={offer.id}>
              <h2 className="font-semibold">
                {offer.name || offer.type.replaceAll("_", " ")}
              </h2>
              <p className="mt-2 font-medium">{offerDetails(offer)}</p>
              {!!offer.minimumOrderValue && (
                <p className="text-sm text-gray-600">
                  Minimum order: {money(offer.minimumOrderValue)}
                </p>
              )}
              {!!offer.applicableLocations?.length && (
                <p className="text-sm text-gray-600">
                  Available in {offer.applicableLocations.join(", ")}
                </p>
              )}
              <Link
                className="text-green-700"
                to={`/vendors/${offer.vendorProfile.userId}`}
              >
                {offer.vendorProfile.storeName}
              </Link>
              <p className="mt-2 text-sm text-gray-500">
                Ends {new Date(offer.endsAt).toLocaleString()}
              </p>
              {offer.products
                .filter((item) => item.product.status === "ACTIVE")
                .map((item) => (
                  <Link
                    key={item.product.id}
                    className="mt-3 block text-green-700"
                    to={`/vendors/${offer.vendorProfile.userId}/products/${item.product.id}`}
                  >
                    {item.product.name} →
                  </Link>
                ))}
            </article>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {regular.map((product) => (
            <StoreProductCard
              key={product.id}
              product={product}
              onClick={() =>
                navigate(`/vendors/${product.vendorId}/products/${product.id}`)
              }
            />
          ))}
        </div>
        {token && !loading && !error && !regular.length && !offers.length && (
          <p className="my-8 text-gray-500">
            No active offers from your saved merchants yet.
          </p>
        )}
        <MerchantFeed kind="SCROLL" title="SCROLL FOR MORE" />
      </main>
      <AppFooter />
    </div>
  );
}
