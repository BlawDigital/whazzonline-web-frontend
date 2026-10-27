import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Copy,
  Eye,
  EyeOff,
  Search,
  X,
} from "lucide-react";
import {
  useGetWalletQuery,
  useGetWalletTransactionsQuery,
  type WalletTransaction,
} from "../api/profileFinanceApi";
import { formatMoney, TransactionList } from "./TransactionList";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { Link } from "react-router-dom";
type Status = "ALL" | WalletTransaction["status"];
const pageSize = 10;
export function WalletSection({ userId }: { userId: string }) {
  const wallet = useGetWalletQuery(userId, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });

  const transactions = useGetWalletTransactionsQuery(userId);
  const [history, setHistory] = useState(false);
  const [filter, setFilter] = useState<Status>("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [visible, setVisible] = useState(true);
  const [modal, setModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [withdrawNotice, setWithdrawNotice] = useState(false);
  const filtered = useMemo(
    () =>
      (transactions.data ?? []).filter(
        (item) =>
          (filter === "ALL" || item.status === filter) &&
          (!query.trim() ||
            `${item.description} ${item.type} ${item.status}`
              .toLowerCase()
              .includes(query.trim().toLowerCase())),
      ),
    [transactions.data, filter, query],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const showError = wallet.isError || transactions.isError;
  if (wallet.isLoading || transactions.isLoading)
    return <LoadingSkeleton variant="profile" label="Loading your wallet" />;
  if (showError || !wallet.data || !transactions.data)
    return (
      <div
        role="alert"
        className="rounded-2xl border border-gray-100 p-6 text-sm"
      >
        We couldn't load your wallet right now. Please try again.
        <button
          className="ml-3 font-semibold text-[#24b565]"
          onClick={() => {
            void wallet.refetch();
            void transactions.refetch();
          }}
        >
          Retry
        </button>
      </div>
    );
  const summary = wallet.data;
  const copyAccount = async () => {
    if (!summary.accountNumber) return;
    try {
      await navigator.clipboard.writeText(summary.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  return (
    <>
      {history ? (
        <nav
          aria-label="Breadcrumb"
          className="mb-10 text-xs font-medium uppercase tracking-wide"
        >
          <button onClick={() => setHistory(false)} className="text-[#24b565]">
            Wallet
          </button>
          <span className="mx-3 text-gray-400">/</span>
          <span className="text-gray-500">Transaction History</span>
        </nav>
      ) : null}
      {!history && (
        <section className="rounded-[22px] border border-gray-100 bg-[#fafafa] p-5 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-sm">
                Available Balance{" "}
                {summary.bankName === "Demo Bank" && (
                  <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
                    Demo
                  </span>
                )}
              </p>
              <div className="mt-1 flex items-center gap-2">
                <h1 className="text-3xl font-bold sm:text-4xl">
                  {visible ? formatMoney(summary.availableBalance) : "₦••••••"}
                </h1>
                <button
                  aria-label={visible ? "Hide balance" : "Show balance"}
                  onClick={() => setVisible((v) => !v)}
                >
                  {visible ? <Eye size={19} /> : <EyeOff size={19} />}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                disabled={!summary.accountNumber}
                onClick={() => setModal(true)}
                className="flex items-center gap-2 rounded-xl bg-[#e9f7ef] px-5 py-3 text-sm font-semibold text-[#24b565]"
              >
                <CirclePlus size={19} /> Add Money
              </button>
              {!summary.accountNumber && (
                <p className="text-xs text-gray-500">
                  Wallet funding account is not connected yet. Goods payments
                  use the merchant invoice.
                </p>
              )}
              <button
                onClick={() => setWithdrawNotice(true)}
                className="rounded-xl bg-[#24b565] px-7 py-3 text-sm font-semibold text-white"
              >
                Withdraw
              </button>
            </div>
          </div>
          {withdrawNotice && (
            <p
              role="status"
              className="mt-4 rounded-xl bg-white p-3 text-sm text-gray-600"
            >
              Withdrawals aren't available on the web yet. Your balance has not
              changed.{" "}
              <button
                className="ml-1 underline"
                onClick={() => setWithdrawNotice(false)}
              >
                Dismiss
              </button>
            </p>
          )}
          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-white p-4">
              <p className="text-xs font-semibold uppercase text-gray-400">
                Main Account
              </p>
              <p className="mt-1 text-xl font-bold">
                {visible ? formatMoney(summary.mainBalance) : "₦••••••"}
              </p>
            </div>
            <div className="rounded-xl bg-white p-4">
              <p className="text-xs font-semibold uppercase text-gray-400">
                Referral Rewards
              </p>
              <p className="mt-1 text-xl font-bold">
                {visible ? formatMoney(summary.referralBonus) : "₦••••••"}
              </p>
            </div>
          </div>
        </section>
      )}
      <section className={history ? "mt-6" : "mt-16"}>
        {!history && (
          <Link
            to="/profile/wallet-pin"
            className="mb-6 inline-block rounded-full border border-gray-200 px-5 py-3 text-sm text-[#22b162]"
          >
            Set / change wallet PIN
          </Link>
        )}
        {history && (
          <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(["ALL", "COMPLETED", "PENDING", "FAILED"] as Status[]).map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => {
                      setFilter(status);
                      setPage(1);
                    }}
                    className={`rounded-full px-4 py-1.5 text-sm ${filter === status ? "bg-[#f1faf5] text-[#24b565]" : "bg-[#f4f4f4] text-gray-500"}`}
                  >
                    {status === "ALL"
                      ? "All"
                      : status[0] + status.slice(1).toLowerCase()}
                  </button>
                ),
              )}
            </div>
            <label className="flex items-center gap-2 rounded-full border border-gray-100 bg-[#fafafa] px-4 py-2">
              <Search size={16} className="text-gray-400" />
              <input
                aria-label="Search transactions"
                placeholder="Search for transactions"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                className="min-w-0 bg-transparent text-sm outline-none"
              />
            </label>
          </div>
        )}
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Transaction History</h2>
            <p className="mt-1 text-sm text-gray-500">
              Recent activities from your wallet account
            </p>
          </div>
          <button
            onClick={() => {
              setHistory((v) => !v);
              setPage(1);
            }}
            className="shrink-0 text-sm font-semibold text-[#24b565]"
          >
            {history ? "Back to wallet" : "See all"}
          </button>
        </div>
        <TransactionList
          items={
            history
              ? filtered.slice((page - 1) * pageSize, page * pageSize)
              : transactions.data.slice(0, 8)
          }
        />
        {history && pages > 1 && (
          <div className="mt-8 flex justify-end gap-2">
            <button
              aria-label="Previous page"
              disabled={page === 1}
              onClick={() => setPage((n) => n - 1)}
              className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
            >
              <ChevronLeft size={17} />
            </button>
            <span className="px-3 py-2 text-sm">
              {page} / {pages}
            </span>
            <button
              aria-label="Next page"
              disabled={page === pages}
              onClick={() => setPage((n) => n + 1)}
              className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </section>
      {modal && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-copy-title"
            className="max-h-[calc(100dvh-32px)] w-full max-w-md overflow-auto rounded-[20px] bg-white p-6 shadow-xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 id="account-copy-title" className="text-lg font-semibold">
                Copy Account Number
              </h2>
              <button aria-label="Close" onClick={() => setModal(false)}>
                <X size={20} />
              </button>
            </div>
            <p
              role="alert"
              className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"
            >
              Funding is not connected yet. These account details are for
              demonstration only—do not transfer money to this number.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fafafa] p-4 text-sm">
              <span>{summary.bankName}</span>
              <span className="font-semibold">{summary.accountNumber}</span>
              <button
                onClick={() => void copyAccount()}
                aria-label="Copy account number"
                className="text-[#24b565]"
              >
                <Copy size={19} />
              </button>
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Account name: {summary.accountName}
            </p>
            {copied && (
              <p role="status" className="mt-3 text-sm text-[#24b565]">
                Account number copied.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
