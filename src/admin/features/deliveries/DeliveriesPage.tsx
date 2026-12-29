import { Fragment, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useCreateAdminDeliveryPartnerMutation,
  useGetAdminAccessQuery,
  useGetAdminDeliveriesQuery,
  useGetAdminDeliveryMetricsQuery,
  useGetAdminDeliveryPartnersQuery,
  useLazyGetAdminDeliveriesExportQuery,
  useReassignAdminDeliveryMutation,
  useReviewAdminDeliveryPartnerMutation,
} from '../../api/adminApi';
import { downloadCsv } from '../../utils/csv';

function nestedText(value: unknown, key: string) {
  if (typeof value !== 'object' || value === null || !(key in value)) return null;
  const result = (value as Record<string, unknown>)[key];
  return typeof result === 'string' ? result : null;
}

function name(user: {
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
} | null) {
  return user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') ||
        user.phone ||
        'Buyer'
    : 'Guest buyer';
}

function matchesDeliveryStatus(status: string, filter: string) {
  const normalized = status.toLowerCase().replace(/[_-]/g, ' ');
  if (!filter) return true;
  if (filter === 'picked-up') return normalized === 'picked up';
  if (filter === 'out_for_delivery') {
    return normalized === 'out for delivery' || normalized === 'on the way';
  }
  return normalized === filter;
}

