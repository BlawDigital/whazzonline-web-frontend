import { useState } from 'react';
import {
  useCreateAdminSavedViewMutation,
  useDeleteAdminSavedViewMutation,
  useFlagAdminTransactionMutation,
  useGetAdminRefundRequestsQuery,
  useGetAdminSavedViewsQuery,
  useGetAdminTransactionsQuery,
  useGetAdminAccessQuery,
  useGetFinanceSummaryQuery,
  useReconcilePaystackReportMutation,
  type AdminReconciliationResult,
} from '../../api/adminApi';
import { adminApi } from '../../api/adminApi';
import { useAppDispatch } from '../../store/hooks';
import { downloadCsv } from '../../utils/csv';

function money(value: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 2,
  }).format(value);
}

function dateLabel(value: string) {
  return new Date(value).toLocaleString();
}

function personLabel(person: {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
} | null) {
  return person
    ? [person.firstName, person.lastName].filter(Boolean).join(' ') ||
        person.email ||
        'Unknown account'
    : 'Guest checkout';
}

function chartPath(
  values: number[],
  maxValue: number,
  width: number,
  height: number,
) {
  if (!values.length) return '';
  return values
    .map((value, index) => {
      const x = values.length === 1 ? width / 2 : (index / (values.length - 1)) * width;
      const y = height - (value / Math.max(1, maxValue)) * height;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

export function FinancePage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [page, setPage] = useState(1);
  const [refundsTab, setRefundsTab] = useState(false);
  const [flagOrderId, setFlagOrderId] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState('');
  const [viewName, setViewName] = useState('');
  const [selectedViewId, setSelectedViewId] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [reconciliation, setReconciliation] =
    useState<AdminReconciliationResult | null>(null);
  const [reconciliationFile, setReconciliationFile] = useState<File | null>(null);
  const [reconciliationFrom, setReconciliationFrom] = useState('');
  const [reconciliationTo, setReconciliationTo] = useState('');
  const [amountUnit, setAmountUnit] = useState<'major' | 'minor'>('major');
  const [reconciliationError, setReconciliationError] = useState('');
  const [reconcilePaystackReport, reconciliationState] =
    useReconcilePaystackReportMutation();
  const access = useGetAdminAccessQuery();
  const canFlagTransactions =
    access.data?.permissions.includes('transactions:write') ?? false;
  const summary = useGetFinanceSummaryQuery();
  const savedViews = useGetAdminSavedViewsQuery();
  const transactions = useGetAdminTransactionsQuery({
    search,
    status: status || undefined,
    from: from || undefined,
    to: to || undefined,
    minAmount: minAmount ? Number(minAmount) : undefined,
    maxAmount: maxAmount ? Number(maxAmount) : undefined,
    page,
    pageSize: 25,
  });
  const failedTransactions = useGetAdminTransactionsQuery({
    status: 'failed',
    page: 1,
    pageSize: 5,
  });
  const refunds = useGetAdminRefundRequestsQuery(undefined, {
    skip: !refundsTab,
  });
  const [flagTransaction, flagState] = useFlagAdminTransactionMutation();
  const [createSavedView, createViewState] = useCreateAdminSavedViewMutation();
  const [deleteSavedView, deleteViewState] = useDeleteAdminSavedViewMutation();
  const dispatch = useAppDispatch();

  async function exportTransactions() {
    setIsExporting(true);
    setFeedback('');
    try {
      const firstPage = await dispatch(
        adminApi.endpoints.getAdminTransactions.initiate(
          {
            search,
            status: status || undefined,
            from: from || undefined,
            to: to || undefined,
            minAmount: minAmount ? Number(minAmount) : undefined,
            maxAmount: maxAmount ? Number(maxAmount) : undefined,
            page: 1,
            pageSize: 100,
          },
          { forceRefetch: true },
        ),
      ).unwrap();
      const rows = [...firstPage.transactions];
      const totalPages = Math.ceil(firstPage.total / firstPage.pageSize);
      for (let currentPage = 2; currentPage <= totalPages; currentPage += 1) {
        const nextPage = await dispatch(
          adminApi.endpoints.getAdminTransactions.initiate(
            {
              search,
              status: status || undefined,
              from: from || undefined,
              to: to || undefined,
              minAmount: minAmount ? Number(minAmount) : undefined,
              maxAmount: maxAmount ? Number(maxAmount) : undefined,
              page: currentPage,
              pageSize: 100,
            },
            { forceRefetch: true },
          ),
        ).unwrap();
        rows.push(...nextPage.transactions);
      }
      if (rows.length !== firstPage.total) {
        throw new Error('The export did not include all matching transactions.');
      }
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
          personLabel(row.user),
          row.subtotal,
          row.deliveryFee,
          row.serviceFee,
          row.total,
          [...new Set(row.items.map((item) => item.vendorName))].join('; '),
          row.items.map((item) => `${item.quantity} x ${item.name}`).join('; '),
        ]),
      );
    } catch {
      setFeedback('Could not export all matching transactions. No CSV was downloaded.');
    } finally {
      setIsExporting(false);
    }
  }

  async function saveCurrentView(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback('');
    try {
      const saved = await createSavedView({
        name: viewName,
        entity: 'TRANSACTIONS',
        filters: { search, status, from, to, minAmount, maxAmount },
      }).unwrap();
      setSelectedViewId(saved.id);
      setViewName('');
      setFeedback('Transaction view saved.');
    } catch {
      setFeedback('Could not save this view. Check the admin database migration.');
    }
  }

  function applySavedView(viewId: string) {
    setSelectedViewId(viewId);
    const view = savedViews.data?.find((item) => item.id === viewId);
    if (!view) return;
    setSearch(view.filters.search || '');
    setStatus(view.filters.status || '');
    setFrom(view.filters.from || '');
    setTo(view.filters.to || '');
    setMinAmount(view.filters.minAmount || '');
    setMaxAmount(view.filters.maxAmount || '');
    setPage(1);
    setRefundsTab(false);
  }

  async function removeSavedView() {
    if (!selectedViewId) return;
    setFeedback('');
    try {
      await deleteSavedView(selectedViewId).unwrap();
      setSelectedViewId('');
      setFeedback('Saved view deleted.');
    } catch {
      setFeedback('Could not delete the saved view.');
    }
  }

  async function submitFlag(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!flagOrderId) return;
    setFeedback('');
    try {
      await flagTransaction({ orderId: flagOrderId, reason }).unwrap();
      setFeedback('Transaction flagged for review.');
      setFlagOrderId(null);
      setReason('');
    } catch {
      setFeedback('Could not flag this transaction. Retry and check the audit history.');
    }
  }

  async function submitReconciliation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reconciliationFile) return;
    setReconciliationError('');
    setReconciliation(null);
    try {
      const result = await reconcilePaystackReport({
        file: reconciliationFile,
        from: reconciliationFrom,
        to: reconciliationTo,
        amountUnit,
      }).unwrap();
      setReconciliation(result);
    } catch {
      setReconciliationError(
        'Could not reconcile this report. Confirm the CSV columns and selected amount unit.',
      );
    }
  }

  function exportReconciliation() {
    if (!reconciliation) return;
    downloadCsv(
      `paystack-reconciliation-${reconciliation.dateRange.from}-${reconciliation.dateRange.to}.csv`,
      [
        'Record type',
        'Result',
        'Paystack row',
        'Date',
        'Reference',
        'Report amount (minor units)',
        'Fee (minor units)',
        'Order ID',
        'Platform amount (minor units)',
        'Difference (minor units)',
      ],
      [
        ...reconciliation.dailyTotals.map((day) => [
          'Daily',
          day.result,
          '',
          day.date,
          '',
          day.reportAmount,
          '',
          '',
          day.platformAmount,
          day.difference,
        ]),
        ...reconciliation.rows.map((row) => [
          'Transaction',
          row.result,
          row.rowNumber,
          row.date,
          row.reference,
          row.amount,
          row.fee,
          row.orderId,
          row.platformAmount,
          row.difference,
        ]),
        ...reconciliation.platformOnly.map((row) => [
          'WhazzOnline only',
          'whazzonline_only',
          '',
          '',
          row.reference,
          '',
          '',
          row.orderId,
          row.amount,
          '',
        ]),
      ],
    );
  }

  if (summary.isLoading) {
    return <p className="p-8 text-sm text-slate-600">Loading finance data…</p>;
  }
  if (summary.isError || !summary.data) {
    return (
      <div className="space-y-3" role="alert">
        <h2 className="text-2xl font-semibold text-slate-950">Transactions unavailable</h2>
        <p className="text-sm text-red-700">Could not load the finance summary.</p>
        <button className="text-sm font-semibold text-emerald-800 underline" onClick={() => void summary.refetch()} type="button">Retry</button>
      </div>
    );
  }

  const metrics = summary.data;
  const pageCount = Math.max(1, Math.ceil((transactions.data?.total ?? 0) / 25));
  const statusLabels = [
    { key: 'PAID', label: 'Paid', color: '#08765d' },
    { key: 'PENDING', label: 'Pending', color: '#f59e0b' },
    { key: 'FAILED', label: 'Failed', color: '#ef4444' },
    { key: 'REFUNDED', label: 'Refunded', color: '#3b82f6' },
    { key: 'CANCELLED', label: 'Cancelled', color: '#94a3b8' },
    { key: 'OTHER', label: 'Other', color: '#cbd5e1' },
  ].map((item) => ({ ...item, count: metrics.statusCounts[item.key] ?? 0 }));
  const statusTotal = statusLabels.reduce((sum, item) => sum + item.count, 0);
  let statusOffset = 0;
  const statusGradient = statusTotal
    ? `conic-gradient(${statusLabels
        .map((item) => {
          const start = (statusOffset / statusTotal) * 360;
          statusOffset += item.count;
          return `${item.color} ${start}deg ${(statusOffset / statusTotal) * 360}deg`;
        })
        .join(', ')})`
    : 'conic-gradient(#e2e8f0 0deg 360deg)';
  const maxRevenue = Math.max(
    1,
    ...metrics.revenueTrend.flatMap((day) => [day.gmv, day.netRevenue]),
  );

  return (
    <section className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Finance</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">Transactions &amp; Revenue Analytics</h2>
        <p className="mt-2 text-sm text-slate-600">
          Track payments, revenue, and reconciliation.
        </p>
      </header>

      <section aria-label="Finance metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          ['Transactions', metrics.transactionCount.toLocaleString(), `${metrics.newTransactionsThisMonth.toLocaleString()} new this month`],
          ['Paid orders', metrics.paidOrders.toLocaleString(), `${metrics.paidOrdersThisMonth.toLocaleString()} this month`],
          ['GMV', money(metrics.grossMerchandiseValue), `This month ${money(metrics.grossMerchandiseValueThisMonth)}`],
          ['Net revenue', money(metrics.netRevenue), `This month ${money(metrics.netRevenueThisMonth)}`],
          ['Average order value', money(metrics.averageOrderValue), `${metrics.failedPaymentRate.toFixed(2)}% failed payment rate`],
        ].map(([label, value, note]) => (
          <article className="rounded-xl border border-slate-200 bg-white p-5" key={label}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">{value}</p>
            <p className="mt-1 text-[10px] text-slate-500">{note}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-950">Revenue analysis</h3>
              <p className="mt-1 text-xs text-slate-500">Daily GMV and net revenue · last 30 days · Africa/Lagos</p>
            </div>
            <div className="flex gap-4 text-xs text-slate-600">
              <span><span className="mr-1 inline-block size-2 rounded-full bg-emerald-700" />GMV</span>
              <span><span className="mr-1 inline-block size-2 rounded-full bg-sky-500" />Net revenue</span>
            </div>
          </div>
          {!metrics.revenueTrend.length ? (
            <p className="mt-6 text-sm text-slate-500">No transaction trend data is available.</p>
          ) : (
            <div className="mt-4">
              <svg
                aria-label="Daily GMV and net revenue trend"
                className="h-52 w-full overflow-visible"
                preserveAspectRatio="none"
                role="img"
                viewBox="0 0 600 180"
              >
                {[0, 1, 2, 3].map((line) => (
                  <line
                    key={line}
                    stroke="#e2e8f0"
                    strokeDasharray="3 4"
                    x1="0"
                    x2="600"
                    y1={line * 55 + 10}
                    y2={line * 55 + 10}
                  />
                ))}
                <path
                  d={chartPath(metrics.revenueTrend.map((day) => day.gmv), maxRevenue, 600, 165)}
                  fill="none"
                  stroke="#08765d"
                  strokeWidth="2.5"
                />
                <path
                  d={chartPath(metrics.revenueTrend.map((day) => day.netRevenue), maxRevenue, 600, 165)}
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth="2.5"
                />
              </svg>
              <div className="flex justify-between text-[9px] text-slate-400">
                <span>{metrics.revenueTrend[0]?.date}</span>
                <span>{metrics.revenueTrend.at(-1)?.date}</span>
              </div>
            </div>
          )}
          {metrics.revenueTrendTruncated && (
            <p className="mt-3 text-xs text-amber-800">Trend is based on the latest 10,000 orders in the selected period.</p>
          )}
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-950">Transaction statuses</h3>
          <p className="mt-1 text-xs text-slate-500">Orders grouped by recorded payment and cancellation status</p>
          <div className="mt-5 flex items-center justify-center gap-5">
            <div
              aria-label={`${statusTotal.toLocaleString()} transactions by status`}
              className="grid size-32 shrink-0 place-items-center rounded-full"
              role="img"
              style={{ background: statusGradient }}
            >
              <span className="grid size-20 place-items-center rounded-full bg-white text-lg font-semibold text-slate-900">
                {statusTotal.toLocaleString()}
              </span>
            </div>
            <ul className="min-w-0 space-y-3">
              {statusLabels.map((item) => (
                <li className="flex items-center justify-between gap-4 text-xs" key={item.key}>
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
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-950">Payment method performance</h3>
        {!metrics.paymentMethods.length ? (
          <p className="mt-3 text-sm text-slate-500">No payment attempts recorded.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr><th className="pb-3">Method</th><th className="pb-3">Attempts</th><th className="pb-3">Successful</th><th className="pb-3">Failed</th><th className="pb-3">Success rate</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.paymentMethods.map((method) => (
                  <tr key={method.method}>
                    <td className="py-3 font-medium">{method.method}</td>
                    <td className="py-3">{method.attempts}</td>
                    <td className="py-3">{method.successful}</td>
                    <td className="py-3">{method.failed}</td>
                    <td className="py-3">{method.successRate.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-950">Failed payment analysis</h3>
            <p className="mt-1 text-xs text-slate-500">
              Failure reasons and retry state are not stored in the current order model.
            </p>
          </div>
          <button
            className="text-xs font-semibold text-emerald-800 underline"
            onClick={() => {
              setRefundsTab(false);
              setStatus('failed');
              setPage(1);
            }}
            type="button"
          >
            View all failed transactions
          </button>
        </div>
        {failedTransactions.isLoading ? (
          <p className="mt-4 text-sm text-slate-500">Loading failed transactions…</p>
        ) : failedTransactions.isError ? (
          <p className="mt-4 text-sm text-red-700" role="alert">Could not load failed transactions.</p>
        ) : !failedTransactions.data?.transactions.length ? (
          <p className="mt-4 text-sm text-slate-500">No failed transactions are recorded.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {failedTransactions.data.transactions.map((transaction) => (
              <li className="flex flex-wrap justify-between gap-2 py-3 text-xs" key={transaction.id}>
                <span className="font-medium text-slate-800">{transaction.id} · {personLabel(transaction.user)}</span>
                <span className="text-slate-600">{dateLabel(transaction.createdAt)} · {money(transaction.total)} · retry status not recorded</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {(!metrics.dataCoverage.failureReasons ||
        !metrics.dataCoverage.retryStatus ||
        !metrics.dataCoverage.refundAmounts ||
        !metrics.dataCoverage.refundApprover ||
        !metrics.dataCoverage.paymentProof) && (
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          The database does not record payment failure reasons, retry state, refund
          amounts, refund approvers, or payment proof. GMV uses paid orders; net
          revenue subtracts recorded refunded orders and cancelled paid orders only.
        </p>
      )}

      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
        <div>
          <h3 className="text-base font-semibold text-slate-950">Paystack reconciliation</h3>
          <p className="mt-1 text-sm text-slate-600">
            Upload a transaction-level CSV and compare successful Paystack rows with paid orders by exact reference.
          </p>
        </div>
        <form className="grid gap-3 md:grid-cols-2 xl:grid-cols-5" onSubmit={(event) => void submitReconciliation(event)}>
          <label className="text-xs font-medium text-slate-600">
            Paystack CSV (max 5 MB)
            <input
              accept=".csv,text/csv"
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              onChange={(event) => setReconciliationFile(event.target.files?.[0] ?? null)}
              required
              type="file"
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            From (Africa/Lagos)
            <input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(event) => setReconciliationFrom(event.target.value)} required type="date" value={reconciliationFrom} />
          </label>
          <label className="text-xs font-medium text-slate-600">
            To (Africa/Lagos)
            <input className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(event) => setReconciliationTo(event.target.value)} required type="date" value={reconciliationTo} />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Amount column unit
            <select className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" onChange={(event) => setAmountUnit(event.target.value as 'major' | 'minor')} value={amountUnit}>
              <option value="major">Major units (e.g. 1,250.00 NGN)</option>
              <option value="minor">Minor units (e.g. 125000 kobo)</option>
            </select>
          </label>
          <button className="self-end rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={reconciliationState.isLoading || !reconciliationFile} type="submit">
            {reconciliationState.isLoading ? 'Reconciling…' : 'Reconcile report'}
          </button>
        </form>
        {reconciliationError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{reconciliationError}</p>}
        {reconciliation && (
          <div className="space-y-4">
            <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              Assumptions: {reconciliation.assumptions.join(' ')}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-4 text-sm">
                <span>Matched: <strong>{reconciliation.counts.matched}</strong></span>
                <span>Amount mismatches: <strong>{reconciliation.counts.amountMismatches}</strong></span>
                <span>Paystack-only: <strong>{reconciliation.counts.paystackOnly}</strong></span>
                <span>Whazzonline-only: <strong>{reconciliation.counts.whazzonlineOnly}</strong></span>
                <span>Duplicates: <strong>{reconciliation.counts.duplicateReferences}</strong></span>
              </div>
              <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium" onClick={exportReconciliation} type="button">Export all rows</button>
            </div>
            <p className="text-sm text-slate-700">
              Report total {money(reconciliation.reportTotal / 100)} · Whazzonline total {money(reconciliation.expectedTotal / 100)} · Difference {money(reconciliation.difference / 100)}
            </p>
            <section className="rounded-lg border border-slate-100 p-4">
              <h4 className="text-sm font-semibold text-slate-900">Daily payout reconciliation</h4>
              {!reconciliation.dailyTotalsAvailable ? (
                <p className="mt-2 text-xs text-amber-800">
                  The uploaded report is missing dates on {reconciliation.unassignedReportDateRows.toLocaleString()} row(s), so daily totals cannot be compared. Exact-reference matching remains available below.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-xs">
                    <thead className="text-[10px] uppercase text-slate-500">
                      <tr><th className="pb-2">Date</th><th className="pb-2">WhazzOnline total</th><th className="pb-2">Paystack total</th><th className="pb-2">Difference</th><th className="pb-2">Result</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reconciliation.dailyTotals.map((day) => (
                        <tr key={day.date}>
                          <td className="py-2">{day.date}</td>
                          <td className="py-2">{money(day.platformAmount / 100)} <span className="text-slate-500">({day.platformOrders} orders)</span></td>
                          <td className="py-2">{money(day.reportAmount / 100)} <span className="text-slate-500">({day.reportRows} rows)</span></td>
                          <td className="py-2">{money(day.difference / 100)}</td>
                          <td className="py-2 capitalize">{day.result.replaceAll('_', ' ')}</td>
                        </tr>
                      ))}
                      {!reconciliation.dailyTotals.length && (
                        <tr><td className="py-3 text-slate-500" colSpan={5}>No dated report or platform transactions were found in this range.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="text-xs uppercase text-slate-500">
                  <tr><th className="pb-2">Result</th><th className="pb-2">Reference</th><th className="pb-2">Paystack amount</th><th className="pb-2">Fee</th><th className="pb-2">Order ID</th><th className="pb-2">Platform amount</th><th className="pb-2">Difference</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reconciliation.rows.slice(0, 100).map((row) => (
                    <tr key={`${row.rowNumber}-${row.reference}`}>
                      <td className="py-2">{row.result.replaceAll('_', ' ')}</td>
                      <td className="py-2 font-mono text-xs">{row.reference}</td>
                      <td className="py-2">{money(row.amount / 100)}</td>
                      <td className="py-2">{row.fee === null ? '—' : money(row.fee / 100)}</td>
                      <td className="py-2 font-mono text-xs">{row.orderId ?? '—'}</td>
                      <td className="py-2">{row.platformAmount === null ? '—' : money(row.platformAmount / 100)}</td>
                      <td className="py-2">{row.difference === null ? '—' : money(row.difference / 100)}</td>
                    </tr>
                  ))}
                  {reconciliation.platformOnly.slice(0, 100).map((row) => (
                    <tr key={`platform-${row.orderId}`}>
                      <td className="py-2">Whazzonline only</td>
                      <td className="py-2 font-mono text-xs">{row.reference ?? 'Missing reference'}</td>
                      <td className="py-2">—</td><td className="py-2">—</td>
                      <td className="py-2 font-mono text-xs">{row.orderId}</td>
                      <td className="py-2">{money(row.amount / 100)}</td><td className="py-2">—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {reconciliation.rows.length + reconciliation.platformOnly.length > 200 && (
                <p className="mt-2 text-xs text-slate-500">The table shows up to 100 Paystack rows and 100 platform-only rows. Export all rows for the complete reconciliation.</p>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => void saveCurrentView(event)}>
          <label className="text-xs font-medium text-slate-600">
            Save current transaction filters
            <input
              className="mt-1 block rounded-lg border border-slate-300 px-3 py-2 text-sm"
              maxLength={80}
              onChange={(event) => setViewName(event.target.value)}
              placeholder="View name"
              required
              value={viewName}
            />
          </label>
          <button className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={createViewState.isLoading} type="submit">
            {createViewState.isLoading ? 'Saving…' : 'Save view'}
          </button>
        </form>
        <label className="text-xs font-medium text-slate-600">
          Saved transaction views
          <select
            className="mt-1 block min-w-48 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            onChange={(event) => applySavedView(event.target.value)}
            value={selectedViewId}
          >
            <option value="">Select a saved view</option>
            {savedViews.data?.filter((view) => view.entity === 'TRANSACTIONS').map((view) => (
              <option key={view.id} value={view.id}>{view.name}</option>
            ))}
          </select>
        </label>
        <button
          className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 disabled:opacity-50"
          disabled={!selectedViewId || deleteViewState.isLoading}
          onClick={() => void removeSavedView()}
          type="button"
        >
          Delete view
        </button>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <div className="flex gap-2">
            <button className={`rounded-lg px-3 py-2 text-sm font-medium ${!refundsTab ? 'bg-emerald-700 text-white' : 'border border-slate-300 text-slate-700'}`} onClick={() => setRefundsTab(false)} type="button">Transactions</button>
            <button className={`rounded-lg px-3 py-2 text-sm font-medium ${refundsTab ? 'bg-emerald-700 text-white' : 'border border-slate-300 text-slate-700'}`} onClick={() => setRefundsTab(true)} type="button">Refund requests</button>
          </div>
          {!refundsTab && (
            <div className="flex flex-wrap gap-2">
              <label className="sr-only" htmlFor="transaction-search">Search transactions</label>
              <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" id="transaction-search" onChange={(event) => { setPage(1); setSearch(event.target.value); }} placeholder="Search order, buyer, vendor, reference" value={search} />
              <label className="sr-only" htmlFor="transaction-status">Payment status</label>
              <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" id="transaction-status" onChange={(event) => { setPage(1); setStatus(event.target.value); }} value={status}>
                <option value="">All statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <label className="sr-only" htmlFor="transaction-from">From date</label>
              <input aria-label="From date" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" id="transaction-from" onChange={(event) => { setPage(1); setFrom(event.target.value); }} type="date" value={from} />
              <label className="sr-only" htmlFor="transaction-to">To date</label>
              <input aria-label="To date" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" id="transaction-to" onChange={(event) => { setPage(1); setTo(event.target.value); }} type="date" value={to} />
              <label className="sr-only" htmlFor="transaction-min-amount">Minimum amount</label>
              <input aria-label="Minimum amount" className="w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm" id="transaction-min-amount" min="0" onChange={(event) => { setPage(1); setMinAmount(event.target.value); }} placeholder="Min amount" step="1" type="number" value={minAmount} />
              <label className="sr-only" htmlFor="transaction-max-amount">Maximum amount</label>
              <input aria-label="Maximum amount" className="w-32 rounded-lg border border-slate-300 px-3 py-2 text-sm" id="transaction-max-amount" min="0" onChange={(event) => { setPage(1); setMaxAmount(event.target.value); }} placeholder="Max amount" step="1" type="number" value={maxAmount} />
              <button
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium disabled:opacity-50"
                disabled={isExporting || transactions.isLoading}
                onClick={() => void exportTransactions()}
                type="button"
              >
                {isExporting ? 'Exporting…' : 'Export all matching CSV'}
              </button>
            </div>
          )}
        </div>

        {feedback && <p className="m-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{feedback}</p>}

        {refundsTab ? (
          refunds.isLoading ? <p className="p-6 text-sm text-slate-600">Loading refund requests…</p> :
          refunds.isError ? <p className="p-6 text-sm text-red-700" role="alert">Could not load refund requests.</p> :
          !refunds.data?.length ? <p className="p-6 text-sm text-slate-500">No refund requests recorded.</p> :
          <ul className="divide-y divide-slate-200">
            {refunds.data.map((refund) => (
              <li className="p-5" key={refund.id}>
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">Order {refund.order.id} · {personLabel(refund.order.user)}</p>
                    <p className="mt-1 text-xs text-slate-500">{dateLabel(refund.createdAt)} · {refund.status}</p>
                  </div>
                  <p className="text-sm text-slate-600">Refund amount / approver not recorded</p>
                </div>
                <p className="mt-3 text-sm">{refund.reason}: {refund.description}</p>
                <p className="mt-2 text-xs text-slate-500">Vendors: {refund.order.items.map((item) => item.vendorName).filter((value, index, list) => list.indexOf(value) === index).join(', ') || 'Not available'}</p>
              </li>
            ))}
          </ul>
        ) : transactions.isLoading ? (
          <p className="p-6 text-sm text-slate-600">Loading transactions…</p>
        ) : transactions.isError ? (
          <p className="p-6 text-sm text-red-700" role="alert">Could not load transactions. Retry or check admin database migrations.</p>
        ) : !transactions.data?.transactions.length ? (
          <p className="p-6 text-sm text-slate-500">No transactions match these filters.</p>
        ) : (
          <ul className="divide-y divide-slate-200">
            {transactions.data.transactions.map((transaction) => (
              <li className="p-5" key={transaction.id}>
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <button
                      aria-expanded={expandedOrderId === transaction.id}
                      className="text-left text-sm font-semibold text-slate-900 hover:text-emerald-800"
                      onClick={() => setExpandedOrderId(expandedOrderId === transaction.id ? null : transaction.id)}
                      type="button"
                    >
                      Order {transaction.id} · {expandedOrderId === transaction.id ? 'Hide details' : 'View details'}
                    </button>
                    <p className="mt-1 text-xs text-slate-500">{dateLabel(transaction.createdAt)} · {personLabel(transaction.user)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{money(transaction.total)}</p>
                    <p className="mt-1 text-xs text-slate-500">{transaction.paymentStatus} · {transaction.paymentMethod}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-700">
                  {transaction.items.map((item) => `${item.quantity} × ${item.name} (${item.vendorName})`).join(', ')}
                </p>
                <p className="mt-1 text-xs text-slate-500">Reference: {transaction.paymentReference || 'Not recorded'}</p>
                {expandedOrderId === transaction.id && (
                  <div className="mt-4 grid gap-4 rounded-lg bg-slate-50 p-4 text-xs sm:grid-cols-2">
                    <div>
                      <h4 className="font-semibold text-slate-800">Order items</h4>
                      <ul className="mt-2 space-y-1">
                        {transaction.items.map((item) => (
                          <li key={item.id}>{item.quantity} × {item.name} · {item.vendorName} · {money(item.unitPrice)}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-slate-600">
                        Subtotal {money(transaction.subtotal)} · Delivery {money(transaction.deliveryFee)} · Service {money(transaction.serviceFee)}
                      </p>
                      <p className="mt-2 text-slate-600">
                        Payment proof is not recorded. Reference: {transaction.paymentReference || 'Not available'}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800">Fulfillment and delivery</h4>
                      {!transaction.fulfillments.length ? (
                        <p className="mt-2 text-slate-600">No fulfillment records are attached to this order.</p>
                      ) : (
                        <ul className="mt-2 space-y-2">
                          {transaction.fulfillments.map((fulfillment) => (
                            <li key={fulfillment.id}>
                              <span className="font-medium">{fulfillment.status}</span>
                              {fulfillment.deliveryRequest ? (
                                <span> · {fulfillment.deliveryRequest.status} · {fulfillment.deliveryRequest.provider} · {fulfillment.deliveryRequest.trackingCode}</span>
                              ) : (
                                <span> · Delivery request not created</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
                {transaction.review ? (
                  <p className="mt-3 rounded bg-amber-50 p-2 text-xs text-amber-900">Flagged: {transaction.review.reason}</p>
                ) : canFlagTransactions && flagOrderId === transaction.id ? (
                  <form className="mt-3 flex flex-wrap gap-2" onSubmit={(event) => void submitFlag(event)}>
                    <label className="sr-only" htmlFor={`flag-reason-${transaction.id}`}>Review reason</label>
                    <input className="min-w-52 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" id={`flag-reason-${transaction.id}`} minLength={3} onChange={(event) => setReason(event.target.value)} placeholder="Reason for review" required value={reason} />
                    <button className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={flagState.isLoading} type="submit">{flagState.isLoading ? 'Saving…' : 'Confirm flag'}</button>
                    <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm" onClick={() => { setFlagOrderId(null); setReason(''); }} type="button">Cancel</button>
                  </form>
                ) : canFlagTransactions ? (
                  <button className="mt-3 text-xs font-semibold text-amber-800 underline" onClick={() => setFlagOrderId(transaction.id)} type="button">Flag for review</button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {!refundsTab && transactions.data && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
            <span>{transactions.data.total} transactions</span>
            <div className="flex items-center gap-2">
              <button className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} type="button">Previous</button>
              <span>{page} / {pageCount}</span>
              <button className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} type="button">Next</button>
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
