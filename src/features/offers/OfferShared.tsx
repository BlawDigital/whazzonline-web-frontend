import { StatusRing } from "../../shared/components/StatusRing";
import { StatusThumbnail } from "../../shared/media/StatusThumbnail";
import { useStatusViews } from "../../shared/media/statusViews";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  Package,
  Search,
  SlidersHorizontal,
  Tag,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { naira } from "../seller/api/sellerApi";
import {
  offerLabels,
  offerMediaUrls,
  representativeOffer,
  offerTime,
  type Offer,
  type OfferType,
} from "./offerModels";
export const primaryButton =
  "inline-flex min-h-12 w-full max-w-[290px] items-center justify-center rounded-full bg-[#22b162] px-7 py-3 text-sm text-white transition hover:bg-[#199a53] disabled:cursor-wait disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-600";
export const fieldClass =
  "mt-2 min-h-11 w-full rounded-lg border border-transparent bg-[#f7f7f7] px-4 py-3 text-sm placeholder:text-[#b5b5b5] focus:border-green-500 focus:outline-none";
export const panelClass =
  "mx-auto w-full max-w-[600px] rounded-[20px] border border-[#ededed] bg-white p-5 sm:p-7";
export function OfferIcon({
  type,
  small = false,
}: {
  type: OfferType;
  small?: boolean;
}) {
  const Icon = {
    PRICE_DISCOUNT: Tag,
    BUNDLE_DEAL: Package,
    DELIVERY: Truck,
    FLASH_SALE: Zap,
  }[type];
  const color = {
    PRICE_DISCOUNT: "bg-blue-50 text-[#168afa]",
    BUNDLE_DEAL: "bg-orange-50 text-[#ff572c]",
    DELIVERY: "bg-green-50 text-[#22b162]",
    FLASH_SALE: "bg-purple-50 text-[#ba22ff]",
  }[type];
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-xl ${small ? "h-5 w-5" : "h-11 w-11"} ${color}`}
    >
      <Icon size={small ? 11 : 24} aria-hidden="true" />
    </span>
  );
}
export function OfferModal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby={id}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[420px] max-w-[calc(100vw-32px)] overflow-auto rounded-2xl border-0 bg-white p-8 text-[#202020] shadow-xl backdrop:bg-black/45"
    >
      <button
        autoFocus
        type="button"
        onClick={onClose}
        aria-label="Close dialog"
        className="absolute right-5 top-5 rounded p-1 text-gray-600"
      >
        <X size={20} />
      </button>
      <h2 id={id} className="sr-only">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
export function RadioRow({
  name,
  value,
  checked,
  onChange,
  children,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-[13px] ${checked ? "border-transparent bg-[#f7f7f7]" : "border-[#f1f1f1] bg-white"}`}
    >
      <input
        className="h-3.5 w-3.5 shrink-0 accent-[#22b162]"
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
      />
      {children}
    </label>
  );
}
export function OfferSearch({
  search,
  onSearch,
  filter,
  onFilter,
  filters,
  children,
}: {
  search: string;
  onSearch: (v: string) => void;
  filter: string;
  onFilter: (v: string) => void;
  filters: string[];
  children?: ReactNode;
}) {
  const [pendingFilter, setPendingFilter] = useState(filter);
  return (
    <div className="relative flex flex-wrap items-center gap-3">
      <label className="flex h-10 w-full max-w-[370px] items-center gap-3 rounded-full border border-[#ececec] bg-[#fafafa] px-4 text-[#98a0ad]">
        <Search size={17} />
        <input
          className="min-w-0 flex-1 bg-transparent text-xs text-gray-700 outline-none placeholder:text-[#a1a7b3]"
          aria-label="Search product or offer"
          placeholder="Search product"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </label>
      <details className="relative">
        <summary
          onClick={() => setPendingFilter(filter)}
          className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg bg-[#f5f5f5] px-3 text-xs text-[#748090]"
        >
          <SlidersHorizontal size={17} />
          Filters
          {filter !== "All" && (
            <span className="h-1.5 w-1.5 rounded-full bg-[#22b162]" />
          )}
        </summary>
        <div className="absolute left-0 top-12 z-20 w-40 rounded-lg border border-[#eee] bg-white p-3 shadow-lg">
          <div className="mb-3 flex items-center justify-between text-xs font-medium">
            Filter
            <button
              type="button"
              aria-label="Close filters"
              onClick={(e) =>
                e.currentTarget.closest("details")?.removeAttribute("open")
              }
            >
              <X size={16} />
            </button>
          </div>
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setPendingFilter(item)}
              aria-pressed={pendingFilter === item}
              className="mb-2 flex min-h-9 w-full items-center justify-center gap-2 rounded-full bg-[#f6f6f6] px-2 text-xs"
            >
              {item}
              {pendingFilter === item && (
                <Check
                  size={14}
                  className="rounded-full bg-[#22b162] text-white"
                />
              )}
            </button>
          ))}
          <button
            type="button"
            className="min-h-9 w-full rounded-full bg-[#22b162] px-3 text-xs text-white"
            onClick={(e) => {
              onFilter(pendingFilter);
              e.currentTarget.closest("details")?.removeAttribute("open");
            }}
          >
            Filter
          </button>
        </div>
      </details>
      {children}
    </div>
  );
}
export function Pagination({
  page,
  count,
  onPage,
}: {
  page: number;
  count: number;
  onPage: (page: number) => void;
}) {
  if (count <= 1) return null;
  const pages = [
    ...new Set(
      [1, page - 1, page, page + 1, count].filter((n) => n >= 1 && n <= count),
    ),
  ].sort((a, b) => a - b);
  return (
    <nav
      aria-label="Offer pages"
      className="mt-10 flex items-center justify-end gap-2 text-xs"
    >
      <button
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className="rounded-md border border-gray-100 p-2 disabled:opacity-30"
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - pages[i - 1] > 1 && <span>…</span>}
          <button
            aria-current={page === p ? "page" : undefined}
            onClick={() => onPage(p)}
            className={`h-8 min-w-8 rounded-md ${page === p ? "bg-[#22b162] text-white" : "hover:bg-gray-50"}`}
          >
            {p}
          </button>
        </span>
      ))}
      <button
        aria-label="Next page"
        disabled={page >= count}
        onClick={() => onPage(page + 1)}
        className="rounded-md border border-gray-100 p-2 disabled:opacity-30"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
