import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, Share2 } from "lucide-react";
import {
  useGetReferralDetailQuery,
  useGetReferralsQuery,
  type Referral,
} from "../api/profileFinanceApi";
import { formatMoney } from "./TransactionList";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import {
  ReferralRewardsPage,
  ReferralRulesPage,
  ReferralStatusPage,
} from "./ReferralPages";

export function ReferralsSection({ userId }: { userId: string }) {
  const { data, isLoading, isError, refetch } = useGetReferralsQuery(userId);
  const [selected, setSelected] = useState<Referral | null>(null);
  const [page, setPage] = useState<"overview" | "status" | "rewards" | "rules">(
    "overview",
  );
  const detail = useGetReferralDetailQuery(
    { userId, referralId: selected?.id ?? "" },
    { skip: !selected },
  );
  const shown = detail.data ?? selected;
  const [copied, setCopied] = useState(false);
  const link = data?.referralLink?.startsWith("http")
    ? data.referralLink
    : `https://${data?.referralLink ?? "whazzonline.com"}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join Whazzonline",
          text: "Join me on Whazzonline",
          url: link,
        });
      } catch {
        /* Share sheet dismissed. */
      }
    } else void copy();
  };
  if (isLoading)
    return <LoadingSkeleton variant="list" label="Loading referrals" />;
  if (isError || !data)
    return (
      <div role="alert" className="rounded-2xl border p-6 text-sm">
        We couldn't load your referrals.{" "}
        <button
          onClick={() => void refetch()}
          className="ml-2 font-semibold text-[#24b565]"
        >
          Retry
        </button>
      </div>
    );
  if (page === "status" && !selected)
    return (
      <ReferralStatusPage
        data={data}
        onBack={() => setPage("overview")}
        onSelect={setSelected}
      />
    );
  if (page === "rewards")
    return (
      <ReferralRewardsPage userId={userId} onBack={() => setPage("overview")} />
    );
  if (page === "rules")
    return <ReferralRulesPage onBack={() => setPage("overview")} />;
  return (
    <div>
      {selected && shown ? (
        <>
          <button
            onClick={() => {
              setSelected(null);
              setPage("status");
            }}
            className="mb-6 flex items-center gap-2 text-sm text-[#24b565]"
          >
            <ChevronLeft size={17} /> Back to referrals
          </button>
          <h1 className="text-2xl font-semibold">{shown.refereeName}</h1>
          <p className="mt-1 text-sm text-gray-500">
            Referral status and reward progress
          </p>
          <div className="mt-7 rounded-[20px] border border-gray-100 p-6">
            <p className="text-sm text-gray-500">Reward</p>
            <p className="mt-1 text-2xl font-bold">
              {formatMoney(shown.rewardAmount)}
            </p>
            <span
              className={`mt-3 inline-block rounded-full px-3 py-1 text-xs ${shown.status === "COMPLETED" ? "bg-green-50 text-[#24b565]" : "bg-amber-50 text-amber-700"}`}
            >
              {shown.status === "COMPLETED" ? "Completed" : "Pending"}
            </span>
          </div>
          {detail.isLoading ? (
            <LoadingSkeleton
              variant="list"
              label="Loading referral status"
              className="mt-7"
            />
          ) : detail.isError ? (
            <p role="alert" className="mt-7 text-sm text-red-600">
              We couldn't refresh this referral's details. Showing the last
              known status.
            </p>
          ) : null}
          <ol className="mt-7 space-y-3">
            {shown.progress.map((step) => (
              <li
                key={step.id}
                className="flex items-start gap-3 rounded-xl bg-[#fafafa] p-4"
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${step.state === "complete" ? "bg-[#24b565] text-white" : "bg-gray-200 text-gray-500"}`}
                >
                  {step.state === "complete" ? (
                    <Check size={15} />
                  ) : (
                    <span className="h-2 w-2 rounded-full bg-current" />
                  )}
                </span>
                <span>
                  <strong className="block text-sm font-medium">
                    {step.label}
                  </strong>
                  <small className="text-xs text-gray-500">
                    {step.description ||
                      (step.timestamp
                        ? new Date(step.timestamp).toLocaleDateString("en-NG", {
                            dateStyle: "medium",
                          })
                        : "")}
                  </small>
                </span>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <>
          <h1 className="text-2xl font-semibold">Referrals</h1>
          <p className="mt-1 text-sm text-gray-500">
            Keep track of the people you've referred and your rewards.
          </p>
          <div className="mt-7 grid gap-3 sm:grid-cols-4">
            {(
              [
                ["Total Referrals", data.summary.total],
                ["Successful", data.summary.successful],
                ["Pending", data.summary.pending],
                ["Total Rewards", formatMoney(data.summary.totalRewards)],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-[18px] bg-[#fafafa] p-5">
                <p className="text-xs text-gray-500">{label}</p>
                <p className="mt-2 text-xl font-bold">{value}</p>
              </div>
            ))}
          </div>
          <section className="mt-7 rounded-[20px] border border-gray-100 p-5 sm:p-6">
            <h2 className="font-semibold">Your referral link</h2>
            <p className="mt-1 text-sm text-gray-500">
              Share your link with friends and track their progress here.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <span className="min-w-0 flex-1 break-all rounded-xl bg-[#fafafa] p-3 text-sm text-gray-600">
                {link}
              </span>
              <button
                onClick={() => void copy()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#e9f7ef] px-5 py-3 text-sm font-semibold text-[#24b565]"
              >
                <Copy size={16} /> {copied ? "Copied" : "Copy"}
              </button>
              <button
                onClick={() => void share()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#24b565] px-5 py-3 text-sm font-semibold text-white"
              >
                <Share2 size={16} /> Share
              </button>
            </div>
          </section>
          <section className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Referral Status</h2>
              <button
                onClick={() => setPage("status")}
                className="text-sm font-semibold text-[#24b565]"
              >
                See all
              </button>
            </div>
            {data.referrals.length ? (
              <div className="overflow-hidden rounded-[20px] border border-gray-100">
                {data.referrals.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelected(item)}
                    className="flex w-full items-center gap-4 border-b border-gray-100 p-4 text-left last:border-b-0 hover:bg-gray-50"
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${item.status === "COMPLETED" ? "bg-green-50 text-[#24b565]" : "bg-amber-50 text-amber-600"}`}
                    >
                      <ChevronRight size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-sm">
                        {item.refereeName}
                      </strong>
                      <small className="text-xs text-gray-500">
                        {new Date(item.createdAt).toLocaleDateString("en-NG", {
                          dateStyle: "medium",
                        })}
                      </small>
                    </span>
                    <span
                      className={`text-sm font-semibold ${item.status === "COMPLETED" ? "text-[#24b565]" : "text-amber-600"}`}
                    >
                      {item.status === "COMPLETED"
                        ? formatMoney(item.rewardAmount)
                        : "Pending"}
                    </span>
                    <ChevronRight size={16} className="text-gray-400" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-gray-100 p-8 text-center text-sm text-gray-500">
                No referrals yet.
              </p>
            )}
          </section>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => setPage("rewards")}
              className="flex items-center justify-between rounded-xl border border-gray-100 p-4 text-left text-sm font-medium"
            >
              Reward History <ChevronRight size={17} />
            </button>
            <button
              onClick={() => setPage("rules")}
              className="flex items-center justify-between rounded-xl border border-gray-100 p-4 text-left text-sm font-medium"
            >
              Programme Rules <ChevronRight size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
