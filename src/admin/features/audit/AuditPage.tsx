import { useState } from 'react';
import {
  adminApi,
  useGetAdminAccessQuery,
  useGetAdminAuditQuery,
  type AdminAuditPage as AdminAuditResult,
} from '../../api/adminApi';
import { useAppDispatch } from '../../store/hooks';
import { downloadCsv } from '../../utils/csv';

function actorName(actor: {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
}) {
  return [actor.firstName, actor.lastName].filter(Boolean).join(' ') ||
    actor.email ||
    actor.id;
}

function dataLabel(value: unknown) {
  if (value === null || value === undefined) return '';
  return JSON.stringify(value);
}

export function AuditPage() {
  const [actor, setActor] = useState('');
  const [target, setTarget] = useState('');
  const [entityType, setEntityType] = useState('');
  const [action, setAction] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState('');
  const [exportError, setExportError] = useState('');
  const access = useGetAdminAccessQuery();
  const canExport = access.data?.permissions.includes('audit:export') ?? false;
  const dispatch = useAppDispatch();
  const filters = {
    actor: actor || undefined,
    target: target || undefined,
    entityType: entityType || undefined,
    action: action || undefined,
    from: from || undefined,
    to: to || undefined,
  };
  const result = useGetAdminAuditQuery({
    ...filters,
    page,
    pageSize: 25,
  });
  const pageCount = Math.max(
    1,
    Math.ceil((result.data?.total ?? 0) / (result.data?.pageSize ?? 25)),
  );
  const fieldClass =
    'mt-1 block min-w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm';

  async function exportAudit() {
    setIsExporting(true);
    setExportFeedback('');
    setExportError('');
    try {
      const loadPage = async (currentPage: number) =>
        dispatch(
          adminApi.endpoints.getAdminAuditExport.initiate(
            { ...filters, page: currentPage, pageSize: 100 },
            { forceRefetch: true },
          ),
        ).unwrap();
      const firstPage = await loadPage(1);
      const events = [...firstPage.events];
      const pageCount = Math.ceil(firstPage.total / firstPage.pageSize);
      for (let currentPage = 2; currentPage <= pageCount; currentPage += 1) {
        const nextPage: AdminAuditResult = await loadPage(currentPage);
        events.push(...nextPage.events);
      }
      if (events.length !== firstPage.total) {
        throw new Error('The export did not include every matching audit event.');
      }
      downloadCsv(
        `admin-audit-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Created at', 'Admin ID', 'Admin', 'Action', 'Target type', 'Target ID', 'Reason', 'IP address', 'Before', 'After'],
        events.map((event) => [
          event.createdAt,
          event.actor.id,
          actorName(event.actor),
          event.action,
          event.entityType,
          event.entityId,
          event.reason,
          event.ipAddress,
          dataLabel(event.beforeData),
          dataLabel(event.afterData),
        ]),
      );
      setExportFeedback(`Exported ${events.length.toLocaleString()} matching audit events.`);
    } catch {
      setExportError('Could not export all matching audit events. No CSV was downloaded.');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <section className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Governance</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">Audit trail</h2>
        <p className="mt-2 text-sm text-slate-600">
          Search administrator actions by actor, action, target, or date. Audit entries are append-only and cannot be edited or deleted.
        </p>
      </header>

      <section className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-3">
        <label className="text-xs font-medium text-slate-600">
          Admin
          <input
            className={fieldClass}
            onChange={(event) => { setPage(1); setActor(event.target.value); }}
            placeholder="Admin name, email, or ID"
            value={actor}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Action
          <input
            className={fieldClass}
            onChange={(event) => { setPage(1); setAction(event.target.value); }}
            placeholder="Role changed, order updated…"
            value={action}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Target user or order
          <input
            className={fieldClass}
            onChange={(event) => { setPage(1); setTarget(event.target.value); }}
            placeholder="Target ID"
            value={target}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          Target type
          <input
            className={fieldClass}
            onChange={(event) => { setPage(1); setEntityType(event.target.value); }}
            placeholder="USER, ORDER…"
            value={entityType}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          From
          <input
            className={fieldClass}
            onChange={(event) => { setPage(1); setFrom(event.target.value); }}
            type="date"
            value={from}
          />
        </label>
        <label className="text-xs font-medium text-slate-600">
          To
          <input
            className={fieldClass}
            onChange={(event) => { setPage(1); setTo(event.target.value); }}
            type="date"
            value={to}
          />
        </label>
        <div className="flex flex-wrap items-end gap-3 xl:col-span-3">
          {canExport && (
            <button
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              disabled={isExporting || result.isLoading}
              onClick={() => void exportAudit()}
              type="button"
            >
              {isExporting ? 'Exporting…' : 'Export filtered audit log'}
            </button>
          )}
          {exportFeedback && <p className="text-sm text-emerald-800" role="status">{exportFeedback}</p>}
          {exportError && <p className="text-sm text-red-800" role="alert">{exportError}</p>}
          {!canExport && access.data && (
            <p className="text-xs text-slate-500">Export is unavailable for your role.</p>
          )}
        </div>
      </section>

      {result.isLoading ? (
        <p className="text-sm text-slate-600">Loading audit events…</p>
      ) : result.isError ? (
        <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">
          Could not load the audit trail. Confirm the admin audit migration is installed.
        </p>
      ) : !result.data?.events.length ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
          No audit events match these filters.
        </p>
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-200">
            {result.data.events.map((event) => (
              <li className="space-y-2 p-5" key={event.id}>
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{event.action} · {event.entityType}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {actorName(event.actor)} · {event.entityId} · {new Date(event.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {event.reason && <p className="max-w-xl text-sm text-slate-700">{event.reason}</p>}
                </div>
                {(event.beforeData !== null || event.afterData !== null) && (
                  <details className="text-xs text-slate-600">
                    <summary className="cursor-pointer font-medium">Change details</summary>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <pre className="overflow-x-auto rounded bg-slate-50 p-3">Before: {dataLabel(event.beforeData)}</pre>
                      <pre className="overflow-x-auto rounded bg-slate-50 p-3">After: {dataLabel(event.afterData)}</pre>
                    </div>
                  </details>
                )}
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
            <span>{result.data.total.toLocaleString()} audit events</span>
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
