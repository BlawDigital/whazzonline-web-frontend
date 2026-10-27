import { useEffect, useState } from "react";
import { useStorefront } from "../hooks/useStorefront";
import { sellerRequest } from "../api/sellerApi";
import { CreateOfferForm } from "../components/products/CreateOfferForm";
import { OffersHub } from "../../offers/OffersHub";
import type { Offer } from "../../offers/offerModels";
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
  const [pending, setPending] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<Offer>();
  useEffect(() => {
    const abort = new AbortController();
    sellerRequest<Offer[]>(
      `/vendors/${user.id}/offers`,
      token,
      "GET",
      undefined,
      abort.signal,
    )
      .then((data) => {
        setOffers(data);
        setError("");
      })
      .catch((cause) => {
        if (!abort.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setPending(false);
      });
    return () => abort.abort();
  }, [user.id, token, revision]);
  function saved() {
    setCreating(false);
    setDraft(undefined);
    setPending(true);
    setRevision((n) => n + 1);
    reload();
    window.scrollTo({ top: 0 });
  }
  return (
    <main className="mx-auto min-h-[65vh] w-[88.4%] max-w-[1440px] pb-12 pt-7 text-[#202020] sm:pb-14">
      {(error || storeError) && (
        <p role="alert" className="mb-6 text-sm text-red-700">
          {error || storeError}{" "}
          <button
            className="underline"
            onClick={() => {
              setPending(true);
              setRevision((n) => n + 1);
              reload();
            }}
          >
            Retry
          </button>
        </p>
      )}
      {creating && store ? (
        <CreateOfferForm
          key={draft?.id || "new"}
          products={store.products}
          profile={store.profile}
          userId={user.id}
          token={token}
          initialOffer={draft}
          onRefresh={reload}
          onSaved={saved}
          onCancel={() => {
            setCreating(false);
            setDraft(undefined);
          }}
        />
      ) : (
        <OffersHub
          token={token}
          ownOffers={offers.map((o) => ({
            ...o,
            vendorProfile: store?.profile,
          }))}
          loading={loading || pending}
          onCreate={() => {
            setDraft(undefined);
            setCreating(true);
          }}
          onDraft={(offer) => {
            setDraft(offer);
            setCreating(true);
          }}
        />
      )}
    </main>
  );
}
