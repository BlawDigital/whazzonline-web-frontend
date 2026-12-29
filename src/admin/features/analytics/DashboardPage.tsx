import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CircleDollarSign,
  ShoppingBag,
  Store,
  UsersRound,
  type LucideIcon,
} from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  type AdminDateRange,
  useGetAdminAccessQuery,
  useGetAdminOrderSummaryQuery,
  useGetAdminOrdersQuery,
  useGetAdminSystemAlertsQuery,
  useGetFinanceSummaryQuery,
  useGetPurchaserAnalyticsQuery,
  useGetUserAnalyticsQuery,
  type AdminOrderSummary,
} from '../../api/adminApi';
import { useGetCurrentUserQuery } from '../../api/authApi';

const ORDER_STATUSES = [
  { key: 'pending', label: 'Pending', color: '#f59e0b' },
  { key: 'processing', label: 'Processing', color: '#3b82f6' },
  { key: 'ready', label: 'Ready', color: '#8b5cf6' },
  { key: 'out_for_delivery', label: 'Out for delivery', color: '#06b6d4' },
  { key: 'delivered', label: 'Delivered', color: '#0b776b' },
  { key: 'rejected', label: 'Rejected', color: '#ef6a5b' },
] as const;

function number(value: number | undefined) {
  return value === undefined ? '—' : value.toLocaleString();
}

function money(value: number | undefined) {
  return value === undefined
    ? '—'
    : new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        maximumFractionDigits: 0,
      }).format(value);
}

function customerName(user: {
  firstName: string | null;
  lastName: string | null;
} | null, guestName: string) {
  return user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Customer'
    : guestName || 'Guest customer';
}

