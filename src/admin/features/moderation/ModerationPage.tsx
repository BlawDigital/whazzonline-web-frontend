import { useState } from 'react';
import { AlertTriangle, FileVideo2, Flag, ShieldAlert } from 'lucide-react';
import {
  useGetAdminAccessQuery,
  useGetAdminScrollsQuery,
  type AdminScrollRecord,
} from '../../api/adminApi';

const unavailableMetrics = [
  { label: 'Awaiting review', key: 'reviewStatus' as const, Icon: FileVideo2 },
  { label: 'Open reports', key: 'reports' as const, Icon: Flag },
  { label: 'Removed today', key: 'reviewStatus' as const, Icon: ShieldAlert },
  { label: 'Vendors on warning', key: 'reviewStatus' as const, Icon: AlertTriangle },
];

function vendorLabel(scroll: AdminScrollRecord) {
  const owner = [
    scroll.merchant.user.firstName,
    scroll.merchant.user.lastName,
  ].filter(Boolean).join(' ');
  return scroll.merchant.storeName || owner || scroll.merchant.user.email || 'Vendor unavailable';
}

function mediaLabel(scroll: AdminScrollRecord) {
  return scroll.title || scroll.caption || 'Untitled SCROLL';
}

function inputClass() {
  return 'rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700';
}

