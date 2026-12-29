import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Store } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetAdminAccessQuery,
  useGetAdminVendorAnalyticsQuery,
  useGetAdminVendorOrdersQuery,
  useGetAdminVendorProductsQuery,
  useGetAdminVendorQuery,
  useGetAdminVendorReferralsQuery,
  useGetAdminVendorReportsQuery,
  useGetAdminVendorsQuery,
  useSetAdminVendorReviewMutation,
} from '../../api/adminApi';
import { VendorActivityTab } from './VendorActivityTab';
import { VendorAuditTab } from './VendorAuditTab';
import { VendorNotesTab } from './VendorNotesTab';

type VendorTab =
  | 'profile'
  | 'products'
  | 'orders'
  | 'referrals'
  | 'reports'
  | 'activity'
  | 'notes'
  | 'audit';
const tabs: Array<{ id: VendorTab; label: string }> = [
  { id: 'profile', label: 'Profile' },
  { id: 'products', label: 'Products' },
  { id: 'orders', label: 'Orders' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'reports', label: 'Reports' },
  { id: 'activity', label: 'Activity' },
  { id: 'notes', label: 'Notes' },
  { id: 'audit', label: 'Audit' },
];

function money(value: number | null | undefined) {
  return value == null
    ? 'Not available'
    : new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        maximumFractionDigits: 0,
      }).format(value);
}

function dateLabel(value: string | null | undefined) {
  return value ? new Date(value).toLocaleDateString('en-NG') : 'Not available';
}

function vendorStatusClass(status: string) {
  if (status === 'APPROVED') return 'bg-emerald-50 text-emerald-800';
  if (status === 'REJECTED') return 'bg-red-50 text-red-700';
  if (status === 'PENDING') return 'bg-amber-50 text-amber-800';
  return 'bg-slate-100 text-slate-700';
}

function PersonName({
  firstName,
  lastName,
  email,
}: {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}) {
  return [firstName, lastName].filter(Boolean).join(' ') || email || 'Unknown account';
}

