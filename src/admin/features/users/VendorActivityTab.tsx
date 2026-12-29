import { useState } from 'react';
import { useGetAdminVendorActivityQuery } from '../../api/adminApi';

type ActivityPeriod = 7 | 30 | 90 | undefined;

function parsePeriod(value: string): ActivityPeriod {
  if (value === '7') return 7;
  if (value === '30') return 30;
  if (value === '90') return 90;
  return undefined;
}

export function VendorActivityTab({ userId }: { userId: string }) {
  const [period, setPeriod] = useState<ActivityPeriod>(30);
  const activity = useGetAdminVendorActivityQuery({
    userId,
    ...(period ? { days: period } : {}),
  });

  return (
    <section className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(270px,0.8fr)]">
      <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Vendor activity</h2>
            <p className="mt-1 text-xs text-slate-500">
              Events recorded from this business profile, its products, orders, and admin review history.
            </p>
          </div>
          <label className="text-xs text-slate-600">
            Time period
            <select
              aria-label="Vendor activity period"
              className="ml-2 rounded-lg border border-slate-300 px-2 py-1.5"
              onChange={(event) => setPeriod(parsePeriod(event.target.value))}
              value={period?.toString() ?? 'all'}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="all">All time</option>
            </select>
          </label>
        </div>

        {activity.isLoading ? (
          <p className="mt-5 text-sm text-slate-500">Loading vendor activity…</p>
        ) : activity.isError ? (
          <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
            Could not load vendor activity.
          </p>
        ) : !activity.data?.events.length ? (
          <p className="mt-5 text-sm text-slate-500">No activity events are recorded for this period.</p>
        ) : (
          <>
            <ol className="mt-5 space-y-5 border-l border-slate-200 pl-4">
              {activity.data.events.map((event) => (
                <li className="relative" key={event.id}>
                  <span aria-hidden="true" className="absolute -left-[21px] top-1 size-2.5 rounded-full bg-emerald-700 ring-4 ring-white" />
                  <p className="text-sm font-medium text-slate-900">{event.summary}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(event.createdAt).toLocaleString()}
                    {event.actor
                      ? ` · ${[event.actor.firstName, event.actor.lastName].filter(Boolean).join(' ') || event.actor.email || event.actor.id}`
                      : ''}
                  </p>
                  {event.details && <p className="mt-1 text-xs text-slate-600">Reason: {event.details}</p>}
                </li>
              ))}
            </ol>
            {activity.data.truncated && (
              <p className="mt-4 text-xs text-amber-800">
                Showing the latest 100 recorded events; more activity exists in the selected period.
              </p>
            )}
          </>
        )}
      </article>

      <aside className="space-y-4">
        <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Session summary</h2>
          <p className="mt-3 text-sm text-slate-600">Vendor session history is not available.</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            The admin database does not record sign-in sessions for vendor accounts, so active sessions and last-login details cannot be shown or revoked here.
          </p>
        </article>
        <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Login devices</h2>
          <p className="mt-3 text-sm text-slate-500">No device history is recorded for vendor accounts.</p>
        </article>
      </aside>
    </section>
  );
}
