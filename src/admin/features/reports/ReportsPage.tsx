import { useState } from 'react';
import {
  useCreateAdminSavedViewMutation,
  useDeleteAdminSavedViewMutation,
  useGetAdminAccessQuery,
  useGetAdminDeliveryMetricsQuery,
  useGetAdminReportDeliveriesQuery,
  useGetAdminReportSettingsQuery,
  useGetAdminSavedViewsQuery,
  useGetFinanceSummaryQuery,
  useGetPurchaserAnalyticsQuery,
  useGetUserAnalyticsQuery,
  useRetryAdminReportDeliveryMutation,
  useUpdateAdminReportSettingsMutation,
  type AdminSavedView,
} from '../../api/adminApi';
import { adminApi } from '../../api/adminApi';
import { useAppDispatch } from '../../store/hooks';
import { downloadCsv } from '../../utils/csv';

type ExportKind = 'USERS' | 'PURCHASERS' | 'VENDORS' | 'TRANSACTIONS' | 'DELIVERIES';
type SavedViewEntity = AdminSavedView['entity'];

interface PageResult<T> {
  rows: T[];
  total: number;
  pageSize: number;
}

async function loadAllPages<T>(
  loadPage: (page: number) => Promise<PageResult<T>>,
) {
  const firstPage = await loadPage(1);
  const rows = [...firstPage.rows];
  const pageSize = firstPage.pageSize;
  if (pageSize < 1) throw new Error('The API returned an invalid page size.');
  const pageCount = Math.ceil(firstPage.total / pageSize);
  for (let page = 2; page <= pageCount; page += 1) {
    const result = await loadPage(page);
    rows.push(...result.rows);
  }
  if (rows.length !== firstPage.total) {
    throw new Error('The export did not include every filtered record.');
  }
  return rows;
}

function metric(value: number) {
  return value.toLocaleString();
}

function accountName(account: {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}) {
  return [account.firstName, account.lastName].filter(Boolean).join(' ') ||
    account.email ||
    'Unknown account';
}

function deliveryNestedText(value: unknown, key: string) {
  if (typeof value !== 'object' || value === null || !(key in value)) return '';
  const result = (value as Record<string, unknown>)[key];
  return typeof result === 'string' ? result : '';
}

function storedFilters(filters: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value.trim().length > 0),
  );
}

function inputClass() {
  return 'min-w-0 rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800';
}