export function VendorsPage() {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const [search, setSearch] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState<VendorTab>('profile');
  const [reviewReason, setReviewReason] = useState('');
  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchDraft.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchDraft]);
  const access = useGetAdminAccessQuery();
  const canWrite = access.data?.permissions.includes('users:write') ?? false;
  const canReadAudit = access.data?.permissions.includes('audit:read') ?? false;
  const canExportAudit = access.data?.permissions.includes('audit:export') ?? false;
  const vendors = useGetAdminVendorsQuery(
    { search: search || undefined, status: status || undefined, page, pageSize: 15 },
    { skip: Boolean(userId) },
  );
  const analytics = useGetAdminVendorAnalyticsQuery(undefined, { skip: Boolean(userId) });
  const profile = useGetAdminVendorQuery(userId ?? '', { skip: !userId });
  const products = useGetAdminVendorProductsQuery(userId ?? '', {
    skip: !userId || tab !== 'products',
  });
  const orders = useGetAdminVendorOrdersQuery(userId ?? '', {
    skip: !userId || tab !== 'orders',
  });
  const referrals = useGetAdminVendorReferralsQuery(userId ?? '', {
    skip: !userId || tab !== 'referrals',
  });
  const reports = useGetAdminVendorReportsQuery(userId ?? '', {
    skip: !userId || tab !== 'reports',
  });
  const [updateReview, reviewMutation] = useSetAdminVendorReviewMutation();
  const vendor = profile.data;
  const pageCount = Math.max(1, Math.ceil((vendors.data?.total ?? 0) / 15));
  const analyticsData = analytics.data;
  const reviewStatuses = [
    { label: 'Approved', key: 'APPROVED', color: '#059669' },
    { label: 'Pending', key: 'PENDING', color: '#f59e0b' },
    { label: 'Rejected', key: 'REJECTED', color: '#ef4444' },
    { label: 'Draft', key: 'DRAFT', color: '#94a3b8' },
  ].map((item) => ({
    ...item,
    count: analyticsData?.statusCounts[item.key] ?? 0,
  }));
  const statusTotal = reviewStatuses.reduce((sum, item) => sum + item.count, 0);
  let statusOffset = 0;
  const statusGradient = statusTotal
    ? `conic-gradient(${reviewStatuses
        .map((item) => {
          const start = (statusOffset / statusTotal) * 360;
          statusOffset += item.count;
          return `${item.color} ${start}deg ${(statusOffset / statusTotal) * 360}deg`;
        })
        .join(', ')})`
    : 'conic-gradient(#e2e8f0 0deg 360deg)';

  async function setReview(reviewStatus: 'PENDING' | 'APPROVED' | 'REJECTED') {
    if (!userId) return;
    setFeedback('');
    try {
      await updateReview({
        userId,
        status: reviewStatus,
        reason: reviewStatus === 'REJECTED' ? reviewReason : undefined,
      }).unwrap();
      setReviewReason('');
      setFeedback(`Vendor review updated to ${reviewStatus.toLowerCase()}.`);
    } catch {
      setFeedback('Could not update vendor review. Check the reason and try again.');
    }
  }

  if (userId) {
    return (
      <section className="space-y-5">
        {profile.isLoading ? (
          <p className="rounded-xl border border-slate-100 bg-white p-8 text-sm text-slate-600">Loading vendor profile…</p>
        ) : profile.isError || !vendor ? (
          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <p className="text-sm text-red-700" role="alert">Could not load this vendor profile.</p>
            <button className="mt-3 text-sm text-emerald-800 underline" onClick={() => void profile.refetch()} type="button">Retry</button>
          </div>
        ) : (
          <>
            <button
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-800"
              onClick={() => navigate('/admin/vendors')}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={16} /> Back to vendors
            </button>
            <article className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
              {vendor.bannerUrl && (
                <img alt="" className="h-36 w-full object-cover" src={vendor.bannerUrl} />
              )}
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 items-center gap-4">
                  {vendor.logoUrl ? (
                    <img alt="" className="size-16 shrink-0 rounded-xl border border-slate-100 object-cover" src={vendor.logoUrl} />
                  ) : (
                    <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                      <Store size={25} />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-emerald-800">{vendor.category} · {vendor.subCategory}</p>
                    <h1 className="mt-1 truncate text-xl font-semibold text-slate-950">{vendor.storeName}</h1>
                    <p className="mt-1 text-xs text-slate-500">
                      {PersonName(vendor.user)} · {vendor.user.email || vendor.user.phone || 'No contact details'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Vendor since {dateLabel(vendor.createdAt)}</p>
                  </div>
                </div>
                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${vendorStatusClass(vendor.reviewStatus)}`}>
                  {vendor.reviewStatus}
                </span>
              </div>
              <div className="flex gap-1 overflow-x-auto border-t border-slate-100 px-4" role="tablist" aria-label="Vendor profile sections">
                {tabs
                  .filter((item) => item.id !== 'audit' || canReadAudit)
                  .map((item) => (
                  <button
                    aria-selected={tab === item.id}
                    className={`shrink-0 border-b-2 px-3 py-3 text-xs ${tab === item.id ? 'border-emerald-700 font-semibold text-emerald-800' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
                    key={item.id}
                    onClick={() => {
                      setTab(item.id);
                      setFeedback('');
                    }}
                    role="tab"
                    type="button"
                  >
                    {item.label}
                  </button>
                  ))}
              </div>
            </article>

            {feedback && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{feedback}</p>}

            {tab === 'profile' && (
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(270px,0.8fr)]">
                <div className="space-y-4">
                  <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      ['Products', vendor.metrics.productCount.toLocaleString()],
                      ['Orders', vendor.metrics.totalOrders.toLocaleString()],
                      ['Paid orders', vendor.metrics.paidOrders.toLocaleString()],
                      ['Gross sales', money(vendor.metrics.grossSales)],
                    ].map(([label, value]) => (
                      <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm" key={label}>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
                      </article>
                    ))}
                  </section>
                  <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-semibold text-slate-900">Business information</h2>
                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div><dt className="text-xs text-slate-500">Business type</dt><dd className="mt-1 text-sm">{vendor.sellerType || 'Not provided'}</dd></div>
                      <div><dt className="text-xs text-slate-500">Category</dt><dd className="mt-1 text-sm">{vendor.category} / {vendor.subCategory}</dd></div>
                      <div><dt className="text-xs text-slate-500">Setup completed</dt><dd className="mt-1 text-sm">{vendor.setupCompleted ? 'Yes' : 'No'}</dd></div>
                      <div><dt className="text-xs text-slate-500">Submitted for review</dt><dd className="mt-1 text-sm">{dateLabel(vendor.submittedAt)}</dd></div>
                      <div><dt className="text-xs text-slate-500">Representative</dt><dd className="mt-1 text-sm">{vendor.representativeName || vendor.user.firstName || 'Not provided'}</dd></div>
                      <div><dt className="text-xs text-slate-500">Representative role</dt><dd className="mt-1 text-sm">{vendor.representativeRole || 'Not provided'}</dd></div>
                    </dl>
                    <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">About the business</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{vendor.about || vendor.description || 'No business description provided.'}</p>
                    {vendor.representativeBio && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{vendor.representativeBio}</p>}
                  </section>
                </div>
                <aside className="space-y-4">
                  <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-start gap-3">
                      <MapPin aria-hidden="true" className="mt-0.5 text-emerald-800" size={17} />
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900">Business location</h2>
                        <p className="mt-2 text-sm leading-5 text-slate-600">
                          {[vendor.address, vendor.landmark, vendor.city, vendor.state, vendor.user.countryCode]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                        <a
                          className="mt-3 inline-block text-xs font-medium text-emerald-800 underline"
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([vendor.address, vendor.city, vendor.state].filter(Boolean).join(', '))}`}
                          rel="noreferrer"
                          target="_blank"
                        >
                          Open address in Maps
                        </a>
                      </div>
                    </div>
                  </section>
                  <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                    <h2 className="text-sm font-semibold text-slate-900">Review decision</h2>
                    {canWrite ? (
                      <div className="mt-3 space-y-3">
                        {vendor.reviewStatus === 'REJECTED' && (
                          <label className="block text-xs text-slate-600">
                            Decision reason
                            <input
                              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                              onChange={(event) => setReviewReason(event.target.value)}
                              placeholder="Required when rejecting"
                              value={reviewReason}
                            />
                          </label>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <button
                            className="rounded-md bg-emerald-800 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                            disabled={reviewMutation.isLoading || vendor.reviewStatus === 'APPROVED'}
                            onClick={() => void setReview('APPROVED')}
                            type="button"
                          >
                            Approve
                          </button>
                          <button
                            className="rounded-md border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-800 disabled:opacity-50"
                            disabled={reviewMutation.isLoading}
                            onClick={() => void setReview('PENDING')}
                            type="button"
                          >
                            Mark pending
                          </button>
                          <button
                            className="rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50"
                            disabled={reviewMutation.isLoading || !reviewReason.trim()}
                            onClick={() => void setReview('REJECTED')}
                            type="button"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-500">You do not have permission to change vendor review status.</p>
                    )}
                  </section>
                </aside>
              </div>
            )}

            {tab === 'products' && (
              <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
                {products.isLoading ? <p className="p-6 text-sm text-slate-500">Loading products…</p> :
                products.isError ? <p className="p-6 text-sm text-red-700" role="alert">Could not load vendor products.</p> :
                !products.data?.length ? <p className="p-6 text-sm text-slate-500">No products found for this vendor.</p> : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr>
                        <th className="px-4 py-3 font-medium">Product</th><th className="px-4 py-3 font-medium">Category</th><th className="px-4 py-3 font-medium">Price</th><th className="px-4 py-3 font-medium">Stock</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Updated</th>
                      </tr></thead>
                      <tbody className="divide-y divide-slate-100">{products.data.map((product) => (
                        <tr key={product.id}>
                          <td className="px-4 py-3"><span className="flex items-center gap-2">
                            {product.imageUrls[0] && <img alt="" className="size-9 rounded object-cover" src={product.imageUrls[0]} />}
                            <span><span className="font-medium text-slate-900">{product.name}</span><span className="mt-1 block text-[10px] text-slate-500">{product.brand || product.id}</span></span>
                          </span></td>
                          <td className="px-4 py-3 text-slate-600">{product.mainCategory || product.category}</td>
                          <td className="whitespace-nowrap px-4 py-3">{money(product.unitPrice)}</td>
                          <td className="px-4 py-3">{product.quantity.toLocaleString()}</td>
                          <td className="px-4 py-3">{product.status}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-500">{dateLabel(product.updatedAt)}</td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {tab === 'orders' && (
              <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
                {orders.isLoading ? <p className="p-6 text-sm text-slate-500">Loading vendor orders…</p> :
                orders.isError ? <p className="p-6 text-sm text-red-700" role="alert">Could not load vendor orders.</p> :
                !orders.data?.orders.length ? <p className="p-6 text-sm text-slate-500">No orders found for this vendor.</p> : (
                  <>
                    {orders.data.truncated && <p className="bg-amber-50 p-3 text-xs text-amber-900">Showing the latest 100 orders. Total matching orders: {orders.data.total.toLocaleString()}.</p>}
                    <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-xs">
                      <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3 font-medium">Order</th><th className="px-4 py-3 font-medium">Purchaser</th><th className="px-4 py-3 font-medium">Items</th><th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Payment</th><th className="px-4 py-3 font-medium">Amount</th><th className="px-4 py-3 font-medium">Status</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">{orders.data.orders.map((order) => (
                        <tr key={order.id}><td className="max-w-32 truncate px-4 py-3 font-medium">{order.id}</td><td className="px-4 py-3">{PersonName(order.user ?? { firstName: null, lastName: null, email: null })}</td><td className="max-w-44 truncate px-4 py-3">{order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</td><td className="whitespace-nowrap px-4 py-3">{dateLabel(order.createdAt)}</td><td className="px-4 py-3">{order.paymentStatus}</td><td className="whitespace-nowrap px-4 py-3 font-medium">{money(order.vendorTotal)}</td><td className="px-4 py-3">{order.status}</td></tr>
                      ))}</tbody>
                    </table></div>
                  </>
                )}
              </section>
            )}

            {tab === 'referrals' && (
              <section className="space-y-4">
                {referrals.isLoading ? <p className="text-sm text-slate-500">Loading vendor referrals…</p> :
                referrals.isError ? <p className="text-sm text-red-700" role="alert">Could not load vendor referrals.</p> : (
                  <>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                      {Object.entries(referrals.data?.counts ?? {}).map(([label, count]) => (
                        <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm" key={label}>
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                          <p className="mt-2 text-lg font-semibold text-slate-950">{count.toLocaleString()}</p>
                        </article>
                      ))}
                      {!Object.keys(referrals.data?.counts ?? {}).length && (
                        <article className="rounded-xl border border-slate-100 bg-white p-4 text-sm text-slate-500">No referral totals recorded.</article>
                      )}
                    </div>
                    {!referrals.data?.referrals.length ? <p className="rounded-xl border border-slate-100 bg-white p-6 text-sm text-slate-500">No referrals found for this vendor account.</p> : (
                      <div className="overflow-x-auto rounded-xl border border-slate-100 bg-white">
                        <table className="w-full min-w-[650px] text-left text-xs">
                          <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3 font-medium">Referee</th><th className="px-4 py-3 font-medium">Created</th><th className="px-4 py-3 font-medium">Qualified</th><th className="px-4 py-3 font-medium">Completed</th><th className="px-4 py-3 font-medium">Status</th></tr></thead>
                          <tbody className="divide-y divide-slate-100">{referrals.data.referrals.map((referral) => (
                            <tr key={referral.id}><td className="px-4 py-3">{PersonName(referral.referee ?? { firstName: referral.refereeName, lastName: null, email: null })}</td><td className="px-4 py-3">{dateLabel(referral.createdAt)}</td><td className="px-4 py-3">{dateLabel(referral.qualifiedAt)}</td><td className="px-4 py-3">{dateLabel(referral.completedAt)}</td><td className="px-4 py-3">{referral.status}{referral.flagReason && <p className="mt-1 text-[10px] text-amber-800">{referral.flagReason}</p>}</td></tr>
                          ))}</tbody>
                        </table>
                      </div>
                    )}
                    {referrals.data?.truncated && <p className="text-xs text-slate-500">Showing the latest 200 referrals.</p>}
                  </>
                )}
              </section>
            )}

            {tab === 'reports' && (
              <section className="space-y-4">
                {reports.isLoading ? <p className="text-sm text-slate-500">Loading vendor reports…</p> :
                reports.isError ? <p className="text-sm text-red-700" role="alert">Could not load vendor reports.</p> : reports.data && (
                  <>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {[
                        ['Total orders', reports.data.totalOrders.toLocaleString()],
                        ['Paid orders', reports.data.paidOrders.toLocaleString()],
                        ['Gross sales', money(reports.data.grossSales)],
                      ].map(([label, value]) => <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm" key={label}><p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p><p className="mt-2 text-lg font-semibold">{value}</p></article>)}
                    </div>
                    <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                      <h2 className="text-sm font-semibold text-slate-900">Paid sales · last 30 days</h2>
                      <div className="mt-5 flex h-48 items-end gap-1 overflow-x-auto border-b border-slate-100">
                        {reports.data.trend.map((day) => {
                          const maxSales = Math.max(1, ...reports.data!.trend.map((entry) => entry.sales));
                          return <div className="flex h-full min-w-4 flex-1 flex-col items-center justify-end gap-1" key={day.date} title={`${day.date}: ${money(day.sales)}`}>
                            <div className="w-full rounded-t bg-emerald-700" style={{ height: `${Math.max(2, (day.sales / maxSales) * 145)}px` }} />
                            <span className="text-[8px] text-slate-400">{day.date.slice(8)}</span>
                          </div>;
                        })}
                      </div>
                      {reports.data.truncated && <p className="mt-3 text-xs text-amber-800">Sales trend is based on the latest 10,000 orders.</p>}
                    </article>
                  </>
                )}
              </section>
            )}

            {tab === 'activity' && <VendorActivityTab userId={userId} />}
            {tab === 'notes' && <VendorNotesTab userId={userId} canWrite={canWrite} />}
            {tab === 'audit' && (
              <VendorAuditTab
                canExport={canExportAudit}
                canRead={canReadAudit}
                vendorId={vendor.id}
                vendorName={vendor.storeName}
              />
            )}
          </>
        )}
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-emerald-800">Directory</p>
          <h1 className="mt-1 text-xl font-semibold text-slate-950">Vendors & Businesses</h1>
          <p className="mt-1 text-sm text-slate-500">Review registered business profiles, products, orders, referrals, and reports.</p>
        </div>
        <span className="rounded-full bg-white px-3 py-2 text-xs text-slate-600 shadow-sm">
          {vendors.data?.total.toLocaleString() ?? '—'} vendors
        </span>
      </header>
      <section aria-label="Vendor analytics" className="space-y-4">
        {analytics.isLoading ? (
          <p className="rounded-xl border border-slate-100 bg-white p-6 text-sm text-slate-500">Loading vendor analytics…</p>
        ) : analytics.isError || !analyticsData ? (
          <div className="rounded-xl border border-slate-100 bg-white p-5">
            <p className="text-sm text-red-700" role="alert">Could not load vendor analytics from the admin API.</p>
            <button className="mt-3 text-sm text-emerald-800 underline" onClick={() => void analytics.refetch()} type="button">Retry</button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              {[
                ['Total vendors', analyticsData.totalVendors.toLocaleString()],
                ['Active vendors', analyticsData.activeVendors.toLocaleString()],
                ['Pending review', (analyticsData.statusCounts.PENDING ?? 0).toLocaleString()],
                ['Units sold', analyticsData.paidUnits.toLocaleString()],
                ['Paid sales', money(analyticsData.paidSales)],
              ].map(([label, value]) => (
                <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm" key={label}>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
                </article>
              ))}
            </div>
            {analyticsData.dataTruncated && (
              <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900" role="status">
                The signup trend is based on the latest 10,000 vendor profiles. Paid sales totals and rankings are fully aggregated.
              </p>
            )}
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
              <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">Vendor signups</h2>
                    <p className="mt-1 text-xs text-slate-500">Daily registrations · last 30 days</p>
                  </div>
                  <span className="text-xs text-slate-500">
                    {analyticsData.signupTrend.reduce((sum, day) => sum + day.count, 0).toLocaleString()} signups
                  </span>
                </div>
                <div className="mt-5 flex h-44 items-end gap-1 overflow-x-auto border-b border-slate-100">
                  {(() => {
                    const maxCount = Math.max(1, ...analyticsData.signupTrend.map((day) => day.count));
                    return analyticsData.signupTrend.map((day, index) => (
                      <div
                        className="flex h-full min-w-3 flex-1 flex-col items-center justify-end gap-1"
                        key={day.date}
                        title={`${day.date}: ${day.count} signups`}
                      >
                        <div
                          className="w-full rounded-t bg-emerald-700"
                          style={{ height: `${Math.max(2, (day.count / maxCount) * 130)}px` }}
                        />
                        {(index % 5 === 0 || index === analyticsData.signupTrend.length - 1) && (
                          <span className="text-[8px] text-slate-400">{day.date.slice(5)}</span>
                        )}
                      </div>
                    ));
                  })()}
                </div>
                <h3 className="mt-5 text-xs font-semibold text-slate-700">Paid sales · last 30 days</h3>
                <div className="mt-3 flex h-24 items-end gap-1 overflow-x-auto border-b border-slate-100">
                  {(() => {
                    const maxSales = Math.max(1, ...analyticsData.salesTrend.map((day) => day.sales));
                    return analyticsData.salesTrend.map((day) => (
                      <div
                        className="flex h-full min-w-3 flex-1 items-end"
                        key={day.date}
                        title={`${day.date}: ${money(day.sales)} · ${day.units.toLocaleString()} units`}
                      >
                        <div
                          className="w-full rounded-t bg-teal-500"
                          style={{ height: `${Math.max(2, (day.sales / maxSales) * 78)}px` }}
                        />
                      </div>
                    ));
                  })()}
                </div>
              </article>
              <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                <h2 className="text-sm font-semibold text-slate-900">Review status</h2>
                <p className="mt-1 text-xs text-slate-500">Registered vendor profiles</p>
                <div className="mt-5 flex items-center gap-5">
                  <div
                    aria-label={`${statusTotal.toLocaleString()} vendors by review status`}
                    className="grid size-32 shrink-0 place-items-center rounded-full"
                    role="img"
                    style={{ background: statusGradient }}
                  >
                    <span className="grid size-20 place-items-center rounded-full bg-white text-lg font-semibold text-slate-900">
                      {statusTotal.toLocaleString()}
                    </span>
                  </div>
                  <ul className="min-w-0 space-y-3">
                    {reviewStatuses.map((item) => (
                      <li className="flex items-center justify-between gap-3 text-xs" key={item.key}>
                        <span className="flex items-center gap-2 text-slate-600">
                          <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
                          {item.label}
                        </span>
                        <span className="font-semibold text-slate-900">{item.count.toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </div>
            <article className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 p-4">
                <h2 className="text-sm font-semibold text-slate-900">Top vendors by paid sales</h2>
                <p className="mt-1 text-xs text-slate-500">Ranked from recorded paid order items</p>
              </div>
              {!analyticsData.topVendors.length ? (
                <p className="p-5 text-sm text-slate-500">No paid vendor sales are recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Business</th>
                        <th className="px-4 py-3 font-medium">Paid orders</th>
                        <th className="px-4 py-3 font-medium">Units</th>
                        <th className="px-4 py-3 font-medium">Paid sales</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {analyticsData.topVendors.map((item) => (
                        <tr className="hover:bg-slate-50" key={item.vendorId}>
                          <td className="px-4 py-3">
                            <button
                              className="font-semibold text-slate-900 hover:text-emerald-800"
                              onClick={() => navigate(`/admin/vendors/${encodeURIComponent(item.vendorId)}`)}
                              type="button"
                            >
                              {item.vendorName}
                            </button>
                          </td>
                          <td className="px-4 py-3">{item.paidOrders.toLocaleString()}</td>
                          <td className="px-4 py-3">{item.paidUnits.toLocaleString()}</td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">{money(item.paidSales)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          </>
        )}
      </section>
      <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-[1fr_auto]">
          <input
            aria-label="Search vendors"
            className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            onChange={(event) => setSearchDraft(event.target.value)}
            placeholder="Search business, representative or location"
            value={searchDraft}
          />
          <select
            aria-label="Vendor review status"
            className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value);
            }}
            value={status}
          >
            <option value="">All review statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
        {vendors.isLoading ? <p className="p-8 text-center text-sm text-slate-500">Loading vendors…</p> :
        vendors.isError ? <p className="p-8 text-center text-sm text-red-700" role="alert">Could not load vendors from the admin API.</p> :
        !vendors.data?.vendors.length ? <p className="p-8 text-center text-sm text-slate-500">No vendors match these filters.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3 font-medium">Business</th><th className="px-4 py-3 font-medium">Representative</th><th className="px-4 py-3 font-medium">Location</th><th className="px-4 py-3 font-medium">Products</th><th className="px-4 py-3 font-medium">Orders</th><th className="px-4 py-3 font-medium">Review status</th><th className="px-4 py-3 font-medium">Joined</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendors.data.vendors.map((item) => (
                  <tr className="hover:bg-slate-50" key={item.userId}>
                    <td className="px-4 py-3"><button className="font-semibold text-slate-900 hover:text-emerald-800" onClick={() => navigate(`/admin/vendors/${encodeURIComponent(item.userId)}`)} type="button">{item.storeName}</button><span className="mt-1 block text-[10px] text-slate-500">{item.category} · {item.subCategory}</span></td>
                    <td className="px-4 py-3">{PersonName(item.user)}<span className="mt-1 block text-[10px] text-slate-500">{item.user.email}</span></td>
                    <td className="px-4 py-3">{[item.city, item.state].filter(Boolean).join(', ') || 'Not available'}</td>
                    <td className="px-4 py-3">{item.productCount.toLocaleString()}</td>
                    <td className="px-4 py-3">{item.orderCount.toLocaleString()}</td>
                    <td className="px-4 py-3"><span className={`rounded-full px-2 py-1 text-[10px] font-medium ${vendorStatusClass(item.reviewStatus)}`}>{item.reviewStatus}</span></td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">{dateLabel(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!vendors.isLoading && !vendors.isError && Boolean(vendors.data?.total) && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>{vendors.data?.total.toLocaleString()} vendors</span>
            <div className="flex items-center gap-2">
              <button className="rounded border border-slate-200 px-2 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} type="button">Previous</button>
              <span>{page} / {pageCount}</span>
              <button className="rounded border border-slate-200 px-2 py-1 disabled:opacity-40" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} type="button">Next</button>
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
