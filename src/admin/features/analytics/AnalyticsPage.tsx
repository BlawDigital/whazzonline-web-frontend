import { useGetPurchaserAnalyticsQuery, useGetUserAnalyticsQuery } from '../../api/adminApi';

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
    </article>
  );
}

function percentage(value: number) {
  return `${value.toFixed(2)}%`;
}

export function AnalyticsPage() {
  const users = useGetUserAnalyticsQuery();
  const purchasers = useGetPurchaserAnalyticsQuery();

  if (users.isLoading || purchasers.isLoading) {
    return <p className="p-8 text-sm text-slate-600">Loading analytics…</p>;
  }
  if (users.isError || purchasers.isError || !users.data || !purchasers.data) {
    return (
      <div className="space-y-3" role="alert">
        <h2 className="text-2xl font-semibold text-slate-950">Analytics unavailable</h2>
        <p className="text-sm text-red-700">
          Could not load the analytics data. Check administrator access and retry.
        </p>
        <button
          className="text-sm font-semibold text-emerald-800 underline"
          onClick={() => {
            void users.refetch();
            void purchasers.refetch();
          }}
          type="button"
        >
          Retry
        </button>
      </div>
    );
  }

  const userMetrics = users.data;
  const purchaserMetrics = purchasers.data;

  return (
    <section className="space-y-7">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Insights</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">User analytics</h2>
        <p className="mt-2 text-sm text-slate-600">
          Account growth and paid-purchase metrics based on records currently captured by Whazzonline.
        </p>
      </header>

      <section aria-label="User metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="All users" value={userMetrics.totalUsers.toLocaleString()} />
        <Metric label="Active accounts" value={userMetrics.activeUsers.toLocaleString()} />
        <Metric label="Buyers" value={userMetrics.buyers.toLocaleString()} />
        <Metric label="Vendors" value={userMetrics.vendors.toLocaleString()} />
        <Metric label="New accounts (30 days)" value={userMetrics.newUsersLast30Days.toLocaleString()} />
        <Metric label="Unique purchasers" value={purchaserMetrics.uniquePurchasers.toLocaleString()} />
        <Metric label="Paid orders" value={purchaserMetrics.paidOrders.toLocaleString()} />
        <Metric label="Repeat purchase rate" value={percentage(purchaserMetrics.repeatPurchaseRate)} />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-950">Account signups</h3>
          <p className="mt-1 text-sm text-slate-500">Daily registrations over the last 30 days</p>
          {userMetrics.dataCoverage.signupTrendTruncated && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
              The chart is capped at 10,000 recent registration records.
            </p>
          )}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {userMetrics.signupTrend.slice(-14).map(({ date, count }) => (
              <div className="rounded-lg bg-slate-50 p-3" key={date}>
                <p className="text-xs text-slate-500">{date}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{count}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-950">Purchaser conversion funnel</h3>
          <p className="mt-1 text-sm text-slate-500">Tracked order states and available events</p>
          <ol className="mt-5 space-y-3">
            {[
              ['Active buyer accounts', purchaserMetrics.funnel.activeUsers],
              ['Viewed a product', purchaserMetrics.funnel.viewedProduct],
              ['Added to cart', purchaserMetrics.funnel.addedToCart],
              ['Placed a paid order', purchaserMetrics.funnel.ordered],
              ['Paid', purchaserMetrics.funnel.paid],
            ].map(([label, value]) => (
              <li className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm" key={String(label)}>
                <span className="text-slate-700">{label}</span>
                <span className="font-semibold text-slate-950">
                  {value === null ? 'Not tracked' : Number(value).toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
          {(!purchaserMetrics.dataCoverage.productViews || !purchaserMetrics.dataCoverage.cartEvents) && (
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Product-view and cart funnel events are not currently stored, so those conversion steps cannot yet be calculated.
            </p>
          )}
        </article>
      </section>

      {(!userMetrics.dataCoverage.loginActivity ||
        !userMetrics.dataCoverage.retention ||
        !purchaserMetrics.dataCoverage.refundAmounts) && (
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          Login-based engagement, session retention, and refund-adjusted revenue are not available in the current core data model.
        </p>
      )}
    </section>
  );
}
