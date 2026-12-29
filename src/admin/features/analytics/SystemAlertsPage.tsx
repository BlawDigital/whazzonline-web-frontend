import { useState } from 'react';
import { AlertTriangle, Bell, CircleAlert, Info, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useGetAdminSystemAlertsQuery } from '../../api/adminApi';

type AlertFilter = 'ALL' | 'CRITICAL' | 'WARNING' | 'INFO' | 'RESOLVED';

const filters: Array<{ value: AlertFilter; label: string }> = [
  { value: 'ALL', label: 'All alerts' },
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'WARNING', label: 'Warning' },
  { value: 'INFO', label: 'Info' },
  { value: 'RESOLVED', label: 'Resolved' },
];

function alertStyle(severity: string) {
  if (severity === 'CRITICAL') {
    return {
      icon: ShieldAlert,
      iconClass: 'text-red-600',
      badgeClass: 'bg-red-50 text-red-700',
    };
  }
  if (severity === 'WARNING') {
    return {
      icon: AlertTriangle,
      iconClass: 'text-amber-600',
      badgeClass: 'bg-amber-50 text-amber-800',
    };
  }
  return {
    icon: Info,
    iconClass: 'text-sky-600',
    badgeClass: 'bg-sky-50 text-sky-700',
  };
}

export function SystemAlertsPage() {
  const [filter, setFilter] = useState<AlertFilter>('ALL');
  const [search, setSearch] = useState('');
  const result = useGetAdminSystemAlertsQuery();
  const counts = result.data?.counts;
  const alerts = result.data?.alerts.filter((alert) => {
    if (filter !== 'ALL' && filter !== 'RESOLVED' && alert.severity !== filter) {
      return false;
    }
    if (filter === 'RESOLVED') return false;
    const query = search.trim().toLowerCase();
    return (
      !query ||
      alert.title.toLowerCase().includes(query) ||
      alert.detail.toLowerCase().includes(query)
    );
  }) ?? [];
  const summaryCards = [
    { label: 'Critical', value: counts?.critical, className: 'text-red-700', Icon: ShieldAlert },
    { label: 'Warnings', value: counts?.warning, className: 'text-amber-700', Icon: AlertTriangle },
    { label: 'Info', value: counts?.info, className: 'text-sky-700', Icon: Info },
    { label: 'Resolved', value: counts?.resolved, className: 'text-emerald-700', Icon: CircleAlert },
  ];

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-emerald-800">Dashboard / System Alerts</p>
          <h1 className="mt-1 text-xl font-semibold text-slate-950">System Alerts</h1>
          <p className="mt-1 text-xs text-slate-500">
            Operational alerts derived from current payment, delivery, and vendor records.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs text-slate-600">
          <Bell aria-hidden="true" size={14} /> {counts?.all ?? '—'} active alerts
        </span>
      </header>

      <section aria-label="Alert totals" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map(({ label, value, className, Icon }) => (
          <article className="flex items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm" key={label}>
            <span className={`grid size-9 place-items-center rounded-full bg-slate-50 ${className}`}>
              <Icon aria-hidden="true" size={17} />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <p className={`mt-1 text-lg font-semibold ${className}`}>
                {value === undefined ? '—' : value.toLocaleString()}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4">
          <div className="flex gap-4 overflow-x-auto">
            {filters.map((tab) => (
              <button
                aria-pressed={filter === tab.value}
                className={`shrink-0 border-b-2 px-1 py-4 text-xs ${
                  filter === tab.value
                    ? 'border-[#08685e] font-semibold text-[#08685e]'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
                key={tab.value}
                onClick={() => setFilter(tab.value)}
                type="button"
              >
                {tab.label}
                <span className="ml-1 text-[10px] text-slate-400">
                  {tab.value === 'ALL'
                    ? counts?.all ?? 0
                    : tab.value === 'RESOLVED'
                      ? counts?.resolved ?? 0
                      : tab.value === 'CRITICAL'
                        ? counts?.critical ?? 0
                        : tab.value === 'WARNING'
                          ? counts?.warning ?? 0
                          : counts?.info ?? 0}
                </span>
              </button>
            ))}
          </div>
          <label className="hidden h-9 min-w-[180px] items-center gap-2 rounded-md border border-slate-200 px-2.5 sm:flex">
            <Bell aria-hidden="true" className="text-slate-400" size={13} />
            <span className="sr-only">Search alerts</span>
            <input
              className="min-w-0 flex-1 text-[11px] outline-none placeholder:text-slate-400"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search alerts"
              value={search}
            />
          </label>
        </div>

        {result.isLoading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading system alerts…</p>
        ) : result.isError ? (
          <p className="p-8 text-center text-sm text-red-700" role="alert">
            Could not load system alerts from the admin API.
          </p>
        ) : filter === 'RESOLVED' && !result.data?.resolvedHistoryAvailable ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Resolved-alert history is not available in the current data model.
          </p>
        ) : alerts.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            No alerts match this filter.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {alerts.map((alert) => {
              const { icon: Icon, iconClass, badgeClass } = alertStyle(alert.severity);
              return (
                <li className="flex flex-wrap items-start gap-3 px-4 py-4 sm:px-5" key={alert.id}>
                  <span className={`mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-slate-50 ${iconClass}`}>
                    <Icon aria-hidden="true" size={16} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xs font-semibold text-slate-900">{alert.title}</h2>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${badgeClass}`}>
                        {alert.severity}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-slate-600">{alert.detail}</p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <Link
                    className="rounded-md border border-slate-200 px-3 py-2 text-[10px] font-medium text-slate-700 hover:bg-slate-50"
                    to={alert.href}
                  >
                    View details
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