export function ModerationPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [vendor, setVendor] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const access = useGetAdminAccessQuery();
  const canRead = access.data?.permissions.includes('users:read') ?? false;
  const scrollsQuery = useGetAdminScrollsQuery(
    {
      search: search || undefined,
      category: category || undefined,
      vendor: vendor || undefined,
      page,
      pageSize: 25,
    },
    { skip: !canRead },
  );
  const result = scrollsQuery.data;
  const rows = result?.scrolls ?? [];
  const selected = rows.find((scroll) => scroll.id === selectedId) ?? null;
  const pageCount = Math.max(1, Math.ceil((result?.total ?? 0) / (result?.pageSize ?? 25)));
  const noRecords = !scrollsQuery.isLoading && !scrollsQuery.isError && result?.total === 0;

  function updateFilter(update: () => void) {
    update();
    setPage(1);
    setSelectedId(null);
  }

  return (
    <section className="space-y-5">
      <header>
        <h2 className="text-[22px] font-semibold leading-7 text-slate-950">SCROLL &amp; Moderation</h2>
        <p className="mt-1 text-sm text-slate-500">
          Review actual SCROLL content from the platform database. Content review state and engagement/report metrics are not currently stored.
        </p>
      </header>

      <section aria-label="Moderation metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <article className="flex min-h-[130px] items-center gap-3 rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-800">
            <FileVideo2 aria-hidden="true" size={19} />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">SCROLL videos</p>
            <p className="mt-2 text-xl font-semibold text-slate-950">
              {scrollsQuery.isLoading
                ? 'Loading…'
                : scrollsQuery.isError
                  ? 'Unavailable'
                  : result
                    ? result.total.toLocaleString()
                    : 'Unavailable'}
            </p>
          </div>
        </article>
        {unavailableMetrics.map(({ label, key, Icon }) => (
          <article
            className="flex min-h-[130px] items-center gap-3 rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]"
            key={label}
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-800">
              <Icon aria-hidden="true" size={19} />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-2 text-xl font-semibold text-slate-500">
                {result?.dataCoverage[key] ? 'Count unavailable' : 'Not tracked'}
              </p>
            </div>
          </article>
        ))}
      </section>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,2.67fr)_minmax(300px,1fr)]">
        <div className="min-w-0 space-y-4">
          <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Latest SCROLL content</h3>
                <p className="mt-1 text-xs text-slate-500">All matching SCROLL records, newest first; review status is not available</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="sr-only" htmlFor="scroll-search">Search SCROLL content and vendors</label>
                <input
                  className={inputClass()}
                  id="scroll-search"
                  onChange={(event) => updateFilter(() => setSearch(event.target.value))}
                  placeholder="Search videos or vendors"
                  value={search}
                />
                <label className="sr-only" htmlFor="scroll-category">Filter by category</label>
                <input
                  className={inputClass()}
                  id="scroll-category"
                  onChange={(event) => updateFilter(() => setCategory(event.target.value))}
                  placeholder="Category"
                  value={category}
                />
                <label className="sr-only" htmlFor="scroll-vendor">Filter by vendor</label>
                <input
                  className={inputClass()}
                  id="scroll-vendor"
                  onChange={(event) => updateFilter(() => setVendor(event.target.value))}
                  placeholder="Vendor"
                  value={vendor}
                />
              </div>
            </div>
            {scrollsQuery.isLoading || access.isLoading ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">Loading SCROLL records…</p>
            ) : !canRead ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">Your role does not have permission to read vendor content.</p>
            ) : scrollsQuery.isError ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm text-red-700" role="alert">Could not load SCROLL records from the admin API.</p>
                <button className="mt-2 text-xs font-semibold text-emerald-800 underline" onClick={() => void scrollsQuery.refetch()} type="button">Retry</button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-xs">
                  <thead className="bg-slate-50 uppercase tracking-wide text-slate-500">
                    <tr>
                      {['Video', 'Category', 'Vendor', 'Views', 'Likes', 'Reports', 'Posted', 'Review status'].map((column) => (
                        <th className="px-4 py-3 font-medium" key={column}>{column}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rows.map((scroll) => (
                      <tr className={selectedId === scroll.id ? 'bg-emerald-50/60' : ''} key={scroll.id}>
                        <td className="max-w-64 px-4 py-3">
                          <button
                            className="block max-w-full truncate text-left font-semibold text-emerald-800 hover:underline"
                            onClick={() => setSelectedId(scroll.id)}
                            type="button"
                          >
                            {mediaLabel(scroll)}
                          </button>
                          <a className="mt-1 block text-[10px] text-slate-500 underline" href={scroll.mediaUrl} rel="noreferrer" target="_blank">
                            Open video
                          </a>
                        </td>
                        <td className="px-4 py-3">{scroll.merchant.category || 'Unavailable'}</td>
                        <td className="px-4 py-3">{vendorLabel(scroll)}</td>
                        <td className="px-4 py-3">{result?.dataCoverage.views ? 'Count unavailable' : 'Not tracked'}</td>
                        <td className="px-4 py-3">{result?.dataCoverage.likes ? 'Count unavailable' : 'Not tracked'}</td>
                        <td className="px-4 py-3">{result?.dataCoverage.reports ? 'Count unavailable' : 'Not tracked'}</td>
                        <td className="px-4 py-3">{new Date(scroll.createdAt).toLocaleString()}</td>
                        <td className="px-4 py-3">Not tracked</td>
                      </tr>
                    ))}
                    {noRecords && (
                      <tr>
                        <td className="px-4 py-8 text-center text-sm text-slate-500" colSpan={8}>
                          No SCROLL records match these filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                {result && result.total > result.pageSize && (
                  <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-600">
                    <span>Page {result.page} of {pageCount} · {result.total.toLocaleString()} SCROLL records</span>
                    <div className="flex gap-2">
                      <button className="rounded border border-slate-200 px-3 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((current) => current - 1)} type="button">Previous</button>
                      <button className="rounded border border-slate-200 px-3 py-1 disabled:opacity-40" disabled={page >= pageCount} onClick={() => setPage((current) => current + 1)} type="button">Next</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-semibold text-slate-900">Reports queue</h3>
              <p className="mt-1 text-xs text-slate-500">Video/content reports are not represented in the current data model.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="bg-slate-50 uppercase tracking-wide text-slate-500">
                  <tr>
                    {['Report ID', 'Reporter', 'Type', 'Reason', 'Status', 'Content', 'Date'].map((column) => (
                      <th className="px-4 py-3 font-medium" key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="px-4 py-8 text-center text-sm text-slate-500" colSpan={7}>
                      {result?.dataCoverage.reports
                        ? 'No content reports are currently recorded.'
                        : 'Not available: the current database has no SCROLL report records.'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900">Moderation action</h3>
          <div className="mt-4 grid h-44 place-items-center rounded-lg bg-slate-100 text-slate-400">
            {selected ? (
              <a className="px-4 text-center text-sm font-medium text-emerald-800 underline" href={selected.mediaUrl} rel="noreferrer" target="_blank">
                {mediaLabel(selected)}
              </a>
            ) : (
              <FileVideo2 aria-hidden="true" size={30} />
            )}
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-800">{selected ? vendorLabel(selected) : 'No item selected'}</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            {selected
              ? selected.caption || 'No caption is stored for this SCROLL.'
              : 'Select a SCROLL record to inspect its stored content.'}
          </p>
          <div className="mt-4 space-y-2">
            {['Approve Video', 'Remove Video', 'Warn Vendor', 'Block Vendor'].map((action) => (
              <button
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-400"
                disabled
                key={action}
                title="No persisted moderation action is available in the current admin API."
                type="button"
              >
                {action}
              </button>
            ))}
          </div>
          <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-slate-600" htmlFor="moderation-reason">
            Reason *
          </label>
          <textarea
            className="mt-2 min-h-24 w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            disabled
            id="moderation-reason"
            placeholder="Enter reason..."
          />
          <p className="mt-1 text-[10px] italic text-slate-400">
            A reason would be required for Remove and Block actions.
          </p>
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">
            SCROLL records are live from the database, but review decisions, warning/block history, video views/likes, and content reports are not stored. Actions remain disabled rather than recording a misleading no-op.
          </p>
        </aside>
      </div>
    </section>
  );
}