export function OfferStory({
  offer,
  now,
  onClick,
  offers = [offer],
}: {
  offer: Offer;
  offers?: Offer[];
  now: number;
  onClick: () => void;
}) {
  const { isViewed } = useStatusViews("offer");
  offer = representativeOffer(offers, now) ?? offer;
  const segments = offers.flatMap((item) =>
    offerMediaUrls(item).map((url, index) => ({
      id: `${item.id}:${index}`,
      url,
    })),
  );
  const thumbnail = segments.at(-1)?.url;
  return (
    <button
      onClick={onClick}
      className="flex w-fit max-w-full items-center gap-5 text-left sm:gap-6"
    >
      <StatusRing
        count={segments.length}
        viewed={segments.map((segment) => isViewed(segment.id))}
        className="size-20 sm:size-28"
      >
        <StatusThumbnail
          src={thumbnail}
          video={/\.(mp4|webm|mov)(?:\?|$)/i.test(thumbnail ?? "")}
        />
      </StatusRing>
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-semibold">
          {offer.vendorProfile?.storeName || offer.name}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-xs">
          <OfferIcon type={offer.type} small />
          {offer.type === "DELIVERY" && offer.deliveryType === "FREE"
            ? "Free delivery"
            : offerLabels[offer.type]}
        </span>
        <span className="mt-1 block pl-6 text-xs font-semibold text-[#22b162]">
          {offerTime(offer, now)}
        </span>
      </span>
    </button>
  );
}
export function EmptyOffers({ onCreate }: { onCreate?: () => void }) {
  return (
    <div className="flex min-h-[245px] flex-col items-center justify-center py-7">
      <Gift size={83} strokeWidth={1.6} className="mb-5 text-[#c3c3c3]" />
      <p className="mb-5 text-sm font-semibold">
        {onCreate ? "No offers created yet." : "No offers to show yet."}
      </p>
      {onCreate && (
        <button className={primaryButton} onClick={onCreate}>
          Create an offer
        </button>
      )}
    </div>
  );
}
export function OfferPrice({ offer, price }: { offer: Offer; price: number }) {
  const discounted =
    offer.discountType && offer.discountValue
      ? offer.discountType === "PERCENTAGE"
        ? price - Math.floor((price * offer.discountValue) / 100)
        : offer.discountType === "FIXED_AMOUNT"
          ? price - offer.discountValue
          : offer.discountValue
      : price;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <strong className="text-2xl">{naira(discounted)}</strong>
      {discounted < price && (
        <>
          <del className="text-sm text-[#a4a9b3]">{naira(price)}</del>
          <span className="rounded-full bg-green-50 px-2 py-1 text-[9px] font-bold text-[#22b162]">
            SAVE {Math.round(((price - discounted) / price) * 100)}%
          </span>
        </>
      )}
    </div>
  );
}
