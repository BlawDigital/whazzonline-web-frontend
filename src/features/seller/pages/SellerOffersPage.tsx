import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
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
  products: {
    id: string;
    name: string;
  }[];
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
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] seller-tab-content min-h-[400px] [padding:25px_0] leading-[1.8] [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:mb-[15px] [&_article]:[border-bottom:1px_solid_#eee] [&_article]:[padding:15px_0]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Offers</h1>
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
          onClick={() => setCreating(true)}
          disabled={!store}
        >
          Create offer
        </button>
      </div>
      {(loading || pending) && <LoadingSkeleton label="Loading offers" />}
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
                className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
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
                    className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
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