function statusLabel(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function chartPath(values: number[], maximum: number) {
  const width = 720;
  const height = 220;
  const left = 34;
  const right = 12;
  const top = 14;
  const bottom = 28;
  const usableWidth = width - left - right;
  const usableHeight = height - top - bottom;
  return values
    .map((value, index) => {
      const x = left + (values.length < 2 ? 0 : (index / (values.length - 1)) * usableWidth);
      const y = top + usableHeight - (value / maximum) * usableHeight;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

function TrendChart({
  summary,
  signupTrend,
  canReadOrders,
  loading,
  error,
  rangeLabel,
}: {
  summary: AdminOrderSummary | undefined;
  signupTrend: Array<{ date: string; count: number }> | undefined;
  canReadOrders: boolean;
  loading: boolean;
  error: boolean;
  rangeLabel: string;
}) {
  const orderDays = summary?.trend ?? (signupTrend ?? []).slice(-7).map(({ date }) => ({
    date,
    orders: 0,
    delivered: 0,
    paidRevenue: 0,
  }));
  const signupCounts = new Map((signupTrend ?? []).map(({ date, count }) => [date, count]));
  const series = [
    ...(signupTrend
      ? [{
          label: 'New users',
          color: '#f47f6b',
          values: orderDays.map(({ date }) => signupCounts.get(date) ?? 0),
        }]
      : []),
    ...(canReadOrders && summary
      ? [
          {
            label: 'Orders',
            color: '#38b8c5',
            values: orderDays.map(({ orders }) => orders),
          },
          {
            label: 'Delivered',
            color: '#0b776b',
            values: orderDays.map(({ delivered }) => delivered),
          },
        ]
      : []),
  ];
  const maximum = Math.max(1, ...series.flatMap(({ values }) => values));

  return (
    <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Activity overview</h3>
          <p className="mt-1 text-xs text-slate-500">
            Daily activity for {rangeLabel.toLowerCase()}
          </p>
        </div>
        <Link
          className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 hover:underline"
          to="/admin/analytics"
        >
          View analytics <ArrowUpRight aria-hidden="true" size={14} />
        </Link>
      </div>
      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading activity…</p>
      ) : error ? (
        <p className="mt-6 text-sm text-red-700" role="alert">
          Could not load activity metrics.
        </p>
      ) : !orderDays.length ? (
        <p className="mt-6 text-sm text-slate-500">No recent activity is available.</p>
      ) : (
        <>
          <div className="mt-3 overflow-hidden">
            <svg
              aria-label={`Daily new users, orders, and delivered orders for ${rangeLabel.toLowerCase()}`}
              className="h-[220px] w-full"
              preserveAspectRatio="none"
              role="img"
              viewBox="0 0 720 220"
            >
              {[0, 0.5, 1].map((fraction) => {
                const y = 14 + (1 - fraction) * 178;
                return (
                  <g key={fraction}>
                    <line
                      stroke="#e8eef0"
                      strokeDasharray="3 4"
                      x1="34"
                      x2="708"
                      y1={y}
                      y2={y}
                    />
                    <text fill="#94a3b8" fontSize="10" x="0" y={y + 3}>
                      {Math.round(maximum * fraction)}
                    </text>
                  </g>
                );
              })}
              {series.map((item) => (
                <g key={item.label}>
                  <path
                    d={chartPath(item.values, maximum)}
                    fill="none"
                    stroke={item.color}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                  {item.values.map((value, index) => {
                    const x = 34 + (index / Math.max(1, item.values.length - 1)) * 674;
                    const y = 14 + 178 - (value / maximum) * 178;
                    return (
                      <circle
                        cx={x}
                        cy={y}
                        fill="white"
                        key={`${item.label}-${index}`}
                        r="3"
                        stroke={item.color}
                        strokeWidth="2"
                      >
                        <title>{`${item.label}: ${value}`}</title>
                      </circle>
                    );
                  })}
                </g>
              ))}
              {orderDays.map(({ date }, index) => {
                const x = 34 + (index / Math.max(1, orderDays.length - 1)) * 674;
                return (
                  <text
                    fill="#64748b"
                    fontSize="10"
                    key={date}
                    textAnchor="middle"
                    x={x}
                    y="213"
                  >
                    {new Date(`${date}T00:00:00`).toLocaleDateString('en-NG', {
                      weekday: 'short',
                    })}
                  </text>
                );
              })}
            </svg>
          </div>
          <ul aria-label="Chart legend" className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
            {series.map(({ label, color }) => (
              <li className="inline-flex items-center gap-2 text-[10px] text-slate-600" key={label}>
                <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: color }} />
                {label}
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

function OrderStatusChart({
  summary,
  loading,
  error,
  canReadOrders,
}: {
  summary: AdminOrderSummary | undefined;
  loading: boolean;
  error: boolean;
  canReadOrders: boolean;
}) {
  const statusCounts = summary?.statusCounts ?? {};
  const segments = ORDER_STATUSES.map((status) => ({
    ...status,
    count: statusCounts[status.key] ?? 0,
  })).filter((status) => status.count > 0);
  const total = segments.reduce((sum, status) => sum + status.count, 0);
  let cursor = 0;
  const gradient = total
    ? `conic-gradient(${segments.map((status) => {
        const start = cursor;
        cursor += (status.count / total) * 100;
        return `${status.color} ${start}% ${cursor}%`;
      }).join(', ')})`
    : '#e2e8f0';

  return (
    <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
      <h3 className="text-sm font-semibold text-slate-900">Orders by status</h3>
      <p className="mt-1 text-xs text-slate-500">Orders created during the reporting period</p>
      {loading ? (
        <p className="mt-6 text-sm text-slate-500">Loading order status…</p>
      ) : !canReadOrders ? (
        <p className="mt-6 text-sm text-slate-500">Order metrics are not available for your role.</p>
      ) : error ? (
        <p className="mt-6 text-sm text-red-700" role="alert">Could not load order status.</p>
      ) : (
        <>
          <div className="mt-5 flex justify-center">
            <div
              aria-label={`${number(total)} total orders`}
              className="grid size-36 place-items-center rounded-full"
              role="img"
              style={{ background: gradient }}
            >
              <div className="grid size-20 place-content-center rounded-full bg-white text-center">
                <span className="text-lg font-semibold text-slate-950">{number(total)}</span>
                <span className="text-[9px] uppercase tracking-wide text-slate-500">Orders</span>
              </div>
            </div>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2">
            {ORDER_STATUSES.map((status) => (
              <li className="flex min-w-0 items-center gap-1.5 text-[10px] text-slate-600" key={status.key}>
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: status.color }} />
                <span className="truncate">{status.label}</span>
                <span className="ml-auto font-medium text-slate-800">{number(statusCounts[status.key] ?? 0)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

export function DashboardPage() {
  const { reportingRange } = useOutletContext<{
    reportingRange: AdminDateRange & { label: string };
  }>();
  const dateRange: AdminDateRange = {
    from: reportingRange.from,
    to: reportingRange.to,
  };
  const currentUser = useGetCurrentUserQuery();
  const access = useGetAdminAccessQuery();
  const permissions = access.data?.permissions ?? [];
  const canReadAnalytics = permissions.includes('analytics:read');
  const canReadFinance = permissions.includes('transactions:read');
  const canReadOrders = permissions.includes('orders:read');
  const users = useGetUserAnalyticsQuery(dateRange, { skip: !canReadAnalytics });
  const purchasers = useGetPurchaserAnalyticsQuery(dateRange, { skip: !canReadAnalytics });
  const finance = useGetFinanceSummaryQuery(dateRange, { skip: !canReadFinance });
  const orderSummary = useGetAdminOrderSummaryQuery(dateRange, { skip: !canReadOrders });
  const orders = useGetAdminOrdersQuery(
    { page: 1, pageSize: 5 },
    { skip: !canReadOrders },
  );
  const alerts = useGetAdminSystemAlertsQuery(undefined, { skip: !canReadAnalytics });

  const cards: Array<{
    label: string;
    value: string;
    Icon: LucideIcon;
    detail: string;
  }> = [
    {
      label: 'Total revenue',
      value: money(finance.data?.netRevenue),
      Icon: CircleDollarSign,
      detail: 'Net recorded revenue in period',
    },
    {
      label: 'Active users',
      value: number(users.data?.activeUsers),
      Icon: UsersRound,
      detail: 'Active accounts',
    },
    {
      label: 'Active purchasers',
      value: number(purchasers.data?.uniquePurchasers),
      Icon: ShoppingBag,
      detail: 'Unique paid purchasers in period',
    },
    {
      label: 'Active vendors',
      value: number(users.data?.vendors),
      Icon: Store,
      detail: 'Registered vendor accounts',
    },
    {
      label: 'Total transactions',
      value: number(orderSummary.data?.totalOrders),
      Icon: Activity,
      detail: 'Orders created in period',
    },
  ];

  const recentOrders = orders.data?.orders ?? [];
  const recentAlerts = alerts.data?.alerts.slice(0, 3) ?? [];
  const displayName = currentUser.data?.firstName || 'Admin';

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold leading-7 text-slate-950">
            Welcome back, {displayName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s what is happening in Whazzonline today.
          </p>
        </div>
        <p className="text-xs text-slate-500">
          Updated {new Date().toLocaleDateString('en-NG')}
        </p>
      </header>

      {access.isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
          Could not verify dashboard permissions. Metrics are unavailable.
        </p>
      )}

      <section
        aria-label="Platform overview"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      >
        {cards.map(({ label, value, Icon, detail }) => (
          <article
            className="flex min-h-[112px] items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-[0_1px_4px_rgba(16,24,40,0.04)]"
            key={label}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-800">
              <Icon aria-hidden="true" size={19} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </p>
              <p className="mt-1 truncate text-xl font-semibold text-slate-950">{value}</p>
              <p className="mt-0.5 truncate text-[10px] text-slate-400">{detail}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.8fr)]">
        <TrendChart
          canReadOrders={canReadOrders}
          error={Boolean((canReadOrders && orderSummary.isError) || (canReadAnalytics && users.isError))}
          loading={(canReadOrders && orderSummary.isLoading) || (canReadAnalytics && users.isLoading)}
          rangeLabel={reportingRange.label}
          signupTrend={canReadAnalytics ? users.data?.signupTrend : undefined}
          summary={canReadOrders ? orderSummary.data : undefined}
        />
        <OrderStatusChart
          canReadOrders={canReadOrders}
          error={orderSummary.isError}
          loading={canReadOrders && orderSummary.isLoading}
          summary={orderSummary.data}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.8fr)]">
        <article className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Recent orders</h3>
              <p className="mt-1 text-xs text-slate-500">Latest recorded transactions</p>
            </div>
            {canReadOrders && (
              <Link className="text-xs font-medium text-emerald-800 hover:underline" to="/admin/orders">
                View all
              </Link>
            )}
          </div>
          {!canReadOrders ? (
            <p className="p-5 text-sm text-slate-500">Order access is not available for your role.</p>
          ) : orders.isLoading ? (
            <p className="p-5 text-sm text-slate-500">Loading recent orders…</p>
          ) : orders.isError ? (
            <p className="p-5 text-sm text-red-700" role="alert">Could not load recent orders.</p>
          ) : !recentOrders.length ? (
            <p className="p-5 text-sm text-slate-500">No recent orders found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Amount</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="max-w-32 truncate px-5 py-3 font-medium text-slate-900">
                        <Link className="hover:text-emerald-800" to={`/admin/orders/${encodeURIComponent(order.id)}`}>
                          {order.id}
                        </Link>
                      </td>
                      <td className="max-w-40 truncate px-5 py-3 text-slate-600">
                        {customerName(order.user, [order.guestFirstName, order.guestLastName].filter(Boolean).join(' '))}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 font-medium text-slate-900">{money(order.total)}</td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-800">
                          {statusLabel(order.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('en-NG')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden="true" className="text-amber-600" size={17} />
              <h3 className="text-sm font-semibold text-slate-900">System alerts</h3>
            </div>
            {canReadAnalytics && (
              <Link className="text-[10px] font-medium text-emerald-800 hover:underline" to="/admin/alerts">
                View all
              </Link>
            )}
          </div>
          {!canReadAnalytics ? (
            <p className="mt-4 text-xs text-slate-500">Alert access is not available for your role.</p>
          ) : alerts.isLoading ? (
            <p className="mt-4 text-xs text-slate-500">Loading alerts…</p>
          ) : alerts.isError ? (
            <p className="mt-4 text-xs text-red-700" role="alert">Could not load system alerts.</p>
          ) : recentAlerts.length === 0 ? (
            <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-900">
              No active operational alerts.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recentAlerts.map((alert) => (
                <li key={alert.id}>
                  <Link
                    className="flex items-start gap-3 py-3 hover:bg-slate-50"
                    to={
                      alert.href.startsWith('/admin')
                        ? alert.href
                        : `/admin${alert.href}`
                    }
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-1 size-2 shrink-0 rounded-full ${
                        alert.severity === 'CRITICAL'
                          ? 'bg-red-500'
                          : alert.severity === 'WARNING'
                            ? 'bg-amber-500'
                            : 'bg-sky-500'
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block line-clamp-2 text-xs font-medium text-slate-800">{alert.title}</span>
                      <span className="mt-1 block text-[10px] text-slate-400">
                        {new Date(alert.createdAt).toLocaleDateString('en-NG')}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </section>
  );
}
