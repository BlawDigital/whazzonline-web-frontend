import { useMemo, useState } from 'react';
import {
  adminApi,
  useGetAdminAuditQuery,
  type AdminAuditPage,
} from '../../api/adminApi';
import { useAppDispatch } from '../../store/hooks';
import { downloadCsv } from '../../utils/csv';

type AuditPeriod = '7' | '30' | '90' | 'all';

function actorName(actor: AdminAuditPage['events'][number]['actor']) {
  return [actor.firstName, actor.lastName].filter(Boolean).join(' ') ||
    actor.email ||
    actor.id;
}

function dataLabel(value: unknown) {
  if (value === null || value === undefined) return '';
  return JSON.stringify(value) ?? '';
}

export function VendorAuditTab({
  vendorId,
  vendorName,
  canRead,
  canExport,
}: {
  vendorId: string;
  vendorName: string;
  canRead: boolean;
  canExport: boolean;
}) {
  const [period, setPeriod] = useState<AuditPeriod>('30');
  const [actor, setActor] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const [exportError, setExportError] = useState('');
  const dispatch = useAppDispatch();
  const dateRange = useMemo(() => {
    if (period === 'all') return {};
    const now = new Date();
    const from = new Date(now);
    from.setDate(from.getDate() - Number(period));
    return { from: from.toISOString(), to: now.toISOString() };
  }, [period]);
  const filters = {
    entityType: 'VENDOR',
    target: vendorId,
    actor: actor || undefined,
    action: action || undefined,
    ...dateRange,
  };
  const audit = useGetAdminAuditQuery(
    { ...filters, page, pageSize: 25 },
    { skip: !canRead },
  );
  const pageCount = Math.max(
    1,
    Math.ceil((audit.data?.total ?? 0) / (audit.data?.pageSize ?? 25)),
  );
  const inputClass = 'mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm';

  async function exportAudit() {
    setIsExporting(true);
    setExportMessage('');
    setExportError('');
    try {
      const loadPage = (currentPage: number) =>
        dispatch(
          adminApi.endpoints.getAdminAuditExport.initiate(
            { ...filters, page: currentPage, pageSize: 100 },
            { forceRefetch: true },
          ),
        ).unwrap();
      const firstPage = await loadPage(1);
      const events = [...firstPage.events];
      const totalPages = Math.ceil(firstPage.total / firstPage.pageSize);
      for (let currentPage = 2; currentPage <= totalPages; currentPage += 1) {
        const nextPage = await loadPage(currentPage);
        events.push(...nextPage.events);
      }
      if (events.length !== firstPage.total) {
        throw new Error('The export did not include every matching vendor audit event.');
      }
      downloadCsv(
        `vendor-audit-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Created at', 'Admin ID', 'Admin', 'Action', 'Vendor', 'Reason', 'IP address', 'Before', 'After'],
        events.map((event) => [
          event.createdAt,
          event.actor.id,
          actorName(event.actor),
          event.action,
          vendorName,
          event.reason,
          event.ipAddress,
          dataLabel(event.beforeData),
          dataLabel(event.afterData),
        ]),
      );
      setExportMessage(`Exported ${events.length.toLocaleString()} vendor audit events.`);
    } catch {
      setExportError('Could not export all matching events. No CSV was downloaded.');
    } finally {
      setIsExporting(false);
    }
  }

  if (!canRead) {
    return (
      <p className="rounded-lg bg-slate-100 p-4 text-sm text-slate-600">
        Your role does not have permission to view vendor audit events.
      </p>
    );
  }

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Vendor audit trail</h2>
          <p className="mt-1 text-xs text-slate-500">
            Recorded admin actions for {vendorName}. The audit log is append-only.
          </p>
        </div>
        <label className="text-xs font-medium text-slate-600">
          Time period
          <select
            aria-label="Vendor audit period"
            className="ml-2 rounded-lg border border-slate-300 px-2 py-1.5"
            onChange={(event) => {
              setPage(1);
              setPeriod(event.target.value as AuditPeriod);
            }}
            value={period}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </label>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Total events</p>
          <p className="mt-2 text-lg font-semibold text-slate-950">
            {audit.data?.total.toLocaleString() ?? '—'}
          </p>
        </article>
        <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Recorded admin actions</p>
          <p className="mt-2 text-lg font-semibold text-slate-950">
            {audit.data?.total.toLocaleString() ?? '—'}
          </p>
        </article>
        <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Failed actions</p>
          <p className="mt-2 text-lg font-semibold text-slate-500">Not tracked</p>
          <p className="mt-1 text-[10px] text-slate-500">Failed attempts are not stored in the audit table.</p>
        </article>
      </div>

      <section className="grid gap-3 rounded-xl border border-slate-100 bg-white p-4 sm:grid-cols-2">
        <label className="text-xs font-medium text-slate-600">
          Admin
          <input
            className={inputClass}
            onChange={(event) => { setPage(1); setActor(event.target.value); }}
            placeholder="Search admin name, email, or ID"
            value={actor}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Action
          <input
            className={inputClass}
            onChange={(event) => { setPage(1); setAction(event.target.value); }}
            placeholder="Search actions"
            value={action}
          />
        </label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          {canExport && (
            <button
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              disabled={isExporting || audit.isLoading}
              onClick={() => void exportAudit()}
              type="button"
            >
              {isExporting ? 'Exporting…' : 'Export audit'}
            </button>
          )}
          {exportMessage && <p className="text-sm text-emerald-800" role="status">{exportMessage}</p>}
          {exportError && <p className="text-sm text-red-800" role="alert">{exportError}</p>}
          {!canExport && <p className="text-xs text-slate-500">Audit export is unavailable for your role.</p>}
        </div>
      </section>

      {audit.isLoading ? (
        <p className="text-sm text-slate-600">Loading vendor audit events…</p>
      ) : audit.isError ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">
          Could not load vendor audit events.
        </p>
      ) : !audit.data?.events.length ? (
        <p className="rounded-xl border border-slate-100 bg-white p-6 text-sm text-slate-500">
          No vendor audit events are recorded for these filters.
        </p>
      ) : (
        <section className="overflow-x-auto rounded-xl border border-slate-100 bg-white">
          <table className="w-full min-w-[900px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Reason / changes</th>
                <th className="px-4 py-3 font-medium">IP address</th>
                <th className="px-4 py-3 font-medium">Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {audit.data.events.map((event) => (
                <tr key={event.id}>
                  <td className="whitespace-nowrap px-4 py-3">{new Date(event.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3">{actorName(event.actor)}</td>
                  <td className="px-4 py-3 font-medium">{event.action}</td>
                  <td className="px-4 py-3">{vendorName}</td>
                  <td className="max-w-64 px-4 py-3">
                    {event.reason || (
                      event.beforeData !== null || event.afterData !== null ? (
                        <details>
                          <summary className="cursor-pointer">View changes</summary>
                          <pre className="mt-1 whitespace-pre-wrap">
                            {`Before: ${dataLabel(event.beforeData)}\nAfter: ${dataLabel(event.afterData)}`}
                          </pre>
                        </details>
                      ) : 'Not recorded'
                    )}
                  </td>
                  <td className="px-4 py-3">{event.ipAddress || 'Not recorded'}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-800">Logged</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            <span>{audit.data.total.toLocaleString()} events</span>
            <div className="flex items-center gap-2">
              <button
                className="rounded border border-slate-200 px-2 py-1 disabled:opacity-40"
                disabled={page <= 1}
                onClick={() => setPage((value) => value - 1)}
                type="button"
              >
                Previous
              </button>
              <span>{page} / {pageCount}</span>
              <button
                className="rounded border border-slate-200 px-2 py-1 disabled:opacity-40"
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
