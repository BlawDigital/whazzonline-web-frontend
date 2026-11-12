import { useEffect, useLayoutEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
import { OfferStoryViewer } from "./OfferStoryViewer";
import { StatusRing } from "../../shared/components/StatusRing";
import { StatusThumbnail } from "../../shared/media/StatusThumbnail";
import { useStatusViews } from "../../shared/media/statusViews";
import { offerMediaUrls } from "./offerModels";
import { MediaImage } from "../../shared/media/MediaImage";
const statuses: [string, OfferStatus | "ALL"][] = [
  ["All", "ALL"],
  ["Active", "ACTIVE"],
  ["Ended", "ENDED"],
  ["Scheduled", "SCHEDULED"],
  ["Draft", "DRAFT"],
];
type OffersHubProps = {
  token: string;
  ownOffers?: Offer[];
  loading?: boolean;
  onCreate?: () => void;
  onDraft?: (offer: Offer) => void;
};
export function OffersHub(props: OffersHubProps) {
  const [params] = useSearchParams();
  return (
    <OffersHubContent key={params.get("offer") || "overview"} {...props} />
  );
}
function OffersHubContent({
  token,
  ownOffers,
  loading = false,
  onCreate,
  onDraft,
}: OffersHubProps) {
  const [searchParams] = useSearchParams();
  const { isViewed } = useStatusViews("offer");
  const [dismissedOffer, setDismissedOffer] = useState("");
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
  const [selectedGroup, setViewOffers] = useState<Offer[]>([]);
  const [selectedView, setView] = useState<Offer | null>(null);
  const [showProduct, setShowProduct] = useState(false);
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
  const requestedOffer = searchParams.get("offer") || "";
  const ownIds = new Set(ownOffers?.map((offer) => offer.id));
  const visibleOffer = (offer: Offer) =>
    ownIds.has(offer.id)
      ? status === "ENDED"
        ? offerStatus(offer, now) === "ENDED"
        : offerStatus(offer, now) !== "ENDED"
      : offerStatus(offer, now) === "ACTIVE";
  const allOffers = [...(ownOffers ?? []), ...savedOffers, ...explore].filter(
    visibleOffer,
  );
  const deepOffer =
    requestedOffer !== dismissedOffer
      ? allOffers.find((offer) => offer.id === requestedOffer)
      : undefined;
  const candidate = selectedView ?? deepOffer ?? null;
  const rawGroup = selectedGroup.some((offer) => offer.id === candidate?.id)
    ? selectedGroup
    : candidate
      ? Array.from(
          new Map(
            allOffers
              .filter(
                (offer) =>
                  offer.vendorProfile?.userId ===
                  candidate.vendorProfile?.userId,
              )
              .map((offer) => [offer.id, offer]),
          ).values(),
        )
      : [];
  const viewOffers = rawGroup.filter(visibleOffer);
  const view =
    viewOffers.find((offer) => offer.id === candidate?.id) ??
    viewOffers[0] ??
    null;
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [view?.id]);
  const matches = (o: Offer) =>
    `${o.name || ""} ${o.vendorProfile?.storeName || ""} ${o.products.map((p) => p.name).join(" ")}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()) &&
    (filter === "All" || offerLabels[o.type] === filter);
  const saved = savedOffers.filter(
    (o) => matches(o) && offerStatus(o, now) === "ACTIVE",
  );
  const mine = ownOffers?.filter(
    (o) =>
      matches(o) &&
      (status === "ALL"
        ? offerStatus(o, now) !== "ENDED"
        : offerStatus(o, now) === status),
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
  const grouped = (offers: Offer[]) =>
    Array.from(
      offers
        .reduce((groups, offer) => {
          const key = offer.vendorProfile?.userId || "own";
          const group = groups.get(key) ?? [];
          group.push(offer);
          groups.set(key, group);
          return groups;
        }, new Map<string, Offer[]>())
        .values(),
    ).map((group) =>
      group.sort(
        (a, b) =>
          Date.parse(a.startsAt) - Date.parse(b.startsAt) ||
          a.id.localeCompare(b.id),
      ),
    );
  const savedGroups = grouped(saved),
    mineGroups = grouped(mine ?? []);
  const open = (offers: Offer[]) => {
    setViewOffers(offers);
    setView(offers[0]);
  };
  const pageCount = Math.ceil(savedGroups.length / 4);
  const safePage = Math.max(1, Math.min(page, pageCount));
  const ownCount = Math.ceil(mineGroups.length / 4);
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
  if (view && showProduct)
    return (
      <div>
        <button
          className="mb-8 flex items-center gap-2 text-xl font-medium"
          onClick={() => {
            setView(null);
            setShowProduct(false);
            setDismissedOffer(requestedOffer);
          }}
        >
          <ChevronLeft size={20} />
          Offers
        </button>
        <div
          className="mb-4 flex items-center justify-between gap-3"
          aria-label="Offer navigation"
        >
          <button
            aria-label="Previous offer"
            disabled={viewOffers.findIndex((item) => item.id === view.id) <= 0}
            onClick={() =>
              setView(
                viewOffers[
                  viewOffers.findIndex((item) => item.id === view.id) - 1
                ],
              )
            }
            className="rounded-full border p-2 disabled:opacity-30"
          >
            <ChevronLeft />
          </button>
          <span className="text-sm">
            Offer {viewOffers.findIndex((item) => item.id === view.id) + 1} of{" "}
            {viewOffers.length}
          </span>
          <button
            aria-label="Next offer"
            disabled={
              viewOffers.findIndex((item) => item.id === view.id) >=
              viewOffers.length - 1
            }
            onClick={() =>
              setView(
                viewOffers[
                  viewOffers.findIndex((item) => item.id === view.id) + 1
                ],
              )
            }
            className="rounded-full border p-2 disabled:opacity-30"
          >
            <ChevronRight />
          </button>
        </div>
        <div className="mb-5 flex gap-1">
          {viewOffers.map((item) => (
            <button
              key={item.id}
              aria-label={`View offer ${item.name || item.type}`}
              className={`h-1 flex-1 rounded ${item.id === view.id ? "bg-[#22b162]" : "bg-gray-200"}`}
              onClick={() => setView(item)}
            />
          ))}
        </div>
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
            {saved.length + discovery.length + (mine?.length || 0)} items found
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
                  {mineGroups
                    .slice((safeOwnPage - 1) * 4, safeOwnPage * 4)
                    .map((group) => (
                      <OfferStory
                        key={group[0].id}
                        offer={group[0]}
                        offers={group}
                        now={now}
                        onClick={() => open(group)}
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
          Saved Merchants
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
            {savedGroups
              .slice((safePage - 1) * 4, safePage * 4)
              .map((group) => (
                <OfferStory
                  key={group[0].id}
                  offer={group[0]}
                  offers={group}
                  now={now}
                  onClick={() => open(group)}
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
        <div className="mt-6 flex gap-5 overflow-x-auto pb-3">
          {grouped(discovery).map((group) => {
            const offer = group[group.length - 1];
            const segments = group.flatMap((item) =>
              offerMediaUrls(item).map((url, index) => ({
                id: `${item.id}:${index}`,
                url,
              })),
            );
            const thumbnail = segments.at(-1)?.url;
            return (
              <article
                key={offer.id}
                className="w-72 shrink-0 overflow-hidden rounded-2xl border border-gray-200 bg-[#f5f5f5] text-left transition hover:border-green-400"
              >
                <MediaImage
                  src={
                    offer.vendorProfile?.bannerUrl ||
                    offer.mediaUrls?.[0] ||
                    offer.products[0]?.imageUrls?.[0]
                  }
                  kind="product"
                  alt=""
                  className="h-24 w-full object-cover"
                />
                <div className="px-4 pb-4">
                  <StatusRing
                    count={segments.length}
                    viewed={segments.map((segment) => isViewed(segment.id))}
                    className="relative -mt-8 mb-2 size-16 bg-white"
                  >
                    <StatusThumbnail
                      src={thumbnail}
                      video={/\.(mp4|webm|mov)(?:\?|$)/i.test(thumbnail ?? "")}
                    />
                  </StatusRing>
                  {offer.vendorProfile?.userId ? (
                    <Link to={`/vendors/${offer.vendorProfile.userId}`} className="block truncate font-semibold text-[#1c1c1c] hover:text-green-700 hover:underline">
                      {offer.vendorProfile.storeName}
                    </Link>
                  ) : (
                    <p className="truncate font-semibold text-[#1c1c1c]">{offer.vendorProfile?.storeName}</p>
                  )}
                  <p className="mt-2 line-clamp-2 text-sm leading-5 text-gray-500">
                    {offer.vendorProfile?.description ||
                      offer.name ||
                      offerLabels[offer.type]}
                  </p>
                  <p className="mt-2 text-xs text-green-700">
                    {[
                      offer.vendorProfile?.category,
                      offer.vendorProfile?.city,
                      offer.vendorProfile?.state,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {typeof offer.vendorProfile?.trusteeCount === "number" && (
                    <p className="mt-2 text-xs text-[#008eff]">
                      {offer.vendorProfile.trusteeCount.toLocaleString()}{" "}
                      Trustees
                    </p>
                  )}
                  <button type="button" onClick={() => open(group)} className="mt-3 min-h-10 w-full rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#147a45] hover:bg-[#e8f5ee]">
                    View offer
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        {!pending && !discovery.length && (
          <p className="py-7 text-sm text-gray-500">
            {token
              ? "No more active offers to explore right now."
              : "Sign in to explore merchant offers."}
          </p>
        )}
      </section>
      {view && (
        <OfferStoryViewer
          includeInactive={viewOffers.every((offer) => ownIds.has(offer.id))}
          offers={viewOffers}
          selectedId={view.id}
          onClose={() => {
            setView(null);
            setDismissedOffer(requestedOffer);
          }}
          onShop={(offer) => {
            setView(offer);
            setShowProduct(true);
          }}
        />
      )}
    </div>
  );
}
