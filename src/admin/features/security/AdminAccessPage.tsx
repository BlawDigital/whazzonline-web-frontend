import { useState } from 'react';
import { UsersRound } from 'lucide-react';
import {
  useChangeManagedAdminRoleMutation,
  useCreateAdminInvitationMutation,
  useDeactivateManagedAdminMutation,
  useGetAdminAccessQuery,
  useGetAdminInvitationsQuery,
  useGetAdminRoleMatrixQuery,
  useGetManagedAdminsQuery,
  useRevokeAdminInvitationMutation,
  type AdminRole,
} from '../../api/adminApi';
import { useGetCurrentUserQuery } from '../../api/authApi';

const roles: Array<{ value: AdminRole; label: string }> = [
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'OPERATIONS', label: 'Operations' },
  { value: 'MODERATION', label: 'Moderation' },
  { value: 'FINANCE', label: 'Finance' },
  { value: 'SUPPORT_ADMIN', label: 'Support Admin' },
  { value: 'READ_ONLY_VIEWER', label: 'Read-Only Viewer' },
];

const roleDetails: Record<AdminRole, { context: string }> = {
  SUPER_ADMIN: {
    context: 'Platform leadership',
  },
  OPERATIONS: {
    context: 'Operations team',
  },
  MODERATION: {
    context: 'Trust and safety',
  },
  FINANCE: {
    context: 'Finance team',
  },
  SUPPORT_ADMIN: {
    context: 'Customer support',
  },
  READ_ONLY_VIEWER: {
    context: 'Investor or partner',
  },
};

