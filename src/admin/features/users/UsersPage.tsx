import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  type AdminUserAuditCategory,
  useContactAdminUserMutation,
  useCreateAdminUserNoteMutation,
  useDeleteAdminUserNoteMutation,
  useGetAdminUserActivityQuery,
  useGetAdminUserAuditQuery,
  useGetAdminUserNotesQuery,
  useGetAdminUserOrdersQuery,
  useGetAdminUserQuery,
  useGetAdminUserReferralsQuery,
  useGetAdminUserSupportTicketsQuery,
  useGetAdminUsersQuery,
  useGetPurchaserAnalyticsQuery,
  useGetUserAnalyticsQuery,
  useSetAdminUserStatusMutation,
  useUpdateAdminUserNoteMutation,
} from '../../api/adminApi';
import { useGetAdminAccessQuery } from '../../api/adminApi';
import { useGetCurrentUserQuery } from '../../api/authApi';
import { adminApi } from '../../api/adminApi';
import { useAppDispatch } from '../../store/hooks';
import { downloadCsv } from '../../utils/csv';

type ProfileTab = 'profile' | 'orders' | 'referrals' | 'activity' | 'notes' | 'audit';

const tabs: Array<{ id: ProfileTab; label: string }> = [
  { id: 'profile', label: 'Profile' },
  { id: 'orders', label: 'Orders' },
  { id: 'referrals', label: 'Referrals' },
  { id: 'activity', label: 'Activity' },
  { id: 'notes', label: 'Notes' },
  { id: 'audit', label: 'Audit' },
];

const noteTags = [
  'Support',
  'Verification',
  'Fraud Check',
  'Follow-up',
  'Payment Issue',
];

function formatDate(value: string | null | undefined) {
  return value ? new Date(value).toLocaleString() : 'Not available';
}

function formatMoney(value: number | null | undefined) {
  return value === null || value === undefined
    ? 'Not available'
    : new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        maximumFractionDigits: 2,
      }).format(value);
}

