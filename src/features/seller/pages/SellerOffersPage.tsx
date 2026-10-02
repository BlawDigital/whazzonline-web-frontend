import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStorefront } from "../hooks/useStorefront";
import { sellerRequest, priceOf, naira } from "../api/sellerApi";
import { CreateOfferForm } from "../components/products/CreateOfferForm";
type Offer = {
  id: string;
  name?: string;
  type: string;
  status: string;
  endsAt: string;
  products: { id: string; name: string }[];
};
export default function SellerOffersPage() {
  const {
    store,
    user,
    token,
    loading,
    error: storeError,
    reload,
  } = useStorefront();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [creating, setCreating] = useState(false);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    void sellerRequest<Offer[]>(
      `/vendors/${user.id}/offers`,
      token,
      "GET",
      undefined,
      controller.signal,
    )
      .then(setOffers)
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setPending(false);
      });
    return () => controller.abort();
  }, [user.id, token, revision]);
  return (
    <main className="seller-container seller-tab-content">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Offers</h1>
        <button
          className="seller-button green"
          onClick={() => setCreating(true)}
          disabled={!store}
        >
          Create offer
        </button>
      </div>
      {(loading || pending) && <p role="status">Loading offers…</p>}
      {(error || storeError) && (
        <p role="alert">
          {error || storeError}
          <button
            onClick={() => {
              setError("");
              setPending(true);
              setRevision((r) => r + 1);
              reload();
            }}
          >
            Retry
          </button>
        </p>
      )}
      {creating && store && (
        <CreateOfferForm
          products={store.products}
          userId={user.id}
          token={token}
          onCancel={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setRevision((r) => r + 1);
            reload();
          }}
        />
      )}
      {!creating &&
        store?.products
          .filter(
            (p) =>
              p.status === "ACTIVE" &&
              priceOf(p) < p.unitPrice &&
              !offers.some(
                (o) =>
                  o.status === "ACTIVE" &&
                  o.products.some((item) => item.id === p.id),
              ),
          )
          .map((p) => (
            <article key={p.id}>
              <h2>{p.name}</h2>
              <p>
                Product promotion · {naira(priceOf(p))} · Ends{" "}
                {p.promoEndsAt ? new Date(p.promoEndsAt).toLocaleString() : ""}
              </p>
              <Link
                className="seller-button outline"
                to={`/seller/products/${p.id}`}
              >
                Edit promotion
              </Link>
            </article>
          ))}
      {!pending &&
        !error &&
        !creating &&
        (offers.length ? (
          offers.map((offer) => (
            <article key={offer.id}>
              <h2>{offer.name || offer.type.replaceAll("_", " ")}</h2>
              <p>
                {offer.status} · Ends {new Date(offer.endsAt).toLocaleString()}
              </p>
              <div className="flex flex-wrap gap-3">
                {offer.products.map((p) => (
                  <Link
                    key={p.id}
                    to={`/seller/products/${p.id}`}
                    className="seller-button outline"
                  >
                    Manage {p.name}
                  </Link>
                ))}
              </div>
            </article>
          ))
        ) : (
          <p>No offers yet. Create an offer for your in-stock products.</p>
        ))}
    </main>
  );
}
