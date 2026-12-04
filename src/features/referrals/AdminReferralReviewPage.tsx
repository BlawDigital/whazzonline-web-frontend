import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, RefreshCw, ShieldAlert, X } from "lucide-react";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import {
  useGetFlaggedReferralsQuery,
  useReviewFlaggedReferralMutation,
} from "../profile/api/profileFinanceApi";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";

function accountLabel(account: {
  firstName: string | null;
  email: string | null;
  phone: string | null;
}) {
  return account.firstName || account.email || account.phone || "Unknown account";
}

export default function AdminReferralReviewPage() {
  const { data: currentUser, isLoading: userLoading } =
    useGetCurrentUserQuery();
  const user = (currentUser?.user ?? currentUser) as
    | { role?: string }
    | undefined;
  const isAdmin = user?.role === "ADMIN";
  const { data, isLoading, isError, refetch, isFetching } =
    useGetFlaggedReferralsQuery(undefined, { skip: !isAdmin });
  const [review, { isLoading: isReviewing }] =
    useReviewFlaggedReferralMutation();
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function submit(referralId: string, decision: "approve" | "reject") {
    setMessage("");
    try {
      await review({
        referralId,
        decision,
        reason: reasons[referralId]?.trim() || undefined,
      }).unwrap();
      setMessage(decision === "approve" ? "Referral approved." : "Referral rejected.");
    } catch {
      setMessage("Review failed. The referral may have been handled by another administrator.");
    }
  }

  if (userLoading) return <LoadingSkeleton label="Checking administrator access" />;
  if (!isAdmin)
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-xl font-semibold">Administrator access required</h1>
        <p className="mt-2 text-sm text-gray-600">
          This queue is available to active administrators only.
        </p>
        <Link to="/profile" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald-700">
          <ArrowLeft size={16} /> Return to profile
        </Link>
      </main>
    );

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <Link to="/profile" className="mb-4 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
            <ArrowLeft size={16} /> Profile
          </Link>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-gray-900">
            <ShieldAlert className="text-amber-600" size={23} /> Flagged referrals
          </h1>
          <p className="mt-1 text-sm text-gray-600">Review identity signals before referral rewards are released.</p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          aria-label="Refresh flagged referrals"
          className="grid h-10 w-10 place-items-center rounded-md border border-gray-300 text-gray-700 disabled:opacity-50"
        >
          <RefreshCw size={17} className={isFetching ? "animate-spin" : ""} />
        </button>
      </header>

      {message && <p role="status" className="mt-4 text-sm text-emerald-800">{message}</p>}
      {isLoading ? (
        <div className="py-8"><LoadingSkeleton label="Loading flagged referrals" /></div>
      ) : isError ? (
        <div role="alert" className="py-10 text-sm text-gray-700">
          Could not load the review queue. Check administrator access and try again.
          <button type="button" onClick={() => void refetch()} className="ml-2 font-semibold text-emerald-700">Retry</button>
        </div>
      ) : !data?.length ? (
        <p className="py-12 text-center text-sm text-gray-600">No referrals are awaiting review.</p>
      ) : (
        <section aria-label="Referrals awaiting review" className="divide-y divide-gray-200">
          {data.map((item) => (
            <article key={item.id} className="py-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-gray-900">{item.refereeName}</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Flagged {item.flaggedAt ? new Date(item.flaggedAt).toLocaleString() : "date unavailable"}
                  </p>
                </div>
                <span className="rounded-md bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">Awaiting review</span>
              </div>
              <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                {item.flagReason || "Suspicious referral activity detected."}
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="min-w-0 text-sm">
                  <h3 className="text-xs font-semibold uppercase text-gray-500">Referrer</h3>
                  <p className="mt-1 font-medium">{accountLabel(item.referrer)}</p>
                  <p className="break-all text-gray-600">{item.referrer.email || item.referrer.phone || item.referrer.id}</p>
                </div>
                <div className="min-w-0 text-sm">
                  <h3 className="text-xs font-semibold uppercase text-gray-500">Referred account</h3>
                  {item.referee ? (
                    <>
                      <p className="mt-1 font-medium">{accountLabel(item.referee)}</p>
                      <p className="break-all text-gray-600">{item.referee.email || item.referee.phone || item.referee.id}</p>
                    </>
                  ) : <p className="mt-1 text-gray-600">Account details unavailable</p>}
                </div>
              </div>
              <label className="mt-4 block text-xs font-medium text-gray-700">
                Review note
                <textarea
                  value={reasons[item.id] || ""}
                  onChange={(event) => setReasons((current) => ({ ...current, [item.id]: event.target.value }))}
                  maxLength={300}
                  rows={2}
                  placeholder="Optional reason for this decision"
                  className="mt-1 block w-full resize-y rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
                />
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={() => void submit(item.id, "approve")}
                  className="inline-flex items-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  <Check size={16} /> Approve
                </button>
                <button
                  type="button"
                  disabled={isReviewing}
                  onClick={() => void submit(item.id, "reject")}
                  className="inline-flex items-center gap-2 rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-800 disabled:opacity-50"
                >
                  <X size={16} /> Reject
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
