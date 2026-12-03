import { useEffect, useRef, useState } from "react";
import { referralShareLink } from "./referralShareLink";
import { copyToClipboard } from "./copyToClipboard";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Eye,
  EyeOff,
  Gift,
  Search,
  Phone,
  RefreshCw,
  MessageCircleMore,
  MoreHorizontal,
  Share2,
  ShoppingBag,
  X,
} from "lucide-react";
import { FaWhatsapp, FaFacebookF, FaXTwitter } from "react-icons/fa6";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { CommerceLayout } from "../checkout/components/CommerceLayout";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { MediaImage } from "../../shared/media/MediaImage";
import { formatMoney } from "../profile/components/TransactionList";
import {
  useGetReferralsQuery,
  useGetReferralDetailQuery,
  type ReferralStatus,
  useGetReferralHistoryQuery,
  useGetReferralStatusQuery,
  useGetReferralRulesQuery,
  type Referral,
} from "../profile/api/profileFinanceApi";

const card = "rounded-[20px] border border-[#ececec] bg-white";
// Statuses refresh on their own so referrers see progress without reloading.
const LIVE_REFRESH_MS = 30_000;
const statusTabs: { label: string; value: ReferralStatus | "" }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "PENDING" },
  { label: "Qualified", value: "QUALIFIED" },
  { label: "Reward Sent", value: "REWARDED" },
  { label: "Ineligible", value: "INELIGIBLE" },
  { label: "Voided", value: "VOIDED" },
];
const statusFilters: ReferralStatus[] = [
  "PENDING",
  "QUALIFIED",
  "REWARDED",
  "COMPLETED",
  "INELIGIBLE",
  "VOIDED",
];
function statusTone(status: ReferralStatus) {
  if (status === "REWARDED" || status === "COMPLETED") return "text-[#24cb59]";
  if (status === "QUALIFIED") return "text-[#21b163]";
  if (status === "INELIGIBLE" || status === "VOIDED") return "text-[#e5484d]";
  return "text-[#888]";
}
const date = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
function ShareCard({
  link,
  eligible,
  code,
}: {
  link: string;
  eligible: boolean;
  code?: string | null;
}) {
  link = referralShareLink(link);
  eligible = eligible && !!link;
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState("");
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);
  async function copy(text = link, done = "Link copied!") {
    if (await copyToClipboard(text)) {
      setMessage("");
      setToast(done);
    } else {
      setMessage("Copy unavailable. Select and copy the link above.");
    }
  }
  async function more() {
    try {
      if (navigator.share)
        await navigator.share({
          title: "Join Whazzonline",
          text: "Join Whazzonline as a merchant and get your first subscription month free.",
          url: link,
        });
      else await copy();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setMessage("Sharing unavailable. Please copy your link.");
    }
  }
  const shares = [
    {
      label: "Whatsapp",
      Icon: FaWhatsapp,
      url: `https://wa.me/?text=${encodeURIComponent(`Join Whazzonline as a merchant: ${link}`)}`,
      color: "text-[#24c85c]",
    },
    {
      label: "Facebook",
      Icon: FaFacebookF,
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
      color: "text-[#1688fb]",
    },
    {
      label: "X (Twitter)",
      Icon: FaXTwitter,
      url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(link)}`,
      color: "text-[#222]",
    },
  ];
  return (
    <div className={`${card} p-5 sm:p-7`}>
      <h2 className="text-xs font-semibold text-[#9da5b2]">
        YOUR REFERRAL LINK
      </h2>
      <div className="mt-2 flex min-w-0 items-center gap-2 rounded-lg bg-[#f5f5f5] p-2 pl-4">
        <input
          aria-label="Your referral link"
          readOnly
          value={link}
          className="min-w-0 flex-1 bg-transparent text-xs text-[#5c6779] outline-none"
        />
        <button
          type="button"
          onClick={() => void copy()}
          disabled={!eligible}
          className="shrink-0 rounded-md bg-[#21b163] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
        >
          Copy Link
        </button>
      </div>
      {code && (
        <div className="mt-3 flex min-w-0 items-center gap-2 text-xs text-[#5c6779]">
          <span>Your code:</span>
          <strong
            aria-label="Your referral code"
            className="select-all rounded-md bg-[#f5f5f5] px-3 py-1.5 font-mono text-sm tracking-widest text-[#242424]"
          >
            {code}
          </strong>
          <button
            type="button"
            onClick={() => void copy(code, "Code copied!")}
            disabled={!eligible}
            className="font-semibold text-[#21b163] disabled:opacity-40"
          >
            Copy code
          </button>
        </div>
      )}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-[#242424] px-5 py-3 text-xs font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
      <div className="mt-7 flex justify-between gap-3">
        {shares.map(({ label, Icon, url, color }) => (
          <a
            key={label}
            href={eligible ? url : undefined}
            aria-disabled={!eligible}
            target="_blank"
            rel="noopener noreferrer"
            className="grid justify-items-center gap-1.5 text-[10px] text-[#78818d]"
          >
            <span
              className={`${color} grid h-10 w-10 place-items-center rounded-full border border-[#f0f0f0]`}
            >
              <Icon size={20} />
            </span>
            {label}
          </a>
        ))}
        <button
          disabled={!eligible}
          onClick={() => void more()}
          className="grid justify-items-center gap-1.5 text-[10px] text-[#78818d]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[#f0f0f0] text-black">
            <MoreHorizontal size={20} />
          </span>
          More
        </button>
      </div>
      {message && (
        <p role="status" className="mt-3 text-xs text-[#21b163]">
          {message}
        </p>
      )}
      {!eligible && (
        <p className="mt-3 text-xs text-gray-500">
          Verify your active account to invite merchants.
        </p>
      )}
    </div>
  );
}
function ShareModal({
  link,
  eligible,
  onClose,
}: {
  link: string;
  eligible: boolean;
  onClose: () => void;
}) {
  link = referralShareLink(link);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md overflow-visible rounded-[22px] border-0 p-0 shadow-xl backdrop:bg-black/45"
    >
      <button
        autoFocus
        aria-label="Close sharing"
        onClick={onClose}
        className="absolute right-3 top-3 z-10 grid h-7 w-7 place-items-center rounded-full bg-white"
      >
        <X size={18} />
      </button>
      <ShareCard link={link} eligible={eligible} />
    </dialog>,
    document.body,
  );
}
function Overview({ userId }: { userId: string }) {
  const { data, isLoading, isError, refetch, isFetching } =
    useGetReferralsQuery(userId, {
      refetchOnFocus: true,
      pollingInterval: LIVE_REFRESH_MS,
    });
  const [hidden, setHidden] = useState(false);
  if (isLoading) return <LoadingSkeleton label="Loading referrals" />;
  if (isError || !data) return <ErrorMessage retry={refetch} />;
  const stats = [
    {
      value: data.summary.total,
      title: "Total Invited",
      text: data.summary.lastReferralAt
        ? `Last referral: ${new Date(data.summary.lastReferralAt).toLocaleDateString("en-GB")}`
        : "No invitations yet",
    },
    {
      value: data.summary.successful,
      title: "Rewarded",
      text: "Qualified and paid out",
    },
    {
      value: data.summary.pending,
      title: "Pending",
      text: "Awaiting qualifying activity",
    },
    ...(data.summary.ineligible
      ? [
          {
            value: data.summary.ineligible,
            title: "Did not qualify",
            text: "Ineligible or voided referrals",
          },
        ]
      : []),
  ];
  const qualifiedCount = data.summary.qualified ?? data.summary.successful;
  const qualifiedShare = data.summary.total
    ? Math.round((qualifiedCount / data.summary.total) * 100)
    : 0;
  return (
    <div className="mx-auto max-w-[1024px]">
      <section className="relative flex min-h-[220px] items-center overflow-hidden rounded-[20px] border border-[#d6eeea] bg-[#eef9f8] px-6 py-9 sm:px-16 lg:px-24">
        <div className="relative z-10 max-w-md">
          <h2 className="text-[28px] font-bold tracking-tight">
            Refer &amp; Earn
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-6">
            Invite merchants to Whazzonline and turn your referrals into
            recurring rewards.
          </p>
        </div>
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-1/4 items-center justify-center rounded-[20px] bg-[#ddf3ea] sm:flex"
        >
          <ShoppingBag
            strokeWidth={1.5}
            size={125}
            className="text-[#effaf8]"
          />
        </div>
      </section>
      <section
        aria-label="Referral progress"
        className={`${card} mt-7 flex items-center gap-4 p-5`}
      >
        <div className="min-w-0 flex-1">
          <p role="status" className="text-sm font-semibold">
            You have referred {data.summary.total}{" "}
            {data.summary.total === 1 ? "friend" : "friends"}, {qualifiedCount}{" "}
            {qualifiedCount === 1 ? "has" : "have"} qualified.
          </p>
          <div
            role="progressbar"
            aria-label="Qualified referrals"
            aria-valuemin={0}
            aria-valuemax={data.summary.total}
            aria-valuenow={qualifiedCount}
            className="mt-3 h-2 overflow-hidden rounded-full bg-[#eef3f1]"
          >
            <div
              className="h-full rounded-full bg-[#21b163] transition-all"
              style={{ width: `${qualifiedShare}%` }}
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          aria-label="Refresh referral status"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f4f4f4] text-[#606c7f] disabled:opacity-50"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
        </button>
      </section>
      <div className="mt-7 grid gap-7 md:grid-cols-2 lg:gap-20">
        <section className={`${card} p-5`}>
          <ShareCard
            link={data.referralLink}
            eligible={data.eligible}
            code={data.referralCode}
          />
          <nav className="mt-8 space-y-3">
            {[
              { path: "status", label: "Referral Status Details" },
              { path: "rewards", label: "Reward History" },
              { path: "rules", label: "Programme Rules" },
            ].map((item) => (
              <Link
                key={item.path}
                to={`/referrals/${item.path}`}
                className={`${card} flex items-center gap-2 rounded-xl px-5 py-4 text-xs font-medium hover:bg-gray-50`}
              >
                <ChevronRight size={15} className="text-gray-400" />
                {item.label}
              </Link>
            ))}
          </nav>
        </section>
        <section className={`${card} p-5`}>
          <div className="flex items-center justify-between px-4 py-3 text-[11px] font-semibold">
            <h2 className="tracking-wide text-[#9da5b2]">REFERRAL ACTIVITY</h2>
            <span className="text-[#21b163]">
              +{data.summary.thisWeek} this week
            </span>
          </div>
          <div className="relative mt-3 overflow-hidden rounded-[20px] bg-[#eef9f8] px-5 py-10">
            <p className="text-xs">Available Balance</p>
            <div className="relative z-10 mt-2 flex items-center gap-2">
              <strong className="text-[clamp(22px,2.6vw,34px)] font-bold tracking-tight">
                {hidden ? "••••••" : formatMoney(data.availableBalance)}
              </strong>
              <button
                aria-label={hidden ? "Show balance" : "Hide balance"}
                onClick={() => setHidden(!hidden)}
                className="p-1 text-gray-500"
              >
                {hidden ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <Gift
              aria-hidden
              size={120}
              strokeWidth={1.5}
              className="absolute -bottom-5 -right-4 text-[#ceede3]"
            />
          </div>
          <div className="mt-7 space-y-3">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className={`${card} flex items-center gap-4 rounded-xl px-4 py-4`}
              >
                <strong className="grid h-9 min-w-9 place-items-center rounded-xl border border-gray-100 text-lg text-[#536071]">
                  {stat.value}
                </strong>
                <div>
                  <h3 className="text-xs font-semibold">{stat.title}</h3>
                  <p className="mt-1 text-[10px] text-[#8a8a8a]">{stat.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
function ErrorMessage({ retry }: { retry: () => unknown }) {
  return (
    <div role="alert" className="py-12 text-center text-sm text-gray-500">
      Unable to load this information.
      <button
        onClick={() => retry()}
        className="ml-2 font-semibold text-[#21b163]"
      >
        Try again
      </button>
    </div>
  );
}
function Pagination({
  total,
  page,
  onChange,
}: {
  total: number;
  page: number;
  onChange: (page: number) => void;
}) {
  const count = Math.ceil(total / 10);
  if (count < 2) return null;
  const pages = Array.from(new Set([1, page - 1, page, page + 1, count]))
    .filter((n) => n >= 1 && n <= count)
    .sort((a, b) => a - b);
  return (
    <nav
      aria-label="Referral pages"
      className="mt-14 flex items-center justify-end gap-2 text-xs"
    >
      <button
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        className="rounded-md border border-gray-100 p-2 disabled:opacity-30"
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((n, i) => (
        <span key={n} className="flex items-center gap-2">
          {i > 0 && n > pages[i - 1] + 1 && <span className="px-2">…</span>}
          <button
            aria-current={n === page ? "page" : undefined}
            onClick={() => onChange(n)}
            className={`h-8 min-w-8 rounded-md px-2 font-semibold ${n === page ? "bg-[#21b163] text-white" : "hover:bg-gray-50"}`}
          >
            {n}
          </button>
        </span>
      ))}
      <button
        aria-label="Next page"
        disabled={page >= count}
        onClick={() => onChange(page + 1)}
        className="rounded-md border border-gray-100 p-2 disabled:opacity-30"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
function ReferralDetail({ userId, id }: { userId: string; id: string }) {
  const { data, isLoading, isError, refetch } = useGetReferralDetailQuery(
    { userId, referralId: id },
    { refetchOnFocus: true, pollingInterval: LIVE_REFRESH_MS },
  );
  if (isLoading) return <LoadingSkeleton label="Loading referral progress" />;
  if (isError || !data) return <ErrorMessage retry={refetch} />;
  const complete = ["COMPLETED", "REWARDED"].includes(data.status);
  const failed = data.status === "INELIGIBLE" || data.status === "VOIDED";
  return (
    <aside className={`${card} p-5 sm:p-6`}>
      <div
        className={`flex items-center gap-3 rounded-2xl p-4 ${failed ? "bg-[#fff1f1]" : complete ? "bg-[#f2faf5]" : "bg-[#fff6ef]"}`}
      >
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-white ${failed ? "bg-[#e5484d]" : complete ? "bg-[#29c95b]" : "bg-[#ff8c21]"}`}
        >
          {failed ? (
            <X size={21} />
          ) : complete ? (
            <Check size={21} />
          ) : (
            <MoreHorizontal size={22} />
          )}
        </span>
        <div>
          <h3
            className={`text-xs font-semibold ${failed ? "text-[#e5484d]" : complete ? "text-[#29c95b]" : "text-[#ff8c21]"}`}
          >
            {data.kind === "BUYER"
              ? (data.statusLabel ?? data.status)
              : complete
                ? "Completed (In Progress)"
                : "Pending"}
          </h3>
          <p className="mt-1 text-[11px] leading-4 text-[#969696]">
            {failed
              ? (data.failureReason ?? "This referral did not qualify.")
              : data.kind === "BUYER"
                ? complete
                  ? "Your reward has been added to your wallet."
                  : data.status === "QUALIFIED"
                    ? "Qualified. Your reward is being processed."
                    : "Your reward will be sent once your friend's first order is delivered."
                : complete
                  ? "Your next reward follows 12 further standard payments."
                  : "Your reward will be credited once the merchant completes the qualifying activity."}
          </p>
        </div>
      </div>
      <div className={`${card} mt-4 flex items-center gap-2 rounded-2xl p-4`}>
        <MediaImage
          src={data.vendor.avatarUrl}
          alt=""
          kind="avatar"
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs font-medium">{data.vendor.name}</h3>
          <p className="mt-1 text-[10px] text-gray-400">
            {data.kind === "BUYER" ? "Customer" : "Merchant"}
          </p>
        </div>
        {data.vendor.id && (
          <Link
            aria-label={`Chat with ${data.vendor.name}`}
            to={`/chat/vendor/${data.vendor.id}`}
            className="rounded-full bg-gray-50 p-2 text-gray-600"
          >
            <MessageCircleMore size={15} />
          </Link>
        )}
        {data.vendor.phone && (
          <a
            aria-label={`Call ${data.vendor.name}`}
            href={`tel:${data.vendor.phone}`}
            className="rounded-full bg-green-50 p-2 text-[#21b163]"
          >
            <Phone size={15} />
          </a>
        )}
      </div>
      <section className={`${card} mt-4 min-h-[430px] rounded-2xl p-4`}>
        <h3 className="text-sm font-bold">Progress</h3>
        <ol className="mt-6">
          {data.progress.map((step, i) => (
            <li key={step.id} className="relative flex gap-4 pb-5 last:pb-0">
              {i < data.progress.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute left-[9px] top-5 h-full w-px ${step.state === "complete" ? "bg-[#21b163]" : "bg-gray-100"}`}
                />
              )}
              <span
                className={`relative z-10 grid h-5 w-5 shrink-0 place-items-center rounded-full ${step.state === "complete" ? "bg-[#21b163] text-white" : step.state === "failed" ? "bg-[#e5484d] text-white" : step.state === "current" ? "border-2 border-[#21b163] bg-white" : "border border-gray-200 bg-white"}`}
              >
                {step.state === "complete" ? (
                  <Check size={12} />
                ) : step.state === "failed" ? (
                  <X size={12} />
                ) : step.state === "current" ? (
                  <span className="h-2 w-2 rounded-full bg-[#21b163]" />
                ) : null}
              </span>
              <div>
                <p
                  className={`text-[11px] ${step.state === "pending" ? "text-gray-400" : step.state === "current" ? "text-[#21b163]" : "text-[#333]"}`}
                >
                  {step.label}
                </p>
                <p className="mt-1 text-[10px] text-gray-400">
                  {step.timestamp ? date(step.timestamp) : step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
        {data.legacy && (
          <p className="mt-5 text-[11px] text-gray-400">
            Historical referral: merchant and subscription records are not
            linked.
          </p>
        )}
      </section>
    </aside>
  );
}
function Records({ userId, history }: { userId: string; history: boolean }) {
  const [params, setParams] = useSearchParams();
  const page = Math.min(
      100000,
      Math.max(1, Math.floor(Number(params.get("page"))) || 1),
    ),
    selected = params.get("referral");
  const [search, setSearch] = useState(params.get("q") || "");
  const status = statusFilters.find((item) => item === params.get("status"));
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (search === (params.get("q") || "")) return;
      const next = new URLSearchParams(params);
      next.set("q", search);
      next.delete("page");
      next.delete("referral");
      setParams(next, { replace: true });
    }, 250);
    return () => clearTimeout(timeout);
  }, [search, params, setParams]);
  const query = { userId, page, q: params.get("q") || "", status };
  const statusResult = useGetReferralStatusQuery(query, {
    skip: history,
    refetchOnFocus: true,
    pollingInterval: LIVE_REFRESH_MS,
  });
  const historyResult = useGetReferralHistoryQuery(query, {
    skip: !history,
    refetchOnFocus: true,
  });
  const result = history ? historyResult : statusResult;
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page" && key !== "referral") next.delete("page");
    if (key === "status" || key === "page") next.delete("referral");
    setParams(next);
  }
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-5 sm:gap-28">
        {!history && (
          <div className="flex flex-wrap gap-2">
            {statusTabs.map((tab) => (
              <button
                key={tab.label}
                onClick={() => change("status", tab.value)}
                aria-pressed={(status || "") === tab.value}
                className={`rounded-full px-5 py-1.5 text-xs ${(status || "") === tab.value ? "bg-[#f1faf5] text-[#21b163]" : "bg-[#f4f4f4] text-[#606c7f]"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
        <label className="flex h-10 w-full max-w-[415px] items-center gap-3 rounded-full border border-[#eee] bg-[#fafafa] px-4 text-[#929daa]">
          <Search size={15} />
          <input
            aria-label={
              history ? "Search for referrals" : "Search for transactions"
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              history ? "Search for Referrals" : "Search for transactions"
            }
            className="min-w-0 flex-1 bg-transparent text-xs outline-none"
          />
        </label>
      </div>
      <h2 className="text-base font-bold">
        {history ? "Referrals History" : "Referral Status Details"}
      </h2>
      <p className="mt-1 text-xs text-[#969696]">
        Recent activities from your referrals
      </p>
      {result.isLoading || result.isFetching ? (
        <LoadingSkeleton label="Loading referral activity" />
      ) : result.isError ? (
        <ErrorMessage retry={result.refetch} />
      ) : (
        <div
          className={`mt-5 grid items-stretch gap-8 ${!history && selected ? "lg:mx-auto lg:max-w-[1080px] lg:grid-cols-[3fr_2fr]" : ""}`}
        >
          <div
            className={`${card} overflow-hidden ${!history && !selected ? "max-w-[630px]" : ""}`}
          >
            {!result.data?.items.length && (
              <p className="p-10 text-center text-sm text-gray-500">
                No {history ? "rewards" : "referrals"} match your search.
              </p>
            )}
            {history
              ? historyResult.data?.items.map((item) => (
                  <Link
                    key={item.id}
                    to={
                      item.referralReward
                        ? `/referrals/status?referral=${item.referralReward.referralId}`
                        : "/profile"
                    }
                    className="flex min-h-[70px] items-center gap-4 px-4 py-3 hover:bg-gray-50"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f5f5f5] text-[#21b163]">
                      <ChevronRight size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">
                        {item.description}
                      </p>
                      <p className="mt-1 text-[11px] text-[#969696]">
                        {date(item.createdAt)}
                      </p>
                    </div>
                    <strong className="shrink-0 text-xs text-[#24cb59]">
                      +{formatMoney(item.amount)}
                    </strong>
                  </Link>
                ))
              : statusResult.data?.items.map((item: Referral) => (
                  <button
                    key={item.id}
                    aria-pressed={selected === item.id}
                    onClick={() =>
                      change("referral", selected === item.id ? "" : item.id)
                    }
                    className={`flex min-h-[70px] w-full items-center gap-4 px-4 py-3 text-left hover:bg-gray-50 ${selected === item.id ? "bg-[#fafafa]" : ""}`}
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f5f5f5] text-[#21b163]">
                      <ChevronRight size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">
                        Referral Bonus - {item.refereeName}
                      </p>
                      <p className="mt-1 text-[11px] text-[#969696]">
                        {item.failureReason ?? date(item.createdAt)}
                      </p>
                    </div>
                    <strong
                      className={`shrink-0 text-xs ${statusTone(item.status)}`}
                    >
                      {item.statusLabel ??
                        (item.status === "COMPLETED" ? "Completed" : "Pending")}
                    </strong>
                  </button>
                ))}
          </div>
          {!history && selected && (
            <ReferralDetail userId={userId} id={selected} />
          )}
        </div>
      )}
      <Pagination
        total={result.data?.total ?? 0}
        page={page}
        onChange={(n) => change("page", String(n))}
      />
    </>
  );
}
function Rules({ userId }: { userId: string }) {
  const rules = useGetReferralRulesQuery(userId),
    overview = useGetReferralsQuery(userId);
  const [share, setShare] = useState(false);
  if (rules.isLoading)
    return <LoadingSkeleton label="Loading programme rules" />;
  if (rules.isError || !rules.data)
    return <ErrorMessage retry={rules.refetch} />;
  return (
    <>
      <h2 className="text-lg font-bold">Eligibility</h2>
      <p className="mt-2 text-sm text-[#919191]">{rules.data.eligibility}</p>
      <h2 className="mt-9 text-lg font-bold">How it works</h2>
      <ol className="mt-3 space-y-4">
        {rules.data.steps.map((step) => (
          <li key={step.title} className="flex gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f5f5f5] text-[#21b163]">
              <ChevronRight size={16} />
            </span>
            <div>
              <h3 className="text-sm font-medium text-[#888]">{step.title}</h3>
              <p className="mt-1 text-xs leading-5 text-[#919191]">
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <h2 className="mt-10 text-lg font-bold">Terms &amp; Conditions</h2>
      <p className="mt-2 text-xs leading-5 text-[#919191]">
        {rules.data.terms}
      </p>
      <div className="mt-14 flex justify-center">
        <button
          disabled={!overview.data?.eligible}
          onClick={() => setShare(true)}
          className="flex w-full max-w-[340px] items-center justify-center gap-4 rounded-full bg-[#202020] px-6 py-4 text-base font-semibold text-white disabled:opacity-40"
        >
          Invite Merchants <Share2 size={22} />
        </button>
      </div>
      {share && overview.data && (
        <ShareModal
          link={overview.data.referralLink}
          eligible={overview.data.eligible}
          onClose={() => setShare(false)}
        />
      )}
    </>
  );
}
export default function ReferralsPage({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  const { data, isLoading } = useGetCurrentUserQuery();
  const user = data?.user ?? data;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const view = pathname.split("/")[2];
  const title =
    view === "status"
      ? "REFERRAL STATUS DETAILS"
      : view === "rewards"
        ? "REFERRALS HISTORY"
        : view === "rules"
          ? "PROGRAMME RULES"
          : "Referrals";
  const content = (
    <div
      className={
        embedded
          ? "min-w-0"
          : "mx-auto min-h-[65vh] w-full max-w-[1400px] px-5 pb-14 pt-10 sm:px-12"
      }
    >
      <div className="mb-10 flex items-center gap-2">
        <button
          aria-label="Back"
          onClick={() => navigate(view ? "/referrals" : "/profile")}
          className="p-1"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-[24px] font-medium tracking-tight">{title}</h1>
      </div>
      {isLoading ? (
        <LoadingSkeleton label="Loading account" />
      ) : user?.id ? (
        view === "status" ? (
          <Records userId={user.id} history={false} />
        ) : view === "rewards" ? (
          <Records userId={user.id} history />
        ) : view === "rules" ? (
          <Rules userId={user.id} />
        ) : (
          <Overview userId={user.id} />
        )
      ) : (
        <p className="text-sm text-gray-500">Sign in to view your referrals.</p>
      )}
    </div>
  );
  return embedded ? content : <CommerceLayout>{content}</CommerceLayout>;
}