export function AdminAccessPage() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRole>('SUPPORT_ADMIN');
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const access = useGetAdminAccessQuery();
  const roleMatrix = useGetAdminRoleMatrixQuery();
  const canManageAdmins = access.data?.canManageAdmins === true;
  const admins = useGetManagedAdminsQuery(undefined, { skip: !canManageAdmins });
  const invitations = useGetAdminInvitationsQuery(undefined, { skip: !canManageAdmins });
  const currentUser = useGetCurrentUserQuery();
  const [createInvitation, createState] = useCreateAdminInvitationMutation();
  const [changeRole, roleState] = useChangeManagedAdminRoleMutation();
  const [deactivateAdmin, deactivateState] = useDeactivateManagedAdminMutation();
  const [revokeInvitation, revokeState] = useRevokeAdminInvitationMutation();

  async function invite(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback('');
    setErrorMessage('');
    try {
      await createInvitation({ email, role }).unwrap();
      setEmail('');
      setShowInviteForm(false);
      setFeedback('Invitation email sent.');
    } catch {
      setErrorMessage(
        'Could not send this invitation. Check that the email is unused and Resend is configured.',
      );
    }
  }

  async function updateRole(userId: string, nextRole: AdminRole) {
    setFeedback('');
    setErrorMessage('');
    try {
      await changeRole({ userId, role: nextRole }).unwrap();
      setFeedback('Administrator role updated.');
    } catch {
      setErrorMessage('Could not update this role. The last Super Admin cannot be demoted.');
    }
  }

  async function deactivate(userId: string) {
    setFeedback('');
    setErrorMessage('');
    try {
      await deactivateAdmin(userId).unwrap();
      setFeedback('Administrator deactivated and active sessions revoked.');
    } catch {
      setErrorMessage('Could not deactivate this administrator.');
    }
  }

  async function revoke(invitationId: string) {
    setFeedback('');
    setErrorMessage('');
    try {
      await revokeInvitation(invitationId).unwrap();
      setFeedback('Invitation revoked.');
    } catch {
      setErrorMessage('Could not revoke this invitation.');
    }
  }

  if (
    access.isLoading ||
    roleMatrix.isLoading ||
    (canManageAdmins && (admins.isLoading || invitations.isLoading))
  ) {
    return <p className="p-8 text-sm text-slate-600">Loading administrator access…</p>;
  }
  if (
    access.isError ||
    !access.data ||
    roleMatrix.isError ||
    !roleMatrix.data ||
    (canManageAdmins && (admins.isError || invitations.isError))
  ) {
    return <p className="rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">Could not load administrator access settings.</p>;
  }
  const currentRole = access.data.role;

  return (
    <section className="space-y-6">
      {feedback && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{feedback}</p>}
      {errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{errorMessage}</p>}

      <section className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
        <h3 className="text-sm font-semibold">Your role settings</h3>
        <p className="mt-1 text-xs text-slate-600">
          Current role: <span className="font-semibold text-slate-900">{roles.find((item) => item.value === currentRole)?.label ?? currentRole}</span>
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Access below is enforced by the admin APIs. Only a Super Admin can invite administrators, change roles, or deactivate accounts.
        </p>
      </section>

      {canManageAdmins && <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-emerald-50 text-emerald-800">
              <UsersRound aria-hidden="true" size={18} />
            </span>
            <div>
              <h3 className="text-sm font-semibold">Admin Team</h3>
              <p className="mt-1 text-xs text-slate-500">
                {admins.data?.filter((admin) => admin.isActive).length ?? 0} active administrators managing the platform
              </p>
            </div>
          </div>
          <button
            className="rounded-md bg-[#08685e] px-4 py-2 text-xs font-medium text-white hover:bg-[#07584f]"
            onClick={() => setShowInviteForm((value) => !value)}
            type="button"
          >
            {showInviteForm ? 'Cancel invitation' : '+ Invite Admin'}
          </button>
        </div>
        {showInviteForm && (
          <form className="mt-4 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-[minmax(0,1fr)_220px_auto]" onSubmit={(event) => void invite(event)}>
            <label className="text-sm font-medium text-slate-700">
              Invite email
              <input autoComplete="email" className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Role
              <select className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2" onChange={(event) => setRole(event.target.value as AdminRole)} value={role}>
                {roles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <button className="self-end rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={createState.isLoading} type="submit">
              {createState.isLoading ? 'Sending…' : 'Send invitation'}
            </button>
          </form>
        )}
      </section>}

      <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <h3 className="px-5 pt-5 text-sm font-semibold">Roles Matrix</h3>
        <table className="mt-3 w-full min-w-[700px] text-left text-xs">
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3">Role</th>
              <th className="px-5 py-3">Context</th>
              <th className="px-5 py-3">Permissions</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roles.map((item) => (
              <tr className={item.value === currentRole ? 'bg-emerald-50/60' : ''} key={item.value}>
                <td className="px-5 py-3">
                  <span className="rounded-md bg-emerald-50 px-2 py-1 font-medium text-emerald-900">
                    {item.label}
                  </span>
                  {item.value === currentRole && <span className="ml-2 text-[10px] font-medium text-emerald-800">You</span>}
                </td>
                <td className="px-5 py-3 text-slate-600">{roleDetails[item.value].context}</td>
                <td className="px-5 py-3 text-slate-600">
                  {roleMatrix.data.find((row) => row.role === item.value)?.permissions
                    .map((permission) => permission.replace(':', ' · '))
                    .join(', ') || 'No permissions available'}
                </td>
                <td className="px-5 py-3 text-slate-600">
                  {roleMatrix.data.find((row) => row.role === item.value)?.canManageAdmins
                    ? 'Invite, change roles, deactivate admins'
                    : 'No administrator-management actions'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {canManageAdmins && <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <h3 className="px-5 pt-5 text-sm font-semibold">Active Administrators</h3>
        <table className="mt-3 w-full min-w-[700px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="px-5 py-3">Administrator</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {admins.data?.map((admin) => (
              <tr key={admin.id}>
                <td className="px-5 py-3">
                  {[admin.firstName, admin.lastName].filter(Boolean).join(' ') || admin.email || admin.id}
                  {admin.id === currentUser.data?.id ? ' (you)' : ''}
                </td>
                <td className="px-5 py-3">{admin.isActive ? 'Active' : 'Deactivated'}</td>
                <td className="px-5 py-3">
                  <select
                    aria-label={`Role for ${admin.email ?? admin.id}`}
                    className="rounded-lg border border-slate-300 px-2 py-1"
                    disabled={!admin.isActive || roleState.isLoading}
                    onChange={(event) => void updateRole(admin.id, event.target.value as AdminRole)}
                    value={admin.role}
                  >
                    {roles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                  </select>
                </td>
                <td className="px-5 py-3">
                  <button
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 disabled:opacity-50"
                    disabled={!admin.isActive || admin.id === currentUser.data?.id || deactivateState.isLoading}
                    onClick={() => void deactivate(admin.id)}
                    type="button"
                  >
                    Deactivate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>}

      {canManageAdmins && <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <h3 className="px-5 pt-5 text-base font-semibold">Pending invitations</h3>
        {!invitations.data?.length ? (
          <p className="p-5 text-sm text-slate-500">No pending invitations.</p>
        ) : (
          <table className="mt-3 w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Expires</th><th className="px-5 py-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invitations.data.map((invitation) => (
                <tr key={invitation.id}>
                  <td className="px-5 py-3">{invitation.email}</td>
                  <td className="px-5 py-3">{roles.find((item) => item.value === invitation.role)?.label ?? invitation.role}</td>
                  <td className="px-5 py-3">{new Date(invitation.expiresAt).toLocaleString()}</td>
                  <td className="px-5 py-3">
                    <button className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 disabled:opacity-50" disabled={revokeState.isLoading} onClick={() => void revoke(invitation.id)} type="button">Revoke</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>}

      <p className="rounded-lg bg-slate-100 p-3 text-xs leading-5 text-slate-600">
        Permissions are enforced by the APIs. Read-Only Viewers cannot make changes or export PII; their API responses redact names, contact details, addresses, IPs, and browser identifiers.
      </p>
    </section>
  );
}
