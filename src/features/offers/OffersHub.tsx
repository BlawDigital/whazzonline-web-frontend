import { useEffect, useLayoutEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { sellerRequest } from "../seller/api/sellerApi";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import {
  normalizeOffer,
  offerLabels,
  offerStatus,
  type FeedOffer,
  type Offer,
  type OfferStatus,
} from "./offerModels";
import {
  EmptyOffers,
  OfferSearch,
  OfferStory,
  Pagination,
  primaryButton,
} from "./OfferShared";
import { OfferBanner, OfferProductPreview } from "./OfferPreview";
const statuses: [string, OfferStatus | "ALL"][] = [
  ["All", "ALL"],
  ["Active", "ACTIVE"],
  ["Ended", "ENDED"],
  ["Scheduled", "SCHEDULED"],
  ["Draft", "DRAFT"],
];
export function OffersHub({
  token,
  ownOffers,
  loading = false,
  onCreate,
  onDraft,
}: {
  token: string;
  ownOffers?: Offer[];
  loading?: boolean;
  onCreate?: () => void;
  onDraft?: (offer: Offer) => void;
}) {
  const [savedOffers, setSavedOffers] = useState<Offer[]>([]);
  const [explore, setExplore] = useState<Offer[]>([]);
  const [pending, setPending] = useState(!!token);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [status, setStatus] = useState<OfferStatus | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const [ownPage, setOwnPage] = useState(1);
  const [view, setView] = useState<Offer | null>(null);
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [view?.id]);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!token) return;
    const abort = new AbortController();
    Promise.allSettled([
      sellerRequest<FeedOffer[]>(
        "/merchants/offers",
        token,
        "GET",
        undefined,
        abort.signal,
      ),
      sellerRequest<FeedOffer[]>(
        "/merchants/offers/explore",
        token,
        "GET",
        undefined,
        abort.signal,
      ),
    ]).then((results) => {
      if (abort.signal.aborted) return;
      const [saved, discovery] = results;
      setSavedOffers(
        saved.status === "fulfilled" ? saved.value.map(normalizeOffer) : [],
      );
      setExplore(
        discovery.status === "fulfilled"
          ? discovery.value.map(normalizeOffer)
          : [],
      );
      setError(
        saved.status === "rejected" || discovery.status === "rejected"
          ? "Some offers could not be loaded. Please try again."
          : "",
      );
      setPending(false);
    });
    return () => abort.abort();
  }, [token, revision]);
  const matches = (o: Offer) =>
    `${o.name || ""} ${o.vendorProfile?.storeName || ""} ${o.products.map((p) => p.name).join(" ")}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()) &&
    (filter === "All" || offerLabels[o.type] === filter);
  const saved = savedOffers.filter(
    (o) => matches(o) && offerStatus(o, now) === "ACTIVE",
  );
  const mine = ownOffers?.filter(
    (o) => matches(o) && (status === "ALL" || offerStatus(o, now) === status),
  );
  const discovery = [
    ...new Map(
      explore
        .filter(
          (offer) => matches(offer) && offerStatus(offer, now) === "ACTIVE",
        )
        .map((offer) => [offer.id, offer]),
    ).values(),
  ];
  const pageCount = Math.ceil(saved.length / 4);
  const safePage = Math.max(1, Math.min(page, pageCount));
  const ownCount = Math.ceil((mine?.length || 0) / 4);
  const safeOwnPage = Math.max(1, Math.min(ownPage, ownCount));
  function changeSearch(v: string) {
    setSearch(v);
    setPage(1);
    setOwnPage(1);
  }
  function changeFilter(v: string) {
    setFilter(v);
    setPage(1);
    setOwnPage(1);
  }
  if (view)
    return (
      <div>
        <button
          className="mb-8 flex items-center gap-2 text-xl font-medium"
          onClick={() => setView(null)}
        >
          <ChevronLeft size={20} />
          Offers
        </button>
        <OfferBanner offer={view} />
        <div className="mt-9">
          <OfferProductPreview
            key={view.id}
            offer={view}
            manage={!!ownOffers?.some((o) => o.id === view.id)}
          />
        </div>
        {view.status === "DRAFT" && onDraft && (
          <button
            className={`${primaryButton} mx-auto mt-7 flex`}
            onClick={() => onDraft(view)}
          >
            Continue creating offer
          </button>
        )}
      </div>
    );
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-medium">Offers</h1>
        {ownOffers && ownOffers.length > 0 && onCreate && (
          <button
            className="rounded-full bg-[#22b162] px-5 py-2.5 text-xs text-white"
            onClick={onCreate}
          >
            Create an offer
          </button>
        )}
      </div>

      {ownOffers && (
        <nav
          aria-label="Offer status"
          className="mb-6 mt-7 flex max-w-full flex-nowrap gap-2 overflow-x-auto overflow-y-hidden whitespace-nowrap pb-2"
        >
          {statuses.map(([label, value]) => (
            <button
              key={value}
              aria-pressed={status === value}
              onClick={() => {
                setStatus(value);
                setOwnPage(1);
              }}
              className={`shrink-0 border-b-2 px-4 py-2 text-xs ${
                status === value
                  ? "border-[#22b162] text-[#22b162]"
                  : "border-transparent text-[#7b8390]"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      )}

      <div className={ownOffers ? "" : "mt-7"}>
        <OfferSearch
          search={search}
          onSearch={changeSearch}
          filter={filter}
          onFilter={changeFilter}
          filters={["All", ...Object.values(offerLabels)]}
        >
          <span className="ml-auto text-xs text-[#7b8390]">
            {saved.length + (mine?.length || 0)} items found
          </span>
        </OfferSearch>
      </div>
      {(pending || loading) && (
        <div className="my-7">
          <LoadingSkeleton label="Loading offers" />
        </div>
      )}
      {error && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {error}{" "}
          <button
            className="underline"
            onClick={() => {
              setPending(true);
              setRevision((n) => n + 1);
            }}
          >
            Retry
          </button>
        </p>
      )}
      {ownOffers && (
        <section className="mt-7">
          <h2 className="text-2xl font-semibold">My Offers</h2>
          {!loading &&
            (!mine?.length ? (
              <EmptyOffers
                onCreate={ownOffers.length === 0 ? onCreate : undefined}
              />
            ) : (
              <>
                <div className="mt-6 flex flex-col gap-5">
                  {mine
                    .slice((safeOwnPage - 1) * 4, safeOwnPage * 4)
                    .map((o) => (
                      <OfferStory
                        key={o.id}
                        offer={o}
                        now={now}
                        onClick={() =>
                          o.status === "DRAFT" && onDraft
                            ? onDraft(o)
                            : setView(o)
                        }
                      />
                    ))}
                </div>
                <Pagination
                  page={safeOwnPage}
                  count={ownCount}
                  onPage={setOwnPage}
                />
              </>
            ))}
        </section>
      )}
      <section className={ownOffers ? "mt-12" : "mt-9"}>
        <h2 className="text-xl font-semibold sm:text-2xl">
          For Merchants saved as contact
        </h2>
        <p className="mt-1 text-xs text-[#8d8d8d]">
          Check out other offers from your saved contacts
        </p>
        {!token ? (
          <p className="my-10 text-sm text-gray-500">
            <Link to="/auth/login" className="text-green-700 underline">
              Sign in
            </Link>{" "}
            to see offers from your saved merchants.
          </p>
        ) : !pending && !error && !saved.length ? (
          <p className="my-12 text-sm text-gray-500">
            {search || filter !== "All"
              ? "No saved merchant offers match your search."
              : "No active offers from your saved merchants yet."}{" "}
            <Link to="/vendors" className="text-green-700 underline">
              Explore merchants
            </Link>
          </p>
        ) : (
          <div className="mt-7 flex flex-col gap-6">
            {saved.slice((safePage - 1) * 4, safePage * 4).map((o) => (
              <OfferStory
                key={o.id}
                offer={o}
                now={now}
                onClick={() => setView(o)}
              />
            ))}
          </div>
        )}
        <Pagination page={safePage} count={pageCount} onPage={setPage} />
      </section>
      <section className="mt-16 sm:mt-20">
        <h2 className="text-xl font-semibold sm:text-2xl">
          Explore more offers
        </h2>
        <p className="mt-1 text-xs text-[#8d8d8d]">
          Discover more deals from merchants
        </p>
        <div className="mt-6 flex flex-col gap-6">
          {discovery.map((offer) => (
            <OfferStory
              key={offer.id}
              offer={offer}
              now={now}
              onClick={() => setView(offer)}
            />
          ))}
        </div>
        {!pending && !discovery.length && (
          <p className="py-7 text-sm text-gray-500">
            {token
              ? "No more active offers to explore right now."
              : "Sign in to explore merchant offers."}
          </p>
        )}
      </section>
    </div>
  );
}
