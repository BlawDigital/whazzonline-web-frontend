import { useState } from 'react';
import { useGetAdminReferralsQuery } from '../../api/adminApi';

const statuses = [
  'COMPLETED',
  'PENDING',
  'QUALIFIED',
  'REWARDED',
  'INELIGIBLE',
  'VOIDED',
];

function accountName(account: {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  id: string;
}) {
  return (
    [account.firstName, account.lastName].filter(Boolean).join(' ') ||
    account.email ||
    account.phone ||
    account.id
  );
}

function dateLabel(value: string | null) {
  return value ? new Date(value).toLocaleString() : 'Not recorded';
}

export function ReferralsPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [flagged, setFlagged] = useState<'all' | 'flagged' | 'unflagged'>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const referrals = useGetAdminReferralsQuery({
    search: search.trim() || undefined,
    status: status || undefined,
    flagged,
    from: from ? `${from}T00:00:00.000Z` : undefined,
    to: to ? `${to}T23:59:59.999Z` : undefined,
    page,
    pageSize: 25,
  });
  const pageCount = Math.max(
    1,
    Math.ceil((referrals.data?.total ?? 0) / (referrals.data?.pageSize ?? 25)),
  );
  const statusCounts = referrals.data?.statusCounts ?? {};

  return (
    <section className="space-y-5">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Referrals</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-950">All referral records</h1>
        <p className="mt-2 text-sm text-slate-600">
          Review recorded referral status, milestones, participants, and flags.
        </p>
      </header>

      <section aria-label="Referral totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Matching records', referrals.data?.total],
          ['Flagged', referrals.data?.flaggedCount],
          ['Pending', statusCounts.PENDING ?? 0],
          ['Qualified', statusCounts.QUALIFIED ?? 0],
        ].map(([label, count]) => (
          <article className="rounded-xl border border-slate-200 bg-white p-4" key={label}>
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">
              {count === undefined ? '—' : Number(count).toLocaleString()}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-5">
        <label className="text-xs font-medium text-slate-600">
          Search
          <input
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Referral, account, email, or phone"
            value={search}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Status
          <select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
            value={status}
          >
            <option value="">All statuses</option>
            {statuses.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-600">
          Review state
          <select
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            onChange={(event) => {
              setPage(1);
              setFlagged(event.target.value as typeof flagged);
            }}
            value={flagged}
          >
            <option value="all">All referrals</option>
            <option value="flagged">Flagged</option>
            <option value="unflagged">Not flagged</option>
          </select>
        </label>
        <label className="text-xs font-medium text-slate-600">
          Created from
          <input
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            onChange={(event) => {
              setPage(1);
              setFrom(event.target.value);
            }}
            type="date"
            value={from}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Created to
          <input
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            onChange={(event) => {
              setPage(1);
              setTo(event.target.value);
            }}
            type="date"
            value={to}
          />
        </label>
      </section>

      {referrals.isLoading ? (
        <p className="p-8 text-sm text-slate-600">Loading referral records…</p>
      ) : referrals.isError ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">
          Could not load referral records. Check administrator access and try again.
        </p>
      ) : !referrals.data?.referrals.length ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          No referral records match these filters.
        </p>
      ) : (
        <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Referral</th>
                <th className="px-4 py-3">Referrer</th>
                <th className="px-4 py-3">Referred account</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Qualified</th>
                <th className="px-4 py-3">Completed</th>
                <th className="px-4 py-3">Status / flag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {referrals.data.referrals.map((referral) => (
                <tr className={referral.flaggedAt ? 'bg-amber-50/50' : ''} key={referral.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{referral.id}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Reward recorded: NGN {referral.rewardAmount.toLocaleString()}
                    </p>
                  </td>
                  <td className="px-4 py-3">{accountName(referral.referrer)}</td>
                  <td className="px-4 py-3">
                    {referral.referee ? accountName(referral.referee) : referral.refereeName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{dateLabel(referral.createdAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{dateLabel(referral.qualifiedAt)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{dateLabel(referral.completedAt)}</td>
                  <td className="max-w-56 px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium">
                      {referral.status}
                    </span>
                    {referral.flaggedAt && (
                      <p className="mt-2 text-xs text-amber-900">
                        Flagged {dateLabel(referral.flaggedAt)}
                        {referral.flagReason ? ` · ${referral.flagReason}` : ''}
                      </p>
                    )}
                    {referral.statusReason && (
                      <p className="mt-1 text-xs text-slate-500">{referral.statusReason}</p>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
            <span>{referrals.data.total.toLocaleString()} referrals</span>
            <div className="flex items-center gap-2">
              <button
                className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                type="button"
              >
                Previous
              </button>
              <span>{page} / {pageCount}</span>
              <button
                className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40"
                disabled={page >= pageCount}
                onClick={() => setPage((value) => value + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      )}
    </section>
  );
}