export function ReportsPage() {
  const [recipientsText, setRecipientsText] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [viewFeedback, setViewFeedback] = useState('');
  const [viewError, setViewError] = useState('');
  const [exportFeedback, setExportFeedback] = useState('');
  const [exporting, setExporting] = useState<ExportKind | null>(null);
  const [userFilters, setUserFilters] = useState({
    search: '',
    type: 'all',
    status: '',
    city: '',
    state: '',
    createdFrom: '',
    createdTo: '',
    minSpend: '',
    maxSpend: '',
  });
  const [vendorFilters, setVendorFilters] = useState({ search: '', status: '' });
  const [transactionFilters, setTransactionFilters] = useState({
    search: '',
    status: '',
    from: '',
    to: '',
    minAmount: '',
    maxAmount: '',
  });
  const [deliveryStatus, setDeliveryStatus] = useState('');
  const [viewName, setViewName] = useState('');
  const [viewEntity, setViewEntity] = useState<SavedViewEntity>('TRANSACTIONS');
  const [selectedViewId, setSelectedViewId] = useState('');
  const access = useGetAdminAccessQuery();
  const canManageReports = access.data?.canManageAdmins === true;
  const canSaveViews = access.data?.permissions.includes('reports:write') ?? false;
  const users = useGetUserAnalyticsQuery();
  const purchasers = useGetPurchaserAnalyticsQuery();
  const finance = useGetFinanceSummaryQuery();
  const deliveries = useGetAdminDeliveryMetricsQuery();
  const savedViews = useGetAdminSavedViewsQuery();
  const reportSettings = useGetAdminReportSettingsQuery(undefined, {
    skip: !canManageReports,
  });
  const reportDeliveries = useGetAdminReportDeliveriesQuery(undefined, {
    skip: !canManageReports,
  });
  const [updateSettings, updateState] = useUpdateAdminReportSettingsMutation();
  const [retryDelivery, retryState] = useRetryAdminReportDeliveryMutation();
  const [createSavedView, createViewState] = useCreateAdminSavedViewMutation();
  const [deleteSavedView, deleteViewState] = useDeleteAdminSavedViewMutation();
  const dispatch = useAppDispatch();
  const loading = users.isLoading || purchasers.isLoading || finance.isLoading || deliveries.isLoading;
  const failed = users.isError || purchasers.isError || finance.isError || deliveries.isError;
  const displayedRecipientsText =
    recipientsText ?? reportSettings.data?.recipients.join('\n') ?? '';

  const exportItems = [
    { kind: 'USERS' as const, label: 'Users', permission: 'users:read' },
    { kind: 'PURCHASERS' as const, label: 'Purchasers', permission: 'users:read' },
    { kind: 'TRANSACTIONS' as const, label: 'Transactions', permission: 'transactions:read' },
    { kind: 'VENDORS' as const, label: 'Vendors', permission: 'users:read' },
    { kind: 'DELIVERIES' as const, label: 'Deliveries', permission: 'deliveries:export' },
  ].filter((item) => access.data?.permissions.includes(item.permission));
  function filtersFor(entity: SavedViewEntity) {
    if (entity === 'USERS') {
      return storedFilters({
        ...userFilters,
        type: userFilters.type === 'all' ? '' : userFilters.type,
      });
    }
    if (entity === 'VENDORS') return storedFilters(vendorFilters);
    if (entity === 'DELIVERIES') return storedFilters({ status: deliveryStatus });
    return storedFilters(transactionFilters);
  }

  async function exportAccounts(kind: 'USERS' | 'PURCHASERS') {
    const params = {
      search: userFilters.search || undefined,
      type: kind === 'PURCHASERS'
        ? 'buyers'
        : userFilters.type === 'all'
          ? undefined
          : userFilters.type,
      status: userFilters.status || undefined,
      city: userFilters.city || undefined,
      state: userFilters.state || undefined,
      createdFrom: userFilters.createdFrom
        ? `${userFilters.createdFrom}T00:00:00.000Z`
        : undefined,
      createdTo: userFilters.createdTo
        ? `${userFilters.createdTo}T23:59:59.999Z`
        : undefined,
      minSpend: userFilters.minSpend ? Number(userFilters.minSpend) : undefined,
      maxSpend: userFilters.maxSpend ? Number(userFilters.maxSpend) : undefined,
    };
    const rows = await loadAllPages(async (page) => {
      const result = await dispatch(
        adminApi.endpoints.getAdminUsers.initiate(
          { ...params, page, pageSize: 100 },
          { forceRefetch: true },
        ),
      ).unwrap();
      return { rows: result.users, total: result.total, pageSize: result.pageSize };
    });
    downloadCsv(
      `${kind.toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`,
      ['ID', 'Name', 'Email', 'Phone', 'Type', 'Status', 'City', 'State', 'Joined', 'Paid orders', 'Total spend'],
      rows.map((row) => [
        row.id,
        accountName(row),
        row.email,
        row.phone,
        row.registrationType || row.role,
        row.status,
        row.city,
        row.state,
        row.createdAt,
        row.paidOrders,
        row.totalSpent,
      ]),
    );
    return rows.length;
  }

  async function exportVendors() {
    const rows = await loadAllPages(async (page) => {
      const result = await dispatch(
        adminApi.endpoints.getAdminVendors.initiate(
          {
            search: vendorFilters.search || undefined,
            status: vendorFilters.status || undefined,
            page,
            pageSize: 100,
          },
          { forceRefetch: true },
        ),
      ).unwrap();
      return { rows: result.vendors, total: result.total, pageSize: result.pageSize };
    });
    downloadCsv(
      `vendors-${new Date().toISOString().slice(0, 10)}.csv`,
      ['User ID', 'Store', 'Owner', 'Email', 'Phone', 'Category', 'Subcategory', 'Review status', 'City', 'State', 'Setup complete', 'Products', 'Orders', 'Created'],
      rows.map((row) => [
        row.userId,
        row.storeName,
        accountName(row.user),
        row.user.email,
        row.user.phone,
        row.category,
        row.subCategory,
        row.reviewStatus,
        row.city,
        row.state,
        row.setupCompleted ? 'Yes' : 'No',
        row.productCount,
        row.orderCount,
        row.createdAt,
      ]),
    );
    return rows.length;
  }

  async function exportTransactions() {
    const params = {
      search: transactionFilters.search || undefined,
      status: transactionFilters.status || undefined,
      from: transactionFilters.from || undefined,
      to: transactionFilters.to || undefined,
      minAmount: transactionFilters.minAmount
        ? Number(transactionFilters.minAmount)
        : undefined,
      maxAmount: transactionFilters.maxAmount
        ? Number(transactionFilters.maxAmount)
        : undefined,
    };
    const rows = await loadAllPages(async (page) => {
      const result = await dispatch(
        adminApi.endpoints.getAdminTransactions.initiate(
          { ...params, page, pageSize: 100 },
          { forceRefetch: true },
        ),
      ).unwrap();
      return {
        rows: result.transactions,
        total: result.total,
        pageSize: result.pageSize,
      };
    });
    downloadCsv(
      `transactions-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Order ID', 'Created', 'Order status', 'Payment status', 'Method', 'Reference', 'Buyer', 'Subtotal', 'Delivery fee', 'Service fee', 'Total', 'Vendors', 'Items'],
      rows.map((row) => [
        row.id,
        row.createdAt,
        row.status,
        row.paymentStatus,
        row.paymentMethod,
        row.paymentReference,
        row.user ? accountName(row.user) : 'Guest checkout',
        row.subtotal,
        row.deliveryFee,
        row.serviceFee,
        row.total,
        [...new Set(row.items.map((item) => item.vendorName))].join('; '),
        row.items.map((item) => `${item.quantity} x ${item.name}`).join('; '),
      ]),
    );
    return rows.length;
  }

  async function exportDeliveries() {
    const rows = await dispatch(
      adminApi.endpoints.getAdminDeliveriesExport.initiate(
        { status: deliveryStatus || undefined },
        { forceRefetch: true },
      ),
    ).unwrap();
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
        delivery.fulfillment.order.user
          ? [delivery.fulfillment.order.user.firstName, delivery.fulfillment.order.user.lastName]
              .filter(Boolean)
              .join(' ') || delivery.fulfillment.order.user.phone
          : 'Guest buyer',
        delivery.fulfillment.order.user?.phone,
        delivery.fulfillment.order.deliveryAddress,
        deliveryNestedText(delivery.rider, 'name'),
        deliveryNestedText(delivery.rider, 'phone'),
        [...new Set(delivery.fulfillment.order.items.map((item) => item.vendorName))].join('; '),
      ]),
    );
    return rows.length;
  }

  async function exportData(kind: ExportKind) {
    setExporting(kind);
    setExportFeedback('');
    try {
      const count = kind === 'USERS' || kind === 'PURCHASERS'
        ? await exportAccounts(kind)
        : kind === 'VENDORS'
          ? await exportVendors()
          : kind === 'TRANSACTIONS'
            ? await exportTransactions()
            : await exportDeliveries();
      setExportFeedback(`Exported ${metric(count)} matching ${kind.toLowerCase()}.`);
    } catch {
      setExportFeedback(`Could not export matching ${kind.toLowerCase()}. No CSV was downloaded.`);
    } finally {
      setExporting(null);
    }
  }

  async function saveCurrentView() {
    setViewFeedback('');
    setViewError('');
    try {
      const saved = await createSavedView({
        name: viewName,
        entity: viewEntity,
        filters: filtersFor(viewEntity),
      }).unwrap();
      setSelectedViewId(saved.id);
      setViewName('');
      setViewFeedback('Saved view created.');
    } catch {
      setViewError('Could not save this view. Check the name and your report permissions.');
    }
  }

  function applySavedView(viewId: string) {
    const view = savedViews.data?.find((item) => item.id === viewId);
    setSelectedViewId(viewId);
    if (!view) return;
    setViewEntity(view.entity);
    if (view.entity === 'USERS') {
      setUserFilters({
        search: view.filters.search || '',
        type: view.filters.type || 'all',
        status: view.filters.status || '',
        city: view.filters.city || '',
        state: view.filters.state || '',
        createdFrom: view.filters.createdFrom || '',
        createdTo: view.filters.createdTo || '',
        minSpend: view.filters.minSpend || '',
        maxSpend: view.filters.maxSpend || '',
      });
    } else if (view.entity === 'VENDORS') {
      setVendorFilters({
        search: view.filters.search || '',
        status: view.filters.status || '',
      });
    } else if (view.entity === 'DELIVERIES') {
      setDeliveryStatus(view.filters.status || '');
    } else {
      setTransactionFilters({
        search: view.filters.search || '',
        status: view.filters.status || '',
        from: view.filters.from || '',
        to: view.filters.to || '',
        minAmount: view.filters.minAmount || '',
        maxAmount: view.filters.maxAmount || '',
      });
    }
    setViewFeedback(`Applied "${view.name}".`);
    setViewError('');
  }

  async function removeSavedView() {
    if (!selectedViewId) return;
    setViewFeedback('');
    setViewError('');
    try {
      await deleteSavedView(selectedViewId).unwrap();
      setSelectedViewId('');
      setViewFeedback('Saved view deleted.');
    } catch {
      setViewError('Could not delete the saved view.');
    }
  }

  async function saveRecipients(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback('');
    setErrorMessage('');
    const recipients = displayedRecipientsText
      .split(/[,\n;]/)
      .map((email) => email.trim())
      .filter(Boolean);
    try {
      await updateSettings({ recipients }).unwrap();
      setRecipientsText(recipients.join('\n'));
      setFeedback('Scheduled report recipients saved.');
    } catch {
      setErrorMessage('Could not save recipients. Confirm your Super Admin access and the report migration.');
    }
  }

  async function retry(id: string) {
    setFeedback('');
    setErrorMessage('');
    try {
      const result = await retryDelivery(id).unwrap();
      setFeedback(
        result.status === 'SENT'
          ? 'Report email sent.'
          : `Retry ended with status ${result.status}. Check delivery history for details.`,
      );
    } catch {
      setErrorMessage('Could not retry this report delivery. Check recipients and delivery configuration.');
    }
  }

  const fieldLabelClass = 'grid gap-1 text-[11px] font-medium text-slate-600';
  const savedViewOptions = savedViews.data?.filter((view) => view.entity === viewEntity) ?? [];

  return (
    <section className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Reporting</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">Reports &amp; Exports</h2>
        <p className="mt-2 text-sm text-slate-600">
          Export filtered platform records as CSV, schedule email summaries, and review data-backed snapshots.
        </p>
      </header>

      {loading ? <p className="text-sm text-slate-600">Loading report summaries…</p> :
      failed || !users.data || !purchasers.data || !finance.data || !deliveries.data ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">
          One or more reports could not be loaded. Confirm the admin API and required migrations are available.
        </p>
      ) : (
        <section aria-label="Report summaries" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Active users', metric(users.data.activeUsers)],
            ['New users (30 days)', metric(users.data.newUsersLast30Days)],
            ['Repeat purchase rate', `${purchasers.data.repeatPurchaseRate.toFixed(2)}%`],
            ['Paid order GMV', `NGN ${finance.data.grossMerchandiseValue.toLocaleString()}`],
            ['Failed payment rate', `${finance.data.failedPaymentRate.toFixed(2)}%`],
            ['Deliveries monitored', metric(deliveries.data.totalDeliveries)],
            ['Delayed deliveries', metric(deliveries.data.delayedDeliveries)],
            ['On-time delivery', deliveries.data.onTimeRate === null ? 'Not tracked' : `${deliveries.data.onTimeRate.toFixed(2)}%`],
          ].map(([label, value]) => (
            <article className="rounded-xl border border-slate-200 bg-white p-5" key={label}>
              <p className="text-sm text-slate-500">{label}</p>
              <p className="mt-2 text-xl font-semibold text-slate-950">{value}</p>
            </article>
          ))}
        </section>
      )}

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">CSV Exports</h3>
            <p className="mt-1 text-xs text-slate-500">
              Set filters for each dataset, then export every matching record. Exports follow your role permissions.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-medium text-emerald-800">
            Access controlled
          </span>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {exportItems.some((item) => item.kind === 'USERS' || item.kind === 'PURCHASERS') && (
            <article className="space-y-3 rounded-lg border border-slate-100 p-4">
              <h4 className="text-xs font-semibold text-slate-900">Users &amp; Purchasers</h4>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className={fieldLabelClass}>Search<input className={inputClass()} onChange={(event) => setUserFilters({ ...userFilters, search: event.target.value })} value={userFilters.search} /></label>
                <label className={fieldLabelClass}>Account type<select className={inputClass()} onChange={(event) => setUserFilters({ ...userFilters, type: event.target.value })} value={userFilters.type}><option value="all">All</option><option value="buyers">Purchasers</option><option value="vendors">Vendors</option></select></label>
                <label className={fieldLabelClass}>Status<select className={inputClass()} onChange={(event) => setUserFilters({ ...userFilters, status: event.target.value })} value={userFilters.status}><option value="">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option><option value="closed">Closed</option></select></label>
                <label className={fieldLabelClass}>City<input className={inputClass()} onChange={(event) => setUserFilters({ ...userFilters, city: event.target.value })} value={userFilters.city} /></label>
                <label className={fieldLabelClass}>State<input className={inputClass()} onChange={(event) => setUserFilters({ ...userFilters, state: event.target.value })} value={userFilters.state} /></label>
                <label className={fieldLabelClass}>Joined from<input className={inputClass()} onChange={(event) => setUserFilters({ ...userFilters, createdFrom: event.target.value })} type="date" value={userFilters.createdFrom} /></label>
                <label className={fieldLabelClass}>Joined to<input className={inputClass()} onChange={(event) => setUserFilters({ ...userFilters, createdTo: event.target.value })} type="date" value={userFilters.createdTo} /></label>
                <label className={fieldLabelClass}>Minimum spend<input className={inputClass()} min="0" onChange={(event) => setUserFilters({ ...userFilters, minSpend: event.target.value })} type="number" value={userFilters.minSpend} /></label>
                <label className={fieldLabelClass}>Maximum spend<input className={inputClass()} min="0" onChange={(event) => setUserFilters({ ...userFilters, maxSpend: event.target.value })} type="number" value={userFilters.maxSpend} /></label>
              </div>
              <div className="flex flex-wrap gap-2">
                {exportItems.filter((item) => item.kind === 'USERS' || item.kind === 'PURCHASERS').map((item) => (
                  <button className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={exporting !== null} key={item.kind} onClick={() => void exportData(item.kind)} type="button">
                    {exporting === item.kind ? 'Exporting…' : `Export ${item.label}`}
                  </button>
                ))}
              </div>
            </article>
          )}

          {exportItems.some((item) => item.kind === 'VENDORS') && (
            <article className="space-y-3 rounded-lg border border-slate-100 p-4">
              <h4 className="text-xs font-semibold text-slate-900">Vendors</h4>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className={fieldLabelClass}>Search<input className={inputClass()} onChange={(event) => setVendorFilters({ ...vendorFilters, search: event.target.value })} value={vendorFilters.search} /></label>
                <label className={fieldLabelClass}>Review status<select className={inputClass()} onChange={(event) => setVendorFilters({ ...vendorFilters, status: event.target.value })} value={vendorFilters.status}><option value="">All statuses</option><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="DRAFT">Draft</option></select></label>
              </div>
              <button className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={exporting !== null} onClick={() => void exportData('VENDORS')} type="button">
                {exporting === 'VENDORS' ? 'Exporting…' : 'Export Vendors'}
              </button>
            </article>
          )}

          {exportItems.some((item) => item.kind === 'TRANSACTIONS') && (
            <article className="space-y-3 rounded-lg border border-slate-100 p-4">
              <h4 className="text-xs font-semibold text-slate-900">Transactions</h4>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className={fieldLabelClass}>Search<input className={inputClass()} onChange={(event) => setTransactionFilters({ ...transactionFilters, search: event.target.value })} value={transactionFilters.search} /></label>
                <label className={fieldLabelClass}>Payment status<select className={inputClass()} onChange={(event) => setTransactionFilters({ ...transactionFilters, status: event.target.value })} value={transactionFilters.status}><option value="">All statuses</option><option value="paid">Paid</option><option value="pending">Pending</option><option value="failed">Failed</option><option value="refunded">Refunded</option><option value="cancelled">Cancelled</option></select></label>
                <label className={fieldLabelClass}>From<input className={inputClass()} onChange={(event) => setTransactionFilters({ ...transactionFilters, from: event.target.value })} type="date" value={transactionFilters.from} /></label>
                <label className={fieldLabelClass}>To<input className={inputClass()} onChange={(event) => setTransactionFilters({ ...transactionFilters, to: event.target.value })} type="date" value={transactionFilters.to} /></label>
                <label className={fieldLabelClass}>Minimum amount<input className={inputClass()} min="0" onChange={(event) => setTransactionFilters({ ...transactionFilters, minAmount: event.target.value })} type="number" value={transactionFilters.minAmount} /></label>
                <label className={fieldLabelClass}>Maximum amount<input className={inputClass()} min="0" onChange={(event) => setTransactionFilters({ ...transactionFilters, maxAmount: event.target.value })} type="number" value={transactionFilters.maxAmount} /></label>
              </div>
              <button className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={exporting !== null} onClick={() => void exportData('TRANSACTIONS')} type="button">
                {exporting === 'TRANSACTIONS' ? 'Exporting…' : 'Export Transactions'}
              </button>
            </article>
          )}

          {exportItems.some((item) => item.kind === 'DELIVERIES') && (
            <article className="space-y-3 rounded-lg border border-slate-100 p-4">
              <h4 className="text-xs font-semibold text-slate-900">Deliveries</h4>
              <label className={fieldLabelClass}>Delivery status<select className={inputClass()} onChange={(event) => setDeliveryStatus(event.target.value)} value={deliveryStatus}><option value="">All statuses</option><option value="picked-up">Picked up</option><option value="out_for_delivery">Out for delivery</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></label>
              <button className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={exporting !== null} onClick={() => void exportData('DELIVERIES')} type="button">
                {exporting === 'DELIVERIES' ? 'Exporting…' : 'Export Deliveries'}
              </button>
            </article>
          )}
        </div>
        {exportFeedback && <p className="text-sm text-slate-700" role="status">{exportFeedback}</p>}
        {!exportItems.length && <p className="text-sm text-slate-500">No data export areas are available for this role.</p>}
      </section>

      {canSaveViews && (
        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h3 className="text-sm font-semibold">Saved views</h3>
            <p className="mt-1 text-xs text-slate-500">Save the active filters for a dataset, then reapply or remove the view later.</p>
          </div>
          {viewFeedback && <p className="text-sm text-emerald-800" role="status">{viewFeedback}</p>}
          {viewError && <p className="text-sm text-red-800" role="alert">{viewError}</p>}
          {savedViews.isError && <p className="text-sm text-red-800" role="alert">Could not load saved views.</p>}
          <div className="grid gap-3 md:grid-cols-[1fr_1fr_2fr_auto_auto]">
            <label className={fieldLabelClass}>Dataset<select className={inputClass()} onChange={(event) => { setViewEntity(event.target.value as SavedViewEntity); setSelectedViewId(''); }} value={viewEntity}><option value="TRANSACTIONS">Transactions</option><option value="USERS">Users &amp; purchasers</option><option value="VENDORS">Vendors</option><option value="DELIVERIES">Deliveries</option></select></label>
            <label className={fieldLabelClass}>Existing view<select className={inputClass()} onChange={(event) => applySavedView(event.target.value)} value={selectedViewId}><option value="">Choose a view</option>{savedViewOptions.map((view) => <option key={view.id} value={view.id}>{view.name}</option>)}</select></label>
            <label className={fieldLabelClass}>Save current filters as<input className={inputClass()} maxLength={80} onChange={(event) => setViewName(event.target.value)} value={viewName} /></label>
            <button className="self-end rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50" disabled={!viewName.trim() || createViewState.isLoading} onClick={() => void saveCurrentView()} type="button">{createViewState.isLoading ? 'Saving…' : 'Save view'}</button>
            <button className="self-end rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50" disabled={!selectedViewId || deleteViewState.isLoading} onClick={() => void removeSavedView()} type="button">Delete view</button>
          </div>
        </section>
      )}

      {canManageReports && (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <div>
            <h3 className="text-base font-semibold">Scheduled email reports</h3>
            <p className="mt-1 text-sm text-slate-600">
              Daily at {reportSettings.data?.dailyTime ?? '08:00'} and every {reportSettings.data?.weeklyDay ?? 'Monday'} at {reportSettings.data?.weeklyTime ?? '08:00'} ({reportSettings.data?.timeZone ?? 'Africa/Lagos'}).
              Reports are sent through the configured Resend account.
            </p>
          </div>
          {feedback && <p className="text-sm text-emerald-800" role="status">{feedback}</p>}
          {errorMessage && <p className="text-sm text-red-800" role="alert">{errorMessage}</p>}
          {reportSettings.isError && (
            <p className="text-sm text-red-800" role="alert">Could not load report settings. Confirm the scheduled-reports migration has been applied.</p>
          )}
          <form className="space-y-3" onSubmit={(event) => void saveRecipients(event)}>
            <label className="block text-sm font-medium text-slate-700">
              Recipient email addresses (one per line or comma-separated)
              <textarea
                className="mt-1 block min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2"
                onChange={(event) => setRecipientsText(event.target.value)}
                placeholder="reports@example.com"
                value={displayedRecipientsText}
              />
            </label>
            <button
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              disabled={updateState.isLoading || reportSettings.isLoading}
              type="submit"
            >
              {updateState.isLoading ? 'Saving…' : 'Save recipients'}
            </button>
          </form>

          <div className="overflow-x-auto">
            <h4 className="text-sm font-semibold">Recent delivery history</h4>
            {reportDeliveries.isError && (
              <p className="mt-2 text-sm text-red-800" role="alert">Could not load report delivery history.</p>
            )}
            {reportDeliveries.data?.length ? (
              <table className="mt-2 w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr><th className="px-3 py-2">Report</th><th className="px-3 py-2">Period</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Attempts</th><th className="px-3 py-2">Details</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reportDeliveries.data.map((delivery) => (
                    <tr key={delivery.id}>
                      <td className="px-3 py-2">{delivery.scheduleType}</td>
                      <td className="px-3 py-2">{delivery.periodKey}</td>
                      <td className="px-3 py-2">{delivery.status}</td>
                      <td className="px-3 py-2">{delivery.attempts}</td>
                      <td className="px-3 py-2">
                        {delivery.status === 'FAILED' && (
                          <div className="flex items-center gap-3">
                            <span className="max-w-sm text-xs text-red-800">{delivery.lastError}</span>
                            <button
                              className="shrink-0 rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium disabled:opacity-50"
                              disabled={retryState.isLoading}
                              onClick={() => void retry(delivery.id)}
                              type="button"
                            >
                              Retry
                            </button>
                          </div>
                        )}
                        {delivery.status === 'SENT' && delivery.sentAt
                          ? `Sent ${new Date(delivery.sentAt).toLocaleString()}`
                          : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : !reportDeliveries.isLoading && !reportDeliveries.isError ? (
              <p className="mt-2 text-sm text-slate-500">No scheduled reports have been delivered yet.</p>
            ) : null}
          </div>
        </section>
      )}

      <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Email reports contain current aggregate snapshots (new-user count covers the last 30 days). Missing product-funnel, session, and delivery-timing data is shown as unavailable rather than estimated. Delivery requires the report migration and Resend configuration.
      </p>
    </section>
  );
}
