import {
  useGetAdminLoginSessionsQuery,
  useGetAdminSecurityPolicyQuery,
} from '../../api/adminApi';

export function SecurityPage() {
  const policy = useGetAdminSecurityPolicyQuery();
  const sessions = useGetAdminLoginSessionsQuery();
  const policyRows = policy.data
    ? [
        ['Sign-in method', policy.data.emailAndPasswordRequired ? 'Email and password required' : 'Not configured'],
        ['Two-factor verification', policy.data.emailVerificationCodeRequired ? 'Email verification code required' : 'Not required'],
        ['Idle timeout', `${policy.data.sessionTimeoutMinutes} minutes`],
        ['Automatic logout', policy.data.logoutOnInactivity ? 'Enabled' : 'Disabled'],
        ['Login recording', policy.data.successfulLoginsRecorded ? 'Successful sign-ins recorded' : 'Unavailable'],
      ]
    : [];

  return (
    <section className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Security</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">Security policies</h2>
        <p className="mt-2 text-sm text-slate-600">
          Review the configured administrator sign-in policy and your successful login history.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-semibold">Administrator sign-in policy</h3>
        {policy.isLoading ? (
          <p className="mt-4 text-sm text-slate-600">Loading security policy…</p>
        ) : policy.isError ? (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
            Could not load the configured security policy.
          </p>
        ) : (
          <dl className="mt-4 divide-y divide-slate-100">
            {policyRows.map(([label, value]) => (
              <div className="flex flex-wrap justify-between gap-2 py-3 text-sm" key={label}>
                <dt className="text-slate-600">{label}</dt>
                <dd className="font-medium text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold">Your recent successful logins</h3>
          <p className="mt-1 text-xs text-slate-500">
            Login history shows successful sessions only; failed sign-in attempts are not included here.
          </p>
        </div>
        {sessions.isLoading ? (
          <p className="text-sm text-slate-600">Loading login history…</p>
        ) : sessions.isError ? (
          <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">
            Could not load your recent login history.
          </p>
        ) : !sessions.data?.length ? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            No successful admin logins have been recorded.
          </p>
        ) : (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-200">
              {sessions.data.map((session) => (
                <li className="p-5" key={session.id}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="text-sm font-semibold">
                      {session.current ? 'This session' : 'Administrator session'}
                      {session.revokedAt ? ' · Revoked' : ''}
                    </p>
                    <p className="text-xs text-slate-500">
                      Signed in {new Date(session.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    Last activity {new Date(session.lastActivityAt).toLocaleString()}
                    {session.ipAddress ? ` · IP ${session.ipAddress}` : ''}
                  </p>
                  <p className="mt-1 break-all text-xs text-slate-500">
                    {session.userAgent || 'Browser details unavailable'}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>
    </section>
  );
}
