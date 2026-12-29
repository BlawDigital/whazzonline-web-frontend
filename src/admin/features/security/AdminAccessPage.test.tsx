// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  useChangeManagedAdminRoleMutation,
  useCreateAdminInvitationMutation,
  useDeactivateManagedAdminMutation,
  useGetAdminAccessQuery,
  useGetAdminInvitationsQuery,
  useGetAdminRoleMatrixQuery,
  useGetManagedAdminsQuery,
  useRevokeAdminInvitationMutation,
} from '../../api/adminApi';
import { useGetCurrentUserQuery } from '../../api/authApi';
import { AdminAccessPage } from './AdminAccessPage';

vi.mock('../../api/adminApi', () => ({
  useChangeManagedAdminRoleMutation: vi.fn(),
  useCreateAdminInvitationMutation: vi.fn(),
  useDeactivateManagedAdminMutation: vi.fn(),
  useGetAdminAccessQuery: vi.fn(),
  useGetAdminInvitationsQuery: vi.fn(),
  useGetAdminRoleMatrixQuery: vi.fn(),
  useGetManagedAdminsQuery: vi.fn(),
  useRevokeAdminInvitationMutation: vi.fn(),
}));

vi.mock('../../api/authApi', () => ({
  useGetCurrentUserQuery: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AdminAccessPage', () => {
  it('shows the server role matrix without loading team-management data for a viewer', () => {
    vi.mocked(useGetAdminAccessQuery).mockReturnValue({
      data: {
        role: 'READ_ONLY_VIEWER',
        permissions: ['audit:read', 'security:read'],
        canManageAdmins: false,
      },
      isLoading: false,
      isError: false,
    } as never);
    vi.mocked(useGetAdminRoleMatrixQuery).mockReturnValue({
      data: [
        {
          role: 'READ_ONLY_VIEWER',
          permissions: ['audit:read', 'security:read'],
          canManageAdmins: false,
        },
      ],
      isLoading: false,
      isError: false,
    } as never);
    vi.mocked(useGetManagedAdminsQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminInvitationsQuery).mockReturnValue({} as never);
    vi.mocked(useGetCurrentUserQuery).mockReturnValue({} as never);
    vi.mocked(useCreateAdminInvitationMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useChangeManagedAdminRoleMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useDeactivateManagedAdminMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useRevokeAdminInvitationMutation).mockReturnValue([vi.fn(), {}] as never);

    render(<AdminAccessPage />);

    expect(screen.getByRole('heading', { name: 'Roles Matrix' })).toBeTruthy();
    expect(screen.getByText('audit · read, security · read')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Admin Team' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Active Administrators' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Pending invitations' })).toBeNull();
    expect(useGetManagedAdminsQuery).toHaveBeenCalledWith(undefined, { skip: true });
    expect(useGetAdminInvitationsQuery).toHaveBeenCalledWith(undefined, { skip: true });
  });
});
