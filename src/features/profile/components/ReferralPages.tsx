import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  useGetReferralRewardsQuery,
  type Referral,
  type ReferralOverview,
} from "../api/profileFinanceApi";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { TransactionList, formatMoney } from "./TransactionList";

function Back({ onBack, title }: { onBack: () => void; title: string }) {
  return (
    <div className="mb-7">
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm font-medium text-[#24b565]"
      >
        <ChevronLeft size={16} /> Referrals
      </button>
      <h1 className="mt-4 text-2xl font-semibold">{title}</h1>
    </div>
  );
}

export function ReferralStatusPage({
  data,
  onBack,
  onSelect,
}: {
  data: ReferralOverview;
  onBack: () => void;
  onSelect: (item: Referral) => void;
}) {
  return (
    <>
      <Back onBack={onBack} title="Referral Status Details" />
      <div className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ["Total", data.summary.total],
            ["Successful", data.summary.successful],
            ["Pending", data.summary.pending],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="rounded-xl bg-[#f5faf7] p-5">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <h2 className="mb-4 mt-9 font-semibold">Referred accounts</h2>
      <div className="overflow-hidden rounded-[20px] border border-gray-100">
        {data.referrals.length ? (
          data.referrals.map((item) => (
            <button
              key={item.id}
              onClick={() => onSelect(item)}
              className="flex w-full items-center gap-4 border-b border-gray-100 p-5 text-left last:border-0 hover:bg-gray-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9f7ef] font-semibold text-[#24b565]">
                {item.refereeName.slice(0, 1)}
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
                className={`text-sm ${item.status === "COMPLETED" ? "text-[#24b565]" : "text-amber-600"}`}
              >
                {item.status === "COMPLETED"
                  ? formatMoney(item.rewardAmount)
                  : "Pending"}
              </span>
              <ChevronRight size={16} />
            </button>
          ))
        ) : (
          <p className="p-8 text-center text-sm text-gray-500">
            No referrals yet.
          </p>
        )}
      </div>
    </>
  );
}

export function ReferralRewardsPage({
  userId,
  onBack,
}: {
  userId: string;
  onBack: () => void;
}) {
  const { data, isLoading, isError, refetch } =
    useGetReferralRewardsQuery(userId);
  return (
    <>
      <Back onBack={onBack} title="Reward History" />
      {isLoading ? (
        <LoadingSkeleton variant="list" label="Loading reward history" />
      ) : isError ? (
        <p role="alert" className="text-sm">
          We couldn't load rewards.{" "}
          <button
            onClick={() => void refetch()}
            className="font-semibold text-[#24b565]"
          >
            Retry
          </button>
        </p>
      ) : (
        <TransactionList items={data ?? []} />
      )}
    </>
  );
}

const steps = [
  ["Referral activation", "Share your unique referral link with vendors."],
  [
    "Free first month",
    "A referred vendor gets the first month of their paid subscription free.",
  ],
  [
    "First three payments",
    "After that first month, the vendor completes three standard monthly payments.",
  ],
  [
    "Fourth payment reward",
    "The fourth qualifying payment is credited as a referral reward.",
  ],
  [
    "Recurring rewards",
    "After twelve further standard payments, the thirteenth is rewarded again for active referrals.",
  ],
] as const;

export function ReferralRulesPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <Back onBack={onBack} title="Programme Rules" />
      <p className="text-sm text-gray-600">
        This is how the referral programme is described in the mobile app.
        Eligibility and actual rewards depend on your account and confirmed
        backend activity.
      </p>
      <h2 className="mt-8 font-semibold">How it works</h2>
      <ol className="mt-4 space-y-3">
        {steps.map(([title, description], index) => (
          <li
            key={title}
            className="flex gap-4 rounded-xl border border-gray-100 p-4"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e9f7ef] text-sm font-semibold text-[#24b565]">
              {index + 1}
            </span>
            <span>
              <strong className="block text-sm">{title}</strong>
              <small className="mt-1 block text-sm text-gray-500">
                {description}
              </small>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