function fullName(user: {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}) {
  return [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || 'Unknown user';
}

function ErrorMessage({ children }: { children: string }) {
  return (
    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
      {children}
    </p>
  );
}

function DirectoryAnalytics({ type }: { type: 'all' | 'buyers' | 'vendors' }) {
  const access = useGetAdminAccessQuery();
  const canReadAnalytics = access.data?.permissions.includes('analytics:read') ?? false;
  const users = useGetUserAnalyticsQuery(undefined, {
    skip: !canReadAnalytics || type === 'buyers',
  });
  const purchasers = useGetPurchaserAnalyticsQuery(undefined, {
    skip: !canReadAnalytics || type !== 'buyers',
  });
  const userAnalytics = users.data;
  const signupTrend = userAnalytics?.signupTrend ?? [];
  const totalUsers = userAnalytics?.totalUsers ?? 0;
  const activeUsers = userAnalytics?.activeUsers ?? 0;

  if (!canReadAnalytics) return null;

  const cards =
    type === 'buyers'
      ? [
          ['Purchasers', purchasers.data?.totalBuyers.toLocaleString() ?? '—'],
          ['Unique purchasers', purchasers.data?.uniquePurchasers.toLocaleString() ?? '—'],
          ['Paid orders', purchasers.data?.paidOrders.toLocaleString() ?? '—'],
          ['Gross merchandise value', formatMoney(purchasers.data?.grossMerchandiseValue)],
          ['Repeat purchase rate', purchasers.data ? `${purchasers.data.repeatPurchaseRate.toFixed(1)}%` : '—'],
        ]
      : type === 'vendors'
        ? [
            ['Total businesses', users.data?.vendors.toLocaleString() ?? '—'],
            ['Verified', 'Not tracked'],
            ['Pending approval', 'Not tracked'],
            ['Blocked', 'Not tracked'],
            ['Active vendor activity', 'Not tracked'],
          ]
        : [
            ['Total users', users.data?.totalUsers.toLocaleString() ?? '—'],
            ['New users (30 days)', users.data?.newUsersLast30Days.toLocaleString() ?? '—'],
            ['Active accounts', users.data?.activeUsers.toLocaleString() ?? '—'],
            ['Buyer accounts', users.data?.buyers.toLocaleString() ?? '—'],
            ['Business accounts', users.data?.vendors.toLocaleString() ?? '—'],
          ];

  const funnel = purchasers.data?.funnel;
  const funnelSteps = funnel
    ? [
        ['Active users', funnel.activeUsers],
        ['Viewed product', funnel.viewedProduct],
        ['Added to cart', funnel.addedToCart],
        ['Ordered', funnel.ordered],
        ['Paid', funnel.paid],
      ]
    : [];
  const purchaseTrend = purchasers.data?.purchaseTrend ?? [];
  const maxDailyOrders = Math.max(1, ...purchaseTrend.map((day) => day.orders));
  const maxDailySales = Math.max(1, ...purchaseTrend.map((day) => day.sales));
  const title =
    type === 'buyers'
      ? 'Buyer & Purchaser Analytics'
      : type === 'vendors'
        ? 'Vendors & Business Analytics'
        : 'Users Analytics';
  const maxSignup = Math.max(1, ...signupTrend.map((day) => day.count));

  return (
    <section className="space-y-4">
      <header>
        <h2 className="text-xl font-semibold text-slate-950">{title}</h2>
        <p className="mt-1 text-xs text-slate-500">
          {type === 'buyers'
            ? 'Understand purchaser activity, conversion, and repeat buying.'
            : type === 'vendors'
              ? 'Review vendor account totals and available business activity.'
              : 'Manage platform participants and monitor engagement.'}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <article className="min-h-[90px] rounded-xl border border-slate-100 bg-white p-4 shadow-[0_1px_4px_rgba(16,24,40,0.04)]" key={label}>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">{value}</p>
          </article>
        ))}
      </div>

      {type === 'buyers' && (
        <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Conversion funnel</h3>
              <p className="mt-1 text-xs text-slate-500">Tracked buyer actions in the available data.</p>
            </div>
            {purchasers.data && (
              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                Repeat purchase rate {purchasers.data.repeatPurchaseRate.toFixed(1)}%
              </p>
            )}
          </div>
          {purchasers.isLoading ? (
            <p className="mt-5 text-sm text-slate-500">Loading purchaser analytics…</p>
          ) : purchasers.isError ? (
            <p className="mt-5 text-sm text-red-700" role="alert">Could not load purchaser analytics.</p>
          ) : (
            <ol className="mt-5 grid gap-2 sm:grid-cols-5">
              {funnelSteps.map(([label, value], index) => (
                <li className="min-w-0" key={String(label)}>
                  <p className="mb-2 truncate text-center text-[10px] uppercase text-slate-500">{label}</p>
                  <p className={`rounded-md px-2 py-3 text-center text-sm font-semibold ${index < 2 ? 'bg-[#08685e] text-white' : 'bg-emerald-100 text-slate-900'}`}>
                    {value === null ? 'Not tracked' : Number(value).toLocaleString()}
                  </p>
                </li>
              ))}
            </ol>
          )}
          {purchasers.data &&
            (!purchasers.data.dataCoverage.productViews || !purchasers.data.dataCoverage.cartEvents) && (
              <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                Product views and cart events are not stored by the current API; those funnel stages are shown as unavailable.
              </p>
            )}
        </section>
      )}

      {type === 'buyers' && purchasers.data && (
        <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Paid purchase trends</h3>
              <p className="mt-1 text-xs text-slate-500">Daily paid orders and gross sales · last 30 days</p>
            </div>
            <p className="text-xs text-slate-500">
              {purchaseTrend.reduce((sum, day) => sum + day.orders, 0).toLocaleString()} paid orders
            </p>
          </div>
          {!purchaseTrend.some((day) => day.orders > 0) ? (
            <p className="mt-5 text-sm text-slate-500">No paid purchase activity is recorded for this period.</p>
          ) : (
            <div className="mt-5 grid gap-6 xl:grid-cols-2">
              {([
                ['Paid orders', 'orders', maxDailyOrders, 'bg-emerald-700'],
                ['Gross sales', 'sales', maxDailySales, 'bg-teal-500'],
              ] as const).map(([label, key, maxValue, color]) => (
                <div key={label}>
                  <h4 className="text-xs font-semibold text-slate-700">{label}</h4>
                  <div className="mt-3 flex h-28 items-end gap-1 border-b border-slate-100">
                    {purchaseTrend.map((day, index) => {
                      const value = day[key];
                      return (
                        <div
                          className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
                          key={day.date}
                          title={`${day.date}: ${key === 'orders' ? value.toLocaleString() : formatMoney(value)}`}
                        >
                          <div
                            className={`w-full rounded-t ${color}`}
                            style={{ height: `${Math.max(2, (value / maxValue) * 78)}px` }}
                          />
                          {(index % 5 === 0 || index === purchaseTrend.length - 1) && (
                            <span className="text-[8px] text-slate-400">{day.date.slice(5)}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {type === 'all' && (
        <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">New account registrations</h3>
              <p className="mt-1 text-xs text-slate-500">Daily registrations · last 30 days</p>
            </div>
            <span className="inline-flex items-center gap-2 text-xs text-slate-500">
              <span aria-hidden="true" className="size-2 rounded-full bg-emerald-600" />
              New accounts
            </span>
          </div>
          {users.isLoading ? (
            <p className="mt-5 text-sm text-slate-500">Loading account metrics…</p>
          ) : users.isError ? (
            <p className="mt-5 text-sm text-red-700" role="alert">Could not load account metrics.</p>
          ) : !signupTrend.length ? (
            <p className="mt-5 text-sm text-slate-500">No sign-up trend data is available.</p>
          ) : (
            <div className="mt-5 flex h-36 items-end gap-1 border-b border-slate-100 px-1">
              {signupTrend.map((day, index) => (
                <div className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2" key={day.date}>
                  <div
                    className="w-full rounded-t bg-emerald-600"
                    style={{ height: `${Math.max(2, (day.count / maxSignup) * 96)}px` }}
                    title={`${day.count} registrations`}
                  />
                  {(index % 5 === 0 || index === signupTrend.length - 1) && (
                    <span className="truncate text-[8px] text-slate-400">{day.date.slice(5)}</span>
                  )}
                </div>
              ))}
            </div>
          )}
          {users.data?.dataCoverage.signupTrendTruncated && (
            <p className="mt-3 text-xs text-amber-800">The registration trend is capped at the latest 10,000 accounts.</p>
          )}
        </section>
        {userAnalytics && (
          <section className="rounded-xl border border-slate-100 bg-white p-5 shadow-[0_1px_4px_rgba(16,24,40,0.04)]">
            <h3 className="text-sm font-semibold text-slate-900">Account status and purchasing signals</h3>
            <p className="mt-1 text-xs text-slate-500">Current account state and recorded repeat purchases.</p>
            <div className="mt-5 space-y-4">
              {[
                ['Active accounts', activeUsers],
                ['Inactive accounts', Math.max(0, totalUsers - activeUsers)],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-600">{label}</span>
                    <span className="font-semibold text-slate-900">{Number(value).toLocaleString()}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${label === 'Active accounts' ? 'bg-emerald-700' : 'bg-slate-400'}`}
                      style={{
                        width: `${totalUsers ? (Number(value) / totalUsers) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Returning purchasers</dt>
                <dd className="mt-1 text-base font-semibold text-slate-900">{userAnalytics.returningPurchasers.toLocaleString()}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Repeat purchase rate</dt>
                <dd className="mt-1 text-base font-semibold text-slate-900">{userAnalytics.purchaserRepeatRate.toFixed(1)}%</dd>
              </div>
            </dl>
            <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
              Login events and retention cohorts are not tracked. Active accounts means enabled accounts, not daily active users.
            </p>
          </section>
        )}
        </div>
      )}

      {type === 'vendors' && users.data && (
        <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
          The current API does not expose vendor verification, approval, blocked-status, or subscription analytics; those values are not estimated.
        </p>
      )}
    </section>
  );
}

export function UsersPage({
  initialType = 'all',
}: {
  initialType?: 'all' | 'buyers' | 'vendors';
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('search') ?? '';
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [type, setType] = useState(initialType);
  const [status, setStatus] = useState('all');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [createdFrom, setCreatedFrom] = useState('');
  const [createdTo, setCreatedTo] = useState('');
  const [minSpend, setMinSpend] = useState('');
  const [maxSpend, setMaxSpend] = useState('');
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState<ProfileTab>('profile');
  const [orderSearchDraft, setOrderSearchDraft] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('all');
  const [orderPaymentStatus, setOrderPaymentStatus] = useState('all');
  const [orderPages, setOrderPages] = useState<Record<string, number>>({});
  const [supportPages, setSupportPages] = useState<Record<string, number>>({});
  const [action, setAction] = useState<'SUSPEND' | 'CLOSE' | 'REACTIVATE'>('SUSPEND');
  const [actionReason, setActionReason] = useState('');
  const [noteTag, setNoteTag] = useState(noteTags[0]);
  const [noteFilterTag, setNoteFilterTag] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [auditCategory, setAuditCategory] = useState<AdminUserAuditCategory>('all');
  const [auditPage, setAuditPage] = useState(1);
  const [auditIsExporting, setAuditIsExporting] = useState(false);
  const [auditExportFeedback, setAuditExportFeedback] = useState('');
  const [messageSubject, setMessageSubject] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [messageError, setMessageError] = useState('');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [exportFeedback, setExportFeedback] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();
  const selectedId = userId ?? null;
  const orderPage = selectedId ? orderPages[selectedId] ?? 1 : 1;
  const supportPage = selectedId ? supportPages[selectedId] ?? 1 : 1;
  const directoryPath =
    type === 'buyers' ? '/admin/purchasers' : type === 'vendors' ? '/admin/vendors' : '/admin/users';

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setOrderSearch(orderSearchDraft.trim());
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [orderSearchDraft]);

  function setOrderPage(nextPage: number | ((current: number) => number)) {
    if (!selectedId) return;
    setOrderPages((current) => {
      const currentPage = current[selectedId] ?? 1;
      return {
        ...current,
        [selectedId]:
          typeof nextPage === 'function' ? nextPage(currentPage) : nextPage,
      };
    });
  }

  function setSupportPage(nextPage: number | ((current: number) => number)) {
    if (!selectedId) return;
    setSupportPages((current) => {
      const currentPage = current[selectedId] ?? 1;
      return {
        ...current,
        [selectedId]:
          typeof nextPage === 'function' ? nextPage(currentPage) : nextPage,
      };
    });
  }

  const filters = {
    search: debouncedSearch,
    type,
    status,
    city,
    state,
    createdFrom: createdFrom ? `${createdFrom}T00:00:00.000Z` : undefined,
    createdTo: createdTo ? `${createdTo}T23:59:59.999Z` : undefined,
    minSpend: minSpend ? Number(minSpend) : undefined,
    maxSpend: maxSpend ? Number(maxSpend) : undefined,
  };
  const usersQuery = useGetAdminUsersQuery({ ...filters, page }, { skip: Boolean(userId) });
  const { data: viewer } = useGetCurrentUserQuery();
  const access = useGetAdminAccessQuery();
  const canManageUsers = access.data?.permissions.includes('users:write') ?? false;
  const canReadSupport = access.data?.permissions.includes('support:read') ?? false;
  const canMessageUser = access.data?.permissions.includes('support:write') ?? false;
  const profileQuery = useGetAdminUserQuery(selectedId ?? '', {
    skip: !selectedId,
  });
  const ordersQuery = useGetAdminUserOrdersQuery({
    userId: selectedId ?? '',
    search: orderSearch || undefined,
    status: orderStatus,
    paymentStatus: orderPaymentStatus,
    page: orderPage,
    pageSize: 10,
  }, {
    skip: !selectedId || activeTab !== 'orders',
  });
  const supportTicketsQuery = useGetAdminUserSupportTicketsQuery({
    userId: selectedId ?? '',
    page: supportPage,
    pageSize: 10,
  }, {
    skip: !selectedId || activeTab !== 'profile',
  });
  const referralsQuery = useGetAdminUserReferralsQuery(selectedId ?? '', {
    skip: !selectedId || activeTab !== 'referrals',
  });
  const activityQuery = useGetAdminUserActivityQuery(selectedId ?? '', {
    skip: !selectedId || activeTab !== 'activity',
  });
  const notesQuery = useGetAdminUserNotesQuery({
    userId: selectedId ?? '',
    tag: noteFilterTag || undefined,
  }, {
    skip: !selectedId || activeTab !== 'notes',
  });
  const auditQuery = useGetAdminUserAuditQuery({
    userId: selectedId ?? '',
    category: auditCategory,
    page: auditPage,
    pageSize: 25,
  }, {
    skip: !selectedId || activeTab !== 'audit',
  });
  const [setUserStatus, statusMutation] = useSetAdminUserStatusMutation();
  const [contactUser, contactUserState] = useContactAdminUserMutation();
  const [createNote, createNoteMutation] = useCreateAdminUserNoteMutation();
  const [updateNote, updateNoteMutation] = useUpdateAdminUserNoteMutation();
  const [deleteNote, deleteNoteMutation] = useDeleteAdminUserNoteMutation();

  const user = profileQuery.data;
  const pageCount = Math.max(
    1,
    Math.ceil((usersQuery.data?.total ?? 0) / (usersQuery.data?.pageSize ?? 25)),
  );
  const orderPageCount = Math.max(
    1,
    Math.ceil((ordersQuery.data?.total ?? 0) / (ordersQuery.data?.pageSize ?? 10)),
  );
  const supportPageCount = Math.max(
    1,
    Math.ceil((supportTicketsQuery.data?.total ?? 0) / (supportTicketsQuery.data?.pageSize ?? 10)),
  );

  async function exportCsv() {
    setIsExporting(true);
    setExportFeedback('');
    try {
      const firstPage = await dispatch(
        adminApi.endpoints.getAdminUsers.initiate(
          { ...filters, page: 1, pageSize: 100 },
          { forceRefetch: true },
        ),
      ).unwrap();
      const rows = [...firstPage.users];
      const totalPages = Math.ceil(firstPage.total / firstPage.pageSize);
      for (let currentPage = 2; currentPage <= totalPages; currentPage += 1) {
        const nextPage = await dispatch(
          adminApi.endpoints.getAdminUsers.initiate(
            { ...filters, page: currentPage, pageSize: 100 },
            { forceRefetch: true },
          ),
        ).unwrap();
        rows.push(...nextPage.users);
      }
      if (rows.length !== firstPage.total) {
        throw new Error('The export did not include every filtered account.');
      }
      const header = [
        'ID',
        'Name',
        'Email',
        'Phone',
        'Type',
        'Status',
        'City',
        'State',
        'Joined',
        'Paid orders',
        'Total spend',
      ];
      downloadCsv(
        `${type === 'buyers' ? 'purchasers' : type === 'vendors' ? 'vendors' : 'users'}-${new Date().toISOString().slice(0, 10)}.csv`,
        header,
        rows.map((row) => [
          row.id,
          fullName(row),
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
    } catch {
      setExportFeedback('Could not export the filtered accounts. No CSV was downloaded.');
    } finally {
      setIsExporting(false);
    }
  }

  async function exportAuditCsv() {
    if (!selectedId) return;
    setAuditIsExporting(true);
    setAuditExportFeedback('');
    try {
      const firstPage = await dispatch(adminApi.endpoints.getAdminUserAudit.initiate(
        { userId: selectedId, category: auditCategory, page: 1, pageSize: 100 },
        { forceRefetch: true },
      )).unwrap();
      const events = [...firstPage.events];
      for (let currentPage = 2; events.length < firstPage.total; currentPage += 1) {
        const nextPage = await dispatch(adminApi.endpoints.getAdminUserAudit.initiate(
          { userId: selectedId, category: auditCategory, page: currentPage, pageSize: 100 },
          { forceRefetch: true },
        )).unwrap();
        events.push(...nextPage.events);
      }
      if (events.length !== firstPage.total) {
        throw new Error('The export did not include every matching audit event.');
      }
      downloadCsv(
        `account-audit-${selectedId}-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Event ID', 'Action', 'Actor', 'Actor email', 'Reason', 'Created'],
        events.map((event) => [
          event.id,
          event.action,
          fullName(event.actor),
          event.actor.email,
          event.reason,
          event.createdAt,
        ]),
      );
    } catch {
      setAuditExportFeedback('Could not export all matching audit events. No CSV was downloaded.');
    } finally {
      setAuditIsExporting(false);
    }
  }

  async function submitStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    setFeedback('');
    try {
      await setUserStatus({
        userId: selectedId,
        action,
        reason: actionReason,
      }).unwrap();
      setActionReason('');
      setFeedback('Account status updated.');
    } catch {
      setFeedback('Could not update this account. Refresh and try again.');
    }
  }

  async function submitUserMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    setMessageError('');
    try {
      await contactUser({
        userId: selectedId,
        subject: messageSubject,
        message: messageContent,
      }).unwrap();
      setMessageSubject('');
      setMessageContent('');
      setFeedback('Message sent to the account email address.');
    } catch {
      setMessageError('Could not send this message. Check the email address and email-provider configuration.');
    }
  }

  async function submitNote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    setFeedback('');
    try {
      if (editingNoteId) {
        await updateNote({
          userId: selectedId,
          noteId: editingNoteId,
          tag: noteTag,
          content: noteContent,
        }).unwrap();
      } else {
        await createNote({
          userId: selectedId,
          tag: noteTag,
          content: noteContent,
        }).unwrap();
      }
      setNoteContent('');
      setEditingNoteId(null);
      setFeedback('Note saved.');
    } catch {
      setFeedback('Could not save this note. Try again.');
    }
  }

  async function removeNote(noteId: string) {
    if (!selectedId) return;
    setFeedback('');
    try {
      await deleteNote({ userId: selectedId, noteId }).unwrap();
      if (editingNoteId === noteId) {
        setEditingNoteId(null);
        setNoteContent('');
      }
      setFeedback('Note deleted.');
    } catch {
      setFeedback('Could not delete this note. Try again.');
    }
  }

  function focusProfileAction(elementId: string) {
    setActiveTab('profile');
    window.setTimeout(() => {
      const element = document.getElementById(elementId);
      if (element instanceof HTMLElement) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.focus();
      }
    }, 0);
  }

  return (
    <section className="space-y-6">
      {!userId && <DirectoryAnalytics type={type} />}
      {!userId && <header className="border-b border-slate-200 pb-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-700">Directory</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-950">
              {type === 'buyers'
                ? 'Buyers & Purchasers'
                : type === 'vendors'
                  ? 'Vendors'
                  : 'Users'}
            </h2>
        <p className="mt-2 text-sm text-slate-600">
          Search accounts and review profile, order, referral, activity, notes, and audit details.
        </p>
          </div>
          <button
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
            disabled={isExporting || usersQuery.isLoading}
            onClick={() => void exportCsv()}
            type="button"
          >
            {isExporting ? 'Preparing CSV…' : 'Export filtered CSV'}
          </button>
        </div>
      </header>}

      <div className="grid grid-cols-1 gap-6">
        {!userId && <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
          {exportFeedback && <p className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{exportFeedback}</p>}
          <div className="grid min-w-0 grid-cols-1 gap-3 border-b border-slate-200 p-4 sm:grid-cols-2 xl:grid-cols-3">
            <label className="sr-only" htmlFor="user-search">Search users</label>
            <input
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="user-search"
              onChange={(event) => {
                setPage(1);
                const nextParams = new URLSearchParams(searchParams);
                if (event.target.value) nextParams.set('search', event.target.value);
                else nextParams.delete('search');
                setSearchParams(nextParams, { replace: true });
              }}
              placeholder="Search name, email, phone or ID"
              value={search}
            />
            <select
              aria-label="Account type"
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              onChange={(event) => {
                setPage(1);
                setType(event.target.value as 'all' | 'buyers' | 'vendors');
              }}
              value={type}
            >
              <option value="all">All accounts</option>
              <option value="buyers">Buyers</option>
              <option value="vendors">Vendors</option>
            </select>
            <select
              aria-label="Account status"
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              onChange={(event) => {
                setPage(1);
                setStatus(event.target.value);
              }}
              value={status}
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="closed">Closed</option>
            </select>
            <label className="sr-only" htmlFor="user-city">City</label>
            <input
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="user-city"
              onChange={(event) => {
                setPage(1);
                setCity(event.target.value);
              }}
              placeholder="City"
              value={city}
            />
            <label className="sr-only" htmlFor="user-state">State</label>
            <input
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="user-state"
              onChange={(event) => {
                setPage(1);
                setState(event.target.value);
              }}
              placeholder="State"
              value={state}
            />
            <label className="sr-only" htmlFor="created-from">Joined from</label>
            <input
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="created-from"
              onChange={(event) => {
                setPage(1);
                setCreatedFrom(event.target.value);
              }}
              type="date"
              value={createdFrom}
            />
            <label className="sr-only" htmlFor="created-to">Joined to</label>
            <input
              className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
              id="created-to"
              onChange={(event) => {
                setPage(1);
                setCreatedTo(event.target.value);
              }}
              type="date"
              value={createdTo}
            />
            {type === 'buyers' && (
              <>
                <label className="sr-only" htmlFor="minimum-spend">Minimum spend</label>
                <input
                  className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  id="minimum-spend"
                  min="0"
                  onChange={(event) => {
                    setPage(1);
                    setMinSpend(event.target.value);
                  }}
                  placeholder="Min spend (NGN)"
                  type="number"
                  value={minSpend}
                />
                <label className="sr-only" htmlFor="maximum-spend">Maximum spend</label>
                <input
                  className="w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  id="maximum-spend"
                  min="0"
                  onChange={(event) => {
                    setPage(1);
                    setMaxSpend(event.target.value);
                  }}
                  placeholder="Max spend (NGN)"
                  type="number"
                  value={maxSpend}
                />
              </>
            )}
          </div>

          {usersQuery.isLoading ? (
            <p className="p-6 text-sm text-slate-600">Loading accounts…</p>
          ) : usersQuery.isError ? (
            <div className="p-4">
              <ErrorMessage>Could not load accounts. Check admin API access and retry.</ErrorMessage>
              <button className="mt-3 text-sm font-medium text-emerald-800 underline" onClick={() => void usersQuery.refetch()} type="button">Retry</button>
            </div>
          ) : (
            <>
              {type === 'buyers' ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Purchaser</th>
                        <th className="px-4 py-3 font-medium">Location</th>
                        <th className="px-4 py-3 font-medium">Paid orders</th>
                        <th className="px-4 py-3 font-medium">Total spend</th>
                        <th className="px-4 py-3 font-medium">Last purchase</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {usersQuery.data?.users.map((item) => (
                        <tr className="hover:bg-slate-50" key={item.id}>
                          <td className="px-4 py-3">
                            <button
                              className="text-left"
                              onClick={() => {
                                navigate({
                                  pathname: `${directoryPath}/${encodeURIComponent(item.id)}`,
                                  search: searchParams.toString(),
                                });
                                setActiveTab('profile');
                                setFeedback('');
                              }}
                              type="button"
                            >
                              <span className="font-medium text-slate-900 hover:text-emerald-800">{fullName(item)}</span>
                              <span className="mt-1 block text-[10px] text-slate-500">{item.email || item.phone || item.id}</span>
                            </button>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{[item.city, item.state].filter(Boolean).join(', ') || 'Not available'}</td>
                          <td className="px-4 py-3 text-slate-700">{item.paidOrders.toLocaleString()}</td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{formatMoney(item.totalSpent)}</td>
                          <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(item.lastPurchaseAt)}</td>
                          <td className="px-4 py-3">
                            <span className={`rounded-full px-2 py-1 text-[10px] font-medium ${item.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>{item.status}</span>
                          </td>
                        </tr>
                      ))}
                      {!usersQuery.data?.users.length && (
                        <tr><td className="p-8 text-center text-sm text-slate-500" colSpan={6}>No purchasers match these filters.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {usersQuery.data?.users.map((item) => (
                    <li key={item.id}>
                      <button
                        aria-current={selectedId === item.id ? 'true' : undefined}
                        className={`w-full px-4 py-4 text-left hover:bg-slate-50 ${selectedId === item.id ? 'bg-emerald-50' : ''}`}
                        onClick={() => {
                          navigate({
                            pathname: `${directoryPath}/${encodeURIComponent(item.id)}`,
                            search: searchParams.toString(),
                          });
                          setActiveTab('profile');
                          setFeedback('');
                        }}
                        type="button"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-slate-900">{fullName(item)}</span>
                            <span className="mt-1 block truncate text-xs text-slate-500">{item.email || item.phone || item.id}</span>
                            <span className="mt-1 block text-xs text-slate-500">{item.city || item.state || 'Location unavailable'} · {item.paidOrders} paid orders · {formatMoney(item.totalSpent)}</span>
                          </span>
                          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${item.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}>
                            {item.status}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                  {!usersQuery.data?.users.length && (
                    <li className="p-8 text-center text-sm text-slate-500">No accounts match these filters.</li>
                  )}
                </ul>
              )}
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
                <span>{usersQuery.data?.total ?? 0} accounts</span>
                <div className="flex items-center gap-2">
                  <button className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} type="button">Previous</button>
                  <span>{page} / {pageCount}</span>
                  <button className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)} type="button">Next</button>
                </div>
              </div>
            </>
          )}
        </section>}

        {userId && <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
          {!selectedId ? (
            <p className="p-8 text-sm text-slate-500">Select an account to view its profile.</p>
          ) : profileQuery.isLoading ? (
            <p className="p-8 text-sm text-slate-600">Loading profile…</p>
          ) : profileQuery.isError || !user ? (
            <div className="p-5">
              <ErrorMessage>Could not load this profile.</ErrorMessage>
              <button className="mt-3 text-sm font-medium text-emerald-800 underline" onClick={() => void profileQuery.refetch()} type="button">Retry</button>
            </div>
          ) : (
            <>
              <button
                className="m-5 mb-0 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-emerald-800"
                onClick={() => navigate({ pathname: directoryPath, search: searchParams.toString() })}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={16} />
                Back to {type === 'buyers' ? 'purchasers' : type === 'vendors' ? 'vendors' : 'users'}
              </button>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 p-5">
                <div className="flex min-w-0 items-center gap-4">
                  {user.avatarUrl ? (
                    <img
                      alt=""
                      className="size-14 shrink-0 rounded-full object-cover"
                      src={user.avatarUrl}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="grid size-14 shrink-0 place-items-center rounded-full bg-emerald-100 text-lg font-semibold text-emerald-900"
                    >
                      {fullName(user).split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                  <p className="text-sm text-slate-500">{user.registrationType || user.role}</p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-950">{fullName(user)}</h3>
                  <p className="mt-1 text-sm text-slate-600">{user.email || 'No email'} · {user.phone || 'No phone'}</p>
                  <p className="mt-1 text-xs text-slate-500">ID {user.id} · Joined {formatDate(user.createdAt)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{user.status}</span>
                  {canMessageUser && user.email && (
                    <button
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      onClick={() => focusProfileAction('user-message-subject')}
                      type="button"
                    >
                      Message
                    </button>
                  )}
                  {canManageUsers && user.role !== 'ADMIN' && (
                    <button
                      className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      onClick={() => focusProfileAction('account-action')}
                      type="button"
                    >
                      Update status
                    </button>
                  )}
                </div>
              </div>

              <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-3" role="tablist" aria-label="Profile sections">
                {tabs.map((tab) => (
                  <button
                    aria-selected={activeTab === tab.id}
                    className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm ${activeTab === tab.id ? 'border-emerald-700 font-semibold text-emerald-800' : 'border-transparent text-slate-600 hover:text-slate-950'}`}
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setFeedback('');
                    }}
                    role="tab"
                    type="button"
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-5 p-5" role="tabpanel">
                {feedback && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{feedback}</p>}

                {activeTab === 'profile' && (
                  <>
                    <dl className="grid gap-4 sm:grid-cols-2">
                      <div><dt className="text-xs text-slate-500">Account status</dt><dd className="mt-1 text-sm font-medium">{user.status}</dd></div>
                      <div><dt className="text-xs text-slate-500">Verification</dt><dd className="mt-1 text-sm font-medium">{user.isVerified ? 'Verified' : 'Not verified'}</dd></div>
                      <div><dt className="text-xs text-slate-500">Location</dt><dd className="mt-1 text-sm font-medium">{[user.city, user.state, user.countryCode].filter(Boolean).join(', ') || 'Not available'}</dd></div>
                      <div><dt className="text-xs text-slate-500">Email verified</dt><dd className="mt-1 text-sm font-medium">{user.emailVerified ? 'Yes' : 'No'}</dd></div>
                      <div><dt className="text-xs text-slate-500">Last login</dt><dd className="mt-1 text-sm font-medium">{user.dataCoverage.lastLogin ? formatDate(user.lastLoginAt) : 'Not tracked by the current core API'}</dd></div>
                      <div><dt className="text-xs text-slate-500">Wallet balance</dt><dd className="mt-1 text-sm font-medium">{formatMoney(user.kpis.walletBalance)}</dd></div>
                      <div><dt className="text-xs text-slate-500">Total orders</dt><dd className="mt-1 text-sm font-medium">{user.kpis.totalOrders}</dd></div>
                      <div><dt className="text-xs text-slate-500">Total spent</dt><dd className="mt-1 text-sm font-medium">{formatMoney(user.kpis.totalSpent)}</dd></div>
                      <div><dt className="text-xs text-slate-500">Average paid order</dt><dd className="mt-1 text-sm font-medium">{formatMoney(user.kpis.averageOrderValue)}</dd></div>
                      <div><dt className="text-xs text-slate-500">Referrals</dt><dd className="mt-1 text-sm font-medium">{user._count.referrals}</dd></div>
                    </dl>
                    <section className="rounded-lg border border-slate-200 p-4">
                      <h4 className="text-sm font-semibold">Account status timeline</h4>
                      <ol className="mt-4 space-y-4 border-l border-slate-200 pl-4">
                        <li>
                          <p className="text-sm font-medium">Account created</p>
                          <p className="mt-1 text-xs text-slate-500">{formatDate(user.createdAt)}</p>
                        </li>
                        {user.statusHistory === undefined ? (
                          <li>
                            <p className="text-sm font-medium">Prior status-change history is unavailable.</p>
                          </li>
                        ) : user.statusHistory.slice().reverse().map((event) => (
                          <li key={event.id}>
                            <p className="text-sm font-medium">{event.action.replaceAll('_', ' ')}</p>
                            <p className="mt-1 text-xs text-slate-500">{formatDate(event.createdAt)}</p>
                            {event.reason && <p className="mt-1 text-xs text-slate-600">Reason: {event.reason}</p>}
                          </li>
                        ))}
                        <li>
                          <p className="text-sm font-medium">Current account status: {user.status}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {user.statusUpdatedAt
                              ? formatDate(user.statusUpdatedAt)
                              : 'Status change timestamp is not recorded.'}
                          </p>
                          {user.statusReason && <p className="mt-1 text-xs text-slate-600">Reason: {user.statusReason}</p>}
                        </li>
                        <li>
                          <p className="text-sm font-medium">Profile last updated</p>
                          <p className="mt-1 text-xs text-slate-500">{formatDate(user.updatedAt)}</p>
                        </li>
                      </ol>
                      <p className="mt-4 text-xs text-slate-500">
                        Email and account verification timestamps are not recorded by the current API.
                      </p>
                    </section>
                    <section className="rounded-lg border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h4 className="text-sm font-semibold">Support history</h4>
                            <p className="mt-1 text-xs text-slate-500">
                              {supportTicketsQuery.data?.total.toLocaleString() ?? '—'} recorded tickets
                            </p>
                        </div>
                        {canReadSupport && (
                          <button
                            className="text-xs font-medium text-emerald-800 underline"
                            onClick={() => navigate('/admin/support')}
                            type="button"
                          >
                            Open support inbox
                          </button>
                        )}
                      </div>
                      {supportTicketsQuery.isLoading ? (
                        <p className="mt-4 text-sm text-slate-500">Loading support history…</p>
                      ) : supportTicketsQuery.isError ? (
                        <ErrorMessage>Could not load this account’s support history.</ErrorMessage>
                      ) : !supportTicketsQuery.data?.tickets.length ? (
                        <p className="mt-4 text-sm text-slate-500">No support tickets recorded for this account.</p>
                      ) : (
                        <ul className="mt-3 divide-y divide-slate-100">
                          {supportTicketsQuery.data.tickets.map((ticket) => (
                            <li className="flex flex-wrap items-start justify-between gap-2 py-3" key={ticket.id}>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-900">{ticket.subject}</p>
                                <p className="mt-1 text-xs text-slate-500">
                                  {ticket.category} · Ticket {ticket.id} · {formatDate(ticket.updatedAt)}
                                </p>
                                {ticket.orderId && <p className="mt-1 text-xs text-slate-500">Order {ticket.orderId}</p>}
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-700">{ticket.status}</span>
                                {canReadSupport && (
                                  <button
                                    className="text-xs font-medium text-emerald-800 underline"
                                    onClick={() => navigate(`/admin/support?ticketId=${encodeURIComponent(ticket.id)}`)}
                                    type="button"
                                  >
                                    View
                                  </button>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                      {supportTicketsQuery.data && supportTicketsQuery.data.total > 10 && (
                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                          <span>
                            Showing {(supportPage - 1) * supportTicketsQuery.data.pageSize + 1}–
                            {Math.min(supportPage * supportTicketsQuery.data.pageSize, supportTicketsQuery.data.total)} of {supportTicketsQuery.data.total}
                          </span>
                          <div className="flex gap-2">
                            <button
                              className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40"
                              disabled={supportPage <= 1}
                              onClick={() => setSupportPage((current) => current - 1)}
                              type="button"
                            >
                              Previous
                            </button>
                            <span className="px-1 py-1">{supportPage} / {supportPageCount}</span>
                            <button
                              className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40"
                              disabled={supportPage >= supportPageCount}
                              onClick={() => setSupportPage((current) => current + 1)}
                              type="button"
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
                    {canManageUsers && (
                      <form className="space-y-3 rounded-lg border border-slate-200 p-4" onSubmit={(event) => void submitStatus(event)}>
                        <h4 className="text-sm font-semibold">Account actions</h4>
                        <div className="grid gap-3 sm:grid-cols-[auto_1fr_auto]">
                          <label className="sr-only" htmlFor="account-action">Action</label>
                          <select className="rounded-lg border border-slate-300 px-3 py-2 text-sm" id="account-action" onChange={(event) => setAction(event.target.value as typeof action)} value={action}>
                            <option value="SUSPEND">Suspend</option>
                            <option value="CLOSE">Close</option>
                            <option value="REACTIVATE">Reactivate</option>
                          </select>
                          <label className="sr-only" htmlFor="action-reason">Reason</label>
                          <input className="rounded-lg border border-slate-300 px-3 py-2 text-sm" id="action-reason" minLength={3} onChange={(event) => setActionReason(event.target.value)} placeholder="Required reason" required value={actionReason} />
                          <button className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={statusMutation.isLoading || user.role === 'ADMIN'} type="submit">{statusMutation.isLoading ? 'Saving…' : 'Apply'}</button>
                        </div>
                      </form>
                    )}
                    {canMessageUser && user.email && (
                      <form className="space-y-3 rounded-lg border border-slate-200 p-4" onSubmit={(event) => void submitUserMessage(event)}>
                        <h4 className="text-sm font-semibold">Message this account</h4>
                        <label className="block text-xs font-medium text-slate-600" htmlFor="user-message-subject">Subject</label>
                        <input
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          id="user-message-subject"
                          maxLength={120}
                          minLength={3}
                          onChange={(event) => setMessageSubject(event.target.value)}
                          required
                          value={messageSubject}
                        />
                        <label className="block text-xs font-medium text-slate-600" htmlFor="user-message-content">Message</label>
                        <textarea
                          className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                          id="user-message-content"
                          maxLength={3000}
                          minLength={5}
                          onChange={(event) => setMessageContent(event.target.value)}
                          required
                          value={messageContent}
                        />
                        {messageError && <ErrorMessage>{messageError}</ErrorMessage>}
                        <button
                          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                          disabled={contactUserState.isLoading}
                          type="submit"
                        >
                          {contactUserState.isLoading ? 'Sending…' : `Send to ${user.email}`}
                        </button>
                      </form>
                    )}
                    {canMessageUser && !user.email && (
                      <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                        Email messaging is unavailable because this account has no email address.
                      </p>
                    )}
                  </>
                )}

                {activeTab === 'orders' && (
                  <>
                  <section aria-label="Purchaser order summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      ['Total orders', user.kpis.totalOrders.toLocaleString()],
                      ['Paid orders', user.kpis.paidOrders.toLocaleString()],
                      ['Cancelled orders', user.kpis.cancelledOrders.toLocaleString()],
                      ['Total spent', formatMoney(user.kpis.totalSpent)],
                    ].map(([label, value]) => (
                      <article className="rounded-lg border border-slate-100 bg-white p-3" key={label}>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                        <p className="mt-2 text-base font-semibold text-slate-950">{value}</p>
                      </article>
                    ))}
                  </section>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="sr-only" htmlFor="buyer-order-search">Search orders</label>
                    <input
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      id="buyer-order-search"
                      onChange={(event) => {
                        setOrderSearchDraft(event.target.value);
                        setOrderPage(1);
                      }}
                      placeholder="Search order ID, item, or payment"
                      value={orderSearchDraft}
                    />
                    <label className="sr-only" htmlFor="buyer-order-status">Order status</label>
                    <select
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      id="buyer-order-status"
                      onChange={(event) => {
                        setOrderStatus(event.target.value);
                        setOrderPage(1);
                      }}
                      value={orderStatus}
                    >
                      <option value="all">All order statuses</option>
                      {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'canceled', 'rejected'].map((value) => (
                        <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>
                      ))}
                    </select>
                    <label className="sr-only" htmlFor="buyer-payment-status">Payment status</label>
                    <select
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      id="buyer-payment-status"
                      onChange={(event) => {
                        setOrderPaymentStatus(event.target.value);
                        setOrderPage(1);
                      }}
                      value={orderPaymentStatus}
                    >
                      <option value="all">All payment statuses</option>
                      {['pending', 'paid', 'failed', 'refunded'].map((value) => (
                        <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                  {ordersQuery.isLoading ? <p className="text-sm text-slate-600">Loading orders…</p> :
                  ordersQuery.isError ? <ErrorMessage>Could not load this user’s orders.</ErrorMessage> :
                  !ordersQuery.data?.orders.length ? <p className="text-sm text-slate-500">No orders match these filters.</p> :
                  <div className="overflow-x-auto rounded-lg border border-slate-100">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Order</th>
                        <th className="px-4 py-3 font-medium">Items</th>
                        <th className="px-4 py-3 font-medium">Date</th>
                        <th className="px-4 py-3 font-medium">Payment</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                    {ordersQuery.data.orders.map((order) => (
                      <tr key={order.id}>
                        <td className="max-w-36 truncate px-4 py-3 font-medium text-slate-900">{order.id}</td>
                        <td className="max-w-48 truncate px-4 py-3 text-slate-600">{order.items.map((item) => `${item.quantity} × ${item.name}`).join(', ')}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(order.createdAt)}</td>
                        <td className="px-4 py-3 text-slate-600">{order.paymentStatus}</td>
                        <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{formatMoney(order.total)}</td>
                        <td className="px-4 py-3 text-slate-600">{order.status}</td>
                      </tr>
                    ))}
                    </tbody>
                  </table>
                  </div>}
                  {!ordersQuery.isLoading && !ordersQuery.isError && ordersQuery.data && (
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <span>
                        Showing {ordersQuery.data.total ? (orderPage - 1) * ordersQuery.data.pageSize + 1 : 0}–
                        {Math.min(orderPage * ordersQuery.data.pageSize, ordersQuery.data.total)} of {ordersQuery.data.total} orders
                      </span>
                      <div className="flex gap-2">
                        <button
                          className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40"
                          disabled={orderPage <= 1}
                          onClick={() => setOrderPage((current) => current - 1)}
                          type="button"
                        >
                          Previous
                        </button>
                        <span className="px-1 py-1">{orderPage} / {orderPageCount}</span>
                        <button
                          className="rounded border border-slate-300 px-2 py-1 disabled:opacity-40"
                          disabled={orderPage >= orderPageCount}
                          onClick={() => setOrderPage((current) => current + 1)}
                          type="button"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                  </>
                )}

                {activeTab === 'referrals' && (
                  <>
                  <section aria-label="Referral summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    {[
                      ['Total referrals', user._count.referrals.toLocaleString()],
                      ['Pending', (user.referralCounts.PENDING ?? 0).toLocaleString()],
                      ['Qualified', (user.referralCounts.QUALIFIED ?? 0).toLocaleString()],
                      ['Flagged', (referralsQuery.data?.filter((referral) => referral.flaggedAt).length ?? 0).toLocaleString()],
                      ['Referral bonus', formatMoney(user.wallet?.referralBonus)],
                    ].map(([label, value]) => (
                      <article className="rounded-lg border border-slate-100 bg-white p-3" key={label}>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
                        <p className="mt-2 text-base font-semibold text-slate-950">{value}</p>
                      </article>
                    ))}
                  </section>
                  {referralsQuery.isLoading ? <p className="text-sm text-slate-600">Loading referrals…</p> :
                  referralsQuery.isError ? <ErrorMessage>Could not load referrals.</ErrorMessage> :
                  !referralsQuery.data?.length ? <p className="text-sm text-slate-500">No referrals found.</p> :
                  <div className="overflow-x-auto rounded-lg border border-slate-100">
                  <table className="w-full min-w-[640px] text-left text-xs">
                    <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3 font-medium">Referral</th>
                        <th className="px-4 py-3 font-medium">Referee</th>
                        <th className="px-4 py-3 font-medium">Created</th>
                        <th className="px-4 py-3 font-medium">Qualified</th>
                        <th className="px-4 py-3 font-medium">Completed</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    {[
                      {
                        label: 'Flagged',
                        items: referralsQuery.data.filter((referral) => Boolean(referral.flaggedAt)),
                      },
                      {
                        label: 'Qualified',
                        items: referralsQuery.data.filter((referral) =>
                          !referral.flaggedAt && ['QUALIFIED', 'COMPLETED', 'REWARDED'].includes(referral.status),
                        ),
                      },
                      {
                        label: 'Pending',
                        items: referralsQuery.data.filter((referral) =>
                          !referral.flaggedAt && referral.status === 'PENDING',
                        ),
                      },
                      {
                        label: 'Other statuses',
                        items: referralsQuery.data.filter((referral) =>
                          !referral.flaggedAt && !['QUALIFIED', 'COMPLETED', 'REWARDED', 'PENDING'].includes(referral.status),
                        ),
                      },
                    ].filter((group) => group.items.length > 0).map((group) => (
                      <tbody className="divide-y divide-slate-100" key={group.label}>
                        <tr className="bg-slate-50">
                          <th className="px-4 py-2 text-left font-semibold text-slate-700" colSpan={6}>
                            {group.label} ({group.items.length})
                          </th>
                        </tr>
                        {group.items.map((referral) => (
                          <tr key={referral.id}>
                            <td className="max-w-32 truncate px-4 py-3 font-medium text-slate-900">{referral.id}</td>
                            <td className="max-w-40 truncate px-4 py-3 text-slate-600">{referral.referee?.firstName || referral.refereeName}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(referral.createdAt)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(referral.qualifiedAt)}</td>
                            <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(referral.completedAt)}</td>
                            <td className="px-4 py-3">
                              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium">{referral.status}</span>
                              {referral.flagReason && <p className="mt-1 text-[10px] text-amber-800">{referral.flagReason}</p>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    ))}
                  </table>
                  </div>}
                  </>
                )}

                {activeTab === 'activity' && (
                  activityQuery.isLoading ? <p className="text-sm text-slate-600">Loading activity…</p> :
                  activityQuery.isError ? <ErrorMessage>Could not load activity.</ErrorMessage> :
                  <>
                    {!activityQuery.data?.sessionTrackingAvailable && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Device, IP, and active-session history is not currently recorded by the core API.</p>}
                    {!activityQuery.data?.events.length ? <p className="text-sm text-slate-500">No activity events found.</p> :
                      <ol className="space-y-4 border-l border-slate-200 pl-4">
                        {activityQuery.data.events.map((event) => <li key={event.id}><p className="text-sm font-medium">{event.summary}</p><p className="mt-1 text-xs text-slate-500">{formatDate(event.createdAt)}</p></li>)}
                      </ol>}
                  </>
                )}

                {activeTab === 'notes' && (
                  <>
                    {canManageUsers && (
                      <form className="space-y-3 rounded-lg border border-slate-200 p-4" onSubmit={(event) => void submitNote(event)}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold">{editingNoteId ? 'Edit internal note' : 'Add internal note'}</h4>
                        {editingNoteId && <button className="text-xs text-slate-600 underline" onClick={() => { setEditingNoteId(null); setNoteContent(''); }} type="button">Cancel edit</button>}
                      </div>
                      <label className="block text-xs font-medium text-slate-600" htmlFor="note-tag">Tag</label>
                      <select className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" id="note-tag" onChange={(event) => setNoteTag(event.target.value)} value={noteTag}>
                        {noteTags.map((tag) => <option key={tag}>{tag}</option>)}
                      </select>
                      <label className="block text-xs font-medium text-slate-600" htmlFor="note-content">Internal note</label>
                      <textarea className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" id="note-content" maxLength={4000} onChange={(event) => setNoteContent(event.target.value)} required value={noteContent} />
                      <button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={createNoteMutation.isLoading || updateNoteMutation.isLoading} type="submit">{editingNoteId ? 'Save changes' : 'Add note'}</button>
                      </form>
                    )}
                    <label className="block text-xs font-medium text-slate-600">
                      Filter notes by tag
                      <select
                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                        onChange={(event) => setNoteFilterTag(event.target.value)}
                        value={noteFilterTag}
                      >
                        <option value="">All tags</option>
                        {noteTags.map((tag) => <option key={tag}>{tag}</option>)}
                      </select>
                    </label>
                    {notesQuery.isLoading ? <p className="text-sm text-slate-600">Loading notes…</p> :
                    notesQuery.isError ? <ErrorMessage>Could not load internal notes. The admin tables may not yet be installed.</ErrorMessage> :
                    !notesQuery.data?.length ? <p className="text-sm text-slate-500">No internal notes yet.</p> :
                    <ul className="divide-y divide-slate-200">
                      {notesQuery.data.map((note) => (
                        <li className="py-4" key={note.id}>
                          <div className="flex flex-wrap justify-between gap-2">
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs">{note.tag}</span>
                            <span className="text-xs text-slate-500">{formatDate(note.createdAt)}</span>
                          </div>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">{note.content}</p>
                          <p className="mt-2 text-xs text-slate-500">By {fullName(note.author)}</p>
                          {canManageUsers && note.authorUserId === viewer?.id && (
                            <div className="mt-3 flex gap-3">
                              <button
                                className="text-xs font-medium text-emerald-800 underline"
                                onClick={() => {
                                  setEditingNoteId(note.id);
                                  setNoteTag(note.tag);
                                  setNoteContent(note.content);
                                }}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="text-xs font-medium text-red-700 underline disabled:opacity-50"
                                disabled={deleteNoteMutation.isLoading}
                                onClick={() => void removeNote(note.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>}
                  </>
                )}

                {activeTab === 'audit' && (
                  auditQuery.isLoading ? <p className="text-sm text-slate-600">Loading audit history…</p> :
                  auditQuery.isError ? <ErrorMessage>Could not load profile audit history. The admin tables may not yet be installed.</ErrorMessage> :
                  !auditQuery.data ? <p className="text-sm text-slate-500">No admin audit data is available for this account.</p> :
                  <>
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {([
                          ['all', 'All events', auditQuery.data?.total ?? 0],
                          ['ACCOUNT', 'Account', auditQuery.data?.categoryCounts.ACCOUNT ?? 0],
                          ['COMMUNICATION', 'Communication', auditQuery.data?.categoryCounts.COMMUNICATION ?? 0],
                          ['NOTES', 'Notes', auditQuery.data?.categoryCounts.NOTES ?? 0],
                        ] as const).map(([category, label, count]) => (
                          <button
                            aria-pressed={auditCategory === category}
                            className={`rounded-full border px-3 py-1.5 text-xs ${auditCategory === category ? 'border-emerald-700 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'}`}
                            key={category}
                            onClick={() => {
                              setAuditCategory(category);
                              setAuditPage(1);
                            }}
                            type="button"
                          >
                            {label} ({count})
                          </button>
                        ))}
                      </div>
                      <button
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium disabled:opacity-50"
                        disabled={auditIsExporting || auditQuery.data.total === 0}
                        onClick={() => void exportAuditCsv()}
                        type="button"
                      >
                        {auditIsExporting ? 'Exporting…' : 'Export CSV'}
                      </button>
                    </div>
                    <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
                      Failed actions are not recorded in the available audit data; this history only shows recorded administrative events.
                    </p>
                    {auditExportFeedback && <ErrorMessage>{auditExportFeedback}</ErrorMessage>}
                    {!auditQuery.data.events.length ? (
                      <p className="text-sm text-slate-500">No admin audit events recorded for this account.</p>
                    ) : (
                    <ul className="divide-y divide-slate-200">
                    {auditQuery.data.events.map((event) => (
                      <li className="py-4" key={event.id}>
                        <p className="text-sm font-semibold">{event.action}</p>
                        <p className="mt-1 text-xs text-slate-500">{formatDate(event.createdAt)} · {fullName(event.actor)}</p>
                        {event.reason && <p className="mt-2 text-sm text-slate-700">Reason: {event.reason}</p>}
                      </li>
                    ))}
                  </ul>
                    )}
                    {auditQuery.data.total > 25 && (
                      <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                        <p className="text-xs text-slate-500">
                          Showing {(auditPage - 1) * 25 + 1}–{Math.min(auditPage * 25, auditQuery.data.total)} of {auditQuery.data.total}
                        </p>
                        <div className="flex gap-2">
                          <button
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:opacity-50"
                            disabled={auditPage <= 1}
                            onClick={() => setAuditPage((current) => current - 1)}
                            type="button"
                          >
                            Previous
                          </button>
                          <button
                            className="rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:opacity-50"
                            disabled={auditPage * 25 >= auditQuery.data.total}
                            onClick={() => setAuditPage((current) => current + 1)}
                            type="button"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </section>}
      </div>
    </section>
  );
}
