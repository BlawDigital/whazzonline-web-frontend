import { RefreshCw, ShieldAlert } from 'lucide-react';
import { useGetFlaggedReferralsQuery } from '../../api/adminApi';

function accountLabel(account: {
  firstName: string | null;
  email: string | null;
  phone: string | null;
}) {
  return account.firstName || account.email || account.phone || 'Unknown account';
}

export function FlaggedReferralsPage() {
  const { data, isLoading, isError, refetch, isFetching } =
    useGetFlaggedReferralsQuery();

  return (
    <section>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-sm font-medium text-emerald-700">Referrals</p>
          <h2 className="mt-1 flex items-center gap-2 text-2xl font-semibold text-slate-950">
            <ShieldAlert aria-hidden="true" className="text-amber-600" size={23} />
            Flagged referrals
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Review referrals that have been flagged for investigation.
          </p>
        </div>
        <button
          aria-label="Refresh flagged referrals"
          className="grid h-10 w-10 place-items-center rounded-lg border border-slate-300 text-slate-700 hover:bg-white disabled:opacity-50"
          disabled={isFetching}
          onClick={() => void refetch()}
          type="button"
        >
          <RefreshCw
            className={isFetching ? 'animate-spin' : ''}
            aria-hidden="true"
            size={17}
          />
        </button>
      </header>

      {isLoading ? (
        <p className="py-10 text-sm text-slate-600">Loading flagged referrals…</p>
      ) : isError ? (
        <div className="py-10" role="alert">
          <p className="text-sm text-red-700">
            Could not load the referral queue. Check administrator access and try again.
          </p>
          <button
            className="mt-3 text-sm font-semibold text-emerald-800 underline"
            onClick={() => void refetch()}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : !data?.length ? (
        <p className="py-12 text-center text-sm text-slate-600">
          No flagged referrals are awaiting investigation.
        </p>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-200">
            {data.map((referral) => (
              <li className="p-5 sm:p-6" key={referral.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-950">
                      {referral.refereeName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Flagged{' '}
                      {referral.flaggedAt
                        ? new Date(referral.flaggedAt).toLocaleString()
                        : 'date unavailable'}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                    {referral.status}
                  </span>
                </div>
                <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                  {referral.flagReason || 'Flagged for administrator investigation.'}
                </p>
                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Referrer
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-slate-900">
                      {accountLabel(referral.referrer)}
                    </dd>
                    <dd className="break-all text-sm text-slate-600">
                      {referral.referrer.email ||
                        referral.referrer.phone ||
                        referral.referrer.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Referred account
                    </dt>
                    {referral.referee ? (
                      <>
                        <dd className="mt-1 text-sm font-medium text-slate-900">
                          {accountLabel(referral.referee)}
                        </dd>
                        <dd className="break-all text-sm text-slate-600">
                          {referral.referee.email ||
                            referral.referee.phone ||
                            referral.referee.id}
                        </dd>
                      </>
                    ) : (
                      <dd className="mt-1 text-sm text-slate-600">
                        Account details unavailable
                      </dd>
                    )}
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