export function DeliveriesPage() {
  const [searchParams] = useSearchParams();
  const requestedReassignId = searchParams.get('reassign');
  const [status, setStatus] = useState(() => requestedReassignId ? '' : 'picked-up');
  const [partnerType, setPartnerType] = useState<'AGENCY' | 'RIDER'>('RIDER');
  const [partnerView, setPartnerView] = useState<'AGENCY' | 'RIDER'>('AGENCY');
  const [partnerName, setPartnerName] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [reviewReasons, setReviewReasons] = useState<Record<string, string>>({});
  const [partnerReviewErrors, setPartnerReviewErrors] = useState<Record<string, string>>({});
  const [reassignId, setReassignId] = useState<string | null>(requestedReassignId);
  const [riderId, setRiderId] = useState('');
  const [agencyId, setAgencyId] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [message, setMessage] = useState('');
  const [exportDeliveries, exportState] = useLazyGetAdminDeliveriesExportQuery();

  const access = useGetAdminAccessQuery();
  const canWrite = access.data?.permissions.includes('deliveries:write') ?? false;
  const canExport = access.data?.permissions.includes('deliveries:export') ?? false;
  const deliveries = useGetAdminDeliveriesQuery({});
  const visibleDeliveries = deliveries.data?.filter(
    (delivery) => matchesDeliveryStatus(delivery.status, status),
  ) ?? [];
  const metrics = useGetAdminDeliveryMetricsQuery();
  const partners = useGetAdminDeliveryPartnersQuery();
  const stuckDeliveries = deliveries.data?.filter((delivery) => delivery.stuck) ?? [];
  const requestedDeliveryUnavailable = Boolean(
    requestedReassignId &&
    deliveries.data &&
    !deliveries.data.some((delivery) => delivery.id === requestedReassignId),
  );
  const [createPartner, createState] = useCreateAdminDeliveryPartnerMutation();
  const [reviewPartner, reviewState] = useReviewAdminDeliveryPartnerMutation();
  const [reassign, reassignState] = useReassignAdminDeliveryMutation();

  async function exportCsv() {
    setMessage('');
    try {
      const rows = await exportDeliveries({ status: status || undefined }).unwrap();
      downloadCsv(
        `deliveries-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Delivery ID', 'Order ID', 'Created', 'Updated', 'Status', 'Minutes in status', 'Stuck', 'Tracking code', 'Provider', 'Service level', 'Fee', 'Buyer', 'Buyer phone', 'Address', 'Rider', 'Rider phone', 'Vendors'],
        rows.map((delivery) => [
          delivery.id,
          delivery.fulfillment.order.id,
          delivery.createdAt,
          delivery.updatedAt,
          delivery.status,
          delivery.minutesInStatus,
          delivery.stuck ? 'Yes' : 'No',
          delivery.trackingCode,
          delivery.provider,
          delivery.serviceLevel,
          delivery.fee,
          name(delivery.fulfillment.order.user),
          delivery.fulfillment.order.user?.phone,
          delivery.fulfillment.order.deliveryAddress,
          nestedText(delivery.rider, 'name'),
          nestedText(delivery.rider, 'phone'),
          [...new Set(delivery.fulfillment.order.items.map((item) => item.vendorName))].join('; '),
        ]),
      );
      setMessage(`Exported ${rows.length} matching deliveries.`);
    } catch {
      setMessage('Could not export matching deliveries. No CSV was downloaded.');
    }
  }

  async function submitPartner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    try {
      await createPartner({
        type: partnerType,
        name: partnerName,
        email: partnerEmail || undefined,
        phone: partnerPhone || undefined,
      }).unwrap();
      setPartnerName('');
      setPartnerEmail('');
      setPartnerPhone('');
      setMessage('Partner added with pending approval.');
    } catch {
      setMessage('Could not add this partner. Retry and check the admin database migration.');
    }
  }

  async function decidePartner(
    partnerId: string,
    decision: 'APPROVED' | 'REJECTED',
  ) {
    const reason = reviewReasons[partnerId]?.trim();
    if (!reason || reason.length < 3) {
      setPartnerReviewErrors((current) => ({
        ...current,
        [partnerId]: 'Enter a review reason of at least 3 characters.',
      }));
      return;
    }
    setPartnerReviewErrors((current) => {
      const next = { ...current };
      delete next[partnerId];
      return next;
    });
    setMessage('');
    try {
      await reviewPartner({ partnerId, status: decision, reason }).unwrap();
      setReviewReasons((current) => ({ ...current, [partnerId]: '' }));
      setMessage(`Partner ${decision.toLowerCase()}.`);
    } catch {
      setPartnerReviewErrors((current) => ({
        ...current,
        [partnerId]: 'Could not update this partner approval. Retry and check your permission.',
      }));
    }
  }

  async function submitReassignment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reassignId) return;
    setMessage('');
    try {
      await reassign({
        deliveryRequestId: reassignId,
        riderId,
        agencyId: agencyId || undefined,
        reason: reassignReason,
      }).unwrap();
      setReassignId(null);
      setRiderId('');
      setAgencyId('');
      setReassignReason('');
      setMessage('Delivery reassigned.');
    } catch {
      setMessage('Could not reassign the delivery. Ensure the selected partners are approved.');
    }
  }

  return (
    <section className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Operations</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">Blawshipping Operations</h2>
        <p className="mt-2 text-sm text-slate-600">Track live deliveries, riders, and agencies.</p>
      </header>

      {message && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{message}</p>}
      {requestedDeliveryUnavailable && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="alert">
          The requested delivery is not available on the current delivery board.
        </p>
      )}
      {metrics.data && metrics.data.delayedDeliveries > 0 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900" role="status">
          {metrics.data.delayedDeliveries.toLocaleString()} delayed deliveries need attention.
        </p>
      )}

      {metrics.isLoading ? <p className="text-sm text-slate-600">Loading delivery metrics…</p> :
      metrics.isError || !metrics.data ? <p className="text-sm text-red-700" role="alert">Could not load delivery metrics.</p> :
      <section aria-label="Delivery metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['Total deliveries', metrics.data.totalDeliveries.toLocaleString()],
          ['On-time %', metrics.data.onTimeRate === null ? 'Not tracked' : `${metrics.data.onTimeRate.toFixed(1)}%`],
          ['Avg pickup-to-delivery', metrics.data.averagePickupToDeliveryMinutes === null ? 'Not tracked' : `${Math.round(metrics.data.averagePickupToDeliveryMinutes)}m`],
          ['Cancelled deliveries', metrics.data.cancelledDeliveries.toLocaleString()],
        ].map(([label, value]) => (
          <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-[0_1px_4px_rgba(16,24,40,0.04)]" key={label}>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
          </article>
        ))}
      </section>}
      {metrics.data && (
        <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          On-time rate compares request creation-to-last-update time with the recorded ETA. Pickup-to-delivery time and exact time-in-status are unavailable because pickup timestamps and status history are not stored; reassignments can also refresh the last-update time.
          {metrics.data.metricsTruncated && ' Metrics use the most recent 10,000 delivery requests.'}
        </p>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div>
            <h3 className="text-base font-semibold">Live Board</h3>
            <p className="mt-1 text-xs text-slate-500">Red highlight: last update over 2 hours ago or unassigned for over 30 minutes.</p>
          </div>
          <div aria-label="Filter delivery status" className="flex gap-1 rounded-lg bg-slate-100 p-1" role="group">
            {[
              ['picked-up', 'Picked Up'],
              ['out_for_delivery', 'On the way'],
              ['delivered', 'Delivered'],
              ['', 'All'],
            ].map(([value, label]) => (
              <button
                aria-pressed={status === value}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${
                  status === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
                key={label}
                onClick={() => setStatus(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
          {canExport && (
            <button
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium disabled:opacity-50"
              disabled={exportState.isLoading}
              onClick={() => void exportCsv()}
              type="button"
            >
              {exportState.isLoading ? 'Exporting…' : 'Export all matching CSV'}
            </button>
          )}
        </div>
        {deliveries.isLoading ? <p className="p-6 text-sm text-slate-600">Loading deliveries…</p> :
        deliveries.isError ? <p className="p-6 text-sm text-red-700" role="alert">Could not load delivery requests. Check admin migrations and API access.</p> :
        !visibleDeliveries.length ? <p className="p-6 text-sm text-slate-500">No delivery requests match this status.</p> :
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Order ID</th>
                <th className="px-4 py-3 font-medium">Rider</th>
                <th className="px-4 py-3 font-medium">Agency</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Time since last update</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleDeliveries.map((delivery) => {
                const riderName = nestedText(delivery.rider, 'name');
                const riderPhone = nestedText(delivery.rider, 'phone');
                const agencyName = nestedText(delivery.rider.agency, 'name');
                return (
                  <Fragment key={delivery.id}>
                    <tr className={delivery.stuck ? 'bg-red-50/70' : ''}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{delivery.fulfillment.order.id}</p>
                        <p className="mt-1 text-xs text-slate-500">{name(delivery.fulfillment.order.user)}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{riderName || 'Unassigned'}</td>
                      <td className="px-4 py-3 text-slate-700">{agencyName || '—'}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium capitalize">
                          {delivery.status.replace(/[_-]/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{delivery.minutesInStatus}m</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-3">
                          {riderPhone && <a className="text-xs font-medium text-emerald-800 underline" href={`tel:${encodeURIComponent(riderPhone)}`}>Contact rider</a>}
                          {canWrite && (
                            <button
                              className="text-xs font-medium text-slate-700 underline"
                              onClick={() => { setReassignId(reassignId === delivery.id ? null : delivery.id); setRiderId(''); setAgencyId(''); setReassignReason(''); }}
                              type="button"
                            >
                              Reassign
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {canWrite && reassignId === delivery.id && (
                      <tr>
                        <td className="bg-slate-50 px-4 py-4" colSpan={6}>
                          <form className="grid gap-3 sm:grid-cols-2" onSubmit={(event) => void submitReassignment(event)}>
                            <label className="text-xs font-medium text-slate-600">Approved rider
                              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(event) => setRiderId(event.target.value)} required value={riderId}>
                                <option value="">Select rider</option>
                                {partners.data?.filter((partner) => partner.type === 'RIDER' && partner.status === 'APPROVED').map((partner) => <option key={partner.id} value={partner.id}>{partner.name}</option>)}
                              </select>
                            </label>
                            <label className="text-xs font-medium text-slate-600">Approved agency (optional)
                              <select className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(event) => setAgencyId(event.target.value)} value={agencyId}>
                                <option value="">No agency</option>
                                {partners.data?.filter((partner) => partner.type === 'AGENCY' && partner.status === 'APPROVED').map((partner) => <option key={partner.id} value={partner.id}>{partner.name}</option>)}
                              </select>
                            </label>
                            <label className="text-xs font-medium text-slate-600 sm:col-span-2">Reason
                              <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" minLength={3} onChange={(event) => setReassignReason(event.target.value)} required value={reassignReason} />
                            </label>
                            <div className="flex gap-2 sm:col-span-2">
                              <button className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={reassignState.isLoading} type="submit">{reassignState.isLoading ? 'Saving…' : 'Confirm reassignment'}</button>
                              <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm" onClick={() => setReassignId(null)} type="button">Cancel</button>
                            </div>
                          </form>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold">Action Required</h3>
            <p className="mt-1 text-xs text-slate-500">Deliveries with a stalled status or missing assignment.</p>
          </div>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            {stuckDeliveries.length} needs attention
          </span>
        </div>
        {deliveries.isError ? (
          <p className="p-5 text-sm text-red-700" role="alert">Could not load delivery alerts.</p>
        ) : stuckDeliveries.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Time stuck</th>
                  <th className="px-4 py-3 font-medium">Reason</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stuckDeliveries.map((delivery) => {
                  const riderPhone = nestedText(delivery.rider, 'phone');
                  return (
                    <tr className="bg-red-50/50" key={delivery.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">{delivery.fulfillment.order.id}</td>
                      <td className="px-4 py-3 capitalize">{delivery.status.replace(/[_-]/g, ' ')}</td>
                      <td className="px-4 py-3">{delivery.minutesInStatus}m</td>
                      <td className="px-4 py-3 text-slate-600">
                        {delivery.unassigned ? 'No rider assigned' : 'Status has not changed for over 2 hours'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-3">
                          {riderPhone && <a className="text-xs font-medium text-emerald-800 underline" href={`tel:${encodeURIComponent(riderPhone)}`}>Contact rider</a>}
                          {canWrite && (
                            <button
                              className="text-xs font-semibold text-emerald-800 underline"
                              onClick={() => {
                                setStatus(delivery.status);
                                setReassignId(delivery.id);
                                setRiderId('');
                                setAgencyId('');
                                setReassignReason('');
                              }}
                              type="button"
                            >
                              Reassign now
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-5 text-sm text-slate-500">No stalled deliveries need attention.</p>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center gap-6 border-b border-slate-100 px-5 pt-4">
          {(['AGENCY', 'RIDER'] as const).map((type) => (
            <button
              aria-pressed={partnerView === type}
              className={`border-b-2 px-1 pb-3 text-sm font-semibold ${
                partnerView === type
                  ? 'border-emerald-800 text-slate-900'
                  : 'border-transparent text-slate-400'
              }`}
              key={type}
              onClick={() => setPartnerView(type)}
              type="button"
            >
              {type === 'AGENCY' ? 'Agencies' : 'Riders'}
            </button>
          ))}
        </div>
        {partners.isLoading ? (
          <p className="p-5 text-sm text-slate-600">Loading delivery partners…</p>
        ) : partners.isError ? (
          <p className="p-5 text-sm text-red-700" role="alert">Could not load delivery partners.</p>
        ) : (
          <>
          <p className="border-b border-slate-100 px-5 py-3 text-xs text-slate-500">
            Active riders are counted from current picked-up/on-the-way assignments. Ratings are not recorded in the admin data.
          </p>
          {partners.data?.some((partner) => partner.metrics.metricsTruncated) && (
            <p className="border-b border-amber-100 bg-amber-50 p-3 text-xs text-amber-900">
              Partner delivery metrics are based on the latest 10,000 delivery requests and may be incomplete.
            </p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  {['Name', 'Approval Status', 'Active Riders', 'Deliveries', 'AVG Time', 'Rating', 'Actions'].map((column) => (
                    <th className="px-5 py-3 font-medium" key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(partners.data ?? [])
                  .filter((partner) => partner.type === partnerView)
                  .map((partner) => (
                    <tr key={partner.id}>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-900">{partner.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{partner.email || partner.phone || 'Contact details unavailable'}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          partner.status === 'APPROVED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : partner.status === 'PENDING'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}>
                          {partner.status === 'APPROVED' ? 'Verified' : partner.status.toLowerCase()}
                        </span>
                      </td>
                      <td className="px-5 py-4">{partner.metrics.activeRiders.toLocaleString()}</td>
                      <td className="px-5 py-4">
                        {partner.metrics.completedDeliveries.toLocaleString()}
                        <span className="ml-1 text-xs text-slate-500">/ {partner.metrics.deliveries.toLocaleString()} total</span>
                      </td>
                      <td className="px-5 py-4 text-slate-600" title="Elapsed time from delivery request creation to its latest update">
                        {partner.metrics.averageDeliveryMinutes === null
                          ? 'Not tracked'
                          : `${partner.metrics.averageDeliveryMinutes}m`}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {partner.metrics.rating === null ? 'Not tracked' : partner.metrics.rating.toFixed(1)}
                      </td>
                      <td className="px-5 py-4">
                        {canWrite ? (
                          <div className="flex min-w-56 flex-wrap gap-2">
                            <label className="sr-only" htmlFor={`partner-reason-${partner.id}`}>Approval reason</label>
                            <input
                              aria-describedby={partnerReviewErrors[partner.id] ? `partner-review-error-${partner.id}` : undefined}
                              aria-invalid={Boolean(partnerReviewErrors[partner.id])}
                              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                              id={`partner-reason-${partner.id}`}
                              minLength={3}
                              onChange={(event) => {
                                const value = event.target.value;
                                setReviewReasons((current) => ({ ...current, [partner.id]: value }));
                                if (value.trim().length >= 3) {
                                  setPartnerReviewErrors((current) => {
                                    const next = { ...current };
                                    delete next[partner.id];
                                    return next;
                                  });
                                }
                              }}
                              placeholder="Review reason"
                              value={reviewReasons[partner.id] || ''}
                            />
                            {partnerReviewErrors[partner.id] && (
                              <p
                                className="w-full text-xs text-red-700"
                                id={`partner-review-error-${partner.id}`}
                                role="alert"
                              >
                                {partnerReviewErrors[partner.id]}
                              </p>
                            )}
                            {partner.status !== 'APPROVED' && (
                              <button
                                className="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                                disabled={reviewState.isLoading}
                                onClick={() => void decidePartner(partner.id, 'APPROVED')}
                                type="button"
                              >
                                Approve
                              </button>
                            )}
                            {partner.status !== 'REJECTED' && (
                              <button
                                className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 disabled:opacity-50"
                                disabled={reviewState.isLoading}
                                onClick={() => void decidePartner(partner.id, 'REJECTED')}
                                type="button"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        ) : <span className="text-xs text-slate-500">Review permission required</span>}
                        {partner.reviewReason && <p className="mt-2 text-xs text-slate-500">Review: {partner.reviewReason}</p>}
                      </td>
                    </tr>
                  ))}
                {!(partners.data ?? []).some((partner) => partner.type === partnerView) && (
                  <tr>
                    <td className="px-5 py-8 text-center text-sm text-slate-500" colSpan={7}>
                      No {partnerView.toLowerCase()} partners have been registered.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {canWrite ? <form className="max-w-3xl space-y-3 rounded-xl border border-slate-200 bg-white p-5" onSubmit={(event) => void submitPartner(event)}>
        <h3 className="text-base font-semibold">Add a delivery partner</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="partner-type">Partner type</label>
            <select className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" id="partner-type" onChange={(event) => setPartnerType(event.target.value as 'AGENCY' | 'RIDER')} value={partnerType}>
              <option value="RIDER">Rider</option>
              <option value="AGENCY">Agency</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="partner-name">Name</label>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" id="partner-name" maxLength={120} onChange={(event) => setPartnerName(event.target.value)} required value={partnerName} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="partner-email">Email</label>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" id="partner-email" onChange={(event) => setPartnerEmail(event.target.value)} type="email" value={partnerEmail} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="partner-phone">Phone</label>
            <input className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" id="partner-phone" onChange={(event) => setPartnerPhone(event.target.value)} value={partnerPhone} />
          </div>
        </div>
        <button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={createState.isLoading} type="submit">{createState.isLoading ? 'Saving…' : 'Add pending partner'}</button>
      </form> : <p className="text-xs text-slate-500">Delivery partner changes require deliveries:write permission.</p>}
    </section>
  );
}
