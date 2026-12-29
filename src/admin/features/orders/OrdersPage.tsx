import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Mail,
  MapPin,
  MessageSquareText,
  PackageCheck,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  useContactAdminOrderCustomerMutation,
  useGetAdminAccessQuery,
  useGetAdminOrderQuery,
  useGetAdminOrderSummaryQuery,
  useGetAdminOrdersQuery,
  useUpdateAdminOrderStatusMutation,
  type AdminOrderRow,
} from '../../api/adminApi';

type OrderStatus =
  | 'pending'
  | 'processing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'rejected';
type OrderPanel = 'tracking' | 'contact' | 'status' | null;

const ORDER_STATUSES: Array<{ value: OrderStatus; label: string }> = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'ready', label: 'Ready for pickup' },
  { value: 'out_for_delivery', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'rejected', label: 'Rejected' },
];

const NEXT_STATUSES: Record<string, OrderStatus[]> = {
  pending: ['processing', 'rejected'],
  processing: ['ready'],
  ready: ['out_for_delivery'],
  out_for_delivery: ['delivered'],
};

function money(value: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(value);
}

function orderReference(id: string) {
  return `ORD-${id.slice(0, 8).toUpperCase()}`;
}

function statusLabel(status: string) {
  return (
    ORDER_STATUSES.find((entry) => entry.value === status)?.label ??
    status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function apiErrorMessage(error: unknown, fallback: string) {
  if (!error || typeof error !== 'object' || !('data' in error)) return fallback;
  const data = error.data;
  if (!data || typeof data !== 'object' || !('message' in data)) return fallback;
  const message = data.message;
  if (typeof message === 'string') return message;
  if (Array.isArray(message) && message.every((entry) => typeof entry === 'string')) {
    return message.join(' ');
  }
  return fallback;
}

function statusStyle(status: string) {
  if (status === 'delivered') return 'bg-emerald-50 text-emerald-800';
  if (status === 'rejected') return 'bg-red-50 text-red-700';
  if (status === 'out_for_delivery') return 'bg-blue-50 text-blue-700';
  if (status === 'processing' || status === 'ready') {
    return 'bg-amber-50 text-amber-800';
  }
  return 'bg-slate-100 text-slate-700';
}

function customerName(order: Pick<AdminOrderRow, 'user' | 'guestFirstName' | 'guestLastName'>) {
  const firstName = order.user?.firstName ?? order.guestFirstName;
  const lastName = order.user?.lastName ?? order.guestLastName;
  return [firstName, lastName].filter(Boolean).join(' ') || 'Guest customer';
}

function customerInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function estimatedDelivery(createdAt: string, etaMinutes: number) {
  if (!Number.isFinite(etaMinutes) || etaMinutes <= 0) return null;
  const date = new Date(new Date(createdAt).getTime() + etaMinutes * 60_000);
  return Number.isNaN(date.getTime()) ? null : date;
}

const CONTACT_TEMPLATES = [
  {
    label: 'Shipping update',
    subject: 'Your order is on its way',
    message: 'Your order has been handed to the courier. You can use the tracking information in your order details to follow its progress.',
  },
  {
    label: 'Order confirmation',
    subject: 'We are processing your order',
    message: 'Your order is confirmed and our team is preparing it. We will share another update when it is ready for delivery.',
  },
  {
    label: 'Need more information',
    subject: 'We need more information about your order',
    message: 'Please reply to this email so we can resolve an issue with your order.',
  },
];

function OrderStatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${statusStyle(status)}`}>
      {statusLabel(status)}
    </span>
  );
}

function OrderFilters({
  values,
  onChange,
}: {
  values: { from: string; to: string; minAmount: string; maxAmount: string };
  onChange: (values: { from: string; to: string; minAmount: string; maxAmount: string }) => void;
}) {
  return (
    <div className="grid gap-3 border-t border-slate-100 bg-slate-50 p-4 sm:grid-cols-2 xl:grid-cols-4">
      <label className="text-xs font-medium text-slate-600">
        From
        <input
          className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
          onChange={(event) => onChange({ ...values, from: event.target.value })}
          type="date"
          value={values.from}
        />
      </label>
      <label className="text-xs font-medium text-slate-600">
        To
        <input
          className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
          onChange={(event) => onChange({ ...values, to: event.target.value })}
          type="date"
          value={values.to}
        />
      </label>
      <label className="text-xs font-medium text-slate-600">
        Minimum amount
        <input
          className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
          min="0"
          onChange={(event) => onChange({ ...values, minAmount: event.target.value })}
          type="number"
          value={values.minAmount}
        />
      </label>
      <label className="text-xs font-medium text-slate-600">
        Maximum amount
        <input
          className="mt-1.5 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-xs"
          min="0"
          onChange={(event) => onChange({ ...values, maxAmount: event.target.value })}
          type="number"
          value={values.maxAmount}
        />
      </label>
    </div>
  );
}

function OrderListPage() {
  const summary = useGetAdminOrderSummaryQuery();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    minAmount: '',
    maxAmount: '',
  });
  const orders = useGetAdminOrdersQuery({
    search: search.trim() || undefined,
    status: status || undefined,
    from: filters.from ? `${filters.from}T00:00:00.000Z` : undefined,
    to: filters.to ? `${filters.to}T23:59:59.999Z` : undefined,
    minAmount: filters.minAmount ? Number(filters.minAmount) : undefined,
    maxAmount: filters.maxAmount ? Number(filters.maxAmount) : undefined,
    page,
    pageSize: 10,
  });
  const pages = Math.max(1, Math.ceil((orders.data?.total ?? 0) / 10));
  const counts = summary.data?.statusCounts ?? {};

  const cards = [
    { label: 'Total Orders', value: summary.data?.totalOrders },
    { label: 'Processing', value: (counts.processing ?? 0) + (counts.ready ?? 0) },
    { label: 'Delivered', value: counts.delivered ?? 0 },
    { label: 'Refund Requests', value: summary.data?.returnRequests },
  ];

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-emerald-800">Dashboard / Orders</p>
          <h1 className="mt-1 text-xl font-semibold text-slate-950">All Orders</h1>
          <p className="mt-1 text-xs text-slate-500">
            Review orders, follow fulfillment progress, and contact customers.
          </p>
        </div>
      </header>

      <section aria-label="Order summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value }) => (
          <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm" key={label}>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">
              {value === undefined ? '—' : value.toLocaleString()}
            </p>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-2 overflow-x-auto border-b border-slate-100 px-4">
          {[{ value: '', label: 'All Orders' }, ...ORDER_STATUSES.map((entry) => ({
            value: entry.value,
            label: entry.label,
          }))].map((tab) => (
            <button
              aria-pressed={status === tab.value}
              className={`shrink-0 border-b-2 px-2 py-4 text-xs ${
                status === tab.value
                  ? 'border-[#08685e] font-semibold text-[#08685e]'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
              key={tab.value || 'all'}
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              type="button"
            >
              {tab.label}
              {tab.value && (
                <span className="ml-1 text-[10px] text-slate-400">
                  {counts[tab.value] ?? 0}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
          <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-md border border-slate-200 px-3 sm:max-w-md">
            <Search aria-hidden="true" className="text-slate-400" size={15} />
            <span className="sr-only">Search orders</span>
            <input
              className="min-w-0 flex-1 text-xs outline-none placeholder:text-slate-400"
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search order ID, customer, vendor..."
              value={search}
            />
          </label>
          <button
            aria-expanded={showFilters}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            onClick={() => setShowFilters((current) => !current)}
            type="button"
          >
            Filters <ChevronDown aria-hidden="true" size={14} />
          </button>
        </div>
        {showFilters && (
          <OrderFilters
            onChange={(next) => {
              setFilters(next);
              setPage(1);
            }}
            values={filters}
          />
        )}

        {orders.isLoading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading orders…</p>
        ) : orders.isError ? (
          <p className="p-8 text-center text-sm text-red-700" role="alert">
            Could not load orders from the admin API. Try refreshing the list.
          </p>
        ) : !orders.data?.orders.length ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No orders match the selected search and filters.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Order ID</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.data.orders.map((order) => (
                  <tr className="hover:bg-slate-50" key={order.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <Link className="hover:text-emerald-800" to={`/admin/orders/${encodeURIComponent(order.id)}`}>
                        {orderReference(order.id)}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{customerName(order)}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                      {money(order.total)}
                    </td>
                    <td className="px-4 py-3"><OrderStatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 capitalize text-slate-600">
                      {order.paymentStatus.toLowerCase()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        aria-label={`Open ${orderReference(order.id)}`}
                        className="font-medium text-emerald-800 hover:underline"
                        to={`/admin/orders/${encodeURIComponent(order.id)}`}
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!orders.isError && Boolean(orders.data?.total) && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>
              Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, orders.data?.total ?? 0)} of {orders.data?.total}
            </span>
            <div className="flex items-center gap-2">
              <button
                className="rounded border border-slate-200 px-3 py-1.5 disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                type="button"
              >
                Previous
              </button>
              <span>{page} / {pages}</span>
              <button
                className="rounded border border-slate-200 px-3 py-1.5 disabled:opacity-40"
                disabled={page >= pages}
                onClick={() => setPage((current) => current + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </section>
  );
}

function OrderDetailsPage({ orderId }: { orderId: string }) {
  const access = useGetAdminAccessQuery();
  const orderQuery = useGetAdminOrderQuery(orderId);
  const [updateStatus, updateStatusState] = useUpdateAdminOrderStatusMutation();
  const [contactCustomer, contactState] = useContactAdminOrderCustomerMutation();
  const [panel, setPanel] = useState<OrderPanel>(() => {
    return new URLSearchParams(window.location.search).get('panel') === 'tracking'
      ? 'tracking'
      : null;
  });
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | ''>('');
  const [reason, setReason] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [notifyCustomer, setNotifyCustomer] = useState(true);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackIsWarning, setFeedbackIsWarning] = useState(false);
  const [error, setError] = useState('');
  const [messageSent, setMessageSent] = useState(false);
  const navigate = useNavigate();
  const order = orderQuery.data;
  const permissions = access.data?.permissions ?? [];
  const canUpdate = permissions.includes('orders:write');
  const canContact = permissions.includes('support:write');
  const fulfillments = order?.fulfillments ?? [];
  const defaultVendorId = fulfillments[0]?.vendorId ?? order?.items[0]?.vendorId ?? '';
  const activeVendorId = selectedVendorId || defaultVendorId;
  const activeFulfillment = fulfillments.find((entry) => entry.vendorId === activeVendorId);
  const currentStatus = activeFulfillment?.status ?? order?.status ?? 'pending';
  const nextStatuses = NEXT_STATUSES[currentStatus] ?? [];
  const currentCustomer = order
    ? customerName(order)
    : 'Customer';
  const email = order?.user?.email ?? order?.guestEmail;
  const phone = order?.user?.phone ?? order?.guestPhone;
  const timeline = fulfillments
    .flatMap((fulfillment) => fulfillment.history)
    .sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime());
  const deliveryFulfillments = fulfillments.filter((fulfillment) => fulfillment.deliveryRequest);
  const primaryDelivery = deliveryFulfillments[0]?.deliveryRequest;

  async function submitStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setFeedback('');
    setFeedbackIsWarning(false);
    if (!activeVendorId || !selectedStatus) {
      setError('Choose a vendor and a valid next status.');
      return;
    }
    try {
      const result = await updateStatus({
        orderId,
        vendorId: activeVendorId,
        status: selectedStatus,
        reason: reason.trim() || undefined,
        trackingCode:
          selectedStatus === 'out_for_delivery' ? trackingCode.trim() || undefined : undefined,
        notifyCustomer,
      }).unwrap();
      setPanel(null);
      setSelectedStatus('');
      setReason('');
      setFeedbackIsWarning(result.customerNotification?.status === 'failed');
      setFeedback(
        result.customerNotification?.status === 'failed'
          ? `Order status updated, but email notification failed: ${result.customerNotification.message}`
          : result.customerNotification?.status === 'sent'
            ? 'Order status updated and customer notified by email.'
            : 'Order status updated successfully.',
      );
    } catch (requestError) {
      setError(
        apiErrorMessage(
          requestError,
          'The order status could not be updated. Check payment, stock, tracking details, and the allowed fulfillment transition.',
        ),
      );
      console.error('Could not update order status through the admin API.', requestError);
    }
  }

  async function submitContact(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    try {
      await contactCustomer({ orderId, subject, message }).unwrap();
      setMessageSent(true);
    } catch (requestError) {
      setError(
        apiErrorMessage(
          requestError,
          'The message could not be sent. Check the customer email and admin email configuration.',
        ),
      );
      console.error('Could not send admin order message.', requestError);
    }
  }

  if (orderQuery.isLoading) {
    return <p className="p-8 text-sm text-slate-500">Loading order details…</p>;
  }
  if (orderQuery.isError || !order) {
    return (
      <section className="rounded-xl border border-red-100 bg-white p-8">
        <p className="text-sm text-red-700" role="alert">
          Could not load this order from the admin API.
        </p>
        <Link className="mt-4 inline-block text-sm font-medium text-emerald-800 hover:underline" to="/admin/orders">
          Back to all orders
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <button
        className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-900"
        onClick={() => navigate('/admin/orders')}
        type="button"
      >
        <ArrowLeft aria-hidden="true" size={15} /> All Orders
      </button>
      {feedback && (
        <p
          className={`rounded-lg p-3 text-sm ${
            feedbackIsWarning ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-900'
          }`}
          role={feedbackIsWarning ? 'alert' : 'status'}
        >
          {feedback}
        </p>
      )}

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-slate-950">{orderReference(order.id)}</h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Placed {new Date(order.createdAt).toLocaleString()} · {order.items.length} item{order.items.length === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            onClick={() => {
              setPanel('tracking');
              setMessageSent(false);
              setError('');
            }}
            type="button"
          >
            <Truck aria-hidden="true" size={14} /> Track shipment
          </button>
          {canContact && (
            <button
              className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
              onClick={() => {
                setPanel('contact');
                setMessageSent(false);
                setError('');
              }}
              type="button"
            >
              <MessageSquareText aria-hidden="true" size={14} /> Contact customer
            </button>
          )}
          {canUpdate && nextStatuses.length > 0 && (
            <button
              className="inline-flex h-9 items-center gap-2 rounded-md bg-[#08685e] px-3 text-xs font-semibold text-white hover:bg-[#07584f]"
              onClick={() => {
                setSelectedVendorId(activeVendorId);
                setTrackingCode(activeFulfillment?.deliveryRequest?.trackingCode ?? '');
                setNotifyCustomer(Boolean(email));
                setPanel('status');
                setError('');
              }}
              type="button"
            >
              <PackageCheck aria-hidden="true" size={14} /> Update status
            </button>
          )}
        </div>
      </header>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(270px,0.8fr)]">
        <div className="space-y-4">
          <article className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-900">Items</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">Vendor</th>
                    <th className="px-4 py-3 font-medium">Qty</th>
                    <th className="px-5 py-3 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {item.imageUri ? (
                            <img alt="" className="size-10 rounded-md object-cover" src={item.imageUri} />
                          ) : (
                            <span className="grid size-10 place-items-center rounded-md bg-slate-100 text-slate-400">
                              <PackageCheck aria-hidden="true" size={16} />
                            </span>
                          )}
                          <div>
                            <p className="font-medium text-slate-900">{item.name}</p>
                            <p className="mt-0.5 text-[10px] text-slate-500">{[item.selectedColor, item.selectedSize].filter(Boolean).join(' · ') || item.subtitle}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item.vendorName}</td>
                      <td className="px-4 py-3 text-slate-600">{item.quantity}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right font-medium text-slate-900">
                        {money(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Clock3 aria-hidden="true" className="text-emerald-800" size={16} />
              <h2 className="text-sm font-semibold text-slate-900">Order timeline</h2>
            </div>
            {timeline.length ? (
              <ol className="space-y-4">
                {timeline.map((event) => (
                  <li className="flex gap-3" key={event.id}>
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-800">
                      <CheckCircle2 aria-hidden="true" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="text-xs font-medium text-slate-900">{statusLabel(event.status)}</p>
                        <time className="text-[10px] text-slate-500">
                          {new Date(event.createdAt).toLocaleString()}
                        </time>
                      </div>
                      {event.reason && <p className="mt-1 text-xs text-slate-600">{event.reason}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-xs text-slate-500">No fulfillment events are recorded yet.</p>
            )}
          </article>
        </div>

        <aside className="space-y-4">
          <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Customer details</h2>
              {canContact && (
                <button
                  className="text-[11px] font-medium text-emerald-800 hover:underline"
                  onClick={() => {
                    setPanel('contact');
                    setMessageSent(false);
                    setError('');
                  }}
                  type="button"
                >
                  Contact
                </button>
              )}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-900">
                {customerInitials(currentCustomer)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">{currentCustomer}</p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {order.user ? 'Registered customer' : 'Guest customer'}
                </p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
              <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                <dt className="text-slate-500">Email</dt>
                <dd className="break-all text-right text-slate-700">{email || 'Not provided'}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
                <dt className="text-slate-500">Phone</dt>
                <dd className="text-right text-slate-700">{phone || 'Not provided'}</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="mb-2 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                Shipping address
              </p>
              <div className="flex items-start gap-2">
                <MapPin aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-800" size={15} />
                <p className="text-xs leading-5 text-slate-600">{order.deliveryAddress}</p>
              </div>
            </div>
          </article>

          <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">Shipment information</h2>
              {primaryDelivery && <OrderStatusBadge status={primaryDelivery.status} />}
            </div>
            {primaryDelivery ? (
              <>
                <dl className="mt-4 space-y-3 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Courier</dt>
                    <dd className="text-right font-medium text-slate-800">
                      {primaryDelivery.provider.replaceAll('_', ' ')}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Tracking ID</dt>
                    <dd className="break-all text-right font-medium text-slate-800">
                      {primaryDelivery.trackingCode || 'Not available'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Estimated delivery</dt>
                    <dd className="text-right text-slate-700">
                      {estimatedDelivery(primaryDelivery.createdAt, primaryDelivery.etaMinutes)
                        ?.toLocaleString() ?? 'Not available'}
                    </dd>
                  </div>
                </dl>
                <button
                  className="mt-4 h-10 w-full rounded-md border border-emerald-800 text-xs font-semibold text-emerald-900 hover:bg-emerald-50"
                  onClick={() => {
                    setPanel('tracking');
                    setError('');
                  }}
                  type="button"
                >
                  Track shipment
                </button>
              </>
            ) : (
              <div className="mt-4">
                <p className="text-xs leading-5 text-slate-500">
                  No courier has been assigned to this order yet.
                </p>
                <button
                  className="mt-3 text-xs font-medium text-emerald-800 hover:underline"
                  onClick={() => {
                    setPanel('tracking');
                    setError('');
                  }}
                  type="button"
                >
                  View delivery details
                </button>
              </div>
            )}
          </article>

          <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Order summary</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-3 text-slate-600">
                <dt>Subtotal</dt><dd>{money(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-slate-600">
                <dt>Delivery fee</dt><dd>{money(order.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-slate-600">
                <dt>Service fee</dt><dd>{money(order.serviceFee)}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-slate-100 pt-3 font-semibold text-slate-900">
                <dt>Total</dt><dd>{money(order.total)}</dd>
              </div>
            </dl>
            <div className="mt-4 border-t border-slate-100 pt-4 text-xs">
              <p className="text-slate-500">Payment</p>
              <p className="mt-1 font-medium capitalize text-slate-900">
                {order.paymentMethod.replaceAll('_', ' ')} · {order.paymentStatus}
              </p>
              {order.paymentReference && (
                <p className="mt-1 break-all text-[10px] text-slate-500">{order.paymentReference}</p>
              )}
            </div>
          </article>
        </aside>
      </div>

      {panel && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-950/35"
          onClick={() => setPanel(null)}
          role="presentation"
        >
          <section
            aria-label={
              panel === 'tracking'
                ? 'Shipment tracking'
                : panel === 'contact'
                  ? 'Contact customer'
                  : 'Update order status'
            }
            aria-modal="true"
            className="h-full w-full max-w-[440px] overflow-y-auto bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <header className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-[10px] font-medium text-emerald-800">{orderReference(order.id)}</p>
                <h2 className="mt-1 text-base font-semibold text-slate-950">
                  {panel === 'tracking'
                    ? 'Track shipment'
                    : panel === 'contact'
                      ? messageSent
                        ? 'Message sent'
                        : 'Contact customer'
                      : 'Update order status'}
                </h2>
              </div>
              <button
                aria-label="Close panel"
                className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
                onClick={() => setPanel(null)}
                type="button"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </header>

            {panel === 'tracking' && (
              <div className="mt-5 space-y-5">
                {deliveryFulfillments.length ? deliveryFulfillments.map((fulfillment) => {
                  const delivery = fulfillment.deliveryRequest;
                  if (!delivery) return null;
                  return (
                  <article className="rounded-lg border border-slate-100 p-4" key={delivery.id}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">
                          Tracking ID: {delivery.trackingCode || 'Not available'}
                        </p>
                        <p className="mt-1 text-[11px] capitalize text-slate-500">
                          {delivery.provider} · {delivery.serviceLevel.replaceAll('_', ' ')}
                        </p>
                      </div>
                      <OrderStatusBadge status={delivery.status} />
                    </div>
                    <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-[11px]">
                      <div>
                        <dt className="text-slate-500">Estimated delivery</dt>
                        <dd className="mt-1 font-medium text-slate-800">
                          {estimatedDelivery(delivery.createdAt, delivery.etaMinutes)
                            ?.toLocaleString() ?? 'Not available'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Delivery fee</dt>
                        <dd className="mt-1 font-medium text-slate-800">{money(delivery.fee)}</dd>
                      </div>
                    </dl>
                    {permissions.includes('deliveries:write') && (
                      <Link
                        className="mt-3 inline-flex text-xs font-medium text-emerald-800 underline"
                        to={`/admin/deliveries?reassign=${encodeURIComponent(delivery.id)}`}
                      >
                        Manage delivery assignment
                      </Link>
                    )}
                    <div className="mt-4 rounded-lg border border-emerald-100 bg-emerald-50/60 p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-emerald-900">
                        <MapPin aria-hidden="true" size={15} /> Delivery destination
                      </div>
                      <p className="mt-2 text-xs leading-5 text-slate-700">{order.deliveryAddress}</p>
                      {Number.isFinite(order.latitude) && Number.isFinite(order.longitude) ? (
                        <>
                          <p className="mt-2 text-[10px] text-slate-500">
                            Destination coordinates: {order.latitude.toFixed(5)}, {order.longitude.toFixed(5)}
                          </p>
                          <iframe
                            className="mt-3 h-48 w-full rounded-md border-0 bg-slate-100"
                            loading="lazy"
                            src={`https://www.google.com/maps?q=${encodeURIComponent(`${order.latitude},${order.longitude}`)}&z=15&output=embed`}
                            title={`Map showing delivery destination for ${orderReference(order.id)}`}
                          />
                        </>
                      ) : (
                        <p className="mt-2 text-xs text-slate-500">
                          A map is unavailable because this order has no valid delivery coordinates.
                        </p>
                      )}
                      <p className="mt-2 text-[10px] text-slate-500">
                        This map shows the delivery destination. Live courier location is not supplied by the current delivery provider.
                      </p>
                    </div>
                    <div className="mt-4">
                      <p className="text-xs font-semibold text-slate-900">Tracking history</p>
                      <ol className="mt-3 space-y-3">
                        {fulfillment.history.map((event) => (
                          <li className="flex gap-2" key={event.id}>
                            <span className="mt-1 size-2 shrink-0 rounded-full bg-emerald-700" />
                            <div>
                              <p className="text-xs font-medium text-slate-800">{statusLabel(event.status)}</p>
                              <p className="mt-0.5 text-[10px] text-slate-500">
                                {new Date(event.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ol>
                      {!fulfillment.history.length && (
                        <p className="mt-2 text-xs text-slate-500">No shipment events are recorded.</p>
                      )}
                    </div>
                  </article>
                );
                }) : (
                  <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                    No courier tracking request has been recorded for this order.
                  </p>
                )}
              </div>
            )}

            {panel === 'status' && (
              <form className="mt-5 space-y-4" onSubmit={(event) => void submitStatus(event)}>
                <p className="text-xs leading-5 text-slate-500">
                  Select an allowed next fulfillment state. The admin API checks payment and stock requirements before saving.
                </p>
                {fulfillments.length > 1 && (
                  <label className="block text-xs font-medium text-slate-700">
                    Vendor fulfillment
                    <select
                      className="mt-1.5 h-11 w-full rounded-md border border-slate-200 px-3 text-xs"
                      onChange={(event) => {
                        setSelectedVendorId(event.target.value);
                        setSelectedStatus('');
                      }}
                      value={activeVendorId}
                    >
                      {fulfillments.map((fulfillment) => (
                        <option key={fulfillment.vendorId} value={fulfillment.vendorId}>
                          {order.items.find((item) => item.vendorId === fulfillment.vendorId)?.vendorName ?? fulfillment.vendorId}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="space-y-2">
                  {nextStatuses.map((nextStatus) => (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${
                        selectedStatus === nextStatus
                          ? 'border-emerald-700 bg-emerald-50/50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      key={nextStatus}
                    >
                      <input
                        checked={selectedStatus === nextStatus}
                        className="mt-0.5 accent-[#08685e]"
                        name="next-status"
                        onChange={() => setSelectedStatus(nextStatus)}
                        type="radio"
                        value={nextStatus}
                      />
                      <span>
                        <span className="block text-xs font-medium text-slate-900">{statusLabel(nextStatus)}</span>
                        <span className="mt-1 block text-[10px] text-slate-500">
                          {nextStatus === 'rejected'
                            ? 'Reject this vendor fulfillment with a reason.'
                            : `Move fulfillment from ${statusLabel(currentStatus)} to ${statusLabel(nextStatus)}.`}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                {selectedStatus === 'out_for_delivery' && (
                  activeFulfillment?.deliveryRequest ? (
                    <label className="block text-xs font-medium text-slate-700">
                      Tracking ID
                      <input
                        className="mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-xs"
                        maxLength={120}
                        onChange={(event) => setTrackingCode(event.target.value)}
                        value={trackingCode}
                      />
                    </label>
                  ) : (
                    <p className="rounded-md bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                      Assign a courier before adding a tracking ID. You can still update the fulfillment status.
                    </p>
                  )
                )}
                {selectedStatus && (
                  <label className="block text-xs font-medium text-slate-700">
                    {selectedStatus === 'rejected' ? 'Rejection reason' : 'Order note (optional)'}
                    <textarea
                      className="mt-1.5 min-h-24 w-full rounded-md border border-slate-200 p-3 text-xs"
                      maxLength={500}
                      onChange={(event) => setReason(event.target.value)}
                      required={selectedStatus === 'rejected'}
                      value={reason}
                    />
                  </label>
                )}
                <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-xs">
                  <input
                    checked={notifyCustomer}
                    className="mt-0.5 accent-[#08685e]"
                    disabled={!email}
                    onChange={(event) => setNotifyCustomer(event.target.checked)}
                    type="checkbox"
                  />
                  <span>
                    <span className="block font-medium text-slate-800">Notify customer by email</span>
                    <span className="mt-1 block text-[10px] leading-4 text-slate-500">
                      {email || 'No customer email is available for this order.'}
                    </span>
                  </span>
                </label>
                {error && <p className="text-xs text-red-700" role="alert">{error}</p>}
                <button
                  className="h-11 w-full rounded-md bg-[#08685e] text-xs font-semibold text-white disabled:opacity-50"
                  disabled={
                    updateStatusState.isLoading ||
                    !selectedStatus ||
                    (selectedStatus === 'rejected' && reason.trim().length < 3)
                  }
                  type="submit"
                >
                  {updateStatusState.isLoading ? 'Saving…' : 'Save status'}
                </button>
              </form>
            )}

            {panel === 'contact' && (
              messageSent ? (
                <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">
                  <span className="grid size-20 place-items-center rounded-full bg-emerald-500 text-white">
                    <CheckCircle2 aria-hidden="true" size={42} />
                  </span>
                  <h3 className="mt-6 text-lg font-semibold text-slate-950">Message sent</h3>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-slate-500">
                    Your message about {orderReference(order.id)} was sent to {currentCustomer}.
                  </p>
                  <button
                    className="mt-8 h-10 w-full rounded-md bg-[#08685e] text-xs font-semibold text-white"
                    onClick={() => setPanel(null)}
                    type="button"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form className="mt-5 space-y-4" onSubmit={(event) => void submitContact(event)}>
                  <div>
                    <p className="text-xs font-medium text-slate-700">Contact channel</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <button
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-emerald-800 bg-emerald-50 text-[11px] font-medium text-emerald-900"
                        type="button"
                      >
                        <Mail aria-hidden="true" size={13} /> Email
                      </button>
                      <button
                        className="h-9 rounded-md border border-slate-200 text-[11px] text-slate-400"
                        disabled
                        title="SMS sending is not configured for this admin API."
                        type="button"
                      >
                        SMS
                      </button>
                      <button
                        className="h-9 rounded-md border border-slate-200 text-[11px] text-slate-400"
                        disabled
                        title="WhatsApp sending is not configured for this admin API."
                        type="button"
                      >
                        WhatsApp
                      </button>
                    </div>
                    <p className="mt-2 text-[10px] leading-4 text-slate-500">
                      Email is the only sending channel currently supported. SMS and WhatsApp need a messaging provider configuration.
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">To</p>
                    <p className="mt-1 break-all text-xs text-slate-800">{email || 'No email address available'}</p>
                  </div>
                  <label className="block text-xs font-medium text-slate-700">
                    Subject
                    <input
                      className="mt-1.5 h-10 w-full rounded-md border border-slate-200 px-3 text-xs"
                      maxLength={120}
                      onChange={(event) => setSubject(event.target.value)}
                      required
                      value={subject}
                    />
                  </label>
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
                      Quick message
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {CONTACT_TEMPLATES.map((template) => (
                        <button
                          className="rounded-full border border-slate-200 px-2.5 py-1.5 text-[10px] font-medium text-slate-600 hover:bg-slate-50"
                          key={template.label}
                          onClick={() => {
                            setSubject(template.subject);
                            setMessage(template.message);
                          }}
                          type="button"
                        >
                          {template.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="block text-xs font-medium text-slate-700">
                    Message
                    <textarea
                      className="mt-1.5 min-h-40 w-full rounded-md border border-slate-200 p-3 text-xs leading-5"
                      maxLength={3000}
                      onChange={(event) => setMessage(event.target.value)}
                      required
                      value={message}
                    />
                  </label>
                  {error && <p className="text-xs text-red-700" role="alert">{error}</p>}
                  <button
                    className="h-11 w-full rounded-md bg-[#08685e] text-xs font-semibold text-white disabled:opacity-50"
                    disabled={contactState.isLoading || !email || subject.trim().length < 3 || message.trim().length < 5}
                    type="submit"
                  >
                    {contactState.isLoading ? 'Sending…' : 'Send message'}
                  </button>
                </form>
              )
            )}
          </section>
        </div>
      )}
    </section>
  );
}

export function OrdersPage() {
  const { orderId } = useParams();
  return orderId ? <OrderDetailsPage orderId={orderId} /> : <OrderListPage />;
}
